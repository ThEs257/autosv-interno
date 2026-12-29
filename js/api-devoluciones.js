// ===== CONEXIÓN CON LA API DE DEVOLUCIONES =====
// Pegá acá la URL /exec de la implementación del proyecto "API Devoluciones"
const URL_SCRIPT_DEVOLUCIONES =
  "https://script.google.com/macros/s/AKfycbyuJlwfG7e9iLfNBeVSY_Zn_JfB2TRaShOwiDhSHorzzuXiSMwCGqHNIiS4v4abfSubpw/exec";

function llamarApiDevoluciones(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos || {}));
  cuerpo.append(
    "idOperacion",
    Date.now().toString(36) + Math.random().toString(36).slice(2),
  );

  const intentar = () =>
    fetch(URL_SCRIPT_DEVOLUCIONES, { method: "POST", body: cuerpo }).then(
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
