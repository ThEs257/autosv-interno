const SUBMENU_FINANZAS = [
  {
    vista: "finanzas-ingreso-egreso",
    titulo: "Ingreso/Egreso",
    descripcion: "Agregar ingreso y egresos de caja",
    icono: "img/iconos/icono-ingreso.png",
    roles: ["ADMLR", "ADMCT"],
  },
  {
    vista: "finanzas-cuaderno",
    titulo: "Cuaderno",
    descripcion: "Historial Ingreso / Egreso",
    icono: "img/iconos/icono-cuaderno.png",
    roles: ["ADMLR"],
  },
  {
    vista: "finanzas-facturacion",
    titulo: "Facturación",
    descripcion: "Facturación Cuentas",
    icono: "img/iconos/icono-facturacion.png",
    roles: ["ADMLR"],
  },
];

function renderFinanzas(usuario) {
  const main = document.getElementById("app-main");
  const tarjetas = SUBMENU_FINANZAS.filter((f) =>
    f.roles.includes(usuario.rol),
  );

  let html = '<div class="dashboard-grid">';
  tarjetas.forEach((f) => {
    html += `
      <a href="#" class="dashboard-card" data-view="${f.vista}">
        <img src="${f.icono}" alt="${f.titulo}" class="dashboard-card-icon">
        <h3>${f.titulo}</h3>
        <p>${f.descripcion}</p>
      </a>`;
  });
  html += "</div>";
  main.innerHTML = html;
}
