'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Mission=require('../src/mission');
const TabRoute=require('../src/tab-route');
const TabMap=require('../src/tab-map');
const junction=require('./e2e/junction_case');
const survey=require('./e2e/survey_case');

// Synthetic text counts, orange rectangle and blue mark on a rotated lane.
// No screenshots, sprites, map coordinates or game files.
function lane({sector=0,covered=true,caption=true,checkpoint=true,overlay=true,block=true,...opts}={}){
  const frame=survey({sector,control:false,waypoint:false,...opts});
  const {width:w,mask}=frame;
  const x=480+Math.round(75*Math.cos(Math.PI*sector/4));
  const y=270+Math.round(75*Math.sin(Math.PI*sector/4));
  const put=(dx,dy,b)=>{mask[(y+dy)*w+x+dx]|=b;};
  if(caption){
    [47,42,38,42,40,45].forEach((n,j)=>{
      for(let i=0;i<n-1;i++)put(i-39,j-(covered?25:13),128);
      put(37,j-(covered?25:13),128);
    });
  }
  if(block)for(let dy=covered?-3:-7;dy<=(covered?3:7);dy++){
    for(let dx=-4;dx<=4+(covered?1:0);dx++)put(dx,dy,64);
  }
  const u=covered?30:37,v=covered?-10:14;
  if(overlay){
    [56,40,45,37,35,49].forEach((n,j)=>{
      for(let i=0;i<n-1;i++)put(u-46+i,v+j,128);
      put(u+46,v+j,128);
    });
  }
  if(checkpoint)for(let j=16;j<24;j++)for(let i=-1;i<=1;i++)put(u+i,v+j,256);
  return frame;
}
test('An observed, requested exit outranks exploration in all eight directions',()=>{
  const dest=Mission.exit('quarry',{status:{}},[]);
  assert.equal(dest,'mine');
  for(const [sector,arrow] of [...'→↘↓↙←↖↑↗'].entries()){
    for(const covered of [true,false]){
      const frame=lane({sector,covered});
      const plan=TabRoute.survey(frame,'quarry','frontier',dest);
      assert.deepEqual(plan.routes,[{target:'mine',state:'route',arrow}],JSON.stringify({sector,covered}));
    }
  }
  const frame=lane();
  assert.equal(TabRoute.survey(frame,'mine','frontier',dest).state,'conflict');
  assert.equal(TabRoute.survey(frame,'quarry','waypoint',dest).state,'noWaypoint');
  for(const status of ['na','skip','locked']){
    assert.equal(Mission.exit('quarry',{status:{'mission.quarry':status}},[]),null);
  }
  assert.equal(Mission.exit('wood',{},[{route:['wood','red']}]),'red');
  assert.equal(Mission.exit('wood',{},[{route:['wood','tangle']}]),'tangle');
  assert.equal(Mission.exit('hunt',{},[{route:['hunt','cemetery']}]),null);
});
test('Every independent piece of the short caption is required. Walls preserve only the mark.',()=>{
  for(const flag of ['caption','checkpoint','block','overlay']){
    const frame=lane({[flag]:false});
    assert.ok(!TabMap.references(frame).doors?.length,flag);
    assert.ok(!TabRoute.survey(frame,'quarry','frontier','mine').routes.some(r=>r.target==='mine'),flag);
  }
  for(const obstacle of [1,4096]){
    const plan=TabRoute.survey(lane({obstacle}),'quarry','frontier','mine');
    assert.deepEqual(plan.routes,[{target:'mine',state:'marker',arrow:null}]);
    assert.equal(plan.marks.mine,'→');
  }
});
test('A checkpoint leaving the viewport can be replaced by a single recent outline, never its previous direction',()=>{
  const run=(opts={},previous=null,at=10,id='vastiri',goal='frontier')=>
    TabRoute.survey(junction({entry:false,waypoint:false,...opts}),id,goal,null,{previous,at});
  const initial=run({waypoint:true});
  assert.equal(initial.routes[0].arrow,'↑');
  const prior=initial.registration.outline;
  const fork={position:[0,-225],offset:[0,-120],left:false};
  const turn=run(fork,prior,30009);
  assert.equal(turn.routes[0].arrow,'→');
  assert.equal(turn.source,'alignment');
  assert.equal(turn.registration.outline,prior);
  assert.equal(run(fork,turn.registration.outline,30010).state,'noReference');
  assert.equal(run(fork,prior,9).state,'noReference');
  assert.equal(run(fork,prior,15,'jungle').state,'noReference');
  const back=run(fork,prior,15,'vastiri','waypoint');
  assert.equal(back.state,'noWaypoint');
  assert.equal(back.registration,undefined);
  assert.deepEqual(back.routes,[]);
  assert.equal(run({turns:1},prior).state,'unaligned');
  for(const opts of [{...fork,left:true},{barrier:true},{exclude:true}, {unseen:true}]){
    const result=run(opts,prior);
    assert.deepEqual(result.routes,[]);
    assert.equal(result.registration,undefined);
  }
});
