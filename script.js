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

// Mijn aanpak en Wat ik kan op desktop: titel en beschrijving blijven staan,
// en elk item schuift er pas bij als het vorige op zijn plaats staat.
const vast = document.querySelector(".vast");

if (vast) {
  const sectie = vast.parentElement;
  const items = [...vast.querySelectorAll(".stap, .kolom")];
  const metEffect = window.matchMedia("(min-width: 1100px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
  let gepland = false;

  const toonItems = () => {
    gepland = false;
    const trede = vast.nextElementSibling.offsetHeight / (items.length - 1);
    const gescrold = vast.getBoundingClientRect().top - sectie.getBoundingClientRect().top;

    items.forEach((item, i) => {
      if (!metEffect.matches || i === 0) {
        item.style.translate = item.style.opacity = "";
        return;
      }
      // Hoeveel pixels dit item nog onder zijn eindplaats staat.
      const rest = Math.max(0, i * trede - gescrold);
      item.style.translate = `0 ${rest}px`;
      item.style.opacity = Math.min(1, Math.max(0, (1 - rest / trede) / 0.7));
    });
  };

  const plan = () => {
    if (!gepland) {
      gepland = true;
      requestAnimationFrame(toonItems);
    }
  };

  window.addEventListener("scroll", plan, { passive: true });
  window.addEventListener("resize", plan);
  toonItems();
}
