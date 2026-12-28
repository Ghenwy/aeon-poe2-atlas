// Las builds de la Cazadora: qué calcula el simulador. Los textos están en textos/cazadora.cjs.
const { E, MALICIA, SEÑAL, TRAMOS, mezcla, quita, porEtapa, elige, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs. Las bestias grandes empalan, y cobran los empalamientos las manadas, que dan muchos golpes pequeños.
   El gorila acierta tantos críticos que Supercrítico le rinde más que un golpe más fuerte. El recipiente gasta dos engarces en las habilidades que usa: Aluvión de aceite y Devorar, que le da las cargas de poder que gasta la otra.
   Cada asistencia roja pide 5 de Fuerza, y aquí no hay de dónde sacarla. Con todas las que más pegan harían falta 145 al final; con estas, 86, y el ejército pierde menos de un 3 % */
const FIERA = ['Feeding Frenzy II', 'Impale', 'Rage III', 'Brutality II', 'Heavy Swing'], GORILA = ['Feeding Frenzy II', 'Impale', 'Rage III', 'Brutality II', 'Supercritical'], BESTIA = ['Feeding Frenzy II', 'Impale', 'Rage III', 'Brutality II', 'Rapid Attacks II'], MANADA = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Minion Mastery', 'Rapid Attacks II'];
const SOP = {
  oso: BESTIA, recipiente: ['Oil Barrage', 'Devour', 'Feeding Frenzy II', 'Impale', 'Brutality II'], enjambre: ['Culling Strike II', "Uruk's Smelting", 'Impale', 'Concentrated Area', 'Overabundance I'],
  sargento: GORILA, lobazmeri: FIERA, carronero: BESTIA, jabali: BESTIA, hormigaDomada: BESTIA, lobos: MANADA, hormiga: ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Rapid Attacks II', 'Chaos Attunement'],
  acometida: ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Chaos Attunement', 'Minion Mastery']
};
// Hasta el acto 3 ya hacen falta 74 de Destreza y 74 de Inteligencia para tallar, y la Fuerza sale de donde no hay: estas tres tropas se quedan sin asistencias rojas, y el ejército pierde un 4 %
const CHICAS = ['Feeding Frenzy I', 'Chaos Attunement', 'Rapid Attacks I'], SUBE = { enjambre: ['Overabundance I', 'Chaos Attunement', 'Rapid Attacks I'], hormiga: CHICAS, acometida: CHICAS };
const ETAPAS = ['campana', 'mapas', 'final'], etapa = f => Object.fromEntries(ETAPAS.map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* Equipo de cada etapa. efigie: el zoo entero, con la Efigie de Sylvan, que admite un ídolo, y, desde nivel 70, el Guardián olvidado; hasta entonces, Amanecer envolvente. Sin ella, un Cetro de augurio raro y excepcional, con dos, y dos clases de compañero por Relación de confianza.
   maza: Marohi Erqi, 752 de daño medio con calidad, de la que el Equilibrio de Mórrigan presta un 60 % a tus compañeros. La pasiva llega en el acto 3: hasta los mapas presta el daño del Timbre, que es poco pero sale gratis. Con El orden natural en su lugar, y Puñoplateado domado, la campaña mata un 14 % menos.
   Al final, los dos anillos son raros del Génesis con daño, probabilidad de crítico y daño crítico. Uno de velocidad en lugar de cualquiera de ellos quita entre un 3 y un 6 %, y el Anillo del agarre eterno, más.
   Solo contra lo que señales tú: el 75 % de la Efigie y, al final, el Fervor que da la Majestad grabada en los guantes: costaba 17 divinos, así que en mapas no va. Tres variantes para comparar. ofrenda: con un esqueleto al que clavar la Ofrenda de dolor. pelado: con bestias que no traen ningún modificador. callada: sin señalar al jefe. temporal: con un Cetro temporal en lugar del de augurio */
const MAROHI = 451, TIMBRE = 26, DEDOS = 17, ANILLOS = n => ['anillo de crítico', 'anillo'].map(de => ({ de, n }));
const base = (e, { efigie, maza, ofrenda, callada, temporal }) => {
  const f = e === 'final', b = quita(E.muertos[e], ['Huesos de Ullr', 'Evergrasping Ring', 'anillo', 'ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor']), ...(e !== 'campana' && maza ? ['Trenchtimbre', 'Chober Chaber'] : []), ...(e !== 'campana' && efigie ? ['cetro', 'cuerpo'] : [])]); delete b.electrocutado; if (e === 'campana') return maza ? { ...b, arma: [{ de: 'Trenchtimbre', n: TIMBRE, solo: 'comp' }] } : b;
  return mezcla(b, {
    // Los Dedos de árbol perdonan la Fuerza de Marohi Erqi. La Efigie da de 6 a 12 a todos los atributos y el Guardián olvidado, de 20 a 30 de Destreza
    ...(maza ? { pide: {} } : {}), da: { F: (maza ? DEDOS : 0) + (efigie ? 9 : 0), D: efigie ? f ? 34 : 9 : 0, I: efigie ? 9 : 0 },
    extra: [{ de: 'Runas de liderazgo', n: maza ? 20 : 10, como: 'ray', base: 'fis' }], ...(f ? { crit: ANILLOS(40), danoCrit: ANILLOS(28) } : {}),
    inc: [{ de: 'Ídolo del primate', n: f && !efigie ? 80 : 40 }, ...(f ? ANILLOS(30) : []), ...(efigie && !callada ? [{ de: 'Efigie de Sylvan, al señalado', n: 75, solo: 'comp', mano: 1 }] : [])],
    vel: [...(callada || !f ? [] : [{ de: 'Majestad grabada, al señalado', n: 20, solo: 'comp', mano: 1 }]), ...(temporal && !efigie ? [{ de: 'Cetro temporal', n: f ? 8 : 6 }] : [])],
    espiritu: efigie ? [{ de: 'Efigie de Sylvan', n: f ? 162 : 160 }, ...(f ? [] : [{ de: 'Amanecer envolvente', n: 100 }, { de: 'Runa de la floración', n: 18 }])] : [], arma: maza ? [{ de: 'Equilibrio de Mórrigan', n: MAROHI, solo: 'comp' }] : []
  });
};
// Relación de confianza, la clave que lleva casi toda la clase: dos clases de compañero y su reserva
const CONFIANZA = { masEfi: [{ de: 'Relación de confianza', n: 1.3, solo: 'comp' }, { de: 'Relación de confianza', n: .8, solo: 'resto' }] };
/* Lo que da cada ascendencia al ejército. caminante: sus dos nodos de compañeros y, al final, Idolatría con un ídolo en cada engarce menos en la maza: seis en el zoo y siete en el gorila, por su cetro excepcional. ritualista: el tercer anillo y un 25 % más de lo que dan los anillos y el amuleto. amazona: nada */
const ASC = {
  caminante: (e, idolos) => ({ inc: [{ de: 'nodos del Caminante', n: 20, solo: 'comp' }, ...(e === 'final' ? [{ de: 'Idolatría', n: 10 * idolos, solo: 'comp' }] : [])], efi: e === 'final' ? [{ de: 'Idolatría', n: 2 * idolos }] : [], espiritu: e === 'final' ? [{ de: 'nodo del Caminante', n: 10 }] : [] }),
  ritualista: e => e === 'campana' ? {} : { inc: [{ de: 'tercer anillo', n: e === 'final' ? 52 : 37 }], ...(e === 'final' ? { crit: [{ de: 'tercer anillo', n: 70 }], danoCrit: [{ de: 'tercer anillo', n: 49 }] } : { vel: [{ de: 'tercer anillo', n: 11 }] }), espiritu: [{ de: 'Sintonía mística', n: e === 'final' ? 12 : 10 }] },
  amazona: () => ({})
};
/* Las Runas de liderazgo del mazo dan rayo a todo el ejército, y electrocutar depende del rayo total. Con la misma cuenta que en el Druida, casi nueve de cada diez segundos en mapas y casi siempre al final. A mano solo se echa una señal: Desesperación daría un 4 % más contra jefes */
const enemigo = (e, augurio, maza, señala) => ({ enemigo: { siempre: { ...(augurio ? { critico: MALICIA[e] } : {}), ...(e === 'campana' ? {} : { choque: e === 'final' ? maza ? 19 : 16 : 17 }) }, ...(señala ? { jefe: { señal: SEÑAL } } : {}) } });
/* Acometida, desde el segundo set de armas, como el Druida: lobos sin Espíritu y la señal que ya usan la Efigie y la Majestad. A los lobos no les llega la maza, porque no son compañeros, ni los niveles del primer set. solos: la variante sin ella, que señala con Marca de congelación */
const talisman = e => ({ cuerpo: [{ de: 'talismán', n: porEtapa(2, 4, 5)(e) }] }), LOBOS = e => g(e, 'acometida', null, { sin: ['Trenchtimbre', 'cetro'] });
const g = (e, t, mods, x = {}, sop = SOP[t]) => ({ t, ...x, ...(mods ? { mods } : {}), sop: e === 'campana' && SUBE[t] ? elige(SUBE[t], TRAMOS[3]) : engarces(e, sop, t) });
/* En campaña los dos ejércitos son el mismo, con el Saqueador del acto 2: el gorila es un jefe, y El orden natural espera a la tercera ascendencia. Contamos un solo modificador útil por bestia: el gorila con Críticos adicionales, y las auras, repartidas entre las demás.
   En El zoo, con la Efigie, caben cuantas quieras, si son de clases distintas y las pagas: en mapas, el Saqueador y una hormiga; al final la hormiga deja su sitio al jabalí. Se eligieron junto con la unción, contando bestias enteras: Seguimiento gigantesco las hace pegar un 20 % más y reservar un 20 % más, y aun con una menos ganan. Sin el Caminante no hay bestias únicas ni Protector salvaje, y en El gorila su sitio lo ocupa el jabalí */
