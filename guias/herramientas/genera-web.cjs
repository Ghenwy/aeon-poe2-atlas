// Genera la web de guías: índice, una página por clase, objetos, espectros, método, datos del árbol y archivos .build.
// Uso: node genera-web.cjs. Necesita datos/ y una ruta resuelta por build: ver guias/LEEME.md
const fs = require('fs'), path = require('path');
const C = require('./contenido.cjs'), { PROPIAS } = require('./textos/comun.cjs'), { evalua, ascendencias } = require('./evalua.cjs'), { TROPAS } = require('./tropas.cjs'), { builds: plan } = require('./plan-calculo.cjs'), { DATOS, carga, grafo, limpia } = require('./arbol.cjs'), asc = require('./ascendencia.cjs'), nom = require('./nombres.cjs'), gema = require('./fuente-gemas.cjs'), P = require('./paginas.cjs');
const RAIZ = path.join(__dirname, '..'), ES = require('./datos/es/arbol_sp.json');
const escribe = (f, t) => { const r = path.join(RAIZ, f); fs.mkdirSync(path.dirname(r), { recursive: true }); fs.writeFileSync(r, t); return t.length; };
const ATRIBUTO = { 'cazadora-zoo': 'Destreza', 'guerrero-herrero': 'Fuerza', 'duelista-escudero': 'Fuerza' };

/* ---------- Pasivas ---------- */
// Escritura española de los textos del juego: mayúscula inicial, coma decimal y espacio fijo antes de %
const cifra = s => (s[0].toUpperCase() + s.slice(1)).replace(/(\d)\.(\d)/g, '$1,$2').replace(/(\d) ?%/g, '$1\u00a0%');
const cambios = {}; DATOS.classes.forEach(c => cambios[c.name] = c.overridePairs || {});
function pasiva(id, clase) { const o = cambios[clase] && cambios[clase][id], e = o && ES.skillOverrides[o] ? { ...ES.nodes[id], ...ES.skillOverrides[o] } : ES.nodes[id] || {}, n = o ? { ...DATOS.nodes[id], ...DATOS.skillOverrides[o] } : DATOS.nodes[id]; return { id: +id, clave: n.id, es: limpia(e.name || n.name || '').trim(), en: n.name, txt: (e.stats || n.stats || []).flatMap(s => limpia(s).split('\n')).map(s => s.trim()).filter(Boolean).map(cifra), tipo: n.isKeystone ? 2 : n.isNotable ? 1 : n.isJewelSocket ? 3 : n.isGenericAttribute || n.isAttribute || n.name === 'Attribute' ? 4 : 0, receta: n.recipe, oculta: !!n.unlockConstraint }; }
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
// {p:Nombre} es el punto de la ruta en que llega esa pasiva; {primera}, el de la primera que mejora a los esbirros;
// {uds:tropa}, cuántas lleva el ejército final; {joyas}, los huecos de joya; {pierde:cosa}, cuánto baja el ejército sin algo del equipo o la ascendencia;
// {sin:tropa}, cuánto baja sin una tropa; {quita:tropa:gema}, sin una asistencia; {va:reparto} y {vj:reparto}, qué cambia con otro reparto, andando y contra jefes; {campana:build}, cuánto más mata andando en campaña que otra build
const cambio = v => Math.abs(v) < 1 ? 'lo mismo' : `un ${Math.abs(Math.round(v))} % ${v > 0 ? 'más' : 'menos'}`;
function rellena(x, ruta, ev) {
  if (Array.isArray(x)) return x.map(y => rellena(y, ruta, ev)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rellena(v, ruta, ev)]));
  return typeof x !== 'string' ? x : x.replace(/\{p:([^}]+)\}/g, (_, n) => { const i = ruta.findIndex(p => p.es === n); if (i < 0) throw Error('La ruta no pasa por ' + n); return i + 1; }).replace(/\{uds:(\w+)\}/g, (_, n) => ev.ejercito.final.filas.find(f => f.t === n).uds).replace(/\{pierde:([^}]+)\}/g, (_, n) => Math.round(ev.pierde(n))).replace(/\{sin:(\w+)\}/g, (_, n) => `un ${Math.round(ev.sin[n])} %`).replace(/\{quita:(\w+):([^}]+)\}/g, (_, t, n) => `un ${Math.round(ev.quita(t, n))} %`).replace(/\{va:(\w+)\}/g, (_, n) => cambio(ev.variantes[n].andando)).replace(/\{vj:(\w+)\}/g, (_, n) => cambio(ev.variantes[n].jefe)).replace(/\{campana:([\w-]+)\}/g, (_, o) => cambio((ev.ejercito.campana.andando / evalua(o).ejercito.campana.andando - 1) * 100)).replace('{joyas}', () => ruta.filter(p => p.tipo === 3).length).replace('{primera}', () => ruta.findIndex(p => /esbirro|compañero|aliados que están/i.test(p.txt.join())) + 1);
}
/* Las gemas de una build que lleva ejército salen del plan de cálculo, con lo que cuesta cada tropa y sus asistencias.
   grupo: la tropa que da nombre a la build, el núcleo que comparten todas, el comodín, o lo que lanzas tú */
