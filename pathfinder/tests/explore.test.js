'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabExplore=require('../src/tab-explore');
const surveyCase=require('./e2e/survey_case');

// Draw with characters. # wall, ~ blue line, space unknown, . floor, @ character.
function sketch(rows,scale=4,step=3){
  const cols=rows[0].length*scale,cells=new Uint8Array(cols*rows.length*scale);
  let player;
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(c==='@')player={x:(x*scale+1)*step+1,y:(y*scale+1)*step+1};
    for(let v=0;v<scale;v++){
      cells.fill('.@'.includes(c)?0:c==='#'?1:c==='~'?2:3,(y*scale+v)*cols+x*scale,(y*scale+v)*cols+(x+1)*scale);
    }
  }));
  const grid={cells,cols,rows:rows.length*scale,step,x0:0,y0:0};
  const start=Math.floor(player.y/step)*cols+Math.floor(player.x/step);
  return {grid,player,start,cost:TabExplore.field(grid,start)};
}
const look=(rows,goal)=>{
  const {grid,cost}=sketch(rows);
  return TabExplore.explore(grid,cost,goal&&{x:goal[0]*12+6,y:goal[1]*12+6});
};

test('A wide blue line in open ground is a way out. The former limit was 155 px',()=>{
  const wide=['#'.repeat(40),...Array(8).fill('#'+'.'.repeat(38)+'#'),
    '#'+'.'.repeat(19)+'@'+'.'.repeat(18)+'#',...Array(4).fill('#'+'.'.repeat(38)+'#'),'#'+'~'.repeat(38)+'#'];
  assert.equal(look(wide).arrow,'↓');
});

test('Leave the walked ground behind instead of returning to its nearest edge',()=>{
  // The character came from the left. That side also kept an unexplored edge.
  const rows=['###############################',
    '~.............................#',
    '~.........................@...~',
    '~.............................#',
    '###############################'];
  assert.equal(look(rows).arrow,'→');
});

test('A hole left between two walks does not compete with an open edge',()=>{
  const rows=['##############################',
    '#...........~~~..............#',
    '#...........~ ~..@...........#',
    '#...........~~~..............#',
    '#............................~',
    '##############################'];
  const {grid,cost}=sketch(rows);
  const [first,...rest]=TabExplore.choose(grid,cost);
  assert.equal(first.closed,false);
  assert.ok(rest.some(o=>o.closed));
  assert.match(look(rows).arrow,/[→↘]/);
});

test('In open ground the arrow goes ahead, not to the first point of the edge',()=>{
  // The edge surrounds the character at the same distance on three sides.
  const rows=['######~~~~~~~~~~~~~',
    ...Array(4).fill('#.................~'),
    '#............@....~',
    ...Array(4).fill('#.................~'),
    '######~~~~~~~~~~~~~'];
  assert.equal(look(rows).arrow,'→');
  // With a known goal it aims at the part of the same edge closest to it.
  assert.match(look(rows,[13,-60]).arrow,/[↑↗]/);
});

test('A gap in the blue line does not turn the way ahead into a closed one',()=>{
  // Walked ground seems to continue beyond the line. The far left is a retreat.
  const rows=['####################',
    '~..............~....',
    '~...........@.......',
    '~..............~....',
    '####################'];
  const {grid,cost}=sketch(rows);
  assert.ok(TabExplore.choose(grid,cost).every(o=>!o.closed));
  assert.match(look(rows).arrow,/[→↗↘]/);
});

test('The arrow follows the corridor around a wall and announces the next turns',()=>{
  const rows=['####################',
    '#@.................#',
    '#..................#',
    '################...#',
    '               #...#',
    '               #...#',
    '               #...#',
    '               #~~~#'];
  const leg=look(rows);
  assert.equal(leg.arrow,'→');
  assert.equal(leg.bends.at(-1),'↓');
  assert.ok(!leg.bends.includes('↑')&&!leg.bends.includes('←'));
});

test('Pressing again on the way keeps the same edge until it is reached',()=>{
  // Two far edges at a similar distance, on opposite ends of a corridor.
  const row=x=>'~'+'.'.repeat(x)+'@'+'.'.repeat(57-x)+'~';
  const wall='#'.repeat(60),floor='~'+'.'.repeat(58)+'~';
  const first=look([wall,floor,row(31),floor,wall]).arrow;
  assert.equal(first,'→');
  for(let x=32;x<56;x+=3)assert.equal(look([wall,floor,row(x),floor,wall]).arrow,first,String(x));
});

test('A known goal decides between edges, also when it is out of view',()=>{
  const rows=['##########~~~~##########',
    '~......................~',
    '~..........@...........~',
    '~......................~',
    '##########~~~~##########'];
  assert.equal(look(rows,[-40,2]).arrow,'←');
  assert.equal(look(rows,[70,2]).arrow,'→');
  assert.match(look(rows,[12,60]).arrow,/[↓↘↙]/);
});

test('No blue line or no floor under the character means no arrow',()=>{
  assert.equal(look(['#####','#.@.#','#####']),null);
  const {grid}=sketch(['#####','#.@.#','#~~~#']);
  assert.equal(TabExplore.explore(grid,TabExplore.field(grid,0)),null);
});

test('One reading needs the cross only. A wanted mark in view becomes a route',()=>{
  // Until v6.5 a map without a caption gave no answer at all.
  const bare=TabExplore.read(surveyCase({control:false,waypoint:false}));
  assert.equal(bare.state,'explore');
  assert.equal(bare.routes[0].target,'edge');
  assert.equal(bare.routes[0].arrow,'→');
  assert.equal(bare.source,'cross');
  const back=TabExplore.read(surveyCase({sector:2}),['waypoint']);
  assert.equal(back.state,'route');
  assert.equal(back.routes[0].target,'waypoint');
  assert.equal(back.routes[0].arrow,'↓');
  // Not asked for: the same mark never becomes a destination by itself.
  assert.equal(TabExplore.read(surveyCase({sector:2})).state,'explore');
  assert.equal(TabExplore.read({mask:new Uint16Array(4),width:2,height:2}).state,'invalid');
});

test('A mark a few steps away is not reached while a wall stands in between',()=>{
  const near=wall=>{
    const frame=surveyCase({control:false,waypoint:18});
    // From the upper wall down past the character. The way around is below.
    if(wall)for(let y=212;y<300;y++)for(let x=488;x<491;x++)frame.mask[y*frame.width+x]|=1;
    return TabExplore.read(frame,['waypoint']);
  };
  assert.equal(near(false).state,'here');
  const around=near(true);
  assert.equal(around.state,'route');
  assert.equal(around.routes[0].arrow,'↓');
});

test('Without a visible cross the middle of the map stands in and the reading says so',()=>{
  const centred=surveyCase({missing:true,dy:-8,control:false,waypoint:false});
  const plan=TabExplore.read(centred);
  assert.equal(plan.source,'centre');
  assert.equal(plan.routes[0].arrow,'→');
  // Nothing drawn around the middle: there is nobody to guide.
  const empty={mask:new Uint16Array(960*540),width:960,height:540};
  assert.equal(TabExplore.read(empty).state,'noCross');
});
