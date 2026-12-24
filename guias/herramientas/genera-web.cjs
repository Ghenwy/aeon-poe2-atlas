// Genera la web de guías: índice, una página por clase, objetos, espectros, método, datos del árbol y archivos .build.
// Uso: node genera-web.cjs. Necesita datos/ y una ruta resuelta por build: ver guias/LEEME.md
const fs = require('fs'), path = require('path');
const C = require('./contenido.cjs'), { evalua } = require('./evalua.cjs'), { DATOS, carga, grafo, limpia } = require('./arbol.cjs'), asc = require('./ascendencia.cjs'), nom = require('./nombres.cjs'), gema = require('./fuente-gemas.cjs'), P = require('./paginas.cjs');
const RAIZ = path.join(__dirname, '..'), ES = require('./datos/es/arbol_sp.json');
const escribe = (f, t) => { const r = path.join(RAIZ, f); fs.mkdirSync(path.dirname(r), { recursive: true }); fs.writeFileSync(r, t); return t.length; };
const EN = { bruja: 'Witch', monje: 'Monk', druida: 'Druid', guerrero: 'Warrior', cazadora: 'Huntress', mercenario: 'Mercenary', hechicera: 'Sorceress', duelista: 'Duelist', sombra: 'Shadow', exploradora: 'Ranger' };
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
// {uds:tropa}, cuántas lleva el ejército final; {joyas}, los huecos de joya
function rellena(x, ruta, ev) {
  if (Array.isArray(x)) return x.map(y => rellena(y, ruta, ev)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rellena(v, ruta, ev)]));
  return typeof x !== 'string' ? x : x.replace(/\{p:([^}]+)\}/g, (_, n) => { const i = ruta.findIndex(p => p.es === n); if (i < 0) throw Error('La ruta no pasa por ' + n); return i + 1; }).replace(/\{uds:(\w+)\}/g, (_, n) => ev.ejercito.final.filas.find(f => f.t === n).uds).replace('{joyas}', () => ruta.filter(p => p.tipo === 3).length).replace('{primera}', () => ruta.findIndex(p => /esbirro|compañero|aliados que están/i.test(p.txt.join())) + 1);
}
function monta(id) {
  const ev = evalua(id), claseEN = ev.clase, G = grafo(claseEN, ev.op), ruta = ev.seq.map(i => pasiva(i, claseEN)), t = rellena(C.builds[id], ruta, ev), utiles = new Set(ev.utiles);
  const dePaso = i => !utiles.has(i) && !Object.keys(G.st[G.ix[i]] || {}).some(k => k !== 'Fu' && k !== 'At');
  const tramos = []; let ini = 0; ruta.forEach((p, i) => { if (p.tipo === 1 || p.tipo === 2 || i === ruta.length - 1) { tramos.push({ de: ini + 1, a: i + 1, ...((p.tipo === 1 || p.tipo === 2) && dePaso(p.id) ? { paso: 1 } : {}), n: p.tipo === 1 || p.tipo === 2 ? p.es : 'Últimos puntos', t: p.tipo === 1 || p.tipo === 2 ? p.txt.join(' · ') : ruta.slice(ini, i + 1).map(x => x.es).filter((x, j, a) => a.indexOf(x) === j).join(', ') }); ini = i + 1; } });
  const vec = ev.seq.map(i => { const s = G.st[G.ix[i]] || {}, o = {}; for (const k in s) o[k] = Math.round(s[k] * 10) / 10; return o; });
  const u = pasiva(ev.uncion.id, claseEN), alt = ev.unciones.slice(1, 4).map(x => pasiva(x.id, claseEN)), aguante = ev.uncionesAguante.filter(x => ![ev.uncion.id, ...ev.unciones.slice(1, 4).map(y => y.id)].includes(x.id)).slice(0, 2).map(x => pasiva(x.id, claseEN));
  const cam = asc.camino(t.asc, t.ascendencia.map(x => x[0])); let pts = 0; const pasos = []; let previos = [];
  for (const x of cam) { if (x.opcion) continue; pts++; const w = t.ascendencia.find(a => a[0] === x.id); if (w) { pasos.push({ id: x.id, es: x.es.trim(), en: x.en, porque: w[1], txt: x.txt.map(s => cifra(s.replace(/<[^>]*>|[{}]/g, '').replace(/\\/g, '. ').replace(/\n/g, ' '))), hasta: pts, previos }); previos = []; } else previos.push(x.es.trim()); }
  const gemas = t.gemas.map(g => ({ es: g.es || nom(g.g), en: g.en || g.g, n: g.n, nota: g.nota, sueltos: g.sueltos, aux: (g.aux || []).map(a => ({ es: nom(a), en: a })) }));
  // Deseo de sacrificio pide dos ofrendas distintas: la ficha tiene que llevarlas si la build lo usa, y solo entonces
  const pide = [...ruta, u].some(p => p.en === 'Lust for Sacrifice'), lleva = t.gemas.some(g => g.g === 'Bone Offering'); if (pide !== lleva) throw Error(`${id}: Deseo de sacrificio ${pide ? 'sí' : 'no'}, segunda ofrenda ${lleva ? 'sí' : 'no'}`);
  return { id, t, ev, ruta, tramos, vec, uncion: { ...u, receta: receta(u.receta) }, alternativas: alt.map(x => ({ ...x, receta: receta(x.receta) })), aguante: aguante.map(x => ({ ...x, receta: receta(x.receta) })), asc: nombreAsc(t.asc), pasos, cam, gemas, G, atributo: ATRIBUTO[id] || 'Inteligencia' };
}

