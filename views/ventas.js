const SUBMENU_VENTAS = [
  {
    vista: "ventas-cargar",
    titulo: "Cargar",
    descripcion: "Agregar Ventas - Señas<br>Datos",
    icono: "img/iconos/icono-agregar.png",
    modal: true, // abre el modal VENTA/SEÑA o DATO
  },
  {
    vista: "ventas-vendedores",
    titulo: "Vendedores",
    descripcion: "Ver Vendedores Activos<br>Agregar o Modificar Vendedor",
    icono: "img/iconos/icono-vendedor.png",
  },
  {
    vista: "ventas-equipos",
    titulo: "Equipos",
    descripcion: "Ver Equipos, Ventas y totales",
    icono: "img/iconos/icono-equipos.png",
  },
  {
    vista: "ventas-control",
    titulo: "Control",
    descripcion: "Control de Ventas - Scoring",
    icono: "img/iconos/icono-control.png",
    soloAdmlr: true,
  },
];

function renderVentas(usuario) {
  const main = document.getElementById("app-main");
  let html = '<div class="dashboard-grid">';
  SUBMENU_VENTAS.forEach(function (s) {
    if (s.soloAdmlr && usuario.rol !== "ADMLR") return;
    const destino = s.modal
      ? 'data-abrir-modal="cargar"'
      : `data-view="${s.vista}"`;
    html += `
      <a href="#" class="dashboard-card" ${destino}>
        <img src="${s.icono}" alt="${s.titulo}" class="dashboard-card-icon">
        <h3>${s.titulo}</h3>
        <p>${s.descripcion}</p>
      </a>`;
  });
  html += "</div>";

  html += `
    <div class="hs-modal" id="vs-modal" hidden>
      <div class="hs-modal-overlay" data-cerrar></div>
      <div class="hs-modal-contenido" role="dialog" aria-modal="true" aria-labelledby="vs-modal-titulo">
        <button type="button" class="hs-modal-cerrar" data-cerrar aria-label="Cerrar">&times;</button>
        <p class="hs-modal-titulo" id="vs-modal-titulo">CARGAR:</p>
        <div class="hs-modal-opciones">
          <a href="#" class="hs-opcion" data-view="ventas-cargar">
            <img src="img/iconos/icono-agregar.png" alt="">
            <span>Venta / Seña</span>
          </a>
          <span class="hs-modal-o">o</span>
          <a href="#" class="hs-opcion" data-view="ventas-dato">
            <img src="img/iconos/icono-planilla.png" alt="">
            <span>Dato</span>
          </a>
        </div>
      </div>
    </div>`;
  main.innerHTML = html;

  main
    .querySelector('[data-abrir-modal="cargar"]')
    .addEventListener("click", function (e) {
      e.preventDefault();
      vsAbrirModal();
    });
  document.getElementById("vs-modal").addEventListener("click", function (e) {
    if (e.target.closest("[data-cerrar]") || e.target.closest(".hs-opcion"))
      vsCerrarModal();
  });
}

function vsEscape(e) {
  if (e.key === "Escape") vsCerrarModal();
}
function vsAbrirModal() {
  document.getElementById("vs-modal").hidden = false;
  document.body.classList.add("hs-sin-scroll");
  document.addEventListener("keydown", vsEscape);
}
function vsCerrarModal() {
  const modal = document.getElementById("vs-modal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("hs-sin-scroll");
  document.removeEventListener("keydown", vsEscape);
}
