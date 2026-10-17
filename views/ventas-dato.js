// ===== VENTAS - CARGAR DATO =====
const DA_URL_PLANILLA =
  "https://docs.google.com/spreadsheets/d/14-voki_clVE9tG3vhy8HHU2APRjLiI1J1Ktu4Xbpftk/edit?gid=127511157#gid=127511157";
const DA_CANALES = ["FACEBOOK", "INSTAGRAM", "WHATSAPP", "LLAMADA", "REFERIDO"];
const DA_CONSULTAS = ["MOTO", "AUTO", "CAMIONETA"];
const DA_AREAS = ["PLAN LR", "PLAN CT", "VENTA DIRECTA"];
const DA_OBLIGATORIOS = ["da-numero", "da-canal", "da-ingreso"];

let daLista = [];
let daResp = null;
let daSel = null; // dato cargado en el formulario
let daBusqueda = []; // resultados propios de la última búsqueda
let daUsuario = null;
let daOcupado = false;

function renderVentasDato(usuario) {
  const main = document.getElementById("app-main");
  daLista = [];
  daResp = null;
  daSel = null;
  daBusqueda = [];
  daUsuario = usuario;
  daOcupado = false;

  // Actividad Reciente: solo que estuvo en la página (una vez por sesión)
  try {
    if (!sessionStorage.getItem("autosv_act_datos")) {
      sessionStorage.setItem("autosv_act_datos", "1");
      registrarActividad(
        "VENTAS",
        "Ingresó a CARGAR DATOS",
        "",
        usuario.nombre,
      ).catch(() => {});
    }
  } catch (e) {}

  const campo = (id, etiqueta, control) =>
    `<div class="doc-field ca-campo"><label for="${id}">${etiqueta}</label>${control}</div>`;
  const opciones = (lista) =>
    '<option value="">Seleccionar...</option>' +
    lista.map((x) => `<option value="${x}">${x}</option>`).join("");
  const check = (id, etiqueta) =>
    campo(id, etiqueta, `<input type="checkbox" id="${id}">`);

  const hoy = new Date();
  const opcMeses = MESES.map(
    (m, i) => `<option value="${i + 1}">${m}</option>`,
  ).join("");
  let opcAnios = "";
  for (let a = hoy.getFullYear(); a >= 2020; a--)
    opcAnios += `<option value="${a}">${a}</option>`;

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="ca-layout" id="form-da">
        <div class="ca-botones">
          <button type="button" class="au-btn" id="da-buscar" title="Buscar por número o nombre">
            <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
          <button type="button" class="au-btn" id="da-agregar" title="Agregar dato">
            <img src="img/botones/boton-agregar.png" alt="Agregar"></button>
          <button type="button" class="au-btn" id="da-limpiar" title="Limpiar formulario">
            <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          <button type="button" class="au-btn" id="da-actualizar" title="Actualizar dato" disabled>
            <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">DATO</p>
          ${campo(
            "da-numero",
            "NUMERO",
            `<input type="text" id="da-numero" inputmode="numeric" autocomplete="off">
            <button type="button" class="doc-btn-icono ca-wsp" id="da-wsp" title="Abrir WhatsApp">
              <img src="img/botones/boton-wsp.png" alt="WhatsApp"></button>`,
          )}
          ${campo("da-nombre", "NOMBRE", `<input type="text" id="da-nombre" autocomplete="off">`)}
          ${campo("da-canal", "CANAL", `<select id="da-canal">${opciones(DA_CANALES)}</select>`)}
          ${campo("da-ingreso", "FECHA ING", `<input type="date" id="da-ingreso">`)}
          ${campo("da-localidad", "LOCALIDAD", `<input type="text" id="da-localidad">`)}
          ${check("da-entregado", "ENTREGADO")}
          ${check("da-sena", "SEÑADO")}
          ${check("da-venta", "VENTA")}
          ${campo("da-estado-final", "ESTADO FINAL", `<input type="text" id="da-estado-final" readonly>`)}
          ${campo("da-obs", "OBS", `<textarea id="da-obs" rows="3"></textarea>`)}
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">SEGUIMIENTO</p>
          ${campo("da-estado-inicial", "ESTADO INICIAL", `<input type="text" id="da-estado-inicial" readonly placeholder="Automático">`)}
          ${campo("da-area", "ÁREA", `<select id="da-area">${opciones(DA_AREAS)}</select>`)}
          ${campo("da-vendedor", "VENDEDOR", `<select id="da-vendedor"><option value="">Seleccionar...</option></select>`)}
          ${campo("da-sigue", "SIGUE?", `<select id="da-sigue"><option value=""></option><option value="SI">SI</option><option value="NO">NO</option></select>`)}
          ${campo("da-soli", "SOLI", `<input type="text" id="da-soli" inputmode="numeric">`)}

          <p class="ca-subtitulo">VEHÍCULO</p>
          ${campo("da-consulta", "CONSULTA", `<select id="da-consulta">${opciones(DA_CONSULTAS)}</select>`)}
          ${campo("da-marca", "MARCA-MOD", `<input type="text" id="da-marca">`)}
          <a href="${DA_URL_PLANILLA}" target="_blank" rel="noopener" class="doc-btn ca-ver-lista" id="da-ver-planilla" hidden>VER PLANILLA</a>
        </div>
      </div>

      <p class="ca-estado-texto" id="da-estado-texto"></p>
      <div class="ca-resultados" id="da-resultados" hidden></div>
      <p class="doc-form-mensaje" id="da-mensaje" hidden></p>

      <div class="da-filtros">
        <div class="doc-field">
          <label for="da-mes">MES</label>
          <select id="da-mes"><option value="">TODO EL AÑO</option>${opcMeses}</select>
        </div>
        <div class="doc-field">
          <label for="da-anio">AÑO</label>
          <select id="da-anio">${opcAnios}</select>
        </div>
      </div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">DATOS <span id="da-contador"></span></div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla da-tabla">
            <thead>
              <tr>
                <th>INGRESO</th><th>NUMERO</th><th>NOMBRE</th><th>CANAL</th><th>LOCALIDAD</th><th>CONSULTA</th>
                <th>MARCA-MOD</th><th>E. INICIAL</th><th>ÁREA</th><th>VENDEDOR</th><th>ESTADO FINAL</th>
                <th>PROV</th><th>USUARIO</th>
              </tr>
            </thead>
            <tbody id="da-tbody">
              <tr><td colspan="13" class="autos-vacio">Cargando datos...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  $("da-mes").value = String(hoy.getMonth() + 1);
  $("da-anio").value = String(hoy.getFullYear());
  $("da-mes").addEventListener("change", daRender);
  $("da-anio").addEventListener("change", daRender);

  $("form-da").addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    if (["da-numero", "da-soli"].includes(e.target.id))
      e.target.value = soloDigitos(e.target.value);
    daCalcularEstadoFinal();
  });
  $("form-da").addEventListener("change", (e) => {
    e.target.classList.remove("is-invalid");
    daCalcularEstadoFinal();
  });

  $("da-wsp").addEventListener("click", () => caAbrirWhatsapp("da-numero"));
  $("da-buscar").addEventListener("click", daBuscar);
  $("da-agregar").addEventListener("click", () => daAgregar(false));
  $("da-limpiar").addEventListener("click", () => daLimpiar(false));
  $("da-actualizar").addEventListener("click", daActualizar);

  $("da-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-fila]");
    if (!tr) return;
    const d = daLista.find((x) => x.fila === Number(tr.dataset.fila));
    if (d) daCargarDato(d);
  });
  $("da-resultados").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fila]");
    if (!b) return;
    const d = daBusqueda.find((x) => x.fila === Number(b.dataset.fila));
    if (d) daCargarDato(d);
  });

  daLimpiar(false);
  daCargar();
}

