// Textos de la Cazadora. Las tropas, sus asistencias y cuántas caben salen de clases/cazadora.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, LEALTAD, ninja, mob, cc, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RESISTENCIAS, AL_CAOS, DESHIELO, ATRAVIESAN, COLATERAL, porNivel, subir } = require('./comun.cjs');
const MAXROLL = { t: 'Maxroll, ejército de esbirros con Caminante espiritual (HelmBreaker)', u: 'https://maxroll.gg/poe2/build-guides/minion-army-spirit-walker-build-guide' }, CAMINANTES = ninja('class=Spirit+Walker', 'Caminantes espirituales'), DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u });
const ACOMETIDA = [{ t: 'poe2db, Acometida', u: 'https://poe2db.tw/us/Pounce' }, { t: 'Foro oficial, los lobos de Acometida al cambiar de arma', u: 'https://www.pathofexile.com/forum/view-thread/3897951' }], GARRAS = [DB('Tyrannys_Grip', 'Garras de la tiranía y su forja')];
const NOTAS_1_0 = { t: 'Notas oficiales de la 1.0', u: 'https://pathofexile2.com/news/683' };

const NOTAS = {
  oso: 'Lo tienes desde el acto 2. Ruge cada 12 segundos e intimida durante 8. Se cura con sus golpes.',
  lobazmeri: 'Aúlla cada 20 segundos, y durante 8 tus aliados ganan un 20 % de su daño como físico. También tiene una orden, Cacería eterna, que no contamos.',
  recipiente: 'Las dos primeras no son asistencias, sino las habilidades que usa. No te piden talismán, y cada una distinta le sube el daño un 20 %. Devorar le da cargas de poder y Aluvión de aceite las gasta. Contamos que dispara seis de cada diez segundos.',
  lobos: 'De cinco a nueve según el nivel de la gema. Con calidad al 20 % sale uno más.',
  acometida: 'Lo único que haces tú: un salto de hombre lobo que señala a lo más duro que alcance. Lo señalado recibe más daño de todos, la Majestad grabada de los guantes da Fervor a tus bestias contra él y la Efigie de Sylvan, si la llevas, les sube el daño. Y lo que muere señalado deja un lobo que te sigue hasta que lo maten, sin gastar Espíritu ni contar como compañero. Va en los dos sets de armas y pide un talismán, que llevas en el segundo. Las asistencias son para los lobos.'
};
const GORILA = 'Es el jefe de la Ciudad vaal, un mapa. Zekoa, que sale en los mapas Grieta y Ribera, es el mismo animal y reserva algo más. El ejército no pierde ni un 1 %, así que no cambies uno bueno. Búscalo con Críticos adicionales. Mientras no te salga ese mapa, Puñoplateado poderoso, que vive en las Ruinas de la jungla, en el acto 3, y también es el mismo animal.';
const SAQUEADOR = 'De las bestias que no son jefes, la que más pega por lo que reserva. Sale en los Alrededores del Vastiri y en La llanura de huesos, en el acto 2.';

