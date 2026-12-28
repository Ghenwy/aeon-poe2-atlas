// Equipo de referencia por etapa. n = valor medio del modificador; se explica en la página de método.
// electrocutado: parte del tiempo que un solo Mago de tormentas tiene electrocutado al enemigo. Dura 8 segundos, y la probabilidad es un 25 % por cada vez que su daño suma el umbral de un monstruo de ese nivel. En campaña, uno de nivel 45.
// extra: % del daño que se gana como otro tipo. Caos si no se dice; base 'fis' si solo cuenta el daño físico
const gema = require('./fuente-gemas.cjs');
// pide y da: atributos que exige y que regala ese equipo. F, Fuerza; D, Destreza; I, Inteligencia. El Timbre pide 31 de Fuerza
const LIDERAZGO = { de: 'Runas de liderazgo', n: 20, como: 'ray', base: 'fis' };
const E = {
  muertos: {
    campana: {
      pide: { F: 31 },
      nivel: [{ de: 'gema a nivel 11', n: -9 }, { de: 'Trenchtimbre', n: 1 }, { de: 'cetro', n: 2 }],
      espiritu: [{ de: 'misiones', n: 60 }, { de: 'cetro', n: 125 }, { de: 'Amanecer envolvente', n: 100 }, { de: 'Runa de la floración', n: 28 }], electrocutado: .55, efi: [{ de: 'Huesos de Ullr', n: 22, solo: 'muertos' }],
      inc: [{ de: 'cetro', n: 45 }, { de: 'Ofrenda de dolor', n: 45 }], vel: [{ de: 'Ofrenda de dolor', n: 26 }]
    },
    mapas: {
      pide: { F: 31 },
      nivel: [{ de: 'gema a nivel 15', n: -5 }, { de: 'Trenchtimbre', n: 2 }, { de: 'cetro', n: 3 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 100 }, { de: 'cetro', n: 145 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }],
      electrocutado: .5, efi: [{ de: 'Huesos de Ullr', n: 22, solo: 'muertos' }], extra: [{ ...LIDERAZGO, de: 'Runa de liderazgo', n: 10 }], inc: [{ de: 'cetro', n: 80 }, { de: 'ídolo', n: 40 }, { de: 'Ofrenda de dolor', n: 66 }],
      vel: [{ de: 'cetro', n: 11, solo: 'ataque' }, { de: 'Ofrenda de dolor', n: 31 }]
    },
    final: {
      pide: { F: 31 },
      nivel: [{ de: 'Trenchtimbre', n: 2 }, { de: 'cetro', n: 4 }, { de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: 'cetro', n: 163 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      electrocutado: .7, efi: [{ de: 'Huesos de Ullr', n: 25, solo: 'muertos' }, { de: 'Ídolo de Ralakesh', n: 8 }, { de: 'cinturón', n: 8 }],
      inc: [{ de: 'cetro', n: 112 }, { de: 'ídolos', n: 80 }, { de: 'anillo', n: 30 }, { de: 'Ofrenda de dolor', n: 105 }],
      vel: [{ de: 'cetro', n: 15, solo: 'ataque' }, { de: 'anillo', n: 9 }, { de: 'Ofrenda de dolor', n: 45 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, { ...LIDERAZGO, de: 'Runa de liderazgo', n: 10 }], crit: [{ de: 'anillo', n: 40 }]
    }
  },
  zoo: {
    campana: { nivel: [{ de: 'gema a nivel 11', n: -9 }, { de: 'casco', n: 1 }], espiritu: [{ de: 'misiones', n: 60 }, { de: 'cetro', n: 125 }, { de: 'Amanecer envolvente', n: 100 }, { de: 'Runa de la floración', n: 28 }], inc: [{ de: 'cetro', n: 45 }], vel: [], arma: [] },
    mapas: {
      nivel: [{ de: 'gema a nivel 15', n: -5 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 100 }, { de: "Sylvan's Effigy", n: 160 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }], efi: [],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }, { de: 'Ídolo del primate', n: 40 }], extra: [LIDERAZGO], vel: [], arma: []
    },
    final: {
      nivel: [{ de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: "Sylvan's Effigy", n: 162 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      efi: [{ de: 'cinturón', n: 8 }, { de: 'Ídolo de Ralakesh', n: 8 }],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }, { de: 'Ídolos del primate', n: 80 }, { de: 'anillo', n: 30 }],
      vel: [{ de: 'anillo', n: 9 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, LIDERAZGO], arma: []
    }
  }
};
const ETAPAS = ['campana', 'mapas', 'final'];
/* Malicia, el aura del Cetro de augurio: debilita al enemigo cada 0,6 segundos en campaña, 0,56 en mapas y 0,51 al final, y cada vez dura 4. Con Duración prolongada caben 8, 9 y 10 a la vez.
   Cada una suma un 1 % a la probabilidad de crítico de todo tu ejército, y diez es el tope del juego */
const MALICIA = { campana: 8, mapas: 9, final: 10 };
// Las listas se suman; lo demás se sustituye
const mezcla = (a, x) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(x)])) o[k] = Array.isArray(a[k]) || Array.isArray(x[k]) ? [...(a[k] || []), ...(x[k] || [])] : x[k] ?? a[k]; return o; };
// Lo mismo sin lo que aportan esas piezas
const quita = (b, de) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Array.isArray(v) && k !== 'plan' ? v.filter(x => !de.includes(x.de)) : v]));
/* Los anillos del ejército terminado. El de referencia lleva el Anillo del agarre eterno, que se compra hecho y es barato, y un raro del Génesis con daño, velocidad y probabilidad de crítico.
   Donde Malicia ya hace acertar críticos a todos, un segundo raro, con daño crítico, gana al único entre un 3 y un 7 %, y los enemigos cercanos dejan de pegar más. raro: lo que da ese segundo, además del daño. agarre: la variante que se queda con el único. sinCritico: para quien necesita atributos en el otro */
