// Pruebas locales. Simula las condiciones de estos dos ficheros, sin controlar el cliente.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = (...files) => fs.readFileSync(path.join(__dirname, ...files), 'utf8').replace(/^\uFEFF/, '');
const base = read('..', 'nuevos', 'Duelista - Solo raros y unicos.filter');
const witch = read('Bruja - Esbirros, 2 engarces y comercio.filter');
const quoted = line => Array.from(line.matchAll(/"([^"]+)"/g), m => m[1]);

function parseCondition(line) {
  const [field, ...values] = line.match(/"[^"]*"|[^\s]+/g);
  const arg = values.join(' ');
  const strings = quoted(arg);
  const op = arg.match(/^(>=|<=|==|<|>)/)?.[0] || '';
  const n = Number(arg.slice(op.length).trim().split(' ')[0]);
  const compare = x => ({'>=': x>=n, '<=': x<=n, '<': x<n, '>': x>n, '==': x===n, '': x===n})[op];
  if (field === 'BaseType' || field === 'Class')
    return item => strings.some(s => op === '==' ? item[field] === s : item[field].includes(s));
  if (field === 'HasExplicitMod')
    return item => item.Identified && compare(item.mods.filter(mod => strings.some(s => mod.includes(s))).length);
  if (field === 'Rarity') return item => values.includes(item.Rarity);
  if (['True','False'].includes(arg)) return item => Boolean(item[field]) === (arg === 'True');
  if (Number.isFinite(n)) return item => compare(item[field] ?? 0);
  throw Error('Condición sin simular ' + line);
}

function compile(file) {
  const rules = [];
  for (const raw of file.split(/\r?\n/)) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    if (['Show','Hide'].includes(line)) rules.push({type:line, name:raw, checks:[], actions:[]});
    else if (line === 'Continue') rules.at(-1).more = true;
    else if (/^(Set|Play|Minimap|Disable|Custom)/.test(line)) rules.at(-1).actions.push(line);
    else rules.at(-1).checks.push(parseCondition(line));
  }
  return ([name, expected, Class, Rarity, extra]) => {
    const item = {Class, BaseType:name, Rarity, AreaLevel:30, ItemLevel:30, mods:[], StackSize:1, Width:1, Height:1, ...extra};
    const actions = [];
    let last;
    for (const rule of rules) {
      if (!rule.checks.every(fn => fn(item))) continue;
      actions.push(...rule.actions);
      last = rule;
      if (!rule.more) break;
    }
    const ok = ['Hide','Show'].includes(expected) ? last?.type === expected
      : last?.type === 'Show' && last.name.includes(expected);
    return {name, ok, rule:last?.name, actions};
  };
}

