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
