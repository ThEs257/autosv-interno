// ===== COBRANZAS - CALENDARIO (eventos y feriados) =====
// Los eventos se guardan en la hoja CALENDARIO de ROLES (script de USUARIOS, archivo CALENDARIO.gs).
// ADMLR y ADMCT ven; solo ADMLR agrega, modifica y elimina.

const CL_COLORES = [
  { clave: "AZUL", nombre: "Azul", hex: "#1e6fd9" },
  { clave: "CELESTE", nombre: "Celeste", hex: "#29b6f6" },
  { clave: "VERDE CLARO", nombre: "Verde claro", hex: "#8bd36b" },
  { clave: "VERDE OSCURO", nombre: "Verde oscuro", hex: "#1e7b34" },
  { clave: "AMARILLO", nombre: "Amarillo", hex: "#f7d02c" },
  { clave: "NARANJA", nombre: "Naranja", hex: "#f68c1e" },
  { clave: "VIOLETA", nombre: "Violeta", hex: "#8e44ad" },
  { clave: "ROSA", nombre: "Rosa", hex: "#f06292" },
  { clave: "BLANCO", nombre: "Blanco", hex: "#ffffff" },
  { clave: "NEGRO", nombre: "Negro", hex: "#111111" },
  { clave: "MARRON", nombre: "Marrón", hex: "#8d5524" },
  { clave: "GRIS", nombre: "Gris", hex: "#9e9e9e" },
];
const CL_ROJO = "#e53935"; // reservado para devoluciones
const CL_AZUL_EFEMERIDE = "#1e6fd9";
const CL_DIAS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

let clUsuario = null;
let clMeses = {}; // "2026-12" -> { eventos, efemerides }
let clDevoluciones = []; // devoluciones con FECHA DEVOLUCIÓN (API Devoluciones), punto rojo
let clPuedeEditar = false;
let clDiaAbierto = null; // "2026-12-24"
let clSeleccion = null; // item elegido en la lista del día
let clEditando = null; // evento que se está modificando (null = nuevo)

function clHex(clave) {
  const c = CL_COLORES.find((x) => x.clave === clave);
  if (c) return c.hex;
  return clave === "ROJO" ? CL_ROJO : "#9e9e9e";
}

function clEsc(t) {
  return String(t == null ? "" : t).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

function llamarApiCalendario(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario);
  cuerpo.append("datos", JSON.stringify(datos || {}));
  const intentar = () =>
    fetch(URL_SCRIPT_USUARIOS, { method: "POST", body: cuerpo }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  return intentar()
    .catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(intentar))
    .then((res) => {
      revisarSesion(res);
      if (!res.ok) throw new Error(res.error || "Error desconocido");
      return res;
    });
}

