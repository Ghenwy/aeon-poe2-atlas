// Piezas de texto que comparten varias guías. Los nombres en español de gemas y pasivas se ponen solos a partir del nombre en inglés o del identificador.
const NINJA = 'https://poe.ninja/poe2/builds/conquerorsofwraeclast', ninja = (q, t = 'personajes', dia = '24-12-2026') => ({ t: `poe.ninja, ${t} del ${dia}`, u: NINJA + '?' + q });
const mob = (s, t) => ({ t, u: 'https://mobalytics.gg/poe-2/builds/' + s }), cc = c => ({ t: 'poebuilds.cc, builds de esbirros de la clase', u: `https://www.poebuilds.cc/poe2/${c}/minion` }), video = (id, t) => ({ t, u: 'https://www.youtube.com/watch?v=' + id });

const JOYAS = { h: 'Joyas', es: 'Zafiros raros', base: ['Sapphire'], t: 'Huecos en la ruta final: {joyas}. Busca daño de esbirros, velocidad de ataque y lanzamiento de esbirros y sus resistencias. La vida y el área de esbirros salen en rubíes.{perdida}{prisma}' };
const JOYAS_COMP = { h: 'Joyas', es: 'Esmeraldas o zafiros raros', base: ['Emerald', 'Sapphire'], t: 'Huecos en la ruta final: {joyas}. Esmeraldas con daño y vida de compañeros, o zafiros con daño, velocidad y resistencias de esbirros. Rinden casi lo mismo.' };
// Una prueba cuenta esas seis piezas en cada guía
const META = ' Tu meta es la Exigencia del Soberano pálido con Afinidad de liderazgo superior. Antes de comprarla, cuenta: pide siete piezas con mejoras de esbirros, y con esta lista llevas {septima}';
const LIDERAZGO = ' Engarza dos Runas de liderazgo mayores.', RUNA = ' Desde mapas, engarza una Runa de liderazgo mayor.';
// Armadura y mazo para subir, que valen para cualquier clase de esbirros
const AMANECER = 'Da 100 de Espíritu y no pide nivel. Lo malo: la Inteligencia deja de darte maná, así que lleva un buen frasco. Hazle un hueco con un Orbe de artífice y, desde nivel 15, engarza la Runa de la floración: +50 de Espíritu, menos uno por cada dos niveles tuyos. Al final del acto 4, fórjala: casi cuadruplica su escudo de energía y suma barrera rúnica.';
const TIMBRE = 'Desde nivel 16. Suma 1 o 2 al nivel de tus esbirros: busca uno de 2. Pide 31 de Fuerza, que sale de tus primeros nodos de atributo.';
const CHOBER = '+2 o +3 al nivel de todas las habilidades de esbirros y +50 de Espíritu. A una mano pide 300 de Inteligencia, así que es lo último que te pones. Con el Timbre pierdes un {timbre} % de daño.';
// De dónde sale la primera gema de espíritu, para el paso en que hace falta
const REY = 'Sale de una gema de espíritu, y la primera la suelta el Rey de las nieblas, en Villafrey.';
// Para quien termina con el Timbre
const ULTIMA = ' La última mejora es Chober Chaber en una mano, con Dedos de árbol: andando haces {va:chober} de daño, y contra jefes, {vj:chober}. Pide 300 de Inteligencia y el sitio de unos guantes raros, así que ten antes las resistencias.';
/* De dónde sale el Espíritu de cada etapa: nombre y cómo se consigue. Las claves son las de equipo.cjs y clases/. arbol: lo que ponen las pasivas de la ruta */
const ESPIRITU = {
  misiones: ['Tres jefes de la campaña', 'Cada uno suelta un cráneo. Haz clic derecho sobre él, o no cuenta. El rey de las nieblas, en Villafrey, acto 1: 30. Ignagduk, en El pantano de los azak, acto 3: 30. El corazón de la plaga, en la Cripta infestada, acto 5: 40. Los 10 últimos llegan en mapas, con la Bendición de Uhtred de una Expedición.'],
  cetro: ['Tu cetro', 'Todos dan 100. El modificador de Espíritu aumentado suma de 33 a 38 % desde nivel de objeto 16, de 45 a 50 % desde 46 y de 61 a 65 % desde 82.'],
  'Amanecer envolvente': ['Amanecer envolvente', 'Una armadura única que puedes llevar desde el nivel 1. Da lo mismo que los tres jefes juntos. A cambio, la Inteligencia deja de darte maná.'],
  'Runa de la floración': ['Runa de la floración', 'Se engarza en la armadura desde el nivel 15. Da 50 menos uno por cada dos niveles tuyos: a nivel 20 son 40, y a nivel 45, 28.'],
  cuerpo: ['Tu armadura rara', 'Un modificador: de 43 a 46 desde nivel de objeto 46, de 51 a 53 desde 60 y de 57 a 61 desde 78. Amanecer envolvente da más, pero una rara te protege.'],
  amuleto: ['Tu amuleto', 'El mismo modificador: de 38 a 42 desde nivel de objeto 33 y de 47 a 50 desde 54.'],
  'Chober Chaber': ['Chober Chaber', 'Siempre trae 50. A una mano pide 300 de Inteligencia.'],
  'Efigie de Sylvan': ['Efigie de Sylvan', 'Un cetro único, desde el nivel 62. Trae de 50 a 75 % de Espíritu aumentado.'],
  'Voluntad de Beidat': ['Voluntad de Beidat', 'Una pasiva de tu ascendencia. Uno por cada 25 de vida máxima, y te reserva un tercio de la vida.'],
  'nodo del Caminante': ['Camino a Idolatría', 'Una pasiva pequeña de tu ascendencia.'],
  'nodo del Estratega': ['Camino a Un buen plan', 'Una pasiva pequeña de tu ascendencia.'],
  'Tributo a Utula': ['Tributo a Utula', 'Una pasiva de tu ascendencia: un 30 % sobre todo lo demás. Pide llevar una armadura normal.'],
  'Flujo sagrado': ['Huecos de vial vacíos', 'Flujo sagrado, de tu ascendencia, da 40 por cada hueco que dejes sin llenar.'],
  arbol: ['Tu árbol', 'Las pasivas de la ruta que suben el Espíritu.']
};
// Gemas de apoyo que no son tropas
/* El truco de la ofrenda, para quien va sin esqueletos. Son dos clérigos porque la estaca dura seis segundos, y quien cae en ella tarda hasta ocho en volver solo: el que queda en pie lo levanta antes. Danza macabra pide dos esqueletos por estaca, así que aquí la tira.
   Los guerreros no valen: desde la 0.2.0 no se tallan. Solo los dan siete bases de cetro, y el de augurio no es una */
