// Textos del Druida. Las tropas, sus asistencias y cuántas caben salen de clases/druida.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, LEALTAD, ninja, video, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, ULTIMA, RESISTENCIAS, AL_CAOS, CONVALECENCIA, AGARRE, PRISMA, CON_ESCUDO , COLATERAL, porNivel, subir } = require('./comun.cjs');
const WIKI = (s, t) => ({ t: 'Wiki de espectros de Truditoru, ' + t, u: `https://poe2spectrewiki.com/${s}/` });
const ACOMETIDA = [{ t: 'poe2db, Acometida', u: 'https://poe2db.tw/us/Pounce' }, { t: 'Foro oficial, los lobos de Acometida al cambiar de arma', u: 'https://www.pathofexile.com/forum/view-thread/3897951' }];
const AVISPAS = { t: 'poe-vault, avispas con furia para el Chamán (Lollash y GhazzyTV)', u: 'https://www.poe-vault.com/poe2/druid/shaman/raging-spectre-build-guide' }, SUBIDA = { t: 'poe-vault, subida del Chamán con espectros', u: 'https://www.poe-vault.com/poe2/druid/shaman/spectre-leveling-build' }, MAXROLL = { t: 'Maxroll, ejército de esbirros con Chamán', u: 'https://maxroll.gg/poe2/build-guides/minion-army-shaman-build-guide' };

const NOTA = { lobos: 'De cinco a ocho lobos según el nivel de la gema. Son tu único compañero: para llevar otro hace falta Relación de confianza, que encarece todo lo demás.',
  acometida: 'Un salto de hombre lobo que señala a lo más duro que alcance. Lo que muere señalado deja un lobo que te sigue hasta que lo maten. No gasta Espíritu ni cuenta como compañero. Caben cuatro al principio, ocho con la gema a nivel 31 y dos más con Ejército prescindible. Las asistencias son para los lobos. Para jefes, cambia Peso por Duración prolongada II: la señal dura 10,8 segundos en lugar de 8, y pierdes {quita:acometida:Heft} del daño.' };
// Tropas que solo llevas hasta que llega la buena
const ANTES = { hormiga: 'La del acto 3, en las Ruinas de la jungla y en el Yermo infestado. Se llama igual que la buena y muerde más flojo, pero llega mucho antes.', plaga: 'El Enjambre de plaga del acto 2, en la Cantera Mawdun y en el Acorazado. Tiene los mismos números que la Avispa abrumadora: si ya lo llevas, no hace falta cambiar.' };
const DESESPERACION = { g: 'Despair', n: 'Sin Espíritu', aux: ['Heightened Curse', 'Magnified Area II', 'Efficiency II'], nota: 'El Ídolo del adulador da a todo tu ejército un 20 % del daño como caos, y esta maldición quita un 49 % de resistencia a nivel 20. Úsala solo contra lo duro: cada habilidad que lanzas gasta 5 de furia.' };

// Los campos están explicados en textos/bruja.cjs. viales: los huecos que deja vacíos esa pieza, a 40 de Espíritu cada uno
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', engarces: { campana: ['Rune of Liberation'] }, t: TIMBRE + ' Solo le cabe una runa: mientras subes, la de liberación, que da un hueco de vial; desde mapas, una de liderazgo mayor.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza el Ídolo del adulador y, si tienes otro hueco, uno del primate.' },
  { h: 'Segundo set de armas', inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no da Espíritu ni niveles a tus animales. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Su daño da igual y su base también, así que elige una que pida pocos atributos. En el panel de habilidades, deja Acometida, el enjambre y la Manada de lobos activadas en los dos sets, y tu animal solo en el I, que es donde está el Espíritu del cetro.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu', desde: 60, engarces: ['Idol of Maxarius'], antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Engarza la Runa de la floración y, desde nivel 50, el Ídolo de Maxarius, que da otro hueco de vial.' },
  { h: 'Guantes', inv: 'Gloves1', mods: 'Guantes', es: 'Raros con +2 a cuerpo a cuerpo', t: 'Esos niveles suben a los lobos de Acometida. El resto, resistencias y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos. Un animal capturado como espectro cuenta como no muerto; los lobos, no. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción.' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad y resistencias. Busca hielo: no llevas viales que te descongelen.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], viales: 2, desde: 85, antes: { es: 'Cualquiera con tres huecos de vial', viales: 3, t: 'Mira la primera línea del cinturón: tiene de uno a tres huecos, y cada uno son 40 de Espíritu. No los llenes. Cuando te salga uno del Árbol del Génesis con +2 a esbirros, cámbialo aunque tenga dos.' }, t: '+2 a esbirros, eficiencia de reserva y dos huecos de vial, o tres, que dejas vacíos.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];

