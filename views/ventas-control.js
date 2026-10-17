// ===== VENTAS - CONTROL SCORING (solo ADMLR) =====
// Usa funciones de otros archivos: caAsegurarOpcion, CA_URL_LISTAS, CA_MARCAS_DEFECTO (ventas-cargar.js),
// eqClave (ventas-equipos.js), veEsc (ventas-vendedores.js), FOTOS_VEHICULOS y LOGOS_MARCAS (js/fotos-vehiculos.js)

// Tabla fija de gastos administrativos según el valor del vehículo
const CT_GASTOS = [
  { hasta: 4000000, texto: "HASTA 4M", uno: 80000, dos: 40000 },
  { hasta: 10000000, texto: "4M - 10M", uno: 150000, dos: 75000 },
  { hasta: 15000000, texto: "10M - 15M", uno: 200000, dos: 100000 },
  { hasta: 20000000, texto: "15M - 20M", uno: 250000, dos: 125000 },
  { hasta: 30000000, texto: "20M - 30M", uno: 300000, dos: 150000 },
  { hasta: Infinity, texto: "30M EN ADEL.", uno: 400000, dos: 200000 },
];

// Pasos del progreso (el scoring pesa más que el resto). Suman 100.
const CT_PASOS = [
  { clave: "presentada", texto: "PRESENTADA", peso: 8 },
  { clave: "doc", texto: "DOC", peso: 8 },
  { clave: "fir", texto: "FIRMA", peso: 8 },
  { clave: "sco", texto: "SCORING", peso: 28 },
  { clave: "agendado", texto: "AGENDADO", peso: 8 },
  { clave: "msj1", texto: "MSJ 1", peso: 8 },
  { clave: "msj2", texto: "MSJ 2", peso: 8 },
  { clave: "cuaderno", texto: "CUADERNO", peso: 8 },
  { clave: "supChk", texto: "SUPERVISOR", peso: 8 },
  { clave: "planillaChk", texto: "PLANILLA", peso: 8 },
];

const CT_MESES_CORTOS = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SEP",
  "OCT",
  "NOV",
  "DIC",
];

// [campo de la API, id del formulario, tipo]
const CT_CAMPOS = [
  ["soli", "ct-soli", "num"],
  ["cliente", "ct-cliente", "texto"],
  ["dni", "ct-dni", "num"],
  ["tel1", "ct-tel1", "num"],
  ["tel2", "ct-tel2", "num"],
  ["localidad", "ct-localidad", "texto"],
  ["ingreso", "ct-ingreso", "texto"],
  ["monto", "ct-monto", "num"],
  ["gps", "ct-gps", "num"],
  ["fdp", "ct-fdp", "texto"],
  ["modalidad", "ct-modalidad", "texto"],
  ["obs", "ct-obs", "texto"],
  ["obsSco", "ct-obssco", "texto"],
  ["estado", "ct-estado", "texto"],
  ["sup", "ct-sup", "texto"],
  ["vendedor", "ct-vendedor", "texto"],
  ["planilla", "ct-planilla", "texto"],
  ["fir", "ct-fir", "texto"],
  ["doc", "ct-doc", "texto"],
  ["cta", "ct-cta", "texto"],
  ["gpsAdel", "ct-gpsadel", "texto"],
  ["retira", "ct-retira", "texto"],
  ["marca", "ct-marca", "texto"],
  ["version", "ct-version", "texto"],
  ["mod", "ct-mod", "texto"],
  ["lista", "ct-lista", "texto"],
  ["precio", "ct-precio", "num"],
  ["gastosMin", "ct-gastosmin", "texto"],
  ["agendado", "ct-agendado", "check"],
  ["msj1", "ct-msj1", "check"],
  ["msj2", "ct-msj2", "check"],
  ["exc", "ct-exc", "check"],
];
const CT_OBLIGATORIOS = [
  "ct-soli",
  "ct-cliente",
  "ct-dni",
  "ct-tel1",
  "ct-localidad",
  "ct-ingreso",
  "ct-monto",
  "ct-estado",
  "ct-sup",
  "ct-vendedor",
];
const CT_MILES = ["ct-dni", "ct-monto", "ct-gps", "ct-precio"];
const CT_DIGITOS = ["ct-soli", "ct-tel1", "ct-tel2", "ct-cuota-extra"];

let ctResp = null; // listas para los desplegables
let ctVenta = null; // venta tal como está en la hoja (para comparar al actualizar)
let ctOpciones = []; // resultados de búsqueda con varias ventas
let ctUsuario = null;
let ctOcupado = false;
let ctCuotaSim = null; // cuota elegida en la línea de tiempo (solo simulación)
let ctAnios = {}; // ventas por año

