// ===== COBRANZAS - PLANILLAS =====
const PL_URL_PLANILLAS =
  "https://drive.google.com/drive/folders/1nepv3V-VmoDgjO6atbTBGeWOo2bcHfbx";
const PL_COLUMNAS = [
  "ORD",
  "SOLI",
  "CLIENTE",
  "DNI",
  "TELÉFONOS",
  "ALTERNATIVO",
  "LOCALIDAD",
  "FEC DE ING",
  "SUP",
  "IMPORTE",
  "GASTOS",
  "FDP",
  "N° CUOTA",
  "OBSERVACIONES",
  "ESTADO",
  "PLANILLA",
];
const PL_BOTONES = [
  { estado: "PAGADO", img: "boton-pagado.png", texto: "PAGADO" },
  { estado: "NO PAGADO", img: "boton-no.png", texto: "NO PAGADO" },
  { estado: "CONGELADO", img: "boton-congelado.png", texto: "CONGELADO" },
  { estado: "NO ABONA", img: "boton-noabona.png", texto: "NO ABONA" },
  { estado: "BAJA", img: "boton-baja.png", texto: "FIRMÓ BAJA" },
  { estado: "", img: "boton-limpiar.png", texto: "QUITAR ESTADO" },
];
const PL_CLASE_ESTADO = {
  PAGADO: "pl-e-pagado",
  "NO PAGADO": "pl-e-nopagado",
  CONGELADO: "pl-e-congelado",
  "NO ABONA": "pl-e-noabona",
  BAJA: "pl-e-baja",
};

let plFilas = [];
let plSeleccion = null; // índice en plFilas
let plOcupado = false;

// Datos que se pasan a otras páginas
let clienteParaCobrar = null;
let clienteParaObservacion = null;

function renderCobranzasPlanillas(usuario) {
  const main = document.getElementById("app-main");
  plFilas = [];
  plSeleccion = null;
  plOcupado = false;
  const esAdmct = usuario.rol === "ADMCT";

  const botonesEstado = PL_BOTONES.map(
    (b, i) => `
      <button type="button" class="pl-estado-btn" data-boton="${i}" disabled>
        <img src="img/botones/${b.img}" alt=""><span>${b.texto}</span>
      </button>`,
  ).join("");

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="doc-form" id="form-pl">
        <p class="doc-form-subtitulo">BUSCAR CLIENTE</p>

        <div class="doc-form-row">
          <div class="doc-field pl-field-soli">
            <label for="pl-soli">SOLI</label>
            <input type="text" id="pl-soli" autocomplete="off">
          </div>
          <div class="doc-field doc-field--grow">
            <label for="pl-nombre">NOMBRE</label>
            <input type="text" id="pl-nombre" autocomplete="off">
          </div>
          <div class="doc-field">
            <label for="pl-dni">DNI</label>
            <input type="text" id="pl-dni" inputmode="numeric" autocomplete="off">
          </div>
        </div>

        <div class="pl-acciones">
          <div class="pl-estados">${botonesEstado}</div>
          <div class="doc-field pl-field-planilla">
            <label for="pl-planilla">PLANILLA</label>
            <select id="pl-planilla" ${esAdmct ? "disabled" : ""}>
              <option value="">TODAS</option>
              <option value="LA RIOJA">LA RIOJA</option>
              <option value="COSTA">COSTA</option>
              <option value="CATAMARCA">CATAMARCA</option>
            </select>
          </div>
        </div>

        <p class="doc-form-mensaje" id="pl-mensaje" hidden></p>
      </div>

      <p class="pl-seleccion" id="pl-seleccion">Tocá una fila para seleccionar un cliente.</p>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">CLIENTES <span id="pl-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla pl-tabla">
            <thead><tr>${PL_COLUMNAS.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
            <tbody id="pl-tbody">
              <tr><td colspan="16" class="autos-vacio">Cargando clientes...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="doc-form-botones" id="pl-botones">
        <button type="button" class="doc-btn" id="pl-cobrar" disabled>COBRAR</button>
        <button type="button" class="doc-btn" id="pl-observacion">AGREGAR<br>OBSERVACIÓN</button>
        <a href="${PL_URL_PLANILLAS}" target="_blank" rel="noopener" class="doc-btn">VER<br>PLANILLAS</a>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  if (esAdmct) $("pl-planilla").value = "CATAMARCA";

  // Filtros en tiempo real
  $("pl-soli").addEventListener("input", plRender);
  $("pl-nombre").addEventListener("input", plRender);
  $("pl-dni").addEventListener("input", (e) => {
    e.target.value = formatoMiles(e.target.value);
    plRender();
  });
  $("pl-planilla").addEventListener("change", plRender);

  // Selección de fila
  $("pl-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-i]");
    if (!tr) return;
    const i = Number(tr.dataset.i);
    plSeleccion = plSeleccion === i ? null : i;
    plRender();
  });

  // Botones de estado
  document.querySelectorAll(".pl-estado-btn").forEach((btn) => {
    btn.addEventListener("click", () =>
      plCambiarEstado(PL_BOTONES[btn.dataset.boton].estado, usuario),
    );
  });

  $("pl-cobrar").addEventListener("click", () => {
    const r = plFilas[plSeleccion];
    if (!r) return;
    clienteParaCobrar = {
      soli: r.soli,
      cliente: r.cliente,
      dni: soloDigitos(r.celdas[3]),
      localidad: r.celdas[6],
      importe: soloDigitos(String(r.celdas[9]).split(",")[0]),
      cuota: r.celdas[12],
      planilla: r.planilla,
    };
    navegarA("cobranzas-cobrar");
  });

  $("pl-observacion").addEventListener("click", () => {
    const r = plFilas[plSeleccion];
    clienteParaObservacion = r
      ? { soli: r.soli, cliente: r.cliente, dni: r.dni, planilla: r.planilla }
      : null; // sin cliente elegido: abre la página vacía
    navegarA("cobranzas-observaciones");
  });

  plCargar(usuario);
}

