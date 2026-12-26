// Filtros de objetos: uno por clase, con lo que buscan sus guías, encima del filtro de NeverSink, que se copia entero y sin tocar. Y los dos personales, el de Bruja y el de Duelista.
//   node herramientas/genera-filtros.mjs
// Las bases, las runas y los afijos salen de guias/datos/equipo.js, que escribe guias/herramientas/genera-web.cjs: al cambiar una guía, se vuelve a ejecutar esto y ya está.
// Los nombres de base tienen que existir en el filtro de NeverSink: uno desconocido impide que el juego cargue el archivo.
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const VERSION = '1.0.3a';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), lee = (...f) => readFileSync(join(RAIZ, ...f), 'utf8');
export const original = version => lee('filtros', version, 'originales', "NeverSink's filter 2 - 2-SEMI-STRICT.filter"), ORIGINAL = original(VERSION);
const ventana = {}; new Function('window', lee('guias', 'datos', 'equipo.js'))(ventana);
export const {EQUIPO} = ventana;

const LICENCIA = `MIT License

Copyright (c) 2026 NeverSink

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

/* ---------- Reglas de una clase ---------- */
const ESTILO = {
  unico: ['SetFontSize 45', 'SetTextColor 255 255 255 255', 'SetBorderColor 255 150 60 255', 'SetBackgroundColor 110 45 10 255', 'PlayAlertSound 3 300', 'PlayEffect Orange', 'MinimapIcon 0 Orange Star'],
  nivel: ['SetFontSize 43', 'SetBorderColor 219 122 255 255', 'SetBackgroundColor 52 13 77 245', 'PlayAlertSound 2 300', 'PlayEffect Purple', 'MinimapIcon 1 Purple Diamond'],
  pieza: ['SetFontSize 43', 'SetTextColor 255 255 255 255', 'SetBorderColor 90 240 220 255', 'SetBackgroundColor 8 70 66 255', 'PlayAlertSound 2 300', 'PlayEffect Cyan', 'MinimapIcon 1 Cyan Hexagon'],
  candidato: ['SetFontSize 38', 'SetBorderColor 173 151 221 255', 'SetBackgroundColor 29 24 48 235']
};
// Una base blanca no vale nada por sí sola: se ve en morado, sin sonido
ESTILO.base = ['SetFontSize 40', ...ESTILO.nivel.slice(1, 3), 'MinimapIcon 2 Purple Diamond'];
// Un candidato raro no puede verse menos que con NeverSink, que mientras subes marca en el mapa las joyas raras
ESTILO.raro = ['SetFontSize 42', ...ESTILO.candidato.slice(1), 'PlayEffect Purple', 'MinimapIcon 2 Purple Diamond'];
const lista = l => l.map(x => `"${x}"`).join(' '), comillas = l => [...l.matchAll(/"([^"]+)"/g)].map(m => m[1]);
// Lo que NeverSink enseña con el sonido 6, lo más caro, o con el 1, lo siguiente, lo conserva: una runa de varios divinos no puede sonar como otra cualquiera
const BLOQUES = ORIGINAL.split('\n').filter(l => !l.startsWith('#')).join('\n').split(/\n(?=Show|Hide)/).filter(b => b.startsWith('Show') && !b.includes('AreaLevel <= 64')).map(b => ({tipo: (b.match(/\$type->(\S+)/) || [])[1], bases: new Set(b.split('\n').filter(l => l.includes('BaseType')).flatMap(comillas)), sonido: Number((b.match(/PlayAlertSound (\d+)/) || [])[1])}));
const IDOLOS = [...new Set(BLOQUES.filter(b => b.tipo === 'sockets->general').flatMap(b => [...b.bases]))].filter(b => /\bIdol\b/.test(b)).sort();
export const sonido = (tipo, base) => { const b = BLOQUES.find(b => b.tipo === tipo && b.bases.has(base)); return b && [6, 1].includes(b.sonido) ? b.sonido : 0; };
const regla = (nombre, condiciones, estilo, suena) => [`Show # AEON - ${nombre}`, ...condiciones, ...ESTILO[estilo].map(a => !suena ? a : /^SetFontSize/.test(a) ? 'SetFontSize 45' : /^PlayAlertSound/.test(a) ? `PlayAlertSound ${suena} 300` : a.replace(/^MinimapIcon \d/, 'MinimapIcon 0'))].join('\n\t');
const porSonido = (nombre, tipo, bases, condiciones, estilo) => [6, 1, 0].map(s => [s, bases.filter(b => sonido(tipo, b) === s)]).filter(([, l]) => l.length).map(([s, l]) => regla(nombre + ({6: ', de lo más caro', 1: ', de lo caro'}[s] || ''), [...condiciones, `BaseType == ${lista(l)}`], estilo, s));

