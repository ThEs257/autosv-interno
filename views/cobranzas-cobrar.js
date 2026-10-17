// ===== COBRANZAS - COBRAR =====
const CO_URL_CONTROL =
  "https://docs.google.com/spreadsheets/d/1NnEwl5nS-3BPkzL2WuqSkspECR5VuQWIA4fnH0tQdzk/edit?gid=0#gid=0";
const CO_URL_RECIBOS =
  "https://drive.google.com/drive/folders/1CrYkhnV86XgXqfARpnxw9L896xYwm-e4";
const CO_URL_RECIBOS_ADMCT =
  "https://drive.google.com/drive/folders/1uZieoiOP_cV_t5lUotOneUojYfjxty4N";
const CO_MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

// Posición de cada dato sobre la imagen del recibo (1414 x 980 px): [campo, x desde, x hasta, renglón, clase]
const CO_POSICIONES = [
  ["numero", 772, 1000, 128, "co-tag--numero co-tag--izq"],
  ["localidad", 95, 305, 205],
  ["provincia", 525, 760, 205],
  ["dia", 855, 930, 205],
  ["mes", 95, 265, 245],
  ["anio", 400, 520, 245],
  ["cliente", 805, 1348, 245, "co-tag--izq"],
  ["documento", 110, 315, 285],
  ["monto_l", 710, 1348, 285, "co-tag--izq"],
  ["cuota", 522, 655, 325],
  ["soli", 218, 338, 365],
  ["monto_n", 608, 860, 515, "co-tag--importe co-tag--izq"],
  ["observaciones", 292, 995, 630, "co-tag--izq"],
];

let coClientes = [];
let coPlanes = [];
let coClaveActual = "";
let coProximo = "";

function renderCobranzasCobrar(usuario) {
  const main = document.getElementById("app-main");
  coClientes = [];
  coPlanes = [];
  coClaveActual = "";
  coProximo = "";

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-co" autocomplete="off" novalidate>
        <p class="doc-form-subtitulo">CLIENTE</p>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="co-nombre">NOMBRE</label>
            <input type="text" id="co-nombre" list="co-lista-clientes" placeholder="Cargando clientes...">
            <datalist id="co-lista-clientes"></datalist>
          </div>
          <div class="doc-field">
            <label for="co-soli">SOLICITUD</label>
            <input type="text" id="co-soli" inputmode="numeric">
            <select id="co-soli-sel" hidden></select>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="co-dni">DNI</label>
            <input type="text" id="co-dni" inputmode="numeric">
          </div>
          <div class="doc-field">
            <label for="co-fecha">FECHA</label>
            <input type="date" id="co-fecha">
          </div>
          <div class="doc-field">
            <label for="co-localidad">LOC</label>
            <input type="text" id="co-localidad">
          </div>
          <div class="doc-field">
            <label for="co-provincia">PROV</label>
            <input type="text" id="co-provincia" list="co-lista-prov">
            <datalist id="co-lista-prov">
              <option value="La Rioja"><option value="Catamarca"><option value="Cordoba">
              <option value="Tucuman"><option value="San Juan"><option value="Santiago Del Estero">
            </datalist>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field co-field-cuota">
            <label for="co-cuota">CUOTA</label>
            <input type="text" id="co-cuota">
          </div>
          <div class="doc-field">
            <label for="co-monto">MONTO</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="co-monto" inputmode="numeric">
            </div>
          </div>
          <div class="doc-field co-field-letras">
            <input type="text" id="co-letras" aria-label="Monto en letras" placeholder="Monto en letras">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="co-obs">OBS.</label>
            <input type="text" id="co-obs" maxlength="90">
          </div>
          <button type="button" class="doc-btn-icono co-btn-limpiar" id="co-limpiar" title="Limpiar formulario">
            <img src="img/botones/boton-limpiar.png" alt="Limpiar">
          </button>
        </div>
        <p class="co-estado" id="co-estado"></p>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="co-generar">GENERAR<br>RECIBO</button>
          ${
            usuario.rol === "ADMLR"
              ? `<a href="${CO_URL_CONTROL}" target="_blank" rel="noopener" class="doc-btn">CONTROL<br>RECIBOS</a>`
              : ""
          }
          <a href="${usuario.rol === "ADMCT" ? CO_URL_RECIBOS_ADMCT : CO_URL_RECIBOS}" target="_blank" rel="noopener" class="doc-btn">VER<br>RECIBOS</a>
        </div>

        <p class="doc-form-mensaje" id="co-mensaje" hidden></p>
      </form>

      <div class="co-preview">
        <div class="co-recibo" id="co-recibo" role="img" aria-label="Vista previa del recibo"></div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);

  // Marcadores de la vista previa
  const recibo = $("co-recibo");
  CO_POSICIONES.forEach(([campo, x1, x2, y, clase]) => {
    const span = document.createElement("span");
    span.className = "co-tag " + (clase || "");
    span.dataset.campo = campo;
    span.style.left = (x1 / 1414) * 100 + "%";
    span.style.width = ((x2 - x1) / 1414) * 100 + "%";
    span.style.top = (y / 980) * 100 + "%";
    recibo.appendChild(span);
  });

  $("co-fecha").value = hoyISO();

  $("form-co").addEventListener("input", (e) => {
    const id = e.target.id;
    e.target.classList.remove("is-invalid");
    if (id === "co-dni") e.target.value = formatoMiles(e.target.value);
    if (id === "co-monto") {
      e.target.value = formatoMiles(e.target.value);
      $("co-letras").value = coLetras(soloDigitos(e.target.value));
      $("co-letras").classList.remove("is-invalid");
    }
    if (id === "co-nombre") coAlCambiarNombre();
    coActualizarVista();
  });
  $("co-soli-sel").addEventListener("change", (e) => {
    const plan = coPlanes[e.target.value];
    if (plan) coCargarPlan(plan, true);
    coActualizarVista();
  });
  $("co-generar").addEventListener("click", () => coGenerar(usuario));

  $("co-limpiar").addEventListener("click", () => {
    coLimpiar(true);
    $("co-mensaje").hidden = true;
  });

  coActualizarVista();
  coCargarDatos(usuario);
}

