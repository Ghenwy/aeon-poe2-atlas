'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const TabMap=require('../src/tab-map');

function box(size=81){
  const cells=new Uint8Array(size*size);
  return {cells,cols:size,rows:size,step:5};
}
const center={x:200,y:200};
const east={x:330,y:200,id:'tomb'};
const west={x:70,y:200,id:'mausoleum'};
const entry={x:200,y:360,id:'tangle'};
const visit={player:center,doors:[entry,east,west],entry,zone:'cemetery',state:'located'};

test('Two doors, opposite first steps. Campaign order, limit and here survive',()=>{
  const grid=box();
  const result=TabRoute.plan(grid,visit,['mausoleum','tomb']);
  assert.deepEqual(result.map(r=>[r.target,r.arrow]),[['mausoleum','←'],['tomb','→']]);
  assert.equal(TabRoute.plan(grid,visit,['tomb']).length,1);
  const close=TabRoute.plan(grid,{...visit,player:{x:330,y:210}},['tomb']);
  assert.equal(close[0].state,'here');
  assert.equal(close[0].arrow,null);
  assert.deepEqual(TabRoute.plan(grid,visit,[]),[]);
});

test('A wall forces a detour north. A sealed exit or a fog crossing is not a route',()=>{
  const grid=box();
  const wall=x=>{for(let y=20;y<81;y++)grid.cells[y*81+x]=1;};
  wall(43);
  const result=TabRoute.plan(grid,visit,['tomb']);
  assert.equal(result[0].arrow,'↑');
  for(let y=0;y<20;y++)grid.cells[y*81+43]=1;
  assert.deepEqual(TabRoute.plan(grid,visit,['tomb']),[]);
  for(let y=0;y<81;y++)grid.cells[y*81+43]=2;
  assert.deepEqual(TabRoute.plan(grid,visit,['tomb']),[]);
});

test('An unexplored edge can suggest exploration but never implies a hidden tomb',()=>{
  const grid=box(),partial={...visit,doors:[entry]};
  assert.deepEqual(TabRoute.plan(grid,partial,['tomb']),[]);
  for(let x=22;x<=58;x++)grid.cells[20*81+x]=2;
  const [probe]=TabRoute.plan(grid,partial,['tomb','mausoleum']);
  assert.equal(probe.arrow,'↑');
  assert.equal(probe.state,'explore');
  assert.equal(probe.target,null);
  for(let x=0;x<81;x++)grid.cells[30*81+x]=1;
  assert.deepEqual(TabRoute.plan(grid,partial,['tomb']),[]);
});

test('Unknown scene, malformed input or contradictory observations fail closed',()=>{
  assert.equal(TabMap.read({width:5096,height:3160,data:[]}).state,'invalid');
  assert.equal(TabMap.read({width:800,height:450,data:new Uint8Array(800*450*4)}).state,'unsupported');
  for(const state of ['conflict','unsupported','unclear','mismatch']){
    assert.deepEqual(TabRoute.plan(box(),{...visit,state},['tomb']),[]);
  }
  assert.deepEqual(TabRoute.plan(box(),visit,['asinia']),[]);
});

test('Keep the marker without a route if any scale disagrees, abstains or loses it',()=>{
  const north={state:'route',target:'tomb',arrow:'↑'};
  const west={...north,arrow:'←'};
  const uncertain={state:'marker',target:'tomb',arrow:null};
  assert.deepEqual(TabRoute.consensus([[north],[north]],['tomb']),[north]);
  assert.deepEqual(TabRoute.consensus([[north],[north],[west]],['tomb']),[uncertain]);
  assert.deepEqual(TabRoute.consensus([[north],[]],['tomb']),[uncertain]);
  assert.deepEqual(TabRoute.consensus([[{...north,target:null,state:'explore'}],[]],[]),[]);
});

test('Do not declare arrival through a wall, or pass through a closed corner',()=>{
  const grid=box();
  for(let y=0;y<81;y++)grid.cells[y*81+41]=1;
  const nearby={...visit,doors:[entry,{id:'tomb',x:210,y:200}]};
  assert.deepEqual(TabRoute.plan(grid,nearby,['tomb']),[]);
  grid.cells.fill(1);
  for(let k=40;k<=50;k++)grid.cells[k*81+k]=0;
  assert.deepEqual(TabRoute.plan(grid,{...visit,doors:[entry,{id:'tomb',x:250,y:250}]},['tomb']),[]);
});

