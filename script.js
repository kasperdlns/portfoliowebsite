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

// Mijn aanpak en Wat ik kan op desktop: de sectie blijft staan en elke scroll toont één item.
// Dat gebeurt één keer. Wie terug omhoog scrolt, ziet de sectie gewoon voorbijkomen.
const vast = document.querySelector(".vast");
const metEffect = window.matchMedia("(min-width: 1100px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

if (vast && metEffect.matches) {
  const pagina = document.documentElement;
  const sectie = vast.parentElement;
  const ruimte = vast.nextElementSibling;
  const items = [...vast.querySelectorAll(".stap, .kolom")];

  let getoond = 1;        // Hoeveel items al zichtbaar zijn.
  let klaar = false;      // Alles is getoond.
  let vergrendeld = false; // De pagina staat stil, een scroll telt als "volgend item".
  let vorigeStap = 0;     // Wanneer het laatste item verscheen.
  let vorigWiel = 0;      // Wanneer je laatst naar beneden scrolde.
  let piek = 0;           // De sterkste beweging van de huidige scroll.
  let laagste = Infinity; // Hoe ver de huidige scroll al uitgebold is.
  let sterker = 0;        // Hoeveel bewegingen na elkaar duidelijk sterker zijn: een nieuwe scroll.
  let rust;

  items.slice(1).forEach((item) => item.classList.add("wacht"));

  const gescrold = () => vast.getBoundingClientRect().top - sectie.getBoundingClientRect().top;

  // Staat de sectie op haar vaste plek in beeld? (Op een pixel na, door afronding.)
  const staatVast = () => Math.abs(vast.getBoundingClientRect().top - parseFloat(getComputedStyle(vast).top)) < 2;

  // Zolang de pagina stilstaat, mag een scroll (en het uitbollen ervan) haar niet verschuiven.
  const houTegen = (e) => {
    if (e.cancelable && !e.ctrlKey) e.preventDefault();
  };

  const vergrendel = () => {
    vergrendeld = true;
    window.addEventListener("wheel", houTegen, { passive: false });
    vorigeStap = performance.now();
    piek = 0;
    laagste = Infinity;
    pagina.style.scrollbarGutter = "stable";
    pagina.style.overflowY = "hidden";
    // Terug naar het begin van de scrollruimte. Dat zie je niet, want de sectie staat vast.
    // Zo staat ze al op haar gewone plek en verschuift er niets als de ruimte straks verdwijnt.
    window.scrollBy({ top: -gescrold(), behavior: "instant" });
  };

  const ontgrendel = () => {
    vergrendeld = false;
    window.removeEventListener("wheel", houTegen);
    pagina.style.overflowY = pagina.style.scrollbarGutter = "";
  };

  // Haalt de scrollruimte weg zonder dat het beeld verspringt.
  const ruimOp = () => {
    const onderBeeld = sectie.getBoundingClientRect().top >= window.innerHeight;
    const voor = vast.getBoundingClientRect().top;
    // Boven de titel is er enkel witruimte (de marge) en het menu, dus daar valt het niet op.
    const vrij = parseFloat(getComputedStyle(sectie).marginTop) + document.querySelector(".scrollbalk").offsetHeight;
    if (voor > vrij && !onderBeeld) return;

    pagina.style.overflowAnchor = "none";
    sectie.classList.add("opgeruimd");
    const verschil = vast.getBoundingClientRect().top - voor;
    if (!onderBeeld && Math.abs(verschil) >= 1) window.scrollBy({ top: verschil, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => { pagina.style.overflowAnchor = ""; }));
    if (!vergrendeld) stop();
  };

  // Wat onder de sectie staat (zoals de footer) komt samen met het laatste item rustig in beeld.
  const toonVervolg = () => {
    const vervolg = [...document.querySelectorAll("main > *, footer")]
      .filter((deel) => sectie.compareDocumentPosition(deel) & Node.DOCUMENT_POSITION_FOLLOWING);
    vervolg.forEach((deel) => deel.animate(
      [{ opacity: 0, translate: "0 60px" }, { opacity: 1, translate: "0 0" }],
      { duration: 500, easing: "ease-out" },
    ));
  };

  const toonVolgende = () => {
    items[getoond].classList.remove("wacht");
    getoond += 1;
    vorigeStap = performance.now();
    piek = 0;
    laagste = Infinity;
    if (getoond === items.length) {
      klaar = true;
      ruimOp();
      toonVervolg();
    }
  };

  const laatLos = () => {
    if (!vergrendeld) return;
    clearTimeout(rust);
    ontgrendel();
    stop();
  };

  // Na het laatste item: pas loslaten als de scroll helemaal uitgebold is.
  const wachtOpRust = () => {
    clearTimeout(rust);
    rust = setTimeout(laatLos, Math.max(250, 700 - (performance.now() - vorigeStap)));
  };

  const bijWiel = (e) => {
    if (e.ctrlKey) return;
    if (vergrendeld && klaar) wachtOpRust();
    if (!e.deltaY) return;
    const nu = e.timeStamp; // Het moment van de beweging zelf, ook als de browser even achterloopt.

    if (e.deltaY < 0) {
      if (vergrendeld) klaar ? laatLos() : ontgrendel();
      vorigWiel = 0;
      return;
    }

    const kracht = Math.abs(e.deltaY);
    const pauze = nu - vorigWiel;
    vorigWiel = nu;
    if (!vergrendeld) {
      bijScroll();
      return;
    }

    // Een trackpad bolt na het loslaten nog even uit. Dat mag niet als een nieuwe scroll tellen.
    const sinds = nu - vorigeStap;
    if (klaar) {
      // Voorzichtiger dan bij de andere items: één hapering mag de pagina niet laten doorschieten.
      sterker = kracht > 8 && kracht > laagste * 2 ? sterker + 1 : 0;
      laagste = Math.min(laagste, kracht);
      if (sinds > 700 && (pauze > 200 || sterker > 1)) laatLos();
      return;
    }

    const nieuw = pauze > 120
      || (sinds > 300 && kracht > 8 && kracht > laagste * 2)
      || (sinds > 800 && kracht > 4 && kracht >= piek * 0.8);
    laagste = kracht >= piek ? kracht : Math.min(laagste, kracht);
    piek = Math.max(piek, kracht);

    if (nieuw) {
      toonVolgende();
      if (klaar) wachtOpRust();
    }
  };

  const bijToets = (e) => {
    if (e.target.closest("a, button") && e.key !== "PageDown" && e.key !== "ArrowDown") return;
    const omlaag = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
    if (omlaag) vorigWiel = performance.now();
    if (!vergrendeld) return;

    if (omlaag) {
      e.preventDefault();
      if (!klaar) toonVolgende();
      if (klaar) laatLos();
    } else if (["ArrowUp", "PageUp", "Home", "End", " "].includes(e.key)) {
      klaar ? laatLos() : ontgrendel();
    }
  };

  const bijScroll = () => {
    if (vergrendeld && klaar) return;
    clearTimeout(rust);
    if (vergrendeld) {
      // Een klik in het menu brengt je ergens anders heen: dan laten we los.
      if (staatVast()) return;
      ontgrendel();
    }

    const ver = gescrold();
    const zelfGescrold = performance.now() - vorigWiel < 400;
    if (!klaar && zelfGescrold && ver > 0) {
      vergrendel();
    } else if (ver >= ruimte.offsetHeight - 1) {
      // Voorbij gegaan via een link of de scrollbalk: alles gewoon tonen.
      klaar = true;
      items.forEach((item) => item.classList.remove("wacht"));
      sectie.classList.add("klaar");
      rust = setTimeout(ruimOp, 200);
    }
  };

  // Wordt het venster te klein voor het effect, dan staat alles er gewoon.
  const bijVenster = () => {
    if (metEffect.matches) return;
    ontgrendel();
    items.forEach((item) => item.classList.remove("wacht"));
    sectie.classList.add("opgeruimd");
    stop();
  };

  const stop = () => {
    window.removeEventListener("wheel", bijWiel);
    window.removeEventListener("keydown", bijToets);
    window.removeEventListener("scroll", bijScroll);
    metEffect.removeEventListener("change", bijVenster);
  };

  window.addEventListener("wheel", bijWiel, { passive: true });
  window.addEventListener("keydown", bijToets);
  window.addEventListener("scroll", bijScroll, { passive: true });
  metEffect.addEventListener("change", bijVenster);
}
