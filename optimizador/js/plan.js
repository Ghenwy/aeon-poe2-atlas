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
    const n = tiene.length, hasta = Math.min(maximo(b), Math.max(N2, Math.max(puntos, n) + 5));

    // La unción de la guía, salvo que esa pasiva ya esté comprada
    const uncion = [b.uncion, ...b.unciones].find((id) => !tiene.includes(G.ix[id])) ?? b.uncion, unge = M.lee(G.N[uncion]), sinUncion = G.st.slice();
    sinUncion[G.ix[uncion]] = null;
    const suma = (l, base = {}) => l.reduce((s, i) => M.suma(s, G.st[i]), { ...base });
    // Hasta N1 puntos se mide con equipo de campaña. Después, con el del final y la unción puesta
    const vale = (l, cuantos = l.length) => cuantos <= N1 ? c.campana(suma(l)) : c.final(suma(l, unge)), alFinal = (l) => vale(l.slice(0, N2), N2);

    const tal = alarga(c, alarga(c, tiene, Math.max(n, N1), c.campana, { segs: segs * 0.3, semilla }), hasta, c.final, { st: sinUncion, base: unge, segs: segs * 0.7, semilla });

    /* Devolviendo: cada pasiva suya lleva una marca, y la nota baja por cada marca que falta */
    let otro = null;
    if (tiene.some((i) => !c.ruta.includes(i))) {
      const marca = (st) => { const m = st.slice(); for (const i of tiene) m[i] = { ...(m[i] || {}), suya: 1 }; return m; }, con = (U) => (s) => U(s) - PEAJE * (n - (s.suya || 0));
      const busca = (fijos, meta, U, st, base, t) => {
        const r = M.resuelve({ ...G, st: marca(st) }, meta, con(U), { segs: t, semilla, fijos, base }), guia = c.ruta.slice(0, meta), nota = (l) => con(U)(l.reduce((s, i) => M.suma(s, marca(st)[i]), { ...base }));
        return guia.length === meta && !fijos.some((i) => !guia.includes(i)) && nota(guia) > r.u - RUIDO ? guia : G.ids.map((_, i) => i).filter((i) => r.T[i] && i !== G.raiz);
      };
      const antes = n < N1 ? busca([], N1, c.campana, G.st, {}, segs * 0.4) : [];
      const arbol = busca(antes, N2, c.final, sinUncion, unge, segs * 0.8), quedan = enOrden(G, tiene.filter((i) => arbol.includes(i))).sale, T = new Uint8Array(G.ids.length);
      for (const i of [G.raiz, ...arbol]) T[i] = 1;
      const primero = M.orden(G, T, c.campana, quedan).slice(0, Math.max(quedan.length, N1)), ruta = alarga(c, M.orden({ ...G, st: sinUncion }, T, c.final, primero), hasta, c.final, { st: sinUncion, base: unge, segs: segs * 0.3, semilla });
      const quita = tiene.filter((i) => !quedan.includes(i));
      if (quita.length) otro = { ruta, quedan, quita: porLasPuntas(G, tiene, quita) };
    }

    const lleno = Math.max(puntos, n), ahora = Math.max(vale(tiene), vale(c.ruta.slice(0, n)), otro ? vale(otro.ruta.slice(0, n)) : -Infinity), fin = Math.max(alFinal(tal), alFinal(c.ruta), otro ? alFinal(otro.ruta) : -Infinity), sobre100 = (x, tope) => Math.round(Math.min(1, Math.exp(x - tope)) * 100);
    const describe = (ruta, desde, mio) => ({
      ruta: ruta.map((i) => +G.ids[i]), desde, nota: { ahora: sobre100(mio, ahora), final: sobre100(alFinal(ruta), fin) }, tramos: tramos(c, ruta, desde, vale), ...atributos(c, ruta, desde, ficha),
    });
    return {
      ejercito, uncion, puntos: lleno, libres: lleno - n, supuestas: supuestas.map((i) => +G.ids[i]), fuera, enGuia: tiene.every((i) => c.ruta.includes(i)),
      tal: describe(tal, n, vale(tiene)), devolver: otro && { ...describe(otro.ruta, otro.quedan.length, vale(otro.ruta.slice(0, n))), quita: otro.quita.map((i) => +G.ids[i]) },
    };
  }

  // Lo que se devuelve, empezando por las puntas: así lo que queda sigue unido en cada paso
  function porLasPuntas(G, tiene, quita) {
    const dentro = new Set(tiene), faltan = new Set(quita), orden = [];
    while (faltan.size) {
      const punta = [...faltan].reverse().find((i) => enOrden(G, [...dentro].filter((j) => j !== i)).quedan.length === 0) ?? [...faltan].pop();
      faltan.delete(punta); dentro.delete(punta); orden.push(punta);
    }
    return orden;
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
    const { nodo, ...cuentas } = M.atributos(b.clase, Object.fromEntries(Object.entries(b.pide).map(([e, x]) => [e, { ...x, pasivas: ids.slice(0, hasta[e]).filter((i) => !sumadas.has(+i)), equipo: ficha ? { ...x.equipo, da: menos } : x.equipo }])));
    // Las etapas que ya ha pasado cuentan para saber qué eligió en ellas, pero no se enseñan
    return { elegir: nodo, atributos: Object.fromEntries(Object.entries(cuentas).filter(([e]) => hasta[e] > desde || e === "final")) };
  }

  return calcula;
}
if (typeof module !== "undefined") module.exports = Plan;
