// Genera la web de guías: índice, una página por clase, objetos, espectros, método, datos del árbol y archivos .build.
// Uso: node genera-web.cjs. Necesita datos/ y una ruta resuelta por build: ver guias/LEEME.md
const fs = require('fs'), path = require('path');
const C = require('./contenido.cjs'), { PROPIAS } = require('./textos/comun.cjs'), { evalua, ascendencias } = require('./evalua.cjs'), { subida, deDonde } = require('./subida.cjs'), { seccion } = require('./defensa.cjs'), { aTuNivel } = require('./a-tu-nivel.cjs'), { TROPAS } = require('./tropas.cjs'), { builds: plan } = require('./plan-calculo.cjs'), { DATOS, carga, grafo, limpia } = require('./arbol.cjs'), asc = require('./ascendencia.cjs'), nom = require('./nombres.cjs'), gema = require('./fuente-gemas.cjs'), P = require('./paginas.cjs'), { TRAMOS, elige, sube } = require('./equipo.cjs'), { atributos, dias, desde, color, deTropa, NOMBRE } = require('./atributos.cjs'), EQ = require('./lista-equipo.cjs'), O = require('./objetos.cjs');
const RAIZ = path.join(__dirname, '..'), ES = require('./datos/es/arbol_sp.json');
const escribe = (f, t) => { const r = path.join(RAIZ, f); fs.mkdirSync(path.dirname(r), { recursive: true }); fs.writeFileSync(r, t); return t.length; };
// Las guías sin ejército que calcular ponen todos sus nodos de atributo en uno
const ATRIBUTO = { 'duelista-escudero': 'F' }, TRAMO = { campana: TRAMOS[3], mapas: TRAMOS[5], final: TRAMOS[6] };

/* ---------- Pasivas ---------- */
// Escritura española de los textos del juego: mayúscula inicial, coma decimal y espacio fijo antes de %
const cifra = s => (s[0].toUpperCase() + s.slice(1)).replace(/(\d)\.(\d)/g, '$1,$2').replace(/(\d) ?%/g, '$1\u00a0%');
const cambios = {}; DATOS.classes.forEach(c => cambios[c.name] = c.overridePairs || {});
function pasiva(id, clase) { const o = cambios[clase] && cambios[clase][id], e = o && ES.skillOverrides[o] ? { ...ES.nodes[id], ...ES.skillOverrides[o] } : ES.nodes[id] || {}, n = o ? { ...DATOS.nodes[id], ...DATOS.skillOverrides[o] } : DATOS.nodes[id]; return { id: +id, clave: DATOS.nodes[id].id, es: limpia(e.name || n.name || '').trim(), en: n.name, txt: (e.stats || n.stats || []).flatMap(s => limpia(s).split('\n')).map(s => s.trim()).filter(Boolean).map(cifra), tipo: n.isKeystone ? 2 : n.isNotable ? 1 : n.isJewelSocket ? 3 : n.isGenericAttribute || n.isAttribute || n.name === 'Attribute' ? 4 : 0, receta: n.recipe, oculta: !!n.unlockConstraint }; }
const EMOCION = { Ire: 'Ira', Guilt: 'Culpa', Greed: 'Codicia', Paranoia: 'Paranoia', Envy: 'Envidia', Disgust: 'Disgusto', Despair: 'Desesperación', Fear: 'Miedo', Suffering: 'Sufrimiento', Isolation: 'Aislamiento', Ferocity: 'Ferocidad', Contempt: 'Desprecio', Melancholy: 'Melancolía' };
const receta = r => (r || []).map(x => EMOCION[x.replace(/^(Potent|Diluted|Concentrated)?Liquid/, '')] || x).join(', ');

/* ---------- Árbol base para dibujar ---------- */
function arbolBase() {
  const n = {}, g = {}, e = [], vistos = new Set();
  for (const id in DATOS.nodes) { const x = DATOS.nodes[id]; if (id === 'root' || x.ascendancyId || x.isMastery || x.x === undefined || !((x.out || []).length + (x.in || []).length)) continue; const p = pasiva(id); n[id] = [Math.round(x.x), Math.round(x.y), x.classStartIndex ? 5 : p.tipo, p.es, p.txt.join('\n'), x.group ?? -1, x.orbit || 0, p.oculta ? 1 : 0]; if (x.group !== undefined && DATOS.groups[x.group]) g[x.group] = [Math.round(DATOS.groups[x.group].x), Math.round(DATOS.groups[x.group].y)]; }
  for (const id in n) for (const t of DATOS.nodes[id].out || []) if (n[t]) { const k = [id, t].sort().join('-'); if (!vistos.has(k)) { vistos.add(k); e.push(+id, +t); } }
  return { n, g, e };
}

