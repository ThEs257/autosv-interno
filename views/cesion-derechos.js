// ===== CESIÓN DE DERECHOS =====
const CEDENTE_POR_DEFECTO = {
  nombre: "CERDA DIAZ PABLO RAUL",
  dni: "37416766",
};

function renderCesionDerechos(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-cesion" autocomplete="off" novalidate>

        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="cd-localidad-celebrante">LOCALIDAD CELEBRANTE</label>
            <input type="text" id="cd-localidad-celebrante" required>
          </div>
          <div class="doc-field">
            <label for="cd-fecha">FECHA</label>
            <input type="date" id="cd-fecha" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">CEDENTE</p>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="cd-cedente">NOMBRE</label>
            <input type="text" id="cd-cedente" required>
          </div>
          <div class="doc-field">
            <label for="cd-dni-cedente">DNI</label>
            <input type="text" id="cd-dni-cedente" inputmode="numeric" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-domicilio-cedente">DOMICILIO</label>
            <input type="text" id="cd-domicilio-cedente" required>
          </div>
          <div class="doc-field">
            <label for="cd-localidad-cedente">LOCALIDAD</label>
            <input type="text" id="cd-localidad-cedente" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-dpto-cedente">DEPARTAMENTO</label>
            <input type="text" id="cd-dpto-cedente" required>
          </div>
          <div class="doc-field">
            <label for="cd-prov-cedente">PROVINCIA</label>
            <input type="text" id="cd-prov-cedente" list="lista-provincias" required>
          </div>
        </div>

        <p class="doc-form-subtitulo">CESIONARIO</p>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="cd-cesionario">NOMBRE</label>
            <input type="text" id="cd-cesionario" required>
          </div>
          <div class="doc-field">
            <label for="cd-dni-cesionario">DNI</label>
            <input type="text" id="cd-dni-cesionario" inputmode="numeric" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-domicilio-cesionario">DOMICILIO</label>
            <input type="text" id="cd-domicilio-cesionario" required>
          </div>
          <div class="doc-field">
            <label for="cd-localidad-cesionario">LOCALIDAD</label>
            <input type="text" id="cd-localidad-cesionario" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-dpto-cesionario">DEPARTAMENTO</label>
            <input type="text" id="cd-dpto-cesionario" required>
          </div>
          <div class="doc-field">
            <label for="cd-prov-cesionario">PROVINCIA</label>
            <input type="text" id="cd-prov-cesionario" list="lista-provincias" required>
          </div>
        </div>

        <datalist id="lista-provincias">
          <option value="La Rioja">
          <option value="Catamarca">
        </datalist>

        <p class="doc-form-subtitulo">VEHÍCULO</p>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-marca">MARCA</label>
            <input type="text" id="cd-marca" required>
          </div>
          <div class="doc-field">
            <label for="cd-modelo">MODELO</label>
            <input type="text" id="cd-modelo" required>
          </div>
          <div class="doc-field">
            <label for="cd-dominio">DOMINIO</label>
            <input type="text" id="cd-dominio" placeholder="Vacío = SIN DOMINIO">
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-motor">MOTOR</label>
            <input type="text" id="cd-motor" required>
          </div>
          <div class="doc-field">
            <label for="cd-chasis">CHASIS</label>
            <input type="text" id="cd-chasis" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-certificado">CERT. FÁBRICA</label>
            <input type="text" id="cd-certificado" required>
          </div>
          <div class="doc-field">
            <label for="cd-factura">FACTURA N°</label>
            <input type="text" id="cd-factura" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="cd-valor">VALOR</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="cd-valor" inputmode="decimal" placeholder="0,00" required>
            </div>
          </div>
          <div class="doc-field">
            <label for="cd-fecha-factura">FECHA FACTURA</label>
            <input type="date" id="cd-fecha-factura" required>
          </div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-cesion">GENERAR<br>CESIÓN</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>CESIÓN</a>
        </div>

        <p class="doc-form-mensaje" id="cd-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--cesion" id="preview-cesion">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <h2 class="doc-titulo">CESION DE DERECHOS DE FACTURA DE COMPRA</h2>

          <p class="doc-parrafo">
            Quien suscribe ${t("cedente")}, DNI ${t("dnicedente")}, con domicilio en ${t("domiciliocedente")}&nbsp;
            de la localidad de ${t("localidadcedente")}, Dpto. ${t("dptocedente")} Provincia de ${t("provcedente")},
            por el presente CEDE A TITULO GRATUITO, la totalidad de los Derechos y Obligaciones emergentes de la
            Factura <strong>B</strong> Nº ${t("factura")}, de fecha ${t("fechafactura")}, por $${t("valor")} de la
            firma YUHMAK S.A., como así también las Obligaciones y Derechos emergentes del Moto vehículo Marca
            ${t("marca")}, tipo MOTOCICLETA, Modelo ${t("marca")} ${t("modelo")}, motor marca ${t("marca")}
            Nº ${t("motor")}, chasis marca ${t("marca")} Nº ${t("chasis")}, Certificado de Fabricación
            Nº ${t("certificadofabrica")}, ${t("dominio")}, todo lo que es ACEPTADO por la Cesionario,
            ${t("cesionario")}, DNI ${t("dnicesionario")}, con domicilio ${t("domiciliocesionario")} de la localidad
            de ${t("localidadcesionario")} Dpto. ${t("dptocesionario")}, Provincia de ${t("provcesionario")},
            quedando así el Sr. ${t("cesionario")}, como actual adquirente del referido MOTOVEHICULO y con la
            plenitud de los derechos emergentes de la citada factura, que por ley correspondan.
          </p>

          <p class="doc-parrafo">
            ${t("localidadcelebrante")} , a los ${t("dia")} días del mes de ${t("mes")} de ${t("anio")}.
          </p>

          <div class="doc-firmas doc-firmas--doble doc-firmas--centradas">
            <div>
              <p>………………………………..</p>
              <p>Cedente</p>
              <p>………………………………..</p>
              <p>………………………………..</p>
            </div>
            <div>
              <p>………………………………..</p>
              <p>Cesionario</p>
              <p>………………………………..</p>
              <p>………………………………..</p>
            </div>
          </div>
        </article>
      </div>
    </section>`;

  // Cedente precargado (editable)
  document.getElementById("cd-cedente").value = CEDENTE_POR_DEFECTO.nombre;
  document.getElementById("cd-dni-cedente").value = formatoMiles(
    CEDENTE_POR_DEFECTO.dni,
  );

  // VALOR: puntos de miles + hasta 2 decimales después de la coma, mientras se escribe
  // (este listener corre antes que el de la vista previa, así la hoja toma el valor ya formateado)
  const inputValor = document.getElementById("cd-valor");
  inputValor.addEventListener("input", () => {
    inputValor.value = formatoMonedaInput(inputValor.value);
  });

  iniciarFormularioDoc(
    {
      formId: "form-cesion",
      hojaId: "preview-cesion",
      btnId: "btn-generar-cesion",
      msgId: "cd-mensaje",
      accion: "generarCesionDerechos",
      obligatorios: [
        "cd-localidad-celebrante",
        "cd-fecha",
        "cd-cedente",
        "cd-dni-cedente",
        "cd-domicilio-cedente",
        "cd-localidad-cedente",
        "cd-dpto-cedente",
        "cd-prov-cedente",
        "cd-cesionario",
        "cd-dni-cesionario",
        "cd-domicilio-cesionario",
        "cd-localidad-cesionario",
        "cd-dpto-cesionario",
        "cd-prov-cesionario",
        "cd-marca",
        "cd-modelo",
        "cd-motor",
        "cd-chasis",
        "cd-certificado",
        "cd-factura",
        "cd-valor",
        "cd-fecha-factura",
      ],
      camposFecha: ["cd-fecha", "cd-fecha-factura"],
      camposMiles: ["cd-dni-cedente", "cd-dni-cesionario"],
      obtenerDatos: datosCesionDerechos,
      nombrePdf: (d) =>
        `Cesión de Derechos - ${d.cesionario} - ${d.marca} ${d.modelo}.pdf`,
      tituloActividad: "Cesión de Derechos",
      descripcionActividad: (d) => `${d.cesionario} – ${d.marca} ${d.modelo}`,
    },
    usuario,
  );
}

// "1850000,5" -> "1.850.000,5" (mientras se escribe; la coma separa los decimales, máx. 2)
function formatoMonedaInput(texto) {
  const s = String(texto || "").replace(/[^\d,]/g, "");
  const i = s.indexOf(",");
  if (i === -1) return formatoMiles(s);
  const entero = formatoMiles(s.slice(0, i)) || "0";
  const decimales = s
    .slice(i + 1)
    .replace(/,/g, "")
    .slice(0, 2);
  return `${entero},${decimales}`;
}

// Para el documento siempre con 2 decimales: "1.850.000,5" -> "1.850.000,50"
function valorConDecimales(texto) {
  const [entero, decimales = ""] = formatoMonedaInput(texto).split(",");
  if (!entero) return "";
  return `${entero},${decimales.padEnd(2, "0")}`;
}

function datosCesionDerechos() {
  const v = (id) => document.getElementById(id).value.trim();
  const fecha = partesFecha(v("cd-fecha"));
  const fechaFactura = partesFecha(v("cd-fecha-factura"));

  return {
    localidadcelebrante: v("cd-localidad-celebrante"),
    FECHA_NUM: fecha.texto, // DD/MM/AAAA para la planilla
    dia: fecha.dia,
    mes: fecha.mes,
    anio: fecha.anio,
    cedente: v("cd-cedente"),
    dnicedente: formatoMiles(v("cd-dni-cedente")),
    domiciliocedente: v("cd-domicilio-cedente"),
    localidadcedente: v("cd-localidad-cedente"),
    dptocedente: v("cd-dpto-cedente"),
    provcedente: v("cd-prov-cedente"),
    cesionario: v("cd-cesionario"),
    dnicesionario: formatoMiles(v("cd-dni-cesionario")),
    domiciliocesionario: v("cd-domicilio-cesionario"),
    localidadcesionario: v("cd-localidad-cesionario"),
    dptocesionario: v("cd-dpto-cesionario"),
    provcesionario: v("cd-prov-cesionario"),
    marca: v("cd-marca"),
    modelo: v("cd-modelo"),
    dominio: v("cd-dominio") || "SIN DOMINIO",
    motor: v("cd-motor"),
    chasis: v("cd-chasis"),
    certificadofabrica: v("cd-certificado"),
    factura: v("cd-factura"),
    valor: valorConDecimales(v("cd-valor")),
    fechafactura: fechaFactura.texto, // DD/MM/AAAA
  };
}
