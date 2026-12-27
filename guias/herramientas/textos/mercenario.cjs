// Textos del Mercenario. Las tropas, sus asistencias y cuántas caben salen de clases/mercenario.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, ninja, video, JOYAS, META, LIDERAZGO, AMANECER, TIMBRE, CHOBER, MALICIA, AUGURIO, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, AGARRE, PRISMA, CON_ESCUDO, PAVOR , porNivel, subir, DELIBERA, HYRRI, SEÑAL_JEFES } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), GRANADERO = { t: 'Wiki de espectros de Truditoru, la Guardia vaal de las granadas', u: 'https://poe2spectrewiki.com/vaal-guard-grenade-details/' }, LUGO = video('2nUD-2rnrX8', 'LugoHQ, Guardia vaal de principio a fin');

const NOTA = {
  artilleria: 'Arqueros que se colocan detrás de ti y esperan tu orden: seis salvas de flechas donde señales. No gastan Espíritu y nada puede herirlos. Con Voluntad del maestro y el árbol vuelven cada cinco segundos. Son uno de cada veinte puntos del daño contra jefes: si se te olvida mandarlos, no pasa nada. Control de Kurgal es de linaje: solo cabe uno en todo el personaje, pide nivel 65 y costaba {cuesta:Kurgal\'s Leash} el {hoy}.'
};
const CAPTURA = 'Se captura en Utzaal, en el pasado del acto 3. Hay varias: busca la que tira granadas. Captúrala antes de engarzar: sin monstruo, Vincular espectro casi no admite asistencias. Cuesta 32 de Espíritu de base, y sube con su gema: no hace falta volver a por ella.' + DELIBERA('Proyectiles pesados II') + HYRRI;
// Lo que da cada ascendencia y no es una tropa
const BARRERA = { g: 'Virtuous Barrier', n: 'La da la ascendencia, sin Espíritu', aux: [], nota: 'Enciéndela y olvídate. Junta motas sola, y pierde una cada vez que te golpean. Las de Fuerza dan un 2 % de vida cada una; las de Destreza, un 5 % de armadura y evasión; las de Inteligencia, un 5 % de regeneración. Caben más de un color cuantas más habilidades lleves de ese atributo.' };
const ESTANDARTE = 'Quien pague mejor le da 5 de gloria por segundo: se carga solo, sin pegar a nadie. Pide 100. En mapas, con la Runa de renombre en los guantes, los junta en algo más de 13 segundos; al final, Pasión de Daresso pide la mitad y la runa ya no hace falta. Dura 10 segundos, y 13 y medio con Duración prolongada: el siguiente está listo antes de que se acabe. A quien tenga cerca le da un 25 % más de daño de ataques. Déjalo a nivel 4: el nivel solo le da radio, y a nivel 20 te pediría 86 de Fuerza y 86 de Destreza. Plántalo entre tus granaderos, no encima del jefe.';
const DESESPERACION = { g: 'Despair', n: 'Sin Espíritu', aux: ['Heightened Curse', 'Magnified Area II', 'Efficiency II'], nota: 'El Anillo del agarre eterno y el árbol dan a tu ejército daño de caos, y esta maldición quita un 49 % de resistencia a nivel 20. Úsala solo contra lo duro.' };

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '26-12-2026', poblacion: 124027 };
const equipo = (arma, guantes = '') => [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Chober Chaber', es: 'Chober Chaber', desde: 85, antes: { u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + ' En mapas, engarza una Runa de liderazgo mayor.' }, t: CHOBER + LIDERAZGO + arma },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Es la pieza que más te protege, y que sea de escudo de energía puro: es lo que tu árbol multiplica.' },
  { h: 'Guantes', inv: 'Gloves1', u: 'Treefingers', es: 'Dedos de árbol', desde: 85, con: 'Weapon1', antes: { es: 'Raros', t: 'Escudo de energía, resistencias y los atributos que te falten.' + guantes }, t: 'Te dejan llevar Chober Chaber a una mano y quitan su requisito de Fuerza. Sin Chober no hacen falta.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Aquí es donde más atributos caben: busca Inteligencia y «a todos los atributos».' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, Inteligencia y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' },
  { ...JOYAS, t: JOYAS.t + META }
];