/* ---------- Una build ---------- */
const nombreAsc = a => { for (const c of ES.classes) for (const x of c.ascendancies || []) if (x.id === a) return x.name; };
// {p:Nombre} es el punto de la ruta en que llega esa pasiva; {primera}, el de la primera que mejora a los esbirros; {chicas}, cuántas pasivas pequeñas lleva sin contar las de atributo;
// {uds:tropa}, cuántas lleva el ejército final; {joyas}, los huecos de joya; {timbre} y {foco}, cuánto baja con esa pieza en lugar de Chober Chaber; {pierde:cosa}, cuánto baja el ejército sin algo del equipo o la ascendencia;
// {sin:tropa}, cuánto baja sin una tropa; {quita:tropa:gema}, sin una asistencia; {va:reparto} y {vj:reparto}, qué cambia con otro reparto, andando y contra jefes; {campana:build}, cuánto más mata andando en campaña que otra build
/* {dia}: qué atributos hacen falta el día en que se monta el ejército, y si el árbol llega */
const elDia = ({ pide, equipo }, clase) => {
  const c = DATOS.classes.find(x => x.name === clase), base = { F: c.base_str, D: c.base_dex, I: c.base_int }, di = l => l.map(([k, n]) => `${n} de ${NOMBRE[k]}`).join(' y ').replace(/ y (?=.* y )/, ', '), hacen = Object.entries(pide).filter(([k, n]) => n > base[k]), faltan = Object.entries(equipo).filter(([, n]) => n);
  return `Hacen falta ${di(hacen)}. ${faltan.length ? `Con lo que marca el árbol te faltan ${di(faltan)}: sácalos de un anillo o un amuleto.` : 'Si has elegido en cada nodo de atributo lo que marca el árbol, ya los tienes.'}`;
};
const cambio = v => Math.abs(v) < 1 ? 'lo mismo' : `un ${Math.abs(Math.round(v))} % ${v > 0 ? 'más' : 'menos'}`;
// {caben:nivel}: cuántos de la tropa que se lleva el Espíritu caben a ese nivel mientras subes, de subida.cjs
// {cuesta:objeto} y {hoy}: lo que costaba y cuándo, de precios.json
const cuesta = n => { const p = O.precio(n); if (!p) throw Error(`Sin precio de ${n}: ejecuta precios.cjs`); return p.texto; }, conPrecio = s => s.replace(/\{cuesta:([^}]+)\}/g, (_, n) => cuesta(n)).replace(/\{hoy\}/g, O.PRECIOS.fecha);
// {perdida}: en qué huecos rinde más un zafiro perdido en el tiempo que uno raro. Nada, si no se nota
const perdida = ([a, b]) => !a ? '' : ` En el hueco del punto ${a.punto} rinde más un Zafiro perdido en el tiempo${a.grande ? ' de radio grande' : ''}: sube el daño un ${Math.round(a.v)} %, y uno raro, un ${Math.round(a.rara)} %. Sale en la Prueba de las sekhemas. Busca que las pasivas pequeñas en su radio den daño de esbirros, y las notables, velocidad y daño crítico.${b ? ` En el del punto ${b.punto}, si es de radio grande, un ${Math.round(b.v)} %.` : ''}`;
function rellena(x, ruta, ev) {
  if (Array.isArray(x)) return x.map(y => rellena(y, ruta, ev)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rellena(v, ruta, ev)]));
  return typeof x !== 'string' ? x : conPrecio(x).replace(/\{p:([^}]+)\}/g, (_, n) => { const i = ruta.findIndex(p => p.es === n); if (i < 0) throw Error('La ruta no pasa por ' + n); return i + 1; }).replace(/\{uds:(\w+)\}/g, (_, n) => ev.ejercito.final.filas.find(f => f.t === n).uds).replace(/\{pierde:([^}]+)\}/g, (_, n) => Math.round(ev.pierde(n))).replace(/\{sin:(\w+)\}/g, (_, n) => `un ${Math.round(ev.sin[n])} %`).replace(/\{quita:(\w+):([^}]+)\}/g, (_, t, n) => `un ${Math.round(ev.quita(t, n))} %`).replace(/\{va:(\w+)\}/g, (_, n) => cambio(ev.variantes[n].andando)).replace(/\{vj:(\w+)\}/g, (_, n) => cambio(ev.variantes[n].jefe)).replace(/\{campana:([\w-]+)\}/g, (_, o) => cambio((ev.ejercito.campana.andando / evalua(o).ejercito.campana.andando - 1) * 100)).replace('{timbre}', () => Math.round(-ev.huecos[0].op.find(o => /Trenchtimbre/.test(o.n)).v)).replace('{foco}', () => Math.round(-ev.huecos[1].op.find(o => o.n === 'Foco raro').v)).replace('{perdida}', () => perdida(ev.joyas)).replace('{joyas}', () => ruta.filter(p => p.tipo === 3).length).replace('{chicas}', () => ruta.filter(p => !p.tipo).length).replace('{primera}', () => ruta.findIndex(p => /esbirro|compañero|aliados que están/i.test(p.txt.join())) + 1);
}
/* Las gemas de una build que lleva ejército salen del plan de cálculo, con lo que cuesta cada tropa y sus asistencias.
   grupo: la tropa que da nombre a la build, el núcleo que comparten todas, el comodín, o lo que lanzas tú. Con bestias domadas, la tropa son ellas y el texto dice cuáles */
