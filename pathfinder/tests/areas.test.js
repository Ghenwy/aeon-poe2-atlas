const test=require('node:test');
const assert=require('node:assert/strict');
const Areas=require('../src/areas');
const Mission=require('../src/mission');

test('Every zone of the guide has a code of its own in the log',()=>{
  assert.deepEqual(Areas.ids,[...Mission.plans.keys()]);
  const codes=Areas.ids.flatMap(id=>Areas.codes(id));
  assert.equal(new Set(codes).size,codes.length);
  for(const id of Areas.ids){
    assert.ok(Areas.codes(id).length&&Areas.level(id)>0,id);
    for(const code of Areas.codes(id))assert.equal(Areas.zone(code),id);
    for(const other of Areas.near(id))assert.ok(Areas.ids.includes(other)&&other!==id,id+' '+other);
  }
  assert.equal(Areas.zone('HideoutLimestone'),null);
  assert.equal(Areas.zone('constructor'),null);
});

test('Codes seen in a real log next to their names',()=>{
  // Copied by hand from a Spanish 1.0.1 client. Only codes and zone names.
  const seen={G1_12:'Villafrey',G1_13_1:'Tierras de cultivo de Ogham',G2_3:'Las puertas de Halani',G2_4_3:'Santuarios enterrados',
    G2_12:'El Acorazado',Abyss_Hub:'El pozo de las almas',Sanctum_1_Foyer_1:'Prueba de las sekhemas',G3_2_2:'Los canales de Matlan',
    G3_7:'El pantano de los azak',G3_11:'Ápice de la inmundicia',Conquerors_FaridunGates:'Puerta fortificada'};
  for(const [code,name] of Object.entries(seen))assert.equal(Mission.plans.get(Areas.zone(code)).name,name);
  assert.ok(Areas.waypoint('frey')&&!Areas.waypoint('mud'));
  assert.deepEqual(Areas.ids.filter(Areas.town),['town','caravan','ziggurat','kingsmarch','hideaway','remains','refuge']);
  assert.ok(Areas.near('hunt').includes('frey'));
});

test('The quiet version of an island is not the one of the story',()=>{
  // In the game's own table these two only open to the ship. Their pairs, G4_8b
  // and G4_11_1b, also open to the next zone.
  const early=Areas.ids.flatMap(id=>Areas.codes(id)).filter(Areas.early);
  assert.deepEqual(early,['G4_8a','G4_11_1a']);
  assert.equal(Areas.early('constructor'),false);
  assert.deepEqual(Areas.ids.filter(Areas.twice),['arastas','ngakanu']);
});
