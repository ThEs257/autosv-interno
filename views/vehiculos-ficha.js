// ===== VEHÍCULOS - FICHA DEL AUTO + MODAL AGREGAR / ACTUALIZAR =====
// Lo usan las páginas Historial y Autos.

let vfDatos = null; // respuesta de listarAutos (autos, marcas, gestores, etc.)

function vfEsc(t) {
  return String(t == null ? "" : t).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

function vfCargarDatos(usuario) {
  return llamarApiVehiculos("listarAutos", {}, usuario).then((res) => {
    if (!Array.isArray(res.autos))
      throw new Error("la API respondió sin autos");
    vfDatos = res;
    return res;
  });
}

// Mismo criterio que la hoja para comparar patentes / IDs
function vfClave(t) {
  return String(t || "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

// ----- HTML de la ficha (editable en el modal, solo lectura en Historial) -----
function vfFichaHTML(p, editable) {
  const dis = editable ? "" : "disabled";
  const opciones = (lista, vacia = true) =>
    (vacia ? '<option value=""></option>' : "") +
    (lista || [])
      .map((v) => `<option value="${vfEsc(v)}">${vfEsc(v)}</option>`)
      .join("");
  const d = vfDatos || {};
  const monto = (id) =>
    `<div class="doc-input-monto"><span>$</span><input type="text" id="${p}-${id}" inputmode="numeric" ${dis}></div>`;

  return `
    <div class="vf-ficha" id="${p}-ficha">
      <h2 class="vf-ficha-titulo" id="${p}-titulo">ID AUTO + PATENTE</h2>
      <div class="vf-ficha-cuerpo">
        <div class="vf-ficha-datos">
          <div class="vf-campo vf-campo--corto"><label for="${p}-estado">Estado:</label>
            <select id="${p}-estado" ${dis}>${opciones(d.estados || ["EN STOCK", "PROPUESTA", "ENTREGADO"], false)}</select></div>
          <div class="vf-campo"><label for="${p}-ingreso">FECHA DE INGRESO</label><input type="date" id="${p}-ingreso" ${dis}></div>
          <div class="vf-campo"><label for="${p}-propuesta">FECHA DE PROPUESTA</label><input type="date" id="${p}-propuesta" ${dis}></div>
          <div class="vf-campo"><label for="${p}-entrega">FECHA DE ENTREGA</label><input type="date" id="${p}-entrega" ${dis}></div>
          <div class="vf-fila2">
            <div class="vf-campo"><label for="${p}-gestor">Gestor:</label>
              <select id="${p}-gestor" ${dis}>${opciones(d.gestores)}</select></div>
            <div class="vf-campo"><label for="${p}-costo">Gastos Gestor:</label>${monto("costo")}</div>
          </div>
          <div class="vf-campo"><label for="${p}-cliente">Cliente:</label><input type="text" id="${p}-cliente" ${dis}></div>
          <div class="vf-fila2">
            <div class="vf-campo"><label for="${p}-provincia">Provincia:</label>
              <input type="text" id="${p}-provincia" list="${p}-lista-prov" ${dis}>
              <datalist id="${p}-lista-prov">${(d.provincias || ["LA RIOJA", "CATAMARCA"]).map((v) => `<option value="${vfEsc(v)}">`).join("")}</datalist></div>
            <div class="vf-campo"><label for="${p}-financiacion">Financiación:</label>
              <select id="${p}-financiacion" ${dis}>${opciones(d.financiaciones || ["CANCELÓ", "PROPIA", "FINANCIERA"])}</select></div>
          </div>
          <div class="vf-campo"><label for="${p}-compra">Precio compra</label>${monto("compra")}</div>
          <div class="vf-campo"><label for="${p}-venta">Precio Venta</label>${monto("venta")}</div>

          <div class="vf-fichas-tec">
            <div class="vf-fichas-col">
              <p class="vf-fichas-titulo">FICHA TÉCNICA</p>
              <div class="vf-campo vf-campo--ficha"><label for="${p}-ftm">MANTENIMIENTO</label>
                <select id="${p}-ftm" ${dis}>${opciones(d.fichas || ["SI", "NO", "FALTA"])}</select></div>
              <div class="vf-campo vf-campo--ficha"><label for="${p}-ftc">CLIENTE</label>
                <select id="${p}-ftc" ${dis}>${opciones(d.fichas || ["SI", "NO", "FALTA"])}</select></div>
            </div>
            <button type="button" class="doc-btn vf-ver-carpeta" id="${p}-carpeta" disabled>VER<br>CARPETA</button>
          </div>
        </div>
        <div class="vf-fotos" id="${p}-fotos"></div>
      </div>
    </div>`;
}

// Conecta formatos y botones de la ficha
function vfPrepararFicha(p, editable) {
  const $ = (id) => document.getElementById(`${p}-${id}`);
  $("carpeta").addEventListener("click", () => {
    const url = $("carpeta").dataset.url;
    if (url) window.open(url, "_blank", "noopener");
  });
  if (!editable) return;
  ["costo", "compra", "venta"].forEach((id) =>
    $(id).addEventListener(
      "input",
      (e) => (e.target.value = formatoMiles(e.target.value)),
    ),
  );
  // Al pasar a PROPUESTA / ENTREGADO, completa la fecha con hoy si está vacía
  $("estado").addEventListener("change", () => {
    const est = $("estado").value;
    if (est === "PROPUESTA" && !$("propuesta").value)
      $("propuesta").value = hoyISO();
    if (est === "ENTREGADO" && !$("entrega").value)
      $("entrega").value = hoyISO();
  });
}

function vfAsegurarOpcion(sel, valor) {
  if (!valor) {
    sel.value = "";
    return;
  }
  let op = [...sel.options].find((o) => vfClave(o.value) === vfClave(valor));
  if (!op) {
    op = new Option(valor, valor);
    sel.appendChild(op);
  }
  sel.value = op.value;
}

// Llena la ficha con un auto (o la deja en blanco con auto = null)
function vfMostrarAuto(p, auto) {
  const $ = (id) => document.getElementById(`${p}-${id}`);
  const a = auto || {};
  $("titulo").textContent = auto ? `${a.id} – ${a.patente}` : "NUEVO AUTO";
  vfAsegurarOpcion($("estado"), a.estado || "EN STOCK");
  $("ingreso").value = a.ingreso || (auto ? "" : hoyISO());
  $("propuesta").value = a.propuesta || "";
  $("entrega").value = a.entrega || "";
  vfAsegurarOpcion($("gestor"), a.gestor || "");
  $("costo").value = a.costoGestor ? formatoMiles(String(a.costoGestor)) : "";
  $("cliente").value = a.cliente || "";
  $("provincia").value = a.provincia || "";
  vfAsegurarOpcion($("financiacion"), a.financiacion || "");
  $("compra").value = a.precioCompra
    ? formatoMiles(String(a.precioCompra))
    : "";
  $("venta").value = a.precioVenta ? formatoMiles(String(a.precioVenta)) : "";
  vfAsegurarOpcion($("ftm"), a.ftm || "");
  vfAsegurarOpcion($("ftc"), a.ftc || "");
  const btn = $("carpeta");
  btn.dataset.url = a.carpeta || "";
  btn.disabled = !a.carpeta;
  btn.title = a.carpeta
    ? "Abrir la carpeta del auto en Drive"
    : "Este auto todavía no tiene carpeta";
}

function vfLeerFicha(p) {
  const v = (id) => document.getElementById(`${p}-${id}`).value.trim();
  return {
    estado: v("estado"),
    ingreso: v("ingreso"),
    propuesta: v("propuesta"),
    entrega: v("entrega"),
    gestor: v("gestor"),
    costoGestor: soloDigitos(v("costo")),
    cliente: v("cliente"),
    provincia: v("provincia"),
    financiacion: v("financiacion"),
    precioCompra: soloDigitos(v("compra")),
    precioVenta: soloDigitos(v("venta")),
    ftm: v("ftm"),
    ftc: v("ftc"),
  };
}

// ===== CARRUSEL DE FOTOS (imágenes de la carpeta del auto) =====
const vfCarruseles = {}; // por contenedor: { clave, fotos, idx, cache }

function vfCarrusel(contId, auto, usuario) {
  const cont = document.getElementById(contId);
  if (!cont) return;
  const claveAuto = auto ? `${auto.fila}|${auto.patente}|${auto.carpeta}` : "";
  const previo = vfCarruseles[contId];
  if (previo && previo.clave === claveAuto && previo.fotos) {
    vfRenderCarrusel(contId, usuario);
    return;
  }
  const estado = { clave: claveAuto, fotos: null, idx: 0, cache: {} };
  vfCarruseles[contId] = estado;

  if (!auto || !auto.carpeta) {
    estado.fotos = [];
    vfRenderCarrusel(contId, usuario);
    return;
  }
  cont.innerHTML = `<div class="vf-fotos-vacio"><span>Buscando fotos...</span></div>`;
  llamarApiVehiculos(
    "fotosAuto",
    { fila: auto.fila, patente: auto.patente },
    usuario,
  )
    .then((res) => {
      if (vfCarruseles[contId] !== estado) return; // se eligió otro auto mientras cargaba
      estado.fotos = res.fotos || [];
      vfRenderCarrusel(contId, usuario);
    })
    .catch((err) => {
      if (vfCarruseles[contId] !== estado) return;
      estado.fotos = [];
      cont.innerHTML = `<div class="vf-fotos-vacio"><span>No se pudieron cargar las fotos: ${vfEsc(err.message)}</span></div>`;
    });
}

function vfRenderCarrusel(contId, usuario) {
  const cont = document.getElementById(contId);
  const est = vfCarruseles[contId];
  if (!cont || !est) return;
  const fotos = est.fotos || [];
  if (!fotos.length) {
    cont.innerHTML = `
      <div class="vf-fotos-vacio vf-fotos-vacio--imagen">
        <span>${est.clave ? "Todavía no hay fotos en la carpeta de este auto." : ""}</span>
      </div>`;
    return;
  }
  const n = fotos.length;
  cont.innerHTML = `
    <div class="vf-carrusel">
      <img class="vf-carrusel-img" alt="" hidden>
      <span class="vf-carrusel-cargando">Cargando foto...</span>
      ${
        n > 1
          ? `<button type="button" class="vf-carrusel-flecha vf-carrusel-flecha--izq" aria-label="Foto anterior">‹</button>
      <button type="button" class="vf-carrusel-flecha vf-carrusel-flecha--der" aria-label="Foto siguiente">›</button>`
          : ""
      }
      <span class="vf-carrusel-contador"></span>
    </div>`;
  if (n > 1) {
    cont
      .querySelector(".vf-carrusel-flecha--izq")
      .addEventListener("click", () => vfMoverCarrusel(contId, -1, usuario));
    cont
      .querySelector(".vf-carrusel-flecha--der")
      .addEventListener("click", () => vfMoverCarrusel(contId, 1, usuario));
  }
  vfMostrarFoto(contId, usuario);
}

function vfMoverCarrusel(contId, paso, usuario) {
  const est = vfCarruseles[contId];
  const n = est.fotos.length;
  est.idx = (est.idx + paso + n) % n;
  vfMostrarFoto(contId, usuario);
}

function vfMostrarFoto(contId, usuario) {
  const cont = document.getElementById(contId);
  const est = vfCarruseles[contId];
  if (!cont || !est || !est.fotos.length) return;
  const foto = est.fotos[est.idx];
  const img = cont.querySelector(".vf-carrusel-img");
  const cargando = cont.querySelector(".vf-carrusel-cargando");
  cont.querySelector(".vf-carrusel-contador").textContent =
    `${est.idx + 1} / ${est.fotos.length}`;

  const pedido = foto.id;
  vfTraerFoto(est, foto.id, usuario)
    .then((src) => {
      if (est.fotos[est.idx].id !== pedido) return; // ya se pasó a otra foto
      img.src = src;
      img.alt = foto.nombre;
      img.hidden = false;
      cargando.hidden = true;
    })
    .catch((err) => {
      if (est.fotos[est.idx].id !== pedido) return;
      img.hidden = true;
      cargando.hidden = false;
      cargando.textContent = "No se pudo cargar esta foto: " + err.message;
    });
  img.hidden = !est.cache[foto.id] || typeof est.cache[foto.id] !== "string";
  cargando.hidden = !img.hidden;
  cargando.textContent = "Cargando foto...";

  // Precarga la siguiente para que el paso sea rápido
  if (est.fotos.length > 1) {
    const sig = est.fotos[(est.idx + 1) % est.fotos.length];
    vfTraerFoto(est, sig.id, usuario).catch(() => {});
  }
}

function vfTraerFoto(est, id, usuario) {
  if (typeof est.cache[id] === "string") return Promise.resolve(est.cache[id]);
  if (est.cache[id]) return est.cache[id]; // ya se está pidiendo
  const promesa = llamarApiVehiculos("fotoAuto", { id: id }, usuario).then(
    (res) => {
      est.cache[id] = res.src;
      return res.src;
    },
  );
  promesa.catch(() => delete est.cache[id]);
  est.cache[id] = promesa;
  return promesa;
}

// =====================================================================
// ===== MODAL AGREGAR / ACTUALIZAR AUTO =====
// =====================================================================
let vfModalAuto = null; // auto cargado en el modal (null = nuevo)
let vfModalAlGuardar = null;
let vfModalUsuario = null;

function vfAbrirModal(usuario, auto, alGuardar) {
  vfCerrarModal();
  vfModalUsuario = usuario;
  vfModalAlGuardar = alGuardar || null;

  const d = vfDatos || {};
  const modal = document.createElement("div");
  modal.className = "hs-modal vf-modal";
  modal.id = "vf-modal";
  modal.innerHTML = `
    <div class="hs-modal-overlay" data-cerrar></div>
    <div class="hs-modal-contenido vf-modal-contenido" role="dialog" aria-modal="true" aria-label="Agregar o actualizar auto">
      <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>

      <div class="au-botones vf-modal-botones">
        <button type="button" class="au-btn" id="vm-actualizar" title="Guardar cambios del auto cargado">
          <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>
        <button type="button" class="au-btn" id="vm-buscar" title="Buscar un auto ya cargado">
          <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
        <button type="button" class="au-btn" id="vm-agregar" title="Agregar auto nuevo">
          <img src="img/botones/boton-agregar.png" alt="Agregar"></button>
        <button type="button" class="au-btn" id="vm-limpiar" title="Limpiar formulario">
          <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
      </div>

      <form class="vf-modal-datos" id="vm-form" autocomplete="off" novalidate>
        <div class="vf-campo"><label for="vm-marca">MARCA</label>
          <input type="text" id="vm-marca" list="vm-lista-marcas">
          <datalist id="vm-lista-marcas">${(d.marcas || []).map((m) => `<option value="${vfEsc(m)}">`).join("")}</datalist></div>
        <div class="vf-campo"><label for="vm-version">VERSION</label><input type="text" id="vm-version"></div>
        <div class="vf-campo"><label for="vm-modelo">MODELO</label><input type="text" id="vm-modelo" placeholder="Ej: 2018 / 0km 2025"></div>
        <div class="vf-campo"><label for="vm-color">COLOR</label><input type="text" id="vm-color"></div>
        <div class="vf-campo"><label for="vm-patente">PATENTE</label><input type="text" id="vm-patente" placeholder="Vacío = 0KM - SIN DOMINIO"></div>
      </form>

      <p class="doc-form-mensaje" id="vm-mensaje" hidden></p>
      <div class="ca-resultados" id="vm-resultados" hidden></div>

      ${vfFichaHTML("vm", true)}
    </div>`;
  document.body.appendChild(modal);
  document.body.classList.add("hs-sin-scroll");
  document.addEventListener("keydown", vfEscapeModal);

  const $ = (id) => document.getElementById(id);
  vfPrepararFicha("vm", true);
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]")) vfCerrarModal();
  });
  modal.addEventListener("input", (e) =>
    e.target.classList.remove("is-invalid"),
  );
  $("vm-actualizar").addEventListener("click", () =>
    vfGuardarModal("actualizar"),
  );
  $("vm-agregar").addEventListener("click", () => vfGuardarModal("agregar"));
  $("vm-buscar").addEventListener("click", vfBuscarModal);
  $("vm-limpiar").addEventListener("click", () => {
    vfCargarEnModal(null);
    $("vm-mensaje").hidden = true;
  });
  $("vm-resultados").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fila]");
    if (!b) return;
    const a = (vfDatos.autos || []).find(
      (x) => x.fila === Number(b.dataset.fila),
    );
    if (a) vfCargarEnModal(a);
  });

  vfCargarEnModal(auto || null);
}