const NUCLEO = ['enjambre', 'lobos', 'espiritus', 'sabueso', 'tormenta', 'clerigo', 'bruto', 'guerrero'], COMPANEROS = ['oso', 'lobazmeri', 'recipiente', 'lobos', 'enjambre'], AMANO = ['osamenta', 'kelari', 'artilleria', 'estandarte'], DE_ASCENDENCIA = { sabueso: 'Summon Infernal Hound' };
const REGALO = { sabueso: 'Lo da la ascendencia, sin Espíritu', oso: 'Lo da la ascendencia, sin Espíritu', lobazmeri: 'Lo da la Efigie de Sylvan, sin Espíritu', recipiente: 'Lo da el Guardián olvidado, sin Espíritu', kelari: 'Lo da la ascendencia, sin Espíritu', artilleria: 'Lo da la ascendencia, sin Espíritu', arma: 'Lo da la ascendencia, sin Espíritu' };
function delPlan(t, ev) {
  const f = ev.ejercito.final.filas, grueso = t.domadas ? null : f[f.length - 1].t, pct = x => TROPAS[x.t].pct, nucleo = t.domadas ? COMPANEROS : NUCLEO;
  const cuantos = (x, propia) => { const cada = `${x.coste} de Espíritu`; return REGALO[x.t] || (pct(x) ? `${cada}: reserva un ${String(pct(x)).replace('.', ',')} %, antes de eficiencia` : x.t === 'eterno' ? `${x.uds}, sin Espíritu` : x.t === 'guerrero' ? x.uds > 2 ? `${x.uds}, a ${cada} cada uno. Los dos primeros, gratis` : 'Dos, gratis' : !x.coste ? 'Sin Espíritu' : propia ? `${x.uds}, a ${cada} cada uno` : TROPAS[x.t].unico ? cada : `Uno, a ${cada}`); };
  const tropas = f.map(x => { const propia = t.domadas ? t.domadas.includes(x.t) : x.t === grueso || x.t === 'eterno' || (x.uds > 2 && !TROPAS[x.t].unico); return { grupo: propia ? 'tropa' : AMANO.includes(x.t) ? 'mano' : nucleo.includes(x.t) ? 'nucleo' : 'comodin', orden: t.domadas && propia ? t.domadas.indexOf(x.t) - 9 : propia ? (x.t === 'eterno' ? -1 : x.t === grueso ? 0 : 1) : nucleo.indexOf(x.t), t: x.t, en: DE_ASCENDENCIA[x.t] || (pct(x) ? 'Companion: ' : '') + x.en, es: (pct(x) ? 'Compañero: ' : '') + x.es, n: cuantos(x, propia || (t.domadas && x.uds > 2 && !TROPAS[x.t].unico)), aux: x.sop.length ? x.sop : C.APOYO[x.t] || [], nota: (t.notas || {})[x.t] || C.NOTA[x.t] }; });
  const antes = [...(t.subida || []), ...ev.ejercito.campana.filas.filter(x => x.uds && !f.some(y => y.t === x.t)).map(x => x.t)].map((k, i) => { const u = TROPAS[k]; return { grupo: 'antes', orden: .1 + i / 100, t: k, en: (u.pct ? 'Companion: ' : '') + u.en, es: (u.pct ? 'Compañero: ' : '') + u.es, n: 'Hasta que tengas tu tropa', aux: [], nota: (t.antes || {})[k] || C.ANTES[k] }; });
  const extras = (t.extras || []).map(g => ({ grupo: g.grupo || (g.g === 'Demon Magus' ? 'nucleo' : 'mano'), orden: g.g === 'Demon Magus' ? 1.5 : g.grupo ? 9 : 20, en: g.g, es: nom(g.g), n: g.n, aux: g.aux, nota: g.nota, sueltos: g.sueltos }));
  return [...tropas, ...antes, ...extras].sort((a, b) => a.orden - b.orden);
}
function monta(id) {
  const ev = evalua(id), claseEN = ev.clase, G = grafo(claseEN, ev.op), ruta = ev.seq.map(i => pasiva(i, claseEN)), t = rellena(C.builds[id], ruta, ev), utiles = new Set(ev.utiles);
  // De camino: solo da atributos o, si no llevas esbirros temporales, más sitio y más duración para ellos
  const temporal = ev.ejercito.final.filas.some(f => TROPAS[f.t].temporal), dePaso = i => !utiles.has(i) && !Object.keys(G.st[G.ix[i]] || {}).some(k => k !== 'Fu' && k !== 'At' && (temporal || !['Tl', 'Td'].includes(k)));
  const tramos = []; let ini = 0; ruta.forEach((p, i) => { if (p.tipo === 1 || p.tipo === 2 || i === ruta.length - 1) { tramos.push({ de: ini + 1, a: i + 1, ...((p.tipo === 1 || p.tipo === 2) && dePaso(p.id) ? { paso: 1 } : {}), n: p.tipo === 1 || p.tipo === 2 ? p.es : 'Últimos puntos', t: p.tipo === 1 || p.tipo === 2 ? p.txt.join(' · ') : ruta.slice(ini, i + 1).map(x => x.es).filter((x, j, a) => a.indexOf(x) === j).join(', ') }); ini = i + 1; } });
  const vec = ev.seq.map(i => { const s = G.st[G.ix[i]] || {}, o = {}; for (const k in s) o[k] = Math.round(s[k] * 10) / 10; return o; });
  const u = pasiva(ev.uncion.id, claseEN), alt = ev.unciones.slice(1, 4).map(x => pasiva(x.id, claseEN)), aguante = ev.uncionesAguante.filter(x => ![ev.uncion.id, ...ev.unciones.slice(1, 4).map(y => y.id)].includes(x.id)).slice(0, 2).map(x => pasiva(x.id, claseEN));
  const cam = asc.camino(t.asc, t.ascendencia.map(x => x[0])); let pts = 0; const pasos = []; let previos = [];
  for (const x of cam) { if (x.opcion) continue; pts++; const w = t.ascendencia.find(a => a[0] === x.id); if (w) { pasos.push({ id: x.id, es: x.es.trim(), en: x.en, porque: w[1], txt: x.txt.map(s => cifra(s.replace(/<[^>]*>|[{}]/g, '').replace(/\\/g, '. ').replace(/\n/g, ' '))), hasta: pts, previos }); previos = []; } else previos.push(x.es.trim()); }
  const esAsistencia = a => !!gema(a).tags.support, asistencias = g => (ev.ejercito.final.filas.find(f => f.t === g.t) || { sop: g.aux || [] }).sop, escritas = t.gemas && t.gemas.map(g => ({ en: g.en || g.g, es: g.es || nom(g.g), n: g.n, nota: g.nota, sueltos: g.sueltos, aux: asistencias(g) }));
  // Una asistencia sin nivel de gema en bruto que no es de linaje ya no se consigue: la 1.0 la retiró
  const engarce = a => { const g = gema(a); if (!g || (!g.Tier && !g.tags.lineage)) throw Error(`${id}: ${a} no se puede conseguir`); return { es: nom(a), en: a, ...(g.tags.support ? { nivel: g.Tier, atr: color(a) } : { habilidad: 1 }), ...(g.tags.lineage ? { linaje: 1 } : {}) }; };
  /* alta: la lista desde el acto 4. baja: la de los tres primeros actos, si es otra. Una tropa de campaña solo tiene la segunda */
  const enCampana = new Set(ev.ejercito.campana.filas.filter(x => x.uds && x.sop.length).map(x => x.t)), baja = g => g.t && (g.grupo === 'antes' || enCampana.has(g.t)) ? (plan[id].sube || {})[g.t] || sube(g.t) : null;
  const talla = g => PROPIAS.includes(g.en) || (g.t && !deTropa(g.t) && g.t !== 'estandarte') ? null : g.t && deTropa(g.t) || g.en;
  const gemas = (escritas || delPlan(t, ev)).map(g => ({ ...g, desde: talla(g) ? desde(talla(g)) : 1, nota: conPrecio(g.nota || ''), alta: g.aux, baja: baja(g), aux: g.sueltos ? g.aux.map(a => ({ es: nom(a), en: a })) : g.aux.map(engarce), antes: (baja(g) || []).map(engarce) })); for (const g of gemas) if (!g.es || !g.nota || g.aux.some(a => !a.es)) throw Error(`${id}: falta el nombre o la nota de ${g.en}`);
  // Deseo de sacrificio pide dos ofrendas distintas: la ficha tiene que llevarlas si la build lo usa, y solo entonces
  const pide = [...ruta, u].some(p => p.en === 'Lust for Sacrifice'), lleva = gemas.some(g => g.en === 'Bone Offering'); if (pide !== lleva) throw Error(`${id}: Deseo de sacrificio ${pide ? 'sí' : 'no'}, segunda ofrenda ${lleva ? 'sí' : 'no'}`);
  // Lo que pide cada etapa: las gemas que se tallan, sus asistencias y el equipo de referencia
  const eq = plan[id].equipo, hay = !!ev.base, deApoyo = (t.extras || t.gemas || []).filter(g => !g.sueltos && !g.t), hasta = { campana: ev.N1, mapas: ev.N1 + 25, final: ruta.length };
  const seTallan = e => [...eq[e].plan.flatMap(p => [deTropa(p.t), ...(p.sop || []).filter(a => !esAsistencia(a))]), ...deApoyo.filter(g => !g.bajo).map(g => g.g).filter(g => !PROPIAS.includes(g))].filter(Boolean), antes = dias(seTallan('campana'), eq.campana, plan[id].cambio);
  const cuentaAtr = final => atributos(claseEN, Object.fromEntries(Object.keys(TRAMO).map(e => [e, { ...(e === 'campana' ? { antes } : {}), habilidades: seTallan(e), asistencias: [...eq[e].plan.flatMap(p => (p.sop || []).length ? p.sop.filter(esAsistencia) : elige(C.APOYO[p.t] || [], TRAMO[e])), ...deApoyo.flatMap(g => elige(g.aux || [], TRAMO[e]))], pasivas: ev.seq.slice(0, hasta[e]), equipo: (e === 'final' && final) || eq[e] }]))), atr = hay ? cuentaAtr() : null;
  // Lo que haría falta en el equipo al final con el otro mazo: con el Timbre, si la guía acaba en Chober Chaber, y al revés
  const sinChober = hay && eq.final.nivel.some(x => x.de === 'Chober Chaber') ? cuentaAtr({ pide: eq.mapas.pide }).final : null, conChober = hay && eq.final.nivel.some(x => x.de === 'Trenchtimbre') ? cuentaAtr({ pide: { I: 300 }, da: { F: 17 } }).final.equipo.I : 0;
  const elegir = Object.fromEntries(ruta.filter(p => p.tipo === 4).map(p => [p.id, atr ? atr.nodo[p.id] : ATRIBUTO[id]]));
  const niveles = hay ? subida(id, ev.seq) : [], caben = n => niveles.find(f => f.nivel === +n).filas.at(-1).uds;
  // Punto de la ruta en que los nodos de atributo dan los 31 de Fuerza del Timbre, o los 41 de Inteligencia de Vincular espectro
  const base = DATOS.classes.find(c => c.name === claseEN), llega = (k, n, tiene) => ruta.findIndex(p => p.tipo === 4 && elegir[p.id] === k && (tiene += 5) >= n) + 1; t.campana = t.campana.map(x => typeof x === 'string' ? { t: x } : x).map(x => ({ ...x, t: x.t.replace('{fuerza}', () => llega('F', 31, base.base_str)).replace('{inteligencia}', () => llega('I', 41, base.base_int)).replace('{dia}', () => elDia(atr.campana.dias.find(d => d.monta), claseEN)).replace(/\{caben:(\d+)\}/g, (_, n) => caben(n)) }));
  const fuentes = Object.fromEntries(Object.keys(TRAMO).map(e => [e, deDonde(eq[e], ev.ejercito[e].espiritu)]));
  return { id, t, ev, ruta, atr, subida: niveles, sinChober, conChober, resto: eq.final.plan.some(p => p.n === 'resto'), elegir, fuentes, equipo: eq, tramos, vec, uncion: { ...u, receta: receta(u.receta) }, alternativas: alt.map(x => ({ ...x, receta: receta(x.receta) })), aguante: aguante.map(x => ({ ...x, receta: receta(x.receta) })), asc: nombreAsc(t.asc), pasos, cam, gemas, G };
}

