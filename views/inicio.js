const SECCIONES_INICIO = [
  {
    seccion: "cobranzas",
    titulo: "Cobranzas",
    descripcion: "Planillas clientes - Adjudicados<br>Cobrar - Finanzas.",
    icono: "img/iconos/icono-cobranza.png",
  },
  {
    seccion: "ventas",
    titulo: "Ventas",
    descripcion: "Cargar Ventas / Señas<br>Equipos - Vendedores<br>Datos.",
    icono: "img/iconos/icono-venta.png",
  },
  {
    seccion: "vehiculos",
    titulo: "Vehículos",
    descripcion: "Autos - Gastos - Historial",
    icono: "img/iconos/icono-vehiculos.png",
  },
  {
    seccion: "formularios",
    titulo: "Formularios<br>Acuerdos",
    descripcion: "Adjudicación - Devolución - Propuesta económica - Baja",
    icono: "img/iconos/icono-documentos.png",
  },
];

function renderInicio(usuario) {
  const main = document.getElementById("app-main");
  const tarjetas = SECCIONES_INICIO.filter((s) =>
    tieneAcceso(usuario.rol, s.seccion),
  );

  let html = '<div class="dashboard-grid">';
  tarjetas.forEach((s) => {
    html += `
      <a href="#" class="dashboard-card" data-view="${s.seccion}">
        <img src="${s.icono}" alt="${s.titulo}" class="dashboard-card-icon">
        <h3>${s.titulo}</h3>
        <p>${s.descripcion}</p>
      </a>`;
  });
  html += "</div>";

  if (usuario.rol === "ADMLR") {
    html += `
      <div class="actividad-card">
        <h3>Actividad Reciente</h3>
        <hr>
        <div id="actividad-lista"><p class="actividad-vacio">Cargando...</p></div>
      </div>`;
  }

  main.innerHTML = html;

  if (usuario.rol === "ADMLR") {
    cargarActividadReciente();
  }
}

function cargarActividadReciente() {
  obtenerActividadReciente()
    .then((lista) => {
      const cont = document.getElementById("actividad-lista");
      if (!lista.length) {
        cont.innerHTML =
          '<p class="actividad-vacio">Todavía no hay actividad registrada.</p>';
        return;
      }
      cont.innerHTML = lista
        .map((item) => {
          const icono =
            ICONOS_AREA[item.area] || "img/iconos/icono-documentos.png";
          return `
        <div class="actividad-item">
          <img src="${icono}" alt="${item.area}" class="actividad-icon">
          <div class="actividad-texto">
            <strong>${item.titulo}</strong>
            <p>${item.descripcion}</p>
          </div>
          <div class="actividad-meta">
            <strong>${item.usuario}</strong>
            <span>${tiempoRelativo(item.fecha)}</span>
          </div>
        </div>`;
        })
        .join("");
    })
    .catch(() => {
      document.getElementById("actividad-lista").innerHTML =
        '<p class="actividad-vacio">No se pudo cargar la actividad.</p>';
    });
}