const GEMITA = [
  [11641, 'Hay que pasar por ella, y sale bien: una coraza que se rehace sola y no gasta Espíritu.'],
  [60287, 'Te deja elegir una de tres. Coge Implantes neurológicos: dos niveles más a todo lo que pide Inteligencia, y tus granaderos y tu enjambre la piden.'],
  [14429, 'La razón de esta guía. Cada gema saca de su calidad un segundo efecto, y el del espectro es eficiencia de reserva: un 26 %, contando los tres nodos de calidad del camino. Al final son tres granaderos más.'],
  [30996, 'Mira de qué color son tus asistencias. Con las de esta guía ganan las rojas, y los golpes que recibes pierden el daño crítico. Si cambias alguna, vuelve a contar.']
];
const ESTRATEGA = [
  [1988, 'Va lo primero. Un 20 % más de daño para todos y una escuadra de artillería que no gasta Espíritu.'],
  [15044, 'El enjambre y el estandarte te cuestan la mitad. Y cualquier otra aura que quieras añadir, también.'],
  [10371, 'Los estandartes cargan solos. Sin esto tendrías que pegar tú para llenar la gloria.'],
  [16249, 'Tus granaderos suman a cada golpe un cuarto del daño de tu arma. Con Chober Chaber, un 5 % más.']
];
const SUBIR = subir('grenade-mercenary-leveling-guide', 'Mercenario con granadas');
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const campana = pasos => porNivel({
  1: 'Niveles 1 a 37: juega de ballestero. Congela con Saetas de escarcha permanente, cambia a las de fragmentación y haz estallar lo congelado. Encima, Granada explosiva. Pon los puntos cerca de tu inicio: luego los devuelves. Aquí el camino hasta las pasivas de esbirros es largo, y hasta el punto {primera} la ruta solo da atributos.',
  10: 'Nivel 10: Enjambre voraz. ' + REY + ' Funciona igual con la ballesta en la mano. Pide 21 de Inteligencia y empiezas con 7: búscala en el equipo o en tres nodos de atributo.', 14: 'Nivel 14: Granada de gas. Tírala antes que la explosiva: el gas arde con ella.', 31: 'Nivel 31: Granada de aceite, para empapar el suelo antes de prenderlo.',
  39: 'Cuelga la ballesta y ponte Timbre de trinchera, un Cetro de augurio y Amanecer envolvente. {dia}',
  43: 'Al cruzar el portal del tiempo, al final del acto 3, estás en Utzaal. Captura allí, con Vincular espectro, una Guardia vaal de las que tiran granadas. Hazlo al pasar: cuando derrotes a Doryani, el portal se apaga. Hasta que llegues, un Arbalestero levantado de El pasaje de la traidora, en el acto 2, hace el apaño.', ...pasos
});
const OFICIO = ' Hoy cambias de oficio: devuelve tus puntos al Encapuchado, que cobra en oro, y empieza esta ruta desde el punto 1.';
const MECHA = 'Las granadas botan y estallan al segundo y medio. Si vas corriendo, la explosión se queda atrás: párate un momento a la entrada de cada grupo y deja que vengan.';
const QUIETO = 'Contra un jefe que se queda quieto, cambia Peso por Área concentrada: la explosión es más corta y pega más.', TRUCO = 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos esqueletos a los que clavar la ofrenda haces {vj:ofrenda} de daño.';
const SIN_PROBAR = 'Sin probar en partida. El daño base de los espectros sí coincide con medidas del juego: ver el método.', INTELIGENCIA = 'Chober Chaber pide 300 de Inteligencia a una mano, y tú empiezas con 7. Tu inicio está lejos de las pasivas de esbirros, así que el árbol cruza muchos nodos de atributo: casi todos van ahí.', BRUJA = 'La Bruja lleva la misma tropa en Legión vaal, y contra jefes hace bastante más: su Magus maldice por ella y un mago electrocuta.', TARDE = 'Hasta el nivel 38 no hay ejército: subes con la ballesta y luego pagas por devolver los puntos.';

NOTA.estandarte = ESTANDARTE;