const OFRENDA_JEFES = (porque, n = 'unos 30') => ({ es: 'Dos clérigos y Ofrenda de dolor', en: 'Pain Offering', n: `Opcional, ${n} de Espíritu`, papel: 'El truco para jefes', d: `La ofrenda se clava en un esqueleto, y tú no llevas. Desde el nivel 52, talla dos Clérigos: uno cae en la estaca y el otro lo levanta. Haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando. Piden 92 de Inteligencia, y no hace falta subirlos. A la ofrenda no le pongas Danza macabra, que clava a los dos de golpe. ${porque} Tú decides.` });
const DOLOR = { g: 'Pain Offering', n: 'Sin Espíritu', aux: ['Danse Macabre', 'Sacrificial Offering', 'Magnified Area II', 'Meat Shield II', 'Minion Mastery'], nota: 'A nivel 20 da un 58 % de daño y un 29 % de velocidad a tus esbirros. Las dos primeras asistencias suben ese efecto. Escudo de carne protege la estaca: si la rompen, se acaba la ofrenda.' };

// El aura del Cetro de augurio. Cuánto acumula en cada etapa está en equipo.cjs
const MALICIA = { g: 'Malice', grupo: 'nucleo', n: 'La da el cetro, sin Espíritu', aux: ['Prolonged Duration II'], nota: 'Un aura: la enciendes una vez y se queda. Debilita, unas dos veces por segundo, a todo lo que tienes cerca, y tus esbirros aciertan más críticos: casi todos pasan del 5 al 15 %. Duración prolongada mantiene las diez acumulaciones, que es el tope. No le hace falta nada más.' };
const AUGURIO = 'Mira la base: tiene que ser un Cetro de augurio, que ya sale desde el nivel 16. Da Malicia, un aura que no gasta Espíritu y con la que todo tu ejército acierta más críticos.';

