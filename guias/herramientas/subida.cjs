/* El ejército mientras subes: a cada nivel, el Espíritu que tienes, de dónde sale y cuántos esbirros te caben.
   Es la cuenta de la etapa de campaña con lo que ya se puede llevar ese día: la ruta hasta ahí, las mismas piezas y las mismas gemas, cada una desde su nivel. En el 45 da lo mismo que esa etapa */
const { TROPAS, calcula } = require('./ejercito.cjs'), { E, TRAMOS, elige, sube } = require('./equipo.cjs'), { suma, grafoFijo } = require('./arbol.cjs'), { nivelGema } = require('./atributos.cjs'), { builds } = require('./plan-calculo.cjs'), { UNICO, ENGARCE } = require('./lista-equipo.cjs'), O = require('./objetos.cjs');
const NIVELES = [12, 16, 22, 26, 34, 38, 45], PRIMERA = 22, SEGUNDA = 38, CUARTO = 52; // PRIMERA y SEGUNDA: cuándo llegan los dos primeros pares de puntos de ascendencia. CUARTO: el acto 4 está hecho y cada habilidad lleva ya su cuarta asistencia
// Puntos de pasivas a cada nivel: uno por nivel y los que han dado las misiones hasta ahí. Las 24 de la campaña están hacia el 87; entre medias, repartidas
const puntos = n => n - 1 + (n < 6 ? 0 : n < 14 ? 2 : n < 24 ? 5 : n < 33 ? 8 : n < 40 ? 12 : n < 45 ? 16 : n < 65 ? 16 + Math.floor((n - 45) / 4) : Math.min(24, 21 + Math.floor((n - 65) * 3 / 22)));
// Con los que da la ascendencia. Solo la Rastreadora: Buscador de caminos, cuatro, y sus dos nodos pequeños, uno cada uno. El segundo de esos llega con la segunda prueba
const puntosDe = ({ N1 = 60 }, n) => puntos(n) + (n < PRIMERA || N1 === 60 ? 0 : N1 - 60 - (n < SEGUNDA));
/* Desde qué nivel pelea cada tropa: el de su gema o, si es mayor, el de la zona donde vive su animal. Las que no salen, desde PRIMERA. Zonas, según poe2db: Ciénaga de arena, 33; Ruinas de la jungla, 34; Yermo infestado, 35; Utzaal, 43; Aggorat, 44; Prisión abandonada, 46 */
const DESDE = { acometida: 6, enjambre: 10, estandarte: 10, guerrero: 1, osamenta: 1, tirador: 1, piromano: 6, escarcha: 14, lobos: 26, eterno: 26, segador: 31, hormiga: 34, tormenta: 41, guardia: 43, sangre: 44, orok: 33, carcelero: 46, maraketh: 61, sabueso: SEGUNDA }, llega = t => DESDE[t] || PRIMERA;
/* Lo que se suma del ejército de mapas antes de llegar a mapas, y desde qué nivel: las gemas del 52, los animales de Arastas y del Nexo de pesadilla, la Efigie de Sylvan y, para el Guerrero, los guardias de la Prisión abandonada y el estandarte, que vuelve con el Espíritu del corazón de la plaga.
   Los Tiradores maraketh no están: se capturan a nivel 61, pero hasta que llevas el equipo de mapas la tropa de antes tumba un grupo en menos tiempo */
const LUEGO = { Witch: { clerigo: 52, bruto: 52 }, Druid: { avispon: 52, picadora: 64 }, Ranger: { picadora: 64 }, Sorceress: { clerigo: 52, picadora: 64 }, Huntress: { lobazmeri: 62 }, Warrior: { carcelero: 46, estandarte: 58 },
  // Legión vaal espera a mapas para el Bruto: con sus Guardias, que cuestan mucho, a nivel 52 la dejaría en tres en lugar de cinco, y mataría una quinta parte menos andando
  'bruja-tormenta': { clerigo: 52 } };
