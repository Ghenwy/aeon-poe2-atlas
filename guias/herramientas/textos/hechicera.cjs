// Textos de la Hechicera. Las tropas, sus asistencias y cuántas caben salen de clases/hechicera.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, ninja, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, AGARRE, PRISMA, CON_ESCUDO , COLATERAL, porNivel, SEÑAL_JEFES } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = (s, t) => ({ t: 'Wiki de espectros de Truditoru, ' + t, u: `https://poe2spectrewiki.com/${s}/` });
const DE_KELARI = ninja('class=Disciple+of+Varashta&skills=Kelari%27s+Brutality', 'Discípulas que mandan a Kelari', '26-12-2026'), MAXROLL = { t: 'Maxroll, esbirros con Discípula de Varashta', u: 'https://maxroll.gg/poe2/build-guides/disciple-of-varashta-minion-build-guide' };

const NOTA = {
  kelari: 'Tu golpe contra jefes. Explota donde apuntes y deja un clon de arena que dura 4 segundos. Si vuelves a usarlo antes de que se deshaga, el clon explota también, y cada vez seguida todo pega un 50 % más, hasta el 300 %. Guarda tres usos: gástalos seguidos y, después, uno cada vez que vuelva. Con Comando II y las pasivas de recuperación la cadena no se corta. Control de Kurgal es de linaje: solo cabe uno en todo el personaje, pide nivel 65 y costaba {cuesta:Kurgal\'s Leash} el {hoy}.'
};
// Lo que también lanza ella. Los genios no son gemas que se tallen: vienen con su pasiva, y cada orden lleva sus propias asistencias
const GENIOS = [
  { g: 'Kelari, the Tainted Sands', n: 'Lo da la ascendencia, sin Espíritu', aux: ['Bidding II', 'Brutality II', 'Supercritical', 'Heft'], nota: 'Viene con su primera orden, Brutalidad: cuchillos que se clavan en el suelo y estallan. Guarda dos usos. Pega bastante menos que Engaño, así que es para los huecos.' },
  { g: 'Navira, the Last Mirage', n: 'La da la ascendencia, sin Espíritu', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Trae su Abrazo, la burbuja. Vuelve a los 15 segundos. Las dos asistencias son las que lleva casi todo el mundo: más sitio dentro y más tiempo.' },
  { g: "Kelari's Malediction", n: 'La da la ascendencia, sin Espíritu', aux: ['Brutality II', 'Heft', 'Minion Mastery'], nota: 'Saca dos escarabajos de cada cadáver que tengas cerca. Te siguen hasta que los mandas a explotar, así que guárdalos para el siguiente raro. No los contamos en nuestras cifras.' }
];
const DESESPERACION = { g: 'Despair', n: 'Sin Espíritu', aux: ['Heightened Curse', 'Magnified Area II', 'Efficiency II'], nota: 'El Anillo del agarre eterno y el árbol dan a tu ejército daño de caos, y Control de Kurgal se lo da a Kelari. Esta maldición quita un 49 % de resistencia a nivel 20. Úsala solo contra lo duro, y antes que las órdenes.' };

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '26-12-2026', poblacion: 124038 };
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ' El 63 % de las que mandan a Kelari lleva ahí un foco, por el escudo de energía. Con uno raro tu ejército hace un {foco} % menos.' + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, que también sube el de los genios, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Es la pieza con más escudo de energía, y con Rituales sagrados el escudo también te sirve de armadura.' },
  { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Resistencias, y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', alt: ['Beetlebite'], engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50. Picada de escarabajo pega menos, pero saca escarabajos sola.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción. Casi la mitad de las que mandan a Kelari ha elegido la misma.' },
  { h: 'Anillo', inv: 'Ring1', u: 'Evergrasping Ring', es: 'Anillo del agarre eterno', t: 'Tus aliados ganan de 15 a 25 % del daño como caos. Los enemigos cercanos también ganan un poco: quítalo si te matan.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];

const DISCIPULA = [
  [13289, 'Va lo primero. Trae a Kelari, que no gasta Espíritu y al que nada puede herir.'],
  [23265, 'Su segunda orden y la que hace el daño. Cógela el mismo día.'],
  [46091, 'Tu escudo de energía es tu vida, y con esto empieza a recargarse antes. La lleva el 97 % de las que mandan a Kelari.'],
  [56857, 'Más de la mitad de tu escudo te sirve además de armadura.'],
  [32705, 'Un solo punto por la burbuja. Vale la pena.'],
  [36109, 'El último punto. Los escarabajos se juntan solos mientras andas, y una orden los manda a explotar todos a la vez.']
];
const SUBIR = { t: 'All Things How, subir de Hechicera en la 1.0', u: 'https://allthings.how/path-of-exile-2-sorceress-leveling-build/' };
// Pasos de la campaña por nivel. Las claves enteras de un objeto salen ya ordenadas
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube con tus hechizos. Levanta un Muro de fuego y lanza Chispa a través: cada una se lleva fuego. Bomba de escarcha, contra lo que aguante más: le baja las resistencias. Los puntos del árbol ya van en esta ruta: el primero que ayuda a tus esbirros es el {primera}.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' También te da los 30 de Espíritu que hacen falta.', 14: 'Nivel 14: Orbe de tormentas, siempre puesto contra jefes, y Arco eléctrico, que pega más fuerte con lo que deja el orbe al acabarse.',
  22: 'Nivel 22, primera ascendencia: Barya de Kelari y Engaño de Kelari. Ese día deja los hechizos y ponte Timbre de trinchera, un Cetro de augurio y Amanecer envolvente. {dia} No te pongas antes Amanecer: la Inteligencia deja de darte maná.',
  38: 'Segunda ascendencia: La cuarta enseñanza.', 66: 'Tercera ascendencia: Rituales sagrados.', 75: 'Cuarta ascendencia, hacia el nivel 75: Barya de Navira y Maldición de Kelari.', ...pasos
});
const TALLA = 'Talla Vincular espectro y captura un Emboscador del risco en los Alrededores del Vastiri. Captura antes de engarzar: sin animal, la gema casi no admite asistencias.', SUBE = 'Un espectro sube con su gema: no hace falta volver a capturarlo.';
const RARO = 'Cuando salga un raro, gasta los tres usos de Engaño seguidos y, si ya tienes la Maldición, manda también los escarabajos.';
const CADENA = 'Desesperación, y Engaño tres veces seguidas. Después, uno cada vez que vuelva: si dejas que el clon se deshaga, la cuenta empieza de cero. Brutalidad, en los huecos.', BURBUJA = 'Abrazo de Navira cuando vaya a doler. La burbuja solo se queda con lo que viene de fuera: si el jefe entra contigo, no sirve.', TRUCO = 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos esqueletos a los que clavar la ofrenda haces {vj:ofrenda} de daño.';
const SIN_PROBAR = 'Sin probar en partida. El daño base de los espectros sí coincide con medidas del juego; el de Kelari sale solo de los datos. Ver el método.', MANOS = 'Más de la cuarta parte del daño contra jefes sale de tus órdenes. Si te olvidas de Kelari, se nota.';
const CAOS = 'El caos es lo que peor lleva un escudo de energía. El 88 % de las que mandan a Kelari coge Inoculación al caos, que te deja con 1 de vida y te hace inmune. Nuestra ruta no pasa por ella: queda a 8 puntos desde el punto 14. Si los sacas de los ocho últimos, pierdes alrededor de un 6 % del daño.';