// ----- Datos -----
function coCargarDatos(usuario) {
  const nombre = document.getElementById("co-nombre");
  return llamarApiCobranzas("datosCobrar", {}, usuario)
    .then((res) => {
      coClientes = res.clientes;
      coProximo = res.proximoNumero || "";
      const lista = document.getElementById("co-lista-clientes");
      lista.innerHTML = "";
      const vistos = {};
      coClientes
        .map((c) => c.cliente)
        .filter((n) => !vistos[coClave(n)] && (vistos[coClave(n)] = true))
        .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }))
        .forEach((n) => {
          const op = document.createElement("option");
          op.value = n;
          lista.appendChild(op);
        });
      nombre.placeholder = "Escribí para buscar o cargá un cliente nuevo";
      coClaveActual = "";
      coAlCambiarNombre();
      coActualizarVista();
      coAplicarPendiente();
    })
    .catch((err) => {
      nombre.placeholder = "Escribí el nombre del cliente";
      coAplicarPendiente();
      mostrarMensajeDoc(
        document.getElementById("co-mensaje"),
        "error",
        "No se pudieron cargar los clientes (" +
          err.message +
          "). Podés cargar los datos a mano.",
      );
    });
}

// ----- Cliente / planes -----
function coAlCambiarNombre() {
  const $ = (id) => document.getElementById(id);
  const clave = coClave($("co-nombre").value);
  if (clave === coClaveActual) return;
  coClaveActual = clave;

  coPlanes = clave
    ? coClientes.filter((c) => coClave(c.cliente) === clave)
    : [];
  const sel = $("co-soli-sel");
  const inp = $("co-soli");
  const estado = $("co-estado");

  if (coPlanes.length > 1) {
    // Mismo cliente con varios planes: se elige la solicitud
    sel.innerHTML = "";
    sel.appendChild(new Option("Elegí el plan...", ""));
    coPlanes.forEach((c, i) => {
      const monto = c.importe ? ` · $${formatoMiles(c.importe)}` : "";
      sel.appendChild(new Option(`${c.soli} · ${c.planilla}${monto}`, i));
    });
    sel.hidden = false;
    inp.hidden = true;
    coCargarPlan(coPlanes[0], false); // DNI, LOC y PROV son los mismos
    estado.textContent = `Este cliente tiene ${coPlanes.length} planes: elegí la SOLICITUD.`;
  } else {
    sel.hidden = true;
    inp.hidden = false;
    if (coPlanes.length === 1) {
      coCargarPlan(coPlanes[0], true);
      estado.textContent =
        "✓ Cliente en planilla: datos precargados (podés editarlos).";
    } else {
      estado.textContent = clave
        ? "Cliente que no está en planilla: completá los datos a mano."
        : "";
    }
  }
}