const NUCLEO = ['enjambre', 'lobos', 'espiritus', 'sabueso', 'tormenta', 'clerigo', 'bruto', 'guerrero'], AMANO = ['osamenta'], DE_ASCENDENCIA = { sabueso: 'Summon Infernal Hound' };
function delPlan(t, ev) {
  const f = ev.ejercito.final.filas, grueso = f[f.length - 1].t;
  const cuantos = (x, propia) => { const cada = `${x.coste} de Espíritu`; return x.t === 'sabueso' ? 'Lo da la ascendencia, sin Espíritu' : x.t === 'eterno' ? `${x.uds}, sin Espíritu` : x.t === 'guerrero' ? x.uds > 2 ? `${x.uds}, a ${cada} cada uno. Los dos primeros, gratis` : 'Dos, gratis' : !x.coste ? 'Sin Espíritu' : propia ? `${x.uds}, a ${cada} cada uno` : TROPAS[x.t].unico ? cada : `Uno, a ${cada}`; };
  const tropas = f.map(x => { const propia = x.t === grueso || x.t === 'eterno' || (x.uds > 2 && !TROPAS[x.t].unico); return { grupo: propia ? 'tropa' : AMANO.includes(x.t) ? 'mano' : NUCLEO.includes(x.t) ? 'nucleo' : 'comodin', orden: propia ? (x.t === 'eterno' ? -1 : x.t === grueso ? 0 : 1) : NUCLEO.indexOf(x.t), en: DE_ASCENDENCIA[x.t] || x.en, es: x.es, n: cuantos(x, propia), aux: x.sop.length ? x.sop : C.APOYO[x.t] || [], nota: (t.notas || {})[x.t] || C.NOTA[x.t] }; });
  const extras = (t.extras || []).map(g => ({ grupo: g.g === 'Demon Magus' ? 'nucleo' : 'mano', orden: g.g === 'Demon Magus' ? 1.5 : 20, en: g.g, es: nom(g.g), n: g.n, aux: g.aux, nota: g.nota, sueltos: g.sueltos }));
  return [...tropas, ...extras].sort((a, b) => a.orden - b.orden);
}
function monta(id) {
  const ev = evalua(id), claseEN = ev.clase, G = grafo(claseEN, ev.op), ruta = ev.seq.map(i => pasiva(i, claseEN)), t = rellena(C.builds[id], ruta, ev), utiles = new Set(ev.utiles);
  const dePaso = i => !utiles.has(i) && !Object.keys(G.st[G.ix[i]] || {}).some(k => k !== 'Fu' && k !== 'At');
  const tramos = []; let ini = 0; ruta.forEach((p, i) => { if (p.tipo === 1 || p.tipo === 2 || i === ruta.length - 1) { tramos.push({ de: ini + 1, a: i + 1, ...((p.tipo === 1 || p.tipo === 2) && dePaso(p.id) ? { paso: 1 } : {}), n: p.tipo === 1 || p.tipo === 2 ? p.es : 'Últimos puntos', t: p.tipo === 1 || p.tipo === 2 ? p.txt.join(' · ') : ruta.slice(ini, i + 1).map(x => x.es).filter((x, j, a) => a.indexOf(x) === j).join(', ') }); ini = i + 1; } });
  const vec = ev.seq.map(i => { const s = G.st[G.ix[i]] || {}, o = {}; for (const k in s) o[k] = Math.round(s[k] * 10) / 10; return o; });
  const u = pasiva(ev.uncion.id, claseEN), alt = ev.unciones.slice(1, 4).map(x => pasiva(x.id, claseEN)), aguante = ev.uncionesAguante.filter(x => ![ev.uncion.id, ...ev.unciones.slice(1, 4).map(y => y.id)].includes(x.id)).slice(0, 2).map(x => pasiva(x.id, claseEN));
  const cam = asc.camino(t.asc, t.ascendencia.map(x => x[0])); let pts = 0; const pasos = []; let previos = [];
  for (const x of cam) { if (x.opcion) continue; pts++; const w = t.ascendencia.find(a => a[0] === x.id); if (w) { pasos.push({ id: x.id, es: x.es.trim(), en: x.en, porque: w[1], txt: x.txt.map(s => cifra(s.replace(/<[^>]*>|[{}]/g, '').replace(/\\/g, '. ').replace(/\n/g, ' '))), hasta: pts, previos }); previos = []; } else previos.push(x.es.trim()); }
  const asistencias = g => (ev.ejercito.final.filas.find(f => f.t === g.t) || { sop: g.aux || [] }).sop, escritas = t.gemas && t.gemas.map(g => ({ en: g.en || g.g, es: g.es || nom(g.g), n: g.n, nota: g.nota, sueltos: g.sueltos, aux: asistencias(g) }));
  // Una asistencia sin nivel de gema en bruto que no es de linaje ya no se consigue: la 1.0 la retiró
  const engarce = a => { const g = gema(a); if (!g || (!g.Tier && !g.tags.lineage)) throw Error(`${id}: ${a} no se puede conseguir`); return { es: nom(a), en: a, ...(g.tags.lineage ? { linaje: 1 } : {}) }; };
  const gemas = (escritas || delPlan(t, ev)).map(g => ({ ...g, aux: g.aux.map(engarce) })); for (const g of gemas) if (!g.es || !g.nota || g.aux.some(a => !a.es)) throw Error(`${id}: falta el nombre o la nota de ${g.en}`);
  // Deseo de sacrificio pide dos ofrendas distintas: la ficha tiene que llevarlas si la build lo usa, y solo entonces
  const pide = [...ruta, u].some(p => p.en === 'Lust for Sacrifice'), lleva = gemas.some(g => g.en === 'Bone Offering'); if (pide !== lleva) throw Error(`${id}: Deseo de sacrificio ${pide ? 'sí' : 'no'}, segunda ofrenda ${lleva ? 'sí' : 'no'}`);
  return { id, t, ev, ruta, tramos, vec, uncion: { ...u, receta: receta(u.receta) }, alternativas: alt.map(x => ({ ...x, receta: receta(x.receta) })), aguante: aguante.map(x => ({ ...x, receta: receta(x.receta) })), asc: nombreAsc(t.asc), pasos, cam, gemas, G, atributo: ATRIBUTO[id] || 'Inteligencia' };
}

