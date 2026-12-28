// Textos de la Exploradora. Las tropas, sus asistencias y cuántas caben salen de clases/exploradora.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, LEALTAD, ninja, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, PRISMA, CON_ESCUDO, COLATERAL, porNivel, subir, ACOMETIDA, ANILLO, OFRENDA_JEFES, MARAKETH } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = (s, t) => ({ t: 'Wiki de espectros de Truditoru, ' + t, u: `https://poe2spectrewiki.com/${s}/` });

// Lleva las mismas piezas que un Druida, pero con otros engarces. sets: qué se queda activado con el talismán en la mano; ullr: a quién le ahorran Espíritu las botas
const equipo = (sets, ullr) => [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Segundo set de armas', inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no da Espíritu ni niveles a tus animales. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Su daño da igual y su base también, así que elige una que pida pocos atributos. En el panel de habilidades, deja ' + sets + ' solo en el I, que es donde está el Espíritu del cetro.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Que sea de escudo de energía puro, no de evasión: es lo que multiplica el árbol cuando empiezas también por el sitio de la Hechicera.' },
  { h: 'Guantes', inv: 'Gloves1', mods: 'Guantes', es: 'Raros con +2 a cuerpo a cuerpo', t: 'Esos niveles suben a los lobos de Acometida. El resto, escudo de energía, resistencias y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos. ' + ullr + ' como espectro cuenta como no muerto; los lobos, no. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción.' },
  ANILLO(),
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Génesis con crítico', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad, probabilidad de crítico y resistencias.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' + COLATERAL },
  { ...JOYAS, t: JOYAS.t + META }
];
const RASTREADORA = [
  [16433, 'Va lo primero, y es la razón de esta guía. Elige el Camino de la hechicera: desde ese día compras también pasivas desde su inicio, que está pegado a las de esbirros. Da cuatro puntos, y los dos nodos pequeños que tiene al lado, otros dos.'],
  [46454, 'Cuesta un solo punto. Cuando el equipo ya te dé los atributos, los nodos de atributo del árbol pueden darte otra cosa: un 5 % más de escudo de energía cada uno.'],
  [24868, 'A tu velocidad no le afecta ninguna ralentización. Con un ejército que pelea solo, tu trabajo es andar. La lleva el 93 % de las Rastreadoras.'],
  [61991, 'Corriendo no pueden aturdirte del todo, y lanzar algo mientras andas casi no te frena. Lo lleva el 87 % de las que usan enjambre.']
];
RASTREADORA.splice(1, 0, [12795, 'Camino de la hechicera.']);

