// Comprueba el portal sin navegador: lo que dicen sus páginas es lo que hay en las guías, los filtros y PathFinder.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '../..'), lee = f => readFileSync(join(RAIZ, f), 'utf8');
const ventana = {};
for (const f of ['guias/datos/atlas.js', 'portal/js/ejercito.js']) new Function('window', lee(f))(ventana);
const {ATLAS, Ejercito} = ventana, portada = lee('portal/index.html');
const Permanents = createRequire(import.meta.url)('../../pathfinder/src/permanents.js');
const paginas = readdirSync(join(RAIZ, 'portal')).filter(f => f.endsWith('.html')).map(f => 'portal/' + f);
const conMedidas = Object.entries(ATLAS.builds).filter(([, b]) => Ejercito.MEDIDAS.every(([k]) => b[k] !== null));
const etapas = ([id, b]) => Object.entries(b.ejercito).map(([e, x]) => ({donde: `${id}, ${e}`, b, e, ...x}));

test('todas las páginas llevan la cabecera y el pie de la portada, con sus dos avisos', () => {
  const trozo = (f, etiqueta) => lee(f).match(new RegExp(`<${etiqueta} class=[\\s\\S]*?</${etiqueta}>`))[0].replace(' aria-current="page"', '');
  for (const f of paginas) for (const etiqueta of ['header', 'footer']) assert.equal(trozo(f, etiqueta), trozo('portal/index.html', etiqueta), f);
  assert.match(trozo('portal/index.html', 'header'), /En desarrollo/);
  assert.match(trozo('portal/index.html', 'footer'), /no está afiliado a Grinding Gear Games/);
});

test('todas las piezas llevan el mismo menú', () => {
  const menu = f => [...lee(f).match(/<header class="cabecera">[\s\S]*?<\/header>/)[0].matchAll(/href="([^"]+)"[^>]*>([^<]*)/g)].map(([, destino, texto]) => [texto, join(dirname(f), destino)]);
  for (const f of ['guias/index.html', 'guias/clases/bruja.html', 'optimizador/index.html', 'pathfinder/index.html', 'pathfinder/lab.html']) assert.deepEqual(menu(f), menu('portal/index.html'), f);
});

// Un guion repetido declara dos veces lo mismo y para la página entera. Pasa al unir dos ramas
test('ninguna página carga dos veces el mismo guion', () => {
  for (const f of [...paginas, 'guias/index.html', 'guias/clases/bruja.html', 'optimizador/index.html', 'pathfinder/index.html', 'pathfinder/lab.html']) {
    const guiones = [...lee(f).matchAll(/<script[^>]* src="([^"]+)"/g)].map(([, u]) => u);
    assert.deepEqual(guiones, [...new Set(guiones)], f);
  }
});

test('cada tropa de un ejército con medidas tiene nombre, luz y retrato en el portal', () => {
  const css = lee('portal/css/aeon.css');
  for (const {donde, filas} of conMedidas.flatMap(etapas)) for (const {t} of filas) {
    const tropa = Ejercito.TROPAS[t];
    assert.ok(tropa, `${donde}: falta «${t}» en portal/js/ejercito.js`);
    assert.ok(css.includes(`--${tropa.luz}:`), `${t}: no existe la luz ${tropa.luz}`);
    if (tropa.lamina) assert.ok(existsSync(join(RAIZ, `portal/img/legion/retrato-${Ejercito.enRetrato(t)}.webp`)), `${t}: falta su retrato`);
  }
});

test('el panel cuenta los mismos esbirros que las guías y nunca gasta de más', () => {
  for (const {donde, b, e, espiritu, filas} of conMedidas.flatMap(etapas)) {
    const {uds} = Ejercito.repartir(Ejercito.filasDe(b, e), espiritu);
    for (const f of filas) assert.equal(uds[f.t], f.uds, `${donde}, ${f.t}`);
    for (let n = 0; n <= 650; n += 25) assert.ok(Ejercito.repartir(Ejercito.filasDe(b, e), n).libre >= 0, `${donde}, con ${n} de Espíritu`);
  }
});

// En campaña, El hormiguero lleva las hormigas del acto 3. El panel enseñaba cero de las del acto 6
test('las tarjetas de cada etapa enseñan la tropa que lleva el ejército en esa etapa', () => {
  for (const {donde, b, e, filas} of conMedidas.flatMap(etapas)) {
    // El zoo no llena con ninguna tropa el Espíritu que sobra: la suya son las bestias domadas
    const {t, uds} = filas.find(f => f.n === 'resto') || filas.find(f => f.pct && f.uds);
    if (uds) assert.ok(Ejercito.orden(b, e).tarjetas.includes(t), `${donde}: no sale «${t}»`);
  }
});

