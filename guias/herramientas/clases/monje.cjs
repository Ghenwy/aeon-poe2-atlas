// La build del Monje: qué calcula el simulador. Los textos están en textos/monje.cjs.
const { E, MALICIA, SEÑAL, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Con las llamas, más de la mitad del daño es de caos: rinde lo que multiplica todo el golpe o da más golpes, y se queda atrás lo que solo sube el físico, como Peso o Empalar */
const SOP = {
  enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Concentrated Area', 'Rapid Attacks II'], guardia: ['Multishot II', 'Feeding Frenzy II', 'Deliberation', 'Heavy Projectiles II', 'Minion Mastery'],
  hormiga: ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Brutality II', 'Minion Mastery'], picadora: ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Brutality II', 'Minion Mastery'],
  acometida: ['Feeding Frenzy II', 'Rage III', 'Impale', 'Rapid Attacks II', 'Brutality II'], maraketh: ['Feeding Frenzy II', 'Chain III', 'Rapid Attacks II', 'Brutality II', 'Heavy Projectiles II']
};
// Las dos primeras no son asistencias, sino las habilidades que usa, que a nivel 10 piden 37 de Destreza y 37 de Inteligencia. Lealtad no suma daño: te quita a ti un 10 % de cada golpe
const PROTECTOR = ['Falling Thunder', 'Storm Wave', 'Feeding Frenzy II', 'Loyalty', 'Rage III'];
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora: un Cetro de augurio excepcional con dos Ídolos del primate, y una Runa de liderazgo en el Timbre. Contra jefes, además, Desesperación a mano.
   ofrenda: la variante que gasta algo de Espíritu en dos clérigos. mascara: la que se queda con la Máscara hueca, sin los niveles del casco */
const base = (e, { asc, ofrenda, mascara, solos }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor']), ...(mascara ? ['casco'] : [])]), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, jefe: { ...(e === 'campana' ? {} : { desesperacion: 49 }), ...(solos ? {} : { señal: SEÑAL }) } }, ...(solos ? {} : { cuerpo: [{ de: 'talismán', n: porEtapa(2, 4, 5)(e) }, ...tarde(e, [{ de: 'guantes', n: porEtapa(0, 1, 2)(e) }])] }),
  ...(asc === 'acolito' && e !== 'campana' ? { pide: { F: 31, D: 37 } } : {})
});
/* Las llamas del Acólito, con la gema a nivel 11, 15 y 20 y un 20 % de calidad. Con Elección de poder son todas moradas, dan un 50 % más y se cogen desde un 50 % más lejos.
   En campaña llegan al ejército por la Máscara hueca, y sus tres engarces son Remanentes armónicos II, Potencia de remanentes y Remanentes abundantes I. Desde mapas, por Remanentes altruistas, con Armónicos II, Abundantes II y Resonancia */
const LLAMAS = { campana: { cada: 1.3, efecto: 26 + 15 + 50 + 25, otra: 25, alcance: 50 + 60 }, mapas: { cada: 1.26, efecto: 36 + 15 + 50 + 40, otra: 35, alcance: 50 + 60 }, final: { cada: 1.21, efecto: 50 + 15 + 50 + 40, otra: 35, alcance: 50 + 60 } };
const g = (e, t, x) => ({ t, ...x, sop: engarces(e, SOP[t], t) }), GRUESO = { guardia: () => 'guardia', pesadilla: porEtapa('hormiga', 'picadora', 'picadora') };
// acolito: las llamas y, desde mapas, su Protector. Las otras dos ascendencias no dan nada a un aliado. solo: la variante sin Protector
const plan = (e, { asc, tropa = 'guardia', ofrenda, solo, solos, arqueros }) => [g(e, 'enjambre'), ...(solos ? [] : [g(e, 'acometida', { sin: ['Trenchtimbre', 'cetro'] })]), ...(asc === 'acolito' && e !== 'campana' && !solo ? [{ t: 'protector', sop: PROTECTOR.slice(0, porEtapa(0, 4, 5)(e)) }] : []), ...(ofrenda ? [{ t: 'clerigo', n: 2, sop: [] }] : []), g(e, arqueros && e !== 'campana' ? 'maraketh' : GRUESO[tropa](e), { n: 'resto' })];
const build = o => ({ clase: 'Monk', cambio: { deCero: 1 }, o, con: x => build({ ...o, ...x }), perfil: {}, arbol: 'monje-arbol' + (o.asc === 'acolito' ? '' : '-otra'), equipo: etapa(e => ({ ...dosRaros(e, base(e, o), { ...o, sinCritico: 1, raro: { crit: 40, danoCrit: 28 } }), ...(o.asc === 'acolito' && !o.apagadas ? { llamas: { ...LLAMAS[e], efecto: LLAMAS[e].efecto + (o.runa ? 15 : 0) } } : {}), plan: plan(e, o) })) });
const VARIANTES = { ofrenda: { ofrenda: 1 }, solo: { solo: 1 }, solos: { solos: 1 }, mascara: { mascara: 1 }, apagadas: { apagadas: 1 }, runa: { runa: 1 }, agarre: { agarre: 1 } };
const con = asc => ({ 'monje-llama': build({ asc, variantes: { pesadilla: { tropa: 'pesadilla' }, ...VARIANTES, arqueros: { arqueros: 1 } } }), 'monje-arqueros': build({ asc, arqueros: 1, variantes: { ...VARIANTES, granaderos: { arqueros: 0 } } }) });
module.exports = {
  SOP, build, builds: con('acolito'),
  // El mismo ejército sin llamas, que es lo que tienen el Invocador y el Artista marcial: solo sirve para buscar su árbol y comparar
  otras: Object.fromEntries(Object.entries(con('otra')).map(([id, b]) => [id + '-otra', b])),
  conOtra: (id, asc) => [con(asc === 'acolito' ? asc : 'otra')[id]]
};
