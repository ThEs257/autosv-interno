// ===== FINANZAS - FACTURACIÓN =====
const FA_CUENTAS = [
  "MP PABLO",
  "MP PAME",
  "ICBC PAME",
  "PATAGONIA 08",
  "PATAGONIA 07",
  "UALA PABLO",
  "NX PABLO",
  "PREX PABLO",
];

let faPagos = [];
let faClientes = [];
let faClienteSel = null;

function renderFinanzasFacturacion(usuario) {
  const main = document.getElementById("app-main");
  faPagos = [];
  faClientes = [];
  faClienteSel = null;

  if (usuario.rol !== "ADMLR") {
    main.innerHTML = `<p class="cu-sin-acceso">Facturación está disponible solo para Administración La Rioja.</p>`;
    return;
  }

  const opcionesCuenta = FA_CUENTAS.map(
    (c) => `<option value="${c}">${c}</option>`,
  ).join("");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-fa" autocomplete="off" novalidate>
        <div class="ie-layout">
          <div class="ie-botones">
            <button type="button" class="au-btn" id="fa-guardar" title="Guardar pago">
              <img src="img/botones/boton-guardar.png" alt="Guardar"></button>
            <button type="button" class="au-btn" id="fa-limpiar" title="Limpiar formulario">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          </div>

          <div class="ie-campos">
            <div class="doc-form-row">
              <div class="doc-field">
                <label for="fa-cuenta">CUENTA</label>
                <select id="fa-cuenta">
                  <option value="">Seleccionar...</option>
                  ${opcionesCuenta}
                </select>
              </div>
              <div class="doc-field">
                <label for="fa-monto">MONTO</label>
                <div class="doc-input-monto">
                  <span>$</span>
                  <input type="text" id="fa-monto" inputmode="numeric">
                </div>
              </div>
              <div class="doc-field">
                <label for="fa-fecha">FECHA</label>
                <input type="date" id="fa-fecha">
              </div>
            </div>

            <div class="doc-form-row">
              <div class="doc-field doc-field--grow">
                <label for="fa-cliente">CLIENTE</label>
                <input type="text" id="fa-cliente" list="fa-lista-clientes" placeholder="Escribí para buscar o cargá uno nuevo">
                <datalist id="fa-lista-clientes"></datalist>
              </div>
              <div class="doc-field">
                <label for="fa-dni">DNI</label>
                <input type="text" id="fa-dni" inputmode="numeric">
              </div>
              <div class="doc-field">
                <label for="fa-cuil">CUIL</label>
                <input type="text" id="fa-cuil" placeholder="Ej: 20-1">
              </div>
            </div>

            <div class="doc-form-row">
              <div class="doc-field doc-field--grow">
                <label for="fa-localidad">LOCALIDAD</label>
                <input type="text" id="fa-localidad">
              </div>
              <div class="doc-field">
                <label for="fa-provincia">PROV</label>
                <input type="text" id="fa-provincia" list="fa-lista-provincias">
                <datalist id="fa-lista-provincias"></datalist>
              </div>
            </div>

            <div class="doc-form-row fa-fila-clientes">
              <button type="button" class="fa-btn-cliente" id="fa-agregar-cliente">
                <img src="img/botones/boton-agregar.png" alt=""><span>AGREGAR<br>CLIENTE</span>
              </button>
              <button type="button" class="fa-btn-cliente" id="fa-actualizar-cliente">
                <img src="img/botones/boton-actualizar.png" alt=""><span>ACTUALIZAR<br>CLIENTE</span>
              </button>
              <a class="fa-btn-cliente" id="fa-consultar-cuil"
                 href="https://cuilcondni.com.ar/" target="_blank" rel="noopener noreferrer"
                 title="Abrir cuilcondni.com.ar en una pestaña nueva">
                <span class="fa-icono-cuil" aria-hidden="true">🔍</span><span>CONSULTAR<br>CUIL</span>
              </a>
              <p class="fa-estado-cliente" id="fa-estado-cliente"></p>
            </div>
          </div>
        </div>

        <p class="doc-form-mensaje" id="fa-mensaje" hidden></p>
      </form>

      <div class="fa-barra-tiempo">
        <div class="fa-filtros">
          <div class="doc-field">
            <label for="fa-tiempo">TIEMPO</label>
            <select id="fa-tiempo">
              <option value="">TODOS</option>
              <option value="ANIO">AÑO</option>
              <option value="MES">MES</option>
              <option value="SEMANA">SEMANA</option>
              <option value="DIA">DÍA</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="fa-fecha-filtro">FECHA</label>
            <input type="date" id="fa-fecha-filtro">
          </div>
        </div>
        <p class="cu-periodo" id="fa-periodo"></p>
      </div>

      <div class="fa-totales" id="fa-totales"></div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">TRANSFERENCIAS <span id="fa-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla fa-tabla">
            <thead>
              <tr>
                <th>CUENTA</th><th>NOMBRE</th><th>CUIL COMPLETO</th>
                <th>MONTO</th><th>FECHA</th><th>PROVINCIA</th>
              </tr>
            </thead>
            <tbody id="fa-tbody">
              <tr><td colspan="6" class="autos-vacio">Cargando pagos...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  $("fa-tiempo").value = "MES";
  $("fa-fecha-filtro").value = hoyISO();
  $("fa-tiempo").addEventListener("change", renderTablaFa);
  $("fa-fecha-filtro").addEventListener("change", renderTablaFa);
  // Formatos y cliente existente / nuevo
  $("form-fa").addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    if (e.target.id === "fa-monto")
      e.target.value = formatoMiles(e.target.value);
    if (e.target.id === "fa-dni") e.target.value = soloDigitos(e.target.value);
    if (e.target.id === "fa-cuil")
      e.target.value = e.target.value.replace(/[^\d-]/g, "");
    if (e.target.id === "fa-cliente") alCambiarClienteFa();
  });

  $("fa-guardar").addEventListener("click", () =>
    guardarPagoFa(usuario, false),
  );
  $("fa-limpiar").addEventListener("click", () => {
    limpiarFormularioFa(true);
    $("fa-mensaje").hidden = true;
  });
  $("fa-agregar-cliente").addEventListener("click", () =>
    agregarClienteFa(usuario),
  );
  $("fa-actualizar-cliente").addEventListener("click", () =>
    actualizarClienteFa(usuario),
  );

  limpiarFormularioFa(true);
  cargarDatosFa(usuario);
}

