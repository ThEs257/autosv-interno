// ===== VEHÍCULOS - AUTOS (lista de autos; agregar / actualizar en el modal) =====
let autosLista = [];
let autoSeleccionado = null;
let autoParaAccion = null; // auto elegido para VER HISTORIAL / CARGAR GASTO / ACTUALIZAR

function renderVehiculosAutos(usuario) {
  const puedeEditar = usuario.rol === "ADMLR";
  const main = document.getElementById("app-main");
  autosLista = [];
  autoSeleccionado = null;
  autoParaAccion = null;

  main.innerHTML = `
    <section class="doc-form-section autos-section">
      <form class="vf-filtros" id="form-autos" autocomplete="off" novalidate>
        <div class="vf-filtros-fila">
          <div class="doc-field doc-field--grow">
            <label for="au-id">AUTO</label>
            <input type="text" id="au-id" list="au-lista-ids" placeholder="Escribí para filtrar (ej: toyota hilux)">
            <datalist id="au-lista-ids"></datalist>
          </div>
          <div class="doc-field vf-filtro-patente">
            <label for="au-patente">PATENTE</label>
            <input type="text" id="au-patente" list="au-lista-patentes">
            <datalist id="au-lista-patentes"></datalist>
          </div>
        </div>
        <div class="vf-filtros-fila">
          <div class="au-botones">
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="au-actualizar" title="Actualizar el auto elegido">
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="au-buscar" title="Buscar auto">
              <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="au-agregar" title="Agregar auto">
              <img src="img/botones/boton-agregar.png" alt="Agregar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="au-limpiar" title="Limpiar filtros">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          </div>
        </div>
        <p class="doc-form-mensaje" id="au-mensaje" hidden></p>
      </form>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">
          LISTA DE AUTOS <span id="au-contador"></span>
        </div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla">
            <thead>
              <tr>
                <th>ID</th><th>MARCA</th><th>VERSIÓN</th><th>MODELO</th>
                <th>COLOR</th><th>PATENTE</th><th>ESTADO</th><th>INGRESO</th>
              </tr>
            </thead>
            <tbody id="au-tbody">
              <tr><td colspan="8" class="autos-vacio">Cargando autos...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="au-acciones-auto" id="au-acciones-auto" hidden>
        <span class="au-auto-elegido" id="au-auto-elegido"></span>
        <div class="au-acciones-botones">
          <button type="button" class="doc-btn doc-btn--chico" id="au-ver-historial">VER<br>HISTORIAL</button>
          ${puedeEditar ? `<button type="button" class="doc-btn doc-btn--chico" id="au-cargar-gasto">CARGAR<br>GASTO</button>` : ""}
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  const msg = $("au-mensaje");

  // Filtros en tiempo real
  $("form-autos").addEventListener("input", () => {
    msg.hidden = true;
    autoSeleccionado = null;
    actualizarPatentesDeId();
    renderTablaAutos();
  });

  $("au-limpiar").addEventListener("click", () => {
    $("form-autos").reset();
    msg.hidden = true;
    autoSeleccionado = null;
    actualizarPatentesDeId();
    renderTablaAutos();
  });

  $("au-buscar").addEventListener("click", () => {
    const visibles = autosFiltrados();
    if (!visibles.length) {
      mostrarMensajeDoc(
        msg,
        "error",
        "No se encontró ningún auto con ese AUTO / PATENTE.",
      );
      return;
    }
    if (visibles.length > 1) {
      mostrarMensajeDoc(
        msg,
        "info",
        `Hay ${visibles.length} autos que coinciden. Escribí la patente o tocá uno de la lista.`,
      );
      return;
    }
    msg.hidden = true;
    seleccionarAuto(visibles[0]);
    $("au-acciones-auto").scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });

  // Click en una fila -> elige ese auto
  $("au-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    const auto = autosLista.find((a) => a.fila === Number(tr.dataset.fila));
    if (auto) seleccionarAuto(auto);
  });

  if (puedeEditar) {
    $("au-agregar").addEventListener("click", () =>
      vfAbrirModal(usuario, null, autosDespuesDeGuardar),
    );
    $("au-actualizar").addEventListener("click", () => {
      if (!autoParaAccion) {
        mostrarMensajeDoc(
          msg,
          "error",
          "Primero elegí un auto (buscalo o tocalo en la lista).",
        );
        return;
      }
      vfAbrirModal(usuario, autoParaAccion, autosDespuesDeGuardar);
    });
  }

  // VER HISTORIAL -> Historial con la ficha de este auto
  $("au-ver-historial").addEventListener("click", () => {
    if (!autoParaAccion) return;
    filtroHistorialInicial = {
      id: autoParaAccion.id,
      patente: autoParaAccion.patente,
    };
    navegarA("vehiculos-historial");
  });

  // CARGAR GASTO -> va a Gastos con este auto y su patente
  if (puedeEditar) {
    $("au-cargar-gasto").addEventListener("click", () => {
      if (!autoParaAccion) return;
      autoParaGasto = {
        id: autoParaAccion.id,
        patente: autoParaAccion.patente,
      };
      navegarA("vehiculos-gastos");
    });
  }

  cargarAutos(usuario);
}

// ----- Carga de datos -----
function cargarAutos(usuario) {
  return vfCargarDatos(usuario)
    .then((res) => {
      if (!document.getElementById("au-tbody")) return;
      autosLista = ordenarAutos(res.autos);
      const lista = document.getElementById("au-lista-ids");
      lista.innerHTML = [...new Set(autosLista.map((a) => a.id))]
        .map((id) => `<option value="${vfEsc(id)}">`)
        .join("");
      actualizarPatentesDeId();
      renderTablaAutos();
    })
    .catch((err) => {
      document.getElementById("au-tbody").innerHTML =
        `<tr><td colspan="8" class="autos-vacio">No se pudo cargar la lista: ${vfEsc(err.message)}</td></tr>`;
    });
}

// Después de agregar / actualizar en el modal: refresca la lista y deja elegido ese auto
function autosDespuesDeGuardar(auto) {
  if (!document.getElementById("au-tbody")) return;
  autosLista = ordenarAutos(vfDatos.autos);
  document.getElementById("au-id").value = "";
  document.getElementById("au-patente").value = "";
  actualizarPatentesDeId();
  seleccionarAuto(autosLista.find((a) => a.fila === auto.fila) || auto);
}

function autosFiltrados() {
  const palabras = normalizarId(document.getElementById("au-id").value)
    .split(" ")
    .filter(Boolean);
  const patente = vfClave(document.getElementById("au-patente").value);
  return autosLista.filter(
    (a) =>
      palabras.every((p) => normalizarId(a.id).includes(p)) &&
      (!patente || vfClave(a.patente).includes(patente)),
  );
}

function seleccionarAuto(auto) {
  autoSeleccionado = auto;
  renderTablaAutos();
}

// ----- Tabla -----
function renderTablaAutos() {
  const tbody = document.getElementById("au-tbody");
  const visibles = autosFiltrados();

  document.getElementById("au-contador").textContent =
    `(${visibles.length} de ${autosLista.length})`;
  if (
    autoSeleccionado &&
    !visibles.some((a) => a.fila === autoSeleccionado.fila)
  )
    visibles.unshift(autoSeleccionado);
  actualizarBotonGastoAuto(visibles);

  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="autos-vacio">No hay autos que coincidan.</td></tr>`;
    return;
  }
  const claseEstado = {
    ENTREGADO: "au-chip au-chip--entregado",
    PROPUESTA: "au-chip au-chip--propuesta",
  };
  tbody.innerHTML = visibles
    .map(
      (a) => `
      <tr data-fila="${a.fila}" class="${autoSeleccionado && autoSeleccionado.fila === a.fila ? "is-seleccionado" : ""}">
        <td>${vfEsc(a.id)}</td>
        <td><span class="au-chip au-chip--marca">${vfEsc(a.marca)}</span></td>
        <td>${vfEsc(a.version)}</td>
        <td>${vfEsc(a.modelo)}</td>
        <td>${vfEsc(a.color)}</td>
        <td>${vfEsc(a.patente)}</td>
        <td><span class="${claseEstado[a.estado] || "au-chip au-chip--stock"}">${vfEsc(a.estado)}</span></td>
        <td>${a.ingreso ? vfEsc(partesFecha(a.ingreso).texto) : ""}</td>
      </tr>`,
    )
    .join("");
}