function renderCobranzasCalendario(usuario) {
  clUsuario = usuario;
  clMeses = {};
  clDevoluciones = [];
  clPuedeEditar = false;
  const hoy = new Date();
  const main = document.getElementById("app-main");

  const opcMeses = MESES.map(
    (m, i) =>
      `<option value="${i + 1}">${m.charAt(0) + m.slice(1).toLowerCase()}</option>`,
  ).join("");
  let opcAnios = "";
  for (let a = hoy.getFullYear() - 3; a <= hoy.getFullYear() + 3; a++)
    opcAnios += `<option value="${a}">${a}</option>`;

  main.innerHTML = `
    <section class="doc-form-section cl-pagina">
      <div class="cl-controles">
        <button type="button" class="cl-flecha" id="cl-anterior" aria-label="Mes anterior" title="Mes anterior">‹</button>
        <label for="cl-mes">Mes</label>
        <select id="cl-mes">${opcMeses}</select>
        <label for="cl-anio">Año</label>
        <select id="cl-anio">${opcAnios}</select>
        <button type="button" class="cl-flecha" id="cl-siguiente" aria-label="Mes siguiente" title="Mes siguiente">›</button>
      </div>
      <p class="cl-estado" id="cl-estado"></p>
      <div class="cl-calendario">
        <div class="cl-cabecera">
          <span><b class="cl-largo">Lunes</b><b class="cl-corto">Lun</b></span>
          <span><b class="cl-largo">Martes</b><b class="cl-corto">Mar</b></span>
          <span><b class="cl-largo">Miércoles</b><b class="cl-corto">Mié</b></span>
          <span><b class="cl-largo">Jueves</b><b class="cl-corto">Jue</b></span>
          <span><b class="cl-largo">Viernes</b><b class="cl-corto">Vie</b></span>
          <span><b class="cl-largo">Sábado</b><b class="cl-corto">Sáb</b></span>
          <span class="cl-cab-dom">Dom</span>
        </div>
        <div class="cl-grilla" id="cl-grilla"></div>
      </div>
      <p class="cl-referencias">
        <span><i class="cl-ref cl-ref--propuesta"></i> Días de propuestas (1 al 10)</span>
        <span><i class="cl-ref cl-ref--nolaboral"></i> Día no laboral</span>
        <span><i class="cl-punto cl-punto--efemeride"></i> Feriado / efeméride</span>
        <span><i class="cl-punto" style="background:${CL_ROJO}"></i> Devolución</span>
      </p>
      <div class="cl-ir-devoluciones">
        <button type="button" class="doc-btn cl-btn-devoluciones" id="cl-devoluciones">
          <img src="img/iconos/icono-devoluciones.png" alt=""> DEVOLUCIONES</button>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  $("cl-mes").value = String(hoy.getMonth() + 1);
  $("cl-anio").value = String(hoy.getFullYear());
  $("cl-anterior").addEventListener("click", () => clMoverMes(-1));
  $("cl-siguiente").addEventListener("click", () => clMoverMes(1));
  $("cl-mes").addEventListener("change", () => clCargarMes());
  $("cl-anio").addEventListener("change", () => clCargarMes());
  $("cl-grilla").addEventListener("click", (e) => {
    const celda = e.target.closest(".cl-dia[data-fecha]");
    if (celda) clAbrirDia(celda.dataset.fecha);
  });
  $("cl-devoluciones").addEventListener("click", () =>
    navegarA("cobranzas-devoluciones"),
  );
  clRenderGrilla();
  clCargarMes();
  clCargarDevoluciones();
}

// Devoluciones con fecha asignada (se muestran en rojo; se modifican desde la página Devoluciones)
function clCargarDevoluciones() {
  if (typeof llamarApiDevoluciones !== "function") return;
  llamarApiDevoluciones("listarDevoluciones", {}, clUsuario)
    .then((res) => {
      clDevoluciones = (res.devoluciones || []).filter((d) => d.fechaDev);
      if (!document.getElementById("cl-grilla")) return;
      clRenderGrilla();
      if (clDiaAbierto && document.getElementById("cl-modal")) clRenderDia();
    })
    .catch(() => {}); // si falla, el calendario sigue funcionando sin las devoluciones
}
// ‹ › : pasa al mes anterior o siguiente (cambia de año si hace falta)
function clMoverMes(paso) {
  const { anio, mes } = clMesActual();
  const nueva = new Date(anio, mes - 1 + paso, 1);
  const selAnio = document.getElementById("cl-anio");
  const a = String(nueva.getFullYear());
  if (![...selAnio.options].some((o) => o.value === a)) {
    const op = new Option(a, a);
    if (paso < 0) selAnio.insertBefore(op, selAnio.firstChild);
    else selAnio.appendChild(op);
  }
  selAnio.value = a;
  document.getElementById("cl-mes").value = String(nueva.getMonth() + 1);
  clCargarMes();
}
function clMesActual() {
  return {
    anio: Number(document.getElementById("cl-anio").value),
    mes: Number(document.getElementById("cl-mes").value),
  };
}

function clClaveMes(anio, mes) {
  return `${anio}-${String(mes).padStart(2, "0")}`;
}

function clCargarMes(forzar) {
  const { anio, mes } = clMesActual();
  const clave = clClaveMes(anio, mes);
  clRenderGrilla();
  if (clMeses[clave] && !forzar) return Promise.resolve();
  const estado = document.getElementById("cl-estado");
  estado.textContent = "Cargando eventos...";
  return llamarApiCalendario("calListar", { anio: anio, mes: mes }, clUsuario)
    .then((res) => {
      clMeses[clave] = {
        eventos: res.eventos || [],
        efemerides: res.efemerides || [],
      };
      clPuedeEditar = !!res.puedeEditar;
      if (!document.getElementById("cl-grilla")) return;
      estado.textContent = "";
      clRenderGrilla();
      if (clDiaAbierto && clDiaAbierto.indexOf(clave) === 0) clRenderDia();
    })
    .catch((err) => {
      if (document.getElementById("cl-estado"))
        estado.textContent =
          "No se pudieron cargar los eventos: " + err.message;
    });
}

// ID con el que se guarda la marca "no laboral" de un feriado
function clIdFeriado(ef) {
  return (
    "fer-" +
    ef.fecha +
    "-" +
    String(ef.nombre)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 30)
  );
}

function clDatosDia(fecha) {
  const datos = clMeses[fecha.slice(0, 7)] || { eventos: [], efemerides: [] };
  const delDia = datos.eventos.filter((ev) => ev.fecha === fecha);
  const marcas = delDia.filter((ev) => ev.tipo === "FERIADO");
  return {
    devoluciones: clDevoluciones.filter((d) => d.fechaDev === fecha),
    eventos: delDia.filter((ev) => ev.tipo !== "FERIADO"),
    efemerides: datos.efemerides
      .filter((ef) => ef.fecha === fecha)
      .map((ef) => {
        const marca = marcas.find((m) => m.id === clIdFeriado(ef));
        return Object.assign({}, ef, {
          id: clIdFeriado(ef),
          noLaboral: !!(marca && marca.noLaboral),
        });
      }),
  };
}

// Color del día: "nolaboral" (gris), "propuesta" (amarillo, del 1 al 10) o "" (blanco)
function clColorDia(fecha) {
  const { eventos, efemerides } = clDatosDia(fecha);
  if (
    eventos.some((ev) => ev.noLaboral) ||
    efemerides.some((ef) => ef.noLaboral)
  )
    return "nolaboral";
  if (Number(fecha.slice(8, 10)) <= 10) return "propuesta";
  return "";
}

function clISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Grilla de lunes a domingo: 5 filas, o 6 cuando el mes lo necesita
function clRenderGrilla() {
  const grilla = document.getElementById("cl-grilla");
  if (!grilla) return;
  const { anio, mes } = clMesActual();
  const primero = new Date(anio, mes - 1, 1);
  const diasMes = new Date(anio, mes, 0).getDate();
  const vacios = (primero.getDay() + 6) % 7; // lunes = 0
  const filas = Math.ceil((vacios + diasMes) / 7) > 5 ? 6 : 5;
  const hoyISO_ = clISO(new Date());

  let html = "";
  for (let i = 0; i < filas * 7; i++) {
    const dia = i - vacios + 1;
    const domingo = i % 7 === 6;
    if (dia < 1 || dia > diasMes) {
      html += `<div class="cl-dia cl-dia--vacio${domingo ? " cl-dia--domingo" : ""}"></div>`;
      continue;
    }
    const fecha = `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    const { eventos, efemerides, devoluciones } = clDatosDia(fecha);
    const clases = ["cl-dia"];
    if (domingo) clases.push("cl-dia--domingo");
    else if (clColorDia(fecha)) clases.push("cl-dia--" + clColorDia(fecha));
    if (fecha === hoyISO_) clases.push("cl-dia--hoy");

    const puntos =
      efemerides
        .map(
          (ef) =>
            `<i class="cl-punto cl-punto--efemeride" title="${clEsc(ef.nombre)}"></i>`,
        )
        .join("") +
      eventos
        .map(
          (ev) =>
            `<i class="cl-punto${ev.color === "BLANCO" ? " cl-punto--blanco" : ""}" style="background:${clHex(ev.color)}" title="${clEsc(ev.nombre)}"></i>`,
        )
        .join("") +
      devoluciones
        .map(
          (d) =>
            `<i class="cl-punto${d.devuelta ? " cl-punto--hecha" : ""}" style="background:${CL_ROJO}" title="Devolución: ${clEsc(d.cliente)}"></i>`,
        )
        .join("");
    html += `
      <div class="${clases.join(" ")}" ${domingo ? "" : `data-fecha="${fecha}" role="button" tabindex="0"`}>
        <span class="cl-num">${String(dia).padStart(2, "0")}</span>
        <div class="cl-puntos">${puntos}</div>
      </div>`;
  }
  grilla.innerHTML = html;
}

