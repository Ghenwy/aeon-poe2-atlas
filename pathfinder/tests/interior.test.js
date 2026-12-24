'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const TabMap=require('../src/tab-map');

// Original abstract picture. No fonts, screenshots or saved observations.
function interior({withDoor=true,portal=true,blue=true,weak=false,double=false,extra=false}={}){
  const width=1000,height=700,data=new Uint8ClampedArray(width*height*4);
  const paint=(x,y,rgb)=>data.set([...rgb,255],4*(y*width+x));
  function ink(x,y,counts){
    counts.forEach((count,row)=>{
      for(let j=0;j<count;j++)paint(x+j,y+row,[226,226,226]);
    });
  }
  function label(x,y){
    ink(x-71,y-13,[86,56,77,56,48,77]);
    paint(x+70,y-13,[216,216,216]);
  }
  function swirl(x,y){
    label(x,y);
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      if(i*i+j*j<=25)paint(x+i,y+j,i<0?[246,64,5]:[241,179,34]);
    }
  }
  if(withDoor){
    for(let j=-7;j<=7;j++)for(let i=-4;i<=4;i++)paint(665+i,150+j,[210,95,40]);
    label(665,150);
  }
  if(portal)swirl(336,375);
  if(extra)swirl(336,275);
  ink(565,190,[51,35,36,37,36,46]);
  paint(641,190,[220,220,220]);
  if(blue)for(let y=198;y<207;y++)for(let x=598;x<602;x++)paint(x,y,[158,200,248]);
  function cross(x,y){
    paint(x,y,[200,82,40]);
    for(const dx of [-2,3])paint(x+dx,y-2,[246,190,30]);
    for(let dx=-2;dx<=2;dx++)paint(x+dx,y-1,[194,86,36]);
  }
  cross(623,375);
  if(double)cross(450,340);
  const wall=weak?[112,111,155]:[136,137,186];
  for(let x=280;x<=730;x++)for(const y of [100,440])paint(x,y,wall);
  for(let y=100;y<=440;y++)for(const x of [280,730])paint(x,y,wall);
  for(let x=300;x<=650;x++)paint(x,310,wall);
  return {width,height,data};
}

test('A cropped interior separates the entrance, the portal and an off-center cross',()=>{
  const obs=TabMap.read(interior());
  assert.equal(obs.state,'located');
  assert.equal(obs.zone,null);
  assert.deepEqual(obs.player,{x:623,y:375});
  assert.equal(obs.entry.id,'cemetery');
  assert.equal(obs.entry.x,665);
  assert.deepEqual(obs.doors.find(d=>d.id==='portal'),{id:'portal',x:336,y:375});
  for(const weak of [true,false]){
    const frame=interior({weak});
    const result=TabRoute.analyze(frame,'mausoleum',['cemetery']);
    assert.equal(result.source,'context');
    assert.deepEqual(result.routes[0],{state:'route',target:'portal',arrow:'←'});
    assert.deepEqual(TabRoute.analyze(frame,'cemetery',['tomb']).routes,[]);
    assert.deepEqual(TabRoute.analyze(frame,'mausoleum',[]).routes,[]);
  }
});

test('A portal alone, a label alone or competing markers cannot select the zone',()=>{
  for(const opts of [{withDoor:false},{blue:false},{double:true},{extra:true}]){
    const sample=interior(opts);
    assert.deepEqual(TabRoute.analyze(sample,'mausoleum',['cemetery']).routes,[]);
  }
  const obs=TabMap.read(interior({portal:false}));
  assert.deepEqual(obs.doors.map(d=>d.id),['cemetery']);
});