/* ---------- Archivo .build del juego (formato oficial de GGG, versión 1) ---------- */
function archivoBuild(b, claseES) {
  const tr = i => b.tramos.find(x => i >= x.de && i <= x.a), total = b.ruta.length;
  const pas = b.ruta.map((p, i) => ({ id: p.clave, additional_text: `<gold>{Punto ${i + 1} de ${total}}\nTramo: ${tr(i + 1).n}` + (p.tipo === 4 ? `\nElige ${NOMBRE[b.elegir[p.id]]}` : '') })).concat(b.cam.map((x, i) => { const n = DATOS.nodes[x.id], w = n.isMultipleChoiceVariant && b.t.ascendencia.find(a => a[0] === x.id); return { id: n.id, additional_text: `<gold>{Ascendencia, paso ${i + 1}}` + (w ? '\n' + limpiaJuego(w[1]) : '') }; })); // si hay que elegir entre varios efectos, dice cuál
  const gid = n => { const g = gema(n); if (!g || !g.gameId) throw Error(`${b.id}: ${n} no tiene identificador en el juego`); return g.gameId; };
  // La ficha nombra a la criatura y el juego, a la gema que se talla. Un espectro sale de la suya y una bestia, de Domar bestia: una sola entrada para todas
  const seTalla = g => /^Spectre: /.test(g.en) ? 'Spectre: {0}' : /^Companions?: /.test(g.en) ? 'Tame Beast' : g.en, skills = [];
  // Cada asistencia sale marcada solo en los niveles en que ya se puede tallar y todavía no hay otra mejor
  const apoyo = a => { const g = gema(a), k = color(a); return `${g.tags.lineage ? 'De linaje: no se talla, se compra.' : `Gema de asistencia sin tallar de nivel ${g.Tier}.`}${k ? ` Pide 5 de ${NOMBRE[k]}.` : ''}`; };
  const porNiveles = g => { const l = new Map(); TRAMOS.forEach((t, i) => { const hasta = i + 1 < TRAMOS.length ? TRAMOS[i + 1].desde - 1 : 100; for (const a of elige(g.baja && t.grado < 4 ? g.baja : g.alta, t)) { const v = l.get(a) || l.set(a, []).get(a), u = v[v.length - 1]; if (u && u[1] === t.desde - 1) u[1] = hasta; else v.push([t.desde, hasta]); } }); return [...l].flatMap(([a, v]) => v.map(level_interval => ({ id: gid(a), level_interval, additional_text: apoyo(a) }))); };
  for (const g of b.gemas) {
    // El recipiente no se talla, pero las habilidades que usa, sí
    if (g.en === 'Spirit Vessel') for (const a of g.aux.filter(a => !gema(a.en).tags.support)) skills.push({ id: gid(a.en), additional_text: `Va dentro del ${g.es}, que da el Guardián olvidado.`, support_skills: [] });
    if (PROPIAS.includes(g.en) || (g.grupo === 'antes' && b.gemas.some(x => x.grupo !== 'antes' && seTalla(x) === seTalla(g)))) continue;
    const n = seTalla(g), id = gid(n), additional_text = limpiaJuego((n === g.en ? '' : g.es + '. ') + g.nota), support_skills = g.sueltos ? [] : porNiveles(g), soloAntes = g.grupo === 'antes' ? { level_interval: [1, 44] } : {}, ya = skills.find(s => s.id === id), igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    // El espectro se talla como Vincular espectro y cambia de gema al capturar: van las dos, con las mismas asistencias
    if (!ya && n === 'Spectre: {0}') skills.push({ id: VINCULAR, additional_text: `${g.es}. Talla Vincular espectro y úsala sobre su cadáver. Hasta entonces la gema casi no admite asistencias.`, ...soloAntes, support_skills });
    if (!ya) skills.push({ id, ...soloAntes, additional_text, support_skills }); else ya.additional_text += '\n' + additional_text + (igual(ya.support_skills, support_skills) ? '' : ` Asistencias: ${g.aux.map(a => a.es).join(', ')}.`); }
  // Al pasar por un hueco del inventario: qué va ahí a tu nivel, qué modificadores ya pueden salir y cómo se usa
  const inventory_slots = EQ.inventario(b, (o, busca, inv, desde) => `<gold>{${o.es}}` + (desde && !/^Desde nivel/.test(o.t) ? `\nDesde el nivel ${desde}.` : '') + (busca.length ? `\nBusca: ${busca.map(x => `${x.t} (${x.o})`).join(', ')}. Entre paréntesis, desde qué nivel de objeto sale.` : '') + `\n${limpiaJuego(o.t)}` + (inv === 'Amulet1' ? `\nUnción: ${b.uncion.es} (${b.uncion.receta})` : ''));
  return JSON.stringify({ name: `${b.t.nombre} (${claseES}, ${b.asc})`, author: 'AEON Guías', link: `https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/${b.cl}.html#${b.id}`, description: `${b.t.resumen} Parche ${C.parche}, revisada el ${C.revisada}. ${b.t.prueba === 'propia' ? 'Build propia, sin probar en partida.' : 'Build que ya juega gente; ruta de pasivas calculada por nosotros.'}`, ascendancy: b.t.asc, passives: pas, skills, inventory_slots }, null, 1);
}
const VINCULAR = 'Metadata/Items/Gems/SkillGemBindSpectre'; // Path of Building no la trae. Es el identificador de su ficha en poe2db
const limpiaJuego = s => (s || '').replace(/[<>{}]/g, '');

