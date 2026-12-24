'use strict';
// Some zones repeat a fixed drawing. Compare the walls of one reading with the
// reference sheets of the zone, mirrored and at any scale, and accept a sheet
// only if it explains nearly all of what has been seen and no rival comes close.
const TabSheet=(()=>{
  const size=600,half=300;
  const mirrors=[[1,1],[-1,1],[1,-1],[-1,-1]];
  const zooms=Array.from({length:16},(_,i)=>2.4*1.06**i);
  // Thin neutral lines are walls. Colours are advice and plates hide the line.
  function model(pixels,marks){
    const ink=new Uint8Array(size*size),points=[];
    const plate=(x,y)=>marks.some(m=>Math.abs(x-m.x)<=m.r&&Math.abs(y-m.y)<=m.r);
    for(let y=6;y<size-6;y++)for(let x=6;x<size-6;x++){
      const p=4*(y*size+x),r=pixels[p],g=pixels[p+1],b=pixels[p+2];
      if(Math.min(r,g,b)<=70||Math.max(r,g,b)-Math.min(r,g,b)>=28||plate(x,y))continue;
      ink[y*size+x]=1;
      points.push(x-half,y-half);
    }
    // Distance to the nearest wall in tenths, up to 9 px.
    const near=new Uint8Array(size*size).fill(90);
    for(let i=0;i<near.length;i++)if(ink[i])near[i]=0;
    const relax=(i,j,d)=>{if(near[j]+d<near[i])near[i]=near[j]+d;};
    for(let i=size+1;i<near.length;i++){
      relax(i,i-1,10);relax(i,i-size,10);relax(i,i-size-1,14);relax(i,i-size+1,14);
    }
    for(let i=near.length-size-2;i>=0;i--){
      relax(i,i+1,10);relax(i,i+size,10);relax(i,i+size+1,14);relax(i,i+size-1,14);
    }
    return {ink,near,marks,points:Int16Array.from(points)};
  }
  const thin=(points,limit)=>{
    const step=Math.max(1,Math.ceil(points.length/2/limit)),kept=[];
    for(let i=0;i<points.length/2;i+=step)kept.push(points[2*i],points[2*i+1]);
    return kept;
  };
  // At most 450 wall points of a reading. The picture itself is discarded.
  function walls({mask,width,height}){
    const seen=new Set(),points=[];
    for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++){
      const i=y*width+x;
      if(!(mask[i]&1))continue;
      const cell=Math.round(x/7)*4096+Math.round(y/7);
      if(seen.has(cell))continue;
      let n=0;
      for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)n+=mask[i+v*width+u]&1;
      if(n<4)continue;
      seen.add(cell);
      points.push(x,y);
    }
    return Int16Array.from(thin(points,450));
  }
  // Share of the seen walls that fall on a wall of the sheet, within 5 px.
  function share(sheet,points,{zoom,fx,fy,x,y}){
    const limit=50/zoom;
    let hits=0;
    for(let i=0;i<points.length;i+=2){
      const u=Math.round((points[i]-x)/zoom*fx)+half,v=Math.round((points[i+1]-y)/zoom*fy)+half;
      if(u>=0&&v>=0&&u<size&&v<size&&sheet.near[v*size+u]<=limit)hits++;
    }
    return 2*hits/points.length;
  }
  const votes=new Uint16Array(700*600);
  // The most voted translations for one mirror and zoom, in bins of 10 px.
  function shifts(sheet,points,fx,fy,zoom){
    const bin=10,reach=Math.ceil(half*zoom);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(let i=0;i<points.length;i+=2){
      x0=Math.min(x0,points[i]);x1=Math.max(x1,points[i]);
      y0=Math.min(y0,points[i+1]);y1=Math.max(y1,points[i+1]);
    }
    x0-=reach;y0-=reach;
    const cols=Math.ceil((x1+reach-x0)/bin)+1,rows=Math.ceil((y1+reach-y0)/bin)+1;
    if(cols*rows>votes.length)return [];
    votes.fill(0,0,cols*rows);
    const cells=new Set();
    for(let i=0;i<sheet.points.length;i+=2){
      cells.add(Math.round(sheet.points[i]*fx*zoom/bin)*2048+Math.round(sheet.points[i+1]*fy*zoom/bin)+1024);
    }
    const drawn=thin([...cells].flatMap(c=>[Math.floor(c/2048),c-Math.floor(c/2048)*2048-1024]),700);
    for(let i=0;i<points.length;i+=2){
      const a=Math.round((points[i]-x0)/bin),b=Math.round((points[i+1]-y0)/bin);
      for(let j=0;j<drawn.length;j+=2){
        const u=a-drawn[j],v=b-drawn[j+1];
        if(u>=0&&v>=0&&u<cols&&v<rows)votes[v*cols+u]++;
      }
    }
    const top=[];
    for(let n=0;n<3;n++){
      let best=0;
      for(let i=1;i<cols*rows;i++)if(votes[i]>votes[best])best=i;
      if(!votes[best])break;
      const u=best%cols,v=Math.floor(best/cols);
      top.push({x:x0+u*bin,y:y0+v*bin});
      for(let b=Math.max(0,v-2);b<=Math.min(rows-1,v+2);b++){
        for(let a=Math.max(0,u-2);a<=Math.min(cols-1,u+2);a++)votes[b*cols+a]=0;
      }
    }
    return top;
  }
  // Zoom around the middle of what has been seen, so that a small change of
  // scale does not push the far walls away from their place.
  function settle(sheet,points,pose,moves,scales=[0]){
    let best={...pose,score:share(sheet,points,pose)},cx=0,cy=0;
    for(let i=0;i<points.length;i+=2){cx+=2*points[i]/points.length;cy+=2*points[i+1]/points.length;}
    for(const s of scales)for(const v of moves)for(const u of moves){
      const next={...pose,x:cx-(cx-pose.x)*(1+s)+u,y:cy-(cy-pose.y)*(1+s)+v,zoom:pose.zoom*(1+s)};
      next.score=share(sheet,points,next);
      if(next.score>best.score)best=next;
    }
    return best;
  }
  // Best placement on one sheet and the best clearly different one.
  function fit(sheet,points,known){
    // The first rooms look alike everywhere. Too little seen says nothing.
    if(points.length<300)return null;
    const few=thin(points,150),found=[];
    const flips=known?[[known.fx,known.fy]]:mirrors;
    const scales=known?[.97,1,1.03].map(k=>k*known.zoom):zooms;
    for(const [fx,fy] of flips)for(const zoom of scales){
      for(const at of shifts(sheet,few,fx,fy,zoom)){
        found.push(settle(sheet,few,{fx,fy,zoom,...at},[-6,-3,0,3,6]));
      }
    }
    found.sort((a,b)=>b.score-a.score);
    let best=null,rival=0;
    for(const pose of found.slice(0,12)){
      let fine=settle(sheet,points,pose,[-4,0,4],[-.03,-.015,0,.015,.03]);
      fine=settle(sheet,points,fine,[-3,0,3],[-.008,0,.008]);
      fine=settle(sheet,points,fine,[-1.5,0,1.5],[-.004,0,.004]);
      if(!best||fine.score>best.score)best=fine;
    }
    if(!best)return null;
    for(const pose of found){
      const same=pose.fx===best.fx&&pose.fy===best.fy&&Math.abs(pose.zoom/best.zoom-1)<=.13&&
        Math.hypot(pose.x-best.x,pose.y-best.y)<=60;
      if(!same)rival=Math.max(rival,pose.score);
    }
    return {...best,rival};
  }
  const place=({zoom,fx,fy,x,y},m)=>({x:x+(m.x-half)*fx*zoom,y:y+(m.y-half)*fy*zoom});
  const goals=(sheet,pose)=>sheet.marks.filter(m=>m.kind!=='start').map(m=>place(pose,m));
  // Two sheets that put every symbol in the same place are not rivals.
  function agree(a,b){
    return a.length===b.length&&a.length>0&&a.every(p=>b.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<90));
  }
  // On simulated walks over the 94 usable sheets this rule named the right
  // drawing every time it spoke, and spoke once in 385 when it was missing.
  function decide(fits){
    const [best,...rest]=fits.filter(f=>f.pose).sort((a,b)=>b.pose.score-a.pose.score);
    if(!best||best.pose.score<.8)return null;
    const at=goals(best.sheet,best.pose);
    const rival=Math.max(best.pose.rival,0,...rest.filter(f=>!agree(goals(f.sheet,f.pose),at)).map(f=>f.pose.score));
    return best.pose.score-rival>=.15?best:null;
  }
  const around=[1,-1,size,-size];
  function flood(blocked,seeds){
    const seen=new Uint8Array(size*size),queue=[];
    const push=i=>{if(!blocked[i]&&!seen[i]){seen[i]=1;queue.push(i);}};
    seeds.forEach(push);
    for(let k=0;k<queue.length;k++){
      const i=queue[k],x=i%size;
      for(const d of around){
        const j=i+d;
        if(j>=0&&j<seen.length&&Math.abs(j%size-x)<=1)push(j);
      }
    }
    return {seen,count:queue.length};
  }
  function widen(mask,times){
    for(let k=0;k<times;k++){
      const next=mask.slice();
      for(let i=size;i<mask.length-size;i++)if(mask[i])for(const d of around)next[i+d]=1;
      mask=next;
    }
    return mask;
  }
  function plate(m,margin){
    const cells=[];
    for(let y=Math.max(1,m.y-m.r-margin);y<=Math.min(size-2,m.y+m.r+margin);y++){
      for(let x=Math.max(1,m.x-m.r-margin);x<=Math.min(size-2,m.x+m.r+margin);x++)cells.push(y*size+x);
    }
    return cells;
  }
  // Floor of a sheet. The line has gaps, so close it little by little until the
  // outside stops leaking in, then give the margin back. The floor is the room
  // that touches the entrance and the goals, not an obstacle or a courtyard.
  function interior(sheet){
    const solid=sheet.ink.slice(),edge=[],rims=sheet.marks.map(m=>plate(m,4));
    for(const m of sheet.marks)for(const i of plate(m,0))solid[i]=1;
    for(let i=0;i<size;i++)edge.push(i,size*(size-1)+i,i*size,i*size+size-1);
    for(let gap=0;gap<=5;gap++){
      const outside=widen(flood(widen(solid,gap),edge).seen,gap);
      const walls=solid.map((v,i)=>v||outside[i]?1:0),tried=new Uint8Array(size*size);
      let best=null;
      for(const rim of rims)for(const i of rim){
        if(walls[i]||tried[i])continue;
        const room=flood(walls,[i]);
        for(let j=0;j<tried.length;j++)if(room.seen[j])tried[j]=1;
        if(room.count<8000||room.count>.6*size*size)continue;
        room.doors=rims.filter(r=>r.filter(j=>room.seen[j]).length>=5);
        if(!best||room.doors.length>best.doors.length)best=room;
      }
      if(!best||best.doors.length<Math.min(2,rims.length))continue;
      // A symbol inside a room or on its door hides floor, not a wall.
      for(const door of best.doors)for(const i of door)best.seen[i]=1;
      return best.seen;
    }
    return null;
  }
  // The floor as a grid in the frame of the reading.
  function ground(sheet,pose,player){
    const explore=typeof module==='undefined'?TabExplore:require('./tab-explore');
    if(sheet.floor===undefined)sheet.floor=interior(sheet);
    if(!sheet.floor)return null;
    const {fx,fy,zoom,x,y}=pose,cells=new Uint8Array(size*size);
    // A mirrored sheet keeps its centre: column 300 stays at x.
    for(let v=0;v<size;v++)for(let u=0;u<size;u++){
      const a=fx>0?u:size-u,b=fy>0?v:size-v;
      cells[v*size+u]=a<size&&b<size&&sheet.floor[b*size+a]?0:1;
    }
    const grid={cells,cols:size,rows:size,step:zoom,x0:x-half*zoom,y0:y-half*zoom};
    const cost=explore.field(grid,explore.standing(grid,player,45*zoom));
    return {grid,cost};
  }
  // First goal not reached yet. Numbered symbols give the order.
  function next(marks,done=[]){
    const rank=m=>m.kind==='step'?m.n:m.kind==='boss'?10:m.kind==='door'?11:12;
    return marks.filter(m=>m.role==='goal'&&m.kind!=='start'&&!done.includes(m))
      .sort((a,b)=>rank(a)-rank(b))[0]||null;
  }
  function way(sheet,pose,player,mark){
    const explore=typeof module==='undefined'?TabExplore:require('./tab-explore');
    const floor=ground(sheet,pose,player);
    return floor&&explore.route(floor.grid,floor.cost,place(pose,mark),mark.r*pose.zoom+12);
  }
  return {model,interior,walls,fit,decide,place,next,way};
})();
if(typeof module!=='undefined')module.exports=TabSheet;
