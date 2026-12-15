'use strict';
// Coordinates relative to the entrance on a normalized grid, y down.
// Inputs are explicit observations, never screen captures.
const {bearing}=require('./engine');
function transform(p,turn,mirror) {
  let x=mirror?-p.x:p.x, y=p.y;
  for(let i=0;i<turn;i++) [x,y]=[-y,x];
  return {x,y};
}
function infer(patterns,observations,tolerance=0.1) {
  const matches=[];
  if (!observations.length) return {status:'INSUFFICIENT_DATA',arrow:null,matches};
  for(const pattern of patterns) {
    for(const turn of pattern.turns) for(const mirror of pattern.mirrors) {
      const project=p=>transform(p,turn,mirror);
      const consistent=observations.every(({id,x,y})=>{
        const p=pattern.landmarks[id];
        if(!p) return false;
        const t=project(p);
        return Math.hypot(x-t.x,y-t.y)<=tolerance;
      });
      if(consistent) matches.push({id:pattern.id,turn,mirror,
        arrow:pattern.step?bearing({x:0,y:0},project(pattern.step)):null});
    }
  }
  if(!matches.length) return {status:'UNKNOWN_LAYOUT',arrow:null,matches};
  const arrows=new Set(matches.map(m=>m.arrow));
  const arrow=arrows.size===1 ? matches[0].arrow : null;
  return {status:arrow?'CONSENSUS':'INSUFFICIENT_DATA',arrow,matches};
}
module.exports={infer};
