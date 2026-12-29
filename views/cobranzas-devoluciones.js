// ===== COBRANZAS - DEVOLUCIONES (se entra desde el Calendario) =====
// Planilla de devoluciones, hoja FORMULARIO CLIENTES DEVOLUCION (API Devoluciones).
// ADMLR: todo. ADMCT: ve todas, agrega y actualiza solo las de CATAMARCA; no asigna fechas ni marca la devolución.

let devolucionParaAbrir = null; // { fila, soli, cliente } — lo completa el Calendario (Modificar)
let devolucionFechaInicial = ""; // "aaaa-mm-dd" — lo completa el Calendario (Añadir → Devolución)

let dvLista = [];
let dvSel = null;
let dvUsuario = null;
let dvModalDev = null; // devolución cargada en el modal (null = nueva)

const DV_PORCENTAJE = 0.65;

function dvEsc(t) {
  return String(t == null ? "" : t).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function dvClave(t) {
  return String(t || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
function dvPesos(n) {
  return n === "" || n == null ? "" : "$" + formatoMiles(String(n));
}
function dvFechaTexto(iso) {
  return iso ? partesFecha(iso).texto : "";
}
function dvEsAdmlr() {
  return dvUsuario && dvUsuario.rol === "ADMLR";
}
// (CTAS × MONTO DE CUOTA) × 65%
function dvSugerido(cuotas, montoCuota) {
  const c = Number(cuotas) || 0;
  const m = Number(montoCuota) || 0;
  return c && m ? Math.round(c * m * DV_PORCENTAJE) : 0;
}
function dvWhatsapp(tel, msg) {
  let n = soloDigitos(tel || "").replace(/^0+/, "");
  if (!n)
    return mostrarMensajeDoc(
      msg,
      "error",
      "Ese cliente no tiene teléfono cargado.",
    );
  if (!n.startsWith("54")) n = "549" + n;
  window.open(`https://wa.me/${n}`, "_blank", "noopener");
}

function renderCobranzasDevoluciones(usuario) {
  dvUsuario = usuario;
  dvLista = [];
  dvSel = null;
  const admlr = dvEsAdmlr();
  const main = document.getElementById("app-main");

  // Actividad Reciente: solo que ingresó (una vez por sesión)
  try {
    if (!sessionStorage.getItem("autosv_act_devoluciones")) {
      sessionStorage.setItem("autosv_act_devoluciones", "1");
      registrarActividad(
        "COBRANZAS",
        "Ingresó a Devoluciones",
        "",
        usuario.nombre,
      ).catch(() => {});
    }
  } catch (e) {}

  const sel = (id, etiqueta, opciones) => `
    <div class="dv-filtro"><label for="${id}">${etiqueta}</label>
      <select id="${id}">${opciones.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></div>`;

  main.innerHTML = `
    <section class="doc-form-section dv-pagina">
      <div class="dv-acciones">
        <button type="button" class="dv-accion" id="dv-agregar"><img src="img/botones/boton-agregar.png" alt=""><span>AGREGAR</span></button>
        <button type="button" class="dv-accion" id="dv-limpiar"><img src="img/botones/boton-limpiar.png" alt=""><span>LIMPIAR</span></button>
        <button type="button" class="dv-accion" id="dv-actualizar"><img src="img/botones/boton-actualizar.png" alt=""><span>ACTUALIZAR</span></button>
      </div>

      <p class="dv-subtitulo">CLIENTE</p>
      <div class="dv-fila">
        <div class="vf-campo dv-campo-soli"><label for="dv-soli">SOLI</label>
          <input type="text" id="dv-soli" inputmode="numeric" autocomplete="off"></div>
        <div class="vf-campo dv-campo-grow"><label for="dv-nombre">NOMBRE</label>
          <input type="text" id="dv-nombre" autocomplete="off"></div>
        <button type="button" class="doc-btn-icono dv-wsp" id="dv-wsp" title="WhatsApp del cliente elegido">
          <img src="img/botones/boton-wsp.png" alt="WhatsApp"></button>
      </div>

      ${
        admlr
          ? `
      <div class="dv-fila dv-fila--fecha">
        <div class="vf-campo"><label for="dv-fecha">FECHA DEVOLUCIÓN</label><input type="date" id="dv-fecha"></div>
        <div class="vf-campo dv-campo-monto"><label for="dv-monto">MONTO DEVOLUCIÓN</label>
          <div class="dv-monto-col">
            <div class="doc-input-monto"><span>$</span><input type="text" id="dv-monto" inputmode="numeric"></div>
            <button type="button" class="dv-sugerido" id="dv-sugerido" hidden></button>
          </div></div>
        <button type="button" class="doc-btn dv-asignar" id="dv-asignar">ASIGNAR FECHA</button>
      </div>`
          : ""
      }

      <p class="doc-form-mensaje" id="dv-mensaje" hidden></p>

      <p class="dv-filtrar-titulo">Filtrar Devoluciones</p>
      <div class="dv-filtros">
        ${sel("dv-orden", "Ordenar por:", [
          ["az", "CLIENTE (A-Z)"],
          ["za", "CLIENTE (Z-A)"],
          ["soli", "N° SOLI"],
          ["bajaAsc", "FECHA BAJA (asc)"],
          ["bajaDes", "FECHA BAJA (des)"],
        ])}
        ${sel("dv-f-prov", "Provincia", [
          ["", "TODAS"],
          ["LA RIOJA", "LA RIOJA"],
          ["CATAMARCA", "CATAMARCA"],
        ])}
        ${sel("dv-f-loc", "Localidad", [
          ["", "TODAS"],
          ["CAPITAL", "CAPITAL"],
          ["INTERIOR", "INTERIOR"],
        ])}
        ${sel("dv-f-baja", "Baja", [
          ["", "TODAS"],
          ["SI", "SI"],
          ["NO", "NO"],
        ])}
        ${sel("dv-f-dev", "Devolución", [
          ["", "TODAS"],
          ["SI", "SI"],
          ["NO", "NO"],
        ])}
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">DEVOLUCIONES <span id="dv-contador"></span>
          <strong class="hs-total" id="dv-total"></strong></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla dv-tabla">
            <thead><tr>
              <th>N° CONTRATO</th><th>CLIENTE</th><th>D.N.I.</th><th>TELÉFONO</th><th>FECHA DE BAJA</th>
              <th>MONTO CUOTA</th><th>CUOTAS</th><th>BAJA</th><th>PROV</th><th>LOC</th>
              <th>FECHA DEV.</th><th>MONTO DEV.</th><th>DEVOLUCIÓN</th>
            </tr></thead>
            <tbody id="dv-tbody"><tr><td colspan="13" class="autos-vacio">Cargando devoluciones...</td></tr></tbody>
          </table>
        </div>
      </div>
      <p class="cl-referencias dv-referencias">
        <span><i class="cl-ref dv-ref--pendiente"></i> Sin fecha de devolución</span>
        <span><i class="cl-ref dv-ref--asignada"></i> Con fecha asignada</span>
        <span><i class="cl-ref dv-ref--hecha"></i> Devolución hecha</span>
      </p>
    </section>`;

  const $ = (id) => document.getElementById(id);
  const msg = $("dv-mensaje");

  $("dv-soli").addEventListener("input", (e) => {
    e.target.value = soloDigitos(e.target.value);
    dvRenderTabla();
  });
  $("dv-nombre").addEventListener("input", dvRenderTabla);
  ["dv-orden", "dv-f-prov", "dv-f-loc", "dv-f-baja", "dv-f-dev"].forEach((id) =>
    $(id).addEventListener("change", dvRenderTabla),
  );
  $("dv-wsp").addEventListener("click", () => {
    if (!dvSel)
      return mostrarMensajeDoc(msg, "error", "Elegí un cliente de la tabla.");
    dvWhatsapp(dvSel.tel, msg);
  });

  $("dv-limpiar").addEventListener("click", () => {
    dvSel = null;
    ["dv-soli", "dv-nombre"].forEach((id) => ($(id).value = ""));
    ["dv-f-prov", "dv-f-loc", "dv-f-baja", "dv-f-dev"].forEach(
      (id) => ($(id).value = ""),
    );
    if (admlr) {
      $("dv-fecha").value = "";
      $("dv-monto").value = "";
      dvActualizarSugerido();
    }
    msg.hidden = true;
    dvRenderTabla();
  });

  $("dv-agregar").addEventListener("click", () => dvAbrirModal(null));
  $("dv-actualizar").addEventListener("click", () => {
    if (!dvSel)
      return mostrarMensajeDoc(
        msg,
        "error",
        "Elegí una devolución de la tabla.",
      );
    if (!admlr && dvSel.prov !== "CATAMARCA") {
      return mostrarMensajeDoc(
        msg,
        "error",
        "Solo podés modificar devoluciones de CATAMARCA.",
      );
    }
    dvAbrirModal(dvSel);
  });

  if (admlr) {
    $("dv-monto").addEventListener(
      "input",
      (e) => (e.target.value = formatoMiles(e.target.value)),
    );
    $("dv-sugerido").addEventListener("click", () => {
      const s = dvSel ? dvSugerido(dvSel.cuotas, dvSel.montoCuota) : 0;
      if (s) $("dv-monto").value = formatoMiles(String(s));
    });
    $("dv-asignar").addEventListener("click", () => dvAsignarFecha("dv"));
    if (devolucionFechaInicial) $("dv-fecha").value = devolucionFechaInicial;
  }
  devolucionFechaInicial = "";

  // Tabla: click elige la devolución; la casilla DEVOLUCIÓN se guarda al instante (solo ADMLR)
  $("dv-tbody").addEventListener("click", (e) => {
    if (e.target.closest(".dv-check")) return;
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    const d = dvLista.find((x) => x.fila === Number(tr.dataset.fila));
    if (d) dvElegir(d);
  });
  $("dv-tbody").addEventListener("change", (e) => {
    const casilla = e.target.closest(".dv-check input");
    if (casilla) dvMarcar(casilla);
  });

  dvCargar();
}

function dvCargar() {
  return llamarApiDevoluciones("listarDevoluciones", {}, dvUsuario)
    .then((res) => {
      if (!document.getElementById("dv-tbody")) return;
      dvLista = res.devoluciones || [];
      // Llegó desde el Calendario con una devolución para modificar
      if (devolucionParaAbrir) {
        const b = devolucionParaAbrir;
        devolucionParaAbrir = null;
        const d =
          dvLista.find((x) => x.fila === b.fila && x.soli === b.soli) ||
          dvLista.find(
            (x) =>
              x.soli === b.soli && dvClave(x.cliente) === dvClave(b.cliente),
          );
        if (d) return dvElegir(d);
      }
      dvRenderTabla();
    })
    .catch((err) => {
      const tb = document.getElementById("dv-tbody");
      if (tb)
        tb.innerHTML = `<tr><td colspan="13" class="autos-vacio">No se pudieron cargar las devoluciones: ${dvEsc(err.message)}</td></tr>`;
    });
}

// Elige una devolución: completa SOLI / NOMBRE (filtra la tabla) y la fecha / monto si ya tiene
function dvElegir(d) {
  const $ = (id) => document.getElementById(id);
  dvSel = d;
  $("dv-soli").value = d.soli;
  $("dv-nombre").value = d.cliente;
  if (dvEsAdmlr()) {
    if (d.fechaDev) $("dv-fecha").value = d.fechaDev;
    $("dv-monto").value = d.montoDev ? formatoMiles(String(d.montoDev)) : "";
    dvActualizarSugerido();
  }
  $("dv-mensaje").hidden = true;
  dvRenderTabla();
}

function dvActualizarSugerido() {
  const b = document.getElementById("dv-sugerido");
  if (!b) return;
  const s = dvSel ? dvSugerido(dvSel.cuotas, dvSel.montoCuota) : 0;
  b.hidden = !s;
  if (s)
    b.textContent = `Cálculo: ${dvSel.cuotas} ctas × ${dvPesos(dvSel.montoCuota)} × 65% = ${dvPesos(s)} (usar)`;
}

function dvFiltradas() {
  const $ = (id) => document.getElementById(id).value;
  const soli = soloDigitos($("dv-soli"));
  const palabras = dvClave($("dv-nombre")).split(" ").filter(Boolean);
  const prov = $("dv-f-prov");
  const loc = $("dv-f-loc");
  const baja = $("dv-f-baja");
  const dev = $("dv-f-dev");
  const lista = dvLista.filter(
    (d) =>
      (!soli || String(d.soli).includes(soli)) &&
      palabras.every((p) => dvClave(d.cliente).includes(p)) &&
      (!prov || d.prov === prov) &&
      (!loc || d.loc === loc) &&
      (!baja || (baja === "SI") === d.baja) &&
      (!dev || (dev === "SI") === d.devuelta),
  );
  const orden = $("dv-orden");
  const nombre = (a, b) =>
    a.cliente.localeCompare(b.cliente, "es", { sensitivity: "base" });
  const fecha = (x) => x.fechaBaja || "9999-99-99";
  const ordenes = {
    az: nombre,
    za: (a, b) => nombre(b, a),
    soli: (a, b) => (Number(a.soli) || 0) - (Number(b.soli) || 0),
    bajaAsc: (a, b) => fecha(a).localeCompare(fecha(b)) || nombre(a, b),
    bajaDes: (a, b) => fecha(b).localeCompare(fecha(a)) || nombre(a, b),
  };
  return lista.sort(ordenes[orden] || nombre);
}

function dvRenderTabla() {
  const tbody = document.getElementById("dv-tbody");
  if (!tbody) return;
  const lista = dvFiltradas();
  document.getElementById("dv-contador").textContent =
    `(${lista.length} de ${dvLista.length})`;
  const pendientes = lista
    .filter((d) => !d.devuelta)
    .reduce((s, d) => s + (Number(d.montoDev) || 0), 0);
  document.getElementById("dv-total").textContent = pendientes
    ? `A DEVOLVER: ${dvPesos(pendientes)}`
    : "";
  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="13" class="autos-vacio">No hay devoluciones que coincidan.</td></tr>`;
    return;
  }
  const admlr = dvEsAdmlr();
  tbody.innerHTML = lista
    .map((d) => {
      const estado = d.devuelta
        ? "dv-f-hecha"
        : d.fechaDev
          ? "dv-f-asignada"
          : "dv-f-pendiente";
      const elegido = dvSel && dvSel.fila === d.fila ? " is-seleccionado" : "";
      return `
      <tr data-fila="${d.fila}" class="${estado}${elegido}">
        <td>${dvEsc(d.soli)}</td>
        <td class="dv-td-cliente">${dvEsc(d.cliente)}</td>
        <td>${d.dni ? formatoMiles(d.dni) : ""}</td>
        <td>${dvEsc(d.tel)}</td>
        <td>${dvFechaTexto(d.fechaBaja)}</td>
        <td>${dvPesos(d.montoCuota)}</td>
        <td>${dvEsc(d.cuotas)}</td>
        <td>${d.baja ? "✓" : ""}</td>
        <td>${dvEsc(d.prov)}</td>
        <td>${dvEsc(d.loc)}</td>
        <td>${dvFechaTexto(d.fechaDev)}</td>
        <td>${dvPesos(d.montoDev)}</td>
        <td class="dv-check"><input type="checkbox" ${d.devuelta ? "checked" : ""} ${admlr ? "" : "disabled"}
          title="${admlr ? "Marcar si ya se hizo la devolución" : "Solo lectura"}"></td>
      </tr>`;
    })
    .join("");
}

function dvReemplazar(d) {
  const i = dvLista.findIndex((x) => x.fila === d.fila);
  if (i >= 0) dvLista[i] = d;
  else dvLista.push(d);
  if (dvSel && dvSel.fila === d.fila) dvSel = d;
}

// Casilla DEVOLUCIÓN (columna O): solo marcar / desmarcar
function dvMarcar(casilla) {
  const tr = casilla.closest("tr[data-fila]");
  const d = dvLista.find((x) => x.fila === Number(tr.dataset.fila));
  if (!d) return;
  const valor = casilla.checked;
  casilla.disabled = true;
  llamarApiDevoluciones(
    "marcarDevolucion",
    { fila: d.fila, soli: d.soli, cliente: d.cliente, valor: valor },
    dvUsuario,
  )
    .then((res) => {
      dvReemplazar(res.devolucion);
      dvRenderTabla();
    })
    .catch((err) => {
      casilla.checked = !valor;
      casilla.disabled = false;
      mostrarMensajeDoc(
        document.getElementById("dv-mensaje"),
        "error",
        `No se pudo guardar (${d.cliente}): ${err.message}`,
      );
    });
}

// ASIGNAR FECHA: guarda FECHA (P) y MONTO DEVOLUCIÓN (Q). p = "dv" (página) o "dvm" (modal)
function dvAsignarFecha(p) {
  const $ = (id) => document.getElementById(id);
  const d = p === "dvm" ? dvModalDev : dvSel;
  const msg = $(p === "dvm" ? "dvm-mensaje" : "dv-mensaje");
  if (!d)
    return mostrarMensajeDoc(
      msg,
      "error",
      p === "dvm"
        ? "Primero guardá la devolución."
        : "Elegí una devolución de la tabla.",
    );
  const fecha = $(`${p}-fecha`).value;
  const monto = soloDigitos($(`${p}-monto`).value);
  if (!fecha || !monto)
    return mostrarMensajeDoc(
      msg,
      "error",
      "Completá la FECHA y el MONTO de la devolución.",
    );
  if (
    d.fechaDev &&
    d.fechaDev !== fecha &&
    !window.confirm(
      `${d.cliente} ya tiene fecha de devolución (${dvFechaTexto(d.fechaDev)}). ¿Cambiarla al ${dvFechaTexto(fecha)}?`,
    )
  )
    return;

  const btn = $(`${p}-asignar`);
  btn.disabled = true;
  mostrarMensajeDoc(msg, "info", "Guardando fecha...");
  llamarApiDevoluciones(
    "asignarFechaDevolucion",
    {
      fila: d.fila,
      soli: d.soli,
      cliente: d.cliente,
      fecha: fecha,
      monto: monto,
    },
    dvUsuario,
  )
    .then((res) => {
      dvReemplazar(res.devolucion);
      if (p === "dvm") dvModalDev = res.devolucion;
      dvRenderTabla();
      mostrarMensajeDoc(
        msg,
        "ok",
        `Devolución de ${res.devolucion.cliente}: ${dvFechaTexto(fecha)} por ${dvPesos(monto)}.`,
      );
    })
    .catch((err) =>
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message),
    )
    .finally(() => (btn.disabled = false));
}

// =====================================================================
// ===== MODAL "INFORMACIÓN DEVOLUCIÓN" (agregar / actualizar) =====
// =====================================================================
function dvAbrirModal(dev) {
  dvCerrarModal();
  const admlr = dvEsAdmlr();
  const campo = (id, etiqueta, control, clase) =>
    `<div class="vf-campo ${clase || ""}"><label for="${id}">${etiqueta}</label>${control}</div>`;
  const opciones = (lista) =>
    '<option value=""></option>' +
    lista.map((v) => `<option value="${v}">${v}</option>`).join("");

  const modal = document.createElement("div");
  modal.className = "hs-modal dv-modal";
  modal.id = "dv-modal";
  modal.innerHTML = `
    <div class="hs-modal-overlay" data-cerrar></div>
    <div class="hs-modal-contenido dv-modal-contenido" role="dialog" aria-modal="true" aria-label="Información devolución">
      <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>
      <p class="dv-subtitulo">INFORMACIÓN DEVOLUCIÓN</p>
      <form class="dv-modal-form" id="dvm-form" autocomplete="off" novalidate>
        <div class="dv-mfila">
          ${campo("dvm-soli", "SOLI", `<input type="text" id="dvm-soli" inputmode="numeric">`, "dv-m-soli")}
          ${campo("dvm-cliente", "CLIENTE", `<input type="text" id="dvm-cliente">`, "dv-campo-grow")}
        </div>
        <div class="dv-mfila">
          ${campo("dvm-dni", "DNI", `<input type="text" id="dvm-dni" inputmode="numeric">`, "dv-m-soli")}
          ${campo(
            "dvm-tel",
            "TEL",
            `<input type="text" id="dvm-tel" inputmode="numeric">
            <button type="button" class="doc-btn-icono dv-wsp" id="dvm-wsp" title="Abrir WhatsApp"><img src="img/botones/boton-wsp.png" alt="WhatsApp"></button>`,
            "dv-m-tel",
          )}
          ${campo("dvm-fbaja", "FECHA BAJA", `<input type="date" id="dvm-fbaja">`)}
          <label class="dv-check-campo" for="dvm-baja"><span>BAJA</span><input type="checkbox" id="dvm-baja"></label>
        </div>
        <div class="dv-mfila">
          ${campo("dvm-cuotas", "CTAS", `<input type="text" id="dvm-cuotas" inputmode="numeric">`, "dv-m-ctas")}
          ${campo("dvm-mcuota", "MONTO", `<div class="doc-input-monto"><span>$</span><input type="text" id="dvm-mcuota" inputmode="numeric"></div>`)}
          ${campo("dvm-loc", "LOC", `<select id="dvm-loc">${opciones(["CAPITAL", "INTERIOR"])}</select>`)}
          ${campo("dvm-prov", "PROV", `<select id="dvm-prov">${opciones(["LA RIOJA", "CATAMARCA"])}</select>`)}
        </div>
        <div class="dv-mfila dv-mfila--obs">
          <span class="dv-etiqueta">OBSERVACIONES</span>
          ${campo("dvm-doc", "DOCUMENTACIÓN", `<select id="dvm-doc">${opciones(["SI", "NO"])}</select>`, "dv-m-doc")}
        </div>
        <textarea id="dvm-obs" rows="3" class="dv-obs"></textarea>
      </form>

      <div class="dv-acciones dv-acciones--modal">
        <button type="button" class="dv-accion" id="dvm-agregar"><img src="img/botones/boton-agregar.png" alt=""><span>AGREGAR</span></button>
        <button type="button" class="dv-accion" id="dvm-limpiar"><img src="img/botones/boton-limpiar.png" alt=""><span>LIMPIAR</span></button>
        <button type="button" class="dv-accion" id="dvm-actualizar"><img src="img/botones/boton-actualizar.png" alt=""><span>ACTUALIZAR</span></button>
      </div>
      ${
        admlr
          ? `
      <div class="dv-fila dv-fila--fecha">
        <div class="vf-campo"><label for="dvm-fecha">FECHA DEVOLUCIÓN</label><input type="date" id="dvm-fecha"></div>
        <div class="vf-campo dv-campo-monto"><label for="dvm-monto">MONTO DEVOLUCIÓN</label>
          <div class="dv-monto-col">
            <div class="doc-input-monto"><span>$</span><input type="text" id="dvm-monto" inputmode="numeric"></div>
            <button type="button" class="dv-sugerido" id="dvm-sugerido" hidden></button>
          </div></div>
        <button type="button" class="doc-btn dv-asignar" id="dvm-asignar">ASIGNAR FECHA</button>
      </div>`
          : ""
      }
      <p class="doc-form-mensaje" id="dvm-mensaje" hidden></p>
    </div>`;
  document.body.appendChild(modal);
  document.body.classList.add("hs-sin-scroll");
  document.addEventListener("keydown", dvEscape);

  const $ = (id) => document.getElementById(id);
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]")) dvCerrarModal();
  });
  modal.addEventListener("input", (e) => {
    const el = e.target;
    el.classList.remove("is-invalid");
    if (["dvm-soli", "dvm-tel", "dvm-cuotas"].includes(el.id))
      el.value = soloDigitos(el.value);
    if (["dvm-dni", "dvm-mcuota", "dvm-monto"].includes(el.id))
      el.value = formatoMiles(el.value);
    if (["dvm-cuotas", "dvm-mcuota"].includes(el.id)) dvSugeridoModal();
  });
  $("dvm-wsp").addEventListener("click", () =>
    dvWhatsapp($("dvm-tel").value, $("dvm-mensaje")),
  );
  $("dvm-agregar").addEventListener("click", () =>
    dvGuardarModal("agregar", false),
  );
  $("dvm-actualizar").addEventListener("click", () =>
    dvGuardarModal("actualizar", false),
  );
  $("dvm-limpiar").addEventListener("click", () => {
    dvCargarModal(null);
    $("dvm-mensaje").hidden = true;
  });
  if (admlr) {
    $("dvm-asignar").addEventListener("click", () => dvAsignarFecha("dvm"));
    $("dvm-sugerido").addEventListener("click", () => {
      const s = dvSugerido(
        soloDigitos($("dvm-cuotas").value),
        soloDigitos($("dvm-mcuota").value),
      );
      if (s) $("dvm-monto").value = formatoMiles(String(s));
    });
    const fechaPagina = document.getElementById("dv-fecha");
    if (fechaPagina && fechaPagina.value)
      $("dvm-fecha").value = fechaPagina.value;
  }
  // ADMCT: solo CATAMARCA
  if (!admlr) {
    $("dvm-prov").value = "CATAMARCA";
    $("dvm-prov").disabled = true;
  }
  dvCargarModal(dev);
}

function dvEscape(e) {
  if (e.key === "Escape") dvCerrarModal();
}

function dvCerrarModal() {
  const m = document.getElementById("dv-modal");
  if (m) m.remove();
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", dvEscape);
}

function dvCargarModal(d) {
  const $ = (id) => document.getElementById(id);
  dvModalDev = d;
  const x = d || {};
  $("dvm-soli").value = x.soli || "";
  $("dvm-cliente").value = x.cliente || "";
  $("dvm-dni").value = x.dni ? formatoMiles(x.dni) : "";
  $("dvm-tel").value = x.tel || "";
  $("dvm-fbaja").value = x.fechaBaja || "";
  $("dvm-baja").checked = x.baja === true;
  $("dvm-cuotas").value = x.cuotas || "";
  $("dvm-mcuota").value = x.montoCuota
    ? formatoMiles(String(x.montoCuota))
    : "";
  $("dvm-loc").value = x.loc || "";
  if (dvEsAdmlr()) $("dvm-prov").value = x.prov || "";
  $("dvm-doc").value = x.doc || "";
  $("dvm-obs").value = x.obs || "";
  if (dvEsAdmlr()) {
    if (d && d.fechaDev) $("dvm-fecha").value = d.fechaDev;
    $("dvm-monto").value =
      d && d.montoDev ? formatoMiles(String(d.montoDev)) : "";
  }
  $("dvm-agregar").disabled = !!d;
  $("dvm-actualizar").disabled = !d;
  document
    .querySelectorAll("#dv-modal .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  dvSugeridoModal();
}

function dvSugeridoModal() {
  const b = document.getElementById("dvm-sugerido");
  if (!b) return;
  const c = soloDigitos(document.getElementById("dvm-cuotas").value);
  const m = soloDigitos(document.getElementById("dvm-mcuota").value);
  const s = dvSugerido(c, m);
  b.hidden = !s;
  if (s)
    b.textContent = `Cálculo: ${c} ctas × ${dvPesos(m)} × 65% = ${dvPesos(s)} (usar)`;
}

function dvGuardarModal(modo, forzar) {
  const $ = (id) => document.getElementById(id);
  const msg = $("dvm-mensaje");
  if (modo === "actualizar" && !dvModalDev)
    return mostrarMensajeDoc(
      msg,
      "error",
      "No hay una devolución cargada para actualizar.",
    );
  if (modo === "agregar" && dvModalDev)
    return mostrarMensajeDoc(
      msg,
      "info",
      "Hay una devolución cargada. Tocá LIMPIAR para agregar una nueva.",
    );
  if (!validarCampos(["dvm-soli", "dvm-cliente", "dvm-prov"]))
    return mostrarMensajeDoc(msg, "error", "Completá SOLI, CLIENTE y PROV.");

  const datos = {
    soli: $("dvm-soli").value,
    cliente: $("dvm-cliente").value,
    dni: soloDigitos($("dvm-dni").value),
    tel: $("dvm-tel").value,
    fechaBaja: $("dvm-fbaja").value,
    baja: $("dvm-baja").checked,
    cuotas: $("dvm-cuotas").value,
    montoCuota: soloDigitos($("dvm-mcuota").value),
    loc: $("dvm-loc").value,
    prov: $("dvm-prov").value,
    doc: $("dvm-doc").value,
    obs: $("dvm-obs").value,
    forzar: !!forzar,
  };
  if (modo === "actualizar") {
    datos.fila = dvModalDev.fila;
    datos.soliOriginal = dvModalDev.soli;
    datos.clienteOriginal = dvModalDev.cliente;
  }

  const botones = document.querySelectorAll("#dv-modal .dv-accion");
  botones.forEach((b) => (b.disabled = true));
  mostrarMensajeDoc(msg, "info", "Guardando...");
  llamarApiDevoluciones(
    modo === "agregar" ? "agregarDevolucion" : "actualizarDevolucion",
    datos,
    dvUsuario,
  )
    .then((res) => {
      if (res.requiereConfirmacion) {
        botones.forEach((b) => (b.disabled = false));
        dvCargarBotonesModal();
        if (window.confirm(res.mensaje)) return dvGuardarModal(modo, true);
        return mostrarMensajeDoc(msg, "info", "No se guardó la devolución.");
      }
      dvReemplazar(res.devolucion);
      dvSel = res.devolucion;
      if (document.getElementById("dv-soli")) {
        document.getElementById("dv-soli").value = dvSel.soli;
        document.getElementById("dv-nombre").value = dvSel.cliente;
        dvRenderTabla();
      }
      if (document.getElementById("dv-modal")) {
        dvCargarModal(res.devolucion);
        mostrarMensajeDoc(
          msg,
          "ok",
          `${modo === "agregar" ? "Devolución agregada" : "Devolución actualizada"}: SOLI ${res.devolucion.soli} – ${res.devolucion.cliente}`,
        );
      }
    })
    .catch((err) =>
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message),
    )
    .finally(() => {
      if (!document.getElementById("dv-modal")) return;
      botones.forEach((b) => (b.disabled = false));
      dvCargarBotonesModal();
    });
}

function dvCargarBotonesModal() {
  document.getElementById("dvm-agregar").disabled = !!dvModalDev;
  document.getElementById("dvm-actualizar").disabled = !dvModalDev;
}
