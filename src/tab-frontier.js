'use strict';
// A blue boundary is the limit of the observation. Work in the finest grid,
// with the whole connected floor available. Never project a tile beyond it.
const TabFrontier=(()=>{
  function openings(grid,player,cost){
    const {step,cols,rows,cells,x0=0,y0=0}=grid;
    const visited=new Uint8Array(cells.length),ends=[];
    const gap=Math.ceil(7/step),reach=Math.ceil(22/step);
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    // Reject boundary fragments without an outline on each side.
    function abutment(p){
      let walls=0;
      for(let y=Math.max(0,p.y-reach);y<=Math.min(rows-1,p.y+reach);y++){
        for(let x=Math.max(0,p.x-reach);x<=Math.min(cols-1,p.x+reach);x++){
          if(cells[y*cols+x]===1&&Math.hypot(x-p.x,y-p.y)<=reach&&++walls>=3)return true;
        }
      }
      return false;
    }
    function cluster(start){
      const group=[{x:start%cols,y:Math.floor(start/cols)}];
      visited[start]=1;
      for(const p of group){
        for(let y=Math.max(0,p.y-gap);y<=Math.min(rows-1,p.y+gap);y++){
          for(let x=Math.max(0,p.x-gap);x<=Math.min(cols-1,p.x+gap);x++){
            const i=y*cols+x;
            if(visited[i]||cells[i]!==2||Math.hypot(x-p.x,y-p.y)>gap)continue;
            visited[i]=1;
            group.push({x,y});
          }
        }
      }
      return group;
    }
    function inspect(group){
      if(group.length<8||group.length>160)return;
      let a,b,span=0;
      for(let i=1;i<group.length;i++)for(let j=0;j<i;j++){
        const w=dist(group[i],group[j]);
        if(w>span){span=w;a=group[i];b=group[j];}
      }
      if(span*step<24||span*step>155||!abutment(a)||!abutment(b))return;
      const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      const nx=(a.y-b.y)/span,ny=(b.x-a.x)/span;
      // Use a measured edge point. A chord can pass through unrevealed space.
      let center=a;
      for(const p of group){
        if(Math.abs((p.x-a.x)*nx+(p.y-a.y)*ny)>Math.max(4,.3*span))return;
        if(dist(p,mid)<dist(center,mid))center=p;
      }
      function approach(sign){
        let entered=false,target;
        for(let d=1;d<=Math.ceil(20/step);d++){
          const x=center.x+Math.round(sign*nx*d),y=center.y+Math.round(sign*ny*d);
          if(x<0||x>=cols||y<0||y>=rows)return;
          const i=y*cols+x;
          if(!entered&&cells[i]===2)continue;
          if(cells[i]!==0||!Number.isFinite(cost[i]))return;
          entered=true;
          target={x:x0+x*step+Math.floor(step/2),y:y0+y*step+Math.floor(step/2),
            cost:cost[i]*step/10};
        }
        return target;
      }
      const one=approach(1),two=approach(-1);
      // A boundary surrounded on both sides by reachable floor is a poor landmark.
      if(!!one===!!two)return;
      const target=one||two;
      if(dist(target,player)<25)return;
      ends.push(target);
    }
    for(let i=0;i<cells.length;i++){
      if(cells[i]===2&&!visited[i])inspect(cluster(i));
    }
    return ends.sort((a,b)=>a.cost-b.cost);
  }
  return {openings};
})();
if(typeof module!=='undefined')module.exports=TabFrontier;