function coCargarPlan(c, completo) {
  const set = (id, valor) => {
    const el = document.getElementById(id);
    el.value = valor;
    el.classList.remove("is-invalid");
  };
  set("co-dni", formatoMiles(c.dni));
  set("co-localidad", c.localidad);
  set("co-provincia", c.planilla === "CATAMARCA" ? "Catamarca" : "La Rioja");
  if (completo) {
    set("co-soli", c.soli);
    set("co-cuota", c.cuota);
    set("co-monto", formatoMiles(c.importe));
    set("co-letras", c.importe ? coLetras(c.importe) : "");
  }
}

function coSoli() {
  const sel = document.getElementById("co-soli-sel");
  if (!sel.hidden) return coPlanes[sel.value] ? coPlanes[sel.value].soli : "";
  return document.getElementById("co-soli").value.trim();
}

function coDatos() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = v("co-fecha");
  const [a, m, d] = fecha ? fecha.split("-") : ["", "", ""];
  return {
    numero: coProximo,
    soli: coSoli(),
    cliente: v("co-nombre").replace(/\s+/g, " "),
    documento: formatoMiles(v("co-dni")),
    cuota: v("co-cuota"),
    localidad: v("co-localidad"),
    provincia: v("co-provincia"),
    monto_n: formatoMiles(v("co-monto")),
    monto_l: v("co-letras"),
    dia: d ? String(parseInt(d, 10)) : "",
    mes: m ? CO_MESES[parseInt(m, 10) - 1] : "",
    anio: a,
    observaciones: v("co-obs"),
    fecha: fecha,
  };
}

// ----- Vista previa -----
function coActualizarVista() {
  const datos = coDatos();
  document.querySelectorAll("#co-recibo .co-tag").forEach((span) => {
    const campo = span.dataset.campo;
    span.textContent = datos[campo] || "";
    if (
      campo === "monto_l" ||
      campo === "cliente" ||
      campo === "observaciones"
    ) {
      span.classList.toggle("co-tag--chica", span.textContent.length > 38);
    }
  });
}

// ----- Generar -----
function coGenerar(usuario) {
  const $ = (id) => document.getElementById(id);
  const msg = $("co-mensaje");
  const idSoli = $("co-soli-sel").hidden ? "co-soli" : "co-soli-sel";
  const obligatorios = [
    "co-nombre",
    idSoli,
    "co-dni",
    "co-fecha",
    "co-localidad",
    "co-provincia",
    "co-cuota",
    "co-monto",
    "co-letras",
  ];
  if (!validarCampos(obligatorios)) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Completá los campos marcados antes de generar.",
    );
    return;
  }

  const datos = coDatos();
  const btn = $("co-generar");
  btn.disabled = true;
  btn.innerHTML = "GENERANDO...";
  mostrarMensajeDoc(
    msg,
    "info",
    "Generando el recibo, esto puede tardar unos segundos...",
  );

  llamarApiCobranzas("generarRecibo", datos, usuario)
    .then((res) => {
      mostrarMensajeDoc(
        msg,
        "ok",
        `Recibo N° ${res.numero} generado: ${datos.cliente} – $${datos.monto_n}`,
        res.url,
      );
      registrarActividad(
        "COBRANZAS",
        "Recibo generado",
        `N° ${res.numero} – ${datos.cliente} – $${datos.monto_n}`,
        usuario.nombre,
      ).catch(() => {});

      coProximo = res.proximoNumero || "";
      coLimpiar(false); // limpia para el próximo cobro (queda la fecha)
    })
    .catch((err) =>
      mostrarMensajeDoc(msg, "error", "No se pudo generar: " + err.message),
    )
    .finally(() => {
      btn.disabled = false;
      btn.innerHTML = "GENERAR<br>RECIBO";
    });
}

