'use strict';
// Abstract one-shot mask. Lines, bands and a cross, never a game asset.
function surveyCase({sector=0,waypoint=true,control=true,obstacle=0,opposite=false,
  faded=false,duplicate=false,missing=false,misplaced=false,partial=false,
  second=false,cut=false,dx=0,dy=0}={}){
  const width=960,height=540,mask=new Uint16Array(width*height);
  const x=480+dx,y=270+dy;
  const cos=Math.cos(Math.PI*sector/4),sin=Math.sin(Math.PI*sector/4);
  function paint(u,v,flag){mask[u+width*v]|=flag;}
  for(let i=-190;i<=190;i++)for(let j=-190;j<=190;j++){
    const u=i*cos+j*sin,v=j*cos-i*sin;
    let kind=0;
    if(Math.abs(v)>=57&&Math.abs(v)<60&&Math.abs(u)<129)kind=1;
    if(Math.abs(v)<=58){
      if(u<=-110&&u>=-116)kind=opposite?2:1;
      if(u>=110&&u<=116&&(!partial||Math.abs(v)<8))kind=2;
      if(Math.abs(u-36)<=3&&obstacle)kind=obstacle;
    }
    if(kind)paint(x+i,y+j,kind);
  }
  function cross(u,v){
    paint(u,v,4);
    paint(u-2,v-2,8);
    paint(u+3,v-2,16);
    for(let d=-2;d<=2;d++)paint(u+d,v-1,32);
  }
  if(!missing)cross(x,y);
  if(second)cross(x+44,y+32);
  function label(u,v,counts,last){
    counts.forEach((n,row)=>{
      for(let j=0;j<n-1;j++)paint(u+j,v+row,128);
      paint(u+last,v+row,128);
    });
  }
  function pin(u,v){
    label(u-37,v-13,[52,35,36,37,36,46],76);
    if(!faded)for(let k=-4;k<=4;k++)for(let j=-3;j<=3;j++)paint(u+j,v+k,256);
  }
  const away=waypoint===true?75:waypoint;
  if(waypoint)pin(x+Math.round(away*cos),y+Math.round(away*sin));
  if(duplicate)pin(270,360);
  if(control){
    label(213,120,[56,40,45,37,35,49],92);
    if(!faded)for(let k=0;k<8;k++)for(let j=-1;j<=1;j++)paint(259+j+(misplaced?7:0),136+k,256);
  }
  if(cut)for(let i=122;i<=157;i++)mask.fill(4096,i*width+200,i*width+303);
  return {width,height,mask};
}
if(typeof module!=='undefined')module.exports=surveyCase;
