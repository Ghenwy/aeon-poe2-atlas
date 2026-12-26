import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {componer, enlacesRotos} from './componer-web.mjs';

const enlace = destino => '<a href="' + destino + '">x</a>';
// Proyecto mínimo con las tres piezas y un empaquetador de PathFinder que deja su resultado en site/.
function proyecto(t, cambios = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'web-'));
  t.after(() => rmSync(raiz, {recursive: true, force: true}));
  const archivos = {
    'portal/index.html': enlace('../pathfinder/index.html') + enlace('../guias/clases/bruja.html#arbol') + enlace('../filtros/1.0.3/invocador/Invocador%20-%20Bestias.filter') + '<link href="css/portal.css">',
    'portal/bestiario.html': enlace('index.html'),
    'portal/js/portada.js': 'const GUIA = "../guias/clases/bruja.html";',
    'portal/css/portal.css': 'a{background:url(../img/losa.webp)}',
    'portal/img/losa.webp': 'x',
    'portal/LEEME.md': 'interno',
    'portal/herramientas/3d/base.py': 'interno',
    'guias/index.html': enlace('clases/bruja.html') + enlace('PoE%202%20-%20Legi%C3%B3n.html') + enlace('builds/liche.build'),
    'guias/PoE 2 - Legión.html': enlace('#ruta'),
    'guias/clases/bruja.html': enlace('../index.html') + enlace('../../portal/index.html'),
    'guias/web/estilo.css': 'a{background:url(../../portal/img/losa.webp)}',
    'guias/builds/liche.build': '{}',
    'guias/LEEME.md': 'interno',
    'guias/PoE 2 - Duelista de sangrado - Mapa de pasivas.html': 'fuera de la web',
    'guias/herramientas/arbol.cjs': 'interno',
    'filtros/1.0.3/invocador/Invocador - Bestias.filter': 'Show',
    'filtros/1.0.3/originales/NeverSink.filter': 'interno',
    'filtros/1.0.3/LEEME.md': 'interno',
    'pathfinder/tools/prepare.mjs': "import {mkdirSync,writeFileSync} from 'node:fs';process.chdir(new URL('../',import.meta.url).pathname.replace(/^\\/(?=[A-Z]:)/,''));mkdirSync('site/assets',{recursive:true});writeFileSync('site/index.html','<a href=\\'../portal/index.html\\'>demo</a>');writeFileSync('site/assets/atlas.jpg','x');",
    ...cambios,
  };
  for (const [ruta, texto] of Object.entries(archivos)) { mkdirSync(join(raiz, dirname(ruta)), {recursive: true}); writeFileSync(join(raiz, ruta), texto); }
  return raiz;
}

