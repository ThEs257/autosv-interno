// ===== RECIBO CANCELATORIO =====
function renderReciboCancelatorio(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-recibo" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="rc-nombre">NOMBRE</label>
            <input type="text" id="rc-nombre" required>
          </div>
          <div class="doc-field">
            <label for="rc-dni">DNI</label>
            <input type="text" id="rc-dni" inputmode="numeric" required>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="rc-vehiculo">VEHÍCULO</label>
            <input type="text" id="rc-vehiculo" placeholder="Ej: FIAT CRONOS DRIVE 1.3 2024" required>
          </div>
          <div class="doc-field">
            <label for="rc-provincia">PROV</label>
            <input type="text" id="rc-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
          <div class="doc-field">
            <label for="rc-fecha">FECHA</label>
            <input type="date" id="rc-fecha" required>
          </div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-recibo">GENERAR<br>RECIBO</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>RECIBO</a>
        </div>

        <p class="doc-form-mensaje" id="rc-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--recibo" id="preview-recibo">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <p class="doc-lugar-fecha">${t("PROVINCIA")}, ${t("FECHA")}</p>

          <h2 class="doc-titulo">RECIBO CANCELATORIO.</h2>

          <p class="doc-parrafo">
            Recibí de ${t("ADJUDICADO")}&nbsp; DNI: ${t("DNI")} la suma
            <strong>TOTAL POR EL VEHÍCULO ${t("VEHICULO")}</strong>
          </p>

          <p class="doc-parrafo">
            EN CONCEPTO DE PAGO CANCELATORIO DE CUENTA CORRIENTE/CRÉDITO/VEHÍCULO MARCA
            <strong>${t("VEHICULO")}</strong>
          </p>

          <p class="doc-parrafo doc-parrafo--simple">
            Con este pago queda extinguida la deuda, no existiendo entre las partes ningún pago pendiente,
            reconociendo al presente documento plenos efectos liberatorios, sin reserva ni excepción, otorgando
            el presente recibo la más formal solemne carta de pago que en derecho sea menester.
          </p>

          <p class="doc-centro">SE FIRMAN DOS (2) COPIAS A UN SOLO EFECTO.</p>

          <div class="doc-firmas">
            <p>FIRMA…………………………</p>
            <p>ACLARACIÓN………………………………</p>
            <p>DNI…………………………</p>
          </div>
        </article>
      </div>
    </section>`;

  iniciarFormularioDoc(
    {
      formId: "form-recibo",
      hojaId: "preview-recibo",
      btnId: "btn-generar-recibo",
      msgId: "rc-mensaje",
      accion: "generarReciboCancelatorio",
      obligatorios: [
        "rc-nombre",
        "rc-dni",
        "rc-vehiculo",
        "rc-provincia",
        "rc-fecha",
      ],
      camposFecha: ["rc-fecha"],
      camposMiles: ["rc-dni"],
      obtenerDatos: datosReciboCancelatorio,
      nombrePdf: (d) =>
        `Recibo Cancelatorio - ${d.ADJUDICADO} - ${d.VEHICULO}.pdf`,
      tituloActividad: "Recibo Cancelatorio",
      descripcionActividad: (d) => `${d.ADJUDICADO} – ${d.VEHICULO}`,
    },
    usuario,
  );
}

function datosReciboCancelatorio() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("rc-fecha"));

  return {
    PROVINCIA: v("rc-provincia"),
    FECHA: fecha.dia ? `${fecha.dia} de ${fecha.mes} de ${fecha.anio}` : "", // opción B
    FECHA_NUM: fecha.texto, // DD/MM/AAAA para la planilla
    ADJUDICADO: v("rc-nombre"),
    DNI: formatoMiles(v("rc-dni")),
    VEHICULO: v("rc-vehiculo"),
  };
}
