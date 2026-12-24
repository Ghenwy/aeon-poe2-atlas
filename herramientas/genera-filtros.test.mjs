import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {FILTROS_INVOCADOR, ORIGINAL, VERSION, genera} from './genera-filtros.mjs';

const comillas = l => [...l.matchAll(/"([^"]+)"/g)].map(m => m[1]), conocidos = new Set(comillas(ORIGINAL.split('\n').filter(l => !l.trim().startsWith('#')).join('\n')));
const CONDICION = /^(?:Rarity(?: Normal| Magic| Rare| Unique)+|(?:Class|BaseType) ==(?: "[^"]+")+|(?:Identified|Corrupted|Mirrored) (?:True|False)|(?:ItemLevel|AreaLevel) (?:>=|<=) \d+|HasExplicitMod >=\d(?: "[^"]+")+)$/;
const ACCION = /^(?:SetFontSize \d+|Set(?:Text|Border|Background)Color(?: \d{1,3}){4}|PlayAlertSound \d+ \d+|PlayEffect [A-Z][a-z]+|MinimapIcon [0-2] [A-Z][a-z]+ [A-Z][a-z]+)$/;

// Primera regla propia que casa con un objeto
const reglas = texto => texto.slice(0, texto.length - ORIGINAL.length).split('\n\n').filter(b => b.startsWith('Show')).map(b => { const [c, ...l] = b.trim().split('\n').map(x => x.trim()); return {nombre: c.replace('Show # Invocador - ', ''), condiciones: l.filter(x => !ACCION.test(x)), acciones: l.filter(x => ACCION.test(x))}; });
function casa(l, o) {
  const [campo, ...r] = l.split(' '), n = Number(r[1]);
  if (campo === 'Rarity') return r.includes(o.Rarity);
  if (campo === 'Class' || campo === 'BaseType') return comillas(l).includes(o[campo]);
  if (campo === 'HasExplicitMod') return !!o.Identified && comillas(l).some(m => (o.mods || []).includes(m));
  if (campo === 'ItemLevel' || campo === 'AreaLevel') return r[0] === '>=' ? o[campo] >= n : o[campo] <= n;
  return String(!!o[campo]) === r[0].toLowerCase();
}
const busca = (nombre, o) => reglas(genera(nombre)).find(r => r.condiciones.every(l => casa(l, {ItemLevel: 82, AreaLevel: 80, Rarity: 'Normal', ...o})))?.nombre;

for (const nombre of Object.keys(FILTROS_INVOCADOR)) {
  test(`${nombre}: el archivo guardado está al día y deja NeverSink entero`, () => {
    const guardado = readFileSync(fileURLToPath(new URL(`../filtros/${VERSION}/invocador/${nombre}.filter`, import.meta.url)), 'utf8');
    assert.equal(guardado, genera(nombre)); assert.ok(guardado.endsWith(ORIGINAL)); assert.match(guardado, /# MIT License\n#\n# Copyright \(c\) 2026 NeverSink/);
  });
  test(`${nombre}: solo usa condiciones y nombres que el juego conoce`, () => {
    for (const r of reglas(genera(nombre))) {
      assert.ok(r.condiciones.length && r.acciones.length >= 3, r.nombre);
      for (const l of r.condiciones) { assert.match(l, CONDICION, r.nombre); if (/^(?:BaseType|Class)/.test(l)) for (const b of comillas(l)) assert.ok(conocidos.has(b), `${b} no está en NeverSink ${VERSION}`); }
    }
  });
}
test('cada caso cae en la regla que le toca', () => {
  const M = 'Invocador - No muertos', B = 'Invocador - Bestias', E = 'Invocador - Escudero y arma viviente';
  const casos = [
    [M, {Rarity: 'Unique', Class: 'Two Hand Maces', BaseType: 'Leaden Greathammer'}, 'base de un único de la build'],
    [M, {Rarity: 'Unique', Class: 'Belts', BaseType: 'Rawhide Belt'}, 'base de un único de la build'],
    [M, {Rarity: 'Rare', Class: 'Sceptres', BaseType: 'Rattling Sceptre', Identified: true, mods: ["Slavedriver's"]}, 'niveles de esbirros en un cetro'],
    [M, {Rarity: 'Rare', Class: 'Amulets', BaseType: 'Gold Amulet', Identified: true, mods: ['of the Overseer']}, 'niveles de esbirros en casco, amuleto o cinturón'],
    [M, {Class: 'Augment', BaseType: 'Primate Idol'}, 'runas e ídolos de la build'],
    [M, {Rarity: 'Rare', Class: 'Jewels', BaseType: 'Sapphire'}, 'joyas con esbirros'],
    [M, {Rarity: 'Rare', Class: 'Jewels', BaseType: 'Emerald'}, undefined],
    [M, {Class: 'Wombgifts', BaseType: 'Banded Wombgift'}, 'anillo y cinturón del Árbol del Génesis'],
    [M, {Class: 'Sceptres', BaseType: 'Rattling Sceptre'}, 'cetro de la build, base para fabricar'],
    [M, {Class: 'Sceptres', BaseType: 'Chronal Sceptre'}, 'cetro de la build, base para fabricar'],
    [M, {Class: 'Augment', BaseType: 'Rune of Liberation'}, 'runas e ídolos de la build'],
    [M, {Class: 'Sceptres', BaseType: 'Rattling Sceptre', ItemLevel: 77}, undefined],
    [M, {Rarity: 'Rare', Class: 'Sceptres', BaseType: 'Rattling Sceptre'}, 'cetro de la build sin identificar'],
    [M, {Rarity: 'Magic', Class: 'Sceptres', BaseType: 'Rattling Sceptre', ItemLevel: 12, AreaLevel: 12}, 'campaña, cetro sin identificar'],
    [M, {Rarity: 'Magic', Class: 'Helmets', BaseType: 'Hooded Mask', ItemLevel: 4, AreaLevel: 4}, undefined],
    [M, {Rarity: 'Rare', Class: 'Helmets', BaseType: 'Hooded Mask', ItemLevel: 30, AreaLevel: 30}, 'campaña, casco o amuleto sin identificar'],
    [M, {Rarity: 'Rare', Class: 'Boots', BaseType: 'Lattice Sandals'}, undefined],
    [B, {Rarity: 'Unique', Class: 'Sceptres', BaseType: 'Stoic Sceptre'}, 'base de un único de la build'],
    [B, {Rarity: 'Rare', Class: 'Jewels', BaseType: 'Emerald'}, 'joyas con esbirros'],
    [B, {Class: 'Sceptres', BaseType: 'Rattling Sceptre'}, undefined],
    [E, {Rarity: 'Unique', Class: 'Helmets', BaseType: 'Lavish Crown'}, 'base de un único de la build']
  ];
  for (const [f, o, espera] of casos) assert.equal(busca(f, o), espera, `${f}: ${JSON.stringify(o)}`);
});