const inicios = b => { const cl = [b.ev.clase, ...(b.ev.op.raices || [])].map(c => DATOS.classes.findIndex(x => x.name === c)); return Object.keys(DATOS.nodes).filter(i => (DATOS.nodes[i].classStartIndex || []).some(k => cl.includes(k))).map(Number); };

/* ---------- Salida ---------- */
const base = arbolBase(), tam = {}; tam['datos/arbol.js'] = escribe('datos/arbol.js', '// Árbol de pasivas de Path of Exile 2 (datos oficiales de GGG, 1.0.1). Generado por herramientas/genera-web.cjs\nwindow.ARBOL=' + JSON.stringify(base) + ';\n');
const todas = {}; for (const cl in C.clases) for (const id of C.clases[cl].builds) { const b = monta(id); b.claseES = C.clases[cl].n; b.cl = cl; b.optimiza = fs.existsSync(path.join(RAIZ, '..', 'optimizador', 'datos', 'juego', id + '.js')); b.huecos = b.gemas.filter(g => g.grupo !== 'antes' && !PROPIAS.includes(g.en)).length; const juntas = C.clases[cl].builds.filter(x => plan[id].arbol && plan[x].arbol === plan[id].arbol); b.comparten = juntas.length; b.otraAsc = juntas.some(x => C.builds[x].asc !== C.builds[id].asc); todas[id] = b; }
// Dos índices: 100 es el que más mata andando y el que más daño hace a un jefe. El Escudero no entra, porque depende de lo que le pongas
const tope = k => Math.max(...Object.values(todas).map(b => b.ev[k] || 0)); for (const b of Object.values(todas)) { b.hay = !!b.ev.base; b.andando = b.hay ? Math.round(b.ev.andando / tope('andando') * 100) : null; b.jefe = b.hay ? Math.round(b.ev.jefe / tope('jefe') * 100) : null; }
const enCampana = b => b.ev.ejercito.campana.andando;
for (const b of Object.values(todas)) b.lista = EQ.lista(b);
// Lo que comparten las builds de una clase: el núcleo, con lo que pierde el ejército sin cada pieza, y el mismo ejército con cada ascendencia
const mayor = Math.max(...Object.values(C.clases).filter(k => k.nucleo).flatMap(k => k.builds).map(i => enCampana(todas[i])));
for (const [cl, k] of Object.entries(C.clases)) { if (!k.nucleo) continue; k.builds.sort((a, b) => todas[b].ev.andando - todas[a].ev.andando); const bs = k.builds.map(i => todas[i]);
  for (const b of bs) { b.tabla = true; b.campana = Math.round(enCampana(b) / mayor * 100); }
  // Lo que cambia algo según el ejército: de cuánto a cuánto
  const rango = (f, de = bs) => { const v = de.map(f).filter(x => Math.abs(x) >= .5).map(Math.round), [a, z] = [Math.min(...v), Math.max(...v)], [m, n] = [a, z].map(Math.abs).sort((x, y) => x - y); return m === n ? `un ${m} %` : m >= 10 && n === m + 1 ? `cerca de un ${n} %` : `entre un ${m} y un ${n} %`; }, mas = (n, k) => { const de = bs.filter(b => b.ev.variantes[n]), f = b => b.ev.variantes[n][k]; return rango(f, de) + (f(de[0]) > 0 ? ' más' : ' menos'); };
  const cuanto = s => conPrecio(s).replace(/\{sin:(\w+)\}/g, (_, n) => rango(b => b.ev.sin[n])).replace(/\{pierde:([^}]+)\}/g, (_, n) => rango(b => b.ev.pierde(n))).replace(/\{va:(\w+)\}/g, (_, n) => mas(n, 'andando')).replace(/\{vj:(\w+)\}/g, (_, n) => mas(n, 'jefe'));
  // Una pieza es una gema de la ficha, o algo que no es una gema y trae su propio nombre
  k.piezas = k.nucleo.piezas.map(p => { const en = p.g || p.en || DE_ASCENDENCIA[p.t] || TROPAS[p.t].en, g = p.es ? p : bs.flatMap(b => b.gemas).find(x => x.en === en && x.grupo !== 'tropa' && x.grupo !== 'antes'); return { es: g.es, en, n: g.n, papel: p.papel, d: cuanto(p.d) }; });
  k.matriz = ascendencias(cl, k.ascendencias.de || k.builds.filter((x, i) => k.builds.findIndex(y => C.builds[y].tropa === C.builds[x].tropa) === i), k.ascendencias.columnas.map(c => c[0]));
  if (k.defensa) { k.aguante = JSON.parse(conPrecio(JSON.stringify(seccion(k.defensa, bs, rango)))); for (const b of bs) b.nivel = aTuNivel(b, k.defensa.ropa); } }
