// Las builds de la Bruja: qué calcula el simulador. Los textos están en textos/bruja.cjs.
const { E, MALICIA, etapas, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias de cada tropa desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Cada una pide 5 de su atributo y se suman todas. Una Bruja va sobrada de Inteligencia y justa de lo demás, así que una roja o una verde tiene que rendir medio punto de daño más que la azul que quita.
   El enjambre toca a todo lo que se acerca y nadie puede apuntarle: rompe la armadura, envenena y remata, y los demás escuadrones cobran por ello */
const SOP = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Overabundance I', 'Minion Mastery'],
  tormenta: ['Overamplification', 'Shock', 'Muster', 'Feeding Frenzy II', 'Controlled Destruction'],
  segador: ['Rage III', 'Muster', 'Feeding Frenzy II', 'Minion Mastery', 'Chaos Attunement'],
  bruto: ['Muster', 'Feeding Frenzy II', 'Minion Mastery', 'Chaos Attunement', 'Cold Attunement'],
  // Con Encadenamiento III cada flecha salta a dos más. Brutalidad II en su sitio da un 7 % más contra uno solo, y un tercio menos contra grupos: ver SUELTOS
  tirador: ['Muster', 'Feeding Frenzy II', 'Impale', 'Chain III', 'Heft'],
  piromano: ['Muster', 'Feeding Frenzy II', 'Elemental Focus', 'Fire Attunement', 'Multishot II'],
  escarcha: ['Muster', 'Feeding Frenzy II', 'Cold Attunement', 'Heavy Projectiles II', 'Controlled Destruction'],
  guardia: ['Multishot II', 'Muster', 'Feeding Frenzy II', 'Chaos Attunement', 'Minion Mastery'],
  osamenta: ['Muster', 'Feeding Frenzy II', 'Rage III', 'Impale', 'Minion Mastery'],
  sabueso: ['Feeding Frenzy II', 'Minion Mastery', 'Chaos Attunement', 'Last Gasp', 'Elemental Army'],
  eterno: ['Muster', 'Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II'],
  // Los dos guerreros que regala el cetro están para recibir golpes y para las ofrendas. Su daño no cuenta
  guerrero: [], clerigo: [], blasfemia: []
};
// La tropa que da nombre a la build se lleva los atributos: ahí sí compensan las rojas y las verdes
const GRUESO = {
  guardia: ['Multishot II', 'Muster', 'Feeding Frenzy II', 'Impale', 'Deliberation'], bruto: ['Muster', 'Feeding Frenzy II', 'Impale', 'Rage III', 'Brutality II'], segador: ['Rage III', 'Muster', 'Feeding Frenzy II', 'Immolate', 'Minion Mastery']
};
// Con un sabueso cerca el enemigo está siempre ardiendo, así que Inmolar rinde más que lo que sustituye
const ARDE = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Immolate', 'Overabundance I'],
  piromano: ['Muster', 'Feeding Frenzy II', 'Immolate', 'Elemental Focus', 'Multishot II']
};
const FILA = ['Muster', 'Feeding Frenzy II', 'Rage III', 'Impale', 'Minion Mastery']; // guerreros que sí pelean
const CALAVERAS = ['Muster', 'Feeding Frenzy II', 'Rage III', 'Immolate', 'Elemental Focus'];
// Frost Thunder: todo hielo y rayo, y contra grupos. Encadenamiento III hace que cada esquirla de hielo salte a dos más, y con Armadura frágil la armadura que rompe el enjambre cuenta también para el hielo
const HIELO_Y_RAYO = {
  escarcha: ['Muster', 'Feeding Frenzy II', 'Cold Attunement', 'Chain III', 'Heavy Projectiles II'], tormenta: ['Muster', 'Feeding Frenzy II', 'Overamplification', 'Shock', 'Lightning Attunement'],
  enjambre: ['Culling Strike II', 'Brittle Armour', 'Rage III', 'Overabundance I', "Uruk's Smelting"], sabueso: ['Feeding Frenzy II', 'Lightning Attunement', 'Minion Mastery', 'Last Gasp', 'Elemental Army'],
  bruto: ['Muster', 'Feeding Frenzy II', 'Cold Attunement', 'Minion Mastery', 'Chaos Attunement'], fanatico: ['Muster', 'Feeding Frenzy II', 'Wildshards II', 'Pierce III', 'Lightning Attunement']
};
// Los que acompañan a casi todos: el clérigo cura y revive, el mago electrocuta, el bruto intimida y Exhumar saca constructos de los caídos
const NUCLEO = ['clerigo', 'tormenta', 'bruto', 'osamenta'], CORTEJO = ['clerigo', ['tormenta', 2], 'osamenta', 'eterno'];
const HUECOS = 9; // de gemas de habilidad. No gastan hueco los guerreros del cetro ni lo que da la ascendencia
const DE_BALDE = new Set(['guerrero', 'sabueso']);
/* Los zombis se levantan con la Mano de lágrimas negras, que va en el segundo set de armas con otro Timbre. Luego se vuelve al primero, con el cetro bueno.
   No sabemos si entonces suben de nivel. Contamos que no: se quedan sin los que da el cetro que lleves. Que siguen vivos al cambiar lo hace pensar quien lo juega: ver la bitácora, 27-12-2026 */
