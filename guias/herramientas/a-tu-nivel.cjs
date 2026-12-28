/* «A tu nivel»: el lector dice en qué nivel está y la guía le enseña solo lo de ahora. Junta cuentas que ya existen; la página las reparte con web/guia.js
   cifras: de 1 a 90, el punto de la ruta, tu vida y lo que protege la ropa de esa clase, blanca y buena. Vacía mientras el personaje no sigue esta ruta
   ejercito: la cuenta de «¿Vas bien?» en todos los niveles hasta mapas, y las de mapas y del final. objetos: por etapa, de más a menos daño, con el nivel desde el que se llevan
   gemas: qué va engarzado a cada nivel. va: los niveles en que se lleva cada habilidad y cada una de sus asistencias, como «1-21 58-90». Las asistencias, por orden de importancia */
const { NOMBRE, pasivas, defensas } = require('./defensa.cjs'), { subida, deEtapa, deMapas, CUARTA, TRAS_EL_PORTAL, espera } = require('./subida.cjs'), { builds } = require('./plan-calculo.cjs'), { TRAMOS, elige, sube } = require('./equipo.cjs'), { desde } = require('./atributos.cjs'), { TROPAS } = require('./tropas.cjs'), gema = require('./fuente-gemas.cjs'), nom = require('./nombres.cjs'), { captura, DESDE: SE_TALLA } = require('./mejores-espectros.cjs'), { COMO_SALE, LOS_DEMAS } = require('./textos/comun.cjs');
const HASTA = 90, ETAPAS = { campana: 1, mapas: 65, final: 87 }, SUBIENDO = Array.from({ length: ETAPAS.mapas - 1 }, (_, i) => i + 1), K = ['A', 'V', 'E'];
const TODOS = Array.from({ length: HASTA }, (_, i) => i + 1), rangos = l => l.reduce((r, n) => { const u = r.at(-1); if (u && u[1] === n - 1) u[1] = n; else r.push([n, n]); return r; }, []).map(r => r.join('-')).join(' ');
// Los niveles en que una tropa está en tu ejército
const cuando = (ejercito, t) => TODOS.filter(n => ejercito.findLast(f => f.nivel <= n).filas.some(f => f.t === t));
// Quién saca a cada tropa, y en qué niveles la llevas
const salen = ejercito => [...Object.entries(COMO_SALE).map(([t, es]) => ({ es, va: rangos(cuando(ejercito, t)) })), { es: LOS_DEMAS, va: rangos(TODOS.filter(n => ejercito.findLast(f => f.nivel <= n).filas.some(f => !COMO_SALE[f.t]))) }].filter(x => x.va);
/* Las criaturas que hay que ir a buscar en cada ejército, para que PathFinder avise al entrar en su zona: dónde están, en inglés como en su tabla, en qué niveles se llevan y si se capturan o se doman.
   paso: solo hace el papel de otra hasta que llega la buena. Una sin zonas no está en la campaña. desde: el nivel de su zona, si el espectro se captura al pasar por allí y se lleva más tarde */