function vfEscapeModal(e) {
  if (e.key === "Escape") vfCerrarModal();
}

function vfCerrarModal() {
  const modal = document.getElementById("vf-modal");
  if (modal) modal.remove();
  delete vfCarruseles["vm-fotos"];
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", vfEscapeModal);
}

function vfCargarEnModal(auto) {
  const $ = (id) => document.getElementById(id);
  vfModalAuto = auto;
  const a = auto || {};
  $("vm-marca").value = a.marca || "";
  $("vm-version").value = a.version || "";
  $("vm-modelo").value = a.modelo || "";
  $("vm-color").value = a.color || "";
  $("vm-patente").value = a.patente || "";
  vfMostrarAuto("vm", auto);
  vfCarrusel("vm-fotos", auto, vfModalUsuario);
  $("vm-resultados").hidden = true;
  document
    .querySelectorAll("#vf-modal .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  $("vm-actualizar").disabled = !auto;
  $("vm-agregar").disabled = !!auto;
}

// 🔍: por patente; si no, por lo escrito en marca / versión / modelo / color
function vfBuscarModal() {
  const $ = (id) => document.getElementById(id);
  const msg = $("vm-mensaje");
  const autos = (vfDatos && vfDatos.autos) || [];
  const patente = vfClave($("vm-patente").value);
  let encontrados = [];
  if (patente) {
    encontrados = autos.filter((a) => vfClave(a.patente).includes(patente));
  } else {
    const palabras = ["vm-marca", "vm-version", "vm-modelo", "vm-color"]
      .map((id) => $(id).value)
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!palabras.length) {
      mostrarMensajeDoc(
        msg,
        "error",
        "Escribí una patente o algún dato del auto para buscar.",
      );
      return;
    }
    encontrados = autos.filter((a) =>
      palabras.every((p) => String(a.id).toLowerCase().includes(p)),
    );
  }
  if (!encontrados.length) {
    mostrarMensajeDoc(
      msg,
      "error",
      "No se encontró ningún auto con esos datos.",
    );
    return;
  }
  msg.hidden = true;
  if (encontrados.length === 1) {
    vfCargarEnModal(encontrados[0]);
    return;
  }
  const caja = $("vm-resultados");
  caja.innerHTML =
    `<p>Se encontraron ${encontrados.length} autos. Elegí cuál cargar:</p>` +
    encontrados
      .slice(0, 30)
      .map(
        (a) =>
          `<button type="button" class="ca-opcion" data-fila="${a.fila}">${vfEsc(a.id)} – ${vfEsc(a.patente)} · ${vfEsc(a.estado)}</button>`,
      )
      .join("");
  caja.hidden = false;
}

