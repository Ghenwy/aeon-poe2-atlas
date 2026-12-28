// Textos de la Hechicera. Las tropas, sus asistencias y cuántas caben salen de clases/hechicera.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, ninja, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, PRISMA, CON_ESCUDO, COLATERAL, porNivel, ACOMETIDA, DOLOR, ANILLO } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = (s, t) => ({ t: 'Wiki de espectros de Truditoru, ' + t, u: `https://poe2spectrewiki.com/${s}/` });
const CON_ENJAMBRE = ninja('class=Disciple+of+Varashta&skills=Ravenous+Swarm', 'Discípulas con Enjambre voraz', '28-12-2026'), DE_HIELO = [DB('Naviras_Fracturing', 'Fractura de Navira'), DB('Quill_Crab', 'Cangrejo tropical'), DB('Frost_Nexus', 'Núcleo de escarcha'), { t: 'Guides Factory, la Discípula de hielo en la 1.0', u: 'https://guides-factory.com/guides/poe2-disciple-of-varashta-build' }];
const DE_KELARI = ninja('class=Disciple+of+Varashta&skills=Kelari%27s+Brutality', 'Discípulas que mandan a Kelari', '26-12-2026'), MAXROLL = { t: 'Maxroll, esbirros con Discípula de Varashta', u: 'https://maxroll.gg/poe2/build-guides/disciple-of-varashta-minion-build-guide' };