// ===== MODAL (día → elegir tipo → evento) =====
function clAbrirModal(html) {
  let modal = document.getElementById("cl-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "hs-modal cl-modal";
    modal.id = "cl-modal";
    document.body.appendChild(modal);
    document.body.classList.add("hs-sin-scroll");
    document.addEventListener("keydown", clEscape);
  }
  modal.innerHTML = `
    <div class="hs-modal-overlay" data-cerrar></div>
    <div class="hs-modal-contenido cl-modal-contenido" role="dialog" aria-modal="true">
      <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>
      ${html}
    </div>`;
  modal
    .querySelectorAll("[data-cerrar]")
    .forEach((el) => el.addEventListener("click", clCerrarModal));
  return modal;
}

function clEscape(e) {
  if (e.key === "Escape") clCerrarModal();
}

function clCerrarModal() {
  const modal = document.getElementById("cl-modal");
  if (modal) modal.remove();
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", clEscape);
  clDiaAbierto = null;
  clSeleccion = null;
}

function clTituloDia(fecha) {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = new Date(a, m - 1, d);
  const mes = MESES[m - 1].charAt(0) + MESES[m - 1].slice(1).toLowerCase();
  return {
    mesAnio: `${mes} ${a}`,
    dia: `${CL_DIAS[dia.getDay()]} ${String(d).padStart(2, "0")}`,
  };
}

