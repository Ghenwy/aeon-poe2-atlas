/* El ejército mientras subes: a cada nivel, el Espíritu que tienes, de dónde sale y cuántos esbirros te caben.
   Es la cuenta de la etapa de campaña con lo que ya se puede llevar ese día: la ruta hasta ahí, las mismas piezas y las mismas gemas, cada una desde su nivel. En el 45 da lo mismo que esa etapa */
const { TROPAS, calcula } = require('./ejercito.cjs'), { E, TRAMOS, elige, sube } = require('./equipo.cjs'), { suma, grafoFijo } = require('./arbol.cjs'), { nivelGema } = require('./atributos.cjs'), { builds } = require('./plan-calculo.cjs'), { UNICO, ENGARCE } = require('./lista-equipo.cjs'), O = require('./objetos.cjs');
const NIVELES = [12, 16, 22, 26, 34, 38, 45], PRIMERA = 22, SEGUNDA = 38; // PRIMERA y SEGUNDA: cuándo llegan los dos primeros pares de puntos de ascendencia
// Puntos de pasivas a cada nivel: uno por nivel y los que han dado las misiones hasta ahí. Las 24 de la campaña están hacia el 87; entre medias, repartidas
const puntos = n => n - 1 + (n < 6 ? 0 : n < 14 ? 2 : n < 24 ? 5 : n < 33 ? 8 : n < 40 ? 12 : n < 45 ? 16 : n < 65 ? 16 + Math.floor((n - 45) / 4) : Math.min(24, 21 + Math.floor((n - 65) * 3 / 22)));
/* Desde qué nivel pelea cada tropa: el de su gema o, si es mayor, el de la zona donde vive su animal. Las que no salen, desde PRIMERA. Zonas, según poe2db: Ruinas de la jungla, 34; Tierras húmedas quiméricas, 36; Biblioteca de Kamasa, 43; Aggorat, 44 */
const DESDE = { enjambre: 10, estandarte: 10, guerrero: 1, osamenta: 1, tirador: 1, piromano: 6, lobos: 26, eterno: 26, segador: 31, hormiga: 34, colmillo: 36, guardia: 43, sangre: 44, sabueso: SEGUNDA, punoplateado: SEGUNDA }, llega = t => DESDE[t] || PRIMERA;
// La que hace su papel hasta entonces: otra tropa de las cuentas o un animal que no está en ellas, con lo que reserva
const LEAPER = { es: 'Emboscadores del risco', reserva: 22 }, PROVISIONAL = {
  Witch: { guardia: { t: 'tirador' }, segador: { t: 'tirador' } }, Huntress: { punoplateado: { t: 'carronero' }, hormiga: LEAPER }, Mercenary: { guardia: { es: 'Arbalesteros levantados', reserva: 50 } },
  Druid: { hormiga: LEAPER, colmillo: LEAPER }, Ranger: { hormiga: LEAPER }, Sorceress: { hormiga: LEAPER, sangre: { es: 'Serpientes del clan', reserva: 58 } }
};
// Los que se cuentan de uno en uno, en plural. Y el arma viviente, que en el juego se llama como su habilidad
const VARIOS = { arma: 'Arma viviente', tirador: 'Tiradores esqueleto', guerrero: 'Guerreros esqueleto', piromano: 'Pirómanos esqueleto', segador: 'Desgarradores esqueleto', eterno: 'Zombis', guardia: 'Guardias vaal', hormiga: 'Hormigas picadoras', saqueador: 'Saqueadores del clan del sol', plaga: 'Enjambres de plaga', colmillo: 'Jabalíes colmillo siniestro', sangre: 'Elementales de sangre', terracota: 'Soldados de terracota' };
// Lo que da cada fuente de Espíritu antes del 45. Los jefes: el rey de las nieblas, en una zona de nivel 11, e Ignagduk, en una de 36. El cetro, con algo de Espíritu aumentado desde el 16
const DA = { misiones: n => n < 37 ? 30 : 60, cetro: n => n < 16 ? 100 : 125, 'Runa de la floración': n => n < 15 ? 0 : 50 - Math.floor(n / 2) };
// Los únicos y los engarces cuentan desde el nivel que piden, y el cetro da los niveles de esbirros que ya pueden salir en uno de ese nivel
const enIngles = de => UNICO[de] || ENGARCE[de], pide = de => UNICO[de] ? O.unico(UNICO[de]).nivel : ENGARCE[de] ? O.engarce(ENGARCE[de]).nivel : 1, delCetro = n => Math.max(...O.tramos('Offhand1', 'nivel').filter(x => x.o <= n).map(x => x.a));
// De dónde sale un total de Espíritu: cada pieza, lo que suma un porcentaje sobre ellas y, si falta algo, el árbol
const deDonde = ({ espiritu, pctEspiritu = [] }, total) => { const plano = espiritu.filter(x => x.n), suma = l => l.reduce((s, x) => s + x.n, 0), l = [...plano, ...pctEspiritu.map(x => ({ de: x.de, n: Math.round(suma(plano) * x.n / 100) }))], resto = total - suma(l); return resto > 0 ? [...l, { de: 'arbol', n: resto }] : l; };
// La tropa de un cálculo, lista para contarla. grueso: la que se lleva el Espíritu que sobra. uno: no se cuenta de uno en uno
const tropas = (r, plan, antes = false) => r.filas.map((f, i) => ({ t: f.t, uds: f.uds, coste: f.coste, grueso: antes || plan[i].n === 'resto' || !!TROPAS[f.t].pct || f.t === 'eterno', uno: antes || !!TROPAS[f.t].pct, provisional: !!plan[i].es, es: plan[i].es || (TROPAS[f.t].pct || !VARIOS[f.t] ? f.es : VARIOS[f.t]) })).filter(f => f.uds);
// Lo mismo que una fila de subida(), con el ejército ya calculado de mapas o del final
const deEtapa = (id, ev, etapa, nivel) => { const q = builds[id].equipo[etapa], r = ev.ejercito[etapa]; return { nivel, antes: false, espiritu: r.espiritu, fuentes: deDonde(q, r.espiritu), filas: tropas(r, q.plan) }; };
function subida(id, seq, niveles = NIVELES) {
  const b = builds[id], dia = b.clase === 'Witch' ? 1 : (b.cambio || {}).nivel || PRIMERA, otra = PROVISIONAL[b.clase] || {}, todos = E.muertos.campana;
  return niveles.map(n => {
    const antes = n < dia, tramo = n < 45 ? TRAMOS.findLast(t => t.desde <= n) : TRAMOS[3], G = grafoFijo(b.clase, { ...b.op, ...(n < SEGUNDA ? { titan: 0 } : {}) }), S = antes ? {} : seq.slice(0, puntos(n)).reduce((s, i) => suma(s, G.st[G.ix[String(i)]]), {});
    let q = b.equipo.campana;
    // La Mano de lágrimas negras llega con los zombis, y la armadura normal del Herrero, con la segunda ascendencia: hasta entonces, el equipo de todos
    if ((id === 'bruja-zombis' && n < llega('eterno')) || (id === 'guerrero-herrero' && n < SEGUNDA)) q = { ...q, nivel: todos.nivel, espiritu: todos.espiritu, pctEspiritu: [] };
    // La Runa de la floración solo da eficiencia con Sabiduría de los maji, la segunda ascendencia del Chamán. Su Espíritu, desde el primer día
    if (n < SEGUNDA && q.efi) q = { ...q, efi: q.efi.filter(x => x.de !== 'Runa de la floración') };
    q = { ...q, espiritu: q.espiritu.map(x => ({ ...x, n: DA[x.de] ? DA[x.de](n) : x.n })), nivel: q.nivel.map(x => /^gema a nivel/.test(x.de) ? { ...x, n: nivelGema(n) - 20 } : x.de === 'cetro' ? { ...x, n: Math.min(x.n, delCetro(n)) } : x) };
    q = Object.fromEntries(Object.entries(q).map(([k, l]) => [k, Array.isArray(l) && k !== 'plan' ? l.filter(x => pide(x.de) <= n) : l]));
    // Con el arma de subir solo cabe una cosa. La Cazadora ya sigue la ruta: con Relación de confianza, el enjambre pasa a reservar más y necesita Amanecer envolvente
    if (antes) q = { ...q, espiritu: q.espiritu.filter(x => x.de === 'misiones' || (b.clase === 'Huntress' && x.de === 'Amanecer envolvente')), pctEspiritu: [], efi: [], ...(b.clase === 'Huntress' ? {} : { masEfi: [] }) };
    const plan = antes ? [{ t: b.clase === 'Warrior' ? 'estandarte' : 'enjambre', sop: [] }] : q.plan.flatMap(g => {
      const p = n < llega(g.t) && otra[g.t], t = (p && p.t) || g.t; if (n < (p && p.es ? PRIMERA : llega(t))) return [];
      return [{ ...g, t, ...(p && p.es ? { es: p.es, reserva: p.reserva / TROPAS[t].coste } : {}), sop: g.sop.length ? elige((b.sube || {})[t] || sube(t), tramo) : [] }];
    });
    const r = calcula({ ...q, plan }, S, b.perfil), filas = tropas(r, plan, antes);
    const piezas = [...new Set(Object.entries(q).flatMap(([k, l]) => Array.isArray(l) && k !== 'plan' ? l.map(x => enIngles(x.de)) : []).filter(Boolean))];
    return { nivel: n, antes, piezas, espiritu: r.espiritu, libre: Math.round(r.libre), fuentes: deDonde(q, r.espiritu), filas };
  });
}
module.exports = { subida, deEtapa, deDonde, puntos };
