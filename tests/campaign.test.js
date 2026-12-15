const assert=require('node:assert/strict');
const {test}=require('node:test');
const {zones,goals,critical,atlas,entries}=require('../src/act1');
const {resolve,parse,replay,path,suggest,forward,defaults,warnings}=require('../src/campaign');
test('act 1 covers unique keys, resolvable links, dependencies and names',()=>{
  assert.equal(zones.length,16);
  assert.equal(goals.length,23);
  assert.equal(Object.keys(entries).length,goals.length);
  assert.equal(critical.length,5);
  for(const z of zones){
    for(const name of [z.es,z.en])assert.equal(resolve(name),z.id);
    for(const id of [z.next,...z.branches].filter(Boolean))assert.ok(atlas[id]);
    assert.ok(path('bank',z.id).length);
  }
  function verify(g,seen=[]){
    assert.ok(!seen.includes(g.id));
    assert.ok(atlas[g.zone]);
    for(const k of g.requires)verify(entries[k],[...seen,g.id]);
  }
  goals.forEach(g=>verify(g));
});
test('localised scenes and rejection of chat and seed',()=>{
  assert.equal(resolve('  MANSION de ogham '),'manor');
  assert.equal(parse('2026/12/15 12:14:00 205 abc [INFO Client 42] [SCENE] Set Source [El bosque singular]'),'wood');
  assert.equal(parse('[SCENE] Set Source [Freythorn]'),'frey');
  assert.equal(replay('[SCENE] Set Source [Villafrey]\r\n[SCENE] Set Source [(null)]'),'frey');
  assert.equal(replay('[SCENE] Set Source [Villafrey]\n[SCENE] Set Source [Distant zone]'),null);
  assert.equal(replay('[INFO Client 4] #name: [SCENE] Set Source [Freythorn]\nGenerating level 5 area "Clearfell"'),undefined);
});
test('Freythorn altar first, skull second, leaving never auto-completes',()=>{
  const s=defaults();
  assert.equal(suggest(s)[0].task.id,'altars');
  assert.deepEqual(suggest(s)[0].route,['hunt','frey']);
  assert.equal(warnings(s).length,2);
  s.zone='frey';s.status.altars='done';
  assert.equal(suggest(s)[0].task.id,'spirit');
  assert.equal(forward(s).to,'hunt');
  assert.equal(warnings(s).length,1);
  s.status.spirit='done';
  assert.equal(warnings(s).length,0);
  assert.equal(suggest(s).length,0);
});
test('route through two tombs and story gates, independent of player filters',()=>{
  const s={...defaults(),zone:'wood',mode:'focus'};
  for(const [zone,id] of [['wood','obelisks'],['wood','tree'],['cemetery','asinia'],['cemetery','draven'],['cemetery','gate']]){
    s.zone=zone;
    assert.equal(forward(s).task.id,id);
    assert.equal(suggest(s)[0].task.id,id);
    s.status[id]='done';
  }
  assert.equal(forward(s).to,'hunt');
  assert.deepEqual(suggest(s)[0].route,['cemetery','hunt','frey']);
});
test('filters and completion are independent, final review includes all critical rewards',()=>{
  const s={...defaults(),filter:[]};
  assert.deepEqual(suggest(s),[]);
  assert.equal(warnings(s).length,2);
  s.zone='manor';s.status.candle='done';
  assert.equal(warnings(s).length,4);
  s.status.spirit='skip';
  assert.ok(warnings(s).some(x=>x.id==='spirit'));
});
test('a blocked boss is not recommended',()=>{
  const s={...defaults(),zone:'frey',status:{altars:'done',spirit:'locked'}};
  assert.deepEqual(suggest(s),[]);
});
test('returning from Freythorn advances toward farms without looping',()=>{
  const s={...defaults(),zone:'frey',status:{spirit:'done',altars:'done'}};
  assert.equal(forward(s).to,'hunt');
  s.zone='hunt';
  assert.equal(forward(s).to,'farms');
  assert.ok(!suggest(s).some(step=>step.task.zone==='frey'));
});
test('unknown or nondirectional landmarks never create an arrow',()=>{
  const {recommend}=require('../src/landmarks');
  assert.equal(recommend('tangle',-1),null);
  assert.equal(recommend('wood',0).direction,null);
  assert.equal(recommend('hunt',1).direction,null);
  assert.equal(recommend('walls',1).direction,'NO');
  assert.equal(recommend('farms',0).direction,'SO');
  assert.equal(recommend('tangle',1).direction,'S');
});
