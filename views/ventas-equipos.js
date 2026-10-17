// ===== VENTAS - EQUIPOS =====
let eqCache = {}; // respuestas por año
let eqDatos = null; // datos del año elegido
let eqUsuario = null;
let ventaParaControl = null; // venta elegida para abrir en CONTROL (ADMLR)

function renderVentasEquipos(usuario) {
  const main = document.getElementById("app-main");
  eqCache = {};
  eqDatos = null;
  eqUsuario = usuario;

  const hoy = new Date();
  const opcMeses = MESES.map(
    (m, i) => `<option value="${i + 1}">${m}</option>`,
  ).join("");
  let opcAnios = "";
  for (let a = hoy.getFullYear(); a >= 2020; a--)
    opcAnios += `<option value="${a}">${a}</option>`;

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="doc-form" id="form-eq">
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="eq-equipo">EQUIPO</label>
            <select id="eq-equipo"><option value="">Todos</option></select>
          </div>
          <div class="doc-field doc-field--grow">
            <label for="eq-vendedor">VENDEDOR</label>
            <select id="eq-vendedor"><option value="">Todos</option></select>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="eq-mes">MES</label>
            <select id="eq-mes"><option value="">TODO EL AÑO</option>${opcMeses}</select>
          </div>
          <div class="doc-field">
            <label for="eq-anio">AÑO</label>
            <select id="eq-anio">${opcAnios}</select>
          </div>
          <div class="au-botones eq-botones">
            <button type="button" class="au-btn" id="eq-agregar" title="Agregar vendedor o venta">
              <img src="img/botones/boton-agregar.png" alt="Agregar"></button>
            <button type="button" class="au-btn" id="eq-limpiar" title="Limpiar filtros (mes y año actuales)">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
            <button type="button" class="au-btn" id="eq-actualizar" title="Actualizar datos de la hoja">
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>
          </div>
        </div>

        <hr class="eq-linea">

        <div class="doc-form-row">
          <div class="doc-field eq-field-estado">
            <label for="eq-estado">ESTADO</label>
            <select id="eq-estado">
              <option value="">TODAS (sin anuladas)</option>
              <option value="PRESENTADA">PRESENTADA</option>
              <option value="SEÑADA">SEÑADA</option>
              <option value="ANULADA">ANULADA</option>
            </select>
          </div>
          <div class="eq-dato">
            <span id="eq-cant-label">VENTAS TOTALES</span><strong id="eq-cant">0</strong>
          </div>
        </div>

        <div class="eq-totales">
          <div class="eq-dato"><span>MONTO TOTAL</span><strong id="eq-monto">$0</strong></div>
          <div class="eq-dato"><span>GPS TOTAL</span><strong id="eq-gps">$0</strong></div>
          <div class="eq-dato eq-dato--total"><span>TOTAL</span><strong id="eq-total">$0</strong></div>
        </div>

        <p class="doc-form-mensaje" id="eq-mensaje" hidden></p>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">VENTAS <span id="eq-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla eq-tabla">
            <thead>
              <tr>
                <th>SOLI</th><th>CLIENTE</th><th>VENDEDOR</th><th>INGRESO</th><th>MONTO</th><th>GPS</th>
                <th>LOCALIDAD</th><th>ESTADO INICIAL</th><th>GPS MIN</th><th>MARCA</th><th>VERSIÓN</th><th>MOD</th>
              </tr>
            </thead>
            <tbody id="eq-tbody">
              <tr><td colspan="12" class="autos-vacio">Cargando ventas...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <div class="hs-modal" id="eq-modal" hidden>
      <div class="hs-modal-overlay" data-cerrar></div>
      <div class="hs-modal-contenido" role="dialog" aria-modal="true" aria-labelledby="eq-modal-titulo">
        <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>
        <p class="hs-modal-titulo" id="eq-modal-titulo">AGREGAR:</p>
        <div class="hs-modal-opciones">
          <a href="#" class="hs-opcion" data-view="ventas-vendedores">
            <img src="img/iconos/icono-vendedor.png" alt="">
            <span>Vendedor</span>
          </a>
          <span class="hs-modal-o">o</span>
          <a href="#" class="hs-opcion" data-view="ventas-cargar">
            <img src="img/iconos/icono-agregar.png" alt="">
            <span>Venta</span>
          </a>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
  $("eq-mes").value = String(hoy.getMonth() + 1);
  $("eq-anio").value = String(hoy.getFullYear());

  ["eq-equipo", "eq-vendedor", "eq-mes", "eq-estado"].forEach((id) =>
    $(id).addEventListener("change", eqRender),
  );
  $("eq-anio").addEventListener("change", () => eqCargar(false));

  $("eq-limpiar").addEventListener("click", eqLimpiar);
  $("eq-actualizar").addEventListener("click", () => eqCargar(true));

  // Modal AGREGAR (el router navega con data-view)
  $("eq-agregar").addEventListener("click", eqAbrirModal);
  $("eq-modal").addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]") || e.target.closest(".hs-opcion"))
      eqCerrarModal();
  });

  // Click en la tabla
  $("eq-tbody").addEventListener("click", eqClickTabla);

  eqCargar(false);
}

