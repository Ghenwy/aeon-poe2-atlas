/* Lo que el portal sabe de un ejército. Las cifras son las de las guías (guias/datos/atlas.js): lo que cuesta cada
   tropa con el equipo de su etapa y cuánto pega el conjunto. Aquí solo se reparte el Espíritu y se dibuja. */
(() => {
  // Nombre en las guías -> cómo se cuenta aquí. escena: su clave en legion.js, si es otra. cara: la de su retrato, si no es la de la escena. lamina: tiene retrato.
  const TROPAS = {
    piromano: { uno: "pirómano", varios: "pirómanos", luz: "brasa", escena: "piromanos", lamina: true },
    espiritus: { uno: "calavera", varios: "calaveras", luz: "brasa", fem: true, lamina: true },
    osamenta: { uno: "constructo con Exhumar", varios: "constructos con Exhumar", luz: "hueso", escena: "constructos", lamina: true },
    sabueso: { uno: "sabueso", varios: "sabuesos", luz: "demonio", escena: "sabuesos", lamina: true },
    enjambre: { uno: "enjambre", varios: "enjambres", luz: "bestia", lamina: true },
    guardia: { uno: "Guardia vaal", varios: "Guardias vaal", luz: "espectro", fem: true, lamina: true },
    guerrero: { uno: "guerrero", varios: "guerreros", luz: "alma", lamina: true },
    escarcha: { uno: "mago de escarcha", varios: "magos de escarcha", luz: "escarcha", lamina: true },
    tirador: { uno: "tirador", varios: "tiradores", luz: "alma", lamina: true },
    bruto: { uno: "bruto", varios: "brutos", luz: "alma", lamina: true },
    segador: { uno: "desgarrador", varios: "desgarradores", luz: "alma", lamina: true },
    eterno: { uno: "zombi", varios: "zombis", luz: "alma", escena: "zombi", lamina: true },
    clerigo: { uno: "clérigo", varios: "clérigos", luz: "alma", lamina: true },
    tormenta: { uno: "mago de tormentas", varios: "magos de tormentas", luz: "escarcha", lamina: true },
    lobos: { uno: "lobo", varios: "lobos", luz: "bestia", lamina: true },
    acometida: { uno: "lobo de Acometida", varios: "lobos de Acometida", luz: "bestia", escena: "lobos", lamina: true },
    picadora: { uno: "hormiga del acto 6", varios: "hormigas del acto 6", luz: "espectro", fem: true, escena: "hormigas", lamina: true },
    hormiga: { uno: "hormiga del acto 3", varios: "hormigas del acto 3", luz: "espectro", fem: true, escena: "hormigas", cara: "hormigaRoja", lamina: true },
    saqueador: { uno: "hiena centauro", varios: "hienas centauro", luz: "espectro", fem: true, lamina: true },
    avispon: { uno: "avispa abrumadora", varios: "avispas abrumadoras", luz: "espectro", fem: true, lamina: true },
    plaga: { uno: "enjambre de plaga", varios: "enjambres de plaga", luz: "espectro", escena: "avispon", cara: "plaga", lamina: true },
    colmillo: { uno: "jabalí", varios: "jabalíes", luz: "espectro", lamina: true },
    oso: { uno: "oso", varios: "osos", luz: "bestia", lamina: true },
    lobazmeri: { uno: "lobo azmeriano", varios: "lobos azmerianos", luz: "bestia", escena: "lobos", lamina: true },
    recipiente: { uno: "recipiente de espíritu", varios: "recipientes de espíritu", luz: "espectro", lamina: true },
    sargento: { uno: "gorila", varios: "gorilas", luz: "bestia", escena: "gorila", lamina: true },
    carronero: { uno: "hiena centauro", varios: "hienas centauro", luz: "bestia", fem: true, escena: "saqueadorB", lamina: true },
    jabali: { uno: "jabalí", varios: "jabalíes", luz: "bestia", escena: "colmilloB", cara: "colmillo", lamina: true },
    hormigaDomada: { uno: "hormiga domada", varios: "hormigas domadas", luz: "bestia", fem: true, escena: "hormigasB", lamina: true },
    sangre: { uno: "elemental de sangre", varios: "elementales de sangre", luz: "espectro", lamina: true },
    terracota: { uno: "soldado de terracota", varios: "soldados de terracota", luz: "espectro", lamina: true },
    carcelero: { uno: "guardia eterno", varios: "guardias eternos", luz: "espectro", lamina: true },
    recolector: { uno: "cosechador", varios: "cosechadores", luz: "espectro", escena: "cosechador", lamina: true },
    fanatico: { uno: "fanático de caos", varios: "fanáticos de caos", luz: "espectro", lamina: true },
    orok: { uno: "asesino orok", varios: "asesinos orok", luz: "espectro", lamina: true },
    maraketh: { uno: "tirador maraketh", varios: "tiradores maraketh", luz: "espectro", lamina: true },
    cultista: { uno: "arquera cultista", varios: "arqueras cultistas", luz: "espectro", fem: true, lamina: true },
    cangrejo: { uno: "cangrejo tropical", varios: "cangrejos tropicales", luz: "espectro", lamina: true },
    protector: { uno: "Protector de la Llama", varios: "Protectores de la Llama", luz: "espectro", lamina: true },
    subordinado: { uno: "subordinado", varios: "subordinados", luz: "espectro", lamina: true },
    rompecostillas: { uno: "rompecostillas", varios: "rompecostillas", luz: "espectro", lamina: true },
    filocortante: { uno: "especialista filocortante", varios: "especialistas filocortantes", luz: "espectro", lamina: true },
    portaestandarte: { uno: "portaestandarte", varios: "portaestandartes", luz: "espectro", lamina: true },
    arma: { uno: "maza viviente", varios: "mazas vivientes", luz: "brasa", fem: true, lamina: true },
    kelari: { uno: "genio de arena", varios: "genios de arena", luz: "brasa", lamina: true },
    artilleria: { uno: "escuadra de artillería", varios: "escuadras de artillería", luz: "brasa", fem: true, lamina: true },
    estandarte: { uno: "estandarte de guerra", varios: "estandartes de guerra", luz: "brasa", lamina: true },
  };
  const ETAPAS = [["campana", "Campaña"], ["mapas", "Mapas"], ["final", "Final"]];
  const DE_CERCA = ["guerrero", "bruto", "segador", "eterno"], TARJETAS = ["lobos", "protector", "espiritus", "osamenta", "sabueso", "enjambre", "guerrero"];
  const enEscena = (t) => TROPAS[t].escena ?? t;
  const enRetrato = (t) => TROPAS[t].cara ?? enEscena(t);
  const nombre = (t, n) => TROPAS[t][n === 1 ? "uno" : "varios"];
  const clase = (ej) => ATLAS.clases.find((c) => c.id === ej.clase).n;
  const lista = (l) => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " y " + l[l.length - 1];

  /* Reparte el Espíritu en el orden de la guía, igual que guias/herramientas/ejercito.cjs. fuera: tropas que el jugador ha apagado. */
  function repartir(filas, espiritu, fuera = new Set()) {
    // Un compañero domado reserva una parte del Espíritu, no una cantidad: su coste sube y baja con él
    filas = filas.map((f) => f.pct ? { ...f, coste: Math.round(f.coste * espiritu / f.total) } : f);
    let libre = espiritu;
    const uds = {};
    for (const f of filas) {
      if (fuera.has(f.t)) { uds[f.t] = 0; continue; }
      const caben = f.coste ? Math.floor(Math.max(0, libre) / f.coste) : Infinity;
      if (f.unico) { uds[f.t] = caben ? f.uds || f.cabe : 0; if (caben) libre -= f.coste; continue; }
      uds[f.t] = Math.min(caben, f.n === "resto" ? Infinity : f.n - f.gratis) + f.gratis;
      libre -= (uds[f.t] - f.gratis) * f.coste;
    }
    return { uds, libre };
  }

  // Las filas de una etapa. A un grupo que no cabía en su Espíritu (0 unidades) se le dan las que trae en la siguiente.
  const filasDe = (ej, etapa) => ej.ejercito[etapa].filas.map((f) => ({ ...f, total: ej.ejercito[etapa].espiritu, cabe: f.uds || Math.max(...ETAPAS.map(([e]) => ej.ejercito[e].filas.find((x) => x.t === f.t)?.uds ?? 0)) }));

  /* La tropa que da nombre al ejército va primero: la que se lleva el Espíritu que sobra, las que se piden de tres en tres o más y las bestias domadas. */
  function orden(ej, etapa = "final") {
    const filas = ej.ejercito[etapa].filas, suya = (f) => f.t === "eterno" || f.pct || f.n === "resto" || (!f.unico && f.n > 2);
    const propias = filas.filter(suya).map((f) => f.t).sort((a, b) => DE_CERCA.includes(b) - DE_CERCA.includes(a));
    const resto = filas.map((f) => f.t).filter((t) => !propias.includes(t)).sort((a, b) => (b === "sabueso") - (a === "sabueso") || (a === "osamenta") - (b === "osamenta"));
    return { propias, resto, tarjetas: [...propias, ...TARJETAS.filter((t) => resto.includes(t))].slice(0, 4) };
  }
  // Cuántos salen como mucho en la escena. Hay tropas que solo van en una etapa y otras que comparten figura.
  // La tropa que solo manda en campaña se conforma con seis sitios. Delante va la que encabeza la etapa que se pida.
  function plan(ej, etapa) {
    const { propias, resto } = orden(ej, etapa), etapas = ETAPAS.map(([e]) => [e, ej.ejercito[e].filas]);
    const figuras = new Set([...propias, ...resto, ...etapas.flatMap(([, filas]) => filas.map((f) => f.t))].map(enEscena));
    const sitio = (e, f) => f.n !== "resto" ? f.uds : e === "final" ? 17 : 6;
    return [...figuras].map((k) => [k, Math.min(17, Math.max(...etapas.map(([e, filas]) => filas.filter((f) => enEscena(f.t) === k).reduce((s, f) => s + sitio(e, f), 0))))]);
  }
  // Cuántos hay en pie de cada figura. Las que no van en esta etapa se quedan a cero.
  function enPie(ej, uds) {
    const cuenta = Object.fromEntries(plan(ej).map(([k]) => [k, 0]));
    for (const t in uds) cuenta[enEscena(t)] += uds[t];
    return cuenta;
  }

  // Quién manda en la escena: el personaje de esa clase, si ya tiene figura, o la Bruja.
  const manda = (ej) => window.LEGION?.[ej.clase] ? ej.clase : "bruja";

  /* Las cuatro medidas de las guías. 100 es el mejor ejército en cada una. */
  const MEDIDAS = [["campana", "Campaña"], ["andando", "Andando"], ["grupo", "Contra grupos"], ["jefe", "Contra jefes"]];
  const medidas = (ej) => `<dl class="medidas">${MEDIDAS.filter(([k]) => ej[k] !== null).map(([k, n]) => `<div class="${k}" style="--v:${ej[k]}%"><dt>${n}</dt><dd>${ej[k]}</dd></div>`).join("")}</dl>`;

  window.Ejercito = { TROPAS, ETAPAS, MEDIDAS, enEscena, enRetrato, nombre, clase, lista, repartir, filasDe, orden, plan, enPie, manda, medidas };
})();