function clAbrirDia(fecha) {
  clDiaAbierto = fecha;
  clSeleccion = null;
  clRenderDia();
}

function clRenderDia() {
  const fecha = clDiaAbierto;
  const t = clTituloDia(fecha);
  const { eventos, efemerides, devoluciones } = clDatosDia(fecha);
  const items = efemerides
    .map((ef) => ({
      clave: ef.id,
      nombre: ef.nombre,
      color: CL_AZUL_EFEMERIDE,
      efemeride: ef,
      descripcion: `Feriado nacional (${ef.tipo || "feriado"}).${ef.noLaboral ? " Día NO laboral." : ""}`,
    }))
    .concat(
      eventos.map((ev) => ({
        clave: ev.id,
        nombre: ev.nombre,
        color: clHex(ev.color),
        blanco: ev.color === "BLANCO",
        evento: ev,
        descripcion: ev.descripcion,
      })),
    )
    .concat(
      devoluciones.map((d) => ({
        clave: "dev-" + d.fila,
        nombre: d.cliente + (d.devuelta ? " (devolución hecha)" : ""),
        color: CL_ROJO,
        devolucion: d,
        descripcion:
          `Devolución – SOLI ${d.soli}\nMonto: ${d.montoDev ? "$" + formatoMiles(String(d.montoDev)) : "sin monto"}` +
          `\n${d.prov || ""}${d.loc ? " · " + d.loc : ""}\nEstado: ${d.devuelta ? "HECHA" : "PENDIENTE"}`,
      })),
    );
  if (clSeleccion && !items.some((x) => x.clave === clSeleccion))
    clSeleccion = null;
  const elegido = items.find((x) => x.clave === clSeleccion);

  const lista = items.length
    ? items
        .map(
          (x) => `
        <li><button type="button" class="cl-item${x.clave === clSeleccion ? " is-sel" : ""}" data-clave="${clEsc(x.clave)}">
          <i class="cl-punto cl-punto--grande${x.blanco ? " cl-punto--blanco" : ""}${x.efemeride ? " cl-punto--efemeride" : ""}" style="background:${x.color}"></i>
          <span>${clEsc(x.nombre)}${(x.evento && x.evento.noLaboral) || (x.efemeride && x.efemeride.noLaboral) ? " <em>(no laboral)</em>" : ""}</span>
        </button></li>`,
        )
        .join("")
    : `<li class="cl-lista-vacia">No hay eventos este día.</li>`;

  const botones = clPuedeEditar
    ? `
      <button type="button" class="cl-accion" id="cl-anadir"><span>Añadir</span><img src="img/botones/boton-agregar.png" alt=""></button>
      <button type="button" class="cl-accion" id="cl-modificar"><span>Modificar</span><img src="img/botones/boton-actualizar.png" alt=""></button>
      <button type="button" class="cl-accion" id="cl-eliminar"><span>Eliminar</span><img src="img/botones/boton-limpiar.png" alt=""></button>`
    : "";

  const modal = clAbrirModal(`
    <div class="cl-dia-modal">
      <div class="cl-hoja${clColorDia(fecha) ? " cl-hoja--" + clColorDia(fecha) : ""}">
        <small class="cl-hoja-mes">${t.mesAnio}</small>
        <h2 class="cl-hoja-titulo">${t.dia}</h2>
        <ul class="cl-lista">${lista}</ul>
      </div>
      <div class="cl-panel">
        <h2 class="cl-panel-titulo">EVENTO</h2>
        ${botones}
        <p class="doc-form-mensaje" id="cl-mensaje" hidden></p>
        <div class="cl-descripcion">
          <strong>Descripción</strong>
          <p>${elegido ? clEsc(elegido.descripcion) || "<em>Sin descripción.</em>" : "<em>Elegí un evento de la lista.</em>"}</p>
        </div>
      </div>
    </div>`);

  modal.querySelectorAll(".cl-item").forEach((b) =>
    b.addEventListener("click", () => {
      clSeleccion = b.dataset.clave;
      clRenderDia();
    }),
  );
  if (!clPuedeEditar) return;
  const msg = modal.querySelector("#cl-mensaje");
  modal.querySelector("#cl-anadir").addEventListener("click", clElegirTipo);
  modal.querySelector("#cl-modificar").addEventListener("click", () => {
    if (!elegido)
      return mostrarMensajeDoc(msg, "error", "Elegí un evento de la lista.");
    if (elegido.efemeride) return clFormFeriado(elegido.efemeride);
    if (elegido.devolucion) {
      // Abre la página Devoluciones con esa devolución elegida
      devolucionParaAbrir = {
        fila: elegido.devolucion.fila,
        soli: elegido.devolucion.soli,
        cliente: elegido.devolucion.cliente,
      };
      clCerrarModal();
      return navegarA("cobranzas-devoluciones");
    }
    clFormEvento(elegido.evento);
  });
  modal.querySelector("#cl-eliminar").addEventListener("click", () => {
    if (!elegido)
      return mostrarMensajeDoc(msg, "error", "Elegí un evento de la lista.");
    if (elegido.efemeride)
      return mostrarMensajeDoc(
        msg,
        "error",
        "Los feriados no se pueden eliminar.",
      );
    if (elegido.devolucion)
      return mostrarMensajeDoc(
        msg,
        "error",
        "Las devoluciones se modifican desde la página Devoluciones (botón Modificar).",
      );
    if (!window.confirm(`¿Eliminar el evento "${elegido.nombre}"?`)) return;
    mostrarMensajeDoc(msg, "info", "Eliminando...");
    llamarApiCalendario("calEliminar", { id: elegido.evento.id }, clUsuario)
      .then(() => {
        clSeleccion = null;
        return clCargarMes(true);
      })
      .catch((err) => mostrarMensajeDoc(msg, "error", err.message));
  });
}

