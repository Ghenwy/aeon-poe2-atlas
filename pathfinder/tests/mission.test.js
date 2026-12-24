'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Mission=require('../src/mission');
const Navigation=require('../src/navigation');
const Campaign=require('../src/campaign');
const TabRoute=require('../src/tab-route');
const Act1=require('../src/act1');
const PatternCatalog=require('../src/catalog');

test('125 unambiguous ES/EN scene pairs, including distinct encounters and collapsed phases',()=>{
  assert.equal(Mission.cards.length,125);
  assert.equal(Mission.plans.size,125);
  const counts=Array(6).fill(0);
  for(const plan of Mission.plans.values()){
    const {id,act,kind,hint,name,en,tasks,stages}=plan;
    counts[act-1]++;
    assert.ok(tasks.length&&hint&&stages.length>=2,id);
    assert.ok(stages.every(column=>column.length>=1&&column.length<=3),id);
    assert.equal(new Set(tasks.map(t=>t.key)).size,tasks.length);
    assert.equal(TabRoute.fieldZone(id),kind!=='base',id);
    for(const text of [name,en]){
      const raw=Campaign.replayName('[SCENE] Set Source ['+text+']\r\n[INFO Client 1] #example: [SCENE] Set Source [Other]');
      const card=Navigation.identify(Mission.cards,raw);
      assert.equal(card.id,id,text);
      assert.equal(Navigation.evaluate(card).arrow,null,id);
    }
    const p={...Campaign.defaults(),zone:id};
    const before=JSON.stringify(p);
    const m=Mission.describe(id,p,Act1.atlas[id]?Campaign.suggest(p):[]);
    assert.ok(m.hint&&m.action&&m.next&&m.total>0,id);
    assert.equal(m.count,0,id);
    assert.equal(m.diagram.flat().filter(n=>n.state==='next').length,1,id);
    assert.equal(JSON.stringify(p),before);
    for(const key of ['arrow','x','y','profile','status','zone'])assert.ok(!(key in m));
  }
  assert.deepEqual(counts,[23,26,23,22,22,9]);
  for(const c of PatternCatalog)assert.equal(Navigation.identify(Mission.cards,c.name),c);
  for(const z of Act1.zones)assert.equal(Mission.plans.get(z.id).name,z.es);
  for(const invalid of ['Other','Las puertas','__proto__',null,undefined]){
    assert.equal(Mission.describe(invalid,Campaign.defaults()),null);
    assert.equal(TabRoute.fieldZone(invalid),false);
  }
  assert.equal(Campaign.replayName('[SCENE] Set Source [Freythorn]\n[SCENE] Set Source [Other]'),'Other');
});

test('Two fragments, a gate, separate reward and explicit confirmation',()=>{
  const p={...Campaign.defaults(),zone:'cemetery'};
  const read=()=>Mission.describe(p.zone,p,Campaign.suggest(p));
  assert.equal(read().next,'asinia');
  p.status.draven='done';
  assert.equal(read().next,'asinia');
  assert.equal(read().diagram[2][0].state,'locked');
  p.status.asinia='done';
  assert.equal(read().next,'gate');
  p.zone='hunt';
  assert.equal(read().next,'spirit');
  p.zone='frey';
  assert.equal(read().next,'altars');
  assert.equal(Mission.describe('frey',p,[],1).diagram[1][0].state,'done');
  assert.equal(Mission.describe('frey',p,[],1).diagram[1][1].state,'next');
  p.status.altars='done';
  assert.equal(read().next,'mission.king');
  p.status['mission.king']='done';
  assert.equal(read().next,'spirit');
  assert.equal(p.status.spirit,undefined);
  p.status.spirit='done';
  assert.equal(read().next,undefined);
  p.zone='hunt';
  assert.equal(read().next,'crow');
  p.filter=[];
  assert.equal(read().next,undefined);
});

test('Act rewards belong to the correct task and need explicit confirmation',()=>{
  const p=Campaign.defaults();
  for(let i=2;i<=6;i++){
    const rewards=Mission.milestones(i,p.status);
    assert.ok(rewards.length);
    for(const entry of rewards){
      assert.equal(entry.status,'unknown');
      assert.ok(Mission.plans.get(entry.zone).tasks.some(n=>n.key===entry.key));
    }
  }
  p.status['mission.thrax']='done';
  assert.equal(Mission.milestones(5,p.status)[1].status,'unknown');
  assert.equal(Mission.describe('arena',p).next,'mission.veronica');
  p.status['mission.veronica']='done';
  assert.equal(Mission.milestones(5,p.status)[1].status,'done');
  assert.equal(Mission.describe('hideaway',p).count,1);
});

test('Dreams work in any order and the scheme never claims automatic progress',()=>{
  const p=Campaign.defaults();
  const read=()=>Mission.describe('expanse',p);
  for(const id of ['doryani','asala','tavakai']){
    assert.equal(read().diagram[2][0].state,'locked');
    p.status[Mission.describe(id,p).next]='done';
  }
  assert.equal(read().next,'mission.oriana');
  assert.equal(read().count,3);
  assert.equal(Mission.describe('expanse',Campaign.defaults()).count,0);
  p.status['mission.asala']='locked';
  assert.equal(read().next,undefined);
  assert.match(read().action,/bloqueos/);
});
