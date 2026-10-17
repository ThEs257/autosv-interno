const PERMISOS_POR_ROL = {
  ADMLR: ["cobranzas", "ventas", "vehiculos", "formularios", "finanzas"],
  ADMCT: ["cobranzas", "ventas", "formularios", "finanzas"],
  MAN: ["vehiculos", "formularios"],
  GRTCT: ["ventas"],
  SUPLR: ["ventas"],
  SUPCT: ["ventas"],
};

function tieneAcceso(rol, seccion) {
  const seccionPadre = seccion.split("-")[0];
  return (PERMISOS_POR_ROL[rol] || []).includes(seccionPadre);
}

function aplicarPermisosMenu(rol) {
  document.querySelectorAll(".nav-link[data-view]").forEach(function (link) {
    var seccion = link.dataset.view;
    if (seccion === "inicio") return;
    if (!tieneAcceso(rol, seccion)) {
      link.style.display = "none";
    }
  });
}
