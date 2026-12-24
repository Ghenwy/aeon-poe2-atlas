'use strict';
// A wheel is a small closed island, a clear annulus, four arcs and
// diagonal openings. The floor projection compresses the vertical axis.
const TabWheel=(()=>{
  const aspect=.8;
  const polar=(center,angle,radius)=>({
    x:Math.round(center.x+Math.cos(angle*Math.PI/180)*radius),
    y:Math.round(center.y+Math.sin(angle*Math.PI/180)*radius*aspect)
  });
  const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
  function sample({cells,step,cols,rows,x0=0,y0=0},{x,y}){
    const u=Math.floor((x-x0)/step),v=Math.floor((y-y0)/step);
    return u>=0&&u<cols&&v>=0&&v<rows?cells[v*cols+u]:3;
  }

  // Connected components of wall pixels on the finest grid.
  function islands({cells,cols,rows,step,x0=0,y0=0}){
    const seen=new Uint8Array(cells.length),small=[];
    const queue=new Int32Array(cells.length);
    for(let i=0;i<cells.length;i++){
      if(cells[i]!==1||seen[i])continue;
      queue[0]=i;seen[i]=1;
      let left=cols,right=0,top=rows,bottom=0,n=1;
      for(let j=0;j<n;j++){
        const x=queue[j]%cols,y=Math.floor(queue[j]/cols);
        left=Math.min(x,left);right=Math.max(x,right);
        top=Math.min(y,top);bottom=Math.max(y,bottom);
        for(let v=Math.max(0,y-1);v<=Math.min(rows-1,y+1);v++){
          for(let u=Math.max(0,x-1);u<=Math.min(cols-1,x+1);u++){
            const k=v*cols+u;
            if(!seen[k]&&cells[k]===1){seen[k]=1;queue[n++]=k;}
          }
        }
      }
      const width=(right-left+1)*step,height=(bottom-top+1)*step/aspect;
      if(width<20||width>56||height<20||height>56||Math.abs(width-height)>width*.3)continue;
      small.push({
        x:Math.round((left+right+1)*step/2+x0),
        y:Math.round((top+bottom+1)*step/2+y0),
        inner:(width+height)/4
      });
      if(small.length>256)return [];
    }
    return small;
  }

  function examine(grid,center){
    const {inner}=center;
    if(sample(grid,center)!==0)return null;
    const at=(d,r)=>sample(grid,polar(center,d,r));
    let enclosed=0;
    for(let d=0;d<360;d+=10){
      for(let r=inner*.43;r<=inner*1.33;r++){
        if(at(d,r)===1){enclosed++;break;}
      }
    }
    if(enclosed<33)return null;
    const radii=[];
    for(const axis of [0,90,180,270]){
      const arc=[];
      for(let offset=-20;offset<=20;offset+=4){
        for(let r=Math.round(1.55*inner);r<=5.4*inner;r++){
          const cell=at(axis+offset,r);
          if(!cell)continue;
          if(cell===1&&r>=inner*3)arc.push(r);
          break;
        }
      }
      if(arc.length<8)return null;
      const radius=median(arc);
      if(arc.filter(r=>Math.abs(radius-r)<radius*.16).length<8)return null;
      radii.push(radius);
    }
    const radius=median(radii);
    if(radii.some(r=>Math.abs(r-radius)>radius*.15))return null;
    const ports=[];
    for(const d of [45,135,225,315]){
      let rays=0;
      for(let offset=-6;offset<=6;offset+=2){
        let open=true;
        for(let r=Math.round(radius*.45);r<=radius*1.2;r++){
          if(at(d+offset,r)!==0){open=false;break;}
        }
        if(open)rays++;
      }
      ports.push({...polar(center,d,radius*1.15),rays,open:rays>=3});
    }
    if(ports.filter(p=>p.open).length<3)return null;
    return {x:center.x,y:center.y,radius,ports};
  }

  function locate(grid){
    let wheel=null;
    for(const center of islands(grid)){
      const match=examine(grid,center);
      if(!match)continue;
      if(wheel)return null;
      wheel=match;
    }
    return wheel;
  }
  // This is an exploration choice, never the inferred coordinates of Draven.
  // Near a screen axis both adjacent diagonal exits are plausible.
  function exit(wheel,player,entry){
    if(!wheel||!player||!entry)return null;
    const {x,y,radius,ports}=wheel;
    const here=Math.hypot(player.x-x,(player.y-y)/aspect);
    const dx=x-entry.x,dy=(y-entry.y)/aspect,len=Math.hypot(dx,dy);
    if(here>radius*1.35||here<radius*.25||len<2*radius||
       Math.min(Math.abs(dx),Math.abs(dy))<len*.18)return null;
    return ports.find(p=>p.open&&(p.x-x)*dx>0&&(p.y-y)*dy>0)||null;
  }
  return {locate,exit};
})();
if(typeof module!=='undefined')module.exports=TabWheel;
