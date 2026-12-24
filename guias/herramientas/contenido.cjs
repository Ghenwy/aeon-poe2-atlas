// Textos de las guías. Los nombres en español de gemas y pasivas se ponen solos a partir del nombre en inglés o del identificador.
const NINJA = 'https://poe.ninja/poe2/builds/conquerorsofwraeclast', ninja = q => ({ t: 'poe.ninja, personajes del 24-12-2026', u: NINJA + '?' + q });
const mob = (s, t) => ({ t, u: 'https://mobalytics.gg/poe-2/builds/' + s }), cc = c => ({ t: 'poebuilds.cc, builds de esbirros de la clase', u: `https://www.poebuilds.cc/poe2/${c}/minion` });

/* ---------- Piezas comunes del ejército de no muertos ---------- */
const G = {
  enjambre: { g: 'Ravenous Swarm', n: '30 de Espíritu', aux: ['Feeding Frenzy II', 'Brutality II', 'Rapid Attacks II', 'Heavy Swing', 'Minion Mastery'], nota: 'De 5 a 7 enjambres que nadie puede atacar. Con los Espíritus encolerizados, es la gema que más daño da por punto de Espíritu.' },
  espiritus: { g: 'Raging Spirits', n: '30 de Espíritu', aux: ['Feeding Frenzy II', 'Fire Attunement', 'Muster', 'Rapid Attacks II', 'Elemental Armament II'], nota: 'Hasta 10 calaveras de 5 segundos. Cada hechizo de fuego que lanzas saca dos.' },
  guardia: { es: 'Espectro: Guardia vaal', en: 'Spectre: Vaal Guard', n: '50 de Espíritu cada uno', aux: ['Feeding Frenzy II', 'Muster', 'Brutality II', 'Concentrated Area', 'Heft'], nota: 'Está en la Biblioteca de Kamasa y en Utzaal, en el acto 3. Lanza una granada cada 2 segundos. En nuestras cuentas es el esbirro permanente que más pega por punto de Espíritu.' },
  exhumar: { g: 'Unearth', n: 'Sin Espíritu', aux: ['Feeding Frenzy II', 'Brutality II', 'Heavy Swing', 'Heft', 'Muster'], nota: 'Saca constructos de hueso de los cadáveres. Tus esqueletos caídos también valen, así que funciona contra jefes.' },
  tormenta: { g: 'Skeletal Storm Mage', n: 'Dos, a 39 de Espíritu', aux: ['Shock', 'Overamplification', 'Feeding Frenzy II', 'Muster', 'Elemental Penetration'], nota: 'Están para electrocutar. Su orden, Tormenta de muerte, golpea alrededor de cada esqueleto caído.' },
  clerigo: { g: 'Skeletal Cleric', n: 'Uno, a 20 de Espíritu', aux: ['Meat Shield II', 'Elemental Army', 'Last Gasp', 'Minion Mastery'], nota: 'Cura al resto y levanta a los esqueletos caídos.' },
  guerrero: { g: 'Skeletal Warrior', n: 'Dos gratis con el Cetro traqueteante', aux: ['Meat Shield II', 'Sacrificial Lamb II', 'Elemental Army', 'Last Gasp'], nota: 'Hacen de escudo y de cadáver para las ofrendas.' },
  bruto: { g: 'Skeletal Brute', n: 'Uno, a 48 de Espíritu', aux: ["Master's Will", 'Magnified Area II', 'Muster', 'Minion Mastery', 'Last Gasp'], nota: 'Uno basta. Su orden, un grito de guerra, intimida a los enemigos cercanos.' },
  dolor: { g: 'Pain Offering', n: 'Sin Espíritu', aux: ['Sacrificial Offering', 'Danse Macabre', 'Prolonged Duration II', 'Magnified Area II', 'Meat Shield II'], nota: 'A nivel 20 da un 58 % de daño y un 29 % de velocidad a tus esbirros. Las dos primeras asistencias suben ese efecto.' },
  hueso: { g: 'Bone Offering', n: 'Sin Espíritu', aux: ['Sacrificial Offering', 'Prolonged Duration II', 'Magnified Area II', 'Meat Shield II'], nota: 'Los esbirros reciben un 25 % menos de daño de golpes. Con dos ofrendas activas se enciende Deseo de sacrificio.' },
  maldicion: { g: 'Vulnerability', n: 'Sin Espíritu', aux: ['Magnified Area II', 'Efficiency II'], nota: 'La mayor parte del ejército pega físico. Lánzala a jefes y raros.' }
};
const hueste = (x = {}) => [G.enjambre, ...(x.sinEspiritus ? [] : [{ ...G.espiritus, ...(x.espiritus || {}) }]), ...(x.antes || []), G.guardia, { ...G.exhumar, ...(x.exhumar || {}) }, { ...G.tormenta, ...(x.tormenta || {}) }, G.dolor, ...(x.dos ? [G.hueso] : []), G.clerigo, G.guerrero, G.bruto, G.maldicion];
const JOYAS = { h: 'Joyas', es: 'Zafiros raros', t: 'Huecos en la ruta final: {joyas}. Busca daño de esbirros, velocidad de ataque y lanzamiento de esbirros y sus resistencias. La vida y el área de esbirros salen en rubíes.' };
const JOYAS_COMP = { h: 'Joyas', es: 'Esmeraldas o zafiros raros', t: 'Huecos en la ruta final: {joyas}. Esmeraldas con daño y vida de compañeros, o zafiros con daño, velocidad y resistencias de esbirros. Rinden casi lo mismo.' };
const LIDERAZGO = ' Engarza dos Runas de liderazgo mayores.';
const equipoHueste = (x = {}) => [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Chober Chaber', es: 'Chober Chaber', desde: 33, antes: { u: 'Trenchtimbre', es: 'Timbre de trinchera', t: 'Desde nivel 10. +1 o +2 al nivel de esbirros.' }, t: (x.mano || '+2 o +3 al nivel de todas las habilidades de esbirros y +50 de Espíritu, desde el nivel 33. Pide unos 300 de Inteligencia cuando lo llevas a una mano.') + LIDERAZGO },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro traqueteante raro', t: '+4 al nivel de esbirros, Espíritu aumentado y daño de aliados. Es la base que regala dos guerreros esqueleto. ' + (x.idolo || 'Engarza Ídolos del primate en todos los huecos.') },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y tu defensa. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva.' },
  x.cuerpo || { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu', t: 'Hasta +61 de Espíritu. Para daño puro, Vis Mortis: un 14 % más en nuestras cuentas. Resta 50 puntos de vida aumentada a tus esbirros, que con este árbol es un 16 % menos de vida.' },
  x.guantes || { h: 'Guantes', inv: 'Gloves1', u: 'Treefingers', es: 'Dedos de árbol', desde: 33, t: 'Te dejan llevar el mazo a una mano y quitan su requisito de Fuerza.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', t: 'De 20 a 30 % de eficiencia de reserva para no muertos. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Anula otras mejoras de velocidad.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Lleva la unción.' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', t: 'Daño de esbirros, velocidad y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', t: '+2 a esbirros y eficiencia de reserva. Vale tanto como el casco.' },
  JOYAS
];
const campana = (extra = '') => [
  'Niveles 1 a 10: Exhumar y Tirador esqueleto. Mata algo, saca constructos y sigue andando.',
  'Nivel 10: Enjambre voraz y Espíritus encolerizados. Ponte Timbre de trinchera en la mano principal y el cetro en la otra: +1 o +2 a esbirros desde el principio.',
  'Nivel 14: Ofrenda de dolor. Ya no la sueltas.',
  'Acto 3: captura una Guardia vaal en la Biblioteca de Kamasa. A nivel 33 cambia a Chober Chaber con Dedos de árbol.',
  'Nivel 41: dos Magos de tormentas. Nivel 52: Clérigo y Bruto.'
].concat(extra || []);

module.exports = {
  fecha: '24-12-2026', parche: '1.0.1', poblacion: 124054,
  // Carpeta de filtros/ y archivo que recomienda cada tipo de build. Los genera herramientas/genera-filtros.mjs, en la raíz
  filtros: { version: '1.0.3', muertos: 'Invocador - No muertos', genios: 'Invocador - No muertos', barrera: 'Invocador - No muertos', companeros: 'Invocador - Bestias', escudero: 'Invocador - Escudero y arma viviente', arma: 'Invocador - Escudero y arma viviente' },
  tipos: {
    muertos: { n: 'Ejército de no muertos', d: 'Esqueletos, espectros, espíritus y constructos de hueso. Muchos cuerpos y mucho Espíritu.' },
    companeros: { n: 'Compañeros y bestias', d: 'Lobos, osos y jefes domados. Pocos cuerpos, muy duros, alimentados por tu arma.' },
    genios: { n: 'Genios', d: 'Kelari, Navira y Ruzhan. No gastan Espíritu y solo actúan cuando se lo ordenas.' },
    escudero: { n: 'Escudero', d: 'Un segundo personaje con su propio equipo y sus propias gemas.' },
    arma: { n: 'Arma viviente', d: 'Una copia de tu arma que pelea a tu lado y no puede morir.' },
    barrera: { n: 'Esbirros de barrera', d: 'Conjuradores de hielo que pagas con barrera rúnica, sin Espíritu.' }
  },
  clases: {
    bruja: { n: 'Bruja', en: 'Witch', lema: 'La casa de los no muertos: tres ascendencias y las tres con algo para tus esbirros.', builds: ['bruja-tormenta', 'bruja-liche'] },
    monje: { n: 'Monje', en: 'Monk', lema: 'Nadie multiplica un ejército como el Acólito de Chayula.', builds: ['monje-remanentes'] },
    druida: { n: 'Druida', en: 'Druid', lema: 'El Chamán pone más Espíritu que nadie. El Oráculo abre pasivas de esbirros que el resto no puede tocar.', builds: ['druida-chaman', 'druida-oraculo'] },
    guerrero: { n: 'Guerrero', en: 'Warrior', lema: 'Un Titán que lleva un ejército, y casi nadie lo juega. Un Herrero cuya arma pelea sola.', builds: ['guerrero-titan', 'guerrero-herrero'] },
    cazadora: { n: 'Cazadora', en: 'Huntress', lema: 'La domadora: bestias únicas, un oso gratis y tu maza sumando daño a todas.', builds: ['cazadora-zoo'] },
    mercenario: { n: 'Mercenario', en: 'Mercenary', lema: 'El Legionario gemita sube dos niveles a cada esbirro. El Estratega les presta su arma.', builds: ['mercenario-gemita', 'mercenario-estratega'] },
    hechicera: { n: 'Hechicera', en: 'Sorceress', lema: 'Tres genios que no gastan Espíritu, encima de un ejército completo.', builds: ['hechicera-genios'] },
    duelista: { n: 'Duelista', en: 'Duelist', lema: 'El Caballero y su Escudero: la invocación más jugada de la liga.', builds: ['duelista-escudero'] },
    sombra: { n: 'Sombra', en: 'Shadow', lema: 'Sin herramientas de esbirros a la vista. El Infiltrado tiene una escondida: la barrera rúnica.', builds: ['sombra-barrera'] },
    exploradora: { n: 'Exploradora', en: 'Ranger', lema: 'La Rastreadora empieza el árbol en dos sitios a la vez.', builds: ['exploradora-senda'] }
  },

  builds: {
    'bruja-tormenta': {
      nombre: 'Legión de tormenta', asc: 'Witch1', tipo: 'muertos', prueba: 'publicada',
      resumen: 'El ejército de esbirros más jugado. El Magus demonio lanza fuego sin parar, y cada hechizo suyo saca Espíritus encolerizados mientras tus espectros y esqueletos hacen el resto.',
      uso: '2.408 personajes llevan Mago de tormentas y el 86 % son Infernalistas. El 85 % usa también el Magus demonio.',
      fuentes: [ninja('class=Infernalist&skills=Skeletal+Storm+Mage'), mob('p4wnyhof-minion-witch', 'P4wnyhof, bruja de esbirros'), cc('witch')],
      ascendencia: [[18348, 'Reparte el daño que recibes hacia el fuego, que es la resistencia que vas a subir.'], [46644, 'Con 2.000 de vida son 80 de Espíritu: dos espectros más.'], [13174, 'El Magus demonio lanza los hechizos que le engarces. Ponle fuego para que alimente a los Espíritus encolerizados.'], [24039, 'Convierte más vida reservada en escudo de energía.']],
      gemas: hueste({ antes: [{ g: 'Demon Magus', n: 'Sin Espíritu', aux: ['Living Bomb', 'Firestorm', 'Ember Fusillade'], sueltos: 1, nota: 'Lo da la ascendencia. Lleva hechizos engarzados y pega un 15 % más por cada uno. Con fuego, los Espíritus encolerizados salen solos.' }] }),
      equipo: equipoHueste(),
      campana: campana('Primera ascendencia: Carne alterada. Segunda: Voluntad de Beidat. El Magus llega en la tercera.'),
      mapas: ['Entra con Ofrenda de dolor puesta y lanza Exhumar sobre los primeros cadáveres.', 'El Magus, el enjambre y los espectros limpian solos. Tú mueves al grupo y renuevas la ofrenda.'],
      jefes: ['Maldice, intimida con la orden del Bruto y mantén la ofrenda.', 'Cuando caigan esqueletos, usa Exhumar encima y ordena Tormenta de muerte.'],
      debil: ['La Voluntad y la Mano de Beidat dejan un tercio de tu vida cada una reservada. Vives del escudo de energía.', 'Sin la ofrenda pierdes una cuarta parte del daño.']
    },
    'bruja-liche': {
      nombre: 'Hueste impía', asc: 'Witch3', tipo: 'muertos', prueba: 'publicada',
      resumen: 'El Liche da Poder profano a todo el ejército: 30 % del daño como caos adicional, y más cuanto maná tengas. Menos Espíritu que la Infernalista y más pegada por esbirro.',
      uso: '221 Liches llevan Ofrenda de dolor. El 96 % coge el Conducto nigromántico y el 42 % el Corazón ennegrecido.',
      fuentes: [ninja('class=Lich&skills=Pain+Offering'), mob('lich-minions-animeprincess', 'AnimePrincess, esbirros con Liche')],
      ascendencia: [[26085, 'Poder profano para ti y tus aliados. A cambio pierdes un 5 % del maná por segundo.'], [2877, 'Con 1.500 de maná, el Poder profano sube de 30 a 48 %.'], [33570, 'Regenera maná a partir de tu vida y tapa la pérdida del Conducto.'], [17788, 'Un hueco para una joya rara con el doble de efecto. Una de esbirros con daño y velocidad.']],
      gemas: hueste({ sinEspiritus: 1, dos: 1, exhumar: { nota: 'Aquí es la segunda fuente de daño. No la dejes caer.' } }),
      equipo: equipoHueste({ cuerpo: { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', t: 'No uses Vis Mortis: ya tienes Poder profano y no se suma.' } }),
      campana: campana('El Conducto nigromántico va primero, en cuanto tengas la primera ascendencia. Lleva un frasco de maná a mano.'),
      mapas: ['Ofrenda de dolor, Exhumar y seguir. El Poder profano funciona mientras no estés con poco maná.', 'Si el maná se hunde, para de lanzar un segundo. La Forma sin alma lo recupera.'],
      jefes: ['Desesperación en lugar de Vulnerabilidad si tu daño de caos ya es alto.', 'Quédate a menos de 4 metros de tus esbirros: el efecto solo llega a tu presencia.'],
      debil: ['Con poco maná se apaga el Poder profano y pierdes casi un tercio del daño.', 'Necesita maná en anillos, amuleto y árbol, además de lo de siempre.']
    },
    'monje-remanentes': {
      nombre: 'Horda de remanentes', asc: 'Monk3', tipo: 'muertos', prueba: 'publicada',
      resumen: 'El Acólito abre una fisura que suelta llamas de Chayula. Con Remanentes altruistas se las lleva tu ejército: cada una suma daño como caos y se acumulan hasta diez. Es el mayor multiplicador para esbirros que hemos encontrado.',
      uso: '83 Acólitos llevan Ofrenda de dolor, y todos eligen llamas moradas. De los 17.364 que usan Hacia la fisura, solo un 2 % lleva Remanentes altruistas.',
      fuentes: [ninja('class=Acolyte+of+Chayula&skills=Pain+Offering'), { t: 'pobarchives, Remnant Horde', u: 'https://pobarchives.com/build/hwLbWV87' }, cc('monk')],
      ascendencia: [[50098, 'Da Hacia la fisura, la habilidad que crea las llamas.'], [52395, 'Las llamas tienen un 50 % más de efecto. Elige que todas sean moradas: son las del daño.'], [59759, 'Dobla tu resistencia al caos y sube su máximo.'], [18826, 'Un compañero gratis, el Protector de la Llama, que usa las habilidades de bastón que le engarces.']],
      gemas: [{ g: 'Into the Breach', n: 'Sin Espíritu', aux: ['Selfless Remnants', 'Abundant Remnants II', 'Harmonic Remnants II', 'Remnant Potency'], nota: 'Remanentes altruistas es obligatorio: sin él, las llamas te mejoran a ti y no al ejército.' }, ...hueste({ dos: 1 })],
      equipo: equipoHueste(),
      campana: campana('Hasta la primera ascendencia juegas un ejército normal. Con Soñar despierto y Remanentes altruistas notarás el salto.'),
      mapas: ['Camina por encima de las llamas moradas. Cada carga dura 8 segundos, así que moverte es parte del daño.', 'Mantén la ofrenda y deja que el resto pelee.'],
      jefes: ['Deja unas cuantas llamas en el suelo antes de empezar: duran 25 segundos. Recógelas todas de golpe cuando el jefe se quede quieto.'],
      debil: ['Si no puedes moverte, pierdes las cargas.', 'La ascendencia casi no da defensa física. Cuida armadura y escudo de energía.']
    },
    'druida-chaman': {
      nombre: 'Espíritu desbordado', asc: 'Druid2', tipo: 'muertos', prueba: 'publicada',
      resumen: 'Deja vacíos los huecos de viales y el Chamán te devuelve 40 de Espíritu por cada uno. Con tres huecos son 120: tres espectros más con el mismo equipo. Además, Sabiduría de los maji despierta un segundo efecto en tus runas e ídolos, y uno de ellos da un 20 % del daño como caos a todo el ejército.',
      uso: '47 Chamanes juegan Magos de tormentas. Todos llevan Flujo sagrado y el 79 % Sabiduría de los maji.',
      fuentes: [ninja('class=Shaman&skills=Skeletal+Storm+Mage'), cc('druid')],
      ascendencia: [[16204, 'Tres huecos de viales vacíos son +120 de Espíritu. Busca un cinturón con tres huecos.'], [42253, 'Activa el efecto chamánico de tus runas e ídolos. El del Ídolo del adulador sube un 17 % el daño del ejército en nuestras cuentas.'], [58646, '10 % menos de daño elemental recibido, y más si te repiten el elemento.'], [61983, 'Dobla lo anterior.']],
      gemas: hueste(),
      equipo: equipoHueste({ idolo: 'Engarza un Ídolo del adulador, desde nivel 50: con Sabiduría de los maji, todos tus aliados ganan un 20 % del daño como caos adicional. En los demás huecos, Ídolos del primate.', cuerpo: { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu', t: 'Hasta +61 de Espíritu. Si prefieres daño a velocidad, engarza aquí Majestad grabada y quita la Mirada de Amanamu de las botas: +3 de Espíritu por cada ídolo que lleves y un 5 % más. Solo puedes llevar una de las dos.' } }).map(o => o.h === 'Cinturón' ? { ...o, t: 'Tres huecos de viales, y los tres vacíos. Después, +2 a esbirros y eficiencia de reserva.' } : o),
      campana: campana('Flujo sagrado en la primera ascendencia. No equipes viales nunca más.'),
      mapas: ['Es el ejército más grande y el más cómodo de llevar: {uds:guardia} Guardias vaal con el equipo final.', 'Ofrenda de dolor, Exhumar y seguir.'],
      jefes: ['Sin viales no tienes red contra congelación ni sangrado. Lleva inmunidades en el equipo o en el árbol.'],
      debil: ['Jugar sin viales se nota en jefes de hielo.', 'Buena parte de su daño cuelga de un solo ídolo. Pide nivel 50 y no se puede repetir.']
    },
    'druida-oraculo': {
      nombre: 'El ejército oculto', asc: 'Druid1', tipo: 'muertos', prueba: 'propia',
      resumen: 'El camino oculto del Oráculo abre pasivas que ninguna otra clase puede comprar, y varias son de esbirros: un 20 % neto de eficiencia de reserva, 100 % de daño con órdenes y órdenes que se recuperan un 50 % más rápido. Das órdenes sin parar a tus Magos de tormentas.',
      uso: 'De 124.054 personajes, solo 5 Oráculos llevan Ofrenda de dolor.',
      fuentes: [ninja('class=Oracle&skills=Pain+Offering')],
      ascendencia: [[5571, 'Abre las pasivas ocultas. La casilla previa ya da un punto de pasiva extra.'], [32905, 'Otro punto extra, y pasivas sueltas alrededor de una clave.'], [34313, 'Los críticos y el daño de los enemigos tiran dos veces y se quedan con lo peor.'], [30904, 'El daño va antes al maná. Si no llevas maná, coge Caminos convergentes.']],
      gemas: hueste({ tormenta: { n: 'Tres, a 39 de Espíritu', aux: ["Master's Will", 'Bidding II', "Kurgal's Leash", 'Muster', 'Lightning Attunement'], nota: 'Aquí son daño. Ordena Tormenta de muerte una vez por segundo sobre los esqueletos caídos. Control de Kurgal da Poder profano al que obedece.' } }),
      equipo: equipoHueste(),
      campana: campana('El camino oculto en la primera ascendencia. En el árbol de esta guía, las pasivas ocultas se ven con línea discontinua.'),
      mapas: ['Los guerreros esqueleto caen, y eso te interesa: cada uno en el suelo es un punto donde golpea Tormenta de muerte.', 'Reparte las órdenes entre los tres magos. Cada uno tarda 5 segundos en poder repetir.'],
      jefes: ['Coloca a los guerreros en el sitio del jefe y ordena encima. Renueva la ofrenda entre orden y orden.'],
      debil: ['Pide manos: sin órdenes pierdes una parte grande del daño y la ventaja sobre la Bruja.', 'No la ha probado nadie en público. La ruta y los números son nuestros.']
    },
    'guerrero-titan': {
      nombre: 'La horda del coloso', asc: 'Warrior1', tipo: 'muertos', prueba: 'propia',
      resumen: 'Forma descomunal sube un 50 % el efecto de todas las pasivas pequeñas, y un árbol de esbirros está lleno de ellas. En nuestras cuentas, su árbol de invocador empata con el de la Bruja, y encima lleva la vida y la armadura de un Titán.',
      uso: 'De 5.637 Titanes, uno solo lleva Ofrenda de dolor.',
      fuentes: [ninja('class=Titan&skills=Pain+Offering')],
      ascendencia: [[30115, 'La razón de ser de la build. Está al final de una rama de cuatro puntos: es lo primero que coges.'], [12000, '15 % más de vida máxima.'], [24807, '50 % más de armadura de la pieza del cuerpo.']],
      gemas: hueste(),
      equipo: equipoHueste({ mano: '+2 o +3 al nivel de todas las habilidades de esbirros y +50 de Espíritu. Pide Inteligencia: coge esos puntos de atributo en el árbol.', cuerpo: { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y mucha armadura', t: 'Piel de piedra multiplica la armadura de esta pieza.' } }),
      campana: campana('Hasta tener Forma descomunal, en la segunda ascendencia, vas por detrás de una Bruja. Después la alcanzas.'),
      mapas: ['Puedes ir delante. Tus esbirros te siguen y los golpes te los comes tú.', 'Ofrenda de dolor, Exhumar y seguir.'],
      jefes: ['La misma rotación que cualquier ejército, con más margen de error.'],
      debil: ['Empiezas lejos de la zona de esbirros: la primera pasiva que los mejora llega en el punto {primera}.', 'Las gemas de esbirros piden Inteligencia, 113 a nivel 15. Es lo primero que limita al Guerrero.', 'No la ha probado nadie en público. La ruta y los números son nuestros.']
    },
    'guerrero-herrero': {
      nombre: 'Arma viviente', asc: 'Warrior3', tipo: 'arma', prueba: 'publicada',
      resumen: 'El Herrero de Kitava manifiesta una copia de su arma que pelea sola y no puede morir. Crece con tu arma y con tu Fuerza, así que sirve de compañera mientras tú también pegas.',
      uso: '145 Herreros la llevan. El 83 % usa Sacrificio de oro y el 85 % ataca con Paso infernal.',
      fuentes: [ninja('class=Smith+of+Kitava&skills=Manifest+Weapon'), cc('warrior')],
      ascendencia: [[47184, 'Da Manifestar arma: 1 % de daño por punto de Fuerza y 1 % de velocidad por cada 3 de Destreza.'], [57959, 'La resistencia al fuego también da la mitad a hielo y rayo.'], [48537, 'El máximo de fuego sube los otros dos.'], [22541, 'Lanza un hechizo de fuego al golpear.']],
      gemas: [{ g: 'Manifest Weapon', n: 'Sin Espíritu', aux: ['Rapid Attacks II', 'Minion Splash II', 'Hulking Minions', 'Rage III', 'Elemental Armament II'], nota: 'Tu compañera. Con una espada de fuego, Armamento elemental sube todo su daño.' }, { g: 'Infernal Step', n: 'Tu ataque', aux: ['Rapid Attacks II', 'Fire Attunement', 'Elemental Armament II'], nota: 'Lo da Sacrificio de oro.' }, { g: 'Infernal Cry', n: 'Grito', aux: ['Efficiency II'], nota: 'Potencia tu siguiente ataque.' }, { g: 'Herald of Ash', n: 'Con Espíritu', aux: ['Magnified Area II'], nota: 'El Espíritu te sobra: la compañera no gasta.' }, { g: 'Ravenous Swarm', n: '30 de Espíritu', aux: ['Feeding Frenzy II', 'Brutality II', 'Rapid Attacks II'], nota: 'Daño gratis con el Espíritu que te queda.' }],
      equipo: [{ h: 'Mano principal', inv: 'Weapon1', u: "Oro's Sacrifice", es: 'Sacrificio de oro', t: 'La lleva el 83 %. Todo su daño es de fuego.' }, { h: 'Mano secundaria', inv: 'Offhand1', u: "Chernobog's Pillar", es: 'Pilar de Chernobog', t: 'Daño de fuego según tu bloqueo. Lo lleva el 61 %.' }, { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'Sube el nivel de Manifestar arma.' }, { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu', t: 'Vida y armadura.' }, { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Daño de fuego añadido y velocidad de ataque.' }, { h: 'Botas', inv: 'Boots1', es: 'Raras', t: 'Velocidad y resistencia al fuego: te vale por tres.' }, { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros', t: 'Lleva la unción.' }, { h: 'Anillo', inv: 'Ring1', es: 'Raro', t: 'Daño de fuego y Fuerza.' }, { h: 'Cinturón', inv: 'Belt1', es: 'Raro', t: 'Fuerza y vida.' }, JOYAS_COMP],
      campana: ['Sube como un Guerrero normal de mazo o espada hasta la primera ascendencia.', 'Arma viviente va primero. Mejora tu arma en cuanto puedas: tu compañera mejora a la vez.', 'Con Sacrificio de oro, pásate a fuego por completo.'],
      mapas: ['Tú y el arma atacáis lo mismo. No hay que darle órdenes.'],
      jefes: ['El arma no muere, así que sigue pegando mientras tú esquivas.'],
      debil: ['No es un ejército: es una build de combate con una compañera.', 'No hemos calculado su daño total, porque depende sobre todo de lo que pegas tú. El árbol de esta guía está pensado para la compañera.']
    },
    'cazadora-zoo': {
      nombre: 'La domadora', asc: 'Huntress2', tipo: 'companeros', prueba: 'publicada',
      resumen: 'Zekoa domado, un lobo azmeriano, una manada, un oso que no cuenta para el límite y todas las bestias que te quepan. Tu maza de dos manos suma el 60 % de su daño a cada golpe de cada compañero.',
      uso: '2.301 personajes llevan el Protector salvaje. El 81 % lo acompaña de Zekoa y el 82 % va con maza de dos manos y cetro.',
      fuentes: [ninja('skills=Wild+Protector'), mob('zoo-companion-huntress-imortilize', 'imortilize, zoo de compañeros'), mob('aoelena-s-spiritwalker-boss-tamer', 'Aoelena, domadora de jefes')],
      ascendencia: [[62743, 'Un oso gratis que no ocupa sitio de compañero.'], [765, 'Todos tus compañeros ganan daño añadido igual al 60 % del arma de tu mano principal.'], [39887, 'Permite domar un jefe bestia. El mejor es Zekoa.'], [56489, '10 % de daño y 2 % de eficiencia por cada ídolo que lleves engarzado.']],
      gemas: [{ g: 'Wild Protector', n: 'Sin Espíritu', aux: ['Rage III', 'Rapid Attacks II', 'Feeding Frenzy II', 'Minion Mastery', 'Hulking Minions'], nota: 'El oso ataca, intimida y se cura solo.' }, { es: 'Compañero: Zekoa, el Aplastacráneos', en: 'Companion: Zekoa, the Headcrusher', n: '47 % del Espíritu, antes de eficiencia', aux: ['Rapid Attacks II', 'Rage III', 'Feeding Frenzy II', 'Minion Mastery', 'Heft'], nota: 'La bestia con más daño base de las que se pueden domar. Empata con Puñoplateado poderoso, que es el mismo gorila.' }, { g: 'Azmerian Wolf', n: 'Lo da Efigie de Sylvan', aux: ['Rapid Attacks II', 'Rage III', 'Feeding Frenzy II', 'Chaos Attunement', 'Minion Mastery'], nota: 'Ordena Cacería eterna en jefes.' }, { g: 'Wolf Pack', n: '60 de Espíritu', aux: ['Rapid Attacks II', 'Rage III', 'Feeding Frenzy II', 'Brutality II', 'Minion Mastery'], nota: 'De 6 a 7 lobos. Con el daño añadido de tu maza son la mejor inversión de la build.' }, { es: 'Compañeros: Jabalí colmillo siniestro, Saqueador del clan del sol, Avispa ninfa y Emboscador del risco', en: 'Companions: Diretusk Boar, Sun Clan Scavenger, Nymph Wasp, Crag Leaper', n: 'Del 23 al 42 % cada uno', aux: ['Rapid Attacks II', 'Rage III', 'Feeding Frenzy II', 'Chaos Attunement', 'Loyalty'], nota: 'Con Efigie de Sylvan no hay límite de compañeros si son de tipos distintos. Reservan un porcentaje de tu Espíritu, así que para llevar más bestias hace falta eficiencia de reserva, no más Espíritu.' }, G.dolor, G.clerigo, { g: "Sniper's Mark", n: 'Marca', aux: ['Efficiency II', 'Prolonged Duration II'], nota: 'Efigie de Sylvan sube el daño de tus compañeros contra el objetivo marcado.' }],
      equipo: [{ h: 'Mano principal', inv: 'Weapon1', u: 'The Hammer of Faith', es: 'El martillo de la fe', t: 'Lo que cuenta es el daño medio por golpe, no la velocidad. Unos 660 con una tirada media y calidad al 20 %.' + LIDERAZGO }, { h: 'Mano secundaria', inv: 'Offhand1', u: "Sylvan's Effigy", es: 'Efigie de Sylvan', t: 'Compañeros sin límite de número, el lobo azmeriano y 50 a 75 % de Espíritu. Engarza un Ídolo del adulador, que da a tus compañeros un 20 % del daño como otro elemento. En los demás huecos, Ídolos del primate.' }, { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'Engarza un Ídolo de Ralakesh.' }, { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y evasión', t: 'Guardián olvidado si te falta vida en los compañeros.' }, { h: 'Guantes', inv: 'Gloves1', u: 'Treefingers', es: 'Dedos de árbol', t: 'Maza de dos manos en una mano, sin requisito de Fuerza.' }, { h: 'Botas', inv: 'Boots1', es: 'Raras', t: 'Velocidad y resistencias. Los Huesos de Ullr no sirven: tus bestias no son no muertos.' }, { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Lleva la unción.' }, { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'De 15 a 25 % del daño como caos para tus compañeros.' }, { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', t: 'Daño de esbirros y velocidad.' }, { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', t: '+2 a esbirros y eficiencia de reserva.' }, JOYAS_COMP],
      campana: ['Nivel 22: Domar bestia. Un Jabalí colmillo siniestro del acto 3 aguanta toda la campaña.', 'Nivel 26: Manada de lobos.', 'Primera ascendencia: Protector salvaje. Segunda: Equilibrio de Mórrigan con la mejor maza que tengas.', 'Relación de confianza es lo primero de la ruta, en el punto {p:Relación de confianza}: te deja llevar dos tipos de compañero hasta que tengas Efigie de Sylvan.'],
      mapas: ['Marca lo duro y anda. Los compañeros pelean solos y resucitan a los 15 segundos.', 'Con Ayuda de emergencia, tu frasco de vida también los cura.'],
      jefes: ['Marca, Ofrenda de dolor y Cacería eterna. Esquiva y deja trabajar.'],
      debil: ['Si cae Zekoa pierdes de golpe una sexta parte del daño.', 'Para domar un jefe hay que matarlo mientras le afecta Domar bestia. Lleva la gema preparada.', 'Según nuestras cuentas pega menos que un ejército de no muertos con el mismo equipo. Gana en aguante y en comodidad.']
    },
    'mercenario-gemita': {
      nombre: 'Gemas de hueso', asc: 'Mercenary3', tipo: 'muertos', prueba: 'publicada',
      resumen: 'Gemas implantadas da +2 niveles a todas las habilidades que piden Inteligencia, y ahí están casi todos los esbirros. Se juega alrededor de Exhumar y los zombis, con Sacrificio para que nunca falten cadáveres.',
      uso: '27 Legionarios gemitas llevan Ofrenda de dolor. El 78 % juega Exhumar y el 59 % Sacrificio.',
      fuentes: [ninja('class=Gemling+Legionnaire&skills=Pain+Offering'), mob('thyworms-gemling-minionaire', 'Thyworm, Gemling Minionaire'), cc('mercenary')],
      ascendencia: [[60287, 'Elige la de Inteligencia: +2 niveles a esqueletos, espectros, Exhumar, ofrendas y enjambre.'], [14429, 'La calidad de cada gema da un segundo efecto. Lleva todas al 20 %.'], [30996, 'Con mayoría de gemas de asistencia azules, tus habilidades cuestan un 30 % menos.']],
      gemas: [{ ...G.exhumar, nota: 'Tu ataque principal. Con +2 al límite del árbol y el anillo pasas de 30 constructos.' }, { g: 'Raise Zombie', n: 'Sin Espíritu', aux: ['Feeding Frenzy II', 'Brutality II', 'Heavy Swing', 'Heft', 'Rapid Attacks II'], nota: 'Hasta 10 zombis de 20 segundos. Con carga de poder salen potenciados y pegan mucho más.' }, { g: 'Sacrifice', n: '60 de Espíritu', aux: ['Minion Mastery'], nota: 'Tus esqueletos permanentes valen como cadáveres. Resucitan un 40 % más despacio.' }, G.enjambre, G.guardia, G.tormenta, G.dolor, G.hueso, G.clerigo, G.guerrero, G.maldicion],
      equipo: equipoHueste({ cuerpo: { h: 'Armadura', inv: 'BodyArmour1', u: 'Sacrosanctum', es: 'Sacrosanto', t: '+1 o +2 al límite de esbirros temporales y algo de Espíritu.' } }).map(o => o.inv === 'Ring2' ? { ...o, t: 'Busca +1 al límite de esbirros temporales.' } : o),
      campana: campana('Tu árbol no llega a la zona de esbirros hasta el punto {primera}. Mientras tanto tiras de equipo: Timbre de trinchera y un cetro con niveles.'),
      mapas: ['Exhumar a cada paquete, zombis cuando haya carga de poder y Ofrenda de dolor siempre.', 'Es la build más activa de la lista.'],
      jefes: ['Con Sacrificio gastas tus propios esqueletos para Exhumar: el jefe no necesita acompañantes.'],
      debil: ['El Mercenario empieza lejos de los esbirros y su árbol es de los más flojos para ellos. Compensas con los dos niveles de gema.', 'Si paras de lanzar, la mitad del daño desaparece en 15 segundos.']
    },
    'mercenario-estratega': {
      nombre: 'Jauría de guerra', asc: 'Mercenary1', tipo: 'companeros', prueba: 'publicada',
      resumen: 'El Estratega presta a todos sus aliados el 25 % del daño de su arma, y sus efectos persistentes reservan la mitad. Lobos, enjambre y espíritus: muchos ataques rápidos que aprovechan cada punto de ese daño.',
      uso: '88 Estrategas llevan Manada de lobos. El 73 % va con maza de dos manos y cetro.',
      fuentes: [ninja('class=Tactician&skills=Wolf+Pack'), mob('misoxshiru-wolf-pack-tactician', 'Misoxshiru, Wolf Pack Tactician'), mob('supporting-fire-only-tact-one-button-king', 'Fuego de apoyo a un botón')],
      ascendencia: [[15044, 'Enjambre voraz, Espíritus encolerizados, estandartes y auras reservan la mitad.'], [16249, 'Cada ataque de cada aliado suma el 25 % del daño de tu arma.'], [1988, 'Artilleros que disparan cuando lo ordenas. El camino da 20 % de daño de esbirros.'], [44371, 'Desvío a partir de tu armadura.']],
      gemas: [{ g: 'Wolf Pack', n: '60 de Espíritu', aux: ['Rapid Attacks II', 'Rage III', 'Feeding Frenzy II', 'Brutality II', 'Minion Mastery'], nota: 'De 6 a 8 lobos.' }, { ...G.enjambre, n: '15 de Espíritu con Un buen plan' }, { ...G.espiritus, n: '15 de Espíritu con Un buen plan' }, { g: 'Supporting Fire', n: 'Sin Espíritu', aux: ['Bidding II', "Master's Will", 'Brutality II', 'Magnified Area II', "Kurgal's Leash"], nota: 'Una descarga de flechas cada 10 segundos. Crece con tu Fuerza.' }, G.exhumar, G.guardia, G.dolor, G.guerrero, { g: 'War Banner', n: 'La mitad de reserva', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Los estandartes también se benefician de Un buen plan.' }],
      equipo: equipoHueste().map(o => o.inv === 'Weapon1' ? { ...o, desde: undefined, antes: undefined, u: 'The Hammer of Faith', es: 'El martillo de la fe', t: 'Unos 660 de daño medio: 165 más en cada golpe de cada aliado. Si tus gemas pasan de nivel 30, compara con Chober Chaber.' + LIDERAZGO } : o.inv === 'Helm1' ? { ...o, u: "Alpha's Howl", es: 'Aullido del alfa', t: '+60 de Espíritu, el doble de presencia y una manada de hombres lobo. Lo lleva el 55 %.' } : o),
      campana: ['Nivel 10: Enjambre voraz y Espíritus encolerizados. Nivel 26: Manada de lobos.', 'Un buen plan en la primera ascendencia: de golpe te caben el doble de efectos.', 'Mira cómo lo hago en la segunda, con la maza de dos manos que más pegue.'],
      mapas: ['Quédate cerca del grupo. Todo lo que das llega a 4 metros, u 8 con Aullido del alfa.'],
      jefes: ['Fuego de apoyo en cuanto esté listo, Ofrenda de dolor y estandarte.'],
      debil: ['El árbol da más a compañeros que a no muertos, y tú llevas de los dos.', 'El daño prestado pesa menos cuanto más suben tus gemas.']
    },
    'hechicera-genios': {
      nombre: 'Tres genios', asc: 'Sorceress3', tipo: 'genios', prueba: 'publicada',
      resumen: 'Kelari, Navira y Ruzhan no reservan Espíritu, no se pueden matar y solo actúan cuando se lo ordenas. Los pones encima de un ejército completo y tocas las órdenes como un piano.',
      uso: '229 personajes llevan a Kelari. El 93 % coge también La cuarta enseñanza para el escudo de energía.',
      fuentes: [ninja('skills=Kelari%2C+the+Tainted+Sands'), mob('minion2win-varashta-campaign-build-guide', 'Minion2Win, Varashta para la campaña')],
      ascendencia: [[32705, 'Navira. Un solo punto.'], [10561, 'Fractura de Navira: el golpe más fuerte de los tres genios.'], [13289, 'Kelari. Un solo punto.'], [23265, 'Engaño de Kelari: se teletransporta y explota.'], [46091, 'Tu escudo de energía empieza a recargar un segundo antes.'], [34207, 'Ruzhan y su Marca, que se repite sin enfriamiento.'], [25683, 'Venganza de Ruzhan: un meteorito cada 12 segundos.']],
      gemas: [{ g: 'Navira, the Last Mirage', n: 'Sin Espíritu', aux: ['Bidding II', "Master's Will", 'Cold Attunement', 'Magnified Area II', 'Minion Mastery'], nota: 'Ordena Fractura de Navira en cuanto esté lista.' }, { g: 'Kelari, the Tainted Sands', n: 'Sin Espíritu', aux: ["Kurgal's Leash", 'Bidding II', 'Brutality II', 'Heft', "Master's Will"], nota: 'Control de Kurgal lo lleva el 84 %: cada orden os da Poder profano a ti y a él.' }, { g: 'Ruzhan, the Blazing Sword', n: 'Sin Espíritu', aux: ['Bidding II', 'Fire Attunement', 'Magnified Area II', 'Long Fuse II', 'Minion Mastery'], nota: 'Rellena con Marca de Ruzhan entre órdenes grandes.' }, G.enjambre, G.espiritus, G.guardia, G.exhumar, G.tormenta, G.dolor, G.hueso, G.clerigo, G.guerrero, { g: 'Elemental Weakness', n: 'Sin Espíritu', aux: ['Magnified Area II', 'Efficiency II'], nota: 'Con Kelari de protagonista, cámbiala por Vulnerabilidad.' }],
      equipo: equipoHueste({ idolo: 'Engarza Ídolos del primate: suben a los genios y al ejército. Los de daño con órdenes aportan menos de un tercio que ellos.' }),
      campana: campana('Barya de Navira en la primera ascendencia, con su Fractura.'),
      mapas: ['Una orden por paquete suele bastar. El resto del ejército recoge lo que quede.', 'A tus órdenes, en el árbol, da 10 % de daño por cada tipo distinto de esbirro permanente. Lleva variedad.'],
      jefes: ['Orden: Control de Kurgal con Kelari, Fractura, Engaño, Venganza y Marca hasta que vuelvan.'],
      debil: ['Los genios no hacen nada si tú no pulsas.', 'Hasta 25 órdenes cada 10 segundos si apuras todos los enfriamientos.']
    },
    'duelista-escudero': {
      nombre: 'El Escudero', asc: 'Duelist2', tipo: 'escudero', prueba: 'publicada',
      resumen: 'Tu Escudero lleva su propio equipo y sus propias gemas, y recibe un 80 % menos de daño. Tú le das Fuerza, estandartes y un vínculo de fuego. Él mata.',
      uso: '7.201 Caballeros en la clasificación, y el 98 % lleva Escudero. Es la invocación más jugada de la liga, por delante del Enjambre voraz.',
      fuentes: [ninja('class=Knight'), mob('strength-stacking-squire-knight', 'Escudero con Fuerza'), cc('duelist')],
      ascendencia: [[52006, 'Da Invocar escudero.'], [36189, 'Eliges una bandera propia. El 31 % lleva la kalgurana y el 30 % la ezomita.'], [52121, 'Los estandartes generan gloria solos, así que están siempre puestos.'], [60095, 'Protección cada vez que bloqueas.']],
      gemas: [{ g: 'Summon Squire', n: 'Sin Espíritu', aux: [], nota: 'Le engarzas habilidades completas, no gemas de asistencia. Cada gema le da 25 del atributo de su color, y alternar habilidades distintas en 8 segundos sube su daño un 20 %.' }, { g: 'War Banner', n: 'Estandarte, 97 %', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Daño para el Escudero.' }, { g: 'Defiance Banner', n: 'Estandarte, 49 %', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Defensa para los dos.' }, { g: 'Holyflame Link', n: 'Lo da El monarca sagrado, 80 %', aux: ['Prolonged Duration II', 'Magnified Area II'], nota: 'Vincula al Escudero. Si matas un raro, gana sus modificadores durante 60 segundos.' }, { g: 'Blasphemy', n: 'Con Espíritu, 55 %', aux: ['Elemental Weakness'], sueltos: 1, nota: 'Una maldición permanente a tu alrededor.' }, { g: 'Raise Shield', n: 'Tu defensa', aux: ['Rapid Attacks II'], nota: 'Bloquea mientras él pega.' }],
      equipo: [{ h: 'Mano principal', inv: 'Weapon1', es: 'Cetro raro', t: 'Daño de aliados, velocidad de ataque y Espíritu. Lo lleva el 76 %.' }, { h: 'Mano secundaria', inv: 'Offhand1', es: 'Escudo raro', t: 'Bloqueo.' }, { h: 'Casco', inv: 'Helm1', u: 'The Hallowed Monarch', es: 'El monarca sagrado', t: 'Lo lleva el 80 %. Da el vínculo.' }, { h: 'Armadura', inv: 'BodyArmour1', u: 'The Fallen Formation', es: 'La formación caída', t: '+60 de Espíritu, y tus aliados ganan parte de tu armadura y evasión.' }, { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Atributos y resistencias.' }, { h: 'Botas', inv: 'Boots1', es: 'Raras', t: 'Velocidad.' }, { h: 'Amuleto', inv: 'Amulet1', u: 'Astramentis', es: 'Astramentis', t: 'De +50 a +100 a todos los atributos. Con Aliado fornido, tu Fuerza es también la suya.' }, { h: 'Anillo', inv: 'Ring1', es: 'Raro', t: 'Fuerza y resistencias.' }, { h: 'Cinturón', inv: 'Belt1', es: 'Raro', t: 'Fuerza.' }, JOYAS_COMP],
      escudero: [['Armadura', 'Restricción de hierro (Irongrasp)', '75 %', '+100 a la Fuerza, y la Fuerza sube también proyectiles y hechizos.'], ['Casco', 'Corona de ojos (Crown of Eyes)', '75 %', 'El daño de hechizos se aplica a los ataques. Con la anterior, la Fuerza cuenta dos veces.'], ['Botas', 'Aplastadedos (Trampletoe)', '50 %', 'El daño sobrante de cada muerte salpica.'], ['Guantes', 'Agarre del maestro (The Master\'s Reach)', '41 %', 'Revela puntos débiles de raros y únicos, y se cura con ellos.'], ['Arma', 'Bastón raro', '29 %', 'También Brutus\' Lead Sprinkler (25 %), que escala con Fuerza.']],
      campana: ['Primera ascendencia: Mentor estimado. Desde ahí, tu equipo viejo es para el Escudero.', 'Dale primero un arma buena y un par de habilidades de área. Después, Restricción de hierro.', 'Aliado fornido, en el punto {p:Aliado fornido} del árbol, es la pasiva más importante: le pasa tu Fuerza.'],
      mapas: ['Pon los estandartes, vincula al Escudero y acompáñalo.'],
      jefes: ['Bloquea y mantén vivo al Escudero. Si cae, tarda unos 15 segundos en volver.'],
      debil: ['Necesitas dos equipos.', 'No calculamos su daño: depende de las gemas y el arma que le pongas. El árbol de esta guía sube compañeros, Fuerza compartida y tu defensa.']
    },
    'sombra-barrera': {
      nombre: 'Conjuradores de Cadigan', asc: 'Shadow2', tipo: 'barrera', prueba: 'propia',
      resumen: 'Esbirros de barrera gasta toda tu barrera rúnica y saca un conjurador de hielo por cada tramo que pagues, hasta 24 o más. La forja de Cadigan, del Infiltrado, te da barrera por la defensa de tu armadura y la rellena al matar. Debajo llevas un ejército normal.',
      uso: '72 personajes usan Esbirros de barrera y uno solo es Infiltrado. No hay ningún Infiltrado con Ofrenda de dolor.',
      fuentes: [ninja('skills=Wardbound+Minions'), ninja('class=Infiltrator&skills=Pain+Offering')],
      ascendencia: [[15622, '+2 de barrera rúnica por cada 5 de escudo de energía de tu armadura. Elige Remanentes de Kalguur: rellenan la barrera al matar y no reservan Espíritu.'], [27091, 'Los enemigos cegados tienen un 30 % menos de probabilidad de crítico.'], [1226, 'Tu sombra se come el 20 % del daño de los golpes.'], [58418, '30 % de recuperación de enfriamientos y un uso extra.']],
      gemas: [{ g: 'Wardbound Minions', n: 'Gasta barrera rúnica', aux: ['Feeding Frenzy II', 'Cold Attunement', 'Concentrated Area', 'Controlled Destruction', 'Rapid Casting II'], nota: 'Cada conjurador lanza 6 hechizos y se va. A nivel 20 cuesta 59 de barrera por conjurador. La habilidad se fabrica con remanentes de las expediciones kalguranas.' }, ...hueste({ dos: 1 })],
      equipo: equipoHueste({ cuerpo: { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con mucho escudo de energía y Espíritu', t: 'Con 1.000 de escudo de energía, la forja da 400 de barrera rúnica.' } }),
      campana: campana('Hasta tener Esbirros de barrera, juega el ejército normal. La forja de Cadigan va en la primera ascendencia.'),
      mapas: ['Entra con la barrera llena y suelta los conjuradores en el primer grupo grande. Los Remanentes la rellenan mientras avanzas.'],
      jefes: ['Conjuradores al empezar y cada vez que la barrera vuelva. Contra un jefe sin acompañantes recargas despacio: el ejército cubre los huecos.'],
      debil: ['Depende de cuánta barrera rúnica reúnas. Nuestras cuentas suponen 16 conjuradores.', 'La Sombra no tiene ninguna pasiva de ascendencia que nombre a los esbirros.', 'No la ha probado nadie en público. La ruta y los números son nuestros.']
    },
    'exploradora-senda': {
      nombre: 'Dos comienzos', asc: 'Ranger3', tipo: 'muertos', prueba: 'propia',
      resumen: 'La Rastreadora puede comprar pasivas desde el inicio de la Hechicera, y además gana seis puntos. Con eso llega a la zona de esbirros sin cruzar medio árbol y conserva la evasión de la Exploradora.',
      uso: 'De todas las Rastreadoras de la clasificación, una sola lleva Ofrenda de dolor.',
      fuentes: [ninja('class=Pathfinder&skills=Pain+Offering'), cc('ranger')],
      ascendencia: [[16433, 'Elige Camino de la hechicera: empiezas también en su lado del árbol y ganas 4 puntos. La casilla previa da otro.'], [46454, 'Cada pasiva de atributo puede dar 5 % de defensas. La casilla previa da el sexto punto.'], [24868, 'Nada te ralentiza.'], [40, 'El 60 % de tu evasión reduce también el daño elemental.']],
      gemas: hueste({ dos: 1 }),
      equipo: equipoHueste({ cuerpo: { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y evasión', t: 'Prácticas sostenibles convierte la evasión en defensa elemental.' } }),
      campana: campana('Los puntos de esta ruta están en el lado de la Hechicera y no se pueden comprar hasta la primera ascendencia. Gasta los que ganes cerca de tu inicio y, al ascender, recupéralos con oro.'),
      mapas: ['La más rápida de los ejércitos: nada te frena y tus esbirros te alcanzan al resucitar.'],
      jefes: ['Dos ofrendas a la vez, dolor y hueso, para encender Deseo de sacrificio.'],
      debil: ['La primera parte de la campaña es la más floja de todas.', 'Las gemas piden Inteligencia y tú empiezas con Destreza.', 'No la ha probado nadie en público. La ruta y los números son nuestros.']
    }
  }
};
