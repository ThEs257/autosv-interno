// ===== VENTAS - CARGAR VENTA / SEÑA =====
const CA_URL_LISTAS =
  "https://drive.google.com/drive/folders/1AisB2fBtqp6RIvA3AoadY6NgUJGt5YlV";
const CA_OBLIGATORIOS = [
  "ca-soli",
  "ca-cliente",
  "ca-dni",
  "ca-tel1",
  "ca-localidad",
  "ca-ingreso",
  "ca-monto",
  "ca-estado",
  "ca-sup",
  "ca-vendedor",
];
const CA_MARCAS_DEFECTO = [
  "BAJAJ",
  "CHEVROLET",
  "CORVEN",
  "FIAT",
  "FORD",
  "GILERA",
  "HONDA",
  "MOTOMEL",
  "PEUGEOT",
  "RENAULT",
  "TOYOTA",
  "VOLKSWAGEN",
  "YAMAHA",
  "ZANELLA",
];

let caDatos = null;
let caVenta = null; // venta buscada y cargada en el formulario
let caUsuario = null;
let caOcupado = false;

function renderVentasCargar(usuario) {
  const main = document.getElementById("app-main");
  caDatos = null;
  caVenta = null;
  caUsuario = usuario;
  caOcupado = false;
  const admin = usuario.rol === "ADMLR" || usuario.rol === "ADMCT";

  const campo = (id, etiqueta, control) =>
    `<div class="doc-field ca-campo"><label for="${id}">${etiqueta}</label>${control}</div>`;
  const monto = (id) =>
    `<div class="doc-input-monto"><span>$</span><input type="text" id="${id}" inputmode="numeric"></div>`;
  const tel = (id, etiqueta) =>
    campo(
      id,
      etiqueta,
      `<input type="text" id="${id}" inputmode="numeric">
      <button type="button" class="doc-btn-icono ca-wsp" data-tel="${id}" title="Abrir WhatsApp">
        <img src="img/botones/boton-wsp.png" alt="WhatsApp"></button>`,
    );
  const siNo = (id, etiqueta) => `
    <div class="ca-sino">
      <label for="${id}">${etiqueta}</label>
      <select id="${id}"><option value=""></option><option value="SI">SI</option><option value="NO">NO</option></select>
    </div>`;
  const select = (id) =>
    `<select id="${id}"><option value="">Seleccionar...</option></select>`;

  main.innerHTML = `
    <section class="doc-form-section">
      <div class="ca-layout" id="form-ca">
        <div class="ca-botones">
          <button type="button" class="au-btn" id="ca-buscar" title="Buscar por N° de contrato o cliente">
            <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
          <button type="button" class="au-btn" id="ca-agregar" title="Agregar venta">
            <img src="img/botones/boton-agregar.png" alt="Agregar"></button>
          <button type="button" class="au-btn" id="ca-limpiar" title="Limpiar formulario">
            <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          ${
            admin
              ? `<button type="button" class="au-btn" id="ca-actualizar" title="Actualizar venta" disabled>
            <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>`
              : ""
          }
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">INFORMACIÓN CLIENTE</p>
          ${campo("ca-soli", "N° CONTRATO", `<input type="text" id="ca-soli" inputmode="numeric" autocomplete="off">`)}
          ${campo(
            "ca-cliente",
            "CLIENTE",
            `<input type="text" id="ca-cliente" list="ca-lista-clientes" autocomplete="off">
            <datalist id="ca-lista-clientes"></datalist>`,
          )}
          ${campo("ca-dni", "DOCUMENTO", `<input type="text" id="ca-dni" inputmode="numeric">`)}
          ${tel("ca-tel1", "TELEFONO 1")}
          ${tel("ca-tel2", "TELEFONO 2")}
          ${campo("ca-localidad", "LOCALIDAD", `<input type="text" id="ca-localidad">`)}
          ${campo("ca-ingreso", "INGRESO", `<input type="date" id="ca-ingreso">`)}
          ${campo("ca-monto", "MONTO", monto("ca-monto"))}
          ${campo("ca-gps", "GASTOS", monto("ca-gps"))}
          ${campo("ca-fdp", "FECHA DE PAGO", select("ca-fdp"))}
          ${campo("ca-modalidad", "MODALIDAD", select("ca-modalidad"))}
          ${campo("ca-obs", "OBSERVACIONES", `<textarea id="ca-obs" rows="3"></textarea>`)}
        </div>

        <div class="ca-col">
          <p class="ca-subtitulo">INFORMACIÓN VENTA</p>
          ${campo(
            "ca-estado",
            "ESTADO",
            `<select id="ca-estado">
            <option value="">Seleccionar...</option>
            <option value="PRESENTADA">PRESENTADA</option>
            <option value="SEÑADA">SEÑADA</option>
            <option value="ANULADA">ANULADA</option></select>`,
          )}
          ${campo("ca-sup", "SUPERVISOR", select("ca-sup"))}
          ${campo("ca-vendedor", "VENDEDOR", select("ca-vendedor"))}
          <div class="ca-sinos">
            ${siNo("ca-fir", "FIRMA")}
            ${siNo("ca-doc", "DNI")}
            ${siNo("ca-cta", "CTA")}
            ${siNo("ca-gpsadel", "GPS")}
          </div>

          <p class="ca-subtitulo">VEHÍCULO</p>
          ${campo("ca-marca", "MARCA", select("ca-marca"))}
          ${campo("ca-version", "VERSION", `<input type="text" id="ca-version">`)}
          ${campo("ca-mod", "MODELO", select("ca-mod"))}
          ${campo("ca-lista", "LISTA", select("ca-lista"))}
          ${campo("ca-precio", "PRECIO", monto("ca-precio"))}
          ${admin ? `<a href="${CA_URL_LISTAS}" target="_blank" rel="noopener" class="doc-btn ca-ver-lista">VER LISTA</a>` : ""}
        </div>
      </div>

      <p class="ca-estado-texto" id="ca-estado-texto"></p>
      <div class="ca-resultados" id="ca-resultados" hidden></div>
      <p class="doc-form-mensaje" id="ca-mensaje" hidden></p>
    </section>`;

  const $ = (id) => document.getElementById(id);

  // Formatos
  $("form-ca").addEventListener("input", (e) => {
    const el = e.target;
    el.classList.remove("is-invalid");
    if (["ca-soli", "ca-tel1", "ca-tel2"].includes(el.id))
      el.value = soloDigitos(el.value);
    if (["ca-dni", "ca-monto", "ca-gps", "ca-precio"].includes(el.id))
      el.value = formatoMiles(el.value);
  });
  $("form-ca").addEventListener("change", (e) =>
    e.target.classList.remove("is-invalid"),
  );

  // Al elegir el vendedor se precarga su equipo (editable)
  $("ca-vendedor").addEventListener("change", caPrecargarEquipo);

  document
    .querySelectorAll(".ca-wsp")
    .forEach((b) =>
      b.addEventListener("click", () => caAbrirWhatsapp(b.dataset.tel)),
    );

  $("ca-buscar").addEventListener("click", () => caBuscar(""));
  $("ca-agregar").addEventListener("click", caAgregar);
  $("ca-limpiar").addEventListener("click", () => caLimpiar(false));
  if ($("ca-actualizar"))
    $("ca-actualizar").addEventListener("click", caActualizar);

  // Elegir entre varias ventas del mismo cliente
  $("ca-resultados").addEventListener("click", (e) => {
    const b = e.target.closest("[data-soli]");
    if (b) caBuscar(b.dataset.soli);
  });

  caCargarDatos();
}

