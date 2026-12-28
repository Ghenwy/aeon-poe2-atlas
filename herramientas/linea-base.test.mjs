import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cuenta, compara, informe} from './linea-base.mjs';

test('cuenta los avisos de ESLint por regla, y como fallo de lectura el archivo que no se pudo analizar', () => {
  const salida = JSON.stringify([
    {filePath: 'a.js', messages: [{ruleId: 'complexity'}, {ruleId: 'no-unused-vars'}]},
    {filePath: 'b.js', messages: [{ruleId: 'complexity'}, {ruleId: null, fatal: true}]},
    {filePath: 'c.js', messages: []},
  ]);
  assert.deepEqual(cuenta('eslint', salida), {complexity: 2, 'no se pudo leer': 1, 'no-unused-vars': 1});
});

test('cuenta los avisos de clippy por regla y se salta lo que no es un aviso', () => {
  const aviso = (codigo, nivel = 'warning') => JSON.stringify({reason: 'compiler-message', message: {code: codigo && {code: codigo}, level: nivel}});
  const salida = [
    aviso('clippy::needless_return'),
    aviso('clippy::needless_return'),
    aviso('dead_code'),
    aviso('clippy::approx_constant', 'error'),
    aviso(null), // el resumen final, «3 warnings emitted»
    JSON.stringify({reason: 'compiler-artifact'}),
    JSON.stringify({reason: 'build-finished', success: true}),
    '',
  ].join('\n');
  assert.deepEqual(cuenta('clippy', salida), {'clippy::approx_constant': 1, 'clippy::needless_return': 2, dead_code: 1});
});

// cargo acaba siempre con una línea que dice si terminó de compilar. Sin ella no hay cifras de las que fiarse
test('una salida de clippy que no llegó a compilar cuenta como un aviso más, y no como una mejora', () => {
  const sinCompilar = [JSON.stringify({reason: 'compiler-message', message: {code: null, level: 'error'}}), JSON.stringify({reason: 'build-finished', success: false})].join('\n');
  for (const [caso, salida] of Object.entries({'archivo vacío': '', 'no compila': sinCompilar})) {
    assert.deepEqual(cuenta('clippy', salida), {'no terminó de compilar': 1}, caso);
    assert.equal(informe(cuenta('clippy', salida), {'clippy::type_complexity': 1}).codigo, 1, caso);
  }
});

test('separa lo que empeora de lo que mejora respecto a la línea base', () => {
  const r = compara({complexity: 3, 'no-empty': 1, nueva: 2, igual: 5}, {complexity: 2, 'no-empty': 4, antigua: 1, igual: 5});
  assert.deepEqual(r.peor, [['complexity', 2, 3], ['nueva', 0, 2]]);
  assert.deepEqual(r.mejor, [['antigua', 1, 0], ['no-empty', 4, 1]]);
});

test('falla solo cuando hay más avisos que en la línea base', () => {
  const peor = informe({complexity: 3}, {complexity: 2});
  assert.equal(peor.codigo, 1);
  assert.match(peor.texto, /complexity: de 2 a 3/);
  const mejor = informe({complexity: 1}, {complexity: 2});
  assert.equal(mejor.codigo, 0);
  assert.match(mejor.texto, /complexity: de 2 a 1/);
  assert.equal(informe({complexity: 2}, {complexity: 2}).codigo, 0);
});

test('sin línea base enseña las cifras y no falla', () => {
  const r = informe({complexity: 2, 'no-empty': 1}, undefined);
  assert.equal(r.codigo, 0);
  assert.match(r.texto, /complexity: 2/);
  assert.match(r.texto, /no-empty: 1/);
});
