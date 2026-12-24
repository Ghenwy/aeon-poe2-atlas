'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const OneMap=require('../src/f9');
const TabMap=require('../src/tab-map');
const TabRoute=require('../src/tab-route');

function packet(){
  const data=[960,540];
  for(let n=960*540;n>0;n-=60000)data.push(Math.min(60000,n),n===960*540?4096:1);
  return new Uint16Array(data);
}

test('Consume and erase a single feature packet including on failure',()=>{
  let copy;
  const first=packet();
  const result=OneMap.use(first.buffer,frame=>{
    assert.equal(frame.mask[0],4096);
    assert.equal(frame.mask.at(-1),1);
    copy=frame.mask;
    assert.equal(TabMap.masked(frame,'unsupported').state,'invalid');
    assert.equal(TabMap.masked(frame,'mausoleum').state,'unclear');
    return 'seen';
  });
  assert.equal(result,'seen');
  assert.ok(first.every(n=>n===0)&&copy.every(n=>n===0));
  const other=packet();
  assert.throws(()=>OneMap.use(other.buffer,f=>{copy=f.mask;throw Error('logic');}),/logic/);
  assert.ok(other.every(n=>n===0)&&copy.every(n=>n===0));
});

test('Reject empty, excessive, truncated or malformed masks before use',()=>{
  for(const entry of [[],[960,540,0,1],[960,540,1,1],[2000,540,1,4097],
    [5120,2880,1,1],[320,450,42,1],[...packet(),1,1]]){
    const words=new Uint16Array(entry);
    let used=false;
    assert.throws(()=>OneMap.use(words.buffer,()=>{used=true;}));
    assert.equal(used,false);
    assert.ok(words.every(n=>n===0));
  }
  assert.throws(()=>OneMap.use(new ArrayBuffer(99),()=>{}));
});

test('An excluded rectangle cannot become floor beside an observed wall',()=>{
  const width=960,height=540,mask=new Uint16Array(width*height);
  const player={x:510,y:310};
  for(let y=150;y<380;y++){
    mask[y*width+480]=1;
    mask.fill(4096,y*width+490,y*width+500);
  }
  const grid=TabRoute.terrain({width,height,mask},5,player);
  const ix=Math.floor((495-grid.x0)/5),iy=Math.floor((310-grid.y0)/5);
  assert.equal(grid.cells[iy*grid.cols+ix],3);
});
