// La build del Guerrero: qué calcula el simulador. Los textos están en textos/guerrero.cjs.
const { E, MALICIA, SEÑAL, dosRaros, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Empala el enjambre y cobran los soldados, que pegan pocas veces y muy fuerte. cuerno: las de los soldados cuando la furia ya la pone un espíritu del Adalid */
const SOLDADO = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'];
const SOP = { arma: ['Rapid Attacks II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'], enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Concentrated Area'], orok: SOLDADO, carcelero: SOLDADO, cuerno: ['Feeding Frenzy II', 'Brutality II', 'Heavy Swing', 'Heft', 'Impale'], acometida: SOLDADO, estandarte: ['Prolonged Duration II', "Daresso's Passion", 'Magnified Area II'] };
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora y el Mercenario: un Cetro de augurio excepcional con dos Ídolos del primate, y una Runa de liderazgo en el Timbre.
   Contra jefes pegas tú con la maza: en mapas contamos un golpe cada dos segundos, y al final, uno cada dos y medio. A un único le saca 10 de gloria. El Estandarte de guerra pide 100, o la mitad con Pasión de Daresso, que es de linaje y pide nivel 65: con Duración prolongada II está siempre plantado.
   Además, el grito de Intimidación, que dura lo mismo que tarda en volver. Desesperación daría un 2,5 % más, y es otro botón: no la contamos.
   acometida: la variante que salta desde un talismán, con sus lobos */
const base = (e, { acometida }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', 'Ofrenda de dolor']), {
  extra: tarde(e, [{ de: 'Runa de liderazgo', n: 10, como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 16)(e) }) }, ...(e === 'campana' ? {} : { jefe: { intimida: 1, ...(acometida ? { señal: SEÑAL } : {}) } }) },
  fuerza: [{ de: 'nodo del inicio', n: porEtapa(15, 15, 32)(e) }], ...(e === 'campana' ? {} : { estandarte: { mas: 25, vel: 25, dura: 10, larga: 1.35, gloria: porEtapa(0, 5, 4)(e), pide: 50 } })
});
/* Lo que da cada ascendencia al ejército.
   titan: Forma descomunal, un 50 % más en cada pasiva pequeña. Se cuenta en el árbol, con op.
   herrero: Tributo a Utula, un 30 % más de Espíritu a cambio de una armadura normal, y el arma viviente, que copia tu maza: arma es lo que pega de media, a 1,1 ataques por segundo.
   adalid: sus tótems llaman a espíritus que ayudan a los aliados. espiritus: con los dos que suben el daño siempre a tu lado. El cuerno da furia al golpear, un 20 % de velocidad y golpes con daño colateral; el coloso, un 50 % de daño. Sin plantar nada, la ascendencia no le da nada al ejército */
const ASC = {
  titan: b => b,
  herrero: b => mezcla(quita(b, ['cuerpo', 'Amanecer envolvente']), { pctEspiritu: [{ de: 'Tributo a Utula', n: 30 }], arma: [{ de: 'Trenchtimbre', n: 70, solo: 'comp' }] }),
  adalid: (b, e, { espiritus }) => espiritus && e !== 'campana' ? { ...mezcla(b, { mas: [{ de: 'Bramido del cuerno', n: 1.3, solo: 'ataque' }], vel: [{ de: 'Bramido del cuerno', n: 20 }], inc: [{ de: 'grito del coloso', n: 50 }] }), colateral: 1 } : b
};
const g = (e, t, x, sop = SOP[t]) => ({ t, ...x, sop: engarces(e, sop, t) });
// rocas: la variante en la que cada pilar que revientas suelta una. No les llegan los niveles de esbirros, y sí las asistencias de ataques de tu golpe. Al acabar la campaña todavía son asesinos orok; antes del acto 3, soldados de barro: ver subida.cjs
const plan = (e, { asc, rocas, acometida, espiritus }) => { const cuerno = espiritus && e !== 'campana', sinFuria = cuerno ? SOP.enjambre.map(x => x === 'Rage III' ? 'Brutality II' : x) : SOP.enjambre;
  return [g(e, 'enjambre', {}, sinFuria), ...(asc === 'herrero' ? [g(e, 'arma')] : []), ...(e === 'campana' ? [] : [g(e, 'estandarte')]), ...(rocas ? [{ t: 'piedras', nivel: 20, sop: ['Brutality II', 'Heft', 'Rapid Attacks II'] }] : []), ...(acometida ? [g(e, 'acometida', { sin: ['Trenchtimbre', 'cetro'] })] : []), g(e, e === 'campana' ? 'orok' : 'carcelero', { n: 'resto' }, cuerno ? SOP.cuerno : SOLDADO)]; };
const VARIANTES = { rocas: { rocas: 1 }, agarre: { agarre: 1 }, acometida: { acometida: 1 } };
// golpeas: contra jefes pegas tú, así que cuentan las pasivas que lo piden
const build = o => ({ clase: 'Warrior', cambio: { deCero: 1 }, o, con: x => build({ ...o, ...x }), op: o.asc === 'titan' ? { titan: 1 } : {}, perfil: { golpeas: 1 }, arbol: 'guerrero-arbol', equipo: etapa(e => ({ ...dosRaros(e, ASC[o.asc](base(e, o), e, o), { ...o, sinCritico: 1 }), plan: plan(e, o) })) });
module.exports = {
  SOP, build, builds: { 'guerrero-terracota': build({ asc: 'titan', variantes: VARIANTES }), 'guerrero-herrero': build({ asc: 'herrero', variantes: VARIANTES }) },
  // El mismo ejército con la otra, para comparar. Las tres comparten árbol: el que se buscó para el Adalid les sale igual o mejor que los suyos
  otras: { 'guardia-adalid': build({ asc: 'adalid' }), 'guardia-adalid-espiritus': build({ asc: 'adalid', espiritus: 1 }) },
  conOtra: (id, asc) => [build({ asc })]
};
