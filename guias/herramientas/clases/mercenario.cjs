// Las builds del Mercenario: qué calcula el simulador. Los textos están en textos/mercenario.cjs.
const { E, MALICIA, SEÑAL, conChober, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Empala el enjambre y cobran las granadas. Peso, y no Proyectiles pesados II, que daría un 1 % más: las granadas no vuelan más despacio y las asistencias rojas ganan con holgura, que es lo que pide Adornado con gemas */
const SOP = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Brutality II'], guardia: ['Multishot II', 'Feeding Frenzy II', 'Deliberation', 'Brutality II', 'Heft'],
  maraketh: ['Feeding Frenzy II', 'Chain III', 'Brutality II', 'Rapid Attacks II', 'Heft'],
  estandarte: ['Prolonged Duration II', "Daresso's Passion", 'Magnified Area II'], artilleria: ["Master's Will", 'Brutality II', 'Heft', 'Chaos Attunement', "Kurgal's Leash"], lobos: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'], acometida: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft']
};
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora: un Cetro de augurio excepcional con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. Al final, Chober Chaber con dos: su árbol cruza más de treinta nodos de atributo, y le llega. Contra jefes, además, Desesperación a mano.
   ofrenda: la variante que gasta algo de Espíritu en dos clérigos. arqueros: Tiradores maraketh en el sitio de los granaderos, desde los mapas. acometida: la que salta desde un talismán, con sus lobos */
const base = (e, { ofrenda, acometida }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor'])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, ...(e === 'campana' ? {} : { jefe: { desesperacion: 49, ...(acometida ? { señal: SEÑAL } : {}) } }) }
});
/* Lo que da cada ascendencia al ejército. En campaña hay cuatro puntos; en mapas, seis.
   gemita: Gemas implantadas, y desde mapas Taumaturgia avanzada, que da al espectro un 1 % de eficiencia de reserva por cada 1 % de calidad. Los tres nodos pequeños suman un 6 % de calidad al 20 % de la gema.
   estratega: daño, Espíritu y la escuadra de artillería. Desde mapas, el estandarte de guerra: 5 de gloria por segundo, 10 segundos y un 35 % más con Duración prolongada II. Pasión de Daresso, que es de linaje y pide nivel 65, lo deja en 50 de gloria: vuelve a estar listo antes de que se acabe. Al final, un cuarto del daño de Chober Chaber.
   cazador: nada de lo suyo llega a un esbirro */
const ASC = {
  gemita: e => ({ nivel: [{ de: 'Gemas implantadas', n: 2 }], efi: tarde(e, [{ de: 'Taumaturgia avanzada', n: 26, solo: 'muertos' }]) }),
  estratega: e => ({ inc: [{ de: 'nodo del Estratega', n: 20 }], pctEspiritu: [{ de: 'nodo del Estratega', n: 8 }], fuerza: [{ de: 'nodo del inicio', n: 11 }],
    ...(e === 'campana' ? {} : { estandarte: { mas: 25, vel: 25, dura: 10, larga: 1.35, gloria: 5, pide: 50 } }), arma: e === 'final' ? [{ de: 'Mira cómo lo hago', n: 44 }] : [] }),
  cazador: () => ({})
};
const CALIDAD = porEtapa(1.24 / 1.2, 1.26 / 1.2, 1.26 / 1.2), g = (e, t, x) => ({ t, ...x, sop: engarces(e, SOP[t], t) });
// El estandarte y el enjambre son efectos persistentes: con Un buen plan reservan la mitad
const plan = (e, { asc, lobos, ofrenda, arqueros, acometida }) => [g(e, 'enjambre', asc === 'estratega' ? { reserva: .5 } : {}), ...(asc === 'estratega' ? [g(e, 'artilleria', { usaOrdenes: 1 }), ...(e === 'campana' ? [] : [g(e, 'estandarte', { reserva: .5 })])] : []), ...(lobos ? [g(e, 'lobos')] : []), ...(acometida ? [g(e, 'acometida', { sin: ['Trenchtimbre', 'Chober Chaber', 'cetro'] })] : []), ...(ofrenda ? [{ t: 'clerigo', n: 2, sop: [] }] : []),
  g(e, arqueros && e !== 'campana' ? 'maraketh' : 'guardia', { n: 'resto', ...(asc === 'gemita' ? { factor: CALIDAD(e) } : {}) })];
// mandos: una orden cada diez segundos, menos lo que ahorra la recuperación. tipos: el enjambre, los granaderos y la artillería, para la pasiva A tus órdenes
const PERFIL = { gemita: {}, estratega: { mandos: .15, tipos: 3 }, cazador: {} }, VARIANTES = { lobos: { lobos: 1 }, ofrenda: { ofrenda: 1 }, acometida: { acometida: 1 } }, ARQUEROS = { arqueros: { arqueros: 1 } };
const build = o => ({ clase: 'Mercenary', cambio: { nivel: 38, puntos: 49, deCero: 1 }, o, con: x => build({ ...o, ...x }), perfil: PERFIL[o.asc], arbol: o.asc === 'cazador' ? 'mercenario-arbol-cazador' : 'mercenario-arbol', equipo: etapa(e => ({ ...dosRaros(e, mezcla((e === 'final' ? conChober : q => q)(base(e, o)), ASC[o.asc](e)), { agarre: 1, sinCritico: 1 }), plan: plan(e, o) })) });
module.exports = {
  SOP, build, builds: { 'mercenario-cohorte': build({ asc: 'gemita', variantes: { ...VARIANTES, ...ARQUEROS } }), 'mercenario-arqueros': build({ asc: 'gemita', arqueros: 1, variantes: { ...VARIANTES, granaderos: { arqueros: 0 } } }), 'mercenario-compania': build({ asc: 'estratega', variantes: VARIANTES }) },
  // El mismo ejército con la otra ascendencia: solo sirve para buscar su árbol y comparar
  otras: { 'granaderos-cazador': build({ asc: 'cazador' }) },
  conOtra: (id, asc) => [build({ asc, arqueros: id === 'mercenario-arqueros' ? 1 : 0 })]
};
