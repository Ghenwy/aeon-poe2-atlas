// No network. Re-run the browser code with each eligible sheet withheld.
// The label is the sector of a dot, not the identity or location of a boss.
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
import rows from '../src/tab-pattern-data.js';
import mission from '../src/mission.js';

const source=readFileSync(new URL('../src/tab-pattern.js',import.meta.url),'utf8');
const program=new Script(source+'\nTabPattern;');
const compile=TabPatternData=>program.runInNewContext({TabPatternData});
const all=compile(rows);
const counts={};
function evaluate(name,solver,zone,reference,shape){
  const guess=solver.match(zone,shape)?.axis;
  const stats=counts[name]??={exact:0,adjacent:0,perpendicular:0,backwards:0,opposite:0,unknown:0};
  if(guess==null){stats.unknown++;return;}
  const gap=Math.abs(reference-guess);
  stats[['exact','adjacent','perpendicular','backwards','opposite'][Math.min(gap,8-gap)]]++;
}
for(const row of rows){
  const dot=row[8];
  if(dot<0)continue;
  const candidate=compile([row]);
  if(!candidate.stats.points)continue;
  const shape={full:row[12],inner:row[13]};
  const ids=[...mission.plans.keys()].filter(zone=>candidate.match(zone,shape));
  assert.equal(ids.length,1);
  const zone=ids[0];
  const remaining=compile(rows.filter(r=>r!==row));
  assert.equal(remaining.stats.points,all.stats.points-1);
  evaluate('complete',remaining,zone,dot,shape);
  for(let k=0;k<8;k++){
    const dim=hist=>{
      const v=hist.map((n,i)=>i===k?n*.2:n);
      const total=v.reduce((s,n)=>s+n,0);
      return v.map(n=>100*n/total);
    };
    const partial={full:dim(shape.full),inner:dim(shape.inner)};
    evaluate('partial',remaining,zone,dot,partial);
    if(k===dot)evaluate('pointDimmed',remaining,zone,dot,partial);
    const adjacent=hist=>{
      const v=hist.map((n,i)=>i===k||i===(k+1)%8?n*.4:n);
      const total=v.reduce((s,n)=>s+n,0);
      return v.map(n=>100*n/total);
    };
    evaluate('twoSectors',remaining,zone,dot,{full:adjacent(shape.full),inner:adjacent(shape.inner)});
  }
}
assert.equal(Object.values(counts.complete).reduce((a,b)=>a+b),all.stats.points);
console.table(counts);
for(const sample of Object.values(counts)){
  assert.equal(sample.backwards+sample.opposite+sample.perpendicular,0);
  assert.ok(sample.exact>0);
}