// ----- Datos -----
function cargarDatosFa(usuario) {
  return llamarApiFacturacion("datosFacturacion", {}, usuario)
    .then((res) => {
      faPagos = res.pagos.sort(
        (a, b) =>
          (b.fecha || "").localeCompare(a.fecha || "") || b.fila - a.fila,
      );
      faClientes = res.clientes;

      const llenar = (idLista, valores) => {
        const lista = document.getElementById(idLista);
        lista.innerHTML = "";
        valores.forEach((v) => {
          const op = document.createElement("option");
          op.value = v;
          lista.appendChild(op);
        });
      };
      llenar(
        "fa-lista-clientes",
        faClientes
          .map((c) => c.nombre)
          .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" })),
      );
      llenar("fa-lista-provincias", res.provincias);

      alCambiarClienteFa();
      renderTablaFa();
    })
    .catch((err) => {
      document.getElementById("fa-tbody").innerHTML =
        `<tr><td colspan="6" class="autos-vacio">No se pudieron cargar los pagos: ${err.message}</td></tr>`;
    });
}

// ----- Cliente -----
function alCambiarClienteFa() {
  const $ = (id) => document.getElementById(id);
  const nombre = normalizarId($("fa-cliente").value);
  const encontrado = nombre
    ? faClientes.find((c) => normalizarId(c.nombre) === nombre)
    : null;

  if (encontrado && encontrado !== faClienteSel) {
    $("fa-dni").value = encontrado.dni;
    $("fa-cuil").value = encontrado.cuil;
    $("fa-localidad").value = encontrado.localidad;
    $("fa-provincia").value = encontrado.provincia;
    document
      .querySelectorAll("#form-fa .is-invalid")
      .forEach((el) => el.classList.remove("is-invalid"));
  }
  faClienteSel = encontrado || null;

  const estado = $("fa-estado-cliente");
  if (!nombre) estado.textContent = "";
  else if (faClienteSel)
    estado.textContent = "✓ Cliente cargado: datos precargados.";
  else
    estado.textContent =
      "Cliente nuevo: se agregará a CLIENTES al guardar el pago.";
}

function datosClienteFa() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    nombre: v("fa-cliente"),
    dni: soloDigitos(v("fa-dni")),
    cuil: v("fa-cuil"),
    localidad: v("fa-localidad"),
    provincia: v("fa-provincia").toUpperCase(),
  };
}

