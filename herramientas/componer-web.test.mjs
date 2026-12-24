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
    'portal/index.html': enlace('pathfinder/') + enlace('bruja.html#arbol') + '<link href="css/portal.css">',
    'portal/bruja.html': enlace('index.html'),
    'portal/css/portal.css': 'a{background:url(../img/losa.webp)}',
    'portal/img/losa.webp': 'x',
    'portal/LEEME.md': 'interno',
    'portal/herramientas/3d/base.py': 'interno',
    'guias/index.html': enlace('clases/bruja.html') + enlace('PoE%202%20-%20Legi%C3%B3n.html') + enlace('builds/liche.build'),
    'guias/PoE 2 - Legión.html': enlace('#ruta'),
    'guias/clases/bruja.html': enlace('../index.html'),
    'guias/builds/liche.build': '{}',
    'guias/LEEME.md': 'interno',
    'guias/PoE 2 - Duelista de sangrado - Mapa de pasivas.html': 'fuera de la web',
    'guias/herramientas/arbol.cjs': 'interno',
    'filtros/1.0.3/invocador/Invocador - Bestias.filter': 'Show',
    'filtros/1.0.3/originales/NeverSink.filter': 'interno',
    'filtros/1.0.3/LEEME.md': 'interno',
    'pathfinder/tools/prepare.mjs': "import {mkdirSync,writeFileSync} from 'node:fs';process.chdir(new URL('../',import.meta.url).pathname.replace(/^\\/(?=[A-Z]:)/,''));mkdirSync('site/assets',{recursive:true});writeFileSync('site/index.html','demo');writeFileSync('site/assets/atlas.jpg','x');",
    ...cambios,
  };
  for (const [ruta, texto] of Object.entries(archivos)) { mkdirSync(join(raiz, dirname(ruta)), {recursive: true}); writeFileSync(join(raiz, ruta), texto); }
  return raiz;
}

test('con el portal, la raíz es su portada y cada pieza tiene su carpeta', t => {
  const raiz = proyecto(t), web = componer(raiz, {conPortal: true});
  assert.match(readFileSync(join(web, 'index.html'), 'utf8'), /pathfinder\//);
  assert.equal(readFileSync(join(web, 'pathfinder/index.html'), 'utf8'), 'demo');
  for (const ruta of ['index.html', 'PoE 2 - Legión.html', 'clases/bruja.html', 'builds/liche.build']) assert.ok(existsSync(join(web, 'guias', ruta)), ruta);
  assert.ok(existsSync(join(web, 'img/losa.webp')));
  assert.ok(existsSync(join(web, '.nojekyll')));
});

test('de los filtros publica solo los de invocadores', t => {
  const web = componer(proyecto(t), {conPortal: false});
  assert.ok(existsSync(join(web, 'filtros/1.0.3/invocador/Invocador - Bestias.filter')));
  for (const ruta of ['filtros/1.0.3/originales', 'filtros/1.0.3/LEEME.md']) assert.equal(existsSync(join(web, ruta)), false, ruta);
});

test('no publica documentos ni herramientas internas', t => {
  const web = componer(proyecto(t), {conPortal: true});
  for (const ruta of ['LEEME.md', 'herramientas', 'guias/LEEME.md', 'guias/herramientas', 'guias/PoE 2 - Duelista de sangrado - Mapa de pasivas.html']) assert.equal(existsSync(join(web, ruta)), false, ruta);
});

test('sin el portal, la raíz avisa del desarrollo y ofrece las dos entradas', t => {
  const web = componer(proyecto(t), {conPortal: false}), portada = readFileSync(join(web, 'index.html'), 'utf8');
  assert.match(portada, /en desarrollo/i);
  assert.match(portada, /href="guias\/"/);
  assert.match(portada, /href="pathfinder\/"/);
  assert.match(portada, /isn't affiliated with or endorsed by Grinding Gear Games/);
  assert.equal(existsSync(join(web, 'bruja.html')), false);
});

test('se detiene si un enlace interno no existe', t => {
  assert.throws(() => componer(proyecto(t, {'portal/bruja.html': enlace('falta.html')}), {conPortal: true}), /bruja\.html.*falta\.html/s);
  assert.throws(() => componer(proyecto(t, {'portal/css/portal.css': 'a{background:url("../img/falta.webp")}'}), {conPortal: true}), /falta\.webp/);
});

test('se detiene si una página enlaza a la propia web con la dirección completa', t => {
  assert.throws(() => componer(proyecto(t, {'portal/bruja.html': enlace('https://ghenwy.github.io/lo-que-sea/')}), {conPortal: true}), /dirección completa/);
});

test('no cuenta como rotos los enlaces externos ni los datos incrustados', t => {
  const raiz = proyecto(t, {'portal/bruja.html': enlace('https://ejemplo.org/a') + '<img src="data:image/png;base64,AA">' + enlace('mailto:x')});
  assert.deepEqual(enlacesRotos(componer(raiz, {conPortal: true})), []);
});
