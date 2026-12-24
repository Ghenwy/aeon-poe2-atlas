'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const junction=require('./e2e/junction_case');
const move=(options,previous,targets=['asinia'])=>TabRoute.analyze(junction(options),'tomb',targets,previous);

test('Exploration starts by the entrance before any junction has been revealed',()=>{
  for(let turns=0;turns<4;turns++){
    const out=move({early:true,turns,position:[0,115]});
    assert.equal(out.routes[0]?.arrow,'↑→↓←'[turns]);
  }
});

test('Two far frontiers can agree on the first corridor and disagree at the fork',()=>{
  for(let turns=0;turns<4;turns++){
    let saved;
    for(const y of [111,30,0,-65,-128,-155]){
      const plan=move({turns,position:[0,y]},saved);
      const step=plan.routes[0];
      assert.equal(step?.arrow,'↑→↓←'[turns],JSON.stringify({turns,y,status:plan.state}));
      assert.equal(step.branches,2);
      saved=plan.registration?.outline;
    }
    const atFork=move({turns,position:[0,-225]},saved);
    assert.deepEqual(atFork.routes,[]);
    const right=move({turns,position:[0,-225],left:false},saved);
    assert.equal(right.routes[0]?.arrow,'→↓←↑'[turns]);
    const left=move({turns,position:[0,-225],right:false},saved);
    assert.equal(left.routes[0]?.arrow,'←↑→↓'[turns]);
  }
});

test('For a turn beyond the local field, start along the corridor instead of aiming through the wall',()=>{
  for(let turns=0;turns<4;turns++){
    for(const left of [true,false]){
      const out=move({turns,position:[0,-80],left,right:!left,waypoint:false});
      assert.equal(out.routes[0]?.arrow,'↑→↓←'[turns]);
    }
  }
});

test('A complete wall, excluded band, missing evidence or a different goal vetoes the whole route',()=>{
  for(const opts of [{barrier:true},{exclude:true},{unseen:true},{entry:false,waypoint:false}]){
    assert.deepEqual(move(opts).routes,[],JSON.stringify(opts));
  }
  for(const targets of [[],['cemetery'],['draven']]){
    assert.equal(move({},undefined,targets).routes.some(r=>r.target==='junction'),false);
  }
});

test('One geometry policy follows every catalogued non-town scene without a campaign entrance',()=>{
  const Act1=require('../src/act1'),catalog=require('../src/catalog');
  const rooms=new Set([...Act1.zones,...catalog.filter(c=>!c.disabled)].map(c=>c.id));
  rooms.delete('town');
  const shape=junction({entry:false});
  assert.ok(rooms.size>=38);
  for(const id of rooms){
    const plan=TabRoute.survey(shape,id,'frontier');
    const first=plan.routes[0];
    assert.equal(first?.target,'junction',id);
    assert.equal(first.arrow,'↑',id);
    assert.equal(first.branches,2,id);
    assert.equal(plan.source,'survey');
    assert.equal(plan.registration,undefined);
    assert.equal(plan.entry,undefined);
  }
  for(const zone of [null,'','unknown','town']){
    assert.equal(TabRoute.survey(shape,zone,'frontier').state,'unsupported');
  }
});

test('Generic branch routing never replaces a requested waypoint, missing evidence or a conflicting zone',()=>{
  const query=(opts,goal='frontier')=>TabRoute.survey(junction({entry:false,...opts}),'vastiri',goal);
  assert.equal(query({},'waypoint').routes[0].target,'waypoint');
  assert.equal(query({waypoint:false}).state,'noReference');
  assert.equal(query({entry:true}).state,'conflict');
  const fork={position:[0,-225],offset:[0,-120]};
  assert.equal(query(fork).state,'surveyed');
  assert.equal(query({...fork,left:false}).routes[0]?.arrow,'→');
  assert.equal(query({...fork,right:false}).routes[0]?.arrow,'←');
  for(const opts of [{barrier:true},{exclude:true},{unseen:true},{position:[0,-225]}]){
    assert.deepEqual(query(opts).routes,[],JSON.stringify(opts));
  }
});

test('Optional F9 exploration cannot overrule a return, focus or reference loss',()=>{
  const shape=junction({entry:false});
  const run=(goal,exploring,previous)=>TabRoute.analyze(shape,'tomb',[goal],previous,exploring);
  assert.equal(run('asinia',true).routes[0]?.arrow,'↑');
  assert.equal(run('asinia',false).state,'unclear');
  for(const id of ['cemetery','portal',undefined])assert.deepEqual(run(id,true).routes,[]);
  assert.equal(run('asinia',true,{zone:'tomb',points:new Int16Array()}).state,'unaligned');
});

test('Being next to a named door vetoes a new distant branch suggestion',()=>{
  const shape=junction({position:[0,115]});
  const plan=TabRoute.survey(shape,'tomb','frontier');
  assert.equal(plan.state,'surveyed');
  assert.deepEqual(plan.routes,[]);
});