// El truco para jefes que vale para casi todos. huecos: de dónde salen los dos de gema
const ACOMETIDA = [{ t: 'poe2db, Acometida', u: 'https://poe2db.tw/us/Pounce' }, { t: 'Foro oficial, los lobos de Acometida al cambiar de arma', u: 'https://www.pathofexile.com/forum/view-thread/3897951' }];
const SEÑAL_JEFES = extra => ({ es: 'Acometida, desde un talismán', en: 'Pounce', n: 'Opcional, sin Espíritu', papel: 'La señal, para cualquier jefe', d: `Un salto de hombre lobo que señala al jefe durante ocho segundos. Recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %. Pide un talismán, y cualquiera vale: va en el segundo set de armas, saltas y vuelves al tuyo. Contamos un 36, por lo que tardas en cambiar: contra jefes haces {vj:senal} de daño. La señal no mejora con el nivel de la gema, así que déjala a nivel 3, que pide 9 de Fuerza y 9 de Inteligencia. ${extra} Los ejércitos del Druida la llevan de serie. Aquí es opcional, y no la contamos.` });
const ESTANDARTE_JEFES = huecos => ({ es: 'Estandarte de guerra y Explosión fundida', en: 'War Banner', n: 'Opcional, 30 de Espíritu', papel: 'Otro truco para jefes', d: `Quien esté a su lado hace un 25 % más de daño de ataques y ataca un 25 % más rápido. Contra jefes haces {vj:estandarte} de daño; andando, {va:estandarte}. Se carga cuando tú aciertas con un ataque, y ya llevas una maza: lanza Explosión fundida desde lejos, con la gema a nivel 5. Con Pasión de Daresso y Duración prolongada II basta un acierto cada tres segundos. Plántalo entre los tuyos. ${huecos} Aquí no lo contamos, porque te obliga a pegar.` });

