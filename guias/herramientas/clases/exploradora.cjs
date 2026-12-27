// La build de la Exploradora: qué calcula el simulador. Los textos están en textos/exploradora.cjs.
const { E, MALICIA, SEÑAL, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs. En una horda sobran golpes que empalan y faltan golpes que cobren: empalan el enjambre y los lobos, y cobran las hormigas. El enjambre no se separa de su presa, así que Área concentrada no le hace fallar */
const HORDA = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'];
const SOP = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Concentrated Area'], lobos: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'],
  hormiga: HORDA, picadora: HORDA, acometida: HORDA, arquera: ['Feeding Frenzy II', 'Pierce III', 'Brutality II', 'Rapid Attacks II', 'Heavy Projectiles II']
};
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos: un Cetro de augurio excepcional, con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. La electrocución sale con la misma cuenta que en el Druida. Contra jefes, la señal de Acometida, que va en el segundo set de armas, como en el Druida: ver allí sus niveles. Desesperación daría un 1 % más: no merece otra gema.
   Al final, los dos anillos son raros del Génesis con daño y velocidad, uno con probabilidad de crítico y otro con daño crítico. agarre: la variante con el Anillo del agarre eterno en el sitio del primero, que es barata, pero también hace pegar más a los enemigos cercanos.
   ofrenda: la variante que gasta algo de Espíritu en dos guerreros. solos: la que no lleva Acometida. arqueras: Arqueras cultistas en lugar de las hormigas, desde los mapas */
const ANILLOS = (n, agarre) => ['anillo de crítico', 'anillo'].slice(agarre ? 1 : 0).map(de => ({ de, n }));
const base = (e, { ofrenda, solos, agarre }) => mezcla(quita(E.muertos[e], [...(agarre ? [] : ['Evergrasping Ring']), 'anillo', 'ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor'])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }, ...(e === 'final' ? ANILLOS(30, agarre) : [])]),
  ...(e === 'final' ? { vel: ANILLOS(9, agarre), crit: agarre ? [] : [{ de: 'anillo de crítico', n: 40 }], danoCrit: [{ de: 'anillo', n: 28 }] } : {}),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, jefe: solos ? {} : { señal: SEÑAL } }, ...(solos ? {} : { cuerpo: [{ de: 'talismán', n: porEtapa(2, 4, 5)(e) }, ...tarde(e, [{ de: 'guantes', n: porEtapa(0, 1, 2)(e) }])] })
});
const g = (e, t, x) => ({ t, ...x, sop: engarces(e, SOP[t], t) });
const plan = (e, { ofrenda, solos, arqueras }) => [g(e, 'enjambre'), g(e, 'lobos'), ...(solos ? [] : [g(e, 'acometida', { sin: ['Trenchtimbre', 'cetro'] })]), ...(ofrenda ? [{ t: 'guerrero', n: 2, pagados: 1, sop: [] }] : []), g(e, e === 'campana' ? 'hormiga' : arqueras ? 'arquera' : 'picadora', { n: 'resto' })];
/* rastreadora: Buscador de caminos deja empezar también por el inicio de la Hechicera y da cuatro puntos; con los dos nodos pequeños son seis, y los seis se tienen ya en campaña. tiradora: ninguno de sus notables llega a los esbirros */
const ASC = { rastreadora: { op: { raices: ['Sorceress'] }, N1: 66, N2: 116, arbol: 'exploradora-arbol' }, guerrero: { op: { raices: ['Warrior'] }, N1: 66, N2: 116, arbol: 'exploradora-arbol-guerrero' }, tiradora: { arbol: 'exploradora-arbol-tiradora' } };
const build = o => ({ clase: 'Ranger', cambio: { deCero: 1 }, o, con: x => build({ ...o, ...x }), perfil: {}, ...ASC[o.asc], equipo: etapa(e => ({ ...base(e, o), plan: plan(e, o) })) });
const con = asc => ({ 'exploradora-marabunta': build({ asc, variantes: { ofrenda: { ofrenda: 1 }, solos: { solos: 1 }, arqueras: { arqueras: 1 }, agarre: { agarre: 1 } } }) });
module.exports = {
  SOP, build, builds: con('rastreadora'),
  // El mismo ejército con el otro camino y con la otra ascendencia: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(['guerrero', 'tiradora'].flatMap(asc => Object.entries(con(asc)).map(([id, b]) => [`${id}-${asc}`, b]))),
  conOtra: (id, asc) => [con(asc)[id]]
};
