// Textos del Monje. Las tropas, sus asistencias y cuántas caben salen de clases/monje.cjs: aquí solo va lo que se cuenta de ellas.
// Las cifras entre llaves se rellenan con el cálculo: ver rellena() en genera-web.cjs
const { REY, PICA, ROMIRA, ninja, video, JOYAS, META, AMANECER, TIMBRE, MALICIA, AUGURIO, ESTANDARTE_JEFES, RUNA, ULTIMA, RESISTENCIAS, DESHIELO, NACIENTE, ATRAVIESAN, SALE_DE_VIDA, CONVALECENCIA, PRISMA, CON_ESCUDO, porNivel, DELIBERA, HYRRI, ACOMETIDA, MARAKETH, ANILLO, OFRENDA_JEFES } = require('./comun.cjs');
const DB = (u, t) => ({ t: 'poe2db, ' + t, u: 'https://poe2db.tw/us/' + u }), GRANADERO = { t: 'Wiki de espectros de Truditoru, la Guardia vaal de las granadas', u: 'https://poe2spectrewiki.com/vaal-guard-grenade-details/' }, LUGO = video('2nUD-2rnrX8', 'LugoHQ, Guardia vaal de principio a fin');
const MAXROLL = { t: 'Maxroll, ejército de esbirros con Acólito de Chayula', u: 'https://maxroll.gg/poe2/build-guides/minion-army-acolyte-of-chayula-build-guide' }, SUBIR = { t: 'PoE Vault, subir de Acólito con esbirros', u: 'https://www.poe-vault.com/poe2/monk/acolyte-of-chayula/chaos-minion-leveling-build' };
const ACOLITOS = ninja('class=Acolyte+of+Chayula&allskills=Selfless+Remnants&spiritgems=Ravenous+Swarm', 'Acólitos que reparten sus llamas', '27-12-2026');

const NOTA = {
  protector: 'Pelea con las habilidades de bastón que le engarces, y cada una distinta le sube el daño un 20 %. Las dos primeras son esas: Rayo atronador pega de cerca y Ola de tormenta llega a 8 metros. Déjalas a nivel 10, que piden 37 de Destreza: a nivel 20 pedirían 86, y tu ejército solo ganaría un 2 %. Lealtad no es para él, es para ti: se queda con un 10 % de cada golpe que te den. Desde el nivel 65, Compensación de Romira hace lo mismo y te devuelve en vida el doble de lo que se queda. La mitad de la gente le pone Asalto giratorio y Campana de tempestad: dan muchos golpes seguidos, y como los datos no dicen cuántos, no podemos compararlos.'
};
// Las llamas salen de la ascendencia. baja: con la Máscara hueca, en los tres primeros actos. alta: Potencia hace el papel de Resonancia hasta el nivel 55
const LLAMAS = { g: 'Into the Breach', grupo: 'nucleo', n: 'La da la ascendencia, sin Espíritu', aux: ['Selfless Remnants', 'Harmonic Remnants II', 'Abundant Remnants II', 'Remnant Resonance'], baja: ['Harmonic Remnants II', 'Remnant Potency', 'Abundant Remnants I'], alta: ['Selfless Remnants', 'Harmonic Remnants II', 'Abundant Remnants II', 'Remnant Resonance', 'Remnant Potency'],
  nota: 'Enciéndela y no la apagues. Cada segundo y pico sale una llama a tu alrededor, a menos de 9 metros, y espera 25 segundos en el suelo. La que recoges da un 7 % del daño como caos durante 8 segundos, y caben diez a la vez. Con todo lo que las sube aquí, cada una da un {llama} %. Contamos que recoges tres de cada cuatro y que mantienes unas {llamas}. Resonancia retrasa su efecto 5 segundos: mientras no pares de recoger, ni lo notas. Hasta el nivel 55, en lugar de Remanentes altruistas, la Máscara hueca.' };
