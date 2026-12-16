'use strict';
// Local TAB experiment. Only a supplied RGBA buffer, never a screen or game API.
// The Spanish UI at the pilot scale has small, repeatable high-contrast labels.
const TabMap=(()=>{
  // Approximate ink per row over the lowercase band. No OCR, images or fonts.
  const labels={
    tangle:[61,44,51,41,39,52],
    tomb:[71,49,54,50,47,67],
    mausoleum:[67,48,60,49,45,64],
    cemetery:[87,56,77,56,48,77],
    waypoint:[52,35,36,37,36,46]
  };
  function difference(rows,reference){
    return reference.reduce((sum,value,j)=>sum+Math.abs(value-rows[j]),0);
  }
  function title(data,w,h){
    const rows=[];
    for(let y=0;y<Math.min(120,h);y++){
      let ink=0;
      for(let p=4*((y+1)*w-360);p<4*(y+1)*w;p+=4){
        if(data[p]>110&&data[p]<154&&data[p+1]>67&&data[p+1]<100&&data[p+2]<35)ink++;
      }
      rows.push(ink);
    }
    const band=rows.findIndex(n=>n>70);
    if(band<0||band+12>rows.length)return null;
    const counts=rows.slice(band,band+12);
    if(difference(counts,[101,110,76,63,67,58,57,60,56,60,94,101])<=50)return 'cemetery';
    if(difference(counts,[85,85,61,50,50,49,57,52,52,59,79,87])<=36)return 'tomb';
    return null;
  }

  // The upper arms of the small amber X can remain visible even when the
  // lower half is covered by a label. A second plausible X vetoes the result.
  function locate(data,w,h){
    let player=null;
    for(let y=Math.floor(h*.18);y<h*.82;y++)for(let x=Math.floor(w*.18);x<w*.82;x++){
      const p=4*(y*w+x);
      if(data[p]<180||data[p]>220||data[p+1]<60||data[p+1]>100||data[p+2]>52)continue;
      const left=p-8*w-8,right=p-8*w+12;
      if(data[left]<230||data[right]<230||data[left+1]<170||data[right+1]<170||
        data[left+2]>65||data[right+2]>95)continue;
      let core=0;
      for(let u=p-4*w-8;u<=p-4*w+8;u+=4){
        if(data[u]>188&&data[u+1]>=65&&data[u+1]<145&&data[u+2]<55)core++;
      }
      if(core!==5)continue;
      if(player&&Math.hypot(player.x-x,player.y-y)>3)return null;
      player={x,y};
    }
    return player;
  }

  function markers(data,w,h){
    const ink=new Uint8Array(w*h),doors=[],waypoints=[],portalLabels=[];
    // Exclude the side panels and lower HUD from marker recognition.
    const left=Math.round(w*.17),right=Math.round(w*.83),bottom=Math.floor(h*.91);
    const orange=p=>data[p]>197&&data[p]<=226&&data[p+1]>75&&data[p+1]<=128&&data[p+2]>=30&&data[p+2]<=49;
    function profile(x,y,radius){
      const rows=[];
      for(let d=0;d<6;d++){
        let total=0;
        for(let i=(y+d)*w+x-radius;i<=(y+d)*w+x+radius;i++)total+=ink[i];
        rows.push(total);
      }
      return rows;
    }
    for(let y=15;y<bottom;y++){
      let streak=0,sum=0,wide=0;
      for(let x=left;x<right;x++){
        const i=y*w+x,p=4*i;
        const r=data[p],g=data[p+1],b=data[p+2];
        if(r>130&&g>130&&b>130&&Math.max(r,g,b)-Math.min(r,g,b)<7)ink[i]=1;
        sum+=ink[i]-ink[i-77];
        wide+=ink[i]-ink[i-142];
        if(x>=left+141&&wide>=84&&wide<=90&&ink[i]&&ink[i-141]){
          portalLabels.push({x:x-70,y});
        }
        // Locate the text first, then require a separate blue symbol beneath it.
        if(doors.length>40||waypoints.length>40||portalLabels.length>40)return {anchors:[],doors:[]};
        if(sum===52&&ink[i]&&ink[i-76]){
          const cx=x-39;
          let blue=0,lines=0;
          for(let d=8;d<35;d++){
            const before=blue;
            for(let u=-10;u<=10;u++){
              const q=4*((y+d)*w+cx+u);
              if(data[q]>126&&data[q+2]>220&&data[q+2]-data[q+1]>=15&&data[q+2]-data[q]>28)blue++;
            }
            if(blue>before)lines++;
          }
          if(blue>=32&&lines>=8)waypoints.push({x:cx,y});
        }
        streak=orange(p)?streak+1:0;
        if(streak!==8)continue;
        // A door is a solid orange component, distinct from a point or a portal.
        const cx=x-3;
        if(doors.some(d=>Math.abs(d.x-cx)<12&&Math.abs(d.y-y)<15))continue;
        let area=0,sx=0,sy=0;
        for(let dy=-9;dy<=13;dy++)for(let dx=-9;dx<=9;dx++){
          if(!orange(4*(i-3+dy*w+dx)))continue;
          area++;sx+=dx;sy+=dy;
        }
        if(area>=112&&area<=178)doors.push({x:cx+Math.round(sx/area),y:y+Math.round(sy/area)});
      }
    }
    const anchors=waypoints.filter(pt=>difference(profile(pt.x,pt.y,39),labels.waypoint)<=3);
    const found=[];
    for(const door of doors){
      const scores=['tangle','tomb','mausoleum','cemetery'].map(id=>{
        let score=Infinity;
        for(let d=11;d<=16;d++){
          const counts=profile(door.x,door.y-d,id==='cemetery'?72:59);
          score=Math.min(score,difference(counts,labels[id]));
        }
        return {id,score};
      }).sort((a,b)=>a.score-b.score);
      const best=scores[0];
      if(best.score<=(best.id==='cemetery'?18:6)&&scores[1].score-best.score>=5){
        found.push({...door,id:best.id});
      }
    }
    // A round red/gold return and a solid orange door have the same caption.
    // Only the latter may act as the entry anchor.
    for(const {x,y} of portalLabels){
      if(difference(profile(x,y,72),labels.cemetery)>6)continue;
      let red=0,gold=0,colored=0,lines=0;
      for(let v=7;v<=19;v++){
        const before=colored;
        for(let u=-7;u<=7;u++){
          const p=4*((y+v)*w+x+u),r=data[p],g=data[p+1],b=data[p+2];
          if(r<=220||b>90)continue;
          if(g<90&&b<80)red++;
          if(g>=160&&r>226)gold++;
          colored++;
        }
        if(colored>before)lines++;
      }
      if(red>=5&&gold>=4&&colored>=28&&lines>=7){
        found.push({id:'portal',x,y:y+13});
      }
    }
    return {anchors,doors:found};
  }

  // Match two distinct tones from the same UI palette. A scene highlight,
  // a different gamma curve or a weak match must not change the thresholds.
  function brightness(data,w){
    const high=new Uint16Array(25),low=new Uint16Array(25);
    for(let y=0;y<120;y++){
      for(let p=4*((y+1)*w-360);p<4*(y+1)*w;p+=4){
        const r=data[p],g=data[p+1],b=data[p+2];
        if(r-g===50&&g-b===63&&Math.abs(r-135)<=12)high[r-135+12]++;
        if(r-g===38&&g-b===47&&Math.abs(r-98)<=12)low[r-98+12]++;
      }
    }
    let shift;
    for(let i=0;i<high.length;i++){
      if(high[i]<150||low[i]<60)continue;
      if(shift!==undefined)return 0;
      shift=i-12;
    }
    return shift||0;
  }
  function inspect({data,width:w,height:h},visit){
    if(!Number.isInteger(w)||!Number.isInteger(h)||w<480||h<320||w*h>9000000||
       data?.length!==4*w*h)return visit({state:'invalid'});
    const shift=brightness(data,w);
    const pixels=shift?new Uint8ClampedArray(data):data;
    try{
      if(shift)for(let i=0;i<pixels.length;i+=4){
        pixels[i]-=shift;pixels[i+1]-=shift;pixels[i+2]-=shift;
      }
      return visit(recognize(pixels,w,h),{data:pixels,width:w,height:h});
    }finally{
      if(shift)pixels.fill(0);
    }
  }
  function recognize(data,w,h){
    const zone=title(data,w,h);
    const player=locate(data,w,h);
    if(!player)return zone?{state:'unclear',zone}:{state:'unsupported'};
    const {anchors,doors}=markers(data,w,h);
    const entryId=zone==='cemetery'?'tangle':'cemetery';
    const entry=doors.find(d=>d.id===entryId);
    // The cemetery label can corroborate an interior but cannot name it.
    if(!zone&&!entry)return {state:'unsupported'};
    if(new Set(doors.map(d=>d.id)).size!==doors.length||
      doors.some(d=>!(zone==='cemetery'?['tangle','tomb','mausoleum']:['cemetery','portal']).includes(d.id))){
      return {state:'conflict',zone};
    }
    if(!entry||anchors.length!==1||Math.hypot(entry.x-anchors[0].x,entry.y-anchors[0].y)>115){
      return {state:'unclear',zone};
    }
    return {state:'located',zone,player,entry,doors};
  }
  return {inspect,read:frame=>inspect(frame,obs=>obs)};
})();
if(typeof module!=='undefined')module.exports=TabMap;
