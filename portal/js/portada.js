(() => {
  const $ = (id) => document.getElementById(id), guia = (id) => `../guias/clases/${ATLAS.builds[id].clase}.html#${id}`;

  /* Escena y panel, con los ejércitos que ya tienen las cuatro medidas. Se empieza por el que diga ?e=, por el tuyo o por el de fuego, y se pasa revista con las flechas. */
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
  const escena = Legion.montar($("escena"), { foco: 0.655, libre: -0.34, mando: $("mando"), lider: Ejercito.manda(ATLAS.builds[inicial]), plan: Ejercito.plan(ATLAS.builds[inicial]) });
  const mando = Mando.montar(escena, {
    ids, inicial,
    alCambiar(ej, id) { $("ejercito").textContent = ej.n; $("ejercito").href = guia(id); },
  });
  // El ejército se levanta una sola vez, cuando ya se ha leído el título.
  setTimeout(mando.llenar, 700);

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

  /* Los de mejor nota y, detrás, quien no llega pero es el mejor en algo */
  const CORTA = { campana: ["Campaña", "c", "en campaña"], andando: ["Andando", "", "andando"], grupo: ["Grupos", "d", "contra grupos"], jefe: ["Jefes", "b", "contra jefes"] }, MEDIDAS = Object.entries(CORTA);
  const porNota = [...ids].sort((a, b) => ATLAS.builds[b].nota - ATLAS.builds[a].nota), primeros = porNota.slice(0, 5), mejorEn = (id) => MEDIDAS.filter(([k]) => ATLAS.builds[id][k] === 100);
  $("mejores").innerHTML = [...primeros, ...porNota.slice(5).filter((id) => mejorEn(id).length)].map((id, i) => {
    const b = ATLAS.builds[id], t = b.cara ?? Ejercito.orden(b).propias[0];
    return `<li><a href="${guia(id)}"><span class="puesto">${i < 5 ? i + 1 : ""}</span><span class="retrato" style="--f:var(--${Ejercito.TROPAS[t].luz})"><img src="img/legion/retrato-${Ejercito.enRetrato(t)}.webp" width="300" height="170" alt="" loading="lazy"></span><span class="nombre"><b>${b.n}</b><span>${Ejercito.clase(b)} · ${b.tropa}</span>${[...(b.empieza ? ["Para empezar"] : []), ...mejorEn(id).map(([, [, , n]]) => `La mejor ${n}`)].map((x) => `<span class="sello propia">${x}</span>`).join(" ")}</span><span class="para">${b.para}</span>` +
      `<span class="cuatro">${MEDIDAS.map(([k, [n, s]]) => `<span><small>${n}</small> <b>${b[k]}</b><span class="barra ${s}" style="--v:${b[k]}%"></span></span>`).join("")}</span><span class="media"><small>Nota</small> <b>${b.nota}</b></span></a></li>`;
  }).join("");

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
