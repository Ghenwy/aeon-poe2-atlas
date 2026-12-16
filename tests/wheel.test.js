'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabWheel=require('../src/tab-wheel');
const TabRoute=require('../src/tab-route');

// Isometric projections of original test shapes. The room is defined by
// two ellipses and four gates, independently of the recognition routine.
function draw({r=63,dx=0,dy=0,blocked=[],gap=0,pillars=false,second=false,offset=0}={}){
  const step=3,cols=300,rows=190,cells=new Uint8Array(cols*rows);
  const x=287+dx,y=254+dy;
  for(const cx of second?[x,x+312]:[x]){
    for(let i=0;i<cells.length;i++){
      const u=(i%cols+.5)*step-cx,v=((Math.floor(i/cols)+.5)*step-y)/.8;
      const d=Math.hypot(u,v),theta=(Math.atan2(v,u)*180/Math.PI+360)%360;
      const quadrant=Math.floor(theta/90);
      if(!pillars&&Math.abs(d-r*.22)<2.3)cells[i]=1;
      if(pillars&&Math.abs(d-r*.5)<4&&Math.abs(theta%90-45)>23)cells[i]=1;
      const opening=Math.abs(theta%90-45)<11;
      if(Math.abs(d-r-offset*Math.sin(theta*Math.PI/45))<2.6&&
          (!opening||blocked.includes(quadrant)))cells[i]=1;
      if(gap>0&&u>r*(1-gap))cells[i]=2;
    }
  }
  return {grid:{cells,step,cols,rows},x,y};
}

test('A ring with visible diagonal gates survives scale, offset and small contour changes',()=>{
  let found=0;
  for(const r of [51,60,69,78]){
    for(const [dx,dy] of [[0,0],[1,1],[2,1],[-29,17],[16,-42],[67,52]]){
      const {grid,x,y}=draw({r,dx,dy,offset:2});
      const wheel=TabWheel.locate(grid);
      assert.ok(wheel,JSON.stringify({r,dx,dy}));
      assert.ok(Math.hypot(wheel.x-x,wheel.y-y)<4);
      assert.ok(Math.abs(wheel.radius-r)<=7);
      assert.equal(wheel.ports.filter(p=>p.open).length,4);
      found++;
    }
  }
  assert.equal(found,24);
});

test('Do not pick a four-pillar look-alike, incomplete arcs, two blocked gates or rival wheels',()=>{
  for(const opts of [{pillars:true},{gap:.45},{blocked:[0,1]},{second:true}]){
    assert.equal(TabWheel.locate(draw(opts).grid),null,JSON.stringify(opts));
  }
});

test('Entry determines only a trial gate. Reject a closed exit, an axial tie and a stale wheel',()=>{
  for(const [dx,dy] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
    const {grid,x,y}=draw();
    const wheel=TabWheel.locate(grid);
    const entry={x:x-dx*190,y:y-dy*160};
    const player={x:x+34,y};
    const gate=TabWheel.exit(wheel,player,entry);
    assert.ok(gate&&Math.sign(gate.x-x)===dx&&Math.sign(gate.y-y)===dy);
    const closed=TabWheel.locate(draw({blocked:[wheel.ports.indexOf(gate)]}).grid);
    assert.ok(closed);
    assert.equal(TabWheel.exit(closed,player,entry),null);
    assert.equal(TabWheel.exit(wheel,player,{x,y:y+180}),null);
    assert.equal(TabWheel.exit(wheel,{x:x+250,y},entry),null);
    assert.equal(TabWheel.exit(wheel,player,player),null);
  }
});

test('An isolated speck between two open stretches must not create an exterior shortcut',()=>{
  const width=1200,height=800,data=new Uint8ClampedArray(width*height*4);
  const stroke=(x,y)=>data.set([111,112,154,255],4*(y*width+x));
  for(let x=290;x<910;x++)if(x<=475||x>=725){
    stroke(x,352);stroke(x,448);
  }
  for(let x=590;x<610;x++)stroke(x,430);
  const player={x:390,y:400},door={id:'tomb',x:810,y:400};
  for(const step of [3,4,5,6]){
    const grid=TabRoute.terrain({width,height,data},step,player);
    const rows=TabRoute.plan(grid,{zone:'cemetery',state:'located',doors:[door],player},['tomb']);
    assert.deepEqual(rows,[]);
    const mid=Math.floor((400-grid.y0)/step)*grid.cols+Math.floor((600-grid.x0)/step);
    assert.equal(grid.cells[mid],3);
  }
});
