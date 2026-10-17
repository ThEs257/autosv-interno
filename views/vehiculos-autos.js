// ===== VEHÍCULOS - AUTOS =====
let autosLista = [];
let autoSeleccionado = null;

function renderVehiculosAutos(usuario) {
  const puedeEditar = usuario.rol === "ADMLR";
  const main = document.getElementById("app-main");
  autosLista = [];
  autoSeleccionado = null;

  main.innerHTML = `
    <section class="doc-form-section autos-section">
      <form class="doc-form" id="form-autos" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="au-marca">MARCA</label>
            <input type="text" id="au-marca" list="au-lista-marcas">
            <datalist id="au-lista-marcas"></datalist>
          </div>
          <div class="doc-field">
            <label for="au-version">VERSIÓN</label>
            <input type="text" id="au-version">
          </div>
          <div class="doc-field">
            <label for="au-modelo">MODELO</label>
            <input type="text" id="au-modelo" placeholder="Ej: 2018 / 0km 2025">
          </div>
          <div class="doc-field">
            <label for="au-color">COLOR</label>
            <input type="text" id="au-color">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="au-patente">PATENTE</label>
            <input type="text" id="au-patente" placeholder="Vacío = 0KM - SIN DOMINIO">
          </div>
          <div class="doc-field">
            <label for="au-estado">ESTADO</label>
            <select id="au-estado">
              <option value="EN STOCK">EN STOCK</option>
              <option value="SOLICITADO">SOLICITADO</option>
              <option value="ENTREGADO">ENTREGADO</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="au-fecha">FECHA</label>
            <input type="date" id="au-fecha">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="au-botones">
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="au-agregar" title="Agregar auto">
              <img src="img/botones/boton-agregar.png" alt="Agregar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="au-limpiar" title="Limpiar formulario">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="au-actualizar" title="Guardar cambios">
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="au-buscar" title="Buscar auto">
              <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
          </div>
          <div class="doc-field doc-field--grow">
            <label for="au-id">ID</label>
            <input type="text" id="au-id" list="au-lista-ids" placeholder="Escribí para filtrar (ej: toyota hilux)">
            <datalist id="au-lista-ids"></datalist>
          </div>
          <div class="doc-field">
            <label for="au-patente-id">PATENTE ID</label>
            <select id="au-patente-id"><option value="">—</option></select>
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
                <th>COLOR</th><th>PATENTE</th><th>ESTADO</th>
              </tr>
            </thead>
            <tbody id="au-tbody">
              <tr><td colspan="7" class="autos-vacio">Cargando autos...</td></tr>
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

  limpiarFormularioAutos();

  // ID: filtra la tabla en tiempo real y arma la lista de patentes de ese ID
  $("au-id").addEventListener("input", () => {
    actualizarPatentesDeId();
    renderTablaAutos();
  });

  // Al pasar a ENTREGADO, la fecha pasa a hoy
  $("au-estado").addEventListener("change", () => {
    if ($("au-estado").value === "ENTREGADO") $("au-fecha").value = hoyISO();
  });

  // Saca la marca amarilla al corregir un campo
  $("form-autos").addEventListener("input", (e) =>
    e.target.classList.remove("is-invalid"),
  );

  // Click en una fila de la tabla -> carga el auto en el formulario
  $("au-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    const auto = autosLista.find((a) => a.fila === Number(tr.dataset.fila));
    if (auto) cargarAutoEnFormulario(auto);
  });

  // Botones
  $("au-limpiar").addEventListener("click", () => {
    limpiarFormularioAutos();
    msg.hidden = true;
  });

  $("au-buscar").addEventListener("click", () => {
    const id = normalizarId($("au-id").value);
    const patente = $("au-patente-id").value;
    const auto = autosLista.find(
      (a) => normalizarId(a.id) === id && (!patente || a.patente === patente),
    );
    if (!auto) {
      mostrarMensajeDoc(
        msg,
        "error",
        "No se encontró ningún auto con ese ID / patente.",
      );
      return;
    }
    cargarAutoEnFormulario(auto);
    msg.hidden = true;
  });

  if (puedeEditar) {
    $("au-agregar").addEventListener("click", () =>
      guardarAuto("agregar", usuario),
    );
    $("au-actualizar").addEventListener("click", () =>
      guardarAuto("actualizar", usuario),
    );
  }
  // VER HISTORIAL -> Historial filtrado por este auto y su patente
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
function cargarAutos(usuario, filaParaSeleccionar) {
  return llamarApiVehiculos("listarAutos", {}, usuario)
    .then((res) => {
      autosLista = ordenarAutos(res.autos);

      // Lista de marcas (editable: se puede escribir una nueva)
      const listaMarcas = document.getElementById("au-lista-marcas");
      listaMarcas.innerHTML = "";
      res.marcas.forEach((m) => {
        const op = document.createElement("option");
        op.value = m;
        listaMarcas.appendChild(op);
      });

      // Sugerencias de ID
      const listaIds = document.getElementById("au-lista-ids");
      listaIds.innerHTML = "";
      [...new Set(autosLista.map((a) => a.id))].forEach((id) => {
        const op = document.createElement("option");
        op.value = id;
        listaIds.appendChild(op);
      });

      if (filaParaSeleccionar) {
        const auto = autosLista.find((a) => a.fila === filaParaSeleccionar);
        if (auto) {
          cargarAutoEnFormulario(auto, false);
          return;
        }
      }
      actualizarPatentesDeId();
      renderTablaAutos();
    })
    .catch((err) => {
      document.getElementById("au-tbody").innerHTML =
        `<tr><td colspan="7" class="autos-vacio">No se pudo cargar la lista: ${err.message}</td></tr>`;
    });
}

// ----- Tabla -----
function renderTablaAutos() {
  const tbody = document.getElementById("au-tbody");
  const filtro = normalizarId(document.getElementById("au-id").value);
  const palabras = filtro.split(" ").filter(Boolean);

  const visibles = autosLista.filter((a) => {
    const id = normalizarId(a.id);
    return palabras.every((p) => id.includes(p));
  });

  document.getElementById("au-contador").textContent =
    `(${visibles.length} de ${autosLista.length})`;
  actualizarBotonGastoAuto(visibles);
  tbody.innerHTML = "";

  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="autos-vacio">No hay autos que coincidan.</td></tr>`;
    return;
  }

  visibles.forEach((a) => {
    const tr = document.createElement("tr");
    tr.dataset.fila = a.fila;
    if (autoSeleccionado && autoSeleccionado.fila === a.fila)
      tr.classList.add("is-seleccionado");

    const celda = (texto, clase) => {
      const td = document.createElement("td");
      if (clase) {
        const chip = document.createElement("span");
        chip.className = clase;
        chip.textContent = texto;
        td.appendChild(chip);
      } else {
        td.textContent = texto;
      }
      tr.appendChild(td);
    };

    celda(a.id);
    celda(a.marca, "au-chip au-chip--marca");
    celda(a.version);
    celda(a.modelo);
    celda(a.color);
    celda(a.patente);
    const claseEstado = {
      ENTREGADO: "au-chip au-chip--entregado",
      SOLICITADO: "au-chip au-chip--solicitado",
    };
    celda(a.estado, claseEstado[a.estado] || "au-chip au-chip--stock");
    tbody.appendChild(tr);
  });
}