// Cómo aguantas tú: lo que vale para casi todas las clases. Las cifras del juego salen de sus propios textos de ayuda y de la ficha de cada gema en poe2db
const RESISTENCIAS = 'Fuego, hielo y rayo, al tope de 75. Cada acto que terminas te quita un 10 % de cada una: en mapas son 60, así que entre la ropa, los anillos y las joyas tienes que reunir 135 de cada. ¿Te sobra de una y te falta de otra? Un flujo la cambia: el Flujo ardiente pasa a fuego un modificador de hielo o de rayo, y hay uno para cada una. Costaba {cuesta:Blazing Flux} el {hoy}.';
const DESHIELO = 'En un hueco del cinturón, desde nivel 12. Se gasta solo y te saca de la congelación. ', SALE_DE_VIDA = 'Lo que tardan en congelarte sale sobre todo de tu vida: a quien vive del escudo le pasa antes.', NACIENTE = ' El único, Esperanza naciente, arranca además la recarga del escudo: costaba {cuesta:Nascent Hope} el {hoy}.';
// La ayuda del juego lo dice de los dos: «bypasses Energy Shield». El 27-12-2026, de los 560 personajes con Guardias vaal, el 44 % llevaba Sanguis Heroum y el 35 %, Regalo de Arakaali
const ATRAVIESAN = ['Dos viales más', 'El sangrado y el veneno atraviesan el escudo de energía y van directos a tu vida. Si tu cinturón tiene más huecos, llénalos con dos únicos. Sanguis Heroum, desde nivel 18, te corta el sangrado y deja un suelo que te cura: costaba {cuesta:Sanguis Heroum} el {hoy}. Regalo de Arakaali, desde el 24, te corta el veneno y te devuelve vida y maná: {cuesta:Arakaali\'s Gift}. Se gastan solos, como el de deshielo.'];
// Un golpe corriente lleva un cuarto de caos, según Path of Building: con un 30 % de resistencia se aguantan entre un 5 y un 8 % más, según la clase
const AL_CAOS = ['Resistencia al caos', 'Los actos no te la bajan: empiezas en 0 y el tope es 75. El caos le quita el doble al escudo de energía. Cada 10 % que subas te deja aguantar alrededor de un 2 % más de golpes corrientes, y lo que es todo caos te quita un 10 % menos. Sale en la ropa, los anillos, el amuleto y el cinturón: hasta un 19 % desde nivel de objeto 56, y hasta un 27 desde 81. Si te sobra un engarce en la ropa, el Núcleo de alma de Tacati da un 13 %: costaba {cuesta:Soul Core of Tacati} el {hoy}.'];
const CONVALECENCIA = 'Una gema tuya, desde nivel 10. Sale de una de espíritu, pestaña Elemental. Reserva 30 de Espíritu y te da un botón: durante unos cuatro segundos el escudo se recarga aunque te sigan pegando. Recuperas entre un 40 y un 50 %, según su nivel, y vuelve a los 30 segundos. ';
const AGARRE = 'El Anillo del agarre eterno también da caos a los enemigos que tienes cerca, de un 6 a un 12 % de su daño, y el caos le quita el doble al escudo. Cámbialo por otro raro del Árbol del Génesis, con daño, velocidad y probabilidad de crítico de esbirros: ';
// El segundo raro, donde gana al Anillo del agarre eterno. Hasta que sale, el único es la compra barata
const ANILLO = (t = 'Daño de esbirros, velocidad y daño crítico.', es = 'Raro del Génesis con daño crítico') => ({ h: 'Anillo', inv: 'Ring1', es, base: ['Signet Wombgift'], t: t + ' Hasta que salga, el Anillo del agarre eterno: cuesta poco y tus aliados ganan de 15 a 25 % del daño como caos, pero los enemigos cercanos también ganan un poco. Si te quedas con él, haces {va:agarre} andando y {vj:agarre} contra jefes.' });
// Los arqueros de mapas, que llevan la Exploradora, el Mercenario y el Monje. manda: qué tropa se queda en casa mientras los usas
const MARAKETH = {
  captura: 'Se captura en El sueño de Asala, en el acto 6. Allí hay dos clases de soldado: el tuyo es el del arco, y el de la espada es el Espadachín maraketh. Captúralo antes de engarzar: sin monstruo, Vincular espectro casi no admite asistencias. Cuesta 50 de Espíritu de base, y sube con su gema: no hace falta volver a por él. Encadenamiento III es la que más cuenta: cada flecha salta a otros dos enemigos. Cada ocho segundos su tiro es un Disparo tornado, que atraviesa a todos, estalla donde cae y deja tres tornados.',
  uso: 'En la clasificación, 64 personajes llevaban este espectro. La wiki de espectros lo pone muy bien para limpiar mapas y pasable contra uno solo, y es lo mismo que sale en nuestras cuentas.',
  fuentes: [{ t: 'Wiki de espectros de Truditoru, el Tirador maraketh', u: 'https://poe2spectrewiki.com/maraketh-marksman-details/' }, { t: 'poe2db, ficha del Tirador maraketh', u: 'https://poe2db.tw/us/Maraketh_Marksman' }],
  salta: veces => `Buena parte de su fuerza son los saltos. Si los monstruos están tan separados que la flecha no tiene a quién saltar, el grupo tarda ${veces} en caer.`
};
const PAVOR = 'Otra gema tuya, desde nivel 58. Sale de una de espíritu, y está en la pestaña de tu clase. Se carga con gloria, como el de guerra, y sube 4 puntos el tope de las tres resistencias, a ti y a tu ejército: de cada golpe elemental te entra casi una sexta parte menos. ';
const PRISMA = 'Un escudo único, desde nivel 65, en lugar del mazo. Da {prismaD} de escudo de energía, un 25 % de bloqueo y de 10 a 20 % a las tres resistencias. Costaba {cuesta:Prism Guardian} el {hoy}, y el ejército pierde {prisma}.';
const CON_ESCUDO = 'Sin forjar, Amanecer envolvente casi no protege. Con una armadura rara tienes {raraD} más de escudo a nivel 45, y el ejército pierde {rara}.';

/* La forja de runas, igual en todas las clases. Las cifras las pone defensa.cjs. Los pasos salen de la ficha de la misión en poe2db y de la guía de Game8, revisada para la 1.0 el 16-12-2026.
   que: [qué, texto, y si no es para todas, el único que hay que llevar, o no llevar si empieza por «!». 'normal' es la armadura del Herrero] */
