const SUBMENU_COBRANZAS = [
  {
    vista: "cobranzas-cobrar",
    titulo: "Cobrar",
    descripcion: "Generar recibo de pago",
    icono: "img/iconos/icono-cobrar.png",
  },
  {
    vista: "cobranzas-planillas",
    titulo: "Planillas",
    descripcion: "Planilla de Clientes y Adjudicados",
    icono: "img/iconos/icono-planilla.png",
  },
  {
    vista: "cobranzas-finanzas",
    titulo: "Finanzas",
    descripcion: "Ingreso / Egreso - Cuaderno",
    icono: "img/iconos/icono-finanzas.png",
  },
  {
    vista: "cobranzas-calendario",
    titulo: "Calendario",
    descripcion: "Viajes - Dev - Feriados",
    icono: "img/iconos/icono-calendario.png",
  },
];

function renderCobranzas(usuario) {
  const main = document.getElementById("app-main");
  let html = '<div class="dashboard-grid">';
  SUBMENU_COBRANZAS.forEach(function (s) {
    html += `
      <a href="#" class="dashboard-card" data-view="${s.vista}">
        <img src="${s.icono}" alt="${s.titulo}" class="dashboard-card-icon">
        <h3>${s.titulo}</h3>
        <p>${s.descripcion}</p>
      </a>`;
  });
  html += "</div>";
  main.innerHTML = html;
}
