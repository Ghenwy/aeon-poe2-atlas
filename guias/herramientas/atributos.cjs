// Atributos: los que piden las gemas, sus asistencias y el equipo en cada etapa, los que dan la clase y el árbol, y los que quedan por buscar en el equipo.
const gema = require('./fuente-gemas.cjs'), { TROPAS } = require('./tropas.cjs'), { DATOS, limpia } = require('./arbol.cjs');
const K = ['F', 'D', 'I'], NOMBRE = { F: 'Fuerza', D: 'Destreza', I: 'Inteligencia' }, PARTE = { F: 'reqStr', D: 'reqDex', I: 'reqInt' }, BASE = { F: 'base_str', D: 'base_dex', I: 'base_int' };
// Nivel de personaje que pide la gema de cada etapa: una de nivel 11, una de 15 y una de 20
const NIVEL = { campana: 41, mapas: 64, final: 90 };
// Lo que pide una habilidad, según su nivel y el reparto entre los tres atributos. Es la fórmula del juego
const requisito = (parte, nivel) => { const r = parte ? Math.round((5 + (nivel - 3) * 1.7) * (parte / 100) ** .9) + 4 : 0; return r < 8 ? 0 : r; };
// El atributo de una asistencia. Cada una que engarzas pide 5, y las de todas tus habilidades se suman
const color = a => { const g = gema(a); return K.find(k => g[PARTE[k]]) || null; };
// La gema de la que sale una tropa. Lo que dan el cetro, el arma o la ascendencia no se talla y no pide nada. El estandarte se deja a nivel 4: lo que da no crece con el nivel, y sus 13 de Fuerza y Destreza ya los tienes
const DE_BALDE = new Set(['guerrero', 'sabueso', 'oso', 'lobazmeri', 'recipiente', 'kelari', 'artilleria', 'estandarte']), deTropa = t => { const u = TROPAS[t]; return DE_BALDE.has(t) ? null : /^Spectre: /.test(u.en) ? 'Spectre: {0}' : u.pct ? 'Tame Beast' : u.en; };
/* etapas: { etapa: { habilidades: gemas que se tallan, asistencias: todas las engarzadas, pasivas: ids comprados hasta ahí, equipo: { pide, da } } }, en orden.
   Devuelve por etapa y atributo lo que se pide, lo que ya tienes sin elegir nada, los nodos de atributo puestos ahí y lo que falta en el equipo. Y nodo: qué elegir en cada nodo de atributo de la ruta.
   Un nodo comprado no cambia de una etapa a otra. Primero, Fuerza y Destreza, que casi no salen en el equipo de quien lleva escudo de energía; el resto, a Inteligencia */
function atributos(clase, etapas) {
  const c = DATOS.classes.find(x => x.name === clase), nodo = {}, puestos = { F: 0, D: 0, I: 0 }, r = {};
  for (const [etapa, { habilidades, asistencias, pasivas, equipo }] of Object.entries(etapas)) {
    const pide = {}, tiene = {}, dado = { F: 0, D: 0, I: 0 }, sop = { F: 0, D: 0, I: 0 }, libres = [];
    for (const i of pasivas) { const n = DATOS.nodes[i]; if (n.isGenericAttribute) { if (!nodo[i]) libres.push(i); continue; }
      for (const s of (n.stats || []).map(limpia)) { const m = s.match(/^\+(\d+) to (.*)$/); if (m) for (const [k, en] of [['F', 'Strength'], ['D', 'Dexterity'], ['I', 'Intelligence']]) if (m[2].includes(en) || m[2] === 'all Attributes') dado[k] += +m[1]; } }
    for (const a of asistencias) { const k = color(a); if (k) sop[k] += 5; }
    for (const k of K) { pide[k] = Math.max(sop[k], (equipo.pide || {})[k] || 0, ...habilidades.map(g => requisito((gema(g) || {})[PARTE[k]], NIVEL[etapa]))); tiene[k] = c[BASE[k]] + ((equipo.da || {})[k] || 0) + dado[k]; }
    const falta = k => Math.max(0, pide[k] - tiene[k] - 5 * puestos[k]);
    for (const i of libres) { const k = K.find(k => k !== 'I' && falta(k) > 0) || 'I'; nodo[i] = k; puestos[k]++; }
    r[etapa] = { sop, pide, tiene, nodos: { ...puestos }, equipo: Object.fromEntries(K.map(k => [k, falta(k)])) };
  }
  return { ...r, nodo };
}
module.exports = { atributos, color, deTropa, requisito, K, NOMBRE };