module.exports = {
  NOTA,
  clase: {
    n: 'Hechicera', en: 'Sorceress', lema: 'Un genio de arena que explota donde tú digas, y un ejército de insectos o de sangre que pelea solo. Comparten árbol: cambias de ejército cambiando una gema.',
    builds: ['hechicera-plaga', 'hechicera-arena'],
    nucleo: {
      intro: 'Varashta presta tres genios a sus discípulas. No gastan Espíritu y nada puede herirlos, pero no hacen nada hasta que se lo mandas. Así que el trabajo se reparte: el ejército limpia el mapa mientras andas, y Kelari se guarda para lo que merece una orden.',
      piezas: [
        { t: 'kelari', papel: 'El genio', d: 'Explota donde apuntes y deja un clon de arena. Si repites antes de que se deshaga, explota también el clon, y cada vez seguida todo pega más, hasta cuatro veces lo del primero. Contra un jefe, más de la cuarta parte del daño sale de aquí. Sin él pierdes {sin:kelari}. Andando no lo contamos.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe, y todo tu ejército pega físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { g: 'Navira, the Last Mirage', papel: 'La burbuja', d: 'Una cúpula que se queda con el 70 % del daño que te lanzan desde fuera. Aguanta 60 por cada 100 de tu maná máximo. Con Amanecer envolvente tienes poco maná, así que aguanta poco. Cuesta un solo punto.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tu ejército pasa del 5 al 15 %, y Kelari, del 15 al 25 %.' },
        { es: 'Convalecencia', en: 'Convalescence', n: 'Opcional, 30 de Espíritu', papel: 'La segunda vida', d: 'Pone tu escudo de energía a recargarse cuando quieras, y los golpes no lo paran hasta que se llena. La llevan tres de cada cuatro de las que mandan a Kelari. En Arena y sangre cabe sin quitar ningún elemental; en La plaga te cuesta dos hormigas. Si te matan, es lo primero que tienes que añadir.' },
        { es: 'Manada de lobos', en: 'Wolf Pack', n: 'Opcional', papel: 'Más cuerpos', d: 'La lleva el 61 % de las que mandan a Kelari. Haces {va:lobos} andando y {vj:lobos} contra jefes, y los lobos se llevan golpes que no te llevas tú. No la contamos porque es el camino del Druida. Tú decides.' },
        { es: 'Picada de escarabajo', en: 'Beetlebite', n: 'Opcional, unas botas', papel: 'El combo que se alimenta solo', d: 'Cada dos segundos sale un escarabajo, corre hacia el enemigo y explota. Cada cadáver da dos más: ellos matan, salen otros, y vuelta a empezar sin que pulses nada. A cambio te quitas los Huesos de Ullr, que dan mucha reserva. Haces {va:botas} andando, o {va:cebadas} si nunca faltan cadáveres. Donde menos se nota es en campaña, y costaban {cuesta:Beetlebite} el {hoy}.' },
        { es: 'Dos guerreros y Ofrenda de dolor', en: 'Pain Offering', n: 'Opcional, menos de 30 de Espíritu', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Con dos Guerreros esqueleto tallados haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando. Aquí no lo contamos, porque nuestra Hechicera va sin esqueletos. Tú decides.' },
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran. A Kelari no le da nada: lanza hechizos.'),
        SEÑAL_JEFES('Gasta un hueco de gema de los que te sobran.')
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
        ['Fuera el anillo', AGARRE + '{anillo}'],
        ['Convalecencia', CONVALECENCIA + '{gema} La lleva el 75 % de las Discípulas con enjambre.'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA + ' Un foco raro da bastante más escudo, pero cuesta {foco} del daño.']
      ],
      no: 'Inoculación al caos la lleva el 93 %, a {lejos:56349} puntos de la ruta. Te hace inmune al caos y te deja con 1 de vida, así que es para cuando el escudo ya sea casi todo lo que tienes. Antes devuelve Defensor pesado: con 1 de vida, el 5 % que deja pasar te mataría.'
    },
    fuera: {
      intro: 'La Hechicera puede invocar más cosas, y varias las juega la gente. Se quedan fuera, y por qué. Los porcentajes comparan con La plaga, con el mismo árbol y el mismo equipo.',
      lista: [
        ['Guardias vaal', 'El número más alto de la clase: un 20 % más que La plaga. Se quedan fuera porque ya son el ejército de la <a href="bruja.html#bruja-tormenta">Bruja</a>. Si solo buscas daño, captúralas y sigue esta misma ruta: es cambiar una gema.'],
        ['Los monstruos de Keth', 'El desierto de Varashta. Las Serpientes del clan y los Escarabajos adornados hacen poco más de la mitad; los Chamanes serpiente, dos tercios. Las serpientes sí sirven en el acto 2, mientras llegan los elementales.'],
        ['Los otros dos genios, para pegar', 'La orden más fuerte de Navira, Fractura, revienta suelo helado, y ese suelo casi siempre lo tienes que poner tú con hechizos de hielo. Las de Ruzhan pegan menos, y las grandes tardan entre 7 y 12 segundos en volver. Por los mismos puntos, ninguna llega a la mitad de lo que hace Engaño. Y con los tres a la vez dejas de andar para atender botones.'],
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
      fuentes: [DE_KELARI, MAXROLL, DB('Kelaris_Deception', 'Engaño de Kelari'), DB('Beetle_Swarm', 'Enjambre de escarabajos'), WIKI('serrated-vermin-details', 'la hormiga del acto 6'), WIKI('nettle-ant-details', 'la hormiga del acto 3'), SUBIR],
      contado: CONTADO, ascendencia: DISCIPULA, extras: [MALICIA, ...GENIOS, DESESPERACION], notas: { picadora: 'Hay dos que en español se llaman igual, Hormiga picadora. La buena sale en el Nexo de pesadilla, en el acto 6: cada mordisco pega un 43 % más que el de la del acto 3. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 23: TALLA, 34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.', 64: 'Acto 6: cambia la hormiga por la del Nexo de pesadilla.' }),
      mapas: ['Anda. Las hormigas van solas, y el enjambre sale de ti cuando te acercas.', RARO],
      jefes: [CADENA, BURBUJA, TRUCO],
      debil: [SIN_PROBAR, MANOS, CAOS, 'Las hormigas son muchas y pequeñas. Un golpe grande de un jefe se lleva a varias, y tardan unos segundos en volver.']
    },
    'hechicera-arena': {
      nombre: 'Arena y sangre', asc: 'Sorceress3', tipo: 'espectros', prueba: 'propia', tropa: 'Elementales de sangre', para: 'Prefieres pocos y grandes, que aguanten delante de un jefe mientras Kelari lo revienta.',
      resumen: '{uds:sangre} elementales de sangre, cada uno con más del triple de vida que una hormiga, y un enjambre por encima. La arena la pone Kelari.',
      uso: 'De las 206 Discípulas que mandan a Kelari, el 92 % lleva también su Engaño y el 85 %, un Enjambre voraz. Los elementales son cosa nuestra: hacen casi el mismo daño que las hormigas de La plaga, y cada uno aguanta más del triple.',
      fuentes: [DE_KELARI, MAXROLL, DB('Kelaris_Deception', 'Engaño de Kelari'), WIKI('blood-elemental-details', 'cómo se saca el Elemental de sangre'), DB('Blood_Priestess', 'Sacerdotisa de sangre'), SUBIR],
      contado: CONTADO, ascendencia: DISCIPULA, extras: [MALICIA, ...GENIOS, DESESPERACION], notas: { sangre: 'No anda suelto: hay que sacarlo. En Aggorat, en el pasado del acto 3, lleva un Goliat vaal hasta una Sacerdotisa de sangre y espera a que lo apuñale. Lo que sale es el elemental: mátalo y captúralo. Lo cuenta la wiki de espectros. Pega un golpe grande cada segundo y medio, y por eso empala él. ' + SUBE },
      equipo: EQUIPO,
      campana: campana({ 23: TALLA, 24: 'En Keth, también en el acto 2, cambia el Emboscador por una Serpiente del clan. Cuesta más del doble, pero aguanta mucho mejor.', 44: 'Final del acto 3: el Elemental de sangre, en Aggorat, al otro lado del portal del tiempo. En la ficha de su gema está cómo sacarlo. Pásale todo el Espíritu. Hazlo al pasar: cuando derrotes a Doryani, el portal se apaga.' }),
      mapas: ['Anda. El enjambre sale de ti cuando te acercas, y los elementales se encargan de lo que aguanta.', RARO],
      jefes: [CADENA, BURBUJA, TRUCO],
      debil: [SIN_PROBAR, MANOS, CAOS, 'Capturar el elemental lleva su rato, y hasta el final del acto 3 no lo tienes.']
    }
  }
};
