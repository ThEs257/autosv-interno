// ===== CONEXIÓN CON LA API DE FACTURACIÓN =====
const URL_SCRIPT_FACTURACION =
  "https://script.google.com/macros/s/AKfycbzG8XIdG51fovXqwP2KpMdg_ISTFlWRpJk1J5lip8wKCZPlsRiAAjRe8Z6AqS0j5qp6sA/exec";

function llamarApiFacturacion(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos || {}));
  cuerpo.append(
    "idOperacion",
    Date.now().toString(36) + Math.random().toString(36).slice(2),
  );

  const intentar = () =>
    fetch(URL_SCRIPT_FACTURACION, { method: "POST", body: cuerpo }).then(
      (r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      },
    );

  return intentar()
    .catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(intentar))
    .then((res) => {
      revisarSesion(res);
      if (!res.ok) throw new Error(res.error || "Error desconocido");
      return res;
    });
}