const SUBIR = subir('lightning-arrow-deadeye-leveling-build-guide', 'arquera');
// Los dos ejércitos suben igual, con hormigas y lobos. Lo que cambia viene desde el acto 6
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube como arquera. Flecha de rayo para los grupos. Contra uno solo, clava antes Pararrayos a su lado: cada Flecha de rayo los hace descargar. Los puntos del árbol, donde quieras cerca de tu inicio: luego los devuelves.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' Pide 21 de Inteligencia y empiezas con 7: búscala en el equipo o en tres nodos de atributo.', 14: 'Nivel 14: Aluvión. Contra jefes, úsalo justo antes de la Flecha de rayo: sale repetida.', 2: 'Antes del nivel 22, compra Amanecer envolvente: 100 de Espíritu sin nivel mínimo. Hasta ese día no los necesitas.',
  22: 'Nivel 22, primera ascendencia: Buscador de caminos, con el Camino de la hechicera. Hasta hoy no podías comprar en su zona. Devuelve tus puntos al Encapuchado, que cobra en oro, y empieza la ruta de esta guía desde el punto 1.',
  23: 'Ese día deja el arco por Timbre de trinchera y un Cetro de augurio. {dia} Talla Vincular espectro y captura un Emboscador del risco en los Alrededores del Vastiri. Captura antes de engarzar: sin animal, la gema casi no admite asistencias. En el segundo set de armas, un talismán cualquiera, y Acometida activada en los dos.',
  26: 'Nivel 26: Manada de lobos.', 34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.', 38: 'Segunda ascendencia: Sabiduría del trotamundos. De camino hay otro punto de pasivas.',
  66: 'Tercera ascendencia: Persecución implacable.', 75: 'Cuarta ascendencia, hacia el nivel 75: Asalto a la carrera.', ...pasos
});
const SALTO = 'Un salto de hombre lobo que señala a lo más duro que alcance. Lo que muere señalado deja un lobo que te sigue hasta que lo maten. No gasta Espíritu ni cuenta como compañero. Caben cuatro al principio, ocho con la gema a nivel 31 y dos más con Ejército prescindible. Las asistencias son para los lobos. Para jefes, cambia Peso por Duración prolongada II: la señal dura 10,8 segundos en lugar de 8, y pierdes {quita:acometida:Heft} del daño.';
const REPONE = 'Los lobos de Acometida que mueren no reviven: cuando te falten, salta sobre un raro. Si cae señalado, sale otro.', SEÑALA = 'Salta sobre el jefe con Acometida, vuelve a tu primer set y quédate cerca. Repite el salto cada vez que se acabe la señal.', TRUCO = 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos Clérigos y la ofrenda haces {vj:ofrenda} de daño.';
const TARDE = 'Hasta la primera ascendencia no hay ruta: subes con el arco y luego pagas por devolver los puntos.', AL_SALTAR = quien => `Mientras llevas el talismán te falta el Espíritu del cetro, así que ${quien} se van hasta que vuelves. Los lobos se quedan si Acometida está activada en los dos sets, según varios jugadores del foro oficial, antes de la 1.0. Si al volver no están, quita la gema: sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.`;
module.exports = {
  clase: {
    n: 'Exploradora', en: 'Ranger', lema: 'Dos ejércitos que corren contigo: una marabunta de hormigas y lobos, y una escolta de arqueros para los mapas. La Rastreadora empieza el árbol por dos sitios y nada la frena.',
    builds: ['exploradora-marabunta', 'exploradora-asala'],
    nucleo: {
      intro: 'Una Exploradora que quiere un ejército cuelga el arco. Lo hemos intentado con él, y más abajo está cuánto se pierde. Con cetro y mazo pelean por ella los bichos del bosque, y ella hace lo que mejor sabe: no pararse. En el acto 6 encuentra además a quien dispare por ella.',
      piezas: [
        { es: 'Buscador de caminos', en: 'Path Seeker', n: 'La primera ascendencia', papel: 'El segundo comienzo', d: 'Empiezas el árbol por tu sitio y también por el de la Hechicera. Llegas antes a las pasivas de esbirros y tienes seis puntos de más. Lo lleva el 56 % de las Rastreadoras, casi ninguna para esto.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe, y tus dos ejércitos pegan físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { t: 'lobos', papel: 'Solo La marabunta: la manada', d: 'Van delante, se llevan golpes que no te llevas tú y vuelven solos cuando caen. Además empalan, y cada mordisco de hormiga cobra parte de ese daño. Sin ellos pierdes {sin:lobos}.' },
        { es: 'Tiradores maraketh', en: 'Maraketh Marksman', n: 'En lugar de las hormigas', papel: 'La escolta de Asala, para mapas', d: 'Una arquera al mando de arqueros. Andan a tu paso, tiran desde lejos y cada flecha salta a otros dos enemigos. Con el ejército terminado, a un grupo le queda {vg:arqueros} menos de tiempo para pegarte que con las hormigas, y eso contando que ellas lleven daño colateral. A cambio, contra un jefe hacen la mitad. El árbol y el equipo no cambian: lleva engarzadas las dos gemas de Vincular espectro, la hormiga y el arquero, y activa una u otra según lo que vayas a hacer.' },
        { t: 'acometida', papel: 'La presa', d: 'Lo único que haces tú. Acometida pide un talismán, así que va en el segundo set de armas: saltas sobre lo más duro y vuelves a tu cetro. Durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %, y con este ejército llegas al tope. Contamos un 36, por lo que tardas en cambiar de arma. Y lo que muere señalado deja un lobo que te sigue sin gastar Espíritu. Al final caben diez. Sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo. Con tantos golpes electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todo el ejército hace un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tu ejército pasa del 5 al 15 %.' },
        OFRENDA_JEFES('Aquí no lo contamos, porque nuestra Exploradora va solo con animales.'),
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe. La fila de los arqueros, que son para mapas, cuenta solo lo que hacen contra un grupo.',
      columnas: [['rastreadora', 'Rastreadora'], ['tiradora', 'Tiradora']],
      textos: [
        ['Rastreadora', 'La de esta guía. Buscador de caminos es lo único de toda la clase que hace más fuerte a un ejército. No habla de esbirros: te acerca a ellos en el árbol y te da seis puntos. El Camino del guerrero, la otra opción, da los mismos puntos y el mismo ejército, pero te deja con un tercio menos de escudo de energía.'],
        ['Tiradora', 'Todo lo suyo es para tu arco: proyectiles, viento a favor y espejismos que disparan contigo. Lo más parecido a una ayuda son sus señales, que se ponen solas y dejan al enemigo con debilidad crítica. Pero eso ya lo hace tu cetro, y no se suma: el tope es diez.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', frente: 'V',
      intro: 'Con escudo de energía, y no con la evasión de siempre. Al empezar también por el sitio de la Hechicera, las pasivas de escudo te quedan al lado de las de esbirros: lo multiplican por {por:45} en campaña, por {por:65} en mapas y por {por:87} con la ruta entera. Con esa ropa aguantas {golpes} golpes corrientes que con la de evasión, y el mayor que sobrevives es {mayor}.',
      bastante: 'No hay invocadoras de esta clase con las que comparar. De las 100 Rastreadoras que acaban de llegar al nivel 90, jueguen a lo que jueguen, la mitad pasa de 1.800 de vida y de 1.100 de escudo. Con buena ropa, tú vas muy por encima.',
      orden: [
        ['Resistencias', RESISTENCIAS],
        ['Vial de deshielo', DESHIELO + SALE_DE_VIDA + NACIENTE],
        ATRAVIESAN,
        AL_CAOS,
        ['Lealtad', LEALTAD],
        ['Convalecencia', CONVALECENCIA + 'A nivel 4 solo pide 21 de Inteligencia. {gema}'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA]
      ],
      no: 'Prácticas sostenibles, la pasiva que convierte tu evasión en defensa contra los elementos, se queda fuera. También lo hemos calculado así, con un árbol de evasión, y aguanta bastante menos.'
    },
    fuera: {
      intro: 'La Exploradora tiene invocaciones suyas, casi todas con arco, y también las calculamos. Se quedan fuera, y por qué. Acometida y los anillos les vendrían igual de bien a todas. Comparadas con La marabunta:',
      lista: [
        ['Periferia y sus enjambres azmerianos', 'Lo más suyo que puede invocar. Este arco saca un enjambre cuando matas a un enemigo quemado, helado o electrocutado. Con los guantes Atadura solemne cuentan también las muertes de tus esbirros, y como el enjambre quema, hiela y electrocuta por su cuenta, la cadena se alimenta sola. Así la usa <a href="https://guides-factory.com/guides/poe2-disciple-of-varashta-fairy-build">una guía de Hechicera</a>. Pero sin cetro ni mazo pierdes seis niveles de esbirros y más de un 40 % del Espíritu: hace entre un cuarto y un tercio.'],
        ['Granizo de viuda y Lluvia de espinas', 'Un carcaj con un 40 a 60 % de eficiencia de reserva para tus esbirros, y un arco que triplica lo que da el carcaj. Con el mismo Espíritu caben dos veces y media más. Falla por lo mismo, los niveles: hacen algo menos de la mitad. El carcaj lo llevan 21 personajes, casi dos tercios de ellos Rastreadoras de veneno que gastan a sus esbirros caídos como flechas. Es una arquera, no un ejército.'],
        ['Tiradora ilusoria e Ilusión proyectada', 'Un doble que dispara tus flechas unos segundos. No es un esbirro: pega lo que pegues tú, y solo sale si disparas o ruedas.'],
        ['La montura de rhoa', 'Reserva 100 de Espíritu y solo se monta con un arco o una lanza. Va bien a quien dispara montada. Suelta, pega poco.'],
        ['Bestias domadas', 'Los lobos y un saqueador domado con Aura de celeridad, con Relación de confianza: un 15 % menos. Los jefes, que son las bestias que más pegan, solo los doma la <a href="cazadora.html">Cazadora</a>, que empieza el árbol en el mismo sitio. Si lo que quieres son bestias grandes, es tu clase.'],
        ['Arqueras cultistas', 'Las de Villafrey, en el acto 1. Fueron nuestra opción para mapas hasta que medimos las criaturas del acto 6: a un grupo tardan en tumbarlo cerca de un tercio más que los Tiradores maraketh.'],
        ['Avispas', 'Contamos con que vuelan y no se estorban alrededor de un jefe. Aun así, un 27 % menos.']
      ]
    }
  },
  builds: {
    'exploradora-marabunta': {
      nombre: 'La marabunta', asc: 'Ranger3', tipo: 'animales', prueba: 'propia', tropa: 'Hormigas picadoras', para: 'Quieres correr por los mapas sin que nada te frene, con el suelo lleno de hormigas detrás.',
      resumen: '{uds:picadora} hormigas gigantes, una manada de lobos y un enjambre por encima. Muerden cada 0,69 segundos: de los animales que se pueden capturar, ninguno ataca más deprisa. Contra un jefe das un salto, lo señalas y te apartas.',
      uso: 'En la clasificación hay 2.165 Rastreadoras, y solo tres llevan la Manada de lobos. El ejército es primo de El hormiguero del Druida, que pega más. Lo que da esta clase son piernas y un árbol con dos comienzos.',
      fuentes: [ninja('class=Pathfinder', 'Rastreadoras'), DB('Path_Seeker', 'Buscador de caminos'), WIKI('serrated-vermin-details', 'la hormiga del acto 6'), WIKI('nettle-ant-details', 'la hormiga del acto 3'), DB('Malice', 'Malicia'), ...ACOMETIDA, SUBIR],
      ascendencia: RASTREADORA, extras: [MALICIA], notas: { acometida: SALTO, picadora: 'Hay dos que en español se llaman igual, Hormiga picadora. La buena sale en el Nexo de pesadilla, en el acto 6: cada mordisco pega un 43 % más que el de la del acto 3. Un espectro sube con su gema: no hace falta volver a capturarlo.' },
      equipo: equipo('Acometida, el enjambre y la Manada de lobos activadas en los dos sets, y las hormigas', 'Un animal capturado'),
      campana: campana({ 64: 'Acto 6: cambia la hormiga por la del Nexo de pesadilla.' }),
      mapas: ['Anda. Ellas van solas: según la wiki de espectros corren bastante y se cuelan un poco entre los enemigos.', REPONE, 'Si solo vas a hacer mapas, La escolta de Asala es este mismo personaje con otra gema: a un grupo le queda {vg:arqueros} menos de tiempo para pegarte.'],
      jefes: [SEÑALA, TRUCO],
      debil: ['Contra jefes hace menos de la mitad que los mejores.', TARDE, 'Son muchas y pequeñas. Un golpe grande de un jefe se lleva a varias, y tardan unos segundos en volver.', AL_SALTAR('las hormigas')]
    },
    'exploradora-asala': {
      nombre: 'La escolta de Asala', asc: 'Ranger3', paraMapas: 1, tipo: 'espectros', prueba: 'propia', tropa: 'Tiradores maraketh', para: 'Haces un mapa detrás de otro y quieres que los grupos caigan antes de llegar a ti.',
      conPoco: 'Con esta bolsa, sigue con las hormigas de La marabunta: caben tan pocos arqueros que los grupos no caen antes.',
      resumen: 'Una arquera al mando de arqueros. {uds:maraketh} Tiradores maraketh andan a tu paso y tiran desde lejos: cada flecha salta a otros dos enemigos, y cada ocho segundos una deja tres tornados donde cae. Por delante van un enjambre y los lobos de Acometida.',
      uso: MARAKETH.uso + ' El resto del ejército es cosa nuestra.',
      fuentes: [ninja('class=Pathfinder', 'Rastreadoras'), DB('Path_Seeker', 'Buscador de caminos'), ...MARAKETH.fuentes, WIKI('nettle-ant-details', 'la hormiga del acto 3'), DB('Malice', 'Malicia'), ...ACOMETIDA, SUBIR],
      ascendencia: RASTREADORA, extras: [MALICIA], notas: { acometida: SALTO, maraketh: MARAKETH.captura },
      antes: { lobos: 'La manada te acompaña hasta que te cambies a los arqueros. Después, actívala solo cuando lleves las hormigas a un jefe.', hormiga: 'Tu tropa desde el acto 3 hasta los primeros mapas. Guarda su gema: contra un jefe hace el doble que los arqueros. Al llegar al Nexo de pesadilla, cambia de criatura, porque la Hormiga picadora de allí pega un 43 % más.' },
      equipo: equipo('Acometida y el enjambre activados en los dos sets, y los arqueros', 'Un soldado capturado'),
      campana: campana({ 61: 'Acto 6: captura un Tirador maraketh en El sueño de Asala, con otra gema de Vincular espectro, y guárdala. De momento, tu ejército siguen siendo las hormigas.', 65: 'En mapas, cuando lleves el equipo de esa etapa, guarda las hormigas y la Manada de lobos y activa a los arqueros. Hasta ese día no compensa: con menos arqueros, los grupos no caen antes.' }),
      mapas: ['Anda hacia los grupos. Ellos tiran desde lejos, y el enjambre se ocupa de lo que llegue hasta ti.', REPONE],
      jefes: ['Cambia de gema antes de entrar: con la Hormiga picadora del Nexo de pesadilla y la Manada de lobos haces {vj:hormigas} de daño. Es el ejército de La marabunta.', SEÑALA, TRUCO],
      debil: ['Contra un jefe se queda corta: menos de una cuarta parte que los mejores. Lo suyo son los grupos.', TARDE, 'No es para empezar los mapas. Hasta que llevas el equipo de esa etapa, subes y juegas con las hormigas y los lobos.', MARAKETH.salta('casi el doble'), AL_SALTAR('los arqueros')]
    }
  }
};