// Desde la 1.0 los niveles de esbirros de un cetro son un prefijo. Los que ya existían los llevan como sufijo, y ahí hay uno más
const enSufijo = a => 'of the ' + a.replace(/'s$/, ''), afijos = clase => EQUIPO.niveles[clase].map(x => x.afijo);
const primero = clase => EQUIPO.niveles[clase][0].o, CAMPANA = 'AreaLevel <= 64', MAPAS = 'AreaLevel >= 65', junta = l => [...new Set(l)];
// Una pieza con dos engarces es excepcional y NeverSink la anuncia con sonido: un aviso discreto nuestro no puede taparla
const SENCILLO = 'Sockets <= 1';
export function reglas(id) {
  const k = EQUIPO.clases[id], cetro = k.afijos.includes('Sceptres'), otras = k.afijos.filter(c => c !== 'Sceptres'), caen = otras.filter(c => c !== 'Belts'), suCetro = k.cetros.length ? `BaseType == ${lista(k.cetros)}` : 'Class == "Sceptres"', sinIdentificar = 'Identified False';
  return [
    ...porSonido('base de un único de sus guías', 'uniques', Object.keys(k.unicos), ['Rarity Unique'], 'unico'),
    ...(cetro ? [
      regla('niveles de esbirros en un cetro', ['Rarity Magic Rare', 'Class == "Sceptres"', 'Identified True', `HasExplicitMod >=1 ${lista([...afijos('Sceptres'), ...afijos('Sceptres').map(enSufijo), 'of the Tyrant'])}`], 'nivel'),
      regla('su cetro, con dos engarces', ['Rarity Normal Magic Rare', suCetro, 'Sockets >= 2'], 'nivel', 1)
    ] : []),
    ...(k.cetros.length ? [regla('su cetro, blanco para fabricar', ['Rarity Normal', 'Corrupted False', 'Mirrored False', `ItemLevel >= ${EQUIPO.niveles.Sceptres.at(-1).o}`, suCetro], 'base')] : []),
    ...(otras.length ? [regla('niveles de esbirros en otra pieza', ['Rarity Magic Rare', `Class == ${lista(otras)}`, 'Identified True', `HasExplicitMod >=1 ${lista(junta(otras.flatMap(afijos)))}`], 'nivel')] : []),
    regla('puede traer los mejores niveles de esbirros', ['Rarity Rare', `Class == ${lista([...(cetro ? ['Sceptres'] : []), ...caen])}`, sinIdentificar, 'UnidentifiedItemTier >= 3'], 'nivel'),
    ...porSonido('runa o ídolo de sus guías', 'sockets->general', k.engarces, ['Class == "Augment"'], 'pieza'),
    ...(k.idolos ? porSonido('cualquier ídolo', 'sockets->general', IDOLOS, ['Class == "Augment"'], 'pieza') : []),
    ...porSonido('gema de asistencia de linaje', 'gems->lineage', k.linaje, [], 'pieza'),
    regla('joya de esbirros', ['Rarity Magic Rare', 'Class == "Jewels"', `BaseType == ${lista(k.joyas)}`], 'pieza'),
    ...(k.regalos.length ? [regla('regalo del Árbol del Génesis', [`BaseType == ${lista(k.regalos)}`], 'pieza')] : []),
    ...(k.cetros.length ? [regla('mapas, su cetro sin identificar', ['Rarity Rare', suCetro, sinIdentificar, MAPAS], 'raro')] : []),
    ...[['Rare', 'raro'], ['Magic', 'candidato']].flatMap(([rareza, estilo]) => [
      ...(cetro ? [regla(`campaña, cetro sin identificar`, [`Rarity ${rareza}`, 'Class == "Sceptres"', sinIdentificar, SENCILLO, `ItemLevel >= ${primero('Sceptres')}`, CAMPANA], estilo)] : []),
      ...(caen.length ? [regla(`campaña, ${caen.map(c => ({Helmets: 'casco', Amulets: 'amuleto'})[c]).join(' o ')} sin identificar`, [`Rarity ${rareza}`, `Class == ${lista(caen)}`, sinIdentificar, SENCILLO, `ItemLevel >= ${Math.min(...caen.map(primero))}`, CAMPANA], estilo)] : [])
    ])
  ];
}
const comenta = l => l.map(x => ('# ' + x).trimEnd()).join('\n');
const LEYENDA = ['Naranja con estrella: base de un único que piden sus guías. Sin identificar no se sabe cuál es.', 'Morado con rombo: niveles de esbirros en una pieza identificada, o una pieza que puede traer los mejores.', 'Turquesa con hexágono: runa, ídolo, joya, gema de linaje o regalo del Génesis que usan sus guías.', 'Lavanda: sin identificar. Puede traer niveles de esbirros.', 'Lo que más vale suena igual que con NeverSink.'];
export function genera(id) {
  const k = EQUIPO.clases[id];
  return comenta([`${k.filtro} | AEON PoE2 Atlas`, `Parche ${EQUIPO.parche} | NeverSink ${VERSION} Semi-Strict, entero y sin cambios, debajo de estas reglas`, 'https://ghenwy.github.io/aeon-poe2-atlas/guias/', '', ...LEYENDA, '', 'Únicos que señala:', ...Object.entries(k.unicos).map(([base, l]) => `  ${base}: ${l.join(', ')}`), '', ...LICENCIA.split('\n')]) + '\n\n' + reglas(id).join('\n\n') + '\n\n' + ORIGINAL;
}

/* ---------- Los dos filtros personales ----------
   Son las opciones que Ghenwy eligió en el 1.0.1a, aplicadas a la versión que se le pase. La prueba comprueba que con NeverSink 1.0.3 salen, byte a byte, los dos que ya había */
const uno = (texto, busca, pon) => { if (texto.split(busca).length !== 2) throw Error(`NeverSink ha cambiado: no encuentro una sola vez «${busca}»`); return texto.replace(busca, () => pon); };
const CLASES = 'Class == ' + lista(['Amulets', 'Belts', 'Body Armours', 'Boots', 'Bows', 'Bucklers', 'Crest Shields', 'Crossbows', 'Daggers', 'Foci', 'Gloves', 'Helmets', 'One Hand Maces', 'One Hand Swords', 'Quarterstaves', 'Quivers', 'Rings', 'Sceptres', 'Spears', 'Staves', 'Talismans', 'Targes', 'Tower Shields', 'Traps', 'Two Hand Maces', 'Two Hand Swords', 'Wands', 'Jewels', 'Charms', 'Fishing Rods']);
const bloque = (cabeza, ...l) => [cabeza, ...l].join('\n\t') + '\n\n', AVISO = ['SetFontSize 43', 'SetBorderColor 219 122 255 255', 'SetBackgroundColor 52 13 77 245', 'PlayEffect Purple', 'MinimapIcon 1 Purple Diamond', 'PlayAlertSound 2 160'], DISCRETO = ['SetFontSize 36', 'SetBorderColor 173 151 221 255', 'SetBackgroundColor 29 24 48 235'];
// Solo equipo raro y único. Lo demás, como lo deje NeverSink
const SOLO_RAROS = bloque('Hide', 'Rarity Normal Magic', CLASES, 'DisableDropSound True'), SE_VE = ['Rare', 'Unique'].map(r => bloque('Show', 'Rarity ' + r, CLASES, 'SetFontSize 38')).join('');
const sinCapas = base => ['Hide # $type->hidelayer $tier->raresendgame\n', 'Hide # $type->hidelayer $tier->final\n'].reduce((t, capa) => uno(t, capa, SE_VE + capa), base);
// Lo que NeverSink esconde por barato, a la vista y en pequeño: se vende
const COMERCIO = ['SetFontSize 36', 'SetTextColor 238 211 150 255', 'SetBorderColor 162 133 81 220', 'SetBackgroundColor 20 16 11 225'].join('\n\t');
const comercio = base => base.replace(/^Hide # (.*\$tier->exhide) !utility_minimize((?:\n\t.*)*?)\n\tSetFontSize 18\n\tSetBackgroundColor 20 20 0 0$/gm, (_, etiqueta, l) => `Show # Comercio - ${etiqueta}${l}\n\t${COMERCIO}`)
  .replace(/^Hide # (.*\$tier->supplieslow.*(?:\n\t.*)*?)\n\tSetTextColor 170 158 130$/m, (_, l) => `Show # Comercio - ${l}\n\tSetTextColor 224 196 143\n\tSetBackgroundColor 22 17 10 220`);
const DE_BRUJA = `# Bruja invocadora | PoE 2 1.0.0c | NeverSink 1.0.1a Semi-Strict
# Violeta y rombo: afijo explicito habitual de nivel de esbirros.
# Turquesa: al menos dos engarces en equipo normal o magico.
# Lavanda discreto: comprobar la pieza. No garantiza ningun modificador.
# No se puede leer el afijo oculto de un objeto sin identificar.
# Los raros y unicos conservan la base de NeverSink si no hay coincidencia especial.

` + [
  ['Nivel de esbirros - cetros', 'Rarity Magic Rare', 'Class == "Sceptres"', 'Identified True', `HasExplicitMod >=1 ${lista(["Taskmaster's", "Despot's", "Overseer's", "Slavedriver's", 'of the Taskmaster', 'of the Despot', 'of the Overseer', 'of the Slavedriver'])}`, ...AVISO],
  ['Nivel de esbirros - cascos, amuletos y cintos especiales', 'Rarity Magic Rare', 'Class == "Helmets" "Amulets" "Belts"', 'Identified True', `HasExplicitMod >=1 ${lista(['of the Taskmaster', 'of the Despot', 'of the Overseer'])}`, ...AVISO],
  ['2+ engarces, incluso si es un objeto corrupto', 'Rarity Normal Magic', 'Sockets >= 2', 'SetFontSize 39', 'SetBorderColor 55 228 212 255', 'SetBackgroundColor 8 38 43 245', 'MinimapIcon 2 Cyan Square'],
  ['Candidato - cetro', 'Rarity Magic', 'Class == "Sceptres"', 'Identified False', 'ItemLevel >= 2', ...DISCRETO], ['Candidato - casco o amuleto', 'Rarity Magic', 'Class == "Helmets" "Amulets"', 'Identified False', 'ItemLevel >= 5', ...DISCRETO],
  ['Corrupcion - el implicito de un casco puede incluir un nivel de esbirros', 'Rarity Normal Magic', 'Class == "Helmets"', 'Corrupted True', ...DISCRETO], ['Amanamu - el nombre del prefijo no garantiza el efecto concreto', 'Rarity Magic Rare', 'Class == "Foci"', 'Identified True', `HasExplicitMod >=1 "Amanamu's"`, ...DISCRETO]
].map(([nombre, ...l]) => bloque('Show # ' + nombre, ...l)).join('') + '# Equipo restante de rareza normal o magica\n';
// ajusta: qué reglas de la clase le valen, y con qué rarezas. En el de Duelista no hay nada blanco ni azul; en el de Bruja, solo los engarces y los candidatos que ya tenía
const soloRaro = r => { const [linea, l] = r.match(/^\tRarity (.+)$/m) || []; if (!linea) return r; const quedan = l.split(' ').filter(x => x === 'Rare' || x === 'Unique'); return quedan.length ? r.replace(linea, '\tRarity ' + quedan.join(' ')) : null; };
export const PERSONALES = {
  duelista: {ajusta: soloRaro, ruta: ['nuevos', 'Duelista - Solo raros y unicos.filter'], hace: base => '# Duelista - variante local de NeverSink 1.0.1a Semi-Strict\n# Solo equipo raro y unico. Frascos, gemas, moneda y misiones siguen las reglas base.\n' + SOLO_RAROS + sinCapas(base)},
  bruja: {ajusta: r => /^Show # AEON - (?:su cetro, blanco|joya de esbirros)/.test(r) ? soloRaro(r) : r, ruta: ['bruja', 'Bruja - Esbirros, 2 engarces y comercio.filter'], hace: base => DE_BRUJA + SOLO_RAROS + comercio(sinCapas(base))}
};
// Los personales llevan delante las reglas de su clase
export const personal = id => comenta([`${EQUIPO.clases[id].n}, filtro personal | Parche ${EQUIPO.parche} | NeverSink ${VERSION} Semi-Strict`, 'Primero, las reglas de sus guías. Debajo, las opciones de siempre sobre la versión nueva de NeverSink.', ...LEYENDA]) + '\n\n' + reglas(id).map(PERSONALES[id].ajusta).filter(Boolean).join('\n\n') + '\n\n' + PERSONALES[id].hace(ORIGINAL);

/* Todo lo que se escribe en filtros/<versión>/: [carpeta, archivo, texto]. Las huellas sirven para comprobar la copia instalada en el juego */
export const archivos = () => [...Object.entries(EQUIPO.clases).map(([id, k]) => ['invocador', k.filtro + '.filter', genera(id)]), ...Object.entries(PERSONALES).map(([id, {ruta}]) => [...ruta, personal(id)])];
export const verificacion = l => [`PoE 2 ${EQUIPO.parche} | NeverSink ${VERSION}`, 'Generado por herramientas/genera-filtros.mjs. Comprobado con un simulador en local; en el juego, todavía no.', ...[['originales', "NeverSink's filter 2 - 2-SEMI-STRICT.filter", ORIGINAL], ...l].map(([carpeta, nombre, texto]) => `${carpeta} ${nombre} ${createHash('sha256').update(texto).digest('hex').toUpperCase()}`)].join('\n') + '\n';
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const carpeta = join(RAIZ, 'filtros', VERSION), l = archivos();
  for (const [donde, nombre, texto] of l) { mkdirSync(join(carpeta, donde), {recursive: true}); writeFileSync(join(carpeta, donde, nombre), texto); console.log(nombre); }
  writeFileSync(join(carpeta, 'verificacion.txt'), verificacion(l));
}