function limpiarFormularioFa(todo) {
  const $ = (id) => document.getElementById(id);
  [
    "fa-cliente",
    "fa-dni",
    "fa-cuil",
    "fa-localidad",
    "fa-provincia",
    "fa-monto",
  ].forEach((id) => ($(id).value = ""));
  if (todo) {
    $("fa-cuenta").value = "";
    $("fa-fecha").value = hoyISO();
  }
  document
    .querySelectorAll("#form-fa .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  faClienteSel = null;
  alCambiarClienteFa();
}

function bloquearFa(bloquear) {
  document
    .querySelectorAll("#form-fa button")
    .forEach((b) => (b.disabled = bloquear));
}

function agregarClienteFa(usuario) {
  const msg = document.getElementById("fa-mensaje");
  if (faClienteSel) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Ese cliente ya existe. Para modificar sus datos usá ACTUALIZAR CLIENTE.",
    );
    return;
  }
  if (!validarCampos(["fa-cliente", "fa-dni", "fa-cuil", "fa-provincia"])) {
    mostrarMensajeDoc(msg, "error", "Completá los datos del cliente marcados.");
    return;
  }
  const cliente = datosClienteFa();
  bloquearFa(true);
  mostrarMensajeDoc(msg, "info", "Agregando cliente...");
  llamarApiFacturacion("agregarCliente", cliente, usuario)
    .then((res) => {
      mostrarMensajeDoc(msg, "ok", `Cliente agregado: ${res.cliente.nombre}`);
      return cargarDatosFa(usuario);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => bloquearFa(false));
}

function actualizarClienteFa(usuario) {
  const msg = document.getElementById("fa-mensaje");
  if (!faClienteSel) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Elegí un cliente existente de la lista para actualizarlo.",
    );
    return;
  }
  if (!validarCampos(["fa-cliente", "fa-dni", "fa-cuil", "fa-provincia"])) {
    mostrarMensajeDoc(msg, "error", "Completá los datos del cliente marcados.");
    return;
  }
  const datos = Object.assign(datosClienteFa(), {
    fila: faClienteSel.fila,
    nombreOriginal: faClienteSel.nombre,
  });
  bloquearFa(true);
  mostrarMensajeDoc(msg, "info", "Actualizando cliente...");
  llamarApiFacturacion("actualizarCliente", datos, usuario)
    .then((res) => {
      mostrarMensajeDoc(
        msg,
        "ok",
        `Cliente actualizado: ${res.cliente.nombre}`,
      );
      faClienteSel = null; // para que al recargar vuelva a tomar los datos nuevos
      return cargarDatosFa(usuario);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => bloquearFa(false));
}

// ----- Pago -----
function guardarPagoFa(usuario, confirmarRepetido) {
  const msg = document.getElementById("fa-mensaje");
  const obligatorios = [
    "fa-cuenta",
    "fa-monto",
    "fa-fecha",
    "fa-cliente",
    "fa-provincia",
  ];
  if (!faClienteSel) obligatorios.push("fa-dni", "fa-cuil"); // cliente nuevo: hacen falta para agregarlo
  if (!validarCampos(obligatorios)) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }

  const v = (id) => document.getElementById(id).value.trim();
  const datos = {
    cuenta: v("fa-cuenta"),
    monto: soloDigitos(v("fa-monto")),
    fecha: v("fa-fecha"),
    cliente: datosClienteFa(),
    confirmarRepetido: confirmarRepetido,
  };

  bloquearFa(true);
  mostrarMensajeDoc(msg, "info", "Guardando pago...");
  llamarApiFacturacion("guardarPago", datos, usuario)
    .then((res) => {
      if (res.requiereConfirmacion) {
        bloquearFa(false);
        if (window.confirm(res.mensaje)) {
          guardarPagoFa(usuario, true);
        } else {
          mostrarMensajeDoc(msg, "info", "No se guardó el pago repetido.");
        }
        return;
      }
      const pg = res.pago;
      const extra = res.clienteNuevo
        ? " — cliente nuevo agregado a CLIENTES"
        : "";
      mostrarMensajeDoc(
        msg,
        "ok",
        `Pago guardado: ${pg.nombre} – ${formatoPesos(pg.monto)} – ${pg.cuenta}${extra}`,
      );
      limpiarFormularioFa(false); // quedan CUENTA y FECHA para cargar el siguiente
      document.getElementById("fa-cliente").focus();
      return cargarDatosFa(usuario);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => bloquearFa(false));
}

