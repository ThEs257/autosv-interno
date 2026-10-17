// ===== CONEXIÓN CON LA API DE VEHÍCULOS (Autos, y más adelante Gastos / Historial) =====
const URL_SCRIPT_VEHICULOS =
  "https://script.google.com/macros/s/AKfycbyk0bEBjAmwJmXphIzSkuU5tGjvmu3ag0Nmy9AknHponC-a0WuyJIQWGIfLdlRThQwz/exec";

// Llama a la API. Reintenta 1 vez si Google no deja leer la respuesta;
// el idOperacion evita que el reintento duplique un alta o una modificación
function llamarApiVehiculos(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos || {}));
  cuerpo.append(
    "idOperacion",
    Date.now().toString(36) + Math.random().toString(36).slice(2),
  );

  const intentar = () =>
    fetch(URL_SCRIPT_VEHICULOS, { method: "POST", body: cuerpo }).then((r) => {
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
