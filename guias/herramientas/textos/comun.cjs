// Piezas de texto que comparten varias guías. Los nombres en español de gemas y pasivas se ponen solos a partir del nombre en inglés o del identificador.
const NINJA = 'https://poe.ninja/poe2/builds/conquerorsofwraeclast', ninja = (q, t = 'personajes') => ({ t: `poe.ninja, ${t} del 24-12-2026`, u: NINJA + '?' + q });
const mob = (s, t) => ({ t, u: 'https://mobalytics.gg/poe-2/builds/' + s }), cc = c => ({ t: 'poebuilds.cc, builds de esbirros de la clase', u: `https://www.poebuilds.cc/poe2/${c}/minion` }), video = (id, t) => ({ t, u: 'https://www.youtube.com/watch?v=' + id });

const JOYAS = { h: 'Joyas', es: 'Zafiros raros', t: 'Huecos en la ruta final: {joyas}. Busca daño de esbirros, velocidad de ataque y lanzamiento de esbirros y sus resistencias. La vida y el área de esbirros salen en rubíes.' };
const JOYAS_COMP = { h: 'Joyas', es: 'Esmeraldas o zafiros raros', t: 'Huecos en la ruta final: {joyas}. Esmeraldas con daño y vida de compañeros, o zafiros con daño, velocidad y resistencias de esbirros. Rinden casi lo mismo.' };
const LIDERAZGO = ' Engarza dos Runas de liderazgo mayores.';
// Gemas de apoyo que no son tropas
const DOLOR = { g: 'Pain Offering', n: 'Sin Espíritu', aux: ['Sacrificial Offering', 'Danse Macabre', 'Prolonged Duration II', 'Magnified Area II', 'Meat Shield II'], nota: 'A nivel 20 da un 58 % de daño y un 29 % de velocidad a tus esbirros. Las dos primeras asistencias suben ese efecto.' };

module.exports = { ninja, mob, cc, video, JOYAS, JOYAS_COMP, LIDERAZGO, DOLOR };