/* ---------- Archivo .build del juego (formato oficial de GGG, versión 1) ---------- */
function archivoBuild(b, claseES) {
  const tr = i => b.tramos.find(x => i >= x.de && i <= x.a), total = b.ruta.length;
  const pas = b.ruta.map((p, i) => ({ id: p.clave, additional_text: `<gold>{Punto ${i + 1} de ${total}}\nTramo: ${tr(i + 1).n}` + (p.tipo === 4 ? `\nElige ${b.atributo}` : '') })).concat(b.cam.map((x, i) => ({ id: DATOS.nodes[x.id].id, additional_text: `<gold>{Ascendencia, paso ${i + 1}}` })));
  const gid = n => { const g = gema(n); if (!g || !g.gameId) throw Error(`${b.id}: ${n} no tiene identificador en el juego`); return g.gameId; };
  // La ficha nombra a la criatura y el juego, a la gema que se talla. Un espectro sale de la suya y una bestia, de Domar bestia: una sola entrada para todas
  const seTalla = g => /^Spectre: /.test(g.en) ? 'Spectre: {0}' : /^Companions?: /.test(g.en) ? 'Tame Beast' : g.en, skills = [];
  for (const g of b.gemas) { if (PROPIAS.includes(g.en)) continue;
    const n = seTalla(g), id = gid(n), additional_text = limpiaJuego((n === g.en ? '' : g.es + '. ') + g.nota), support_skills = (g.sueltos ? [] : g.aux).map(a => gid(a.en)), ya = skills.find(s => s.id === id);
    if (!ya) skills.push({ id, additional_text, support_skills }); else if (String(ya.support_skills) === String(support_skills)) ya.additional_text += '\n' + additional_text; else throw Error(`${b.id}: ${g.en} comparte gema con otra y no lleva las mismas asistencias`); }
  const inventory_slots = b.t.equipo.filter(o => o.inv).flatMap(o => o.antes ? [{ ...o.antes, inv: o.inv, hasta: o.desde - 1 }, o] : [o]).map(o => ({ inventory_id: o.inv, ...(o.desde ? { level_interval: [o.desde, 100] } : o.hasta ? { level_interval: [0, o.hasta] } : {}), ...(o.u ? { unique_name: o.u } : {}), additional_text: `<gold>{${o.es}}\n${limpiaJuego(o.t)}` + (o.inv === 'Amulet1' ? `\nUnción: ${b.uncion.es} (${b.uncion.receta})` : '') }));
  return JSON.stringify({ name: `${b.t.nombre} (${claseES}, ${b.asc})`, author: 'AEON Guías', link: `https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/${b.cl}.html#${b.id}`, description: `${b.t.resumen} Parche ${C.parche}, revisada el ${C.fecha}. ${b.t.prueba === 'propia' ? 'Build propia, sin probar en partida.' : 'Build que ya juega gente; ruta de pasivas calculada por nosotros.'}`, ascendancy: b.t.asc, passives: pas, skills, inventory_slots }, null, 1);
}
const limpiaJuego = s => (s || '').replace(/[<>{}]/g, '');