const PIEZAS = {
  'Mano principal': { inv: 'Weapon1', u: 'Marohi Erqi', es: 'Marohi Erqi', desde: 60, antes: { u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + ' Con el yunque abierto hay algo mejor, y es una lanza: Garras de la tiranía. A nivel 55, forjada una vez, el ejército mata un 21 % más, y forjada dos, un 84 %. ¿Sin verisium? Corriente traicionera, otra lanza única, de nivel 51: un 15 % más, por {cuesta:Riptide}.' }, t: 'Tú no la usas: la pegan tus bestias, por el Equilibrio de Mórrigan. Con una tirada media y calidad al 20 % son 752 de daño por golpe, más que ninguna otra de las 76 armas únicas que hemos comparado. Que sea lenta da igual. Necesita los Dedos de árbol: si no te llega para las dos cosas, sigue con Garras de la tiranía. Engarza dos Runas de liderazgo mayores.' },
  'Segundo set de armas': { inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no presta el daño de tu maza ni da el Espíritu de la otra mano. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Elige una base que pida pocos atributos. En el panel de habilidades, deja Acometida, el enjambre y la Manada de lobos activadas en los dos sets, y las bestias domadas solo en el I.' },
  'Mano secundaria': { inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno.' },
  Casco: { inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias, evasión y escudo de energía. Engarza un Ídolo de Ralakesh. Es caro: déjalo para el final.' },
  Armadura: { inv: 'BodyArmour1', es: 'Rara con Espíritu, evasión y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu, y la pieza que más te protege. Cuando tengas Idolatría, engarza dos ídolos.' },
  Guantes: { inv: 'Gloves1', u: 'Treefingers', es: 'Dedos de árbol', desde: 60, con: 'Weapon1', antes: { es: 'Raros', t: 'Resistencias, y los atributos que te falten.' }, t: 'Te dejan llevar la maza a una mano y quitan su requisito de Fuerza. Al final, engarza la Majestad grabada: tus compañeros ganan Fervor, un 20 % de velocidad, cuando golpean a lo que has señalado.' },
  Botas: { inv: 'Boots1', es: 'Raras', engarces: { final: ['Idol'] }, t: 'Velocidad, evasión con escudo de energía y resistencias. Una Aleación mística les pone de 10 a 15 de Espíritu en lugar de otro modificador. Los Huesos de Ullr no sirven, porque tus bestias no son no muertos. Engarza el ídolo que quieras: aquí cuenta que sea un ídolo.' },
  Amuleto: { inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción.' },
  'Primer anillo': { inv: 'Ring1', es: 'Raro del Génesis con crítico', base: ['Signet Wombgift'], t: 'Daño, probabilidad de crítico y daño crítico de esbirros. Con un gorila en el ejército rinde más que el Anillo del agarre eterno, que es el que llevan nuestras otras clases: ponerlo aquí quita un 8 %.' },
  'Segundo anillo': { inv: 'Ring2', es: 'Raro del Génesis con crítico', base: ['Signet Wombgift'], t: 'Igual que el otro. Si el que tienes es de daño y velocidad, sirve: pierdes entre un 3 y un 6 %.' },
  Cinturón: { inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva.' + COLATERAL },
  Joyas: { es: 'Zafiros raros', base: ['Sapphire'], t: 'Huecos en la ruta final: {joyas}. Busca daño, velocidad y daño crítico de esbirros. Son muchos: si aún no tienes con qué llenarlos, deja para el final los últimos tramos del árbol. La Exigencia del Soberano pálido con Afinidad de liderazgo superior es para más adelante: pide siete piezas con mejoras de esbirros, y con esta lista llevas seis. Con las siete puedes ungir Señor de la guerra líder.' }
};
const equipo = (cambios = {}) => Object.entries({ ...PIEZAS, ...cambios }).map(([k, o]) => ({ h: k.replace(/^(Primer|Segundo) a/, 'A'), ...o }));

const CAMINANTE = [
  [62743, 'Va lo primero. Un oso que no gasta Espíritu, no cuenta para el límite de compañeros y pelea solo desde el acto 2.'],
  [765, 'La segunda, en el acto 3. Cada golpe de cada compañero suma un 60 % del daño de tu arma. Al final, sin ella pierdes un {pierde:Equilibrio de Mórrigan} % del daño. Si coges antes El orden natural, para domar a Puñoplateado en el acto 3, haces entre un 3 y un 13 % menos hasta los mapas. Y eso con el Timbre: con un arma mejor, la diferencia crece.'],
  [39887, 'La tercera. Te deja domar jefes, de uno en uno. El tuyo corre un 30 % más y va siempre poseído por un espíritu azmeri al azar, que cambia cada 20 segundos. Lo que da cada espíritu no lo contamos.'],
  [56489, 'Un 10 % de daño de compañeros y un 2 % de eficiencia de reserva por cada ídolo que lleves engarzado. Lo que engarces y no sea un ídolo te quita un 4 % de resistencias elementales: aquí, solo las dos runas de la maza.']
];
const SUBIR = subir('spear-huntress-leveling-guide', 'Cazadora con lanza');
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube con tu lanza. Lanza explosiva antes de llegar. Si te rodean, Corte giratorio y sal con Retroceso: el remolino estalla al irte.', 6: 'Nivel 6: Tajo, si tu lanza da daño físico. Embiste y deja sangrando, y cuanto más lejos empiece, más sangran.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' Pide 21 de Inteligencia y empiezas con 7: el árbol te marca en qué nodos cogerla.', 2: 'Compra Amanecer envolvente en cuanto puedas: 100 de Espíritu sin nivel mínimo. Costaba {cuesta:Enfolding Dawn} el {hoy}. Llévala puesta antes del punto {p:Relación de confianza}: Relación de confianza encarece todo lo que no es un compañero, y el enjambre ya no cabe en los 30 del Rey de las nieblas.', 21: 'Acto 2, primera ascendencia: Protector salvaje.',
  22: 'Nivel 22: deja la lanza por Timbre de trinchera y un cetro. {dia} Talla Domar bestia y ve a los Alrededores del Vastiri: el Saqueador del clan del sol te sirve hasta el final. En el segundo set de armas, un talismán cualquiera, y Acometida activada en los dos.', 23: 'Te sobra más de la mitad del Espíritu. Con 41 de Inteligencia, talla Vincular espectro y captura Emboscadores del risco en los Alrededores del Vastiri: caben {caben:22}. El árbol te da esa Inteligencia en el punto {inteligencia}; antes, búscala en un anillo o un amuleto.', 26: 'Nivel 26: Manada de lobos. Con Relación de confianza, en el punto {p:Relación de confianza} del árbol, caben los lobos y una bestia. El oso no cuenta.',
  34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla y pásale el Espíritu de los Emboscadores.', 38: 'Segunda ascendencia, también en el acto 3: Equilibrio de Mórrigan. Desde hoy cada golpe de tus compañeros suma un 60 % del daño de tu arma, aunque tú no pegues.',
  55: 'Nivel 55: compra Garras de la tiranía, una lanza única que costaba {cuesta:Tyranny\'s Grip}, fórjala en el yunque de Farrow y ponla en el sitio del Timbre. La segunda forja es la que más se nota. Con ella pide 31 de Fuerza y 76 de Destreza.', 60: 'Nivel 60: si te llega para las dos cosas, Marohi Erqi y Dedos de árbol, en lugar de la lanza.',
  65: 'Tercera ascendencia, ya en mapas: El orden natural. Doma un gorila: Puñoplateado poderoso, en las Ruinas de la jungla, o el Sargento cuadrila, en el mapa Ciudad vaal.', 75: 'Cuarta ascendencia, hacia el nivel 75: Idolatría. Desde ese día, engarza ídolos en todo menos en la maza.', ...pasos
});
const CERCA = 'Salta sobre el jefe con Acometida, vuelve a tu primer set, esquiva y quédate cerca: las auras de tus bestias llegan a cinco metros de ellas. Repite el salto cada vez que se acabe la señal.', SALTO = 'Lo que no hemos visto en partida es el cambio de arma. Mientras llevas el talismán te falta el Espíritu de la otra mano, así que las bestias se van hasta que vuelves. Que los lobos se quedan si Acometida está activada en los dos sets lo cuentan varios jugadores en el foro oficial, antes de la 1.0. Si algo falla, quita la gema y señala con Marca de congelación: haces {va:solos} andando y {vj:solos} contra jefes.', VUELVEN = 'Un compañero que cae vuelve a los 15 segundos.';
const SIN_MODS = 'Las cifras cuentan con bestias bien domadas. Con las mismas y sin ningún modificador, andando haces {va:pelado} de daño. Mira arriba «Qué buscar al domar».', FRAGIL = 'Tú aguantas poco: que las bestias vayan delante, y mira «Si te matan», más abajo.';

module.exports = {
  NOTA: NOTAS,
  clase: {
    n: 'Cazadora', en: 'Huntress', lema: 'Dos ejércitos de bestias domadas con un gorila al frente. Comparten árbol y ascendencia, así que empiezas por uno y acabas en el otro.',
    builds: ['cazadora-zoo', 'cazadora-gorila'],
    nucleo: {
      intro: 'Una Cazadora invocadora no llena la pantalla de cuerpos: junta pocas bestias grandes y hace que se ayuden entre ellas. Una intimida, otra acelera, el enjambre rompe la armadura y tu arma pega por todas. Tú andas y, contra lo duro, das un salto y lo señalas.',
      piezas: [
        { es: 'Un gorila domado', en: 'Quadrilla Sergeant', n: 'Un 42 % del Espíritu, antes de eficiencia', papel: 'El peso pesado', d: 'Puñoplateado poderoso, Zekoa y el Sargento cuadrila son el mismo animal. Hemos probado en su sitio todas las bestias que se pueden domar y ninguna pega más. Acierta un 15 % de críticos, el triple que las demás, así que lo que suba el crítico de los esbirros va casi todo para él. Sin él pierdes {sin:sargento} del daño.' },
        { es: 'Equilibrio de Mórrigan y Marohi Erqi', en: 'The Mórrigan\'s Balance', n: 'Ascendencia y mano principal', papel: 'La maza que pegan todos', d: 'Cada golpe de cada compañero suma un 60 % del daño de tu arma. Desde la 1.0, las bestias que más pegan multiplican además ese añadido por su propio daño. Sin ella pierdes {pierde:Equilibrio de Mórrigan} del daño. Cógela en el acto 3, de segunda ascendencia: desde ese día importa qué arma llevas, aunque no la uses. El 74 % lleva El martillo de la fe, que según nuestras cuentas presta menos.' },
        { es: 'Garras de la tiranía, forjada dos veces', en: 'Tyranny\'s Grip', n: 'Mano principal, desde el nivel 55', papel: 'Antes de la maza', d: 'Para quien no puede pagar la maza y los Dedos de árbol. Es una lanza única que costaba {cuesta:Tyranny\'s Grip} el {hoy} y sin forjar hace 35 de daño medio. En el yunque de verisium pasa a 155 con la primera forja y a 365 con la segunda: la mitad que Marohi Erqi, a una mano y con 31 de Fuerza. La primera pide 225 de verisium y un Emblema del círculo de Medved; la segunda, 860 y otro de la guadaña de Vorana. Comprarlo todo costaba {hacer:Tyranny\'s Grip}, y la lanza ya forjada, más de cuatro veces eso. Contamos con su tirada media, un 175 % de daño físico: no sabemos si la forja la vuelve a tirar.' },
        { t: 'oso', papel: 'El que no cuenta', d: 'No gasta Espíritu ni ocupa sitio de compañero. A lo que intimida le hace más daño todo el ejército: un 10 %. Sin él pierdes {sin:oso}.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Rompe la armadura, y entonces el enemigo recibe un 25 % más de daño físico de cada golpe. Tus bestias pegan casi todo físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre}.' },
        { es: 'Una bestia con Aura de celeridad', en: 'Haste Aura', n: 'La que quieras', papel: 'El tambor', d: 'Un 20 % de velocidad de ataque para todos los que tenga a cinco metros. Lo da el modificador, no el animal. En los dos ejércitos contamos con que lo lleva el saqueador.' },
        { es: 'Dos Runas de liderazgo mayores', en: 'Greater Rune of Leadership', n: 'En la maza', papel: 'La chispa', d: 'Tu ejército gana un 20 % de su daño físico como rayo. Como daño es poco, pero basta para electrocutar casi todo el tiempo, y a un enemigo electrocutado todos le hacen un 20 % más. No necesitas ningún mago.' },
        { es: 'Relación de confianza', en: 'Trusted Kinship', n: 'Lo primero del árbol', papel: 'La correa', d: 'Dos clases de compañero en lugar de una, y un 30 % más de eficiencia de reserva para todos ellos. A cambio, lo demás reserva más caro.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. En El gorila, con un Cetro temporal en su lugar, que acelera un 8 %, haces {va:temporal} de daño. El zoo solo la tiene en campaña, porque después lleva la Efigie de Sylvan en esa mano.' },
        { t: 'acometida', papel: 'Tu mano contra jefes', d: 'Lo único que haces tú. Acometida pide un talismán, así que va en el segundo set de armas: saltas sobre lo más duro y vuelves. Durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %, y contamos un 36 por lo que tardas en cambiar. Es una señal, así que también cobran la Majestad grabada, que acelera un 20 % a tus bestias contra él, y la Efigie de Sylvan. Si no señalas, contra jefes haces {vj:callada}. Y lo que muere señalado deja un lobo que no gasta Espíritu.' },
        { es: 'Un esqueleto y Ofrenda de dolor', en: 'Pain Offering', n: 'Opcional', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Talla un Clérigo esqueleto, que además cura: en los dos ejércitos cuesta poco más de 20 de Espíritu. Contra jefes haces {vj:ofrenda} de daño, y andando, {va:ofrenda}. La usa el 38 % de los Caminantes espirituales. Aquí no la contamos, porque nuestra Cazadora va solo con bestias. Tú decides.' },
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran. Con Relación de confianza son 34 de Espíritu: en El gorila, una hormiga menos, y en El zoo faltan cuatro para que quepa.')
      ]
    },
    domar: {
      intro: 'Una bestia conserva hasta cuatro de los modificadores que tenía al domarla. Esto es lo que sube el daño de todo tu ejército cada uno, si partes de bestias que no traen ninguno. Los números van de un ejército al otro.',
      pasos: [
        'Domar bestia rodea al animal de espíritus durante unos segundos. Tienes que matarlo mientras le duran. Cada bestia necesita su propia gema, y el nivel de la bestia lo pone la gema: da igual en qué zona la encuentres.',
        'Un jefe sale sin modificadores. Se los dan las tablillas que pones en el mapa: las que añaden uno a los monstruos únicos, y Hegemonía cruel, que es una tablilla única. Con tres o cuatro puestas, el gorila sale con tres o cuatro al azar.',
        'Para el aura, HelmBreaker recomienda en Maxroll el campamento del Yermo infestado, en el acto 3. Junto al punto de control salen una o dos bestias raras. Desactiva a tus esbirros para que no las maten, mira qué traen y reaparece en el punto de control hasta que salga la buena.',
        'Si dos bestias tienen la misma aura, solo cuenta una.'
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe. Sin el Caminante no hay oso ni jefes domados, y su sitio lo ocupa un jabalí.',
      columnas: [['caminante', 'Caminante espiritual'], ['ritualista', 'Ritualista'], ['amazona', 'Amazona']],
      textos: [
        ['Caminante espiritual', 'La de nuestras guías. Hace unas dos veces y media lo que la Ritualista y el triple que la Amazona, porque sus cuatro notables son para tus compañeros. Hay 2.238 en la clasificación. Todos llevan el Protector salvaje, el 99 % El orden natural, el 98 % el Equilibrio de Mórrigan y el 83 % Idolatría.'],
        ['Ritualista', 'Un tercer anillo y un 25 % más de lo que dan anillos y amuleto. No le basta: ni doma jefes ni presta la maza. Si ya tienes una, llévala con El gorila, con un jabalí en su sitio, o con las hormigas de <a href="exploradora.html">La marabunta</a>, que es un ejército de la Exploradora: hacen lo mismo.'],
        ['Amazona', 'Ninguno de sus notables toca a tus esbirros. Son para pegar tú, con lanza y con críticos tuyos.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'VE', frente: 'V', gema: { pide: 34 },
      intro: 'Con ropa que mezcla evasión y escudo de energía. La evasión es lo que sube tu árbol: la multiplica por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera. El escudo casi no lo toca, pero es más vida que quitarte: el mayor golpe que sobrevives es {mayor} que solo con evasión. Y las dos gemas de defensa que más lleva tu clase piden esa mezcla.',
      bastante: 'De los 100 Caminantes espirituales con Protector salvaje que acaban de llegar al nivel 90, la mitad pasa de 1.500 de vida y de 980 de escudo.',
      orden: [
        ['Resistencias', RESISTENCIAS + ' Idolatría te quita un 4 % por cada engarce que no sea un ídolo: con las dos runas de la maza, reúne 143.'],
        ['Vial de deshielo', DESHIELO + 'Lo que tardan en congelarte sale de tu vida, y tú tienes poca.'],
        ATRAVIESAN,
        AL_CAOS,
        ['Lealtad', LEALTAD],
        ['Baile de fantasmas', 'Una gema tuya, desde nivel 10. Sale de una de espíritu, pestaña Bastón. Reserva 30 de Espíritu, que con Relación de confianza acaban en 34. Cada once segundos ganas un velo, hasta tres. Cuando te golpean gastas uno, y en cuatro segundos recuperas {velo} de escudo. {gema} La lleva el 45 % de los Caminantes con Enjambre voraz.'],
        ['Bailarín del viento', 'Otra gema de espíritu, que cuesta lo mismo y está en tu pestaña, Lanza. Cada segundo y medio suma un 10 % más de evasión, hasta un 30 %, y la pierdes entera cuando te golpean. Pide un arma marcial, y tu maza lo es. Las dos a la vez no caben sin quitar tropa. La lleva el 40 %.'],
        ['Una armadura rara en campaña', 'Sin forjar, Amanecer envolvente casi no protege. Con una rara de evasión y escudo tienes {raraD} más de evasión a nivel 45, y el ejército solo pierde {rara}.']
      ],
      no: 'También hemos buscado un árbol con escudo de energía, como el de las demás clases. Con la ruta entera da un 5 % más de ejército y aguantas más, pero para llegar cruzas unas veinte pasivas de atributos y entras en mapas con un 20 % menos.'
    },
    fuera: {
      intro: 'También hemos calculado esto. Se queda fuera, y por qué:',
      lista: [
        ['Un zoo de bestias pequeñas', 'Medimos las 182 que se pueden domar, una por una y en grupo. Con la Efigie de Sylvan caben muchas pequeñas y rápidas, pero las mejores reservan más de la mitad que un Saqueador del clan del sol y pegan menos de la mitad. Ganan pocas y grandes.'],
        ['La Ritualista con hormigas', 'Con tres Anillos del agarre eterno y las hormigas de <a href="exploradora.html">La marabunta</a> sube algo a esa build y poco más: andando se queda en tres quintas partes de El zoo, y contra jefes, en dos.'],
        ['El Aullido del alfa', 'Suma lobos y hombres lobo, y tus compañeros hacen hasta un 30 % más de daño. Pero prohíbe cualquier compañero que no sea una manada, y las manadas solo atacan si tú has golpeado cuerpo a cuerpo en los últimos cuatro segundos. Aun peleando con ellas se queda en menos de un tercio de lo que hace El gorila.'],
        ['Morvak y los demás jefes bestia', 'Morvak tiene el multiplicador de daño más alto de todos, pero un 40 % de su golpe es de fuego y acierta pocos críticos. Con él en el sitio del gorila, el ejército hace entre un 19 y un 24 % menos. Con Rathbreaker o Caedron, entre un 22 y un 31.'],
        ['El Emboscador del risco', 'Por lo que reserva sería la mejor bestia pequeña. Según la wiki de espectros pasa demasiado tiempo esquivando, así que en su sitio va una hormiga. Atado como espectro sí te sirve del nivel 22 al 34: es de lo que más rinde con el Espíritu que te sobra.'],
        ['La montura de rhoa', 'Cuesta 100 de Espíritu y está pensada para que dispares montada. Suelta pega poco: en el sitio del saqueador, el ejército hace entre un 7 y un 12 % menos.'],
        ['El Cosechador de plaga', 'Está en El Acorazado y en la Cantera Mawdun, en el acto 2. Lo lleva de segunda bestia el 36 % de los Caminantes espirituales. No podemos medirlo, porque a sus datos les falta un ataque. Si tienes uno con Aura de celeridad, úsalo.'],
        ['Ciervos y lechuzas', 'Estampida vívida y Profusión primitiva, las otras ramas del Caminante, no son esbirros. Saltan cuando corres, atacas o esquivas tú, y se llevan los puntos de tus compañeros.']
      ]
    }
  },
  builds: {
    'cazadora-zoo': {
      nombre: 'El zoo', asc: 'Huntress2', tipo: 'companeros', prueba: 'publicada', tropa: 'Siete clases de compañero', para: 'Quieres llevarlas todas y que el daño no dependa de una sola.', noLlegas: '¿No llegas a la Efigie, o solo encuentras copias que piden nivel 78? Empieza por <a href="#cazadora-gorila">El gorila</a>: lleva el mismo árbol, y todo lo demás te sirve igual.',
      resumen: 'Un oso, un lobo azmeriano, un recipiente de espíritu, un gorila, un saqueador, un jabalí y {uds:lobos} lobos, con el enjambre por encima. Tu arma pega por todos: cada golpe suyo suma un 60 % del daño de la tuya. Contra un jefe das un salto, lo señalas y te apartas.',
      uso: 'El 66 % de los Caminantes espirituales lleva la Efigie de Sylvan, el 58 % la Manada de lobos y el 49 % el Recipiente de espíritu. La mezcla de bestias, las asistencias y el árbol son nuestros.',
      fuentes: [CAMINANTES, MAXROLL, mob('zoo-companion-huntress-imortilize', 'imortilize, zoo de compañeros'), cc('huntress'), DB('Tame_Beast', 'Domar bestia'), ...GARRAS, ...ACOMETIDA, NOTAS_1_0, SUBIR],
      ascendencia: CAMINANTE, extras: [], domadas: ['sargento', 'carronero', 'jabali', 'hormigaDomada'], antes: { hormiga: 'Las mismas hormigas del acto 3, atadas como espectros: gastan el Espíritu que sobra. Cuando tengas la Efigie de Sylvan, doma una y quita las demás.' },
      notas: { ...NOTAS, sargento: GORILA, carronero: SAQUEADOR + ' Búscalo con Aura de celeridad.', jabali: 'Embiste cada cuatro segundos y medio. Entra el último, en el sitio de la hormiga: hasta que Idolatría y el árbol abaratan a tus compañeros, no cabe. Sale en el Yermo infestado y en los Humedales de las quimerinas, en el acto 3. Búscalo con Aura de daño físico adicional.', hormigaDomada: 'La pequeña: reserva poco y muerde cada 0,69 segundos. Llena el Espíritu que sobra en mapas y al final le deja el sitio al jabalí. Sale en las Ruinas de la jungla y en el Yermo infestado, en el acto 3. No le busques nada: lo que traiga, suma.' },
      equipo: equipo({
        'Mano secundaria': { inv: 'Offhand1', u: "Sylvan's Effigy", es: 'Efigie de Sylvan', desde: 62, antes: { es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Niveles de esbirros, Espíritu y daño de aliados. ' + AUGURIO }, t: 'Es lo que hace posible el zoo: todos los compañeros que quieras, si son de clases distintas. Da el lobo azmeriano y de 50 a 75 % de Espíritu, y tus compañeros hacen de 50 a 100 % más de daño a lo que señalas. Engarza un Ídolo del primate.' },
        Armadura: { inv: 'BodyArmour1', u: 'Forgotten Warden', es: 'Guardián olvidado', desde: 70, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Da el Recipiente de espíritu, que no gasta nada, y de 30 a 50 % más de vida a tus compañeros. Engarza dos ídolos.' }
      }),
      campana: campana({ 62: 'Nivel 62: Efigie de Sylvan, si encuentras una que ya puedas llevar: casi todas las que se venden piden nivel 78. Hasta entonces, sigue con El gorila, que lleva el mismo árbol. Con ella, doma una Hormiga picadora en las Ruinas de la jungla, en el acto 3.', 70: 'Nivel 70: Guardián olvidado, con el mismo aviso: los de la tienda suelen pedir 78.' }),
      mapas: ['Anda. Señala solo a los raros que tarden.', 'Las bestias reservan un porcentaje de tu Espíritu, no una cantidad fija. Para que quepa otra hace falta eficiencia de reserva: tener más Espíritu apenas ayuda.', 'La hormiga entra justa. Cuando tengas Idolatría y la ruta entera, cámbiala por un Jabalí colmillo siniestro: pega más, y entonces ya cabe.'],
      jefes: [CERCA, VUELVEN + ' Aquí se nota poco, porque el daño está repartido.', 'Si vas a hacer muchos jefes, mira arriba «El truco para jefes»: haces {vj:ofrenda} de daño, y te queda Espíritu para el Clérigo.'],
      debil: [SIN_MODS, SALTO, 'Son cuatro bestias que domar, aunque nunca lleves más de tres a la vez, y muchas gemas que subir. Lleva tiempo.', 'La cuenta del recipiente es la menos segura: suponemos cuánto tiempo pasa disparando.', FRAGIL]
    },
    'cazadora-gorila': {
      nombre: 'El gorila', asc: 'Huntress2', tipo: 'companeros', prueba: 'publicada', tropa: 'Un gorila y su escolta', para: 'Quieres pocas bestias, enormes, y la guía que menos piezas pide.',
      resumen: 'Un gorila que hace crítico en más de la mitad de sus golpes, y todo lo demás a su servicio: el oso intimida, un saqueador acelera, el enjambre rompe la armadura y {uds:hormiga} hormigas se quedan con el Espíritu que sobra. Es la misma idea que juega casi toda la clase, afinada: con otra maza, otras asistencias y otra señal.',
      uso: 'El 84 % de los Caminantes espirituales lleva a Zekoa, que es el mismo animal, y el 85 % va con maza de dos manos y cetro. Lo nuestro es el Sargento, que reserva menos, Marohi Erqi en lugar de El martillo de la fe y la gema Supercrítico.',
      fuentes: [CAMINANTES, MAXROLL, mob('aoelena-s-spiritwalker-boss-tamer', 'Aoelena, domadora de jefes'), cc('huntress'), DB('Quadrilla_Sergeant', 'Sargento cuadrila'), DB('Zekoa%2C_the_Headcrusher', 'Zekoa'), ...GARRAS, ...ACOMETIDA, NOTAS_1_0, SUBIR],
      ascendencia: CAMINANTE, extras: [MALICIA], domadas: ['sargento', 'carronero'], antes: { lobos: 'Cinco lobos que pelean por su cuenta. Ocupan sitio de compañero, así que dejan el suyo al gorila en cuanto lo domes.' },
      notas: { ...NOTAS, sargento: GORILA, carronero: SAQUEADOR + ' Búscalo con Aura de celeridad. Un Jabalí colmillo siniestro con esa aura también vale: el ejército pierde un 5 %.', hormiga: 'Atadas como espectros: aquí no se doman, se capturan. Pegan poco, pero dan muchos golpes, y cada golpe cobra el empalamiento que deja el gorila: sin ellas pierdes {sin:hormiga}. Son las del acto 3, de las Ruinas de la jungla. Las del acto 6, que en español se llaman igual, muerden más y reservan más: el ejército mata lo mismo.' },
      equipo: equipo(),
      campana: campana({ 70: 'Cuando tengas el gorila con Críticos adicionales y una bestia con el aura, el ejército está hecho. Lo demás son niveles, anillos y joyas.' }),
      mapas: ['Anda. Señala solo a los raros que tarden.', 'Si los grupos grandes tardan en caer, cambia Brutalidad II por Daño colateral de esbirros II en el gorila. Contra un solo enemigo pierdes {quita:sargento:Brutality II} del daño, y a cambio cada golpe alcanza a los de al lado.', 'Las bestias reservan un porcentaje de tu Espíritu, no una cantidad fija, así que el gorila y el saqueador te caben siempre. Tener más Espíritu solo sirve para llevar más hormigas.'],
      jefes: [CERCA, VUELVEN + ' Si es el gorila, son 15 segundos con menos de la mitad del daño.', 'Si vas a hacer muchos jefes, mira arriba «El truco para jefes»: con un Clérigo y la ofrenda haces {vj:ofrenda} de daño.'],
      debil: ['La mitad del daño es de un solo animal.', SIN_MODS, SALTO, 'Pide dos ídolos en el cetro. Una base normal admite uno: hace falta una excepcional o una corrupción con suerte.', 'Sin un Cetro de augurio haces {va:temporal} de daño, aunque el resto sea igual.', FRAGIL]
    }
  }
};