const FORJA = {
  gana: 'El Yunque de verisium añade barrera rúnica a la ropa. Cuando un golpe te dejaría sin vida, la barrera se lleva lo que falte, y se recarga sola, un 5 % por segundo. A nivel 53, con Amanecer envolvente, el casco y los guantes forjados, aguantas {masForja} más de golpes corrientes.',
  que: [
    ['Amanecer envolvente, lo primero', 'Pasa de {solo} a {forjada} de escudo de energía, gana mucha armadura y suma {barrera:Enfolding Dawn} de barrera. Pide 230 de verisium, que te da la propia misión, y un Emblema del círculo de Medved, que costaba {cuesta:Medved\'s Crest of the Circle} el {hoy}. Forjada pide 35 de Fuerza y 35 de Inteligencia.{fuerza}'],
    ['El casco y los guantes', 'Unos 300 de verisium entre los dos: {verisium:300}. Hasta la ropa de nivel 53, forjar no quita nada: solo suma barrera.', '!The Hollow Mask'],
    ['La Máscara hueca y los guantes', 'La máscara pide 330 de verisium y un Emblema de la guadaña de Vorana, {forjar:The Hollow Mask}, y suma {barrera:The Hollow Mask} de barrera. Los guantes, unos 100 de verisium. Hasta la ropa de nivel 53, forjar no quita nada.', 'The Hollow Mask'],
    ['La armadura normal del Herrero', 'También se forja, y hasta el nivel 53 no pierde nada. Tributo a Utula pide que sea normal: mira antes, con una barata, si lo sigue siendo después de forjarla.', 'normal'],
    ['Huesos de Ullr, ya en mapas', 'Suman un 5 % de velocidad de movimiento y {barrera:Bones of Ullr} de barrera, pero piden 1.690 de verisium y un Emblema de la guadaña de Vorana: {forjar:Bones of Ullr}.', 'Bones of Ullr'],
    ['La ropa de nivel 54 en adelante', '{alta}']
  ],
  espera: 'A nivel 60 la guía cambia Amanecer envolvente por una armadura rara. Forjada puedes esperar un poco, si no te matan: en los primeros mapas el ejército hace {ejercito} más que con la rara, y tú aguantas {menos} menos.',
  abre: [
    ['Habla con Farrow', 'Está en Marca del rey, en el acto 4. Su misión se llama El buscador de runas y es opcional.'],
    ['Reúne el mapa del tesoro', 'Son cuatro trozos, uno por isla: Bahía de las anclas, Isla Whakapanu, Isla del clan e Isla de los alcaudones. Están en cofres y cadáveres que se pueden abrir. Dáselos a Dannig, en Marca del rey.'],
    ['Navega a Punta del botín', 'Te lleva Makoru. Llama a Dannig, coloca los explosivos y supera la Expedición. Luego cruza el Puesto abandonado y llama a Farrow al final.'],
    ['Vuelve a hablar con Farrow', 'Te da 300 de verisium, y el yunque se queda abierto en Marca del rey.']
  ]
};
// El paso de «Campaña» y de «A tu nivel». Una prueba comprueba que es verdad en las ocho clases
const FORJA53 = 'Nivel 53, al final del acto 4: haz El buscador de runas, la misión de Farrow, y forja tu ropa en su yunque.', MAS_GOLPES = ' Aguantas alrededor de una cuarta parte más de golpes.';
// Desde la 1.0 la Lealtad de varios compañeros no suma: se reparten el mismo 10 %. Lo dicen las notas del parche, y hay guías que aún cuentan lo de antes
const ROMIRA = ' Desde nivel 65, Compensación de Romira hace lo mismo y además te devuelve en vida el doble de lo que se lleva. Es de linaje y costaba {cuesta:Romira\'s Requital} el {hoy}.', LEALTAD = 'Una asistencia de nivel 2, para compañeros: el que la lleva se queda con un 10 % de cada golpe que te den, y a cambio tiene un 30 % menos de vida. {lealtad} Con uno basta: si la llevan varios, se reparten ese 10 %.' + ROMIRA;
// El Enjambre voraz sale de tu cuerpo y solo ataca a enemigos a 4 metros de ti. Lo dice la ficha de la gema, y su calidad suma un metro
const PICA = ' Sale de ti y solo pica lo que tengas a 4 metros.';
// Lo que vale para todos los ejércitos de Guardias vaal. {hyrri}: cuánto sube el daño, según evalua.cjs. El 27-12-2026, 101 de los 561 personajes que las mandan llevaban esa gema, y tres de cada cuatro, Disparo múltiple II
const HYRRI = ' Cuando te sobren divinos, cambia Disparo múltiple por Tensión de Hyrri: las mismas tres granadas, sin que pierdan fuerza. Haces un {hyrri} % más de daño. Es de linaje, la lleva casi una de cada cinco personas que mandan Guardias vaal en la clasificación, y costaba {cuesta:Hyrri\'s Draw} el {hoy}.';
const DELIBERA = otra => ` Los datos del juego dicen que admiten Deliberación. Si no te deja ponérsela, usa ${otra}.`;