function renderVentasControl(usuario) {
  const main = document.getElementById("app-main");
  ctResp = null;
  ctVenta = null;
  ctOpciones = [];
  ctUsuario = usuario;
  ctOcupado = false;
  ctCuotaSim = null;
  ctAnios = {};

  if (usuario.rol !== "ADMLR") {
    main.innerHTML = `<p class="cu-sin-acceso">CONTROL está disponible solo para Administración La Rioja.</p>`;
    return;
  }

  const campo = (id, etiqueta, control) =>
    `<div class="doc-field ca-campo"><label for="${id}">${etiqueta}</label>${control}</div>`;
  const monto = (id) =>
    `<div class="doc-input-monto"><span>$</span><input type="text" id="${id}" inputmode="numeric"></div>`;
  const select = (id) =>
    `<select id="${id}"><option value="">Seleccionar...</option></select>`;
  const tel = (id, etiqueta) =>
    campo(
      id,
      etiqueta,
      `<input type="text" id="${id}" inputmode="numeric">
      <button type="button" class="doc-btn-icono ca-wsp" data-tel="${id}" title="Abrir WhatsApp">
        <img src="img/botones/boton-wsp.png" alt="WhatsApp"></button>`,
    );
  const siNo = (id, etiqueta) => `
    <div class="ca-sino">
      <label for="${id}">${etiqueta}</label>
      <select id="${id}"><option value=""></option><option value="SI">SI</option><option value="NO">NO</option></select>
    </div>`;
  const check = (id, etiqueta) => `
    <label class="ct-check" for="${id}"><span>${etiqueta}</span><input type="checkbox" id="${id}"></label>`;

  const hoy = new Date();
  const opcMeses = MESES.map(
    (m, i) => `<option value="${i + 1}">${m}</option>`,
  ).join("");
  let opcAnios = "";
  for (let a = hoy.getFullYear(); a >= 2020; a--)
    opcAnios += `<option value="${a}">${a}</option>`;

  main.innerHTML = `
    <section class="doc-form-section" id="ct-pagina">
      <!-- ===== 1ra PARTE: CLIENTE Y VENTA ===== -->
      <div class="ca-layout" id="form-ct">
        <div class="ca-botones">
          <button type="button" class="au-btn" id="ct-buscar" title="Buscar por SOLI, cliente o DNI">
            <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
          <button type="button" class="au-btn" id="ct-limpiar" title="Limpiar formulario">
            <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          <button type="button" class="au-btn" id="ct-actualizar" title="Actualizar venta" disabled>
            <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>
          <button type="button" class="au-btn" id="ct-sco-si" title="Pasó scoring (SI)" disabled>
            <img src="img/botones/boton-si.png" alt="Scoring SI"></button>
          <button type="button" class="au-btn" id="ct-sco-no" title="No pasó scoring (NO)" disabled>
            <img src="img/botones/boton-no.png" alt="Scoring NO"></button>
          <button type="button" class="au-btn" id="ct-agregar" title="Agregar venta">
            <img src="img/botones/boton-agregar.png" alt="Agregar"></button>
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">INFORMACIÓN CLIENTE</p>
          ${campo("ct-soli", "N° CONTRATO", `<input type="text" id="ct-soli" inputmode="numeric" autocomplete="off">`)}
          ${campo("ct-cliente", "CLIENTE", `<input type="text" id="ct-cliente" autocomplete="off">`)}
          ${campo("ct-dni", "DOCUMENTO", `<input type="text" id="ct-dni" inputmode="numeric">`)}
          ${tel("ct-tel1", "TELEFONO 1")}
          ${tel("ct-tel2", "TELEFONO 2")}
          ${campo("ct-localidad", "LOCALIDAD", `<input type="text" id="ct-localidad">`)}
          ${campo("ct-ingreso", "INGRESO", `<input type="date" id="ct-ingreso">`)}
          ${campo("ct-monto", "MONTO", monto("ct-monto"))}
          ${campo("ct-gps", "GASTOS", monto("ct-gps"))}
          ${campo("ct-fdp", "FECHA DE PAGO", select("ct-fdp"))}
          ${campo("ct-modalidad", "MODALIDAD", select("ct-modalidad"))}
          ${campo("ct-obs", "OBSERVACIONES", `<textarea id="ct-obs" rows="2"></textarea>`)}
          ${campo("ct-obssco", "OBS. SCORING", `<textarea id="ct-obssco" rows="2"></textarea>`)}
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">INFORMACIÓN VENTA</p>
          ${campo(
            "ct-estado",
            "ESTADO",
            `<select id="ct-estado">
            <option value="">Seleccionar...</option><option value="PRESENTADA">PRESENTADA</option>
            <option value="SEÑADA">SEÑADA</option><option value="ANULADA">ANULADA</option></select>`,
          )}
          ${campo("ct-sup", "SUPERVISOR", select("ct-sup"))}
          ${campo("ct-vendedor", "VENDEDOR", select("ct-vendedor"))}
          ${campo("ct-planilla", "PLANILLA", select("ct-planilla"))}
          <div class="ca-sinos">
            ${siNo("ct-fir", "FIRMA")}
            ${siNo("ct-doc", "DNI")}
            ${siNo("ct-cta", "CTA")}
            ${siNo("ct-gpsadel", "GPS")}
          </div>
          ${campo("ct-retira", "RETIRA", select("ct-retira"))}

          <p class="ca-subtitulo">VEHÍCULO</p>
          ${campo("ct-marca", "MARCA", select("ct-marca"))}
          ${campo("ct-version", "VERSION", `<input type="text" id="ct-version">`)}
          ${campo("ct-mod", "MODELO", select("ct-mod"))}
          ${campo("ct-lista", "LISTA", select("ct-lista"))}
          ${campo("ct-precio", "PRECIO", monto("ct-precio"))}
          <div class="ct-checks">
            ${check("ct-agendado", "AGEN.")}
            ${check("ct-msj1", "MSJ1")}
            ${check("ct-msj2", "MSJ2")}
            ${check("ct-exc", "EXC")}
          </div>
        </div>
      </div>

      <p class="ca-estado-texto" id="ct-estado-texto"></p>
      <div class="ca-resultados" id="ct-resultados" hidden></div>
      <p class="doc-form-mensaje" id="ct-mensaje" hidden></p>

      <!-- ===== PROGRESO ===== -->
      <div class="ct-progreso">
        <div class="ct-progreso-cab"><span>PROGRESO DE LA VENTA</span><strong id="ct-pct">0%</strong></div>
        <div class="ct-barra"><div class="ct-barra-relleno" id="ct-barra"></div></div>
        <div class="ct-pasos" id="ct-pasos"></div>
      </div>

      <!-- ===== 2da PARTE: EXC Y GPS ===== -->
      <div class="ct-titulo-fila">
        <h2 class="ct-titulo">CONTROL EXC Y GPS</h2>
        <a href="${CA_URL_LISTAS}" target="_blank" rel="noopener" class="doc-btn ct-ver-lista">VER LISTA</a>
      </div>

      <div class="ct-vehiculo">
        <div class="ct-foto"><img id="ct-foto" src="img/iconos/icono-vehiculos.png" alt=""></div>
        <div class="ct-veh-datos">
          <div class="ct-veh-linea">
            <span id="ct-v-marca">MARCA</span><span id="ct-v-version">Versión</span><span id="ct-v-mod">Modelo</span>
          </div>
          <small>Precio</small>
          <strong id="ct-v-precio">$0</strong>
          <div class="ct-veh-lista">Mes de <b id="ct-v-lista">—</b></div>
        </div>
      </div>

      <div class="ct-gmin-fila">
        <div class="doc-field ct-gmin">
          <label for="ct-gastosmin">GASTOS MIN.</label>
          <select id="ct-gastosmin"><option value=""></option><option value="SI">SI</option><option value="NO">NO</option></select>
        </div>
        <div class="ct-porc"><span>1%</span><b id="ct-uno">$0</b></div>
        <div class="ct-aviso-exc" id="ct-aviso-exc"></div>
        <div class="ct-porc"><span>3%</span><b id="ct-tres">$0</b></div>
      </div>

      <div class="ct-bloques">
        <div class="ct-gastos">
          <table>
            <thead><tr><th>PRECIO</th><th>1 PARTE</th><th>2 PARTES</th></tr></thead>
            <tbody id="ct-gastos-tbody">
              ${CT_GASTOS.map((g, i) => `<tr data-i="${i}"><td>${g.texto}</td><td>${formatoPesos(g.uno)}</td><td>${formatoPesos(g.dos)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="ct-presupuesto">
          <div class="ct-retira-titulo"><span>RETIRA EN:</span><b id="ct-retira-txt">—</b></div>
          <div class="ct-linea" id="ct-linea"></div>
          <div class="ct-pres-fila"><span>A FAVOR</span><div><small id="ct-afavor-det"></small><strong id="ct-afavor">—</strong></div></div>
          <div class="ct-pres-fila"><span>OBJETIVO</span><div><small id="ct-objetivo-det"></small><strong id="ct-objetivo">—</strong></div></div>
          <div class="ct-pres-fila"><span>ENTREGA</span><div><small>OBJETIVO - A FAVOR</small><strong id="ct-entrega">—</strong></div></div>
        </div>
      </div>

      <!-- ===== 3ra PARTE: VENTAS X MES ===== -->
      <h2 class="ct-titulo ct-titulo--centro">VENTAS X MES</h2>
      <div class="da-filtros ct-filtros">
        <div class="doc-field"><label for="ct-mes">MES</label>
          <select id="ct-mes"><option value="">TODO EL AÑO</option>${opcMeses}</select></div>
        <div class="doc-field"><label for="ct-anio">AÑO</label><select id="ct-anio">${opcAnios}</select></div>
        <button type="button" class="doc-btn ct-recargar" id="ct-recargar" title="Volver a leer las ventas de la hoja">🔄 RECARGAR</button>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">VENTAS <span id="ct-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla ct-tabla">
            <thead><tr>
              <th>SOLI</th><th>CLIENTE</th><th>DNI</th><th>TEL1</th><th>TEL2</th><th>LOCALIDAD</th><th>INGRESO</th>
              <th>SUP</th><th>MONTO</th><th>GPS</th><th>FDP</th><th>OBS</th><th>VENDEDOR</th><th>ESTADO</th>
              <th>ESTADO INICIAL</th><th>SCO</th><th>ESTADO FINAL</th><th>EXC</th><th>FECHA SCO</th><th>OBS SCORING</th>
              <th>MARCA</th><th>VERSIÓN</th><th>MOD</th><th>PRECIO</th><th>LISTA</th><th>GASTOS MIN</th><th>RETIRA</th>
              <th>PLANILLA</th><th>MODALIDAD</th>
            </tr></thead>
            <tbody id="ct-tbody"><tr><td colspan="29" class="autos-vacio">Cargando ventas...</td></tr></tbody>
          </table>
        </div>
      </div>

      <div class="ct-resumen">
        <div class="ct-equipos">
          <h3>EQUIPOS DEL MES</h3>
          <table>
            <thead><tr><th>EQUIPO</th><th>PRESENTADAS</th><th>PASARON SCO</th><th>TOTAL PRESENTADAS</th><th>TOTAL SCORING</th></tr></thead>
            <tbody id="ct-equipos-tbody"></tbody>
          </table>
        </div>
        <div class="ct-podios">
          <div class="ct-podio-caja"><h3>PODIO PRESENTADAS</h3><div class="ct-podio" id="ct-podio-pres"></div></div>
          <div class="ct-podio-caja"><h3>PODIO SCORING</h3><div class="ct-podio" id="ct-podio-sco"></div></div>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  $("ct-mes").value = String(hoy.getMonth() + 1);
  $("ct-anio").value = String(hoy.getFullYear());

  // Formatos + refresco en vivo de progreso, vehículo y presupuesto
  $("form-ct").addEventListener("input", (e) => {
    const el = e.target;
    el.classList.remove("is-invalid");
    if (CT_DIGITOS.includes(el.id)) el.value = soloDigitos(el.value);
    if (CT_MILES.includes(el.id)) el.value = formatoMiles(el.value);
    ctRefrescar();
  });
  $("form-ct").addEventListener("change", (e) => {
    e.target.classList.remove("is-invalid");
    if (e.target.id === "ct-retira") ctReiniciarSimulacion();
    if (e.target.id === "ct-vendedor") ctPrecargarDesdeVendedor();
    ctRefrescar();
  });
  $("ct-gastosmin").addEventListener("change", ctRefrescar);

  document
    .querySelectorAll("#form-ct .ca-wsp")
    .forEach((b) =>
      b.addEventListener("click", () => ctWhatsapp(b.dataset.tel)),
    );

  $("ct-buscar").addEventListener("click", () => ctBuscar(null));
  $("ct-limpiar").addEventListener("click", () => ctLimpiar(false));
  $("ct-actualizar").addEventListener("click", () => ctActualizar(false));
  $("ct-sco-si").addEventListener("click", () => ctScoring("SI", false));
  $("ct-sco-no").addEventListener("click", () => ctScoring("NO", false));
  $("ct-agregar").addEventListener("click", ctAgregar);

  $("ct-resultados").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) ctCargarVenta(ctOpciones[Number(b.dataset.i)]);
  });

  $("ct-mes").addEventListener("change", ctRenderMes);
  $("ct-anio").addEventListener("change", () => ctCargarAnio(false));
  $("ct-recargar").addEventListener("click", ctRecargar);
  $("ct-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    const v = (ctAnios[$("ct-anio").value] || []).find(
      (x) => x.fila === Number(tr.dataset.fila),
    );
    if (v) {
      ctCargarVenta(v);
      $("ct-pagina").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  ctArmarLinea();
  ctLimpiar(false);
  ctCargarDatos();
  ctCargarAnio(false);
}

