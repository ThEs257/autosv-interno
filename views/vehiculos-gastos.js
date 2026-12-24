// ===== VEHÍCULOS - GASTOS =====
// Carpeta HISTORIAL VEHICULOS (los recibos se guardan en la carpeta de cada auto)
const CARPETA_HISTORIAL_VEHICULOS =
  "https://drive.google.com/drive/folders/1zKGey8BxPS9E25GoSFhjByI7CruEbf9b";

let gsAutos = [];
let gsProximoRecibo = "";
let gsProximaFactura = "";
let gastoCargado = null;
let gastoParaAbrir = null; // lo completa el Historial al tocar una fila
let autoParaGasto = null; // lo completa la página Autos (botón CARGAR GASTO)

function renderVehiculosGastos(usuario) {
  const puedeEditar = usuario.rol === "ADMLR";
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");
  gsAutos = [];
  gsProximoRecibo = "";
  gsProximaFactura = "";
  gastoCargado = null;

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-gasto" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field gs-field-tipo">
            <label for="gs-tipo">TIPO</label>
            <select id="gs-tipo">
              <option value="RECIBO">RECIBO</option>
              <option value="FACTURA">FACTURA</option>
            </select>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="gs-numero">N° FACTURA</label>
            <input type="text" id="gs-numero" placeholder="Ej: 157 o FA-3">
          </div>
          <div class="au-botones">
            <button type="button" class="au-btn" id="gs-buscar" title="Buscar por N°">
              <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="gs-actualizar" title="Guardar cambios en la planilla">
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="gs-limpiar" title="Limpiar formulario">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          </div>
          <div class="doc-field">
            <label for="gs-fecha">FECHA</label>
            <input type="date" id="gs-fecha">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="gs-mecanico">MECÁNICO</label>
            <input type="text" id="gs-mecanico" list="gs-lista-mecanicos" placeholder="Puede quedar vacío">
            <datalist id="gs-lista-mecanicos"></datalist>
          </div>
          <div class="doc-field">
            <label for="gs-metodo">MÉTODO</label>
            <select id="gs-metodo">
              <option value="TRANSFERENCIA">TRANSFERENCIA</option>
              <option value="EFECTIVO">EFECTIVO</option>
            </select>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="gs-auto">AUTO</label>
            <input type="text" id="gs-auto" list="gs-lista-autos" placeholder="Escribí para buscar el auto">
            <datalist id="gs-lista-autos"></datalist>
          </div>
          <div class="doc-field">
            <label for="gs-patente">PATENTE</label>
            <select id="gs-patente"><option value="">—</option></select>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow doc-field--textarea">
            <label for="gs-descripcion">DESCRIPCIÓN</label>
            <textarea id="gs-descripcion" rows="3"></textarea>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field gs-field-monto">
            <label for="gs-monto">MONTO</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="gs-monto" inputmode="numeric">
            </div>
          </div>
          <label class="gs-tiene" for="gs-tiene">
            <span>TIENE RECIBO/FACTURA</span>
            <input type="checkbox" id="gs-tiene">
          </label>
        </div>

        <div class="doc-form-botones">
          ${
            puedeEditar
              ? `
            <button type="button" class="doc-btn gs-accion" id="gs-generar">GENERAR<br>RECIBO</button>
            <button type="button" class="doc-btn gs-accion" id="gs-guardar">GUARDAR<br>GASTO</button>`
              : ""
          }
          <a href="${CARPETA_HISTORIAL_VEHICULOS}" target="_blank" rel="noopener" class="doc-btn">VER<br>CARPETAS</a>
        </div>

        <p class="doc-form-mensaje" id="gs-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--recibo-auto" id="preview-gasto">
          <img src="img/logo/AUTOSVLOGO.png" alt="Auto SV" class="rc-logo">

          <div class="rc-cabecera">
            <div class="rc-factura">
              <span class="rc-label">FACTURA N°</span>
              <span class="rc-valor">${t("factura")}</span>
            </div>
            <div class="rc-fecha">
              <span class="rc-label">FECHA</span>
              <span>${t("fecha")}</span>
            </div>
          </div>

          <table class="rc-datos">
            <tr><td class="rc-label">AUTO</td><td>${t("auto")}</td></tr>
            <tr class="rc-gris"><td class="rc-label">PATENTE</td><td>${t("patente")}</td></tr>
            <tr><td class="rc-label">MECÁNICO</td><td>${t("mecanico")}</td></tr>
          </table>

          <table class="rc-detalle">
            <thead>
              <tr><th>DESCRIPCIÓN</th><th>CANT</th><th>MONTO</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="rc-desc">${t("descripcion")}</td>
                <td class="rc-cant"></td>
                <td class="rc-monto">${t("monto")}</td>
              </tr>
            </tbody>
          </table>

          <div class="rc-pie">
            <span class="rc-label rc-label--claro">MÉTODO DE PAGO</span>
            <span>${t("metodo")}</span>
            <span>TOTAL</span>
            <span class="rc-total">${t("monto")}</span>
          </div>
        </article>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  const msg = $("gs-mensaje");

  // Vista previa en vivo + formatos
  const form = $("form-gasto");
  form.addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    if (e.target.id === "gs-monto")
      e.target.value = formatoMiles(e.target.value);
    if (e.target.id === "gs-auto") actualizarPatentesGasto();
    actualizarVistaGasto();
  });
  form.addEventListener("change", actualizarVistaGasto);

  // TIPO: muestra el próximo N° disponible (el definitivo se asigna al guardar)
  $("gs-tipo").addEventListener("change", () => {
    if (!gastoCargado) $("gs-numero").value = proximoNumeroGasto();
    actualizarVistaGasto();
  });

  // Botones
  $("gs-buscar").addEventListener("click", () => buscarGastoPorNumero(usuario));
  $("gs-numero").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      buscarGastoPorNumero(usuario);
    }
  });
  $("gs-limpiar").addEventListener("click", () => {
    limpiarFormularioGasto();
    msg.hidden = true;
  });
  if (puedeEditar) {
    $("gs-actualizar").addEventListener("click", () =>
      enviarGasto("actualizar", usuario),
    );
    $("gs-generar").addEventListener("click", () =>
      enviarGasto("generar", usuario),
    );
    $("gs-guardar").addEventListener("click", () =>
      enviarGasto("guardar", usuario),
    );
  }

  limpiarFormularioGasto();
  cargarDatosGastos(usuario);
  // Si se llegó desde el Historial, carga ese gasto
  if (gastoParaAbrir) {
    $("gs-numero").value = gastoParaAbrir;
    gastoParaAbrir = null;
    buscarGastoPorNumero(usuario);
  }
  // Si se llegó desde Autos, precarga el auto y su patente
  if (autoParaGasto) {
    $("gs-auto").value = autoParaGasto.id;
    actualizarPatentesGasto(autoParaGasto.patente);
    autoParaGasto = null;
    actualizarVistaGasto();
    $("gs-descripcion").focus();
  }
}

