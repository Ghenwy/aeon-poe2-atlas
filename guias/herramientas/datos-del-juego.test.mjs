// Comprueba la herramienta que trae los datos del juego: qué pide, cómo lo comprueba y qué deja preparado. No sale a la red.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {FUENTES, comprueba, huella, lista, trae} from './datos-del-juego.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)), DATOS = join(AQUI, 'datos');
// Un juego de datos de mentira, con lo justo para preparar las dos tablas: las ocho de habilidades y la de esbirros
const HABILIDADES = ['act_int', 'act_str', 'act_dex', 'sup_int', 'sup_str', 'sup_dex', 'other', 'minion'];
const falsos = Object.fromEntries([...HABILIDADES.map((f, i) => [`pob/${f}.lua`, `skills["Hab${i}"] = {\n\tname = "Habilidad ${i}",\n}\n`]),
  ['pob/Minions.lua', 'minions["Uno"] = {\n\tname = "Esbirro",\n\tlife = 2,\n}\n'], ['arbol/1.0.1.json', '{"nodes":{}}\n']]);
const deMentira = Object.entries(falsos).map(([destino, texto]) => ({destino, fuente: destino.split('/')[0], origen: 'src/' + destino, huella: huella(Buffer.from(texto))}));
// Sirve lo de mentira y apunta qué se le pide
function red(cambia = {}) {
  const pedidos = [];
  return {pedidos, pide: async url => { pedidos.push(url); const destino = deMentira.find(a => url.endsWith('/' + a.origen))?.destino, texto = cambia[destino] ?? falsos[destino];
    return texto === undefined ? {ok: false, status: 404} : {ok: true, status: 200, arrayBuffer: async () => new TextEncoder().encode(texto).buffer}; }};
}
const carpeta = () => mkdtempSync(join(tmpdir(), 'aeon-datos-'));

test('la huella de un archivo es la que le da Git', () => {
  assert.equal(huella(Buffer.from('')), 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  assert.equal(huella(Buffer.from('hello\n')), 'ce013625030ba8dba906f756967f9e9ca394464a');
});

test('la lista nombra cada archivo una vez, con su huella, y todo sale de las dos fuentes fijadas', () => {
  const l = lista();
  assert.equal(new Set(l.map(a => a.destino)).size, l.length);
  for (const a of l) { assert.match(a.huella, /^[0-9a-f]{40}$/, a.destino); assert.ok(FUENTES[a.fuente], a.destino); assert.doesNotMatch(a.destino + a.origen, /\.\.|\\|^\/|:/, a.destino); }
  for (const f of Object.values(FUENTES)) { assert.match(f.repo, /^[\w.-]+\/[\w.-]+$/); assert.match(f.rev, /^[0-9a-f]{40}$/); }
  // Lo que leen las pruebas del cálculo: el árbol, las ocho tablas de habilidades y la de esbirros
  for (const f of ['arbol/1.0.1.json', 'pob/Minions.lua', 'pob/Gems.lua', ...HABILIDADES.map(h => `pob/${h}.lua`)]) assert.ok(l.some(a => a.destino === f), f);
});

test('las revisiones son las que cuenta guias/LEEME.md', () => {
  const leeme = readFileSync(join(AQUI, '../LEEME.md'), 'utf8');
  for (const {repo, rev} of Object.values(FUENTES)) { assert.ok(leeme.includes(repo), repo); assert.ok(leeme.includes('`' + rev.slice(0, 8) + '`'), rev); }
});

test('trae lo que falta de su revisión, lo comprueba y deja preparadas las dos tablas', async () => {
  const c = carpeta(), {pide, pedidos} = red();
  try {
    await trae({carpeta: c, archivos: deMentira, pide, avisa: () => {}});
    assert.deepEqual(pedidos.sort(), deMentira.map(a => `https://raw.githubusercontent.com/${FUENTES[a.fuente].repo}/${FUENTES[a.fuente].rev}/${a.origen}`).sort());
    for (const [destino, texto] of Object.entries(falsos)) assert.equal(readFileSync(join(c, destino), 'utf8'), texto, destino);
    // Las habilidades, en el orden de siempre, y los esbirros: como las escribe JSON.stringify
    assert.equal(readFileSync(join(c, 'pob/skills.json'), 'utf8'), JSON.stringify(Object.fromEntries(HABILIDADES.map((_, i) => ['Hab' + i, {name: 'Habilidad ' + i}]))));
    assert.equal(readFileSync(join(c, 'pob/minions.json'), 'utf8'), JSON.stringify({Uno: {name: 'Esbirro', life: 2}}));
    assert.deepEqual(comprueba(c, deMentira), []);
    // Lo que ya está bien no se vuelve a pedir
    const otra = red();
    await trae({carpeta: c, archivos: deMentira, pide: otra.pide, avisa: () => {}});
    assert.deepEqual(otra.pedidos, []);
  } finally { rmSync(c, {recursive: true, force: true}); }
});

test('si lo que llega no es lo de la lista, no lo guarda y dice cuál es', async () => {
  const c = carpeta();
  try {
    await assert.rejects(trae({carpeta: c, archivos: deMentira, pide: red({'pob/other.lua': 'skills["Otra"] = {}\n'}).pide, avisa: () => {}}), /pob\/other\.lua/);
    assert.equal(existsSync(join(c, 'pob/other.lua')), false);
    assert.equal(existsSync(join(c, 'pob/skills.json')), false);
    // Y si el servidor no lo tiene, también
    await assert.rejects(trae({carpeta: c, archivos: [...deMentira, {destino: 'pob/falta.lua', fuente: 'pob', origen: 'src/no-esta.lua', huella: huella(Buffer.from('x'))}], pide: red().pide, avisa: () => {}}), /pob\/falta\.lua.*404/);
  } finally { rmSync(c, {recursive: true, force: true}); }
});

test('comprobar dice lo que falta, lo que está cambiado y lo que sobra', async () => {
  const c = carpeta();
  try {
    await trae({carpeta: c, archivos: deMentira, pide: red().pide, avisa: () => {}});
    // Una tabla preparada con otros datos se nota, y traerlos otra vez la rehace
    writeFileSync(join(c, 'pob/skills.json'), '{}');
    assert.deepEqual(comprueba(c, deMentira), ['pob/skills.json: cambiado']);
    await trae({carpeta: c, archivos: deMentira, pide: red().pide, avisa: () => {}});
    assert.deepEqual(comprueba(c, deMentira), []);
    writeFileSync(join(c, 'pob/other.lua'), 'skills["Otra"] = {}\n'); rmSync(join(c, 'pob/minion.lua')); mkdirSync(join(c, 'pob/bases')); writeFileSync(join(c, 'pob/bases/de-mas.lua'), 'x');
    assert.deepEqual(comprueba(c, deMentira).sort(), ['pob/bases/de-mas.lua: sobra', 'pob/minion.lua: falta', 'pob/other.lua: cambiado']);
  } finally { rmSync(c, {recursive: true, force: true}); }
});

test('los datos del juego de este equipo son los de la lista', {skip: !existsSync(join(DATOS, 'pob')) && 'faltan los datos del juego'}, () => {
  assert.deepEqual(comprueba(DATOS), []);
});
