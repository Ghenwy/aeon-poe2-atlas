'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const Trail=require('../src/tab-trail');
const TabMap=require('../src/tab-map');
const junction=require('./e2e/junction_case');
const survey=require('./e2e/survey_case');

const step=opts=>TabRoute.survey(junction({entry:false,...opts}),'halani','frontier').routes[0];

test('A single observed bend previews the turn into the only open arm, including mirrors and rotations',()=>{
  for(let turns=0;turns<4;turns++){
    for(const left of [true,false]){
      const leg=step({turns,left,right:!left});
      assert.equal(leg.arrow,'↑→↓←'[turns]);
      assert.deepEqual(leg.bends,[(left?'↖↗↘↙':'↗↘↙↖')[turns],(left?'←↑→↓':'→↓←↑')[turns]]);
    }
    const shared=step({turns});
    assert.equal(shared.branches,2);
    assert.equal(shared.bends,undefined);
    assert.equal(shared.after,undefined);
  }
});

test('Do not preview through an exclusion or past a decision; no extra arrow on a straight path',()=>{
  for(const barrier of [1,4096]){
    const f=junction({entry:false,left:false});
    // A disconnected end beyond the corner cannot be reached.
    for(let y=190;y<=260;y++)f.mask.fill(barrier,y*f.width+790,y*f.width+796);
    assert.deepEqual(TabRoute.survey(f,'halani','frontier').routes,[]);
  }
  assert.equal(step({early:true,position:[0,115]}).bends,undefined);
  assert.equal(step({position:[0,-225]}),undefined);
});

test('A late split keeps the observed first turn, suppresses the rest, and cannot overrule the first leg',()=>{
  const path=side=>Array.from({length:72},(_,k)=>{
    const s=k*4;
    return {s,x:Math.min(90,Math.max(0,s-80)),y:-Math.min(80,s)+side*Math.max(0,s-170)};
  });
  const a=path(-1),b=path(1);
  const routes=[a,a,a,a];
  assert.deepEqual(Trail.preview({arrow:'↑'},routes,4),['→','↑']);
  assert.deepEqual(Trail.preview({arrow:'↑'},[a,a,a,b],4),['→']);
  assert.deepEqual(Trail.preview({arrow:'↑'},[a,a,a,b.slice(0,7)],4),[]);
  assert.deepEqual(Trail.preview({arrow:'↑'},routes,8),[]);
  assert.deepEqual(Trail.preview({arrow:'↖'},routes,4),[]);
  assert.deepEqual(Trail.preview({arrow:'↑',after:'←'},routes,4),[]);
});

test('Preview ends after three future turns, at the range limit or before reversing',()=>{
  function run(segments){
    const path=[{x:0,y:0,s:0}];
    for(const [dx,dy,length] of segments){
      for(let j=0;j<length;j+=4){
        const {x,y,s}=path.at(-1);
        path.push({x:x+dx*4,y:y+dy*4,s:s+4});
      }
    }
    return Trail.preview({arrow:'↑'},Array(4).fill(path),4);
  }
  const up=[0,-1,60],right=[1,0,60];
  assert.deepEqual(run([up,right,up,right,up]),['→','↑','→']);
  assert.deepEqual(run([[0,-1,360],right]),[]);
  assert.deepEqual(run([up,[0,1,100],right]),[]);
});

test('A damaged label still needs five matching rows, both ends and a measured icon',()=>{
  for(const type of ['waypoint','checkpoint']){
    const waypoint=type==='waypoint';
    const f=survey({waypoint,control:!waypoint});
    const {mask,width:w}=f;
    const i=waypoint?257*w+518:120*w+213;
    mask[i+4]&=~128;
    mask[i+6]&=~128;
    assert.equal(TabMap.references(f).state,'located');
    mask[i+9]&=~128;
    assert.equal(TabMap.references(f).state,'noReference');
    mask[i+9]|=128;
    mask[i]&=~128;
    assert.equal(TabMap.references(f).state,'noReference');
    mask[i]|=128;
    for(let j=0;j<mask.length;j++)mask[j]&=~256;
    assert.equal(TabMap.references(f).state,'noReference');
  }
});

test('The two upper tips may be missing only when the waist, fork, gap and tails agree',()=>{
  const f=survey({missing:true}),{mask,width:w}=f;
  const i=270*w+480;
  for(let x=-2;x<=2;x++)mask[i-w+x]|=32;
  for(const d of [-1,0,1,w,w+2,2*w+2])mask[i+d]|=4;
  for(const d of [2,w-2,w-1,2*w-1,3*w-2,3*w+3])mask[i+d]|=32;
  mask[i+2*w-3]|=8;
  mask[i+2*w+4]|=16;
  assert.deepEqual(TabMap.references(f).player,{x:480,y:270});
  for(const d of [-1,-w,0,w+2,2*w-1,2*w-3,3*w+3]){
    const old=mask[i+d];
    mask[i+d]=0;
    assert.equal(TabMap.references(f).state,'noCross');
    mask[i+d]=old;
  }
  mask[i+2*w]=4096;
  assert.equal(TabMap.references(f).state,'noCross');
});
