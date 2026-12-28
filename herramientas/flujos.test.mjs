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

// grep -E no entiende lo que solo sabe JavaScript. Con un (?:…) o un \d el filtro seguiría pasando aquí, no casaría nada en GitHub y core daría el visto bueno sin pasar ninguna prueba
test('el filtro de las propuestas solo usa lo que grep -E y JavaScript entienden igual', () => assert.doesNotMatch(core.match(/grep -qE '([^']+)'/)[1], /\(\?|\\[^.]|[*+?}]\?/));

// Arriba se leen las dos listas de tools/prepare.mjs por su nombre. Si un día copia algo de fuera de otra manera, estas pruebas no lo verían: hay que enseñárselo
test('tools/prepare.mjs solo copia de fuera de su carpeta lo que hay en sus dos listas', () => {
  assert.equal(prepara.match(/cpSync\('\.\.\//g).length, 2, 'tools/prepare.mjs copia de fuera en otro sitio más: añádelo a deFuera');
  assert.match(prepara, /for\(const name of comun\)cpSync\('\.\.\/portal\/'\+name,/);
  assert.match(prepara, /for\(const name of next\)cpSync\('\.\.\/'\+name,/);
  assert.doesNotMatch(prepara, /\b(?:comun|next)\.(?:push|unshift|splice)\(/, 'Una de las dos listas crece después de declararse: deFuera solo lee su declaración');
});

// Las pruebas del cálculo se saltan donde faltan los datos del juego, y en GitHub faltaban siempre. Este flujo los trae y no deja saltarse ninguna
test('el flujo de los datos del juego los trae antes de las pruebas y falla si alguna se salta', () => {
  const datos = lee('.github/workflows/datos.yml'), pasos = datos.slice(datos.indexOf('\n    steps:')), trae = pasos.indexOf('node guias/herramientas/datos-del-juego.mjs');
  assert.ok(trae > 0 && trae < pasos.indexOf('npm test'));
  // Lo traído se guarda mientras no cambien la lista ni la herramienta
  assert.match(datos, /key: \S*\$\{\{ hashFiles\('guias\/herramientas\/datos-del-juego\.\*'\) \}\}/);
  // Sin «pipefail», que es lo que añade «shell: bash», un fallo de las pruebas se perdería detrás de tee
  const [paso] = pasos.match(/\n {6}- [^\n]*(?:\n {8}[^\n]*)*npm test[\s\S]*?(?=\n {6}- |$)/);
  assert.match(paso, /\n {8}shell: bash\n/);
  assert.match(paso, /npm test 2>&1 \| tee /);
  // La cuenta de saltadas, como la escribe node --test con sus dos formatos
  const ninguna = new RegExp(paso.match(/grep -Eq '([^']+)'/)[1], 'm');
  for (const [linea, vale] of [['ℹ skipped 0', true], ['# skipped 0', true], ['ℹ skipped 29', false], ['# skipped 3', false], ['ℹ skipped 10', false], ['✔ nada skipped 0 (1ms)', false]]) assert.equal(ninguna.test(`ℹ pass 5\n${linea}\nℹ todo 0`), vale, linea);
});
