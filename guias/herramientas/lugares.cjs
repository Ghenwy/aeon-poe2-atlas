// Dónde está cada criatura: la zona con el nombre que le da el juego en español, su acto y su nivel. Las zonas salen de PathFinder, que tiene la tabla del juego
const PF = '../../pathfinder/src/', Areas = require(PF + 'areas.js'), Itineraries = require(PF + 'itineraries.js');
const ZONAS = Object.fromEntries(Itineraries.flatMap((l, i) => l.map(([id, es, en]) => [en, { es, en, acto: i + 1, nivel: Areas.level(id) }])));
// Un desvío de Utzaal que PathFinder no cuenta como zona. Su nivel, según poe2db
ZONAS['Library of Kamasa'] = { es: 'Biblioteca de Kamasa', en: 'Library of Kamasa', acto: 3, nivel: 43 };
// Los datos del juego traen los sitios como «Utzaal (Act 3)» o «Vaal City (Map)». Los nombres de los mapas, de poe2db
const MAPAS = { 'The Viridian Wildwood': 'El bosque viridino', 'Vaal City': 'Ciudad vaal', Rupture: 'Grieta', Riverside: 'Ribera' };
const zona = en => { const z = ZONAS[en]; if (!z) throw Error('Zona que no está en PathFinder: ' + en); return z; };
module.exports = { ZONAS, MAPAS, zona };