/* Lo que da cada ascendencia al ejército. infernal: Magus, un sabueso, Carne alterada y Voluntad de Beidat. Es la que más daño da.
   jauria: Magus, tres sabuesos y Carne alterada, sin reservar vida. pactos: Magus, Carne alterada, Voluntad y Mano de Beidat, sin sabuesos. liche: Conducto, Corazón, Forma sin alma y Filacteria */
// El Magus demonio lanza lo que le engarces: un hechizo de fuego para sacar calaveras, Debilidad elemental y Bomba de escarcha, que expone. Andando contamos que la maldición está puesta el 70 % del tiempo
const MAGUS = e => e === 'campana' ? {} : { enemigo: { siempre: { debilidad: 41, expuesto: 1 }, jefe: { debilidad: 59 } } };
const ASC = {
  infernal: e => ({ ...MAGUS(e), espiritu: [{ de: 'Voluntad de Beidat', n: porEtapa(0, 72, 80)(e) }], inc: [{ de: 'ascendencia', n: 15 }], vida: [{ de: 'ascendencia', n: 12 }] }),
  pactos: e => ({ ...MAGUS(e), espiritu: [{ de: 'Voluntad de Beidat', n: porEtapa(0, 72, 80)(e) }], inc: [{ de: 'ascendencia', n: 15 }] }),
  jauria: e => ({ ...MAGUS(e), inc: [{ de: 'ascendencia', n: 15 }], vida: [{ de: 'ascendencia', n: 12 }] }),
  liche: e => ({ extra: [{ de: 'Poder profano', n: porEtapa(30, 40, 48)(e) }], ...(e === 'final' ? { inc: [{ de: 'Filacteria cristalina', n: 20 }], vel: [{ de: 'Filacteria cristalina', n: 6 }] } : {}) }),
  // Susurros de la carne deja sin un 15 % de vida a quien maldigas. Dominar no se cuenta: depende de lo que mates
  sangre: () => ({ inc: [{ de: 'ascendencia', n: 15 }], enemigo: { siempre: { susurros: 15 } } })
};
const SABUESOS = { infernal: () => 1, jauria: porEtapa(1, 3, 3) }, conMagus = asc => asc !== 'liche' && asc !== 'sangre';
/* asc: ascendencia. grueso: la tropa que se lleva el Espíritu que sobra. con: acompañantes; mapas: los que caben en mapas. En campaña, antes: la tropa que hace de grueso hasta que llega la buena.
   augurio: la variante que al final cambia el Cetro traqueteante por el de augurio, que da Malicia, y se queda sin los dos guerreros. No es para quien los lleva de tropa ni para la Mano de lágrimas negras
   Cada acompañante es una tropa, o [tropa, cuántas, asistencias]
   suben: si los zombis cogen los niveles del cetro al volver a él. propias: las asistencias que esta build cambia. calaveras: si el Magus lanza fuego para sacarlas. electrocutado: qué parte del tiempo, cuando hay más de un Mago de tormentas */
