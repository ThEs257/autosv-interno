// ===== ACUERDO DE ADJUDICACIÓN =====
const AREA_ENTREGA = [
  { corto: "PABLO", nombre: "Cerda Diaz Pablo Raúl" },
  { corto: "LILI", nombre: "Gramajo Liliana" },
  { corto: "ROCIO", nombre: "Pescara Rocio" },
  { corto: "MILI", nombre: "Acosta Milagros" },
  { corto: "VERO", nombre: "Escalada Verónica" },
  { corto: "SANTI", nombre: "Escalada Santiago" },
];

const OBSERVACION_PROPIA =
  "OBSERVACIÓN: EN CASO DE MORA Y/O ATRASO DE LAS CUOTAS SE PROCEDERÁ AL COBRO DE UN INTERÉS MENSUAL DE HASTA " +
  "TRES VECES DE LO QUE EL BANCO NACIÓN ARGENTINA, PARA OPERACIONES DE DESCUENTOS A 30 DÍAS, CORRESPONDIENTE " +
  "DEL VALOR DE LA CUOTA, EL CUAL SERÁ ACUMULABLE HASTA CANCELAR LA MISMA.";

function renderAdjudicacion(usuario) {
  const t = etiquetaDoc;
  const main = document.getElementById("app-main");

  const radiosArea = AREA_ENTREGA.map(
    (a) => `
      <label class="doc-radio">
        <input type="radio" name="ad-area" value="${a.nombre}"> ${a.corto}
      </label>`,
  ).join("");

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-adj" autocomplete="off" novalidate>

        <p class="doc-form-subtitulo doc-form-subtitulo--linea">CLIENTE</p>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ad-cliente">NOMBRE</label>
            <input type="text" id="ad-cliente" required>
          </div>
          <div class="doc-field">
            <label for="ad-dni">DNI</label>
            <input type="text" id="ad-dni" inputmode="numeric" required>
          </div>
          <div class="doc-field">
            <label for="ad-fecha">FECHA</label>
            <input type="date" id="ad-fecha" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-localidad">LOCALIDAD</label>
            <input type="text" id="ad-localidad" required>
          </div>
          <div class="doc-field">
            <label for="ad-provincia">PROV</label>
            <input type="text" id="ad-provincia" list="lista-provincias" required>
            <datalist id="lista-provincias">
              <option value="La Rioja">
              <option value="Catamarca">
            </datalist>
          </div>
          <div class="doc-field doc-field--check">
            <label for="ad-capital">CAPITAL</label>
            <input type="checkbox" id="ad-capital">
          </div>
        </div>

        <p class="doc-form-subtitulo doc-form-subtitulo--linea">VEHÍCULO</p>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-marca">MARCA</label>
            <input type="text" id="ad-marca" required>
          </div>
          <div class="doc-field">
            <label for="ad-modelo">MODELO</label>
            <input type="text" id="ad-modelo" required>
          </div>
          <div class="doc-field">
            <label for="ad-dominio">DOMINIO</label>
            <input type="text" id="ad-dominio" placeholder="Vacío = SIN DOMINIO">
          </div>
          <div class="doc-field">
            <label for="ad-color">COLOR</label>
            <input type="text" id="ad-color" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-motor">MOTOR</label>
            <input type="text" id="ad-motor" required>
          </div>
          <div class="doc-field">
            <label for="ad-chasis">CHASIS</label>
            <input type="text" id="ad-chasis" required>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-valor">VALOR</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="ad-valor" inputmode="numeric" required>
            </div>
          </div>
          <div class="doc-field doc-field--grow">
            <input type="text" id="ad-valor-letras" readonly tabindex="-1" aria-label="Valor en letras">
          </div>
          <div class="doc-field doc-field--check">
            <label for="ad-incluye">INCLUYE</label>
            <input type="checkbox" id="ad-incluye">
          </div>
          <div class="doc-field">
            <select id="ad-patentamiento" disabled aria-label="Patentamiento o transferencia">
              <option value="">—</option>
              <option value="patentamiento">Patentamiento</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
        </div>

        <p class="doc-form-subtitulo doc-form-subtitulo--linea">FINANCIACIÓN</p>
        <div class="doc-form-row">
          <div class="doc-radios" id="ad-tipo-grupo">
            <span class="doc-radios-titulo">TIPO:</span>
            <label class="doc-radio"><input type="radio" name="ad-tipo" value="CANCELO"> CANCELÓ</label>
            <label class="doc-radio"><input type="radio" name="ad-tipo" value="FINANCIERA"> FINANCIERA</label>
            <label class="doc-radio"><input type="radio" name="ad-tipo" value="PROPIA"> PROPIA</label>
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-entrega">ENTREGA</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="ad-entrega" inputmode="numeric">
            </div>
          </div>
          <div class="doc-field doc-field--grow">
            <input type="text" id="ad-entrega-letras" readonly tabindex="-1" aria-label="Entrega en letras">
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-restante">RESTANTE</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="ad-restante" readonly tabindex="-1">
            </div>
          </div>
          <div class="doc-field doc-field--grow">
            <input type="text" id="ad-restante-letras" readonly tabindex="-1" aria-label="Restante en letras">
          </div>
          <div class="doc-field">
            <label for="ad-fecha-prop">FECHA PROP</label>
            <input type="date" id="ad-fecha-prop">
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field">
            <label for="ad-monto">MONTO</label>
            <div class="doc-input-monto">
              <span>$</span>
              <input type="text" id="ad-monto" inputmode="numeric">
            </div>
          </div>
          <div class="doc-field doc-field--grow">
            <input type="text" id="ad-monto-letras" readonly tabindex="-1" aria-label="Monto en letras">
          </div>
          <div class="doc-field">
            <label for="ad-cuota">CUOTA</label>
            <input type="text" id="ad-cuota" inputmode="numeric">
          </div>
        </div>

        <div class="doc-form-row">
          <div class="doc-field doc-field--check">
            <label for="ad-retiro">RETIRO AUTORIZADO</label>
            <input type="checkbox" id="ad-retiro">
          </div>
        </div>
        <div class="doc-form-row">
          <div class="doc-field doc-field--grow">
            <label for="ad-autorizado">AUTORIZADO</label>
            <input type="text" id="ad-autorizado" disabled>
          </div>
          <div class="doc-field">
            <label for="ad-dni-autorizado">DNI</label>
            <input type="text" id="ad-dni-autorizado" inputmode="numeric" disabled>
          </div>
        </div>

        <p class="doc-form-subtitulo doc-form-subtitulo--linea">ÁREA ENTREGA</p>
        <div class="doc-form-row">
          <div class="doc-radios doc-radios--grilla" id="ad-area-grupo">${radiosArea}</div>
        </div>

        <div class="doc-form-botones">
          <button type="button" class="doc-btn" id="btn-generar-adj">GENERAR<br>ACUERDO</button>
          <a href="${CARPETA_PDFS}" target="_blank" rel="noopener" class="doc-btn">VER<br>ACUERDO</a>
        </div>

        <p class="doc-form-mensaje" id="ad-mensaje" hidden></p>
      </form>

      <div class="doc-preview-wrap">
        <article class="doc-hoja doc-hoja--adj" id="preview-adj">
          <img src="img/logo/AUTOSVLOGO.png" alt="" class="doc-marca-agua" aria-hidden="true">

          <h2 class="doc-titulo">ADJUDICACIÓN DE VEHÍCULO</h2>

          <p class="doc-parrafo adj-intro">
            En la Ciudad de ${t("ciudad")}, ${t("capital")} de la Provincia de ${t("provincia")}, República Argentina,
            siendo el Día ${t("dia")} de ${t("mes")} el año ${t("anio")}, en las oficinas de AUTOSV, en concordancia
            con la ley Nacional N°24.240, y Ley de defensa del consumidor, modificada por Ley N°26.361, y de acuerdo
            con el descargo realizado por el/la Sr/a “<u>${t("cliente")} DNI: ${t("dni")}”,</u> establecen que, luego
            de algunas consideraciones la empresa AUTOSV. ofrece al Sr/a. <u>${t("cliente")}</u> la siguiente propuesta:
          </p>

          <p class="doc-parrafo adj-intro adj-punto">
            A-&nbsp;&nbsp; Que se ofrece al Sr/a. “<u>${t("cliente")}</u>” la entrega de un vehículo:
          </p>

          <div class="adj-datos">
            <p><u>MARCA:</u> ${t("marca")}</p>
            <p><u>MODELO</u>: ${t("modelo")}</p>
            <p><u>COLOR</u>: ${t("color")}</p>
            <p><u>DOMINIO</u>: ${t("dominio")}</p>
            <p><u>NRO MOTOR</u>: ${t("motor")}</p>
            <p><u>NRO CHASIS</u>: ${t("chasis")}</p>
          </div>

          <p class="adj-valuado">Valuado en PESOS ${t("valorl")} ($${t("valorn")})${t("incluye")}.</p>

          <p class="adj-estado">La unidad se entrega en buen estado y en condiciones normales de uso .</p>

          <p class="doc-parrafo adj-cursiva">
            El cliente manifiesta haber revisado el vehículo en su totalidad y que el estado del mismo se condice con
            lo que le fue ofertado y mostrado. Además, ha constatado el estado del mismo mediante un control con su
            mecánico/empresa de confianza no teniendo nada que reclamar en este acto a la empresa. Por último se le ha
            explicado con detalle al cliente que cualquier rotura que se produzca a posterior de la entrega es a cargo
            del mismo, salvo que fuera producto de un vicio oculto que el mismo desconocía. La empresa no se
            responsabilizará por las roturas o desperfectos producto del maltrato o falta de mantenimiento del automotor. -
          </p>

          <p class="doc-parrafo adj-garantia">
            <strong><u>GARANTÍA</u></strong>:. <em><u>La garantía no cubre</u>: Parte Eléctrica, Lámparas, Baterías,
            Rulemanes, Plásticos, Cubiertas, Alarmas, Tapizado. (<u>SOLO VALIDO POR EL MECÁNICO DE LA EMPRESA, EN CASO
            DE HABER SIDO TRATADA FUERA DE LA MISMA O MECANICO PARTICULAR DEL CLIENTE, LA GARANTIA SERA ANULADA SIN
            EXCEPCIÓN)</u></em>
          </p>

          <p class="doc-parrafo adj-times adj-entrega">
            EL CLIENTE ENTREGA EN PARTE DE PAGO LA SUMA DE PESOS ${t("entregal")} ($${t("entregan")}) EN CONCEPTO DE
            CUOTAS ABONADAS Y PROPUESTA ECONÓMICA.
          </p>

          <p class="doc-parrafo adj-times adj-multilinea">${t("cancela-financiera-financiacionprop")}</p>
          <p class="doc-parrafo adj-times adj-multilinea">${t("retiro-autorizado")}</p>

          <p class="doc-parrafo adj-final">
            Finalmente, al Sr/a. <u>${t("cliente-autorizado")}</u>:&nbsp; acepta de conformidad la propuesta realizada
            por la EMPRESA AUTOSV y manifiesta que una vez cumplido lo pactado, nada tendrán que reclamar a la EMPRESA
            AUTOSV, sea por vía administrativa, judicial ni extrajudicial prueba de conformidad el día ${t("dia")} de
            ${t("mes")} del año ${t("anio")}, se firman 2 (DOS) ejemplares del mismo tenor.-
          </p>

          <div class="doc-firmas doc-firmas--doble doc-firmas--centradas adj-firmas">
            <div>
              <p>${t("cliente-autorizado")}</p>
              <p>${t("dni-firma")}</p>
            </div>
            <div>
              <p>${t("area-entrega")}</p>
              <p>Área de entregas AUTOSV</p>
            </div>
          </div>
        </article>
      </div>
    </section>`;

  // Reglas de bloqueo / cálculos: se registran ANTES de la vista previa para que ésta tome los valores ya calculados
  const form = document.getElementById("form-adj");
  form.addEventListener("input", aplicarReglasAdjudicacion);
  form.addEventListener("change", aplicarReglasAdjudicacion);
  aplicarReglasAdjudicacion();

  iniciarFormularioDoc(
    {
      formId: "form-adj",
      hojaId: "preview-adj",
      btnId: "btn-generar-adj",
      msgId: "ad-mensaje",
      accion: "generarAdjudicacion",
      obligatorios: obligatoriosAdjudicacion,
      validarExtra: validarAdjudicacion,
      camposFecha: ["ad-fecha"],
      camposSelect: ["ad-patentamiento"],
      camposMiles: [
        "ad-dni",
        "ad-valor",
        "ad-entrega",
        "ad-monto",
        "ad-dni-autorizado",
      ],
      camposNumericos: ["ad-cuota"],
      siempreLlenas: ["capital", "incluye", "retiro-autorizado"],
      obtenerDatos: datosAdjudicacion,
      nombrePdf: (d) =>
        `Adjudicación - ${d.cliente} - ${d.marca} ${d.modelo}.pdf`,
      tituloActividad: "Acuerdo de Adjudicación",
      descripcionActividad: (d) =>
        `${d.cliente} – ${d.marca} ${d.modelo} – ${d.RESUMEN_FIN}`,
    },
    usuario,
  );
}

// ----- Helpers -----
function tipoAdjudicacion() {
  const r = document.querySelector('input[name="ad-tipo"]:checked');
  return r ? r.value : "";
}

function areaAdjudicacion() {
  const r = document.querySelector('input[name="ad-area"]:checked');
  return r ? r.value : "";
}

function numeroCampo(id) {
  return Number(soloDigitos(document.getElementById(id).value)) || 0;
}

// Bloqueos, cálculo de RESTANTE y montos en letras
function aplicarReglasAdjudicacion(e) {
  const $ = (id) => document.getElementById(id);

  // Al elegir una opción se saca la marca amarilla del grupo
  if (e && e.target.type === "radio") {
    e.target.closest(".doc-radios").classList.remove("is-invalid");
  }

  const bloquear = (ids, bloqueado) =>
    ids.forEach((id) => {
      const el = $(id);
      el.disabled = bloqueado;
      if (bloqueado) {
        el.value = "";
        el.classList.remove("is-invalid");
      }
    });

  // INCLUYE -> habilita patentamiento / transferencia
  bloquear(["ad-patentamiento"], !$("ad-incluye").checked);

  // RETIRO AUTORIZADO -> habilita autorizado y su DNI
  bloquear(["ad-autorizado", "ad-dni-autorizado"], !$("ad-retiro").checked);

  // Tipo de financiación
  const tipo = tipoAdjudicacion();
  bloquear(["ad-monto", "ad-fecha-prop", "ad-cuota"], tipo !== "PROPIA");

  const valor = numeroCampo("ad-valor");
  const entrega = $("ad-entrega");
  if (tipo === "CANCELO") {
    entrega.disabled = true;
    entrega.value = valor ? formatoMiles(String(valor)) : "";
    entrega.classList.remove("is-invalid");
  } else {
    entrega.disabled = false;
  }

  // RESTANTE (solo FINANCIERA): valor - entrega
  const restante = $("ad-restante");
  const entregaNum = numeroCampo("ad-entrega");
  if (tipo === "FINANCIERA" && valor && entregaNum && valor > entregaNum) {
    restante.value = formatoMiles(String(valor - entregaNum));
  } else {
    restante.value = "";
  }

  // Montos en letras
  const letras = (idNum, idLetras) => {
    const n = numeroCampo(idNum);
    $(idLetras).value = n ? numeroALetras(n) : "";
  };
  letras("ad-valor", "ad-valor-letras");
  letras("ad-entrega", "ad-entrega-letras");
  letras("ad-restante", "ad-restante-letras");
  letras("ad-monto", "ad-monto-letras");
}

// Campos obligatorios según lo elegido
function obligatoriosAdjudicacion() {
  const ids = [
    "ad-cliente",
    "ad-dni",
    "ad-fecha",
    "ad-localidad",
    "ad-provincia",
    "ad-marca",
    "ad-modelo",
    "ad-color",
    "ad-motor",
    "ad-chasis",
    "ad-valor",
    "ad-tipo-grupo",
    "ad-area-grupo",
  ];
  const tipo = tipoAdjudicacion();
  if (tipo === "FINANCIERA" || tipo === "PROPIA") ids.push("ad-entrega");
  if (tipo === "PROPIA") ids.push("ad-monto", "ad-fecha-prop", "ad-cuota");
  if (document.getElementById("ad-incluye").checked)
    ids.push("ad-patentamiento");
  if (document.getElementById("ad-retiro").checked)
    ids.push("ad-autorizado", "ad-dni-autorizado");
  return ids;
}

function validarAdjudicacion() {
  if (
    tipoAdjudicacion() === "FINANCIERA" &&
    numeroCampo("ad-entrega") >= numeroCampo("ad-valor")
  ) {
    return "En FINANCIERA la ENTREGA tiene que ser menor que el VALOR del vehículo.";
  }
  return "";
}

function datosAdjudicacion() {
  const v = (id) => document.getElementById(id).value.trim();
  const marcado = (id) => document.getElementById(id).checked;
  const letras = (n) => (n ? numeroALetras(n) : "");

  const fecha = partesFecha(v("ad-fecha"));
  const fechaProp = partesFecha(v("ad-fecha-prop"));
  const tipo = tipoAdjudicacion();

  const cliente = v("ad-cliente");
  const dni = formatoMiles(v("ad-dni"));
  const marca = v("ad-marca");
  const modelo = v("ad-modelo");
  const dominio = v("ad-dominio") || "SIN DOMINIO";

  const valorN = numeroCampo("ad-valor");
  const entregaN = numeroCampo("ad-entrega");
  const restanteN = numeroCampo("ad-restante");
  const montoN = numeroCampo("ad-monto");
  const cuota = soloDigitos(v("ad-cuota"));

  const patentamiento = marcado("ad-incluye") ? v("ad-patentamiento") : "";

  // Texto de financiación (un elemento por renglón)
  let lineasFin = [];
  let resumenFin = "";
  if (tipo === "CANCELO") {
    lineasFin = ["CANCELANDO LA TOTALIDAD DEL VEHÍCULO CON LA EMPRESA AUTOSV."];
    resumenFin = "CANCELÓ";
  } else if (tipo === "FINANCIERA" && restanteN) {
    lineasFin = [
      `EL SALDO RESTANTE DE ${letras(restanteN)} ($${formatoMiles(String(restanteN))}) SERÁ FINANCIADO POR MEDIO ` +
        `DE LA ENTIDAD “DECREDITOS” CANCELANDO EL VEHÍCULO CON LA EMPRESA AUTOSV.`,
    ];
    resumenFin = `FINANCIERA - ${formatoMiles(String(restanteN))}`;
  } else if (tipo === "PROPIA" && cuota && montoN && fechaProp.dia) {
    lineasFin = [
      `EL SALDO CORRESPONDIENTE A FINANCIAR SERÁ DE ${cuota} DOCUMENTOS DE ${letras(montoN)} PESOS ` +
        `($${formatoMiles(String(montoN))}), DEBIENDO ABONARSE ANTES DEL ${fechaProp.dia} DE ${fechaProp.mes} ` +
        `DEL ${fechaProp.anio} Y EN ADELANTE.`,
      "",
      OBSERVACION_PROPIA,
    ];
    resumenFin = `PROPIA - ${cuota} CUOTAS DE ${formatoMiles(String(montoN))}`;
  }

  // Retiro autorizado
  const retiro = marcado("ad-retiro");
  const autorizado = retiro ? v("ad-autorizado") : "";
  const dniAutorizado = retiro ? formatoMiles(v("ad-dni-autorizado")) : "";
  const lineasRetiro =
    retiro && autorizado && dniAutorizado
      ? [
          `EL SR/A ${autorizado} DNI ${dniAutorizado} RETIRA EL VEHÍCULO AUTORIZADO POR EL SR/A Y TITULAR DE ` +
            `${marca} ${modelo} ${dominio}, ${cliente}  DNI ${dni}, SE ADJUNTA AUTORIZACIÓN REALIZADA POR EL/LA TITULAR.`,
        ]
      : [""];

  return {
    ciudad: v("ad-localidad"),
    capital: marcado("ad-capital") ? "Capital" : "",
    provincia: v("ad-provincia"),
    FECHA_NUM: fecha.texto,
    dia: fecha.dia,
    mes: fecha.mes,
    anio: fecha.anio,
    cliente: cliente,
    dni: dni,
    marca: marca,
    modelo: modelo,
    color: v("ad-color"),
    dominio: dominio,
    motor: v("ad-motor"),
    chasis: v("ad-chasis"),
    valorl: letras(valorN),
    valorn: valorN ? formatoMiles(String(valorN)) : "",
    incluye: patentamiento ? ` Incluye ${patentamiento}` : "",
    entregal: letras(entregaN),
    entregan: entregaN ? formatoMiles(String(entregaN)) : "",
    "cancela-financiera-financiacionprop": lineasFin.join("\n"),
    "retiro-autorizado": lineasRetiro.join("\n"),
    "cliente-autorizado": autorizado || cliente,
    "dni-firma": dniAutorizado || dni,
    "area-entrega": areaAdjudicacion(),
    // Datos extra para el script / planilla (no son etiquetas del Doc)
    LINEAS_FINANCIACION: lineasFin,
    LINEAS_RETIRO: lineasRetiro,
    PATENTAMIENTO: patentamiento,
    RESUMEN_FIN: resumenFin,
    AUTORIZADO: autorizado,
  };
}
