// Textos del Guerrero. Las tropas, sus asistencias y cuántas caben salen de clases/guerrero.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, ninja, cc, video, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, CON_ESCUDO, PAVOR, COLATERAL, porNivel, subir, SEÑAL_JEFES, ANILLO } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = { t: 'Wiki de espectros de Truditoru, Guardia eterno', u: 'https://poe2spectrewiki.com/eternal-guard-details/' };

const NOTA = {
  carcelero: 'Se captura en la Prisión abandonada o en Confinamiento solitario, en el acto 4. Captúralo antes de engarzar: sin monstruo, Vincular espectro casi no admite asistencias. Sube con su gema, así que no hace falta volver a por él. Va un 40 % más deprisa que tú. Cada tres segundos desaparece y sale al lado de un enemigo, con un golpe en área de dos veces y media el normal.',
  estandarte: 'Lo cargas tú. Cada golpe da gloria: 1 por un enemigo normal, 2 por uno mágico, 5 por un raro y 10 por un jefe. Pide 100, o 50 con Pasión de Daresso, una asistencia de linaje que puedes llevar desde el nivel 65 y costaba {cuesta:Daresso\'s Passion} el {hoy}. Dura 10 segundos, y 13 y medio con Duración prolongada: pegando a un jefe cada dos segundos y medio no se cae nunca. Da un 25 % más de daño de ataques y un 25 % de velocidad a ti y a los que tengas al lado. Déjalo a nivel 4: el nivel solo le da radio, y a nivel 20 te pediría 86 de Fuerza y 86 de Destreza.',
  arma: 'La da Arma viviente, así que no se talla. Copia la maza que lleves: cuando mejoras la tuya, mejora la suya. No gasta Espíritu y no puede morir.'
};
// Las tropas de la campaña, antes de los guardias
const ANTES = {
  terracota: 'Tu tropa del acto 2. Se captura en La ciudad perdida. En Las puertas de Halani hay uno más grande que pide el doble y, según la wiki de espectros, funciona mal: ese no. Son de barro y andan despacio, pero tienen un 54 % más de vida que una Guardia vaal.',
  orok: 'Tu tropa del acto 3. Se captura en la Ciénaga de arena, nada más llegar. Corre más que tú y no tiene más que su golpe normal. Le basta: por el mismo Espíritu hace casi lo mismo que un guardia, y por eso los llevas hasta el acto 4.'
};
const foco = quien => ({ g: 'Earthshatter', n: 'Tu golpe, sin Espíritu', aux: ['Skittering Stone II', 'Rapid Attacks II', 'Brutality II', 'Heft', 'Prolonged Duration II'], nota: `Cada mazazo carga el estandarte y deja un pilar de tierra, hasta nueve. Cuando gritas, revientan todos, y de cada uno sale una roca que pelea sola 20 segundos. Caben doce. No las contamos en el daño: con ellas haces {vj:rocas} contra jefes. ${quien}` });
// bajo: se deja a nivel bajo, así que no cuenta lo que pediría al máximo
const GRITO = { g: 'Intimidate', bajo: 1, n: 'Tu grito, sin Espíritu', aux: ['Cooldown Recovery II', 'Magnified Area II', 'Efficiency II'], nota: 'Hace dos cosas a la vez: el enemigo recibe un 10 % más de daño durante 8 segundos, lo mismo que tarda en volver, y tus pilares estallan. Se grita andando. Déjalo a nivel 3: el nivel solo sube un golpe que aquí no cuenta.' };

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '26-12-2026', poblacion: 124027 }, RENOMBRE = ' Si quieres pegar menos veces, engarza la Runa de renombre: un 50 % más de gloria, y a un jefe le basta un golpe cada cuatro segundos. Costaba {cuesta:Rune of Renown} el {hoy}.';
const equipo = armadura => [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ' Es también con lo que pegas tú.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, escudo de energía, resistencias y vida. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  armadura,
  { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Escudo de energía, resistencias y los atributos que te falten.' + RENOMBRE },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Aquí es donde más atributos caben: busca Inteligencia y «a todos los atributos».' },
  ANILLO(),
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, Inteligencia y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];
const DE_CAMPANA = { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER };
const TUNICA = { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: DE_CAMPANA, t: 'Hasta +61 de Espíritu. Que sea de escudo de energía puro. Suena raro en un Guerrero, pero es lo que tu árbol multiplica.' };
const NORMAL = { h: 'Armadura', inv: 'BodyArmour1', es: 'Cualquiera normal, con mucho escudo de energía', normal: 1, desde: 38, antes: DE_CAMPANA, t: 'Blanca, sin un solo modificador: es lo que pide Obra maestra del herrero, que ya le suma 600 de armadura. Busca la de más escudo de energía de tu nivel, súbele la calidad y ábrele dos huecos. En campaña, uno es para la Runa de la floración. Después, Runas desérticas: con Carbonero, la mitad de esa resistencia al fuego cuenta también para hielo y rayo.' };
const TITAN = [
  [60634, 'Hay que pasar por ella: un cofre con 20 huecos más de inventario. No pelea, pero vuelves menos a la ciudad.'],
  [30115, 'La razón de esta guía. Cada pasiva pequeña que compras da un 50 % más, y las de esbirros también. De los 110 puntos de tu ruta, {chicas} lo aprovechan. Los nodos de atributo no.'],
  [12000, 'Un 15 % más de vida máxima. Con esto te pones delante sin pensarlo.'],
  [42275, 'Una de cada tres veces, tu golpe se repite solo. No lo contamos en el daño.']
];
const HERRERO = [
  [47184, 'Una copia de tu maza que pelea sola, sin gastar Espíritu. Va primera porque la otra rama te obliga a quitarte Amanecer envolvente, y todavía te hace falta. Al final apenas se nota. Con las cuatro pruebas hechas puedes devolver esos dos puntos y coger Huella de Kitava, con un 60 % más de gloria, y Capa interna, que quita a los críticos que recibes todo el daño de más: con la primera, al estandarte le basta un golpe cada cuatro segundos.'],
  [9988, 'Abre las tres que siguen. Desde aquí, en el pecho solo puedes llevar una armadura normal, y cada una de las tres le suma 200 de armadura.'],
  [22908, 'Un 30 % más de Espíritu. Descontando el que daría una armadura rara, es un guardia más que el Titán.'],
  [61039, 'Un 75 % de resistencia al fuego, de golpe. Con tanto único, las resistencias son lo que más cuesta encontrar.'],
  [60913, 'Un 15 % de vida máxima.'],
  [57959, 'Lo que te dé resistencia al fuego da también la mitad a hielo y a rayo. Junto con Aleación de tántalo, un 41 % a cada una sin llevar nada encima. La lleva el 94 % de los Herreros.']
];
const CON_ESTANDARTE = 'Su número contra jefes ya cuenta el estandarte. Para casi todos los demás es un truco opcional que no entra en la tabla: con él suben entre un 12 y un 43 %.';
const PRECIO = 'Contamos 39 de Espíritu de base por guardia. Antes de la 1.0 pedía 55, y 39 es lo que pide hoy otro espectro que costaba lo mismo. Si el juego te pide más, te cabrán menos.', PEGAR = 'Contra jefes hay que pegar: sin tus mazazos no hay estandarte, y haces más de una cuarta parte menos.', RADIO = 'La ficha del guardia no dice cuánto abarca su golpe en área. Contamos metro y medio. Si fuera un metro, a los grupos les quedaría un 10 % más de tiempo para pegarte.', INTELIGENCIA = 'Chober Chaber pide 300 de Inteligencia a una mano, y tú empiezas con 7. Tus pasivas de esbirros están lejos, así que el árbol cruza muchos nodos de atributo: casi todos van ahí.';
// El camino es el mismo hasta las ascendencias: cada una pone las suyas
const campana = x => porNivel({
  1: 'Niveles 1 a 21: juega de Guerrero de maza. Embate rodante aturde; cuando a un enemigo le salga una luz encima, Destrozahuesos lo revienta con todo lo que tenga al lado. Pon los puntos cerca de tu inicio. Luego los devuelves: hasta el punto {primera} esta ruta casi solo da atributos.',
  10: 'Nivel 10: Estandarte de guerra. ' + REY + ' También te da los 30 de Espíritu que hacen falta. Mientras pegues tú, ese 25 % más es para ti. Pide 13 de Destreza y empiezas con 7.',
  6: 'Nivel 6: Tótem de onda sísmica, para jefes. Clávalo a su espalda y durará más.', 14: 'Nivel 14: Golpe perfecto, tu pegada contra jefes. Mantén el botón y suéltalo justo cuando el arma se ponga roja.',
  15: 'Varric te ofrece su última misión del acto 1, la Prisión de Ogham. Si la dejas para el nivel 22, cuando ya puedas tallar Vincular espectro, allí hay Guardias eternos: los llevas veinticuatro niveles antes, y te ahorras las dos capturas de en medio.',
  22: 'Nivel 22, La ciudad perdida: talla Vincular espectro y captura un Soldado de terracota. Hoy montas el ejército: devuelve tus puntos al Encapuchado, que cobra en oro, y empieza esta ruta desde el punto 1. {dia} Ponte Timbre de trinchera, un Cetro de augurio y Amanecer envolvente. Cambia el estandarte por el Enjambre voraz.',
  23: 'Desde el mismo nivel 22, Foco sísmico. Es tu golpe hasta el final. Con Roca escurridiza I ya salen rocas al gritar, hasta ocho.',
  33: 'Acto 3: captura un Asesino orok en la Ciénaga de arena, la primera zona, y ponlo en lugar del soldado de barro. Corre más que tú, y un grupo te dura casi un tercio menos.',
  46: 'Acto 4: captura un Guardia eterno en la Prisión abandonada, una de las islas. Es tu tropa hasta el final.',
  58: 'Acto 5: con el Espíritu del Corazón de la plaga, vuelve a poner el estandarte.', ...x
});
const MAPAS = ['Anda tú delante, sin pararte: los guardias van más deprisa que tú y siempre hay alguno apareciendo entre los que quedan. El enjambre sale de ti en cuanto llegas a un grupo y les abre la armadura.', 'Al entrar en un grupo grande, un golpe y un grito: ya tienes unas rocas contigo.', 'Cuando salga un raro, planta el estandarte si está cargado.'];
const JEFES = ['Pega con Foco sísmico y planta el estandarte en cuanto esté cargado. A los siete u ocho golpes, grita: salen las rocas. Repite.', 'No te alejes del estandarte: llega a unos cinco metros y medio con Área magnificada, y solo ayuda a quien esté dentro.', 'Si no puedes acercarte, ellos siguen, pero sin el estandarte ni el enjambre. Es algo menos de la mitad del daño.'];

