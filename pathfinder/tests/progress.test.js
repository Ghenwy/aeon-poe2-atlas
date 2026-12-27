const test=require('node:test');
const assert=require('node:assert/strict');
const Progress=require('../src/progress');
const Campaign=require('../src/campaign');
const Mission=require('../src/mission');
const Areas=require('../src/areas');
const Permanents=require('../src/permanents');

test('Weapon set points confirm the reward of that area',()=>{
  assert.deepEqual(Progress.proven([],['G1_11'],{}),['crow']);
  assert.deepEqual(Progress.proven([],['G2_4_1'],{}),['mission.kabala']);
  assert.deepEqual(Progress.proven([],['G2_town'],{'mission.kabala':'done'}),['mission.letter']);
  assert.deepEqual(Progress.proven([],['G1_13_1'],{crow:'done'}),['lute']);
  assert.deepEqual(Progress.proven([],['Conquerors_Prison','G9_1'],{}),[]);
  // Collected from somebody in a camp, or used there later.
  assert.deepEqual(Progress.proven([],['G4_town','G4_4_3'],{}),['mission.tome','mission.yama']);
  assert.deepEqual(Progress.proven([],['G5_town','G5_4'],{}),['mission.veronica','mission.armando']);
  assert.deepEqual(Progress.proven([],['G6_5','G_Endgame_Town'],{}),['mission.orianabook','mission.doryanibook']);
  assert.deepEqual(Progress.proven([],['G3_town'],{'mission.silver':'done'}),[]);
});

test('A book carried elsewhere counts only if it cannot be another one',()=>{
  const from=(code,status={})=>Progress.proven([],[code],status);
  // Places seen in real 1.0 logs: Silverfist's book in the crypts or the Barrens.
  assert.deepEqual([from('G3_4'),from('G3_2_1')],[['mission.silver'],['mission.silver']]);
  assert.deepEqual(from('G6_6_1'),['mission.orianabook']);
  assert.deepEqual(from('G1_12'),['crow']);
  // By the Village both books of the act are possible.
  assert.deepEqual(from('G1_13_2'),[]);
  // Marked by hand, that book may be the one of the line. With its own line, not.
  assert.deepEqual(from('G1_13_2',{crow:'done'}),[]);
  assert.deepEqual(Progress.proven([],['G1_11','G1_13_2'],{crow:'done'}),['lute']);
  assert.deepEqual(Progress.proven([],['G1_11','G1_13_2'],{}),['crow','lute']);
  // Too early for any book, or not a zone of the campaign.
  assert.deepEqual([from('G5_1'),from('HideoutLimestone'),from('Conquerors_Prison')],[[],[],[]]);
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
  const keys=new Set([...[...Mission.plans.values()].flatMap(p=>p.tasks.map(t=>t.key)),...Permanents.list.map(p=>p.key)]);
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

test('The main quest is followed through all six acts',()=>{
  const at=(...codes)=>Progress.proven(codes,[],{});
  // Order of the steps in the quest states of PoE2DB, read on 26-12-2026.
  assert.deepEqual(at('G3_6_1'),['mission.chimera']);
  assert.deepEqual(at('G3_2_2'),['mission.zicoatl','mission.core']);
  assert.deepEqual(at('G3_8'),['mission.matlan']);
  assert.deepEqual(at('G4_town'),['mission.black']);
  // 27-12-2026, in play: sailing to a quiet Ngakanu proves nothing. The other
  // version only exists after the Excavation.
  assert.deepEqual(at('G4_8a','G4_11_1a'),[]);
  assert.deepEqual(at('G4_11_1b'),['mission.excavation']);
  assert.deepEqual(at('G5_13'),[]);
  assert.deepEqual(at('G5_16'),['mission.terraces']);
  assert.deepEqual(at('G6_5'),['mission.asala','mission.doryani','mission.tavakai']);
  // Optional fights on the way are never taken for granted.
  const all=Progress.proven(Areas.ids.flatMap(id=>Areas.codes(id)),[],{});
  for(const id of ['slums','colossus','caelus','gardens','fallen','undercroft','remains','krutog','diamora','shrike','solitary','jaw','venom','mektul','nexus'])
    assert(!all.includes('mission.'+id),id);
});

test('A stored achievement proves its step, and a trial only where it happened',()=>{
  const from=(...feats)=>Progress.proven([],[],{},feats);
  assert.deepEqual(from('FRGemSkull1@G1_12'),['spirit']);
  assert.deepEqual(from('FRGemSkull2@G3_7'),['mission.ignagduk']);
  assert.deepEqual(from('FRGemSkull3@G5_8_2'),['mission.gemcrust']);
  assert.deepEqual(from('FRAct1Complete@G1_15','FRAct2Complete@G2_12'),['count','mission.dread']);
  // The first ascendancy can be taken in more than one place.
  assert.deepEqual(from('FRAscend1@Sanctum_1_Foyer_1'),['mission.sekhemas']);
  assert.deepEqual(from('FRAscend1@G3_10','FRAscend2@G3_10'),['mission.chaos']);
  assert.deepEqual(from('FRFiftyRareChests@G2_5_1','FRAscend3@G9_9','FRMillionGold@G1_town'),[]);
  assert.deepEqual(Progress.proven([],[],{spirit:'skip'},['FRGemSkull1@G1_12']),[]);
});

test('What the whole log does not prove is taken back, and only that',()=>{
  // Until 0.1.0-alpha.12 a quiet Ngakanu proved the Excavation.
  const log='el registro',run={areas:['G1_1','G1_11','G4_town','G4_11_1a','G4_10'],points:['G1_11','G4_town'],feats:['FRGemSkull1@G1_12']};
  const status={asinia:'done',crow:'done',spirit:'done','mission.tome':'done','mission.black':'done','mission.excavation':'done','mission.eye':'done',gate:'skip'};
  const proof={asinia:log,crow:log,spirit:log,'mission.tome':log,'mission.black':log,'mission.excavation':log};
  assert.deepEqual(Progress.undue(run,{status,proof}),['mission.excavation']);
  // The player, the tree and the list of missions have their own reasons.
  for(const other of [undefined,'el árbol de pasivas','la lista de misiones'])
    assert.deepEqual(Progress.undue(run,{status,proof:{...proof,'mission.excavation':other}}),[],other);
  assert.deepEqual(Progress.undue({...run,areas:[...run.areas,'G4_11_1b']},{status,proof}),[]);
});
