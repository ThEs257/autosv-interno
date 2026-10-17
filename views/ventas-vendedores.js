// ===== VENTAS - VENDEDORES =====
const VE_ORDEN_PROV = { LR: 0, CAT: 1 };
const VE_ORDEN_ROL = { ADMINISTRATIVO: 0, SUPERVISOR: 1, VENDEDOR: 2 };

let veLista = [];
let veSel = null; // fila (de la hoja) que se está editando
let veAlcance = {};
let veOcupado = false;
let veUsuario = null;

function renderVentasVendedores(usuario) {
  const main = document.getElementById("app-main");
  veLista = [];
  veSel = null;
  veAlcance = {};
  veOcupado = false;
  veUsuario = usuario;

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="doc-form" id="form-ve">
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ve-equipo">EQUIPO</label>
            <select id="ve-equipo"><option value="">Todos</option></select>
          </div>
          <div class="doc-field">
            <label for="ve-estado">ESTADO</label>
            <select id="ve-estado">
              <option value="">Todos</option>
              <option value="ACTIVO">ACTIVO</option>
              <option value="INACTIVO">INACTIVO</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="ve-rol">ROL</label>
            <select id="ve-rol">
              <option value="">Todos</option>
              <option value="ADMINISTRATIVO">ADMINISTRATIVO</option>
              <option value="SUPERVISOR">SUPERVISOR</option>
              <option value="VENDEDOR">VENDEDOR</option>
            </select>
          </div>
          <div class="doc-field">
            <label for="ve-ingreso">INGRESO</label>
            <input type="date" id="ve-ingreso">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ve-nombre">VENDEDOR</label>
            <input type="text" id="ve-nombre" autocomplete="off" placeholder="Apellido y Nombre">
          </div>
          <div class="doc-field">
            <label for="ve-prov">PROV</label>
            <select id="ve-prov">
              <option value="">Todas</option>
              <option value="LR">LA RIOJA (LR)</option>
              <option value="CAT">CATAMARCA (CAT)</option>
            </select>
          </div>
          <div class="doc-field ve-field-numero">
            <label for="ve-numero">NUMERO</label>
            <input type="text" id="ve-numero" inputmode="numeric" autocomplete="off">
            <button type="button" class="doc-btn-icono" id="ve-wsp" title="Abrir WhatsApp">
              <img src="img/botones/boton-wsp.png" alt="WhatsApp">
            </button>
          </div>
        </div>

        <div class="doc-form-row fa-fila-clientes">
          <button type="button" class="fa-btn-cliente" id="ve-agregar">
            <img src="img/botones/boton-agregar.png" alt=""><span>AÑADIR<br>VENDEDOR</span>
          </button>
          <button type="button" class="fa-btn-cliente" id="ve-limpiar">
            <img src="img/botones/boton-limpiar.png" alt=""><span>LIMPIAR<br>FORMULARIO</span>
          </button>
          <button type="button" class="fa-btn-cliente" id="ve-actualizar" disabled>
            <img src="img/botones/boton-actualizar.png" alt=""><span>ACTUALIZAR<br>VENDEDOR</span>
          </button>
          <p class="fa-estado-cliente" id="ve-estado-sel"></p>
        </div>

        <p class="doc-form-mensaje" id="ve-mensaje" hidden></p>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">VENDEDORES <span id="ve-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla ve-tabla">
            <thead>
              <tr>
                <th>EQUIPO</th><th>VENDEDOR</th><th>ROL</th><th>ÁREA</th>
                <th>PROV</th><th>ESTADO</th><th>INGRESO</th><th>TELÉFONO</th>
              </tr>
            </thead>
            <tbody id="ve-tbody">
              <tr><td colspan="8" class="autos-vacio">Cargando vendedores...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);

  // Filtros en tiempo real (los mismos campos del formulario)
  $("form-ve").addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    if (e.target.id === "ve-numero")
      e.target.value = soloDigitos(e.target.value);
    veRender();
  });
  $("form-ve").addEventListener("change", () => veRender());

  $("ve-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (tr) veSeleccionar(Number(tr.dataset.fila));
  });

  $("ve-wsp").addEventListener("click", veAbrirWhatsapp);
  $("ve-agregar").addEventListener("click", () => veAgregar(false));
  $("ve-limpiar").addEventListener("click", veLimpiar);
  $("ve-actualizar").addEventListener("click", veActualizar);

  veCargar();
}