// El gorila lleva lobos solo en campaña y El zoo, dos clases de hormiga. La escena se paraba con lo primero y perdía las segundas
test('cada etapa se forma con su tropa delante', () => {
  const primera = (id, e) => Ejercito.plan(ATLAS.builds[id], e)[0][0];
  assert.deepEqual(['campana', 'mapas', 'final'].map(e => primera('bruja-brutos', e)), ['segador', 'bruto', 'bruto']);
  for (const [id, b] of conMedidas) for (const e of Object.keys(b.ejercito)) assert.deepEqual(new Set(Ejercito.plan(b, e).map(String)), new Set(Ejercito.plan(b).map(String)), id);
});

test('la escena guarda sitio para cada tropa de cada etapa y suma las que comparten figura', () => {
  for (const {donde, b, e, espiritu, filas} of conMedidas.flatMap(etapas)) {
    const sitios = Ejercito.plan(b), figuras = sitios.map(([k]) => k), {uds} = Ejercito.repartir(Ejercito.filasDe(b, e), espiritu), enPie = Ejercito.enPie(b, uds);
    assert.equal(new Set(figuras).size, figuras.length, `${donde}: figura repetida`);
    for (const {t} of filas) assert.ok(figuras.includes(Ejercito.enEscena(t)), `${donde}: no hay sitio para «${t}»`);
    for (const [k, n] of sitios) assert.ok(n >= Math.min(6, enPie[k]), `${donde}: ${k} se queda en ${n}`);
    assert.deepEqual(Object.keys(enPie).sort(), [...figuras].sort(), donde);
    assert.equal(Object.values(enPie).reduce((s, n) => s + n, 0), filas.reduce((s, f) => s + f.uds, 0), donde);
  }
});

test('cada personaje con figura encabeza su ejército, su tarjeta y la página donde se elige clase', () => {
  new Function('window', lee('portal/js/datos-renders.js'))(ventana);
  const juntos = lee('portal/js/legion.js').match(/const JUNTOS = \{(.*?)\};/)[1], indice = lee('guias/index.html');
  for (const {id, builds} of ATLAS.clases) {
    if (!builds.some(b => conMedidas.some(([x]) => x === b))) continue;
    assert.ok(ventana.LEGION[id], `${id} no tiene figura`);
    assert.match(juntos, new RegExp(`\\b${id === 'guerrero' ? 'titan' : id}:`), `${id} no sale con los demás`);
    assert.match(indice, new RegExp(`href="clases/${id}\\.html"><img class="quien"`), `${id} no sale en su tarjeta`);
  }
});

// Pinchar en un espectro de la lista abre su ficha. Con una clave que no existe, el bestiario se queda en la primera
test('el bestiario tiene la ficha de cada figura que enlazan las guías, y dice cuántas hay', () => {
  const fichas = [...lee('portal/js/coleccion.js').matchAll(/^    (\w+): \{\n      nombre: "([^"]+)"/gm)].map(([, clave]) => clave), piden = [...lee('guias/espectros.html').matchAll(/bestiario\.html\?ficha=(\w+)#coleccion"/g)].map(([, clave]) => clave);
  assert.ok(piden.length > 10);
  for (const clave of piden) assert.ok(fichas.includes(clave), clave);
  for (const clave of fichas) for (const tipo of ['lamina', 'retrato']) assert.ok(existsSync(join(RAIZ, `portal/img/legion/${tipo}-${clave}.webp`)), `${clave}: falta ${tipo}`);
  const CUANTAS = {41: 'Cuarenta y una'};
  for (const f of ['portal/bestiario.html', 'portal/LEEME.md']) assert.ok(lee(f).includes(`${CUANTAS[fichas.length]} fichas`), `${f} no dice que son ${fichas.length}`);
});

