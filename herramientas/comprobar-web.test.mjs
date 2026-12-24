import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {comprobar} from './comprobar-web.mjs';

async function sitio(t, servido) {
  const web = mkdtempSync(join(tmpdir(), 'comprobar-'));
  mkdirSync(join(web, 'guias'));
  writeFileSync(join(web, 'index.html'), 'portada'); writeFileSync(join(web, 'guias/a.html'), 'guía'); writeFileSync(join(web, '.nojekyll'), '');
  const s = createServer((q, r) => { const c = servido[q.url]; r.statusCode = c === undefined ? 404 : 200; r.end(c); });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  t.after(() => { s.close(); rmSync(web, {recursive: true, force: true}); });
  return [web, 'http://127.0.0.1:' + s.address().port + '/aeon/'];
}

test('da por buena una web idéntica al montaje local', async t => {
  const [web, url] = await sitio(t, {'/aeon/': 'portada', '/aeon/guias/a.html': 'guía'});
  assert.deepEqual(await comprobar(web, url, {intentos: 1}), {total: 2, distintos: []});
});

test('señala lo que falta y lo que ha cambiado', async t => {
  const [web, url] = await sitio(t, {'/aeon/': 'portada antigua'});
  assert.deepEqual((await comprobar(web, url, {intentos: 1})).distintos, ['guias/a.html (HTTP 404)', 'index.html (contenido distinto)']);
});
