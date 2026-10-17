const SUBMENU_VEHICULOS = [
  {
    vista: "vehiculos-gastos",
    titulo: "Gastos",
    descripcion: "Agregar Gasto",
    icono: "img/iconos/icono-gastos.png",
  },
  {
    vista: "vehiculos-historial",
    titulo: "Historial",
    descripcion: "Historial de Gastos",
    icono: "img/iconos/icono-historial.png",
  },
  {
    vista: "vehiculos-autos",
    titulo: "Autos",
    descripcion: "Vehículos en Stock",
    icono: "img/iconos/icono-vehiculos.png",
  },
];

function renderVehiculos(usuario) {
  const main = document.getElementById("app-main");
  let html = '<div class="dashboard-grid">';
  SUBMENU_VEHICULOS.forEach(function (s) {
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
