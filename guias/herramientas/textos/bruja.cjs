// Textos de la Bruja. Las tropas, sus asistencias y cuántas caben salen de clases/bruja.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, ROMIRA, ninja, mob, cc, video, JOYAS, META, AMANECER, TIMBRE, DOLOR, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, AGARRE, PRISMA, CON_ESCUDO, COLATERAL, porNivel, DELIBERA, HYRRI, SEÑAL_JEFES } = require('./comun.cjs');
const VAULT = { t: 'poe-vault, espectros con Infernalista (Lollash y GhazzyTV)', u: 'https://www.poe-vault.com/poe2/witch/infernalist/spectre-build-guide' };

/* ---------- Lo que se cuenta de cada tropa ---------- */
const NOTA = {
  enjambre: 'Tu verdugo. Rompe la armadura, envenena y remata, y nadie puede apuntarle. Solo pica lo que tengas a 4 metros, o a 5 con la gema al 20 % de calidad: no te quedes lejos. Sobreabundancia saca un enjambre más. Fundición de Uruk es de linaje y costaba {cuesta:Uruk\'s Smelting} el {hoy}. No le pongas Frenesí voraz: pide esbirros que puedan recibir daño, y el 1.0.1 dejó de contar a los insectos.',
  espiritus: 'Calaveras de 5 segundos. Cada hechizo de fuego del Magus saca hasta dos. Contamos con tener la mitad de las que caben.',
  sabueso: 'Quema todo lo que tiene a 2,5 metros. Por eso Inmolar funciona en las demás gemas. Su orden lo hace estallar sobre un objetivo.',
  tormenta: 'Con uno basta. Electrocuta, y con Amplificación excesiva el enemigo recibe un 30 % más de daño mientras dura. Electrocución dobla la probabilidad: según nuestras cuentas, lo tiene así tres de cada cuatro segundos en mapas y nueve de cada diez al final.',
  clerigo: 'Cura a los demás y levanta a los esqueletos caídos. No ataca.',
  bruto: 'Uno, para su orden: un grito que intimida. El enemigo recibe un 10 % más de daño durante 4 segundos.',
  segador: 'Uno, para que Congregación cuente un tipo más.',
  guardia: 'Una Guardia vaal del acto 3. Por lo que cuesta, la tropa suelta que más suma. Con cuatro en lugar de una, a cambio de alguno de los tuyos, haces {va:guardias} andando y {vj:guardias} contra jefes: la gema es la misma.',
  fanatico: 'Uno, y el que lanza chispas. Está en El templo de Caos, en el acto 3: hay varios con el mismo nombre, y el bueno suelta además una bola grande de rayo azul de vez en cuando. Cuenta como un tipo más para Congregación, así que todos los tuyos pegan algo más. Suma poco, alrededor de un 3 % contra jefes y nada contra grupos: es lo último que tienes que ir a buscar.',
  osamenta: 'Saca constructos de los cadáveres. Cada esqueleto tuyo que cae también deja uno, así que funciona contra jefes.',
  eterno: 'Con la Mano de lágrimas negras no gastan Espíritu, no piden cadáver, no caducan y salen siempre potenciados. Pasa al segundo set de armas, levántalos y vuelve al primero, con la gema activada en los dos: si está en uno solo, puede que se vayan al cambiar. Cada uno que levantas te quita un 20 % de tu vida y tu escudo, así que de uno en uno, con el frasco a mano y antes de la pelea. La calidad de la gema sube lo que ganan por ir potenciados.',
  guerrero: 'Los dos que regala el Cetro traqueteante. Reciben los golpes y sirven de estaca para la ofrenda.'
};
// Tropas que solo llevas hasta que llega la buena
const ANTES = { tirador: 'Tus arqueros de los dos primeros actos. Se tallan desde el nivel 1 y disparan de lejos. Cuando tengas tu tropa, quítalos y dale a ella todo el Espíritu.' };
// Asistencias de las tropas cuyo daño no cuenta
const APOYO = { guerrero: ['Sacrificial Lamb II', 'Elemental Army', 'Last Gasp', 'Deathmarch', 'Meat Shield II'], clerigo: ['Rapid Casting II', 'Last Gasp', 'Minion Mastery', 'Elemental Army', 'Deathmarch'] };
const MAGUS = { g: 'Demon Magus', n: 'Lo da la ascendencia', aux: ['Living Bomb', 'Flame Wall', 'Elemental Weakness', 'Frost Bomb', 'Loyalty'], sueltos: 1, nota: 'Lanza solo lo que le engarces, también andando. Bomba viviente y Muro de fuego sacan las calaveras, Debilidad elemental maldice y Bomba de escarcha expone. El maná lo pagas tú, a mitad de precio: deja las dos de fuego a nivel bajo, porque las calaveras no dependen de él. Las otras dos, súbelas: a nivel bajo no afectan a enemigos de nivel alto. Lealtad es una asistencia, y es para ti: el Magus se queda con un 10 % de cada golpe que te den.' };
// Frost Thunder: el mismo Magus, sin fuego
const MAGUS_DE_HIELO = { ...MAGUS, aux: ['Comet', 'Orb of Storms', 'Elemental Weakness', 'Frost Bomb', 'Loyalty'], nota: 'Lanza solo lo que le engarces, también andando, y pega un 15 % más por cada hechizo distinto. Lo que vale son Debilidad elemental, que maldice, y Bomba de escarcha, que expone: entre las dos, alrededor de una quinta parte del daño de todo el ejército. Súbelas con tu nivel, porque a nivel bajo no afectan a enemigos de nivel alto. Cometa cae en un círculo de 2,8 metros y pide nivel 41. Es lo más vistoso y suma poco, entre un 1 y un 4 %. El maná lo pagas tú, a mitad de precio: si te quedas sin él, quita Cometa, que es el más caro. Lealtad es una asistencia, y es para ti: el Magus se queda con un 10 % de cada golpe que te den.' };
const DESESPERACION = { g: 'Despair', n: 'Sin Espíritu', aux: ['Heightened Curse', 'Magnified Area II', 'Efficiency II'], nota: 'El Poder profano hace que mucho de tu daño sea de caos, y esta maldición quita un 49 % de resistencia a nivel 20.' };