// ----- Datos iniciales -----
function ctCargarDatos() {
  const msg = document.getElementById("ct-mensaje");
  mostrarMensajeDoc(msg, "info", "Cargando datos...");
  return llamarApiVentas("datosControl", {}, ctUsuario)
    .then((res) => {
      ctResp = res;
      const l = res.listas || {};
      const hoy = new Date().getFullYear();
      const modelos =
        l.mod && l.mod.length
          ? l.mod
          : Array.from({ length: hoy - 2012 }, (_, i) =>
              String(2013 + i),
            ).concat(["0 KM"]);
      const marcas =
        l.marca && l.marca.length
          ? l.marca
          : CA_MARCAS_DEFECTO.concat(["KAMAX"]);
      ctOpciones_("ct-fdp", l.fdp || []);
      ctOpciones_("ct-modalidad", l.modalidad || []);
      ctOpciones_("ct-marca", marcas);
      ctOpciones_("ct-mod", modelos);
      ctOpciones_("ct-lista", l.lista && l.lista.length ? l.lista : MESES);
      ctOpciones_("ct-retira", l.retira || []);
      ctOpciones_("ct-planilla", l.planilla || []);
      ctOpciones_("ct-sup", res.equipos || []);
      ctLlenarVendedores();
      msg.hidden = true;

      // Venta elegida desde EQUIPOS
      if (typeof ventaParaControl !== "undefined" && ventaParaControl) {
        const soli = ventaParaControl.soli;
        ventaParaControl = null;
        ctBuscar({ soli: soli });
      } else {
        ctLimpiar(false);
      }
    })
    .catch((err) =>
      mostrarMensajeDoc(
        msg,
        "error",
        "No se pudieron cargar los datos: " + err.message,
      ),
    );
}

