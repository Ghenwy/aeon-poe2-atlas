'use strict';
// A single preceding observation with a measured entry can explain a pan.
// Translation only. No scaling, mirroring or accumulation of uncertain poses.
const TabAlign=(()=>{
  // Vote on translations of a bounded sample. A sparse outline has at most
  // 4096 pairs. Sample only the old side so both views need not share a stride.
  function peaks({cells,cols,rows,step},points){
    if(step!==3||points.length<320||points.length>8192||points.length%2)return [];
    const old=[],stride=Math.ceil(points.length/600);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(let i=0;i<points.length;i+=stride*2){
      const x=Math.round(points[i]/step),y=Math.round(points[i+1]/step);
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);
      minY=Math.min(minY,y);maxY=Math.max(maxY,y);
      old.push({x,y});
    }
    const width=cols+maxX-minX,height=rows+maxY-minY;
    if(width*height>4000000||maxX-minX<35||maxY-minY<30)return [];
    const walls=[];
    for(let i=0;i<cells.length;i++)if(cells[i]===1){
      walls.push(Math.floor(i/cols)*width+i%cols);
      if(walls.length>24000)return [];
    }
    if(walls.length<160)return [];
    const votes=new Uint16Array(width*height);
    for(const {x,y} of old){
      const start=(maxY-y)*width+maxX-x;
      for(let j=0;j<walls.length;j++)votes[start+walls[j]]++;
    }
    let peak=0;
    for(let i=0;i<votes.length;i++)peak=Math.max(peak,votes[i]);
    const threshold=Math.max(16,old.length*.075,peak*.22),options=[];
    for(let i=0;i<votes.length;i++)if(votes[i]>=threshold){
      options.push({x:i%width-maxX,y:Math.floor(i/width)-maxY,score:votes[i]});
      if(options.length>2048)return [];
    }
    const selected=[];
    for(const option of options.sort((a,b)=>b.score-a.score)){
      if(selected.some(p=>Math.max(Math.abs(p.x-option.x),Math.abs(p.y-option.y))<=3))continue;
      selected.push(option);
      if(selected.length===16)break;
    }
    return selected;
  }

  function verify({cells,cols,rows,step,x0=0,y0=0},points,offset){
    let matched=0,common=0;
    const blocks=new Set();
    for(let i=0;i<points.length;i+=2){
      const x=offset.x+Math.round(points[i]/step),y=offset.y+Math.round(points[i+1]/step);
      if(x<cols*.17+2||x>=cols*.83-2||y<2||y>=rows-2)continue;
      common++;
      const pos=y*cols+x;
      for(let k=pos-cols;k<=pos+cols;k+=cols){
        if(cells[k-1]===1||cells[k]===1||cells[k+1]===1){
          matched++;
          blocks.add(Math.floor(x/32)+256*Math.floor(y/32));
          break;
        }
      }
    }
    return {x:x0+offset.x*step,y:y0+offset.y*step,matched,common,blocks:blocks.size};
  }

  function locate(grid,previous){
    if(!previous?.points)return null;
    const points=previous.points;
    const candidates=peaks(grid,points).map(p=>verify(grid,points,p))
      .sort((a,b)=>b.matched-a.matched);
    const [best,second]=candidates;
    if(!best||best.blocks<6||best.matched<Math.max(145,points.length*.12)||
       best.matched<best.common*.7||second&&second.matched>=best.matched*.74)return null;
    return {...best,alternate:second?.matched||0};
  }
  return {locate};
})();
if(typeof module!=='undefined')module.exports=TabAlign;