// La hoja se descarga al girarla, a menudo con los datos del móvil. Y si alguien rehace la figura de frente y no la vuelta, los ojos dejan de coincidir
test('cada criatura del bestiario se puede ver por todos lados', () => {
  for (const f of ['datos-renders', 'datos-gira']) new Function('window', lee(`portal/js/${f}.js`))(ventana);
  const primeras = [...lee('portal/js/coleccion.js').matchAll(/modelos: \["(\w+)"/g)].map(([, modelo]) => modelo);
  assert.deepEqual(Object.keys(ventana.GIRA).sort(), [...primeras].sort());
  for (const modelo of primeras) {
    const vuelta = ventana.GIRA[modelo], pesa = statSync(join(RAIZ, `portal/img/legion/gira/${modelo}.webp`)).size;
    assert.ok(pesa < 1e6, `${modelo} pesa ${Math.round(pesa / 1024)} KB`);
    for (const cual of ['ojos', 'fuego']) for (const [i, p] of ventana.LEGION[modelo][cual].entries()) {
      const lados = vuelta[cual][i];
      assert.equal(lados.length, 3 * vuelta.n, modelo);
      if (lados[2]) for (const k of [0, 1]) assert.ok(Math.abs(lados[k] / 1000 - p[k]) < .006, `${modelo}: ${cual} en ${lados[k] / 1000} y de frente en ${p[k]}`);
    }
  }
});

test('las cuentas escritas en la portada son las de las guías y PathFinder', () => {
  const NUMERO = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro'], Mayuscula = s => s[0].toUpperCase() + s.slice(1);
  const guias = ATLAS.clases.map(c => c.n), [bruja, druida, cazadora, exploradora, hechicera, mercenario, guerrero, monje] = ['bruja', 'druida', 'cazadora', 'exploradora', 'hechicera', 'mercenario', 'guerrero', 'monje'].map(id => ATLAS.clases.find(c => c.id === id).builds.length);
  // El juego tiene diez clases y la Sombra se queda fuera, porque su camino no lleva ejército.
  for (const frase of [
    `${Ejercito.lista(guias)} tienen guía. La Sombra no: su camino no lleva ejército.`, `${Mayuscula(NUMERO[guias.length])} clases listas`,
    `${Mayuscula(NUMERO[bruja])} ejércitos de Bruja, ${NUMERO[druida]} de Druida, ${NUMERO[cazadora]} de Cazadora, ${exploradora === 1 ? 'uno' : NUMERO[exploradora]} de Exploradora, ${NUMERO[hechicera]} de Hechicera, ${NUMERO[mercenario]} de Mercenario, ${NUMERO[guerrero]} de Guerrero y ${monje === 1 ? 'uno' : NUMERO[monje]} de Monje`, `${Mayuscula(NUMERO[bruja + druida + cazadora + exploradora + hechicera + mercenario + guerrero + monje])} ejércitos`, `Para sus ${NUMERO[bruja]} ejércitos.`, `Para sus ${NUMERO[druida]} ejércitos de animales.`, `Para sus ${NUMERO[cazadora]} ejércitos de bestias.`, `Para ${exploradora === 1 ? 'su ejército' : `sus ${NUMERO[exploradora]} ejércitos`} de hormigas y lobos.`, `Para sus ${NUMERO[hechicera]} ejércitos con genio.`, `Para sus ${NUMERO[mercenario]} ejércitos de granaderos.`, `Para ${guerrero === 1 ? 'su ejército' : `sus ${NUMERO[guerrero]} ejércitos`} de terracota.`, `Para ${ATLAS.builds['monje-llama'].n}.`,
    `Son ${Permanents.list.length} en los seis actos y ${Permanents.after.length} más al terminar.`,
  ]) assert.ok(portada.includes(frase), `portal/index.html ya no dice: ${frase}`);
});

test('la portada carga todos los guiones de PathFinder que hacen falta para decir qué se deja atrás', () => {
  const guiones = [...portada.matchAll(/<script src="\.\.\/(pathfinder\/[^"]+)"/g)].map(m => lee(m[1]));
  const {behind, other} = runInNewContext(guiones.join('\n') + '\nLeft.review({status: {}, visited: ["frey"]}, null)');
  assert.ok(behind.length + other.length);
});

test('la portada ofrece el filtro de cada clase que tiene guía', () => {
  for (const {id, n} of ATLAS.clases) assert.ok(portada.includes(`href="../filtros/${ATLAS.filtros.version}/invocador/${encodeURIComponent(ATLAS.filtros[id])}.filter" download>${n}<`), n);
});

test('la muestra de botín lleva los colores de los filtros que se descargan', () => {
  const filtro = decodeURIComponent(portada.match(/href="\.\.\/(filtros\/[^"]+)" download>Bruja/)[1]), reglas = lee(filtro), css = lee('portal/css/aeon.css');
  const rgb = hex => (hex.length === 4 ? [...hex.slice(1)].map(c => c + c) : hex.slice(1).match(/../g)).map(c => parseInt(c, 16)).join(' ');
  const muestras = [...css.matchAll(/\.botin\.(\w+)\{[^}]*background:(#\w+);border-color:(#\w+)/g)];
  assert.equal(muestras.length, 4);
  for (const [, cual, fondo, borde] of muestras)
    for (const [orden, color] of [['SetBackgroundColor', fondo], ['SetBorderColor', borde]]) assert.ok(reglas.includes(`${orden} ${rgb(color)}`), `${cual}: ${orden} ${rgb(color)} no está en ${filtro}`);
});