const CHAMAN = [
  [16204, 'Va lo primero. A mitad del acto 2 ya puedes tener cuatro huecos vacíos: 160 de Espíritu que ninguna otra clase tiene a ese nivel.'],
  [42253, 'La segunda. Cada runa y cada ídolo dan además su efecto chamánico. El Ídolo del adulador, un 20 % del daño como caos para todos tus aliados. La Runa de liderazgo, un 20 % de daño. La de la floración, un 5 % de eficiencia de reserva.'],
  [35762, 'Cuesta los cuatro últimos puntos. Tu furia se queda en 43 sin que hagas nada. Por sí sola no ayuda a tus animales: la reparte la unción, Furia dominante. No la unjas hasta tener esto: hasta entonces, Señor de la guerra líder, que da un 9 %.']
];
const SUBIR = subir('the-shapeshift-druid-leveling-guide', 'Druida');
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube como lobo, con un talismán. Antes de entrar en un grupo, levanta un Volcán: tus embates le sacan más fuego.', 6: 'Nivel 6: Acometida. Señala a un enemigo, y si muere señalado sale un lobo que te sigue. Caben cuatro. También hace escupir al Volcán.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' Pide 21 de Inteligencia y empiezas con 11: el árbol te marca en qué nodos cogerla.',
  21: 'Acto 2: recoge el medallón del Valle de los titanes, que da un hueco de vial. Primera ascendencia: Flujo sagrado. Engarza la Runa de liberación, busca un cinturón con tres huecos y no te pongas ningún vial.',
  26: 'Nivel 26: Manada de lobos.', 38: 'Segunda ascendencia: Sabiduría de los maji.', 66: 'Tercera ascendencia: Campeón druídico. Está de camino y no ayuda a tus animales.', 75: 'Cuarta ascendencia, hacia el nivel 75: Manantial furioso. Entonces unge Furia dominante en el amuleto.', ...pasos
});
const TALLA = 'Nivel 22: pasa el talismán al segundo set de armas y pon delante Timbre de trinchera y un cetro. Acometida se queda activada en los dos sets. Ponte Amanecer envolvente, que da 100 de Espíritu, y talla Vincular espectro. {dia} Captura antes de engarzar: sin animal, la gema casi no admite asistencias.', SUBE = 'Un espectro sube con su gema: no hace falta volver a capturarlo.';
const PASEO = 'Andando no lances nada. Cada habilidad tuya gasta 5 de furia, y tarda unos dos segundos en volver. La excepción es Acometida: los lobos que mueren no reviven, así que cuando te falten salta sobre un raro. Si cae señalado, sale otro.';
const CERCA = 'Salta sobre el jefe con Acometida, vuelve a tu primer set y lanza Desesperación. Quédate cerca, y repite el salto cada vez que se acabe la señal.', TRUCO = 'Si vas a hacer muchos jefes, mira arriba «El truco para jefes»: con dos esqueletos a los que clavar la ofrenda haces {vj:ofrenda} de daño.';
const SALTO = 'Lo que no hemos visto en partida es el cambio de arma. Mientras llevas el talismán te falta el Espíritu del cetro, así que tu animal se va hasta que vuelves. Que los lobos se quedan si Acometida está activada en los dos sets lo cuentan varios jugadores en el foro oficial, antes de la 1.0. Si algo falla, quita la gema: sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.';
const SIN_VIALES = 'No llevas viales: el hielo, el sangrado y el veneno te duran lo que duran, y los dos últimos atraviesan el escudo. Cuidado con las cajas fuertes.', SIN_PROBAR = 'Sin probar en partida. El daño base de los animales sí coincide con medidas del juego: ver el método.';

