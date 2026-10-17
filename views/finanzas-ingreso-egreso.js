// ===== FINANZAS - INGRESO / EGRESO =====
let ieEditando = null; // movimiento abierto desde el Cuaderno

function renderFinanzasIngresoEgreso(usuario) {
  const esADMLR = usuario.rol === "ADMLR";
  const main = document.getElementById("app-main");
  ieEditando = null;

  const opcionesProvincia = esADMLR
    ? `<option value="LA RIOJA">LA RIOJA</option><option value="CATAMARCA">CATAMARCA</option>`
    : `<option value="CATAMARCA">CATAMARCA</option>`;

  main.innerHTML = `
    <section class="doc-form-section">
      <form class="doc-form" id="form-ie" autocomplete="off" novalidate>
        <div class="ie-layout">
          <div class="ie-botones">
            <button type="button" class="au-btn" id="ie-guardar" title="Guardar movimiento">
              <img src="img/botones/boton-guardar.png" alt="Guardar"></button>
            <button type="button" class="au-btn" id="ie-actualizar" title="Guardar cambios" hidden>
              <img src="img/botones/boton-actualizar.png" alt="Actualizar"></button>
            <button type="button" class="au-btn" id="ie-limpiar" title="Limpiar formulario">
              <img src="img/botones/boton-limpiar.png" alt="Limpiar"></button>
          </div>

          <div class="ie-campos">
            <div class="doc-form-row">
              <div class="doc-field">
                <label for="ie-tipo">TIPO</label>
                <select id="ie-tipo">
                  <option value="">Seleccionar...</option>
                  <option value="INGRESO">INGRESO</option>
                  <option value="EGRESO">EGRESO</option>
                </select>
              </div>
              <div class="doc-field">
                <label for="ie-monto">MONTO</label>
                <div class="doc-input-monto">
                  <span>$</span>
                  <input type="text" id="ie-monto" inputmode="numeric">
                </div>
              </div>
              <div class="doc-field">
                <label for="ie-metodo">MÉTODO</label>
                <select id="ie-metodo">
                  <option value="">Seleccionar...</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                  <option value="EFECTIVO">EFECTIVO</option>
                </select>
              </div>
            </div>

            <div class="doc-form-row ie-fila-obs">
              <div class="doc-field doc-field--grow doc-field--textarea">
                <label for="ie-obs">OBS</label>
                <textarea id="ie-obs" rows="3"></textarea>
              </div>
              <div class="ie-col">
                <div class="doc-field">
                  <label for="ie-fecha">FECHA</label>
                  <input type="date" id="ie-fecha">
                </div>
                <div class="doc-field">
                  <label for="ie-provincia">PROVINCIA</label>
                  <select id="ie-provincia" ${esADMLR ? "" : "disabled"}>${opcionesProvincia}</select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p class="doc-form-mensaje" id="ie-mensaje" hidden></p>
      </form>

      <div class="autos-tabla-wrap">
        <div class="autos-tabla-titulo" id="ie-titulo-previa">VISTA PREVIA</div>
        <div class="autos-tabla-scroll">
          <table class="autos-tabla cu-tabla">
            <thead>
              <tr>
                <th>INGRESO</th><th>EGRESO</th><th>OBSERVACIÓN</th>
                <th>MÉTODO</th><th>FECHA</th><th>PROVINCIA</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="cu-ingreso" id="ie-p-ingreso"></td>
                <td class="cu-egreso" id="ie-p-egreso"></td>
                <td class="cu-obs" id="ie-p-obs"></td>
                <td id="ie-p-metodo"></td>
                <td id="ie-p-fecha"></td>
                <td id="ie-p-provincia"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  const $ = (id) => document.getElementById(id);
  const msg = $("ie-mensaje");

  // Vista previa en tiempo real + formato del monto
  const form = $("form-ie");
  form.addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");
    if (e.target.id === "ie-monto")
      e.target.value = formatoMiles(e.target.value);
    actualizarPreviaIE();
  });
  form.addEventListener("change", actualizarPreviaIE);

  $("ie-guardar").addEventListener("click", () =>
    enviarMovimientoIE("guardar", usuario),
  );
  $("ie-actualizar").addEventListener("click", () =>
    enviarMovimientoIE("actualizar", usuario),
  );
  $("ie-limpiar").addEventListener("click", () => {
    limpiarFormularioIE(usuario);
    msg.hidden = true;
  });

  limpiarFormularioIE(usuario);

  // Si se llegó desde el Cuaderno, abre ese movimiento para editarlo
  if (movimientoParaEditar && esADMLR) {
    const fila = movimientoParaEditar;
    movimientoParaEditar = null;
    abrirMovimientoIE(fila, usuario);
  }
  movimientoParaEditar = null;
}

// ----- Formulario -----
function provinciaPorDefectoIE(usuario) {
  if (usuario.rol !== "ADMLR") return "CATAMARCA";
  const p = String(usuario.provincia || "")
    .trim()
    .toUpperCase();
  return p === "CATAMARCA" ? "CATAMARCA" : "LA RIOJA";
}

function limpiarFormularioIE(usuario) {
  const $ = (id) => document.getElementById(id);
  $("form-ie").reset();
  $("ie-fecha").value = hoyISO();
  $("ie-provincia").value = provinciaPorDefectoIE(usuario);
  document
    .querySelectorAll("#form-ie .is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
  ieEditando = null;
  modoEdicionIE(false);
  actualizarPreviaIE();
}

function modoEdicionIE(editando) {
  document.getElementById("ie-guardar").hidden = editando;
  document.getElementById("ie-actualizar").hidden = !editando;
  document.getElementById("ie-titulo-previa").textContent = editando
    ? "VISTA PREVIA – EDITANDO MOVIMIENTO"
    : "VISTA PREVIA";
}

function datosIE() {
  const v = (id) => document.getElementById(id).value.trim();
  return {
    tipo: v("ie-tipo"),
    monto: soloDigitos(v("ie-monto")),
    metodo: v("ie-metodo"),
    observacion: v("ie-obs"),
    fecha: v("ie-fecha"),
    provincia: v("ie-provincia"),
  };
}

function actualizarPreviaIE() {
  const d = datosIE();
  const monto = d.monto ? formatoPesos(Number(d.monto)) : "";
  const poner = (id, texto) =>
    (document.getElementById(id).textContent = texto);
  poner("ie-p-ingreso", d.tipo === "INGRESO" ? monto : "");
  poner("ie-p-egreso", d.tipo === "EGRESO" ? monto : "");
  poner("ie-p-obs", d.observacion);
  poner("ie-p-metodo", d.metodo);
  poner("ie-p-fecha", d.fecha ? partesFecha(d.fecha).texto : "");
  poner("ie-p-provincia", d.provincia);
}

// ----- Abrir un movimiento desde el Cuaderno -----
function abrirMovimientoIE(fila, usuario) {
  const $ = (id) => document.getElementById(id);
  const msg = $("ie-mensaje");
  mostrarMensajeDoc(msg, "info", "Abriendo el movimiento...");

  llamarApiFinanzas("obtenerMovimiento", { fila: fila }, usuario)
    .then((res) => {
      const m = res.movimiento;
      ieEditando = m;
      $("ie-tipo").value = m.ingreso ? "INGRESO" : "EGRESO";
      $("ie-monto").value = formatoMiles(
        String(Math.round(m.ingreso || m.egreso)),
      );
      $("ie-metodo").value = METODOS_IE.includes(m.metodo) ? m.metodo : "";
      $("ie-obs").value = m.observacion;
      $("ie-fecha").value = m.fecha || hoyISO();
      $("ie-provincia").value =
        m.provincia === "CATAMARCA" ? "CATAMARCA" : "LA RIOJA";
      modoEdicionIE(true);
      actualizarPreviaIE();
      mostrarMensajeDoc(
        msg,
        "info",
        "Editando el movimiento. Hacé los cambios y tocá 🔄 para guardarlos.",
      );
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message));
}

const METODOS_IE = ["TRANSFERENCIA", "EFECTIVO"];

// ----- Guardar / Actualizar -----
function enviarMovimientoIE(modo, usuario) {
  const msg = document.getElementById("ie-mensaje");

  if (modo === "actualizar" && !ieEditando) {
    mostrarMensajeDoc(
      msg,
      "error",
      "Para modificar un movimiento, abrilo desde el Cuaderno.",
    );
    return;
  }
  if (
    !validarCampos(["ie-tipo", "ie-monto", "ie-metodo", "ie-obs", "ie-fecha"])
  ) {
    mostrarMensajeDoc(msg, "error", "Completá los campos marcados.");
    return;
  }

  const datos = datosIE();
  if (modo === "actualizar") {
    datos.fila = ieEditando.fila;
    datos.original = {
      ingreso: ieEditando.ingreso,
      egreso: ieEditando.egreso,
      fecha: ieEditando.fecha,
      observacion: ieEditando.observacion,
    };
  }

  const botones = document.querySelectorAll("#form-ie .au-btn");
  botones.forEach((b) => (b.disabled = true));
  mostrarMensajeDoc(
    msg,
    "info",
    modo === "guardar" ? "Guardando..." : "Guardando cambios...",
  );

  llamarApiFinanzas(
    modo === "guardar" ? "guardarMovimiento" : "actualizarMovimiento",
    datos,
    usuario,
  )
    .then((res) => {
      const m = res.movimiento;
      const titulo =
        modo === "actualizar"
          ? "Movimiento actualizado"
          : m.tipo === "INGRESO"
            ? "Ingreso cargado"
            : "Egreso cargado";
      const obsCorta =
        m.observacion.length > 60
          ? m.observacion.slice(0, 57) + "..."
          : m.observacion;

      mostrarMensajeDoc(
        msg,
        "ok",
        `${titulo}: ${formatoPesos(m.monto)} – ${obsCorta} (${m.provincia})`,
      );
      registrarActividad(
        "FINANZAS",
        titulo,
        `${formatoPesos(m.monto)} – ${obsCorta} – ${m.provincia}`,
        usuario.nombre,
      ).catch(() => {});

      if (modo === "guardar") {
        limpiarFormularioIE(usuario);
        document.getElementById("ie-monto").focus();
      } else {
        // Queda abierto con los datos nuevos (por si hay que corregir otra cosa)
        ieEditando = {
          fila: m.fila,
          ingreso: m.tipo === "INGRESO" ? m.monto : 0,
          egreso: m.tipo === "EGRESO" ? m.monto : 0,
          fecha: m.fecha,
          observacion: m.observacion,
        };
      }
    })
    .catch((err) => mostrarMensajeDoc(msg, "error", err.message))
    .finally(() => botones.forEach((b) => (b.disabled = false)));
}
