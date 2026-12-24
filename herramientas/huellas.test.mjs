// Los filtros se instalan en el juego comparando su SHA-256. Un cambio de fin de línea basta para romperlo.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const filtros = fileURLToPath(new URL('../filtros/', import.meta.url));
for (const version of readdirSync(filtros)) test('los filtros de ' + version + ' conservan la huella con la que se probaron', () => {
  const huellas = [...readFileSync(filtros + version + '/verificacion.txt', 'utf8').matchAll(/^(\S+) (.+\.filter) ([0-9A-F]{64})\r?$/gm)];
  assert.ok(huellas.length, 'verificacion.txt no contiene huellas');
  for (const [, carpeta, nombre, huella] of huellas) {
    const datos = readFileSync(filtros + version + '/' + carpeta + '/' + nombre);
    assert.equal(createHash('sha256').update(datos).digest('hex').toUpperCase(), huella, carpeta + '/' + nombre);
  }
});
