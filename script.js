// Toont de meescrollende balk enkel als er geen ander menu in beeld is.
const scrollbalk = document.querySelector(".scrollbalk");
const menus = document.querySelectorAll(".balk nav");
const inBeeld = new Set();

const kijker = new IntersectionObserver((items) => {
  for (const item of items) {
    if (item.isIntersecting) inBeeld.add(item.target);
    else inBeeld.delete(item.target);
  }
  scrollbalk.classList.toggle("zichtbaar", inBeeld.size === 0);
});

menus.forEach((menu) => kijker.observe(menu));

// Hamburgermenu op gsm: opent en sluit het menu in het groene kader.
const menuknop = document.querySelector(".menuknop");

if (menuknop) {
  const balk = menuknop.closest(".balk");

  const zetMenu = (open) => {
    balk.classList.toggle("open", open);
    menuknop.setAttribute("aria-expanded", open);
  };

  menuknop.addEventListener("click", () => {
    balk.classList.remove("direct");
    zetMenu(!balk.classList.contains("open"));
  });

  // Na een klik op een link sluit het menu meteen, zodat de pagina naar de juiste plek scrolt.
  balk.querySelectorAll("nav a").forEach((link) => link.addEventListener("click", () => {
    balk.classList.add("direct");
    zetMenu(false);
  }));

  document.addEventListener("keydown", (toets) => {
    if (toets.key === "Escape" && balk.classList.contains("open")) {
      zetMenu(false);
      menuknop.focus();
    }
  });
}
