'use strict';
// A weak prior for comparing visible openings. Never a source of map tiles,
// a marker, a named objective, an arrival or an executable movement.
const TabPattern=(()=>{
  const data=typeof module==='undefined'?TabPatternData:require('./tab-pattern-data');
  // Exile-UI leveltracker area IDs at the same revision as the sheet hashes.
  // Leave historic p*, the split g2_12 and hostile-only variants unmapped.
  const acts=[
    {2:'clear',3:'mud',4:'wood',5:'red',6:'tangle',7:'cemetery',8:'mausoleum',9:'tomb',
      11:'hunt',12:'frey','13_1':'farms','13_2':'village',14:'walls',15:'manor'},
    {1:'vastiri',2:'traitor',3:'halani','4_1':'keth','4_2':'lost','4_3':'shrines',
      '5_1':'mastodon','5_2':'bones',6:'titans',7:'grotto',8:'deshar','9_1':'mourning',
      '9_2':'spires','10_1':'quarry','10_2':'mine'},
    {1:'marsh','2_1':'barrens',3:'jungle',4:'venom',5:'wetlands','6_1':'machinery',
      '6_2':'sanctum',7:'azak',8:'drowned',9:'molten',11:'apex',12:'kopec',14:'utzaal',
      16:'aggorat',17:'black'},
    {'1_1':'kin','1_2':'warrens','2_1':'kedge','2_2':'journey','3_1':'whakapanu',
      '3_2':'singing','4_1':'eye','4_2':'halls','5_1':'prison','5_2':'solitary',
      7:'shrike',10:'excavation','11_2':'heart'}
  ];
  const zones=new Map();
  acts.forEach((act,i)=>{
    for(const [suffix,zone] of Object.entries(act))zones.set('g'+(i+1)+'_'+suffix,zone);
  });
  const catalog=new Map(),counts={total:data.length,unmapped:0,duplicate:0,context:0,shapes:0,points:0};
  for(const [area,id,parent,border,duplicate,blank,,,dot,radius,ink,near,full,inner] of data){
    const zone=zones.get(area);
    if(!zone){counts.unmapped++;continue;}
    if(duplicate){counts.duplicate++;continue;}
    // White clues, special nodes, diagrams and unanchored details are
    // context only. A dark detail must be a child with a separate point.
    if(blank!==1||id.includes('x')||radius<190||ink<1200||near<220||
        border!=='orange'&&!(border==='dark'&&parent&&dot>=0)){
      counts.context++;continue;
    }
    if(!catalog.has(zone))catalog.set(zone,[]);
    catalog.get(zone).push({id,full,inner,dot});
    counts.shapes++;
    if(dot>=0)counts.points++;
  }
  const stats=Object.freeze({...counts,zones:zones.size,comparable:catalog.size});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const sector=(x,y)=>Math.floor(Math.atan2(x,-y)*4/Math.PI+8.5)%8;
  // Same full and inner angular statistics as the offline generator. No
  // interpolation of missing terrain, no dependence on map translation.
  function describe({cells,cols,step,x0=0,y0=0},entry){
    const bins=new Uint32Array(8192),full=Array(8).fill(0),inner=Array(8).fill(0);
    const walls=[];
    for(let i=0;i<cells.length;i++){
      if(cells[i]!==1)continue;
      const x=x0+(i%cols+.5)*step-entry.x,y=y0+(Math.floor(i/cols)+.5)*step-entry.y;
      const r=Math.floor(Math.hypot(x,y));
      if(r<24||r>=bins.length)continue;
      const d=sector(x,y);
      bins[r]++;full[d]++;walls.push(r*8+d);
    }
    if(walls.length<280)return null;
    let radius=0,n=0;
    while(radius<bins.length&&(n+=bins[radius])<.97*walls.length)radius++;
    if(radius<160)return null;
    let near=0;
    for(const w of walls)if((w>>3)<=.45*radius){inner[w%8]++;near++;}
    if(near<64)return null;
    return {full:full.map(v=>100*v/walls.length),inner:inner.map(v=>100*v/near)};
  }
  // Total variation in two rings. Include all quarter turns and mirrors.
  // An indistinguishable reflection with a different point vetoes its use.
  function match(zone,shape){
    const variants=catalog.get(zone);
    if(!shape||!variants)return null;
    const scores=[];
    for(const sheet of variants)for(const sign of [-1,1])for(let turn=0;turn<8;turn+=2){
      const rotate=i=>(turn+sign*i+8)%8;
      let full=0,inner=0;
      for(let i=0;i<8;i++){
        full+=Math.abs(shape.full[rotate(i)]-sheet.full[i]);
        inner+=Math.abs(shape.inner[rotate(i)]-sheet.inner[i]);
      }
      if(full>68||inner>84)continue;
      scores.push({id:sheet.id,score:(full*.6+inner*.4)/200,dot:sheet.dot<0?-1:rotate(sheet.dot)});
    }
    scores.sort((a,b)=>a.score-b.score);
    if(!scores.length||scores[0].score>.28)return null;
    const close=scores.filter(v=>v.score<=scores[0].score+.07);
    const sheets=new Set(close.map(v=>v.id));
    const axis=close[0].dot;
    if(axis<0||close.some(v=>v.dot!==axis))return {matched:sheets.size,axis:null};
    // A clipped map can make a different orientation look unique. Challenge
    // it by admitting one depleted sector on each competing reference.
    function diluted(a,b,rotate,k,factor){
      let sum=0;
      const scale=100/(100-(1-factor)*b[k]);
      for(let i=0;i<8;i++)sum+=Math.abs(a[rotate(i)]-scale*b[i]*(i===k?factor:1));
      return sum;
    }
    for(const sheet of variants)for(const sign of [-1,1])for(let turn=0;turn<8;turn+=2){
      const rotate=i=>(turn+sign*i+8)%8;
      if(sheet.dot<0)continue;
      const gap=Math.abs(rotate(sheet.dot)-axis);
      if(gap<=1||gap>=7)continue;
      for(let k=0;k<8;k++){
        if(sheet.full[k]+sheet.inner[k]<16)continue;
        for(const factor of [.25,.5]){
          const score=(.6*diluted(shape.full,sheet.full,rotate,k,factor)+
            .4*diluted(shape.inner,sheet.inner,rotate,k,factor))/200;
          if(score<=scores[0].score+.04)return {matched:sheets.size,axis:null};
        }
      }
    }
    // The projected axis must also be within 30 degrees of the observed
    // wall mass from the origin. A balanced ring has no preferred side.
    function supports(histogram){
      let along=0,across=0;
      for(let d=0;d<8;d++){
        const angle=(d-axis)*Math.PI/4;
        along+=Math.cos(angle)*histogram[d];across+=Math.sin(angle)*histogram[d];
      }
      return along>18&&Math.abs(across)<along*Math.tan(Math.PI/6);
    }
    return {matched:sheets.size,axis:supports(shape.full)?axis:null};
  }
  // Mobalytics II independently places the mine's far end toward the
  // upper half. Require *every* sample to support that half, even with no
  // entrance in the crop. Never generalise the mine to the quarry.
  const mine=catalog.get('mine')||[];
  const north=mine.length>=3&&mine.every(s=>[7,0,1].includes(s.dot));
  // Relative evidence only. These layouts can be mirrored or rotated.
  const opposite=new Set(['traitor','keth','marsh','jungle','warrens']);
  function context(zone,grid,obs,from){
    const p=obs.player;
    const previous=from&&dist(p,from)>=45&&dist(p,from)<=450?from:null;
    const entry=obs.entry||obs.origin;
    const shape=entry&&!entry.projected&&catalog.has(zone)?match(zone,describe(grid,entry)):null;
    const radial=shape&&dist(p,entry)>=60&&(opposite.has(zone)||shape.matched>=2);
    const upper=zone==='mine'&&north&&obs.checkpoints?.length>=2&&
      (shape?.axis==null||[7,0,1].includes(shape.axis));
    if(!previous&&!shape&&!upper)return null;
    // A direction to an endpoint may be the opposite of the first physical
    // step. Assess endpoints only, never forbid a necessary detour.
    const evidence={shape:!!shape,upper,avoided:false,ranked:false};
    function assess(end){
      const d=dist(end,p);
      if(previous&&dist(end,previous)+Math.min(.6*d,32)<dist(p,previous)&&
         dist(end,previous)<.8*dist(p,previous)){
        evidence.avoided=true;
        return 'return';
      }
      if(upper&&end.y-p.y>.6*d)return 'against';
      if(radial&&dist(end,entry)+.55*d<dist(p,entry))return 'against';
      if(shape?.axis!=null){
        const angle=shape.axis*Math.PI/4;
        const projection=(end.x-p.x)*Math.sin(angle)-(end.y-p.y)*Math.cos(angle);
        if(projection<-.7*d)return 'against';
        if(projection>.7*d)return 'favor';
      }
      if(upper&&p.y-end.y>.6*d||radial&&dist(end,entry)>dist(p,entry)+.55*d)return 'favor';
      return 'neutral';
    }
    // Never prefer a far-off theoretical alternative over the local turn.
    // If there is no non-returning option, abstain instead of sending the
    // player back to the last measured position.
    function select(ends){
      if(!ends.length)return [];
      const limit=ends[0].cost+Math.max(45,.5*ends[0].cost);
      const viable=ends.filter(e=>e.cost<=limit&&assess(e)!=='return');
      const preferred=viable.some(e=>assess(e)==='favor');
      if(!preferred)return viable;
      const ranked=viable.filter(e=>assess(e)!=='against');
      if(ranked.length!==viable.length)evidence.ranked=true;
      return ranked;
    }
    return {assess,select,previous:!!previous,matched:shape?.matched||0,upper,evidence};
  }
  return {context,match,describe,stats};
})();
if(typeof module!=='undefined')module.exports=TabPattern;