// ----- Datos -----
function eqCargar(forzar) {
  const anio = document.getElementById("eq-anio").value;
  if (!forzar && eqCache[anio]) {
    eqDatos = eqCache[anio];
    eqLlenarSelects();
    eqRender();
    return Promise.resolve();
  }
  document.getElementById("eq-tbody").innerHTML =
    `<tr><td colspan="12" class="autos-vacio">Cargando ventas de ${anio}...</td></tr>`;
  const btn = document.getElementById("eq-actualizar");
  btn.disabled = true;

  return llamarApiVentas("ventasEquipo", { anio: anio }, eqUsuario)
    .then((res) => {
      if (!Array.isArray(res.ventas))
        throw new Error("la API respondió sin datos");
      eqCache[anio] = res;
      if (document.getElementById("eq-anio").value !== anio) return; // cambió el año mientras cargaba
      eqDatos = res;
      eqLlenarSelects();
      eqRender();
    })
    .catch((err) => {
      document.getElementById("eq-tbody").innerHTML =
        `<tr><td colspan="12" class="autos-vacio">No se pudieron cargar las ventas: ${veEsc(err.message)}</td></tr>`;
    })
    .finally(() => (btn.disabled = false));
}

function eqLlenarSelects() {
  const selEq = document.getElementById("eq-equipo");
  const selVe = document.getElementById("eq-vendedor");
  const eqActual = selEq.value;
  const veActual = selVe.value;

  // EQUIPO
  selEq.innerHTML = "";
  if (eqDatos.equipoFijo) {
    selEq.appendChild(new Option(eqDatos.equipoFijo, eqDatos.equipoFijo));
    selEq.disabled = true;
  } else {
    selEq.appendChild(new Option("Todos", ""));
    eqDatos.equipos.forEach((e) => selEq.appendChild(new Option(e, e)));
    selEq.disabled = false;
    selEq.value = eqActual;
  }

  // VENDEDOR: activos e inactivos separados
  selVe.innerHTML = '<option value="">Todos</option>';
  const ordenados = eqDatos.vendedores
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
    selVe.appendChild(grupo);
  });
  eqSeleccionarVendedor(veActual);
}

// Elige el vendedor en el desplegable (si no está, por ej. un vendedor que ya no figura, lo agrega)
function eqSeleccionarVendedor(nombre) {
  const sel = document.getElementById("eq-vendedor");
  if (!nombre) {
    sel.value = "";
    return;
  }
  const clave = eqClave(nombre);
  let op = [...sel.options].find((o) => o.value && eqClave(o.value) === clave);
  if (!op) {
    op = new Option(nombre + " (no figura en VENDEDORES)", nombre);
    sel.appendChild(op);
  }
  sel.value = op.value;
}

