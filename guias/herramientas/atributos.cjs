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
