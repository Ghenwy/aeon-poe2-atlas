(() => {
  const $ = (id) => document.getElementById(id), guia = (id) => `../guias/clases/${ATLAS.builds[id].clase}.html#${id}`;

  /* Las seis puertas de la entrada. Debajo se ve cómo se usa la que toques, una cada vez, y un enlace a una de ellas también la abre */
  const puertas = [...document.querySelectorAll(".puertas a")], fichas = [...document.querySelectorAll(".herramienta")];
  function abrir(id) {
    for (const f of fichas) f.hidden = f.id !== id;
    for (const p of puertas) p.hash === `#${id}` ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current");
  }
  function delEnlace() {
    const ficha = fichas.find((f) => `#${f.id}` === location.hash);
    if (!ficha) return;
    abrir(ficha.id);
    ficha.scrollIntoView();
  }
  for (const p of puertas) p.onclick = () => abrir(p.hash.slice(1));  // antes de que el navegador vaya hacia ella
  addEventListener("hashchange", delEnlace);
  document.querySelector(".herramientas").classList.add("una");
  abrir("companion");
  delEnlace();

  /* El ejército que se levanta, con los que ya tienen las cuatro medidas. Se empieza por el que diga ?e= o por el de fuego, y se pasa revista con las flechas. */
  const ids = ATLAS.clases.flatMap((c) => c.builds).filter((id) => Ejercito.MEDIDAS.every(([k]) => ATLAS.builds[id][k] !== null));
  const pedido = new URLSearchParams(location.search).get("e"), inicial = ids.includes(pedido) ? pedido : "bruja-fuego";
  /* Está a media página: se prepara cuando te acercas y se levanta, una sola vez, cuando ya lo tienes delante */
  const cuando = (margen, hacer) => new IntersectionObserver((avisos, yo) => { if (avisos.at(-1).isIntersecting) { yo.disconnect(); hacer(); } }, { rootMargin: margen }).observe($("hueste"));
  cuando("700px", () => {
    const escena = Legion.montar($("escena"), { foco: 0.655, libre: -0.34, mando: $("mando"), lider: Ejercito.manda(ATLAS.builds[inicial]), plan: Ejercito.plan(ATLAS.builds[inicial]) });
    const mando = Mando.montar(escena, {
      ids, inicial,
      alCambiar(ej, id) { $("ejercito").textContent = ej.n; $("ejercito").href = guia(id); },
    });
    cuando("-45% 0px", () => setTimeout(mando.llenar, 300));
  });

  /* Por dónde vas. Cada momento tiene su camino, y se empieza por el primero. La línea une las medallas, estén en fila o una debajo de otra */
  const rutas = [...document.querySelectorAll("[data-ruta]")], momentos = [...document.querySelectorAll("[data-momento]")];
  function ver(cual) {
    rutas.forEach((r) => r.hidden = r.dataset.ruta !== cual);
    momentos.forEach((b) => b.setAttribute("aria-pressed", b.dataset.momento === cual));
  }
  for (const b of momentos) b.onclick = () => ver(b.dataset.momento);
  $("momentos").hidden = false;
  $("empieza").classList.add("con-momento");
  for (const lista of document.querySelectorAll(".ruta-pasos")) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    lista.prepend(svg);
    new ResizeObserver(() => {
      const caja = lista.getBoundingClientRect(), d = [...lista.querySelectorAll(".medalla")].map((m, i) => {
        const r = m.getBoundingClientRect();
        return `${i ? "L" : "M"}${(r.left + r.width / 2 - caja.left).toFixed(1)} ${(r.top + r.height / 2 - caja.top).toFixed(1)}`;
      }).join("");
      svg.innerHTML = `<path class="halo" d="${d}"/><path class="hecho" d="${d}"/>`;
    }).observe(lista);
  }
  ver("empiezo");

  /* A quien no sabe cuál coger se le dice uno, y por qué. La frase es la de las guías */
  const primero = ids.find((id) => ATLAS.builds[id].empieza);
  if (primero) {
    const b = ATLAS.builds[primero];
    $("primero").innerHTML = `<span>¿No sabes cuál? Empieza por <a href="${guia(primero)}">${b.n}</a>, de ${Ejercito.clase(b)}. ${b.empieza}</span>`;
    $("primero").hidden = false;
  }

  /* Cuántos ejércitos tiene cada clase */
  for (const e of document.querySelectorAll("[data-cuantos]")) {
    const { length } = ATLAS.clases.find((c) => c.id === e.dataset.cuantos).builds;
    e.textContent = length > 1 ? `${length} ejércitos` : "Un ejército";
  }
})();