function ctOpciones_(id, valores) {
  const sel = document.getElementById(id);
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  valores.forEach((v) => sel.appendChild(new Option(v, v)));
}

function ctLlenarVendedores() {
  const sel = document.getElementById("ct-vendedor");
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  const ordenados = (ctResp.vendedores || [])
    .slice()
    .sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
    );
  [
    ["ACTIVOS", ordenados.filter((v) => v.estado !== "INACTIVO"), ""],
    [
      "INACTIVOS",
      ordenados.filter((v) => v.estado === "INACTIVO"),
      " (inactivo)",
    ],
  ].forEach(([titulo, lista, sufijo]) => {
    if (!lista.length) return;
    const grupo = document.createElement("optgroup");
    grupo.label = titulo;
    lista.forEach((v) => {
      const op = new Option(v.nombre + sufijo, v.nombre);
      if (sufijo) op.className = "eq-op-inactivo";
      grupo.appendChild(op);
    });
    sel.appendChild(grupo);
  });
}

// Venta nueva: al elegir vendedor se precargan su equipo y su planilla (editables)
function ctPrecargarDesdeVendedor() {
  if (ctVenta || !ctResp) return;
  const nombre = document.getElementById("ct-vendedor").value;
  const v = (ctResp.vendedores || []).find(
    (x) => eqClave(x.nombre) === eqClave(nombre),
  );
  if (!v) return;
  const sup = document.getElementById("ct-sup");
  if ([...sup.options].some((o) => o.value === v.equipo)) sup.value = v.equipo;
  caAsegurarOpcion(
    "ct-planilla",
    /CAT/i.test(v.prov || "") ? "CATAMARCA" : "LA RIOJA",
  );
}

// ----- Formulario -----
function ctFormObjeto() {
  const o = {};
  CT_CAMPOS.forEach(([c, id, tipo]) => {
    const el = document.getElementById(id);
    if (tipo === "check") o[c] = el.checked;
    else if (tipo === "num") o[c] = soloDigitos(el.value);
    else o[c] = el.value.trim();
  });
  return o;
}

function ctCargarVenta(v) {
  if (!v) return;
  ctVenta = Object.assign({}, v);
  CT_CAMPOS.forEach(([c, id, tipo]) => {
    const el = document.getElementById(id);
    const valor = v[c];
    if (tipo === "check") el.checked = valor === true;
    else if (el.tagName === "SELECT") caAsegurarOpcion(id, valor || "");
    else if (CT_MILES.includes(id))
      el.value = valor ? formatoMiles(String(valor)) : "";
    else el.value = valor || "";
    el.classList.remove("is-invalid");
  });
  document.getElementById("ct-resultados").hidden = true;
  ctReiniciarSimulacion();
  ctRefrescar();
  ctRenderMes(); // marca la fila seleccionada
}

function ctLimpiar(conservarMensaje) {
  const $ = (id) => document.getElementById(id);
  ctVenta = null;
  CT_CAMPOS.forEach(([, id, tipo]) => {
    const el = $(id);
    if (tipo === "check") el.checked = false;
    else el.value = "";
    el.classList.remove("is-invalid");
  });
  $("ct-ingreso").value = hoyISO();
  $("ct-estado").value = "PRESENTADA";
  $("ct-resultados").hidden = true;
  if (!conservarMensaje) $("ct-mensaje").hidden = true;
  ctReiniciarSimulacion();
  ctRefrescar();
  ctRenderMes();
}

function ctActualizarModo() {
  const $ = (id) => document.getElementById(id);
  const hay = !!ctVenta;
  $("ct-buscar").disabled = ctOcupado;
  $("ct-limpiar").disabled = ctOcupado;
  $("ct-agregar").disabled = ctOcupado || hay;
  $("ct-actualizar").disabled = ctOcupado || !hay;
  $("ct-sco-si").disabled = ctOcupado || !hay;
  $("ct-sco-no").disabled = ctOcupado || !hay;
  $("ct-estado-texto").textContent = hay
    ? `SOLI ${ctVenta.soli} – ${ctVenta.cliente} · SCORING: ${ctVenta.sco || "PENDIENTE"}${ctVenta.fechaSco ? " (" + ctVenta.fechaSco + ")" : ""} · ${ctVenta.estadoFinal || ""}`
    : "";
}

// Todo lo que depende del formulario y se calcula en vivo
function ctRefrescar() {
  ctActualizarModo();
  ctRenderProgreso();
  ctRenderVehiculo();
  ctActualizarLinea();
}

