// Las builds de la Hechicera: qué calcula el simulador. Los textos están en textos/hechicera.cjs.
const { E, MALICIA, SEÑAL, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Quien empala no puede cobrar. En La plaga empala el enjambre y cobran las hormigas, que muerden mucho más. En Arena y sangre es al revés: empala el elemental, que da los golpes más grandes. El enjambre no se separa de su presa, así que Área concentrada no le hace fallar */
const HORDA = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'];
const SOP = {
  kelari: ['Bidding II', 'Brutality II', "Kurgal's Leash", 'Supercritical', 'Heft'], picada: ['Brutality II', 'Heft', 'Chaos Attunement', 'Minion Mastery', 'Supercritical'], lobos: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'],
  hormiga: HORDA, picadora: HORDA, acometida: HORDA, sangre: ['Feeding Frenzy II', 'Heavy Swing', 'Rage III', 'Impale', 'Brutality II'],
  // La Fractura congela lo que no mata, y el Núcleo de escarcha deja debajo un charco para la siguiente. El cangrejo solo está para dejar el primero
  navira: ['Bidding II', 'Frost Nexus', 'Encroaching Ground', 'Cold Attunement', 'Heft'], cangrejo: ['Last Gasp', 'Meat Shield II', 'Elemental Army', 'Minion Mastery']
};
const ENJAMBRE = { plaga: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Concentrated Area'], arena: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Brutality II', 'Concentrated Area'] };
const GRUESO = { plaga: porEtapa('hormiga', 'picadora', 'picadora'), arena: () => 'sangre' };
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora: un Cetro de augurio excepcional con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. Contra jefes, la señal de Acometida, que va en el segundo set de armas, como en el Druida: ver allí sus niveles. Desesperación daría menos de un 2 % más: no merece otra gema.
   botas: la variante que cambia los Huesos de Ullr por la Picada de escarabajo. ofrenda: la que gasta algo de Espíritu en dos clérigos, que se tallan desde el nivel 52: en campaña no se cuentan. solos: la que no lleva Acometida */
const base = (e, { botas, ofrenda, solos }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda && e !== 'campana' ? [] : ['Ofrenda de dolor']), ...(botas ? ['Huesos de Ullr'] : [])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, jefe: solos ? {} : { señal: SEÑAL } }, ...(solos ? {} : { cuerpo: [{ de: 'talismán', n: porEtapa(2, 4, 5)(e) }, ...tarde(e, [{ de: 'guantes', n: porEtapa(0, 1, 2)(e) }])] })
});
const g = (e, t, x, sop = SOP[t]) => ({ t, ...x, sop: engarces(e, sop, t) });
/* usaOrdenes: en campaña no hay recuperación para que un Engaño alcance al clon del anterior y la cadena se corta: contamos la mitad. discipula: la única ascendencia con genios. hielo: un Cangrejo tropical que deja charcos y la Fractura de Navira que los revienta. No sabemos cuántas púas lanza el cangrejo, así que su daño no se cuenta */
const plan = (e, { id, asc, botas, lobos, ofrenda, solos, hielo }) => [g(e, 'enjambre', {}, ENJAMBRE[id]), ...(asc === 'discipula' ? [g(e, 'kelari', { usaOrdenes: porEtapa(.5, 1, 1)(e) })] : []), ...(hielo ? [g(e, 'navira', { usaOrdenes: 1 }), g(e, 'cangrejo', { n: 1 })] : []), ...(botas ? [g(e, 'picada', { factor: botas })] : []), ...(lobos ? [g(e, 'lobos')] : []), ...(solos ? [] : [g(e, 'acometida', { sin: ['Trenchtimbre', 'cetro'] })]),
  ...(ofrenda && e !== 'campana' ? [{ t: 'clerigo', n: 2, sop: [] }] : []), g(e, GRUESO[id](e), { n: 'resto' })];
// cebadas: las mismas botas si nunca faltan cadáveres. A un escarabajo cada 2 segundos se suman dos cada 1,2
const VARIANTES = { botas: { botas: 1 }, cebadas: { botas: 1 + (2 / 1.2) / (1 / 2) }, lobos: { lobos: 1 }, ofrenda: { ofrenda: 1 }, agarre: { agarre: 1 }, solos: { solos: 1 }, hielo: { hielo: 1 } };
// mandos: Engaño y Brutalidad en cuanto vuelven. tipos: el enjambre, el espectro, Kelari y Navira, para la pasiva A tus órdenes
const PERFIL = { discipula: { mandos: .7, tipos: 4 }, otra: {} }, ARBOL = { discipula: 'hechicera-arbol', otra: 'hechicera-arbol-otra' };
const build = o => ({ clase: 'Sorceress', o, con: x => build({ ...o, ...x }), perfil: PERFIL[o.asc], arbol: ARBOL[o.asc], equipo: etapa(e => ({ ...dosRaros(e, base(e, o), o), plan: plan(e, o) })) });
// Arena y sangre es la de los jefes: lleva de serie los dos clérigos y la ofrenda. mapas: la variante sin ellos
const con = asc => ({ 'hechicera-plaga': build({ id: 'plaga', asc, variantes: VARIANTES }), 'hechicera-arena': build({ id: 'arena', asc, ofrenda: 1, variantes: { ...VARIANTES, mapas: { ofrenda: 0 } } }) });
module.exports = {
  SOP, build, builds: con('discipula'),
  // Los mismos ejércitos sin genios, que es lo que tienen la Tejetormentas y la Cronomante: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(Object.entries(con('otra')).map(([id, b]) => [`${id}-otra`, b])),
  conOtra: (id, asc) => [con(asc === 'discipula' ? asc : 'otra')[id]]
};
