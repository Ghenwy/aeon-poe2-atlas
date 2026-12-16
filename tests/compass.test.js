'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');

const center={x:350,y:350};
function grid(){
  return {step:5,cells:new Uint8Array(141*141),cols:141,rows:141};
}
function at(field,pt,player=center){
  const visit={zone:'cemetery',state:'located',doors:[{...pt,id:'tomb'}],player};
  return TabRoute.plan(field,visit,['tomb'])[0];
}

test('A clear field points along the actual vector, including both sides of each 22.5° sector boundary',()=>{
  const field=grid(),errors=[];
  for(let degrees=0;degrees<360;degrees++){
    const radians=degrees*Math.PI/180;
    // At 250 px the rounding error is below 0.2°, away from every boundary.
    const tip={x:350+Math.round(250*Math.cos(radians)),y:350+Math.round(250*Math.sin(radians))};
    const expected='→↘↓↙←↖↑↗'[Math.round(degrees/45)%8];
    const actual=at(field,tip)?.arrow;
    if(actual!==expected)errors.push([degrees,expected,actual]);
  }
  assert.equal(errors.length,0,JSON.stringify(errors.slice(0,6)));
});

test('Detour turns with the corridor under all rotations and reflections',()=>{
  for(const [x,y,bend,arrow] of [[1,0,1,'↓'],[1,0,-1,'↑'],[-1,0,1,'↑'],[-1,0,-1,'↓'],
                                [0,1,1,'←'],[0,1,-1,'→'],[0,-1,1,'→'],[0,-1,-1,'←']]){
    const field=grid();
    for(let i=-70;i<=25;i++){
      const col=70+3*x-i*y*bend,row=70+3*y+i*x*bend;
      field.cells[row*141+col]=1;
    }
    const tip={x:350+140*x,y:350+140*y};
    assert.equal(at(field,tip)?.arrow,arrow);
  }
});

test('Short bends still have an open initial step, symmetric detours have none',()=>{
  const field=grid();
  field.cells.fill(1);
  // A 15 px straight section followed by a right turn.
  for(let row=66;row<=71;row++)for(let col=69;col<=71;col++)field.cells[row*141+col]=0;
  for(let row=65;row<=67;row++)for(let col=69;col<=110;col++)field.cells[row*141+col]=0;
  assert.equal(at(field,{x:540,y:330})?.arrow,'↑');
  const fork=grid();
  for(let y=42;y<=98;y++)fork.cells[y*141+73]=1;
  assert.equal(at(fork,{x:600,y:350}),undefined);
});

test('A sightline past an obstacle never wins when the displayed sector would hit that obstacle',()=>{
  const field=grid();
  field.cells[70*141+74]=1;
  // The actual straight line goes past the wall but the east sector hits it.
  assert.notEqual(at(field,{x:590,y:260})?.arrow,'→');
  const sealed=grid();
  for(let y=0;y<141;y++)sealed.cells[y*141+72]=2;
  assert.equal(at(sealed,{x:480,y:350}),undefined);
});

test('A shifted TAB projection cannot change the path grid relative to the cross',()=>{
  const answers=[];
  for(const [x,y] of [[0,0],[1,1],[2,4],[3,0],[7,9],[-8,-5]]){
    const width=840,height=520,data=new Uint8ClampedArray(width*height*4);
    const player={x:420+x,y:260+y};
    for(let n=-70;n<90;n++){
      const i=4*((player.y+n)*width+player.x+Math.round(n/3)+38);
      data.set([111,112,154,255],i);
    }
    const grid=TabRoute.terrain({width,height,data},5,player);
    const col=Math.floor((player.x-(grid.x0||0))/5);
    const row=Math.floor((player.y-(grid.y0||0))/5);
    const neighborhood=[];
    for(let v=row-14;v<=row+14;v++){
      const i=v*grid.cols+col;
      neighborhood.push(grid.cells.slice(i-16,i+16).join(''));
    }
    answers.push(neighborhood.join('/'));
  }
  assert.equal(new Set(answers).size,1);
});

test('Near an entrance the first step never has to go past it to qualify',()=>{
  // Independent oracle from the slopes of the sector boundaries.
  function expected(dx,dy){
    if(Math.abs(dy)<Math.abs(dx)*(Math.SQRT2-1))return dx>0?'→':'←';
    if(Math.abs(dx)<Math.abs(dy)*(Math.SQRT2-1))return dy>0?'↓':'↑';
    if(dy>0)return dx>0?'↘':'↙';
    return dx>0?'↗':'↖';
  }
  for(const step of [3,4,5,6]){
    const field={step,cells:new Uint8Array(91*91),cols:91,rows:91};
    const mid=45*step+Math.floor(step/2),player={x:mid,y:mid};
    for(const radius of [21,25,30,36,42,50,80,120]){
      for(let d=0;d<360;d++){
        const angle=d*Math.PI/180;
        const tip={x:mid+Math.round(radius*Math.cos(angle)),y:mid+Math.round(radius*Math.sin(angle))};
        assert.equal(at(field,tip,player)?.arrow,expected(tip.x-mid,tip.y-mid),JSON.stringify({d,radius,step}));
      }
    }
  }
});

test('Do not wrap points outside the grid onto a different row or explore without an entry',()=>{
  const field=grid();
  for(const x of [-1,705])assert.equal(at(field,{x,y:350}),undefined);
  for(const x of [-1,705])assert.equal(at(field,{x:450,y:350},{x,y:350}),undefined);
  const zone={state:'located',zone:'cemetery',doors:[],player:center};
  field.cells.fill(2,40*141,41*141);
  for(const entry of [undefined,{x:-5,y:560},center]){
    assert.deepEqual(TabRoute.plan(field,{...zone,entry},['tomb']),[]);
  }
});