module.exports = {
  NOTA, ANTES,
  clase: {
    n: 'Druida', en: 'Druid', lema: 'Cuatro ejércitos de animales y dos manadas de lobos. Comparten árbol y ascendencia, así que cambias de animal cambiando una gema.',
    builds: ['druida-hormiguero', 'druida-jauria', 'druida-nube', 'druida-estampida'],
    nucleo: {
      intro: 'Por debajo, un Druida invocador es siempre el mismo. Deja vacíos sus huecos de vial, reparte su furia y camina con dos manadas de lobos. Encima pones tu animal, que se lleva el Espíritu que sobre.',
      piezas: [
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe, y tus animales pegan físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { t: 'lobos', papel: 'La manada', d: 'Pelean contigo desde el nivel 26, se llevan golpes que no te llevas tú y vuelven solos cuando caen. Sin ellos pierdes {sin:lobos}. Cuanto más pega tu animal, menos se notan.' },
        { t: 'acometida', papel: 'La presa', d: 'Acometida pide un talismán, así que va en el segundo set de armas. Saltas sobre lo más duro y queda señalado: durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %. Con cualquiera de estos ejércitos llegas al tope. Contamos un 36, por lo que tardas en cambiar de arma. Y lo que muere señalado deja un lobo que te sigue sin gastar Espíritu. Al final caben diez. Sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes. El 27-12-2026 la llevaban 7.598 personajes de poe.ninja, casi todos solo por la señal: 37 le ponen asistencias para los lobos.' },
        { es: 'Cinco huecos de vial vacíos', en: 'Sacred Flow', n: '200 de Espíritu', papel: 'La despensa', d: 'Flujo sagrado da 40 de Espíritu por cada hueco de vial que dejes vacío. Uno lo da el medallón del Valle de los titanes. Tres, un buen cinturón. El quinto, la Runa de liberación mientras subes, y el Ídolo de Maxarius desde los mapas. Al final cuentan cuatro, porque el cinturón del Génesis trae dos de media. El {hoy}, la runa costaba {cuesta:Rune of Liberation} y el ídolo, {cuesta:Idol of Maxarius}. Sin ninguno pierdes {pierde:Flujo sagrado} del daño.' },
        { es: 'Furia dominante', en: 'Commanding Rage', n: 'Unción del amuleto', papel: 'El tambor', d: 'Manantial furioso te mantiene la furia al máximo y esta unción la reparte: por cada punto, un 1 % de daño de esbirros, y por cada cinco, un 2 % de velocidad de ataque. Juntas valen {pierde:Manantial furioso} del daño.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tus animales ganan un 10 % de su daño físico como rayo. Con tantos golpes electrocutan solos: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todo el ejército hace un 20 % más. No necesitas ningún mago.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus animales pasan del 5 al 15 %. Con un Cetro temporal, que acelera un 8 %, haces {va:temporal} de daño.' },
        { g: 'Despair', papel: 'Tu mano contra jefes', d: 'Lo único que lanzas tú además de Acometida, y solo contra lo duro.' },
        { es: 'Dos guerreros y Ofrenda de dolor', en: 'Pain Offering', n: 'Opcional, menos de 30 de Espíritu', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Con dos Guerreros esqueleto tallados haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando. Gastan dos huecos de gema: el suyo y el de la ofrenda. Aquí no lo contamos, porque nuestro Druida va solo con animales. Tú decides.' },
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. 100 es el mejor de esta tabla. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
      columnas: [['chaman', 'Chamán con furia'], ['resistente', 'Chamán resistente'], ['oraculo', 'Oráculo']],
      textos: [
        ['Chamán con furia', 'La de nuestras guías: Flujo sagrado, Sabiduría de los maji y Manantial furioso. Es la que más pega con los cuatro ejércitos. Hay 2.110 Chamanes en la clasificación. El 76 % lleva Flujo sagrado, pero solo un 3 % lleva la Manada de lobos: casi nadie usa ese Espíritu para un ejército.'],
        ['Chamán resistente', 'Cambia los cuatro puntos del Manantial por Crecimiento reactivo y Avatar de la evolución. Recibes bastante menos daño elemental y tu ejército pega alrededor de un 10 % menos. Unge entonces Señor de la guerra líder. Empieza por aquí si te matan.'],
        ['Oráculo', 'Compra pasivas que nadie más ve y se salta caminos. No le basta: sin los viales vacíos ni la furia se queda entre un 10 y un 15 % por detrás, y en campaña, más. El 1.0.1 amplió el radio de Realidades entrelazadas de mediano a muy grande, y ya lo contamos. El texto del juego en español todavía dice mediano.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', frente: 'AE',
      intro: 'Con escudo de energía. El árbol lo multiplica por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera, y la vida no la toca. Tu inicio pide ropa que mezcla armadura y escudo, y rinde menos: con escudo solo aguantas {golpes} golpes corrientes, y el mayor que sobrevives es {mayor}.',
      bastante: 'De los 52 Chamanes con Enjambre voraz de la clasificación, casi todos por encima del nivel 94, la mitad pasa de 5.300 de escudo y de 1.500 de vida.',
      orden: [
        ['Resistencias', RESISTENCIAS + ' Empieza por el hielo: dejas vacíos los huecos de vial, así que nada te descongela.'],
        ['Lealtad', LEALTAD],
        AL_CAOS,
        ['Fuera el anillo', AGARRE + '{anillo}'],
        ['Convalecencia', CONVALECENCIA + '{gema} La lleva el 42 % de los Chamanes con enjambre.'],
        ['Mente sobre materia', 'Una pasiva a {lejos:45918} punto de la ruta. Lo que pasa del escudo se lo lleva el maná antes que la vida: {mana} a nivel 87, sin contar el que te dé el equipo. A cambio recuperas maná a la mitad de velocidad. La lleva el 31 %.'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA + ' Lo lleva el 44 %.']
      ],
      no: '¿Te siguen matando? El Chamán resistente, un poco más arriba, cambia la furia por defensas contra los elementos. Lo que no te conviene es Inoculación al caos, que te deja con 1 de vida: en la ruta va Defensor pesado, que deja pasar un 5 % de cada golpe a través del escudo.'
    },
    fuera: {
      intro: 'El Druida invoca más cosas, y también las calculamos. Se quedan fuera porque pegan menos o porque te obligan a pelear a ti. Acometida les vale igual a todas. Comparadas con el Hormiguero:',
      lista: [
        ['El alfa y sus manadas', 'Con el Aullido del alfa llevas hienas, hombres lobo y lobos a la vez. Pero solo atacan si tú has golpeado en los últimos cuatro segundos: andando se queda en una quinta parte, y peleando con ellos llega a algo más de un tercio contra jefes. Es una buena build de lobo, no un ejército que anda solo.'],
        ['Bestias domadas', 'Con la Efigie de Sylvan caben cuantas quieras, pero un Druida no puede domar jefes, que son las que pegan. Se queda en una cuarta parte. Ese camino es de la Caminante espiritual.'],
        ['El oso y sus rocas', 'Con un Vial de sangre de Komaki en el talismán, tus golpes contra el suelo sacan rocas que atacan solas. Alrededor de un cuarto del daño andando y algo más de un 40 % contra jefes, y tienes que pegar tú.'],
        ['Los cuervos', 'La bandada del cuervo pone solo un 5 % del daño de su propio ejército. Alrededor de un tercio en total.'],
        ['El Emboscador del risco', 'En los datos es el animal que más pega por Espíritu. En el juego pasa demasiado tiempo esquivando, según la wiki de espectros. Sirve en el acto 2, hasta que llegues a las hormigas.'],
        ['Una especie de cada', 'Congregación da un 7 % más de daño por cada tipo de no muerto. Con seis animales distintos ganaría a todos, pero el juego cuenta todos los espectros como un solo tipo. Lo dicen dos hilos del <a href="https://www.pathofexile.com/forum/view-thread/3750535">foro oficial</a>, el último de agosto de 2026.'],
        ['Guardias vaal', 'Las guías publicadas de Chamán las usan, y pegan parecido a las hormigas. Son la tropa de <a href="bruja.html#bruja-tormenta">la Bruja</a>, que les saca más.']
      ]
    }
  },
  builds: {
    'druida-hormiguero': {
      nombre: 'El hormiguero', asc: 'Druid2', tipo: 'animales', prueba: 'propia', tropa: 'Hormigas picadoras', para: 'Quieres el Druida que más daño hace y ver el suelo lleno.',
      resumen: '{uds:picadora} hormigas gigantes, dos manadas de lobos y un enjambre por encima. Muerden cada 0,69 segundos: de los animales que se pueden capturar, ninguno ataca más deprisa.',
      uso: 'Casi nadie la juega. En la clasificación, ninguna de las dos hormigas llega al 0,1 % de los personajes. La wiki de espectros de Truditoru tiene la del acto 6 entre sus favoritas de la 1.0.',
      fuentes: [WIKI('serrated-vermin-details', 'la hormiga del acto 6'), WIKI('nettle-ant-details', 'la hormiga del acto 3'), { t: 'poe2db, ficha de Serrated Vermin', u: 'https://poe2db.tw/us/Serrated_Vermin' }, ninja('class=Shaman', 'Chamanes'), ...ACOMETIDA, SUBIDA, SUBIR],
      ascendencia: CHAMAN, extras: [MALICIA, DESESPERACION], notas: { picadora: 'Hay dos que en español se llaman igual, Hormiga picadora. La buena sale en el Nexo de pesadilla, en el acto 6: cada mordisco pega un 43 % más que el de la del acto 3. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 22: TALLA + ' Captura un Emboscador del risco en los Alrededores del Vastiri.', 34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.', 64: 'Acto 6: cambia la hormiga por la del Nexo de pesadilla.' }),
      mapas: ['Anda. Según la wiki de espectros corren bastante y se cuelan un poco entre los enemigos.', PASEO],
      jefes: [CERCA, 'Alrededor de un jefe no caben todos: según nuestras cuentas, unos 30 animales de este tamaño. Entre las hormigas y las dos manadas ya te pasas, así que no busques más: busca que peguen más.', TRUCO],
      debil: [SIN_PROBAR, 'Son muchas y pequeñas. Un golpe grande de un jefe se lleva a varias, y tardan unos segundos en volver.', SALTO, SIN_VIALES]
    },
    'druida-jauria': {
      nombre: 'La jauría del sol', asc: 'Druid2', tipo: 'animales', prueba: 'propia', tropa: 'Saqueadores del clan del sol', para: 'Prefieres pocos y duros, y no cambiar de tropa en toda la partida.',
      resumen: '{uds:saqueador} hienas centauro con lanza y dos manadas de lobos. Tienen el doble de vida que un espectro normal, corren y, más o menos una vez por pelea, arrojan la lanza. Las capturas en el acto 2 y llegan hasta el final.',
      uso: 'Nadie la juega de espectro: en la clasificación solo aparece como bestia domada, y menos de un 0,1 %. En la wiki de espectros es de las bestias con mejor nota, aunque con pocos votos.',
      fuentes: [WIKI('sun-clan-scavenger-details', 'Saqueador del clan del sol'), ninja('class=Shaman', 'Chamanes'), ...ACOMETIDA, MAXROLL, SUBIDA, SUBIR],
      ascendencia: CHAMAN, extras: [MALICIA, DESESPERACION], notas: { saqueador: 'Sale en los Alrededores del Vastiri y en La llanura de huesos, en el acto 2. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 22: TALLA + ' Captura un Saqueador del clan del sol en los Alrededores del Vastiri. Con los viales vacíos te caben {caben:22}.', 65: 'En mapas, cada 70 de Espíritu, más o menos, es una hiena más.' }),
      mapas: ['Anda y deja que persigan. Cada una tiene el doble de vida que una hormiga.', PASEO],
      jefes: [CERCA, 'Tu animal y los lobos empalan, y cada golpe del enjambre cobra un empalamiento.', TRUCO],
      debil: [SIN_PROBAR, 'Son pocas: si cae una, se nota.', 'El Espíritu sobra o falta de golpe, porque cada una cuesta mucho. Un poco más de eficiencia puede darte una hiena entera.', SALTO, SIN_VIALES]
    },
    'druida-nube': {
      nombre: 'La nube', asc: 'Druid2', tipo: 'animales', prueba: 'publicada', tropa: 'Avispas abrumadoras', para: 'Quieres que nada las frene: vuelan por encima de los obstáculos.',
      resumen: '{uds:avispon} avispas y un enjambre en el aire, con los lobos por el suelo. Pasan por encima de los obstáculos y no se estorban alrededor de un jefe.',
      uso: 'El Chamán con avispas ya tiene guías: GhazzyTV y Lollash usan la gigante. En la clasificación, un 0,1 % lleva la abrumadora, otro 0,1 % la gigante y un 1 % el Cosechador de plaga, que es su gemelo del acto 2.',
      fuentes: [AVISPAS, video('CMQKc594a20', 'GhazzyTV, prueba de la Avispa abrumadora'), WIKI('swarming-wasp-details', 'Avispa abrumadora'), WIKI('gargantuan-wasp-details', 'Avispa gigante'), ...ACOMETIDA, SUBIDA, SUBIR],
      ascendencia: CHAMAN, extras: [MALICIA, DESESPERACION], notas: { avispon: 'Sale en Arastas, en el acto 4. El Enjambre de plaga del acto 2 tiene los mismos números: si ya lo llevas, no hace falta cambiar. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 22: TALLA + ' Captura un Enjambre de plaga en la Cantera Mawdun o en el Acorazado, en el acto 2.', 52: 'Acto 4: en Arastas está la Avispa abrumadora. Pega lo mismo.' }),
      mapas: ['Anda sin mirar atrás. Se mueven muy rápido.', PASEO, 'Con buen equipo, prueba la Avispa gigante: 84 de Espíritu, el doble de vida, y se cura con lo que pega. Es la que usan GhazzyTV y Lollash. No podemos medirla: a sus datos les falta un ataque.'],
      jefes: [CERCA, 'Contamos que caben todas a la vez, porque vuelan. Aquí sí conviene llevar cuantas más, mejor.', TRUCO],
      debil: ['Cada avispa pega poco y aguanta poco. Las áreas grandes las barren.', SALTO, SIN_VIALES]
    },
    'druida-estampida': {
      nombre: 'La estampida', asc: 'Druid2', tipo: 'animales', prueba: 'propia', tropa: 'Jabalíes colmillo siniestro', para: 'Quieres bichos grandes que embisten.',
      resumen: '{uds:colmillo} jabalíes, dos manadas de lobos y el enjambre. Cada cuatro segundos y medio embisten, y ese golpe pega un 43 % más. Atacan rápido para lo grandes que son.',
      uso: 'Un 0,9 % de los personajes lleva este jabalí domado, y casi ninguno como espectro. Domado cabe uno; de espectro, todos los que pagues.',
      fuentes: [WIKI('diretusk-boar-details', 'Jabalí colmillo siniestro'), ninja('class=Shaman', 'Chamanes'), ...ACOMETIDA, SUBIDA, SUBIR],
      ascendencia: CHAMAN, extras: [MALICIA, DESESPERACION], notas: { colmillo: 'Sale en el Yermo infestado y en los Humedales de las quimerinas, en el acto 3. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 22: TALLA + ' Captura un Emboscador del risco en los Alrededores del Vastiri mientras esperas.', 35: 'Acto 3: captura un Jabalí colmillo siniestro y pásale todo el Espíritu.' }),
      mapas: ['Anda. Embisten y muerden solos, sin que les des ninguna orden.', PASEO],
      jefes: [CERCA, 'Tu animal y los lobos empalan, y cada golpe del enjambre cobra un empalamiento.', TRUCO],
      debil: [SIN_PROBAR, 'Es el que menos pega de los cuatro: alrededor de un 10 % menos que la jauría.', 'La wiki dice que hacen sangrar. No lo contamos: no hemos encontrado cuánto.', SALTO, SIN_VIALES]
    }
  }
};
