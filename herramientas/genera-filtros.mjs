// Filtros de objetos para invocadores: reglas propias encima del filtro de NeverSink, que se copia entero y sin tocar.
//   node herramientas/genera-filtros.mjs
// Los nombres de base tienen que existir en el filtro de NeverSink: uno desconocido impide que el juego cargue el archivo.
import {mkdirSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const VERSION = '1.0.3', PARCHE = '1.0.1';
const FILTROS = fileURLToPath(new URL('../filtros/' + VERSION + '/', import.meta.url));
export const ORIGINAL = readFileSync(join(FILTROS, 'originales', "NeverSink's filter 2 - 2-SEMI-STRICT.filter"), 'utf8');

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

const ESTILO = {
  unico: ['SetFontSize 45', 'SetTextColor 255 255 255 255', 'SetBorderColor 255 150 60 255', 'SetBackgroundColor 110 45 10 255', 'PlayAlertSound 3 300', 'PlayEffect Orange', 'MinimapIcon 0 Orange Star'],
  nivel: ['SetFontSize 43', 'SetBorderColor 219 122 255 255', 'SetBackgroundColor 52 13 77 245', 'PlayAlertSound 2 300', 'PlayEffect Purple', 'MinimapIcon 1 Purple Diamond'],
  pieza: ['SetFontSize 43', 'SetTextColor 255 255 255 255', 'SetBorderColor 90 240 220 255', 'SetBackgroundColor 8 70 66 255', 'PlayAlertSound 2 300', 'PlayEffect Cyan', 'MinimapIcon 1 Cyan Hexagon'],
  candidato: ['SetFontSize 38', 'SetBorderColor 173 151 221 255', 'SetBackgroundColor 29 24 48 235']
};
const lista = l => l.map(x => `"${x}"`).join(' ');
const regla = (nombre, condiciones, estilo) => [`Show # Invocador - ${nombre}`, ...condiciones, ...ESTILO[estilo]].join('\n\t');

// El Cetro traqueteante regala guerreros esqueleto: es el único entre los que nombra NeverSink. Path of Building lista seis más que ya no aparecen en su filtro. El Cetro temporal acelera a todo el ejército y es el del Druida
const CETROS = ['Rattling Sceptre', 'Chronal Sceptre'];
export const FILTROS_INVOCADOR = {
  'Invocador - No muertos': {
    para: 'Ejércitos de no muertos: esqueletos, espectros, zombis y calaveras. También los animales del Druida, que son espectros',
    // Chober Chaber, Timbre de trinchera, Dedos de árbol, Huesos de Ullr, Anillo del agarre eterno, Vis Mortis, Amanecer envolvente, Manto de almas, Sacrosanto, Guardián prismático, Mano de lágrimas negras y Umbilicus Immortalis
    unicos: ['Leaden Greathammer', 'Spiked Club', 'Riveted Mitts', 'Lattice Sandals', 'Pearl Ring', "Scholar's Raiment", 'Pilgrim Vestments', 'Sacrificial Mantle', 'Corvus Mantle', 'Intricate Crest Shield', 'Rattling Sceptre', 'Rawhide Belt'],
    engarces: ['Primate Idol', 'Snake Idol', 'Ancient Rune of the Horde', 'Greater Rune of Leadership', 'Idol of Ralakesh', 'Idol of the Sycophant', "Amanamu's Gaze", "Citaqualotl's Thesis", 'Carved Majesty', 'Rune of the Blossom', 'Rune of Liberation', 'Idol of Maxarius'],
    joyas: ['Sapphire'], cetros: true
  },
  'Invocador - Bestias': {
    para: 'Compañeros y bestias de la Caminante espiritual',
    // El martillo de la fe, Efigie de Sylvan, Dedos de árbol, Anillo del agarre eterno, Aullido del alfa y Chober Chaber
    unicos: ['Giant Maul', 'Stoic Sceptre', 'Riveted Mitts', 'Pearl Ring', 'Plumed Cap', 'Leaden Greathammer'],
    engarces: ['Idol of the Sycophant', 'Primate Idol', 'Hawk Idol', 'Greater Rune of Leadership', 'Idol of Ralakesh', "Amanamu's Gaze"],
    joyas: ['Emerald', 'Sapphire']
  },
  'Invocador - Escudero y arma viviente': {
    para: 'Caballero con Escudero y Herrero de Kitava',
    // El monarca sagrado, La formación caída, Astramentis, Restricción de hierro, Corona de ojos, Aplastadedos, Agarre del maestro, Brutus' Lead Sprinkler, Sacrificio de oro y Pilar de Chernobog
    unicos: ['Lavish Crown', 'Lamellar Mail', 'Stellar Amulet', 'Vagabond Armour', 'Vermeil Circlet', 'Trimmed Greaves', 'Tethering Bands', 'Morning Star', 'Twilight Longsword', 'Blacksteel Tower Shield'],
    engarces: ['Idol of the Sycophant', 'Primate Idol', 'Hawk Idol', 'Greater Rune of Leadership'],
    joyas: ['Emerald', 'Sapphire']
  }
};

export function genera(nombre) {
  const f = FILTROS_INVOCADOR[nombre];
  const reglas = [
    regla('base de un único de la build', ['Rarity Unique', `BaseType == ${lista(f.unicos)}`], 'unico'),
    regla('niveles de esbirros en un cetro', ['Rarity Magic Rare', 'Class == "Sceptres"', 'Identified True', `HasExplicitMod >=1 ${lista(["Taskmaster's", "Despot's", "Overseer's", "Slavedriver's", 'of the Taskmaster', 'of the Despot', 'of the Overseer', 'of the Slavedriver', 'of the Tyrant'])}`], 'nivel'),
    regla('niveles de esbirros en casco, amuleto o cinturón', ['Rarity Magic Rare', 'Class == "Helmets" "Amulets" "Belts"', 'Identified True', `HasExplicitMod >=1 ${lista(['of the Taskmaster', 'of the Despot', 'of the Overseer'])}`], 'nivel'),
    regla('runas e ídolos de la build', ['Class == "Augment"', `BaseType == ${lista(f.engarces)}`], 'pieza'),
    regla('joyas con esbirros', ['Rarity Magic Rare', 'Class == "Jewels"', `BaseType == ${lista(f.joyas)}`], 'pieza'),
    regla('anillo y cinturón del Árbol del Génesis', [`BaseType == ${lista(['Signet Wombgift', 'Banded Wombgift'])}`], 'pieza'),
    ...(f.cetros ? [
      regla('cetro de la build, base para fabricar', ['Rarity Normal', 'Corrupted False', 'Mirrored False', 'ItemLevel >= 78', `BaseType == ${lista(CETROS)}`], 'nivel'),
      regla('cetro de la build sin identificar', ['Rarity Rare', 'Identified False', 'AreaLevel >= 65', `BaseType == ${lista(CETROS)}`], 'candidato')
    ] : []),
    regla('campaña, cetro sin identificar', ['Rarity Magic Rare', 'Class == "Sceptres"', 'Identified False', 'ItemLevel >= 2', 'AreaLevel <= 64'], 'candidato'),
    regla('campaña, casco o amuleto sin identificar', ['Rarity Magic Rare', 'Class == "Helmets" "Amulets"', 'Identified False', 'ItemLevel >= 5', 'AreaLevel <= 64'], 'candidato')
  ];
  const cabecera = [
    `AEON PoE2 Atlas | ${nombre}`, f.para, `Parche ${PARCHE} | NeverSink ${VERSION} Semi-Strict, entero y sin cambios, debajo de estas reglas`, 'https://ghenwy.github.io/aeon-poe2-atlas/guias/', '',
    'Naranja con estrella: base de un único de la build. Sin identificar no se sabe cuál es.', 'Morado con rombo: niveles de esbirros en una pieza identificada, o cetro blanco para fabricar.', 'Turquesa con hexágono: runa, ídolo, joya o regalo del Génesis que usa la build.', 'Lavanda: sin identificar. Puede traer niveles de esbirros.', '',
    ...LICENCIA.split('\n')
  ].map(l => ('# ' + l).trimEnd()).join('\n');
  return cabecera + '\n\n' + reglas.join('\n\n') + '\n\n' + ORIGINAL;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(join(FILTROS, 'invocador'), {recursive: true});
  for (const nombre of Object.keys(FILTROS_INVOCADOR)) { writeFileSync(join(FILTROS, 'invocador', nombre + '.filter'), genera(nombre)); console.log(nombre); }
}
