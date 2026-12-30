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

// Mijn aanpak en Wat ik kan op desktop: elke stap komt pas tevoorschijn als de vorige op zijn plaats staat.
const stappen = [...document.querySelectorAll(".stap, .kolom")];

if (stappen.length) {
  const metEffect = window.matchMedia("(min-width: 1100px) and (prefers-reduced-motion: no-preference)");
  let gepland = false;

  const toonStappen = () => {
    gepland = false;
    const trede = parseFloat(getComputedStyle(stappen[1]).marginTop);

    stappen.forEach((stap, i) => {
      if (!metEffect.matches || i === 0) {
        stap.style.opacity = "";
        return;
      }
      // Hoe ver deze stap nog van zijn plaats is: 1 = nog een hele trede, 0 = op zijn plaats.
      const afstand = (stap.getBoundingClientRect().top - parseFloat(getComputedStyle(stap).top)) / trede;
      stap.style.opacity = Math.min(1, Math.max(0, (1 - afstand) / 0.7));
    });
  };

  const plan = () => {
    if (!gepland) {
      gepland = true;
      requestAnimationFrame(toonStappen);
    }
  };

  window.addEventListener("scroll", plan, { passive: true });
  window.addEventListener("resize", plan);
  toonStappen();
}