const inicios = b => { const cl = [b.ev.clase, ...(b.ev.op.raices || [])].map(c => DATOS.classes.findIndex(x => x.name === c)); return Object.keys(DATOS.nodes).filter(i => (DATOS.nodes[i].classStartIndex || []).some(k => cl.includes(k))).map(Number); };

/* ---------- Salida ---------- */
const base = arbolBase(), tam = {}; tam['datos/arbol.js'] = escribe('datos/arbol.js', '// Árbol de pasivas de Path of Exile 2 (datos oficiales de GGG, 1.0.1). Generado por herramientas/genera-web.cjs\nwindow.ARBOL=' + JSON.stringify(base) + ';\n');
const todas = {}; for (const cl in C.clases) for (const id of C.clases[cl].builds) { const b = monta(id); b.claseES = C.clases[cl].n; b.cl = cl; b.huecos = b.gemas.filter(g => !PROPIAS.includes(g.en)).length; b.comparten = C.clases[cl].builds.filter(x => plan[id].arbol && plan[x].arbol === plan[id].arbol).length; todas[id] = b; }
// Dos índices: 100 es el que más mata andando y el que más daño hace a un jefe. El Arma viviente no entra, porque depende de lo que pegues tú
const tope = k => Math.max(...Object.values(todas).map(b => b.ev[k] || 0)); for (const b of Object.values(todas)) { b.hay = !!b.ev.base && b.t.tipo !== 'arma'; b.andando = b.hay ? Math.round(b.ev.andando / tope('andando') * 100) : null; b.jefe = b.hay ? Math.round(b.ev.jefe / tope('jefe') * 100) : null; }
const enCampana = b => b.ev.ejercito.campana.andando;
// Lo que comparten las builds de una clase: el núcleo, con lo que pierde el ejército sin cada pieza, y el mismo ejército con cada ascendencia
const mayor = Math.max(...Object.values(C.clases).filter(k => k.nucleo).flatMap(k => k.builds).map(i => enCampana(todas[i])));
for (const [cl, k] of Object.entries(C.clases)) { if (!k.nucleo) continue; k.builds.sort((a, b) => todas[b].ev.andando - todas[a].ev.andando); const bs = k.builds.map(i => todas[i]);
  for (const b of bs) { b.tabla = true; b.campana = Math.round(enCampana(b) / mayor * 100); }
  // Lo que cambia algo según el ejército: de cuánto a cuánto
  const rango = f => { const v = bs.map(f).filter(x => Math.abs(x) >= .5).map(Math.round), [a, z] = [Math.min(...v), Math.max(...v)], [m, n] = [a, z].map(Math.abs).sort((x, y) => x - y); return m === n ? `un ${m} %` : `entre un ${m} y un ${n} %`; }, mas = f => rango(f) + (f(bs[0]) > 0 ? ' más' : ' menos');
  const cuanto = s => s.replace(/\{sin:(\w+)\}/g, (_, n) => rango(b => b.ev.sin[n])).replace(/\{pierde:([^}]+)\}/g, (_, n) => rango(b => b.ev.pierde(n))).replace(/\{va:(\w+)\}/g, (_, n) => mas(b => b.ev.variantes[n].andando)).replace(/\{vj:(\w+)\}/g, (_, n) => mas(b => b.ev.variantes[n].jefe));
  // Una pieza es una gema de la ficha, o algo que no es una gema y trae su propio nombre
  k.piezas = k.nucleo.piezas.map(p => { const en = p.g || p.en || DE_ASCENDENCIA[p.t] || TROPAS[p.t].en, g = p.es ? p : bs.flatMap(b => b.gemas).find(x => x.en === en && x.grupo !== 'tropa'); return { es: g.es, en, n: g.n, papel: p.papel, d: cuanto(p.d) }; });
  k.matriz = ascendencias(cl, k.builds.filter((x, i) => k.builds.findIndex(y => C.builds[y].tropa === C.builds[x].tropa) === i), k.ascendencias.columnas.map(c => c[0])); }
