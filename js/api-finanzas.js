// ===== CONEXIÓN CON LA API DE FINANZAS (Cuaderno, Ingreso/Egreso) =====
const URL_SCRIPT_FINANZAS =
  "https://script.google.com/macros/s/AKfycby0UmuLlBvfs1MfPUn4QLgCkIm0H_1sM6uV9fr-sMzUUIJ4iXcr2a1LFRhW4O4NDpYIvQ/exec";

function llamarApiFinanzas(accion, datos, usuario) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", accion);
  agregarSesion(cuerpo, usuario); // email + clave de sesión
  cuerpo.append("datos", JSON.stringify(datos || {}));
  cuerpo.append(
    "idOperacion",
    Date.now().toString(36) + Math.random().toString(36).slice(2),
  );

  const intentar = () =>
    fetch(URL_SCRIPT_FINANZAS, { method: "POST", body: cuerpo }).then((r) => {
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

// $ con puntos de miles (y decimales si los tiene): 1500 -> "$1.500" | -200 -> "-$200"
function formatoPesos(n) {
  const v = Number(n) || 0;
  const texto = Math.abs(v).toLocaleString("es-AR", {
    maximumFractionDigits: 2,
  });
  return (v < 0 ? "-$" : "$") + texto;
}
