// ===== COBRANZAS - OBSERVACIONES =====
let obFilas = [];
let obSel = null; // fila (de la hoja) que se está editando
let obResaltada = null; // fila repetida que se muestra para corroborar
let obOcupado = false;
let obUsuario = null;

function renderCobranzasObservaciones(usuario) {
  const main = document.getElementById("app-main");
  obFilas = [];
  obSel = null;
  obResaltada = null;
  obOcupado = false;
  obUsuario = usuario;

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="doc-form" id="form-ob">
        <p class="doc-form-subtitulo">BUSCAR CLIENTE</p>

        <div class="doc-form-row">
          <div class="doc-field pl-field-soli">
            <label for="ob-soli">SOLI</label>
            <input type="text" id="ob-soli" autocomplete="off">
          </div>
          <div class="doc-field doc-field--grow">
            <label for="ob-nombre">NOMBRE</label>
            <input type="text" id="ob-nombre" autocomplete="off">
          </div>
          <div class="doc-field">
            <label for="ob-dni">DNI</label>
            <input type="text" id="ob-dni" inputmode="numeric" autocomplete="off">
          </div>
        </div>

        <div class="doc-form-row ob-fila-obs">
          <div class="ob-izq">
            <label for="ob-obs">OBS</label>
            <button type="button" class="doc-btn-icono" id="ob-limpiar" title="Limpiar formulario">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar">
            </button>
          </div>
          <div class="ob-obs">
            <textarea id="ob-obs" rows="4" placeholder="Qué hay que tener en cuenta con este cliente..."></textarea>
          </div>
        </div>

        <div class="doc-form-row fa-fila-clientes">
          <button type="button" class="fa-btn-cliente" id="ob-agregar">
            <img src="img/botones/boton-agregar.png" alt=""><span>AGREGAR<br>OBSERVACIÓN</span>
          </button>
          <button type="button" class="fa-btn-cliente" id="ob-actualizar" disabled>
            <img src="img/botones/boton-actualizar.png" alt=""><span>ACTUALIZAR<br>OBSERVACIÓN</span>
          </button>
          <p class="fa-estado-cliente" id="ob-estado"></p>
        </div>

        <p class="doc-form-mensaje" id="ob-mensaje" hidden></p>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">OBSERVACIONES <span id="ob-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla ob-tabla">
            <thead>
              <tr>
                <th>FECHA Y HORA</th><th>SOLI</th><th>CLIENTE</th><th>DNI</th>
                <th>OBSERVACIÓN</th><th>✓</th><th>USUARIO</th>
              </tr>
            </thead>
            <tbody id="ob-tbody">
              <tr><td colspan="7" class="autos-vacio">Cargando observaciones...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);

  // Precarga desde PLANILLAS
  if (typeof clienteParaObservacion !== "undefined" && clienteParaObservacion) {
    $("ob-soli").value = clienteParaObservacion.soli || "";
    $("ob-nombre").value = clienteParaObservacion.cliente || "";
    $("ob-dni").value = formatoMiles(clienteParaObservacion.dni || "");
    clienteParaObservacion = null;
  }

  // Filtros en tiempo real
  $("ob-soli").addEventListener("input", obRender);
  $("ob-nombre").addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    obRender();
  });
  $("ob-dni").addEventListener("input", (e) => {
    e.target.value = formatoMiles(e.target.value);
    obRender();
  });
  $("ob-obs").addEventListener("input", (e) =>
    e.target.classList.remove("is-invalid"),
  );

  // Tabla: check (solo ADMLR) o selección de fila
  $("ob-tbody").addEventListener("change", (e) => {
    if (e.target.classList.contains("ob-check"))
      obMarcar(Number(e.target.dataset.fila), e.target.checked);
  });
  $("ob-tbody").addEventListener("click", (e) => {
    if (e.target.classList.contains("ob-check")) return;
    const tr = e.target.closest("tr[data-fila]");
    if (tr) obSeleccionar(Number(tr.dataset.fila));
  });

  $("ob-limpiar").addEventListener("click", obLimpiar);
  $("ob-agregar").addEventListener("click", () => obAgregar(false));
  $("ob-actualizar").addEventListener("click", obActualizar);

  obCargar();
}