const DESESPERACION = { g: 'Despair', n: 'Sin Espíritu', aux: ['Heightened Curse', 'Magnified Area II', 'Efficiency II'], nota: 'Más de la mitad del daño de tu ejército es de caos, y esta maldición quita un 49 % de resistencia a nivel 20. En ninguna otra guía rinde tanto. Úsala contra lo duro.' };
const CAPTURA = 'Se captura en Utzaal, en el pasado del acto 3. Hay varias: busca la que tira granadas. Captúrala antes de engarzar: sin monstruo, Vincular espectro casi no admite asistencias. Sube con su gema: no hace falta volver a por ella. Aquí no lleva Peso ni Empalar: solo suben el daño físico, y las llamas dan caos.' + DELIBERA('Brutalidad II') + HYRRI;
const SALTO = 'Un salto de hombre lobo que señala a lo más duro que alcance. Lo que muere señalado deja un lobo que te sigue hasta que lo maten. No gasta Espíritu ni cuenta como compañero, así que cabe con tu Protector. Caben cuatro al principio, ocho con la gema a nivel 31 y dos más con Ejército prescindible. Las asistencias son para los lobos. Para jefes, cambia Brutalidad por Duración prolongada II: la señal dura 10,8 segundos en lugar de 8, y pierdes {quita:acometida:Brutality II} del daño.';