// Feriado: solo se puede marcar / desmarcar como día NO laboral
function clFormFeriado(ef) {
  const t = clTituloDia(clDiaAbierto);
  const modal = clAbrirModal(`
    <form class="cl-form" id="cl-form" autocomplete="off" novalidate>
      <div class="cl-form-cabecera">
        <div class="cl-form-fecha"><small>${t.mesAnio}</small><strong>${t.dia}</strong></div>
        <h2>FERIADO</h2>
      </div>
      <div class="cl-form-fila">
        <i class="cl-punto cl-punto--grande cl-punto--efemeride"></i>
        <span class="cl-feriado-nombre">${clEsc(ef.nombre)}</span>
      </div>
      <div class="cl-form-fila">
        <label class="cl-nolaboral" for="cl-nolaboral">
          <span>Día NO Laboral?</span>
          <input type="checkbox" id="cl-nolaboral" ${ef.noLaboral ? "checked" : ""}>
        </label>
      </div>
      <p class="doc-form-mensaje" id="cl-mensaje" hidden></p>
      <div class="cl-form-botones">
        <button type="button" class="cl-volver" id="cl-volver">‹ Volver</button>
        <button type="button" class="doc-btn cl-guardar" id="cl-guardar">Guardar</button>
      </div>
    </form>`);
  modal.querySelector("#cl-volver").addEventListener("click", clRenderDia);
  const guardar = modal.querySelector("#cl-guardar");
  guardar.addEventListener("click", () => {
    const msg = modal.querySelector("#cl-mensaje");
    guardar.disabled = true;
    mostrarMensajeDoc(msg, "info", "Guardando...");
    llamarApiCalendario(
      "calGuardar",
      {
        id: ef.id,
        tipo: "FERIADO",
        fecha: clDiaAbierto,
        nombre: ef.nombre,
        color: "AZUL",
        noLaboral: modal.querySelector("#cl-nolaboral").checked,
        descripcion: "",
      },
      clUsuario,
    )
      .then(() => {
        clSeleccion = ef.id;
        return clCargarMes(true);
      })
      .then(() => {
        if (document.getElementById("cl-modal")) clRenderDia();
      })
      .catch((err) => {
        guardar.disabled = false;
        mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
      });
  });
}