for (const id in todas) { const b = todas[id], ruta = JSON.stringify(b.ruta.map(p => p.id)), publicado = path.join(RAIZ, `datos/${id}.js`);
  // datos/res/ no está en Git: con una copia atrasada, un árbol volvería atrás sin que nadie lo pidiera
  if (fs.existsSync(publicado) && !fs.readFileSync(publicado, 'utf8').includes(`"ruta":${ruta}`)) console.warn(`Cambia el árbol de ${id}. Si no lo has resuelto tú de nuevo, pon al día datos/res/`);
  tam[`datos/${id}.js`] = escribe(`datos/${id}.js`, `window.BUILDS=window.BUILDS||{};window.BUILDS[${JSON.stringify(id)}]=` + JSON.stringify({ ruta: b.ruta.map(p => p.id), inicio: inicios(b), nombres: Object.fromEntries(b.ruta.filter(p => cambios[b.ev.clase][p.id]).map(p => [p.id, [p.es, p.txt.join('\n')]])), vec: b.vec, tramos: b.tramos, oculto: !!b.ev.op.oraculo, elegir: Object.fromEntries(Object.entries(b.elegir).map(([i, k]) => [i, NOMBRE[k]])), raices: b.ev.op.raices ? 1 : 0, comp: b.t.tipo === 'companeros' || b.t.tipo === 'arma' || b.t.tipo === 'escudero' ? 1 : 0, uncion: { es: b.uncion.es, txt: b.uncion.txt } }) + ';\n');
  tam[`builds/${id}.build`] = escribe(`builds/${id}.build`, archivoBuild(b, b.claseES)); }