const SUBIR = subir('boneshatter-warbringer-leveling-guide', 'Guerrero de maza');
module.exports = {
  clase: {
    n: 'Guerrero', en: 'Warrior', lema: 'Los guardias de una prisión del Imperio Eterno, a las órdenes de tu maza. Con el Titán pegan más; con el Herrero de Kitava son más, y cuesta menos equiparte.',
    builds: ['guerrero-terracota', 'guerrero-herrero'],
    nucleo: {
      intro: 'Un Guerrero no se queda detrás. Va el primero, golpea el suelo y grita, y eso es lo que mueve a este ejército. En una isla del acto 4 hay una prisión del Imperio Eterno, y sus carceleros llevan siglos muertos y siguen de guardia: corren más que tú y aparecen de golpe al lado de quien van a matar. Hasta llegar allí te acompañan los soldados de barro del acto 2 y los asesinos orok del 3. Andando matan solos. Contra un jefe, cada cosa que haces con la maza les da algo.',
      piezas: [
        { es: 'Guardia eterno', en: 'Eternal Guard', n: 'Espectro del acto 4', papel: 'El que aparece', d: 'Un no muerto que va un 40 % más deprisa que tú. Cada tres segundos desaparece y sale al lado de un enemigo con un golpe en área de dos veces y media el normal: con diez a tu alrededor, siempre hay alguno cayendo encima de alguien. Contra uno solo hace una cuarta parte más que un soldado de barro, y a un grupo lo tumba en la mitad de tiempo.' },
        { es: 'Forma descomunal', en: 'Hulking Form', n: 'La da el Titán', papel: 'El árbol entero, más grande', d: 'Todas las pasivas pequeñas dan un 50 % más. Ninguna otra ascendencia sube así un árbol de esbirros, y casi nadie lo aprovecha: el 99 % de los Titanes la lleva, y de 5.573 solo tres usan el Enjambre voraz.' },
        { es: 'Tributo a Utula', en: 'Tribute to Utula', n: 'La da el Herrero de Kitava', papel: 'Más guardias', d: 'Un 30 % más de Espíritu, a cambio de llevar en el pecho una armadura normal, sin modificadores. Cabe un guardia más que con el Titán.' },
        { t: 'estandarte', papel: 'Tu maza, para todos', d: 'Cada golpe tuyo carga gloria. Plantas el estandarte y todo el que esté al lado hace un 25 % más de daño y ataca un 25 % más rápido. Contra jefes es más de la cuarta parte de tu daño. Con Pasión de Daresso, que costaba {cuesta:Daresso\'s Passion} el {hoy}, basta un golpe cada dos segundos y medio para que no se caiga nunca. Andando no lo contamos.' },
        { es: 'Golpea, grita y salen rocas', en: 'Skittering Stone', n: 'Sin Espíritu', papel: 'El combo', d: 'Foco sísmico deja pilares de tierra. Intimidación los revienta, y con Roca escurridiza II cada uno suelta una roca que pelea sola 20 segundos. Siete golpes, un grito y otra vez: en dos vueltas tienes las doce que caben. Con ellas haces {vj:rocas} contra jefes. No las contamos en la tabla.' },
        { t: 'enjambre', papel: 'El que abre brecha', d: 'Sale de ti en cuanto tienes a alguien a 4 metros. Nadie puede apuntarle y rompe la armadura: con ella rota, el enemigo recibe un 25 % más de daño físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus guardias pasan del 6 al 16 %.' },
        SEÑAL_JEFES('Gasta un hueco de gema de los que te sobran. Y si la subes y le pones asistencias de cuerpo a cuerpo, cada enemigo que muera señalado te deja un lobo que te sigue sin gastar Espíritu, hasta siete: con ellos haces {va:acometida} andando y {vj:acometida} contra jefes. A nivel 20 pide 86 de Fuerza y 86 de Inteligencia.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      columnas: [['titan', 'Titán'], ['herrero', 'Herrero de Kitava'], ['adalid', 'Adalid de guerra']],
      textos: [
        ['Titán', 'No habla de esbirros, habla de pasivas pequeñas. Y un árbol de esbirros está hecho de ellas. Los otros cuatro puntos son para ti: un 15 % más de vida y un golpe que a veces se repite.'],
        ['Herrero de Kitava', 'Se queda cerca. Tiene más Espíritu, un arma que pelea a tu lado sin gastar nada y buena parte de las resistencias resueltas, que con tanto único es lo que más cuesta. Por eso tiene su propia guía.'],
        ['Adalid de guerra', 'Cada tótem suyo llama a uno de cuatro espíritus, y dos de ellos ayudan a todos los aliados, también a tus guardias. El que toca el cuerno les da furia al golpear, un 20 % de velocidad y golpes que alcanzan a los de al lado; el coloso, un 50 % más de daño. Con los dos siempre en pie, el ejército se queda a un 5 % del que manda el Titán, y los grupos caen antes. Pero un tótem dura 12 segundos: hay que plantarlos sin parar. Si no plantas nada, la ascendencia no les da nada.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', frente: 'A',
      intro: 'Con escudo de energía, aunque suene raro en un Guerrero. Tus pasivas de esbirros están lejos, al lado de las de escudo, y la ruta recoge las dos: lo multiplica por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera. Con esa ropa aguantas {golpes} golpes corrientes que con armadura, y el mayor golpe que sobrevives es {mayor}.',
      bastante: 'Los Titanes de la clasificación llevan otro árbol y viven de la vida: la mitad de los que acaban de llegar al nivel 90 pasa de 2.500. A ti, el escudo te da eso y más, si lo buscas en el casco, los guantes y la armadura.',
      orden: [
        ['Resistencias', RESISTENCIAS + ' Al Herrero, su ascendencia le pone una parte.'],
        ['Vial de deshielo', DESHIELO + SALE_DE_VIDA + NACIENTE],
        ATRAVIESAN,
        AL_CAOS,
        ['Convalecencia', CONVALECENCIA + 'A nivel 4 solo pide 21 de Inteligencia. {gema}'],
        ['Estandarte de pavor', PAVOR + 'Cuesta un guardia.'],
        ['Una armadura rara en campaña', 'Solo el Titán, porque el Herrero la lleva normal. ' + CON_ESCUDO]
      ],
      no: 'El Guardián prismático, que es el escudo favorito de las invocadoras, no es para ti: ocupa el sitio de la maza, y sin maza no hay gloria ni rocas.'
    },
    fuera: {
      intro: 'El Guerrero puede mandar a más gente. Se quedan fuera, y por qué. Los porcentajes comparan con los Guardias eternos, con el mismo árbol y el mismo equipo.',
      lista: [
        ['Los soldados de barro', 'Los de La ciudad perdida te llevan por el acto 2, y ahí se quedan. Hasta el 28-12-2026 eran el ejército de esta página. Aguantan más que nadie, pero van a la mitad de tu paso: con el equipo terminado hacen un 21 % menos, y un grupo les dura el doble.'],
        ['El arma viviente, sola', 'La llevan 133 de los 1.314 Herreros, y la 1.0 le subió el daño un 50 %. Es una copia de tu maza: una buena compañera para quien pega con sus manos, no un ejército. Al lado de los guardias, con el equipo terminado, no llega a sumar un 1 %. Va incluida en la guía del Herrero.'],
        ['Gritar para reventar cadáveres', 'Con Bramido del emisario de guerra, del Adalid, cada grito revienta los cadáveres que tengas cerca, reparte una cuarta parte de su vida y no gasta recarga. Pero tus guardias ya tumban de un golpe a los monstruos normales: gritando cada medio segundo, un grupo de doce les dura un 4 % menos en los primeros mapas, y con el equipo terminado, lo mismo.'],
        ['Tótems', 'El Adalid puede tener cuatro en pie, y con Vínculo ancestral, ocho, a 75 de Espíritu cada uno. Pero un tótem no es un esbirro: pega con tu arma y con tus pasivas, y no se mueve de donde lo plantas. Aquí buscamos ejércitos que anden contigo.'],
        ['Otros soldados', 'Hemos medido los que hay, también con los golpes que no salen en Path of Building, sacados de sus fichas. Los que más se acercan son los Asesinos orok y azak, del acto 3, un 5 % por debajo. De ahí se cae a los Soldados desenterrados, un 30 % menos; los guerreros enfebrecidos de Ngakanu, un 38, y las gárgolas, los Goliats, los guerreros ancestrales y los Caballeros de la muerte, entre un 41 y un 50.'],
        ['Hormigas, granaderos y arqueros', 'Contra un jefe, las Hormigas pálidas y las Guardias vaal hacen un 13 % más. Con los Tiradores maraketh, a un grupo le queda menos de la mitad de tiempo para pegarte, y contra un jefe hacen la mitad. Son los ejércitos de la <a href="exploradora.html">Exploradora</a> y del <a href="mercenario.html">Mercenario</a>. Si solo te importa el número, cámbialos por los guardias: el árbol es el mismo.']
      ]
    }
  },
  builds: {
    'guerrero-terracota': {
      nombre: 'La vieja guardia', asc: 'Warrior1', tipo: 'espectros', prueba: 'propia', tropa: 'Guardias eternos', para: 'Quieres ir delante, pegar con la maza y que tu ejército pegue contigo.',
      resumen: '{uds:carcelero} guardias muertos hace siglos, un enjambre que les abre la armadura y un Titán en primera fila. Andando matan ellos: corren más que tú y aparecen al lado de quien quede vivo. Contra un jefe, tus golpes cargan un estandarte que los acelera y tus gritos levantan rocas.',
      uso: 'En la clasificación hay 5.573 Titanes. El 65 % usa Foco sísmico y el 15 % planta el Estandarte de guerra, pero solo tres llevan el Enjambre voraz. Antes de la 1.0 el Titán invocador sí se jugó: el vídeo de GhazzyTV, de la 0.1, pasa de las 100.000 visitas, y Kripparrian publicó otro que quema con Legión infernal III, una asistencia que ya no se consigue. En la 1.0 no hemos encontrado ninguna guía, así que esta es cuenta nuestra.',
      fuentes: [ninja('class=Titan', 'Titanes', '26-12-2026'), DB('Hulking_Form', 'Forma descomunal'), DB('Earthshatter', 'Foco sísmico'), DB('Skittering_Stone_II', 'Roca escurridiza II'), DB('War_Banner', 'Estandarte de guerra'), DB('Daressos_Passion', 'Pasión de Daresso'), DB('Rune_of_Renown', 'Runa de renombre'), DB('Eternal_Guard', 'Guardia eterno'), WIKI, DB('Ancestral_Spirits', 'Espíritus ancestrales, del Adalid'), video('mmXUR-4mou0', 'GhazzyTV, Titán con esbirros en la 0.1, de donde sale la idea'), { t: 'Kripparrian, Titán con Legión infernal, de la 0.4', u: 'https://mobalytics.gg/poe-2/builds/kripp-infernal-titan' }, cc('warrior'), SUBIR],
      contado: CONTADO, ascendencia: TITAN, extras: [MALICIA, foco('Lo usan dos de cada tres Titanes.'), GRITO], notas: NOTA, antes: ANTES, subida: ['terracota'],
      equipo: equipo(TUNICA),
      campana: campana({ 24: 'Primera ascendencia: Capacidad colosal.', 38: 'Segunda ascendencia: Forma descomunal. Ese día todo tu árbol da un salto.', 66: 'Tercera ascendencia: Linaje misterioso.', 75: 'Cuarta ascendencia, hacia el nivel 75: Rompesuelos.' }),
      mapas: MAPAS, jefes: JEFES,
      debil: ['Contra uno solo hace menos que los ejércitos de casi todas las demás clases. Lo suyo es estar delante y aguantar.', CON_ESTANDARTE, PEGAR, RADIO, PRECIO, INTELIGENCIA]
    },
    'guerrero-herrero': {
      nombre: 'La guardia de hierro', asc: 'Warrior3', aCambio: 'Aquí, a cambio, un arma pelea a tu lado sin gastar Espíritu y tienes casi resueltas las resistencias.', tipo: 'espectros', prueba: 'propia', tropa: 'Guardias eternos', para: 'Quieres más guardias, y que la ascendencia te resuelva la armadura y buena parte de las resistencias.',
      resumen: '{uds:carcelero} Guardias eternos, uno más que con el Titán, y una copia de tu maza que pelea sola. Pegan algo menos. A cambio, en el pecho te vale una armadura normal y la ascendencia te da buena parte de las resistencias.',
      uso: 'En la clasificación hay 1.314 Herreros de Kitava. El 72 % lleva Obra maestra del herrero y 133 usan el arma viviente, pero solo cuatro llevan el Enjambre voraz. Tampoco hemos encontrado ninguna guía de este ejército: es cuenta nuestra.',
      fuentes: [ninja('class=Smith+of+Kitava', 'Herreros de Kitava', '26-12-2026'), DB('Tribute_to_Utula', 'Tributo a Utula'), DB('Living_Weapon', 'Arma viviente'), DB('Coal_Stoker', 'Carbonero'), DB('Earthshatter', 'Foco sísmico'), DB('War_Banner', 'Estandarte de guerra'), DB('Daressos_Passion', 'Pasión de Daresso'), DB('Rune_of_Renown', 'Runa de renombre'), DB('Eternal_Guard', 'Guardia eterno'), WIKI, cc('warrior'), SUBIR],
      contado: CONTADO, ascendencia: HERRERO, extras: [MALICIA, foco('Es el mismo golpe que usan dos de cada tres Titanes.'), GRITO], notas: NOTA, antes: ANTES, subida: ['terracota'],
      equipo: equipo(NORMAL),
      campana: campana({ 24: 'Primera ascendencia: Arma viviente. Desde ese día pelea contigo una copia de tu maza, gratis.', 38: 'Segunda ascendencia: Obra maestra del herrero y Tributo a Utula. Quítate Amanecer envolvente y ponte una armadura normal, la de más escudo de energía que encuentres. Te cabe un orok menos; ganas defensa, y la Inteligencia te vuelve a dar maná.', 66: 'Tercera ascendencia: Aleación de tántalo y Grabado de Kitava.', 75: 'Cuarta ascendencia, hacia el nivel 75: Carbonero.' }),
      mapas: MAPAS, jefes: JEFES,
      debil: ['Pega algo menos que el Titán. Tributo a Utula trae más guardias, pero Forma descomunal sube a todos.', 'El arma viviente no llega a sumar un 1 % al final. Está porque al principio ayuda y porque no gasta Espíritu.', CON_ESTANDARTE, PEGAR, PRECIO, INTELIGENCIA]
    }
  }
};