// PATENTE: sugiere las patentes de los autos que coinciden con lo escrito en AUTO
function actualizarPatentesDeId() {
  const palabras = normalizarId(document.getElementById("au-id").value)
    .split(" ")
    .filter(Boolean);
  const patentes = autosLista
    .filter((a) => palabras.every((p) => normalizarId(a.id).includes(p)))
    .map((a) => a.patente);
  document.getElementById("au-lista-patentes").innerHTML = [
    ...new Set(patentes),
  ]
    .sort()
    .map((p) => `<option value="${vfEsc(p)}">`)
    .join("");
}

function normalizarId(texto) {
  return String(texto || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Ordena por MARCA (A-Z), después por AÑO del modelo, después VERSIÓN y PATENTE
function ordenarAutos(autos) {
  const anio = (modelo) => {
    const m = String(modelo).match(/\d{4}/);
    return m ? Number(m[0]) : 0;
  };
  const comparar = (a, b) =>
    String(a).localeCompare(String(b), "es", { sensitivity: "base" });
  return [...autos].sort(
    (a, b) =>
      comparar(a.marca, b.marca) ||
      anio(a.modelo) - anio(b.modelo) ||
      comparar(a.version, b.version) ||
      comparar(a.patente, b.patente),
  );
}

// ----- Botones VER HISTORIAL / CARGAR GASTO -----
// Se muestran si hay un auto elegido (click / buscar) o si el filtro deja uno solo
function actualizarBotonGastoAuto(visibles) {
  const caja = document.getElementById("au-acciones-auto");
  if (!caja) return;
  autoParaAccion =
    autoSeleccionado || (visibles.length === 1 ? visibles[0] : null);
  caja.hidden = !autoParaAccion;
  if (autoParaAccion) {
    document.getElementById("au-auto-elegido").textContent =
      `${autoParaAccion.id} – ${autoParaAccion.patente}`;
  }
}
