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
  if (tuyo) Object.assign($("empezar"), { href: `${guia(tuyo.guia)}-nivel`, textContent: `Seguir a nivel ${tuyo.nivel}` });
  const escena = Legion.montar($("escena"), { foco: 0.655, libre: -0.34, mando: $("mando"), lider: Ejercito.manda(ATLAS.builds[inicial]), plan: Ejercito.plan(ATLAS.builds[inicial]) });
  const mando = Mando.montar(escena, {
    ids, inicial,
    alCambiar(ej, id) { $("ejercito").textContent = ej.n; $("ejercito").href = guia(id); },
  });
  // El ejército se levanta una sola vez, cuando ya se ha leído el título.
  setTimeout(mando.llenar, 700);

  /* Todos en cada medida, ordenados. El que señalas se enciende en las cuatro columnas. */
  const QUE = { campana: "Lo que mata andando hacia el nivel 45.", andando: "Con el ejército terminado. Tú solo caminas.", grupo: "En mapas, cuánto evita que te peguen.", jefe: "Con ofrenda, órdenes y todo lo que lanzas." };
  $("tablas").innerHTML = Ejercito.MEDIDAS.map(([k, n]) => `<div class="${k}"><h3>${n}</h3><p>${QUE[k]}</p><ol>${[...ids].sort((a, b) => ATLAS.builds[b][k] - ATLAS.builds[a][k]).map((id) => `<li><a href="${guia(id)}" data-id="${id}" style="--v:${ATLAS.builds[id][k]}%"><span>${ATLAS.builds[id].n} <small>${Ejercito.clase(ATLAS.builds[id])}</small></span><b>${ATLAS.builds[id][k]}</b></a></li>`).join("")}</ol></div>`).join("");
  const filas = [...$("tablas").querySelectorAll("a")], señalar = (id) => filas.forEach((a) => a.classList.toggle("vista", a.dataset.id === id));
  for (const a of filas) for (const suceso of ["pointerenter", "focus"]) a.addEventListener(suceso, () => señalar(a.dataset.id));
  $("tablas").addEventListener("pointerleave", () => señalar(null));
  // Donde no caben a la vez, cuatro listas de veinticuatro son seis pantallas de móvil: sale una, la que elijas.
  const columnas = [...$("tablas").children], botones = Ejercito.MEDIDAS.map(([k, n]) => Object.assign(document.createElement("button"), { type: "button", textContent: n.replace("Contra g", "G").replace("Contra j", "J"), onclick: () => ver(k) }));
  function ver(k) {
    columnas.forEach((c) => c.classList.toggle("fuera", !c.classList.contains(k)));
    botones.forEach((b, i) => b.setAttribute("aria-pressed", Ejercito.MEDIDAS[i][0] === k));
  }
  $("medida").append(...botones);
  ver("andando");

  /* Clases sobre el árbol, de más a menos pasivas cercanas. La Sombra no lleva ejército y no sale. */
  const CLASES = [["Bruja", "Witch"], ["Hechicera", "Sorceress"], ["Druida", "Druid"], ["Exploradora", "Ranger"], ["Cazadora", "Huntress"], ["Monje", "Monk"], ["Mercenario", "Mercenary"], ["Duelista", "Duelist"], ["Guerrero", "Warrior"]];
  const cuantas = (f) => ARBOL.puntos.filter((p) => p[4] === f).length, miles = (n) => n.toLocaleString("es-ES", { useGrouping: "always" });
  for (const [id, n] of [["pasivas", ARBOL.puntos.length], ["tuyas", cuantas(1) + cuantas(2)], ["de-esbirros", cuantas(1)], ["de-companeros", cuantas(2)]]) $(id).textContent = miles(n);
  const tope = Math.max(...Object.values(ARBOL.inicios).map(([, e, c]) => e + c)) + 2;
  const mapa = Arbol.mapa($("mapa")), lista = $("lista");
  let elegida = null;
  function enfocar(el, [inicio, e, c]) {
    if (elegida === el) return;
    elegida?.classList.remove("activa");
    elegida = el;
    el.classList.add("activa");
    const p = Arbol.porId.get(inicio), d = Math.hypot(p[1], p[2]), x = (p[1] / d) * 5200, y = (p[2] / d) * 5200;
    mapa.ir({ x, y, z: 1.75 }, { x, y, r: 7600, color: c > e ? "#6f8f34" : "#b4531c" });
  }
  for (const [nombre, en] of CLASES) {
    const clase = ATLAS.clases.find((k) => k.n === nombre), estudio = ATLAS.estudio.find(([n]) => n === nombre)?.[1], zona = ARBOL.inicios[en], [, e, c] = zona;
    const li = document.createElement("li"), el = document.createElement(clase ? "a" : "button");
    if (clase) el.href = `../guias/clases/${clase.id}.html`; else el.type = "button";
    const estado = !clase ? "En estudio" : clase.builds.length > 1 ? `${clase.builds.length} ejércitos` : "Una guía";
    const texto = clase ? clase.builds.length > 1 ? ((t) => t[0] + t.slice(1).toLowerCase())(Ejercito.lista([...new Set(clase.builds.map((b) => ATLAS.tipos[ATLAS.builds[b].tipo].replace(/ y .*/, "")))])) : ATLAS.builds[clase.builds[0]].n : estudio[0].toUpperCase() + estudio.slice(1);
    el.innerHTML = `<span class="n">${nombre}</span><span class="c${clase ? " lista" : ""}">${estado}</span><span class="menor">${texto}</span><span class="barra" aria-hidden="true"><i style="width:${(e / tope) * 100}%;--f:var(--brasa)"></i><i style="width:${(c / tope) * 100}%;--f:var(--bestia)"></i></span><span class="oculto">${e} pasivas de esbirros y ${c} de compañeros cerca del inicio</span>`;
    for (const suceso of ["pointerenter", "focus", "click"]) el.addEventListener(suceso, () => enfocar(el, zona));
    li.append(el);
    lista.append(li);
  }
  lista.addEventListener("pointerleave", () => { elegida?.classList.remove("activa"); elegida = null; mapa.ir(); });

  /* Lo que llevas recogido en PathFinder. Está en la misma web, así que su progreso se puede leer aquí sin cuentas ni servidores. */
  function perfil() {
    try {
      const { profiles, active } = JSON.parse(localStorage.getItem("aeon-campaign-act1-v1"));
      const p = profiles[active] ?? profiles[0];
      return Permanents.list.some((m) => p.status[m.key]) ? p : null;
    } catch { return null; }
  }
  const p = perfil(), estado = p?.status ?? {}, { spirit, passive } = Permanents.totals(estado), hechas = Permanents.list.filter((m) => estado[m.key] === "done").length;
  $("mejoras").replaceChildren(...[["Espíritu", spirit.got, spirit.total], ["Pasivas de set de armas", passive.got, passive.total], ["Mejoras permanentes", hechas, Permanents.list.length]].map(([que, tiene, hay]) => {
    const li = document.createElement("li");
    li.className = tiene === hay ? "estado firme" : "estado";
    li.textContent = `${que}: ${p ? `${tiene} de ${hay}` : hay}`;
    return li;
  }));
  if (p) {
    /* Las mismas reglas que el panel de PathFinder: solo cuenta lo que la campaña ya ha dejado atrás. Un perfil sin registro solo sabe su zona */
    const { behind, other } = Left.review({ ...p, visited: p.visited?.length ? p.visited : [p.zone] }, null), atras = [...behind, ...other].flatMap((s) => s.items);
    $("pendiente").textContent = atras.length
      ? `A «${p.name}» le ${atras.length === 1 ? "queda una mejora" : `quedan ${atras.length} mejoras`} atrás por recoger o confirmar. La que más le conviene: ${atras[0].gain} (${atras[0].source}).`
      : `«${p.name}» no se ha dejado ninguna mejora por el camino.`;
  }

  /* El camino de las siete preguntas se dibuja como una ruta del árbol: línea viva hasta donde se puede llegar hoy. */
  const camino = $("camino"), pasos = [...camino.children], svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), LADO = [50, 26, 56, 34, 60, 28, 48];
  svg.setAttribute("aria-hidden", "true");
  camino.before(svg);
  new ResizeObserver(() => {
    const k = innerWidth < 760 ? 0.62 : 1, r = 30 * k, nodos = pasos.map((li, i) => ({ x: LADO[i] * k, y: li.offsetTop + Math.min(li.offsetHeight / 2, 62), viva: li.classList.contains("viva") }));
    const tramo = (i) => `M${nodos[i - 1].x} ${nodos[i - 1].y}L${nodos[i].x} ${nodos[i].y}`, viva = (i) => nodos[i].viva && nodos[i - 1].viva;
    const unir = (cual) => nodos.map((_, i) => (i && viva(i) === cual ? tramo(i) : "")).join("");
    svg.setAttribute("height", camino.offsetHeight);
    svg.innerHTML = `<path class="falta" d="${unir(false)}"/><path class="halo" d="${unir(true)}"/><path class="hecho" d="${unir(true)}"/>` +
      nodos.map(({ x, y, viva }) => `<image href="img/ui/${viva ? "nodo_on" : "nodo_off"}.webp" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}"/>`).join("");
  }).observe(camino);

  new IntersectionObserver(([e], ojo) => { if (e.isIntersecting) { e.target.classList.add("cerca"); ojo.disconnect(); } }, { rootMargin: "900px" }).observe($("pathfinder"));
})();
