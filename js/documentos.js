// ===== UTILIDADES COMPARTIDAS PARA FORMULARIOS Y ACUERDOS =====
const MESES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

// Deja solo números: "12.345.678" -> "12345678"
function soloDigitos(texto) {
  return String(texto || "").replace(/\D/g, "");
}

// "390000" -> "390.000"
function formatoMiles(texto) {
  const d = soloDigitos(texto).replace(/^0+(?=\d)/, "");
  return d.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// "2026-09-18" -> { dia: "18", mes: "SEPTIEMBRE", anio: "2026", texto: "18/09/2026" }
function partesFecha(valorISO) {
  if (!valorISO) return { dia: "", mes: "", anio: "", texto: "" };
  const [a, m, d] = valorISO.split("-");
  return {
    dia: String(parseInt(d, 10)),
    mes: MESES[parseInt(m, 10) - 1] || "",
    anio: a,
    texto: `${d}/${m}/${a}`,
  };
}

// Fecha de hoy en formato del input date (AAAA-MM-DD)
function hoyISO() {
  const h = new Date();
  const m = String(h.getMonth() + 1).padStart(2, "0");
  const d = String(h.getDate()).padStart(2, "0");
  return `${h.getFullYear()}-${m}-${d}`;
}

// ----- Número a letras (MAYÚSCULAS, sin centavos) -----
const UNIDADES_LETRAS = [
  "",
  "UNO",
  "DOS",
  "TRES",
  "CUATRO",
  "CINCO",
  "SEIS",
  "SIETE",
  "OCHO",
  "NUEVE",
  "DIEZ",
  "ONCE",
  "DOCE",
  "TRECE",
  "CATORCE",
  "QUINCE",
  "DIECISÉIS",
  "DIECISIETE",
  "DIECIOCHO",
  "DIECINUEVE",
  "VEINTE",
  "VEINTIUNO",
  "VEINTIDÓS",
  "VEINTITRÉS",
  "VEINTICUATRO",
  "VEINTICINCO",
  "VEINTISÉIS",
  "VEINTISIETE",
  "VEINTIOCHO",
  "VEINTINUEVE",
];
const DECENAS_LETRAS = [
  "",
  "",
  "",
  "TREINTA",
  "CUARENTA",
  "CINCUENTA",
  "SESENTA",
  "SETENTA",
  "OCHENTA",
  "NOVENTA",
];
const CENTENAS_LETRAS = [
  "",
  "CIENTO",
  "DOSCIENTOS",
  "TRESCIENTOS",
  "CUATROCIENTOS",
  "QUINIENTOS",
  "SEISCIENTOS",
  "SETECIENTOS",
  "OCHOCIENTOS",
  "NOVECIENTOS",
];

function letrasHasta999(n) {
  if (n === 0) return "";
  if (n === 100) return "CIEN";
  const c = Math.floor(n / 100);
  const r = n % 100;
  let texto = CENTENAS_LETRAS[c];
  if (r) {
    const dec =
      r < 30
        ? UNIDADES_LETRAS[r]
        : DECENAS_LETRAS[Math.floor(r / 10)] +
          (r % 10 ? " Y " + UNIDADES_LETRAS[r % 10] : "");
    texto += (texto ? " " : "") + dec;
  }
  return texto;
}

// "VEINTIUNO" -> "VEINTIÚN" y "UNO" -> "UN" delante de MIL / MILLONES
function apocopar(texto) {
  return texto.replace(/VEINTIUNO$/, "VEINTIÚN").replace(/UNO$/, "UN");
}

function letrasHastaMillon(n) {
  const miles = Math.floor(n / 1000);
  const resto = n % 1000;
  const partes = [];
  if (miles === 1) partes.push("MIL");
  else if (miles > 1) partes.push(apocopar(letrasHasta999(miles)) + " MIL");
  if (resto) partes.push(letrasHasta999(resto));
  return partes.join(" ");
}

function numeroALetras(numero) {
  const n = Math.floor(Number(numero));
  if (!n) return "CERO";
  const millones = Math.floor(n / 1000000);
  const resto = n % 1000000;
  const partes = [];
  if (millones === 1) partes.push("UN MILLÓN");
  else if (millones > 1)
    partes.push(apocopar(letrasHastaMillon(millones)) + " MILLONES");
  if (resto) partes.push(letrasHastaMillon(resto));
  return partes.join(" ");
}

// ----- Reemplaza las etiquetas de la hoja con los valores del formulario -----
// "siempreLlenas": etiquetas que pueden quedar vacías sin marcarse como faltantes (ej. Capital)
function actualizarEtiquetas(hoja, valores, siempreLlenas = []) {
  hoja.querySelectorAll(".doc-tag").forEach((span) => {
    const tag = span.dataset.tag;
    const valor = valores[tag] ?? "";
    const lleno = valor !== "" || siempreLlenas.includes(tag);
    span.textContent = lleno ? valor : `{{${tag}}}`;
    span.classList.toggle("is-filled", lleno);
  });
}
// ===== CONEXIÓN CON EL APPS SCRIPT DE FORMULARIOS =====
const URL_SCRIPT_FORMULARIOS =
  "https://script.google.com/macros/s/AKfycbxUEPwZukI3oVhpqU37QKjB_KfjwGAT3Hz-Z2bAskvY_jDfatCrGFBRjdhno8IsucUV/exec";

// Envía los datos al script. Si Google no deja leer la respuesta, reintenta 1 vez
// (el script no duplica: si ya lo generó, devuelve el link existente)
function enviarFormulario(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos));

  const intentar = () =>
    fetch(URL_SCRIPT_FORMULARIOS, { method: "POST", body: cuerpo }).then(
      (r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      },
    );

  return intentar()
    .catch(() =>
      new Promise((ok) => setTimeout(ok, 1500))
        .then(intentar)
        .then((res) => ({ ...res, reintento: true })),
    )
    .then((res) => {
      revisarSesion(res);
      if (!res.ok) throw new Error(res.error || "Error desconocido");
      return res;
    });
}

