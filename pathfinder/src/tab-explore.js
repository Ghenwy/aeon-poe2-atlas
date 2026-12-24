'use strict';
// Where to walk while the destination is not on the map yet. The blue line is
// the limit of what the character has seen. Every reachable stretch of it is a
// candidate and the choice is the one that leaves the explored ground behind
// for the least walking. It never claims to know where the exit or boss is.
const TabExplore=(()=>{
  const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const arrows='→↘↓↙←↖↑↗';
  // Grid cells: 0 possible floor, 1 wall, 2 blue line, 3 unsupported.
  function next({cells,cols},i,dx,dy){
    const x=i%cols+dx,j=i+dx+dy*cols;
    if(x<0||x>=cols||j<0||j>=cells.length||cells[j])return -1;
    // Never squeeze between two diagonal corners.
    return dx&&dy&&(cells[i+dx]||cells[i+dy*cols])?-1:j;
  }
  // Walking cost from the character in tenths of a cell. Prefers the middle
  // of a corridor to its edges.
  function field(grid,start){
    const {cells,cols}=grid,cost=new Float64Array(cells.length).fill(Infinity);
    if(start<0||cells[start])return cost;
    cost[start]=0;
    const buckets=[[start]];
    for(let c=0;c<buckets.length;c++){
      for(const i of buckets[c]||[]){
        if(cost[i]!==c)continue;
        for(const [x,y] of directions){
          const j=next(grid,i,x,y);
          if(j<0)continue;
          const tight=cells[j-1]||cells[j+1]||cells[j-cols]||cells[j+cols];
          const total=c+(x&&y?14:10)+(tight?6:0);
          if(total>=cost[j])continue;
          cost[j]=total;
          (buckets[total]??=[]).push(j);
        }
      }
      buckets[c]=null;
    }
    return cost;
  }
  function around({cols,rows},i,radius,visit){
    const x=i%cols,y=Math.floor(i/cols);
    for(let v=Math.max(0,y-radius);v<=Math.min(rows-1,y+radius);v++){
      for(let u=Math.max(0,x-radius);u<=Math.min(cols-1,x+radius);u++)visit(v*cols+u);
    }
  }
  // Is there room for new ground behind a stretch? A hole left between two
  // walks is a poor reason to turn back. The border of the view counts as open.
  // The line has gaps on real maps and the walked ground leaks through them.
  // With walked ground on both sides nothing is known, so it stays open too.
  function enclosed({cells,cols},group,cost,limit){
    const seen=new Set(),queue=[...group];
    for(let k=0;k<queue.length;k++){
      const i=queue[k];
      if(seen.size>=limit||i<cols||i>=cells.length-cols||!(i%cols)||!((i+1)%cols))return false;
      for(const j of [i-cols,i+cols,i-1,i+1]){
        if(cells[j]===1||cells[j]===2||cost[j]<Infinity||seen.has(j))continue;
        seen.add(j);queue.push(j);
      }
    }
    return seen.size>=10;
  }
  function openings(grid,cost){
    const {cells,cols,step}=grid,visited=new Uint8Array(cells.length),found=[];
    const gap=Math.ceil(10/step),reach=Math.ceil(9/step);
    const pocket=Math.round(8100/step/step);
    for(let i=0;i<cells.length;i++){
      if(cells[i]!==2||visited[i])continue;
      const group=[i];
      visited[i]=1;
      let near=-1,x0=Infinity,x1=0,y0=Infinity,y1=0;
      for(const a of group){
        around(grid,a,gap,j=>{
          if(cells[j]===2&&!visited[j]){visited[j]=1;group.push(j);}
        });
        around(grid,a,reach,j=>{
          if(cost[j]<Infinity&&(near<0||cost[j]<cost[near]))near=j;
        });
        const x=a%cols,y=Math.floor(a/cols);
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      }
      const span=Math.hypot(x1-x0,y1-y0)*step;
      if(near<0||group.length<4||span<12)continue;
      // The points of the edge that are about as close as the nearest one.
      const ways=[];
      for(const a of group)around(grid,a,reach,j=>{if(cost[j]<=cost[near]+300/step)ways.push(j);});
      found.push({cell:near,ways,span,walk:cost[near]*step/10,
        closed:enclosed(grid,group,cost,pocket)});
    }
    return found;
  }
  // The middle of the ground already walked stands in for the entrance. On the
  // reference maps both give the same result, and this one needs no label.
  function explored({cols,cells},cost){
    let x=0,y=0,n=0;
    for(let i=0;i<cells.length;i++)if(cost[i]<Infinity){
      x+=i%cols;y+=Math.floor(i/cols);n++;
    }
    return {x:x/n,y:y/n};
  }
  // With a goal, the edge that leaves less to go. Without one, walking counts
  // three times as much as distance gained. A lighter weight made two far
  // edges take turns, and the arrow sent the player back and forth.
  function choose(grid,cost,goal){
    const {cols,step,x0=0,y0=0}=grid,from=goal?
      {x:(goal.x-x0)/step,y:(goal.y-y0)/step}:explored(grid,cost);
    const gap=i=>Math.hypot(i%cols-from.x,Math.floor(i/cols)-from.y)*step;
    const rate=i=>(goal?1:3)*cost[i]*step/10+(goal?1:-1)*gap(i);
    // A wide edge surrounds the character. Aim ahead, not at its first point.
    return openings(grid,cost)
      .map(({ways,...o})=>({...o,score:rate(o.cell)+(o.closed?1000:0)+(o.span<30?60:0),
        cell:ways.reduce((a,b)=>rate(b)<rate(a)?b:a,o.cell)}))
      .sort((a,b)=>a.score-b.score);
  }
  // Cells from the character to the end, both included.
  function path(grid,cost,end){
    const cells=[end];
    for(let i=end;cost[i]>0;){
      let best=-1;
      for(const [x,y] of directions){
        const j=next(grid,i,x,y);
        if(j>=0&&cost[j]<cost[i]&&(best<0||cost[j]<cost[best]))best=j;
      }
      if(best<0)return null;
      cells.push(i=best);
    }
    return cells.reverse();
  }
  function clear(grid,a,b){
    const {cols}=grid,x=b%cols-a%cols,y=Math.floor(b/cols)-Math.floor(a/cols);
    const n=Math.max(Math.abs(x),Math.abs(y));
    let i=a;
    for(let k=1;k<=n;k++){
      const j=a+Math.round(x*k/n)+cols*Math.round(y*k/n);
      const u=j%cols-i%cols;
      if(next(grid,i,u,(j-i-u)/cols)<0)return false;
      i=j;
    }
    return true;
  }
  // Eight-way arrow for a stretch. Rounding can point into a wall, so the
  // closer of the two neighbouring arrows with floor ahead wins.
  function heading(grid,cells,from,to){
    const {cols,step}=grid,a=cells[from],b=cells[to];
    const x=b%cols-a%cols,y=Math.floor(b/cols)-Math.floor(a/cols);
    const angle=(Math.atan2(y,x)*4/Math.PI+8)%8,low=Math.floor(angle);
    const pair=[low%8,(low+1)%8];
    if(angle-low>.5)pair.reverse();
    const ahead=(d,reach)=>{
      const size=step*Math.hypot(...directions[d]);
      let i=a;
      for(let s=0;i>=0&&s<Math.min(reach,Math.hypot(x,y)*step);s+=size)i=next(grid,i,...directions[d]);
      return i>=0;
    };
    return pair.find(d=>ahead(d,40))??pair.find(d=>ahead(d,20))??pair[0];
  }
  // Pull the path taut and read its straight stretches.
  function legs(grid,cells,limit=3){
    const {cols,step}=grid,found=[];
    for(let k=0;k<cells.length-1&&found.length<=limit;){
      let far=k+1;
      while(far+1<cells.length&&clear(grid,cells[k],cells[far+1]))far++;
      const length=step*Math.hypot(cells[far]%cols-cells[k]%cols,
        Math.floor(cells[far]/cols)-Math.floor(cells[k]/cols));
      // A step around a corner is not a direction to follow.
      if(length>=(found.length?24:9)||!found.length&&far===cells.length-1){
        const side=heading(grid,cells,k,far),last=found.at(-1);
        if(last?.side===side)last.length+=length;
        else found.push({side,length});
      }
      k=far;
    }
    return found.slice(0,limit+1).map(l=>({arrow:arrows[l.side],length:l.length}));
  }
  const cellAt=({step,cols,rows,x0=0,y0=0},{x,y})=>{
    const u=Math.floor((x-x0)/step),v=Math.floor((y-y0)/step);
    return u>=0&&u<cols&&v>=0&&v<rows?v*cols+u:-1;
  };
  function lead(grid,cost,end){
    const cells=path(grid,cost,end);
    const [first,...rest]=cells?legs(grid,cells):[];
    if(!first)return null;
    return {arrow:first.arrow,...(rest.length?{bends:rest.map(l=>l.arrow)}:{}),
      ...(first.length<40?{short:true}:{})};
  }
  // A caption or a wall can cover the exact cell under the character.
  function standing(grid,player,reach=12){
    const at=cellAt(grid,player);
    if(at<0||!grid.cells[at])return at;
    let best=-1,far=Infinity;
    around(grid,at,Math.ceil(reach/grid.step),j=>{
      const d=Math.hypot(j%grid.cols-at%grid.cols,Math.floor(j/grid.cols)-Math.floor(at/grid.cols));
      if(!grid.cells[j]&&d<far){far=d;best=j;}
    });
    return best;
  }
  // The edge to walk to. Null when nothing is left to reveal in view.
  function explore(grid,cost,goal){
    const options=choose(grid,cost,goal);
    for(const o of options){
      const leg=lead(grid,cost,o.cell);
      if(leg)return {...leg,open:options.filter(p=>!p.closed).length};
    }
    return null;
  }
  // No wall between two cells. The mark itself may be drawn on one.
  function sees({cells,cols},from,to){
    const x=to%cols-from%cols,y=Math.floor(to/cols)-Math.floor(from/cols);
    const n=Math.max(Math.abs(x),Math.abs(y));
    for(let k=1;k<n-1;k++)if(cells[from+Math.round(x*k/n)+cols*Math.round(y*k/n)]===1)return false;
    return true;
  }
  // The way to a mark already drawn on the map, if the walked ground has one.
  function route(grid,cost,mark,reach=12){
    const target=cellAt(grid,mark);
    let end=-1;
    if(target>=0)around(grid,target,Math.ceil(reach/grid.step),j=>{
      if(cost[j]<Infinity&&(end<0||cost[j]<cost[end])&&sees(grid,j,target))end=j;
    });
    return end<0?null:lead(grid,cost,end);
  }
  // One key press, one answer. A wanted mark on screen is a route. A mark
  // beyond the blue line, or none at all, is exploration and says so.
  function read(frame,wanted=[]){
    const reader=typeof module==='undefined'?TabMap:require('./tab-map');
    const {terrain}=typeof module==='undefined'?TabRoute:require('./tab-route');
    const seen=reader.references(frame);
    if(seen.state==='invalid')return {state:'invalid',routes:[]};
    // The game keeps the character in the middle of the TAB map.
    const player=seen.player||{x:Math.round(frame.width/2)-1,y:Math.round(frame.height*.4854)};
    const source=seen.player?'cross':'centre';
    const grid=terrain(frame,3,player),start=standing(grid,player);
    const cost=field(grid,start);
    const marks=[...seen.doors||[],...seen.waypoint?[seen.waypoint]:[]];
    const target=wanted.map(id=>marks.find(m=>m.id===id)).find(Boolean);
    if(target&&Math.hypot(target.x-player.x,target.y-player.y)<=20&&
      (start<0||sees(grid,start,cellAt(grid,target)))){
      return {state:'here',routes:[{target:target.id,state:'here',arrow:null}],source,player};
    }
    const way=target&&route(grid,cost,target);
    if(way)return {state:'route',routes:[{target:target.id,state:'route',...way}],source,player};
    const edge=explore(grid,cost,target);
    if(edge)return {state:'explore',routes:[{target:'edge',towards:target?.id,state:'explore',...edge}],source,player};
    return {state:start<0||!(cost[start]<Infinity)?'noCross':'surveyed',routes:[],source,player};
  }
  return {field,standing,openings,choose,path,legs,explore,route,read};
})();
if(typeof module!=='undefined')module.exports=TabExplore;