// ----- Progreso -----
function ctRenderProgreso() {
  const f = ctFormObjeto();
  const v = ctVenta || {};
  const ok = {
    presentada: f.estado === "PRESENTADA",
    doc: f.doc === "SI",
    fir: f.fir === "SI",
    sco: v.sco === "SI",
    agendado: f.agendado,
    msj1: f.msj1,
    msj2: f.msj2,
    cuaderno: v.cuaderno === true,
    supChk: v.supChk === true,
    planillaChk: v.planillaChk === true,
  };
  const pct = CT_PASOS.reduce((s, p) => s + (ok[p.clave] ? p.peso : 0), 0);
  document.getElementById("ct-pct").textContent = pct + "%";
  const barra = document.getElementById("ct-barra");
  barra.style.width = pct + "%";
  barra.className =
    "ct-barra-relleno" +
    (pct >= 100 ? " is-completo" : pct >= 60 ? " is-medio" : "");
  document.getElementById("ct-pasos").innerHTML = CT_PASOS.map(
    (p) =>
      `<span class="ct-paso ${ok[p.clave] ? "is-ok" : ""}">${ok[p.clave] ? "✓" : "✗"} ${p.texto}</span>`,
  ).join("");
}

// ----- 2da parte: vehículo, 1% / 3%, gastos -----
function ctRenderVehiculo() {
  const f = ctFormObjeto();
  const $ = (id) => document.getElementById(id);
  const precio = Number(f.precio) || 0;
  const monto = Number(f.monto) || 0;

  $("ct-v-marca").textContent = f.marca || "MARCA";
  $("ct-v-version").textContent = f.version || "Versión";
  $("ct-v-mod").textContent = f.mod || "Modelo";
  $("ct-v-precio").textContent = formatoPesos(precio);
  $("ct-v-lista").textContent = f.lista || "—";

  const foto = ctBuscarFoto(f.marca, f.version, f.mod);
  const img = $("ct-foto");
  if (img.getAttribute("src") !== foto.src) img.setAttribute("src", foto.src);
  img.classList.toggle("is-logo", !foto.esFoto);

  const uno = Math.round(precio * 0.01);
  const tres = Math.round(precio * 0.03);
  $("ct-uno").textContent = formatoPesos(uno);
  $("ct-tres").textContent = formatoPesos(tres);

  const aviso = $("ct-aviso-exc");
  aviso.className = "ct-aviso-exc";
  aviso.textContent = "";
  if (precio && monto) {
    if (monto > tres) {
      aviso.textContent = `EXCEDENTE DE ${formatoPesos(monto - tres)}`;
      aviso.classList.add("is-excedente");
    } else if (monto < uno) {
      aviso.textContent = `FALTANTE DE ${formatoPesos(uno - monto)}`;
      aviso.classList.add("is-faltante");
    }
  }

  const idx = precio ? CT_GASTOS.findIndex((g) => precio <= g.hasta) : -1;
  document
    .querySelectorAll("#ct-gastos-tbody tr")
    .forEach((tr) =>
      tr.classList.toggle("is-activo", Number(tr.dataset.i) === idx),
    );
}

// Foto por marca + versión (prefiere el mismo año); si no hay, el logo de la marca
function ctBuscarFoto(marca, version, mod) {
  const alias = { VW: "VOLKSWAGEN", CHEVY: "CHEVROLET" };
  let m = String(marca || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toUpperCase();
  m = alias[m] || m;
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]/g, "");
  const v = norm(version).replace(/cc$/, "");
  const lista =
    (typeof FOTOS_VEHICULOS !== "undefined" && FOTOS_VEHICULOS[m]) || [];
  if (v) {
    const candidatos = lista.filter((ruta) =>
      norm(ruta.split("/").pop()).includes(v),
    );
    if (candidatos.length) {
      const anio = /^\d{4}$/.test(mod) ? mod : "";
      candidatos.sort(
        (a, b) =>
          (anio && b.includes(anio) ? 1 : 0) -
            (anio && a.includes(anio) ? 1 : 0) || a.length - b.length,
      );
      return { src: candidatos[0], esFoto: true };
    }
  }
  const logo = typeof LOGOS_MARCAS !== "undefined" ? LOGOS_MARCAS[m] : "";
  return { src: logo || "img/iconos/icono-vehiculos.png", esFoto: false };
}

// ----- 2da parte: línea de tiempo y presupuesto -----
function ctArmarLinea() {
  const cont = document.getElementById("ct-linea");
  let html = '<div class="ct-linea-track">';
  for (let i = 0; i <= 6; i++) {
    html += `
      <button type="button" class="ct-punto" data-cuota="${i}" ${i === 0 ? "disabled" : ""}>
        <small class="ct-punto-mes"></small><span class="ct-punto-dot"></span><b>${i === 0 ? "SUS" : i}</b>
      </button>`;
  }
  html += `
      <div class="ct-punto ct-punto-extra">
        <small class="ct-punto-mes" id="ct-extra-mes"></small>
        <input type="text" id="ct-cuota-extra" inputmode="numeric" maxlength="2" placeholder="N°" title="Otra cuota">
        <b>OTRA</b>
      </div>
    </div>`;
  cont.innerHTML = html;

  cont.addEventListener("click", (e) => {
    const b = e.target.closest("button.ct-punto");
    if (!b || b.disabled) return;
    ctCuotaSim = Number(b.dataset.cuota);
    document.getElementById("ct-cuota-extra").value = "";
    ctActualizarLinea();
  });
  document.getElementById("ct-cuota-extra").addEventListener("input", (e) => {
    e.stopPropagation();
    e.target.value = soloDigitos(e.target.value);
    const n = Number(e.target.value);
    ctCuotaSim = n >= 1 ? n : null;
    ctActualizarLinea();
  });
}

function ctReiniciarSimulacion() {
  ctCuotaSim = null;
  const extra = document.getElementById("ct-cuota-extra");
  if (extra) extra.value = "";
}

function ctCuotaElegida() {
  if (ctCuotaSim) return ctCuotaSim;
  const m = String(document.getElementById("ct-retira").value).match(/(\d+)/); // "CTA 2 - 80%" -> 2
  return m ? Number(m[1]) : null;
}

