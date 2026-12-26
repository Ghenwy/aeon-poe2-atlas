// Las builds del Druida: qué calcula el simulador. Los textos están en textos/druida.cjs.
const { E, MALICIA, mezcla, quita, porEtapa, engarces } = require('../equipo.cjs');
/* Asistencias desde el acto 4, de más a menos importantes: en mapas caben cuatro y al final, cinco. Las de antes están en equipo.cjs. Pocos animales grandes empalan, y el enjambre cobra los empalamientos con Escisión.
   En una horda sobran golpes que empalan y faltan golpes que cobren: ahí empala el enjambre y cobra la horda */
const GARRA = ['Feeding Frenzy II', 'Rage III', 'Impale', 'Brutality II', 'Heavy Swing'], HORDA = ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Heft'];
const SOP = {
  enjambre: ['Excision', 'Culling Strike II', "Uruk's Smelting", 'Rage III', 'Overabundance I'], lobos: GARRA,
  picadora: HORDA, hormiga: HORDA, avispon: HORDA, plaga: HORDA, saqueador: GARRA, colmillo: GARRA
};
const etapa = f => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, f(e)])), tarde = (e, l) => e === 'campana' ? [] : l;
/* El equipo de referencia sin los engarces, que cada ascendencia pone a su manera. El Cetro de augurio, desde nivel 16, da Malicia.
   Sin esqueletos no hay a quién clavar la Ofrenda de dolor. ofrenda: la variante que gasta algo de Espíritu en dos guerreros. temporal: la que cambia ese cetro por el que da velocidad */
const base = (e, { ofrenda, temporal }) => mezcla(quita(E.muertos[e], ['ídolo', 'ídolos', 'Runa de liderazgo', 'Runas de liderazgo', ...(ofrenda ? [] : ['Ofrenda de dolor'])]), { vel: temporal ? tarde(e, [{ de: 'Cetro temporal', n: porEtapa(0, 6, 8)(e) }]) : [] });
/* Huecos de vial vacíos. Campaña: el del medallón del Valle de los titanes, un cinturón de dos y la Runa de liberación en el arma. En mapas, el Ídolo de Maxarius en la armadura y, en el único hueco del Timbre, la Runa de liderazgo. Con Chober Chaber caben las dos runas.
   Bijouborne da cuatro en lugar de dos, pero casi todas las copias piden nivel 78, y los dos niveles de esbirros del cinturón del Génesis valen más */
const VIALES = porEtapa(4, 4, 5), RAYO = n => ({ de: 'Runas de liderazgo', n, como: 'ray', base: 'fis' });
/* Lo que da cada ascendencia al ejército, con sus engarces. chaman: Flujo sagrado, Sabiduría de los maji, que suma el efecto chamánico de runas e ídolos, y Manantial furioso: 43 de Furia siempre, los 30 de base y 13 de sus nodos.
   resistente: cambia el Manantial por Crecimiento reactivo y Avatar de la evolución. La Runa de la floración da 50 de Espíritu, quita uno cada dos niveles y, al Chamán, le da un 5 % de eficiencia */
const resistente = e => ({
  viales: VIALES(e), espiritu: [{ de: 'Flujo sagrado', n: 40 * VIALES(e) }, ...tarde(e, [{ de: 'Runa de la floración', n: porEtapa(0, 15, 5)(e) }])], efi: [{ de: 'Runa de la floración', n: 5 }],
  extra: tarde(e, [{ de: 'Ídolo del adulador', n: 20 }, { de: 'Ídolo del adulador, compañeros', n: 20, como: 'fue', solo: 'comp' }, RAYO(10)]), inc: tarde(e, [{ de: 'Runas de liderazgo', n: 20 }, ...(e === 'final' ? [{ de: 'Ídolo del primate', n: 40 }] : [])])
});
const ASC = {
  chaman: e => ({ ...resistente(e), furia: tarde(e, [{ de: 'Manantial furioso', n: 43 }]) }), resistente,
  oraculo: e => ({ extra: tarde(e, [RAYO(porEtapa(0, 10, 20)(e))]), inc: tarde(e, [{ de: 'Ídolo del primate', n: porEtapa(0, 40, 80)(e) }]) })
};
/* Electrocutar depende del rayo total, no de cada golpe, así que con las Runas de liderazgo lo hace todo el ejército. Dura 8 segundos y la probabilidad es un 25 % por cada vez que el rayo suma el umbral del enemigo:
   con una runa está electrocutado algo más de la mitad del tiempo en mapas y cuatro quintas partes al final; con dos, casi siempre. Contamos esa parte del 20 %. Contra jefes, además, Desesperación a mano */