test('A visible door outside the requested route never gets promoted',()=>{
  const grid=box();
  assert.deepEqual(TabRoute.plan(grid,{...visit,doors:[entry,west]},['tomb']),[]);
  const inside={...visit,zone:'tomb',doors:[{...east,id:'cemetery'}]};
  assert.deepEqual(TabRoute.plan(grid,inside,['asinia']),[]);
  assert.equal(TabRoute.plan(grid,inside,['cemetery'])[0].arrow,'→');
  assert.deepEqual(TabRoute.plan(grid,{...visit,zone:'unknown'},['tomb']),[]);
});

test('Two clear but opposed detours must not yield an arbitrary arrow',()=>{
  const grid=box();
  for(let y=22;y<=58;y++)grid.cells[y*81+43]=1;
  assert.deepEqual(TabRoute.plan(grid,visit,['tomb']),[]);
});

// Artificial bands with small perturbations, no glyphs, screenshots or game assets.
// The X is deliberately offset. The correct answer depends on the corridor.
function drawing({secondX=false,waypoint=true,blocked=false}={}){
  const width=800,height=520,data=new Uint8ClampedArray(width*height*4);
  function paint(x,y,rgb){
    data.set([...rgb,255],4*(y*width+x));
  }
  function ink(x,y,counts,color=[220,220,220]){
    counts.forEach((count,row)=>{
      for(let j=0;j<count;j++)paint(x+j,y+row,color);
    });
  }
  ink(550,35,[100,106,77,64,65,56,60,58,57,59,90,102],[134,86,20]);
  function cross(x,y){
    paint(x,y,[200,82,40]);
    for(const dx of [-2,3])paint(x+dx,y-2,[246,190,30]);
    for(let dx=-2;dx<=2;dx++)paint(x+dx,y-1,[194,86,36]);
  }
  cross(382,244);
  if(secondX)cross(427,233);
  function door(x,y,counts){
    for(let j=-7;j<=7;j++)for(let i=-4;i<=4;i++)paint(x+i,y+j,[210,95,40]);
    ink(x-37,y-13,counts);
  }
  door(260,340,[60,45,51,41,38,53]);
  door(500,244,[72,50,53,50,46,68]);
  ink(277,302,[51,36,36,36,36,46]);
  paint(353,302,[220,220,220]);
  if(waypoint)for(let y=312;y<320;y++)for(let x=310;x<318;x++)paint(x,y,[160,200,249]);
  for(let x=190;x<=620;x++)for(const y of [195,300])paint(x,y,[112,111,155]);
  if(blocked)for(let y=0;y<height;y++)paint(450,y,[112,111,155]);
  return {width,height,data};
}

test('A synthetic TAB field needs a unique player, a paired entry and a traversable first step',()=>{
  const frame=drawing();
  const observation=TabMap.read(frame);
  assert.equal(observation.state,'located');
  assert.deepEqual(observation.player,{x:382,y:244});
  assert.equal(observation.entry.id,'tangle');
  assert.deepEqual(TabRoute.analyze(frame,'cemetery',['tomb']).routes,
    [{state:'route',target:'tomb',arrow:'→'}]);
  assert.equal(TabRoute.analyze(frame,'tomb',['cemetery']).state,'mismatch');
  assert.deepEqual(TabRoute.analyze(drawing({blocked:true}),'cemetery',['tomb']).routes,
    [{state:'marker',target:'tomb',arrow:null}]);
  assert.deepEqual(TabRoute.analyze(drawing({blocked:true}),'cemetery',['tomb']).marks,{tomb:'→'});
  assert.deepEqual(TabRoute.analyze(drawing({blocked:true}),'cemetery',['mausoleum']).marks,{});
  for(const adverse of [{secondX:true},{waypoint:false}]){
    const result=TabRoute.analyze(drawing(adverse),'cemetery',['tomb']);
    assert.equal(result.state,'unclear');
    assert.deepEqual(result.routes,[]);
  }
});

