// ===== AUTORIZACIÓN DE RETIRO =====
function renderAutorizacionRetiro(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-retiro" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ar-localidad">LOCALIDAD</label>
            <input type="text" id="ar-localidad" required>
          </div>
          <div class="doc-field">
            <label for="ar-provincia">PROV</label>
            <input type="text" id="ar-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
          <div class="doc-field">
            <label for="ar-fecha">FECHA</label>
            <input type="date" id="ar-fecha" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">TITULAR</p>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ar-titular">NOMBRE</label>
            <input type="text" id="ar-titular" required>
          </div>
          <div class="doc-field">
            <label for="ar-dni-titular">DNI</label>
            <input type="text" id="ar-dni-titular" inputmode="numeric" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">AUTORIZADO</p>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ar-autorizado">NOMBRE</label>
            <input type="text" id="ar-autorizado" required>
          </div>
          <div class="doc-field">
            <label for="ar-dni-autorizado">DNI</label>
            <input type="text" id="ar-dni-autorizado" inputmode="numeric" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">VEHÍCULO</p>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ar-marca">MARCA</label>
            <input type="text" id="ar-marca" required>
          </div>
          <div class="doc-field">
            <label for="ar-modelo">MODELO</label>
            <input type="text" id="ar-modelo" required>
          </div>
          <div class="doc-field">
            <label for="ar-dominio">DOMINIO</label>
            <input type="text" id="ar-dominio" placeholder="Vacío = SIN DOMINIO">
          </div>
          <div class="doc-field">
            <label for="ar-color">COLOR</label>
            <input type="text" id="ar-color" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ar-motor">MOTOR</label>
            <input type="text" id="ar-motor" required>
          </div>
          <div class="doc-field">
            <label for="ar-chasis">CHASIS</label>
            <input type="text" id="ar-chasis" required>
          </div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-retiro">GENERAR<br>AUTORIZACIÓN</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>AUTORIZACIÓN</a>
        </div>

        <p class="doc-form-mensaje" id="ar-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--retiro" id="preview-retiro">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <p class="doc-lugar-fecha">
            ${t("localidad")}, Provincia de ${t("provincia")}, ${t("dia")} de ${t("mes")} del ${t("anio")}.
          </p>

          <h2 class="doc-titulo">AUTORIZACIÓN PARA RETIRO DE VEHÍCULO</h2>

          <p class="doc-parrafo">A la empresa AutoSV:</p>

          <p class="doc-parrafo doc-sangria">
            Por medio de la presente, yo, <strong>${t("titular")}</strong>, DNI N° <strong>${t("dnititular")}</strong>,
            en carácter de titular, autorizo expresamente a <strong>${t("autorizado")}</strong> , DNI N°
            <strong>${t("dniautorizado")}</strong>, a retirar en mi nombre el siguiente vehículo:
          </p>

          <ul class="doc-lista">
            <li><strong>Marca</strong>: ${t("marca")}</li>
            <li><strong>Modelo</strong>: ${t("modelo")}</li>
            <li><strong>Dominio</strong>: ${t("dominio")}</li>
            <li><strong>Color</strong>: ${t("color")}</li>
            <li><strong>N° de Motor</strong>: ${t("motor")}</li>
            <li><strong>N° de Chasis</strong>: ${t("chasis")}</li>
          </ul>

          <p class="doc-parrafo">
            La persona autorizada queda facultada para realizar el retiro del vehículo mencionado, firmar la
            documentación correspondiente y recibir toda la información relacionada con la entrega del mismo.
          </p>
          <p class="doc-parrafo">Asimismo, dejo constancia de que asumo total responsabilidad por la presente autorización.</p>
          <p class="doc-parrafo">Sin otro particular, saludo atentamente.</p>

          <div class="doc-firmas doc-firmas--doble">
            <div>
              <p>Firma Titular_______________</p>
              <p>Aclaración________________</p>
              <p>Documento_______________</p>
            </div>
            <div class="doc-firmas-derecha">
              <p>Firma Autorizado___________</p>
              <p>Aclaración________________</p>
              <p>Documento_______________</p>
            </div>
          </div>
        </article>
      </div>
    </section>`;

  iniciarFormularioDoc(
    {
      formId: "form-retiro",
      hojaId: "preview-retiro",
      btnId: "btn-generar-retiro",
      msgId: "ar-mensaje",
      accion: "generarAutorizacionRetiro",
      obligatorios: [
        "ar-localidad",
        "ar-provincia",
        "ar-fecha",
        "ar-titular",
        "ar-dni-titular",
        "ar-autorizado",
        "ar-dni-autorizado",
        "ar-marca",
        "ar-modelo",
        "ar-color",
        "ar-motor",
        "ar-chasis",
      ],
      camposFecha: ["ar-fecha"],
      camposMiles: ["ar-dni-titular", "ar-dni-autorizado"],
      obtenerDatos: datosAutorizacionRetiro,
      nombrePdf: (d) =>
        `Autorización Retiro - ${d.titular} - ${d.marca} ${d.modelo}.pdf`,
      tituloActividad: "Autorización de Retiro",
      descripcionActividad: (d) =>
        `${d.titular} autoriza a ${d.autorizado} – ${d.marca} ${d.modelo}`,
    },
    usuario,
  );
}

function datosAutorizacionRetiro() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("ar-fecha"));

  return {
    localidad: v("ar-localidad"),
    provincia: v("ar-provincia"),
    FECHA_NUM: fecha.texto, // DD/MM/AAAA para la planilla
    dia: fecha.dia,
    mes: fecha.mes,
    anio: fecha.anio,
    titular: v("ar-titular"),
    dnititular: formatoMiles(v("ar-dni-titular")),
    autorizado: v("ar-autorizado"),
    dniautorizado: formatoMiles(v("ar-dni-autorizado")),
    marca: v("ar-marca"),
    modelo: v("ar-modelo"),
    dominio: v("ar-dominio") || "SIN DOMINIO",
    color: v("ar-color"),
    motor: v("ar-motor"),
    chasis: v("ar-chasis"),
  };
}