const PLAN = {
  campana: (e, cam) => [...(cam ? [g(e, 'oso')] : []), g(e, 'carronero'), g(e, 'lobos'), g(e, 'enjambre'), LOBOS(e), g(e, 'hormiga', null, { n: 'resto' })],
  zoo: (e, cam, ofrenda) => { const f = e === 'final'; return [...(cam ? [g(e, 'oso')] : []), g(e, 'lobazmeri'), ...(f ? [{ t: 'recipiente', sop: SOP.recipiente }] : []), ...(cam ? [g(e, 'sargento', f ? ['criticos'] : null)] : []), g(e, 'lobos'), g(e, 'enjambre'), LOBOS(e), ...(ofrenda ? [{ t: 'clerigo', n: 2 }] : []), g(e, 'carronero', ['celeridad']), f || !cam ? g(e, 'jabali', f ? ['fisica'] : null) : g(e, 'hormigaDomada')]; },
  gorila: (e, cam, ofrenda) => [...(cam ? [g(e, 'oso'), g(e, 'sargento', e === 'final' ? ['criticos'] : null)] : [g(e, 'jabali')]), g(e, 'carronero', ['celeridad']), g(e, 'enjambre'), LOBOS(e), ...(ofrenda ? [{ t: 'clerigo', n: 2 }] : []), g(e, 'hormiga', null, { n: 'resto' })]
};
// Un solo árbol para los dos ejércitos: se pasa de uno a otro sin tocar una pasiva. Empieza por Relación de confianza. Las joyas llevan daño crítico de esbirros en lugar de resistencias
const build = o => { const cam = o.asc === 'caminante'; return { clase: 'Huntress', cambio: { luego: { gemas: ['Spectre: {0}'], nivel: 34, puntos: 45 } }, o, con: x => build({ ...o, ...x }), wDef1: .2, perfil: { comp: 1, wVida: .3, joyaCrit: 20 }, obliga: [41861], arbol: o.arbol, sube: SUBE, equipo: etapa(e => ({ ...[CONFIANZA, ASC[o.asc](e, o.plan === 'zoo' ? 6 : 7), enemigo(e, e === 'campana' || (o.plan !== 'zoo' && !o.temporal), cam, !o.solos && !o.callada), ...(o.solos ? [] : [talisman(e)])].reduce(mezcla, base(e, { efigie: o.plan === 'zoo', maza: cam, ofrenda: o.ofrenda, callada: o.callada, temporal: o.temporal })), plan: PLAN[e === 'campana' ? 'campana' : o.plan](e, cam, o.ofrenda).filter(x => !o.solos || x.t !== 'acometida').map(x => o.pelado ? { ...x, mods: [] } : x) })) }; };
const EJERCITOS = { 'cazadora-zoo': 'zoo', 'cazadora-gorila': 'gorila' }, con = asc => Object.fromEntries(Object.entries(EJERCITOS).map(([id, plan]) => [id, build({ asc, plan, variantes: { ofrenda: { ofrenda: 1 }, pelado: { pelado: 1 }, callada: { callada: 1 }, temporal: { temporal: 1 }, solos: { solos: 1 } }, arbol: 'cazadora-arbol' + (asc === 'caminante' ? '' : '-' + asc) })]));
module.exports = {
  SOP, PLAN, build, builds: con('caminante'),
  // Los mismos ejércitos con las otras ascendencias: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(['ritualista', 'amazona'].flatMap(asc => Object.entries(con(asc)).map(([id, b]) => [`${id}-${asc}`, b]))),
  conOtra: (id, asc) => [con(asc)[id]]
};
