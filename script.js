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
// Dat gebeurt één keer. Wie terug omhoog scrolt, ziet de sectie gewoon voorbijkomen.
const vast = document.querySelector(".vast");

if (vast) {
  const sectie = vast.parentElement;
  const ruimte = vast.nextElementSibling;
  const items = [...vast.querySelectorAll(".stap, .kolom")];
  const metEffect = window.matchMedia("(min-width: 1100px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
  let gepland = false;
  let verst = 0; // Hoe ver het effect al gevorderd is, van 0 tot 1. Gaat nooit terug.
  let rust;

  const toonItems = () => {
    gepland = false;

    if (metEffect.matches && verst < 1) {
      const gescrold = vast.getBoundingClientRect().top - sectie.getBoundingClientRect().top;
      verst = Math.max(verst, Math.min(1, (gescrold + 1) / ruimte.offsetHeight));
      if (verst === 1) sectie.classList.add("klaar");
    }

    const trede = ruimte.offsetHeight / (items.length - 1);
    items.forEach((item, i) => {
      if (!metEffect.matches || verst === 1 || i === 0) {
        item.style.translate = item.style.opacity = "";
        return;
      }
      // Hoeveel treden dit item nog onder zijn eindplaats staat.
      const rest = Math.max(0, i - verst * (items.length - 1));
      item.style.translate = `0 ${rest * trede}px`;
      item.style.opacity = Math.min(1, Math.max(0, (1 - rest) / 0.7));
    });
  };

  // Haalt na het effect de lege scrollruimte weg, op een moment dat je er niets van ziet.
  const ruimOp = () => {
    if (!sectie.classList.contains("klaar") || !metEffect.matches) return;
    const voor = vast.getBoundingClientRect().top;
    const onderBeeld = sectie.getBoundingClientRect().top >= window.innerHeight;
    // Boven de titel is er enkel witruimte (de marge) en het menu, dus daar valt het niet op.
    const vrij = parseFloat(getComputedStyle(sectie).marginTop) + document.querySelector(".scrollbalk").offsetHeight;
    if (voor > vrij && !onderBeeld) return;

    const pagina = document.documentElement;
    pagina.style.overflowAnchor = "none";
    sectie.classList.add("opgeruimd");
    if (!onderBeeld) {
      window.scrollBy({ top: vast.getBoundingClientRect().top - voor, behavior: "instant" });
    }
    requestAnimationFrame(() => requestAnimationFrame(() => { pagina.style.overflowAnchor = ""; }));
    window.removeEventListener("scroll", bijScroll);
  };

  const plan = () => {
    if (!gepland) {
      gepland = true;
      requestAnimationFrame(toonItems);
    }
  };

  const bijScroll = () => {
    plan();
    clearTimeout(rust);
    rust = setTimeout(ruimOp, 200);
  };

  window.addEventListener("scroll", bijScroll, { passive: true });
  window.addEventListener("resize", plan);
  toonItems();
}
