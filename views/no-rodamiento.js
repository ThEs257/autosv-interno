// ===== CONSTANCIA DE NO RODAMIENTO =====
function renderNoRodamiento(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-no-rodamiento" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="nr-nombre">NOMBRE</label>
            <input type="text" id="nr-nombre" required>
          </div>
          <div class="doc-field">
            <label for="nr-dni">DNI</label>
            <input type="text" id="nr-dni" inputmode="numeric" required>
          </div>
          <div class="doc-field">
            <label for="nr-fecha">FECHA</label>
            <input type="date" id="nr-fecha" required>
          </div>
          <div class="doc-field">
            <label for="nr-provincia">PROV</label>
            <input type="text" id="nr-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="nr-marca">MARCA</label>
            <input type="text" id="nr-marca" required>
          </div>
          <div class="doc-field">
            <label for="nr-modelo">MODELO</label>
            <input type="text" id="nr-modelo" required>
          </div>
          <div class="doc-field">
            <label for="nr-dominio">DOMINIO</label>
            <input type="text" id="nr-dominio" placeholder="Vacío = SIN DOMINIO">
          </div>
          <div class="doc-field">
            <label for="nr-color">COLOR</label>
            <input type="text" id="nr-color" required>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="nr-motor">MOTOR</label>
            <input type="text" id="nr-motor" required>
          </div>
          <div class="doc-field">
            <label for="nr-chasis">CHASIS</label>
            <input type="text" id="nr-chasis" required>
          </div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-no-rodamiento">GENERAR<br>CONSTANCIA</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>CONSTANCIA</a>
        </div>

        <p class="doc-form-mensaje" id="nr-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--no-rodamiento" id="preview-no-rodamiento">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <p class="doc-lugar-fecha">${t("provincia")}, ${t("dias")} de ${t("mes")} del&nbsp; ${t("anio")}</p>

          <h2 class="doc-titulo">CONSTANCIA DE NO-RODAMIENTO</h2>

          <p class="doc-parrafo">
            Por la presente se hace constar que al SR/A ${t("cliente")}, D.N.I: ${t("dni")}, adquiere la siguiente unidad
          </p>

          <div class="doc-datos">
            <p><strong>MARCA:</strong> ${t("marca")}</p>
            <p><strong>MODELO:</strong> ${t("modelo")}</p>
            <p><strong>MOTOR:</strong> ${t("motor")}</p>
            <p><strong>CHASIS:</strong> ${t("chasis")}</p>
            <p><strong>DOMINIO:</strong> ${t("dominio")}</p>
            <p><strong>COLOR:</strong> ${t("color")}</p>
          </div>

          <p class="doc-parrafo">La cual se encuentra en el concesionario SIN RODAR.</p>

          <p class="doc-parrafo">
            Se extiende la presente a pedido de los interesados y/a los efectos que hubiere lugar, en la ciudad de
            ${t("ciudad")} capital de la provincia de ${t("provincia")}, a los ${t("dias")} días del mes de
            ${t("mes")} del año ${t("anio")}.
          </p>
        </article>
      </div>
    </section>`;

  iniciarFormularioDoc(
    {
      formId: "form-no-rodamiento",
      hojaId: "preview-no-rodamiento",
      btnId: "btn-generar-no-rodamiento",
      msgId: "nr-mensaje",
      accion: "generarNoRodamiento",
      obligatorios: [
        "nr-nombre",
        "nr-dni",
        "nr-fecha",
        "nr-provincia",
        "nr-marca",
        "nr-modelo",
        "nr-color",
        "nr-motor",
        "nr-chasis",
      ],
      camposFecha: ["nr-fecha"],
      camposMiles: ["nr-dni"],
      obtenerDatos: datosNoRodamiento,
      nombrePdf: (d) =>
        `Constancia No Rodamiento - ${d.cliente} - ${d.marca} ${d.modelo}.pdf`,
      tituloActividad: "Constancia No Rodamiento",
      descripcionActividad: (d) => `${d.cliente} – ${d.marca} ${d.modelo}`,
    },
    usuario,
  );
}

function datosNoRodamiento() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("nr-fecha"));
  const provincia = v("nr-provincia");

  return {
    cliente: v("nr-nombre"),
    dni: formatoMiles(v("nr-dni")),
    FECHA_NUM: fecha.texto, // DD/MM/AAAA para la planilla
    dias: fecha.dia,
    mes: fecha.mes,
    anio: fecha.anio,
    provincia: provincia,
    ciudad: provincia, // la ciudad toma el valor de la provincia
    marca: v("nr-marca"),
    modelo: v("nr-modelo"),
    dominio: v("nr-dominio") || "SIN DOMINIO",
    color: v("nr-color"),
    motor: v("nr-motor"),
    chasis: v("nr-chasis"),
  };
}
