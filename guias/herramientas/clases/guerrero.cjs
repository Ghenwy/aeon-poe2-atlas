// La build del Guerrero: qué calcula el simulador. Los textos están en textos/guerrero.cjs.
const { E, MALICIA, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs.
   Empala el enjambre y cobran los soldados, que pegan pocas veces y muy fuerte. */
const SOP = { arma: ['Rapid Attacks II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'], enjambre: ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Impale', 'Concentrated Area'], terracota: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heft', 'Heavy Swing'], estandarte: ['Prolonged Duration II', "Daresso's Passion", 'Magnified Area II'] };
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin esqueletos, el mismo que el de la Exploradora y el Mercenario: un Cetro de augurio excepcional con dos Ídolos del primate, y dos Runas de liderazgo en Chober Chaber.
   Contra jefes pegas tú con la maza: en mapas contamos un golpe cada dos segundos, y al final, uno cada cuatro. A un único le saca 10 de gloria, y un 50 % más con la Runa de renombre. El Estandarte de guerra pide 100, o la mitad con Pasión de Daresso, que es de linaje: con Duración prolongada II está siempre plantado.
   Además, el grito de Intimidación, que dura lo mismo que tarda en volver. Desesperación daría un 2,5 % más, y es otro botón: no la contamos */
const base = e => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', 'Ofrenda de dolor']), {
  extra: tarde(e, [{ de: 'Runas de liderazgo', n: porEtapa(0, 10, 20)(e), como: 'ray', base: 'fis' }]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]),
  enemigo: { siempre: { critico: MALICIA[e], ...(e === 'campana' ? {} : { choque: porEtapa(0, 11, 19)(e) }) }, ...(e === 'campana' ? {} : { jefe: { intimida: 1 } }) },
  fuerza: [{ de: 'nodo del inicio', n: porEtapa(15, 15, 32)(e) }], ...(e === 'campana' ? {} : { gloria: [{ de: 'Runa de renombre', n: 50 }], estandarte: { mas: 25, vel: 25, dura: 10, larga: 1.35, gloria: porEtapa(0, 5, 2.5)(e), pide: porEtapa(100, 100, 50)(e) } })
});
/* Lo que da cada ascendencia al ejército.
   titan: Forma descomunal, un 50 % más en cada pasiva pequeña. Se cuenta en el árbol, con op.
   herrero: Tributo a Utula, un 30 % más de Espíritu a cambio de una armadura normal, y el arma viviente, que copia tu maza: arma es lo que pega de media, a 1,1 ataques por segundo.
   adalid: nada de lo suyo llega a un espectro. Sus espíritus ancestrales piden plantar tótems sin parar */
const ASC = {
  titan: b => b,
  herrero: (b, e) => mezcla(quita(b, ['cuerpo', 'Amanecer envolvente']), { pctEspiritu: [{ de: 'Tributo a Utula', n: 30 }], arma: [{ de: e === 'final' ? 'Chober Chaber' : 'Trenchtimbre', n: porEtapa(70, 70, 175)(e), solo: 'comp' }] }),
  adalid: b => b
};
const g = (e, t, x) => ({ t, ...x, sop: engarces(e, SOP[t], t) });
// rocas: la variante en la que cada pilar que revientas suelta una. No les llegan los niveles de esbirros, y sí las asistencias de ataques de tu golpe
const plan = (e, { asc, rocas, tropa = 'terracota' }) => [g(e, 'enjambre'), ...(asc === 'herrero' ? [g(e, 'arma')] : []), ...(e === 'campana' ? [] : [g(e, 'estandarte')]), ...(rocas ? [{ t: 'piedras', nivel: 20, sop: ['Brutality II', 'Heft', 'Rapid Attacks II'] }] : []), g(e, tropa, { n: 'resto' })];
const VARIANTES = { rocas: { rocas: 1 } };
// golpeas: contra jefes pegas tú, así que cuentan las pasivas que lo piden
const build = o => ({ clase: 'Warrior', cambio: { deCero: 1 }, o, con: x => build({ ...o, ...x }), op: o.asc === 'titan' ? { titan: 1 } : {}, perfil: { golpeas: 1 }, arbol: 'guerrero-arbol', equipo: etapa(e => ({ ...ASC[o.asc](base(e), e), plan: plan(e, o) })) });
module.exports = {
  SOP, build, builds: { 'guerrero-terracota': build({ asc: 'titan', variantes: VARIANTES }), 'guerrero-herrero': build({ asc: 'herrero', variantes: VARIANTES }) },
  // El mismo ejército con la otra, para comparar. Las tres comparten árbol: el que se buscó para el Adalid les sale igual o mejor que los suyos
  otras: { 'terracota-adalid': build({ asc: 'adalid' }) },
  conOtra: (id, asc) => [build({ asc })]
};
