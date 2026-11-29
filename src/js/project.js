// Projectpagina: alle beelden naast elkaar, magnetisch gecentreerd, met optionele tooltips.
// Zonder JavaScript blijft de baan gewoon scrollbaar (de magneet zelf is CSS: scroll-snap).
(() => {
  const baan = document.querySelector("[data-baan]");
  if (!baan) return;
  const beelden = [...baan.querySelectorAll(".p-beeld")];
  if (!beelden.length) return;

  const minderBeweging = matchMedia("(prefers-reduced-motion: reduce)");
  const gedrag = () => (minderBeweging.matches ? "auto" : "smooth");
  const num = (v) => parseFloat(v) || 0;

  // 1. Eerste en laatste beeld ook kunnen centreren, en brede beelden herkennen
  //    (breder dan het scherm: die lijnen links uit zodat je er helemaal doorheen kunt scrollen).
  function meet() {
    const breedte = baan.clientWidth;
    const gap = num(getComputedStyle(baan).columnGap);
    beelden.forEach((b) => b.classList.toggle("is-breed", b.offsetWidth > breedte + 1));
    const rand = (b) => (b.classList.contains("is-breed") ? 0 : Math.max(0, (breedte - b.offsetWidth) / 2 - gap));
    baan.style.setProperty("--rand-voor", rand(beelden[0]) + "px");
    baan.style.setProperty("--rand-achter", rand(beelden[beelden.length - 1]) + "px");
  }
  meet();
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(meet);   // ook als een beeld klaar is met laden en dus zijn breedte krijgt
    ro.observe(baan);
    beelden.forEach((b) => ro.observe(b));
  } else {
    addEventListener("resize", meet);
    baan.querySelectorAll("img").forEach((i) => i.addEventListener("load", meet));
  }

  // 2. Navigeren van beeld naar beeld
  function huidig() {
    const midden = baan.scrollLeft + baan.clientWidth / 2;
    let beste = 0;
    let afstand = Infinity;
    beelden.forEach((b, i) => {
      const links = b.offsetLeft;
      const rechts = links + b.offsetWidth;
      const d = midden < links ? links - midden : midden > rechts ? midden - rechts : 0;
      const dMidden = Math.abs(links + b.offsetWidth / 2 - midden);
      if (d < afstand || (d === afstand && dMidden < Math.abs(beelden[beste].offsetLeft + beelden[beste].offsetWidth / 2 - midden))) {
        afstand = d;
        beste = i;
      }
    });
    return beste;
  }

  const naar = (links) => baan.scrollTo({ left: Math.max(0, links), behavior: gedrag() });

  function ga(index, richting) {
    const b = beelden[index];
    const marge = num(getComputedStyle(b).scrollMarginLeft);
    if (b.classList.contains("is-breed")) {
      // naar een breed beeld: vooruit = begin ervan, terug = einde ervan
      naar(richting < 0 ? b.offsetLeft + b.offsetWidth - baan.clientWidth + marge : b.offsetLeft - marge);
    } else {
      naar(b.offsetLeft + b.offsetWidth / 2 - baan.clientWidth / 2);
    }
  }

  function stap(richting) {
    const i = huidig();
    const b = beelden[i];
    if (b.classList.contains("is-breed")) {
      // eerst door het brede beeld heen scrollen, daarna pas naar het volgende
      const zicht0 = baan.scrollLeft;
      const zicht1 = zicht0 + baan.clientWidth;
      const links = b.offsetLeft;
      const rechts = links + b.offsetWidth;
      if (richting > 0 && rechts - zicht1 > 8) return naar(Math.min(zicht0 + baan.clientWidth * 0.8, rechts - baan.clientWidth));
      if (richting < 0 && zicht0 - links > 8) return naar(Math.max(zicht0 - baan.clientWidth * 0.8, links));
    }
    const doel = Math.min(beelden.length - 1, Math.max(0, i + richting));
    if (doel !== i) ga(doel, richting);
  }

  // Muiswiel (en verticaal vegen op een trackpad): één beeld per beweging.
  // Zijwaarts vegen laat ik aan de browser over, die gebruikt de magneet zelf.
  let laatsteWiel = 0;
  let laatsteStap = 0;
  let gebruikt = false;
  baan.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      sluitTips();
      const nu = performance.now();
      if (nu - laatsteWiel > 180) gebruikt = false;    // pauze = nieuwe beweging
      laatsteWiel = nu;
      const krachtig = Math.abs(e.deltaY) >= 60 && nu - laatsteStap > 500;   // blijven draaien met een muiswiel
      if ((gebruikt && !krachtig) || Math.abs(e.deltaY) < 3) return;
      gebruikt = true;
      laatsteStap = nu;
      stap(e.deltaY > 0 ? 1 : -1);
    },
    { passive: false }
  );

  // Pijltjestoetsen, Home en End (als de baan of een beeld focus heeft)
  baan.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") stap(1);
    else if (e.key === "ArrowLeft") stap(-1);
    else if (e.key === "Home") ga(0, -1);
    else if (e.key === "End") ga(beelden.length - 1, 1);
    else return;
    e.preventDefault();
    sluitTips();
  });

  // 3. Tooltips: hover en focus regelt de CSS; klikken of tikken zet de tooltip vast
  function sluitTips() {
    baan.querySelectorAll(".p-beeld.is-open").forEach((f) => f.classList.remove("is-open"));
  }
  baan.addEventListener("click", (e) => {
    const knop = e.target.closest(".p-knop");
    if (!knop) return;
    const figuur = knop.closest(".p-beeld");
    const open = figuur.classList.contains("is-open");
    sluitTips();
    if (!open) figuur.classList.add("is-open");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".p-knop")) sluitTips();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") sluitTips();
  });
})();