function capturas(ejercito) {
  const vistas = new Map(), clave = x => x.provisional ? x.en : x.t;
  for (const n of TODOS) for (const x of ejercito.findLast(f => f.nivel <= n).filas) { const k = clave(x), c = captura(k); if (c) (vistas.get(k) || vistas.set(k, { c, n: [] }).get(k)).n.push(n); }
  return [...vistas.values()].map(({ c: { es, en, zonas, nivel, doma, ficha }, n }) => ({ es, en, zonas, va: rangos(n), ...(ficha && !doma && zonas.length && Math.max(SE_TALLA, nivel) < n[0] ? { desde: Math.max(SE_TALLA, nivel) } : {}), ...(doma ? { doma: 1 } : {}), ...(ficha ? { ficha } : { paso: 1 }) }));
}
// Lo que da una ascendencia no se talla: llega con ella. La cuarta pide una Barya de nivel 75. Lo del cetro, el día en que te lo pones
const DE_ASCENDENCIA = { 'Demon Magus': 22, 'Into the Breach': 22, 'Kelari, the Tainted Sands': 22, 'Navira, the Last Mirage': 38, "Navira's Fracturing": 38 }, ORDEN = { tropa: 0, antes: 0, nucleo: 1, comodin: 2, mano: 3 };
// Una criatura no se talla: se talla la gema con la que la capturas
const queTallas = ({ es, en }) => /^Espectro: /.test(es) ? { es: 'Vincular espectro', en: 'Bind Spectre' } : { es: es.replace('Compañero: ', 'Domar bestia: '), en: en.replace('Companion: ', 'Tame Beast: ') };
// La lista de los tres primeros actos y la de después. Al Magus se le engarzan hechizos
const lista = (g, t) => g.baja && t.grado < 4 ? g.baja : g.alta, puestas = (g, n) => { const t = TRAMOS.findLast(t => t.desde <= n); return g.sueltos ? g.alta.filter(a => gema(a).tags.support ? gema(a).Tier <= t.grado : desde(a) <= n).slice(0, t.n) : elige(lista(g, t), t); };
function gemas(b, ejercito, monta) {
  // Una ofrenda se clava en un esqueleto: hasta que hay uno en el ejército, no hace nada
  const sirve = (g, n) => !/ Offering$/.test(g.en) || ejercito.findLast(f => f.nivel <= n).filas.some(f => /^Skeletal /.test(TROPAS[f.t].en));
  // La que solo sirve hasta que llega la tuya no tiene lista desde el acto 4: usa la de la criatura que sale de su misma gema o, si no hay, la de la tropa principal
  const deQue = g => g.en.split(': ')[0], suya = g => g.alta.length || !g.t ? g : { ...g, alta: (b.gemas.find(x => x.alta.length && deQue(x) === deQue(g)) || b.gemas.find(x => x.grupo === 'tropa')).alta };
  return b.gemas.toSorted((x, y) => ORDEN[x.grupo] - ORDEN[y.grupo]).map(suya).map(g => {
    const va = g.t ? cuando(ejercito, g.t) : TODOS.filter(n => n >= Math.max(monta, DE_ASCENDENCIA[g.en] || g.desde) && sirve(g, n)), sop = new Map();
    for (const n of va) { const t = TRAMOS.findLast(t => t.desde <= n), l = lista(g, t); for (const a of puestas(g, n)) { const k = (t.grado > 3) + a; (sop.get(k) || sop.set(k, { a, orden: 100 * (t.grado > 3) + l.findIndex(x => gema(x).gemFamily === gema(a).gemFamily && (!g.sueltos || x === a)), n: [] }).get(k)).n.push(n); } }
    return { t: g.t, ...queTallas(g), va: rangos(va), sop: [...sop.values()].sort((x, y) => x.orden - y.orden).map(({ a, n }) => ({ es: nom(a), en: a, va: rangos(n) })) };
  }).filter(g => g.va && g.sop.length);
}
/* Para quien sube sin haber capturado la suya al otro lado del portal: con quién sigue, cuántas le caben a cada nivel y qué lleva su gema, hasta mapas. sop va vacía si es la misma lista que la de la buena */
function sinCruzar(b, ejercito) {
  const suya = n => ejercito.findLast(f => f.nivel <= n).filas.find(x => x.grueso && !x.provisional && TRAS_EL_PORTAL.includes(x.t)), niveles = SUBIENDO.filter(suya); if (!niveles.length) return {};
  const { t, es, sop } = espera(b.id, suya(niveles[0]).t), engarza = n => { const x = TRAMOS.findLast(x => x.desde <= n); return elige(x.grado > 3 ? sop : (builds[b.id].sube || {})[t] || sube(t), x).map(en => ({ es: nom(en), en })); };
  return Object.fromEntries(subida(b.id, b.ev.seq, niveles, true).map(f => { const x = f.filas.findLast(x => x.grueso); return [f.nivel, { es: x.es, uds: x.uds, sop: es ? [] : engarza(f.nivel) }]; }));
}
function aTuNivel(b, ropa) {
  const { cambio = {}, clase } = builds[b.id], monta = clase === 'Witch' ? 1 : cambio.nivel || 22, dia = cambio.deCero ? monta : 1, con = K.filter(k => ropa.includes(k));
  const cifras = Array.from({ length: HASTA }, (_, i) => { const n = i + 1; if (n < dia) return []; const [a, z] = [0, 1].map(q => defensas(b, n, ropa, q)); return [pasivas(b, n).length, a.vida, ...con.flatMap(k => [a[k], z[k]]), z.B].map(Math.round); });
  // Hasta el día en que montas el ejército vas con tu arma, y estas piezas no te sirven. La Cazadora sí necesita antes Amanecer envolvente
  const pieza = (f, e) => ({ n: Math.max(f.nivel || 1, ETAPAS[e], clase === 'Huntress' && f.en === 'Enfolding Dawn' ? 1 : monta), es: f.es, pierde: f.pierde });
  const ejercito = [...subida(b.id, b.ev.seq, SUBIENDO), ...deMapas(b.id, b.ev, ETAPAS.mapas), deEtapa(b.id, b.ev, 'final', ETAPAS.final)];
  return {
    clase, dia, cifras, defensas: con.map(k => NOMBRE[k].toLowerCase()), ejercito, salen: salen(ejercito), sinCruzar: sinCruzar(b, ejercito), gemas: gemas(b, ejercito, monta), pasos: b.t.campana,
    objetos: Object.fromEntries(Object.keys(ETAPAS).map(e => [e, b.lista[e].filas.filter(f => f.clase !== 'engarce' && f.pierde && !f.lujo).map(f => pieza(f, e))]))
  };
}
module.exports = { aTuNivel, cuando, capturas };
