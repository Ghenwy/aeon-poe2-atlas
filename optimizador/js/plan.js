/* Reparte los puntos de un personaje: qué pasiva toca, cuáles vienen después, qué atributo elegir y si compensa devolver alguna.
   M: el motor (js/motor.js). A: el árbol (js/datos.js). E: los ejércitos (datos/ejercitos.js). No toca la página: corre en un hilo aparte. */
function Plan(M, A, E) {
  // Una ruta calculada solo sustituye a la de la guía si la mejora en algo más que ruido. Son logaritmos: 0,004 es un 0,4 %
  const RUIDO = 0.004;
  // Lo que tiene que rendir al final cada punto devuelto para que merezca la pena pedirlo: medio punto por ciento
  const PEAJE = 0.005;
  // Los puntos de un personaje de nivel 100. La Rastreadora tiene más, los mismos que lleva de más en campaña
  const maximo = (b) => 123 + b.N1 - 60;
  const contextos = {};

  function contexto(id) {
    if (contextos[id]) return contextos[id];
    const b = E.builds[id], G = M.grafo(b.clase, b.op || {}), n = G.ids.length;
    const visto = new Uint8Array(n), cola = [G.raiz];
    visto[G.raiz] = 1;
    for (let k = 0; k < cola.length; k++) for (const j of G.adj[cola[k]]) if (!visto[j]) { visto[j] = 1; cola.push(j); }
    return (contextos[id] = {
      b, G, alcanza: (i) => i !== undefined && i !== G.raiz && !!visto[i], ruta: b.ruta.map((x) => G.ix[x]),
      campana: M.utilidad(b.equipo.campana, { ...b.perfil, wDef: b.wDef1 ?? 0.3 }, b.clase), final: M.utilidad(b.equipo.final, b.perfil, b.clase),
    });
  }

  // Cada pasiva, detrás de otra que ya se tenga
  function enOrden(G, lista, desde = []) {
    const dentro = new Set([G.raiz, ...desde]), sale = [];
    let quedan = lista.filter((i) => !dentro.has(i)), cambia = true;
    while (cambia) {
      cambia = false;
      quedan = quedan.filter((i) => { if (!G.adj[i].some((j) => dentro.has(j)) && !G.entra[i].some((j) => dentro.has(j))) return true; dentro.add(i); sale.push(i); cambia = true; return false; });
    }
    return { sale, quedan };
  }

  // De unas pasivas, las que se pueden ir devolviendo sin cortar el árbol, de punta en punta
  const unido = (G, lista) => !enOrden(G, lista).quedan.length;
  function puntas(G, tiene, cuales) {
    const faltan = new Set(cuales), sale = [];
    let hoy = tiene;
    for (let i; (i = [...faltan].findLast((x) => unido(G, hoy.filter((y) => y !== x)))) !== undefined;) { faltan.delete(i); sale.push(i); hoy = hoy.filter((y) => y !== i); }
    return sale;
  }

  /* Lo que ya se tiene y sirve en el árbol nuevo no se devuelve, aunque se quede sin camino: antes se pone el camino nuevo.
     sirven: esas pasivas. caben: puntos que tiene en total. hay: los que puede reunir antes de poner ese camino.
     Devuelve las que se quedan, y las que hay que poner para unirlas */
  function puente(G, arbol, sirven, caben, hay) {
    const nuevo = new Set(arbol), unidas = new Set([G.raiz]), faltan = new Set(sirven), quedan = [], pon = [];
    const sitio = () => caben - quedan.length - pon.length;
    const contagia = () => { for (const x of unidas) for (const y of G.adj[x]) if (faltan.has(y) && sitio() > 0) { faltan.delete(y); unidas.add(y); quedan.push(y); } };
    for (contagia(); faltan.size; contagia()) {
      // El trozo más cercano que aún está suelto, y el camino hasta él por el árbol nuevo
      const viene = new Map([...unidas].map((x) => [x, null])), camino = [];
      let meta;
      for (const x of viene.keys()) { if (faltan.has(x)) { meta = x; break; } for (const y of G.adj[x]) if (nuevo.has(y) && !viene.has(y)) viene.set(y, x); }
      if (meta === undefined) break;
      for (let x = viene.get(meta); !unidas.has(x); x = viene.get(x)) camino.unshift(x);
      const trozo = new Set([meta]);
      for (const x of trozo) for (const y of G.adj[x]) if (faltan.has(y)) trozo.add(y);
      // Si no llegan los puntos, hay que soltar alguna pasiva un momento. Compensa si son menos que las del trozo
      if (camino.length < sitio() && pon.length + camino.length - hay < trozo.size) for (const x of camino) { unidas.add(x); pon.push(x); }
      else { hay += trozo.size; for (const x of trozo) faltan.delete(x); }
    }
    return { quedan, pon };
  }

  /* El orden del cambio: lo que se devuelve antes de poner el camino nuevo, y lo que se suelta un momento si faltan puntos para él.
     null: no hay manera sin cortar el árbol */
  function previo(G, tiene, quedan, camino, libres) {
    const sobran = tiene.filter((i) => !quedan.includes(i)), prestadas = [];
    if (camino.length && libres >= camino.length) return { antes: [], prestadas };
    const antes = puntas(G, tiene, sobran);
    let hoy = tiene.filter((i) => !antes.includes(i)), luego = [...quedan, ...camino];
    while (libres + antes.length + prestadas.length < camino.length) {
      const sin = (l, x) => l.filter((y) => y !== x), i = quedan.findLast((x) => hoy.includes(x) && unido(G, sin(hoy, x)) && unido(G, sin(luego, x)));
      if (i === undefined) return null;
      prestadas.push(i); hoy = sin(hoy, i); luego = sin(luego, i);
    }
    return { antes, prestadas };
  }

  /* Alarga una lista de pasivas hasta «hasta» puntos con lo que más ejército da. st: lo que da cada una. base: lo que se tiene sin gastar puntos */
  function alarga(c, fijos, hasta, U, { st = c.G.st, base = {}, segs, semilla }) {
    const G = { ...c.G, st }, suma = (l) => l.reduce((s, i) => M.suma(s, st[i]), { ...base }), dentro = new Set(fijos), guia = [...fijos];
    if (fijos.length >= hasta) return fijos;
    for (const i of c.ruta) if (guia.length < hasta && !dentro.has(i)) guia.push(i);
    const enGuia = fijos.every((i) => c.ruta.includes(i));
    if (enGuia && guia.length === hasta) return guia; // la ruta de la guía ya se buscó durante minutos
    const r = M.resuelve(G, hasta, U, { segs, semilla, fijos: enGuia ? guia : fijos, base });
    if (guia.length === hasta && r.u < U(suma(guia)) + RUIDO) return guia;
    return M.orden(G, r.T, U, enGuia ? guia : fijos);
  }

  /* pedido: { ejercito, pasivas: ids, puntos, ficha: { F, D, I, con: las pasivas que tenía al copiarla } si se sabe, segs, semilla }
     Devuelve el plan sin tocar nada y, si compensa, otro devolviendo puntos. */
  function calcula({ ejercito, pasivas = [], puntos = pasivas.length, ficha = null, segs = 1, semilla = 1 }) {
    const c = contexto(ejercito), { b, G } = c, N1 = b.N1, N2 = b.N2;
    const suyas = pasivas.map((id) => G.ix[id]).filter(c.alcanza), fuera = pasivas.filter((id) => !c.alcanza(G.ix[id]));
    // Si al registro le falta un trozo, quedan pasivas sueltas: se unen por el camino más corto
    let { sale: tiene, quedan } = enOrden(G, suyas), supuestas = [];
    if (quedan.length) { const todas = M.obliga(G, c.campana, suyas); supuestas = todas.filter((i) => !suyas.includes(i)); tiene = enOrden(G, todas).sale; }
    // fondo: con cuántos puntos se mide el final. Los de la guía, o los que ya tenga si son más
    const n = tiene.length, lleno = Math.max(puntos, n), fondo = Math.max(N2, n), hasta = Math.min(maximo(b), Math.max(N2, lleno + 5));
    const enGuia = tiene.every((i) => c.ruta.includes(i)) || c.ruta.every((i) => tiene.includes(i));

    // La unción de la guía, salvo que esa pasiva ya esté comprada
    const uncion = [b.uncion, ...b.unciones].find((id) => !tiene.includes(G.ix[id])) ?? b.uncion, unge = M.lee(G.N[uncion]), sinUncion = G.st.slice();
    sinUncion[G.ix[uncion]] = null;
    const suma = (l, base = {}) => l.reduce((s, i) => M.suma(s, G.st[i]), { ...base });
    // Hasta N1 puntos se mide con equipo de campaña. Después, con el del final y la unción puesta
    const vale = (l, cuantos = l.length) => cuantos <= N1 ? c.campana(suma(l)) : c.final(suma(l, unge)), alFinal = (l) => vale(l.slice(0, fondo), fondo);

    const tal = alarga(c, alarga(c, tiene, Math.max(n, N1), c.campana, { segs: segs * 0.3, semilla }), hasta, c.final, { st: sinUncion, base: unge, segs: segs * 0.7, semilla });

    /* Devolviendo: cada pasiva suya lleva una marca, y la nota baja por cada marca que falta */
    let otro = null;
    if (!enGuia) {
      const marca = (st) => { const m = st.slice(); for (const i of tiene) m[i] = { ...(m[i] || {}), suya: 1 }; return m; }, con = (U) => (s) => U(s) - PEAJE * (n - (s.suya || 0));
      const busca = (fijos, meta, U, st, base, t) => {
        const r = M.resuelve({ ...G, st: marca(st) }, meta, con(U), { segs: t, semilla, fijos, base }), guia = meta > c.ruta.length ? alarga(c, c.ruta, meta, U, { st, base, segs: t * 0.3, semilla }) : c.ruta.slice(0, meta), nota = (l) => con(U)(l.reduce((s, i) => M.suma(s, marca(st)[i]), { ...base }));
        return guia.length === meta && !fijos.some((i) => !guia.includes(i)) && nota(guia) > r.u - RUIDO ? guia : G.ids.map((_, i) => i).filter((i) => r.T[i] && i !== G.raiz);
      };
      const antes = n < N1 ? busca([], N1, c.campana, G.st, {}, segs * 0.4) : [];
      const arbol = busca(antes, fondo, c.final, sinUncion, unge, segs * 0.8), sirven = tiene.filter((i) => arbol.includes(i)), libres = lleno - n, T = new Uint8Array(G.ids.length);
      let { quedan, pon } = puente(G, arbol, sirven, lleno, libres + puntas(G, tiene, tiene.filter((i) => !arbol.includes(i))).length), orden = previo(G, tiene, quedan, pon, libres);
      if (!orden) { quedan = enOrden(G, sirven).sale; pon = []; orden = previo(G, tiene, quedan, pon, libres); }
      for (const i of [G.raiz, ...arbol]) T[i] = 1;
      const primero = M.orden(G, T, c.campana, [...quedan, ...pon]).slice(0, Math.max(quedan.length + pon.length, N1)), ruta = alarga(c, M.orden({ ...G, st: sinUncion }, T, c.final, primero), hasta, c.final, { st: sinUncion, base: unge, segs: segs * 0.3, semilla });
      const sobran = tiene.filter((i) => !quedan.includes(i));
      if (sobran.length) {
        const { antes, prestadas } = orden, resto = tiene.filter((i) => !antes.includes(i) && !prestadas.includes(i));
        const pasos = [{ quita: [...antes, ...prestadas] }, { pon }, { quita: puntas(G, [...resto, ...pon], sobran.filter((i) => !antes.includes(i))) }, { pon: [...prestadas.reverse(), ...ruta.slice(quedan.length + pon.length, lleno)] }];
        // Si no deja al ejército mejor, ni hoy ni al final, no hay nada que proponer
        const mejor = (a, b) => a > b + RUIDO, [luego, sin] = [alFinal(ruta), alFinal(tal)];
        if (mejor(luego, sin) || (mejor(vale(ruta.slice(0, n)), vale(tiene)) && !mejor(sin, luego))) otro = { ruta, quedan, pasos: pasos.filter((p) => (p.quita ?? p.pon).length) };
      }
    }

    const ahora = Math.max(vale(tiene), vale(c.ruta.slice(0, n)), otro ? vale(otro.ruta.slice(0, n)) : -Infinity), fin = Math.max(alFinal(tal), alFinal(c.ruta), otro ? alFinal(otro.ruta) : -Infinity), sobre100 = (x, tope) => Math.round(Math.min(1, Math.exp(x - tope)) * 100);
    // Al devolver atributos, los números de la ficha dejan de valer
    const daAtributos = (i) => G.N[G.ids[i]].isGenericAttribute || /^\+\d+ to .*(?:Strength|Dexterity|Intelligence|Attributes)/m.test((G.N[G.ids[i]].stats ?? []).join("\n"));
    const describe = (ruta, desde, mio, ficha) => ({
      ruta: ruta.map((i) => +G.ids[i]), desde, nota: { ahora: sobre100(mio, ahora), final: sobre100(alFinal(ruta), fin) }, tramos: tramos(c, ruta, desde, vale), ...atributos(c, ruta, desde, ficha), conFicha: !!ficha,
    });
    const claves = (l) => l.map((i) => +G.ids[i]);
    return {
      ejercito, uncion, puntos: lleno, libres: lleno - n, supuestas: claves(supuestas), fuera, enGuia,
      tal: describe(tal, n, vale(tiene), ficha),
      devolver: otro && { ...describe(otro.ruta, otro.quedan.length, vale(otro.ruta.slice(0, n)), otro.pasos.some((p) => p.quita?.some(daAtributos)) ? null : ficha), quita: claves(otro.pasos.flatMap((p) => p.quita ?? [])), pasos: otro.pasos.map((p) => (p.quita ? { quita: claves(p.quita) } : { pon: claves(p.pon) })) },
    };
  }

  // Parte lo que queda en tramos: el camino hasta cada pasiva con nombre propio o hueco de joya, y lo que gana el ejército con cada uno
  function tramos({ G, b }, ruta, desde, vale) {
    const l = [];
    let ini = desde;
    ruta.forEach((i, k) => {
      if (k < desde || (!A.esMeta(G.ids[i], b.clase) && k < ruta.length - 1)) return;
      l.push({ de: ini + 1, a: k + 1, meta: +G.ids[i], gana: Math.exp(vale(ruta.slice(0, k + 1)) - vale(ruta.slice(0, ini), k + 1)) - 1 });
      ini = k + 1;
    });
    return l;
  }

  /* Qué elegir en cada nodo de atributo que falta. Con la ficha se parte de lo que el personaje tiene de verdad.
     Sin ella, y para lo que se puso después de copiarla, se da por hecho que se eligió como dice la página. */
  function atributos(c, ruta, desde, ficha) {
    const { b, G } = c, ids = ruta.map((i) => G.ids[i]), hasta = { campana: b.N1, mapas: b.N1 + 25, final: ruta.length };
    if (!b.pide) return { elegir: Object.fromEntries(ids.filter((i) => G.N[i].isGenericAttribute).map((i) => [i, b.todoA])), atributos: null };
    const base = c.base ??= M.DATOS.classes.find((x) => x.name === b.clase), menos = ficha && { F: ficha.F - base.base_str, D: ficha.D - base.base_dex, I: ficha.I - base.base_int };
    const sumadas = new Set(ficha ? ficha.con ?? ids.slice(0, desde).map(Number) : []);
    const faltan = (n) => ids.slice(0, n).filter((i) => !sumadas.has(+i));
    const { nodo, ...cuentas } = M.atributos(b.clase, Object.fromEntries(Object.entries(b.pide).map(([e, x]) => [e, { ...x, pasivas: faltan(hasta[e]), ...(x.antes ? { antes: x.antes.map((d) => ({ ...d, puntos: faltan(d.puntos).length })) } : {}), equipo: ficha ? { ...x.equipo, da: menos } : x.equipo }])));
    // Las etapas que ya ha pasado cuentan para saber qué eligió en ellas, pero no se enseñan
    return { elegir: nodo, atributos: Object.fromEntries(Object.entries(cuentas).filter(([e]) => hasta[e] > desde || e === "final")) };
  }

  return calcula;
}
/* La Rastreadora compra también desde el inicio de otra clase, pero solo cuando ya ha ascendido. Hasta entonces, o con otra ascendencia, da esa clase.
   guia: la de ATLAS.builds. cuentas: la de EJERCITOS.builds. asc: la ascendencia que lleva */
Plan.cerrada = (guia, cuentas, asc) => (asc !== guia.ascId && cuentas.op?.raices?.[0]) || null;
if (typeof module !== "undefined") module.exports = Plan;
