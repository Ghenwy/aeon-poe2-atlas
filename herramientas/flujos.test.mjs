// Qué pruebas pasa GitHub en cada propuesta lo decide un filtro escrito a mano en cada flujo. Estas pruebas lo atan a lo que de verdad usa cada pieza.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const lee = ruta => readFileSync(fileURLToPath(new URL('../' + ruta, import.meta.url)), 'utf8');

// PathFinder lleva dentro archivos del portal, de las guías y del optimizador. Si cambian, sus pruebas tienen que correr igual que si cambiara su carpeta.
// Son las dos listas de tools/prepare.mjs, tal como las escribe: cambian según se prepare la web o el programa
const prepara = lee('pathfinder/tools/prepare.mjs'), lista = (nombre, native) => new Function('native', 'return ' + prepara.match(new RegExp('const ' + nombre + '=([\\s\\S]*?);\\r?\\n'))[1])(native);
const deFuera = [...new Set([true, false].flatMap(native => [...lista('comun', native).map(f => 'portal/' + f), ...lista('next', native)]))];
const core = lee('.github/workflows/core.yml');

// El filtro está dos veces y con dos sintaxis: en una propuesta decide el trabajo «cambios»; en un push, la lista de rutas del flujo
const vigila = (nombre, filtro) => test('core corre ' + nombre + ' cuando cambia cualquier archivo que PathFinder lleva dentro, también los de fuera de su carpeta', () => {
  assert.ok(deFuera.length > 20, 'No se ha podido leer la lista de tools/prepare.mjs');
  assert.deepEqual(deFuera.filter(f => !filtro(f)), []);
  assert.ok(filtro('pathfinder/src/guide.js') && filtro('.github/workflows/core.yml') && !filtro('docs/publicar.md') && !filtro('guias/clases/bruja.html') && !filtro('portal/js/coleccion.js'));
});

const enPropuesta = new RegExp(core.match(/grep -qE '([^']+)'/)[1]);
vigila('en una propuesta', f => enPropuesta.test(f));

// De la sintaxis de rutas de GitHub solo se usan el nombre tal cual, * (sin barras) y ** (con ellas)
const enPush = core.match(/\n {2}push:\n[\s\S]*?\n {4}paths:([\s\S]*?)\n {2}pull_request:/)[1].match(/'[^']+'/g)
  .map(ruta => new RegExp('^' + ruta.slice(1, -1).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\0').replace(/\*/g, '[^/]*').replace(/\0/g, '.*') + '$'));
vigila('en un push', f => enPush.some(ruta => ruta.test(f)));