// Las da un objeto o la ascendencia. No se tallan de una gema, así que no van en los archivos .build
const PROPIAS = ['Demon Magus', 'Summon Infernal Hound', 'Skeletal Warrior', 'Wild Protector', 'Azmerian Wolf', 'Spirit Vessel', 'Into the Breach', 'Keeper of the Flame', 'Manifest Weapon', 'Supporting Fire', 'Virtuous Barrier', 'Summon Squire', 'Navira, the Last Mirage', 'Kelari, the Tainted Sands', "Kelari's Deception", "Navira's Fracturing", 'Ruzhan, the Blazing Sword', 'Wardbound Minions', 'Infernal Step', 'Holyflame Link', 'Raise Shield', 'Malice'];

// Todas las fuentes de Espíritu, para la página de objetos: qué, cuánto y cómo se consigue
// Cómo se sube con cada clase hasta el día en que montas el ejército
const subir = (guia, clase) => ({ t: `Maxroll, subir de ${clase} en la 1.0`, u: 'https://maxroll.gg/poe2/build-guides/' + guia });
const FUENTES = [
  ['Jefes y expediciones', [
    ['El rey de las nieblas', '30', 'Villafrey, acto 1. Suelta un cráneo: haz clic derecho sobre él, o no cuenta. Con los otros dos jefes pasa igual.'],
    ['Ignagduk, la Bruja del pantano', '30', 'El pantano de los azak, acto 3.'], ['El corazón de la plaga', '40', 'Cripta infestada, acto 5.'], ['Bendición de Uhtred', '10', 'Ya en mapas, en una Expedición.']
  ]],
  ['Lo que llevas puesto', [
    ['Cetro', '100, y hasta un 65 % más', 'Todos traen 100. El modificador de Espíritu aumentado da de 33 a 38 % desde nivel de objeto 16, de 45 a 50 % desde 46, de 51 a 55 % desde 60 y de 61 a 65 % desde 82.'],
    ['Amanecer envolvente', '100', 'Armadura única, sin nivel mínimo. A cambio, la Inteligencia deja de darte maná.'], ['Manto de almas', '75', 'Armadura única, desde nivel 36.'],
    ['Armadura rara', 'Hasta 61', 'De 30 a 33 desde nivel de objeto 16, de 43 a 46 desde 46, de 51 a 53 desde 60 y de 57 a 61 desde 78.'], ['Amuleto raro', 'Hasta 50', 'De 30 a 33 desde nivel de objeto 16, de 38 a 42 desde 33 y de 47 a 50 desde 54.'],
    ['Aullido del alfa', '60', 'Casco único, desde nivel 61. Pide 86 de Destreza.'], ['Chober Chaber', '50', 'Mazo de dos manos. Con Dedos de árbol va a una mano, y entonces pide 300 de Inteligencia. Es la última mejora, no la primera.'],
    ['Guardián prismático', '50', 'Escudo único, desde nivel 65. Pide 50 de Fuerza y 50 de Inteligencia.'], ['Efigie de Sylvan', 'De 50 a 75 % más', 'Cetro único, desde nivel 62.'],
    ['Aleación mística', 'De 10 a 15', 'En unas botas raras: quita un modificador al azar y pone ese. En unos Huesos de Ullr no se puede, porque son un objeto único.']
  ]],
  ['Runas, ídolos y núcleos', [
    ['Runa de la floración', '50, menos 1 por cada dos niveles', 'En la armadura, desde nivel 15. A nivel 20 son 40; a nivel 45, 28.'], ['Núcleo de alma de Azcapa', '15', 'En el arma.'], ['Ídolo del conejo', '15 % más', 'En el cetro.'],
    ['Majestad grabada', '3 por cada ídolo engarzado', 'En la armadura, desde nivel 60.'], ['Núcleo de alma de devoción de Atziri', '1 % por cada objeto corrupto que lleves', 'En el casco.']
  ]],
  ['Ascendencias', [['Voluntad de Beidat', '1 por cada 25 de vida máxima', 'Infernalista. Te reserva un tercio de la vida.'], ['Flujo sagrado', '40 por cada hueco de vial vacío', 'Chamán.']]]
];
// Los pasos de la campaña: { 16: 'Nivel 16: Timbre de trinchera' }. La clave es el nivel en que toca cada uno, y de ahí los coge «A tu nivel». Las claves enteras de un objeto salen ya ordenadas
const porNivel = pasos => Object.entries(pasos).map(([n, t]) => ({ n: +n, t }));
/* El cinturón que piden, para el final, las cinco guías de ejércitos de Maxroll. Solo sirve a quien pega cuerpo a cuerpo, así que la frase y sus cifras las pone colateral(), en genera-web.cjs */
const COLATERAL = '{colateral}';
/* Quién saca a cada tropa que no te sigue siempre, o que no sale de una gema tuya. Pasó: «Tu ejército» ponía las calaveras de la Infernalista y no decía que las saca su Magus.
   LOS_DEMAS vale para el resto: cada una se activa una vez y revive */
