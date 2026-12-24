const test=require('node:test');
const assert=require('node:assert/strict');
const Progress=require('../src/progress');
const Campaign=require('../src/campaign');
const Mission=require('../src/mission');

test('Weapon set points confirm the reward of that area',()=>{
  assert.deepEqual(Progress.proven([],['G1_11'],{}),['crow']);
  assert.deepEqual(Progress.proven([],['G2_4_1'],{}),['mission.kabala']);
  assert.deepEqual(Progress.proven([],['G2_town'],{'mission.kabala':'done'}),['mission.letter']);
  assert.deepEqual(Progress.proven([],['G1_13_1'],{crow:'done'}),['lute']);
  assert.deepEqual(Progress.proven([],['Conquerors_Prison','G9_1'],{}),[]);
});

test('A book used back in town settles both rewards once two lines exist',()=>{
  assert.deepEqual(Progress.proven([],['G1_town'],{}),['lute']);
  assert.deepEqual(Progress.proven([],['G1_town','G1_town'],{}),['lute','crow']);
  assert.deepEqual(Progress.proven([],['G1_town','G1_town'],{lute:'done'}),['crow']);
  assert.deepEqual(Progress.proven([],['G1_town','G1_town'],{lute:'done',crow:'done'}),[]);
});

test('One line never proves a second reward once the first one is marked',()=>{
  // The offer is worked out again after accepting it, from the same lines.
  const status={};
  for(const id of Progress.proven([],['G1_town'],status))status[id]='done';
  assert.deepEqual(status,{lute:'done'});
  assert.deepEqual(Progress.proven([],['G1_town'],status),[]);
  assert.deepEqual(Progress.proven([],['G1_town','G1_11'],{crow:'done'}),['lute']);
  // A step the player skipped explains nothing.
  assert.deepEqual(Progress.proven([],['G1_town'],{lute:'skip'}),['crow']);
});

test('Reaching an area proves only the steps the game forces before it',()=>{
  assert.deepEqual(Progress.proven(['G1_11'],[],{}).sort(),['asinia','draven','gate']);
  assert.deepEqual(Progress.proven(['G1_12','G1_2','G1_13_1','G2_13'],[],{}),[]);
  const all=Progress.proven(['G1_town','G1_7','G1_11','G1_12','G1_14','G1_15','G2_1','G2_town','G2_10_2','G2_3','G2_4_1',
    'G2_4_3','G2_5_2','G2_7','G2_8'],['G1_11','G1_town','G2_4_1','G2_town'],{});
  // Visiting Freythorn, Clearfell or the manor never proves a permanent bonus.
  for(const id of ['spirit','king','altars','beira','candle','devourer','mission.medallion','mission.garukhan'])assert(!all.includes(id),id);
  for(const id of ['crow','lute','mission.kabala','mission.letter','count','mission.horn','mission.rudja'])assert(all.includes(id),id);
  assert.equal(new Set(all).size,all.length);
});

test('Personal decisions stay and every proof points to a real step',()=>{
  const status={asinia:'skip',draven:'na',gate:'locked'};
  assert.deepEqual(Progress.proven(['G1_11'],[],status),['gate']);
  const keys=new Set([...Mission.plans.values()].flatMap(p=>p.tasks.map(t=>t.key)));
  for(const id of Progress.keys)assert(keys.has(id),id);
});

test('A file sample keeps the area name when the world map was opened last',()=>{
  const area=(id,name)=>'2026/12/14 01:00:00 1 a [DEBUG Client 7] Generating level 11 area "'+id+'" with seed 7\n'+
    '2026/12/14 01:00:00 1 a [INFO Client 7] [SCENE] Set Source [(null)]\n2026/12/14 01:00:00 1 a [INFO Client 7] [SCENE] Set Source ['+name+']\n';
  const map='2026/12/14 01:00:09 1 a [INFO Client 7] [SCENE] Set Source [Acto 1]\n';
  assert.equal(Campaign.replay(area('G1_12','Villafrey')+map),'frey');
  assert.equal(Campaign.replay(area('G1_12','Villafrey')+map+area('G1_town','Campamento de Sierraclara')),'town');
  assert.equal(Campaign.replay('[SCENE] Set Source [Clearfell]\n[SCENE] Set Source [Act 1]\n'),'clear');
});