// ----- Datos para los desplegables -----
function caCargarDatos() {
  const msg = document.getElementById("ca-mensaje");
  mostrarMensajeDoc(msg, "info", "Cargando datos...");
  return llamarApiVentas("datosCargar", {}, caUsuario)
    .then((res) => {
      caDatos = res;
      const l = res.listas || {};
      const hoy = new Date().getFullYear();
      const modelos =
        l.mod && l.mod.length
          ? l.mod
          : ["0 KM"].concat(
              Array.from({ length: hoy - 2012 }, (_, i) => String(hoy - i)),
            );

      caOpciones("ca-fdp", l.fdp || []);
      caOpciones("ca-modalidad", l.modalidad || []);
      caOpciones(
        "ca-marca",
        l.marca && l.marca.length ? l.marca : CA_MARCAS_DEFECTO,
      );
      caOpciones("ca-mod", modelos);
      caOpciones("ca-lista", l.lista && l.lista.length ? l.lista : MESES);
      caOpciones("ca-sup", res.equipos || []);
      caLlenarVendedores();

      const lista = document.getElementById("ca-lista-clientes");
      lista.innerHTML = "";
      (res.clientes || []).forEach((c) => {
        const op = document.createElement("option");
        op.value = c;
        lista.appendChild(op);
      });

      msg.hidden = true;
      caLimpiar(false);
    })
    .catch((err) =>
      mostrarMensajeDoc(
        msg,
        "error",
        "No se pudieron cargar los datos: " + err.message,
      ),
    );
}

