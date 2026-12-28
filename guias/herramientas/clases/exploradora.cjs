// Las builds de la Exploradora: qué calcula el simulador. Los textos están en textos/exploradora.cjs.
const { E, MALICIA, SEÑAL, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs. En una horda sobran golpes que empalan y faltan golpes que cobren: empalan el enjambre y los lobos, y cobran las hormigas. El enjambre no se separa de su presa, así que Área concentrada no le hace fallar */
const HORDA = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'];
const SOP = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Concentrated Area'], lobos: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'],
  hormiga: HORDA, picadora: HORDA, acometida: HORDA, maraketh: ['Feeding Frenzy II', 'Chain III', 'Brutality II', 'Heft', 'Rapid Attacks II']
};
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos: un Cetro de augurio excepcional, con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. La electrocución sale con la misma cuenta que en el Druida. Contra jefes, la señal de Acometida, que va en el segundo set de armas, como en el Druida: ver allí sus niveles. Desesperación daría un 1 % más: no merece otra gema.
   ofrenda: la variante que gasta algo de Espíritu en dos clérigos. solos: la que no lleva Acometida. arqueros: la guardia de Asala, desde los mapas. La Manada de lobos se queda en casa: por lo que cuesta caben dos arqueros más */
const base = (e, { ofrenda, solos }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor'])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, jefe: solos ? {} : { señal: SEÑAL } }, ...(solos ? {} : { cuerpo: [{ de: 'talismán', n: porEtapa(2, 4, 5)(e) }, ...tarde(e, [{ de: 'guantes', n: porEtapa(0, 1, 2)(e) }])] })
});
const g = (e, t, x) => ({ t, ...x, sop: engarces(e, SOP[t], t) });
const plan = (e, { ofrenda, solos, arqueros }) => [g(e, 'enjambre'), ...(arqueros && e !== 'campana' ? [] : [g(e, 'lobos')]), ...(solos ? [] : [g(e, 'acometida', { sin: ['Trenchtimbre', 'cetro'] })]), ...(ofrenda ? [{ t: 'clerigo', n: 2, sop: [] }] : []), g(e, e === 'campana' ? 'hormiga' : arqueros ? 'maraketh' : 'picadora', { n: 'resto' })];
/* rastreadora: Buscador de caminos deja empezar también por el inicio de la Hechicera y da cuatro puntos; con los dos nodos pequeños son seis, y los seis se tienen ya en campaña. tiradora: ninguno de sus notables llega a los esbirros */
const ASC = { rastreadora: { op: { raices: ['Sorceress'] }, N1: 66, N2: 116, arbol: 'exploradora-arbol' }, guerrero: { op: { raices: ['Warrior'] }, N1: 66, N2: 116, arbol: 'exploradora-arbol-guerrero' }, tiradora: { arbol: 'exploradora-arbol-tiradora' } };
const build = o => ({ clase: 'Ranger', cambio: { deCero: 1 }, o, con: x => build({ ...o, ...x }), perfil: {}, ...ASC[o.asc], equipo: etapa(e => ({ ...dosRaros(e, base(e, o), o), plan: plan(e, o) })) });
const VARIANTES = { ofrenda: { ofrenda: 1 }, solos: { solos: 1 }, agarre: { agarre: 1 } };
// hormigas: el mismo personaje con la otra gema de espectro
const con = asc => ({ 'exploradora-marabunta': build({ asc, variantes: { ...VARIANTES, arqueros: { arqueros: 1 } } }), 'exploradora-asala': build({ asc, arqueros: 1, variantes: { ...VARIANTES, hormigas: { arqueros: 0 } } }) });
module.exports = {
  SOP, build, builds: con('rastreadora'),
  // Los mismos ejércitos con el otro camino y con la otra ascendencia: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(['guerrero', 'tiradora'].flatMap(asc => Object.entries(con(asc)).map(([id, b]) => [`${id}-${asc}`, b]))),
  conOtra: (id, asc) => [con(asc)[id]]
};
