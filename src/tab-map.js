'use strict';
// Pure local recognition. The experimental Windows adapter supplies feature
// flags only. The PNG reader uses a short-lived RGBA buffer.
// The Spanish UI at the pilot scale has small, repeatable high-contrast labels.
const TabMap=(()=>{
  // Approximate ink per row over the lowercase band. No OCR, images or fonts.
  const labels={
    tangle:[61,44,51,41,39,52],
    tomb:[71,49,54,50,47,67],
    mausoleum:[67,48,60,49,45,64],
    mine:[47,42,38,42,40,45],
    cemetery:[87,56,77,56,48,77],
    waypoint:[52,35,36,37,36,46],
    checkpoint:[56,40,45,37,35,49]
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
  // Bit positions are the wire contract with desktop/src/vision/mask.rs.
  const body=4,leftArm=8,rightArm=16,crossRow=32,doorInk=64,white=128;
  const waypoint=256,portalRed=512,portalGold=1024,portal=2048;
  // Both top lights can disappear in a bright patch. The fallback needs
  // the full upper bar, a four-pixel waist, split lower arms and both tails.
  // A single colour, an orange door, or a gap cut by the panel cannot match.
  function lowerCross(mask,i,w){
    const bottom=i+2*w,amber=body|crossRow;
    if(!(mask[i-1]&body)||!(mask[i+1]&body)||!(mask[i+2]&crossRow)||
       !(mask[i+w-2]&crossRow)||!(mask[i+w-1]&crossRow)||
       !(mask[i+w]&body)||!(mask[i+w+2]&body))return false;
    if((mask[bottom]|mask[bottom+1]|mask[i-2*w]|mask[i-2*w+1])&(amber|4096))return false;
    if(!(mask[bottom-3]&leftArm)||!(mask[bottom-1]&crossRow)||!(mask[bottom+2]&body)||
       !(mask[bottom+w-2]&crossRow)||!(mask[bottom+w+3]&amber))return false;
    return !!((mask[bottom+4]&rightArm)||
      ((mask[bottom-2]&crossRow)&&(mask[i+w+1]&body)&&(mask[bottom+w+3]&crossRow)));
  }
  // When the top of the X blends into a bright surface, require evidence
  // from both diagonals, the waist and the empty space between the tips.
  // This uses the same transient color bits, never the centre of the screen.
  function crossShape(mask,i,w,upper,tips){
    if(upper<3||!tips||!(mask[i-1]&body))return false;
    const bottom=i+2*w;
    const amber=body|crossRow;
    if((mask[i-2*w]|mask[bottom]|mask[bottom+1])&amber)return false;
    const left=!!(mask[bottom-3]&leftArm),right=!!(mask[bottom+4]&rightArm);
    // On some backgrounds the lower-right tip blends into orange.
    // Count it only with both splayed tails, the narrow waist and the
    // matching lower row. Do not treat any single amber pixel as a tip.
    const tails=left&&(mask[i+1]&body)&&(mask[i+2]&crossRow)&&
      (mask[i+w]&body)&&(mask[i+w+1]&body)&&(mask[bottom+2]&body)&&
      (mask[bottom-2]&crossRow)&&(mask[bottom-1]&crossRow)&&
      (mask[bottom+w-2]&crossRow)&&(mask[bottom+w+3]&crossRow);
    if(!tails&&(!(mask[i+2]&body)||tips+Number(left)+Number(right)<3))return false;
    let lower=0;
    for(let d=-2;d<=3;d++)if(mask[i+w+d]&(tails?amber:crossRow))lower++;
    return lower>=3&&upper+lower>=8;
  }
  function locate(data,w,h,mask){
    let player=null,exact=false;
    // A panned TAB may put the player outside the central rectangle. F9
    // has already removed the panels and chat area from the mask.
    const inset=mask?Math.round(w*.17):Math.floor(w*.18);
    const top=mask?2:Math.floor(h*.18),bottom=mask?Math.floor(h*.91)-2:h*.82;
    for(let y=top;y<bottom;y++)for(let x=inset;x<w-inset;x++){
      const p=4*(y*w+x);
      if(mask?!(mask[p/4]&body):data[p]<180||data[p]>220||data[p+1]<60||data[p+1]>100||data[p+2]>52)continue;
      const left=p-8*w-8,right=p-8*w+12;
      const tips=mask?Number(!!(mask[left/4]&leftArm))+Number(!!(mask[right/4]&rightArm)):2;
      if(mask?!tips&&!lowerCross(mask,p/4,w):
        data[left]<230||data[right]<230||data[left+1]<170||data[right+1]<170||
        data[left+2]>65||data[right+2]>95)continue;
      let core=0;
      for(let u=p-4*w-8;u<=p-4*w+8;u+=4){
        if(mask?mask[u/4]&crossRow:data[u]>188&&data[u+1]>=65&&data[u+1]<145&&data[u+2]<55)core++;
      }
      const strict=tips===2&&core===5;
      if(!strict&&(!mask||(tips?!crossShape(mask,p/4,w,core,tips):core!==5)))continue;
      if(player&&Math.hypot(player.x-x,player.y-y)>3)return false;
      if(strict||!exact)player={x,y};
      exact||=strict;
    }
    return player;
  }

  function markers(data,w,h,mask){
    const ink=new Uint8Array(w*h),doors=[],waypoints=[],portalLabels=[],clipped=[],checks=[];
    const partialWaypoints=[],partialNames=[];
    // Exclude the side panels and lower HUD from marker recognition.
    const left=Math.round(w*.17),right=Math.round(w*.83),bottom=Math.floor(h*.91);
    const orange=p=>mask?mask[p/4]&doorInk:data[p]>197&&data[p]<=226&&data[p+1]>75&&data[p+1]<=128&&data[p+2]>=30&&data[p+2]<=49;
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
      let streak=0,sum=0,wide=0,short=0;
      for(let x=left;x<right;x++){
        const i=y*w+x,p=4*i;
        if(mask)ink[i]=(mask[i]&white)?1:0;
        else{
          const r=data[p],g=data[p+1],b=data[p+2];
          if(r>130&&g>130&&b>130&&Math.max(r,g,b)-Math.min(r,g,b)<7)ink[i]=1;
        }
        sum+=ink[i]-ink[i-77];
        wide+=ink[i]-ink[i-142];
        if(mask){
          short+=ink[i]-ink[i-93];
          // A blemish in the first line used to discard the whole label
          // before the six-line distance and the symbol could be checked.
          if(Math.abs(short-56)<=2&&ink[i]&&ink[i-92]&&x>=left+92)checks.push({x:x-46,y});
        }
        if(x>=left+141&&ink[i]){
          if(wide>=84&&wide<=90&&ink[i-141])portalLabels.push({x:x-70,y});
          else if(mask&&mask[i-141]===4096&&mask[i-70]!==4096&&sum>=38&&sum<=52){
            if(clipped.length<256)clipped.push({x:x-70,y,partial:true});
          }
        }
        // Locate the text first, then require a separate blue symbol beneath it.
        if(doors.length>40||waypoints.length>40||portalLabels.length>40||checks.length>100){
          ink.fill(0);
          return {anchors:[],doors:[],checkpoints:[],overflow:true};
        }
        if((sum===52||mask&&Math.abs(sum-52)<=2)&&ink[i]&&ink[i-76]){
          const cx=x-39;
          let blue=0,lines=0,sx=0,sy=0,first=0,last=0;
          for(let d=8;d<35;d++){
            const before=blue;
            for(let u=-10;u<=10;u++){
              const q=4*((y+d)*w+cx+u);
              if(mask?mask[q/4]&waypoint:data[q]>126&&data[q+2]>220&&data[q+2]-data[q+1]>=15&&data[q+2]-data[q]>28){
                blue++;sx+=u;sy+=d;
              }
            }
            if(blue>before){lines++;first||=d;last=d;}
          }
          if(blue>=32&&lines>=8){
            // Keep the text origin for entrance matching. Only the measured
            // centroid of the symbol can be used as a temporary destination.
            const dx=Math.round(sx/blue),dy=Math.round(sy/blue);
            const symbol=Math.abs(dx)<=4&&dy>=10&&dy<=28&&blue<=96&&lines<=18&&last-first<=lines?
              {x:cx+dx,y:y+dy,id:'waypoint'}:null;
            waypoints.push({x:cx,y,symbol});
          }else if(mask&&blue>=24&&lines>=5&&Math.abs(sx)<=4*blue&&last-first<=lines&&
            mask[(y+last+4)*w+cx]===4096){
            // Only a corroborator. An icon clipped by the exclusion is
            // never a destination or an anchor for matching future frames.
            partialWaypoints.push({x:cx,y});
          }
        }
        streak=orange(p)?streak+1:0;
        if(streak!==8)continue;
        // A door is a solid orange component, distinct from a point or a portal.
        const cx=x-3;
        if(doors.some(d=>Math.abs(d.x-cx)<12&&Math.abs(d.y-y)<15))continue;
        let area=0,sx=0,sy=0,solid=0,block=0;
        for(let dy=-9;dy<=13;dy++){
          let line=0,run=0;
          for(let dx=-9;dx<=9;dx++){
            if(!orange(4*(i-3+dy*w+dx))){run=0;continue;}
            line=Math.max(line,++run);
            area++;sx+=dx;sy+=dy;
          }
          solid=line>=8?solid+1:0;
          block=Math.max(block,solid);
        }
        const covered=area>=64&&area<112&&block>=5;
        if(covered||area>=112&&area<=178){
          const pt={x:cx+Math.round(sx/area),y:y+Math.round(sy/area)};
          doors.push(covered?{...pt,covered}:pt);
        }
      }
    }
    const anchors=waypoints.filter(pt=>difference(profile(pt.x,pt.y,39),labels.waypoint)<=3);
    // A checkpoint is a corroborating mark, never evidence of a quest or
    // of an entrance. Reject silhouettes without a centred blue symbol.
    const checkpoints=[];
    for(const {x,y} of checks){
      if(difference(profile(x,y,46),labels.checkpoint)>2)continue;
      let blue=0,lines=0,sx=0,sy=0;
      for(let d=6;d<25;d++){
        const before=blue;
        for(let u=-10;u<=10;u++){
          if(!(mask[(y+d)*w+x+u]&waypoint))continue;
          blue++;sx+=u;sy+=d;
        }
        if(blue>before)lines++;
      }
      if(blue<15||blue>32||lines<6||lines>11)continue;
      const dx=Math.round(sx/blue),dy=Math.round(sy/blue);
      if(Math.abs(dx)<=3&&dy>=17&&dy<=22)checkpoints.push({x:x+dx,y:y+dy});
    }
    const found=[];
    // Short captions are especially easy to confuse. Require the extent of
    // the ink as well as a separate identified checkpoint by the door.
    // Coordinates are relative to the measured symbol, never to the zone.
    function pairedCaption({x,y,covered},id,radius){
      const nearby=checkpoints.filter(p=>Math.hypot(p.x-x,p.y-y)<=64);
      if(nearby.length!==1||x-radius-1<left||x+radius+1>=right)return false;
      for(let d=covered?20:11;d<=(covered?29:16);d++){
        if(y-d<15)continue;
        for(let dx=-1;dx<=1;dx++){
          const band=(y-d)*w+x+dx;
          if(ink[band-radius]&&ink[band+radius-2]&&difference(profile(x+dx,y-d,radius),labels[id])<=2)return true;
        }
      }
      return false;
    }
    for(const door of doors){
      if(door.covered){
        // A checkpoint caption can overlap the orange icon, forcing the
        // destination caption one line higher. Demand both the lower block
        // and a second line of text crossing the icon. Never infer an entry.
        const {x,y}=door;
        let overlay=0;
        for(let v=y-13;v<=y-3;v++){
          let across=0;
          for(let u=x-5;u<=x+5;u++)across+=ink[v*w+u];
          if(across>=3)overlay++;
        }
        if(overlay<4)continue;
        const names=['tomb','mausoleum'].filter(id=>{
          for(let d=20;d<=29;d++){
            if(difference(profile(x,y-d,59),labels[id])<=2)return true;
          }
          return false;
        });
        if(mask&&pairedCaption(door,'mine',39))names.push('mine');
        if(names.length===1)found.push({x,y,id:names[0]});
        continue;
      }
      if(mask&&pairedCaption(door,'mine',39)){
        found.push({...door,id:'mine'});
        continue;
      }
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
      }else if(mask){
        // Loot can hide the first row of the Spanish Cemetery caption.
        // The remaining five rows must match exactly above a full door.
        for(let d=11;d<=16;d++){
          const band=profile(door.x,door.y-d,72);
          if(band[0]<25||band[0]>=labels.cemetery[0]||
             difference(band.slice(1),labels.cemetery.slice(1))!==0)continue;
          partialNames.push(door);
          break;
        }
      }
    }
    // A round red/gold return and a solid orange door have the same caption.
    // Only the latter may act as the entry anchor.
    // If the privacy exclusion clips the left side, compare the entire
    // remaining right half to a second, complete entry caption in this view.
    // The portal symbol is still mandatory. Never relax the exclusion.
    function sameCaption(x,y){
      const entry=found.find(d=>d.id==='cemetery');
      if(!entry)return false;
      for(let d=11;d<=16;d++){
        let delta=0,inkCount=0;
        for(let v=0;v<6;v++)for(let u=0;u<=70;u++){
          const bit=ink[(y+v)*w+x+u];
          delta+=Math.abs(bit-ink[(entry.y-d+v)*w+entry.x+u]);
          inkCount+=bit;
        }
        if(inkCount>=170&&delta<=8)return true;
      }
      return false;
    }
    if(clipped.length<256&&found.some(d=>d.id==='cemetery'))portalLabels.push(...clipped);
    for(const {x,y,partial} of portalLabels){
      if(partial?!sameCaption(x,y):difference(profile(x,y,72),labels.cemetery)>6)continue;
      let red=0,gold=0,colored=0,lines=0;
      for(let v=7;v<=19;v++){
        const before=colored;
        for(let u=-7;u<=7;u++){
          const i=(y+v)*w+x+u;
          if(mask){
            if(!(mask[i]&portal))continue;
            if(mask[i]&portalRed)red++;
            if(mask[i]&portalGold)gold++;
          }else{
            const p=4*i,r=data[p],g=data[p+1],b=data[p+2];
            if(r<=220||b>90)continue;
            if(g<90&&b<80)red++;
            if(g>=160&&r>226)gold++;
          }
          colored++;
        }
        if(colored>before)lines++;
      }
      if(red>=5&&gold>=4&&colored>=28&&lines>=7){
        found.push({id:'portal',x,y:y+13});
      }
    }
    const clippedPins=partialWaypoints.filter(pt=>difference(profile(pt.x,pt.y,39),labels.waypoint)===0);
    const pins=anchors.concat(clippedPins);
    const interiorHint=partialNames.length===1&&pins.length===1&&
      Math.hypot(partialNames[0].x-pins[0].x,partialNames[0].y-pins[0].y)<=115?partialNames[0]:null;
    ink.fill(0);
    // An isolated door next to a real waypoint is a possible diagram origin.
    // Never give an unnamed mark an identity, register it or route to it.
    const pin=anchors.length===1&&anchors[0].symbol;
    const near=pin&&doors.filter(d=>!d.covered&&Math.hypot(d.x-pin.x,d.y-pin.y)<=90);
    const origin=near?.length===1?near[0]:undefined;
    return {anchors,doors:found,checkpoints,interiorHint,origin};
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
  function recognize(data,w,h,mask,context){
    // No title, UI or game-process lookup in the cropped F9 path.
    const zone=mask?context:title(data,w,h);
    const player=locate(data,w,h,mask);
    if(!player)return zone?{state:'unclear',zone}:{state:'unsupported'};
    const {anchors,doors,overflow,interiorHint,checkpoints}=markers(data,w,h,mask);
    if(overflow)return {state:'unclear',zone};
    const exterior=zone==='cemetery'||!zone&&doors.some(d=>d.id==='tangle');
    const entryId=exterior?'tangle':'cemetery';
    const entry=doors.find(d=>d.id===entryId);
    // The cemetery label can corroborate an interior but cannot name it.
    if(!zone&&!entry)return {state:'unsupported'};
    if(new Set(doors.map(d=>d.id)).size!==doors.length||
      doors.some(d=>!(exterior?['tangle','tomb','mausoleum']:['cemetery','portal']).includes(d.id))){
      return {state:'conflict',zone};
    }
    if(anchors.length>1||entry&&anchors.length&&Math.hypot(entry.x-anchors[0].x,entry.y-anchors[0].y)>115){
      return {state:'conflict',zone};
    }
    // A unique cross and a missing landmark may be checked against measured
    // walls from this visit. A conflicting landmark cannot be overridden.
    if(!entry||!anchors.length){
      const directionOnly=mask&&!exterior&&!entry?interiorHint:null;
      return {state:'unclear',zone,player,doors,entry,anchors,directionOnly,checkpoints};
    }
    return {state:'located',zone,player,entry,doors};
  }
  function validMask({width,height,mask}){
    return mask instanceof Uint16Array&&Number.isInteger(width)&&Number.isInteger(height)&&
      width>=960&&height>=540&&width<=5120&&height<=2880&&width*height<=9000000&&
      mask.length===width*height;
  }
  function masked(frame,context){
    if(!['cemetery','tomb','mausoleum'].includes(context)||!validMask(frame))return {state:'invalid'};
    const {width,height,mask}=frame;
    return recognize(null,width,height,mask,context);
  }
  function references(frame){
    if(!validMask(frame))return {state:'invalid'};
    const {width,height,mask}=frame;
    const player=locate(null,width,height,mask);
    if(player===false)return {state:'noCross',reason:'ambiguousCross'};
    if(!player)return {state:'noCross'};
    const {anchors,doors,checkpoints,overflow,origin}=markers(null,width,height,mask);
    if(overflow||anchors.length>1||new Set(doors.map(d=>d.id)).size!==doors.length)return {state:'conflict',player};
    const waypoint=anchors[0]?.symbol;
    if(!waypoint&&!checkpoints.length)return {state:'noReference',player,doors};
    return {state:'located',player,waypoint,checkpoints,doors,origin};
  }
  return {inspect,masked,references,read:frame=>inspect(frame,obs=>obs)};
})();
if(typeof module!=='undefined')module.exports=TabMap;