function caOpciones(id, valores) {
  const sel = document.getElementById(id);
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  valores.forEach((v) => sel.appendChild(new Option(v, v)));
}

function caLlenarVendedores() {
  const sel = document.getElementById("ca-vendedor");
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  const ordenados = (caDatos.vendedores || [])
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
}

// Si el valor no está en el desplegable (ej. equipo o vendedor viejo), lo agrega para poder mostrarlo
function caAsegurarOpcion(id, valor) {
  const sel = document.getElementById(id);
  if (!valor) {
    sel.value = "";
    return;
  }
  const clave = eqClave(valor);
  let op = [...sel.options].find((o) => o.value && eqClave(o.value) === clave);
  if (!op) {
    op = new Option(valor, valor);
    sel.appendChild(op);
  }
  sel.value = op.value;
}

function caPrecargarEquipo() {
  const sup = document.getElementById("ca-sup");
  if (sup.disabled || !caDatos) return;
  const nombre = document.getElementById("ca-vendedor").value;
  const v = (caDatos.vendedores || []).find(
    (x) => eqClave(x.nombre) === eqClave(nombre),
  );
  if (v && [...sup.options].some((o) => o.value === v.equipo))
    sup.value = v.equipo;
}

// ----- Formulario -----
function caDatosForm() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    soli: soloDigitos(v("ca-soli")),
    cliente: v("ca-cliente").replace(/\s+/g, " "),
    dni: soloDigitos(v("ca-dni")),
    tel1: soloDigitos(v("ca-tel1")),
    tel2: soloDigitos(v("ca-tel2")),
    localidad: v("ca-localidad"),
    ingreso: v("ca-ingreso"),
    monto: soloDigitos(v("ca-monto")),
    gps: soloDigitos(v("ca-gps")),
    fdp: v("ca-fdp"),
    modalidad: v("ca-modalidad"),
    obs: v("ca-obs"),
    estado: v("ca-estado"),
    sup: v("ca-sup"),
    vendedor: v("ca-vendedor"),
    fir: v("ca-fir"),
    doc: v("ca-doc"),
    cta: v("ca-cta"),
    gpsAdel: v("ca-gpsadel"),
    marca: v("ca-marca"),
    version: v("ca-version"),
    mod: v("ca-mod"),
    lista: v("ca-lista"),
    precio: soloDigitos(v("ca-precio")),
  };
}