// Cuota 1 no retira; 2-3 = 80%; 4-5 = 50%; 6 en adelante = 40%
function ctPorcentajeCuota(n) {
  if (!n || n < 2) return 0;
  if (n <= 3) return 0.8;
  if (n <= 5) return 0.5;
  return 0.4;
}

function ctMesCorto(base, suma) {
  const d = new Date(base.getFullYear(), base.getMonth() + suma, 1);
  return `${CT_MESES_CORTOS[d.getMonth()]}/${String(d.getFullYear()).slice(-2)}`;
}

function ctActualizarLinea() {
  const $ = (id) => document.getElementById(id);
  if (!$("ct-linea")) return;
  const f = ctFormObjeto();
  const ing = f.ingreso ? f.ingreso.split("-").map(Number) : null;
  const base = ing
    ? new Date(ing[0], ing[1] - 1, 1)
    : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const n = ctCuotaElegida();

  document.querySelectorAll("#ct-linea button.ct-punto").forEach((b) => {
    const i = Number(b.dataset.cuota);
    b.querySelector(".ct-punto-mes").textContent = ctMesCorto(base, i);
    b.classList.toggle("is-sel", n === i);
    b.classList.toggle("is-pasado", !!n && i < n);
  });
  const extra = $("ct-cuota-extra");
  const nExtra = Number(extra.value) || 0;
  $("ct-extra-mes").textContent = nExtra ? ctMesCorto(base, nExtra) : "";
  extra.parentElement.classList.toggle("is-sel", !!n && n > 6);

  const monto = Number(f.monto) || 0;
  const precio = Number(f.precio) || 0;
  const pct = ctPorcentajeCuota(n);

  if (!n) {
    $("ct-retira-txt").textContent = "—";
    ["ct-afavor", "ct-objetivo", "ct-entrega"].forEach(
      (id) => ($(id).textContent = "—"),
    );
    $("ct-afavor-det").textContent = "";
    $("ct-objetivo-det").textContent = "";
    return;
  }
  if (!pct) {
    $("ct-retira-txt").textContent = `CUOTA ${n} (no se puede retirar)`;
    ["ct-afavor", "ct-objetivo", "ct-entrega"].forEach(
      (id) => ($(id).textContent = "—"),
    );
    $("ct-afavor-det").textContent = "";
    $("ct-objetivo-det").textContent = "";
    return;
  }

  const aFavor = monto * (n + 1); // SUS + cuotas 1..n
  const objetivo = Math.round(precio * pct);
  const entrega = objetivo - aFavor;
  $("ct-retira-txt").textContent = `CUOTA ${n} (${pct * 100}%)`;
  $("ct-afavor-det").textContent =
    n <= 6
      ? "CTA SUS + " + Array.from({ length: n }, (_, i) => i + 1).join(" + ")
      : `CTA SUS + 1 + … + ${n}`;
  $("ct-afavor").textContent = formatoPesos(aFavor);
  $("ct-objetivo-det").textContent = `${pct * 100}%`;
  $("ct-objetivo").textContent = formatoPesos(objetivo);
  $("ct-entrega").textContent = formatoPesos(entrega);
}

// ----- Buscar -----
function ctBuscar(forzado) {
  const $ = (id) => document.getElementById(id);
  const msg = $("ct-mensaje");
  let datos = forzado;
  if (!datos) {
    const soli = soloDigitos($("ct-soli").value);
    const dni = soloDigitos($("ct-dni").value);
    const cliente = $("ct-cliente").value.trim();
    if (soli) datos = { soli: soli };
    else if (dni) datos = { dni: dni };
    else if (cliente) datos = { cliente: cliente };
    else {
      mostrarMensajeDoc(
        msg,
        "error",
        "Escribí un N° de contrato, un cliente o un DNI para buscar.",
      );
      return;
    }
  }
  ctOcupado = true;
  ctActualizarModo();
  mostrarMensajeDoc(msg, "info", "Buscando...");
  llamarApiVentas("buscarControl", datos, ctUsuario)
    .then((res) => {
      ctOcupado = false;
      msg.hidden = true;
      if (res.opciones) {
        ctOpciones = res.opciones;
        const caja = $("ct-resultados");
        caja.innerHTML = `<p>Se encontraron ${ctOpciones.length} ventas. Elegí cuál ver:</p>`;
        ctOpciones.forEach((o, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "ca-opcion";
          b.dataset.i = i;
          b.textContent = `SOLI ${o.soli} · ${o.cliente} · ${o.ingresoTexto} · ${o.vendedor} · ${o.estado}`;
          caja.appendChild(b);
        });
        caja.hidden = false;
        ctActualizarModo();
        return;
      }
      ctCargarVenta(res.venta);
    })
    .catch((err) => {
      ctOcupado = false;
      ctActualizarModo();
      mostrarMensajeDoc(msg, "error", err.message);
    });
}