const CHOQUE = { chaman: porEtapa(0, 11, 16), resistente: porEtapa(0, 11, 16), oraculo: porEtapa(0, 11, 19) };
const enemigo = (e, { asc, temporal }) => ({ enemigo: { siempre: { ...(temporal ? {} : { critico: MALICIA[e] }), ...(e === 'campana' ? {} : { choque: CHOQUE[asc](e) }) }, ...(e === 'campana' ? {} : { jefe: { desesperacion: 49 } }) } });
// Claves que un invocador no quiere ni de paso: quitan el amuleto, la mitad del Espíritu, la vida, el maná o la recarga del escudo
const VETA = [52, 39935, 61942, 14793, 18684, 33369, 33404, 45918, 49547, 51749, 55048, 56349, 56605, 57513];
// Sin la Furia del Manantial, Furia dominante no da nada: se unge Señor de la guerra líder
const ARBOL = { chaman: { arbol: 'druida-arbol-chaman' }, resistente: { arbol: 'druida-arbol-chaman', uncion: 14761 }, oraculo: { arbol: 'druida-arbol-oraculo', op: { oraculo: 1, entrelaza: 1, veta: VETA }, N2: 112 } };
/* Los cuatro ejércitos llevan el enjambre, la manada de lobos y un animal, que se queda con el Espíritu que sobra. En campaña, antes: el animal que hace de grueso hasta que llega el bueno */
const ejercito = ({ grueso, antes = grueso, ofrenda }) => e => {
  const t = e === 'campana' ? antes : grueso, insectos = SOP[t] === HORDA ? SOP.enjambre.slice(1).toSpliced(3, 0, 'Impale') : SOP.enjambre;
  return [{ t: 'enjambre', sop: engarces(e, insectos, 'enjambre') }, { t: 'lobos', sop: engarces(e, SOP.lobos, 'lobos') }, ...(ofrenda ? [{ t: 'guerrero', n: 2, pagados: 1, sop: [] }] : []), { t, n: 'resto', sop: engarces(e, SOP[t], t) }];
};
const build = o => ({ clase: 'Druid', o, con: x => build({ ...o, ...x }), perfil: {}, ...ARBOL[o.asc], equipo: etapa(e => ({ ...[ASC[o.asc](e), enemigo(e, o)].reduce(mezcla, base(e, o)), plan: ejercito(o)(e) })) });
// Las dos hormigas se llaman igual en español. La del acto 6 (Serrated Vermin) es la hermana mayor de la del acto 3 (Nettle Ant). El Enjambre de plaga del acto 2 pega como la Avispa abrumadora del 4
const EJERCITOS = { 'druida-hormiguero': { grueso: 'picadora', antes: 'hormiga' }, 'druida-jauria': { grueso: 'saqueador' }, 'druida-nube': { grueso: 'avispon', antes: 'plaga' }, 'druida-estampida': { grueso: 'colmillo' } };
const con = asc => Object.fromEntries(Object.entries(EJERCITOS).map(([id, x]) => [id, build({ asc, variantes: { ofrenda: { ofrenda: 1 }, temporal: { temporal: 1 } }, ...x })]));
module.exports = {
  SOP, build, builds: con('chaman'),
  // Los mismos ejércitos con el Oráculo: solo sirven para buscar su árbol y comparar
  otras: Object.fromEntries(Object.entries(con('oraculo')).map(([id, b]) => [id + '-oraculo', b])),
  conOtra: (id, asc) => [build({ asc, ...EJERCITOS[id] })]
};