// ----- Auxiliares -----
function coClave(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

// Mismo resultado que NUM_A_LETRAS de la planilla (ej: "Veinticinco Mil")
function coLetras(numero) {
  if (numero === "" || numero == null) return "";
  let n = Math.floor(Number(numero));
  if (!n) return "Cero";
  const unidades = [
    "",
    "Uno",
    "Dos",
    "Tres",
    "Cuatro",
    "Cinco",
    "Seis",
    "Siete",
    "Ocho",
    "Nueve",
  ];
  const especiales = [
    "Diez",
    "Once",
    "Doce",
    "Trece",
    "Catorce",
    "Quince",
    "Dieciseis",
    "Diecisiete",
    "Dieciocho",
    "Diecinueve",
    "Veinte",
    "Veintiuno",
    "Veintidos",
    "Veintitres",
    "Veinticuatro",
    "Veinticinco",
    "Veintiseis",
    "Veintisiete",
    "Veintiocho",
    "Veintinueve",
  ];
  const decenas = [
    "",
    "Diez",
    "Veinte",
    "Treinta",
    "Cuarenta",
    "Cincuenta",
    "Sesenta",
    "Setenta",
    "Ochenta",
    "Noventa",
  ];
  const centenas = [
    "",
    "Ciento",
    "Doscientos",
    "Trescientos",
    "Cuatrocientos",
    "Quinientos",
    "Seiscientos",
    "Setecientos",
    "Ochocientos",
    "Novecientos",
  ];

  const menorMil = (x) => {
    if (x === 0) return "";
    if (x === 100) return "Cien";
    let texto = "";
    if (x >= 100) {
      texto += centenas[Math.floor(x / 100)] + " ";
      x = x % 100;
    }
    if (x >= 10 && x <= 29) return texto + especiales[x - 10];
    if (x >= 30) {
      texto += decenas[Math.floor(x / 10)];
      if (x % 10 !== 0) texto += " y " + unidades[x % 10];
    } else if (x > 0) {
      texto += unidades[x];
    }
    return texto.trim();
  };

  let texto = "";
  if (n >= 1000000) {
    const mill = Math.floor(n / 1000000);
    texto += (mill === 1 ? "Un Millon" : menorMil(mill) + " Millones") + " ";
    n = n % 1000000;
  }
  if (n >= 1000) {
    const miles = Math.floor(n / 1000);
    texto += (miles === 1 ? "Mil" : menorMil(miles) + " Mil") + " ";
    n = n % 1000;
  }
  if (n > 0) texto += menorMil(n);
  return texto.trim();
}
// Limpia el formulario (todo = true también vuelve la fecha a hoy)
function coLimpiar(todo) {
  const $ = (id) => document.getElementById(id);
  [
    "co-nombre",
    "co-soli",
    "co-dni",
    "co-localidad",
    "co-provincia",
    "co-cuota",
    "co-monto",
    "co-letras",
    "co-obs",
  ].forEach((id) => ($(id).value = ""));
  if (todo) $("co-fecha").value = hoyISO();
  document
    .querySelectorAll("#form-co .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  coClaveActual = "x"; // fuerza a reiniciar SOLICITUD y el aviso
  coAlCambiarNombre();
  coActualizarVista();
}
// Cliente enviado desde PLANILLAS (botón COBRAR): precarga ese plan exacto
function coAplicarPendiente() {
  if (typeof clienteParaCobrar === "undefined" || !clienteParaCobrar) return;
  const p = clienteParaCobrar;
  clienteParaCobrar = null;
  const $ = (id) => document.getElementById(id);

  $("co-nombre").value = p.cliente;
  coClaveActual = "";
  coAlCambiarNombre();

  const sel = $("co-soli-sel");
  if (!sel.hidden) {
    const i = coPlanes.findIndex(
      (c) => c.soli === p.soli && c.planilla === p.planilla,
    );
    if (i >= 0) sel.value = String(i);
  }
  coCargarPlan(p, true);
  coActualizarVista();
}
