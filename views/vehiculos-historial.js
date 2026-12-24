// ===== VEHÍCULOS - HISTORIAL (ficha del auto + historial de gastos) =====
let hsGastos = [];
let hsAutoFicha = null; // auto que se muestra en la ficha
let filtroHistorialInicial = null; // lo completa la página Autos (botón VER HISTORIAL)
let hsUsuario = null;
let hsTimerClick = null;

function renderVehiculosHistorial(usuario) {
  const puedeEditar = usuario.rol === "ADMLR";
  const main = document.getElementById("app-main");
  hsGastos = [];
  hsAutoFicha = null;
  hsUsuario = usuario;
  delete vfCarruseles["hs-fotos"];

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="vf-filtros" id="form-historial" autocomplete="off" novalidate>
        <div class="vf-filtros-fila">
          <div class="doc-field doc-field--grow">
            <label for="hs-auto">AUTO</label>
            <input type="text" id="hs-auto" list="hs-lista-autos" placeholder="Escribí para filtrar (ej: gol trend)">
            <datalist id="hs-lista-autos"></datalist>
          </div>
          <div class="doc-field vf-filtro-patente">
            <label for="hs-patente">PATENTE</label>
            <input type="text" id="hs-patente" list="hs-lista-patentes">
            <datalist id="hs-lista-patentes"></datalist>
          </div>
        </div>
        <div class="vf-filtros-fila">
          <div class="au-botones">
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="hs-actualizar" title="Actualizar el auto elegido">
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="hs-buscar" title="Buscar auto">
              <img src="img/botones/boton-buscar.png" alt="Buscar"></button>
            ${
              puedeEditar
                ? `<button type="button" class="au-btn" id="hs-agregar" title="Agregar auto">
              <img src="img/botones/boton-agregar.png" alt="Agregar"></button>`
                : ""
            }
            <button type="button" class="au-btn" id="hs-limpiar" title="Limpiar filtros">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          </div>
          <div class="doc-field doc-field--grow">
            <label for="hs-mecanico">MECÁNICO</label>
            <input type="text" id="hs-mecanico" list="hs-lista-mecanicos" placeholder="Escribí para filtrar">
            <datalist id="hs-lista-mecanicos"></datalist>
          </div>
        </div>
        <p class="doc-form-mensaje" id="hs-mensaje" hidden></p>
      </form>

      <div id="hs-ficha-caja" hidden>${vfFichaHTML("hs", false)}</div>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo">
          HISTORIAL DE GASTOS <span id="hs-contador"></span>
          <strong class="hs-total" id="hs-total"></strong>
        </div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla hs-tabla">
            <thead>
              <tr>
                <th>N° FACTURA</th><th>PARA</th><th>AUTO</th><th>PATENTE</th>
                <th>DESCRIPCIÓN</th><th>MONTO</th><th>PAGO</th><th>FECHA</th>
                <th>RECIBO/FACTURA</th><th>EN CARPETA</th>
              </tr>
            </thead>
            <tbody id="hs-tbody">
              <tr><td colspan="10" class="autos-vacio">Cargando historial...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <p class="hs-ayuda">Click en una fila: carga ese auto · Click en el mecánico: filtra por él · Doble click: abre el gasto</p>
    </section>`;

  const $ = (id) => document.getElementById(id);
  vfPrepararFicha("hs", false);

  // Filtros en tiempo real
  $("form-historial").addEventListener("input", () => {
    $("hs-mensaje").hidden = true;
    hsActualizarListaPatentes();
    hsAplicarFiltros();
  });

  $("hs-limpiar").addEventListener("click", () => {
    $("form-historial").reset();
    $("hs-mensaje").hidden = true;
    hsActualizarListaPatentes();
    hsAplicarFiltros();
  });

  $("hs-buscar").addEventListener("click", () => {
    const candidatos = hsAutosFiltrados();
    const msg = $("hs-mensaje");
    if (!candidatos.length) {
      mostrarMensajeDoc(
        msg,
        "error",
        "No se encontró ningún auto con ese AUTO / PATENTE.",
      );
      return;
    }
    if (candidatos.length > 1) {
      mostrarMensajeDoc(
        msg,
        "info",
        `Hay ${candidatos.length} autos que coinciden. Escribí la patente o tocá un gasto de la tabla.`,
      );
      return;
    }
    msg.hidden = true;
    hsElegirAuto(candidatos[0], true);
  });

  if (puedeEditar) {
    $("hs-agregar").addEventListener("click", () =>
      vfAbrirModal(usuario, null, hsDespuesDeGuardar),
    );
    $("hs-actualizar").addEventListener("click", () => {
      if (!hsAutoFicha) {
        mostrarMensajeDoc(
          $("hs-mensaje"),
          "error",
          "Primero elegí un auto (buscalo o tocá un gasto de la tabla).",
        );
        return;
      }
      vfAbrirModal(usuario, hsAutoFicha, hsDespuesDeGuardar);
    });
  }

  // Click: mecánico -> filtro MECÁNICO; otra columna -> carga ese auto. Doble click: abre el gasto.
  $("hs-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-numero]");
    if (!tr) return;
    if (e.target.closest(".hs-en-carpeta")) return; // la casilla tiene su propio manejo
    const td = e.target.closest("td");
    clearTimeout(hsTimerClick);
    hsTimerClick = setTimeout(() => {
      const g = hsGastos.find((x) => x.numero === tr.dataset.numero);
      if (!g) return;
      if (td && td.cellIndex === 1) {
        if (!g.mecanico || g.mecanico === "-") return;
        $("hs-mecanico").value = g.mecanico;
      } else {
        $("hs-auto").value = g.auto;
        $("hs-patente").value = g.patente;
        hsActualizarListaPatentes();
      }
      hsAplicarFiltros();
    }, 260);
  });
  // EN CARPETA (columna K): solo ADMLR la puede marcar / desmarcar
  $("hs-tbody").addEventListener("change", (e) => {
    const casilla = e.target.closest(".hs-en-carpeta input");
    if (casilla) hsMarcarEnCarpeta(casilla, usuario);
  });
  $("hs-tbody").addEventListener("dblclick", (e) => {
    const tr = e.target.closest("tr[data-numero]");
    if (!tr) return;
    if (e.target.closest(".hs-en-carpeta")) return;
    clearTimeout(hsTimerClick);
    gastoParaAbrir = tr.dataset.numero;
    navegarA("vehiculos-gastos");
  });

  // Si se llegó desde Autos (VER HISTORIAL), arranca con ese auto
  if (filtroHistorialInicial) {
    $("hs-auto").value = filtroHistorialInicial.id;
    $("hs-patente").value = filtroHistorialInicial.patente;
    filtroHistorialInicial = null;
  }
  cargarHistorial(usuario);
}

// ----- Datos -----
function cargarHistorial(usuario) {
  return Promise.all([
    llamarApiVehiculos("listarGastos", {}, usuario),
    vfCargarDatos(usuario),
  ])
    .then(([res]) => {
      if (!document.getElementById("hs-tbody")) return; // se cambió de página
      hsGastos = res.gastos.sort((a, b) => b.fila - a.fila); // más recientes arriba

      const unicos = (arr) =>
        [...new Set(arr.filter((v) => v && v !== "-"))].sort((a, b) =>
          a.localeCompare(b, "es", { sensitivity: "base" }),
        );
      hsLlenarLista(
        "hs-lista-autos",
        unicos(
          vfDatos.autos.map((a) => a.id).concat(hsGastos.map((g) => g.auto)),
        ),
      );
      hsLlenarLista(
        "hs-lista-mecanicos",
        unicos(hsGastos.map((g) => g.mecanico)),
      );
      hsActualizarListaPatentes();
      hsAplicarFiltros();
    })
    .catch((err) => {
      const tb = document.getElementById("hs-tbody");
      if (tb)
        tb.innerHTML = `<tr><td colspan="10" class="autos-vacio">No se pudo cargar el historial: ${vfEsc(err.message)}</td></tr>`;
    });
}

function hsLlenarLista(id, valores) {
  const lista = document.getElementById(id);
  lista.innerHTML = valores.map((v) => `<option value="${vfEsc(v)}">`).join("");
}

// Después de agregar / actualizar en el modal: refresca la lista y deja elegido ese auto
function hsDespuesDeGuardar(auto) {
  if (!document.getElementById("hs-auto")) return;
  document.getElementById("hs-auto").value = auto.id;
  document.getElementById("hs-patente").value = auto.patente;
  delete vfCarruseles["hs-fotos"];
  hsLlenarLista(
    "hs-lista-autos",
    [
      ...new Set(
        vfDatos.autos.map((a) => a.id).concat(hsGastos.map((g) => g.auto)),
      ),
    ].sort(),
  );
  hsActualizarListaPatentes();
  hsAplicarFiltros();
}

// ----- Filtros -----
function hsPalabrasAuto() {
  return normalizarId(document.getElementById("hs-auto").value)
    .split(" ")
    .filter(Boolean);
}

// Autos de la hoja AUTOS que coinciden con AUTO + PATENTE
function hsAutosFiltrados() {
  if (!vfDatos) return [];
  const palabras = hsPalabrasAuto();
  const patente = vfClave(document.getElementById("hs-patente").value);
  if (!palabras.length && !patente) return [];
  const exacta = vfDatos.autos.filter(
    (a) =>
      palabras.every((p) => normalizarId(a.id).includes(p)) &&
      (!patente || vfClave(a.patente) === patente),
  );
  if (exacta.length || !patente) return exacta;
  return vfDatos.autos.filter(
    (a) =>
      palabras.every((p) => normalizarId(a.id).includes(p)) &&
      vfClave(a.patente).includes(patente),
  );
}

// PATENTE: sugiere las patentes de los autos que coinciden con lo escrito en AUTO
function hsActualizarListaPatentes() {
  if (!vfDatos) return;
  const palabras = hsPalabrasAuto();
  const patentes = vfDatos.autos
    .filter((a) => palabras.every((p) => normalizarId(a.id).includes(p)))
    .map((a) => a.patente);
  hsLlenarLista("hs-lista-patentes", [...new Set(patentes)].sort());
}

function hsAplicarFiltros() {
  const candidatos = hsAutosFiltrados();
  hsMostrarFicha(candidatos.length === 1 ? candidatos[0] : null);
  renderTablaHistorial();
}

function hsElegirAuto(auto, desplazar) {
  document.getElementById("hs-auto").value = auto.id;
  document.getElementById("hs-patente").value = auto.patente;
  hsActualizarListaPatentes();
  hsAplicarFiltros();
  if (desplazar)
    document
      .getElementById("hs-ficha-caja")
      .scrollIntoView({ behavior: "smooth", block: "start" });
}

// La ficha se ve solo cuando hay un único auto elegido
function hsMostrarFicha(auto) {
  const caja = document.getElementById("hs-ficha-caja");
  hsAutoFicha = auto;
  caja.hidden = !auto;
  if (!auto) return;
  vfMostrarAuto("hs", auto);
  vfCarrusel("hs-fotos", auto, hsUsuario);
}

// ----- Tabla -----
function renderTablaHistorial() {
  const palabras = hsPalabrasAuto();
  const patente = vfClave(document.getElementById("hs-patente").value);
  const mecanico = normalizarId(document.getElementById("hs-mecanico").value);

  const visibles = hsGastos.filter(
    (g) =>
      palabras.every((p) => normalizarId(g.auto).includes(p)) &&
      (!patente ||
        (hsAutoFicha
          ? vfClave(g.patente) === patente
          : vfClave(g.patente).includes(patente))) &&
      (!mecanico || normalizarId(g.mecanico).includes(mecanico)),
  );

  const total = visibles.reduce((suma, g) => suma + (Number(g.monto) || 0), 0);
  document.getElementById("hs-contador").textContent =
    `(${visibles.length} de ${hsGastos.length})`;
  document.getElementById("hs-total").textContent =
    `TOTAL: $${formatoMiles(String(total))}`;

  const tbody = document.getElementById("hs-tbody");
  if (!visibles.length) {
    tbody.innerHTML = `<tr><td colspan="10" class="autos-vacio">No hay gastos que coincidan.</td></tr>`;
    return;
  }
  tbody.innerHTML = visibles
    .map(
      (g) => `
      <tr data-numero="${vfEsc(g.numero)}">
        <td>${vfEsc(g.numero)}</td>
        <td class="hs-mecanico" title="Filtrar por este mecánico">${vfEsc(g.mecanico)}</td>
        <td>${vfEsc(g.auto)}</td>
        <td>${vfEsc(g.patente)}</td>
        <td class="hs-desc">${vfEsc(g.descripcion)}</td>
        <td class="hs-monto">${g.monto ? "$" + formatoMiles(String(g.monto)) : ""}</td>
        <td>${vfEsc(g.metodo)}</td>
        <td>${vfEsc(partesFecha(g.fecha).texto)}</td>
        <td><span class="hs-comp hs-comp--${(g.comprobante || "vacio").toLowerCase()}">${vfEsc(g.comprobante)}</span></td>
        <td class="hs-en-carpeta"><input type="checkbox" ${g.enCarpeta ? "checked" : ""} ${hsUsuario.rol === "ADMLR" ? "" : "disabled"}
          title="${hsUsuario.rol === "ADMLR" ? "Marcar si el archivo ya está en la carpeta del auto" : "Solo lectura"}"></td>
      </tr>`,
    )
    .join("");
}

// Guarda al instante la casilla EN CARPETA del gasto
function hsMarcarEnCarpeta(casilla, usuario) {
  const tr = casilla.closest("tr[data-numero]");
  const g = hsGastos.find((x) => x.numero === tr.dataset.numero);
  if (!g) return;
  const valor = casilla.checked;
  casilla.disabled = true;
  llamarApiVehiculos(
    "marcarEnCarpeta",
    { fila: g.fila, numero: g.numero, valor: valor },
    usuario,
  )
    .then((res) => {
      g.enCarpeta = res.enCarpeta;
      g.fila = res.fila;
    })
    .catch((err) => {
      casilla.checked = !valor;
      mostrarMensajeDoc(
        document.getElementById("hs-mensaje"),
        "error",
        `No se pudo guardar el N° ${g.numero}: ${err.message}`,
      );
    })
    .finally(() => (casilla.disabled = false));
}
