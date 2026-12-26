import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {EQUIPO, ORIGINAL, PERSONALES, VERSION, archivos, genera, original, personal, reglas, sonido, verificacion} from './genera-filtros.mjs';

const lee = f => readFileSync(fileURLToPath(new URL('../filtros/' + f, import.meta.url)), 'utf8');
const comillas = l => [...l.matchAll(/"([^"]+)"/g)].map(m => m[1]), activas = t => t.split('\n').filter(l => !l.trim().startsWith('#')), conocidos = new Set(comillas(activas(ORIGINAL).join('\n')));
const CONDICION = /^(?:Rarity(?: Normal| Magic| Rare| Unique)+|(?:Class|BaseType) ==(?: "[^"]+")+|(?:Identified|Corrupted|Mirrored) (?:True|False)|(?:ItemLevel|AreaLevel|Sockets|UnidentifiedItemTier) (?:>=|<=) \d+|HasExplicitMod >=\d(?: "[^"]+")+)$/;
const ACCION = /^(?:SetFontSize \d+|Set(?:Text|Border|Background)Color(?: \d{1,3}){4}|PlayAlertSound \d+ \d+|PlayEffect [A-Z][a-z]+|MinimapIcon [0-2] [A-Z][a-z]+ [A-Z][a-z]+)$/;

/* ---------- Un filtro entero, ejecutado como lo hace el juego ----------
   Manda la primera regla que casa, y una con Continue deja seguir. Lo que un objeto no dice vale cero o falso */
