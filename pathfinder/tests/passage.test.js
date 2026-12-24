'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const TabMap=require('../src/tab-map');

// An abstract interior with two walls, a fog frontier, an orange
// entrance and a text band. There is deliberately no waypoint.
function room({sector=0,offset=0,radius=98,half=26,wall=false,noEntry=false,
  missingSide=false,closed=false,noEdge=false,wrong=false,partial=false}={}){
  const width=960,height=540,mask=new Uint16Array(width*height);
  const x=480+offset,y=270-offset;
  function paint(u,v,value){mask[v*width+u]|=value;}
  const cos=Math.cos(Math.PI*sector/4),sin=Math.sin(Math.PI*sector/4);
  const entrance={x:Math.round(x-147*cos),y:Math.round(y-147*sin)};
  if(!noEntry){
    const band=[87,56,77,56,48,77];
    if(partial)band[0]=42;
    if(wrong)band[3]=16;
    band.forEach((n,j)=>{
      for(let d=0;d<n;d++)paint(entrance.x-44+d,entrance.y+j-13,128);
    });
    for(let d=-7;d<=7;d++)for(let u=-4;u<=4;u++)paint(entrance.x+u,entrance.y+d,64);
  }
  paint(x,y,4);
  paint(x-2,y-2,8);
  paint(x+3,y-2,16);
  for(let d=-2;d<=2;d++)paint(x+d,y-1,32);
  for(let u=-186;u<=186;u++)for(let v=-186;v<=186;v++){
    const a=cos*u+sin*v,b=cos*v-sin*u;
    const inside=Math.abs(b)<=half;
    if(a>=-154&&a<=radius+1&&Math.abs(Math.abs(b)-half)<1.9&&(!missingSide||b>0))paint(x+u,y+v,1);
    if(inside&&Math.abs(a-radius)<2&&!noEdge&&(!closed||Math.abs(b)<6))paint(x+u,y+v,2);
    if(wall&&inside&&Math.abs(a-22)<2)paint(x+u,y+v,1);
  }
  return {width,height,mask};
}

test('Asinia pending actively explores a bounded passage in all eight screen directions',()=>{
  let checked=0;
  for(const [sector,arrow] of [...'→↘↓↙←↖↑↗'].entries()){
    for(const offset of [-9,0,13]){
      const frame=room({sector,offset});
      const obs=TabMap.masked(frame,'tomb');
      assert.ok(obs.entry&&!obs.anchors.length);
      const plan=TabRoute.analyze(frame,'tomb',['asinia']);
      assert.deepEqual(plan.routes,[{target:'passage',state:'probe',arrow,short:false}],sector+' '+offset);
      assert.equal(plan.registration,undefined);
      assert.equal(plan.source,'passage');
      checked++;
    }
  }
  assert.equal(checked,24);
});

test('No first step through a wall or for missing landmarks, uncertain flanks, return requests or wrong zones',()=>{
  for(const fault of ['wall','noEntry','missingSide','closed','noEdge','wrong','partial']){
    assert.deepEqual(TabRoute.analyze(room({[fault]:true}),'tomb',['asinia']).routes,[],fault);
  }
  for(const [zone,targets] of [['tomb',[]],['tomb',['cemetery']],['tomb',['draven']],
    ['cemetery',['asinia']],['unknown',['asinia']]]){
    assert.deepEqual(TabRoute.analyze(room(),zone,targets).routes,[]);
  }
});

test('One vetoing grid defeats the entire first leg, even with three matching paths',()=>{
  const player={x:480,y:270},target={x:558,y:270};
  const frame=room(),block=room({wall:true});
  const grids=[3,4,5,6].map(step=>TabRoute.terrain(frame,step,player));
  assert.deepEqual(TabRoute.sharedLeg(grids,player,target),{arrow:'→',short:false});
  for(let i=0;i<4;i++){
    const veto=[...grids];
    veto[i]=TabRoute.terrain(block,3+i,player);
    assert.equal(TabRoute.sharedLeg(veto,player,target),null);
  }
});

test('A partial observation cannot register a new room, mark a reward or inherit an old goal',()=>{
  const frame=room({sector:6});
  const obs=TabMap.masked(frame,'tomb');
  assert.equal(obs.entry.id,'cemetery');
  const stale={zone:'tomb',points:new Int16Array(480)};
  const plan=TabRoute.analyze(frame,'tomb',['asinia'],stale);
  assert.equal(plan.routes[0].target,'passage');
  assert.equal(plan.routes[0].arrow,'↑');
  assert.equal(plan.registration,undefined);
  assert.deepEqual(Object.keys(plan).sort(),['routes','source','state']);
  assert.deepEqual(TabRoute.analyze(frame,'tomb',['cemetery'],stale).routes,[]);
});
