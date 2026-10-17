// ===== CONEXIÓN CON LA API DE COBRANZAS (CONTROL DE RECIBOS) =====
const URL_SCRIPT_COBRANZAS =
  "https://script.google.com/macros/s/AKfycbwR5aUAHGvocepA-bxXY_MAXh_Y6CwbLNgT9TTrtG1BnE_hrH5-QGF8py-LW8494PwJ8w/exec";

function llamarApiCobranzas(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos || {}));
  cuerpo.append(
    "idOperacion",
    Date.now().toString(36) + Math.random().toString(36).slice(2),
  );

  const intentar = () =>
    fetch(URL_SCRIPT_COBRANZAS, { method: "POST", body: cuerpo }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });

  return intentar()
    .catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(intentar))
    .then((res) => {
      revisarSesion(res);
      if (!res.ok) throw new Error(res.error || "Error desconocido");
      return res;
    });
}
