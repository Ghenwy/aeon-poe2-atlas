'use strict';
// A preview is a common prefix of measured paths, never a sequence of
// straight-line bearings to objectives. No grid survives this computation.
const TabTrail=(()=>{
  const {bearing}=typeof module==='undefined'?Pathfinder:require('./engine');
  const radius=350;
  // Descend the very same cost field used for the first leg. Preserve one
  // point per step, in TAB pixels relative to the cross. Stop at a genuine
  // split even if all the implementations happen to break the tie alike.
  function trace(grid,start,end,dist,next,directions){
    const {cols,cells,step}=grid;
    let i=start,last=-1,x=0,y=0,s=0;
    const points=[{x,y,s}];
    while(i!==end&&s<radius&&Number.isFinite(dist[i])){
      const padding=(cells[i-1]||cells[i+1]||cells[i-cols]||cells[i+cols])?6:0;
      const options=[];
      for(let d=0;d<8;d++){
        const [u,v]=directions[d],j=next(grid,i,u,v);
        if(j>=0&&!cells[j]&&dist[j]+(u&&v?14:10)+padding===dist[i])options.push(d);
      }
      if(!options.length||options.some(d=>options.some(k=>Math.abs(k-d)>=2&&Math.abs(k-d)<=6)))break;
      // Preserve a sustained heading through equivalent staircase steps.
      // On the first tie follow the corridor axis before drifting to its
      // edge. Array order would otherwise change a mirrored T junction.
      const d=options.includes(last)?last:(options.find(k=>k%2===0)??options[0]);
      const [u,v]=directions[d];
      x+=u*step;
      y+=v*step;
      s+=Math.hypot(u,v)*step;
      i=next(grid,i,u,v);
      last=d;
      points.push({x,y,s});
    }
    return points;
  }

  // Compare by distance along the corridor, not by cell count. Corners
  // can be rounded differently on a 3 px and a 6 px grid.
  function sample(points,s){
    let hi=1;
    while(hi<points.length&&points[hi].s<s)hi++;
    if(hi===points.length)return null;
    const a=points[hi-1],b=points[hi],t=(s-a.s)/(b.s-a.s);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  }
  function spread(points){
    for(let i=1;i<points.length;i++)for(let j=0;j<i;j++){
      if(Math.hypot(points[i].x-points[j].x,points[i].y-points[j].y)>21)return false;
    }
    return true;
  }
  // A chord across a square bend points diagonally through the inside wall.
  // Require a continuous stretch in the advertised direction on each path.
  function follows(path,s,heading){
    let span=0;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      if(b.s<=s)continue;
      if(a.s>=s+24)break;
      if(bearing(a,b)!==heading){span=0;continue;}
      span+=Math.min(s+24,b.s)-Math.max(s,a.s);
      if(span>=12)return true;
    }
    return false;
  }
  function preview(leg,paths,expected){
    if(!leg?.arrow||expected<4||paths.length!==expected)return [];
    const origin={x:0,y:0};
    if(paths.some(path=>{
      const first=sample(path,12);
      return !first||bearing(origin,first)!==leg.arrow;
    }))return [];
    const arrows=[leg.arrow];
    let stable='',since=0,confirmedThrough=12;
    // Scan overlapping spans. A short mixed interval is expected at a bend.
    // Never concatenate matches across an unresolved branch or reversal.
    for(let s=0;s+24<=radius&&arrows.length<4;s+=4){
      const a=paths.map(path=>sample(path,s)),b=paths.map(path=>sample(path,s+24));
      if(a.includes(null)||b.includes(null)||!spread(a)||!spread(b))break;
      const heads=b.map((p,i)=>bearing(a[i],p));
      const first=heads[0];
      if(!first||!heads.every(h=>h===first)||!paths.every(path=>follows(path,s,first))){
        stable='';
        if(s-confirmedThrough>20)break;
        continue;
      }
      if(first!==stable){stable=first;since=s;}
      if(first===arrows.at(-1)){confirmedThrough=s+24;continue;}
      if(s-since<8)continue;
      if(since-confirmedThrough>20)break;
      const arc='→↘↓↙←↖↑↗';
      const turn=Math.abs(arc.indexOf(first)-arc.indexOf(arrows.at(-1)));
      if(turn>2&&turn<6)break;
      if(arrows.length===1&&leg.after&&leg.after!==first)break;
      arrows.push(first);
      confirmedThrough=s+24;
    }
    return arrows.slice(1);
  }
  // Eight-way symbols are a lossy compression of a staircase path. Rebuild
  // one continuous polyline, using the SAME bend positions for every grid.
  // If compression clips a wall, keep only the prefix that actually fits.
  function fit(first,bends,paths,clear){
    if(!bends.length||!paths.length)return [];
    const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    const samples=new Map();
    let candidates=[{x:0,y:0,s:0,error:0}],kept=[];
    for(const arrow of [first,...bends]){
      const [u,v]=directions['→↘↓↙←↖↑↗'.indexOf(arrow)];
      const step=4/Math.hypot(u,v),options=[];
      for(const start of candidates){
        let error=0;
        for(let length=4;start.s+length<=radius;length+=4){
          const x=start.x+step*u*length/4,y=start.y+step*v*length/4,s=start.s+length;
          if(!samples.has(s))samples.set(s,paths.map(path=>sample(path,s)));
          const ref=samples.get(s);
          if(ref.some(p=>!p||Math.hypot(p.x-x,p.y-y)>21))break;
          const miss=ref.reduce((sum,p)=>sum+(p.x-x)**2+(p.y-y)**2,0)/ref.length;
          error+=miss;
          if(length<12)continue;
          const end={x,y,s,error:start.error+error};
          if(clear(start,end))options.push(end);
        }
      }
      if(!options.length)break;
      // Prefer a long supported run, retaining alternate switch times to
      // allow for small differences in how grids round a corner.
      options.sort((a,b)=>a.error/a.s-b.error/b.s-.08*(a.s-b.s));
      candidates=options.slice(0,20);
      kept.push(arrow);
    }
    return kept.slice(1);
  }
  return {trace,preview,fit};
})();
if(typeof module!=='undefined')module.exports=TabTrail;