function caCargarVenta(v) {
  const $ = (id) => document.getElementById(id);
  caVenta = v;
  $("ca-soli").value = v.soli;
  $("ca-cliente").value = v.cliente;
  $("ca-dni").value = formatoMiles(v.dni);
  $("ca-tel1").value = v.tel1;
  $("ca-tel2").value = v.tel2;
  $("ca-localidad").value = v.localidad;
  $("ca-ingreso").value = v.ingreso;
  $("ca-monto").value = v.monto ? formatoMiles(String(v.monto)) : "";
  $("ca-gps").value = v.gps ? formatoMiles(String(v.gps)) : "";
  caAsegurarOpcion("ca-fdp", v.fdp);
  caAsegurarOpcion("ca-modalidad", v.modalidad);
  $("ca-obs").value = v.obs;
  caAsegurarOpcion("ca-estado", v.estado);
  if (!$("ca-sup").disabled) caAsegurarOpcion("ca-sup", v.sup);
  caAsegurarOpcion("ca-vendedor", v.vendedor);
  $("ca-fir").value = v.fir;
  $("ca-doc").value = v.doc;
  $("ca-cta").value = v.cta;
  $("ca-gpsadel").value = v.gpsAdel;
  caAsegurarOpcion("ca-marca", v.marca);
  $("ca-version").value = v.version;
  caAsegurarOpcion("ca-mod", v.mod);
  caAsegurarOpcion("ca-lista", v.lista);
  $("ca-precio").value = v.precio ? formatoMiles(String(v.precio)) : "";
  document
    .querySelectorAll("#form-ca .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  $("ca-resultados").hidden = true;
  caActualizarModo();
}

function caActualizarModo() {
  const $ = (id) => document.getElementById(id);
  const admin = !!(caDatos && caDatos.puedeActualizar);
  const soloLectura = !!caVenta && !admin;

  // Supervisores y gerente: venta buscada en solo lectura (pueden seguir buscando)
  document
    .querySelectorAll("#form-ca input, #form-ca select, #form-ca textarea")
    .forEach((el) => {
      if (el.id === "ca-soli" || el.id === "ca-cliente") return;
      el.disabled = soloLectura;
    });
  // Equipo fijo según el rol
  if (caDatos && caDatos.equipoFijo) {
    caAsegurarOpcion("ca-sup", caDatos.equipoFijo);
    $("ca-sup").disabled = true;
  }

  $("ca-agregar").disabled = caOcupado || !!caVenta;
  $("ca-buscar").disabled = caOcupado;
  $("ca-limpiar").disabled = caOcupado;
  if ($("ca-actualizar")) $("ca-actualizar").disabled = caOcupado || !caVenta;

  $("ca-estado-texto").textContent = caVenta
    ? `Venta SOLI ${caVenta.soli} – ${caVenta.cliente}${soloLectura ? " (solo lectura)" : ". Tocá ACTUALIZAR para guardar cambios."}`
    : "";
}

function caLimpiar(conservarMensaje) {
  const $ = (id) => document.getElementById(id);
  caVenta = null;
  document
    .querySelectorAll("#form-ca input, #form-ca select, #form-ca textarea")
    .forEach((el) => {
      el.value = "";
      el.classList.remove("is-invalid");
    });
  $("ca-ingreso").value = hoyISO();
  $("ca-estado").value = "PRESENTADA";
  $("ca-resultados").hidden = true;
  if (!conservarMensaje) $("ca-mensaje").hidden = true;
  caActualizarModo();
}

// ----- Buscar -----
function caBuscar(soliElegida) {
  const $ = (id) => document.getElementById(id);
  const msg = $("ca-mensaje");
  const soli = soliElegida || soloDigitos($("ca-soli").value);
  const cliente = soliElegida ? "" : $("ca-cliente").value.trim();
  if (!soli && !cliente) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Escribí un N° de contrato o un cliente para buscar.",
    );
    return;
  }
  caOcupado = true;
  caActualizarModo();
  mostrarMensajeDoc(msg, "info", "Buscando...");
  llamarApiVentas(
    "buscarVenta",
    { soli: soli, cliente: soli ? "" : cliente },
    caUsuario,
  )
    .then((res) => {
      caOcupado = false;
      if (res.opciones) {
        msg.hidden = true;
        caMostrarOpciones(res.opciones);
        caActualizarModo();
        return;
      }
      msg.hidden = true;
      caCargarVenta(res.venta);
    })
    .catch((err) => {
      caOcupado = false;
      caActualizarModo();
      mostrarMensajeDoc(msg, "error", err.message);
    });
}