/* Resumen de todos los ejércitos para la portada de la web. Índices sobre 100, null si no hay.
   filas: las tropas en el orden en que gastan Espíritu, con 0 unidades si no caben. unico: el coste es de todo el grupo. gratis: unidades que no cuestan. n: cuántas se piden, o 'resto'. pct: el coste es un % del Espíritu total */
const enPortada = b => ({ n: b.t.nombre, clase: b.cl, asc: b.asc, ascId: b.t.asc, tipo: b.t.tipo, tropa: b.t.tropa || null, prueba: b.t.prueba, para: b.t.para || null, resumen: b.t.resumen, campana: b.campana ?? null, andando: b.andando, jefe: b.jefe,
  ejercito: Object.fromEntries(Object.entries(b.ev.ejercito).map(([e, x]) => [e, { espiritu: x.espiritu, nivel: x.nivel, filas: x.filas.map(f => { const u = TROPAS[f.t]; return { t: f.t, es: f.es, uds: f.uds, coste: f.coste, unico: u.unico ? 1 : 0, gratis: u.gratis || 0, n: plan[b.id].equipo[e].plan.find(g => g.t === f.t).n ?? 1, ...(u.pct ? { pct: 1 } : {}) }; }) }])),
  mejoras: b.hay ? b.ev.mejoras.map(x => [x.n, Math.round(x.v * 10) / 10]) : [], juego: { campana: b.t.campana.map(x => x.t), mapas: b.t.mapas, jefes: b.t.jefes, debil: b.t.debil }, equipo: b.t.equipo.map(o => ({ h: o.h, es: o.es, u: o.u || null, t: o.t })) });