// ----- Datos -----
function veCargar() {
  return llamarApiVentas("listarVendedores", {}, veUsuario)
    .then((res) => {
      if (!Array.isArray(res.vendedores))
        throw new Error("la API respondió sin datos");
      veAlcance = res.alcance || {};
      veLista = res.vendedores.sort(
        (a, b) =>
          (VE_ORDEN_PROV[a.prov] ?? 9) - (VE_ORDEN_PROV[b.prov] ?? 9) ||
          (VE_ORDEN_ROL[a.rol] ?? 9) - (VE_ORDEN_ROL[b.rol] ?? 9) ||
          a.equipo.localeCompare(b.equipo, "es") ||
          a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
      );

      // Opciones de EQUIPO
      const sel = document.getElementById("ve-equipo");
      const actual = sel.value;
      sel.innerHTML = '<option value="">Todos</option>';
      (res.equipos || []).forEach((eq) => sel.appendChild(new Option(eq, eq)));
      if (actual) sel.value = actual;

      veAplicarAlcance();
      if (veSel !== null && !veLista.some((v) => v.fila === veSel))
        veSel = null;
      veRender();
    })
    .catch((err) => {
      document.getElementById("ve-tbody").innerHTML =
        `<tr><td colspan="8" class="autos-vacio">No se pudieron cargar los vendedores: ${veEsc(err.message)}</td></tr>`;
    });
}

// Campos fijos según el rol (supervisores / gerente / ADMCT)
function veAplicarAlcance() {
  const fijar = (id, valor) => {
    const el = document.getElementById(id);
    el.value = valor;
    el.disabled = true;
  };
  if (veAlcance.equipo) fijar("ve-equipo", veAlcance.equipo);
  if (veAlcance.prov) fijar("ve-prov", veAlcance.prov);
  if (veAlcance.soloVendedor) fijar("ve-rol", "VENDEDOR");
}

function veDatos() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    equipo: v("ve-equipo").toUpperCase(),
    estado: v("ve-estado"),
    rol: v("ve-rol"),
    ingreso: v("ve-ingreso"),
    nombre: v("ve-nombre").replace(/\s+/g, " "),
    prov: v("ve-prov"),
    telefono: soloDigitos(v("ve-numero")),
  };
}

