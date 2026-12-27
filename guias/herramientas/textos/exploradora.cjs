// Textos de la Exploradora. Las tropas, sus asistencias y cuántas caben salen de clases/exploradora.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, LEALTAD, ninja, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, AL_CAOS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, PRISMA, CON_ESCUDO, COLATERAL, porNivel, subir, ACOMETIDA } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), WIKI = (s, t) => ({ t: 'Wiki de espectros de Truditoru, ' + t, u: `https://poe2spectrewiki.com/${s}/` });

// Lleva las mismas piezas que un Druida, pero con otros engarces
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Segundo set de armas', inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no da Espíritu ni niveles a tus animales. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Su daño da igual y su base también, así que elige una que pida pocos atributos. En el panel de habilidades, deja Acometida, el enjambre y la Manada de lobos activadas en los dos sets, y las hormigas solo en el I, que es donde está el Espíritu del cetro.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Que sea de escudo de energía puro, no de evasión: es lo que multiplica el árbol cuando empiezas también por el sitio de la Hechicera.' },
  { h: 'Guantes', inv: 'Gloves1', mods: 'Guantes', es: 'Raros con +2 a cuerpo a cuerpo', t: 'Esos niveles suben a los lobos de Acometida. El resto, escudo de energía, resistencias y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos. Una hormiga capturada como espectro cuenta como no muerta; los lobos, no. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción.' },
  { h: 'Anillo', inv: 'Ring1', es: 'Raro del Génesis con crítico', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad y probabilidad de crítico. Hasta que salga, el Anillo del agarre eterno: cuesta poco y tus aliados ganan de 15 a 25 % del daño como caos, pero los enemigos cercanos también ganan un poco. Si te quedas con él, haces {va:agarre} andando y {vj:agarre} contra jefes.' },
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Génesis con daño crítico', base: ['Signet Wombgift'], t: 'Daño de esbirros, velocidad y daño crítico. Malicia ya les da la puntería, así que cada crítico cuenta.' },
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
module.exports = {
  clase: {
    n: 'Exploradora', en: 'Ranger', lema: 'Una marabunta que corre contigo: hormigas, lobos y un enjambre. La Rastreadora empieza el árbol por dos sitios y nada la frena.',
    builds: ['exploradora-marabunta'],
    nucleo: {
      intro: 'Una Exploradora que quiere un ejército cuelga el arco. Lo hemos intentado con él, y más abajo está cuánto se pierde. Con cetro y mazo pelean por ella los bichos del bosque, y ella hace lo que mejor sabe: no pararse.',
      piezas: [
        { es: 'Buscador de caminos', en: 'Path Seeker', n: 'La primera ascendencia', papel: 'El segundo comienzo', d: 'Empiezas el árbol por tu sitio y también por el de la Hechicera. Llegas antes a las pasivas de esbirros y tienes seis puntos de más. Lo lleva el 56 % de las Rastreadoras, casi ninguna para esto.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo.' + PICA + ' Con la armadura rota, el enemigo recibe un 25 % más de daño físico de cada golpe, y tus animales pegan físico. Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { t: 'lobos', papel: 'La manada', d: 'Van delante, se llevan golpes que no te llevas tú y vuelven solos cuando caen. Además empalan, y cada mordisco de hormiga cobra parte de ese daño. Sin ellos pierdes {sin:lobos}.' },
        { t: 'acometida', papel: 'La presa', d: 'Lo único que haces tú. Acometida pide un talismán, así que va en el segundo set de armas: saltas sobre lo más duro y vuelves a tu cetro. Durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %, y con este ejército llegas al tope. Contamos un 36, por lo que tardas en cambiar de arma. Y lo que muere señalado deja un lobo que te sigue sin gastar Espíritu. Al final caben diez. Sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tus animales ganan un 10 % de su daño físico como rayo. Con tantos golpes electrocutan solos: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todo el ejército hace un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus animales pasan del 5 al 15 %.' },
        { es: 'Arqueras cultistas', en: 'Cultist Archer', n: 'En lugar de las hormigas', papel: 'La partida, para mapas', d: 'Una arquera al mando de arqueras. Tiran desde lejos, un disparo de cada cuatro atraviesa a todo el grupo y el resto lo hace con Perforar III; cada siete segundos y medio sueltan además una Lluvia tóxica. Con el ejército terminado, a un grupo le queda {vg:arqueras} menos de tiempo para pegarte, y eso contando que tus hormigas lleven daño colateral. A cambio haces {va:arqueras} andando y {vj:arqueras} contra jefes. El árbol y el equipo no cambian: captura una en Freythorn, en el acto 1, con otra gema de Vincular espectro, y elige según lo que vayas a hacer. Cuestan 48 de Espíritu cada una. Sus asistencias: Frenesí voraz II, Perforar III, Brutalidad II, Ataques rápidos II y Proyectiles pesados II. La wiki de espectros las tiene entre sus diez mejores, y Path of Building, entre los que recomienda.' },
        { es: 'Dos guerreros y Ofrenda de dolor', en: 'Pain Offering', n: 'Opcional, menos de 30 de Espíritu', papel: 'El truco para jefes', d: 'La ofrenda se clava en un esqueleto, y tú no llevas. Con dos Guerreros esqueleto tallados haces {vj:ofrenda} de daño contra jefes y {va:ofrenda} andando. Aquí no lo contamos, porque nuestra Exploradora va solo con animales. Tú decides.' },
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe.',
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
        ['Avispas', 'Contamos con que vuelan y no se estorban alrededor de un jefe. Aun así, un 27 % menos.']
      ]
    }
  },
  builds: {
    'exploradora-marabunta': {
      nombre: 'La marabunta', asc: 'Ranger3', tipo: 'animales', prueba: 'propia', tropa: 'Hormigas picadoras', para: 'Quieres correr por los mapas sin que nada te frene, con el suelo lleno de hormigas detrás.',
      resumen: '{uds:picadora} hormigas gigantes, una manada de lobos y un enjambre por encima. Muerden cada 0,69 segundos: de los animales que se pueden capturar, ninguno ataca más deprisa. Contra un jefe das un salto, lo señalas y te apartas.',
      uso: 'En la clasificación hay 2.165 Rastreadoras, y solo tres llevan la Manada de lobos. El ejército es primo de El hormiguero del Druida, que pega más. Lo que da esta clase son piernas y un árbol con dos comienzos.',
      fuentes: [ninja('class=Pathfinder', 'Rastreadoras'), DB('Path_Seeker', 'Buscador de caminos'), WIKI('serrated-vermin-details', 'la hormiga del acto 6'), WIKI('nettle-ant-details', 'la hormiga del acto 3'), DB('Malice', 'Malicia'), ...ACOMETIDA, WIKI('cultist-archer-details', 'la Arquera cultista'), DB('Cultist_Archer', 'ficha de la Arquera cultista'), SUBIR],
      ascendencia: RASTREADORA, extras: [MALICIA], notas: { acometida: 'Un salto de hombre lobo que señala a lo más duro que alcance. Lo que muere señalado deja un lobo que te sigue hasta que lo maten. No gasta Espíritu ni cuenta como compañero. Caben cuatro al principio, ocho con la gema a nivel 31 y dos más con Ejército prescindible. Las asistencias son para los lobos. Para jefes, cambia Peso por Duración prolongada II: la señal dura 10,8 segundos en lugar de 8, y pierdes {quita:acometida:Heft} del daño.', picadora: 'Hay dos que en español se llaman igual, Hormiga picadora. La buena sale en el Nexo de pesadilla, en el acto 6: cada mordisco pega un 43 % más que el de la del acto 3. Un espectro sube con su gema: no hace falta volver a capturarlo.' },
      equipo: EQUIPO,
      campana: porNivel({
        1: 'Niveles 1 a 21: sube como arquera. Flecha de rayo para los grupos. Contra uno solo, clava antes Pararrayos a su lado: cada Flecha de rayo los hace descargar. Los puntos del árbol, donde quieras cerca de tu inicio: luego los devuelves.', 10: 'Nivel 10: Enjambre voraz. ' + REY + ' Pide 21 de Inteligencia y empiezas con 7: búscala en el equipo o en tres nodos de atributo.', 14: 'Nivel 14: Aluvión. Contra jefes, úsalo justo antes de la Flecha de rayo: sale repetida.', 2: 'Antes del nivel 22, compra Amanecer envolvente: 100 de Espíritu sin nivel mínimo. Hasta ese día no los necesitas.',
        22: 'Nivel 22, primera ascendencia: Buscador de caminos, con el Camino de la hechicera. Hasta hoy no podías comprar en su zona. Devuelve tus puntos al Encapuchado, que cobra en oro, y empieza la ruta de esta guía desde el punto 1.',
        23: 'Ese día deja el arco por Timbre de trinchera y un Cetro de augurio. {dia} Talla Vincular espectro y captura un Emboscador del risco en los Alrededores del Vastiri. Captura antes de engarzar: sin animal, la gema casi no admite asistencias. En el segundo set de armas, un talismán cualquiera, y Acometida activada en los dos.',
        26: 'Nivel 26: Manada de lobos.', 34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.', 38: 'Segunda ascendencia: Sabiduría del trotamundos. De camino hay otro punto de pasivas.',
        64: 'Acto 6: cambia la hormiga por la del Nexo de pesadilla.', 66: 'Tercera ascendencia: Persecución implacable.', 75: 'Cuarta ascendencia, hacia el nivel 75: Asalto a la carrera.'
      }),
      mapas: ['Anda. Ellas van solas: según la wiki de espectros corren bastante y se cuelan un poco entre los enemigos.', 'Los lobos de Acometida que mueren no reviven: cuando te falten, salta sobre un raro. Si cae señalado, sale otro.', 'Si solo vas a hacer mapas, mira arriba «La partida, para mapas»: con arqueras en el sitio de las hormigas, los grupos caen antes.'],
      jefes: ['Salta sobre el jefe con Acometida, vuelve a tu primer set y quédate cerca. Repite el salto cada vez que se acabe la señal.', 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos esqueletos a los que clavar la ofrenda haces {vj:ofrenda} de daño.'],
      debil: ['Contra jefes hace menos de la mitad que los mejores.', 'Hasta la primera ascendencia no hay ruta: subes con el arco y luego pagas por devolver los puntos.', 'Son muchas y pequeñas. Un golpe grande de un jefe se lleva a varias, y tardan unos segundos en volver.', 'Mientras llevas el talismán te falta el Espíritu del cetro, así que las hormigas se van hasta que vuelves. Los lobos se quedan si Acometida está activada en los dos sets, según varios jugadores del foro oficial, antes de la 1.0. Si al volver no están, quita la gema: sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.']
    }
  }
};