tam['datos/atlas.js'] = escribe('datos/atlas.js', '// Resumen de los ejércitos para la portada de la web. Generado por guias/herramientas/genera-web.cjs\nwindow.ATLAS=' + JSON.stringify({ parche: C.parche, fecha: C.revisada, clases: Object.entries(C.clases).map(([id, k]) => ({ id, n: k.n, lema: k.lema, builds: k.builds })), estudio: C.estudio, tipos: Object.fromEntries(Object.entries(C.tipos).map(([k, t]) => [k, t.n])), filtros: C.filtros,
  ascendencias: Object.fromEntries(Object.entries(C.clases).filter(([, k]) => k.matriz).map(([id, k]) => [id, { columnas: k.ascendencias.columnas, filas: k.matriz, textos: k.ascendencias.textos }])), builds: Object.fromEntries(Object.entries(todas).map(([id, b]) => [id, enPortada(b)])) }) + ';\n');
/* La lista de la compra, para el portal y para herramientas/genera-filtros.mjs, que saca de aquí el filtro de cada clase.
   objetos: una ficha por nombre en inglés. builds: por etapa, las filas de lista-equipo.cjs, que nombran su ficha en «en»; precios en divinos. clases: lo que señala cada filtro. niveles: con qué afijo y desde qué nivel de objeto salen los niveles de esbirros */
const fichas = {}, enFicha = ({ en, es, base, nivel, nivelVenta, limite, precio, ...f }) => { if (!en) return { es, ...f }; fichas[en] ||= { es, clase: f.clase, base, nivel, nivelVenta, limite, precio }; return { en, ...f }; };
const compra = Object.fromEntries(Object.entries(todas).map(([id, b]) => [id, Object.fromEntries(Object.entries(b.lista).map(([e, x]) => [e, { ...x, filas: x.filas.map(({ t, busca, ...f }) => enFicha({ ...f, busca: (busca || []).length ? busca.map(m => [m.t, m.o]) : undefined })) }]))]));
tam['datos/equipo.js'] = escribe('datos/equipo.js', '// Qué objetos pide cada ejército en cada etapa. Generado por guias/herramientas/genera-web.cjs\nwindow.EQUIPO=' + JSON.stringify({ parche: C.parche, precios: { fuente: O.PRECIOS.fuente, liga: O.PRECIOS.liga, fecha: O.PRECIOS.fecha }, etapas: EQ.ETAPA, niveles: EQ.niveles, clases: Object.fromEntries(Object.entries(C.clases).map(([cl, k]) => [cl, { n: k.n, filtro: C.filtros[cl], ...EQ.paraFiltro(k.builds.map(id => [todas[id], todas[id].lista])) }])), objetos: fichas, builds: compra }) + ';\n');
for (const cl in C.clases) tam[`clases/${cl}.html`] = escribe(`clases/${cl}.html`, P.clase(cl, C, todas));
tam['index.html'] = escribe('index.html', P.indice(C, todas)); tam['objetos.html'] = escribe('objetos.html', P.objetos(C, todas)); tam['metodo.html'] = escribe('metodo.html', P.metodo(C, todas)); tam['espectros.html'] = escribe('espectros.html', P.espectros(C));
console.log(Object.entries(tam).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`).join('\n')); console.log(Object.values(todas).filter(b => b.hay).map(b => `${b.id}: ${b.andando} andando, ${b.jefe} contra jefes`).join('\n'));
