const GOOGLE_CLIENT_ID =
  "990662443906-3r7e7svvlsp7m1h3rklc8c4qvbt3ge69.apps.googleusercontent.com";
const URL_SCRIPT_USUARIOS =
  "https://script.google.com/macros/s/AKfycbyPMUek_g0IzK6VTRxp0sT2VUR0kiDNGeNTIzMXldjQOQ_UZJsfj9PappKuAPbePX0ygg/exec";

function iniciarLogin() {
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: manejarRespuestaGoogle,
  });
  google.accounts.id.renderButton(document.getElementById("google-btn"), {
    theme: "filled_black",
    size: "large",
    shape: "pill",
    text: "signin_with",
  });
}

// Manda a la API el comprobante firmado por Google (no solo el email).
// La API lo verifica con Google y devuelve una clave de sesión.
function manejarRespuestaGoogle(respuesta) {
  document.getElementById("google-btn").hidden = true;
  document.getElementById("texto-verificando").hidden = false;

  const cuerpo = new URLSearchParams();
  cuerpo.append("accion", "login");
  cuerpo.append("credential", respuesta.credential);

  fetch(URL_SCRIPT_USUARIOS, { method: "POST", body: cuerpo })
    .then((res) => res.json())
    .then((data) => {
      if (data.existe && data.token) {
        const usuario = {
          email: data.email,
          nombre: data.nombre,
          rol: data.rol,
          area: data.area,
          provincia: data.provincia,
          token: data.token,
        };
        sessionStorage.setItem("autosv_usuario", JSON.stringify(usuario));
        mostrarBienvenida(usuario);
      } else {
        mostrarAccesoNoAutorizado();
      }
    })
    .catch(() => mostrarAccesoNoAutorizado());
}

// Lo usan todas las APIs: agrega la clave de sesión al pedido
function agregarSesion(cuerpo, usuario) {
  cuerpo.append("usuario", usuario.email);
  cuerpo.append("token", usuario.token || "");
}

// Si la API dice que la sesión no vale más, se vuelve al login
function revisarSesion(res) {
  if (res && res.sesionVencida) {
    sessionStorage.removeItem("autosv_usuario");
    location.reload();
  }
  return res;
}

document.addEventListener("DOMContentLoaded", () => {
  const guardado = sessionStorage.getItem("autosv_usuario");
  const usuario = guardado ? JSON.parse(guardado) : null;
  if (usuario && usuario.token) {
    mostrarBienvenida(usuario, true);
  } else {
    sessionStorage.removeItem("autosv_usuario"); // sesiones viejas sin clave
    iniciarLogin();
  }
});
