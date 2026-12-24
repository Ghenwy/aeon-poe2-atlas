'use strict';
// A synthetic T junction whose corridor opens at one end or both.
// Move the projection, never the game. UI markers stay upright when rotating.
function junctionCase({turns=0,position=[0,0],left=true,right=true,barrier=false,
    exclude=false,entry=true,waypoint=true,unseen=false,early=false,offset=[0,0]}={}){
  const width=1440,height=900,mask=new Uint16Array(width*height);
  const x=720+offset[0],y=450+offset[1],cos=[1,0,-1,0][turns],sin=[0,1,0,-1][turns];
  const project=(u,v)=>[x+cos*(u-position[0])-sin*(v-position[1]),
                          y+sin*(u-position[0])+cos*(v-position[1])];
  const put=(u,v,b)=>{if(u>=0&&u<width&&v>=0&&v<height)mask[v*width+u]|=b;};
  for(let u=-166;u<=166;u++)for(let v=early?-46:-252;v<=150;v++){
    const a=Math.abs(u),b=Math.abs(v+225);
    let kind=0;
    if(v>=-201&&a>=21&&a<=24||a<=24&&v>=147)kind=1;
    if(early){
      if(a<=21&&v<=-43)kind=2;
    }else{
      if(v<=-249||a>=21&&v>=-201&&v<=-198)kind=1;
      if(a>=163&&b<=24)kind=(!unseen&&(u<0?left:right))?2:1;
    }
    if(Math.abs(v+42)<2&&a<=23&&(exclude||barrier))kind=exclude?4096:1;
    if(kind)put(...project(u,v),kind);
  }
  function text(u,v,counts,last){
    counts.forEach((n,row)=>{
      for(let j=0;j<n-1;j++)put(u+j,v+row,128);
      put(u+last,v+row,128);
    });
  }
  const [a,b]=project(0,125);
  if(entry){
    text(a-70,b-13,[87,56,77,56,48,77],141);
    for(let j=-7;j<=7;j++)for(let k=-4;k<=4;k++)put(a+k,b+j,64);
  }
  if(waypoint){
    text(a-37,b+19,[52,35,36,37,36,46],76);
    for(let k=-4;k<=4;k++)for(let j=-3;j<=3;j++)put(a+j,b+32+k,256);
  }
  put(x,y,4);
  put(x-2,y-2,8);
  put(x+3,y-2,16);
  for(let d=-2;d<=2;d++)put(x+d,y-1,32);
  return {width,height,mask};
}
if(typeof module!=='undefined')module.exports=junctionCase;