// ----- Filtros + totales + tabla -----
function eqRender() {
  if (!eqDatos) return;
  const $ = (id) => document.getElementById(id);
  const equipo = $("eq-equipo").value;
  const vendedor = $("eq-vendedor").value;
  const mes = Number($("eq-mes").value) || 0;
  const estado = $("eq-estado").value;

  const lista = eqDatos.ventas
    .filter(
      (v) =>
        (!equipo || v.sup === equipo) &&
        (!vendedor || eqClave(v.vendedor) === eqClave(vendedor)) &&
        (!mes || Number(v.ingreso.slice(5, 7)) === mes) &&
        (estado ? v.estado === estado : v.estado !== "ANULADA"),
    )
    .sort((a, b) => a.ingreso.localeCompare(b.ingreso) || a.fila - b.fila);

  const monto = lista.reduce((s, v) => s + (v.monto || 0), 0);
  const gps = lista.reduce((s, v) => s + (v.gps || 0), 0);

  $("eq-cant-label").textContent =
    estado === "SEÑADA"
      ? "SEÑAS TOTALES"
      : estado === "ANULADA"
        ? "ANULADAS TOTALES"
        : "VENTAS TOTALES";
  $("eq-cant").textContent = lista.length;
  $("eq-monto").textContent = formatoPesos(monto);
  $("eq-gps").textContent = formatoPesos(gps);
  $("eq-total").textContent = formatoPesos(monto + gps);

  const periodo = mes
    ? `${MESES[mes - 1]} ${eqDatos.anio}`
    : `Año ${eqDatos.anio}`;
  $("eq-contador").textContent = `· ${periodo} (${lista.length})`;

  const tbody = $("eq-tbody");
  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="12" class="autos-vacio">No hay ventas con esos filtros.</td></tr>`;
    return;
  }
  tbody.innerHTML = lista
    .map(
      (v) => `
      <tr data-fila="${v.fila}" class="${v.estado === "ANULADA" ? "eq-anulada" : ""}">
        <td>${veEsc(v.soli)}</td>
        <td>${veEsc(v.cliente)}</td>
        <td class="eq-td-vendedor" title="Filtrar por este vendedor">${veEsc(v.vendedor)}</td>
        <td>${veEsc(v.ingresoTexto)}</td>
        <td class="eq-num">${v.monto ? formatoPesos(v.monto) : ""}</td>
        <td class="eq-num">${v.gps ? formatoPesos(v.gps) : ""}</td>
        <td>${veEsc(v.localidad)}</td>
        <td>${veEsc(v.estadoInicial)}</td>
        <td>${veEsc(v.gpsMin)}</td>
        <td>${veEsc(v.marca)}</td>
        <td>${veEsc(v.version)}</td>
        <td>${veEsc(v.mod)}</td>
      </tr>`,
    )
    .join("");
}

// ----- Click en la tabla -----
function eqClickTabla(e) {
  const tr = e.target.closest("tr[data-fila]");
  if (!tr || !eqDatos) return;
  const venta = eqDatos.ventas.find((x) => x.fila === Number(tr.dataset.fila));
  if (!venta) return;

  // Click en el VENDEDOR: lo carga como filtro (todos los roles)
  if (e.target.closest(".eq-td-vendedor")) {
    eqSeleccionarVendedor(venta.vendedor);
    eqRender();
    return;
  }

  // Resto de la fila: solo ADMLR puede abrirla en CONTROL
  if (eqUsuario.rol !== "ADMLR") return;
  if (
    !window.confirm(
      `¿Ver la venta SOLI ${venta.soli} (${venta.cliente}) en CONTROL?`,
    )
  )
    return;
  ventaParaControl = { soli: venta.soli, fila: venta.fila };
  if (VISTAS["ventas-control"]) {
    navegarA("ventas-control");
  } else {
    mostrarMensajeDoc(
      document.getElementById("eq-mensaje"),
      "info",
      "La página CONTROL la armamos más adelante; ahí se va a abrir esta venta.",
    );
  }
}

// ----- Limpiar -----
function eqLimpiar() {
  const $ = (id) => document.getElementById(id);
  const hoy = new Date();
  if (!$("eq-equipo").disabled) $("eq-equipo").value = "";
  $("eq-vendedor").value = "";
  $("eq-estado").value = "";
  $("eq-mes").value = String(hoy.getMonth() + 1);
  $("eq-mensaje").hidden = true;
  const anioActual = String(hoy.getFullYear());
  if ($("eq-anio").value !== anioActual) {
    $("eq-anio").value = anioActual;
    eqCargar(false);
  } else {
    eqRender();
  }
}

// ----- Modal AGREGAR -----
function eqEscape(e) {
  if (e.key === "Escape") eqCerrarModal();
}
function eqAbrirModal() {
  document.getElementById("eq-modal").hidden = false;
  document.body.classList.add("hs-sin-scroll");
  document.addEventListener("keydown", eqEscape);
}
function eqCerrarModal() {
  const modal = document.getElementById("eq-modal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", eqEscape);
}

function eqClave(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}