const sample = [
  ["Armadura normal, 2","2+","Body Armours","Normal",{"Sockets":2}],
  ["Arco magico, 3","2+","Bows","Magic",{"Sockets":3,"Corrupted":true}],
  ["Guantes azules, 1","Hide","Gloves","Magic",{"Sockets":1}],
  ["Cetro normal, 0","Hide","Sceptres","Normal"],
  ["Cetro azul, sin identificar","Candidato","Sceptres","Magic"],
  ["Casco azul, sin identificar","Candidato","Helmets","Magic"],
  ["Amuleto azul, sin identificar","Candidato","Amulets","Magic"],
  ["Casco azul, objeto de nivel 4","Hide","Helmets","Magic",{"ItemLevel":4}],
  ["Casco azul, objeto de nivel 5","Candidato","Helmets","Magic",{"ItemLevel":5}],
  ["Cetro sin bonus identificado","Hide","Sceptres","Magic",{"Identified":true,"mods":["Glowing"]}],
  ["Cetro raro identificado","Nivel de esbirros","Sceptres","Rare",{"Identified":true,"mods":["Slavedriver's"]}],
  ["Amuleto raro identificado","Nivel de esbirros","Amulets","Rare",{"Identified":true,"mods":["of the Overseer"]}],
  ["Cetro magico identificado","Nivel de esbirros","Sceptres","Magic",{"Identified":true,"mods":["Taskmaster's"]}],
  ["Casco magico identificado","Nivel de esbirros","Helmets","Magic",{"Identified":true,"mods":["of the Despot"]}],
  ["Casco corrupto normal","Corrupcion","Helmets","Normal",{"Corrupted":true}],
  ["Foco especial","Amanamu","Foci","Magic",{"Identified":true,"mods":["Amanamu's"],"ItemLevel":71}],
  ["Botas raras","Show","Boots","Rare"],
  ["Cetro unico","Show","Sceptres","Unique"],
  ["Cetro doble azul","2+","Sceptres","Magic",{"Sockets":2}],
  ["Mision","Show","Quest Items","Normal"],
  ["Uncut Skill Gem","Show","Skill Gems","Normal",{"GemLevel":1,"AreaLevel":80}],
  ["Breach Ring","Hide","Rings","Magic"],
  ["Gold","Show","Stackable Currency","Normal"],
  ["Iron Rune","Show","Augment","Normal"],
  ["Lesser Desert Rune","Show","Augment","Normal"],
  ["Waystone","Show","Waystones","Normal",{"WaystoneTier":1,"AreaLevel":80}],
  ["Armourer's Scrap","Show","Stackable Currency","Normal"],
  ["Blacksmith's Whetstone","Show","Stackable Currency","Normal"],
  ["Gemcutter's Prism","Show","Stackable Currency","Normal"],
  ["Divine Orb","Show","Stackable Currency","Normal"],
  ["Exalted Orb","Show","Stackable Currency","Normal"],
  ["Orb of Transmutation","Show","Stackable Currency","Normal"],
  ["Orb of Augmentation","Show","Stackable Currency","Normal"],
  ["Orb of Alchemy","Show","Stackable Currency","Normal"],
  ["Chaos Orb","Show","Stackable Currency","Normal"],
  ["Sanguar Thread","Show","Stackable Currency","Normal"],
  ["Sanguar Resin","Show","Stackable Currency","Normal"],
  ["Sanguar Oil","Show","Stackable Currency","Normal"],
  ["Scarlet Hide","Show","Stackable Currency","Normal"],
  ["Crimson Iron","Show","Stackable Currency","Normal"],
  ["Artificer's Shard","Show","Stackable Currency","Normal"],
  ["Regal Shard","Show","Stackable Currency","Normal"],
  ["Transmutation Shard","Show","Stackable Currency","Normal"],
  ["Alchemy Shard","Show","Stackable Currency","Normal"],
  ["Essence of Command","Show","Stackable Currency","Normal"],
  ["Adaptive Catalyst","Show","Stackable Currency","Normal"],
  ["Scroll of Wisdom","Show","Stackable Currency","Normal"]
];
const lines = base.split(/\r?\n/);
const classes = quoted(lines.find(line => line.includes('"Amulets"') && line.includes('"Fishing Rods"') && !line.startsWith('#')));
const augments = quoted(lines.find(line => line.includes('"Ancient Rune of Animosity"') && line.includes('"Wolf Idol"') && !line.startsWith('#') && quoted(line).length === 125));
const currency = quoted(lines.find(line => line.includes('"Adaptive Alloy"') && line.includes('"Alchemy Shard"') && !line.startsWith('#') && quoted(line).length === 75));
assert.deepEqual([classes.length, augments.length, currency.length], [30,125,75]);
const matrix = [];
const materials = [];
for (const level of [19,67,82]) {
  const extra = {AreaLevel:level, ItemLevel:level};
  for (const cls of classes) {
    for (const rarity of ['Rare','Unique']) matrix.push([cls+' '+rarity+' '+level,'Show',cls,rarity,extra]);
  }
  for (const name of augments) materials.push([name,'Show','Augment','Normal',extra]);
  for (const name of currency) materials.push([name,'Show','Stackable Currency','Normal',extra]);
}
const old = compile(base);
const current = compile(witch);
for (const [label, tests] of [['Ejemplos',sample],['Clases de equipo',matrix],['Comercio',materials]]) {
  const before = tests.map(old);
  const after = tests.map(current);
  const kept = before.filter(a => a.ok).length;
  const passed = after.filter(a => a.ok).length;
  console.log(label, tests.length, 'Duelista', kept, 'Bruja', passed);
  for (const [i, result] of after.entries()) {
    assert.ok(result.ok, JSON.stringify({test:tests[i], result}));
    if (before[i].ok) assert.deepEqual(result.actions, before[i].actions, result.name);
  }
}
for (const test of sample) {
  const {actions} = current(test);
  if (test[1] === 'Nivel de esbirros') {
    assert.ok(actions.includes('MinimapIcon 1 Purple Diamond'));
    assert.ok(actions.some(action => action.startsWith('PlayAlertSound ')));
  }
  if (test[1] === '2+') assert.ok(actions.includes('MinimapIcon 2 Cyan Square'));
  if (test[1] === 'Candidato') assert.ok(!actions.some(action => action.startsWith('PlayAlertSound ')));
}
