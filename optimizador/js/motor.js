/* Generado por optimizador/herramientas/genera.cjs. No se edita a mano.
   El motor de guias/herramientas, sin cambiar una coma. arbol: lo que él lee de su archivo de datos. tablas: las cifras de tropas y gemas.
   Todo vive dentro de la función para poder llevarla entera a un hilo aparte. */
function Motor(arbol, tablas) {
  const __dirname = ".", hechos = {}, dado = (tabla, n, que) => { if (!tabla || !(n in tabla)) throw Error("Falta " + que + " en las tablas. Hay que volver a generar el optimizador"); return tabla[n]; };
  const conFunciones = ({ fijo, porNivel }, t) => ({ ...fijo, ...Object.fromEntries(Object.entries(porNivel).map(([k, tabla]) => [k, (n) => dado(tabla, n, t + "." + k + " a nivel " + n)])) });
  const propios = {
    fs: { readFileSync: () => JSON.stringify(arbol) }, path: { join: (...p) => p.join("/") },
    "./tropas.cjs": { TROPAS: Object.fromEntries(Object.entries(tablas.tropas).map(([t, u]) => [t, conFunciones(u, t)])) },
    "./fuente-gemas.cjs": (n) => dado(tablas.gemas, n, n),
  };
  const modulos = {
// ---------- guias/herramientas/motor.cjs
"./motor.cjs"(module, require) {
// Busca el mejor conjunto conectado de pasivas para una build y el orden de compra.
const { grafo, suma, lee } = require('./arbol.cjs'), { prepara, JOYA } = require('./ejercito.cjs'); const L = Math.log;
/* Qué defensa tuya cuenta en cada clase. En casi todas, el escudo de energía: sus pasivas están al lado de las de esbirros, así que es lo que menos ejército cuesta y lo que más te protege (lo mide defensa.cjs).
   La Cazadora es la excepción: sus compañeros están junto a la evasión, y para llegar al escudo cruza media rueda. Sombra y Duelista, sin estudiar a fondo, reparten a medias */
const escudo = s => s.He || 0, DEFENSA = { Witch: escudo, Sorceress: escudo, Druid: escudo, Warrior: escudo, Mercenary: escudo, Ranger: escudo, Monk: escudo, Huntress: s => s.Hv || 0, Shadow: s => .6 * ((s.He || 0) + (s.Hv || 0)), Duelist: s => .6 * ((s.Ha || 0) + (s.Hv || 0)) };
/* Utilidad de una suma de pasivas, en logaritmos: 0,01 equivale a un 1 % más. La mitad del daño es lo que mata andando y la otra mitad, lo que hace contra un jefe.
   b: equipo y plan de una etapa. p: { wVida, wRes, wRev, wArea, wDef } pesan el aguante de los esbirros, su área y tu defensa; soloDano los quita */
function utilidad(b, p, clase, soloDano = false) {
  const def = DEFENSA[clase], f = b.plan.length ? prepara({ ...b, fino: 1 }, p) : suelta(p), k = p.comp || 0, wV = soloDano ? 0 : p.wVida ?? .22, wR = soloDano ? 0 : p.wRes ?? 1, wv = soloDano ? 0 : p.wRev ?? .1, wA = soloDano ? .1 : p.wArea ?? .25, wD = soloDano ? 0 : p.wDef ?? .35;
  const vida = (b.vida || []).reduce((t, x) => t + x.n, 0);
  return s => { const r = f(s), J = Math.min(JOYA.tope, s.J || 0);
    return .5 * L(r.andando) + .5 * L(r.jefe) + wV * (L(1 + (vida + (s.L || 0) + k * (s.Kl || 0)) / 100) + (s.G && !b.gigante ? L(1.2) : 0)) + wR * (.003 * Math.min(40, (s.Re || 0) + (p.joyaCrit ? 0 : 7) * J + k * (s.Kr || 0)) + .006 * (s.Rm || 0) + .0025 * (s.Df || 0)) + wv * L(1 + (s.R || 0) / 100)
      + wA * L(1 + ((s.A || 0) + k * (s.Ka || 0)) / 100) + .05 * L(1 + (s.C || 0) / 100) + .02 * L(1 + (s.P || 0) / 100) + wD * L(1 + (def(s) + (k ? s.Hk || 0 : 0)) / 200) + (soloDano ? 0 : .25 * L(1 + (s.Vi || 0) / 100)); };
}
// Builds sin ejército que calcular, como la del Escudero: se valora cada pasiva a partir de lo que ya aporta el equipo (g, sg y eg)
const suelta = p => s => { const J = Math.min(JOYA.tope, s.J || 0), k = p.comp || 0, x = (1 + (p.g + (s.D || 0) + JOYA.inc * J + k * (s.Kd || 0) + (p.fuerza || 0) * (5 * (s.At || 0) + (s.Fu || 0))) / 100) * (1 + ((p.sg || 0) + (s.S || 0) + JOYA.vel * J + (s.Sa || 0) - (s.Sam || 0) + k * (s.Ks || 0)) / 100) * (1 + k * (s.Kx || 0) / 100) * Math.pow((1 + ((p.eg || 0) + (s.E || 0) - (s.Em || 0) + k * (s.Ke || 0)) / 100) * (1 + ((s.Sp || 0) + 100 * (s.Spf || 0) / (p.espiritu || 300)) / 100), p.wEsp ?? 1); return { andando: x, jefe: x }; };
function caminos(G, dentro, isV, dist, par, tope, heap) {
  const n = G.ids.length; dist.fill(1e9); heap.length = 0;
  const push = (d, i) => { heap.push([d, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let c = 0; for (;;) { let a = 2 * c + 1, b = a + 1, m = c; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === c) break;[heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return r; };
  for (let i = 0; i < n; i++) if (dentro[i]) { dist[i] = 0; par[i] = -1; push(0, i); }
  while (heap.length) { const [d, i] = pop(); if (d > dist[i] + 1e-12 || d > tope) continue; for (const j of G.adj[i]) if (!dentro[j]) { const nd = d + (isV[j] ? .8 : 1); if (nd < dist[j] - 1e-12) { dist[j] = nd; par[j] = i; push(nd, j); } } }
}
// base: lo que ya se tiene sin gastar puntos, como la unción del amuleto
function resuelve(G, N, U, { semilla = 1, fijos = [], segs = 15, base = {} } = {}) {
  let sd = semilla; const azar = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
  const n = G.ids.length, dist = new Float64Array(n), par = new Int32Array(n), val = [], heap = []; const u00 = U(base);
  for (let i = 0; i < n; i++) if (G.st[i] && U(suma({ ...base }, G.st[i])) > u00 + 1e-9) val.push(i); const isV = new Uint8Array(n); val.forEach(i => isV[i] = 1);
  function crece(T, sum, cnt, ruido) { for (;;) { const queda = N - cnt; if (queda <= 0) break; caminos(G, T, isV, dist, par, queda, heap);
      const u0 = U(sum); let mejor = null, br = 0; for (const v of val) if (!T[v] && dist[v] < 1e8) { const p = []; let x = v; const s = Object.assign({}, sum); while (x >= 0 && !T[x]) { p.push(x); suma(s, G.st[x]); x = par[x]; } if (p.length > queda) continue; const r = (U(s) - u0) / p.length * (1 + ruido * (azar() - .5)); if (r > br) { br = r; mejor = [p, s]; } }
      if (!mejor) break; mejor[0].forEach(i => T[i] = 1); cnt += mejor[0].length; for (const k in mejor[1]) sum[k] = mejor[1][k]; } return cnt; }
  const fx = new Set([G.raiz, ...fijos]); let T = new Uint8Array(n), S = { ...base }, C = fijos.length; T[G.raiz] = 1; fijos.forEach(i => { T[i] = 1; suma(S, G.st[i]); }); C = crece(T, S, C, 0);
  let best = { T: T.slice(), S: { ...S }, C, u: U(S) }, cur = best; const t0 = Date.now(); let it = 0;
  while (Date.now() - t0 < segs * 1000) { it++; const I = cur.T.slice(), mem = []; for (let i = 0; i < n; i++) if (I[i] && !fx.has(i)) mem.push(i); if (!mem.length) break;
    const k = 1 + Math.floor(azar() * Math.min(9, mem.length)), q = [mem[Math.floor(azar() * mem.length)]], vis = new Set(q); while (q.length && vis.size < k * 2) { const x = q.shift(); for (const j of G.adj[x]) if (I[j] && !fx.has(j) && !vis.has(j)) { vis.add(j); q.push(j); } } vis.forEach(i => I[i] = 0);
    const ok = new Uint8Array(n), st = [G.raiz]; ok[G.raiz] = 1; while (st.length) { const x = st.pop(); for (const j of G.adj[x]) if (I[j] && !ok[j]) { ok[j] = 1; st.push(j); } } for (let i = 0; i < n; i++) if (I[i] && !ok[i]) I[i] = 0;
    let ch = true; while (ch) { ch = false; for (let i = 0; i < n; i++) if (I[i] && !fx.has(i) && !isV[i]) { let d = 0; for (const j of G.adj[i]) if (I[j]) d++; if (G.entra[i].some(j => I[j])) d++; if (d <= 1) { I[i] = 0; ch = true; } } }
    const s = { ...base }; let c = 0; for (let i = 0; i < n; i++) if (I[i] && i !== G.raiz) { c++; suma(s, G.st[i]); } c = crece(I, s, c, azar() < .5 ? .25 : .6); const u = U(s);
    if (u > cur.u - 1e-9 || azar() < Math.exp((u - cur.u) / .012)) cur = { T: I, S: s, C: c, u }; if (u > best.u + 1e-9) best = { T: I.slice(), S: { ...s }, C: c, u }; }
  best.it = it; return best;
}
// Une al inicio las pasivas obligatorias por el camino que más aporta
function obliga(G, U, nodos) { const n = G.ids.length, T = new Uint8Array(n), dist = new Float64Array(n), par = new Int32Array(n), isV = new Uint8Array(n), seq = []; T[G.raiz] = 1; for (let i = 0; i < n; i++) if (G.st[i] && U(suma({}, G.st[i])) > U({}) + 1e-9) isV[i] = 1; const faltan = new Set(nodos); while (faltan.size) { caminos(G, T, isV, dist, par, 1e6, []); let v = null; for (const x of faltan) if (v === null || dist[x] < dist[v]) v = x; const p = []; let x = v; while (!T[x]) { p.push(x); x = par[x]; } p.reverse().forEach(i => { T[i] = 1; seq.push(i); faltan.delete(i); }); faltan.delete(v); } return seq; }
// Orden de compra: siempre el siguiente tramo con más valor por punto
function orden(G, T, U, inicio = []) { const n = G.ids.length, I = new Uint8Array(n), seq = [], sum = {}; I[G.raiz] = 1; inicio.forEach(i => { I[i] = 1; seq.push(i); suma(sum, G.st[i]); }); let tot = 0; for (let i = 0; i < n; i++) if (T[i]) tot++;
  while (seq.length < tot - 1) { const par = new Int32Array(n).fill(-2), q = []; for (let i = 0; i < n; i++) if (I[i]) { par[i] = -1; q.push(i); } for (let h = 0; h < q.length; h++) for (const j of G.adj[q[h]]) if (T[j] && par[j] === -2) { par[j] = q[h]; q.push(j); } let best = null, br = -1e9; const u0 = U(sum); for (let v = 0; v < n; v++) if (T[v] && !I[v] && par[v] !== -2) { const p = []; let x = v; const s = { ...sum }; while (!I[x]) { p.push(x); suma(s, G.st[x]); x = par[x]; } const r = (U(s) - u0) / p.length + 1e-9 / p.length; if (r > br) { br = r; best = p; } } if (!best) break; best.reverse().forEach(i => { I[i] = 1; seq.push(i); suma(sum, G.st[i]); }); } return seq; }
// Notables que se pueden poner en el amuleto y no están ya en la ruta, de más a menos valor
function unciones(G, S, U, enRuta, max = 8) { const u0 = U(S), out = []; for (const id in G.N) { const n = G.N[id]; if (!n.recipe || n.ascendancyId || n.unlockConstraint || enRuta.has(id)) continue; const s = lee(n); if (!Object.keys(s).length) continue; out.push({ id: +id, nombre: n.name, v: U(suma({ ...S }, s)) - u0 }); } return out.sort((a, b) => b.v - a.v).slice(0, max); }
module.exports = { grafo, suma, utilidad, resuelve, obliga, orden, unciones };
},
// ---------- guias/herramientas/arbol.cjs
"./arbol.cjs"(module, require) {
// Árbol oficial de GGG (1.0.1) con los cambios de clase aplicados, y lectura de lo que da cada pasiva a un ejército.
const fs = require('fs'), path = require('path');
const limpia = s => s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');
const DATOS = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/arbol/1.0.1.json'), 'utf8'));
const REGLAS = [
  ['D', /^Minions deal (\d+)% increased Damage$/], ['D', /^Allies in your Presence deal (\d+)% increased Damage$/], ['Dp', /^Minions deal (\d+)% increased Physical Damage$/],
  ['X', /^Minions deal (\d+)% increased Damage if you've Hit Recently$/], ['Do', /^(\d+)% increased Minion Damage while you have at least two different active Offerings$/],
  ['Dc', /^Minions deal (\d+)% increased Damage with Command Skills$/], ['Dt', /^Minions deal (\d+)% increased Damage with Command Skills for each different type of Persistent Minion in your Presence$/],
  ['S', /^Minions have (\d+)% increased Attack and Cast Speed$/], ['Sa', /^Minions have (\d+)% increased Attack Speed$/], ['Sa', /^Allies in your Presence have (\d+)% increased Attack Speed$/], ['Sc', /^Allies in your Presence have (\d+)% increased Cast Speed$/],
  ['Sam', /^Minions have (\d+)% reduced Attack Speed$/], ['Scm', /^Minions have (\d+)% reduced Cast Speed$/],
  ['A', /^Minions have (\d+)% increased Area of Effect$/], ['L', /^Minions have (\d+)% increased maximum Life$/], ['R', /^Minions Revive (\d+)% faster$/],
  ['E', /^(\d+)% increased Reservation Efficiency of Minion Skills$/], ['E', /^(\d+)% increased Spirit Reservation Efficiency of Skills$/], ['Em', /^(\d+)% reduced Reservation Efficiency of Minion Skills$/], ['Em', /^(\d+)% reduced Spirit Reservation Efficiency of Skills$/],
  ['Sp', /^(\d+)% increased Spirit$/], ['Spf', /^\+(\d+) to Spirit$/], ['Cv', /^\+(\d+) Charm Slot$/], ['Fm', /^\+(\d+) to Maximum Rage$/], ['Fd', /^Every Rage also grants you (\d+)% increased Minion Damage$/], ['Fs', /^Every five Rage also grants you (\d+)% increased Minion Attack Speed$/], ['Tl', /^Temporary Minion Skills have \+(\d+) to Limit of Minions summoned$/], ['Td', /^(\d+)% increased Minion Duration$/],
  ['Be', /^Banner Skills have (\d+)% increased Aura Magnitudes$/], ['Be', /^Aura Skills have (\d+)% increased Magnitudes$/], ['Bd', /^Banner Skills have (\d+)% increased Duration$/], ['Bg', /^(\d+)% increased Glory generation(?: for Banner Skills)?$/],
  ['C', /^Minions have (\d+)% increased Critical Damage Bonus$/], ['Re', /^Minions have \+(\d+)% to all Elemental Resistances$/], ['Rm', /^Minions have \+(\d+)% to all Maximum Elemental Resistances$/],
  ['Df', /^Minions have (\d+)% additional Physical Damage Reduction$/], ['P', /^(\d+)% increased Presence Area of Effect$/], ['Cd', /^Minions have (\d+)% increased Cooldown Recovery Rate for Command Skills$/], ['Cg', /^Minions have (\d+)% increased Cooldown Recovery Rate$/], ['Oe', /^Offering Skills have (\d+)% increased Buff effect$/],
  ['Xe', /^Minions Gain (\d+)% of Elemental Damage as Extra Chaos Damage$/], ['Xf', /^Minions Gain (\d+)% of Physical Damage as Chaos Damage$/],
  ['Kd', /^Companions deal (\d+)% increased Damage$/], ['Kl', /^Companions have (\d+)% increased maximum Life$/], ['Ks', /^Companions have (\d+)% increased Attack Speed$/], ['Ke', /^(\d+)% increased Reservation Efficiency of Companion Skills$/],
  ['Ka', /^Companions have (\d+)% increased Area of Effect$/], ['Kx', /^Companions gain (\d+)% Damage as Extra (?:Chaos|Cold) Damage$/], ['Kr', /^Companions have \+(\d+)% to all Elemental Resistances$/],
  ['He', /^(\d+)% increased maximum Energy Shield$/], ['Hv', /^(\d+)% increased Evasion Rating$/], ['Ha', /^(\d+)% increased Armour$/], ['Vi', /^(\d+)% increased maximum Life$/],
  ['Fu', /^\+(\d+) to (?:Strength|Strength and (?:Dexterity|Intelligence)|all Attributes)$/], ['De', /^\+(\d+) to (?:Dexterity|Strength and Dexterity|Dexterity and Intelligence|all Attributes)$/],
  ['Pc', /^(\d+)% Surpassing Chance to gain a Puppet Master stack whenever you use a Command Skill$/], ['Pe', /^(\d+)% increased Effect of Puppet Master$/], ['Pm', /^\+(\d+) maximum stacks of Puppet Master$/],
  ['Hk', /^(\d+)% increased Armour, Evasion and Energy Shield while your Companion is in your Presence$/],
  // Remanentes: lo que dan, que salga otro, que lo den dos veces y desde cuánto más lejos se recogen. Solo cuentan para quien reparte llamas a su ejército
  ['Rf', /^Remnants you create have (\d+)% increased effect$/], ['Ro', /^(\d+)% chance to create an additional Remnant$/], ['Rd', /^(\d+)% chance for Remnants you create to grant their effects twice$/], ['Rr', /^Remnants can be collected from (\d+)% further away$/]
];
const DOBLE = [['Ha', 'Hv', /^(\d+)% increased Armour and Evasion Rating$/], ['Hv', 'He', /^(\d+)% increased Evasion Rating and Energy Shield$/]];
function lee(n) {
  const o = {}, mas = (k, v) => o[k] = (o[k] || 0) + v;
  if (n.isJewelSocket) o.J = 1; if (n.isGenericAttribute) o.At = 1;
  for (const s of n.txt) for (const l of s.split('\n')) {
    if (l === 'Your Minions are Gigantic') o.G = 1;
    for (const [k, re] of REGLAS) { const m = l.match(re); if (m) mas(k, +m[1]); }
    for (const [a, b, re] of DOBLE) { const m = l.match(re); if (m) { mas(a, +m[1]); mas(b, +m[1]); } }
  }
  return o;
}
function carga(clase) {
  const c = DATOS.classes.find(x => x.name === clase), cambios = (c && c.overridePairs) || {}, N = {}, vec = {};
  for (const id in DATOS.nodes) {
    const n = DATOS.nodes[id], o = cambios[id] && DATOS.skillOverrides[cambios[id]];
    N[id] = Object.assign({}, n, o ? { name: o.name, stats: o.stats, isNotable: o.isNotable, cambiada: true } : {}, { out: n.out, in: n.in, x: n.x, y: n.y });
    N[id].txt = (N[id].stats || []).map(limpia);
  }
  for (const id in N) { vec[id] = vec[id] || new Set(); for (const t of N[id].out || []) if (N[t]) { vec[id].add(String(t)); (vec[t] = vec[t] || new Set()).add(id); } }
  return { N, vec, clase, indice: DATOS.classes.findIndex(x => x.name === clase) };
}
// Radio «muy grande» en el árbol, en sus unidades: 1500 por el factor 0,84, como en Path of Building
const MUY_GRANDE = 1260;
// Grafo de lo que una clase puede comprar. opciones: oraculo, entrelaza (Realidades entrelazadas), raices (inicios extra), titan (pasivas pequeñas +50 %, menos las de atributo, como en Path of Building)
function grafo(clase, op = {}) {
  const t = carga(clase), N = t.N, ok = {}; let raiz = null;
  for (const id in N) if ((N[id].classStartIndex || []).includes(t.indice)) raiz = id;
  for (const id in N) {
    const n = N[id]; if (id === 'root' || n.ascendancyId || (n.classStartIndex && id !== raiz)) continue;
    if (n.unlockConstraint && !(op.oraculo && (n.unlockConstraint.nodes || []).includes(5571))) continue;
    if (t.vec[id].size) ok[id] = 1;
  }
  for (const id of op.veta || []) delete ok[id];
  const ids = Object.keys(ok), ix = {}; ids.forEach((id, i) => ix[id] = i);
  const adj = ids.map(id => [...t.vec[id]].filter(j => ok[j] && !(N[id].isMastery || N[j].isMastery)).map(j => ix[j]));
  const entra = ids.map(() => []); // claves que dejan comprar la pasiva sin conexión
  if (op.entrelaza) ids.forEach((id, i) => { const c = N[id]; if (!c.isKeystone) return; ids.forEach((j, k) => { const n = N[j]; if (k !== i && !n.isKeystone && !n.isMastery && !n.classStartIndex && Math.hypot(n.x - c.x, n.y - c.y) <= MUY_GRANDE && !adj[i].includes(k)) { adj[i].push(k); entra[k].push(i); } }); });
  const st = ids.map(id => { const o = lee(N[id]); if (op.titan && !N[id].isNotable && !N[id].isKeystone && !N[id].isJewelSocket && !N[id].isGenericAttribute) for (const k in o) o[k] = Math.floor(o[k] * 1.5); return Object.keys(o).length ? o : null; });
  for (const cl of op.raices || []) { const k = DATOS.classes.findIndex(x => x.name === cl); for (const id in N) if ((N[id].classStartIndex || []).includes(k)) for (const j of t.vec[id]) if (ix[j] !== undefined && !N[j].isMastery) { adj[ix[raiz]].push(ix[j]); adj[ix[j]].push(ix[raiz]); } }
  return { ...t, ids, ix, adj, entra, st, raiz: ix[raiz] };
}
const suma = (a, b, f = 1) => { if (b) for (const k in b) a[k] = (a[k] || 0) + f * b[k]; return a; };
// El mismo grafo sin volver a montarlo, que son 50 ms cada vez. Solo para leerlo: quien lo cambie, que pida el suyo
const montados = {}, grafoFijo = (clase, op = {}) => montados[clase + JSON.stringify(op)] ||= grafo(clase, op);
module.exports = { grafoFijo, DATOS, carga, grafo, lee, suma, limpia };
},
// ---------- guias/herramientas/ejercito.cjs
"./ejercito.cjs"(module, require) {
// Cuántos esbirros caben y cuánto pegan, con el equipo y el árbol de cada build.
const { TROPAS } = require('./tropas.cjs'), { TIPOS, ELEM, recibe, remate } = require('./enemigo.cjs'), { asistencias, estado } = require('./asistencias.cjs'), { MODS } = require('./bestias.cjs');
// Sitio para pelear cuerpo a cuerpo alrededor de un jefe: dos filas de esqueletos. Es una estimación nuestra
const CORRO = 24;
const tot = (l, f = () => true) => (l || []).filter(f).reduce((t, x) => t + x.n, 0), SIN_OFRENDA = x => !/^Ofrenda/.test(x.de) && !x.mano;
const valePara = u => x => !x.solo || !!({ muertos: u.muerto, comp: u.comp, resto: !u.comp, temporal: u.temporal, ataque: u.ataque, hechizo: u.hechizo })[x.solo];
// Cargas de Titiritero que mantiene la build: cada una acelera un 3 % a todos los esbirros y sube un 10 % las órdenes durante 8 segundos
const titiritero = (S, mandos = 0) => mandos ? Math.min(5 + (S.Pm || 0), (S.Pc || 0) / 100 * mandos * 8) * (1 + (S.Pe || 0) / 100) : 0;
// Cada hueco de joya cuenta como un zafiro raro: 10 % de daño y 3 % de velocidad de esbirros
const JOYA = { inc: 10, vel: 3, tope: 8 };
// Un golpe crítico de esbirro pega el doble. La base es un 5 % para todos, así que solo cuenta lo que pasa de ahí. C: aumento del daño crítico que da el árbol. mas: el que da el equipo. base y por: lo que cambia una asistencia
const critico = (p, C = 0, mas = 0, base = 1, por = 1) => p === 0 ? 1 / (1 + .05 * (1 + C / 100)) : p > 5 || mas ? (1 + Math.min(100, p) / 100 * base * (1 + (C + mas) / 100) * por) / (1 + .05 * (1 + C / 100)) : 1;
// Lo que unas tropas dan a las demás: las auras de las bestias domadas, una de cada clase, y el aullido del lobo azmeriano
function conAuras(b, plan) {
  const auras = [...new Set(plan.flatMap(g => g.mods || []))].map(n => MODS[n]).filter(m => m.aura), animan = plan.map(g => TROPAS[g.t]).filter(u => u.anima); if (!auras.length && !animan.length) return b;
  return { ...b, vel: [...(b.vel || []), ...auras.filter(m => m.aura.vel).map(m => ({ de: m.es, n: m.aura.vel }))], incFis: [...(b.incFis || []), ...auras.filter(m => m.aura.incFis).map(m => ({ de: m.es, n: m.aura.incFis }))], extra: [...(b.extra || []), ...animan.map(u => ({ de: u.es, n: u.anima, como: 'fis' }))] };
}
/* Llamas de Chayula. Cada una que recoges da un 7 % del daño como caos durante 8 segundos, hasta diez a la vez, y con la Máscara hueca o Remanentes altruistas se lo da a los aliados que tengas cerca.
   Cuántas recoges es lo menos seguro: contamos dos de cada tres con el alcance de Elección de poder y Remanentes armónicos II, y más con las pasivas que lo suben. Quien las juega dice que así mantiene las diez.
   Cuántas hay encendidas de media: las que recoges en 8 segundos, contando que llegan al azar y que se pierden las que pasan de diez.
   khatal: con Rejuvenecimiento de Khatal, cada una da además un 5 % de recuperación de enfriamiento durante 10 segundos, hasta ocho a la vez */
const LLAMA = { da: 7, dura: 8, tope: 10, coge: .523 }, encendidas = (m, tope = LLAMA.tope) => { let p = Math.exp(-m), junta = 0, r = 0; for (let k = 0; k < tope; k++) { junta += p; r += 1 - junta; p *= m / (k + 1); } return r; };
const llamas = (l, S) => {
  if (!l) return null; const coge = 1 - Math.exp(-LLAMA.coge * (1 + (l.alcance + (S.Rr || 0)) / 100)), llegan = (1 + (l.otra + (S.Ro || 0)) / 100) * (1 + (S.Rd || 0) / 100) * coge / l.cada, n = encendidas(LLAMA.dura * llegan), da = LLAMA.da * (1 + (l.efecto + (S.Rf || 0)) / 100);
  return { n, da, coge, suma: n * da * (l.parte || 1), khatal: 5 * encendidas(10 * llegan, 8) };
};
/* Prepara el cálculo de una build y devuelve una función que lo resuelve para una suma de pasivas S. Es la misma cuenta que usa el buscador de árboles.
   b: { nivel, espiritu, pctEspiritu, efi, masEfi, inc, incOrden, vel, extra, mas, limite, cd, recarga, proyectiles, ofrenda, arma, fuerza, destreza, crit, danoCrit, gloria } son listas [{de, n, solo?}] con lo que da el equipo y la ascendencia.
      extra: gana n % del daño como otro tipo: como = 'cao' si no se dice; base = 'fis' si solo cuenta el daño físico. enemigo: { siempre, jefe }: lo que le hacen tu ascendencia y tus maldiciones.
      plan: [{ t: tropa, n: número | 'resto', sop: asistencias, mods: modificadores de una bestia domada, uso, nivel: el de su gema, si no es de esbirros, sube: niveles de más solo para ella, sin: piezas del primer set que no llevas al levantarla con el otro, así que no le llegan sus niveles. A una gema que es también de cuerpo a cuerpo le llegan los de la lista cuerpo, ordenes, usaOrdenes: qué parte de sus órdenes le das, manos, maldice, lejos: gasta su Espíritu y no alcanza a nadie }] en orden de prioridad.
      estandarte: { mas, vel, dura, larga, pide, gloria }: el de guerra, que solo cuenta contra jefes. Lo que da a los ataques, segundos que dura, lo que lo alarga su asistencia, la gloria que pide, 100 si no se dice, y la que gana por segundo antes de los aumentos de la lista gloria.
      llamas: { cada: segundos entre una y otra, efecto, otra y alcance: lo que ya dan la gema, sus asistencias y la ascendencia, parte: las que son moradas, si no son todas }.
      furia: la Furia que mantienes sin hacer nada. viales: huecos de vial vacíos, para el Flujo sagrado.
      recarga: recuperación de enfriamiento de esbirros, que acelera también las órdenes y a quien espera a su recarga, como la Guardia vaal. proyectiles: probabilidad de lanzar uno más. ofrenda: efecto de las ofrendas.
      perfil.golpeas: contra jefes pegas tú, y cuentan las pasivas que piden haber golpeado hace poco.
      perfil.joyaCrit: aumento del daño crítico de esbirros que llevan tus joyas en lugar de resistencias. Solo cuenta para quien pasa del 5 % de crítico de todos.
      fino: reparte el Espíritu sin redondear a esbirros enteros. Sirve para comparar, porque un punto más o menos no hace saltar el resultado.
   Devuelve { andando, jefe }: daño por segundo contra un raro sin tocar nada, y contra un jefe con ofrendas, órdenes y todo lo que se lanza a mano. */
// Estandarte de guerra: qué parte del tiempo está clavado y cuánto sube el árbol lo que da
const estandarte = (e, S, mas) => e ? { parte: Math.min(1, e.dura * (e.larga || 1) * (1 + (S.Bd || 0) / 100) * e.gloria * (1 + ((S.Bg || 0) + mas) / 100) / (e.pide || 100)), k: 1 + (S.Be || 0) / 100 } : { parte: 0, k: 1 };
function prepara(b, perfil = {}) {
  const plan = b.plan.filter(g => g.n !== 0); b = conAuras(b, plan); const debil = ((b.enemigo || {}).siempre || {}).critico || 0; const ESC = Object.fromEntries(['andando', 'jefe'].map(n => [n, estado(plan.filter(g => !g.lejos), TROPAS, b.enemigo, n, b.electrocutado)])), clases = new Set(plan.filter(g => TROPAS[g.t].muerto && TROPAS[g.t].revive).map(g => /^Spectre: /.test(TROPAS[g.t].en) ? 'espectro' : g.t)).size, nivel = Math.min(40, 20 + tot(b.nivel)), ruido = perfil.ofrendas ? 1 : 0;
  const base = { esp: tot(b.espiritu), pct: tot(b.pctEspiritu), fue: tot(b.fuerza), dex: tot(b.destreza), cd: tot(b.cd) + tot(b.recarga), recarga: tot(b.recarga), proy: tot(b.proyectiles) / 100, ofrenda: tot(b.ofrenda), incFis: tot(b.incFis), incOrden: tot(b.incOrden), gloria: tot(b.gloria), rem: { andando: remate('andando', ESC.andando.e), jefe: remate('jefe', ESC.jefe.e) } }, red = b.fino ? x => x : Math.round, ent = b.fino ? x => x : Math.floor;
  const filas = plan.map(g => {
    const u = TROPAS[g.t], mods = (g.mods || []).map(n => MODS[n]), vale = valePara(u), [aA, a] = ['andando', 'jefe'].map(n => asistencias(g.sop, u, { e: ESC[n].e, clases, extraen: ESC[n].extraen, veneno: ESC[n].e.veneno })), nv = Math.min(40, (g.nivel || nivel - tot(b.nivel, x => (g.sin || []).includes(x.de)) + (u.gemaCuerpo ? tot(b.cuerpo) : 0)) + (g.sube || 0) + a.nivel), p = u.dps(Math.min(80, 2 * nv)), t = u.tipos || { fis: 1 }, k = u.comp ? 1 : 0, manos = !!(u.manos || g.manos);
    const equipo = {}; for (const x of (b.extra || []).filter(vale)) equipo[x.como || 'cao'] = (equipo[x.como || 'cao'] || 0) + x.n / 100 * (x.base ? t[x.base] || 0 : 1); for (const m of mods) for (const x in m.gana) equipo[x] = (equipo[x] || 0) + m.gana[x] / 100;
    const mas = (b.mas || []).filter(vale).reduce((r, x) => r * x.n, 1) * (u.calidad || 1) * (u.rabia && a.furia ? 1 + .3 * u.rabia : 1) * (g.factor || 1) * (u.explota && base.proy ? 1 + base.proy / (a.disparos ? 3 : 1.5) : 1) * (u.porDolencia ? 1 + u.porDolencia(nv) / 100 * (b.dolencias || 3) : 1);
    const escena = (n, a) => { const r = recibe(n, ESC[n].e, a.propio), parte = x => ((t[x] || 0) + (equipo[x] || 0) + (a.gana[x] || 0)) * a.por[x] * r[x], suma = u.dot ? r.cao * a.masDot : TIPOS.reduce((s, x) => s + parte(x), 0), k = mas * a.mas * base.rem[n]; return { m: suma * k, fis: u.dot ? 0 : parte('fis') / suma, cao: u.dot ? 0 : a.por.cao * r.cao * k / 100 }; };
    const arma = u.ataque ? tot(b.arma, vale) : 0, uso = g.uso ?? u.uso ?? 1, velQuieta = tot((b.vel || []).filter(SIN_OFRENDA), vale) + a.vel + (u.rabia && a.furia ? 90 * u.rabia : 0), incQuieto = tot((b.inc || []).filter(SIN_OFRENDA), vale), velMod = mods.reduce((s, m) => s + (m.vel || 0), u.vel || 0), incMod = mods.reduce((s, m) => s + (m.inc || 0), 0), pc = a.nunca ? 0 : (u.critico || 5) * (1 + (tot(b.crit, vale) + mods.reduce((s, m) => s + (m.crit || 0), 0)) / 100) * a.critMas + debil;
    return { g, u, k, manos, p, uso, nv, gig: a.gigante ? 1.2 : 1, tE: ELEM.reduce((s, x) => s + (t[x] || 0), 0), tF: t.fis || 0, andando: escena('andando', aA), jefe: escena('jefe', a), velMas: a.velMas, mix: (p.auto + arma * p.golpes) * uso, fijo: (p.autoCd + arma * p.golpesCd) * uso, topeFijo: p.topeCd || 0,
      pc, critBase: a.critBase, critPor: a.critPor, danoCrit: tot(b.danoCrit, vale) + (u.critDano || 0), velQ: velQuieta + velMod, vel: tot(b.vel, vale) + a.vel + velMod + (u.rabia && a.furia ? 90 * u.rabia : 0), incQ: incQuieto + incMod, inc: tot(b.inc, vale) + incMod, efi: tot(b.efi, vale) + (u.efi || 0), masEfi: (b.masEfi || []).filter(vale).reduce((r, x) => r * x.n, 1), coste: (typeof u.coste === 'function' ? u.coste(nv) : u.coste || 0) * (g.reserva || 1) * a.reserva, pct: (u.pct || 0) * (g.reserva || 1) * a.reserva,
      unidades: u.unico ? (g.uds || (typeof u.unidades === 'function' ? u.unidades(nv) : u.unidades) || 1) + a.limite : 0, limite: u.temporal && !u.porBarrera ? tot(b.limite) : null, vida: tot(b.vida, vale), cd: base.cd + a.cd, topeCd: u.topeOrden ? u.topeOrden(nv) : 1e9, masOrden: a.masOrden, dex: u.dex || 0, fue: u.fue || 0, golpeOrden: g.ordenes ? p.ordenGolpe * g.ordenes : 0, dpsOrden: p.ordenDps * (g.usaOrdenes || 0), empala: { andando: aA.empala, jefe: a.empala }, ritmo: (u.ataque ? p.ritmo * a.velMas : 0) * uso * a.extrae, ritmoCd: (u.ataque ? p.ritmoCd : 0) * uso * a.extrae };
  });
  return function resuelve(S = {}, detalle = false) {
    const At = 5 * (S.At || 0), fue = base.fue + (S.Fu || 0) + (perfil.fuerza ? At : 0), dex = base.dex + (S.De || 0) + (perfil.destreza ? At : 0), J = Math.min(JOYA.tope, S.J || 0), ti = titiritero(S, perfil.mandos), furia = tot(b.furia) && tot(b.furia) + (S.Fm || 0), gig = S.G || b.gigante ? 1.2 : 1, ll = llamas(b.llamas, S), kl = ll ? ll.suma : 0;
    const total = red((base.esp * (1 + (base.pct + (S.Sp || 0)) / 100) + (S.Spf || 0) + 40 * Math.max(0, Math.min(6 - (b.viales ?? 6), S.Cv || 0))) * (b.masEspiritu || 1)); const band = estandarte(plan.some(g => g.t === 'estandarte') && b.estandarte, S, base.gloria); let libre = total, andando = 0, jefe = 0, bulto = 0, suelo = 0; const E = { andando: [0, 0, 0], jefe: [0, 0, 0] }; const filasD = detalle ? [] : null;
    // Empalar guarda un 30 % del golpe físico y lo cobra el siguiente golpe de otra tropa: [daño guardado, golpes que empalan, golpes que cobran]
    const conLlamas = r => r.m + r.cao * kl, fisico = r => kl ? r.fis * r.m / conLlamas(r) : r.fis;
    const apunta = (n, f, dano, golpes) => { const x = E[n]; if (f.empala[n]) { x[0] += dano * fisico(f[n]) * f.empala[n]; x[1] += golpes; } else x[2] += golpes; }, cobra = ([, a, c]) => Math.min(1, c / Math.max(1e-9, a));
    for (const f of filas) { const { u, g, k } = f, efi = u.ajena ? 1 : (1 + (f.efi + (S.E || 0) - (S.Em || 0) + k * (S.Ke || 0)) / 100) * f.masEfi, coste = red((f.pct ? total * f.pct / 100 : f.coste) / efi), gratis = u.gratis || 0;
      let grupos = u.unico ? 1 : g.n === 'resto' ? ent(libre / Math.max(1, coste)) + gratis : g.n, gasto = Math.max(0, grupos - gratis) * coste, parte = 1;
      // Lo que no cabe se queda fuera. En modo fino cuenta solo la parte que se puede pagar
      if (gasto > libre + 1e-6) { if (u.unico) { if (!b.fino) { if (detalle) filasD.push({ t: g.t, es: u.es, en: u.en, sop: g.sop || [], uds: 0, coste, gasto: 0, andando: 0, jefe: 0, orden: 0, guarda: [0, 0] }); continue; } gasto = Math.max(0, libre); parte = gasto / coste; } else { grupos = ent(Math.max(0, libre) / coste) + gratis; gasto = Math.max(0, grupos - gratis) * coste; } } libre -= gasto;
      const uds = g.lejos ? 0 : u.unico ? f.unidades * parte + (f.limite === null ? 0 : f.limite + (S.Tl || 0)) : grupos;
      const inc = (S.D || 0) + JOYA.inc * J + k * (S.Kd || 0) + ruido * (S.Do || 0) + (S.Fd || 0) * furia + f.fue * fue, vel = (S.S || 0) + JOYA.vel * J + (u.hechizo ? (S.Sc || 0) - (S.Scm || 0) : (S.Sa || 0) - (S.Sam || 0) + (u.ataque ? (S.Fs || 0) * Math.floor(furia / 5) : 0)) + k * (S.Ks || 0) + f.dex * dex, kx = k * (S.Kx || 0), crit = critico(f.pc, S.C, f.danoCrit + (u.critico || debil ? (perfil.joyaCrit || 0) * J : 0), f.critBase, f.critPor);
      const mult = (r, i) => (conLlamas(r) + r.cao * ((S.Xe || 0) * f.tE + (S.Xf || 0) * f.tF + kx)) * (1 + (i + ((S.Dp || 0) + base.incFis) * fisico(r)) / 100) * (gig > 1 ? 1.2 : f.gig) * crit;
      // Lo que espera a su recarga vuelve antes con recuperación, hasta lo que tarda en lanzarlo
      const vuelve = v => Math.max(1, Math.min(1 + (base.recarga + (S.Cg || 0)) / 100, f.topeFijo * (1 + v / 100) * f.velMas)), ofrenda = 1 + (base.ofrenda + (S.Oe || 0)) / 100, incJ = f.incQ + (f.inc - f.incQ) * ofrenda, velJ = f.velQ + (f.vel - f.velQ) * ofrenda;
      const quieto = f.manos ? 0 : (f.mix * (1 + (f.velQ + vel) / 100) * f.velMas + f.fijo * vuelve(f.velQ + vel)) * mult(f.andando, f.incQ + inc) * uds, alza = u.ataque && band.parte ? b.estandarte : null, pega = perfil.golpeas ? S.X || 0 : 0, golpea = v => f.mix * (1 + (velJ + vel + 3 * ti + v) / 100) * f.velMas + f.fijo * vuelve(velJ + vel + 3 * ti + v), todo = (alza ? golpea(0) * (1 - band.parte) + golpea(alza.vel * band.k) * (1 + alza.mas * band.k / 100) * band.parte : golpea(0)) * mult(f.jefe, incJ + inc + pega) * uds;
      const orden = f.golpeOrden || f.dpsOrden ? (f.golpeOrden + f.dpsOrden * Math.min(1 + (f.cd + (S.Cd || 0) + (S.Cg || 0)) / 100, f.topeCd) * uds) * mult(f.jefe, incJ + inc + pega + 10 * ti + base.incOrden + (S.Dc || 0) + (perfil.tipos || 0) * (S.Dt || 0)) * f.masOrden * (alza ? 1 + alza.mas * band.k / 100 * band.parte : 1) : 0;
      if (!f.manos) apunta('andando', f, quieto, (f.ritmo * (1 + (f.velQ + vel) / 100) + f.ritmoCd * vuelve(f.velQ + vel)) * uds); apunta('jefe', f, todo, (f.ritmo * (1 + (velJ + vel + 3 * ti) / 100) + f.ritmoCd * vuelve(velJ + vel + 3 * ti)) * uds);
      andando += quieto; jefe += todo + orden; if (u.bulto) { bulto += u.bulto * uds * f.uso; suelo += todo; }
      if (detalle) filasD.push({ t: g.t, manos: f.manos, es: u.es, en: u.en, sop: g.sop || [], uds: Math.round(uds), coste, gasto, andando: quieto, jefe: todo, orden, suelo: !!u.bulto, guarda: [f.manos ? 0 : quieto * fisico(f.andando) * f.empala.andando, todo * fisico(f.jefe) * f.empala.jefe], vida: Math.round(f.p.vida * (1 + (f.vida + (S.L || 0) + k * (S.Kl || 0)) / 100) * gig), vuelve: vuelve(f.velQ + vel), inc: Math.round(incJ + inc), vel: Math.round(velJ + vel), velAndando: Math.round(f.velQ + vel), efi: Math.round((efi - 1) * 100) }); }
    // Alrededor de un jefe no cabe un número cualquiera de esqueletos cuerpo a cuerpo
    const cA = cobra(E.andando), cJ = cobra(E.jefe), cabe = Math.min(1, CORRO / Math.max(1e-9, bulto)); andando += E.andando[0] * cA; jefe += E.jefe[0] * cJ - suelo * (1 - cabe);
    if (detalle) for (const x of filasD) { const [a, j] = x.guarda; x.andando = Math.round(x.andando + a * cA); x.jefe = Math.round(x.jefe * (x.suelo ? cabe : 1) + j * cJ + x.orden); x.orden = Math.round(x.orden); delete x.guarda; delete x.suelo; }
    return detalle ? { ...(ll ? { llamas: ll } : {}), nivel, nivelEsbirro: 2 * nivel, espiritu: total, libre, clases, enemigo: { andando: ESC.andando.e, jefe: ESC.jefe.e }, filas: filasD, andando: Math.round(andando), jefe: Math.round(jefe) } : { andando, jefe };
  };
}
// Una tropa que no cabe no cuenta para Congregación ni le hace nada al enemigo: se repite la cuenta sin ella y su fila se queda a cero
const calcula = (b, S, perfil) => {
  const r = prepara(b, perfil)(S, true), caben = new Set(r.filas.filter(f => f.uds).map(f => f.t)); if (caben.size === r.filas.length) return r;
  const q = prepara({ ...b, plan: b.plan.filter(g => caben.has(g.t)) }, perfil)(S, true); return { ...q, filas: r.filas.map(f => q.filas.find(x => x.t === f.t) || f) };
};
module.exports = { TROPAS, JOYA, prepara, calcula, titiritero, tot };
},
// ---------- guias/herramientas/enemigo.cjs
"./enemigo.cjs"(module, require) {
// Cuánto daño de cada tipo recibe el enemigo según lo que le haga el ejército. Reglas del 1.0.1; las resistencias de jefe son las que usa Path of Building.
const TIPOS = ['fis', 'fue', 'fri', 'ray', 'cao'], ELEM = ['fue', 'fri', 'ray'];
/* andando: un monstruo raro de mapa, sin que toques nada. jefe: un jefe final, con todo lo que puedas usar.
   maldicion y exposicion: qué parte de su efecto aguantan, porque a raros y a jefes les afecta menos. remata: vida a la que muere con golpe de gracia */
const ESCENAS = { andando: { res: 0, maldicion: .7, uruk: 5, remata: 10 }, jefe: { res: 50, maldicion: .5, uruk: 20, remata: 5 } };
/* e: estado que mantiene el ejército. choque y señal: % de daño recibido; intimida: 10 %, o la parte del tiempo que lo esté; roto: armadura rota, 25 % de daño físico de golpes; uruk: daño físico permanente por romperla; quebradiza: esa armadura rota cuenta también para el hielo;
   expuesto: -30 % a resistencias elementales; debilidad y desesperacion: % que quita la maldición. critico: acumulaciones de debilidad crítica, un 1 % de crítico para todo el que le pega; se cuenta en ejercito.cjs.
   t: lo propio de la tropa. penetra no baja de 0; invierte le da la vuelta a la resistencia elemental */
function recibe(escena, e = {}, t = {}) {
  const k = ESCENAS[escena], comun = (e.choque || 0) + 10 * (e.intimida || 0) + (e.señal || 0);
  let res = k.res - k.maldicion * ((e.debilidad || 0) + (e.expuesto ? 30 : 0)); res = t.invierte ? -res : res > 0 ? Math.max(0, res - (t.penetra || 0)) : res;
  const ele = (1 + comun / 100) * (1 - res / 100);
  return { fis: 1 + (comun + (e.roto ? 25 : 0) + (e.uruk ? k.uruk : 0)) / 100, fue: ele, fri: e.roto && e.quebradiza ? ele * (1 + (comun + 25) / 100) / (1 + comun / 100) : ele, ray: ele, cao: (1 + comun / 100) * (1 + k.maldicion * (e.desesperacion || 0) / 100) };
}
// Vida que el ejército no tiene que quitar: la que remata el golpe de gracia y la que deja reservada Susurros de la carne
const remate = (escena, e) => 1 / (1 - (e.remata ? ESCENAS[escena].remata : 0) / 100 - (e.reservada || 0) / 100);
module.exports = { TIPOS, ELEM, ESCENAS, recibe, remate };
},
// ---------- guias/herramientas/asistencias.cjs
"./asistencias.cjs"(module, require) {
// Lo que suma cada gema de asistencia a una tropa y lo que le hace al enemigo. Cifras del 1.0.1. No están las que el juego reserva para tus propias habilidades, como Combate cercano, ni las que retiró la 1.0, como todas las de sangrado.
const { TIPOS } = require('./enemigo.cjs'), { MODS } = require('./bestias.cjs');
// Lo que quitan a la resistencia a nivel 20
const MALDICION = { debilidad: 59, desesperacion: 49 };
const cuerpo = u => u.ataque && u.cuerpo, hiere = u => !u.apoyo, herible = u => hiere(u) && !u.intocable;
/* mas: multiplica todo. por: multiplica un tipo de daño. gana: % del daño total como otro tipo. ganaDe: % de un tipo como caos. vel: aumento de velocidad; velMas la multiplica. extrae: empalamientos que cobra cada golpe.
   critMas: multiplica la probabilidad de crítico; critBase suma daño crítico y critPor lo multiplica. nunca: deja a la tropa sin críticos.
   pide: lo que tiene que pasarle ya al enemigo. pone: lo que le hace; sin: no vale si la misma tropa lleva otra asistencia. fam: solo cabe una de cada familia. linaje: solo puedes llevar una copia entre todas tus gemas */
const ASISTENCIAS = {
  'Feeding Frenzy II': { mas: 1.35, si: herible }, 'Feeding Frenzy I': { mas: 1.3, si: herible }, 'Muster': { congrega: .07, si: u => u.muerto && !u.apoyo },
  // Las tres llegan al tope de furia. Las versiones bajas tardan más: 3 o 5 puntos por golpe
  'Rage III': { furia: 1.3, si: cuerpo }, 'Rage II': { furia: 1.28, si: cuerpo }, 'Rage I': { furia: 1.25, si: cuerpo }, 'Heavy Swing': { por: { fis: 1.35 }, velMas: .9, si: cuerpo }, 'Heft': { tope: .3, si: hiere },
  'Immolate': { gana: { fue: 30 }, pide: 'arde', si: u => u.ataque }, 'Infernal Legion II': { pone: 'arde', si: u => u.revive && !u.apoyo }, 'Infernal Legion I': { pone: 'arde', si: u => u.revive && !u.apoyo },
  'Impale': { fam: 'Impale', empala: 1, si: u => u.ataque }, 'Excision': { fam: 'Impale', extrae: 2, si: u => u.ataque }, 'Brutality II': { gana: { fis: 30 }, por: { fue: .5, fri: .5, ray: .5 }, si: hiere }, 'Brutality I': { gana: { fis: 25 }, por: { fue: .5, fri: .5, ray: .5 }, si: hiere },
  'Fire Attunement': { gana: { fue: 25 }, por: { fri: .5, ray: .5 }, si: hiere }, 'Cold Attunement': { gana: { fri: 25 }, por: { fue: .5, ray: .5 }, si: hiere }, 'Lightning Attunement': { gana: { ray: 25 }, por: { fue: .5, fri: .5 }, si: hiere }, 'Chaos Attunement': { gana: { cao: 20 }, si: hiere },
  "Uul-Netol's Embrace": { fam: 'Breach', ganaDe: { fis: 40 }, linaje: 1, si: hiere }, "Xoph's Pyre": { fam: 'Breach', ganaDe: { fue: 40 }, linaje: 1, si: hiere }, "Tul's Stillness": { fam: 'Breach', ganaDe: { fri: 40 }, linaje: 1, si: hiere }, "Esh's Radiance": { fam: 'Breach', ganaDe: { ray: 40 }, linaje: 1, si: hiere },
  'Elemental Armament II': { fam: 'Armament', por: { fue: 1.25, fri: 1.25, ray: 1.25 }, si: u => u.ataque }, 'Elemental Armament I': { fam: 'Armament', por: { fue: 1.2, fri: 1.2, ray: 1.2 }, si: u => u.ataque }, 'Elemental Focus': { por: { fue: 1.25, fri: 1.25, ray: 1.25 }, si: u => hiere(u) && !u.electrocuta && !u.congela },
  'Elemental Penetration': { penetra: 30, si: hiere }, "Rakiata's Flow": { invierte: 1, linaje: 1, si: hiere }, 'Fire Exposure': { pone: 'expuesto', sin: 'Immolate', si: u => (u.tipos || {}).fue }, 'Lightning Exposure': { pone: 'expuesto', si: u => u.electrocuta }, 'Brittle Armour': { pone: 'quebradiza', si: u => u.rompe },
  'Concentrated Area': { mas: 1.3, si: u => u.area }, 'Controlled Destruction': { mas: 1.3, nunca: 1, si: u => u.hechizo && !u.apoyo }, 'Deliberation': { mas: 1.2, si: u => u.movil }, 'Heavy Projectiles II': { mas: 1.15, si: u => u.proyectil }, 'Heavy Projectiles I': { mas: 1.1, si: u => u.proyectil },
  // Contra uno solo no suman: alcanzan a más enemigos. Ver grupo.cjs
  'Chain III': { si: u => u.proyectil || u.electrocuta }, 'Wildshards II': { fam: 'Multi', si: u => u.hechizo && u.proyectil }, 'Pierce III': { si: u => u.proyectil }, 'Minion Splash II': { fam: 'Colateral', si: u => u.cuerpo && !u.area }, 'Minion Splash I': { fam: 'Colateral', si: u => u.cuerpo && !u.area },
  'Overabundance I': { limite: 1, si: u => u.cupo },
  // Tres proyectiles que explotan: contamos que dos de los tres dan en el mismo enemigo
  'Multishot II': { fam: 'Multi', mas: .75, disparos: 2, velMas: .8, si: u => u.explota }, 'Multishot I': { fam: 'Multi', mas: .65, disparos: 2, velMas: .8, si: u => u.explota }, "Hyrri's Draw": { fam: 'Multi', disparos: 2, velMas: .8, linaje: 1, si: u => u.explota && u.ataque },
  'Rapid Attacks II': { vel: 20, si: u => u.ataque && !u.soloCd }, 'Rapid Attacks I': { vel: 15, si: u => u.ataque && !u.soloCd }, 'Rapid Casting II': { vel: 20, si: u => u.hechizo || u.cura }, 'Rapid Casting I': { vel: 15, si: u => u.hechizo || u.cura }, 'Minion Mastery': { nivel: 1 }, 'Lightning Mastery': { fam: 'Mastery', nivel: 1, si: u => u.electrocuta }, 'Hulking Minions': { gigante: 1, reserva: 1.3, si: u => u.revive || u.comp }, "Tangmazu's Thurible": { gigante: 1, linaje: 1, si: u => u.comp },
  // Electrocución dobla la probabilidad de electrocutar: ver estado()
  'Overamplification': { pone: 'sobrecarga', si: u => u.electrocuta }, 'Shock': { pone: 'chispa', si: u => u.electrocuta }, 'Culling Strike II': { pone: 'remata', si: u => u.ataque }, 'Culling Strike I': { pone: 'remata', si: u => u.ataque }, "Uruk's Smelting": { pone: 'uruk', linaje: 1, si: u => u.rompe },
  // Solo rinden en quien ya acierta muchos críticos, como un gorila domado con Críticos adicionales
  'Supercritical': { critBase: .75, critMas: .8, si: u => u.critico }, 'Pinpoint Critical': { critMas: 1.6, critPor: .7, si: u => u.critico },
  // Poder profano para quien obedece: un 30 % de todo su daño como caos
  "Kurgal's Leash": { gana: { cao: 30 }, linaje: 1, si: u => u.manda && u.intocable },
  // Un 8 % más por cada veneno que tenga el enemigo, hasta un 40 %. Contamos cinco: los insectos del enjambre son siete u ocho. Si el juego les deja uno solo entre todos, no da casi nada
  "Arakaali's Lust": { mas: 1.4, pide: 'veneno', linaje: 1, si: u => hiere(u) && !u.envenena },
  'Bidding II': { masOrden: 1.3, cd: 30, si: u => u.manda }, 'Bidding I': { masOrden: 1.2, cd: 20, si: u => u.manda }, "Master's Will": { cd: 80, si: u => u.manda }, 'Swift Affliction II': { masDot: 1.3, si: u => u.dot }
};
/* Efecto de una lista de asistencias sobre la tropa u. e: estado del enemigo. clases: tipos de no muerto que resucitan, para Congregación.
   por: multiplicador de cada tipo de daño, incluido el que se gana con «gana X % como». gana: lo ganado, en partes del daño base */
function asistencias(lista = [], u, { e = {}, clases = 0, extraen = true, veneno = false } = {}) {
  const r = { mas: 1, por: Object.fromEntries(TIPOS.map(t => [t, 1])), gana: {}, vel: 0, velMas: 1, nivel: 0, cd: 0, limite: 0, masOrden: 1, masDot: 1, reserva: 1, empala: 0, extrae: 1, gigante: false, furia: false, critMas: 1, critBase: 1, critPor: 1, nunca: false, disparos: 0, propio: {} }, t = u.tipos || { fis: 1 };
  for (const n of lista) {
    const f = ASISTENCIAS[n]; if (!f || (f.pide && !e[f.pide]) || (f.empala && !extraen)) continue; if (f.si && !f.si(u)) throw Error(`${n} no sirve para ${u.es}`);
    r.mas *= (f.mas || 1) * (f.congrega ? 1 + f.congrega * clases : 1) * (f.disparos || 1);
    for (const x in f.por) r.por[x] *= f.por[x]; if (f.tope) r.por.fis *= 1 + f.tope / 2 * (1 + (u.disp ?? .3)); if (f.empala) r.empala = veneno ? .36 : .3;
    for (const x in f.gana) r.gana[x] = (r.gana[x] || 0) + f.gana[x] / 100; for (const x in f.ganaDe) r.gana.cao = (r.gana.cao || 0) + f.ganaDe[x] / 100 * (t[x] || 0);
    r.vel += f.vel || 0; r.velMas *= f.velMas || 1; r.nivel += f.nivel || 0; r.cd += f.cd || 0; r.limite += f.limite || 0; r.masOrden *= f.masOrden || 1; r.masDot *= f.masDot || 1; r.reserva *= f.reserva || 1; r.extrae *= f.extrae || 1; r.critMas *= f.critMas || 1; r.critBase += f.critBase || 0; r.critPor *= f.critPor || 1; r.disparos = f.disparos || r.disparos;
    if (f.penetra) r.propio.penetra = f.penetra; if (f.invierte) r.propio.invierte = 1; if (f.gigante) r.gigante = true; if (f.nunca) r.nunca = true;
    // La furia da un 1 % de daño de ataque por punto, hasta 30. Los Desgarradores tienen su propia cuenta en ejercito.cjs
    if (f.furia) { r.furia = true; if (!u.rabia) r.mas *= f.furia; }
  }
  return r;
}
// electrocutado: qué parte del tiempo lo mantiene así quien electrocuta. Lo que las tropas y sus asistencias le hacen al enemigo. Andando no cuentan las tropas que se lanzan a mano, las órdenes ni las maldiciones que echas tú
function estado(plan, tropas, fijo = {}, escena, electrocutado = 1) {
  const jefe = escena === 'jefe', e = { ...fijo.siempre, ...(jefe ? fijo.jefe : {}) }; let extraen = false;
  for (const g of plan) { const u = tropas[g.t], s = g.sop || []; if (g.n === 0 || (!jefe && (u.manos || g.manos))) continue;
    if (u.electrocuta) e.choque = Math.max(e.choque || 0, (s.includes('Overamplification') ? 30 : 20) * (s.includes('Shock') ? 1 - (1 - electrocutado) ** 2 : electrocutado)); if (u.rompe) e.roto = 1; if (u.envenena) e.veneno = 1; if (u.quema) e.arde = 1; if (jefe && u.intimida) e.intimida = 1; if (u.ruge) e.intimida = Math.max(e.intimida || 0, u.ruge); if (g.maldice) e[g.maldice] = Math.max(e[g.maldice] || 0, MALDICION[g.maldice]);
    for (const { choque, pone } of (g.mods || []).map(n => MODS[n])) { if (choque) e.choque = Math.max(e.choque || 0, choque); if (pone) e[pone] = 1; }
    for (const n of s) { const f = ASISTENCIAS[n]; if (f && f.pone && !s.includes(f.sin)) e[f.pone] = 1; } if (u.ataque && !s.includes('Impale')) extraen = true; }
  if (e.susurros && (e.debilidad || e.desesperacion)) e.reservada = e.susurros;
  return { e, extraen };
}
module.exports = { ASISTENCIAS, MALDICION, asistencias, estado };
},
// ---------- guias/herramientas/bestias.cjs
"./bestias.cjs"(module, require) {
// Modificadores que conserva una bestia rara al domarla, hasta cuatro. Cifras de la ficha de Domar bestia en poe2db, 1.0.1
/* crit: aumento de su probabilidad de crítico. vel, inc, gana y choque: solo para ella o para quien ella golpea. pone: lo que le hace al enemigo.
   aura: lo que da a todos tus aliados a cinco metros. Dos bestias con la misma aura no la suman. t: lo que se cuenta en la página */
const extra = (n, k, en) => ({ es: `Daño de ${n} extra`, en, gana: { [k]: 40 }, t: `Gana un 40 % de su daño como ${n}.` });
const MODS = {
  criticos: { es: 'Críticos adicionales', en: 'Extra Crits', crit: 300, t: 'Un 300 % más de probabilidad de crítico. Al gorila lo lleva del 15 al 60 %. A las demás, del 5 al 20 %.' },
  celeridad: { es: 'Aura de celeridad', en: 'Haste Aura', aura: { vel: 20 }, t: '20 % de velocidad de ataque para todos tus aliados a cinco metros.' },
  fisica: { es: 'Aura de daño físico adicional', en: 'Extra Physical Damage Aura', aura: { incFis: 40 }, t: '40 % de daño físico para todos tus aliados a cinco metros.' },
  furiosa: { es: 'Enfurecido', en: 'Enraged', vel: 25, inc: 30, t: '30 % de daño y 25 % de velocidad, solo para ella y a ratos. Lo contamos como si durase siempre, así que es lo máximo que puede dar.' },
  rapida: { es: 'Acelerado', en: 'Hasted', vel: 30, t: '30 % de velocidad, solo para ella. No lo confundas con el aura.' },
  caos: extra('caos', 'cao', 'Extra Chaos Damage'), fuego: extra('fuego', 'fue', 'Extra Fire Damage'), frio: extra('hielo', 'fri', 'Extra Cold Damage'), rayo: extra('rayo', 'ray', 'Extra Lightning Damage'),
  electrocuta: { es: 'Todo su daño electrocuta', en: 'All Damage Shocks', choque: 20, t: 'Con las Runas de liderazgo ya electrocutas casi siempre.' },
  rompe: { es: 'Rompe la armadura', en: 'Breaks Armour', pone: 'roto', t: 'Ya lo hace el Enjambre voraz.' }
};
module.exports = { MODS };
},
// ---------- guias/herramientas/atributos.cjs
"./atributos.cjs"(module, require) {
// Atributos: los que piden las gemas, sus asistencias y el equipo en cada etapa, los que dan la clase y el árbol, y los que quedan por buscar en el equipo.
const gema = require('./fuente-gemas.cjs'), { TROPAS } = require('./tropas.cjs'), { DATOS, limpia } = require('./arbol.cjs');
const K = ['F', 'D', 'I'], NOMBRE = { F: 'Fuerza', D: 'Destreza', I: 'Inteligencia' }, PARTE = { F: 'reqStr', D: 'reqDex', I: 'reqInt' }, BASE = { F: 'base_str', D: 'base_dex', I: 'base_int' };
// Nivel de personaje que pide la gema de cada etapa: una de nivel 11, una de 15 y una de 20
const NIVEL = { campana: 41, mapas: 64, final: 90 };
// Lo que pide una habilidad, según su nivel y el reparto entre los tres atributos. Es la fórmula del juego
const requisito = (parte, nivel) => { const r = parte ? Math.round((5 + (nivel - 3) * 1.7) * (parte / 100) ** .9) + 4 : 0; return r < 8 ? 0 : r; };
// Nivel de personaje que pide cada nivel de una gema de habilidad, y desde cuál se puede llevar la gema: su grado es el primer nivel al que se talla. El de Vincular espectro no está en la lista
const NIVEL_GEMA = [1, 1, 3, 6, 10, 14, 18, 22, 26, 31, 36, 41, 46, 52, 58, 64], nivelGema = n => NIVEL_GEMA.findLastIndex(x => x <= n), desde = en => en === 'Spectre: {0}' ? 22 : NIVEL_GEMA[(gema(en) || {}).Tier || 0];
/* De qué gema sin tallar sale una habilidad, de qué nivel como mínimo y en qué pestaña del panel está. Las de grado 4, 8 y 14 salen de la de espíritu. Las demás, de la de habilidad, aunque gasten Espíritu, como los esqueletos y los espectros:
   comprobado el 26-12-2026 con las 291 que poe2db reparte entre las dos. La pestaña sale de esas mismas páginas, y solo están las que usan las guías */
const DE_ESPIRITU = [4, 8, 14], PESTAÑA = {
  Ocultismo: ['Spectre: {0}', 'Skeletal Sniper', 'Skeletal Arsonist', 'Skeletal Frost Mage', 'Skeletal Reaver', 'Skeletal Storm Mage', 'Skeletal Cleric', 'Skeletal Brute', 'Raise Zombie', 'Unearth', 'Pain Offering', 'Bone Offering', 'Despair', 'Ravenous Swarm', 'Raging Spirits', 'Blasphemy'],
  Primalismo: ['Wolf Pack', 'Pounce', 'Oil Barrage', 'Devour'], Lanza: ['Tame Beast'], Elemental: ['Living Bomb', 'Flame Wall', 'Elemental Weakness', 'Frost Bomb', 'Comet', 'Orb of Storms'], Maza: ['Earthshatter'], Bastón: ['Falling Thunder', 'Storm Wave'], Espada: ['Intimidate'], 'Arco o Bastón': ['Freezing Mark'], 'Espada o Ballesta': ['War Banner', 'Defiance Banner']
};
const sinTallar = en => { const nivel = nivelGema(desde(en)), pestaña = Object.keys(PESTAÑA).find(p => PESTAÑA[p].includes(en)); if (!pestaña) throw Error(en + ': falta en qué pestaña se talla'); return { de: DE_ESPIRITU.includes(nivel) ? 'espíritu' : 'habilidad', nivel, pestaña }; };
// El atributo de una asistencia. Cada una que engarzas pide 5, y las de todas tus habilidades se suman
const color = a => { const g = gema(a); return K.find(k => g[PARTE[k]]) || null; };
// La gema de la que sale una tropa. Lo que dan el cetro, el arma o la ascendencia no se talla y no pide nada. El estandarte se deja a nivel 4: lo que da no crece con el nivel, y sus 13 de Fuerza y Destreza ya los tienes
const DE_BALDE = new Set(['guerrero', 'sabueso', 'oso', 'lobazmeri', 'recipiente', 'protector', 'kelari', 'navira', 'artilleria', 'estandarte']), deTropa = t => { const u = TROPAS[t]; return DE_BALDE.has(t) ? null : /^Spectre: /.test(u.en) ? 'Spectre: {0}' : u.pct ? 'Tame Beast' : u.en; };
/* Los días de la campaña que piden atributos antes de tiempo: a nivel 10, el Enjambre voraz, y el día en que se cuelga el arma de subir, el Timbre, el Cetro de augurio y las gemas que ya se pueden llevar.
   cambio: { nivel, puntos: los que se tienen entonces, deCero: si ese día se devuelven los de antes, luego: { gemas, nivel, puntos }, las que ya se podrían llevar y para las que ese día el árbol no llega }. monta marca el día del ejército. Sin esto, la Fuerza que piden las asistencias del acto 4 se lleva los primeros nodos y falta Inteligencia para los espectros */
const CETRO = { F: 12, I: 25 }, dias = (habilidades, equipo, { nivel = 22, puntos = 26, deCero, luego } = {}) => {
  const pide = (n, pone, sin = []) => Object.fromEntries(K.map(k => [k, Math.max(pone[k] || 0, ...habilidades.filter(g => desde(g) <= n && !sin.includes(g)).map(g => requisito((gema(g) || {})[PARTE[k]], desde(g))))])), puesto = { ...CETRO, F: Math.max(CETRO.F, (equipo.pide || {}).F || 0) };
  return [...(deCero ? [] : [{ nivel: 10, puntos: 11, pide: pide(10, {}) }]), { nivel, puntos, monta: 1, pide: pide(nivel, puesto, luego && luego.gemas) }, ...(luego ? [{ nivel: luego.nivel, puntos: luego.puntos, pide: pide(luego.nivel, puesto) }] : [])];
};
/* etapas: { etapa: { habilidades: gemas que se tallan, asistencias: todas las engarzadas, pasivas: ids comprados hasta ahí, equipo: { pide, da }, antes: los días que van delante } }, en orden.
   Devuelve por etapa y atributo lo que se pide, lo que ya tienes sin elegir nada, los nodos de atributo puestos ahí y lo que falta en el equipo. Y nodo: qué elegir en cada nodo de atributo de la ruta.
   Un nodo comprado no cambia de una etapa a otra. Primero, Fuerza y Destreza, que casi no salen en el equipo de quien lleva escudo de energía; el resto, a Inteligencia */
function atributos(clase, etapas) {
  const c = DATOS.classes.find(x => x.name === clase), nodo = {}, puestos = { F: 0, D: 0, I: 0 }, r = {};
  const conPasivas = (pasivas, equipo) => { const t = Object.fromEntries(K.map(k => [k, c[BASE[k]] + ((equipo.da || {})[k] || 0)])); for (const i of pasivas) for (const s of DATOS.nodes[i].isGenericAttribute ? [] : (DATOS.nodes[i].stats || []).map(limpia)) { const m = s.match(/^\+(\d+) to (.*)$/); if (m) for (const [k, en] of [['F', 'Strength'], ['D', 'Dexterity'], ['I', 'Intelligence']]) if (m[2].includes(en) || m[2] === 'all Attributes') t[k] += +m[1]; } return t; };
  // Pone cada nodo libre donde falte, en el orden F, D, I. Los que sobran van a sobra o, si no se dice, se quedan para más tarde
  const reparte = (pasivas, pide, tiene, sobra) => { for (const i of pasivas) { if (nodo[i] || !DATOS.nodes[i].isGenericAttribute) continue; const k = K.find(k => pide[k] > tiene[k] + 5 * puestos[k]) || sobra; if (k) { nodo[i] = k; puestos[k]++; } } };
  for (const [etapa, { habilidades, asistencias, pasivas, equipo, antes = [] }] of Object.entries(etapas)) {
    const pide = {}, sop = { F: 0, D: 0, I: 0 }, tiene = conPasivas(pasivas, equipo);
    for (const a of asistencias) { const k = color(a); if (k) sop[k] += 5; }
    for (const k of K) { pide[k] = Math.max(sop[k], (equipo.pide || {})[k] || 0, ...habilidades.map(g => requisito((gema(g) || {})[PARTE[k]], NIVEL[etapa]))); }
    for (const d of antes) reparte(pasivas.slice(0, d.puntos), d.pide, conPasivas(pasivas.slice(0, d.puntos), equipo));
    reparte(pasivas, pide, tiene, 'I');
    const falta = k => Math.max(0, pide[k] - tiene[k] - 5 * puestos[k]);
    r[etapa] = { sop, pide, tiene, nodos: { ...puestos }, equipo: Object.fromEntries(K.map(k => [k, falta(k)])) };
    // Lo que falta en el equipo cada uno de esos días, con los nodos que se tienen entonces
    if (antes.length) r[etapa].dias = antes.map(d => { const ya = pasivas.slice(0, d.puntos), t = conPasivas(ya, equipo); return { ...d, equipo: Object.fromEntries(K.map(k => [k, Math.max(0, d.pide[k] - t[k] - 5 * ya.filter(i => nodo[i] === k).length)])) }; });
  }
  return { ...r, nodo };
}
module.exports = { atributos, dias, desde, sinTallar, nivelGema, color, deTropa, requisito, K, NOMBRE };
},
  };
  const require = (m) => propios[m] ?? hechos[m] ?? (modulos[m]((hechos[m] = { exports: {} }), require), (hechos[m] = hechos[m].exports));
  return { ...require("./motor.cjs"), ...require("./ejercito.cjs"), ...require("./atributos.cjs"), lee: require("./arbol.cjs").lee, DATOS: require("./arbol.cjs").DATOS };
}
if (typeof module !== "undefined") module.exports = Motor;