// ----- Datos -----
function daCargar() {
  return llamarApiVentas("listarDatos", {}, daUsuario)
    .then((res) => {
      if (!Array.isArray(res.datos))
        throw new Error("la API respondió sin datos");
      daResp = res;
      daLista = res.datos;
      document.getElementById("da-ver-planilla").hidden = !res.verPlanilla;
      daLlenarVendedores();
      daRender();
    })
    .catch((err) => {
      document.getElementById("da-tbody").innerHTML =
        `<tr><td colspan="13" class="autos-vacio">No se pudieron cargar los datos: ${veEsc(err.message)}</td></tr>`;
    });
}

function daLlenarVendedores() {
  const sel = document.getElementById("da-vendedor");
  const actual = sel.value;
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  const ordenados = (daResp.vendedores || [])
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
    sel.appendChild(grupo);
  });
  if (actual) caAsegurarOpcion("da-vendedor", actual);
}

// ----- Tabla (más nuevo → más viejo, filtro MES/AÑO por INGRESO) -----
function daRender() {
  const mes = Number(document.getElementById("da-mes").value) || 0;
  const anio = Number(document.getElementById("da-anio").value);
  const lista = daLista
    .filter(
      (d) =>
        d.ingreso &&
        Number(d.ingreso.slice(0, 4)) === anio &&
        (!mes || Number(d.ingreso.slice(5, 7)) === mes),
    )
    .sort((a, b) => b.ingreso.localeCompare(a.ingreso) || b.fila - a.fila);

  const periodo = mes ? `${MESES[mes - 1]} ${anio}` : `Año ${anio}`;
  document.getElementById("da-contador").textContent =
    `· ${periodo} (${lista.length})`;

  const tbody = document.getElementById("da-tbody");
  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="13" class="autos-vacio">No hay datos en este período.</td></tr>`;
    return;
  }
  tbody.innerHTML = lista
    .map((d) => {
      const clases = [
        d.sigue === "NO" ? "da-nosigue" : "",
        d.deAdmin ? "da-admin" : "",
        daSel && d.fila === daSel.fila ? "is-seleccionado" : "",
      ].join(" ");
      return `
        <tr data-fila="${d.fila}" class="${clases}">
          <td>${veEsc(d.ingresoTexto)}</td>
          <td>${veEsc(d.numero)}</td>
          <td>${veEsc(d.nombre)}</td>
          <td>${veEsc(d.canal)}</td>
          <td>${veEsc(d.localidad)}</td>
          <td>${veEsc(d.consulta)}</td>
          <td>${veEsc(d.marca)}</td>
          <td>${veEsc(d.estadoInicial)}</td>
          <td>${veEsc(d.area)}</td>
          <td>${veEsc(d.vendedor)}</td>
          <td>${veEsc(d.estadoFinal || daEstadoFinal(d))}</td>
          <td>${veEsc(d.prov)}</td>
          <td>${veEsc(d.usuario)}</td>
        </tr>`;
    })
    .join("");
}

// ----- Formulario -----
// Misma lógica que la fórmula de la hoja: NO SIGUE > VENTA (- SOLI) > SEÑADO > ENTREGADO
function daEstadoFinal(d) {
  if (d.sigue === "NO") return "NO SIGUE";
  if (d.venta) return d.soli ? `VENTA - SOLI - ${d.soli}` : "VENTA";
  if (d.sena) return "SEÑADO";
  if (d.entregado) return "ENTREGADO";
  return "";
}

function daCalcularEstadoFinal() {
  document.getElementById("da-estado-final").value =
    daEstadoFinal(daDatosForm());
}

function daDatosForm() {
  const v = (id) => document.getElementById(id).value.trim();
  const c = (id) => document.getElementById(id).checked;
  return {
    numero: soloDigitos(v("da-numero")),
    nombre: v("da-nombre").replace(/\s+/g, " "),
    canal: v("da-canal"),
    ingreso: v("da-ingreso"),
    localidad: v("da-localidad"),
    entregado: c("da-entregado"),
    sena: c("da-sena"),
    venta: c("da-venta"),
    obs: v("da-obs"),
    area: v("da-area"),
    vendedor: v("da-vendedor"),
    sigue: v("da-sigue"),
    soli: soloDigitos(v("da-soli")),
    consulta: v("da-consulta"),
    marca: v("da-marca"),
  };
}

function daCargarDato(d) {
  const $ = (id) => document.getElementById(id);
  daSel = d;
  $("da-numero").value = d.numero;
  $("da-nombre").value = d.nombre;
  caAsegurarOpcion("da-canal", d.canal);
  $("da-ingreso").value = d.ingreso;
  $("da-localidad").value = d.localidad;
  $("da-entregado").checked = d.entregado;
  $("da-sena").checked = d.sena;
  $("da-venta").checked = d.venta;
  $("da-obs").value = d.obs;
  $("da-estado-inicial").value = d.estadoInicial;
  caAsegurarOpcion("da-area", d.area);
  caAsegurarOpcion("da-vendedor", d.vendedor);
  $("da-sigue").value = d.sigue;
  $("da-soli").value = d.soli;
  caAsegurarOpcion("da-consulta", d.consulta);
  $("da-marca").value = d.marca;
  document
    .querySelectorAll("#form-da .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  $("da-resultados").hidden = true;
  daCalcularEstadoFinal();
  daActualizarModo();
  daRender();
}

function daActualizarModo() {
  const $ = (id) => document.getElementById(id);
  $("da-agregar").disabled = daOcupado || !!daSel;
  $("da-actualizar").disabled = daOcupado || !daSel;
  $("da-buscar").disabled = daOcupado;
  $("da-limpiar").disabled = daOcupado;
  $("da-estado-texto").textContent = daSel
    ? `Editando: ${daSel.nombre || "Sin nombre"} (${daSel.numero}). Tocá ACTUALIZAR para guardar los cambios.`
    : "";
}

function daLimpiar(conservarMensaje) {
  const $ = (id) => document.getElementById(id);
  daSel = null;
  document
    .querySelectorAll("#form-da input, #form-da select, #form-da textarea")
    .forEach((el) => {
      if (el.type === "checkbox") el.checked = false;
      else el.value = "";
      el.classList.remove("is-invalid");
    });
  $("da-ingreso").value = hoyISO();
  $("da-resultados").hidden = true;
  if (!conservarMensaje) $("da-mensaje").hidden = true;
  daCalcularEstadoFinal();
  daActualizarModo();
  daRender();
}

// ----- Buscar (en toda la base; los ajenos solo muestran el aviso) -----
function daBuscar() {
  const $ = (id) => document.getElementById(id);
  const msg = $("da-mensaje");
  const numero = soloDigitos($("da-numero").value);
  const nombre = numero ? "" : $("da-nombre").value.trim();
  if (!numero && !nombre) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Escribí un número o un nombre para buscar.",
    );
    return;
  }
  daOcupado = true;
  daActualizarModo();
  mostrarMensajeDoc(msg, "info", "Buscando...");
  llamarApiVentas("buscarDato", { numero: numero, nombre: nombre }, daUsuario)
    .then((res) => {
      daOcupado = false;
      daBusqueda = res.datos || [];
      msg.hidden = true;
      if (daBusqueda.length === 1) daCargarDato(daBusqueda[0]);
      else if (daBusqueda.length > 1) daMostrarOpciones(daBusqueda);
      if (res.avisos && res.avisos.length) {
        mostrarMensajeDoc(msg, "info", res.avisos[0]);
        res.avisos.slice(1).forEach((a) => {
          const linea = document.createElement("span");
          linea.className = "ca-aviso";
          linea.textContent = a;
          msg.appendChild(linea);
        });
      }
      daActualizarModo();
    })
    .catch((err) => {
      daOcupado = false;
      daActualizarModo();
      mostrarMensajeDoc(msg, "error", err.message);
    });
}

function daMostrarOpciones(lista) {
  const caja = document.getElementById("da-resultados");
  caja.innerHTML = `<p>Se encontraron ${lista.length} datos tuyos. Elegí cuál ver:</p>`;
  lista.forEach((d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ca-opcion";
    b.dataset.fila = d.fila;
    b.textContent = `${d.nombre || "Sin nombre"} · ${d.numero} · ${d.ingresoTexto} · ${d.estadoFinal || d.estadoInicial}`;
    caja.appendChild(b);
  });
  caja.hidden = false;
}

// ----- Agregar / Actualizar -----
function daAgregar(confirmarRepetido) {
  const msg = document.getElementById("da-mensaje");
  if (daSel) {
    mostrarMensajeDoc(msg, "error", "Completá NUMERO, CANAL y FECHA ING.");
    return;
  }
  if (!validarCampos(DA_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá NUMERO, CANAL y FECHA ING.");
    return;
  }
  const datos = Object.assign(daDatosForm(), {
    confirmarRepetido: confirmarRepetido,
  });
  daOcupado = true;
  daActualizarModo();
  mostrarMensajeDoc(msg, "info", "Guardando dato...");
  llamarApiVentas("agregarDato", datos, daUsuario)
    .then((res) => {
      daOcupado = false;
      if (res.requiereConfirmacion) {
        daActualizarModo();
        if (window.confirm(res.mensaje)) daAgregar(true);
        else mostrarMensajeDoc(msg, "info", "No se guardó el dato repetido.");
        return;
      }
      const extra = res.estadoInicial === "REPETIDO" ? " como REPETIDO" : "";
      mostrarMensajeDoc(
        msg,
        "ok",
        `Dato guardado${extra}: ${res.nombre || res.numero}`,
      );
      daLimpiar(true);
      return daCargar();
    })
    .catch((err) => {
      daOcupado = false;
      daActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

function daActualizar() {
  const msg = document.getElementById("da-mensaje");
  if (!daSel) return;
  if (!validarCampos(DA_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá NUMERO, CANAL y FECHA ING.");
    return;
  }
  const datos = Object.assign(daDatosForm(), {
    fila: daSel.fila,
    numeroOriginal: daSel.numero,
  });
  daOcupado = true;
  daActualizarModo();
  mostrarMensajeDoc(msg, "info", "Actualizando dato...");
  llamarApiVentas("actualizarDato", datos, daUsuario)
    .then((res) => {
      daOcupado = false;
      mostrarMensajeDoc(
        msg,
        "ok",
        `Dato actualizado: ${res.nombre || res.numero}`,
      );
      daLimpiar(true);
      return daCargar();
    })
    .catch((err) => {
      daOcupado = false;
      daActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo actualizar: " + err.message);
    });
}