// Marca en amarillo los campos vacíos. Devuelve true si está todo completo
// (si el id es un grupo de opciones, verifica que haya una elegida)
function validarCampos(ids) {
  let completos = true;
  ids.forEach((id) => {
    const el = document.getElementById(id);
    const radios = el.querySelectorAll('input[type="radio"]');
    const vacio = radios.length
      ? ![...radios].some((r) => r.checked)
      : !el.value.trim();
    el.classList.toggle("is-invalid", vacio);
    if (vacio) completos = false;
  });
  return completos;
}

// Muestra un mensaje debajo de los botones (tipo: "ok", "error" o "info")
function mostrarMensajeDoc(el, tipo, texto, link) {
  el.hidden = false;
  el.className = `doc-form-mensaje is-${tipo}`;
  el.textContent = texto;
  if (link) {
    const a = document.createElement("a");
    a.href = link;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Abrir PDF";
    el.append(" — ", a);
  }
}
// ===== CARPETA DONDE SE GUARDAN TODOS LOS PDFs =====
const CARPETA_PDFS =
  "https://drive.google.com/drive/folders/1z-E1NhxCzsm8MnK8w2_NM2nw4_I8zTVD";

// ===== INICIALIZADOR GENÉRICO DE FORMULARIOS EDITABLES =====
// Maneja: vista previa en vivo, formato de campos, validación, GENERAR, duplicados y actividad
function iniciarFormularioDoc(cfg, usuario) {
  const form = document.getElementById(cfg.formId);
  const hoja = document.getElementById(cfg.hojaId);
  const btn = document.getElementById(cfg.btnId);
  const msg = document.getElementById(cfg.msgId);
  const textoBoton = btn.innerHTML;

  // Valores iniciales
  (cfg.camposFecha || []).forEach(
    (id) => (document.getElementById(id).value = hoyISO()),
  );
  (cfg.camposSelect || []).forEach(
    (id) => (document.getElementById(id).value = ""),
  );

  // Vista previa en tiempo real
  function actualizar(e) {
    const campo = e && e.target;
    if (campo) {
      campo.classList.remove("is-invalid");
      if ((cfg.camposMiles || []).includes(campo.id))
        campo.value = formatoMiles(campo.value);
      if ((cfg.camposNumericos || []).includes(campo.id))
        campo.value = soloDigitos(campo.value);
    }
    actualizarEtiquetas(hoja, cfg.obtenerDatos(), cfg.siempreLlenas || []);
  }
  form.addEventListener("input", actualizar);
  form.addEventListener("change", actualizar);
  actualizar();

  // Botón GENERAR
  btn.addEventListener("click", () => {
    const obligatorios =
      typeof cfg.obligatorios === "function"
        ? cfg.obligatorios()
        : cfg.obligatorios;
    if (!validarCampos(obligatorios)) {
      mostrarMensajeDoc(
        msg,
        "error",
        "Completá los campos marcados antes de generar.",
      );
      return;
    }

    // Validación extra propia de cada formulario (opcional)
    const errorExtra = cfg.validarExtra ? cfg.validarExtra() : "";
    if (errorExtra) {
      mostrarMensajeDoc(msg, "error", errorExtra);
      return;
    }

    const datos = cfg.obtenerDatos();
    btn.disabled = true;
    btn.innerHTML = "GENERANDO...";
    mostrarMensajeDoc(
      msg,
      "info",
      "Generando el PDF, esto puede tardar unos segundos...",
    );

    enviarFormulario(cfg.accion, datos, usuario)
      .then((res) => {
        const nombre = res.nombre || cfg.nombrePdf(datos);
        const url = res.url || CARPETA_PDFS;

        if (res.repetido && !res.reintento) {
          mostrarMensajeDoc(
            msg,
            "info",
            `Este documento ya estaba generado: ${nombre}`,
            url,
          );
          return;
        }

        mostrarMensajeDoc(msg, "ok", `Documento generado: ${nombre}`, url);
        registrarActividad(
          "FORMULARIOS",
          cfg.tituloActividad,
          cfg.descripcionActividad(datos),
          usuario.nombre,
        ).catch(() => {});
      })
      .catch((err) => {
        mostrarMensajeDoc(msg, "error", "No se pudo generar: " + err.message);
      })
      .finally(() => {
        btn.disabled = false;
        btn.innerHTML = textoBoton;
      });
  });
}