function condicion(linea) {
  const [campo, ...resto] = linea.match(/"[^"]*"|\S+/g), arg = resto.join(' '), textos = comillas(arg), op = (arg.match(/^(>=|<=|==|<|>)/) || [''])[0], n = Number(arg.slice(op.length).trim().split(' ')[0]);
  const compara = x => ({'>=': x >= n, '<=': x <= n, '<': x < n, '>': x > n, '==': x === n, '': x === n})[op];
  if (campo === 'BaseType' || campo === 'Class') return o => textos.some(t => op === '==' ? o[campo] === t : o[campo].includes(t));
  if (campo === 'HasExplicitMod') return o => !!o.Identified && compara((o.mods || []).filter(m => textos.some(t => m.includes(t))).length);
  if (campo === 'Rarity') return o => resto.includes(o.Rarity);
  if (arg === 'True' || arg === 'False') return o => !!o[campo] === (arg === 'True');
  assert.ok(Number.isFinite(n), 'condición sin simular: ' + linea); return o => compara(o[campo] ?? 0);
}
function filtro(texto) {
  const l = []; for (const cruda of texto.split('\n')) { const linea = cruda.split('#')[0].trim(); if (!linea) continue; if (linea === 'Show' || linea === 'Hide') l.push({ve: linea === 'Show', nombre: cruda, si: [], pone: {}}); else if (linea === 'Continue') l.at(-1).sigue = true; else if (/^(?:Set|Play|Minimap|Disable|Custom)/.test(linea)) l.at(-1).pone[linea.split(' ')[0]] = linea; else l.at(-1).si.push(condicion(linea)); }
  return o => { const x = {Rarity: 'Normal', AreaLevel: 80, ItemLevel: 82, StackSize: 1, Width: 1, Height: 1, ...o}, pone = {}; let regla; for (const r of l) if (r.si.every(c => c(x))) { Object.assign(pone, r.pone); regla = r; if (!r.sigue) break; } return {ve: !regla || regla.ve, regla: regla ? regla.nombre.replace(/^\w+ # (?:AEON - )?/, '') : '', pone, sonido: Number((pone.PlayAlertSound || '').split(' ')[1] || 0)}; };
}
const NEVERSINK = filtro(ORIGINAL), CLASES = Object.keys(EQUIPO.clases), de = Object.fromEntries(CLASES.map(id => [id, filtro(genera(id))]));

test('los archivos guardados están al día y llevan NeverSink entero y su licencia', () => {
  const l = archivos(); assert.equal(lee(VERSION + '/verificacion.txt'), verificacion(l));
  for (const [carpeta, nombre, texto] of l) assert.equal(lee([VERSION, carpeta, nombre].join('/')), texto, nombre);
  for (const id of CLASES) { const t = genera(id); assert.ok(t.endsWith(ORIGINAL), id); assert.match(t, /# MIT License\n#\n# Copyright \(c\) 2026 NeverSink/); }
});
test('las reglas propias solo usan condiciones y nombres que el juego conoce', () => {
  for (const id of CLASES) for (const r of reglas(id)) {
    const [nombre, ...l] = r.split('\n').map(x => x.trim()), si = l.filter(x => !ACCION.test(x)); assert.ok(si.length && l.length - si.length >= 3, `${id}: ${nombre}`);
    for (const c of si) { assert.match(c, CONDICION, `${id}: ${nombre}`); if (/^(?:BaseType|Class) ==/.test(c)) for (const b of comillas(c)) assert.ok(conocidos.has(b), `${id}: ${b} no está en NeverSink ${VERSION}`); }
  }
});
test('cada clase señala todo lo que piden sus guías', () => {
  for (const [id, k] of Object.entries(EQUIPO.clases)) {
    const cae = (o, espera) => assert.match(de[id](o).regla, espera, `${id}: ${JSON.stringify(o)}`), builds = Object.entries(EQUIPO.builds).filter(([b]) => b.startsWith(id + '-')); assert.ok(builds.length, id);
    for (const [, etapas] of builds) for (const x of Object.values(etapas)) for (const f of x.filas) {
      const o = EQUIPO.objetos[f.en];
      if (f.clase === 'unico') cae({Rarity: 'Unique', Class: 'Two Hand Maces', BaseType: o.base.en}, /^base de un único/);
      if (f.clase === 'engarce' && o) cae({Class: 'Augment', BaseType: f.en}, /^runa o ídolo/);
      if (f.clase === 'joya') for (const b of f.bases) cae({Rarity: 'Rare', Class: 'Jewels', BaseType: b.en}, /^joya/);
      for (const b of f.bases || []) if (/ Wombgift$/.test(b.en)) cae({Class: 'Wombgifts', BaseType: b.en}, /^regalo/); else if (/ Sceptre$/.test(b.en)) cae({Class: 'Sceptres', BaseType: b.en, Sockets: 2}, /^su cetro, con dos/);
    }
    for (const clase of k.afijos) for (const {afijo} of EQUIPO.niveles[clase]) cae({Rarity: 'Magic', Class: clase, BaseType: 'x', Identified: true, mods: [afijo]}, /^niveles de esbirros/);
  }
});
test('cada caso cae en la regla que le toca, según la zona', () => {
  const CETRO = {Class: 'Sceptres', BaseType: 'Rattling Sceptre'}, CASCO = {Class: 'Helmets', BaseType: 'Hooded Mask'}, en = (AreaLevel, o) => ({AreaLevel, ItemLevel: AreaLevel, ...o});
  const casos = [
    ['bruja', {...CETRO, Rarity: 'Rare', Identified: true, mods: ["Slavedriver's"]}, 'niveles de esbirros en un cetro'], ['bruja', {...CETRO, Rarity: 'Rare', Identified: true, mods: ['of the Slavedriver']}, 'niveles de esbirros en un cetro'],
    ['bruja', {Class: 'Amulets', BaseType: 'Gold Amulet', Rarity: 'Rare', Identified: true, mods: ['of the Overseer']}, 'niveles de esbirros en otra pieza'],
    ['bruja', CETRO, 'su cetro, blanco para fabricar'], ['bruja', {...CETRO, Corrupted: true}, null], ['bruja', {...CETRO, ItemLevel: 77}, null], ['bruja', {...CETRO, ItemLevel: 77, Sockets: 2}, 'su cetro, con dos engarces'],
    ['bruja', en(12, {...CETRO, Rarity: 'Magic'}), 'campaña, cetro sin identificar'], ['bruja', en(4, {...CASCO, Rarity: 'Magic'}), null], ['bruja', en(30, {...CASCO, Rarity: 'Rare'}), 'campaña, amuleto o casco sin identificar'],
    ['bruja', en(70, {...CETRO, Rarity: 'Rare'}), 'mapas, su cetro sin identificar'], ['bruja', en(70, {...CETRO, Rarity: 'Rare', UnidentifiedItemTier: 3}), 'puede traer los mejores niveles de esbirros'], ['bruja', en(70, {...CASCO, Rarity: 'Rare', UnidentifiedItemTier: 4}), 'puede traer los mejores niveles de esbirros'], ['bruja', en(70, {...CASCO, Rarity: 'Rare', UnidentifiedItemTier: 2}), null], ['bruja', en(45, {...CASCO, Rarity: 'Rare', UnidentifiedItemTier: 3}), 'puede traer los mejores niveles de esbirros'], ['bruja', en(45, {...CASCO, Rarity: 'Rare', Sockets: 2}), null],
    ['bruja', {Class: 'Boots', BaseType: 'Lattice Sandals', Rarity: 'Rare'}, null], ['bruja', {Class: 'Jewels', BaseType: 'Emerald', Rarity: 'Rare'}, null], ['bruja', {Class: 'Augment', BaseType: 'Owl Idol'}, null], ['cazadora', {Class: 'Augment', BaseType: 'Owl Idol'}, 'cualquier ídolo'],
    ['duelista', {Class: 'Amulets', BaseType: 'Gold Amulet', Rarity: 'Rare', Identified: true, mods: ['of the Overseer']}, null], ['duelista', {Class: 'Jewels', BaseType: 'Emerald', Rarity: 'Rare'}, 'joya de esbirros'], ['duelista', {Class: 'Body Armours', BaseType: 'Knight Armour', Rarity: 'Unique'}, 'base de un único de sus guías'], ['duelista', {Class: 'Body Armours', BaseType: 'Vagabond Armour', Rarity: 'Unique'}, null]
  ];
  for (const [id, o, espera] of casos) { const r = de[id](o); if (espera) assert.equal(r.regla, espera, `${id}: ${JSON.stringify(o)}`); else assert.equal(r.regla, NEVERSINK(o).regla, `${id}: ${JSON.stringify(o)}`); }
});
const OBJETOS = (() => {
  const tramo = tipo => { const i = ORIGINAL.indexOf(`$type->${tipo} `), z = ORIGINAL.lastIndexOf(`$type->${tipo} `); return [...new Set(comillas(activas(ORIGINAL.slice(i, ORIGINAL.indexOf('\n\n', z))).filter(l => l.includes('BaseType')).join('\n')))]; };
  const objetos = [...tramo('sockets->general').map(BaseType => ({Class: 'Augment', BaseType})), ...tramo('uniques').map(BaseType => ({Class: 'Rings', BaseType, Rarity: 'Unique'})), ...tramo('gems->lineage').map(BaseType => ({Class: 'Support Gems', BaseType})), ...tramo('specialcurrency->wombgifts').map(BaseType => ({Class: 'Wombgifts', BaseType}))];
  for (const Class of ['Sceptres', 'Helmets', 'Amulets', 'Belts', 'Rings', 'Jewels']) for (const BaseType of {Sceptres: ['Rattling Sceptre', 'Omen Sceptre', 'Chronal Sceptre', 'Stoic Sceptre'], Helmets: ['Hooded Mask', 'Ancestral Tiara'], Amulets: ['Gold Amulet', 'Stellar Amulet', 'Crimson Amulet'], Belts: ['Rawhide Belt'], Rings: ['Pearl Ring', 'Breach Ring'], Jewels: ['Sapphire', 'Emerald', 'Ruby', 'Diamond']}[Class])
    for (const Rarity of ['Normal', 'Magic', 'Rare']) for (const UnidentifiedItemTier of [0, 3, 5]) for (const Sockets of [0, 1, 2, 3]) objetos.push({Class, BaseType, Rarity, UnidentifiedItemTier, Sockets});
  return objetos;
})();
test('una regla propia nunca esconde ni apaga lo que NeverSink enseña', () => {
  assert.ok(OBJETOS.length > 900); let nuestras = 0;
  for (const o of OBJETOS) for (const AreaLevel of [12, 45, 67, 82]) { const x = {...o, AreaLevel, ItemLevel: AreaLevel}, n = NEVERSINK(x); for (const id of CLASES) { const r = de[id](x), que = `${id}: ${JSON.stringify(x)}, «${n.regla}» → «${r.regla}»`; if (r.regla !== n.regla) nuestras++; if (n.ve) assert.ok(r.ve, que); if (n.sonido) assert.ok(r.sonido, que); if (AreaLevel >= 65 && [6, 1].includes(n.sonido)) assert.ok(r.sonido === 6 || r.sonido === n.sonido, que); } }
  assert.ok(nuestras > 1000, nuestras + ' casos en reglas propias'); assert.equal(sonido('sockets->general', 'Carved Majesty'), 6); assert.equal(sonido('sockets->general', 'Primate Idol'), 0);
});

/* ---------- Los personales ---------- */
test('con NeverSink 1.0.3 salen, byte a byte, los dos filtros personales que ya había', () => {
  for (const {ruta, hace} of Object.values(PERSONALES)) assert.equal(hace(original('1.0.3')), lee('1.0.3/' + ruta.join('/')));
});
test('las reglas de la clase no enseñan en los personales nada que Ghenwy tenga escondido', () => {
  for (const id in PERSONALES) { const antes = filtro(PERSONALES[id].hace(ORIGINAL)), ahora = filtro(personal(id)); let escondidos = 0; for (const o of OBJETOS) for (const AreaLevel of [12, 45, 67, 82]) { const x = {...o, AreaLevel, ItemLevel: AreaLevel}; if (!antes(x).ve) { escondidos++; assert.equal(ahora(x).ve, false, `${id}: ${JSON.stringify(x)}`); } } assert.ok(escondidos > 500, `${id}: ${escondidos}`); }
});
test('el filtro personal de Bruja conserva sus opciones: sin equipo blanco ni azul, engarces y comercio a la vista', () => {
  const f = filtro(personal('bruja')), en = o => ({AreaLevel: 30, ItemLevel: 30, ...o}), moneda = BaseType => en({Class: 'Stackable Currency', BaseType});
  for (const [o, espera] of [
    [en({Class: 'Body Armours', BaseType: 'x', Sockets: 2}), /^2\+ engarces/], [en({Class: 'Bows', BaseType: 'x', Rarity: 'Magic', Sockets: 3, Corrupted: true}), /^2\+ engarces/], [en({Class: 'Helmets', BaseType: 'x', Rarity: 'Magic'}), /sin identificar/], [en({Class: 'Helmets', BaseType: 'x', Corrupted: true}), /^Corrupcion/],
    [en({Class: 'Foci', BaseType: 'x', Rarity: 'Magic', Identified: true, mods: ["Amanamu's"]}), /^Amanamu/], [en({Class: 'Sceptres', BaseType: 'Rattling Sceptre', Rarity: 'Rare', Identified: true, mods: ["Slavedriver's"]}), /^niveles de esbirros/], [moneda('Transmutation Shard'), /^Comercio/]
  ]) { const r = f(o); assert.ok(r.ve); assert.match(r.regla, espera, JSON.stringify(o)); }
  for (const o of [en({Class: 'Gloves', BaseType: 'x', Rarity: 'Magic', Sockets: 1}), en({Class: 'Sceptres', BaseType: 'x'}), en({Class: 'Rings', BaseType: 'Breach Ring', Rarity: 'Magic'})]) assert.equal(f(o).ve, false, JSON.stringify(o));
  for (const Class of ['Boots', 'Gloves', 'Body Armours', 'Rings', 'Charms']) for (const Rarity of ['Rare', 'Unique']) for (const AreaLevel of [19, 67, 82]) assert.ok(f({Class, BaseType: 'x', Rarity, AreaLevel, ItemLevel: AreaLevel}).ve, `${Class} ${Rarity} ${AreaLevel}`);
  for (const [Class, BaseType] of [['Quest Items', 'x'], ['Waystones', 'Waystone'], ...['Divine Orb', 'Exalted Orb', 'Chaos Orb', 'Regal Shard', 'Scroll of Wisdom', 'Adaptive Catalyst', 'Essence of Command'].map(b => ['Stackable Currency', b])]) for (const AreaLevel of [19, 82]) assert.ok(f({Class, BaseType, AreaLevel, ItemLevel: AreaLevel, WaystoneTier: 1}).ve, BaseType);
});