for (const id in todas) { const b = todas[id];
  tam[`datos/${id}.js`] = escribe(`datos/${id}.js`, `window.BUILDS=window.BUILDS||{};window.BUILDS[${JSON.stringify(id)}]=` + JSON.stringify({ ruta: b.ruta.map(p => p.id), inicio: inicios(b), nombres: Object.fromEntries(b.ruta.filter(p => cambios[b.ev.clase][p.id]).map(p => [p.id, [p.es, p.txt.join('\n')]])), vec: b.vec, tramos: b.tramos, oculto: !!b.ev.op.oraculo, atributo: b.atributo, raices: b.ev.op.raices ? 1 : 0, comp: b.t.tipo === 'companeros' || b.t.tipo === 'arma' || b.t.tipo === 'escudero' ? 1 : 0, uncion: { es: b.uncion.es, txt: b.uncion.txt } }) + ';\n');
  tam[`builds/${id}.build`] = escribe(`builds/${id}.build`, archivoBuild(b, b.claseES)); }
/* Resumen de todos los ejércitos para la portada de la web. Índices sobre 100, null si no hay.
   filas: las tropas en el orden en que gastan Espíritu, con 0 unidades si no caben. unico: el coste es de todo el grupo. gratis: unidades que no cuestan. n: cuántas se piden, o 'resto'. pct: el coste es un % del Espíritu total */
const enPortada = b => ({ n: b.t.nombre, clase: b.cl, asc: b.asc, ascId: b.t.asc, tipo: b.t.tipo, tropa: b.t.tropa || null, prueba: b.t.prueba, para: b.t.para || null, resumen: b.t.resumen, campana: b.campana ?? null, andando: b.andando, jefe: b.jefe,
  ejercito: Object.fromEntries(Object.entries(b.ev.ejercito).map(([e, x]) => [e, { espiritu: x.espiritu, nivel: x.nivel, filas: x.filas.map(f => { const u = TROPAS[f.t]; return { t: f.t, es: f.es, uds: f.uds, coste: f.coste, unico: u.unico ? 1 : 0, gratis: u.gratis || 0, n: plan[b.id].equipo[e].plan.find(g => g.t === f.t).n ?? 1, ...(u.pct ? { pct: 1 } : {}) }; }) }])),
  mejoras: b.hay ? b.ev.mejoras.map(x => [x.n, Math.round(x.v * 10) / 10]) : [], juego: { campana: b.t.campana, mapas: b.t.mapas, jefes: b.t.jefes, debil: b.t.debil }, equipo: b.t.equipo.map(o => ({ h: o.h, es: o.es, u: o.u || null, t: o.t })) });
const { version, ...porTipo } = C.filtros;
tam['datos/atlas.js'] = escribe('datos/atlas.js', '// Resumen de los ejércitos para la portada de la web. Generado por guias/herramientas/genera-web.cjs\nwindow.ATLAS=' + JSON.stringify({ parche: C.parche, fecha: C.fecha, clases: Object.entries(C.clases).map(([id, k]) => ({ id, n: k.n, lema: k.lema, builds: k.builds })), estudio: C.estudio, tipos: Object.fromEntries(Object.entries(C.tipos).map(([k, t]) => [k, t.n])), filtros: { version, porTipo },
  ascendencias: Object.fromEntries(Object.entries(C.clases).filter(([, k]) => k.matriz).map(([id, k]) => [id, { columnas: k.ascendencias.columnas, filas: k.matriz, textos: k.ascendencias.textos }])), builds: Object.fromEntries(Object.entries(todas).map(([id, b]) => [id, enPortada(b)])) }) + ';\n');
for (const cl in C.clases) tam[`clases/${cl}.html`] = escribe(`clases/${cl}.html`, P.clase(cl, C, todas));
tam['index.html'] = escribe('index.html', P.indice(C, todas)); tam['objetos.html'] = escribe('objetos.html', P.objetos(C, todas)); tam['metodo.html'] = escribe('metodo.html', P.metodo(C, todas)); tam['espectros.html'] = escribe('espectros.html', P.espectros(C));
console.log(Object.entries(tam).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`).join('\n')); console.log(Object.values(todas).filter(b => b.hay).map(b => `${b.id}: ${b.andando} andando, ${b.jefe} contra jefes`).join('\n'));