// Añadir → Devolución o Evento
function clElegirTipo() {
  const modal = clAbrirModal(`
    <div class="cl-elegir">
      <button type="button" class="cl-opcion" id="cl-op-devolucion">
        <img src="img/iconos/icono-devoluciones.png" alt=""><span>Devolución</span></button>
      <span class="cl-elegir-o">o</span>
      <button type="button" class="cl-opcion" id="cl-op-evento">
        <img src="img/iconos/icono-calendario.png" alt=""><span>Evento</span></button>
    </div>
    <p class="doc-form-mensaje" id="cl-mensaje" hidden></p>
    <button type="button" class="cl-volver" id="cl-volver">‹ Volver al día</button>`);
  modal
    .querySelector("#cl-op-evento")
    .addEventListener("click", () => clFormEvento(null));
  modal.querySelector("#cl-op-devolucion").addEventListener("click", () => {
    // Va a Devoluciones con la FECHA DEVOLUCIÓN precargada para asignarla a un cliente
    devolucionFechaInicial = clDiaAbierto;
    clCerrarModal();
    navegarA("cobranzas-devoluciones");
  });
  modal.querySelector("#cl-volver").addEventListener("click", clRenderDia);
}

// Nuevo / modificar evento
function clFormEvento(evento) {
  clEditando = evento;
  const t = clTituloDia(clDiaAbierto);
  const ev = evento || {
    nombre: "",
    color: "AZUL",
    noLaboral: false,
    descripcion: "",
  };
  const modal = clAbrirModal(`
    <form class="cl-form" id="cl-form" autocomplete="off" novalidate>
      <div class="cl-form-cabecera">
        <div class="cl-form-fecha"><small>${t.mesAnio}</small><strong>${t.dia}</strong></div>
        <h2>${evento ? "MODIFICAR EVENTO" : "AGREGAR NUEVO EVENTO"}</h2>
      </div>
      <div class="cl-form-fila">
        <label for="cl-nombre">Nombre</label>
        <input type="text" id="cl-nombre" maxlength="80" value="${clEsc(ev.nombre)}">
      </div>
      <div class="cl-form-fila cl-form-fila--dos">
        <div class="cl-form-color">
          <span class="cl-form-etiqueta">Color</span>
          <button type="button" class="cl-color-btn" id="cl-color-btn" aria-haspopup="true">
            <i class="cl-punto cl-punto--grande" id="cl-color-actual"></i><span class="cl-color-flecha">▼</span>
          </button>
          <div class="cl-paleta" id="cl-paleta" hidden>
            ${CL_COLORES.map(
              (
                c,
              ) => `<button type="button" class="cl-paleta-op" data-color="${c.clave}" title="${c.nombre}">
              <i class="cl-punto cl-punto--grande${c.clave === "BLANCO" ? " cl-punto--blanco" : ""}" style="background:${c.hex}"></i><span>${c.nombre}</span></button>`,
            ).join("")}
          </div>
        </div>
        <label class="cl-nolaboral" for="cl-nolaboral">
          <span>Día NO Laboral?</span>
          <input type="checkbox" id="cl-nolaboral" ${ev.noLaboral ? "checked" : ""}>
        </label>
      </div>
      <div class="cl-form-fila cl-form-fila--col">
        <label for="cl-desc">Descripción</label>
        <textarea id="cl-desc" rows="4">${clEsc(ev.descripcion)}</textarea>
      </div>
      <p class="doc-form-mensaje" id="cl-mensaje" hidden></p>
      <div class="cl-form-botones">
        <button type="button" class="cl-volver" id="cl-volver">‹ Volver</button>
        <button type="button" class="doc-btn cl-guardar" id="cl-guardar">Guardar</button>
      </div>
    </form>`);

  let color = ev.color;
  const pintar = () => {
    const actual = modal.querySelector("#cl-color-actual");
    actual.style.background = clHex(color);
    actual.classList.toggle("cl-punto--blanco", color === "BLANCO");
    modal
      .querySelectorAll(".cl-paleta-op")
      .forEach((b) => b.classList.toggle("is-sel", b.dataset.color === color));
  };
  pintar();
  const paleta = modal.querySelector("#cl-paleta");
  modal
    .querySelector("#cl-color-btn")
    .addEventListener("click", () => (paleta.hidden = !paleta.hidden));
  paleta.addEventListener("click", (e) => {
    const b = e.target.closest(".cl-paleta-op");
    if (!b) return;
    color = b.dataset.color;
    paleta.hidden = true;
    pintar();
  });
  // Si la paleta está abierta y se toca en otro lado del formulario, se cierra
  modal.addEventListener("click", (e) => {
    if (!paleta.hidden && !e.target.closest(".cl-form-color"))
      paleta.hidden = true;
  });
  modal.querySelector("#cl-volver").addEventListener("click", clRenderDia);
  modal
    .querySelector("#cl-nombre")
    .addEventListener("input", (e) => e.target.classList.remove("is-invalid"));

  const guardar = modal.querySelector("#cl-guardar");
  guardar.addEventListener("click", () => {
    const msg = modal.querySelector("#cl-mensaje");
    const nombre = modal.querySelector("#cl-nombre");
    if (!nombre.value.trim()) {
      nombre.classList.add("is-invalid");
      return mostrarMensajeDoc(msg, "error", "Escribí el nombre del evento.");
    }
    const datos = {
      id: evento
        ? evento.id
        : Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
      fecha: clDiaAbierto,
      nombre: nombre.value.trim(),
      color: color,
      noLaboral: modal.querySelector("#cl-nolaboral").checked,
      descripcion: modal.querySelector("#cl-desc").value.trim(),
    };
    guardar.disabled = true;
    mostrarMensajeDoc(msg, "info", "Guardando...");
    llamarApiCalendario("calGuardar", datos, clUsuario)
      .then(() => {
        clSeleccion = datos.id;
        return clCargarMes(true);
      })
      .then(() => {
        if (document.getElementById("cl-modal")) clRenderDia();
      })
      .catch((err) => {
        guardar.disabled = false;
        mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
      });
  });
}
