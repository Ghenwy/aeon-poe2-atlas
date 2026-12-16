'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabAlign=require('../src/tab-align');
const TabRoute=require('../src/tab-route');

// Asymmetric rooms and detached corners. No fonts, screenshots or game files.
function layout({copies=[0],shift=0,dy=0,scale=1,mirror=false,fresh=false}={}){
  const cols=750,rows=350,cells=new Uint8Array(cols*rows);
  const x0=2,y0=1;
  for(const copy of copies){
    const block=(x,y,w,h)=>{
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        if(j>0&&j<h-1&&i>0&&i<w-1)continue;
        const u=Math.round((mirror?164-x-i:x+i)*scale)+shift+copy+156;
        const v=Math.round((y+j)*scale)+dy+80;
        if(u>=0&&u<cols&&v>=0&&v<rows)cells[v*cols+u]=1;
      }
    };
    block(2,7,43,35);block(60,0,9,24);block(75,6,46,15);
    block(148,35,15,85);block(26,73,43,30);block(61,62,70,19);
    block(5,97,8,50);block(0,128,25,12);block(84,123,28,40);
    if(fresh)block(119,134,36,65);
  }
  return {cols,rows,step:3,cells,x0,y0};
}
const anchor={zone:'cemetery',entry:{x:600,y:255}};
const original=TabRoute.register(layout(),anchor).outline;

test('Recover a panned entrance with new rooms and no direct landmark',()=>{
  const saved=original.points.slice();
  for(const [shift,dy] of [[0,0],[44,12],[221,-29],[93,66],[-64,25]]){
    const grid=layout({shift,dy,fresh:true});
    const result=TabAlign.locate(grid,original);
    assert.ok(result,`shift ${shift},${dy}`);
    assert.ok(Math.abs(result.x-anchor.entry.x-shift*3)<=2);
    assert.ok(Math.abs(result.y-anchor.entry.y-dy*3)<=2);
    assert.ok(result.matched>=145&&result.matched>result.alternate);
    assert.equal(TabRoute.register(grid,{...anchor,entry:result},original).state,'aligned');
  }
  assert.deepEqual(original.points,saved);
});

test('Veto a repeated plan, reflected rooms, a zoom, empty and sparse outlines',()=>{
  assert.equal(TabAlign.locate(layout({copies:[0,253]}),original),null);
  assert.equal(TabAlign.locate(layout({mirror:true}),original),null);
  assert.equal(TabAlign.locate(layout({scale:1.28}),original),null);
  assert.equal(TabAlign.locate(layout({copies:[]}),original),null);
  assert.equal(TabAlign.locate(layout(),null),null);
  assert.equal(TabAlign.locate(layout(),{points:original.points.slice(0,178)}),null);
  assert.equal(TabAlign.locate(layout(),{points:new Int16Array(9800)}),null);
  const crowded=layout();
  crowded.cells.fill(1);
  assert.equal(TabAlign.locate(crowded,original),null);
});
