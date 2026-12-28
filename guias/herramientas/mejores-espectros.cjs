/* Los espectros que recomendamos, dónde está cada uno y cuáles no son lo que parecen. De aquí salen guias/espectros.html y el «dónde se captura» de cada guía.
   El orden lo ponen las cuentas de espectros.cjs: daño por punto de Espíritu, y 100 es la Guardia vaal. En «sin-medir» están los que otros recomiendan por algo que no es el daño contra uno solo, y aquellos cuyo daño depende de cuántos proyectiles acierten: esos no llevan número.
   Cada sitio está en los datos del juego y en la hoja de la wiki de espectros, que lo ha comprobado en partida. La nota resume lo que cuentan sus probadores y lo que dicen los datos.
   En «ayudan» están los que no van por lo que pegan: tampoco llevan número.
   quienes: la criatura y, si la hay, otra con los mismos números. t: sus claves en tropas.cjs. figura: la de portal/js/ejercito.js, si no es tropa de ninguna guía. zonas: por su nombre en inglés, como en lugares.cjs. donde: si no sale en la campaña */
const S = require('./espectros.cjs'), { zona, camino, PASADO } = require('./lugares.cjs'), { TROPAS } = require('./tropas.cjs');
const GRUPOS = {
  mejor: ['El mejor', ''],
  'muy-buenos': ['Muy buenos', 'Algo más de la mitad de daño que una Guardia por el mismo Espíritu, y por delante de todos los demás.'],
  'a-mano': ['Buenos, según por dónde vayas', 'Entre estos hay poca diferencia. Quédate con el que te pille de camino.'],
  ayudan: ['Los que ayudan', 'No van por lo que pegan, sino por lo que hacen por los demás. Llevar uno te quita, según tu ejército, entre un 2 y un 8 % del daño.'],
  'sin-medir': ['Los que otros defienden', 'Los llevan otras guías o mucha gente, y contra uno solo no ganan por daño. No les ponemos puesto: te decimos quién los lleva y qué hacen.']
};
// gente: personajes que llevan esa criatura, no su gemela, en la clasificación de poe.ninja el día de GENTE
const GENTE = { fecha: '26-12-2026', de: 124032 };
const LISTA = [
  { grupo: 'mejor', id: 'guardia-vaal', lejos: 1, gente: 576, quienes: [{ es: 'Guardia vaal', en: 'Vaal Guard', de: 'VaalGuardMortarLiving', marcha: 236, t: ['guardia'], zonas: ['Utzaal'] }],
    nota: 'Cada dos segundos lanza una granada que pega 4,4 veces su daño y alcanza a todo el grupo. Hay varias con el mismo nombre: la tuya es la que tira granadas, no la del arco ni la de la lanza. Tiene dos marchas, una lenta y otra como la tuya. La granada tarda segundo y medio en estallar.' },
  { grupo: 'muy-buenos', id: 'hormiga-del-acto-6', gente: 41, quienes: [{ es: 'Hormiga picadora, la pálida', en: 'Serrated Vermin', de: 'Serrated Vermin', paso: 39, t: ['picadora'], zonas: ['Nexus of Nightmare'] }],
    nota: 'Muerde cada 0,69 segundos: ningún otro animal ataca más deprisa. Sale al final de la campaña.' },
  { grupo: 'muy-buenos', id: 'guardia-eterno', quienes: [{ es: 'Guardia eterno', en: 'Eternal Guard', de: 'UpperPrisonStalker', t: ['carcelero'], zonas: ['Abandoned Prison', 'Solitary Confinement'] }],
    nota: 'Corre más que tú y, cada tres segundos, aparece al lado de un enemigo con un golpe en área de dos veces y media el normal. Ese golpe no sale en Path of Building, y por eso no lo verás en otras listas de daño. Está en la Prisión de Ogham, la última misión que te da Varric en el acto 1: si la dejas para cuando talles Vincular espectro, lo tienes veinticuatro niveles antes.' },
  { grupo: 'muy-buenos', id: 'hormiga-del-acto-3', gente: 22, quienes: [{ es: 'Hormiga picadora, la rojiza', en: 'Nettle Ant', de: 'NettleAntSummoned', t: ['hormiga', 'hormigaDomada'], zonas: ['Jungle Ruins', 'Infested Barrens'] }],
    nota: 'La hermana pequeña, treinta niveles antes. Muerde igual de deprisa y con menos fuerza. Cámbiala por la pálida cuando llegues al acto 6.' },
  { grupo: 'muy-buenos', id: 'elemental-de-sangre', quienes: [{ es: 'Elemental de sangre', en: 'Blood Elemental', de: 'LiquidElementalBlood', t: ['sangre'], zonas: ['Aggorat'] }],
    nota: 'No anda suelto. Lleva un Goliat vaal hasta una Sacerdotisa de sangre y espera a que ella lo apuñale: lo que sale es él. Pega despacio y durísimo, y tiene más del triple de vida que una Guardia.' },
  { grupo: 'a-mano', id: 'asesino-orok', quienes: [{ es: 'Asesino orok', en: 'Orok Throatcutter', de: 'CannibalTribeDagger', t: ['orok'], zonas: ['Sandswept Marsh', 'The Venom Crypts'] }, { es: 'Asesino azak', en: 'Azak Throatcutter', de: 'VaalSavageDagger_', zonas: ['The Matlan Waterways', 'The Azak Bog'] }],
    nota: 'Corre y ataca deprisa. No tiene nada más que su golpe normal, y le basta.' },
  { grupo: 'a-mano', id: 'soldado-de-terracota', gente: 16, quienes: [{ es: 'Soldado de terracota', en: 'Terracotta Soldier', de: 'TerracottaGuardianSceptre', t: ['terracota'], zonas: ['The Lost City'] }],
    nota: 'Anda despacio y aguanta: un 54 % más de vida que una Guardia. El de Las puertas de Halani pide el doble de Espíritu, y ese no te conviene.' },
  { grupo: 'a-mano', id: 'avispa-abrumadora', gente: 71, quienes: [{ es: 'Avispa abrumadora', en: 'Swarming Wasp', de: 'TwilightOrderPlagueSwarm', t: ['avispon'], zonas: ['Arastas'] }],
    nota: 'De los más baratos. Vuela: llega a todas partes y no ocupa sitio alrededor de un jefe.' },
  { grupo: 'a-mano', id: 'enjambre-de-plaga', gente: 10, quienes: [{ es: 'Enjambre de plaga', en: 'Plague Swarm', de: 'PlagueSwarm', t: ['plaga'], zonas: ['Mawdun Quarry', 'Dreadnought'] }],
    nota: 'Lo mismo que la Avispa abrumadora, dos actos antes: vuela, cuesta poco y pega igual.' },
  { grupo: 'a-mano', id: 'saqueador-del-clan-del-sol', quienes: [{ es: 'Saqueador del clan del sol', en: 'Sun Clan Scavenger', de: 'HyenaCentaurSpear', t: ['saqueador', 'carronero'], zonas: ['Vastiri Outskirts', 'The Bone Pits'] }],
    nota: 'Mitad hiena, con lanza. Tiene el doble de vida que una Guardia, corre y arroja la lanza más o menos una vez por pelea. Es de los primeros que puedes llevar.' },
  { grupo: 'a-mano', id: 'jabali-colmillo-siniestro', quienes: [{ es: 'Jabalí colmillo siniestro', en: 'Diretusk Boar', de: 'GoreCharger', t: ['colmillo', 'jabali'], zonas: ['Infested Barrens', 'Chimeral Wetlands'] }],
    nota: 'Embiste cada pocos segundos, y ese golpe es el que más duele.' },
  { grupo: 'ayudan', id: 'rompecostillas', quienes: [{ es: 'Rompecostillas', en: 'Ribrattle', coste: 27, figura: 'rompecostillas', paso: 19, zonas: ['Freythorn'] }],
    nota: 'Maldice a todo lo que se le acerca. En cada zona le toca una maldición, al azar: el enemigo pega un 60 % menos, va un 30 % más lento o pierde un 30 % de resistencia al caos. Dos o tres juntos pueden sumar maldiciones distintas. A un jefe le hacen menos efecto. Tiene que ser el de Villafrey, porque el de otras zonas no maldice. Para que no caiga, la wiki de espectros le pone {Last Gasp}, {Elemental Army} y {Meat Shield II}.' },
  { grupo: 'ayudan', id: 'entusiasta-portaestandarte', gente: 95, quienes: [{ es: 'Entusiasta portaestandarte', en: 'Bannerbearing Zealot', de: 'VaalZealotDaggersBannerPatrolSpectre', figura: 'portaestandarte', marcha: -75, zonas: ['Aggorat'] }],
    nota: 'Planta un estandarte que cura un 5 % de la vida por segundo a los aliados que estén al lado. Dura poco, y para que lo plante otra vez hay que volver a invocarlo: quien lo usa cambia de juego de armas. La wiki de espectros le pone {Magnified Area II} y {Prolonged Duration II}, para que llegue más lejos y dure más. El Portador embalsamado vaal, de La cámara fundida, en el mismo acto, cura solo un 1 %, pero sin que hagas nada.' },
  { grupo: 'sin-medir', id: 'tirador-maraketh', lejos: 1, gente: 64, quienes: [{ es: 'Tirador maraketh', en: 'Maraketh Marksman', coste: 50, paso: 39, t: ['maraketh'], zonas: ["Asala's Dream"] }],
    nota: 'Nuevo en la 1.0, y el que antes vacía un grupo de todos los que hemos medido. Tira desde lejos, anda a tu paso y, cada ocho segundos, una de sus flechas atraviesa a todos y deja tres tornados donde cae. Contra uno solo se queda corto: por eso lo llevan los ejércitos de mapas de la Exploradora, el Mercenario y el Monje. En su zona hay otro soldado, el de la espada: ese no es.' },
  { grupo: 'sin-medir', id: 'cosechador-de-plaga', gente: 1455, quienes: [{ es: 'Cosechador de plaga', en: 'Plague Harvester', de: 'PlagueBringer', t: ['recolector'], zonas: ['Dreadnought', 'Mawdun Quarry'] }, { es: 'Avispa gigante', en: 'Gargantuan Wasp', de: 'TwilightOrderPlagueBringer', zonas: ['Arastas'] }],
    nota: 'El que más llevan los ejércitos de la clasificación. Corre, tiene el doble de vida que una Guardia y se cura al pegar. Por daño no gana: contra uno solo hace menos de la quinta parte que una Guardia por el mismo Espíritu, y su embestida no pega. Es para el final del todo: Maxroll lo deja para quien ya tiene el mejor equipo, con un cinturón del Árbol del Génesis que hace que los golpes de tus esbirros alcancen a los de al lado.' },
  { grupo: 'sin-medir', id: 'especialista-filocortante', quienes: [{ es: 'Especialista filocortante', en: 'Bladelash Transcendent', de: 'VaalHumanoidStalker', figura: 'filocortante', zonas: ['The Black Chambers'] }],
    nota: 'El que Maxroll pone al final en su guía de ejércitos desde el 27-12-2026, en lugar de la Guardia: a partir del nivel 92, y con un cinturón del Árbol del Génesis que hace que cada golpe alcance también a los de al lado. Corre, encadena golpes y cada seis segundos y medio salta sobre el enemigo. Ese salto pega como un golpe normal, así que contra uno solo hace la cuarta parte que una Guardia por el mismo Espíritu. Pero a él sí le sirve toda la velocidad de ataque.' },
  { grupo: 'sin-medir', id: 'fanatico-de-la-chispa', lejos: 1, gente: 404, quienes: [{ es: 'Fanático de caos', en: 'Chaos Zealot', de: 'VaalFlayedSpearLightningUltimatium_', figura: 'fanatico', t: ['fanatico'], zonas: ['The Temple of Chaos'] }, { es: 'Fanático potenciado', en: 'Powered Zealot', de: 'VaalZealotSpearLightning', zonas: [], donde: 'mapas con grupos de vaal' }],
    nota: 'Lanza Chispa. Casi todos le ponen {Wildshards II} y {Pierce III}, para que atraviese grupos enteros. Hay varios con el mismo nombre, que van con dagas, bastón o lanza: el bueno suelta chispas y, de vez en cuando, una bola grande de rayo azul.' },
  { grupo: 'sin-medir', id: 'subordinado', gente: 119, quienes: [{ es: 'Subordinado', en: 'Subservant', coste: 32, figura: 'subordinado', paso: 11, marcha: 350, zonas: ['Den of Pleasure'] }],
    nota: 'Nuevo en la 1.0. Cada seis segundos salta encima del enemigo, y ese salto pega como un golpe normal. Contra uno solo hace menos de un tercio que una Guardia por el mismo Espíritu. La wiki de espectros lo tiene entre sus diez mejores.' },
  { grupo: 'sin-medir', id: 'arquera-cultista', lejos: 1, gente: 7, quienes: [{ es: 'Arquera cultista', en: 'Cultist Archer', de: 'PictFemaleBow', figura: 'cultista', zonas: ['Freythorn'] }],
    nota: 'Tira desde lejos: uno de cada cuatro disparos atraviesa a todo el grupo, y cada poco deja caer flechas tóxicas. Contra uno solo pega menos que las de arriba. También está entre los diez de la wiki. Vive en el acto 1, así que tocará volver a por ella.' },
  { grupo: 'sin-medir', id: 'cangrejo-tropical', lejos: 1, gente: 39, quienes: [{ es: 'Cangrejo tropical, el grande', en: 'Quill Crab', de: 'QuillCrabBigTropical', figura: 'cangrejo', zonas: ['Whakapanu Island'] }],
    nota: 'Dispara ráfagas de púas, y cada una deja un charco de hielo donde da. Es quien pone el hielo para la Fractura de Navira, en la guía de la Hechicera. Hay dos tamaños: el grande tiene más vida y pega más, y el pequeño cuesta menos.' }
];
// Los que salen altos en la tabla o en la clasificación y no te sirven
const NO = [
  { es: 'Excavador fervoroso', en: 'Zealous Excavator', nota: 'Las cuentas lo ponen arriba, pero se inmola. Mientras revive, no pega nadie.' },
  { es: 'Emboscador del risco', en: 'Crag Leaper', nota: 'Según los datos sería el segundo. En partida pasa más tiempo saltando que pegando. Úsalo de apaño en el acto 2 si tu guía te lo pide, y nada más.' },
  { es: 'Arbalestero levantado', en: 'Risen Arbalest', nota: 'Las cuentas lo ponen alto, pero va a menos de la cuarta parte de tu paso: lo dejas atrás. Al Mercenario le sirve de apaño hasta sus Guardias, y nada más.' },
  { es: 'Corriente, Escupefuego, Degolladora krell y Demoledor corteza negra', en: 'Riptide, Firebreather, Krell Throatgnasher, Blackbark Demolisher', nota: 'En otras listas salen los primeros, con entre siete y diez veces el daño de una Guardia. Es un fallo: en los datos del juego falta cada cuánto atacan, y Path of Building los pone a pegar treinta veces por segundo.' },
  { es: 'Avispa robasangre', en: 'Bloodthief Wasp', nota: 'La llevan 879 personajes, y casi ninguno en un ejército: la sacrifican para lanzar sus hechizos. Apenas hace daño.' }
];
const DESDE = 22; // Vincular espectro no se talla antes
const norma = f => S.pega(f.d) / S.T * (1 + (f.m.critChance || 5) / 100) / 1.05 / S.coste(f.m.spectreReservation), fila = de => { const f = S.filas.find(f => f.id === de || f.id.endsWith('/' + de)); if (!f) throw Error('Criatura sin datos: ' + de); return f; };
// Lo deprisa que va cada una, sobre 100, que es un personaje sin botas. paso: las que no trae Path of Building, de su ficha en la wiki de espectros. marcha: cuánto cambia en su otra postura, de su ficha en poe2db
const TU_PASO = 37, pasos = q => { const v = q.paso || fila(q.de).m.baseMovementSpeed; return [...new Set([v, v * (1 + (q.marcha || 0) / 100)].map(n => Math.round(n / TU_PASO * 100)))].sort((a, b) => a - b); };
const TOPE = norma(fila('VaalGuardMortarLiving')), indice = f => norma(f) / TOPE * 100;
let puesto = 0;
for (const x of LISTA) {
  const [q] = x.quienes; for (const c of x.quienes) { c.sitios = c.zonas.map(zona); c.nivel = Math.min(...c.sitios.map(z => z.nivel)); }
  x.coste = q.coste || S.coste(fila(q.de).m.spectreReservation); x.daño = ['ayudan', 'sin-medir'].includes(x.grupo) ? null : Math.round(indice(fila(q.de)));
  x.desde = Math.max(DESDE, Math.min(...x.quienes.map(c => c.nivel))); x.puesto = x.daño ? ++puesto : null; x.pasos = pasos(q);
}
const enumera = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
// «Ruinas de la jungla y Yermo infestado, acto 3». Dos zonas de actos distintos dicen cada una el suyo, y las del otro lado del portal del tiempo, que son el pasado
const sitio = c => { if (c.donde) return c.donde; const actos = new Set(c.sitios.map(z => z.acto)); return actos.size === 1 ? `${enumera(c.sitios.map(z => z.es))}, ${c.sitios.every(z => PASADO.zonas.includes(z.en)) ? 'en el pasado del ' : ''}acto ${c.sitios[0].acto}` : enumera(c.sitios.map(z => `${z.es}, acto ${z.acto}`)); };
// Las que hacen el papel de otra hasta que llega la buena, en subida.cjs. No tienen ficha, porque son de paso
const DE_PASO = { 'Crag Leaper': { es: 'Emboscador del risco', zonas: ['Vastiri Outskirts'] }, 'Serpent Clan': { es: 'Serpiente del clan', zonas: ['Keth', 'The Lost City'] }, 'Risen Arbalest': { es: 'Arbalestero levantado', zonas: ["Traitor's Passage", 'Buried Shrines'] } };
for (const c of Object.values(DE_PASO)) c.sitios = c.zonas.map(zona);
// De qué criatura sale cada tropa, por su clave en tropas.cjs o, si es de paso, por su nombre en inglés: dónde está y en qué parte de la página se cuenta. Los gorilas no se capturan: solo se doman
const DOMADAS = { sargento: { donde: 'el mapa Ciudad vaal' } }, CAPTURAS = Object.fromEntries(LISTA.flatMap(x => x.quienes.flatMap(c => (c.t || []).map(t => [t, { ...c, ficha: x.id }]))));
const captura = t => {
  const c = DE_PASO[t] || DOMADAS[t] || CAPTURAS[t], tropa = TROPAS[t]; if (!c) return null;
  return { es: DE_PASO[t] ? c.es : tropa.es.replace('Espectro: ', ''), en: DE_PASO[t] ? t : tropa.en.replace('Spectre: ', ''), doma: !!tropa?.pct, sitio: sitio(c), zonas: (c.sitios || []).map(z => z.en), nivel: Math.min(...(c.sitios || [{ nivel: 65 }]).map(z => z.nivel)), camino: camino((c.sitios || []).map(z => z.en)), ficha: DE_PASO[t] ? null : c.ficha || 'domar' };
};
module.exports = { GRUPOS, LISTA, NO, GENTE, DESDE, captura, sitio, enumera };