// El de campaña con lo que ya ha llegado del de mapas. Si lo que llega es la tropa que se lleva el Espíritu que sobra, ocupa el sitio de la de antes. suben: el plan de mapas sin arqueros, que dice qué asistencias lleva hasta entonces quien les guarda el sitio
const luego = (id, b) => LUEGO[id] || LUEGO[b.clase] || {}, haciaMapas = (id, b, n) => {
  const mapas = b.equipo.mapas.plan, suben = b.o?.arqueros ? b.con({ arqueros: 0 }).equipo.mapas.plan : mapas, llegan = mapas.filter(g => n >= luego(id, b)[g.t]), sobra = g => g.n === 'resto', nueva = llegan.filter(sobra);
  const ya = b.equipo.campana.plan.map(g => ({ ...g, sop: (suben.find(x => x.t === g.t) || (sobra(g) && suben.find(sobra)) || g).sop }));
  return [...ya.filter(g => !sobra(g)), ...llegan.filter(g => !sobra(g)), ...(nueva.length ? nueva : ya.filter(sobra))];
};
// La que hace su papel hasta entonces: otra tropa de las cuentas o un animal que no está en ellas, con lo que reserva y su nombre en inglés, que dice dónde se captura en mejores-espectros.cjs. desde y antes: si esa tampoco se tiene desde el primer día. Con t, además, lleva las asistencias de esa otra: un animal que muerde no admite las de lanzar granadas. sop: las de esa otra desde el acto 4, para quien llega hasta ahí sin la buena
const LEAPER = { es: 'Emboscadores del risco', en: 'Crag Leaper', reserva: 22 }, HORMIGAS = { t: 'hormiga', desde: 34, antes: { t: 'tirador' }, sop: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Muster', 'Heavy Swing'] }, PROVISIONAL = {
  // Las dos legiones de espectros esperan a la Guardia con hormigas: matan entre un 46 y un 93 % más que los Tiradores, y se capturan sin cruzar el portal
  'bruja-tormenta': { guardia: HORMIGAS }, 'bruja-liche': { guardia: HORMIGAS },
  Witch: { guardia: { t: 'tirador', sop: ['Muster', 'Feeding Frenzy II', 'Impale', 'Brutality II', 'Heft'] }, segador: { t: 'tirador' }, escarcha: { t: 'tirador' }, piromano: { t: 'guerrero' } }, Huntress: { hormiga: LEAPER }, Mercenary: { guardia: { es: 'Arbalesteros levantados', en: 'Risen Arbalest', reserva: 50 } }, Monk: { guardia: { ...HORMIGAS, antes: { ...LEAPER, t: 'hormiga' }, sop: ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Brutality II', 'Minion Mastery'] } },
  Warrior: { orok: { t: 'terracota' } }, Druid: { hormiga: LEAPER }, Ranger: { hormiga: LEAPER }, Sorceress: { hormiga: LEAPER, sangre: { es: 'Serpientes del clan', en: 'Serpent Clan', reserva: 58, desde: 24, antes: LEAPER } }
};
const espera = (id, t) => ({ ...PROVISIONAL[builds[id].clase], ...PROVISIONAL[id] })[t];
// Las que viven al otro lado del portal del tiempo. Quien ha pasado de nivel sin capturarlas sigue con la que hace su papel
const TRAS_EL_PORTAL = ['guardia', 'sangre'];
// Los que se cuentan de uno en uno, en plural
const VARIOS = { tirador: 'Tiradores esqueleto', guerrero: 'Guerreros esqueleto', clerigo: 'Clérigos esqueleto', piromano: 'Pirómanos esqueleto', segador: 'Desgarradores esqueleto', eterno: 'Zombis', guardia: 'Guardias vaal', bruto: 'Brutos esqueleto', escarcha: 'Magos de escarcha esqueleto', tormenta: 'Magos de tormentas esqueleto', hormiga: 'Hormigas picadoras', picadora: 'Hormigas picadoras del acto 6', maraketh: 'Tiradores maraketh', avispon: 'Avispas abrumadoras', saqueador: 'Saqueadores del clan del sol', plaga: 'Enjambres de plaga', sangre: 'Elementales de sangre', terracota: 'Soldados de terracota', orok: 'Asesinos orok', carcelero: 'Guardias eternos' };
/* Lo que da cada fuente de Espíritu antes de mapas. Los jefes, por el nivel de su zona: el rey de las nieblas, 11, y se cuenta desde el 10, con las primeras gemas que lo gastan; Ignagduk, 40; y el corazón de la plaga, 58.
   El cetro, con algo de Espíritu aumentado desde el 16. Amanecer envolvente se compra, y hasta el primer pueblo no se puede */
const DA = { misiones: n => n < 10 ? 0 : n < 40 ? 30 : n < 58 ? 60 : 100, 'Amanecer envolvente': n => n < 2 ? 0 : 100, cetro: n => n < 16 ? 100 : 125, 'Runa de la floración': n => n < 15 ? 0 : 50 - Math.floor(n / 2) };
// Los únicos y los engarces cuentan desde el nivel que piden, y el cetro da los niveles de esbirros que ya pueden salir en uno de ese nivel
const enIngles = de => UNICO[de] || ENGARCE[de], pide = de => UNICO[de] ? O.unico(UNICO[de]).nivel : ENGARCE[de] ? O.engarce(ENGARCE[de]).nivel : 1, delCetro = n => Math.max(0, ...O.tramos('Offhand1', 'nivel').filter(x => x.o <= n).map(x => x.a));
// De dónde sale un total de Espíritu: cada pieza, lo que suma un porcentaje sobre ellas y, si falta algo, el árbol
const deDonde = ({ espiritu, pctEspiritu = [] }, total) => { const plano = espiritu.filter(x => x.n), suma = l => l.reduce((s, x) => s + x.n, 0), l = [...plano, ...pctEspiritu.map(x => ({ de: x.de, n: Math.round(suma(plano) * x.n / 100) }))], resto = total - suma(l); return resto > 0 ? [...l, { de: 'arbol', n: resto }] : l; };
/* La tropa de un cálculo, lista para contarla. grueso: la que se lleva el Espíritu que sobra, y los Guerreros si hay más que los dos del cetro. uno: no se cuenta de uno en uno. varios: acompaña, y hay más de uno.
   El arma viviente y los lobos de Acometida se llaman en el juego como su habilidad */
const SALE = { arma: 'Arma viviente', acometida: 'Lobos de Acometida' }, nombre = ({ t, uds, es }) => SALE[t] || (uds > 1 && VARIOS[t]) || es.replace('Espectro: ', '');
const tropas = (r, plan, antes = false) => r.filas.map((f, i) => { const { pct, unico } = TROPAS[f.t]; return { t: f.t, uds: f.uds, coste: f.coste, grueso: antes || plan[i].n === 'resto' || !!pct || f.t === 'eterno' || (f.t === 'guerrero' && f.uds > 2), uno: antes || !!pct, varios: !unico && f.uds > 1, provisional: !!plan[i].es, es: plan[i].es || nombre(f), en: plan[i].en }; }).filter(f => f.uds);
// Lo mismo que una fila de subida(), con el ejército ya calculado de mapas o del final
const deEtapa = (id, ev, etapa, nivel, q = builds[id].equipo[etapa], r = ev.ejercito[etapa]) => ({ nivel, antes: false, espiritu: r.espiritu, fuentes: deDonde(q, r.espiritu), filas: tropas(r, q.plan) });
/* La etapa de mapas cuenta con las cuatro ascendencias, y la cuarta pide una prueba de nivel 75. Del Espíritu, solo sale de ella Voluntad de Beidat: hasta entonces, la misma cuenta sin él */
const CUARTA = { nivel: 75, de: 'Voluntad de Beidat' };
const deMapas = (id, ev, nivel) => {
  const q = builds[id].equipo.mapas, sin = { ...q, espiritu: q.espiritu.filter(x => x.de !== CUARTA.de) };
  return sin.espiritu.length === q.espiritu.length ? [deEtapa(id, ev, 'mapas', nivel)] : [deEtapa(id, ev, 'mapas', nivel, sin, calcula(sin, ev.etapa.mapas, builds[id].perfil)), deEtapa(id, ev, 'mapas', CUARTA.nivel)];
};
function subida(id, seq, niveles = NIVELES, sinCruzar = false) {
  const b = builds[id], falta = (t, n) => n < llega(t) || (sinCruzar && TRAS_EL_PORTAL.includes(t)), dia = b.clase === 'Witch' ? 1 : (b.cambio || {}).nivel || PRIMERA, otra = { ...PROVISIONAL[b.clase], ...PROVISIONAL[id] }, todos = E.muertos.campana;
  return niveles.map(n => {
    const antes = n < dia, tramo = TRAMOS.findLast(t => t.desde <= n && (t.n < 4 || n >= CUARTO)), G = grafoFijo(b.clase, { ...b.op, ...(n < SEGUNDA ? { titan: 0 } : {}) }), S = antes ? {} : seq.slice(0, puntosDe(b, n)).reduce((s, i) => suma(s, G.st[G.ix[String(i)]]), {});
    let q = b.equipo.campana;
    // La armadura normal del Herrero llega con la segunda ascendencia: hasta entonces, el equipo de todos
    if (id === 'guerrero-herrero' && n < SEGUNDA) q = { ...q, nivel: todos.nivel, espiritu: todos.espiritu, pctEspiritu: [] };
    // La Cazadora del zoo cambia el cetro por la Efigie de Sylvan en cuanto puede: trae su lobo
    const efigie = b.equipo.mapas.espiritu.find(x => x.de === 'Efigie de Sylvan' && pide(x.de) <= n); if (efigie) q = { ...q, espiritu: q.espiritu.map(x => x.de === 'cetro' ? efigie : x) };
    // La Runa de la floración solo da eficiencia con Sabiduría de los maji, la segunda ascendencia del Chamán. Su Espíritu, desde el primer día
    if (n < SEGUNDA && q.efi) q = { ...q, efi: q.efi.filter(x => x.de !== 'Runa de la floración') };
    q = { ...q, espiritu: q.espiritu.map(x => ({ ...x, n: DA[x.de] ? DA[x.de](n) : x.n })), nivel: q.nivel.map(x => /^gema a nivel/.test(x.de) ? { ...x, n: nivelGema(n) - 20 } : x.de === 'cetro' ? { ...x, n: Math.min(x.n, delCetro(n)) } : x) };
    q = Object.fromEntries(Object.entries(q).map(([k, l]) => [k, Array.isArray(l) && k !== 'plan' ? l.filter(x => pide(x.de) <= n) : l]));
    // Con el arma de subir solo cabe una cosa. La Cazadora ya sigue la ruta: con Relación de confianza, el enjambre pasa a reservar más y necesita Amanecer envolvente
    if (antes) q = { ...q, espiritu: q.espiritu.filter(x => x.de === 'misiones' || (b.clase === 'Huntress' && x.de === 'Amanecer envolvente')), pctEspiritu: [], efi: [], ...(b.clase === 'Huntress' ? {} : { masEfi: [] }) };
    // Si la que hace el papel de otra ya iba en el plan, se cuenta una vez: en los primeros niveles, los Guerreros del cetro hacen de Pirómanos
    const papel = q.plan.map(g => falta(g.t, n) && (otra[g.t] || {}).t);
    // El Druida sube con un talismán, así que lleva desde el principio los lobos de Acometida, que no gastan Espíritu
    // Quien llega antes del 52 releva ya a la de antes, pero con las asistencias de mientras subes: la cuarta todavía no cabe
    const releva = n >= CUARTO || Object.values(luego(id, b)).some(x => n >= x), plan = antes ? [...(b.clase === 'Druid' ? [{ t: 'acometida', sop: [] }] : []), { t: b.clase === 'Warrior' ? 'estandarte' : 'enjambre', sop: [] }].filter(g => n >= llega(g.t)) : (releva ? haciaMapas(id, b, n) : q.plan).flatMap(g => {
      const de = otra[g.t], p = falta(g.t, n) && (de && n < de.desde ? de.antes : de), t = (p && p.t) || g.t; if (n < (p && p.es ? PRIMERA : llega(t)) || papel.includes(g.t)) return [];
      return [{ ...g, t, ...(p && p.es ? { es: p.es, en: p.en, reserva: p.reserva / TROPAS[t].coste } : {}), sop: g.sop.length ? elige(n < CUARTO ? (b.sube || {})[t] || sube(t) : (p && p.sop) || g.sop, tramo) : [] }];
    });
    const r = calcula({ ...q, plan }, S, b.perfil), filas = tropas(r, plan, antes);
    const piezas = [...new Set(Object.entries(q).flatMap(([k, l]) => Array.isArray(l) && k !== 'plan' ? l.map(x => enIngles(x.de)) : []).filter(Boolean))];
    return { nivel: n, antes, piezas, espiritu: r.espiritu, libre: Math.round(r.libre), fuentes: deDonde(q, r.espiritu), filas };
  });
}
module.exports = { NIVELES, TRAS_EL_PORTAL, espera, subida, deEtapa, deDonde, puntosDe, deMapas, CUARTA };