const NOTA = {
  kelari: 'Tu golpe contra jefes. Explota donde apuntes y deja un clon de arena que dura 4 segundos. Si vuelves a usarlo antes de que se deshaga, el clon explota también, y cada vez seguida todo pega un 50 % más, hasta el 300 %. Guarda tres usos: gástalos seguidos y, después, uno cada vez que vuelva. Con Comando II y las pasivas de recuperación la cadena no se corta. Control de Kurgal es de linaje: solo cabe uno en todo el personaje, pide nivel 65 y costaba {cuesta:Kurgal\'s Leash} el {hoy}.'
};
const SEÑALA = 'Un salto de hombre lobo que señala a lo más duro que alcance. Lo que muere señalado deja un lobo que te sigue hasta que lo maten, sin gastar Espíritu. Caben cuatro al principio, ocho con la gema a nivel 31 y dos más con Ejército prescindible. Las asistencias son para los lobos. Para jefes, cambia Peso por Duración prolongada II: la señal dura 10,8 segundos en lugar de 8, y pierdes {quita:acometida:Heft} del daño.';
// Lo que también lanza ella. Los genios no son gemas que se tallen: vienen con su pasiva, y cada orden lleva sus propias asistencias
// La de Arena y sangre: sin Danza macabra, que clava dos esqueletos por estaca y la dejaría sin ninguno que levante al otro
const ESTACA = { ...DOLOR, aux: ['Sacrificial Offering', 'Prolonged Duration II', 'Meat Shield II', 'Magnified Area II', 'Minion Mastery'], nota: 'A nivel 20 da un 58 % de daño y un 29 % de velocidad a tus esbirros. Ofrenda sacrificial sube ese efecto, y Duración prolongada le da tiempo al segundo Clérigo de levantar al primero. Escudo de carne protege la estaca: si la rompen, se acaba la ofrenda. No le pongas Danza macabra: clava a los dos de golpe.' };
const GENIOS = [
  { g: 'Kelari, the Tainted Sands', n: 'Lo da la ascendencia, sin Espíritu', aux: ['Bidding II', 'Brutality II', 'Supercritical', 'Heft'], nota: 'Viene con su primera orden, Brutalidad: cuchillos que se clavan en el suelo y estallan. Guarda dos usos. Pega bastante menos que Engaño, así que es para los huecos.' },
  { g: "Navira's Fracturing", n: 'La da la ascendencia, sin Espíritu', aux: ['Bidding II', 'Frost Nexus', 'Encroaching Ground', 'Cold Attunement', 'Heft'], nota: 'Revienta el suelo helado que tengas a seis metros y pega a quien lo pise. El primer hielo lo pone un Cangrejo tropical: está arriba, en «La tecla del hielo». Los siguientes los pone ella, porque con Núcleo de escarcha deja un charco bajo cada enemigo que congela. Con el equipo terminado vuelve a los dos segundos y medio.' },
  { g: 'Navira, the Last Mirage', n: 'La da la ascendencia, sin Espíritu', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Trae su Abrazo, la burbuja. Vuelve a los 15 segundos. Las dos asistencias son las que lleva casi todo el mundo: más sitio dentro y más tiempo.' }
];

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '26-12-2026', poblacion: 124038 };
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ' El 63 % de las que mandan a Kelari lleva ahí un foco, por el escudo de energía. Con uno raro tu ejército hace un {foco} % menos.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, que también sube el de los genios, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Segundo set de armas', inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no da Espíritu ni niveles a tu tropa. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Su daño da igual y su base también, así que elige una que pida pocos atributos. En el panel de habilidades, deja Acometida y el enjambre activadas en los dos sets, y tu tropa solo en el I, que es donde está el Espíritu del cetro.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Es la pieza con más escudo de energía, y con Rituales sagrados el escudo también te sirve de armadura.' },
  { h: 'Guantes', inv: 'Gloves1', mods: 'Guantes', es: 'Raros con +2 a cuerpo a cuerpo', t: 'Esos niveles suben a los lobos de Acometida. El resto, resistencias y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', alt: ['Beetlebite'], engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50. Picada de escarabajo pega menos, pero saca escarabajos sola.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Casi la mitad de las que mandan a Kelari ha elegido la misma.' },
  ANILLO(),
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Génesis con crítico', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad, probabilidad de crítico y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];

const DISCIPULA = [
  [13289, 'Va lo primero. Trae a Kelari, que no gasta Espíritu y al que nada puede herir.'],
  [23265, 'Su segunda orden y la que hace el daño. Cógela el mismo día.'],
  [32705, 'Un solo punto por la burbuja, y es la puerta de la siguiente.'],
  [10561, 'La tecla del hielo. La lleva más de la mitad de las Discípulas con Enjambre voraz.'],
  [46091, 'Tu escudo de energía es tu vida, y con esto empieza a recargarse antes. La lleva el 97 % de las que mandan a Kelari.'],
  [56857, 'Más de la mitad de tu escudo te sirve además de armadura.']
];
const SUBIR = { t: 'All Things How, subir de Hechicera en la 1.0', u: 'https://allthings.how/path-of-exile-2-sorceress-leveling-build/' };
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube con tus hechizos. Levanta un Muro de fuego y lanza Chispa a través: cada una se lleva fuego. Bomba de escarcha, contra lo que aguante más: le baja las resistencias. Los puntos del árbol ya van en esta ruta: el primero que ayuda a tus esbirros es el {primera}.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' También te da los 30 de Espíritu que hacen falta.', 14: 'Nivel 14: Orbe de tormentas, siempre puesto contra jefes, y Arco eléctrico, que pega más fuerte con lo que deja el orbe al acabarse.',
  22: 'Nivel 22, primera ascendencia: Barya de Kelari y Engaño de Kelari. Ese día deja los hechizos y ponte Timbre de trinchera, un Cetro de augurio y Amanecer envolvente. {dia} No te pongas antes Amanecer: la Inteligencia deja de darte maná. En el segundo set de armas, un talismán cualquiera, y Acometida activada en los dos.',
  38: 'Segunda ascendencia: Barya de Navira y Fractura de Navira. Hasta que tengas quien ponga el hielo, usa la burbuja.', 46: 'Acto 4: captura un Cangrejo tropical en la Isla Whakapanu, con otra gema de Vincular espectro. Desde hoy, cuando un grupo pise hielo, Fractura: mata de una vez a los monstruos normales.',
  66: 'Tercera ascendencia: La cuarta enseñanza.', 75: 'Cuarta ascendencia, hacia el nivel 75: Rituales sagrados.', ...pasos
});
const TALLA = 'Talla Vincular espectro y captura un Emboscador del risco en los Alrededores del Vastiri. Captura antes de engarzar: sin animal, la gema casi no admite asistencias.', SUBE = 'Un espectro sube con su gema: no hace falta volver a capturarlo.';
const RARO = 'Cuando salga un raro, salta sobre él con Acometida, vuelve a tu primer set y gasta los tres usos de Engaño seguidos.', HIELO = '¿Llevas el cangrejo? Cuando el grupo pise hielo, Fractura. Lo que no mata se queda congelado, y deja hielo para la siguiente.';
const SALTO = 'Salta sobre el jefe con Acometida, vuelve a tu primer set y quédate cerca. Repite el salto cada vez que se acabe la señal.', CADENA = 'Engaño, tres veces seguidas. Después, uno cada vez que vuelva: si dejas que el clon se deshaga, la cuenta empieza de cero. Brutalidad, en los huecos.', BURBUJA = 'Abrazo de Navira cuando vaya a doler. La burbuja solo se queda con lo que viene de fuera: si el jefe entra contigo, no sirve.', TRUCO = 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos Clérigos y la ofrenda haces {vj:ofrenda} de daño.';
const MANOS = 'Más de una quinta parte del daño contra jefes sale de tus órdenes. Si te olvidas de Kelari, se nota.', SET = 'Mientras llevas el talismán te falta el Espíritu del cetro, así que tu tropa se va hasta que vuelves. Los lobos se quedan si Acometida está activada en los dos sets, según varios jugadores del foro oficial, antes de la 1.0. Si al volver no están, quita la gema: sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.';
const CAOS = 'El caos es lo que peor lleva un escudo de energía. El 88 % de las que mandan a Kelari coge Inoculación al caos, que te deja con 1 de vida y te hace inmune. Nuestra ruta no pasa por ella: queda a 8 puntos desde el punto 14. Si los sacas de los ocho últimos, pierdes alrededor de un 6 % del daño.';