// ----- Datos -----
function obCargar() {
  return llamarApiCobranzas("listarObservaciones", {}, obUsuario)
    .then((res) => {
      if (!Array.isArray(res.filas))
        throw new Error("la API respondió sin datos");
      obFilas = res.filas;
      if (obSel !== null && !obFilas.some((r) => r.fila === obSel))
        obSel = null;
      obRender();
    })
    .catch((err) => {
      document.getElementById("ob-tbody").innerHTML =
        `<tr><td colspan="7" class="autos-vacio">No se pudieron cargar las observaciones: ${plEsc(err.message)}</td></tr>`;
    });
}

// ----- Tabla + filtros -----
function obRender() {
  const $ = (id) => document.getElementById(id);
  const fSoli = $("ob-soli").value.trim().toUpperCase();
  const fPalabras = plClaveConEspacios($("ob-nombre").value)
    .split(" ")
    .filter(Boolean);
  const fDni = soloDigitos($("ob-dni").value);
  const esAdmlr = obUsuario.rol === "ADMLR";

  const visibles = obFilas.filter(
    (r) =>
      r.fila === obResaltada ||
      ((!fSoli || r.soli.toUpperCase().includes(fSoli)) &&
        (!fDni || r.dni.includes(fDni)) &&
        fPalabras.every((p) => plClave(r.cliente).includes(p))),
  );

  $("ob-contador").textContent = `(${visibles.length} de ${obFilas.length})`;
  const tbody = $("ob-tbody");

  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="autos-vacio">No hay observaciones con esos filtros.</td></tr>`;
  } else {
    tbody.innerHTML = visibles
      .map((r) => {
        const clases = [
          r.controlado ? "ob-controlada" : "",
          r.fila === obSel ? "is-seleccionado" : "",
          r.fila === obResaltada ? "ob-repetida" : "",
        ].join(" ");
        const check = esAdmlr
          ? `<input type="checkbox" class="ob-check" data-fila="${r.fila}" ${r.controlado ? "checked" : ""}
               ${obOcupado ? "disabled" : ""} aria-label="Controlada">`
          : r.controlado
            ? "✓"
            : "";
        return `
          <tr data-fila="${r.fila}" class="${clases}">
            <td>${plEsc(r.fecha)}</td>
            <td>${plEsc(r.soli)}</td>
            <td>${plEsc(r.cliente)}</td>
            <td>${plEsc(formatoMiles(r.dni))}</td>
            <td>${plEsc(r.obs)}</td>
            <td>${check}</td>
            <td>${plEsc(r.usuario)}</td>
          </tr>`;
      })
      .join("");
    const rep = tbody.querySelector(".ob-repetida");
    if (rep) rep.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  obActualizarModo();
}

function obActualizarModo() {
  const $ = (id) => document.getElementById(id);
  const r = obFilas.find((x) => x.fila === obSel);
  $("ob-agregar").disabled = obOcupado;
  $("ob-actualizar").disabled = obOcupado || !r;
  $("ob-limpiar").disabled = obOcupado;
  $("ob-estado").textContent = r
    ? `Editando la observación del ${r.fecha}. Tocá ACTUALIZAR para guardar los cambios.`
    : "";
}

// ----- Selección -----
function obSeleccionar(fila) {
  const $ = (id) => document.getElementById(id);
  obResaltada = null;
  if (obSel === fila) {
    obSel = null; // segundo toque: sale del modo edición
  } else {
    const r = obFilas.find((x) => x.fila === fila);
    if (!r) return;
    obSel = fila;
    $("ob-soli").value = r.soli;
    $("ob-nombre").value = r.cliente;
    $("ob-dni").value = formatoMiles(r.dni);
    $("ob-obs").value = r.obs;
    document
      .querySelectorAll("#form-ob .is-invalid")
      .forEach((el) => el.classList.remove("is-invalid"));
  }
  obRender();
}

function obLimpiar() {
  ["ob-soli", "ob-nombre", "ob-dni", "ob-obs"].forEach(
    (id) => (document.getElementById(id).value = ""),
  );
  document
    .querySelectorAll("#form-ob .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  document.getElementById("ob-mensaje").hidden = true;
  obSel = null;
  obResaltada = null;
  obRender();
}

function obDatos() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    soli: v("ob-soli"),
    cliente: v("ob-nombre"),
    dni: soloDigitos(v("ob-dni")),
    obs: v("ob-obs"),
  };
}

function obOcupar(ocupado) {
  obOcupado = ocupado;
  obRender();
}

// ----- Agregar -----
function obAgregar(confirmarRepetido) {
  const msg = document.getElementById("ob-mensaje");
  if (!validarCampos(["ob-nombre", "ob-obs"])) {
    mostrarMensajeDoc(msg, "error", "Completá NOMBRE y OBSERVACIÓN.");
    return;
  }
  const datos = Object.assign(obDatos(), {
    confirmarRepetido: confirmarRepetido,
  });

  obOcupar(true);
  mostrarMensajeDoc(msg, "info", "Guardando observación...");
  llamarApiCobranzas("agregarObservacion", datos, obUsuario)
    .then((res) => {
      if (res.requiereConfirmacion) {
        obResaltada = res.fila; // se muestra en la tabla para corroborar
        obOcupado = false;
        obRender();
        obPreguntarRepetido(res.mensaje);
        return;
      }
      mostrarMensajeDoc(
        msg,
        "ok",
        `Observación guardada para ${datos.cliente}.`,
      );
      document.getElementById("ob-obs").value = "";
      obSel = null;
      obResaltada = null;
      obOcupado = false;
      return obCargar();
    })
    .catch((err) => {
      obOcupado = false;
      obRender();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

function obPreguntarRepetido(texto) {
  const msg = document.getElementById("ob-mensaje");
  mostrarMensajeDoc(
    msg,
    "info",
    texto + " La marqué en amarillo en la tabla. ¿Guardarla igual?",
  );
  const caja = document.createElement("span");
  caja.className = "ob-msg-botones";
  const si = document.createElement("button");
  si.type = "button";
  si.className = "ob-msg-btn";
  si.textContent = "GUARDAR IGUAL";
  si.addEventListener("click", () => obAgregar(true));
  const no = document.createElement("button");
  no.type = "button";
  no.className = "ob-msg-btn ob-msg-btn--no";
  no.textContent = "CANCELAR";
  no.addEventListener("click", () => {
    obResaltada = null;
    msg.hidden = true;
    obRender();
  });
  caja.append(si, no);
  msg.append(caja);
}

// ----- Actualizar -----
function obActualizar() {
  const msg = document.getElementById("ob-mensaje");
  const r = obFilas.find((x) => x.fila === obSel);
  if (!r) return;
  if (!validarCampos(["ob-nombre", "ob-obs"])) {
    mostrarMensajeDoc(msg, "error", "Completá NOMBRE y OBSERVACIÓN.");
    return;
  }
  const datos = Object.assign(obDatos(), { fila: r.fila, ts: r.ts });

  obOcupar(true);
  mostrarMensajeDoc(msg, "info", "Actualizando observación...");
  llamarApiCobranzas("actualizarObservacion", datos, obUsuario)
    .then(() => {
      mostrarMensajeDoc(
        msg,
        "ok",
        `Observación actualizada (el control ✓ quedó desmarcado).`,
      );
      obSel = null;
      obOcupado = false;
      return obCargar();
    })
    .catch((err) => {
      obOcupado = false;
      obRender();
      mostrarMensajeDoc(msg, "error", "No se pudo actualizar: " + err.message);
    });
}

// ----- Marcar / desmarcar control (solo ADMLR) -----
function obMarcar(fila, controlado) {
  const msg = document.getElementById("ob-mensaje");
  const r = obFilas.find((x) => x.fila === fila);
  if (!r) return;
  const anterior = r.controlado;
  r.controlado = controlado;
  obOcupar(true);

  llamarApiCobranzas(
    "marcarObservacion",
    { fila: r.fila, ts: r.ts, controlado: controlado },
    obUsuario,
  )
    .catch((err) => {
      r.controlado = anterior;
      mostrarMensajeDoc(msg, "error", "No se pudo marcar: " + err.message);
    })
    .finally(() => obOcupar(false));
}