// ----- Tabla + filtros -----
function veRender() {
  const f = veDatos();
  const palabras = veClaveEspacios(f.nombre).split(" ").filter(Boolean);

  const visibles = veLista.filter(
    (v) =>
      (!f.equipo || v.equipo === f.equipo) &&
      (!f.estado || v.estado === f.estado) &&
      (!f.rol || v.rol === f.rol) &&
      (!f.prov || v.prov === f.prov) &&
      (!f.ingreso || v.ingreso === f.ingreso) &&
      (!f.telefono || v.telefono.includes(f.telefono)) &&
      palabras.every((p) => veClaveEspacios(v.nombre).includes(p)),
  );

  document.getElementById("ve-contador").textContent =
    `(${visibles.length} de ${veLista.length})`;
  const tbody = document.getElementById("ve-tbody");

  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="autos-vacio">No hay vendedores con esos filtros.</td></tr>`;
  } else {
    tbody.innerHTML = visibles
      .map((v) => {
        const clases = [
          v.fila === veSel ? "is-seleccionado" : "",
          v.estado === "INACTIVO" ? "ve-inactivo" : "",
        ].join(" ");
        return `
          <tr data-fila="${v.fila}" class="${clases}">
            <td>${veChip(v.equipo, "equipo")}</td>
            <td>${veEsc(v.nombre)}</td>
            <td>${veChip(v.rol, "rol")}</td>
            <td>${veChip(v.area, "area")}</td>
            <td>${veChip(v.prov, "prov")}</td>
            <td>${veChip(v.estado, "estado")}</td>
            <td>${veEsc(v.ingresoTexto)}</td>
            <td>${veEsc(v.telefono)}</td>
          </tr>`;
      })
      .join("");
  }
  veActualizarModo();
}

function veActualizarModo() {
  const $ = (id) => document.getElementById(id);
  const v = veLista.find((x) => x.fila === veSel);
  $("ve-agregar").disabled = veOcupado;
  $("ve-limpiar").disabled = veOcupado;
  $("ve-actualizar").disabled = veOcupado || !v;
  $("ve-estado-sel").textContent = v
    ? `Editando: ${v.nombre}. Tocá ACTUALIZAR para guardar los cambios.`
    : "";
}

// ----- Selección -----
function veSeleccionar(fila) {
  const $ = (id) => document.getElementById(id);
  if (veSel === fila) {
    veSel = null; // segundo toque: sale del modo edición
  } else {
    const v = veLista.find((x) => x.fila === fila);
    if (!v) return;
    veSel = fila;
    if (!$("ve-equipo").disabled) {
      if (![...$("ve-equipo").options].some((o) => o.value === v.equipo))
        $("ve-equipo").appendChild(new Option(v.equipo, v.equipo));
      $("ve-equipo").value = v.equipo;
    }
    $("ve-estado").value = v.estado;
    if (!$("ve-rol").disabled) $("ve-rol").value = v.rol;
    $("ve-ingreso").value = v.ingreso;
    $("ve-nombre").value = v.nombre;
    if (!$("ve-prov").disabled) $("ve-prov").value = v.prov;
    $("ve-numero").value = v.telefono;
    document
      .querySelectorAll("#form-ve .is-invalid")
      .forEach((el) => el.classList.remove("is-invalid"));
  }
  veRender();
}

function veLimpiar() {
  const $ = (id) => document.getElementById(id);
  [
    "ve-equipo",
    "ve-estado",
    "ve-rol",
    "ve-ingreso",
    "ve-nombre",
    "ve-prov",
    "ve-numero",
  ].forEach((id) => {
    if (!$(id).disabled) $(id).value = "";
  });
  document
    .querySelectorAll("#form-ve .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  $("ve-mensaje").hidden = true;
  veSel = null;
  veRender();
}

// ----- Agregar -----
function veAgregar(confirmarRepetido) {
  const msg = document.getElementById("ve-mensaje");
  if (
    !validarCampos(["ve-equipo", "ve-estado", "ve-rol", "ve-prov", "ve-nombre"])
  ) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Completá EQUIPO, ESTADO, ROL, PROV y VENDEDOR.",
    );
    return;
  }
  const datos = Object.assign(veDatos(), {
    confirmarRepetido: confirmarRepetido,
  });

  veOcupado = true;
  veActualizarModo();
  mostrarMensajeDoc(msg, "info", "Guardando vendedor...");
  llamarApiVentas("agregarVendedor", datos, veUsuario)
    .then((res) => {
      veOcupado = false;
      if (res.requiereConfirmacion) {
        veActualizarModo();
        if (window.confirm(res.mensaje)) {
          veAgregar(true);
        } else {
          mostrarMensajeDoc(msg, "info", "No se guardó el vendedor repetido.");
        }
        return;
      }
      const v = res.vendedor;
      mostrarMensajeDoc(
        msg,
        "ok",
        `Vendedor agregado: ${v.nombre} (${v.equipo} · ${v.prov}).`,
      );
      registrarActividad(
        "VENTAS",
        "Vendedor agregado",
        `${v.nombre} – ${v.equipo} – ${v.prov}`,
        veUsuario.nombre,
      ).catch(() => {});
      veSel = null;
      return veCargar();
    })
    .catch((err) => {
      veOcupado = false;
      veActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

// ----- Actualizar -----
function veActualizar() {
  const msg = document.getElementById("ve-mensaje");
  const v = veLista.find((x) => x.fila === veSel);
  if (!v) return;
  if (
    !validarCampos(["ve-equipo", "ve-estado", "ve-rol", "ve-prov", "ve-nombre"])
  ) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Completá EQUIPO, ESTADO, ROL, PROV y VENDEDOR.",
    );
    return;
  }
  const datos = Object.assign(veDatos(), {
    fila: v.fila,
    nombreOriginal: v.nombre,
  });

  veOcupado = true;
  veActualizarModo();
  mostrarMensajeDoc(msg, "info", "Actualizando vendedor...");
  llamarApiVentas("actualizarVendedor", datos, veUsuario)
    .then((res) => {
      veOcupado = false;
      mostrarMensajeDoc(
        msg,
        "ok",
        `Vendedor actualizado: ${res.vendedor.nombre}.`,
      );
      veSel = null;
      return veCargar();
    })
    .catch((err) => {
      veOcupado = false;
      veActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo actualizar: " + err.message);
    });
}

// ----- WhatsApp -----
function veAbrirWhatsapp() {
  let n = soloDigitos(document.getElementById("ve-numero").value).replace(
    /^0+/,
    "",
  );
  if (!n) {
    mostrarMensajeDoc(
      document.getElementById("ve-mensaje"),
      "error",
      "Cargá o elegí un vendedor con NÚMERO.",
    );
    return;
  }
  if (!n.startsWith("54")) n = "549" + n;
  window.open(`https://wa.me/${n}`, "_blank", "noopener");
}

// ----- Auxiliares -----
function veChip(texto, tipo) {
  if (!texto) return "";
  const clase = String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");
  return `<span class="ve-chip ve-chip--${tipo} ve-chip--${tipo}-${clase}">${veEsc(texto)}</span>`;
}
function veClaveEspacios(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}
function veEsc(texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