const COMO_SALE = {
  enjambre: 'El Enjambre voraz sale de ti en cuanto hay enemigos. Lo activas una vez.',
  espiritus: 'Los Espíritus encolerizados los saca tu Magus demonio, el mago que te da la primera ascendencia: lanza él solo los hechizos de fuego que le engarces, también mientras andas.',
  sabueso: 'El Sabueso infernal te lo da la ascendencia, y te sigue siempre.',
  eterno: 'Los Zombis los levantas tú con la Mano de lágrimas negras, una vez en cada mapa.',
  osamenta: 'Exhumar lo lanzas tú sobre los caídos. Es para los jefes: andando no hace falta.',
  acometida: 'Cada enemigo que muere con tu señal puesta deja un lobo de Acometida.',
  kelari: 'El Engaño de Kelari te lo da la ascendencia. Lo lanzas tú, y explota donde apuntes.',
  artilleria: 'Fuego de apoyo te lo da la ascendencia. Dispara donde señales, y solo cuando se lo ordenas.',
  estandarte: 'El Estandarte de guerra se carga con tus golpes, y lo plantas tú.',
  arma: 'Manifestar arma te la da la ascendencia: es una copia de tu maza y pelea sola.',
  oso: 'El Protector salvaje te lo da la ascendencia, y te sigue siempre.',
  lobazmeri: 'El Lobo azmeriano sale de la Efigie de Sylvan, y te sigue siempre.',
  recipiente: 'El Recipiente de espíritu sale de tu armadura, Guardián olvidado, y te sigue siempre.',
  protector: 'El Protector de la Llama te lo da la ascendencia, y te sigue siempre.'
}, LOS_DEMAS = 'Los demás te siguen siempre: los activas una vez y, si caen, vuelven solos.';
module.exports = { ACOMETIDA, ANILLO, COMO_SALE, LOS_DEMAS, META, PICA, FORJA, FORJA53, MAS_GOLPES, LEALTAD, ROMIRA, HYRRI, DELIBERA, REY, COLATERAL, subir, porNivel, PAVOR, MARAKETH, RESISTENCIAS, DESHIELO, SALE_DE_VIDA, NACIENTE, ATRAVIESAN, AL_CAOS, CONVALECENCIA, AGARRE, PRISMA, CON_ESCUDO, FUENTES, ninja, mob, cc, video, JOYAS, JOYAS_COMP, LIDERAZGO, AMANECER, TIMBRE, RUNA, ULTIMA, CHOBER, ESPIRITU, DOLOR, OFRENDA_JEFES, MALICIA, ESTANDARTE_JEFES, SEÑAL_JEFES, AUGURIO, PROPIAS };