/* ---------- Archivo .build del juego (formato oficial de GGG, versión 1) ---------- */
function archivoBuild(b, claseES) {
  const tr = i => b.tramos.find(x => i >= x.de && i <= x.a), total = b.ruta.length;
  const pas = b.ruta.map((p, i) => ({ id: p.clave, additional_text: `<gold>{Punto ${i + 1} de ${total}}\nTramo: ${tr(i + 1).n}` + (p.tipo === 4 ? `\nElige ${b.atributo}` : '') })).concat(b.cam.map((x, i) => ({ id: DATOS.nodes[x.id].id, additional_text: `<gold>{Ascendencia, paso ${i + 1}}` })));
  const gid = n => { const g = gema(n); return g && g.gameId ? g.gameId : null; };
  const propias = new Set(['Demon Magus', 'Wild Protector', 'Azmerian Wolf', 'Into the Breach', 'Keeper of the Flame', 'Manifest Weapon', 'Supporting Fire', 'Summon Squire', 'Navira, the Last Mirage', 'Kelari, the Tainted Sands', 'Ruzhan, the Blazing Sword', 'Wardbound Minions', 'Infernal Step', 'Holyflame Link', 'Raise Shield']);
  const skills = b.t.gemas.filter(g => g.g && !propias.has(g.g) && gid(g.g)).map(g => ({ id: gid(g.g), additional_text: limpiaJuego(g.nota), support_skills: (g.sueltos ? [] : g.aux || []).map(gid).filter(Boolean) }));
  const inventory_slots = b.t.equipo.filter(o => o.inv).flatMap(o => o.antes ? [{ ...o.antes, inv: o.inv, hasta: o.desde - 1 }, o] : [o]).map(o => ({ inventory_id: o.inv, ...(o.desde ? { level_interval: [o.desde, 100] } : o.hasta ? { level_interval: [0, o.hasta] } : {}), ...(o.u ? { unique_name: o.u } : {}), additional_text: `<gold>{${o.es}}\n${limpiaJuego(o.t)}` + (o.inv === 'Amulet1' ? `\nUnción: ${b.uncion.es} (${b.uncion.receta})` : '') }));
  return JSON.stringify({ name: `${b.t.nombre} (${claseES}, ${b.asc})`, author: 'AEON Guías', link: `https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/${b.cl}.html#${b.id}`, description: `${b.t.resumen} Parche ${C.parche}, revisada el ${C.fecha}. ${b.t.prueba === 'propia' ? 'Build propia, sin probar en partida.' : 'Build que ya juega gente; ruta de pasivas calculada por nosotros.'}`, ascendancy: b.t.asc, passives: pas, skills, inventory_slots }, null, 1);
}
const limpiaJuego = s => (s || '').replace(/[<>{}]/g, '');

const inicios = b => { const cl = [b.ev.clase, ...(b.ev.op.raices || [])].map(c => DATOS.classes.findIndex(x => x.name === c)); return Object.keys(DATOS.nodes).filter(i => (DATOS.nodes[i].classStartIndex || []).some(k => cl.includes(k))).map(Number); };

/* ---------- Salida ---------- */
const base = arbolBase(), tam = {}; tam['datos/arbol.js'] = escribe('datos/arbol.js', '// Árbol de pasivas de Path of Exile 2 (datos oficiales de GGG, 1.0.1). Generado por herramientas/genera-web.cjs\nwindow.ARBOL=' + JSON.stringify(base) + ';\n');
const todas = {}; for (const cl in C.clases) for (const id of C.clases[cl].builds) { const b = monta(id); b.claseES = C.clases[cl].n; b.cl = cl; todas[id] = b; }
const tope = Math.max(...Object.values(todas).map(b => b.ev.base || 0)); for (const b of Object.values(todas)) { b.indice = b.ev.base && b.t.tipo !== 'arma' ? Math.round(b.ev.base / tope * 100) : null; b.indiceSolo = b.indice ? Math.round(b.ev.solo / tope * 100) : null; }
for (const id in todas) { const b = todas[id];
  tam[`datos/${id}.js`] = escribe(`datos/${id}.js`, `window.BUILDS=window.BUILDS||{};window.BUILDS[${JSON.stringify(id)}]=` + JSON.stringify({ ruta: b.ruta.map(p => p.id), inicio: inicios(b), nombres: Object.fromEntries(b.ruta.filter(p => cambios[b.ev.clase][p.id]).map(p => [p.id, [p.es, p.txt.join('\n')]])), vec: b.vec, tramos: b.tramos, oculto: !!b.ev.op.oraculo, atributo: b.atributo, raices: b.ev.op.raices ? 1 : 0, comp: b.t.tipo === 'companeros' || b.t.tipo === 'arma' || b.t.tipo === 'escudero' ? 1 : 0, uncion: { es: b.uncion.es, txt: b.uncion.txt } }) + ';\n');
  tam[`builds/${id}.build`] = escribe(`builds/${id}.build`, archivoBuild(b, b.claseES)); }
for (const cl in C.clases) tam[`clases/${cl}.html`] = escribe(`clases/${cl}.html`, P.clase(cl, C, todas));
tam['index.html'] = escribe('index.html', P.indice(C, todas)); tam['objetos.html'] = escribe('objetos.html', P.objetos(C, todas)); tam['metodo.html'] = escribe('metodo.html', P.metodo(C, todas)); tam['espectros.html'] = escribe('espectros.html', P.espectros(C));
console.log(Object.entries(tam).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`).join('\n')); console.log('tope', tope);