// Los campos están explicados en textos/bruja.cjs. contado: de cuándo son sus porcentajes de uso, si no son los del resto de guías
const CONTADO = { fecha: '27-12-2026', poblacion: 124034 };
const EQUIPO = [
  { h: 'Mano principal', inv: 'Weapon1', u: 'Trenchtimbre', es: 'Timbre de trinchera', t: TIMBRE + RUNA + ULTIMA },
  { h: 'Mano secundaria', inv: 'Offhand1', es: 'Cetro de augurio raro', base: ['Omen Sceptre'], t: 'Nivel de esbirros, Espíritu aumentado y daño de aliados, por ese orden. ' + AUGURIO + ' Engarza Ídolos del primate: 40 % de daño de aliados cada uno. Para que quepan dos hace falta una base excepcional.' },
  { h: 'Segundo set de armas', inv: 'Weapon2', mods: 'Talismán', da: 'acometida', desde: 22, es: 'Talismán raro', clave: 'Sin él no puedes usar Acometida. Para empezar vale cualquiera.', t: 'Solo para saltar con Acometida, que pide un talismán. No pelees con él puesto: no da Espíritu ni niveles a tu tropa. Lo que buscas son niveles de habilidades de cuerpo a cuerpo, que suben a los lobos. Su daño da igual y su base también, así que elige una que pida pocos atributos. En el panel de habilidades, deja Acometida y el enjambre activadas en los dos sets, y tu tropa solo en el I, que es donde está el Espíritu del cetro.' },
  { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', desde: 55, antes: { u: 'The Hollow Mask', es: 'Máscara hueca', t: 'La pieza que hace posible esta guía. Con ella, lo que recoges les llega también a tus aliados: sin ella, las llamas son solo tuyas. Costaba {cuesta:The Hollow Mask} el {hoy}. Trae además Dones del bosque, que hace salir flores: cada una recarga tus frascos y tus viales. Quita un 10 % de cada resistencia elemental, y da un 15 % menos de daño físico y un 13 % de resistencia al caos.' }, t: 'El día que talles Remanentes altruistas, la máscara sobra: cámbiala por este. El resto, resistencias y escudo de energía. Engarza un Ídolo de Ralakesh: 8 % de eficiencia de reserva. Es caro: déjalo para el final. Hasta entonces, la Runa de alcance: tus llamas dan algo más, y tu ejército hace {va:runa}. Costaba {cuesta:Rune of Reach} el {hoy}.' },
  { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu y escudo de energía', desde: 60, antes: { u: 'Enfolding Dawn', es: 'Amanecer envolvente', t: AMANECER }, t: 'Hasta +61 de Espíritu. Que sea de escudo de energía puro, no de evasión: es lo que multiplica tu árbol.' },
  { h: 'Guantes', inv: 'Gloves1', mods: 'Guantes', es: 'Raros con +2 a cuerpo a cuerpo', t: 'Esos niveles suben a los lobos de Acometida. El resto, escudo de energía, resistencias y los atributos que te falten.' },
  { h: 'Botas', inv: 'Boots1', u: 'Bones of Ullr', es: 'Huesos de Ullr', engarces: { final: ["Amanamu's Gaze"] }, t: 'Desde nivel 16. De 20 a 30 % de eficiencia de reserva para no muertos, y todo lo que capturas como espectro cuenta como no muerto; los lobos, no. Engarza la Mirada de Amanamu: 1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %. Es cara: déjala para el final. Hasta entonces, la Runa de la persecución de Farrul da un 5 %, desde nivel 50.' },
  { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros y Espíritu', t: 'Desde mapas lleva la unción: la misma que eligen tres de cada cuatro Acólitos con ejército. Además del daño, tus llamas llegan más lejos.' },
  ANILLO('Daño de esbirros, probabilidad de crítico y daño crítico. La velocidad no hace volver antes a las granadas.', 'Raro del Génesis con crítico'),
  { h: 'Anillo', inv: 'Ring2', es: 'Raro del Árbol del Génesis', base: ['Signet Wombgift'], t: 'Daño de esbirros, resistencias y los atributos que te falten.' },
  { h: 'Cinturón', inv: 'Belt1', es: 'Raro del Árbol del Génesis', base: ['Banded Wombgift'], t: '+2 a esbirros y eficiencia de reserva. Vale más que el casco, y en mapas, el doble.' },
  { ...JOYAS, t: JOYAS.t + ' Si una trae área de presencia, mejor: tus llamas llegan a más tropas.' + META }
];
const ACOLITO = [
  [50098, 'Va lo primero. Desde hoy salen llamas a tu alrededor, de tres colores. Las moradas dan daño; las rojas absorben un 20 % de la vida máxima, y las azules, un 20 % del maná. Con la Máscara hueca puesta, las recoges tú y valen también para los tuyos.'],
  [52395, 'Te deja elegir una de tres. Coge Elección de poder: todas las llamas salen moradas. Además dan un 50 % más y se recogen desde un 50 % más lejos.'],
  [18826, 'Un maestro que pelea a tu lado con las habilidades de bastón que le engarces. No gasta Espíritu, y con Lealtad se lleva parte de tus golpes.'],
  [59759, 'Esta es para ti. Duplica tu resistencia al caos, sube su tope a 85 y hace que un 20 % del daño físico te llegue como caos. La llevan 98 de cada 100 Acólitos con ejército.']
];

// Los dos ejércitos suben igual, con las Guardias. Lo que cambia viene desde el acto 6
const campana = pasos => porNivel({
  1: 'Niveles 1 a 21: sube con tu bastón. Palma mortal acaba con los que están a punto de caer y te da cargas de poder; Rayo atronador las gasta. Los puntos del árbol, cerca de tu inicio: luego los devuelves.',
  2: 'Antes del nivel 22, compra Amanecer envolvente y la Máscara hueca. La primera da 100 de Espíritu sin nivel mínimo, y la segunda pide nivel 5. Hasta ese día no las necesitas.',
  6: 'Nivel 6: Campana de tempestad. Pide cuatro golpes seguidos. Plántala delante de lo que más aguante y pégale: cada golpe la hace sonar.',
  10: 'Nivel 10: Enjambre voraz. ' + REY + ' Pide 21 de Inteligencia y empiezas con 11: búscala en el equipo o en dos nodos de atributo.',
  22: 'Nivel 22, primera ascendencia: Soñar despierto. Devuelve tus puntos al Encapuchado, que cobra en oro, y empieza la ruta de esta guía desde el punto 1. El principio es largo: hasta el punto {primera} solo da atributos.',
  23: 'Ese día deja el bastón por Timbre de trinchera y un Cetro de augurio, y ponte la máscara. En el segundo set de armas, un talismán cualquiera, y Acometida activada en los dos. {dia} Talla Vincular espectro y captura un Emboscador del risco en los Alrededores del Vastiri. Captura antes de engarzar: sin animal, la gema casi no admite asistencias.',
  34: 'Acto 3: captura una Hormiga picadora en las Ruinas de la jungla o en el Yermo infestado. Pásale todo el Espíritu del Emboscador.',
  38: 'Segunda ascendencia: Sueños lúcidos, con Elección de poder. Todas las llamas pasan a ser moradas.',
  43: 'Al cruzar el portal del tiempo, al final del acto 3, estás en Utzaal. Captura allí una Guardia vaal de las que tiran granadas: desde hoy, todo el Espíritu para ellas. Hazlo al pasar: cuando derrotes a Doryani, el portal se apaga.',
  55: 'Acto 5: con la primera gema de asistencia sin tallar de nivel 5, talla Remanentes altruistas. Engárzala en Hacia la fisura y cambia la máscara por un casco con niveles de esbirros.',
  66: 'Tercera ascendencia: La orden de los protectores. Engárzale a tu Protector dos habilidades de bastón.', 75: 'Cuarta ascendencia, hacia el nivel 75: Regalo de Chayula.', ...pasos
});
const RECOGE = 'Anda y recoge llamas. No vayas a por todas: pasa por encima de las que te pillen de camino.', CERCA = 'Recógelas con tu ejército al lado: solo le llegan a quien esté cerca de ti, a unos 4 metros y medio.', REPONE = 'Los lobos que mueren no reviven: cuando te falten, salta sobre un raro con Acometida. Si cae señalado, sale otro.';
const JEFES = ['Salta sobre el jefe con Acometida, vuelve a tu primer set y lanza Desesperación. Repite las dos cada vez que se acaben.', 'Da vueltas alrededor del jefe. Las llamas esperan 25 segundos en el suelo, así que siempre hay alguna cerca.', 'Si vas a hacer muchos, mira arriba «El truco para jefes»: con dos Clérigos y la ofrenda haces {vj:ofrenda} de daño.'];
const RECOGES = 'Lo menos seguro es cuántas llamas recoges. Contamos tres de cada cuatro. Con la mitad de llamas, el ejército haría entre un 20 y un 26 % menos.', TARDE = 'Hasta la primera ascendencia no hay ruta: subes con el bastón y luego pagas por devolver los puntos.';
const AL_SALTAR = quien => `Mientras llevas el talismán te falta el Espíritu del cetro, así que ${quien} se van hasta que vuelves. Los lobos se quedan si Acometida está activada en los dos sets, según varios jugadores del foro oficial, antes de la 1.0. Si al volver no están, quita la gema: sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.`;

module.exports = {
  NOTA,
  clase: {
    n: 'Monje', en: 'Monk', lema: 'Ve llamas que nadie más ve. Las recoge andando, y es su ejército el que arde.',
    builds: ['monje-llama', 'monje-arqueros'],
    nucleo: {
      intro: 'Un Monje pelea solo, y su árbol empieza lejos de las pasivas de esbirros. Pero el Acólito de Chayula ve las llamas de la fisura, y quien recoge una pega más fuerte. Hay dos maneras de que les lleguen a tus tropas: un casco que no cuesta casi nada, desde el principio, y una gema de asistencia, desde el acto 5. Así que tu trabajo es andar y recoger. El suyo, arder.',
      piezas: [
        { g: 'Into the Breach', papel: 'Las llamas', d: 'La razón de esta guía. Cada llama que recoges da a los aliados que tengas cerca parte de su daño otra vez, como caos, durante 8 segundos. Se acumulan hasta diez. Sin ellas, tu ejército haría {va:apagadas} andando y {vj:apagadas} contra jefes.' },
        { es: 'Máscara hueca', en: 'The Hollow Mask', n: 'Un casco único, desde nivel 5', papel: 'El atajo', d: 'Lo que recoges les llega también a tus aliados. Las guías que hay de este ejército esperan a la gema del acto 5. Con la máscara, tus tropas arden desde la primera ascendencia. Costaba {cuesta:The Hollow Mask} el {hoy}. En cuanto talles Remanentes altruistas, cámbiala: al final harías {va:mascara} que con un casco que suba los niveles de tus esbirros.' },
        { t: 'protector', papel: 'El maestro', d: 'Lo único que invoca el propio Monje. Pelea con bastón, no gasta Espíritu y para algunos golpes por ti. Su daño es poco, {sin:protector}: lo que vale es tenerlo delante.' },
        { t: 'acometida', papel: 'La señal', d: 'Lo único que haces con tus manos. Acometida pide un talismán, así que va en el segundo set de armas: saltas sobre el raro o el jefe y vuelves a tu cetro. Durante ocho segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %. Contamos un 36, por lo que tardas en cambiar de arma. Y lo que muere señalado deja un lobo que te sigue sin gastar Espíritu, y que arde como todos. Al final caben diez. Sin lobos ni señal haces {va:solos} andando y {vj:solos} contra jefes.' },
        { es: 'Tiradores maraketh', en: 'Maraketh Marksman', n: 'En lugar de las Guardias', papel: 'Arqueros del sueño, para mapas', d: 'Quien sueña despierto encuentra a sus arqueros en un sueño: salen en El sueño de Asala, en el acto 6. Tiran desde tu lado, que es donde llegan las llamas, y cada flecha salta a otros dos enemigos. Con el ejército terminado, a un grupo le queda {vg:arqueros} menos de tiempo para pegarte que con las Guardias, y eso contando que los lobos lleven daño colateral. A cambio, contra un jefe hacen menos de la mitad. El árbol y el equipo no cambian: lleva engarzadas las dos gemas de Vincular espectro y activa una u otra según lo que vayas a hacer.' },
        { t: 'enjambre', papel: 'El verdugo', d: 'Nadie puede apuntarle ni matarlo, y rompe la armadura del enemigo.' + PICA + ' Y remata: a los raros, cuando les queda un 10 % de vida; a los jefes, un 5 %. Sin él pierdes {sin:enjambre} del daño.' },
        { es: 'Runa de liderazgo mayor', en: 'Greater Rune of Leadership', n: 'En el mazo', papel: 'La chispa', d: 'Tu ejército gana un 10 % de su daño físico como rayo y electrocuta solo: según nuestras cuentas, algo más de la mitad del tiempo en mapas y cuatro quintas partes al final. Mientras dura, todos hacen un 20 % más.' },
        { g: 'Malice', papel: 'La puntería', d: 'La da el Cetro de augurio. Debilita a todo lo que tienes cerca y se acumula hasta diez veces: cada una suma un 1 % a la probabilidad de crítico de quien le pegue. Tus granaderos pasan del 5 al 15 %.' },
        { g: 'Despair', papel: 'Tu mano contra jefes', d: 'Lo único que lanzas tú, después de saltar. Con tanto daño de caos, es la maldición que toca.' },
        OFRENDA_JEFES('Aquí no lo contamos, porque nuestro Monje va sin esqueletos.'),
        ESTANDARTE_JEFES('Gastan dos huecos de gema de los que te sobran.')
      ]
    },
    ascendencias: {
      intro: 'El mismo ejército con cada ascendencia. En cada fila, 100 es la mejor para esa tropa, y 90 quiere decir un 10 % menos. Cada número junta a partes iguales lo que mata andando y lo que hace contra un jefe. La fila de los arqueros, que son para mapas, cuenta solo lo que hacen contra un grupo.',
      columnas: [['acolito', 'Acólito de Chayula'], ['invocador', 'Invocador'], ['marcial', 'Artista marcial']],
      textos: [
        ['Acólito de Chayula', 'La de esta guía. No habla de esbirros, pero sus llamas doblan el daño de quien las recibe, y trae a su Protector.'],
        ['Invocador', 'A pesar del nombre, no invoca nada: llama a los elementos para sus propios golpes. Y su pasiva de Espíritu te lo da por la armadura que lleves, a cambio de quitarte el del cetro, el amuleto y todo lo demás. Con eso te cabe menos de la mitad del ejército.'],
        ['Artista marcial', 'Golpes, guantes y posturas. Todo es para quien pega con sus manos. A un aliado no le llega nada.']
      ]
    },
    // Los campos están explicados en defensa.cjs
    defensa: {
      ropa: 'E', frente: 'VE',
      intro: 'Con escudo de energía puro, y no con la mezcla de evasión y escudo que pide tu clase. La ruta pasa por las pasivas de escudo, que están al lado de las de esbirros: lo multiplica por {por:45} en campaña y por {por:65} desde mapas. Frente a la ropa mezclada, aguantas {golpes} golpes corrientes y el mayor que sobrevives es {mayor}.',
      bastante: 'De los cien Acólitos con ejército de más nivel, seis de cada diez llevan escudo, y la mitad de esos pasa de 7.000. Los demás van con evasión y vida. La vida se queda corta en todos: la mitad no llega a 1.800.',
      orden: [
        ['Resistencias', RESISTENCIAS],
        ['Resistencia al caos', 'Aquí te sale a mitad de precio. Con Regalo de Chayula cuenta doble y su tope es 85: con un 43 % en la ropa ya estás. Y como un 20 % de cada golpe físico te llega como caos, al tope esos golpes te quitan un 14 % menos.'],
        ['Vial de deshielo', DESHIELO + SALE_DE_VIDA + NACIENTE + ' Con la máscara puesta, las flores que recoges lo recargan.'],
        ATRAVIESAN,
        ['Lealtad en tu Protector', 'Se queda con un 10 % de cada golpe que te den. Si cae, vuelve solo a los pocos segundos.' + ROMIRA],
        ['Convalecencia', CONVALECENCIA + 'A nivel 4 solo pide 21 de Inteligencia. {gema}'],
        ['Una armadura rara en campaña', CON_ESCUDO],
        ['Guardián prismático', PRISMA]
      ],
      no: 'Las llamas rojas curan, y con Elección de vida saldrían todas así. No la cojas: con Remanentes altruistas curarían a tus tropas, no a ti, y perderías la mitad del daño.'
    },
    fuera: {
      intro: 'Hemos medido más tropas con las mismas llamas, el mismo árbol y el mismo equipo. Se quedan fuera, y por qué.',
      lista: [
        ['Fanáticos de caos', 'Los que mejor le van al personaje, y lo que Maxroll pone en mapas. Salen en El templo de Caos y lanzan Chispa. Su daño depende de cuántas chispas acierten, así que no les ponemos número y no van aquí. Si te atraen, el resto de la guía te vale igual.'],
        ['Hormigas pálidas', 'Las del <a href="../espectros.html#hormiga-del-acto-6">Nexo de pesadilla</a>, que le van como anillo al dedo a quien sueña despierto. Hacen una cuarta parte menos, y además se alejan: si no están cerca cuando recoges una llama, no les llega. Ya son el ejército del <a href="druida.html#druida-hormiguero">Druida</a>, de la <a href="exploradora.html">Exploradora</a> y de la <a href="hechicera.html">Hechicera</a>.'],
        ['Arqueras cultistas', 'Las de Villafrey, en el acto 1. Tiran flechas de caos y parecían hechas para ti. A un grupo tardan en tumbarlo un 10 % más que los Tiradores maraketh.'],
        ['Guardias eternos', 'Los de la Prisión abandonada, que son la tropa del <a href="guerrero.html">Guerrero</a>. Se quedan en medio: con tus llamas hacen un tercio menos que las Guardias vaal, y a un grupo le dejan la mitad más de tiempo que los arqueros.'],
        ['Demonios de la fisura', 'Lo más suyo que podría capturar. Solo salen en mapas, y hay que atarlos mientras la fisura sigue abierta. Medimos los que había: el mejor no llega a un tercio de una Guardia vaal por el mismo Espíritu.'],
        ['Una bestia domada', 'Casi cuatro de cada diez Acólitos con ejército llevan un Cosechador de plaga domado que arde con Legión infernal. Es una sola bestia que quema la pantalla entera, no un ejército. Y ocupa el sitio del Protector: los dos son compañeros, y sin Relación de confianza solo cabe uno.'],
        ['Heraldo, Arconte e Ilusión del vacío', 'El resto de la ascendencia. Todo funciona con los golpes que das tú.']
      ]
    }
  },
  builds: {
    'monje-llama': {
      nombre: 'La llama morada', asc: 'Monk3', tipo: 'espectros', prueba: 'propia', tropa: 'Guardias vaal en llamas', para: 'Quieres un ejército fuerte desde la campaña y que andar sirva para algo más que llegar.',
      resumen: '{uds:guardia} Guardias vaal, una jauría de lobos y un enjambre, ardiendo todos con las llamas que recoges tú. Hacen el doble de daño que sin ellas.',
      uso: 'En la clasificación hay 16.356 Acólitos. Unos 400 reparten sus llamas, y 113 de ellos llevan además el Enjambre voraz. Casi todos mandan esqueletos o una bestia. Las Guardias, los lobos y la máscara para subir son cosa nuestra.',
      fuentes: [ACOLITOS, MAXROLL, DB('Into_the_Breach', 'Hacia la fisura'), DB('The_Hollow_Mask', 'Máscara hueca'), DB('Selfless_Remnants', 'Remanentes altruistas'), DB('Keeper_of_the_Flame', 'Protector de la Llama'), ...ACOMETIDA, GRANADERO, LUGO, SUBIR],
      contado: CONTADO, ascendencia: ACOLITO, extras: [LLAMAS, MALICIA, DESESPERACION], subida: ['hormiga'], notas: { guardia: CAPTURA, acometida: SALTO },
      equipo: EQUIPO,
      campana: campana(),
      mapas: [RECOGE, CERCA, 'Las granadas botan y estallan al segundo y medio. Párate un momento a la entrada de cada grupo y deja que vengan.', REPONE, 'Si solo vas a hacer mapas, Arqueros del sueño es este mismo personaje con otra gema: a un grupo le queda {vg:arqueros} menos de tiempo para pegarte.'],
      jefes: JEFES,
      debil: [RECOGES, TARDE, 'Si te separas de tus tropas, las llamas no les llegan.', AL_SALTAR('las Guardias')]
    },
    'monje-arqueros': {
      nombre: 'Arqueros del sueño', asc: 'Monk3', paraMapas: 1, tipo: 'espectros', prueba: 'propia', tropa: 'Tiradores maraketh en llamas', para: 'Quieres que los grupos de un mapa caigan antes de tocarte, sin dejar de andar.',
      conPoco: 'Con esta bolsa, sigue con las Guardias de La llama morada: caben tan pocos arqueros que los grupos no caen antes.',
      resumen: 'Quien sueña despierto busca a su ejército en un sueño. {uds:maraketh} Tiradores maraketh, los de El sueño de Asala, tiran a tu lado y arden con tus llamas: cada flecha salta a otros dos enemigos, y cada ocho segundos una deja tres tornados donde cae.',
      uso: MARAKETH.uso + ' Hacerlos arder es cosa nuestra.',
      fuentes: [ACOLITOS, DB('Into_the_Breach', 'Hacia la fisura'), DB('Selfless_Remnants', 'Remanentes altruistas'), ...MARAKETH.fuentes, ...ACOMETIDA, GRANADERO, SUBIR],
      contado: CONTADO, ascendencia: ACOLITO, extras: [LLAMAS, MALICIA, DESESPERACION], subida: ['hormiga'], notas: { maraketh: MARAKETH.captura, acometida: SALTO },
      antes: { guardia: 'Tu tropa desde el final del acto 3 hasta los primeros mapas. Guarda su gema: contra un jefe hace más del doble que los arqueros. Se captura en Utzaal, en el pasado del acto 3, y la buena es la que tira granadas.' },
      equipo: EQUIPO,
      campana: campana({ 61: 'Acto 6: captura un Tirador maraketh en El sueño de Asala, con otra gema de Vincular espectro, y guárdala. De momento, tu ejército siguen siendo las Guardias.', 65: 'En mapas, cuando lleves el equipo de esa etapa, activa a los arqueros en lugar de las Guardias. Hasta ese día no compensa: con tan pocos arqueros, los grupos no caen antes.' }),
      mapas: ['Anda hacia los grupos y recoge las llamas que te pillen de camino. No hay mecha que esperar: tiran en cuanto ven algo.', 'Tiran desde donde estás tú, que es donde llegan las llamas. Por delante solo van los lobos y el enjambre.', REPONE],
      jefes: ['Cambia de gema antes de entrar: con las Guardias vaal haces {vj:granaderos} de daño. Es el ejército de La llama morada.', ...JEFES],
      debil: ['Contra un jefe hace menos de la mitad que La llama morada. Lo suyo son los grupos.', RECOGES, TARDE, 'No es para empezar los mapas. Hasta que llevas el equipo de esa etapa, las Guardias tumban antes a un grupo.', MARAKETH.salta('la mitad más'), AL_SALTAR('los arqueros')]
    }
  }
};
