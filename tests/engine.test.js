const {test} = require('node:test');
const assert = require('node:assert/strict');
const {plan,bearing,scene,paths} = require('../src/engine');
const map = require('../src/fixture');
const run = opts=>plan(map,{at:'start',...opts});
test('explorador prioriza espíritu, muestra tres y deja salida al final',()=>{
  const r=run();
  assert.equal(r.routes.length,3);
  assert.equal(r.routes[0].id,'spirit');
  assert.equal(r.order.at(-1),'exit');
  assert.deepEqual(r.unknown,['event']);
});
test('no inventar dirección para un evento sin ubicación',()=>{
  assert.equal(run({mode:'single',target:'event'}).routes.length,0);
  assert.equal(bearing({x:0,y:0},{}),null);
});
test('flecha al primer tramo aunque el destino quede al otro lado',()=>{
  assert.equal(run({mode:'single',target:'quest'}).routes[0].arrow,'↗');
  assert.equal(bearing(map.nodes.start,map.nodes.quest),'→');
});
test('aviso de abandono independiente de filtros',()=>{
  assert.deepEqual(run({selected:['exit']}).critical,['spirit','passive']);
  assert.deepEqual(run({mode:'exit',done:['spirit','passive']}).critical,[]);
});
test('completados y categorías desactivadas quedan fuera',()=>{
  assert.deepEqual(run({mode:'permanent',done:['spirit']}).order,['passive']);
  assert.deepEqual(run({selected:[]}).order,[]);
  assert.deepEqual(run({selected:['quest','passive'],done:['quest']}).order,['passive']);
});
test('distancia nula indica aquí y evita dirección',()=>{
  assert.equal(run({at:'spirit'}).routes[0].arrow,null);
});
test('proximidad, límites y prioridad',()=>{
  assert.equal(run({at:'boss',sort:'near',limit:1}).routes[0].id,'boss');
  assert.equal(run({sort:'priority',limit:5}).routes.length,5);
});
test('sin atajos por salidas y sin rutas por nodos aislados',()=>{
  const cut={...map,edges:[['boss','exit'],['exit','arch']]};
  assert.equal(paths(cut,'boss').arch.cost,Infinity);
  assert.equal(plan(cut,{at:'boss',mode:'permanent'}).routes.length,0);
});
test('ruta mínima con espíritu primero y salida última frente a enumeración',()=>{
  const cost=ids=>ids.reduce((sum,k,i)=>sum+paths(map,i?ids[i-1]:'start')[k].cost,0);
  const perms=a=>a.length?a.flatMap(k=>perms(a.filter(x=>x!==k)).map(p=>[k,...p])):[[]];
  const all=perms(['boss','quest','passive']).map(p=>cost(['spirit',...p,'exit']));
  assert.equal(cost(run().order),Math.min(...all));
});
test('muestra sintética de registro, sin chat ni información de generación',()=>{
  assert.equal(scene('2026/12/15 21:04:02 [INFO Client 42] [SCENE] Set Source [Valle del eco]'),'Valle del eco');
  assert.equal(scene('Chat: [SCENE] Set Source [Otra]'),null);
  assert.equal(scene('Generating level 8 area "test"'),null);
  assert.equal(scene('[SCENE] Set Source []'),null);
});
