// Comprueba lo que hay en Git de datos/es: que a las herramientas les basta con eso y que es lo que sale de lo descargado.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url)), ES = join(AQUI, 'datos/es'), trae = createRequire(import.meta.url);
// Lo que el .gitignore deja pasar de datos/es
const enGit = readFileSync(join(AQUI, '.gitignore'), 'utf8').split('\n').map(l => l.match(/^!datos\/es\/(\S+)$/)?.[1]).filter(Boolean);

// Pasó al revés: las herramientas leían páginas guardadas que no están en Git, y en GitHub no se podía pasar ninguna prueba del cálculo
test('las herramientas solo leen de datos/es lo que está en Git', () => {
  const herramientas = [...readdirSync(AQUI).filter(f => f.endsWith('.cjs') && f !== 'deriva-es.cjs').map(f => join(AQUI, f)), join(AQUI, '../../optimizador/herramientas/genera.cjs')];
  for (const f of herramientas) {
    const texto = readFileSync(f, 'utf8');
    for (const [, nombre] of texto.matchAll(/datos\/es\/([\w.-]+)/g)) assert.ok(enGit.includes(nombre), `${basename(f)} lee datos/es/${nombre}, que no está en Git`);
    assert.doesNotMatch(texto, /datos\/es(?!\/[\w.-])/, `${basename(f)} lee la carpeta datos/es entera`);
  }
  assert.deepEqual([...enGit].sort(), ['arbol.json', 'monstruos.tsv', 'nombres.tsv', 'titulos.tsv']);
  for (const nombre of enGit) assert.ok(existsSync(join(ES, nombre)), nombre);
});

test('los nombres en español salen de su tabla, se escriba como se escriba el inglés', () => {
  const nom = trae('./nombres.cjs');
  assert.equal(nom('Skill Gems'), 'Gemas de habilidad');
  assert.equal(nom('skill  gems'), 'Gemas de habilidad');
  assert.equal(nom('No existe en el juego'), null);
  assert.equal(Object.keys(nom.mapa).length, readFileSync(join(ES, 'nombres.tsv'), 'utf8').split('\n').filter(Boolean).length);
});

test('ninguna pasiva de una ruta publicada se queda sin nombre en español', () => {
  const {nodes} = trae('./datos/es/arbol.json'), rutas = readdirSync(join(AQUI, 'datos/res'));
  assert.ok(rutas.length >= 17);
  for (const f of rutas) for (const id of JSON.parse(readFileSync(join(AQUI, 'datos/res', f), 'utf8')).seq) assert.ok(nodes[id]?.name, `${f}: la pasiva ${id}`);
});

// Las páginas de poe2db no están en Git ni se descargan en GitHub: esto solo dice algo en el equipo que las tiene
test('donde están las páginas guardadas, las tablas de Git son lo que sale de ellas', () => {
  if (!existsSync(join(ES, 'arbol_sp.json'))) return;
  const deriva = trae('./deriva-es.cjs');
  assert.equal(readFileSync(join(ES, 'nombres.tsv'), 'utf8'), deriva.nombres());
  assert.equal(readFileSync(join(ES, 'arbol.json'), 'utf8'), deriva.arbol());
});
