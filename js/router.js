const VISTAS = {
  inicio: {
    titulo: "INICIO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML =
        `<p>${saludoSegunHora()} ${usuario.nombre}.</p>`;
      renderInicio(usuario);
    },
  },
  vehiculos: {
    titulo: "VEHÍCULOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-vehiculos.png" alt="Vehículos">
        <p class="banner-subtitle">Vehículos</p>`;
      renderVehiculos(usuario);
    },
  },
  cobranzas: {
    titulo: "COBRANZA",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-cobranza.png" alt="Cobranza">
        <p class="banner-subtitle">Cobranza</p>`;
      renderCobranzas(usuario);
    },
  },
  ventas: {
    titulo: "VENTAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-venta.png" alt="Ventas">
        <p class="banner-subtitle">Ventas</p>`;
      renderVentas(usuario);
    },
  },
  formularios: {
    titulo: "FORMULARIOS - ACUERDOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-documentos.png" alt="Formularios">
        <p class="banner-subtitle">Formularios<br>Acuerdos</p>`;
      renderFormularios(usuario);
    },
  },
  "cobranzas-finanzas": {
    titulo: "FINANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-finanzas.png" alt="Finanzas">
        <p class="banner-subtitle">Finanzas</p>`;
      renderFinanzas(usuario);
    },
  },
  "cobranzas-cobrar": {
    titulo: "COBRANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-cobrar.png" alt="Cobrar">
        <p class="banner-subtitle">Cobrar</p>`;
      renderCobranzasCobrar(usuario);
    },
  },
  "cobranzas-planillas": {
    titulo: "COBRANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-planilla.png" alt="Planillas">
        <p class="banner-subtitle">Planillas</p>`;
      renderCobranzasPlanillas(usuario);
    },
  },
  "cobranzas-observaciones": {
    titulo: "OBSERVACIONES",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-planilla.png" alt="Observaciones">
        <p class="banner-subtitle">Observaciones</p>`;
      renderCobranzasObservaciones(usuario);
    },
  },
  "cobranzas-calendario": {
    titulo: "CALENDARIO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-calendario.png" alt="Calendario">
        <p class="banner-subtitle">Calendario</p>`;
      renderCobranzasCalendario(usuario);
    },
  },
  "cobranzas-devoluciones": {
    titulo: "DEVOLUCIONES",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
      <img src="img/iconos/icono-devoluciones.png" alt="Devoluciones">
      <p class="banner-subtitle">Devoluciones</p>`;
      renderCobranzasDevoluciones(usuario);
    },
  },
  "formularios-devolucion": {
    titulo: "DEVOLUCIÓN",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderDevolucion(usuario);
    },
  },
  "formularios-recibo-cancelatorio": {
    titulo: "RECIBO CANCELATORIO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderReciboCancelatorio(usuario);
    },
  },
  "formularios-no-rodamiento": {
    titulo: "CONSTANCIA NO RODAMIENTO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderNoRodamiento(usuario);
    },
  },
  "formularios-autorizacion-retiro": {
    titulo: "AUTORIZACIÓN DE RETIRO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderAutorizacionRetiro(usuario);
    },
  },
  "formularios-cesion-derechos": {
    titulo: "CESIÓN DE DERECHOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderCesionDerechos(usuario);
    },
  },
  "formularios-nota-extravio": {
    titulo: "NOTA DE EXTRAVÍO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderNotaExtravio(usuario);
    },
  },
  "formularios-adjudicacion": {
    titulo: "ADJUDICACIÓN",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = "";
      renderAdjudicacion(usuario);
    },
  },
  "vehiculos-autos": {
    titulo: "AUTOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-vehiculos.png" alt="Autos">
        <p class="banner-subtitle">Autos</p>`;
      renderVehiculosAutos(usuario);
    },
  },
  "vehiculos-gastos": {
    titulo: "GASTOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-gastos.png" alt="Gastos">
        <p class="banner-subtitle">Gastos</p>`;
      renderVehiculosGastos(usuario);
    },
  },
  "vehiculos-historial": {
    titulo: "HISTORIAL VEHÍCULOS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-historial.png" alt="Historial">
        <p class="banner-subtitle">Historial</p>`;
      renderVehiculosHistorial(usuario);
    },
  },
  "finanzas-cuaderno": {
    titulo: "FINANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-cuaderno.png" alt="Cuaderno">
        <p class="banner-subtitle">Cuaderno</p>`;
      renderFinanzasCuaderno(usuario);
    },
  },
  "finanzas-ingreso-egreso": {
    titulo: "FINANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-ingreso.png" alt="Ingreso/Egreso">
        <p class="banner-subtitle">Ingreso/Egreso</p>`;
      renderFinanzasIngresoEgreso(usuario);
    },
  },
  "finanzas-facturacion": {
    titulo: "FINANZAS",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-facturacion.png" alt="Facturación">
        <p class="banner-subtitle">Facturación</p>`;
      renderFinanzasFacturacion(usuario);
    },
  },
  "ventas-vendedores": {
    titulo: "VENDEDORES",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-vendedor.png" alt="Vendedores">
        <p class="banner-subtitle">Vendedores</p>`;
      renderVentasVendedores(usuario);
    },
  },
  "ventas-equipos": {
    titulo: "VENTAS EQUIPO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-equipos.png" alt="Equipos">
        <p class="banner-subtitle">Equipos</p>`;
      renderVentasEquipos(usuario);
    },
  },
  "ventas-cargar": {
    titulo: "CARGAR VENTA / SEÑA",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-agregar.png" alt="Ventas">
        <p class="banner-subtitle">Ventas</p>`;
      renderVentasCargar(usuario);
    },
  },
  "ventas-dato": {
    titulo: "CARGAR DATO",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-agregar.png" alt="Datos">
        <p class="banner-subtitle">Datos</p>`;
      renderVentasDato(usuario);
    },
  },
  "ventas-control": {
    titulo: "CONTROL SCORING",
    render: function (usuario) {
      document.getElementById("banner-content").innerHTML = `
        <img src="img/iconos/icono-control.png" alt="Control">
        <p class="banner-subtitle">Control</p>`;
      renderVentasControl(usuario);
    },
  },
};

