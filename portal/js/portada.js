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

  /* El ejército que se levanta, con los que ya tienen las cuatro medidas. Se empieza por el que diga ?e=, por el tuyo o por el de fuego, y se pasa revista con las flechas. */
  const ids = ATLAS.clases.flatMap((c) => c.builds).filter((id) => Ejercito.MEDIDAS.every(([k]) => ATLAS.builds[id][k] !== null));
  const lee = (clave) => { try { return JSON.parse(localStorage.getItem(clave)) || {}; } catch { return {}; } };
  /* Por dónde ibas: el nivel que pusiste en una guía o el de tu personaje en el optimizador, lo último de los dos */
  function ibas() {
    const { personajes = [], cual, ejercito, leido } = lee("aeon-optimizador-v1");
    return [...Object.values(lee("aeon-nivel")), { nivel: personajes[cual]?.nivel, guia: ejercito, cuando: +new Date(leido) }]
      .filter((x) => x.nivel && ids.includes(x.guia)).sort((a, b) => b.cuando - a.cuando)[0];
  }
  const tuyo = ibas(), pedido = new URLSearchParams(location.search).get("e"), inicial = ids.includes(pedido) ? pedido : tuyo?.guia ?? "bruja-fuego";
  if (tuyo) {
    const aTuNivel = `${guia(tuyo.guia)}-nivel`, parada = $("a-tu-nivel").firstElementChild;
    Object.assign($("empezar"), { href: aTuNivel, textContent: `Seguir a nivel ${tuyo.nivel}` });
    parada.href = aTuNivel;
    parada.querySelector("span:not(.medalla)").textContent = `${ATLAS.builds[tuyo.guia].n}, nivel ${tuyo.nivel}: tropa, gemas y objetos de hoy.`;
  }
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

  /* Por dónde vas. Cada momento tiene su camino, y se empieza por el tuyo si sabemos tu nivel. La línea une las medallas, estén en fila o una debajo de otra */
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
  ver(!tuyo ? "empiezo" : tuyo.nivel < 65 ? "campana" : "mapas");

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

  /* Lo que llevas en PathFinder. Está en la misma web, así que su progreso se lee aquí sin cuentas ni servidores. Sus guiones solo bajan si hay algo guardado.
     Las reglas son las de su panel: solo cuenta lo que la campaña ya ha dejado atrás. Un perfil sin registro solo sabe su zona */
  const DE_PATHFINDER = ["act1", "areas", "permanents", "itineraries", "left"];
  async function atras() {
    const { profiles = [], active } = lee("aeon-campaign-act1-v1"), p = profiles[active] ?? profiles[0];
    if (!p || !Object.keys(p.status ?? {}).length) return;
    for (const n of DE_PATHFINDER) await new Promise((bien, mal) => document.head.append(Object.assign(document.createElement("script"), { src: `../pathfinder/src/${n}.js`, onload: bien, onerror: mal })));
    const { behind, other } = Left.review({ ...p, visited: p.visited?.length ? p.visited : [p.zone] }, null), quedan = [...behind, ...other].flatMap((s) => s.items);
    $("atras").querySelector("a>span:not(.medalla)").textContent = quedan.length
      ? `A «${p.name}» le ${quedan.length === 1 ? "queda una" : `quedan ${quedan.length}`} por recoger o confirmar. La primera: ${quedan[0].gain} (${quedan[0].source}).`
      : `«${p.name}» no se ha dejado ninguna por el camino.`;
  }
  atras().catch(() => {});  // sin sus guiones se queda el texto de siempre
})();
