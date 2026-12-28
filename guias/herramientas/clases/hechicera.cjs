// Las builds de la Hechicera: qué calcula el simulador. Los textos están en textos/hechicera.cjs.
const { E, MALICIA, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Quien empala no puede cobrar. En La plaga empala el enjambre y cobran las hormigas, que muerden mucho más. En Arena y sangre es al revés: empala el elemental, que da los golpes más grandes */
const SOP = {
  kelari: ['Bidding II', 'Brutality II', "Kurgal's Leash", 'Supercritical', 'Heft'], picada: ['Brutality II', 'Heft', 'Chaos Attunement', 'Minion Mastery', 'Supercritical'], lobos: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'],
  hormiga: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'], picadora: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'], sangre: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing']
};
const ENJAMBRE = { plaga: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Overabundance I'], arena: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Overabundance I', 'Minion Mastery'] };
const GRUESO = { plaga: porEtapa('hormiga', 'picadora', 'picadora'), arena: () => 'sangre' };
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora: un Cetro de augurio excepcional con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. Contra jefes, además, Desesperación a mano.
   botas: la variante que cambia los Huesos de Ullr por la Picada de escarabajo. ofrenda: la que gasta algo de Espíritu en dos guerreros */
const base = (e, { botas, ofrenda }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor']), ...(botas ? ['Huesos de Ullr'] : [])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, ...(e === 'campana' ? {} : { jefe: { desesperacion: 49 } }) }
});
const g = (e, t, x, sop = SOP[t]) => ({ t, ...x, sop: engarces(e, sop, t) });
/* usaOrdenes: en campaña no hay recuperación para que un Engaño alcance al clon del anterior y la cadena se corta: contamos la mitad. discipula: la única ascendencia con genios */
const plan = (e, { id, asc, botas, lobos, ofrenda }) => [g(e, 'enjambre', {}, ENJAMBRE[id]), ...(asc === 'discipula' ? [g(e, 'kelari', { usaOrdenes: porEtapa(.5, 1, 1)(e) })] : []), ...(botas ? [g(e, 'picada', { factor: botas })] : []), ...(lobos ? [g(e, 'lobos')] : []),
  ...(ofrenda ? [{ t: 'guerrero', n: 2, pagados: 1, sop: [] }] : []), g(e, GRUESO[id](e), { n: 'resto' })];
// cebadas: las mismas botas si nunca faltan cadáveres. A un escarabajo cada 2 segundos se suman dos cada 1,2
const VARIANTES = { botas: { botas: 1 }, cebadas: { botas: 1 + (2 / 1.2) / (1 / 2) }, lobos: { lobos: 1 }, ofrenda: { ofrenda: 1 }, agarre: { agarre: 1 } };
// mandos: Engaño y Brutalidad en cuanto vuelven. tipos: el enjambre, el espectro, Kelari y Navira, para la pasiva A tus órdenes
const PERFIL = { discipula: { mandos: .7, tipos: 4 }, otra: {} }, ARBOL = { discipula: 'hechicera-arbol', otra: 'hechicera-arbol-otra' };
const build = o => ({ clase: 'Sorceress', o, con: x => build({ ...o, ...x }), perfil: PERFIL[o.asc], arbol: ARBOL[o.asc], equipo: etapa(e => ({ ...dosRaros(e, base(e, o), o), plan: plan(e, o) })) });
const con = asc => Object.fromEntries(Object.keys(GRUESO).map(id => ['hechicera-' + id, build({ id, asc, variantes: VARIANTES })]));
module.exports = {
  SOP, build, builds: con('discipula'),
  // Los mismos ejércitos sin genios, que es lo que tienen la Tejetormentas y la Cronomante: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(Object.entries(con('otra')).map(([id, b]) => [`${id}-otra`, b])),
  conOtra: (id, asc) => [con(asc === 'discipula' ? asc : 'otra')[id]]
};
