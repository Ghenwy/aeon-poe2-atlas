// Textos de las guías. Las clases ya estudiadas a fondo tienen los suyos en textos/. Las demás irán igual, una a una.
// En gemas: g es el nombre en inglés; t, la tropa del plan de cálculo de la que salen las asistencias; aux, las asistencias cuando no es una tropa.
const { ninja, mob, cc, JOYAS_COMP, ESPIRITU, FUENTES } = require('./textos/comun.cjs'), bruja = require('./textos/bruja.cjs'), druida = require('./textos/druida.cjs'), cazadora = require('./textos/cazadora.cjs'), exploradora = require('./textos/exploradora.cjs'), hechicera = require('./textos/hechicera.cjs'), mercenario = require('./textos/mercenario.cjs');

module.exports = {
  fecha: '24-12-2026', parche: '1.0.1', poblacion: 124057, NOTA: { ...bruja.NOTA, ...druida.NOTA, ...hechicera.NOTA, ...mercenario.NOTA }, ANTES: { ...bruja.ANTES, ...druida.ANTES }, APOYO: bruja.APOYO, ESPIRITU, FUENTES,
  // Carpeta de filtros/ y el archivo de cada clase. Los genera herramientas/genera-filtros.mjs, en la raíz
  filtros: { version: '1.0.3a', bruja: 'AEON - Bruja', druida: 'AEON - Druida', cazadora: 'AEON - Cazadora', exploradora: 'AEON - Exploradora', hechicera: 'AEON - Hechicera', mercenario: 'AEON - Mercenario', guerrero: 'AEON - Guerrero', duelista: 'AEON - Duelista' },
  tipos: {
    espectros: { n: 'Espectros', d: 'Monstruos que matas, capturas y levantas. Los que más pegan.' },
    esqueletos: { n: 'Esqueletos', d: 'Guerreros, arqueros, brutos, desgarradores y magos. Muchos cuerpos que resucitan solos.' },
    fuego: { n: 'Fuego y calaveras', d: 'Pirómanos, sabuesos infernales y calaveras que salen solas.' },
    zombis: { n: 'Zombis', d: 'No gastan Espíritu. Con los objetos adecuados, ni caducan ni mueren.' },
    animales: { n: 'Animales', d: 'Hormigas, hienas, avispas y jabalíes capturados como espectros, con una manada de lobos.' },
    companeros: { n: 'Compañeros y bestias', d: 'Lobos, osos y jefes domados. Pocos cuerpos, muy duros, alimentados por tu arma.' },
    escudero: { n: 'Escudero', d: 'Un segundo personaje con su propio equipo y sus propias gemas.' },
    arma: { n: 'Arma viviente', d: 'Una copia de tu arma que pelea a tu lado y no puede morir.' }
  },
  clases: {
    bruja: bruja.clase, druida: druida.clase, cazadora: cazadora.clase, exploradora: exploradora.clase, hechicera: hechicera.clase, mercenario: mercenario.clase,
    guerrero: { n: 'Guerrero', en: 'Warrior', lema: 'Un Herrero cuya arma pelea sola.', builds: ['guerrero-herrero'] },
    duelista: { n: 'Duelista', en: 'Duelist', lema: 'El Caballero y su Escudero: la invocación más jugada de la liga.', builds: ['duelista-escudero'] }
  },
  // Las que esperan su estudio, en orden. Cada una irá por su propio camino, no por los esqueletos de la Bruja
  estudio: [['Guerrero', 'piedras vivientes y espíritus ancestrales'], ['Monje', 'por ver si tiene ejército propio']],

  builds: {
    ...bruja.builds, ...druida.builds, ...cazadora.builds, ...exploradora.builds, ...hechicera.builds, ...mercenario.builds,
    'guerrero-herrero': {
      nombre: 'Arma viviente', asc: 'Warrior3', tipo: 'arma', prueba: 'publicada',
      resumen: 'El Herrero de Kitava manifiesta una copia de su arma que pelea sola y no puede morir. Crece con tu arma y con tu Fuerza, así que sirve de compañera mientras tú también pegas.',
      uso: '145 Herreros la llevan. El 83 % usa Sacrificio de oro y el 85 % ataca con Paso infernal.',
      fuentes: [ninja('class=Smith+of+Kitava&skills=Manifest+Weapon'), cc('warrior')],
      ascendencia: [[47184, 'Da Manifestar arma: 1 % de daño por punto de Fuerza y 1 % de velocidad por cada 3 de Destreza.'], [57959, 'La resistencia al fuego también da la mitad a hielo y rayo.'], [48537, 'El máximo de fuego sube los otros dos.'], [22541, 'Lanza un hechizo de fuego al golpear.']],
      gemas: [{ g: 'Manifest Weapon', t: 'arma', n: 'Sin Espíritu', nota: 'Tu compañera. Con una espada de fuego, cambia Giro pesado por Armamento elemental: sube todo su daño.' }, { g: 'Infernal Step', n: 'Tu ataque', aux: ['Rapid Attacks II', 'Fire Attunement', 'Elemental Armament II'], nota: 'Lo da Sacrificio de oro.' }, { g: 'Infernal Cry', n: 'Grito', aux: ['Efficiency II'], nota: 'Potencia tu siguiente ataque.' }, { g: 'Herald of Ash', n: 'Con Espíritu', aux: ['Magnified Area II'], nota: 'El Espíritu te sobra: la compañera no gasta.' }, { g: 'Ravenous Swarm', n: '30 de Espíritu', aux: ['Rage III', 'Culling Strike II', 'Brutality II'], nota: 'Daño gratis con el Espíritu que te queda.' }],
      equipo: [{ h: 'Mano principal', inv: 'Weapon1', u: "Oro's Sacrifice", es: 'Sacrificio de oro', t: 'La lleva el 83 %. Todo su daño es de fuego.' }, { h: 'Mano secundaria', inv: 'Offhand1', u: "Chernobog's Pillar", es: 'Pilar de Chernobog', t: 'Daño de fuego según tu bloqueo. Lo lleva el 61 %.' }, { h: 'Casco', inv: 'Helm1', es: 'Raro con +2 a esbirros', t: 'Sube el nivel de Manifestar arma.' }, { h: 'Armadura', inv: 'BodyArmour1', es: 'Rara con Espíritu', t: 'Vida y armadura.' }, { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Daño de fuego añadido y velocidad de ataque.' }, { h: 'Botas', inv: 'Boots1', es: 'Raras', t: 'Velocidad y resistencia al fuego: te vale por tres.' }, { h: 'Amuleto', inv: 'Amulet1', es: 'Raro con +3 a esbirros', t: 'Lleva la unción.' }, { h: 'Anillo', inv: 'Ring1', es: 'Raro', t: 'Daño de fuego y Fuerza.' }, { h: 'Cinturón', inv: 'Belt1', es: 'Raro', t: 'Fuerza y vida.' }, JOYAS_COMP],
      campana: ['Sube como un Guerrero normal de mazo o espada hasta la primera ascendencia.', 'Arma viviente va primero. Mejora tu arma en cuanto puedas: tu compañera mejora a la vez.', 'Con Sacrificio de oro, pásate a fuego por completo.'],
      mapas: ['Tú y el arma atacáis lo mismo. No hay que darle órdenes.'],
      jefes: ['El arma no muere, así que sigue pegando mientras tú esquivas.'],
      debil: ['No es un ejército: es una build de combate con una compañera.', 'No hemos calculado su daño total, porque depende sobre todo de lo que pegas tú. El árbol de esta guía está pensado para la compañera.']
    },
    'duelista-escudero': {
      nombre: 'El Escudero', asc: 'Duelist2', tipo: 'escudero', prueba: 'publicada',
      resumen: 'Tu Escudero lleva su propio equipo y sus propias gemas, y recibe un 80 % menos de daño. Tú le das Fuerza, estandartes y un vínculo de fuego. Él mata.',
      uso: '7.201 Caballeros en la clasificación, y el 98 % lleva Escudero. Es la invocación más jugada de la liga, por delante del Enjambre voraz.',
      fuentes: [ninja('class=Knight'), mob('strength-stacking-squire-knight', 'Escudero con Fuerza'), cc('duelist')],
      ascendencia: [[52006, 'Da Invocar escudero.'], [36189, 'Eliges una bandera propia. El 31 % lleva la kalgurana y el 30 % la ezomita.'], [52121, 'Los estandartes generan gloria solos, así que están siempre puestos.'], [60095, 'Protección cada vez que bloqueas.']],
      gemas: [{ g: 'Summon Squire', n: 'Sin Espíritu', aux: [], nota: 'Le engarzas habilidades completas, no gemas de asistencia. Cada gema le da 25 del atributo de su color, y alternar habilidades distintas en 8 segundos sube su daño un 20 %.' }, { g: 'War Banner', n: 'Estandarte, 97 %', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Daño para el Escudero.' }, { g: 'Defiance Banner', n: 'Estandarte, 49 %', aux: ['Magnified Area II', 'Prolonged Duration II'], nota: 'Defensa para los dos.' }, { g: 'Holyflame Link', n: 'Lo da El monarca sagrado, 80 %', aux: ['Fire Mastery', 'Rapid Casting II', 'Efficiency II'], nota: 'Vincula al Escudero. Si matas un raro, gana sus modificadores durante 60 segundos.' }, { g: 'Blasphemy', n: 'Con Espíritu, 55 %', aux: ['Elemental Weakness'], sueltos: 1, nota: 'Una maldición permanente a tu alrededor.' }, { g: 'Raise Shield', n: 'Tu defensa', aux: ['Rapid Attacks II'], nota: 'Bloquea mientras él pega.' }],
      equipo: [{ h: 'Mano principal', inv: 'Weapon1', es: 'Cetro raro', mods: 'Offhand1', engarces: { mapas: ['Primate Idol'], final: ['Primate Idol'] }, t: 'Daño de aliados, velocidad de ataque, Espíritu y niveles de esbirros, que también suben los del Escudero. Lo lleva el 76 %. Engarza un Ídolo del primate: tus aliados hacen un 40 % más de daño, y el Escudero lo es.' }, { h: 'Mano secundaria', inv: 'Offhand1', es: 'Escudo raro', t: 'Bloqueo.' }, { h: 'Casco', inv: 'Helm1', u: 'The Hallowed Monarch', es: 'El monarca sagrado', t: 'Lo lleva el 80 %. Da el vínculo.' }, { h: 'Armadura', inv: 'BodyArmour1', u: 'The Fallen Formation', es: 'La formación caída', t: '+60 de Espíritu, y tus aliados ganan parte de tu armadura y evasión.' }, { h: 'Guantes', inv: 'Gloves1', es: 'Raros', t: 'Atributos y resistencias.' }, { h: 'Botas', inv: 'Boots1', es: 'Raras', t: 'Velocidad.' }, { h: 'Amuleto', inv: 'Amulet1', u: 'Astramentis', es: 'Astramentis', t: 'De +50 a +100 a todos los atributos. Con Aliado fornido, tu Fuerza es también la suya.' }, { h: 'Anillo', inv: 'Ring1', es: 'Raro', t: 'Fuerza y resistencias.' }, { h: 'Cinturón', inv: 'Belt1', es: 'Raro', t: 'Fuerza.' }, JOYAS_COMP],
      escuderoLleva: ['Irongrasp', 'Crown of Eyes', 'Trampletoe', 'The Master\'s Reach', 'Brutus\' Lead Sprinkler'],
      escudero: [['Armadura', 'Restricción de hierro (Irongrasp)', '75 %', '+100 a la Fuerza, y la Fuerza sube también proyectiles y hechizos.'], ['Casco', 'Corona de ojos (Crown of Eyes)', '75 %', 'El daño de hechizos se aplica a los ataques. Con la anterior, la Fuerza cuenta dos veces.'], ['Botas', 'Aplastadedos (Trampletoe)', '50 %', 'El daño sobrante de cada muerte salpica.'], ['Guantes', 'Agarre del maestro (The Master\'s Reach)', '41 %', 'Revela puntos débiles de raros y únicos, y se cura con ellos.'], ['Arma', 'Bastón raro', '29 %', 'También Brutus\' Lead Sprinkler (25 %), que escala con Fuerza.']],
      campana: ['Primera ascendencia: Mentor estimado. Desde ahí, tu equipo viejo es para el Escudero.', 'Dale primero un arma buena y un par de habilidades de área. Después, Restricción de hierro.', 'Aliado fornido, en el punto {p:Aliado fornido} del árbol, es la pasiva más importante: le pasa tu Fuerza.'],
      mapas: ['Pon los estandartes, vincula al Escudero y acompáñalo.'],
      jefes: ['Bloquea y mantén vivo al Escudero. Si cae, tarda unos 15 segundos en volver.'],
      debil: ['Necesitas dos equipos.', 'No calculamos su daño: depende de las gemas y el arma que le pongas. El árbol de esta guía sube compañeros, Fuerza compartida y tu defensa.']
    }
  }
};
