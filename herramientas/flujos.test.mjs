// Qué pruebas pasa GitHub en cada propuesta lo decide un filtro escrito a mano en cada flujo. Estas pruebas lo atan a lo que de verdad usa cada pieza.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const lee = ruta => readFileSync(fileURLToPath(new URL('../' + ruta, import.meta.url)), 'utf8');

// PathFinder lleva dentro archivos del portal, de las guías y del optimizador. Si cambian, sus pruebas tienen que correr igual que si cambiara su carpeta
test('core corre cuando cambia cualquier archivo que PathFinder lleva dentro, también los de fuera de su carpeta', () => {
  const filtro = new RegExp(lee('.github/workflows/core.yml').match(/grep -qE '([^']+)'/)[1]);
  // Las dos listas de tools/prepare.mjs, tal como las escribe: cambian según se prepare la web o el programa
  const prepara = lee('pathfinder/tools/prepare.mjs'), lista = (nombre, native) => new Function('native', 'return ' + prepara.match(new RegExp('const ' + nombre + '=([\\s\\S]*?);\\r?\\n'))[1])(native);
  const deFuera = [...new Set([true, false].flatMap(native => [...lista('comun', native).map(f => 'portal/' + f), ...lista('next', native)]))];
  assert.ok(deFuera.length > 20, 'No se ha podido leer la lista de tools/prepare.mjs');
  assert.deepEqual(deFuera.filter(f => !filtro.test(f)), []);
  assert.ok(filtro.test('pathfinder/src/guide.js') && !filtro.test('docs/publicar.md') && !filtro.test('guias/clases/bruja.html'));
});