let usuarioActual = null;

// modo: undefined = navegación normal (agrega al historial)
//       "replace" = reemplaza la entrada actual
//       "pop"     = viene de VOLVER / flecha del navegador (no agrega nada)
function navegarA(seccion, modo) {
  if (!usuarioActual) return;
  if (seccion !== "inicio" && !tieneAcceso(usuarioActual.rol, seccion)) return;

  const vista = VISTAS[seccion];
  if (!vista) return;

  // Historial del navegador (para VOLVER y la flecha atrás)
  const estado = { vista: seccion };
  if (modo === "replace") {
    history.replaceState(estado, "", "#" + seccion);
  } else if (modo !== "pop") {
    if (!history.state || history.state.vista !== seccion) {
      history.pushState(estado, "", "#" + seccion);
    }
  }

  document.getElementById("header-title").textContent = vista.titulo;

  document.querySelectorAll(".nav-link").forEach(function (link) {
    link.classList.toggle("is-active", link.dataset.view === seccion);
  });

  // Limpieza por si se navega con un modal abierto
  document.body.classList.remove("hs-sin-scroll");

  // Cierra el menú hamburguesa en el celular
  const nav = document.getElementById("header-nav");
  if (nav) nav.classList.remove("is-open");

  vista.render(usuarioActual);

  document.getElementById("btn-volver").hidden = seccion === "inicio";
  window.scrollTo({ top: 0 });
}

document.addEventListener("click", function (e) {
  const link = e.target.closest("[data-view]");
  if (!link) return;
  e.preventDefault();
  navegarA(link.dataset.view);
});

// Botón VOLVER = misma acción que la flecha atrás del navegador
document.getElementById("btn-volver").addEventListener("click", function () {
  history.back();
});

// Flecha atrás / adelante del navegador (y del celular)
window.addEventListener("popstate", function (e) {
  const seccion = e.state && e.state.vista;
  if (seccion && usuarioActual) navegarA(seccion, "pop");
});

function mostrarBienvenida(usuario, saltarBienvenida) {
  document.getElementById("pantalla-verificando").hidden = true;

  const headerArea = document.getElementById("header-area");
  headerArea.textContent = usuario.area;
  headerArea.hidden = false;

  const footerUser = document.getElementById("footer-user");
  footerUser.textContent = `${usuario.nombre} - ${usuario.area} - ${usuario.provincia}`;
  footerUser.hidden = false;

  usuarioActual = usuario;

  if (saltarBienvenida) {
    activarApp();
    return;
  }

  const pantallaBienvenida = document.getElementById("pantalla-bienvenida");
  document.getElementById("texto-bienvenida").textContent =
    `¡Bienvenido ${usuario.nombre}!`;
  pantallaBienvenida.hidden = false;

  setTimeout(function () {
    pantallaBienvenida.hidden = true;
    activarApp();
  }, 1800);
}

function activarApp() {
  document.getElementById("content-zone").classList.add("is-app");
  document.getElementById("app-main").hidden = false;
  aplicarPermisosMenu(usuarioActual.rol);

  // Si se recargó estando en una página (#vehiculos-autos, etc.), vuelve a esa página
  const inicial = location.hash.replace("#", "");
  const valida =
    inicial &&
    inicial !== "inicio" &&
    VISTAS[inicial] &&
    tieneAcceso(usuarioActual.rol, inicial);

  if (valida) {
    history.replaceState({ vista: "inicio" }, "", "#inicio"); // Inicio queda "debajo" para poder volver
    navegarA(inicial);
  } else {
    navegarA("inicio", "replace");
  }
}

function mostrarAccesoNoAutorizado() {
  document.getElementById("pantalla-verificando").hidden = true;
  document.getElementById("pantalla-no-autorizado").hidden = false;
  document.getElementById("header-title").textContent = "ACCESO NO AUTORIZADO";
}

function saludoSegunHora() {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos días";
  if (hora < 20) return "Buenas tardes";
  return "Buenas noches";
}
