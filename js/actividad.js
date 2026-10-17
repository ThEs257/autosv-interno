function obtenerActividadReciente() {
  const intentar = () =>
    fetch(
      `${URL_SCRIPT_USUARIOS}?accion=actividad&token=${encodeURIComponent(tokenSesion())}`,
    )
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (res) {
        revisarSesion(res);
        if (!Array.isArray(res)) throw new Error(res.error || "Sin datos");
        return res;
      });

  // Si Google no deja leer la respuesta, reintenta hasta 2 veces
  return intentar()
    .catch(() => new Promise((ok) => setTimeout(ok, 1000)).then(intentar))
    .catch(() => new Promise((ok) => setTimeout(ok, 2000)).then(intentar));
}

// Clave de la sesión actual (guardada al iniciar sesión)
function tokenSesion() {
  try {
    return JSON.parse(sessionStorage.getItem("autosv_usuario")).token || "";
  } catch (e) {
    return "";
  }
}

function registrarActividad(area, titulo, descripcion, usuario) {
  var datos = new URLSearchParams();
  datos.append("accion", "registrarActividad");
  datos.append("area", area);
  datos.append("titulo", titulo);
  datos.append("descripcion", descripcion);
  datos.append("usuario", usuario);
  datos.append("token", tokenSesion());
  return fetch(URL_SCRIPT_USUARIOS, { method: "POST", body: datos });
}

function tiempoRelativo(fechaISO) {
  var diffMs = new Date() - new Date(fechaISO);
  var minutos = Math.floor(diffMs / 60000);
  if (minutos < 1) return "recién";
  if (minutos < 60) return `hace ${minutos} min`;
  var horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? "hace 1 hora" : `hace ${horas} horas`;
  var dias = Math.floor(horas / 24);
  return dias === 1 ? "ayer" : `hace ${dias} días`;
}

const ICONOS_AREA = {
  COBRANZAS: "img/iconos/icono-cobranza.png",
  VENTAS: "img/iconos/icono-venta.png",
  VEHICULOS: "img/iconos/icono-vehiculos.png",
  FORMULARIOS: "img/iconos/icono-documentos.png",
  FINANZAS: "img/iconos/icono-finanzas.png",
};