// ----- Datos del servidor -----
function cargarDatosGastos(usuario) {
  return llamarApiVehiculos("datosGastos", {}, usuario)
    .then((res) => {
      gsAutos = res.autos;
      gsProximoRecibo = res.proximoRecibo;
      gsProximaFactura = res.proximaFactura || "FA-000000";
      if (!gastoCargado)
        document.getElementById("gs-numero").value = proximoNumeroGasto();

      const listaAutos = document.getElementById("gs-lista-autos");
      listaAutos.innerHTML = "";
      [...new Set(gsAutos.map((a) => a.id))]
        .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }))
        .forEach((id) => {
          const op = document.createElement("option");
          op.value = id;
          listaAutos.appendChild(op);
        });

      const listaMecanicos = document.getElementById("gs-lista-mecanicos");
      listaMecanicos.innerHTML = "";
      res.mecanicos.forEach((m) => {
        const op = document.createElement("option");
        op.value = m;
        listaMecanicos.appendChild(op);
      });

      actualizarPatentesGasto(document.getElementById("gs-patente").value);
      actualizarVistaGasto();
    })
    .catch((err) => {
      mostrarMensajeDoc(
        document.getElementById("gs-mensaje"),
        "error",
        "No se pudieron cargar los datos: " + err.message,
      );
    });
}

