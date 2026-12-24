// Las builds de la Bruja: qué calcula el simulador. Los textos están en textos/bruja.cjs.
const { etapas, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias de cada tropa, de más a menos importantes, porque en campaña solo caben tres y en mapas, cuatro.
   El enjambre toca a todo lo que se acerca y nadie puede apuntarle: rompe la armadura, envenena y remata, y los demás escuadrones cobran por ello */
const SOP = {
  enjambre: ['Rage III', 'Culling Strike II', 'Brutality II', "Uruk's Smelting", 'Excision'],
  espiritus: ['Feeding Frenzy II', 'Muster', 'Rage III', 'Fire Attunement', 'Elemental Armament II'],
  tormenta: ['Overamplification', 'Feeding Frenzy II', 'Muster', 'Controlled Destruction', 'Elemental Penetration'],
  segador: ['Feeding Frenzy II', 'Muster', 'Rage III', 'Impale', 'Brutality II'],
  bruto: ['Feeding Frenzy II', 'Muster', 'Impale', 'Rage III', 'Brutality II'],
  tirador: ['Feeding Frenzy II', 'Muster', 'Impale', 'Brutality II', 'Heft'],
  piromano: ['Feeding Frenzy II', 'Muster', 'Fire Attunement', 'Elemental Armament II', 'Heavy Projectiles II'],
  escarcha: ['Feeding Frenzy II', 'Muster', 'Controlled Destruction', 'Cold Attunement', 'Heavy Projectiles II'],
  guardia: ['Multishot II', 'Feeding Frenzy II', 'Muster', 'Impale', 'Deliberation'],
  osamenta: ['Feeding Frenzy II', 'Muster', 'Rage III', 'Impale', 'Brutality II'],
  sabueso: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'],
  eterno: ['Feeding Frenzy II', 'Muster', 'Rage III', 'Impale', 'Brutality II'],
  // Los dos guerreros que regala el cetro están para recibir golpes y para las ofrendas. Su daño no cuenta
  guerrero: [], clerigo: [], blasfemia: []
};
// Con un sabueso cerca el enemigo está siempre ardiendo, así que Inmolar rinde más que lo que sustituye
const ARDE = {
  enjambre: ['Rage III', 'Culling Strike II', 'Immolate', "Uruk's Smelting", 'Excision'],
  espiritus: ['Feeding Frenzy II', 'Muster', 'Rage III', 'Immolate', 'Elemental Armament II'],
  piromano: ['Feeding Frenzy II', 'Muster', 'Immolate', 'Elemental Armament II', 'Fire Attunement']
};
const FILA = ['Feeding Frenzy II', 'Muster', 'Impale', 'Rage III', 'Brutality II']; // guerreros que sí pelean
// Los que acompañan a casi todos: el clérigo cura y revive, el mago electrocuta, el bruto intimida y Exhumar saca constructos de los caídos
const NUCLEO = ['clerigo', 'tormenta', 'bruto', 'osamenta'];
const HUECOS = 9; // de gemas de habilidad. No gastan hueco los guerreros del cetro ni lo que da la ascendencia
const DE_BALDE = new Set(['guerrero', 'sabueso']);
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
   Cada acompañante es una tropa, o [tropa, cuántas, asistencias] */
const ejercito = ({ asc, grueso, con, mapas = con, antes = grueso, campana = ['osamenta'], mano }) => e => {
  const sopDe = t => (SABUESOS[asc] && ARDE[t]) || SOP[t], lista = e === 'campana' ? campana : e === 'mapas' ? mapas : con;
  const tropa = x => { const [t, n = 1, s] = [].concat(x); return t.startsWith('blasfemia:') ? { t: 'blasfemia', maldice: t.split(':')[1] } : { t, ...(t === 'osamenta' ? {} : { n }), sop: engarces(e, s || sopDe(t)) }; };
  const ultimo = e === 'campana' ? antes : grueso, plan = [{ t: 'enjambre', sop: engarces(e, sopDe('enjambre')) }, ...(conMagus(asc) ? [{ t: 'espiritus', sop: engarces(e, sopDe('espiritus')) }] : []), ...(SABUESOS[asc] ? [{ t: 'sabueso', uds: SABUESOS[asc](e), sop: engarces(e, SOP.sabueso) }] : []), ...(ultimo === 'guerrero' || lista.some(x => [].concat(x)[0] === 'guerrero') ? [] : [{ t: 'guerrero', n: 2, sop: [] }]), ...lista.map(tropa), { t: ultimo, n: 'resto', sop: engarces(e, ultimo === 'guerrero' ? FILA : sopDe(ultimo)) }];
  const gemas = plan.filter(g => !DE_BALDE.has(g.t)).length + 1 + (mano && e !== 'campana' ? 1 : 0); if (gemas > HUECOS) throw Error(`${grueso}: ${gemas} gemas y solo hay ${HUECOS} huecos`);
  return plan;
};
const MALDICION = { desesperacion: 49, debilidad: 59 };
// arbol: las builds que comparten recorrido de pasivas. Así se cambia de ejército cambiando gemas, sin rehacer el personaje
// cambia: { sin: piezas del equipo de referencia que esta build no lleva, con: lo que da lo que lleva en su lugar }
const conEquipo = (eq, x) => x ? Object.fromEntries(Object.entries(eq).map(([e, q]) => [e, mezcla(quita(q, x.sin), x.con)])) : eq;
const build = o => ({ clase: 'Witch', o, con: x => build({ ...o, ...x }), arbol: conMagus(o.asc) ? 'bruja-arbol-infernalista' : 'bruja-arbol-liche', perfil: {}, equipo: conEquipo(etapas('muertos', e => { const a = ASC[o.asc](e); return o.mano && e !== 'campana' ? { ...a, enemigo: { ...a.enemigo, jefe: { [o.mano]: MALDICION[o.mano] } } } : a; }, ejercito(o)), o.cambia) });
// El mismo ejército con otra ascendencia. Sin el Magus, el hueco de las calaveras pasa a una maldición: lanzada a mano o como aura de Blasfemia. Devuelve las opciones, y se queda la mejor
const conOtra = (id, asc) => { const { mano, ...o } = module.exports.builds[id].o; return conMagus(asc) ? [build({ ...o, asc })] : ['desesperacion', 'debilidad'].flatMap(m => [build({ ...o, asc, mano: m }), build({ ...o, asc, con: ['blasfemia:' + m, ...o.con] })]); };
module.exports = {
  SOP, ARDE, FILA, NUCLEO, HUECOS, DE_BALDE, ASC, build, conOtra,
  builds: {
    'bruja-tormenta': build({ asc: 'infernal', grueso: 'guardia', con: [...NUCLEO, 'segador'], mapas: NUCLEO }),
    'bruja-liche': build({ asc: 'liche', grueso: 'guardia', con: [...NUCLEO, 'segador'], mapas: NUCLEO, mano: 'desesperacion' }),
    // Alrededor de un jefe no caben todos los Guerreros: doce delante y el resto del Espíritu, en arqueros
    'bruja-guerreros': build({ asc: 'infernal', grueso: 'tirador', con: [...NUCLEO, 'guardia', ['guerrero', 12, FILA]], mapas: [...NUCLEO, ['guerrero', 9, FILA]], antes: 'guerrero', variantes: { solos: { grueso: 'guerrero', con: [...NUCLEO, 'segador', 'guardia'] } } }),
    // Magos de fuego y de hielo detrás de una fila de Guerreros. Sin ella, los mismos magos rinden menos
    'bruja-magos': build({ asc: 'infernal', grueso: 'piromano', con: [...NUCLEO, ['escarcha', 3], ['guerrero', 10, FILA]], mapas: [...NUCLEO, ['escarcha', 2], ['guerrero', 7, FILA]], variantes: { solos: { con: [...NUCLEO, ['escarcha', 4]] } } }),
    'bruja-brutos': build({ asc: 'infernal', grueso: 'bruto', con: ['clerigo', 'tormenta', 'osamenta', 'segador', 'guardia'], mapas: ['clerigo', 'tormenta', 'osamenta', 'guardia'], antes: 'segador' }),
    'bruja-desgarradores': build({ asc: 'infernal', grueso: 'segador', con: [...NUCLEO, 'guardia'], mapas: NUCLEO }),
    'bruja-tiradores': build({ asc: 'infernal', grueso: 'tirador', con: [...NUCLEO, 'guardia'], mapas: NUCLEO }),
    'bruja-fuego': build({ asc: 'infernal', grueso: 'piromano', con: [...NUCLEO, 'guardia'], mapas: NUCLEO }),
    // Dos únicos baratos en lugar del cetro y el cinturón raros: zombis que no gastan Espíritu, no caducan y no mueren. Sin caídos propios, Exhumar no rinde
    'bruja-zombis': build({ asc: 'infernal', grueso: 'guardia', con: ['clerigo', 'tormenta', 'bruto', 'segador', 'eterno'], mapas: ['clerigo', 'tormenta', 'bruto', 'eterno'], campana: ['eterno'], cambia: { sin: ['cetro', 'cinturón'], con: { arma: [{ de: 'Mano de lágrimas negras', n: 11 }], vida: [{ de: 'Umbilicus Immortalis', n: 25 }] } } })
  }
};