const dosRaros = (e, q, { raro = { vel: 9, danoCrit: 28 }, agarre, sinCritico } = {}) => {
  if (e !== 'final') return q; const r = sinCritico ? { ...q, crit: (q.crit || []).filter(x => x.de !== 'anillo') } : q;
  return agarre ? r : mezcla(quita(r, ['Evergrasping Ring']), Object.fromEntries(Object.entries({ inc: 30, ...raro }).map(([k, n]) => [k, [{ de: 'anillo de crítico', n }]])));
};
const porEtapa = (a, b, c) => e => e === 'campana' ? a : e === 'mapas' ? b : c;
// Equipo de una build en cada etapa: el de referencia, lo que suma la ascendencia (extra) y las tropas (plan)
const etapas = (base, extra, plan) => Object.fromEntries(ETAPAS.map(e => [e, { ...mezcla(E[base][e], (typeof extra === 'function' ? extra(e) : extra) || {}), plan: plan(e) }]));
/* ---------- Asistencias que ya puedes tener ----------
   Una gema de asistencia de nivel 3 no se talla con una gema sin tallar de nivel 2, y las de nivel 3 no caen hasta el acto 3. tramo: desde qué nivel de personaje, hasta qué gema sin tallar cae y cuántos engarces tiene cada habilidad.
   Los engarces los abren los orbes de joyero: el tercero, desde zonas de nivel 25; el cuarto, desde 45; el quinto, desde 65. Las de linaje se compran y piden nivel 65 */