// ----- Vista previa -----
function datosVistaGasto() {
  const v = (id) => document.getElementById(id).value.trim();
  const monto = soloDigitos(v("gs-monto"));
  return {
    factura: gastoCargado ? gastoCargado.numero : proximoNumeroGasto(),
    fecha: partesFecha(v("gs-fecha")).texto,
    auto: v("gs-auto"),
    patente: v("gs-patente"),
    mecanico: v("gs-mecanico"),
    descripcion: v("gs-descripcion"),
    monto: monto ? "$" + formatoMiles(monto) : "",
    metodo: v("gs-metodo"),
  };
}

function actualizarVistaGasto() {
  actualizarEtiquetas(
    document.getElementById("preview-gasto"),
    datosVistaGasto(),
    ["mecanico"],
  );
}

// PATENTE: patentes de los autos con exactamente ese ID
function actualizarPatentesGasto(patenteElegida) {
  const select = document.getElementById("gs-patente");
  const anterior = patenteElegida || select.value;
  const id = normalizarId(document.getElementById("gs-auto").value);
  const patentes = [
    ...new Set(
      gsAutos
        .filter((a) => id && normalizarId(a.id) === id)
        .map((a) => a.patente),
    ),
  ];
  if (patenteElegida && !patentes.includes(patenteElegida))
    patentes.push(patenteElegida);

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
  if (patentes.includes(anterior)) select.value = anterior;
}

function proximoNumeroGasto() {
  return document.getElementById("gs-tipo").value === "FACTURA"
    ? gsProximaFactura
    : gsProximoRecibo;
}

// ----- Formulario -----
function limpiarFormularioGasto() {
  const $ = (id) => document.getElementById(id);
  $("form-gasto").reset();
  $("gs-fecha").value = hoyISO();
  $("gs-metodo").value = "TRANSFERENCIA";
  $("gs-tipo").value = "RECIBO";
  $("gs-tipo").disabled = false;
  $("gs-numero").value = gsProximoRecibo;
  document
    .querySelectorAll("#form-gasto .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  gastoCargado = null;
  actualizarPatentesGasto();
  actualizarVistaGasto();
}

function cargarGastoEnFormulario(g) {
  const $ = (id) => document.getElementById(id);
  gastoCargado = g;
  $("gs-tipo").value = g.tipo === "FA" ? "FACTURA" : "RECIBO";
  $("gs-tipo").disabled = true; // el tipo sale del N° del gasto cargado
  $("gs-tiene").checked = g.enCarpeta === true;
  $("gs-numero").value = g.numero;
  $("gs-fecha").value = g.fecha || hoyISO();
  $("gs-mecanico").value = g.mecanico === "-" ? "" : g.mecanico;
  $("gs-metodo").value = g.metodo === "EFECTIVO" ? "EFECTIVO" : "TRANSFERENCIA";
  $("gs-auto").value = g.auto;
  $("gs-descripcion").value = g.descripcion;
  $("gs-monto").value = g.monto ? formatoMiles(String(g.monto)) : "";
  actualizarPatentesGasto(g.patente);
  document
    .querySelectorAll("#form-gasto .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  actualizarVistaGasto();
}

function datosParaApiGasto() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    mecanico: v("gs-mecanico"),
    auto: v("gs-auto"),
    patente: v("gs-patente"),
    descripcion: v("gs-descripcion"),
    monto: soloDigitos(v("gs-monto")),
    metodo: v("gs-metodo"),
    fecha: v("gs-fecha"),
    tipo: v("gs-tipo"),
    tieneComprobante: document.getElementById("gs-tiene").checked,
  };
}