function vfGuardarModal(modo) {
  const $ = (id) => document.getElementById(id);
  const msg = $("vm-mensaje");
  const usuario = vfModalUsuario;

  if (modo === "actualizar" && !vfModalAuto) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Primero buscá el auto que querés actualizar.",
    );
    return;
  }
  if (modo === "agregar" && vfModalAuto) {
    mostrarMensajeDoc(
      msg,
      "info",
      "Hay un auto cargado. Tocá LIMPIAR para agregar uno nuevo.",
    );
    return;
  }
  if (!validarCampos(["vm-marca", "vm-version", "vm-modelo", "vm-color"])) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }

  const datos = Object.assign(
    {
      marca: $("vm-marca").value,
      version: $("vm-version").value,
      modelo: $("vm-modelo").value,
      color: $("vm-color").value,
      patente: $("vm-patente").value,
    },
    vfLeerFicha("vm"),
  );
  const anterior = vfModalAuto;
  if (modo === "actualizar") {
    datos.fila = anterior.fila;
    datos.idOriginal = anterior.id;
    datos.patenteOriginal = anterior.patente;
  }

  const botones = document.querySelectorAll("#vf-modal .au-btn");
  botones.forEach((b) => (b.disabled = true));
  mostrarMensajeDoc(
    msg,
    "info",
    modo === "agregar"
      ? "Agregando auto y creando su carpeta..."
      : "Guardando cambios...",
  );

  llamarApiVehiculos(
    modo === "agregar" ? "agregarAuto" : "actualizarAuto",
    datos,
    usuario,
  )
    .then((res) => {
      let titulo = "Auto agregado";
      if (modo === "actualizar") {
        if (res.estado === "ENTREGADO" && anterior.estado !== "ENTREGADO")
          titulo = "Auto entregado";
        else if (res.estado === "PROPUESTA" && anterior.estado !== "PROPUESTA")
          titulo = "Auto propuesto";
        else titulo = "Auto actualizado";
      }
      registrarActividad(
        "VEHICULOS",
        titulo,
        `${res.id} – ${res.patente}`,
        usuario.nombre,
      ).catch(() => {});

      return vfCargarDatos(usuario).then(() => {
        const guardado =
          vfDatos.autos.find((a) => a.fila === res.fila) || res.auto;
        if (document.getElementById("vf-modal")) {
          delete vfCarruseles["vm-fotos"];
          vfCargarEnModal(guardado);
          mostrarMensajeDoc(msg, "ok", `${titulo}: ${res.id} – ${res.patente}`);
          (res.avisos || []).forEach((a) => {
            const linea = document.createElement("span");
            linea.className = "ca-aviso";
            linea.textContent = "⚠ " + a;
            msg.appendChild(linea);
          });
        }
        if (vfModalAlGuardar) vfModalAlGuardar(guardado);
      });
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => {
      if (!document.getElementById("vf-modal")) return;
      botones.forEach((b) => (b.disabled = false));
      $("vm-actualizar").disabled = !vfModalAuto;
      $("vm-agregar").disabled = !!vfModalAuto;
    });
}
