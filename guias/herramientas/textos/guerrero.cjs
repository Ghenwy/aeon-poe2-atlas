// Textos del Guerrero. Las tropas, sus asistencias y cuántas caben salen de clases/guerrero.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, ninja, cc, video, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, AGARRE, CON_ESCUDO, PAVOR , COLATERAL, porNivel, subir, SEÑAL_JEFES } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = { t: 'Wiki de espectros de Truditoru, Soldado de terracota', u: 'https://poe2spectrewiki.com/terracotta-soldier-details/' };

const NOTA = {
  terracota: 'Se captura en La ciudad perdida, en el acto 2. En Las puertas de Halani hay uno más grande que pide el doble y, según la wiki de espectros, funciona mal: ese no. Captúralo antes de engarzar: sin monstruo, Vincular espectro casi no admite asistencias. Sube con su gema, así que no hace falta volver a por él. Son de barro y andan despacio, pero tienen un 54 % más de vida que una Guardia vaal.',
  estandarte: 'Lo cargas tú. Cada golpe da gloria: 1 por un enemigo normal, 2 por uno mágico, 5 por un raro y 10 por un jefe, y la mitad más con la Runa de renombre en los guantes. Pide 100, o 50 con Pasión de Daresso. Dura 10 segundos, y 13 y medio con Duración prolongada: al final, con un golpe cada cuatro segundos no se cae nunca. Da un 25 % más de daño de ataques y un 25 % de velocidad a ti y a los que tengas al lado. Déjalo a nivel 4: el nivel solo le da radio, y a nivel 20 te pediría 86 de Fuerza y 86 de Destreza.',
  arma: 'La da Arma viviente, así que no se talla. Copia la maza que lleves: cuando mejoras la tuya, mejora la suya. No gasta Espíritu y no puede morir.'
};
const foco = quien => ({ g: 'Earthshatter', n: 'Tu golpe, sin Espíritu', aux: ['Skittering Stone II', 'Rapid Attacks II', 'Brutality II', 'Heft', 'Prolonged Duration II'], nota: `Cada mazazo carga el estandarte y deja un pilar de tierra, hasta nueve. Cuando gritas, revientan todos, y de cada uno sale una roca que pelea sola 20 segundos. Caben doce. No las contamos en el daño: con ellas haces {vj:rocas} contra jefes. ${quien}` });
// bajo: se deja a nivel bajo, así que no cuenta lo que pediría al máximo
const GRITO = { g: 'Intimidate', bajo: 1, n: 'Tu grito, sin Espíritu', aux: ['Cooldown Recovery II', 'Magnified Area II', 'Efficiency II'], nota: 'Hace dos cosas a la vez: el enemigo recibe un 10 % más de daño durante 8 segundos, lo mismo que tarda en volver, y tus pilares estallan. Se grita andando. Déjalo a nivel 3: el nivel solo sube un golpe que aquí no cuenta.' };

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '26-12-2026', poblacion: 124027 }, RENOMBRE = ' Engarza la Runa de renombre: un 50 % más de gloria para tu estandarte.';
const equipo = armadura => [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ' Es también con lo que pegas tú.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, escudo de energía, resistencias y vida. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  armadura,
  { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Escudo de energía, resistencias y los atributos que te falten.' + RENOMBRE },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Aquí es donde más atributos caben: busca Inteligencia y «a todos los atributos».' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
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
  [47184, 'Una copia de tu maza que pelea sola, sin gastar Espíritu. Va primera porque la otra rama te obliga a quitarte Amanecer envolvente, y todavía te hace falta. Al final suma {sin:arma}: si necesitas dos puntos, son los primeros que puedes devolver.'],
  [9988, 'Abre las tres que siguen. Desde aquí, en el pecho solo puedes llevar una armadura normal, y cada una de las tres le suma 200 de armadura.'],
  [22908, 'Un 30 % más de Espíritu. Descontando el que daría una armadura rara, es un soldado más que el Titán.'],
  [61039, 'Un 75 % de resistencia al fuego, de golpe. Con tanto único, las resistencias son lo que más cuesta encontrar.'],
  [60913, 'Un 15 % de vida máxima.'],
  [57959, 'Lo que te dé resistencia al fuego da también la mitad a hielo y a rayo. Junto con Aleación de tántalo, un 41 % a cada una sin llevar nada encima. La lleva el 94 % de los Herreros.']
];
const CON_ESTANDARTE = 'Su número contra jefes ya cuenta el estandarte. Para casi todos los demás es un truco opcional que no entra en la tabla: con él suben entre un 12 y un 43 %.';
const SIN_PROBAR = 'Sin probar en partida. El daño base de los espectros sí coincide con medidas del juego: ver el método.', PRECIO = 'El precio en Espíritu del soldado, 36 de base, es una estimación. La 1.0 abarató los espectros pequeños y la wiki ha medido otros de su tamaño, pero no este.', PEGAR = 'Contra jefes hay que pegar. Estas dos son las únicas guías de esbirros que te piden ir cuerpo a cuerpo.', DESPACIO = 'Los soldados van a la mitad de tu paso. Si cruzas el mapa corriendo, llegas solo.', INTELIGENCIA = 'Chober Chaber pide 300 de Inteligencia a una mano, y tú empiezas con 7. Tus pasivas de esbirros están lejos, así que el árbol cruza muchos nodos de atributo: casi todos van ahí.';
// El camino es el mismo hasta las ascendencias: cada una pone las suyas
const campana = x => porNivel({
  1: 'Niveles 1 a 21: juega de Guerrero de maza. Embate rodante aturde; cuando a un enemigo le salga una luz encima, Destrozahuesos lo revienta con todo lo que tenga al lado. Pon los puntos cerca de tu inicio. Luego los devuelves: hasta el punto {primera} esta ruta casi solo da atributos.',
  10: 'Nivel 10: Estandarte de guerra. ' + REY + ' También te da los 30 de Espíritu que hacen falta. Mientras pegues tú, ese 25 % más es para ti. Pide 13 de Destreza y empiezas con 7. Desde el 15, engarza la Runa de renombre en los guantes.',
  6: 'Nivel 6: Tótem de onda sísmica, para jefes. Clávalo a su espalda y durará más.', 14: 'Nivel 14: Golpe perfecto, tu pegada contra jefes. Mantén el botón y suéltalo justo cuando el arma se ponga roja.',
  22: 'Nivel 22, La ciudad perdida: talla Vincular espectro y captura un Soldado de terracota. Hoy montas el ejército: devuelve tus puntos al Encapuchado, que cobra en oro, y empieza esta ruta desde el punto 1. {dia} Ponte Timbre de trinchera, un Cetro de augurio y Amanecer envolvente. Cambia el estandarte por el Enjambre voraz.',
  23: 'Desde el mismo nivel 22, Foco sísmico. Es tu golpe hasta el final. Con Roca escurridiza I ya salen rocas al gritar, hasta ocho.',
  58: 'Acto 5: con el Espíritu del Corazón de la plaga, vuelve a poner el estandarte.', ...x
});
const MAPAS = ['Anda tú delante. El enjambre sale de ti en cuanto llegas a un grupo, y los soldados rematan. No corras tanto que los dejes atrás.', 'Al entrar en un grupo grande, un golpe y un grito: ya tienes unas rocas contigo.', 'Cuando salga un raro, planta el estandarte si está cargado.'];
const JEFES = ['Pega con Foco sísmico y planta el estandarte en cuanto esté cargado. A los siete u ocho golpes, grita: salen las rocas. Repite.', 'No te muevas más de lo justo: el estandarte llega a unos cinco metros y medio con Área magnificada, y los soldados tardan en volver a su sitio.', 'Si no puedes acercarte, ellos siguen, pero sin el estandarte ni el enjambre. Es algo más de la mitad del daño.'];

const SUBIR = subir('boneshatter-warbringer-leveling-guide', 'Guerrero de maza');
module.exports = {
  clase: {
    n: 'Guerrero', en: 'Warrior', lema: 'Un ejército de barro que sigue a tu maza. Con el Titán pega más; con el Herrero de Kitava son más, y cuesta menos equiparlo.',
    builds: ['guerrero-terracota', 'guerrero-herrero'],
    nucleo: {
      intro: 'Un Guerrero no se queda detrás. Va el primero, golpea el suelo y grita, y eso es lo que mueve a este ejército. En el acto 2, en La ciudad perdida, unos soldados de barro guardan una tumba. Son lentos, duros y pegan fuerte: su tropa natural. Andando matan solos. Contra un jefe, cada cosa que haces con la maza les da algo.',
      piezas: [
        { es: 'Forma descomunal', en: 'Hulking Form', n: 'La da el Titán', papel: 'El árbol entero, más grande', d: 'Todas las pasivas pequeñas dan un 50 % más. Ninguna otra ascendencia sube así un árbol de esbirros, y casi nadie lo aprovecha: el 99 % de los Titanes la lleva, y de 5.573 solo tres usan el Enjambre voraz.' },
        { es: 'Tributo a Utula', en: 'Tribute to Utula', n: 'La da el Herrero de Kitava', papel: 'Más soldados', d: 'Un 30 % más de Espíritu, a cambio de llevar en el pecho una armadura normal, sin modificadores. Cabe un soldado más que con el Titán.' },
        { t: 'estandarte', papel: 'Tu maza, para todos', d: 'Cada golpe tuyo carga gloria. Plantas el estandarte y todo el que esté al lado hace un 25 % más de daño y ataca un 25 % más rápido. Contra jefes es más de la cuarta parte de tu daño. Con dos piezas baratas, la Runa de renombre y Pasión de Daresso, basta un golpe cada cuatro segundos para que no se caiga nunca. Andando no lo contamos.' },
        { es: 'Golpea, grita y salen rocas', en: 'Skittering Stone', n: 'Sin Espíritu', papel: 'El combo', d: 'Foco sísmico deja pilares de tierra. Intimidación los revienta, y con Roca escurridiza II cada uno suelta una roca que pelea sola 20 segundos. Siete golpes, un grito y otra vez: en dos vueltas tienes las doce que caben. Con ellas haces {vj:rocas} contra jefes. No las contamos en la tabla.' },
        { t: 'enjambre', papel: 'El que abre brecha', d: 'Los soldados tardan en llegar. Él sale de ti en cuanto tienes a alguien a 4 metros. Nadie puede apuntarle y rompe la armadura: con ella rota, el enemigo recibe un 25 % más de daño físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus soldados pasan del 5 al 15 %.' },
        SEÑAL_JEFES('Gasta un hueco de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      columnas: [['titan', 'Titán'], ['herrero', 'Herrero de Kitava'], ['adalid', 'Adalid de guerra']],
      textos: [
        ['Titán', 'No habla de esbirros, habla de pasivas pequeñas. Y un árbol de esbirros está hecho de ellas. Los otros cuatro puntos son para ti: un 15 % más de vida y un golpe que a veces se repite.'],
        ['Herrero de Kitava', 'Se queda cerca. Tiene más Espíritu, un arma que pelea a tu lado sin gastar nada y buena parte de las resistencias resueltas, que con tanto único es lo que más cuesta. Por eso tiene su propia guía.'],
        ['Adalid de guerra', 'Sus espíritus ancestrales son esbirros de verdad, y crecen con tu Fuerza. Pero cada uno sale de un tótem y muere con él: hay que plantarlos sin parar. A los soldados no les da nada.']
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
        ['Fuera el anillo', AGARRE + '{anillo}'],
        ['Convalecencia', CONVALECENCIA + 'A nivel 4 solo pide 21 de Inteligencia. {gema}'],
        ['Estandarte de pavor', PAVOR + 'Cuesta otro soldado.'],
        ['Una armadura rara en campaña', 'Solo el Titán, porque el Herrero la lleva normal. ' + CON_ESCUDO]
      ],
      no: 'El Guardián prismático, que es el escudo favorito de las invocadoras, no es para ti: ocupa el sitio de la maza, y sin maza no hay gloria ni rocas.'
    },
    fuera: {
      intro: 'El Guerrero puede mandar a más gente. Se quedan fuera, y por qué. Los porcentajes comparan con los soldados de terracota, con el mismo árbol y el mismo equipo.',
      lista: [
        ['El arma viviente, sola', 'La llevan 133 de los 1.314 Herreros, y la 1.0 le subió el daño un 50 %. Es una copia de tu maza: una buena compañera para quien pega con sus manos, no un ejército. Al lado de los soldados suma alrededor de un 1 %. Hasta ahora era nuestra única guía de Guerrero; ahora va incluida en la del Herrero.'],
        ['Otras tropas de piedra y metal', 'Hemos medido una docena. Kinarhas y Gólems de pantano hacen un 5 % menos, y los Gólems escurridizos, un 8 %: si los encuentras antes, valen. Los Soldados desenterrados, un 12 % menos. Gárgolas, Caballeros de la muerte y Goliats impresionan más de lo que pegan: entre un 25 y un 37 % menos.'],
        ['Guerreros ancestrales', 'Los karui de El ojo de Hinekora serían perfectos para él. Hacen un 31 % menos.'],
        ['Rocas en cada golpe', 'Una marca de sangre en la maza levanta una roca con cada mazazo, y con el nivel de tus esbirros. Pero una maza rara ocupa el sitio del Timbre de trinchera: contra jefes sales igual, y andando pierdes un quinto.'],
        ['Elementales de sangre y Hormigas', 'Hacen un 19 y un 38 % más. Son el ejército de la <a href="hechicera.html">Hechicera</a> y del <a href="druida.html">Druida</a>, y no piden que tú pegues. Si solo te importa el número, cámbialos por los soldados: el árbol es el mismo.']
      ]
    }
  },
  builds: {
    'guerrero-terracota': {
      nombre: 'Guerreros de terracota', asc: 'Warrior1', tipo: 'espectros', prueba: 'propia', tropa: 'Soldados de terracota', para: 'Quieres ir delante, pegar con la maza y que tu ejército pegue contigo.',
      resumen: '{uds:terracota} soldados de barro, un enjambre que les abre la armadura y un Titán en primera fila. Andando matan ellos. Contra un jefe, tus golpes cargan un estandarte que los acelera y tus gritos levantan rocas.',
      uso: 'En la clasificación hay 5.573 Titanes. El 65 % usa Foco sísmico y el 15 % planta el Estandarte de guerra, pero solo tres llevan el Enjambre voraz. En la 0.1 el Titán invocador sí se jugó: el vídeo de GhazzyTV pasa de las 100.000 visitas. En la 1.0 no hemos encontrado ninguna guía, así que esta es cuenta nuestra.',
      fuentes: [ninja('class=Titan', 'Titanes', '26-12-2026'), DB('Hulking_Form', 'Forma descomunal'), DB('Earthshatter', 'Foco sísmico'), DB('Skittering_Stone_II', 'Roca escurridiza II'), DB('War_Banner', 'Estandarte de guerra'), DB('Daressos_Passion', 'Pasión de Daresso'), DB('Rune_of_Renown', 'Runa de renombre'), WIKI, video('mmXUR-4mou0', 'GhazzyTV, Titán con esbirros en la 0.1, de donde sale la idea'), cc('warrior'), SUBIR],
      contado: CONTADO, ascendencia: TITAN, extras: [MALICIA, foco('Lo usan dos de cada tres Titanes.'), GRITO], notas: NOTA,
      equipo: equipo(TUNICA),
      campana: campana({ 24: 'Primera ascendencia: Capacidad colosal.', 38: 'Segunda ascendencia: Forma descomunal. Ese día todo tu árbol da un salto.', 66: 'Tercera ascendencia: Linaje misterioso.', 75: 'Cuarta ascendencia, hacia el nivel 75: Rompesuelos.' }),
      mapas: MAPAS, jefes: JEFES,
      debil: [SIN_PROBAR, PRECIO, 'Andando es de los ejércitos más flojos de la web. Lo suyo es estar delante y aguantar.', CON_ESTANDARTE, PEGAR, DESPACIO, INTELIGENCIA]
    },
    'guerrero-herrero': {
      nombre: 'La forja de terracota', asc: 'Warrior3', aCambio: 'Aquí, a cambio, un arma pelea a tu lado sin gastar Espíritu y tienes casi resueltas las resistencias.', tipo: 'espectros', prueba: 'propia', tropa: 'Soldados de terracota', para: 'Quieres más soldados, y que la ascendencia te resuelva la armadura y buena parte de las resistencias.',
      resumen: '{uds:terracota} soldados de barro, uno más que el Titán, y una copia de tu maza que pelea sola. Pegan algo menos. A cambio, en el pecho te vale una armadura normal y la ascendencia te da buena parte de las resistencias.',
      uso: 'En la clasificación hay 1.314 Herreros de Kitava. El 72 % lleva Obra maestra del herrero y 133 usan el arma viviente, pero solo cuatro llevan el Enjambre voraz. Tampoco hemos encontrado ninguna guía de este ejército: es cuenta nuestra.',
      fuentes: [ninja('class=Smith+of+Kitava', 'Herreros de Kitava', '26-12-2026'), DB('Tribute_to_Utula', 'Tributo a Utula'), DB('Living_Weapon', 'Arma viviente'), DB('Coal_Stoker', 'Carbonero'), DB('Earthshatter', 'Foco sísmico'), DB('War_Banner', 'Estandarte de guerra'), DB('Daressos_Passion', 'Pasión de Daresso'), DB('Rune_of_Renown', 'Runa de renombre'), WIKI, cc('warrior'), SUBIR],
      contado: CONTADO, ascendencia: HERRERO, extras: [MALICIA, foco('Es el mismo golpe que usan dos de cada tres Titanes.'), GRITO], notas: NOTA,
      equipo: equipo(NORMAL),
      campana: campana({ 24: 'Primera ascendencia: Arma viviente. Desde ese día pelea contigo una copia de tu maza, gratis.', 38: 'Segunda ascendencia: Obra maestra del herrero y Tributo a Utula. Quítate Amanecer envolvente y ponte una armadura normal, la de más escudo de energía que encuentres. Pierdes un soldado; ganas defensa, y la Inteligencia te vuelve a dar maná.', 66: 'Tercera ascendencia: Aleación de tántalo y Grabado de Kitava.', 75: 'Cuarta ascendencia, hacia el nivel 75: Carbonero.' }),
      mapas: MAPAS, jefes: JEFES,
      debil: [SIN_PROBAR, PRECIO, 'Pega algo menos que el Titán. Tributo a Utula trae más soldados, pero Forma descomunal sube a todos.', 'El arma viviente suma alrededor de un 1 % al final. Está porque al principio ayuda y porque no gasta Espíritu.', CON_ESTANDARTE, PEGAR, DESPACIO, INTELIGENCIA]
    }
  }
};
