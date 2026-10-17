const SUBMENU_FORMULARIOS = [
  {
    titulo: "Propuesta<br>Económica",
    tipo: "pdf",
    pdf: "https://drive.google.com/file/d/1G4N4kOmv4iQAO4c0XOlg5wEpLcj_LUKY/view",
    roles: ["ADMLR", "ADMCT"],
  },
  {
    titulo: "Solicitud<br>de Baja",
    tipo: "pdf",
    pdf: "https://drive.google.com/file/d/1HxnAQF5bcHRhM1dZ0Vegjj3sTCv3LF0z/view",
    roles: ["ADMLR", "ADMCT"],
  },
  {
    titulo: "Ficha Técnica<br>Cliente",
    tipo: "pdf",
    pdf: "https://drive.google.com/file/d/12_LWznx6bFG4scpfVKzpxH7Bgf1MwJyn/view",
    roles: ["ADMLR", "MAN"],
  },
  {
    titulo: "Ficha Técnica<br>Mantenimiento",
    tipo: "pdf",
    pdf: "https://drive.google.com/file/d/1Wq8njegqPIXdMnJsq4pQ68KKv3sHuyPW/view",
    roles: ["ADMLR", "MAN"],
  },
  {
    titulo: "Cambio<br>Sesión",
    tipo: "pdf",
    pdf: "https://drive.google.com/file/d/1p6oSrQTdFh7-9T_yze9PNLLFSDtu-fIH/view",
    roles: ["ADMLR", "ADMCT"],
  },
  {
    titulo: "Acuerdo<br>Adjudicación",
    tipo: "documento",
    vista: "formularios-adjudicacion",
    roles: ["ADMLR"],
  },
  {
    titulo: "Constancia<br>No Rodamiento",
    tipo: "documento",
    vista: "formularios-no-rodamiento",
    roles: ["ADMLR"],
  },
  {
    titulo: "Recibo<br>Cancelatorio",
    tipo: "documento",
    vista: "formularios-recibo-cancelatorio",
    roles: ["ADMLR"],
  },
  {
    titulo: "Autorización<br>Retiro",
    tipo: "documento",
    vista: "formularios-autorizacion-retiro",
    roles: ["ADMLR"],
  },
  {
    titulo: "Nota<br>Extravío Recibos",
    tipo: "documento",
    vista: "formularios-nota-extravio",
    roles: ["ADMLR"],
  },
  {
    titulo: "Acuerdo de<br>Devolución",
    tipo: "documento",
    vista: "formularios-devolucion",
    roles: ["ADMLR"],
  },
  {
    titulo: "Cesión de<br>Derechos Motos",
    tipo: "documento",
    vista: "formularios-cesion-derechos",
    roles: ["ADMLR"],
  },
];

function renderFormularios(usuario) {
  const main = document.getElementById("app-main");
  const tarjetas = SUBMENU_FORMULARIOS.filter((f) =>
    f.roles.includes(usuario.rol),
  );

  let html = '<div class="dashboard-grid dashboard-grid--3col">';
  tarjetas.forEach((f) => {
    if (f.tipo === "pdf") {
      html += `
        <a href="${f.pdf}" target="_blank" rel="noopener" class="dashboard-card dashboard-card--pdf">
          <img src="img/iconos/icono-pdf.png" alt="${f.titulo}" class="dashboard-card-icon">
          <h3>${f.titulo}</h3>
        </a>`;
    } else {
      html += `
        <a href="#" data-view="${f.vista}" class="dashboard-card dashboard-card--pdf">
          <img src="img/iconos/icono-documentos.png" alt="${f.titulo}" class="dashboard-card-icon">
          <h3>${f.titulo}</h3>
        </a>`;
    }
  });
  html += "</div>";
  main.innerHTML = html;
}
