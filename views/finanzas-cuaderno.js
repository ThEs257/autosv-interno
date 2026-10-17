// ===== FINANZAS - CUADERNO =====
let cuMovimientos = [];
let movimientoParaEditar = null; // lo va a usar Ingreso/Egreso para abrir un movimiento

const NOMBRES_MES = [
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

function renderFinanzasCuaderno(usuario) {
  const main = document.getElementById("app-main");
  cuMovimientos = [];

  if (usuario.rol !== "ADMLR") {
    main.innerHTML = `<p class="cu-sin-acceso">El Cuaderno está disponible solo para Administración La Rioja.</p>`;
    return;
  }

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-cuaderno" autocomplete="off" novalidate>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cu-tipo">TIPO</label>
            <select id="cu-tipo">
              <option value="TODOS">TODOS</option>
              <option value="INGRESO">INGRESO</option>
              <option value="EGRESO">EGRESO</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="cu-tiempo">TIEMPO</label>
            <select id="cu-tiempo">
              <option value="">TODO</option>
              <option value="DIA">DÍA</option>
              <option value="SEMANA">SEMANA</option>
              <option value="MES">MES</option>
              <option value="ANIO">AÑO</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="cu-fecha">FECHA</label>
            <input type="date" id="cu-fecha">
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cu-provincia">PROVINCIA</label>
            <select id="cu-provincia">
              <option value="TODAS">TODAS</option>
              <option value="LA RIOJA">LA RIOJA</option>
              <option value="CATAMARCA">CATAMARCA</option>
            </select>
          </div>
          <p class="cu-periodo" id="cu-periodo"></p>
        </div>
      </form>

      <div class="cu-resumen">
        <div class="cu-tarjeta">
          <span>INGRESOS</span>
          <strong class="cu-verde" id="cu-total-ingresos">$0</strong>
        </div>
        <div class="cu-tarjeta">
          <span>EGRESOS</span>
          <strong class="cu-rojo" id="cu-total-egresos">$0</strong>
        </div>
        <div class="cu-tarjeta">
          <span>SALDO</span>
          <strong id="cu-saldo">$0</strong>
        </div>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">CUADERNO <span id="cu-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla cu-tabla">
            <thead>
              <tr>
                <th>INGRESO</th><th>EGRESO</th><th>OBSERVACIÓN</th>
                <th>MÉTODO</th><th>FECHA</th><th>PROVINCIA</th>
              </tr>
            </thead>
            <tbody id="cu-tbody">
              <tr><td colspan="6" class="autos-vacio">Cargando movimientos...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  $("cu-tiempo").value = "MES";
  $("cu-fecha").value = hoyISO();

  const form = $("form-cuaderno");
  form.addEventListener("input", renderTablaCuaderno);
  form.addEventListener("change", renderTablaCuaderno);

  // Click en un movimiento -> abrirlo en Ingreso/Egreso para editarlo
  $("cu-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    movimientoParaEditar = Number(tr.dataset.fila);
    navegarA("finanzas-ingreso-egreso");
  });

  cargarCuaderno(usuario);
}

function cargarCuaderno(usuario) {
  return llamarApiFinanzas("listarCuaderno", {}, usuario)
    .then((res) => {
      // Más recientes arriba (por fecha y, a igual fecha, por orden de carga)
      cuMovimientos = res.movimientos.sort(
        (a, b) =>
          (b.fecha || "").localeCompare(a.fecha || "") || b.fila - a.fila,
      );
      renderTablaCuaderno();
    })
    .catch((err) => {
      document.getElementById("cu-tbody").innerHTML =
        `<tr><td colspan="6" class="autos-vacio">No se pudo cargar el cuaderno: ${err.message}</td></tr>`;
    });
}

// ----- Período según TIEMPO + FECHA -----
function isoLocal(fecha) {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${m}-${d}`;
}

function rangoPeriodo(tiempo, fechaISO) {
  if (!tiempo || !fechaISO) return null;
  const [a, m, d] = fechaISO.split("-").map(Number);
  const base = new Date(a, m - 1, d);
  let desde, hasta, texto;

  if (tiempo === "DIA") {
    desde = hasta = base;
    texto = `Día ${partesFecha(fechaISO).texto}`;
  } else if (tiempo === "SEMANA") {
    const desdeLunes = (base.getDay() + 6) % 7; // lunes = 0 ... domingo = 6
    desde = new Date(a, m - 1, d - desdeLunes);
    hasta = new Date(a, m - 1, d - desdeLunes + 6);
    texto = `Semana del ${partesFecha(isoLocal(desde)).texto} al ${partesFecha(isoLocal(hasta)).texto}`;
  } else if (tiempo === "MES") {
    desde = new Date(a, m - 1, 1);
    hasta = new Date(a, m, 0);
    texto = `${NOMBRES_MES[m - 1]} ${a}`;
  } else if (tiempo === "ANIO") {
    desde = new Date(a, 0, 1);
    hasta = new Date(a, 11, 31);
    texto = `Año ${a}`;
  } else {
    return null;
  }
  return { desde: isoLocal(desde), hasta: isoLocal(hasta), texto: texto };
}

// ----- Tabla + totales -----
function renderTablaCuaderno() {
  const v = (id) => document.getElementById(id).value;
  const tipo = v("cu-tipo");
  const provincia = v("cu-provincia");
  const rango = rangoPeriodo(v("cu-tiempo"), v("cu-fecha"));

  document.getElementById("cu-periodo").textContent = rango
    ? rango.texto
    : "Todos los movimientos";

  const visibles = cuMovimientos.filter(
    (m) =>
      (tipo === "TODOS" ||
        (tipo === "INGRESO" ? m.ingreso > 0 : m.egreso > 0)) &&
      (provincia === "TODAS" || m.provincia === provincia) &&
      (!rango || (m.fecha && m.fecha >= rango.desde && m.fecha <= rango.hasta)),
  );

  const ingresos = visibles.reduce((s, m) => s + (m.ingreso || 0), 0);
  const egresos = visibles.reduce((s, m) => s + (m.egreso || 0), 0);
  const saldo = ingresos - egresos;

  document.getElementById("cu-total-ingresos").textContent =
    formatoPesos(ingresos);
  document.getElementById("cu-total-egresos").textContent =
    formatoPesos(egresos);
  const saldoEl = document.getElementById("cu-saldo");
  saldoEl.textContent = formatoPesos(saldo);
  saldoEl.className = saldo < 0 ? "cu-rojo" : "cu-verde";

  document.getElementById("cu-contador").textContent =
    `(${visibles.length} de ${cuMovimientos.length})`;

  const tbody = document.getElementById("cu-tbody");
  tbody.innerHTML = "";
  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="autos-vacio">No hay movimientos en este período.</td></tr>`;
    return;
  }

  visibles.forEach((m) => {
    const tr = document.createElement("tr");
    tr.dataset.fila = m.fila;
    tr.title = "Abrir en Ingreso/Egreso para editar";

    const celda = (texto, clase) => {
      const td = document.createElement("td");
      td.textContent = texto;
      if (clase) td.className = clase;
      tr.appendChild(td);
    };

    celda(m.ingreso ? formatoPesos(m.ingreso) : "", "cu-ingreso");
    celda(m.egreso ? formatoPesos(m.egreso) : "", "cu-egreso");
    celda(m.observacion, "cu-obs");
    celda(m.metodo);
    celda(m.fecha ? partesFecha(m.fecha).texto : "");
    celda(m.provincia);
    tbody.appendChild(tr);
  });
}