test('la raíz es la portada del portal y cada pieza tiene su carpeta', t => {
  const web = componer(proyecto(t));
  assert.match(readFileSync(join(web, 'index.html'), 'utf8'), /pathfinder\//);
  assert.match(readFileSync(join(web, 'pathfinder/index.html'), 'utf8'), /demo/);
  for (const ruta of ['index.html', 'PoE 2 - Legión.html', 'clases/bruja.html', 'builds/liche.build']) assert.ok(existsSync(join(web, 'guias', ruta)), ruta);
  assert.ok(existsSync(join(web, 'img/losa.webp')));
  assert.ok(existsSync(join(web, '.nojekyll')));
});

test('los enlaces entre carpetas del repositorio siguen valiendo con el portal en la raíz', t => {
  const web = componer(proyecto(t)), lee = ruta => readFileSync(join(web, ruta), 'utf8');
  assert.match(lee('index.html'), /href="guias\/clases\/bruja\.html#arbol"/);
  assert.match(lee('index.html'), /href="filtros\/1\.0\.3\//);
  assert.match(lee('js/portada.js'), /"guias\/clases\/bruja\.html"/);
  assert.match(lee('guias/clases/bruja.html'), /href="\.\.\/\.\.\/index\.html"/);
  assert.match(lee('guias/web/estilo.css'), /url\(\.\.\/\.\.\/img\/losa\.webp\)/);
  assert.match(lee('pathfinder/index.html'), /'\.\.\/index\.html'/);
});

test('cada página lleva su icono y la tarjeta que se ve al compartirla', t => {
  const pagina = titulo => '<title>' + titulo + '</title><meta name="description" content="Qué hace">';
  const web = componer(proyecto(t, {'portal/index.html': pagina('Portada'), 'guias/clases/bruja.html': pagina('Bruja "invocadora"'), 'guias/clases/druida.html': pagina('Druida'),
    'portal/img/icono.svg': 'x', 'portal/img/icono.png': 'x', 'portal/img/tarjetas/portada.jpg': 'x', 'portal/img/tarjetas/bruja.jpg': 'x'}));
  const lee = ruta => readFileSync(join(web, ruta), 'utf8');
  assert.match(lee('index.html'), /rel="icon" href="img\/icono\.svg".*og:url" content="https:\/\/ghenwy\.github\.io\/aeon-poe2-atlas\/".*tarjetas\/portada\.jpg"/);
  assert.match(lee('guias/clases/bruja.html'), /href="\.\.\/\.\.\/img\/icono\.svg".*og:title" content="Bruja &quot;invocadora&quot;".*og:description" content="Qué hace".*tarjetas\/bruja\.jpg"/);
  assert.match(lee('guias/clases/druida.html'), /tarjetas\/portada\.jpg"/, 'sin tarjeta propia enseña la de la portada');
  assert.doesNotMatch(lee('guias/clases/monje.html'), /og:/, 'las páginas que solo redirigen se quedan como están');
});

test('las páginas con el estilo de AEON piden sus letras desde el principio, y las demás no', t => {
  const letras = Object.fromEntries(['grenze-gotisch', 'grenze-400-normal', 'grenze-600-normal'].map(f => ['portal/fonts/' + f + '.woff2', 'x']));
  const web = componer(proyecto(t, {...letras, 'portal/img/tarjetas/portada.jpg': 'x', 'portal/img/icono.svg': 'x', 'portal/img/icono.png': 'x', 'portal/css/aeon.css': '',
    'guias/clases/bruja.html': '<title>Bruja</title><link rel="stylesheet" href="../../portal/css/aeon.css">', 'guias/antigua.html': '<title>Antigua</title>'}));
  const pide = ruta => [...readFileSync(join(web, ruta), 'utf8').matchAll(/rel="preload" href="([^"]+)" as="font"[^>]* crossorigin/g)].map(m => m[1]);
  assert.deepEqual(pide('guias/clases/bruja.html'), ['grenze-gotisch', 'grenze-400-normal', 'grenze-600-normal'].map(f => '../../fonts/' + f + '.woff2'));
  assert.deepEqual(pide('guias/antigua.html'), []);
});

test('el optimizador va en su carpeta, sin sus herramientas ni sus notas', t => {
  const web = componer(proyecto(t, {'optimizador/index.html': '<link href="../portal/css/portal.css">' + enlace('../guias/index.html'), 'optimizador/css/x.css': '', 'optimizador/js/mapa.js': 'const nodo = "../portal/img/losa.webp";', 'optimizador/datos/arbol.js': '', 'optimizador/LEEME.md': 'interno', 'optimizador/herramientas/genera.cjs': 'interno', 'portal/404.html': enlace('../optimizador/index.html')}));
  assert.match(readFileSync(join(web, 'optimizador/js/mapa.js'), 'utf8'), /"\.\.\/img\/losa\.webp"/);
  assert.match(readFileSync(join(web, '404.html'), 'utf8'), /href="optimizador\/index\.html"/);
  for (const ruta of ['LEEME.md', 'herramientas']) assert.ok(!existsSync(join(web, 'optimizador', ruta)), ruta);
});

test('una clase retirada lleva al índice de guías hasta que vuelva a tener página', t => {
  assert.match(readFileSync(join(componer(proyecto(t)), 'guias/clases/druida.html'), 'utf8'), /url=\.\.\/index\.html/);
  assert.equal(readFileSync(join(componer(proyecto(t, {'guias/clases/druida.html': 'lobos'})), 'guias/clases/druida.html'), 'utf8'), 'lobos');
});

test('de los filtros publica solo los de invocadores', t => {
  const web = componer(proyecto(t));
  assert.ok(existsSync(join(web, 'filtros/1.0.3/invocador/Invocador - Bestias.filter')));
  for (const ruta of ['filtros/1.0.3/originales', 'filtros/1.0.3/LEEME.md']) assert.equal(existsSync(join(web, ruta)), false, ruta);
});

test('no publica documentos ni herramientas internas', t => {
  const web = componer(proyecto(t));
  for (const ruta of ['LEEME.md', 'herramientas', 'guias/LEEME.md', 'guias/herramientas', 'guias/PoE 2 - Duelista de sangrado - Mapa de pasivas.html']) assert.equal(existsSync(join(web, ruta)), false, ruta);
});

test('se detiene si un enlace interno no existe', t => {
  assert.throws(() => componer(proyecto(t, {'portal/bestiario.html': enlace('falta.html')})), /bestiario\.html.*falta\.html/s);
  assert.throws(() => componer(proyecto(t, {'portal/css/portal.css': 'a{background:url("../img/falta.webp")}'})), /falta\.webp/);
});

test('se detiene si una página enlaza a la propia web con la dirección completa', t => {
  assert.throws(() => componer(proyecto(t, {'portal/bestiario.html': enlace('https://ghenwy.github.io/lo-que-sea/')})), /dirección completa/);
});

test('no cuenta como rotos los enlaces externos ni los datos incrustados', t => {
  const raiz = proyecto(t, {'portal/bestiario.html': enlace('https://ejemplo.org/a') + '<img src="data:image/png;base64,AA">' + enlace('mailto:x')});
  assert.deepEqual(enlacesRotos(componer(raiz)), []);
});