module.exports = {
  NOTA,
  clase: {
    n: 'Hechicera', en: 'Sorceress', lema: 'Un genio de arena que explota donde tú digas, otra de agua que revienta el hielo, y un ejército de insectos o de sangre que pelea solo. Comparten árbol: cambias de ejército cambiando una gema.',
    builds: ['hechicera-plaga', 'hechicera-arena'],
    nucleo: {
      intro: 'Varashta presta tres genios a sus discípulas. No gastan Espíritu y nada puede herirlos, pero no hacen nada hasta que se lo mandas. Así que el trabajo se reparte: el ejército limpia el mapa mientras andas, y Kelari se guarda para lo que merece una orden.',
      piezas: [
        { t: 'kelari', papel: 'El genio', d: 'Explota donde apuntes y deja un clon de arena. Si repites antes de que se deshaga, explota también el clon, y cada vez seguida todo pega más, hasta cuatro veces lo del primero. Contra un jefe, más de una quinta parte del daño sale de aquí. Sin él pierdes {sin:kelari}. Andando no lo contamos.' },
        { es: 'Fractura de Navira y un Cangrejo tropical', en: 'Quill Crab', n: 'El cangrejo, de 19 a 25 de Espíritu', papel: 'La tecla del hielo', d: 'Navira revienta el suelo helado que tengas a seis metros, con todo lo que tenga encima. El hielo lo pone el cangrejo: cada púa deja un charco donde da, y dura siete segundos. Así que andas, y cuando el grupo pisa hielo, una tecla. Mata de una vez a los monstruos normales, y con el ejército terminado también a los mágicos; al raro lo deja congelado. En campaña, que es cuando tu ejército va más justo, es lo que más se nota. Con el cangrejo haces {va:hielo} andando y {vj:hielo} contra jefes, y ahí no está contado lo que la Fractura mata en los grupos. En Arena y sangre cabe sin quitar nada hasta los primeros mapas. Se captura en la Isla Whakapanu, en el acto 4. Hay dos tamaños: valen los dos, y el pequeño cuesta menos.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe, y todo tu ejército pega físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { t: 'acometida', papel: 'La señal', d: 'Para lo duro. Acometida pide un talismán, así que va en el segundo set de armas: saltas sobre el raro o el jefe y vuelves a tu cetro. Durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %. Contamos un 36, por lo que tardas en cambiar de arma. Y lo que muere señalado deja un lobo que te sigue sin gastar Espíritu. Al final caben diez. Sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.' },
        { g: 'Navira, the Last Mirage', papel: 'La burbuja', d: 'Una cúpula que se queda con el 70 % del daño que te lanzan desde fuera. Aguanta 60 por cada 100 de tu maná máximo. Con Amanecer envolvente tienes poco maná, así que aguanta poco. Cuesta un solo punto.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tu ejército pasa del 5 al 15 %, y Kelari, del 15 al 25 %.' },
        { es: 'Convalecencia', en: 'Convalescence', n: 'Opcional, 30 de Espíritu', papel: 'La segunda vida', d: 'Pone tu escudo de energía a recargarse cuando quieras, y los golpes no lo paran hasta que se llena. La llevan tres de cada cuatro de las que mandan a Kelari. En los primeros mapas cabe en Arena y sangre sin quitar nada, si no llevas ya el cangrejo, y en La plaga te cuesta una hormiga. Con el ejército terminado, un elemental o dos hormigas. Si te matan, es lo primero que tienes que añadir.' },
        { es: 'Manada de lobos', en: 'Wolf Pack', n: 'Opcional', papel: 'Más cuerpos', d: 'La lleva el 61 % de las que mandan a Kelari. Haces {va:lobos} andando y {vj:lobos} contra jefes, y se llevan golpes que no te llevas tú. No la contamos porque es el camino del Druida. Tú decides.' },
        { es: 'Picada de escarabajo', en: 'Beetlebite', n: 'Opcional, unas botas', papel: 'El combo que se alimenta solo', d: 'Cada dos segundos sale un escarabajo, corre hacia el enemigo y explota. Cada cadáver da dos más: ellos matan, salen otros, y vuelta a empezar sin que pulses nada. A cambio te quitas los Huesos de Ullr, que dan mucha reserva. Haces {va:botas} andando, o {va:cebadas} si nunca faltan cadáveres. Donde menos se nota es en campaña, y costaban {cuesta:Beetlebite} el {hoy}.' },
        { es: 'Dos clérigos y Ofrenda de dolor', en: 'Pain Offering', n: 'Unos 30 de Espíritu', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Desde el nivel 52, talla dos Clérigos: uno cae en la estaca y el otro lo levanta. Arena y sangre los lleva de serie, porque es la de los jefes. En La plaga son opcionales: con ellos haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando.' },
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran. A Kelari no le da nada: lanza hechizos.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      columnas: [['discipula', 'Discípula de Varashta'], ['tejetormentas', 'Tejetormentas'], ['cronomante', 'Cronomante']],
      textos: [
        ['Discípula de Varashta', 'La de esta guía, y la única de la clase que trae invocaciones propias. Kelari no ocupa sitio ni Espíritu, así que su daño se suma entero al de cualquier ejército. Y lo demás que da es para el escudo de energía, que es de lo que vives.'],
        ['Tejetormentas', 'Todo lo suyo es para tus hechizos: electrocuciones, infusiones y sobrecarga arcana. A un esbirro no le llega nada.'],
        ['Cronomante', 'Ralentiza un 20 % a lo que tienes cerca, congela el tiempo y aplaza 4 segundos parte del daño que recibes. Te protege, pero no hace más fuerte a tu ejército.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E',
      intro: 'Con escudo de energía, y nadie lo aprovecha mejor. El árbol lo multiplica por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera. Rituales sagrados cuenta además un 60 % del que te quede como armadura, y La cuarta enseñanza adelanta un segundo la recarga.',
      bastante: 'De las 28 Discípulas con Enjambre voraz que están entre los niveles 90 y 93, la mitad pasa de 8.200 de escudo. Casi todas llevan un foco en lugar del mazo e Inoculación al caos.',
      orden: [
        ['Resistencias', RESISTENCIAS],
        ['Esperanza naciente', 'Un Vial de deshielo único. ' + DESHIELO + 'Y el mismo golpe que te congela arranca la recarga del escudo. ' + SALE_DE_VIDA + ' La lleva el 65 %.'],
        ATRAVIESAN,
        [AL_CAOS[0], AL_CAOS[1] + ' Con Inoculación al caos, que está un poco más abajo, no te hace falta.'],
        ['Convalecencia', CONVALECENCIA + '{gema} La lleva el 75 % de las Discípulas con enjambre.'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA + ' Un foco raro da bastante más escudo, pero cuesta {foco} del daño.']
      ],
      no: 'Inoculación al caos la lleva el 93 %, a {lejos:56349} puntos de la ruta. Te hace inmune al caos y te deja con 1 de vida, así que es para cuando el escudo ya sea casi todo lo que tienes. Antes devuelve Defensor pesado: con 1 de vida, el 5 % que deja pasar te mataría.'
    },
    fuera: {
      intro: 'La Hechicera puede invocar más cosas, y varias las juega la gente. Se quedan fuera, y por qué. Los porcentajes comparan con La plaga, con el mismo árbol y el mismo equipo.',
      lista: [
        ['Guardias vaal', 'Pegan un 27 % más andando y un 18 % más contra un jefe, pero limpian los grupos más despacio que las hormigas. Ya son el ejército de la <a href="bruja.html#bruja-tormenta">Bruja</a>. Si las prefieres, captúralas, ponles Disparo múltiple II y Área concentrada, y sigue esta misma ruta.'],
        ['Los monstruos de Keth', 'El desierto de Varashta. Los Chamanes serpiente y los Escarabajos adornados limpian los grupos casi tan deprisa como las hormigas, y las Serpientes del clan, algo más despacio. Pero andando y contra un jefe se quedan entre la mitad y tres cuartos. Las serpientes sí sirven en el acto 2, mientras llegan los elementales.'],
        ['Los genios solos', 'Es lo que más se ve en internet: Nova de hielo o un cangrejo para poner hielo, Fractura para reventarlo y Kelari para los jefes, con cuatro esbirros de adorno. En campaña va muy bien, y por eso los dos están aquí. Pero contra un jefe, y con el mismo equipo, los genios solos hacen alrededor de una cuarta parte de lo que hacen con este ejército delante.'],
        ['Ruzhan, el genio de fuego', 'Da un espadazo cada cuatro segundos cuando usas una habilidad de daño, y tú apenas las usas. Sus órdenes pegan menos que Engaño, y las grandes tardan entre 7 y 12 segundos en volver.'],
        ['Líneas ley baryánicas', 'Agranda un 40 % el radio de las joyas perdidas en el tiempo, y solo ella puede. Con tres casi perfectas y un árbol hecho a su alrededor sale alrededor de un 20 % más de daño. Con tres corrientes, nada. Cuesta los dos puntos de La cuarta enseñanza o los de Rituales sagrados: es para cuando lo demás ya esté.'],
        ['Rayo viviente', 'Una asistencia que saca rayos con vida cuando pegas con rayo. A nivel 20 cada chispazo quita unos 30 de daño: no se nota.'],
        ['Las hadas', 'El arco Periferia saca enjambres azmerianos cuando matas a un enemigo quemado, helado o electrocutado, y hay <a href="https://guides-factory.com/guides/poe2-disciple-of-varashta-fairy-build">una guía de Discípula</a> hecha alrededor. Funciona, pero lanzando Volcán, Enredo y órdenes sin parar. Y sin cetro ni mazo el ejército se hunde: lo calculamos con la <a href="exploradora.html#fuera">Exploradora</a>.'],
        ['Espíritus encolerizados', 'Salen al lanzar hechizos de fuego. A la Bruja se los saca su Magus demonio. Tú tendrías que lanzarlos a mano todo el rato.']
      ]
    }
  },
  builds: {
    'hechicera-plaga': {
      nombre: 'La plaga', asc: 'Sorceress3', tipo: 'animales', prueba: 'propia', tropa: 'Hormigas picadoras', para: 'Quieres llenar el suelo de bichos, no parar de andar y guardarte un genio para los jefes.',
      resumen: '{uds:picadora} hormigas gigantes y un enjambre por encima. Cuando algo aguanta, señalas y Kelari explota allí, cada vez más fuerte.',
      uso: 'En la clasificación hay 998 Discípulas, y 206 mandan a Kelari. De ellas, el 92 % lleva también su Engaño y el 85 %, un Enjambre voraz. Las hormigas a su lado son cosa nuestra.',
      fuentes: [DE_KELARI, CON_ENJAMBRE, MAXROLL, DB('Kelaris_Deception', 'Engaño de Kelari'), ...DE_HIELO, ...ACOMETIDA, DB('Beetle_Swarm', 'Enjambre de escarabajos'), WIKI('serrated-vermin-details', 'la hormiga del acto 6'), WIKI('nettle-ant-details', 'la hormiga del acto 3'), SUBIR],
      contado: CONTADO, ascendencia: DISCIPULA, extras: [MALICIA, ...GENIOS], notas: { acometida: SEÑALA, picadora: 'Hay dos que en español se llaman igual, Hormiga picadora. La buena sale en el Nexo de pesadilla, en el acto 6: cada mordisco pega un 43 % más que el de la del acto 3. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 23: TALLA, 34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.', 64: 'Acto 6: cambia la hormiga por la del Nexo de pesadilla.' }),
      mapas: ['Anda. Las hormigas van solas, y el enjambre sale de ti cuando te acercas.', HIELO, RARO],
      jefes: [SALTO, CADENA, BURBUJA, TRUCO],
      debil: [MANOS, SET, CAOS, 'Las hormigas son muchas y pequeñas. Un golpe grande de un jefe se lleva a varias, y tardan unos segundos en volver.']
    },
    'hechicera-arena': {
      nombre: 'Arena y sangre', asc: 'Sorceress3', tipo: 'espectros', prueba: 'propia', tropa: 'Elementales de sangre', para: 'Vas a por jefes: pocos y grandes delante, la ofrenda clavada y Kelari reventando.',
      resumen: '{uds:sangre} elementales de sangre, cada uno con más del triple de vida que una hormiga, y un enjambre por encima. Dos Clérigos sostienen la Ofrenda de dolor, tú señalas al jefe, y la arena la pone Kelari.',
      uso: 'De las 206 Discípulas que mandan a Kelari, el 92 % lleva también su Engaño y el 85 %, un Enjambre voraz. Los elementales son cosa nuestra: pegan lo mismo que las hormigas de La plaga, y cada uno aguanta más del triple. La ofrenda la lleva el 40 % de las Discípulas con enjambre.',
      fuentes: [DE_KELARI, CON_ENJAMBRE, MAXROLL, DB('Kelaris_Deception', 'Engaño de Kelari'), ...DE_HIELO, ...ACOMETIDA, WIKI('blood-elemental-details', 'cómo se saca el Elemental de sangre'), DB('Blood_Priestess', 'Sacerdotisa de sangre'), SUBIR],
      contado: CONTADO, ascendencia: DISCIPULA, extras: [MALICIA, ESTACA, ...GENIOS], notas: { acometida: SEÑALA, clerigo: 'Son dos por la ofrenda: uno cae en la estaca y el otro lo levanta. De paso curan a los elementales. No hace falta subir la gema.', sangre: 'No anda suelto: hay que sacarlo. En Aggorat, en el pasado del acto 3, lleva un Goliat vaal hasta una Sacerdotisa de sangre y espera a que lo apuñale. Lo que sale es el elemental: mátalo y captúralo. Lo cuenta la wiki de espectros. Pega un golpe grande cada segundo y medio, y por eso empala él. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 23: TALLA, 24: 'En Keth, también en el acto 2, cambia el Emboscador por una Serpiente del clan. Cuesta más del doble, pero aguanta mucho mejor.', 44: 'Final del acto 3: el Elemental de sangre, en Aggorat, al otro lado del portal del tiempo. En la ficha de su gema está cómo sacarlo. Pásale todo el Espíritu. Hazlo al pasar: cuando derrotes a Doryani, el portal se apaga.', 52: 'Nivel 52: dos Clérigos esqueleto y la Ofrenda de dolor, para los jefes.' }),
      mapas: ['Anda. El enjambre sale de ti cuando te acercas, y los elementales se encargan de lo que aguanta.', RARO, HIELO, 'Si vas a pasar el día en mapas, cambia de gema y ponte La plaga: limpia mejor los grupos.'],
      jefes: ['Clava la Ofrenda de dolor en un Clérigo, cerca de los elementales y lejos de los golpes.', SALTO, CADENA, BURBUJA],
      debil: [MANOS, SET, CAOS, 'Capturar el elemental lleva su rato, y hasta el final del acto 3 no lo tienes.']
    }
  }
};
