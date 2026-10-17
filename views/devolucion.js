// ===== ACUERDO DE DEVOLUCIÓN =====
const CARPETA_PDFS_DEVOLUCION =
  "https://drive.google.com/drive/folders/1z-E1NhxCzsm8MnK8w2_NM2nw4_I8zTVD";

const TIPOS_DEVOLUCION = [
  "CUOTA DE SUSCRIPCIÓN Y GASTOS ADMINISTRATIVOS ABONADOS",
  "CUOTAS ABONADAS CANCELADAS EN SU TOTALIDAD",
];

// Crea la "etiqueta" de la vista previa que después se reemplaza en vivo
function etiquetaDoc(tag) {
  return `<span class="doc-tag" data-tag="${tag}">{{${tag}}}</span>`;
}

function renderDevolucion(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  const opcionesTipo = TIPOS_DEVOLUCION.map(
    (op) => `<option value="${op}">${op}</option>`,
  ).join("");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-devolucion" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="dev-nombre">NOMBRE</label>
            <input type="text" id="dev-nombre" required>
          </div>
          <div class="doc-field">
            <label for="dev-soli">SOLICITUD</label>
            <input type="text" id="dev-soli" inputmode="numeric" required>
          </div>
          <div class="doc-field doc-field--check">
            <label for="dev-capital">CAPITAL</label>
            <input type="checkbox" id="dev-capital">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="dev-dni">DNI</label>
            <input type="text" id="dev-dni" inputmode="numeric" required>
          </div>
          <div class="doc-field">
            <label for="dev-fecha">FECHA</label>
            <input type="date" id="dev-fecha" required>
          </div>
          <div class="doc-field">
            <label for="dev-localidad">LOC</label>
            <input type="text" id="dev-localidad" required>
          </div>
          <div class="doc-field">
            <label for="dev-provincia">PROV</label>
            <input type="text" id="dev-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field">
            <label for="dev-monto">MONTO</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="dev-monto" inputmode="numeric" required>
            </div>
          </div>
          <div class="doc-field doc-field--grow">
            <label for="dev-tipo">TIPO</label>
            <select id="dev-tipo" required>
              <option value="">Seleccionar tipo de devolución...</option>
              ${opcionesTipo}
            </select>
          </div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-devolucion">GENERAR<br>ACUERDO</button>
          <a href="${CARPETA_PDFS_DEVOLUCION}" target="_blank" rel="noopener" class="doc-btn">VER<br>ACUERDO</a>
        </div>

        <p class="doc-form-mensaje" id="dev-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja" id="preview-devolucion">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <h2 class="doc-titulo">ACUERDO DE DEVOLUCIÓN</h2>

          <p class="doc-parrafo">
            En la ciudad de ${t("LOCALIDAD")}, ${t("Capital")} de la Provincia de ${t("PROVINCIA")}, República Argentina,
            a los ${t("DIA")} días del mes de ${t("MES")} del año ${t("ANIO")} en las oficinas de AutoSV, en concordancia
            con la Ley Nacional Nº 24.240, Ley de Defensa del Consumidor, modificada por Ley Nº 26.361, y de acuerdo con
            la solicitud de baja del contrato de suscripción N° ${t("SOLI")} realizado por el cliente
            “<strong>${t("CLIENTE")}&nbsp; DNI: ${t("DNI")}”</strong>, se establece que, luego de algunas consideraciones,
            la empresa AutoSV.<strong>,</strong> “Sin reconocer hechos ni derechos y al solo efecto conciliatorio, ofrece al
            <strong>SR/A ${t("CLIENTE")}</strong> la siguiente propuesta de acuerdo conciliatorio: <strong>A.-</strong>
            Que se le ofrece al <strong>SR/A ${t("CLIENTE")} en concepto de $${t("MONTON")} (PESOS ${t("MONTOL")})
            en concepto de ${t("TIPO_DEV")}.</strong>
          </p>

          <p class="doc-parrafo">
            Sírvase el presente instrumento como formal recibo de lo entregado y comprobante para solicitar el archivo de
            todas las actuaciones en el Organismo Provincial de Defensa del Consumidor, por llegar a un acuerdo en la
            conciliación. <strong>Asimismo, EL CLIENTE ENTREGA EN ESTE MISMO ACTO TODA LA DOCUMENTACIÓN ORIGINAL QUE
            VINCULE LA OPERACIÓN ANULADA. TAMBIÉN SE RESPONSABILIZA CIVIL Y PENALMENTE DE CUALQUIER TIPO DE DIFAMACIÓN,
            CALUMNIAS E INJURIAS A TRAVÉS DE MEDIOS MASIVOS DE COMUNICACIÓN COMO ASÍ TAMBIÉN LAS DISTINTAS REDES
            SOCIALES.</strong> Finalmente, al Sr/a <strong>${t("CLIENTE")}</strong> acepta de conformidad la propuesta
            realizada por <strong><u>AUTOSV MULTIMARCAS</u></strong>, y manifiesta que, una vez cumplido lo pactado, nada
            tendrán que reclamar, sea por vía administrativa, judicial ni extrajudicial por la misma causa u objeto que dio
            origen a estas actuaciones. En prueba de conformidad a los ${t("DIA")} días del mes de ${t("MES")} del año
            ${t("ANIO")}, se firman dos (2) ejemplares del mismo tenor y a un solo efecto.
          </p>

          <div class="doc-firmas">
            <p>Firma:</p>
            <p>Aclaración:</p>
            <p>DNI:</p>
          </div>
        </article>
      </div>
    </section>`;

  iniciarPreviewDevolucion();
  iniciarGenerarDevolucion(usuario);
}
// Junta y formatea los datos del formulario (lo usa la vista previa y después el botón GENERAR)
function datosDevolucion() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("dev-fecha"));
  const montoDigitos = soloDigitos(v("dev-monto"));

  return {
    LOCALIDAD: v("dev-localidad"),
    Capital: document.getElementById("dev-capital").checked ? "Capital" : "",
    PROVINCIA: v("dev-provincia"),
    SOLI: soloDigitos(v("dev-soli")),
    CLIENTE: v("dev-nombre"),
    DNI: formatoMiles(v("dev-dni")),
    FECHA: fecha.texto,
    DIA: fecha.dia,
    MES: fecha.mes,
    ANIO: fecha.anio,
    MONTON: formatoMiles(montoDigitos),
    MONTOL: montoDigitos ? numeroALetras(montoDigitos) : "",
    TIPO_DEV: v("dev-tipo"),
  };
}

function iniciarPreviewDevolucion() {
  const form = document.getElementById("form-devolucion");
  const hoja = document.getElementById("preview-devolucion");

  // Valores iniciales: TIPO vacío y FECHA de hoy
  document.getElementById("dev-tipo").value = "";
  document.getElementById("dev-fecha").value = hoyISO();

  function actualizar(e) {
    const campo = e && e.target;
    if (campo) {
      // DNI y MONTO se formatean con puntos mientras escribís
      if (campo.id === "dev-dni" || campo.id === "dev-monto") {
        campo.value = formatoMiles(campo.value);
      }
      // SOLICITUD: solo números, sin puntos
      if (campo.id === "dev-soli") {
        campo.value = soloDigitos(campo.value);
      }
    }
    actualizarEtiquetas(hoja, datosDevolucion(), ["Capital"]);
  }

  form.addEventListener("input", actualizar);
  form.addEventListener("change", actualizar);
  actualizar();
}
const CAMPOS_OBLIGATORIOS_DEV = [
  "dev-nombre",
  "dev-soli",
  "dev-dni",
  "dev-fecha",
  "dev-localidad",
  "dev-provincia",
  "dev-monto",
  "dev-tipo",
];

function iniciarGenerarDevolucion(usuario) {
  const form = document.getElementById("form-devolucion");
  const btn = document.getElementById("btn-generar-devolucion");
  const msg = document.getElementById("dev-mensaje");

  // Al corregir un campo se le saca la marca amarilla
  const limpiarMarca = (e) => e.target.classList.remove("is-invalid");
  form.addEventListener("input", limpiarMarca);
  form.addEventListener("change", limpiarMarca);

  btn.addEventListener("click", () => {
    if (!validarCampos(CAMPOS_OBLIGATORIOS_DEV)) {
      mostrarMensajeDoc(
        msg,
        "error",
        "Completá los campos marcados antes de generar el acuerdo.",
      );
      return;
    }

    const datos = datosDevolucion();
    btn.disabled = true;
    btn.innerHTML = "GENERANDO...";
    mostrarMensajeDoc(
      msg,
      "info",
      "Generando el PDF, esto puede tardar unos segundos...",
    );

    enviarFormulario("generarDevolucion", datos, usuario)
      .then((res) => {
        const nombre =
          res.nombre ||
          `Devolución N° ${datos.SOLI} - ${datos.CLIENTE} - $${datos.MONTON}.pdf`;
        const url = res.url || CARPETA_PDFS_DEVOLUCION;

        if (res.repetido && !res.reintento) {
          // Se tocó GENERAR de nuevo con los mismos datos: no se duplica
          mostrarMensajeDoc(
            msg,
            "info",
            `Este acuerdo ya estaba generado: ${nombre}`,
            url,
          );
          return;
        }

        mostrarMensajeDoc(msg, "ok", `Acuerdo generado: ${nombre}`, url);
        registrarActividad(
          "FORMULARIOS",
          "Acuerdo de Devolución",
          `N° ${datos.SOLI} – ${datos.CLIENTE} – $${datos.MONTON}`,
          usuario.nombre,
        ).catch(() => {});
      })
      .catch((err) => {
        mostrarMensajeDoc(
          msg,
          "error",
          "No se pudo generar el acuerdo: " + err.message,
        );
      })
      .finally(() => {
        btn.disabled = false;
        btn.innerHTML = "GENERAR<br>ACUERDO";
      });
  });
}