test('Register partial outlines against the entrance, veto a different shape and ignore a different zone',()=>{
  const make=(offset,reverse=false)=>{
    const grid={cells:new Uint8Array(300*260),cols:300,rows:260,step:3};
    // An asymmetric bend. The second view is translated and has more revealed floor.
    for(let i=0;i<110;i++){
      const x=75+i+offset, y=reverse?170-i:40+Math.floor(i*.7);
      grid.cells[x+y*300]=1;
    }
    return [grid,{zone:'cemetery',entry:{x:(120+offset)*3,y:195*3}}];
  };
  const [g,a]=make(0),[shifted,b]=make(15);
  const initial=TabRoute.register(g,a);
  assert.equal(initial.state,'single');
  shifted.cells[100*300+165]=1;
  const aligned=TabRoute.register(shifted,b,initial.outline);
  assert.equal(aligned.state,'aligned');
  assert.equal(aligned.matched,110);
  assert.equal(TabRoute.register(...make(15,true),initial.outline).state,'conflict');
  assert.equal(TabRoute.register(shifted,{...b,zone:'tomb'},initial.outline).state,'single');
  const sparse={...g,cells:new Uint8Array(g.cells.length)};
  assert.equal(TabRoute.register(sparse,a,initial.outline).state,'insufficient');
  // Put the wrong bend inside the field of view of the synthetic 800 × 520 frame.
  const wrong=TabRoute.register(g,{zone:'cemetery',entry:{x:255,y:345}});
  const conflicting=TabRoute.analyze(drawing(),'cemetery',['tomb'],wrong.outline);
  assert.equal(conflicting.state,'unaligned');
  assert.deepEqual(conflicting.routes,[]);
});

test('Calibrate a uniform brightness shift only with two consistent UI colors',()=>{
  function sample(delta,second=delta){
    const frame=drawing(),{width,data}=frame;
    function put(x,y,rgb){
      data.set([...rgb,255],4*(y*width+x));
    }
    for(let x=550;x<720;x++){
      put(x,65,[135,85,22]);
      put(x,67,[98+second-delta,60+second-delta,13+second-delta]);
    }
    for(let i=0;i<data.length;i+=4){
      for(let j=0;j<3;j++)data[i+j]+=delta;
    }
    return frame;
  }
  for(const delta of [-12,-6,0,6,12]){
    const frame=sample(delta);
    const original=frame.data.slice();
    assert.equal(TabRoute.analyze(frame,'cemetery',['tomb']).routes[0]?.arrow,'→');
    assert.ok(original.every((value,i)=>value===frame.data[i]));
  }
  for(const malformed of [sample(-20),sample(16),sample(12,-5)]){
    assert.deepEqual(TabRoute.analyze(malformed,'cemetery',['tomb']).routes,[]);
  }
});

test('Masked door must have a solid base, an intermediate label and exact caption',()=>{
  function overlay({label=true,cover=true,solid=true}={}){
    const frame=drawing(),{data,width}=frame;
    const paint=(x,y,color)=>data.set([...color,255],4*(y*width+x));
    const ink=[220,220,220];
    // Erase the original target and place a partial block underneath a
    // separate high-contrast caption. A lone short block is inconclusive.
    for(let y=220;y<265;y++)data.fill(0,4*(y*width+421),4*(y*width+579));
    if(label)[71,49,54,50,47,67].forEach((n,j)=>{
      for(let x=0;x<n;x++)paint(463+x,221+j,ink);
    });
    if(cover)for(let y=234;y<240;y++)for(let x=449;x<506;x++)paint(x,y,ink);
    if(solid)for(let y=242;y<249;y++)for(let x=495;x<505;x++)paint(x,y,[210,95,40]);
    return frame;
  }
  const route=opts=>TabRoute.analyze(overlay(opts),'cemetery',['tomb']);
  assert.deepEqual(route({}).routes,[{state:'route',target:'tomb',arrow:'→'}]);
  for(const sample of [{label:false},{cover:false},{solid:false}]){
    assert.deepEqual(route(sample).routes,[]);
  }
  const cropped=overlay();
  cropped.data.fill(0,0,4*cropped.width*100);
  assert.equal(TabRoute.analyze(cropped,'cemetery',['tomb']).source,'context');
  assert.equal(TabRoute.analyze(cropped,'tomb',['cemetery']).state,'mismatch');
});