// ----- Período (en base a la FECHA elegida; vacía = hoy) -----
function rangoFacturacion(tiempo, fechaISO) {
  const base = fechaISO ? new Date(fechaISO + "T00:00:00") : new Date();
  const a = base.getFullYear();
  const m = base.getMonth();
  const d = base.getDate();
  const texto = (fecha) => partesFecha(isoLocal(fecha)).texto;
  const esHoy = isoLocal(base) === hoyISO();

  if (tiempo === "DIA")
    return {
      desde: isoLocal(base),
      hasta: isoLocal(base),
      texto: `${esHoy ? "Hoy" : "Día"} ${texto(base)}`,
    };
  if (tiempo === "SEMANA") {
    const desde = new Date(a, m, d - 6);
    return {
      desde: isoLocal(desde),
      hasta: isoLocal(base),
      texto: `7 días (${texto(desde)} al ${texto(base)})`,
    };
  }
  if (tiempo === "MES") {
    return {
      desde: isoLocal(new Date(a, m, 1)),
      hasta: isoLocal(new Date(a, m + 1, 0)),
      texto: `${NOMBRES_MES[m]} ${a}`,
    };
  }
  if (tiempo === "ANIO") {
    return { desde: `${a}-01-01`, hasta: `${a}-12-31`, texto: `Año ${a}` };
  }
  return null;
}

// ----- Totales por cuenta + tabla -----
function renderTablaFa() {
  const tiempo = document.getElementById("fa-tiempo").value;
  const fechaFiltro = document.getElementById("fa-fecha-filtro");
  fechaFiltro.disabled = !tiempo; // en TODOS la fecha no se usa
  const rango = rangoFacturacion(tiempo, fechaFiltro.value);
  document.getElementById("fa-periodo").textContent = rango
    ? rango.texto
    : "Todos los pagos";

  const visibles = faPagos.filter(
    (pg) =>
      !rango ||
      (pg.fecha && pg.fecha >= rango.desde && pg.fecha <= rango.hasta),
  );

  // Totales por cuenta (las 8 cuentas siempre, más cualquier otra que aparezca en la hoja)
  const porCuenta = {};
  FA_CUENTAS.forEach((c) => (porCuenta[c] = { cantidad: 0, total: 0 }));
  visibles.forEach((pg) => {
    const c = pg.cuenta || "SIN CUENTA";
    if (!porCuenta[c]) porCuenta[c] = { cantidad: 0, total: 0 };
    porCuenta[c].cantidad++;
    porCuenta[c].total += pg.monto || 0;
  });
  const totalGeneral = visibles.reduce((s, pg) => s + (pg.monto || 0), 0);

  const cajaTotales = document.getElementById("fa-totales");
  cajaTotales.innerHTML = "";
  const tarjeta = (titulo, cantidad, total, clase) => {
    const div = document.createElement("div");
    div.className = "fa-total" + (clase ? " " + clase : "");
    const t = document.createElement("span");
    t.className = "fa-total-cuenta";
    t.textContent = titulo;
    const monto = document.createElement("strong");
    monto.textContent = formatoPesos(total);
    const cant = document.createElement("small");
    cant.textContent = `${cantidad} pago${cantidad === 1 ? "" : "s"}`;
    div.append(t, monto, cant);
    cajaTotales.appendChild(div);
  };
  Object.keys(porCuenta).forEach((c) =>
    tarjeta(
      c,
      porCuenta[c].cantidad,
      porCuenta[c].total,
      porCuenta[c].cantidad ? "" : "fa-total--vacio",
    ),
  );
  tarjeta("TOTAL", visibles.length, totalGeneral, "fa-total--general");

  document.getElementById("fa-contador").textContent =
    `(${visibles.length} de ${faPagos.length})`;

  const tbody = document.getElementById("fa-tbody");
  tbody.innerHTML = "";
  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="autos-vacio">No hay pagos en este período.</td></tr>`;
    return;
  }
  visibles.forEach((pg) => {
    const tr = document.createElement("tr");
    [
      pg.cuenta,
      pg.nombre,
      pg.cuil,
      pg.monto ? formatoPesos(pg.monto) : "",
      pg.fecha ? partesFecha(pg.fecha).texto : "",
      pg.provincia,
    ].forEach((texto, i) => {
      const td = document.createElement("td");
      td.textContent = texto;
      if (i === 3) td.className = "fa-monto";
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}
