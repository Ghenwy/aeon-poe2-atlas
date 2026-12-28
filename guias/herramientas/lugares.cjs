// Dónde está cada criatura: la zona con el nombre que le da el juego en español, su acto y su nivel. Las zonas salen de PathFinder, que tiene la tabla del juego
const PF = '../../pathfinder/src/', Areas = require(PF + 'areas.js'), Itineraries = require(PF + 'itineraries.js');
const ZONAS = Object.fromEntries(Itineraries.flatMap((l, i) => l.map(([id, es, en]) => [en, { id, es, en, acto: i + 1, nivel: Areas.level(id) }])));
/* Una zona que está en los datos del juego y no en PathFinder no se puede pisar: la Biblioteca de Kamasa tiene monstruos, nadie llega a ella en la 1.0 y las guías mandaron allí hasta el 27-12-2026.
   camino: cómo se llega a las zonas donde capturamos algo. Las puertas son las de PathFinder, y una prueba las compara; lo que hay que haber hecho antes, de la guía de campaña de Maxroll, del 12-12-2026.
   PASADO: lo que está al otro lado del portal del tiempo. Que el portal se apaga se ha visto en partida el 27-12-2026; que se vuelve por el acto 4, lo dicen Maxroll, Epic Carry y PoE2 Atlas */
const CAMINO = {
  Freythorn: 'Se entra desde los Terrenos de caza.',
  'Vastiri Outskirts': 'Es la primera zona del acto.',
  'Mawdun Quarry': 'Es el primer viaje de la caravana, con el mapa del desierto.',
  "Traitor's Passage": 'Se viaja con la caravana. En el mapa del desierto sale como Las puertas de Halani.',
  Keth: 'Se viaja con la caravana, en el mapa del desierto.',
  'The Lost City': 'Se entra desde Keth, que sale en el mapa del desierto.',
  'Buried Shrines': 'Se entra desde La ciudad perdida, que está debajo de Keth.',
  'The Bone Pits': 'Se entra desde el Páramo de los mastodontes, que sale en el mapa del desierto.',
  Dreadnought: 'Es la última zona del acto. Se viaja con la caravana al volver de Las torres de Deshar.',
  'Sandswept Marsh': 'Es la primera zona del acto.',
  'Jungle Ruins': 'Se entra desde el Campamento del zigurat.',
  'The Venom Crypts': 'Es un desvío de las Ruinas de la jungla, cerca de su punto de ruta.',
  'Infested Barrens': 'Se entra desde las Ruinas de la jungla.',
  'Chimeral Wetlands': 'Se entra desde el Yermo infestado.',
  'The Matlan Waterways': 'Se entra desde las Ruinas de la jungla, y está bajo el agua hasta que pones en su altar el Núcleo de alma grande del Santuario de Jiquani.',
  'The Azak Bog': 'Es un desvío de Los canales de Matlan.',
  'The Temple of Chaos': 'Se entra desde los Humedales de las quimerinas. La prueba pide un ultimátum, y el primero lo suelta la Quimera.',
  Utzaal: 'No es La ciudad sumergida, sino la misma ciudad en el pasado. Se cruza por el portal del tiempo del Campamento del zigurat, que se abre al vencer a Ketzuli en el Templo de Kopec.',
  Aggorat: 'Está en el pasado: se entra desde Utzaal, después de vencer a Napuatzi la Víbora.',
  'The Black Chambers': 'Está en el pasado: se entra desde Aggorat, y al fondo espera Doryani.',
  Arastas: 'Es una isla: se navega desde Marca del rey, con Makoru.',
  'Whakapanu Island': 'Se navega desde Marca del rey, con Makoru.',
  'Abandoned Prison': 'Es una isla: se navega desde Marca del rey, con Makoru.',
  'Solitary Confinement': 'Se entra desde la Prisión abandonada.',
  'Den of Pleasure': 'Es un desvío de Las haciendas derruidas.',
  "Asala's Dream": 'Es uno de los tres sueños a los que se entra desde el Terreno corrupto. Tiene punto de ruta.',
  'Nexus of Nightmare': 'Es la última zona de la campaña. Se entra desde el Dominio de la bestia.'
};
const PASADO = { zonas: ['Utzaal', 'Aggorat', 'The Black Chambers'], vuelta: 'Cuando derrotas a Doryani, el portal se apaga y el mapa deja de enseñar el pasado. Para volver, sigue la historia hasta Marca del rey, en el acto 4, y abre allí el punto de ruta: en el mapa del acto 3 vuelven a salir Utzaal y Aggorat.' };
// Los datos del juego traen los sitios como «Utzaal (Act 3)» o «Vaal City (Map)». Los nombres de los mapas, de poe2db
const MAPAS = { 'The Viridian Wildwood': 'El bosque viridino', 'Vaal City': 'Ciudad vaal', Rupture: 'Grieta', Riverside: 'Ribera' };
const zona = en => { const z = ZONAS[en]; if (!z) throw Error('Zona que no está en PathFinder: ' + en); return z; };
// Cómo se llega a una criatura: por la primera de sus zonas, que es la que se recomienda
const camino = zonas => { const [en] = zonas; if (!en) return null; if (!CAMINO[en]) throw Error('Falta cómo se llega a ' + en); return { es: CAMINO[en], vuelta: PASADO.zonas.includes(en) ? PASADO.vuelta : null }; };
module.exports = { ZONAS, MAPAS, CAMINO, PASADO, zona, camino };