/* Cada pieza: h, hueco; inv, su nombre en el juego; u, el único en inglés; es, cómo se llama; desde, el nivel en que sustituye a antes; t, lo que se cuenta de ella.
   Lo que sigue lo leen la lista por etapas y el filtro. base: con qué base cae una rara. engarces: los que el cálculo no cuenta, por etapa si no valen siempre. alt: otros únicos que sirven. con: la pieza que la hace falta. clave: por qué va, cuando no se nota en el daño.
   El precio no se escribe: sale de precios.json */
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', alt: ['Prism Guardian'], t: TIMBRE + RUNA + ' Si te matan, cámbialo por un escudo Guardián prismático, desde nivel 65: pierdes daño y ganas bloqueo, resistencias, 50 de Espíritu y de 20 a 30 de Destreza. Es lo que lleva el 77 % de los Infernalistas con enjambre.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro traqueteante raro', base: ['Rattling Sceptre'], mejora: { base: 'Omen Sceptre', variante: 'augurio' }, t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. Es la base que da los guerreros esqueleto: no se tallan de una gema. Engarza Ídolos del primate en todos los huecos.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu e Inteligencia. Amanecer envolvente sigue dando más Espíritu, si aguantas sin las defensas de una rara.' },
  { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Resistencias, y Destreza o Inteligencia si te falta para las asistencias.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y los espectros lo son: con el mismo Espíritu llevas uno más por cada cuatro. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Aquí es donde más atributos caben: busca Inteligencia y «a todos los atributos».' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad, probabilidad de crítico y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. En mapas es, con el cetro y el amuleto, lo que más se nota.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];
// mas: lo que solo lleva esta build, detrás de las dos manos
const equipo = (cambios = {}, mas = []) => EQUIPO.map(o => cambios[o.h] ? { h: o.h, inv: o.inv, ...cambios[o.h] } : o).toSpliced(2, 0, ...mas);
const MANO = { h: 'Segundo set de armas', inv: 'Offhand2', u: 'Hand of Weeping Black', es: 'Mano de lágrimas negras', clave: 'Con ella se levantan los zombis. No pelees con ella puesta.', t: 'Desde nivel 26. Levantar zombi no pide cadáver, y los zombis salen potenciados y duran para siempre. No da Espíritu ni niveles: por eso va detrás, y delante siguen tu cetro y tu mazo. El mazo vale para los dos sets: en el inventario, haz clic derecho sobre el «I» que lleva encima, y los zombis saldrán también con sus niveles. En el panel de habilidades, deja Levantar zombi activada en los dos sets, y el resto de tus tropas solo en el I, que es donde está el Espíritu del cetro. Es lo que cuentan en el foro oficial quienes llevan los lobos de Acometida: se van al cambiar si su gema está en uno solo. Como entonces el juego usa el set que lleves puesto, cambia tú antes de levantarlos.' };
const UMBILICUS = { es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], desde: 85, antes: { u: 'Umbilicus Immortalis', es: 'Umbilicus Immortalis', clave: 'Con él, los zombis no pueden morir.', t: 'Desde nivel 24. Tus no muertos no pueden morir, y tu frasco de vida también los cura. Pegan un 5 % menos por cada 5 % de vida que les falte, así que úsalo.' }, t: '+2 a esbirros y eficiencia de reserva. Hasta que encuentres uno bueno, quédate con el Umbilicus: contra un jefe que barre el suelo, vale la pena también al final.' };

/* ---------- La ascendencia que comparten los ejércitos de Infernalista ---------- */
const INFERNALISTA = [
  [13174, 'Va lo primero. El Magus demonio saca las calaveras, maldice y expone sin que toques nada.'],
  [17754, 'Un sabueso gratis. Mantiene ardiendo a lo que tenga cerca, y el resto del ejército pega más a lo que arde.'],
  [18348, 'Reparte el daño que recibes hacia el fuego, que es la resistencia que vas a subir. Además abre el paso a la siguiente.'],
  [46644, 'Con 2.000 de vida son 80 de Espíritu. Te reserva un tercio de la vida: cógela cuando tengas algo de escudo de energía.']
];
const VASALLO_DE_HIELO = [[13174, 'Va lo primero. El Magus demonio maldice, expone y deja caer cometas sin que toques nada.'], [17754, 'Un sabueso gratis. Es lo único de fuego del ejército, y con Adaptación al rayo una parte de su mordisco también es rayo.'], ...INFERNALISTA.slice(2)];
const AMANECER1 = 'Compra Amanecer envolvente en cuanto puedas: 100 de Espíritu sin nivel mínimo. Costaba {cuesta:Enfolding Dawn} el {hoy}.', ENJAMBRE10 = 'Nivel 10: Enjambre voraz. ' + REY, TIMBRE16 = 'Nivel 16: Timbre de trinchera en una mano y el cetro en la otra. Pide 31 de Fuerza: con los nodos de atributo la tienes en el punto {fuerza}; antes, si tu equipo lleva algo.';
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const MAGO41 = 'Nivel 41: un Mago de tormentas. Ocupa el sitio de uno de tu tropa, y a cambio electrocuta por todos.', UTZAAL = 'Al cruzar el portal del tiempo, al final del acto 3, estás en Utzaal. Captura allí una Guardia vaal de las que tiran granadas', DE_HORMIGA = UTZAAL.replace('allí una', 'allí, con otra gema Vincular espectro, una') + ', y pásale todo el Espíritu de las hormigas.', HORMIGA34 = 'Acto 3: talla Vincular espectro y captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Captura antes de engarzar: sin monstruo, la gema casi no admite asistencias. Pásale todo el Espíritu de los Tiradores: por lo mismo, las hormigas matan bastante más.', AL_PASAR = ' Hazlo al pasar: cuando derrotes a Doryani, el portal se apaga.';
const GUARDIA43 = UTZAAL + ', aunque no te haga falta hasta los mapas: allí irá suelta entre los tuyos.' + AL_PASAR;
const MANO26 = 'Nivel 26: compra la Mano de lágrimas negras y ponla en el segundo set de armas. Engarza Levantar zombi y déjala activada en los dos sets. Pasa al segundo, levanta los diez, de uno en uno y con el frasco de vida a mano, y vuelve al primero. De cinturón, el Umbilicus Immortalis: con él no pueden morir.';
const campana = pasos => porNivel({ 2: AMANECER1, 10: ENJAMBRE10, 16: TIMBRE16, 22: 'Primera ascendencia: Vasallo de K\'Tash. Talla Espíritus encolerizados con otra gema de espíritu: hay una segura en la Tumba dorada de La ciudad perdida. Dale al Magus un hechizo de fuego y las calaveras saldrán solas.', 38: 'Segunda ascendencia: Cancerbero leal, tu sabueso.', 41: MAGO41, 52: 'Nivel 52: Clérigo y Bruto.', 66: 'Tercera ascendencia, ya en mapas: Carne alterada.', 75: 'Cuarta ascendencia, hacia el nivel 75: Voluntad de Beidat. Son unos 70 de Espíritu más para la tropa.', ...pasos });
const DE_ESPERA = { hormiga: 'Tu tropa desde el acto 3 hasta que tengas Guardias. Muerde muy deprisa y cuesta poco. Está en el presente, en las Ruinas de la jungla y en el Yermo infestado: sirve también si el portal del tiempo ya se te ha cerrado.' };
const VIDA = 'La Voluntad de Beidat te reserva un tercio de la vida. Si te matan, cámbiala por dos sabuesos más y conserva la vida entera.';
const PIROMANO = 'Con Disparo múltiple II tira tres bombas en lugar de una, algo más flojas. Con Inmolar no prende al enemigo, pero de eso se encarga el sabueso.';
const GUARDIA = 'Se captura en Utzaal, en el pasado del acto 3. Hay varias: busca la que tira granadas. Mientras tanto no uses Exhumar, que deshace el cadáver. Captúrala antes de engarzar: Vincular espectro casi no admite asistencias. Cuesta 32 de Espíritu de base.';

