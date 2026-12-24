'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const data=require('../src/tab-pattern-data');
const patterns=require('../src/tab-pattern');
const route=require('../src/tab-route');
const trail=require('../src/tab-trail');
const junction=require('./e2e/junction_case');

test('All 331 statistics correspond to the pinned inventory in order, counted once',()=>{
  const rows=fs.readFileSync(require.resolve('../docs/act-decoder-audit.csv'),'utf8').trim().split(/\r?\n/).slice(1);
  assert.equal(rows.length,331);
  assert.equal(data.length,rows.length);
  const seen=new Set();
  for(const [index,line] of rows.entries()){
    const [area,sheet,parent,,,border,,hash]=line.split(',');
    const row=data[index];
    assert.deepEqual(row.slice(0,5),[area,sheet,parent,border,Number(seen.has(hash))]);
    seen.add(hash);
    for(const histogram of row.slice(12)){
      assert.equal(histogram.length,8);
      assert.ok(histogram.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
      const total=histogram.reduce((a,b)=>a+b);
      assert.ok(total===0||Math.abs(100-total)<=4);
    }
  }
  assert.equal(seen.size,330);
  assert.deepEqual(patterns.stats,{total:331,unmapped:39,duplicate:1,context:201,shapes:90,points:48,zones:57,comparable:41});
});

test('Shape matching transforms the point with the layout and keeps ambiguity, omissions and historical acts out',()=>{
  function template(name,id,transform=i=>i){
    const row=data.find(d=>d[0]===name&&d[1]===id);
    function rotate(values){
      const out=[];
      values.forEach((v,i)=>{out[transform(i)]=v;});
      return out;
    }
    return {full:rotate(row[12]),inner:rotate(row[13])};
  }
  for(const s of [-1,1])for(let t=0;t<8;t+=2){
    const project=i=>(t+s*i+8)%8;
    const trial=template('g2_10_2','1',project);
    assert.deepEqual(patterns.match('mine',trial),{matched:1,axis:project(1)});
    for(const zone of ['town','arastas','ngakanu','p1_3','unknown','__proto__']){
      assert.equal(patterns.match(zone,trial),null);
    }
  }
  assert.equal(patterns.match('cemetery',template('g1_7','2')).axis,null);
  assert.equal(patterns.match('mine',{full:Array(8).fill(12.5),inner:Array(8).fill(12.5)}),null);
  const blank={cells:new Uint8Array(10000),cols:100,step:3};
  assert.equal(patterns.describe(blank,{x:20,y:60}),null);
});

function fork(n,offset=20){
  const f=junction({entry:false,position:[offset,-225],turns:1});
  const put=(u,v,b)=>{f.mask[u+v*f.width]|=b;};
  for(const x of [424,870].slice(0,n)){
    const y=270;
    [56,40,45,37,35,49].forEach((count,j)=>{
      for(let i=0;i<count-1;i++)put(x-46+i,y+j,128);
      put(x+46,y+j,128);
    });
    for(let j=16;j<24;j++)for(let i=-1;i<=1;i++)put(x+i,y+j,256);
  }
  return f;
}

test('Mine consensus changes a nearer reverse branch, only with two controls and a walkable alternative',()=>{
  const go=(f,zone='mine')=>route.survey(f,zone,'frontier');
  const f=fork(2),r=go(f);
  assert.equal(r.routes[0].arrow,'↑');
  assert.equal(r.evidence.ranked,true);
  assert.equal(go(f,'quarry').routes[0].arrow,'↓');
  assert.equal(go(fork(1)).routes[0].arrow,'↓');
  assert.equal(go(fork(1,0)).routes.length,0);
  assert.equal(go(fork(2,0)).routes[0].arrow,'↑');
  assert.equal(r.routes[0].target,'junction');
  for(const flag of [1,4096]){
    const blocked=fork(2);
    const i=435*blocked.width+720;
    blocked.mask.fill(flag,i-35,i+36);
    assert.notEqual(go(blocked).routes[0]?.arrow,'↑');
  }
  for(let i=0;i<f.mask.length;i++)f.mask[i]&=~2;
  assert.deepEqual(go(f).routes,[]);
});

test('A measured previous arm steers away from it only on a fresh matched drawing, in all orientations',()=>{
  for(let turns=0;turns<4;turns++)for(const side of [-1,1]){
    const offset=[[0,-100],[0,0],[0,100],[0,0]][turns];
    const go=(x,previous,at=50,goal='frontier',zone='halani')=>route.survey(
      junction({entry:false,turns,position:[x,-225],offset}),zone,goal,null,{previous,at});
    const prior=go(side*92).registration.outline;
    assert.equal(go(0).routes.length,0);
    const current=go(0,prior,51);
    assert.equal(current.routes[0].arrow,(side<0?'→↓←↑':'←↑→↓')[turns]);
    assert.equal(current.evidence.avoided,true);
    assert.deepEqual(go(0,prior,51,'waypoint').routes,go(0,null,51,'waypoint').routes);
    for(const t of [49,30050])assert.equal(go(0,prior,t).routes.length,0);
    assert.equal(go(0,prior,51,'frontier','wood').routes.length,0);
  }
});

test('A later blocked segment shortens the forecast without splicing unrelated start points',()=>{
  const points=Array.from({length:61},(_,i)=>({x:Math.min(i*4,80),y:-Math.min(80,Math.max(0,i*4-80)),
    s:i*4}));
  const paths=Array(4).fill(points);
  for(const p of points)if(p.s>160)p.x+=p.s-160;
  assert.deepEqual(trail.fit('→',['↑','→'],paths,()=>true),['↑','→']);
  assert.deepEqual(trail.fit('→',['↑','→'],paths,(a,b)=>a.y===0||b.x===a.x),['↑']);
  assert.deepEqual(trail.fit('→',['↑'],paths,(a,b)=>b.y===0),[]);
  assert.deepEqual(trail.fit('→',['↑'],paths,()=>false),[]);
});