// ----- Formulario -----
function cargarAutoEnFormulario(auto, desplazar = true) {
  const $ = (id) => document.getElementById(id);
  autoSeleccionado = auto;

  $("au-marca").value = auto.marca;
  $("au-version").value = auto.version;
  $("au-modelo").value = auto.modelo;
  $("au-color").value = auto.color;
  $("au-patente").value = auto.patente;
  $("au-estado").value = ["EN STOCK", "SOLICITADO", "ENTREGADO"].includes(
    auto.estado,
  )
    ? auto.estado
    : "EN STOCK";
  $("au-fecha").value =
    auto.estado === "ENTREGADO" ? auto.entrega : auto.ingreso;
  $("au-id").value = auto.id;

  actualizarPatentesDeId(auto.patente);
  renderTablaAutos();
  document
    .querySelectorAll("#form-autos .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  if (desplazar)
    $("form-autos").scrollIntoView({ behavior: "smooth", block: "start" });
}

function limpiarFormularioAutos() {
  const $ = (id) => document.getElementById(id);
  document.getElementById("form-autos").reset();
  $("au-estado").value = "EN STOCK";
  $("au-fecha").value = hoyISO();
  document
    .querySelectorAll("#form-autos .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  autoSeleccionado = null;
  actualizarPatentesDeId();
  renderTablaAutos();
}

// Llena PATENTE ID con las patentes de los autos que tienen exactamente ese ID
function actualizarPatentesDeId(patenteElegida) {
  const select = document.getElementById("au-patente-id");
  const id = normalizarId(document.getElementById("au-id").value);
  const patentes = autosLista
    .filter((a) => id && normalizarId(a.id) === id)
    .map((a) => a.patente);

  select.innerHTML = "";
  if (!patentes.length) {
    select.innerHTML = `<option value="">—</option>`;
    return;
  }
  patentes.forEach((p) => {
    const op = document.createElement("option");
    op.value = p;
    op.textContent = p;
    select.appendChild(op);
  });
  if (patenteElegida && patentes.includes(patenteElegida))
    select.value = patenteElegida;
}

function normalizarId(texto) {
  return String(texto || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// ----- Agregar / Actualizar -----
function guardarAuto(modo, usuario) {
  const $ = (id) => document.getElementById(id);
  const msg = $("au-mensaje");

  if (modo === "actualizar" && !autoSeleccionado) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Primero buscá o tocá un auto de la lista para cargarlo.",
    );
    return;
  }
  if (
    !validarCampos([
      "au-marca",
      "au-version",
      "au-modelo",
      "au-color",
      "au-fecha",
    ])
  ) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }

  const datos = {
    marca: $("au-marca").value,
    version: $("au-version").value,
    modelo: $("au-modelo").value,
    color: $("au-color").value,
    patente: $("au-patente").value,
    estado: modo === "agregar" ? "EN STOCK" : $("au-estado").value,
    fecha: $("au-fecha").value,
  };
  if (modo === "actualizar") {
    datos.fila = autoSeleccionado.fila;
    datos.idOriginal = autoSeleccionado.id;
    datos.patenteOriginal = autoSeleccionado.patente;
  }
  const estadoAnterior = autoSeleccionado ? autoSeleccionado.estado : "";

  const botones = document.querySelectorAll(".au-btn");
  botones.forEach((b) => (b.disabled = true));
  mostrarMensajeDoc(
    msg,
    "info",
    modo === "agregar" ? "Agregando auto..." : "Guardando cambios...",
  );

  llamarApiVehiculos(
    modo === "agregar" ? "agregarAuto" : "actualizarAuto",
    datos,
    usuario,
  )
    .then((res) => {
      let titulo = "Auto agregado";
      if (modo === "actualizar") {
        if (res.estado === "ENTREGADO" && estadoAnterior !== "ENTREGADO")
          titulo = "Auto entregado";
        else if (res.estado === "SOLICITADO" && estadoAnterior !== "SOLICITADO")
          titulo = "Auto solicitado";
        else titulo = "Auto actualizado";
      }
      mostrarMensajeDoc(msg, "ok", `${titulo}: ${res.id} – ${res.patente}`);
      registrarActividad(
        "VEHICULOS",
        titulo,
        `${res.id} – ${res.patente}`,
        usuario.nombre,
      ).catch(() => {});

      if (modo === "agregar") {
        limpiarFormularioAutos();
        return cargarAutos(usuario);
      }
      return cargarAutos(usuario, res.fila);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => botones.forEach((b) => (b.disabled = false)));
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
// ----- Botón CARGAR GASTO -----
// Se muestra si hay un auto elegido (click / buscar) o si el filtro deja uno solo
let autoParaAccion = null;

function actualizarBotonGastoAuto(visibles) {
  const caja = document.getElementById("au-acciones-auto");
  if (!caja) return; // MAN: no existe el botón
  autoParaAccion =
    autoSeleccionado || (visibles.length === 1 ? visibles[0] : null);
  caja.hidden = !autoParaAccion;
  if (autoParaAccion) {
    document.getElementById("au-auto-elegido").textContent =
      `${autoParaAccion.id} – ${autoParaAccion.patente}`;
  }
}
