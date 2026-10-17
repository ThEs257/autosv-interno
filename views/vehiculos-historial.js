// ===== VEHÍCULOS - HISTORIAL =====
let hsGastos = [];
let filtroHistorialInicial = null; // lo completa la página Autos (botón VER HISTORIAL)
let hsPatentePendiente = null;

function renderVehiculosHistorial(usuario) {
  const puedeEditar = usuario.rol === "ADMLR";
  const main = document.getElementById("app-main");
  hsGastos = [];

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-historial" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="hs-auto">AUTO</label>
            <input type="text" id="hs-auto" list="hs-lista-autos" placeholder="Escribí para filtrar (ej: gol trend)">
            <datalist id="hs-lista-autos"></datalist>
          </div>
          <div class="doc-field">
            <label for="hs-patente">PATENTE</label>
            <select id="hs-patente"><option value="">Todas</option></select>
          </div>
          <div class="doc-field">
            <label for="hs-fecha">FECHA</label>
            <input type="date" id="hs-fecha">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="au-botones">
            <button type="button" class="au-btn" id="hs-limpiar" title="Limpiar filtros">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="hs-agregar" title="Agregar auto o gasto">
              <img src="img/botones/boton-agregar.png" alt="Agregar"></button>`
                : ""
            }
          </div>
          <div class="doc-field doc-field--grow">
            <label for="hs-mecanico">MECÁNICO</label>
            <input type="text" id="hs-mecanico" list="hs-lista-mecanicos" placeholder="Escribí para filtrar">
            <datalist id="hs-lista-mecanicos"></datalist>
          </div>
        </div>
      </form>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">
          HISTORIAL DE GASTOS <span id="hs-contador"></span>
          <strong class="hs-total" id="hs-total"></strong>
        </div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla hs-tabla">
            <thead>
              <tr>
                <th>N° FACTURA</th><th>PARA</th><th>AUTO</th><th>PATENTE</th>
                <th>DESCRIPCIÓN</th><th>MONTO</th><th>PAGO</th><th>FECHA</th>
              </tr>
            </thead>
            <tbody id="hs-tbody">
              <tr><td colspan="8" class="autos-vacio">Cargando historial...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <div class="hs-modal" id="hs-modal" hidden>
      <div class="hs-modal-overlay" data-cerrar></div>
      <div class="hs-modal-contenido" role="dialog" aria-modal="true" aria-labelledby="hs-modal-titulo">
        <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>
        <p class="hs-modal-titulo" id="hs-modal-titulo">AGREGAR:</p>
        <div class="hs-modal-opciones">
          <a href="#" class="hs-opcion" data-view="vehiculos-autos">
            <img src="img/iconos/icono-vehiculos.png" alt="">
            <span>Autos</span>
          </a>
          <span class="hs-modal-o">o</span>
          <a href="#" class="hs-opcion" data-view="vehiculos-gastos">
            <img src="img/iconos/icono-gastos.png" alt="">
            <span>Gastos</span>
          </a>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);

  // Filtros en tiempo real (combinables)
  const form = $("form-historial");
  form.addEventListener("input", (e) => {
    if (e.target.id === "hs-auto") actualizarPatentesHistorial();
    renderTablaHistorial();
  });
  form.addEventListener("change", renderTablaHistorial);

  $("hs-limpiar").addEventListener("click", () => {
    form.reset();
    actualizarPatentesHistorial();
    renderTablaHistorial();
  });

  // Click en una fila -> abre el gasto en la página Gastos
  $("hs-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-numero]");
    if (!tr) return;
    gastoParaAbrir = tr.dataset.numero;
    navegarA("vehiculos-gastos");
  });

  // Modal AGREGAR
  if (puedeEditar) {
    $("hs-agregar").addEventListener("click", abrirModalAgregar);
    $("hs-modal").addEventListener("click", (e) => {
      if (e.target.closest("[data-cerrar]")) cerrarModalAgregar();
      if (e.target.closest(".hs-opcion")) cerrarModalAgregar(); // el router se encarga de navegar
    });
  }
  // Si se llegó desde Autos, arranca filtrado por ese auto y su patente
  if (filtroHistorialInicial) {
    $("hs-auto").value = filtroHistorialInicial.id;
    hsPatentePendiente = filtroHistorialInicial.patente;
    filtroHistorialInicial = null;
  }
  cargarHistorial(usuario);
}

// ----- Datos -----
function cargarHistorial(usuario) {
  return llamarApiVehiculos("listarGastos", {}, usuario)
    .then((res) => {
      hsGastos = res.gastos.sort((a, b) => b.fila - a.fila); // más recientes arriba

      const llenarLista = (idLista, valores) => {
        const lista = document.getElementById(idLista);
        lista.innerHTML = "";
        valores.forEach((v) => {
          const op = document.createElement("option");
          op.value = v;
          lista.appendChild(op);
        });
      };
      const unicos = (arr) =>
        [...new Set(arr.filter((v) => v && v !== "-"))].sort((a, b) =>
          a.localeCompare(b, "es", { sensitivity: "base" }),
        );

      llenarLista("hs-lista-autos", unicos(hsGastos.map((g) => g.auto)));
      llenarLista(
        "hs-lista-mecanicos",
        unicos(hsGastos.map((g) => g.mecanico)),
      );

      actualizarPatentesHistorial();
      if (hsPatentePendiente) {
        document.getElementById("hs-patente").value = hsPatentePendiente;
        hsPatentePendiente = null;
      }
      renderTablaHistorial();
    })
    .catch((err) => {
      document.getElementById("hs-tbody").innerHTML =
        `<tr><td colspan="8" class="autos-vacio">No se pudo cargar el historial: ${err.message}</td></tr>`;
    });
}

// ----- Filtros -----
function coincideAutoHistorial(gasto, palabras) {
  const auto = normalizarId(gasto.auto);
  return palabras.every((p) => auto.includes(p));
}

// PATENTE: patentes de los gastos cuyo AUTO coincide con lo escrito
function actualizarPatentesHistorial() {
  const select = document.getElementById("hs-patente");
  const anterior = select.value;
  const palabras = normalizarId(document.getElementById("hs-auto").value)
    .split(" ")
    .filter(Boolean);

  const patentes = palabras.length
    ? [
        ...new Set(
          hsGastos
            .filter((g) => coincideAutoHistorial(g, palabras))
            .map((g) => g.patente)
            .filter(Boolean),
        ),
      ]
    : [];

  select.innerHTML = `<option value="">Todas</option>`;
  patentes.sort().forEach((p) => {
    const op = document.createElement("option");
    op.value = p;
    op.textContent = p;
    select.appendChild(op);
  });
  if (patentes.includes(anterior)) select.value = anterior;
}

// ----- Tabla -----
function renderTablaHistorial() {
  const v = (id) => document.getElementById(id).value.trim();
  const palabras = normalizarId(v("hs-auto")).split(" ").filter(Boolean);
  const patente = v("hs-patente");
  const fecha = v("hs-fecha");
  const mecanico = normalizarId(v("hs-mecanico"));

  const visibles = hsGastos.filter(
    (g) =>
      coincideAutoHistorial(g, palabras) &&
      (!patente || g.patente === patente) &&
      (!fecha || g.fecha === fecha) &&
      (!mecanico || normalizarId(g.mecanico).includes(mecanico)),
  );

  const total = visibles.reduce((suma, g) => suma + (Number(g.monto) || 0), 0);
  document.getElementById("hs-contador").textContent =
    `(${visibles.length} de ${hsGastos.length})`;
  document.getElementById("hs-total").textContent =
    `TOTAL: $${formatoMiles(String(total))}`;

  const tbody = document.getElementById("hs-tbody");
  tbody.innerHTML = "";
  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="autos-vacio">No hay gastos que coincidan.</td></tr>`;
    return;
  }

  visibles.forEach((g) => {
    const tr = document.createElement("tr");
    tr.dataset.numero = g.numero;
    tr.title = "Abrir este gasto en la página Gastos";

    const celda = (texto, clase) => {
      const td = document.createElement("td");
      td.textContent = texto;
      if (clase) td.className = clase;
      tr.appendChild(td);
    };

    celda(g.numero);
    celda(g.mecanico);
    celda(g.auto);
    celda(g.patente);
    celda(g.descripcion, "hs-desc");
    celda(g.monto ? "$" + formatoMiles(String(g.monto)) : "", "hs-monto");
    celda(g.metodo);
    celda(partesFecha(g.fecha).texto);
    tbody.appendChild(tr);
  });
}

// ----- Modal AGREGAR -----
function cerrarConEscape(e) {
  if (e.key === "Escape") cerrarModalAgregar();
}

function abrirModalAgregar() {
  document.getElementById("hs-modal").hidden = false;
  document.body.classList.add("hs-sin-scroll");
  document.addEventListener("keydown", cerrarConEscape);
}

function cerrarModalAgregar() {
  const modal = document.getElementById("hs-modal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", cerrarConEscape);
}