const TRAMOS = [{ desde: 1, grado: 1, n: 2 }, { desde: 16, grado: 2, n: 2 }, { desde: 25, grado: 2, n: 3 }, { desde: 33, grado: 3, n: 3 }, { desde: 45, grado: 4, n: 4 }, { desde: 55, grado: 5, n: 4 }, { desde: 65, grado: 5, n: 5, linaje: 1 }];
const DE_ETAPA = { campana: TRAMOS[3], mapas: TRAMOS[5], final: TRAMOS[6] };
// Mientras subes no se empala ni se remata todavía. Lo que se engarza hasta el acto 3, de más a menos importante, con alguna de sobra para los dos primeros actos
const FISICO = ['Feeding Frenzy I', 'Brutality II', 'Rage I', 'Rapid Attacks I'], SUBE = {
  enjambre: ['Overabundance I', 'Brutality II', 'Rage I', 'Rapid Attacks I'],
  espiritus: ['Feeding Frenzy I', 'Rage I', 'Chaos Attunement', 'Fire Attunement', 'Elemental Armament II'], sabueso: ['Feeding Frenzy I', 'Chaos Attunement', 'Cold Attunement'], segador: ['Rage I', 'Feeding Frenzy I', 'Brutality II', 'Rapid Attacks I'], guardia: ['Multishot II', 'Feeding Frenzy I', 'Brutality II'],
  tirador: ['Feeding Frenzy I', 'Brutality II', 'Heavy Projectiles II', 'Rapid Attacks I'], piromano: ['Feeding Frenzy I', 'Immolate', 'Chaos Attunement', 'Fire Attunement', 'Elemental Armament II'], escarcha: ['Feeding Frenzy I', 'Controlled Destruction', 'Cold Attunement', 'Heavy Projectiles II'], tormenta: ['Shock', 'Controlled Destruction', 'Feeding Frenzy I'],
  arma: ['Rapid Attacks I', 'Brutality II', 'Rage I', 'Fire Attunement'], kelari: ['Bidding I', 'Brutality II', 'Supercritical', 'Chaos Attunement'], navira: ['Frost Nexus', 'Bidding I', 'Cold Attunement'], cangrejo: ['Last Gasp', 'Minion Mastery'], picada: ['Brutality II', 'Supercritical', 'Chaos Attunement', 'Fire Attunement'], artilleria: ['Brutality II', 'Bidding I', 'Heavy Projectiles II', 'Chaos Attunement']
};
const sube = t => SUBE[t] || FISICO;
// Furia III tiene hermanas menores: Furia II y Furia I. Se pone la mayor que ya caiga
const versiones = a => { const m = a.match(/^(.+) (I{1,3})$/); return m ? ['III', 'II', 'I'].slice(3 - m[2].length).map(r => m[1] + ' ' + r).filter(gema) : [a]; };
// Las primeras de la lista que ya puedes tener en ese tramo. De cada familia cabe una por habilidad. Las habilidades que van dentro de otra, como en el Recipiente de espíritu, no son asistencias: entran siempre
const elige = (lista, { grado, n, linaje }) => {
  const lleva = new Set(), r = []; for (const a of lista.flatMap(versiones)) { const g = gema(a), clave = g.tags.support ? g.gemFamily : a; if (r.length === n || lleva.has(clave) || (g.tags.lineage ? !linaje : g.tags.support && g.Tier > grado)) continue; lleva.add(clave); r.push(a); } return r;
};
// Asistencias de la tropa t en una etapa: en campaña, las de mientras subes; después, las de su lista
const engarces = (e, lista, t) => lista.length ? elige(e === 'campana' ? sube(t) : lista, DE_ETAPA[e]) : [];
/* El truco para jefes que vale para todos: el Estandarte de guerra, en manos de quien no es Guerrero ni Estratega. Todas las guías llevan una maza, así que se carga desde lejos con Explosión fundida.
   Un acierto a un único da 10 de gloria y Pasión de Daresso pide 50. Contamos cuatro aciertos cada diez segundos: con Duración prolongada II está siempre plantado. deja: las tropas a las que quita el hueco de gema */
const conEstandarte = (q, deja = []) => {
  const p = q.plan.filter(g => !deja.includes(g.t)), resto = g => g.n === 'resto';
  return { ...q, estandarte: { mas: 25, vel: 25, dura: 10, larga: 1.35, gloria: 4, pide: 50 }, plan: [...p.filter(g => !resto(g)), { t: 'estandarte', sop: ['Prolonged Duration II', "Daresso's Passion", 'Magnified Area II'] }, ...p.filter(resto)] };
};
/* Otro truco para jefes, desde un talismán en el segundo set de armas: Acometida señala a un enemigo durante 8 segundos, 10,8 con Duración prolongada. Recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %.
   SEÑAL: lo que contamos. Cada salto son uno o dos segundos sin el mazo ni el cetro, con menos niveles y con parte de la tropa fuera. Gasta un hueco de gema: quien los tiene llenos deja la primera tropa de su lista */
const SEÑAL = 36, conSeñal = (q, [deja] = []) => ({ ...q, plan: q.plan.filter(g => g.t !== deja), enemigo: { ...q.enemigo, jefe: { ...(q.enemigo || {}).jefe, señal: SEÑAL } } });
/* La última mejora: Chober Chaber a una mano, con Dedos de árbol, en lugar del Timbre. Los mismos niveles, 50 de Espíritu y hueco para otra Runa de liderazgo, con la que se electrocuta casi siempre.
   A una mano pide el triple de sus 100 de Inteligencia y gasta el sitio de unos guantes raros. En el equipo caben unos 170 con las mejores tiradas, y a casi todas las clases les harían falta más de 210.
   Por eso solo es la referencia del Mercenario, que cruza muchos nodos de atributo. Los Dedos de árbol perdonan la Fuerza y dan de 15 a 20 */
const conChober = q => {
  const { siempre = {}, ...resto } = q.enemigo || {}, x = mezcla(quita(q, ['Trenchtimbre']), { nivel: [{ de: 'Chober Chaber', n: 2 }], espiritu: [{ de: 'Chober Chaber', n: 50 }], extra: [{ ...LIDERAZGO, n: 10 }] });
  return { ...x, pide: { I: 300 }, da: { F: 17 }, ...(siempre.choque ? { enemigo: { ...resto, siempre: { ...siempre, choque: 19 } } } : {}) };
};
module.exports = { dosRaros, conEstandarte, conChober, conSeñal, SEÑAL, E, ETAPAS, TRAMOS, MALICIA, mezcla, quita, porEtapa, etapas, engarces, elige, sube };