module.exports = {
  NOTA, APOYO, ANTES,
  clase: {
    n: 'Bruja', en: 'Witch', lema: 'Once ejércitos. Diez comparten árbol y ascendencia, así que cambias de tropa cambiando gemas.',
    builds: ['bruja-cortejo', 'bruja-frost-thunder', 'bruja-tormenta', 'bruja-liche', 'bruja-brutos', 'bruja-guerreros', 'bruja-desgarradores', 'bruja-fuego', 'bruja-magos', 'bruja-tiradores', 'bruja-zombis'],
    nucleo: {
      intro: 'Por debajo, una Bruja invocadora es siempre la misma. Estas piezas van en casi todos los ejércitos. Encima pones tu tropa, que se lleva el Espíritu que sobre, y un comodín. El juego te deja nueve huecos de gemas, y así se llenan.',
      piezas: [
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { t: 'espiritus', papel: 'Las calaveras', d: 'El Magus las saca por ti, unas siete a la vez. El Liche no tiene Magus: tendría que lanzar fuego sin parar, así que no las lleva. Sin ellas pierdes {sin:espiritus}.' },
        { g: 'Demon Magus', papel: 'Tus manos', d: 'Saca calaveras, maldice y expone mientras tú andas. Es lo que te deja las manos libres.' },
        { t: 'sabueso', papel: 'La antorcha', d: 'No gasta Espíritu ni hueco. Con el enemigo ardiendo, Inmolar da un 30 % del daño como fuego. Sin él pierdes {sin:sabueso}.' },
        { t: 'tormenta', papel: 'La chispa', d: 'Todo tu ejército pega más a lo que él electrocuta. Sin él pierdes {sin:tormenta}.' },
        { t: 'clerigo', papel: 'El médico', d: 'No tiene ningún ataque, así que no existe un ejército de clérigos: es apoyo dentro de los demás. Un segundo te da más aguante, no más daño.' },
        { t: 'bruto', papel: 'El grito', d: 'Solo hace falta contra jefes. Sin él pierdes {sin:bruto}.' },
        { t: 'osamenta', papel: 'Tu mano contra jefes', d: 'Andando no la necesitas. Contando los jefes, sin ella pierdes {sin:osamenta}.' },
        { g: 'Pain Offering', papel: 'El tambor', d: 'La clavas en un guerrero cada 6 segundos en las peleas largas.' },
        { es: 'Cetro de augurio', en: 'Malice', n: 'Opcional, y solo al final', papel: 'Lo que queda por mejorar', d: 'Con todo lo demás hecho, ponlo en lugar del Cetro traqueteante. Da Malicia, un aura sin Espíritu: tu ejército pasa del 5 al 15 % de críticos. A cambio pierdes los dos guerreros, y la ofrenda se clava en otro de tus esqueletos. Haces {va:augurio} andando y {vj:augurio} contra jefes. Quédate con el tuyo si los guerreros son tu tropa.' },
        { es: 'Zombis de la Mano', en: 'Hand of Weeping Black', n: 'Opcional, sin Espíritu', papel: 'Lo más barato que puedes añadir', d: 'Un cetro único que costaba {cuesta:Hand of Weeping Black} el {hoy}. Va en el segundo set de armas y solo sirve para levantar diez zombis que no caducan; luego vuelves a tu cetro. Ocupan el hueco del comodín. Haces {va:zombis} andando y {vj:zombis} contra jefes. Los que no mueren, Hueste impía y Cortejo fúnebre ya los llevan.' },
        { ...ESTANDARTE_JEFES('Para hacerles sitio, deja el Clérigo y el Bruto. En Muro de brutos, el Clérigo y el Desgarrador; en El aquelarre, el Clérigo y las Guardias; en Cortejo fúnebre, el Clérigo y las calaveras.'), n: 'Opcional, 30 de Espíritu y dos huecos' },
        SEÑAL_JEFES('Para hacerle sitio, deja el Clérigo. No cabe con la Mano de lágrimas negras, que ocupa ese set.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      columnas: [['infernal', 'Un sabueso y pacto'], ['jauria', 'Tres sabuesos'], ['pactos', 'Dos pactos'], ['liche', 'Liche'], ['sangre', 'Maga de sangre']],
      textos: [
        ['Infernalista, un sabueso y un pacto', 'La de nuestras guías: Magus, un sabueso, Carne alterada y Voluntad de Beidat. Es la mejor Infernalista, o empata, con todos los ejércitos, y la que menos te pide: el Magus maldice por ti. Hay 926 personajes con sabueso, y el 76 % lleva también la Voluntad.'],
        ['Infernalista, tres sabuesos', 'Cambia la Voluntad por dos sabuesos más. Pierdes el Espíritu del pacto y conservas la vida entera. Con esqueletos apenas se nota; con espectros, sí. Empieza por aquí si te matan mucho.'],
        ['Infernalista, dos pactos', 'Cambia el sabueso por la Mano de Beidat, que reserva otro tercio de tu vida y lo convierte en escudo de energía. Tú aguantas más, pero nadie quema y el ejército pega menos.'],
        ['Liche', 'Poder profano para todos: el ejército gana del 30 al 48 % del daño como caos. No tiene Magus, así que pierde las calaveras y maldices tú. Con espectros y con zombis empata con la Infernalista. Con esqueletos va un poco por detrás; con fuego y magos, bastante más.'],
        ['Maga de sangre', 'La que menos suma. Lo que maldices pierde un 15 % de vida, y no compensa.'.slice(0, -1) + '. Dominar levanta durante 15 segundos hasta 12 monstruos que mates malditos: no lo contamos, porque depende de qué mates.'],
        ['Liche abisal', 'Fuera. No tiene el Conducto nigromántico, que es lo que hace bueno al Liche. Y dos de sus pasivas van contra un ejército: una cambia tus esqueletos por almas para ti y otra hace que las ofrendas te mejoren a ti.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', gema: { deja: 'clerigo' },
      intro: 'Con escudo de energía. El árbol lo multiplica por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera, y la vida no la toca. En el casco, los guantes y la armadura busca primero escudo, luego vida.',
      bastante: 'De los 100 Infernalistas con guerreros que acaban de llegar al nivel 90, la mitad pasa de 5.000 de escudo y de 2.000 de vida, y uno de cada cuatro no llega a 3.900 de escudo. El Liche va parecido: la mitad pasa de 5.700.',
      orden: [
        ['Resistencias', RESISTENCIAS + ' Al Infernalista, Carne alterada le pasa a fuego una quinta parte del hielo y del rayo: que empiece por el fuego.'],
        ['Vial de deshielo', DESHIELO + SALE_DE_VIDA + NACIENTE],
        ATRAVIESAN,
        AL_CAOS,
        ['Lealtad en tu Magus', 'Si eres Infernalista, es su quinta asistencia: se queda con un 10 % de cada golpe que te den.' + ROMIRA],
        ['Fuera el anillo', AGARRE + '{anillo}'],
        ['Convalecencia', CONVALECENCIA + 'Quita el Clérigo para hacerle hueco. {gema} La lleva el 71 % de los Infernalistas con enjambre.'],
        ['Un Rompecostillas', 'Un espectro que no pega: maldice a todo lo que se le acerca. En una zona de cada tres, más o menos, el enemigo pega un 60 % menos, y en otra va un 30 % más lento. Se captura en Villafrey, acto 1, con otra gema Vincular espectro. En campaña, el ejército pierde {rompe}.', '../espectros.html#rompecostillas'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA + ' Lo lleva el 77 %.']
      ],
      no: 'Lo que no te conviene es Inoculación al caos, que te deja con 1 de vida. En la ruta va Defensor pesado, que deja pasar un 5 % de cada golpe a través del escudo, y el Liche suma otro 10 % con Forma sin alma: te mataría cualquier cosa.'
    }
  },
  builds: {
    'bruja-zombis': {
      nombre: 'Los que no mueren', asc: 'Witch1', aCambio: 'Aquí, a cambio, maldice el Magus y tú solo andas.', tipo: 'zombis', prueba: 'propia', tropa: 'Zombis y Guardias vaal', para: 'Vas a por jefes, o acabas de empezar y quieres subir con lo que más pega.', empieza: 'Diez zombis que no gastan Espíritu ni caducan desde el nivel 26, sin capturar nada, con un cetro que costaba {cuesta:Hand of Weeping Black}.',
      resumen: '{uds:eterno} zombis que no gastan Espíritu, y {uds:guardia} Guardias vaal con todo el que sobra. Los zombis salen de un cetro único que costaba {cuesta:Hand of Weeping Black} el {hoy}. El truco es no pelear con él: va en el segundo set de armas, levantas el ejército y vuelves a tu cetro y a tu mazo.',
      uso: 'El 27-12-2026, 86 personajes de nivel 80 o más llevaban la Mano de lágrimas negras. 46 la tienen en el segundo set de armas, y 40 de ellos, con otro cetro delante. Por eso creemos que los zombis siguen en pie al cambiar. Solo 4 los juntan con Guardias vaal. El reparto y las cuentas son nuestros.',
      fuentes: [ninja('items=Hand+of+Weeping+Black', 'quién lleva la Mano,', '27-12-2026'), { t: 'poe2db, Mano de lágrimas negras', u: 'https://poe2db.tw/es/Hand_of_Weeping_Black' }, { t: 'poe2db, Levantar zombi', u: 'https://poe2db.tw/es/Raise_Zombie' }, { t: 'poe2db, Umbilicus Immortalis', u: 'https://poe2db.tw/es/Umbilicus_Immortalis' }],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], subida: ['tirador'], notas: { guardia: GUARDIA + ' Se llevan todo el Espíritu que los zombis no gastan. Disparo múltiple les da dos granadas más.' + DELIBERA('Adaptación al caos') + HYRRI },
      equipo: equipo({ Cinturón: UMBILICUS }, [MANO]),
      campana: campana({ 1: 'Niveles 1 a 25: Tiradores esqueleto y Exhumar.', 26: MANO26, 43: UTZAAL + '. Pásale el Espíritu de los Tiradores.' + AL_PASAR + ' ¿Se te ha pasado? Sigue con ellos: con los zombis, en campaña matas más que cualquier ejército de esqueletos.', 52: 'Nivel 52: Clérigo y Bruto.' }),
      mapas: ['Levanta los zombis al entrar, antes del primer grupo. Luego anda a tu paso: las granadas limpian lo pequeño y los zombis alcanzan a lo que aguanta de pie.', '¿Los grupos te llegan encima? Es lo que peor lleva. Cortejo fúnebre es este mismo personaje con parte de las Guardias cambiadas por Magos de escarcha: cambias una gema y ya está.'],
      jefes: ['Zombis en pie, Ofrenda de dolor, orden del Bruto y Exhumar sobre lo que vaya cayendo.', 'Si te caen varios, sepárate antes de volver a levantarlos. Al cambiar de arma te quedas sin el Espíritu del cetro, y las tropas que pagas con él se van hasta que vuelves.', 'Contra un jefe que barre el suelo, el Umbilicus Immortalis: no pueden morir y hacen de muro.'],
      debil: ['Contamos que los zombis no suben de nivel al volver al cetro bueno. Si suben, harías {va:suben} andando y {vj:suben} contra jefes.', 'Los zombis van a dos tercios de tu paso. Si cruzas el mapa corriendo, llegas solo.', 'Levantar los {uds:eterno} cuesta casi dos veces y media tu vida y tu escudo juntos. Hazlo antes de la pelea, no durante.', 'Contamos que pegan cuatro quintas partes del tiempo. Aunque fuera una sola de cada cinco, seguiría por delante de Legión vaal contra un jefe.', VIDA]
    },
    'bruja-cortejo': {
      nombre: 'Cortejo fúnebre', asc: 'Witch1', tipo: 'zombis', prueba: 'propia', cara: 'escarcha', tropa: 'Zombis, Magos de escarcha y Guardias', para: 'Quieres un solo personaje para mapas y para jefes, o vas a farmear con rareza puesta.',
      resumen: '{uds:escarcha} Magos de escarcha congelan al grupo, {uds:guardia} Guardias vaal lo rematan con granadas y {uds:eterno} zombis tumban a los grandes. Los zombis no gastan Espíritu: salen de un cetro único que costaba {cuesta:Hand of Weeping Black} el {hoy}. Repartiendo el Espíritu de otra manera limpia mapas mejor que ninguna, o pega a un jefe casi como Los que no mueren, con el mismo árbol y el mismo equipo.',
      uso: 'La mezcla es nuestra. De los 86 personajes con la Mano de lágrimas negras que había el 27-12-2026, ninguno manda un ejército de Magos de escarcha: el que los lleva, lleva uno suelto. Los magos vienen de Frost Thunder, la idea de Ghenwy, y los zombis, de Los que no mueren.',
      fuentes: [ninja('items=Hand+of+Weeping+Black', 'quién lleva la Mano,', '27-12-2026'), { t: 'poe2db, Mano de lágrimas negras', u: 'https://poe2db.tw/es/Hand_of_Weeping_Black' }, { t: 'poe2db, Mago de escarcha esqueleto', u: 'https://poe2db.tw/es/Skeletal_Frost_Mage' }],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], subida: ['tirador'],
      notas: {
        escarcha: 'Los que congelan. Pegan al instante desde ocho metros, y con Encadenamiento III cada esquirla salta a dos enemigos más. No les pongas Concentración elemental: pega más, pero con ella no congelan.',
        guardia: GUARDIA + ' Se llevan lo que dejan los magos. Con el grupo quieto, las granadas no fallan.' + HYRRI,
        tormenta: 'Dos, para que el enemigo esté electrocutado casi siempre. Con Amplificación excesiva recibe un 30 % más de daño de todos los tuyos.',
        enjambre: 'Tu verdugo. Rompe la armadura, y con Armadura frágil esa armadura rota cuenta también para el hielo: tus Magos de escarcha pegan un 25 % más. Solo pica lo que tengas a 4 metros, o a 5 con la gema al 20 % de calidad. Fundición de Uruk es de linaje y costaba {cuesta:Uruk\'s Smelting} el {hoy}.'
      },
      equipo: equipo({ Cinturón: UMBILICUS }, [MANO]),
      campana: campana({ 1: 'Niveles 1 a 25: Tiradores esqueleto y Exhumar.', 26: MANO26, 43: UTZAAL + '. Pásale el Espíritu de los Tiradores.' + AL_PASAR, 52: 'Nivel 52: Clérigo.', 65: 'Nivel 65, ya en mapas: talla Magos de escarcha y dales el sitio de casi todas las Guardias. Y otro Mago de tormentas.' }),
      mapas: ['Levanta los zombis al entrar, antes del primer grupo. Luego anda sin parar: los magos congelan lo que se acerca y nadie espera a nadie.', 'Tres repartos y un solo personaje. Para farmear, todo el Espíritu a los magos: a un grupo le queda {vg:mapas} menos de tiempo para pegarte, y haces {va:mapas} andando. Para un jefe que se te resiste, todo a las Guardias: {vj:jefes} contra él. Solo cambias a quién le das el Espíritu.'],
      jefes: ['Zombis en pie, Ofrenda de dolor y Exhumar sobre lo que vaya cayendo.', 'Si te caen varios, sepárate antes de volver a levantarlos. Al cambiar de arma te quedas sin el Espíritu del cetro, y las tropas que pagas con él se van hasta que vuelves.'],
      debil: ['Contamos que los zombis no suben de nivel al volver al cetro bueno. Si suben, harías {va:suben} andando y {vj:suben} contra jefes.', 'Los zombis van a dos tercios de tu paso: en un mapa a la carrera, quien limpia son los magos.', 'Tienes que levantar el ejército en cada mapa. Los {uds:eterno} cuestan casi dos veces y media tu vida y tu escudo juntos.', 'Lleva las nueve gemas llenas. Si quieres Convalecencia, quita el Clérigo.', VIDA]
    },
    'bruja-frost-thunder': {
      nombre: 'Frost Thunder', asc: 'Witch1', tipo: 'esqueletos', prueba: 'propia', tropa: 'Magos de hielo y de tormenta', para: 'Vas a mapas y quieres que los grupos caigan antes de tocarte.',
      resumen: '{uds:escarcha} Magos de escarcha y dos de tormentas. Pegan al instante desde ocho metros, sus golpes saltan de un enemigo a otro y el raro del grupo casi siempre se congela. De todos los ejércitos de estas guías, es el que menos tiempo le deja a un grupo de mapa para pegarte. Contra uno solo es la que menos pega de la clase, y tiene arreglo: está en «Cómo se juega».',
      uso: 'La idea es de Ghenwy, y las cuentas, nuestras. En poe.ninja había 278 Infernalistas con los dos magos, pero la mayoría lleva además Clérigo, Tiradores y Guerreros: parece uno de cada tipo para Congregación, no un ejército de magos como este. Maxroll publicó una guía de cada mago para las primeras versiones del juego; para la 1.0 no hemos encontrado ninguna.',
      fuentes: [ninja('skills=Skeletal+Frost+Mage,Skeletal+Storm+Mage', 'personajes', '27-12-2026'), { t: 'Maxroll, Magos de escarcha con Infernalista, de enero de 2025', u: 'https://maxroll.gg/poe2/build-guides/frost-mage-infernalist-build-guide' }, { t: 'poe2db, Cetro de ira y Fulminación', u: 'https://poe2db.tw/es/Fulmination' }, cc('witch')],
      ascendencia: VASALLO_DE_HIELO, extras: [MAGUS_DE_HIELO, DOLOR], subida: ['tirador'],
      notas: {
        escarcha: 'Tu tropa desde el nivel 14, y los que congelan. Cada esquirla estalla al dar, y con Encadenamiento III salta a dos enemigos más. No les pongas Concentración elemental: pega más, pero con ella no congelan. Su orden, Armadura de hielo, da a tus esbirros un 40 % menos de daño de golpes durante 4 segundos.',
        tormenta: 'Con dos te basta hasta el final. Su rayo salta a dos enemigos más, y a los que electrocuta les entra un 30 % más de daño, por Amplificación excesiva. Con el doble matas lo mismo, y al raro lo congelas menos veces.',
        enjambre: 'Ni hielo ni rayo, y aun así se queda: sin él pierdes {sin:enjambre} del daño. Rompe la armadura, y con Armadura frágil esa armadura rota cuenta también para el hielo: tus Magos de escarcha pegan un 25 % más. Solo pica lo que tengas a 4 metros, o a 5 con la gema al 20 % de calidad. Fundición de Uruk es de linaje y costaba {cuesta:Uruk\'s Smelting} el {hoy}.',
        sabueso: 'Lo único de fuego. Adaptación al rayo le da un 25 % de su daño como rayo; su aura sigue quemando todo lo que tiene a 2,5 metros.'
      },
      equipo: equipo({ 'Mano secundaria': { es: 'Cetro traqueteante raro', base: ['Rattling Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. Engarza Ídolos del primate en todos los huecos. Hay dos bases que probaríamos con este ejército, porque su aura le viene al pelo. El Cetro cerrado, desde nivel 36, escarcha a todo lo que tienes cerca y hace que congelarlo cueste entre un 10 y un 20 % menos. El Cetro de ira, desde el 49, reparte una cuarta parte de cada golpe a un electrocutado entre otros ocho que también lo estén. El texto no aclara si lo hace con los golpes de tus esbirros. Si lo hace, cada grupo caería entre un 10 y un 25 % antes. Con cualquiera de los dos pierdes los dos Guerreros y un 6 % del daño. El que no compensa es el único, Mano de la muerte, que costaba {cuesta:Death\'s Hand}: hace que todo el daño de tus esbirros congele, pero no trae niveles y pierdes cerca de la mitad del daño.' } }),
      campana: campana({ 1: 'Niveles 1 a 13: Guerreros del cetro y Tiradores esqueleto. Todavía no hay magos.', 14: 'Nivel 14: Magos de escarcha. Pásales todo el Espíritu de los Tiradores. Desde aquí, la mitad o más de cada grupo se queda congelada antes de morir, y el raro, casi siempre.', 22: 'Primera ascendencia: Vasallo de K\'Tash. Dale al Magus Bomba de escarcha y Orbe de tormentas, y Debilidad elemental en cuanto la talles. Aquí no van las calaveras de los demás ejércitos.', 41: 'Nivel 41: dos Magos de tormentas, que son los que llevarás siempre, y Cometa para el Magus.', 52: 'Nivel 52: Clérigo. El Bruto te cabe mejor al final: en mapas, su Espíritu rinde más en magos.', 65: 'Nivel 65, ya en mapas: captura un Fanático de caos, el que lanza chispas. Está en El templo de Caos, donde se hace la segunda prueba.' }),
      mapas: ['Te sobra un hueco de gema, y lo mejor que cabe en él no es de hielo: diez zombis levantados con la Mano de lágrimas negras, un cetro único que costaba {cuesta:Hand of Weeping Black} el {hoy} y va en el segundo set de armas. Haces {va:zombis} andando y {vj:zombis} contra jefes, y los magos siguen congelando igual. Cómo se levantan está en la guía de Cortejo fúnebre, que nació de esta.', 'Tus magos llegan a ocho metros y el enjambre, a cuatro. Si un grupo te da miedo, quédate a ocho: sin el enjambre y sin tu presencia cae más despacio, en unos dos segundos en los primeros mapas y en menos de uno al final, y el raro se congela igual. Contra un raro suelto, acércate.', 'Si te falta daño contra uno solo, lo que más sube no es de hielo: Espíritus encolerizados, y en el Magus, Muro de fuego y Bomba viviente en lugar de Cometa y Orbe de tormentas. Haces {va:calaveras} andando y {vj:calaveras} contra jefes. Contra un grupo casi no se nota.'],
      jefes: ['Aquí la mitad del daño es de Exhumar: úsalo sobre lo que vaya cayendo, con la Ofrenda de dolor y la orden del Bruto.', 'Un jefe también se congela, 4 segundos. Después le cuesta seis veces más durante otros 14: guarda la Ofrenda para cuando lo veas quieto.', 'Si uno se te resiste, pon las gemas de Los que no mueren. Comparte árbol con esta, y contra un jefe hace el triple.'],
      debil: ['Mientras subes, a un enemigo solo le hace {campana:bruja-tormenta} de daño que Legión vaal, y en campaña lo que te frena son los jefes. Si ya vas con ella, cambia al llegar a mapas.', 'Los jefes finales resisten un 50 % del daño elemental, y aquí casi todo lo es.', 'Cuenta con que cada golpe salte a dos enemigos más, que es lo que dice Encadenamiento III. Si no saltara, los grupos tendrían bastante más tiempo para pegarte, y aun así seguiría por delante de los que no llevan estos magos.', 'No paraliza. Aunque todos tus magos fueran de tormentas y llevaran Paralizar, un raro de mapa moriría antes. Congelarlo con Magos de escarcha pide dos veces y media menos daño.', VIDA]
    },
    'bruja-tormenta': {
      nombre: 'Legión vaal', asc: 'Witch1', tipo: 'espectros', prueba: 'publicada', tropa: 'Guardias vaal', para: 'Quieres espectros que te sigan de mapa en mapa sin levantar nada, y no te importa ir a capturarlos.',
      resumen: 'Espectros capturados. Cada Guardia vaal lanza tres granadas cada dos segundos, y al final llevas {uds:guardia}. El Magus demonio saca calaveras, maldice y expone por su cuenta.',
      uso: 'La guía de espectros de GhazzyTV y Lollash para la 1.0 empieza también con Guardias vaal. Debajo, el armazón más común: 2.479 personajes llevan Mago de tormentas y el 86 % son Infernalistas.',
      fuentes: [VAULT, video('2nUD-2rnrX8', 'LugoHQ, Guardia vaal de principio a fin'), ninja('class=Infernalist&skills=Skeletal+Storm+Mage'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], subida: ['tirador', 'hormiga'], antes: DE_ESPERA, notas: { guardia: GUARDIA + ' Disparo múltiple les da dos granadas más.' + DELIBERA('Adaptación al caos') + HYRRI },
      equipo: equipo(),
      campana: campana({ 1: 'Niveles 1 a 10: Exhumar y Tirador esqueleto. Mata algo, saca constructos y sigue andando.', 34: HORMIGA34, 43: DE_HORMIGA + AL_PASAR, 52: 'Nivel 52: Clérigo. El Bruto te cabe mejor en mapas: aquí te quitaría dos Guardias de cinco.', 65: 'Nivel 65, ya en mapas: Bruto. Con su orden intimida a los jefes.' }),
      mapas: ['Anda sin correr: las granadas de las Guardias tardan un segundo y medio en estallar. El Magus, el enjambre y las calaveras limpian lo que se mueve.', '¿Los grupos te llegan antes de que estallen? Cambia el Desgarrador suelto y una Guardia por dos Magos de escarcha, con las gemas que llevan en Frost Thunder. A un grupo le queda {vg:escarcha} menos de tiempo para pegarte. A cambio haces {va:escarcha} andando y {vj:escarcha} contra jefes. Si te convence, la guía de Frost Thunder trae los pasos siguientes.', 'Cuando te quepan cuatro Cosechadores de plaga, pruébalos: 84 de Espíritu cada uno, y se capturan en El Acorazado, en el acto 2. Es lo que hacen GhazzyTV y Lollash con buen equipo. Vuelan y atacan sin parar. Nosotros no podemos medirlos: falta un dato de su ataque.'],
      jefes: ['Ofrenda de dolor, orden del Bruto y Exhumar sobre lo que vaya cayendo.', 'Con 3.000 de escudo de energía, cambia el Desgarrador suelto por Convalecencia: el escudo se recarga aunque te peguen.', 'Las granadas quieren un jefe quieto.', '¿Quieres más? Los zombis de la Mano de lágrimas negras entran en el sitio del Desgarrador suelto: haces {va:zombis} andando y {vj:zombis} contra jefes. Así va Los que no mueren, con este mismo árbol.'],
      debil: ['Las granadas fallan contra enemigos que corren.', 'El Clérigo cura a las Guardias, pero no las levanta: solo revive esqueletos.', VIDA]
    },
    'bruja-liche': {
      nombre: 'Hueste impía', asc: 'Witch3', tipo: 'zombis', prueba: 'propia', cara: 'guardia', tropa: 'Zombis y Guardias vaal', para: 'Vas a por jefes, quieres conservar toda tu vida y no te importa maldecir tú.',
      resumen: '{uds:eterno} zombis que no gastan Espíritu y {uds:guardia} Guardias vaal. Son menos que con la Infernalista, y cada uno pega bastante más: el Poder profano da a todo el ejército un 30 % del daño como caos, y hasta un 48 % si juntas maná. Los zombis salen de un cetro único que costaba {cuesta:Hand of Weeping Black} el {hoy} y va en el segundo set de armas.',
      uso: '221 Liches llevan Ofrenda de dolor. El 96 % coge el Conducto nigromántico y el 42 %, el Corazón ennegrecido. La Mano de lágrimas negras la llevan 10, y 3 de ellos, en el segundo set de armas, como aquí. Con Guardias vaal al lado, el reparto es nuestro.',
      fuentes: [ninja('class=Lich&skills=Pain+Offering'), ninja('class=Lich&items=Hand+of+Weeping+Black', 'Liches con la Mano,', '27-12-2026'), mob('lich-minions-animeprincess', 'AnimePrincess, esbirros con Liche')],
      ascendencia: [[26085, 'Poder profano para ti y tus aliados. A cambio pierdes un 5 % del maná por segundo.'], [33570, 'Regenera maná a partir de tu vida y tapa la pérdida del Conducto. Cógela la segunda.'], [2877, 'Con 1.500 de maná, el Poder profano sube de 30 a 48 %.'], [17788, 'Un hueco para una joya rara con el doble de efecto. Una de esbirros con daño y velocidad.']],
      extras: [DOLOR, DESESPERACION], subida: ['tirador', 'hormiga'], antes: DE_ESPERA, notas: { guardia: GUARDIA + ' Se llevan todo el Espíritu que los zombis no gastan.' + HYRRI },
      equipo: equipo({ Cinturón: UMBILICUS, Armadura: { es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu e Inteligencia. No uses Vis Mortis: ya tienes Poder profano y no se suma.' } }, [MANO]),
      campana: porNivel({ 1: 'Niveles 1 a 10: Exhumar y Tirador esqueleto.', 2: AMANECER1, 10: ENJAMBRE10, 16: TIMBRE16, 22: 'Primera ascendencia: Conducto nigromántico. Hasta la segunda, Forma sin alma, lleva siempre un frasco de maná.', 26: MANO26, 38: 'Segunda ascendencia: Forma sin alma. Tapa la pérdida de maná del Conducto.', 41: MAGO41, 34: HORMIGA34, 43: DE_HORMIGA + AL_PASAR, 52: 'Nivel 52: Clérigo y Bruto.', 66: 'Tercera ascendencia, ya en mapas: Corazón ennegrecido.', 75: 'Cuarta ascendencia, hacia el nivel 75: Filacteria cristalina, un hueco para una joya rara.' }),
      mapas: ['Levanta los zombis al entrar, antes del primer grupo. Ofrenda de dolor en los grupos duros y seguir. El Poder profano funciona mientras no estés con poco maná.', 'Las granadas tardan un segundo y medio en estallar. Si los grupos te llegan antes, cambia el Bruto por dos Magos de escarcha, con las gemas que llevan en Frost Thunder: les queda {vg:escarcha} menos de tiempo para pegarte. A cambio haces {va:escarcha} andando y {vj:escarcha} contra jefes.'],
      jefes: ['Zombis en pie, Desesperación, ofrenda, orden del Bruto y Exhumar.', 'Si el maná se hunde, para de lanzar un segundo.'],
      debil: ['Contamos que los zombis no suben de nivel al volver al cetro bueno. Si suben, harías {va:suben} andando y {vj:suben} contra jefes.', '¿No quieres levantar zombis? Con un Desgarrador en su lugar haces {va:solas} andando y {vj:solas} contra jefes.', 'Con poco maná se apaga el Poder profano, y con él un {pierde:Poder profano} % del daño.', 'Sin Magus maldices tú.', 'Tiene su propio árbol: no puedes saltar de aquí a los demás cambiando gemas.', 'Necesita maná en anillos, amuleto y árbol, además de lo de siempre.']
    },
    'bruja-brutos': {
      nombre: 'Muro de brutos', asc: 'Witch1', tipo: 'esqueletos', prueba: 'publicada', tropa: 'Brutos', para: 'Prefieres pocos, grandes y duros.',
      resumen: '{uds:bruto} Brutos, los esqueletos con más vida. Cada golpe pega como tres Guerreros. Cada cuatro segundos lanzan uno más fuerte, que derriba a lo que ya está a punto de caer y suelta una onda de choque.',
      uso: '1.143 personajes llevan Brutos y el 87 % son Infernalistas. La mayoría lleva uno solo, para el grito.',
      fuentes: [ninja('skills=Skeletal+Brute'), video('simovQndX4U', 'Barczi, Brutos en el juego final'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], subida: ['tirador'], notas: { bruto: 'Desde el nivel 52. Todos comparten la orden: un grito de guerra que intimida. Úsala cada 4 segundos contra jefes.' },
      equipo: equipo(),
      campana: campana({ 1: 'Niveles 1 a 30: Tiradores esqueleto.', 31: 'Nivel 31: Desgarradores mientras esperas.', 43: GUARDIA43, 52: 'Nivel 52: Clérigo, y cambia todo el Espíritu a Brutos.' }),
      mapas: ['Golpean despacio, y el primer golpe suele bastar. Deja que el enjambre y las calaveras rematen.'],
      jefes: ['Grito, Ofrenda de dolor y Exhumar. Aturden muy rápido: aprovecha para pegar todo lo que tengas.'],
      debil: ['Hasta el nivel 52 no existe: la campaña la haces con otra tropa.', 'Son pocos: cada uno que cae se nota.', VIDA]
    },
    'bruja-guerreros': {
      nombre: 'Marea de huesos', asc: 'Witch1', tipo: 'esqueletos', prueba: 'publicada', tropa: 'Guerreros y Tiradores', para: 'Quieres una multitud delante de ti y arqueros detrás.',
      resumen: '{uds:guerrero} Guerreros con escudo caminan delante y {uds:tirador} Tiradores disparan por encima. El Guerrero es la tropa de ataque más barata y bloquea un 30 % de los golpes. De los ejércitos de esqueletos, es de los que más daño hacen a los jefes.',
      uso: '2.156 personajes llevan Guerreros esqueleto y el 71 % son Infernalistas. 512 los juntan con Tiradores. Casi todos usan al Guerrero solo de escudo: entre los Infernalistas, un 5 % le pone Frenesí voraz.',
      fuentes: [ninja('skills=Skeletal+Warrior,Skeletal+Sniper'), video('Lt5RgPlmC0M', 'Action RPG, ejército sin botones'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], notas: { guerrero: 'Salen del Cetro traqueteante, no de una gema, así que no gastan hueco. Los dos primeros son gratis. Aquí llevan gemas de daño, no de escudo.', tirador: 'Con Encadenamiento III cada flecha salta a dos enemigos más, con un 40 % menos de daño. Si solo vas a hacer jefes, Brutalidad II en su sitio: {vj:sueltos} de daño. Empalar guarda un 30 % de cada flecha y lo cobra el siguiente golpe del enjambre.' },
      equipo: equipo(),
      campana: campana({ 1: 'Nivel 1: con cualquier Cetro traqueteante ya tienes tu tropa. Mete todo el Espíritu en Guerreros y usa Exhumar sobre los que caigan.', 43: GUARDIA43, 65: 'En mapas, añade los Tiradores y la Guardia vaal.' }),
      mapas: ['Anda. La fila ocupa todo el pasillo y tú vas detrás, con los arqueros.', 'Solo con Guerreros mata {va:solos} andando, y {vj:solos} contra jefes. Si no vas a hacer jefes, quita los Tiradores.'],
      jefes: ['Alrededor de un jefe no caben todos: calculamos que unos 24. Por eso el resto del Espíritu va a Tiradores, que no ocupan sitio.', 'Ofrenda de dolor y orden del Bruto.'],
      debil: ['En pasillos estrechos se estorban.', 'Es la que más cuerpos mueve. Si el juego te va a tirones, elige Brutos.', VIDA]
    },
    'bruja-desgarradores': {
      nombre: 'Furia de huesos', asc: 'Witch1', tipo: 'esqueletos', prueba: 'publicada', tropa: 'Desgarradores', para: 'Quieres esqueletos que corran y peguen cada vez más deprisa.',
      resumen: '{uds:segador} Desgarradores que ganan furia al golpear, y cada punto los acelera. Con la furia al máximo suman un 108 % de velocidad de ataque y un 36 % más de daño.',
      uso: '759 personajes llevan Desgarradores: un 73 % Infernalistas y un 10 % Liches. La mitad les pone Furia III.',
      fuentes: [ninja('skills=Skeletal+Reaver'), video('iIHmU6ygE10', 'Nihilus_Ancients, Desgarradores en la 1.0'), video('HH9QTes8VhM', 'Nihilus_Ancients, árbol y subida'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], subida: ['tirador'], notas: { segador: 'Furia III no se quita nunca: es la que les da furia. Sin ella el ejército baja {quita:segador:Rage III}. Su orden, Enfurecer, también la da, pero les va quitando vida.' },
      equipo: equipo(),
      campana: campana({ 1: 'Niveles 1 a 30: Tiradores esqueleto.', 31: 'Nivel 31: ya puedes tallar Desgarradores. Cambia toda la tropa de golpe.', 43: GUARDIA43 }),
      mapas: ['Anda hacia los grupos, no alrededor. Pegan de cerca, y si pasan cuatro segundos sin golpear empiezan a perder la furia.'],
      jefes: ['Ofrenda de dolor y orden del Bruto. Si el jefe se aleja, llévalos detrás de ti para que no pierdan furia.'],
      debil: ['Contra jefes es de los que menos daño hacen: no caben todos alrededor.', 'Pelean de cerca. Mueren más que los que disparan, y con áreas enormes se nota.', 'Sin nada que golpear no hay furia. Entre grupo y grupo vuelven a empezar.', VIDA]
    },
    'bruja-fuego': {
      nombre: 'Legión de fuego', asc: 'Witch1', tipo: 'fuego', prueba: 'publicada', tropa: 'Pirómanos y calaveras', para: 'Te gustan las explosiones y pelear desde lejos.',
      resumen: '{uds:piromano} Pirómanos que tiran tres bombas cada uno, calaveras en llamas y un sabueso infernal. El sabueso mantiene a todo ardiendo, y con Inmolar los demás ganan un 30 % del daño como fuego.',
      uso: '1.212 personajes llevan Espíritus encolerizados, y el 98 % son Infernalistas. 289 llevan Pirómanos.',
      fuentes: [ninja('skills=Raging+Spirits'), video('1awF_ieNx-s', 'FIDISTI, Fábrica de bombas'), video('2xLQLTvN7mo', 'KadachiPOE2, horda infernal con Inmolar'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], notas: { piromano: PIROMANO },
      equipo: equipo(),
      campana: campana({ 1: 'Niveles 1 a 5: Guerreros del cetro, con todo el Espíritu.', 6: 'Nivel 6: Pirómanos esqueleto en cuanto tengas la gema.', 43: GUARDIA43 }),
      mapas: ['Anda y no te pares. El sabueso prende al grupo y las bombas caen encima.', 'El Magus gasta tu maná. Si te quedas sin él, quítale Bomba de escarcha.'],
      jefes: ['Ofrenda de dolor y Exhumar. El Magus maldice y expone: eso es lo que baja la resistencia al fuego.', 'Contra un jefe quieto, cambia Disparo múltiple II de los Pirómanos por Área concentrada: una bomba en lugar de tres, pero más fuerte.'],
      debil: ['Los jefes finales resisten un 50 % del daño elemental, y aquí hay mucho fuego.', 'Si muere el sabueso, el enemigo se apaga e Inmolar deja de sumar hasta que resucite.', VIDA]
    },
    'bruja-magos': {
      nombre: 'El aquelarre', asc: 'Witch1', tipo: 'esqueletos', prueba: 'publicada', tropa: 'Guerreros y magos', para: 'Quieres guerreros delante y magia detrás.',
      resumen: '{uds:guerrero} Guerreros con escudo delante. Detrás, {uds:escarcha} Magos de escarcha, {uds:piromano} Pirómanos, uno de tormentas y dos Guardias vaal. Queman, congelan y electrocutan a la vez, y poco llega hasta ti.',
      uso: '252 personajes llevan Guerreros y Magos de escarcha a la vez, y 95 de ellos suman Pirómanos. El 73 % son Infernalistas.',
      fuentes: [ninja('skills=Skeletal+Warrior,Skeletal+Frost+Mage'), video('zWk45hkKpdw', 'MinionCasualMaster, ejército con todos los esqueletos'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], notas: { guardia: 'Dos Guardias vaal del acto 3, en el hueco que en otros ejércitos lleva el Bruto. Con el grupo congelado, sus granadas no fallan.', escarcha: 'Congelan. Su orden, Armadura de hielo, da a tus esbirros un 40 % menos de daño de golpes durante 4 segundos. Con Voluntad del maestro la tienes siempre.', piromano: PIROMANO, guerrero: 'Salen del Cetro traqueteante, así que no gastan hueco. Los dos primeros son gratis. Llevan gemas de daño, no de escudo.' },
      equipo: equipo(),
      campana: campana({ 1: 'Nivel 1: Guerreros del cetro.', 6: 'Nivel 6: Pirómanos.', 14: 'Nivel 14: un Mago de escarcha.', 43: GUARDIA43, 52: 'Nivel 52: Clérigo.' }),
      mapas: ['Anda despacio. Los Guerreros frenan al grupo y los magos lo deshacen desde ocho metros. Lo que se congela no te pega.'],
      jefes: ['Un jefe no se queda congelado mucho tiempo. Cuenta con Exhumar y con la Ofrenda de dolor.', 'Usa Armadura de hielo justo antes de su golpe fuerte.'],
      debil: ['No quites a los Guerreros: los mismos magos sin nadie delante matan {va:solos} andando y {vj:solos} contra jefes.', 'Los jefes finales resisten un 50 % del daño elemental.', VIDA]
    },
    'bruja-tiradores': {
      nombre: 'Lluvia de flechas', asc: 'Witch1', tipo: 'esqueletos', prueba: 'publicada', tropa: 'Tiradores', para: 'Quieres limpiar mapas de lejos, con la tropa que tienes desde el nivel 1.',
      resumen: '{uds:tirador} arqueros que disparan desde ocho metros, y cada flecha salta a dos enemigos más. Mientras, el sabueso y los constructos aguantan delante. Es la tropa con la que empieza casi todo el mundo, y con el árbol entero no hace falta cambiarla.',
      uso: '1.029 personajes llevan Tiradores esqueleto y el 67 % son Infernalistas.',
      fuentes: [ninja('skills=Skeletal+Sniper'), video('IqjudKet6FA', 'Mynriath, Comandante infernalista'), cc('witch')],
      ascendencia: INFERNALISTA, extras: [MAGUS, DOLOR], notas: { tirador: 'Con Encadenamiento III cada flecha salta a dos más, con un 40 % menos de daño: es lo que hace caer a los grupos. Empalar guarda un 30 % de cada flecha y lo cobra el siguiente golpe del enjambre. No necesitas su orden, Flecha de gas.' },
      equipo: equipo(),
      campana: campana({ 1: 'Nivel 1: Tiradores esqueleto y Exhumar. Es tu tropa desde el principio.', 43: GUARDIA43 }),
      mapas: ['Quédate justo detrás del sabueso y deja que disparen. Si corres, dejan de atacar para seguirte.'],
      jefes: ['Los arqueros no ocupan sitio, así que llena el frente con Exhumar.', 'Ofrenda de dolor y orden del Bruto.', 'Si solo vas a hacer jefes, cambia Encadenamiento III por Brutalidad II en los Tiradores: haces {vj:sueltos} de daño.'],
      debil: ['Contra uno solo hace menos de la mitad que Hueste impía. Lo suyo son los grupos.', 'Delante solo tienes al sabueso y a dos Guerreros. Si se te echan encima, pásate a Marea de huesos: es la misma tropa con una fila delante.', VIDA]
    }
  }
};
