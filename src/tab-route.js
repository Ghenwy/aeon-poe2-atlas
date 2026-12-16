'use strict';
// A heading is the start of a path on the revealed TAB drawing, not a world bearing.
const TabRoute=(()=>{
  const {bearing}=typeof module==='undefined'?Pathfinder:require('./engine');
  const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  function cell({step,cols,rows,x0=0,y0=0},{x,y}){
    const u=Math.floor((x-x0)/step),v=Math.floor((y-y0)/step);
    return u>=0&&u<cols&&v>=0&&v<rows?v*cols+u:-1;
  }
  const point=({cols},index)=>({x:index%cols,y:Math.floor(index/cols)});
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // TAB opacity can change while UI labels keep their original colours.
  // Estimate the dominant contour from the projected map, never from chat.
  function wallLevel({data,width,height,mask}){
    if(mask)return 112; // F9 normalizes before disposing of the crop.
    const tones=new Uint32Array(164);
    for(let y=16;y<height*.88;y+=2)for(let x=Math.round(width*.18);x<width*.82;x+=2){
      const p=4*(y*width+x),r=data[p],g=data[p+1],b=data[p+2];
      if(r>=88&&r<=160&&Math.abs(r-g)<=4&&Math.abs(1.37*r-b)<5)tones[r]++;
    }
    let peak=112,best=24;
    for(let i=90;i<159;i++){
      const count=tones[i]+tones[i-1]+tones[i+1];
      if(count>best){best=count;peak=i;}
    }
    return peak;
  }
  // An isolated wall or a broken blue line must not turn the exterior into
  // a shortcut. Close short gaps for an outside flood only. The original
  // walls, fog and missing cells can only become more restrictive.
  function excludeExterior({step,cells,cols,rows},start){
    const n=cells.length,r=Math.ceil(24/step);
    const mask=new Uint8Array(n),queue=new Int32Array(n);
    function protect(i,radius){
      const col=i%cols,row=Math.floor(i/cols);
      const lo=Math.max(0,col-radius),hi=Math.min(cols,col+radius+1);
      for(let y=Math.max(0,row-radius);y<=Math.min(rows-1,row+radius);y++){
        mask.fill(1,y*cols+lo,y*cols+hi);
      }
    }
    for(let i=0;i<n;i++)if(cells[i]===1||cells[i]===2)protect(i,r);
    // A strip flanked by two visible walls can be an open-ended corridor.
    // Shield it only from the outside flood. This never clears an obstacle.
    function corridor(at,limit,stride){
      let last=-Infinity;
      for(let j=0;j<limit;j++,at+=stride){
        if(cells[at]!==1)continue;
        if((j-last)*step<=120){
          for(let k=at-stride;k>at-(j-last)*stride;k-=stride)mask[k]=1;
        }
        last=j;
      }
    }
    for(let i=0;i<rows;i++)corridor(i*cols,cols,1);
    for(let i=0;i<cols;i++)corridor(i,rows,cols);
    // Keep an open room around a positively located player in the same pass.
    if(start>=0&&cells[start]===0)protect(start,2*r);
    let end=0;
    function reach(i,phase){
      if(i<0||i>=n||mask[i]!==phase||cells[i]===1||cells[i]===2)return;
      mask[i]=2;
      queue[end++]=i;
    }
    for(let i=0;i<cols;i++){reach(i,0);reach(n-1-i,0);}
    for(let i=0;i<n;i+=cols){reach(i,0);reach(i+cols-1,0);}
    function spread(i,phase){
      reach(i-cols,phase);reach(i+cols,phase);
      if(i%cols>0)reach(i-1,phase);
      if(i%cols+1<cols)reach(i+1,phase);
    }
    for(let j=0;j<end;j++)spread(queue[j],0);
    // Restore the outside margin without stepping through a wall.
    let first=0;
    for(let k=0;k<r;k++){
      const stop=end;
      for(let j=first;j<stop;j++)spread(queue[j],1);
      first=stop;
    }
    for(let j=0;j<end;j++)cells[queue[j]]=3;
  }
  // 0 possible floor, 1 obstacle, 2 edge of revealed area, 3 unsupported.
  function terrain(frame,step=5,anchor,level=wallLevel(frame)){
    const {data,width,height,mask}=frame;
    const gain=level/112,red=111*gain,blue=153*gain;
    // Put the observed cross in the same part of a cell even when the map pans.
    const phase=v=>((v-Math.floor(step/2))%step+step)%step;
    const x0=anchor?phase(anchor.x):0,y0=anchor?phase(anchor.y):0;
    const cols=Math.floor((width-x0)/step),rows=Math.floor((height-y0)/step),n=cols*rows;
    const raw=new Uint8Array(n),cells=new Uint8Array(n);
    const left=Math.round(cols*.17),right=Math.floor(cols*.83);
    for(let y=1;y<rows-1;y++)for(let x=left;x<right;x++){
      let wall=0,edge=0,excluded=false;
      for(let v=0;v<step;v++){
        let p=((y0+y*step+v)*width+x0+x*step)*4;
        for(let u=0;u<step;u++,p+=4){
          if(mask){
            const flags=mask[p/4];
            if(flags&4096)excluded=true;
            if(flags&1)wall++;
            if(flags&2)edge++;
            continue;
          }
          const r=data[p],g=data[p+1],b=data[p+2];
          if(Math.abs(r-red)<=6*gain&&Math.abs(g-level)<=6*gain&&Math.abs(b-blue)<=7*gain)wall++;
          if(r>=10*gain&&r<=58*gain&&g>=96*gain&&g<=142*gain&&b>=142*gain&&b<=181*gain&&
             b-g>=30*gain&&b-g<=53*gain&&g-r>50*gain)edge++;
        }
      }
      if(excluded)cells[y*cols+x]=3;
      else raw[y*cols+x]=wall?1:edge>=2?2:0;
    }
    // Reject isolated speckles. Require nearby outlines, even on a full map.
    const support=new Uint8Array(n);
    const offsets=directions.map(([x,y])=>x+y*cols);
    const span=Math.ceil(90/step);
    for(let i=cols;i<n-cols;i++){
      if(!raw[i]||!offsets.some(d=>raw[i+d]===raw[i]))continue;
      cells[i]=raw[i];
      const {x,y}=point({cols},i);
      for(let j=Math.max(1,y-span);j<=Math.min(rows-2,y+span);j++){
        support.fill(1,j*cols+Math.max(left,x-span),j*cols+Math.min(right,x+span+1));
      }
    }
    for(let i=0;i<n;i++)if(!support[i])cells[i]=3;
    const grid={cells,cols,rows,step,x0,y0};
    excludeExterior(grid,anchor?cell(grid,anchor):-1);
    return grid;
  }

  // Never squeeze between two diagonal corners.
  function next({cells,cols},i,dx,dy){
    const j=i+dx+dy*cols;
    if((i%cols)+dx<0||(i%cols)+dx>=cols||j<0||j>=cells.length)return -1;
    if(dx&&dy&&(cells[i+dx]||cells[i+dy*cols]))return -1;
    return j;
  }

  // Weighted Dijkstra from the visible door. Integer costs use a bucket queue.
  function costs(grid,end,start){
    const {cells,cols}=grid;
    const dist=new Float64Array(cells.length).fill(Infinity);
    if(cells[end]!==0)return dist;
    dist[end]=0;
    const buckets=[[end]];
    for(let cost=0;cost<buckets.length;cost++){
      if(!buckets[cost])continue;
      for(const i of buckets[cost]){
        if(cost!==dist[i])continue;
        if(i===start)return dist;
        for(const [x,y] of directions){
          const j=next(grid,i,x,y);
          if(j<0||cells[j])continue;
          const tight=cells[j-1]||cells[j+1]||cells[j-cols]||cells[j+cols];
          const candidate=cost+(x&&y?14:10)+(tight?6:0);
          if(candidate>=dist[j])continue;
          dist[j]=candidate;
          (buckets[candidate]??=[]).push(j);
        }
      }
    }
    return dist;
  }

  function choose(options){
    options.sort((a,b)=>a.score-b.score);
    if(!options.length)return null;
    const best=options[0];
    // Two equally useful but divergent corridors are not one recommendation.
    if(options.some(o=>o.score<=best.score+3&&o.x*best.x+o.y*best.y<=0))return null;
    return bearing({x:0,y:0},best);
  }

  // Line of sight alone is insufficient. The displayed, quantized heading
  // must also fit in the corridor for its first stretch.
  function visibleSegment(grid,start,end){
    const from=point(grid,start),to=point(grid,end);
    const dx=Math.sign(to.x-from.x),dy=Math.sign(to.y-from.y);
    const nx=Math.abs(to.x-from.x),ny=Math.abs(to.y-from.y);
    let i=start,u=0,v=0;
    while(u<nx||v<ny){
      const cross=(1+u*2)*ny-(1+v*2)*nx;
      const x=cross<=0?dx:0,y=cross>=0?dy:0;
      i=next(grid,i,x,y);
      if(i<0||grid.cells[i])return false;
      if(x)u++;
      if(y)v++;
    }
    return true;
  }
  function route(grid,start,door,player){
    const end=cell(grid,door);
    if(grid.cells[end]!==0)return null;
    const direct=visibleSegment(grid,start,end);
    if(direct&&distance(player,door)<=20)return {state:'here',target:door.id,arrow:null};
    if(direct){
      const arrow=bearing(player,door);
      const [x,y]=directions.find(([x,y])=>bearing({x:0,y:0},{x,y})===arrow);
      // Never require extra floor behind a close door. A straight walk and the
      // rounded first leg must both reach it without passing through a wall.
      const along=((door.x-player.x)*x+(door.y-player.y)*y)/(x*x+y*y);
      const steps=Math.min(Math.ceil(25/grid.step),Math.floor(along/grid.step));
      let i=start;
      for(let k=0;k<steps;k++){
        i=next(grid,i,x,y);
        if(i<0||grid.cells[i])break;
      }
      if(i>=0&&!grid.cells[i]&&visibleSegment(grid,i,end)){
        return {state:'route',target:door.id,arrow};
      }
    }
    const dist=costs(grid,end,start);
    if(!Number.isFinite(dist[start]))return null;
    function candidates(length){
      const options=[];
      for(const [x,y] of directions){
        let i=start,cost=0;
        for(let k=1;k<=Math.ceil(length/grid.step);k++){
          const j=next(grid,i,x,y);
          if(j<0||grid.cells[j])break;
          cost+=x&&y?14:10;
          i=j;
          if(i!==end&&k*grid.step<length)continue;
          if(dist[i]<dist[start]&&dist[i]+cost<=dist[start]+15){
            options.push({x,y,score:dist[i]+cost});
          }
          break;
        }
      }
      return options;
    }
    const full=candidates(25);
    // A close turn is still usable if there is just one way out. Never break
    // ties between opposing routes by reducing the look-ahead distance.
    const options=full.length?full:candidates(12);
    if(!full.length&&options.length!==1)return null;
    const arrow=choose(options);
    if(!arrow)return null;
    return {state:'route',target:door.id,arrow,cost:dist[start]};
  }

  function ray(grid,start,origin,degrees,limit=220,includeEdge=false){
    const theta=degrees*Math.PI/180,x=Math.cos(theta),y=Math.sin(theta);
    let i=start;
    for(let pixels=1;pixels<=limit;pixels++){
      const a=origin.x+Math.round(x*pixels/grid.step),b=origin.y+Math.round(y*pixels/grid.step);
      const j=b*grid.cols+a;
      if(i===j)continue;
      if(a<0||a>=grid.cols||b<0||b>=grid.rows)return null;
      if(i%grid.cols!==a&&Math.floor(i/grid.cols)!==b){
        const u=grid.cells[b*grid.cols+i%grid.cols],v=grid.cells[i-i%grid.cols+a];
        if(u||v){
          if(!includeEdge||u&&u!==2||v&&v!==2||grid.cells[j]&&grid.cells[j]!==2)return null;
          // A blue edge touching a corner ends the ray. Never cross it.
          return {kind:2,pixels};
        }
      }
      i=j;
      if(grid.cells[i])return {kind:grid.cells[i],pixels};
    }
    return null;
  }
  // Only for a not-yet-revealed destination. A blue boundary is not a door.
  function explore(grid,start,entry){
    if(!entry||!entry.projected&&cell(grid,entry)<0)return null;
    // The projected origin can lie outside the current view. It is a bearing
    // reference only, never a traversable cell or an inferred visible door.
    const origin=point(grid,start),back={
      x:Math.floor((entry.x-(grid.x0||0))/grid.step),
      y:Math.floor((entry.y-(grid.y0||0))/grid.step)
    };
    const dx=origin.x-back.x,dy=origin.y-back.y;
    // Sample a fan so a single gap between unrelated pixels cannot win.
    function edgeAt(degrees){
      const hit=ray(grid,start,origin,degrees);
      return hit?.kind===2&&hit.pixels>=25?hit.pixels:null;
    }
    const options=[];
    for(let d=0;d<360;d+=5){
      const angle=d*Math.PI/180,x=Math.cos(angle),y=Math.sin(angle);
      const forward=(dx*x+dy*y)/Math.hypot(dx,dy);
      if(!(forward>.15))continue;
      const length=edgeAt(d);
      if(!length||!edgeAt(d-5)||!edgeAt(d+5))continue;
      const side=directions[Math.round(d/45)%8];
      let i=start;
      for(let n=0;i>=0&&n*grid.step<25;n++){
        i=next(grid,i,...side);
        if(i>=0&&grid.cells[i])i=-1;
      }
      if(i>=0)options.push({x:side[0],y:side[1],score:length-75*forward});
    }
    const arrow=choose(options);
    return arrow?{state:'explore',target:null,arrow}:null;
  }

  // Without a measured entrance, give no directional preference. Look for
  // one clear frontier between two flanks, never for a hidden exit or boss.
  function frontier(grid,start){
    if(grid.cells[start]!==0)return null;
    const origin=point(grid,start),options=[];
    const fan=Array.from({length:72},(_,k)=>ray(grid,start,origin,k*5,220,true));
    const edge=k=>fan[k%72]?.kind===2&&fan[k%72].pixels>=30;
    const split=fan.findIndex((_,i)=>!edge(i));
    if(split<0)return null;
    // Group consecutive samples of a single boundary, including across 0°.
    // Several comparable arcs or no clear eight-way heading mean abstention.
    for(let k=split+1;k<split+72;k++){
      if(!edge(k))continue;
      const start=k,lengths=[];
      do{lengths.push(fan[k%72].pixels);k++;}
      while(edge(k)&&Math.abs(lengths.at(-1)-fan[k%72].pixels)<=Math.max(12,.15*lengths.at(-1)));
      const end=--k;
      if(end-start<4||end-start>23)continue;
      const score=lengths.sort((a,b)=>a-b)[Math.floor(lengths.length/2)];
      if(score*(end-start)*Math.PI/36<30)continue;
      const middle=(start+end)/2,sector=Math.round(middle/9)*9;
      const flank=sign=>[10,12,14,16,18,20,22,24,26].some(delta=>{
        const hit=fan[(Math.round(middle)+72+delta*sign)%72];
        return hit?.kind===1&&hit.pixels<=180;
      });
      if(!flank(-1)||!flank(1))continue;
      options.push({score,side:sector>=start&&sector<=end?directions[sector%72/9]:null});
    }
    options.sort((a,b)=>a.score-b.score);
    if(!options.length||options[1]&&options[1].score-options[0].score<Math.max(15,.2*options[0].score))return null;
    if(!options[0].side)return null;
    const [x,y]=options[0].side;
    return {state:'explore',target:null,arrow:bearing({x:0,y:0},{x,y})};
  }

  function plan(grid,obs,targets){
    if(obs.state!=='located'||!['cemetery','tomb','mausoleum'].includes(obs.zone))return [];
    const start=cell(grid,obs.player);
    if(grid.cells[start]!==0)return [];
    const wanted=obs.zone==='cemetery'?['tomb','mausoleum','tangle']:['cemetery','portal'];
    const valid=[...new Set(targets.filter(id=>wanted.includes(id)))];
    if(!valid.length)return [];
    const visible=valid.map(id=>obs.doors.find(d=>d.id===id)).filter(Boolean);
    if(visible.length)return visible.map(d=>route(grid,start,d,obs.player)).filter(Boolean);
    if(obs.zone!=='cemetery')return [];
    return [explore(grid,start,obs.entry)].filter(Boolean);
  }
  // Resolution changes can close a narrow gap or change the leading step.
  // Never vote through a dissent or a grid which has no path.
  function consensus(plans,visible){
    const choices=[];
    for(const id of visible.length?visible:[null]){
      const group=plans.map(rows=>rows.find(r=>r.target===id));
      const first=group[0];
      if(first&&group.every(r=>r?.state===first.state&&r.arrow===first.arrow)){
        choices.push({state:first.state,target:id,arrow:first.arrow});
      }else if(id)choices.push({state:'marker',target:id,arrow:null});
    }
    return choices;
  }
  // Match only the previous observation within this visit. A translation
  // follows the entry, never the player. Keep no pixels or inferred targets.
  function register({cells,step,cols,rows,x0=0,y0=0},{zone,entry},previous){
    let walls=0;
    for(const v of cells)if(v===1)walls++;
    const stride=Math.ceil(walls/4096),points=[];
    let index=0;
    for(let i=0;i<cells.length;i++){
      if(cells[i]!==1||index++%stride)continue;
      const x=x0+step*(i%cols)-entry.x,y=y0+step*Math.floor(i/cols)-entry.y;
      // Do not reward matching the entry symbol against itself.
      if(x*x+y*y>85*85)points.push(x,y);
    }
    const outline={zone,points:new Int16Array(points)};
    if(previous?.zone!==zone)return {state:'single',outline};
    const offset=Math.round(60/step);
    const shifts=[0,offset,-offset,cols*offset,-cols*offset];
    const hits=shifts.map(()=>0);
    let count=0;
    for(let i=0;i<previous.points.length;i+=2){
      const x=Math.round((entry.x+previous.points[i]-x0)/step);
      const y=Math.round((entry.y+previous.points[i+1]-y0)/step);
      // The true translation and four deliberately wrong ones need the same field of view.
      if(x<cols*.17+offset+2||x>cols*.83-offset-2||y<offset+2||y>=rows-offset-2)continue;
      count++;
      for(let j=0;j<shifts.length;j++){
        const pos=y*cols+x+shifts[j];
        for(let k=pos-cols;k<=pos+cols;k+=cols){
          if(cells[k-1]===1||cells[k]===1||cells[k+1]===1){hits[j]++;break;}
        }
      }
    }
    const [matched,...controls]=hits,alternate=Math.max(...controls);
    // Provisional rejection thresholds. Never use overlap to raise route confidence.
    const state=count<80||points.length<160?'insufficient':
      matched>=.6*count&&matched-alternate>=.25*count?'aligned':'conflict';
    return {state,outline,count,matched,alternate};
  }
  // A local trial from the ring must not propose a long way round the map.
  function probeWheel(frame,obs,base,level){
    const reader=typeof module==='undefined'?TabWheel:require('./tab-wheel');
    const wheel=reader.locate(base);
    if(!wheel)return {state:'located',routes:[]};
    const port=reader.exit(wheel,obs.player,obs.entry);
    const unknown={state:'wheel',routes:[]};
    if(!port)return unknown;
    const door={...port,id:'wheel'};
    const plans=[];
    for(const step of [3,4,5,6]){
      const grid=step===3?base:terrain(frame,step,obs.player,level);
      const start=cell(grid,obs.player);
      if(grid.cells[start]!==0)return unknown;
      const path=route(grid,start,door,obs.player);
      if(!path||(path.cost??0)*step/10>2.65*wheel.radius)return unknown;
      plans.push([path]);
    }
    const [leg]=consensus(plans,['wheel']);
    if(!leg.arrow)return leg.state==='here'?{state:'mouth',routes:[]}:unknown;
    return {
      state:'probe',
      routes:[{target:'wheel',state:'probe',arrow:leg.arrow}],
      side:bearing(wheel,port)
    };
  }
  // Compare *feasible* first legs instead of voting between independently
  // chosen best paths. Every grid must have a path to the SAME measured
  // location and fit the entire candidate leg, with no corner cutting.
  function sharedLeg(grids,player,target){
    return commonStart(grids,player,[target],false);
  }
  function trial(grid,start,x,y,length){
    let i=start,cost=0;
    for(let k=0;k*grid.step<length;k++){
      i=next(grid,i,x,y);
      if(i<0||grid.cells[i])return null;
      cost+=x&&y?14:10;
    }
    return {i,cost};
  }
  function commonStart(grids,player,targets,exploring){
    if(!grids.length||!targets.length)return null;
    // Keep only sixteen trial movements. Discard each cost field before
    // building the next, even when several endings share a junction.
    let trials=[25,12].flatMap(length=>directions.map(([x,y])=>({
      x,y,length,score:0,straight:true,
      turns:exploring?directions.filter(([u,v])=>x*u+y*v>=0).map(([u,v])=>({u,v})):[]
    })));
    for(const grid of grids){
      const start=cell(grid,player);
      if(grid.cells[start]!==0)return null;
      trials=trials.filter(t=>{
        const leg=trial(grid,start,t.x,t.y,t.length);
        if(!leg)return false;
        Object.assign(t,leg);
        t.turns=t.turns.filter(bend=>{
          const later=trial(grid,t.i,bend.u,bend.v,20);
          if(!later)return false;
          Object.assign(bend,later);
          return true;
        });
        return true;
      });
      for(const target of targets){
        const end=cell(grid,target);
        if(!trials.length||grid.cells[end]!==0)return null;
        const dist=costs(grid,end,start);
        if(!Number.isFinite(dist[start])||dist[start]*grid.step/10>2.2*distance(player,target))return null;
        trials=trials.filter(t=>{
          const progress=dist[start]-dist[t.i],extra=t.cost-progress;
          if(progress<=0)return false;
          // A common exploration leg must make progress toward EVERY
          // retained frontier. Measure its overhead in screen pixels so
          // a fine grid and a coarse grid have the same maximum detour.
          if(exploring?progress<t.cost/2||extra*grid.step>60:extra>15)t.straight=false;
          t.turns=t.turns.filter(bend=>{
            const total=t.cost+bend.cost,gain=dist[start]-dist[bend.i];
            return dist[bend.i]<dist[t.i]&&gain>=.8*total&&(total-gain)*grid.step<=80;
          });
          // A short setup step around a corner needs one unambiguous,
          // collision-free continuation with strong combined progress.
          if(!t.straight&&(t.length!==12||!t.turns.length))return false;
          t.score+=Math.max(0,extra)*grid.step/(10*targets.length);
          return true;
        });
      }
    }
    const full=trials.filter(t=>t.length===25);
    if(!full.length&&trials.length!==1)return null;
    const arrow=choose(full.length?full:trials);
    if(!arrow)return null;
    const best=(full.length?full:trials)[0],turn=best.turns.length===1&&best.turns[0];
    const after=turn&&bearing({x:0,y:0},{x:turn.u,y:turn.v});
    if(!best.straight&&(!after||after===arrow))return null;
    const result={arrow,short:!full.length};
    if(after&&after!==arrow)result.after=after;
    return result;
  }
  // A corridor can end at a narrow blue opening. Its two sides may be
  // separated by a caption. Group only adjacent pieces at a similar depth.
  // Aim for the near side of the frontier, never for a point in the fog.
  function passage(grid,player,entry){
    const start=cell(grid,player);
    if(grid.cells[start]!==0||!entry||distance(entry,player)<40)return null;
    const origin=point(grid,start),edges=[],walls=[];
    const forward={x:player.x-entry.x,y:player.y-entry.y};
    const span=Math.ceil(215/grid.step);
    for(let v=-span;v<=span;v++)for(let u=-span;u<=span;u++){
      if(u+origin.x<0||u+origin.x>=grid.cols)continue;
      const value=grid.cells[start+v*grid.cols+u];
      if(value!==1&&value!==2)continue;
      const x=u*grid.step,y=v*grid.step,r=Math.hypot(x,y);
      if(value===1){walls.push({x,y});continue;}
      if(r<42||r>200)continue;
      edges.push({x,y,r});
      if(edges.length>380)return null;
    }
    const options=[];
    for(const seed of edges){
      if(seed.used)continue;
      const component=[seed];
      seed.used=true;
      for(const p of component){
        for(const candidate of edges){
          if(candidate.used||Math.abs(candidate.r-p.r)>15||distance(p,candidate)>29)continue;
          candidate.used=true;
          component.push(candidate);
        }
      }
      if(component.length<9)continue;
      const center=key=>component.reduce((sum,p)=>sum+p[key],0)/component.length;
      const x=center('x'),y=center('y'),r=Math.hypot(x,y);
      if(r<47)continue;
      const ux=x/r,uy=y/r;
      const alignment=(ux*forward.x+uy*forward.y)/Math.hypot(forward.x,forward.y);
      if(alignment<.2)continue;
      const across=p=>p.x*uy-p.y*ux,along=p=>p.x*ux+p.y*uy;
      const lateral=component.map(across);
      const width=Math.max(...lateral)-Math.min(...lateral);
      if(width<28||width>106||component.some(p=>Math.abs(p.r-r)>20))continue;
      let left=0,right=0;
      for(const p of walls){
        const offset=across(p);
        if(along(p)<0||along(p)>r+12||Math.abs(offset)<9||Math.abs(offset)>65)continue;
        if(offset<0)left++;else right++;
      }
      if(left<4||right<4)continue;
      const position={x:Math.round(player.x+x-ux*20),y:Math.round(player.y+y-uy*20)};
      options.push({position,score:r-50*alignment});
    }
    options.sort((a,b)=>a.score-b.score);
    if(!options.length||options[1]&&options[1].score-options[0].score<18)return null;
    return options[0].position;
  }
  // RF-012. Unknown branches can share the same first movement. Resolve
  // only the prefix which is useful for all competitive, reachable ends.
  function junction(grids,player){
    const reader=typeof module==='undefined'?TabFrontier:require('./tab-frontier');
    const base=grids[0],start=cell(base,player);
    if(base.cells[start]!==0)return null;
    let ends=reader.openings(base,player,costs(base,start,-1));
    // A disconnected end is not a candidate destination. A connected
    // end with a different first step still vetoes the common prefix.
    for(const grid of grids.slice(1)){
      if(!ends.length)return null;
      const from=cell(grid,player);
      if(grid.cells[from]!==0)return null;
      const field=costs(grid,from,-1);
      ends=ends.filter(p=>Number.isFinite(field[cell(grid,p)]));
    }
    if(!ends.length)return null;
    const limit=ends[0].cost+Math.max(35,.3*ends[0].cost);
    const alternatives=ends.filter(p=>p.cost<=limit);
    if(alternatives.length>5)return null;
    const leg=commonStart(grids,player,alternatives,true);
    if(!leg)return null;
    return {state:'probe',routes:[{target:'junction',state:'probe',...leg,branches:alternatives.length}]};
  }
  function advance(frame,obs,base,level){
    // A portal is a reason to stop exploring, never proof of a kill.
    if(obs.doors.some(d=>d.id==='portal'))return null;
    const target=passage(base,obs.player,obs.entry||obs.directionOnly);
    const grids=[base,...[4,5,6].map(step=>terrain(frame,step,obs.player,level))];
    if(!target)return junction(grids,obs.player);
    const leg=sharedLeg(grids,obs.player,target);
    if(!leg)return null;
    return {state:'probe',routes:[{target:'passage',state:'probe',...leg}]};
  }
  function analyze(frame,zone,targets,previous,exploring=false){
    const reader=typeof module==='undefined'?TabMap:require('./tab-map');
    if(frame.mask){
      const obs=reader.masked(frame,zone);
      // Allow the common solver without a named entrance only on a fresh
      // exploratory observation. Keep a return, a named door, a contradiction
      // or a previous outline on its dedicated path. Never read a second frame.
      if(exploring&&!previous&&obs.state==='unclear'&&obs.player&&!obs.doors.length&&
         !obs.directionOnly&&(obs.anchors.length||obs.checkpoints.length)&&
         ['asinia','draven','tomb','mausoleum'].includes(targets[0])&&frame.mask.some(bits=>bits&1)){
        return survey(frame,zone,'frontier');
      }
      return project(frame,obs,zone,targets,previous);
    }
    return reader.inspect(frame,(obs,view)=>project(view,obs,zone,targets,previous));
  }
  function project(frame,obs,zone,targets,previous){
    if(obs.zone&&obs.zone!==zone)return {state:'mismatch',routes:[]};
    const interior=zone==='tomb'&&targets[0]==='asinia'||zone==='mausoleum'&&targets[0]==='draven';
    // A named solid doorway with a hidden waypoint can orient a current
    // corridor. It must not be used to register an instance or locate a boss.
    if(interior&&frame.mask&&obs.state==='unclear'&&(obs.entry||obs.directionOnly)){
      const base=terrain(frame,3,obs.player);
      const leg=advance(frame,obs,base,112);
      if(leg)return {...leg,source:'passage'};
    }
    const partial=obs.state==='unclear'&&obs.player&&obs.zone===zone&&previous?.zone===zone;
    if(obs.state!=='located'&&!partial)return {state:obs.state,routes:[]};
    const source=partial?'alignment':obs.zone&&!frame.mask?'title':'context';
    if(!obs.zone){
      if(obs.entry.id==='tangle'?zone!=='cemetery':!['mausoleum','tomb'].includes(zone)){
        return {state:'mismatch',routes:[]};
      }
      obs={...obs,zone};
    }
    const level=wallLevel(frame);
    const base=terrain(frame,3,obs.player,level);
    if(partial){
      const align=typeof module==='undefined'?TabAlign:require('./tab-align');
      const pose=align.locate(base,previous);
      if(!pose||obs.entry&&distance(obs.entry,pose)>6||
         obs.anchors.some(p=>distance(p,pose)>115))return {state:'unaligned',routes:[]};
      const entry=obs.entry||{id:zone==='cemetery'?'tangle':'cemetery',x:pose.x,y:pose.y,projected:true};
      obs={...obs,state:'located',entry};
    }
    const registration=register(base,obs,previous);
    if(registration.state==='conflict'||partial&&registration.state!=='aligned'){
      return {state:'unaligned',routes:[]};
    }
    // Never chain estimates. Recheck each partial view against the last
    // measured entrance. Keep only the markers of this observation.
    if(partial)registration.outline=previous;
    // A portal is a second way back to the same zone, never proof of progress.
    if(targets.includes('cemetery')&&obs.doors.some(d=>d.id==='portal'))targets=['portal',...targets];
    const visible=[...new Set(targets.filter(id=>obs.doors.some(d=>d.id===id)))];
    if(zone==='mausoleum'&&targets[0]==='draven'){
      const wheel=probeWheel(frame,obs,base,level);
      const leg=wheel.state==='located'?advance(frame,obs,base,level):null;
      return {...(leg||wheel),source,entry:obs.entry.id,registration};
    }
    if(zone==='tomb'&&targets[0]==='asinia'){
      const leg=advance(frame,obs,base,level);
      if(leg)return {...leg,source,entry:obs.entry.id,registration};
    }
    const grids=targets.length?[base,...[4,5,6].map(step=>terrain(frame,step,obs.player,level))]:[];
    const plans=grids.map(grid=>plan(grid,obs,targets));
    const routes=consensus(plans,visible);
    // An unresolved tie on one scale may still leave a shared full leg.
    // Never override a concrete dissent, a reported arrival or a missing path.
    for(const row of routes){
      if(row.state!=='marker'||zone!=='cemetery')continue;
      const votes=plans.map(plan=>plan.find(p=>p.target===row.target)).filter(Boolean);
      if(!votes.length||votes.some(v=>!v.arrow||v.arrow!==votes[0].arrow))continue;
      const door=obs.doors.find(d=>d.id===row.target);
      const leg=sharedLeg(grids,obs.player,door);
      if(leg&&!leg.short&&leg.arrow===votes[0].arrow){
        row.state='route';
        row.arrow=leg.arrow;
      }
    }
    if(visible.includes('portal')){
      const rank={here:0,route:1,marker:2};
      routes.sort((a,b)=>rank[a.state]-rank[b.state]);
    }
    // A visible mark and a walkable leg are separate facts. Only locate
    // requested marks in the current drawing, never in the stored outline.
    const marks={};
    for(const row of routes){
      if(row.state!=='marker')continue;
      const door=obs.doors.find(d=>d.id===row.target);
      if(door&&distance(door,obs.player)>20)marks[row.target]=bearing(obs.player,door);
    }
    return {state:routes[0]?.state||'located',routes,marks,source,entry:obs.entry.id,registration};
  }
  // Survey works only with the one-shot adapter, in known non-town scenes.
  // It carries neither an outline nor a heading over to a subsequent read.
  function fieldZone(zone){
    const act=typeof module==='undefined'?Act1:require('./act1');
    const catalog=typeof module==='undefined'?PatternCatalog:require('./catalog');
    return typeof zone==='string'&&zone!=='town'&&
      (Object.hasOwn(act.atlas,zone)||catalog.some(c=>c.id===zone&&!c.disabled));
  }
  function survey(frame,zone,goal){
    const blank=state=>({state,routes:[],source:'survey'});
    if(!fieldZone(zone)||!['frontier','waypoint'].includes(goal))return blank('unsupported');
    const reader=typeof module==='undefined'?TabMap:require('./tab-map');
    const obs=reader.references(frame);
    if(obs.state!=='located')return blank(obs.state);
    const allowed={
      cemetery:['tomb','mausoleum','tangle'],mausoleum:['cemetery','portal'],tomb:['cemetery','portal'],
      hunt:['cemetery'],tangle:['cemetery'],wood:['tangle']
    };
    if(obs.doors.some(d=>!allowed[zone]?.includes(d.id)))return blank('conflict');
    if(goal==='waypoint'&&!obs.waypoint)return blank('noWaypoint');
    const visible=goal==='waypoint'?['waypoint']:[];
    const grids=[3,4,5,6].map(step=>terrain(frame,step,obs.player));
    const plans=grids.map(grid=>{
      const start=cell(grid,obs.player);
      if(grid.cells[start]!==0)return [];
      const leg=goal==='waypoint'?route(grid,start,obs.waypoint,obs.player):frontier(grid,start);
      return leg?[leg]:[];
    });
    const routes=consensus(plans,visible);
    // All zones share this geometry pass. It never names a destination or
    // displaces a local disagreement, a return request or a known portal.
    if(goal==='frontier'&&plans.every(rows=>!rows.length)&&
       !obs.doors.some(d=>d.id==='portal'||distance(d,obs.player)<=20)){
      const leg=junction(grids,obs.player);
      if(leg)return {...leg,source:'survey',marks:{}};
    }
    const marks={};
    if(routes[0]?.state==='marker'&&distance(obs.player,obs.waypoint)>20){
      marks.waypoint=bearing(obs.player,obs.waypoint);
    }
    return {state:routes[0]?.state||'surveyed',source:'survey',routes,marks};
  }
  return {terrain,plan,consensus,register,analyze,fieldZone,survey,sharedLeg,passage};
})();
if(typeof module!=='undefined')module.exports=TabRoute;