function bloquearBotonesGasto(bloquear) {
  document
    .querySelectorAll("#form-gasto .au-btn, #form-gasto .gs-accion")
    .forEach((b) => (b.disabled = bloquear));
}

// ----- Buscar -----
function buscarGastoPorNumero(usuario) {
  const msg = document.getElementById("gs-mensaje");
  const numero = document.getElementById("gs-numero").value.trim();
  if (!numero) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Escribí el N° de factura a buscar (ej: 157 o FA-3).",
    );
    return;
  }
  bloquearBotonesGasto(true);
  mostrarMensajeDoc(msg, "info", "Buscando...");
  llamarApiVehiculos("buscarGasto", { numero: numero }, usuario)
    .then((res) => {
      cargarGastoEnFormulario(res.gasto);
      mostrarMensajeDoc(msg, "ok", `Gasto N° ${res.gasto.numero} cargado.`);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => bloquearBotonesGasto(false));
}

// ----- Generar recibo / Guardar gasto / Actualizar -----
function enviarGasto(modo, usuario) {
  const msg = document.getElementById("gs-mensaje");

  if (modo === "actualizar" && !gastoCargado) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Primero buscá un gasto por su N° para poder actualizarlo.",
    );
    return;
  }
  if (modo === "guardar" && gastoCargado) {
    mostrarMensajeDoc(
      msg,
      "error",
      `Hay un gasto cargado (N° ${gastoCargado.numero}). Para modificarlo usá 🔄; para cargar uno nuevo tocá 🧹 primero.`,
    );
    return;
  }
  if (
    modo === "generar" &&
    !gastoCargado &&
    document.getElementById("gs-tipo").value !== "RECIBO"
  ) {
    mostrarMensajeDoc(
      msg,
      "error",
      "GENERAR RECIBO es solo para el TIPO RECIBO. Para una factura usá GUARDAR GASTO.",
    );
    return;
  }
  if (modo === "generar" && gastoCargado && gastoCargado.tipo !== "RECIBO") {
    mostrarMensajeDoc(
      msg,
      "error",
      `El gasto cargado (${gastoCargado.numero}) no es un recibo. Para generar un recibo nuevo tocá 🧹 primero.`,
    );
    return;
  }
  if (
    !validarCampos([
      "gs-auto",
      "gs-patente",
      "gs-descripcion",
      "gs-monto",
      "gs-fecha",
    ])
  ) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }

  const datos = datosParaApiGasto();
  if (gastoCargado && modo !== "guardar") {
    datos.fila = gastoCargado.fila;
    datos.numeroOriginal = gastoCargado.numero;
  }

  const acciones = {
    generar: "generarRecibo",
    guardar: "guardarGasto",
    actualizar: "actualizarGasto",
  };
  const textos = {
    generar: "Generando el recibo...",
    guardar: "Guardando el gasto...",
    actualizar: "Guardando cambios...",
  };

  bloquearBotonesGasto(true);
  mostrarMensajeDoc(msg, "info", textos[modo]);

  llamarApiVehiculos(acciones[modo], datos, usuario)
    .then((res) => {
      const g = res.gasto;
      let titulo;
      if (modo === "generar") {
        titulo = res.regenerado ? "Recibo regenerado" : "Recibo generado";
        mostrarMensajeDoc(msg, "ok", `${titulo}: ${res.nombre}`, res.url);
      } else if (modo === "guardar") {
        titulo = "Gasto guardado";
        mostrarMensajeDoc(msg, "ok", `Gasto guardado con el N° ${g.numero}.`);
      } else {
        titulo = "Gasto actualizado";
        mostrarMensajeDoc(
          msg,
          "ok",
          `Gasto N° ${g.numero} actualizado en la planilla.`,
        );
      }

      cargarGastoEnFormulario(g);

      registrarActividad(
        "VEHICULOS",
        titulo,
        `${g.numero} – ${g.auto} – $${formatoMiles(String(g.monto))}`,
        usuario.nombre,
      ).catch(() => {});

      return cargarDatosGastos(usuario);
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => bloquearBotonesGasto(false));
}