// ----- Datos -----
function plCargar(usuario) {
  return llamarApiCobranzas("listarPlanilla", {}, usuario)
    .then((res) => {
      if (!Array.isArray(res.filas))
        throw new Error("la API respondió sin datos");
      plFilas = res.filas.map((f, i) => {
        const celdas = f.slice(0, 16);
        while (celdas.length < 16) celdas.push("");
        const planilla = celdas[15].toUpperCase();
        // En CATAMARCA L = CTA y M = FDP: se ordena para que FDP y N° CUOTA queden siempre en la misma columna
        if (planilla === "CATAMARCA")
          [celdas[11], celdas[12]] = [celdas[12], celdas[11]];
        return {
          i: i,
          celdas: celdas,
          soli: celdas[1],
          cliente: celdas[2].replace(/\s+/g, " "),
          planilla: planilla,
          estado: celdas[14].toUpperCase(),
          claveNombre: plClave(celdas[2]),
          dni: soloDigitos(celdas[3]),
        };
      });
      plRender();
    })
    .catch((err) => {
      document.getElementById("pl-tbody").innerHTML =
        `<tr><td colspan="16" class="autos-vacio">No se pudieron cargar los clientes: ${plEsc(err.message)}</td></tr>`;
    });
}

// ----- Tabla + filtros -----
function plRender() {
  const $ = (id) => document.getElementById(id);
  const fSoli = $("pl-soli").value.trim().toUpperCase();
  const fPalabras = plClaveConEspacios($("pl-nombre").value)
    .split(" ")
    .filter(Boolean);
  const fDni = soloDigitos($("pl-dni").value);
  const fPlanilla = $("pl-planilla").value;

  const visibles = plFilas.filter(
    (r) =>
      (!fSoli || r.soli.toUpperCase().includes(fSoli)) &&
      (!fDni || r.dni.includes(fDni)) &&
      (!fPlanilla || r.planilla === fPlanilla) &&
      fPalabras.every((p) => r.claveNombre.includes(p)),
  );

  // Si la fila elegida quedó filtrada, se deselecciona
  if (plSeleccion !== null && !visibles.some((r) => r.i === plSeleccion))
    plSeleccion = null;

  $("pl-contador").textContent = `(${visibles.length} de ${plFilas.length})`;

  const tbody = $("pl-tbody");
  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="16" class="autos-vacio">No hay clientes con esos filtros.</td></tr>`;
  } else {
    tbody.innerHTML = visibles
      .map((r) => {
        const clases = [
          PL_CLASE_ESTADO[r.estado] || "",
          r.i === plSeleccion ? "is-seleccionado" : "",
        ].join(" ");
        return `<tr data-i="${r.i}" class="${clases}">${r.celdas.map((c) => `<td>${plEsc(c)}</td>`).join("")}</tr>`;
      })
      .join("");
  }
  plActualizarBotones();
}

function plActualizarBotones() {
  const r = plFilas[plSeleccion];
  const hay = !!r && !plOcupado;
  document
    .querySelectorAll(".pl-estado-btn")
    .forEach((b) => (b.disabled = !hay));
  document.getElementById("pl-cobrar").disabled = !hay;
  document.getElementById("pl-observacion").disabled = plOcupado;
  document.getElementById("pl-seleccion").textContent = r
    ? `Seleccionado: ${r.cliente} · Soli ${r.soli} · ${r.planilla}${r.estado ? " · " + r.estado : ""}`
    : "Tocá una fila para seleccionar un cliente.";
}

// ----- Cambiar estado -----
function plCambiarEstado(estado, usuario) {
  const r = plFilas[plSeleccion];
  if (!r || plOcupado) return;
  const msg = document.getElementById("pl-mensaje");
  const pregunta = estado
    ? `¿Marcar a ${r.cliente} (Soli ${r.soli} – ${r.planilla}) como ${estado}?`
    : `¿Quitar el estado de ${r.cliente} (Soli ${r.soli} – ${r.planilla})?`;
  if (!window.confirm(pregunta)) return;

  plOcupado = true;
  plActualizarBotones();
  mostrarMensajeDoc(msg, "info", "Actualizando la planilla...");

  llamarApiCobranzas(
    "cambiarEstado",
    { soli: r.soli, cliente: r.cliente, planilla: r.planilla, estado: estado },
    usuario,
  )
    .then(() => {
      r.estado = estado;
      r.celdas[14] = estado;
      mostrarMensajeDoc(
        msg,
        "ok",
        estado
          ? `${r.cliente}: estado actualizado a ${estado}.`
          : `${r.cliente}: estado quitado.`,
      );
    })
    .catch((err) =>
      mostrarMensajeDoc(msg, "error", "No se pudo actualizar: " + err.message),
    )
    .finally(() => {
      plOcupado = false;
      plRender();
    });
}

// ----- Auxiliares -----
function plClave(texto) {
  return plClaveConEspacios(texto).replace(/\s+/g, "");
}
function plClaveConEspacios(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}
function plEsc(texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
