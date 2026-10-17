document.addEventListener("DOMContentLoaded", () => {
  const anioSpan = document.getElementById("footer-year");
  if (anioSpan) anioSpan.textContent = new Date().getFullYear();

  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("header-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const abierto = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", abierto);
    });
  }
});