// ----- Actualizar: solo los campos que cambiaron -----
function ctActualizar(forzar, pendiente) {
  const msg = document.getElementById("ct-mensaje");
  if (!ctVenta) return;
  if (!validarCampos(CT_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }
  let envio = pendiente;
  if (!envio) {
    const actual = ctFormObjeto();
    const cambios = {};
    const originales = {};
    CT_CAMPOS.forEach(([c]) => {
      if (String(ctVenta[c] ?? "") !== String(actual[c] ?? "")) {
        cambios[c] = actual[c];
        originales[c] = ctVenta[c];
      }
    });
    if (!Object.keys(cambios).length) {
      mostrarMensajeDoc(msg, "info", "No hay cambios para guardar.");
      return;
    }
    envio = { soli: ctVenta.soli, cambios: cambios, originales: originales };
  }

  ctOcupado = true;
  ctActualizarModo();
  mostrarMensajeDoc(msg, "info", "Guardando cambios...");
  llamarApiVentas(
    "actualizarControl",
    Object.assign({}, envio, { forzar: !!forzar }),
    ctUsuario,
  )
    .then((res) => {
      ctOcupado = false;
      if (res.requiereConfirmacion) {
        ctActualizarModo();
        if (window.confirm(res.mensaje)) ctActualizar(true, envio);
        else mostrarMensajeDoc(msg, "info", "No se guardaron los cambios.");
        return;
      }
      const campos = (res.campos || []).map((c) => c.toUpperCase());
      ctCargarVenta(res.venta);
      ctReemplazarEnTabla(res.venta);
      mostrarMensajeDoc(
        msg,
        "ok",
        `Venta SOLI ${res.venta.soli} actualizada (${campos.join(", ")}).`,
      );
      registrarActividad(
        "VENTAS",
        "Venta actualizada",
        `SOLI ${res.venta.soli} – ${res.venta.cliente} – ${res.venta.vendedor}`,
        ctUsuario.nombre,
      ).catch(() => {});
    })
    .catch((err) => {
      ctOcupado = false;
      ctActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

// ----- ✔ / ✖ Scoring -----
function ctScoring(valor, forzar) {
  const msg = document.getElementById("ct-mensaje");
  if (!ctVenta) return;
  ctOcupado = true;
  ctActualizarModo();
  mostrarMensajeDoc(msg, "info", `Guardando scoring ${valor}...`);
  llamarApiVentas(
    "scoringControl",
    { soli: ctVenta.soli, valor: valor, forzar: !!forzar },
    ctUsuario,
  )
    .then((res) => {
      ctOcupado = false;
      if (res.requiereConfirmacion) {
        ctActualizarModo();
        if (window.confirm(res.mensaje)) ctScoring(valor, true);
        else mostrarMensajeDoc(msg, "info", "El scoring no se modificó.");
        return;
      }
      // Solo se actualiza lo del scoring: no se pierde lo que estés editando en el formulario
      [
        "sco",
        "fechaSco",
        "estadoFinal",
        "cuaderno",
        "supChk",
        "planillaChk",
      ].forEach((k) => (ctVenta[k] = res.venta[k]));
      ctReemplazarEnTabla(res.venta);
      ctRefrescar();
      ctRenderMes();
      mostrarMensajeDoc(
        msg,
        "ok",
        res.sinCambios
          ? `La venta ya tenía SCORING = ${valor}.`
          : `Scoring ${valor} guardado (${res.venta.fechaSco}).`,
      );
    })
    .catch((err) => {
      ctOcupado = false;
      ctActualizarModo();
      mostrarMensajeDoc(
        msg,
        "error",
        "No se pudo guardar el scoring: " + err.message,
      );
    });
}

// ----- ＋ Agregar venta desde CONTROL -----
function ctAgregar() {
  const msg = document.getElementById("ct-mensaje");
  if (ctVenta) {
    mostrarMensajeDoc(
      msg,
      "info",
      `Hay una venta cargada (SOLI ${ctVenta.soli}). Tocá LIMPIAR para cargar una nueva.`,
    );
    return;
  }
  if (!validarCampos(CT_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }
  ctOcupado = true;
  ctActualizarModo();
  mostrarMensajeDoc(msg, "info", "Guardando venta...");
  llamarApiVentas("agregarControl", ctFormObjeto(), ctUsuario)
    .then((res) => {
      ctOcupado = false;
      const titulo = res.estado === "SEÑADA" ? "Seña cargada" : "Venta cargada";
      ctCargarVenta(res.venta);
      mostrarMensajeDoc(
        msg,
        "ok",
        `${titulo}: SOLI ${res.soli} – ${res.cliente}`,
      );
      (res.avisos || []).forEach((a) => {
        const linea = document.createElement("span");
        linea.className = "ca-aviso";
        linea.textContent = "⚠ " + a;
        msg.appendChild(linea);
      });
      registrarActividad(
        "VENTAS",
        titulo,
        `SOLI ${res.soli} – ${res.cliente} – ${res.vendedor}`,
        ctUsuario.nombre,
      ).catch(() => {});
      ctCargarAnio(true);
    })
    .catch((err) => {
      ctOcupado = false;
      ctActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

function ctWhatsapp(idTel) {
  let n = soloDigitos(document.getElementById(idTel).value).replace(/^0+/, "");
  if (!n) {
    mostrarMensajeDoc(
      document.getElementById("ct-mensaje"),
      "error",
      "Ese teléfono está vacío.",
    );
    return;
  }
  if (!n.startsWith("54")) n = "549" + n;
  window.open(`https://wa.me/${n}`, "_blank", "noopener");
}

// ===== 3ra PARTE: VENTAS X MES =====
// 🔄 Vuelve a leer las ventas de la hoja (por si se cargó algo directo en Sheets).
// No toca lo que haya en el formulario.
function ctRecargar() {
  const btn = document.getElementById("ct-recargar");
  btn.disabled = true;
  btn.textContent = "Recargando...";
  ctCargarAnio(true).finally(() => {
    btn.disabled = false;
    btn.textContent = "🔄 RECARGAR";
  });
}
function ctCargarAnio(forzar) {
  const anio = document.getElementById("ct-anio").value;
  if (!forzar && ctAnios[anio]) {
    ctRenderMes();
    return Promise.resolve();
  }
  document.getElementById("ct-tbody").innerHTML =
    `<tr><td colspan="29" class="autos-vacio">Cargando ventas de ${anio}...</td></tr>`;
  return llamarApiVentas("ventasControlAnio", { anio: anio }, ctUsuario)
    .then((res) => {
      if (!Array.isArray(res.ventas))
        throw new Error("la API respondió sin datos");
      ctAnios[anio] = res.ventas;
      ctRenderMes();
    })
    .catch((err) => {
      document.getElementById("ct-tbody").innerHTML =
        `<tr><td colspan="29" class="autos-vacio">No se pudieron cargar las ventas: ${veEsc(err.message)}</td></tr>`;
    });
}

function ctReemplazarEnTabla(venta) {
  Object.keys(ctAnios).forEach((anio) => {
    const lista = ctAnios[anio];
    const i = lista.findIndex((x) => x.fila === venta.fila);
    if (i >= 0) lista[i] = venta;
  });
}

function ctVentasDelMes() {
  const anio = document.getElementById("ct-anio").value;
  const mes = Number(document.getElementById("ct-mes").value) || 0;
  return (ctAnios[anio] || []).filter(
    (v) => !mes || Number(v.ingreso.slice(5, 7)) === mes,
  ); // orden de carga
}

function ctRenderMes() {
  const tbody = document.getElementById("ct-tbody");
  if (!tbody) return;
  const anio = document.getElementById("ct-anio").value;
  if (!ctAnios[anio]) return;
  const lista = ctVentasDelMes();
  const mes = Number(document.getElementById("ct-mes").value) || 0;
  document.getElementById("ct-contador").textContent =
    `· ${mes ? MESES[mes - 1] + " " + anio : "Año " + anio} (${lista.length})`;

  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="29" class="autos-vacio">No hay ventas en este período.</td></tr>`;
  } else {
    const $p = (n) => (n ? formatoPesos(Number(n)) : "");
    tbody.innerHTML = lista
      .map((v) => {
        // Color de la fila según el scoring
        let clase = "";
        if (v.estadoFinal === "COMPLETADO")
          clase = "ct-f-completo"; // 100% completa: verde
        else if (v.sco === "NO" || v.estadoFinal === "NO PASO SCORING")
          clase = "ct-f-nopaso"; // no pasó: negro
        else if (v.sco === "SI") clase = "ct-f-sco"; // pasó scoring: beige
        // Debe firma o DNI: SOLI, CLIENTE y VENDEDOR en rojo, encima del color de la fila
        if (v.doc === "NO" || v.fir === "NO") clase += " ct-f-falta";
        if (ctVenta && v.fila === ctVenta.fila) clase += " is-seleccionado";
        const celdas = [
          v.soli,
          v.cliente,
          formatoMiles(v.dni),
          v.tel1,
          v.tel2,
          v.localidad,
          v.ingresoTexto,
          v.sup,
          $p(v.monto),
          $p(v.gps),
          v.fdp,
          v.obs,
          v.vendedor,
          v.estado,
          v.estadoInicial,
          v.sco,
          v.estadoFinal,
          v.exc ? "✓" : "",
          v.fechaSco,
          v.obsSco,
          v.marca,
          v.version,
          v.mod,
          $p(v.precio),
          v.lista,
          v.gastosMin,
          v.retira,
          v.planilla,
          v.modalidad,
        ];
        return `<tr data-fila="${v.fila}" class="${clase}">${celdas.map((c) => `<td>${veEsc(c)}</td>`).join("")}</tr>`;
      })
      .join("");
  }
  ctRenderResumen(lista);
}

// Equipos del mes + podios
function ctRenderResumen(lista) {
  const presentadas = lista.filter((v) => v.estado === "PRESENTADA");
  const conScoring = presentadas.filter((v) => v.sco === "SI");
  const total = (v) => (Number(v.monto) || 0) + (Number(v.gps) || 0);

  const equipos = {};
  presentadas.forEach((v) => {
    const e = v.sup || "SIN EQUIPO";
    if (!equipos[e])
      equipos[e] = { equipo: e, pres: 0, sco: 0, totPres: 0, totSco: 0 };
    equipos[e].pres++;
    equipos[e].totPres += total(v);
    if (v.sco === "SI") {
      equipos[e].sco++;
      equipos[e].totSco += total(v);
    }
  });
  const filas = Object.values(equipos).sort((a, b) => b.totPres - a.totPres);
  const tb = document.getElementById("ct-equipos-tbody");
  if (!filas.length) {
    tb.innerHTML = `<tr><td colspan="5" class="autos-vacio">Sin ventas presentadas en este período.</td></tr>`;
  } else {
    const t = filas.reduce(
      (s, x) => ({
        pres: s.pres + x.pres,
        sco: s.sco + x.sco,
        totPres: s.totPres + x.totPres,
        totSco: s.totSco + x.totSco,
      }),
      { pres: 0, sco: 0, totPres: 0, totSco: 0 },
    );
    tb.innerHTML =
      filas
        .map(
          (x) =>
            `<tr><td>${veEsc(x.equipo)}</td><td>${x.pres}</td><td>${x.sco}</td><td>${formatoPesos(x.totPres)}</td><td>${formatoPesos(x.totSco)}</td></tr>`,
        )
        .join("") +
      `<tr class="ct-total"><td>TOTAL</td><td>${t.pres}</td><td>${t.sco}</td><td>${formatoPesos(t.totPres)}</td><td>${formatoPesos(t.totSco)}</td></tr>`;
  }

  ctRenderPodio("ct-podio-pres", presentadas);
  ctRenderPodio("ct-podio-sco", conScoring);
}

// Mayor MONTO + GPS; empate: más ventas; empate: el que presentó primero
function ctRenderPodio(id, ventas) {
  const vendedores = {};
  ventas.forEach((v) => {
    const k = eqClave(v.vendedor) || "SIN VENDEDOR";
    if (!vendedores[k])
      vendedores[k] = {
        nombre: v.vendedor || "Sin vendedor",
        equipo: v.sup,
        total: 0,
        cant: 0,
        primera: null,
      };
    const x = vendedores[k];
    x.total += (Number(v.monto) || 0) + (Number(v.gps) || 0);
    x.cant++;
    const orden = (v.ingreso || "9999") + "-" + String(v.fila).padStart(6, "0");
    if (!x.primera || orden < x.primera) x.primera = orden;
  });
  const top = Object.values(vendedores)
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.cant - a.cant ||
        a.primera.localeCompare(b.primera),
    )
    .slice(0, 3);

  const caja = document.getElementById(id);
  if (!top.length) {
    caja.innerHTML = `<p class="ct-podio-vacio">Sin ventas en este período.</p>`;
    return;
  }
  const puesto = (x, pos) =>
    x
      ? `<div class="ct-escalon ct-escalon--${pos}">
           <span class="ct-medalla">${pos === 1 ? "🥇" : pos === 2 ? "🥈" : "🥉"}</span>
           <b>${veEsc(x.nombre)}</b>
           <small>${veEsc(x.equipo || "")} · ${x.cant} venta${x.cant === 1 ? "" : "s"}</small>
           <strong>${formatoPesos(x.total)}</strong>
           <div class="ct-escalon-base">${pos}°</div>
         </div>`
      : `<div class="ct-escalon ct-escalon--${pos} is-vacio"><div class="ct-escalon-base">${pos}°</div></div>`;
  caja.innerHTML = puesto(top[1], 2) + puesto(top[0], 1) + puesto(top[2], 3);
}