const ejercito = ({ asc, grueso, con, mapas = con, antes = grueso, campana = ['tormenta', 'osamenta'], mano, augurio, suben, propias = {}, calaveras = true }) => e => {
  const sopDe = t => propias[t] || (t === grueso && GRUESO[t]) || (SABUESOS[asc] && ARDE[t]) || SOP[t], lista = e === 'campana' ? campana : e === 'mapas' ? mapas : con;
  const tropa = x => { const [t, n = 1, s] = [].concat(x); return t.startsWith('blasfemia:') ? { t: 'blasfemia', maldice: t.split(':')[1] } : { t, ...(t === 'osamenta' ? {} : { n }), ...(t === 'eterno' && !suben ? { sin: ['cetro'] } : {}), sop: engarces(e, s || sopDe(t), t) }; };
  const ultimo = e === 'campana' ? antes : grueso, plan = [{ t: 'enjambre', sop: engarces(e, sopDe('enjambre'), 'enjambre') }, ...(conMagus(asc) && calaveras ? [{ t: 'espiritus', sop: engarces(e, SABUESOS[asc] ? CALAVERAS : CALAVERAS.with(3, 'Fire Attunement'), 'espiritus') }] : []), ...(SABUESOS[asc] ? [{ t: 'sabueso', uds: SABUESOS[asc](e), sop: engarces(e, sopDe('sabueso'), 'sabueso') }] : []), ...(ultimo === 'guerrero' || (augurio && e === 'final') || lista.some(x => [].concat(x)[0] === 'guerrero') ? [] : [{ t: 'guerrero', n: 2, sop: [] }]), ...lista.map(tropa), { t: ultimo, n: 'resto', sop: engarces(e, ultimo === 'guerrero' ? FILA : sopDe(ultimo), ultimo) }];
  const gemas = plan.filter(g => !DE_BALDE.has(g.t)).length + 1 + (mano && e !== 'campana' ? 1 : 0); if (gemas > HUECOS) throw Error(`${grueso}: ${gemas} gemas y solo hay ${HUECOS} huecos`);
  return plan;
};
const MALDICION = { desesperacion: 49, debilidad: 59 };
// arbol: las builds que comparten recorrido de pasivas. Así se cambia de ejército cambiando gemas, sin rehacer el personaje
// deja: las dos gemas que cuesta menos quitar para llevar el estandarte y el golpe que lo carga
// variantes: lo que las guías comparan. zombis: el mismo ejército con los de la Mano, en el sitio de su comodín. guardias: con cuatro Guardias sueltas en lugar de una
const SUELTOS = { sueltos: { propias: { tirador: SOP.tirador.with(3, 'Brutality II') } } }, ZOMBIS = { zombis: { con: [...NUCLEO, 'eterno'] } }, CUATRO = ['guardia', 4], AUGURIO = { variantes: { augurio: { augurio: 1 }, ...ZOMBIS } }, CON_GUARDIA = { con: [...NUCLEO, 'guardia'], mapas: [...NUCLEO, 'guardia'], variantes: { ...AUGURIO.variantes, guardias: { con: [...NUCLEO, CUATRO] } } };
// Las granadas tardan un segundo y medio en estallar. Dos Magos de escarcha, en el sitio del Desgarrador suelto y de una Guardia, llenan ese hueco
const ESCARCHA = ['escarcha', 2, HIELO_Y_RAYO.escarcha], CUATRO_DE_HIELO = ESCARCHA.with(1, 4), CORO = ['clerigo', 'tormenta', 'osamenta'], SIN_BRUTO = ['clerigo', 'tormenta', 'osamenta', 'eterno', ESCARCHA], GUARDIAS = { variantes: { ...AUGURIO.variantes, escarcha: { con: [...NUCLEO, ESCARCHA], mapas: [...NUCLEO, ESCARCHA] } } };
const build = o => ({ clase: 'Witch', o, con: x => build({ ...o, ...x }), arbol: conMagus(o.asc) ? 'bruja-arbol-infernalista' : 'bruja-arbol-liche', deja: o.deja || ['clerigo', o.grueso === 'bruto' ? 'segador' : 'bruto'], perfil: {}, equipo: etapas('muertos', e => { const a = ASC[o.asc](e), n = a.enemigo || {}, critico = o.augurio && e === 'final' ? { critico: MALICIA.final } : {}; return { ...a, ...(o.electrocutado ? { electrocutado: o.electrocutado(e) } : {}), enemigo: { ...n, siempre: { ...n.siempre, ...critico }, ...(o.mano && e !== 'campana' ? { jefe: { [o.mano]: MALDICION[o.mano] } } : {}) } }; }, ejercito(o)) });
// El mismo ejército con otra ascendencia. Sin el Magus, el hueco de las calaveras pasa a una maldición: lanzada a mano o como aura de Blasfemia. Devuelve las opciones, y se queda la mejor
const conOtra = (id, asc) => { const { mano, ...o } = module.exports.builds[id].o; return conMagus(asc) ? [build({ ...o, asc })] : ['desesperacion', 'debilidad'].flatMap(m => [build({ ...o, asc, mano: m }), build({ ...o, asc, con: ['blasfemia:' + m, ...o.con] })]); };
module.exports = {
  SOP, ARDE, FILA, NUCLEO, HUECOS, DE_BALDE, ASC, build, conOtra,
  builds: {
    'bruja-tormenta': build({ ...GUARDIAS, asc: 'infernal', grueso: 'guardia', con: [...NUCLEO, 'segador'], mapas: NUCLEO }),
    'bruja-liche': build({ asc: 'liche', grueso: 'guardia', con: [...NUCLEO, 'eterno'], mapas: [...NUCLEO, 'eterno'], campana: ['tormenta', 'osamenta', 'eterno'], mano: 'desesperacion', variantes: { augurio: { augurio: 1 }, suben: { suben: 1 }, escarcha: { con: SIN_BRUTO, mapas: SIN_BRUTO }, solas: { con: [...NUCLEO, 'segador'], mapas: NUCLEO } } }),
    // Alrededor de un jefe no caben todos los Guerreros: doce delante y el resto del Espíritu, en arqueros
    'bruja-guerreros': build({ asc: 'infernal', grueso: 'tirador', con: [...NUCLEO, 'guardia', ['guerrero', 12, FILA]], mapas: [...NUCLEO, 'guardia', ['guerrero', 9, FILA]], antes: 'guerrero', variantes: { ...SUELTOS, guardias: { con: [...NUCLEO, CUATRO, ['guerrero', 12, FILA]] }, solos: { grueso: 'guerrero', con: [...NUCLEO, 'segador', 'guardia'] }, zombis: { con: [...NUCLEO, 'eterno', ['guerrero', 12, FILA]] } } }),
    // Magos de fuego y de hielo detrás de una fila de Guerreros. Sin ella, los mismos magos rinden menos. Dos Guardias en el hueco del Bruto suben el daño y dejan menos tiempo a los grupos
    'bruja-magos': build({ asc: 'infernal', grueso: 'piromano', deja: ['clerigo', 'guardia'], con: [...CORO, ['guardia', 2], CUATRO_DE_HIELO, ['guerrero', 10, FILA]], mapas: [...CORO, ['guardia', 2], ESCARCHA, ['guerrero', 7, FILA]], variantes: { solos: { con: [...CORO, ['guardia', 2], CUATRO_DE_HIELO] }, zombis: { con: [...CORO, 'eterno', CUATRO_DE_HIELO, ['guerrero', 10, FILA]] } } }),
    // La que pidió Ghenwy: magos de hielo y de tormenta, el Magus con Cometa y un sabueso. Contra uno solo pega menos que las demás; contra un grupo, es la que menos deja que te peguen
    'bruja-frost-thunder': build({ asc: 'infernal', grueso: 'escarcha', propias: HIELO_Y_RAYO, calaveras: false, electrocutado: porEtapa(.8, .75, .91), campana: [['tormenta', 2], 'osamenta'], con: ['clerigo', 'bruto', 'osamenta', 'fanatico', ['tormenta', 2]], mapas: ['clerigo', 'osamenta', 'fanatico', ['tormenta', 2]], variantes: { calaveras: { calaveras: true }, zombis: { con: ['clerigo', 'bruto', 'osamenta', 'fanatico', 'eterno', ['tormenta', 2]] } } }),
    'bruja-brutos': build({ variantes: { ...AUGURIO.variantes, guardias: { con: ['clerigo', 'tormenta', 'osamenta', 'segador', CUATRO] }, zombis: { con: ['clerigo', 'tormenta', 'osamenta', 'guardia', 'eterno'] } }, asc: 'infernal', grueso: 'bruto', con: ['clerigo', 'tormenta', 'osamenta', 'segador', 'guardia'], mapas: ['clerigo', 'tormenta', 'osamenta', 'guardia'], antes: 'segador' }),
    'bruja-desgarradores': build({ ...CON_GUARDIA, asc: 'infernal', grueso: 'segador' }),
    'bruja-tiradores': build({ ...CON_GUARDIA, asc: 'infernal', grueso: 'tirador', variantes: { ...CON_GUARDIA.variantes, ...SUELTOS } }),
    'bruja-fuego': build({ ...CON_GUARDIA, asc: 'infernal', grueso: 'piromano' }),
    // Zombis que no gastan Espíritu ni caducan, y Guardias con todo el que sobra: lo que más pega a un jefe
    'bruja-zombis': build({ asc: 'infernal', grueso: 'guardia', con: [...NUCLEO, 'eterno'], mapas: [...NUCLEO, 'eterno'], campana: ['tormenta', 'osamenta', 'eterno'], variantes: { augurio: { augurio: 1 }, suben: { suben: 1 } } }),
    // La mixta: los magos congelan al grupo, las granadas lo rematan y los zombis tumban a los grandes. Con el mismo personaje, todo el Espíritu a los magos es la de mapas, y todo a las Guardias, la de jefes
    'bruja-cortejo': build({ asc: 'infernal', grueso: 'guardia', propias: HIELO_Y_RAYO, electrocutado: porEtapa(.55, .75, .91), deja: ['clerigo', 'espiritus'], campana: ['tormenta', 'osamenta', 'eterno'], con: [...CORTEJO, ['escarcha', 8]], mapas: [...CORTEJO, ['escarcha', 6]], variantes: { augurio: { augurio: 1 }, suben: { suben: 1 }, mapas: { grueso: 'escarcha', con: CORTEJO, mapas: CORTEJO }, jefes: { con: CORTEJO, mapas: CORTEJO } } })
  }
};