function caMostrarOpciones(opciones) {
  const caja = document.getElementById("ca-resultados");
  caja.innerHTML = `<p>Este cliente tiene ${opciones.length} ventas. Elegí cuál ver:</p>`;
  opciones.forEach((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ca-opcion";
    b.dataset.soli = o.soli;
    b.textContent = `SOLI ${o.soli} · ${o.cliente} · ${o.ingresoTexto} · ${o.vendedor} · ${o.estado}`;
    caja.appendChild(b);
  });
  caja.hidden = false;
}

// ----- Agregar / Actualizar -----
function caAgregar() {
  const msg = document.getElementById("ca-mensaje");
  if (caVenta) {
    mostrarMensajeDoc(
      msg,
      "info",
      `Hay una venta cargada (SOLI ${caVenta.soli}). Tocá LIMPIAR para cargar una nueva.`,
    );
    return;
  }
  if (!validarCampos(CA_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }
  caGuardar("agregarVenta", caDatosForm());
}

function caActualizar() {
  const msg = document.getElementById("ca-mensaje");
  if (!caVenta) return;
  if (!validarCampos(CA_OBLIGATORIOS)) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }
  caGuardar(
    "actualizarVenta",
    Object.assign(caDatosForm(), { soliOriginal: caVenta.soli }),
  );
}

function caGuardar(accion, datos) {
  const msg = document.getElementById("ca-mensaje");
  const esAlta = accion === "agregarVenta";
  caOcupado = true;
  caActualizarModo();
  mostrarMensajeDoc(
    msg,
    "info",
    esAlta ? "Guardando venta..." : "Actualizando venta...",
  );

  llamarApiVentas(accion, datos, caUsuario)
    .then((res) => {
      caOcupado = false;
      const titulo = !esAlta
        ? "Venta actualizada"
        : res.estado === "SEÑADA"
          ? "Seña cargada"
          : "Venta cargada";
      mostrarMensajeDoc(
        msg,
        "ok",
        `${titulo}: SOLI ${res.soli} – ${res.cliente}`,
      );
      caMostrarAvisos(res.avisos);
      registrarActividad(
        "VENTAS",
        titulo,
        `SOLI ${res.soli} – ${res.cliente} – ${res.vendedor}`,
        caUsuario.nombre,
      ).catch(() => {});

      // Suma el cliente a la lista de búsqueda
      const lista = document.getElementById("ca-lista-clientes");
      if (
        ![...lista.options].some(
          (o) => eqClave(o.value) === eqClave(res.cliente),
        )
      ) {
        const op = document.createElement("option");
        op.value = res.cliente;
        lista.appendChild(op);
      }

      if (esAlta) {
        caLimpiar(true);
      } else {
        caVenta = Object.assign({}, caVenta, datos, { soli: res.soli });
        caActualizarModo();
      }
    })
    .catch((err) => {
      caOcupado = false;
      caActualizarModo();
      mostrarMensajeDoc(msg, "error", "No se pudo guardar: " + err.message);
    });
}

function caMostrarAvisos(avisos) {
  if (!avisos || !avisos.length) return;
  const msg = document.getElementById("ca-mensaje");
  avisos.forEach((a) => {
    const linea = document.createElement("span");
    linea.className = "ca-aviso";
    linea.textContent = "⚠ " + a;
    msg.appendChild(linea);
  });
}

// ----- WhatsApp -----
function caAbrirWhatsapp(idTel) {
  let n = soloDigitos(document.getElementById(idTel).value).replace(/^0+/, "");
  if (!n) {
    mostrarMensajeDoc(
      document.getElementById("ca-mensaje"),
      "error",
      "Ese teléfono está vacío.",
    );
    return;
  }
  if (!n.startsWith("54")) n = "549" + n;
  window.open(`https://wa.me/${n}`, "_blank", "noopener");
}
