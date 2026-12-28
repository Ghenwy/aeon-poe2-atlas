// Comprueba el portal sin navegador: lo que dicen sus páginas es lo que hay en las guías, los filtros y PathFinder.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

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

// Con el equipo ocupado, salir de la pantalla y volver llega junto. Quien lee solo lo primero cree que la pieza sigue fuera, y no la dibuja
test('lo que se dibuja al estar a la vista hace caso al último aviso, y no al primero', () => {
  const guiones = ['portal/js', 'optimizador/js'].flatMap(d => readdirSync(join(RAIZ, d)).map(f => `${d}/${f}`)).filter(f => lee(f).includes('new IntersectionObserver('));
  assert.ok(guiones.length > 5);
  for (const f of guiones) assert.doesNotMatch(lee(f), /new IntersectionObserver\(\(?\[/, f);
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
  const CUANTAS = {43: 'Cuarenta y tres'};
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

test('la portada y los filtros enseñan todas las clases, en el orden de las guías', () => {
  const clases = f => [...lee(f).match(/<ul class="plantel">([\s\S]*?)<\/ul>/)[1].matchAll(/<li><a href="([^"]+)"[^>]*><img src="([^"]+)"[^>]*><b>([^<]+)</g)];
  assert.deepEqual(clases('portal/index.html').map(([, a, , n]) => [a, n]), ATLAS.clases.map(({id, n}) => [`../guias/clases/${id}.html`, n]));
  assert.deepEqual(clases('portal/filtros.html').map(([, a, , n]) => [a, n]), ATLAS.clases.map(({id, n}) => [`../filtros/${ATLAS.filtros.version}/invocador/${encodeURIComponent(ATLAS.filtros[id])}.filter`, n]));
  for (const f of ['portal/index.html', 'portal/filtros.html']) for (const [, , img] of clases(f)) assert.ok(existsSync(join(RAIZ, 'portal', img)), img);
  // El juego tiene diez clases y la Sombra se queda fuera, porque su camino no lleva ejército
  assert.equal(ATLAS.clases.length, 9); assert.ok(portada.includes('Nueve clases.')); assert.ok(portada.includes('La Sombra no está: su camino no lleva ejército.'));
});

// AEON es bastante más que builds, y la entrada tiene que decirlo. Lo pidió Ghenwy el 27-12-2026
test('la portada abre con seis puertas iguales, y cada una explica lo suyo en tres pasos', () => {
  const grupos = [...portada.matchAll(/<div><h2>([^<]+)<\/h2><ul>([\s\S]*?)<\/ul>/g)].map(([, n, l]) => [n, [...l.matchAll(/<a href="#(\w+)">/g)].map(([, id]) => id)]);
  assert.deepEqual(grupos, [['Antes de jugar', ['guias', 'optimizador', 'filtros']], ['Mientras juegas', ['pathfinder', 'companion', 'brujula']]]);
  assert.ok(portada.indexOf('class="puertas"') < portada.indexOf('id="hueste"'), 'el ejército va después');
  const fichas = [...portada.matchAll(/<article class="herramienta" id="(\w+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(fichas.map(([, id]) => id), grupos.flatMap(([, ids]) => ids));
  for (const [, id, f] of fichas) assert.equal(f.match(/<ol class="como">([\s\S]*?)<\/ol>/)[1].match(/<li>/g).length, 3, id);
  // La brújula no se puede descargar todavía, y no puede parecer que sí
  for (const [, id, f] of fichas) id === 'brujula' ? assert.match(f, /En pruebas[\s\S]*no viene en la descarga/) : assert.match(f, /<a class="boton chico" href="[^"]+"/, id);
  assert.doesNotMatch(fichas.find(([, id]) => id === 'brujula')[2], /class="boton/);
  for (const [, foto] of portada.matchAll(/<img src="(img\/(?:puertas|ventanas)\/[^"]+)"/g)) assert.ok(existsSync(join(RAIZ, 'portal', foto)), foto);
});

test('los tres caminos de la portada tienen cuatro paradas, cada una con su emblema y su sitio', () => {
  const css = lee('portal/css/aeon.css'), rutas = [...portada.matchAll(/data-ruta="(\w+)"[\s\S]*?<\/section>/g)];
  assert.deepEqual(rutas.map(([, r]) => r), [...portada.matchAll(/data-momento="(\w+)"/g)].map(([, m]) => m));
  for (const [ruta, cual] of rutas) {
    const paradas = [...ruta.matchAll(/<a href="([^"#]+)(?:#([^"]+))?"><span class="medalla" data-emblema="(\w+)">/g)]; assert.equal(paradas.length, 4, cual);
    for (const [, destino, ancla, emblema] of paradas) {
      assert.ok(css.includes(`[data-emblema=${emblema}]`), emblema);
      // #mejoras la abre PathFinder con su guion, no es un sitio de la página
      if (ancla && ancla !== 'mejoras') assert.ok(lee(join('portal', destino)).includes(`id="${ancla}"`), `${destino}#${ancla}`);
    }
  }
  assert.ok(portada.includes(`<span id="permanentes">${Permanents.list.length}</span> en los seis actos`));
});

// Lo que recuerdan las guías, el optimizador y PathFinder se queda en su página
test('la portada es la misma para todos', () => assert.doesNotMatch(lee('portal/js/portada.js'), /localStorage/));

// Lo decidió Ghenwy el 28-12-2026. Tampoco se dice que esté probado: lo pendiente de mirar en partida se apunta en la bitácora
test('lo que lee un jugador no dice que las cuentas estén sin probar', () => {
  for (const f of [...paginas, 'optimizador/index.html', 'optimizador/js/pagina.js', 'pathfinder/index.html', 'pathfinder/README.md', 'pathfinder/desktop/version.md', 'pathfinder/desktop/LEEME.txt', 'pathfinder/desktop/instalador.nsh', 'README.md', 'CHANGELOG.md'])
    assert.doesNotMatch(lee(f), /sin (probar|jugar)|falta (probar|verl[oa]s?)|se ha (jugado|probado)|no lo hemos visto|pruebas en partida/i, f);
});

test('la muestra de botín lleva los colores de los filtros que se descargan', () => {
  const filtro = decodeURIComponent(lee('portal/filtros.html').match(/href="\.\.\/(filtros\/[^"]+Bruja\.filter)"/)[1]), reglas = lee(filtro), css = lee('portal/css/aeon.css');
  const rgb = hex => (hex.length === 4 ? [...hex.slice(1)].map(c => c + c) : hex.slice(1).match(/../g)).map(c => parseInt(c, 16)).join(' ');
  const muestras = [...css.matchAll(/\.botin\.(\w+)\{[^}]*background:(#\w+);border-color:(#\w+)/g)];
  assert.equal(muestras.length, 4);
  for (const [, cual, fondo, borde] of muestras)
    for (const [orden, color] of [['SetBackgroundColor', fondo], ['SetBorderColor', borde]]) assert.ok(reglas.includes(`${orden} ${rgb(color)}`), `${cual}: ${orden} ${rgb(color)} no está en ${filtro}`);
});
