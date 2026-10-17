// ===== NOTA DE EXTRAVÍO =====
let contadorRecibos = 0;

function renderNotaExtravio(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");
  contadorRecibos = 0;

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-nota" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ne-provincia">PROV</label>
            <input type="text" id="ne-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
          <div class="doc-field">
            <label for="ne-fecha">FECHA</label>
            <input type="date" id="ne-fecha" required>
          </div>
          <div class="doc-field">
            <label for="ne-soli">SOLI</label>
            <input type="text" id="ne-soli" inputmode="numeric" required>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ne-nombre">NOMBRE</label>
            <input type="text" id="ne-nombre" required>
          </div>
          <div class="doc-field">
            <label for="ne-dni">DNI</label>
            <input type="text" id="ne-dni" inputmode="numeric" required>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ne-adm">ADM</label>
            <input type="text" id="ne-adm" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">RECIBOS</p>
        <div id="ne-recibos" class="doc-recibos-lista"></div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-nota">GENERAR<br>NOTA</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>NOTA</a>
        </div>

        <p class="doc-form-mensaje" id="ne-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--nota" id="preview-nota">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <p class="doc-lugar-fecha">${t("provincia")}, ${t("fecha")}</p>

          <h2 class="doc-titulo">NOTA DE EXTRAVÍO DE RECIBO</h2>

          <p class="doc-parrafo">POR LA PRESENTE DEJAMOS ASENTADO EL EXTRAVÍO DE LOS&nbsp; SIGUIENTES RECIBOS:</p>

          <p class="doc-parrafo doc-recibos-texto">${t("recibos")}</p>

          <p class="doc-parrafo">
            LOS CUALES FUERON EXTRAVIADOS POR EL CLIENTE ${t("cliente")}, DNI:${t("dni")}, CONTRATO N° ${t("soli")}
          </p>

          <p class="doc-parrafo doc-parrafo--espacio">
            PRIMERO: LA EMPRESA TIENE LA CONSIDERACIÓN DE RECONOCER DICHOS RECIBOS EXTRAVIADOS SOLAMENTE PARA EL
            TRÁMITE DE PROPUESTA ECONÓMICA, NO ASÍ PARA EL REEMBOLSO DE LOS MISMO.
          </p>

          <p class="doc-parrafo doc-parrafo--espacio">
            Finalmente, el Sr/a. ${t("cliente")},&nbsp; acepta de conformidad la propuesta realizada por AUTOSV MULTIMARCAS
          </p>

          <p class="doc-parrafo doc-parrafo--espacio">
            En prueba de conformidad, firman dos (2) ejemplares del mismo tenor y a un solo efecto.
          </p>

          <div class="doc-firmas doc-firmas--doble doc-firmas--centradas doc-firmas--nota">
            <div>
              <p>___________________________</p>
              <p>${t("cliente")}</p>
              <p>${t("dni")}</p>
            </div>
            <div>
              <p>____________________________</p>
              <p>${t("administracion")}</p>
              <p>Administrativo AUTOSV</p>
            </div>
          </div>
        </article>
      </div>
    </section>`;

  // ADM precargado con el usuario logueado (editable)
  document.getElementById("ne-adm").value = usuario.nombre || "";

  // Primera fila de recibos (no se puede quitar)
  const contenedor = document.getElementById("ne-recibos");
  contenedor.appendChild(crearFilaRecibo(true));

  // Botones + / - de cada fila
  contenedor.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton) return;
    const fila = boton.closest(".doc-recibo-fila");
    if (boton.dataset.accion === "agregar") {
      fila.after(crearFilaRecibo(false));
    } else {
      fila.remove();
    }
    // Actualiza la vista previa
    document.getElementById("form-nota").dispatchEvent(new Event("input"));
  });

  // Formato de CTA (solo números) y MONTO (puntos de miles) mientras se escribe
  contenedor.addEventListener("input", (e) => {
    if (e.target.classList.contains("ne-cta"))
      e.target.value = soloDigitos(e.target.value);
    if (e.target.classList.contains("ne-monto"))
      e.target.value = formatoMiles(e.target.value);
  });

  iniciarFormularioDoc(
    {
      formId: "form-nota",
      hojaId: "preview-nota",
      btnId: "btn-generar-nota",
      msgId: "ne-mensaje",
      accion: "generarNotaExtravio",
      // Fijos + todos los campos de las filas de recibos que haya en ese momento
      obligatorios: () => [
        "ne-provincia",
        "ne-fecha",
        "ne-soli",
        "ne-nombre",
        "ne-dni",
        "ne-adm",
        ...[...document.querySelectorAll("#ne-recibos input")].map(
          (el) => el.id,
        ),
      ],
      camposFecha: ["ne-fecha"],
      camposMiles: ["ne-dni"],
      camposNumericos: ["ne-soli"],
      obtenerDatos: datosNotaExtravio,
      nombrePdf: (d) => `Nota de Extravío N° ${d.soli} - ${d.cliente}.pdf`,
      tituloActividad: "Nota de Extravío",
      descripcionActividad: (d) =>
        `N° ${d.soli} – ${d.cliente} – ${d.RECIBOS_LISTA.length} recibo${d.RECIBOS_LISTA.length > 1 ? "s" : ""}`,
    },
    usuario,
  );
}

// Crea una fila de recibo: CTA / FECHA / MONTO + botones
function crearFilaRecibo(esPrimera) {
  contadorRecibos++;
  const n = contadorRecibos;
  const fila = document.createElement("div");
  fila.className = "doc-form-row doc-recibo-fila";
  fila.innerHTML = `
    <div class="doc-field doc-field--cta">
      <label for="ne-cta-${n}">CTA</label>
      <input type="text" id="ne-cta-${n}" class="ne-cta" inputmode="numeric" required>
    </div>
    <div class="doc-field">
      <label for="ne-fecha-cta-${n}">FECHA</label>
      <input type="date" id="ne-fecha-cta-${n}" class="ne-fecha-cta" required>
    </div>
    <div class="doc-field">
      <label for="ne-monto-${n}">MONTO</label>
      <div class="doc-input-monto">
        <span>$</span>
        <input type="text" id="ne-monto-${n}" class="ne-monto" inputmode="numeric" required>
      </div>
    </div>
    <div class="doc-recibo-botones">
      <button type="button" class="doc-btn-icono" data-accion="agregar" title="Agregar recibo">
        <img src="img/botones/boton-agregar.png" alt="Agregar recibo">
      </button>
      ${
        esPrimera
          ? ""
          : `<button type="button" class="doc-btn-icono" data-accion="quitar" title="Quitar recibo">
               <img src="img/botones/boton-menos.png" alt="Quitar recibo">
             </button>`
      }
    </div>`;
  return fila;
}

function datosNotaExtravio() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("ne-fecha"));

  // Un renglón por cada fila completa
  const lineas = [...document.querySelectorAll("#ne-recibos .doc-recibo-fila")]
    .map((fila) => {
      const cta = soloDigitos(fila.querySelector(".ne-cta").value);
      const fechaCta = partesFecha(
        fila.querySelector(".ne-fecha-cta").value,
      ).texto;
      const monto = formatoMiles(fila.querySelector(".ne-monto").value);
      if (!cta || !fechaCta || !monto) return "";
      return `CORRESPONDIENTE A CTA N° ${cta} DEL DÍA ${fechaCta} POR UN MONTO DE $${monto}.`;
    })
    .filter(Boolean);

  return {
    provincia: v("ne-provincia"),
    fecha: fecha.dia ? `${fecha.dia} de ${fecha.mes} de ${fecha.anio}` : "", // opción B
    FECHA_NUM: fecha.texto, // DD/MM/AAAA para la planilla
    cliente: v("ne-nombre"),
    dni: formatoMiles(v("ne-dni")),
    soli: soloDigitos(v("ne-soli")),
    administracion: v("ne-adm"),
    recibos: lineas.join("\n"), // vista previa y planilla (un renglón por recibo)
    RECIBOS_LISTA: lineas, // para que el script arme un párrafo por recibo en el PDF
  };
}