module.exports = {
  NOTA,
  clase: {
    n: 'Mercenario', en: 'Mercenary', lema: 'Una compañía de granaderos que lanza tus mismas granadas. Con el Legionario gemita van más y con más nivel; con el Estratega llevan estandarte y artillería.',
    builds: ['mercenario-cohorte', 'mercenario-compania'],
    nucleo: {
      intro: 'Un Mercenario vive de sus granadas. Este las manda lanzar. En el acto 3 hay unas Guardias vaal que llevan dos de tus gemas, Granada explosiva y Granada de aceite, y las usan solas mientras andas. De todos los soldados que se pueden capturar son los que más pegan por lo que cuestan: casi el doble que el siguiente.',
      piezas: [
        { t: 'enjambre', papel: 'El que abre brecha', d: 'No es un soldado, pero nadie puede apuntarle y rompe la armadura: con ella rota, el enemigo recibe un 25 % más de daño físico de cada granada.' + PICA + ' Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { es: 'Taumaturgia avanzada', en: 'Advanced Thaumaturgy', n: 'Solo La cohorte', papel: 'Más hombres', d: 'La calidad de cada gema tiene un segundo efecto que solo saca el Legionario gemita. En un espectro es un 1 % de eficiencia de reserva por cada 1 % de calidad. Súbele la calidad a esa gema lo primero.' },
        { t: 'artilleria', papel: 'Solo La compañía: la artillería', d: 'La única tropa que trae el propio Mercenario. Señalas y caen seis salvas. No gasta Espíritu, así que se suma entera.' },
        { t: 'estandarte', papel: 'Solo La compañía: el estandarte', d: 'Un 25 % más de daño de ataques para quien esté al lado. Se carga solo, y con una pieza barata no se cae nunca: en mapas, la Runa de renombre; al final, Pasión de Daresso. Solo lo contamos contra jefes, porque lo plantas tú. La cohorte también puede llevarlo, pero tendría que cargarlo a golpes: Explosión fundida desde lejos, con la gema a nivel 5, un acierto cada tres segundos. Haría {vj:estandarte} de daño contra jefes y {va:estandarte} andando.' },
        { es: 'Dos Runas de liderazgo mayores', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 20 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas, donde solo cabe una, y casi siempre al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus granaderos pasan del 5 al 15 %.' },
        { es: 'Momento de necesidad', en: 'Time of Need', n: 'Opcional, 30 de Espíritu', papel: 'La segunda vida', d: 'Cada ocho o nueve segundos te cura y te quita maldiciones, quemaduras y hielo. Lo llevan seis de cada diez Estrategas con enjambre, porque a ellos les cuesta 15: menos que un granadero. Con escudo de energía te sirve sobre todo para limpiarte: mira «Cuánta defensa llevar».' },
        { es: 'Dos guerreros y Ofrenda de dolor', en: 'Pain Offering', n: 'Opcional, menos de 30 de Espíritu', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Con dos Guerreros esqueleto tallados haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando. Aquí no lo contamos, porque nuestra compañía va sin esqueletos. Tú decides.' },
        SEÑAL_JEFES('Gasta un hueco de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      // Los dos ejércitos llevan la misma tropa: basta una fila
      de: ['mercenario-cohorte'], columnas: [['gemita', 'Legionario gemita'], ['estratega', 'Estratega'], ['cazador', 'Cazador de brujas']],
      textos: [
        ['Legionario gemita', 'La que más daño da, y casi nadie la juega para esto. No habla de esbirros: habla de gemas. Pero dos niveles más y un segundo efecto de calidad, puestos en un espectro, son más granaderos y más fuertes. Con otra ascendencia la calidad no da ese efecto.'],
        ['Estratega', 'La única con tropa propia. Se queda por detrás porque su artillería y su estandarte solo cuentan contra jefes: ahí la iguala. A cambio, sus auras cuestan la mitad, así que puede llevar más defensas.'],
        ['Cazador de brujas', 'Remata, revienta cadáveres y rompe la concentración del enemigo. Todo eso lo hacen tus golpes. A un esbirro no le llega nada.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', frente: 'AV', gema: { 'mercenario-compania': { pide: 15 } },
      intro: 'Con escudo de energía, aunque tu inicio pida armadura y evasión. Las pasivas de esbirros están lejos, al lado de las de escudo, y la ruta recoge las dos, aunque más tarde que en otras clases: en campaña el árbol no lo toca, y en mapas ya lo multiplica por {por:65}. Frente a la ropa que mezcla armadura y evasión, aguantas {golpes} golpes corrientes y el mayor que sobrevives es {mayor}.',
      bastante: 'Los mercenarios de la clasificación llevan otro árbol y viven de la vida: la mitad de los que acaban de llegar al nivel 90 pasa de 2.200 los Estrategas y de 2.500 los Gemita. A ti, el escudo te da eso y más, si lo buscas en el casco, la armadura y las botas. Al final baja un poco porque Dedos de árbol, los guantes que pide Chober Chaber, no llevan escudo.',
      orden: [
        ['Resistencias', RESISTENCIAS],
        ['Vial de deshielo', DESHIELO + SALE_DE_VIDA + NACIENTE],
        ATRAVIESAN,
        AL_CAOS,
        ['Convalecencia', CONVALECENCIA + 'A nivel 4 solo pide 21 de Inteligencia. Al Estratega le cuesta la mitad de Espíritu. {gema}'],
        ['Estandarte de pavor', 'Solo La compañía. ' + PAVOR + 'Con Un buen plan reserva 15, y se carga solo. Lo llevan tres de cada cuatro Estrategas.'],
        ['Fuera el anillo', AGARRE + '{anillo}'],
        ['Una armadura rara en campaña', CON_ESCUDO]
      ],
      no: 'El Guardián prismático te sale caro: sin el mazo, el ejército pierde {prisma}. Y Momento de necesidad cura vida, que es lo que menos tienes: con escudo, antes Convalecencia.'
    },
    fuera: {
      intro: 'El Mercenario puede mandar a más gente. Se quedan fuera, y por qué. Los porcentajes comparan con La cohorte, con el mismo árbol y el mismo equipo.',
      lista: [
        ['Otros soldados', 'Hemos medido diez más. Los Degolladores azak son los mejores del resto y hacen dos tercios; los Cazadores orok, que tiran lanzas, la mitad. Soldados y oficiales del crepúsculo, Ejecutores vaal y Lanzadoras de jabalina faridun se quedan entre un 30 y un 40 %.'],
        ['Soldados de terracota', 'Los de La ciudad perdida, en el acto 2, hacen poco más de la mitad. Hubo una versión que pedía 10 de Espíritu y cabían a docenas, pero la <a href="https://poe2spectrewiki.com/terracotta-soldier-details/">wiki de espectros</a> avisa de que ya no existe.'],
        ['Manada de lobos', 'La lleva casi la mitad de los Estrategas con artillería. Lo que suma es lo que cuesta: cambiar unos granaderos por ella no mueve el daño más de un 3 %. Si quieres cuerpos delante que se lleven los golpes, adelante.'],
        ['Hormigas', 'Hacen un 22 % menos, y ya son el ejército del <a href="druida.html#druida-hormiguero">Druida</a>, de la <a href="exploradora.html">Exploradora</a> y de la <a href="hechicera.html">Hechicera</a>.'],
        ['Ballestas y demás tótems', 'El Estratega tiene media ascendencia para ellos. No son esbirros: no les llegan los niveles, el daño ni el Espíritu de esta guía. Es otra build.']
      ]
    }
  },
  builds: {
    'mercenario-cohorte': {
      nombre: 'La cohorte', asc: 'Mercenary3', tipo: 'espectros', prueba: 'propia', tropa: 'Granaderos vaal', para: 'Quieres el ejército más fuerte de la clase y no dar ni una orden.',
      resumen: '{uds:guardia} granaderos con dos niveles más que en cualquier otra clase. Cada uno lanza tres granadas cada dos segundos, y un enjambre les abre la armadura. Tú andas.',
      uso: 'En la clasificación hay 6.728 Legionarios gemita, y tres de cada cuatro lanzan Granada de aceite con sus manos. Con esbirros casi no hay: 31 llevan el Enjambre voraz. Lo demás es cuenta nuestra.',
      fuentes: [ninja('class=Gemling+Legionnaire', 'Legionarios gemita', '26-12-2026'), DB('Advanced_Thaumaturgy', 'lo que saca de cada gema Taumaturgia avanzada'), DB('Bind_Spectre', 'Vincular espectro'), GRANADERO, LUGO, SUBIR],
      contado: CONTADO, ascendencia: GEMITA, extras: [MALICIA, BARRERA, DESESPERACION], notas: { guardia: CAPTURA + ' Contigo, la calidad de la gema da daño y además ahorra Espíritu.' },
      equipo: equipo(''),
      campana: campana({ 22: 'Nivel 22, primera ascendencia: Esencia de virtud. La coraza te sirve desde hoy.', 38: 'Nivel 38, segunda ascendencia: Gemas implantadas, con Implantes neurológicos.' + OFICIO, 66: 'Tercera ascendencia: Taumaturgia avanzada. Ese día te caben tres granaderos más.', 75: 'Cuarta ascendencia, hacia el nivel 75: Adornado con gemas.' }),
      mapas: ['Anda hacia los grupos: el enjambre sale de ti, y los granaderos tiran por encima.', MECHA],
      jefes: ['Desesperación, y quédate cerca de los tuyos.', QUIETO, TRUCO],
      debil: [SIN_PROBAR, TARDE, INTELIGENCIA, BRUJA, 'Contra un jefe que no para quieto fallan más granadas de las que contamos: suponemos que dan dos de cada tres.']
    },
    'mercenario-compania': {
      nombre: 'La compañía', asc: 'Mercenary1', aCambio: 'Aquí, a cambio, mandas artillería propia y tus auras cuestan la mitad.', tipo: 'espectros', prueba: 'propia', tropa: 'Granaderos y artillería', para: 'Te gusta dar órdenes, plantar un estandarte y ver caer todo donde señalas.',
      resumen: '{uds:guardia} granaderos, un enjambre a mitad de precio, una escuadra de arqueros detrás y un estandarte en medio.',
      uso: 'En la clasificación hay 1.640 Estrategas. Unos 90 llevan Fuego de apoyo, y casi la mitad de ellos suma el Enjambre voraz. El 62 % de los que llevan enjambre planta también el Estandarte de guerra. Los granaderos son cosa nuestra.',
      fuentes: [ninja('class=Tactician&skills=Supporting+Fire', 'Estrategas con artillería', '26-12-2026'), DB('Supporting_Fire', 'Fuego de apoyo'), DB('War_Banner', 'Estandarte de guerra'), DB('Daressos_Passion', 'Pasión de Daresso'), DB('Rune_of_Renown', 'Runa de renombre'), GRANADERO, LUGO, SUBIR],
      contado: CONTADO, ascendencia: ESTRATEGA, extras: [MALICIA, DESESPERACION], notas: { guardia: CAPTURA },
      equipo: equipo(' Tus granaderos suman además un cuarto de su daño.', ' Engarza la Runa de renombre: un 50 % más de gloria para tu estandarte.'),
      campana: campana({ 22: 'Nivel 22, primera ascendencia: ¡Desata el infierno! La artillería ya sirve con la ballesta en la mano, y crece con tu Fuerza.', 38: 'Nivel 38, segunda ascendencia: Un buen plan. El enjambre pasa a costar la mitad.' + OFICIO, 66: 'Tercera ascendencia: Quien pague mejor. Talla el Estandarte de guerra.', 75: 'Cuarta ascendencia, hacia el nivel 75: Mira cómo lo hago.' }),
      mapas: ['Anda hacia los grupos: el enjambre sale de ti, y los granaderos tiran por encima.', MECHA, 'Cuando salga un raro, planta el estandarte y manda la artillería.'],
      jefes: ['Desesperación, estandarte entre los tuyos y artillería sobre el jefe. Repite en cuanto vuelvan.', QUIETO, TRUCO],
      debil: [SIN_PROBAR, TARDE, INTELIGENCIA, 'Andando hace una cuarta parte menos que La cohorte. Lo suyo son los jefes: ahí hacen lo mismo.', 'El estandarte llega a unos cinco metros y medio con Área magnificada. Si el jefe os separa, se pierde.', 'Contamos que la Runa de renombre acelera también la gloria que el estandarte gana solo. Si no fuera así, en mapas estaría plantado dos de cada tres segundos. Al final no cambia nada: basta con Pasión de Daresso.']
    }
  }
};
