// How often does the F9 arrow lead to the goal? Counting arrows is not enough.
// Needs the reference maps that tools/sheets.py leaves in local/. Each map is
// walked along the right way and drawn as TAB would show it, without what the
// character has not seen. The answer is then judged against the whole map.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url);
const TabExplore=require('../src/tab-explore.js'),TabRoute=require('../src/tab-route.js');
const TabSheet=require('../src/tab-sheet.js'),Sheets=require('../local/sheets/sheets.js');

// Sheets have 600 px. TAB draws each one as 2.9 px or more on 2560 x 1440, so
// that a typical corridor is 29 px wide. On the player's maps it is about that.
let zoom=2.9;
const size=600,sight=100,width=2560,height=1440,me={x:1279,y:699};
const view={left:435,right:2125,bottom:1310},chat={right:921,top:1008};
const around=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],arrows='→↘↓↙←↖↑↗';
const stops=[300,500,800,1200],accepted=80; // Good arrows, per cent. alpha.5 gives 83.

// One step on the real floor. Never between two diagonal corners.
function step(floor,i,[x,y]){
  const j=i+x+y*size;
  return floor[j]&&!(x&&y&&!(floor[i+x]&&floor[i+y*size]))?j:-1;
}
// Walking distance in tenths of a sheet pixel. People keep off the walls.
function distances(floor,from,tight){
  const far=new Float64Array(size*size).fill(Infinity),buckets=[from];
  for(const i of from)far[i]=0;
  for(let d=0;d<buckets.length;d++)for(const i of buckets[d]||[]){
    if(far[i]!==d)continue;
    for(const way of around){
      const j=step(floor,i,way),total=d+(way[0]&&way[1]?14:10)+(tight?.[j]?6:0);
      if(j<0||total>=far[j])continue;
      far[j]=total;
      (buckets[total]??=[]).push(j);
    }
  }
  return far;
}
const models=new Map();
let lines;
function model(index){
  if(!models.has(index)){
    lines??=readFileSync(new URL('../local/sheets/lines.bin',import.meta.url));
    const pixels=new Uint8Array(4*size*size),from=index*size*size/8;
    for(let i=0;i<size*size;i++)if(lines[from+(i>>3)]&128>>(i&7))pixels.fill(255,4*i,4*i+4);
    const marks=Sheets[index][4].map(([role,kind,n,x,y,r])=>({role,kind,n,x,y,r}));
    models.set(index,TabSheet.model(pixels,marks));
  }
  return models.get(index);
}
// Twice the distance to the wall along the middle of the passages.
function corridor(floor){
  const room=Float64Array.from(floor,v=>v?99:0),widths=[];
  const relax=(i,sign)=>{
    for(const [d,far] of [[1,1],[size,1],[size+1,1.41],[size-1,1.41]])room[i]=Math.min(room[i],room[i+sign*d]+far);
  };
  for(let i=size+1;i<room.length;i++)if(room[i])relax(i,-1);
  for(let i=room.length-size-2;i>=0;i--)if(room[i])relax(i,1);
  for(let i=size;i<room.length-size;i++){
    if(room[i]>=1.5&&around.every(([x,y])=>room[i+x+y*size]<=room[i]))widths.push(2*room[i]);
  }
  return widths.sort((a,b)=>a-b)[widths.length>>1];
}
const cell=m=>m.y*size+m.x;
// A map counts if it is closed and has one entrance joined to a goal.
function world(index){
  const sheet=model(index),starts=sheet.marks.filter(m=>m.kind==='start');
  const wanted=sheet.marks.filter(m=>m.role==='goal'&&['step','boss','door'].includes(m.kind));
  const floor=starts.length===1&&wanted.length&&TabSheet.interior(sheet);
  if(!floor)return null;
  zoom=Math.min(5.5,Math.max(2.9,29/corridor(floor)));
  const start=cell(starts[0]),goals=wanted.filter(m=>floor[cell(m)]);
  const tight=floor.map((v,i)=>+(v&&[1,2].some(k=>[k,-k,k*size,-k*size].some(d=>!floor[i+d]))));
  const cost=distances(floor,[start],tight);
  const grid={cells:floor.map(v=>v?0:1),cols:size};
  const to=list=>{
    const near=list.filter(m=>cost[cell(m)]<Infinity).sort((a,b)=>cost[cell(a)]-cost[cell(b)])[0];
    return near&&{path:TabExplore.path(grid,cost,cell(near)),far:distances(floor,list.map(cell))};
  };
  return {sheet,floor,goals,to};
}
function reveal(seen,at){
  const r=Math.ceil(sight/zoom),x=at%size,y=Math.floor(at/size);
  for(let v=Math.max(0,y-r);v<=Math.min(size-1,y+r);v++){
    for(let u=Math.max(0,x-r);u<=Math.min(size-1,x+r);u++){
      if(Math.hypot(u-x,v-y)<=sight/zoom)seen[v*size+u]=1;
    }
  }
}
const outside=(x,y)=>x<view.left||x>=view.right||y<0||y>=view.bottom||y>=chat.top&&x<chat.right;
// The predicates of a capture. 1 wall, 2 blue line, 4096 not copied.
function draw({sheet,floor},seen,at){
  const mask=new Uint16Array(width*height),dot=Math.ceil(zoom),hidden=j=>floor[j]&&!seen[j];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(outside(x,y))mask[y*width+x]=4096;
  for(let j=size;j<seen.length-size;j++){
    if(!seen[j])continue;
    const edge=[j-1,j+1,j-size,j+size].some(hidden),bit=floor[j]?edge&&2:sheet.ink[j];
    if(!bit)continue;
    const x=Math.round((j%size-at%size)*zoom)+me.x;
    const y=Math.round((Math.floor(j/size)-Math.floor(at/size))*zoom)+me.y;
    for(let v=0;v<dot;v++)for(let u=0;u<dot;u++)if(!outside(x+u,y+v))mask[(y+v)*width+x+u]|=bit;
  }
  return {mask,width,height};
}
// Follow the arrow for 40 px of TAB on the real floor.
function judge(floor,far,at,arrow){
  if(!arrow)return 'silent';
  const way=around[arrows.indexOf(arrow)],length=zoom*Math.hypot(...way),steps=Math.round(40/length);
  let i=at;
  for(let k=0;k<steps;k++){
    const j=step(floor,i,way);
    if(j<0)return k*length<20?'wall':far[i]<far[at]?'good':'aside';
    i=j;
  }
  const gain=(far[at]-far[i])*zoom/10/(steps*length);
  return gain>=.4?'good':gain<=-.4?'back':'aside';
}
// One question every 110 px, until a goal comes into view.
function exploring(map){
  const {path,far}=map.to(map.goals)||{},seen=new Uint8Array(size*size),rows=[];
  const every=Math.round(110/zoom);
  for(const [k,at] of (path||[]).entries()){
    if(k%4===0||k%every===0)reveal(seen,at);
    if(!k||k%every)continue;
    if(map.goals.some(m=>Math.hypot(m.x-at%size,m.y-Math.floor(at/size))<sight/zoom+m.r/2))break;
    const grid=TabRoute.terrain(draw(map,seen,at),3,me);
    const way=TabExplore.explore(grid,TabExplore.field(grid,TabExplore.standing(grid,me)));
    rows.push({arrow:judge(map.floor,far,at,way?.arrow)});
  }
  return rows;
}
// Is the map told apart from the others of its zone, and stays F9 quiet when
// it is not among them? One wall point in eight is lost and the rest tremble.
function recognising(map,index){
  const known=[...Sheets.keys()].filter(i=>Sheets[i][0]===Sheets[index][0]&&Sheets[i][3]!=='white'&&
    !Sheets[i][2].includes('x')&&model(i).points.length>=3000);
  const goal=TabSheet.next(map.sheet.marks),{path,far}=map.to(goal?[goal]:[])||{};
  if(!path||!known.includes(index))return [];
  const seen=new Uint8Array(size*size),rows=[],left=[...stops];
  let walked=0,seed=index+1;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(const [k,at] of path.entries()){
    if(k)walked+=zoom*Math.hypot(at%size-path[k-1]%size,Math.floor(at/size)-Math.floor(path[k-1]/size));
    reveal(seen,at);
    if(!left.length||walked<left[0])continue;
    const points=[],exact=TabSheet.walls(draw(map,seen,at));
    for(let i=0;i<exact.length;i+=2){
      if(random()>=.125)points.push(exact[i]+3*random()-1.5,exact[i+1]+3*random()-1.5);
    }
    const truth=TabSheet.place({zoom,fx:1,fy:1,x:me.x-(at%size-300)*zoom,y:me.y-(Math.floor(at/size)-300)*zoom},goal);
    const fits=known.map(i=>({sheet:model(i),pose:TabSheet.fit(model(i),points)}));
    const row={walked:left.shift(),alone:known.length<2};
    for(const [key,list] of [['with',fits],['without',fits.filter(f=>f.sheet!==map.sheet)]]){
      const found=TabSheet.decide(list),next=found&&TabSheet.next(found.sheet.marks);
      const p=next&&TabSheet.place(found.pose,next);
      row[key]=!found?'quiet':p&&Math.hypot(p.x-truth.x,p.y-truth.y)<90?'right':'wrong';
      if(key==='with'&&found)row.step=judge(map.floor,far,at,TabSheet.way(found.sheet,found.pose,me,next)?.arrow);
    }
    rows.push(row);
  }
  return rows;
}
if(isMainThread){
  const began=Date.now(),rows=[],queue=[...Sheets.keys()];
  await Promise.all(Array.from({length:Math.max(1,availableParallelism()-1)},()=>new Promise((done,fail)=>{
    const worker=new Worker(fileURLToPath(import.meta.url)),next=()=>worker.postMessage(queue.shift()??null);
    worker.on('message',list=>{rows.push(...list);next();}).on('error',fail).on('exit',done);
    next();
  })));
  const share=(list,key,names)=>names.map(n=>n+' '+Math.round(100*list.filter(r=>r[key]===n).length/list.length)+' %').join(' · ');
  const answers=['good','aside','back','wall','silent'],asked=rows.filter(r=>r.arrow);
  console.log('Arrow while exploring, '+asked.length+' crossings on '+new Set(asked.map(r=>r.index)).size+' maps');
  console.log('  '+share(asked,'arrow',answers));
  console.log('Map recognised among those of its zone, and with the right one taken away');
  for(const walked of stops){
    const here=rows.filter(r=>r.walked===walked),others=here.filter(r=>!r.alone);
    console.log('  after '+walked+' px: '+share(here,'with',['right','wrong','quiet'])+
      ' | '+others.filter(r=>r.without!=='quiet').length+' false of '+others.length);
  }
  const steps=rows.filter(r=>r.step);
  console.log('First step on a recognised map, '+steps.length+' cases');
  console.log('  '+share(steps,'step',answers));
  console.log(Math.round((Date.now()-began)/1000)+' s');
  if(asked.filter(r=>r.arrow==='good').length<accepted/100*asked.length){
    console.error('Fewer good arrows than the accepted '+accepted+' %');
    process.exitCode=1;
  }
}else{
  parentPort.on('message',index=>{
    if(index===null)return parentPort.close();
    const map=world(index);
    parentPort.postMessage(map?[...exploring(map),...recognising(map,index)].map(r=>({index,...r})):[]);
  });
}
