const test=require('node:test');
const assert=require('node:assert/strict');
const Permanents=require('../src/permanents');
const Mission=require('../src/mission');
const Act1=require('../src/act1');

test('Six acts, four passive points in each and 100 Spirit in the whole campaign',()=>{
  const {list,byAct,totals}=Permanents;
  assert.equal(new Set(list.map(p=>p.key)).size,list.length);
  for(let act=1;act<=6;act++){
    assert.equal(byAct(act).filter(p=>p.type==='passive').reduce((n,p)=>n+p.value,0),4,'acto '+act);
  }
  assert.deepEqual(totals({}),{spirit:{got:0,total:100},passive:{got:0,total:24}});
  // The guide of act 1 keeps its own list. Both must say the same.
  assert.deepEqual(byAct(1).map(p=>[p.key,p.gain]).sort(),Act1.critical.map(g=>[g.id,g.reward]).sort());
});

test('Every reward says what it gives, where, how and with which source',()=>{
  const types=['spirit','passive','resistance','life','mana','charm','choice','ascendancy'];
  for(const p of Permanents.list){
    const plan=Mission.plans.get(p.zone);
    assert.equal(plan?.act,p.act,p.id);
    assert.ok(types.includes(p.type)&&p.gain&&p.source&&p.why&&p.area,p.id);
    assert.ok(p.how.length>=2&&p.how.every(step=>/[.]$/.test(step)),p.id);
    assert.match(p.link,/^https:\/\/poe2db\.tw\/sp\/\w+$/);
    assert.equal(p.patch,'1.0.1');
    assert.equal(Number.isInteger(p.value),p.type!=='choice',p.id);
    if(p.claim)assert.ok(p.claim.area!==p.area&&p.claim.text,p.id);
  }
});

test('A choice lists its options and tells whether it can be changed later',()=>{
  for(const p of Permanents.list){
    assert.equal(p.options.length>0,p.type==='choice'||p.type==='charm',p.id);
    assert.notEqual(p.options.length,1,p.id);
    for(const o of p.options)assert.ok(o.name&&o.gain,p.id);
    assert.equal(!!p.swap,p.options.length>0,p.id);
  }
  // Every guide agrees about these two. The other five are told as a doubt.
  const sure=Permanents.list.filter(p=>p.swap.startsWith('Se puede cambiar')).map(p=>p.id);
  assert.deepEqual(sure,['medallion','justice']);
});

test('What could not be confirmed says why, and nothing else carries a doubt',()=>{
  assert.deepEqual(Permanents.list.filter(p=>!p.verified).map(p=>p.id),['blind']);
  for(const p of Permanents.list)assert.equal(!!p.doubt,!p.verified,p.id);
});

test('What comes after the campaign stays apart and is never owed before',()=>{
  const {list,after,pending,totals}=Permanents;
  assert.deepEqual(after.map(p=>p.id).sort(),['ascend3','ascend4','martyr','medved','olroth','uhtred','vorana']);
  assert.equal(new Set([...list,...after].map(p=>p.key)).size,list.length+after.length);
  for(const p of after){
    assert.equal(p.act,7,p.id);
    assert.ok(!p.zone&&!p.area&&p.gain&&p.source&&p.why&&p.how.length>=2&&p.how.every(step=>/[.]$/.test(step)),p.id);
    assert.match(p.link,/^https:\/\/poe2db\.tw\/sp\/\w+$/);
  }
  assert.deepEqual(totals({'mission.uhtred':'done','mission.olroth':'done'}),totals({}));
  assert.ok(!pending({}).some(p=>after.includes(p)));
});

test('Pending and totals follow the marks of the player and never change them',()=>{
  const {list,pending,totals}=Permanents;
  const status={spirit:'done','mission.kabala':'done','mission.jaw':'skip','mission.navali':'na','mission.ignagduk':'locked'};
  const before=JSON.stringify(status);
  const left=pending(status).map(p=>p.key);
  assert.equal(left.length,list.length-4);
  assert.ok(left.includes('mission.ignagduk'));
  assert.deepEqual(totals(status),{spirit:{got:30,total:100},passive:{got:2,total:24}});
  assert.equal(JSON.stringify(status),before);
});

test('Each reward is a step of its own zone and tells what it gives',()=>{
  const keys=new Set([...Mission.plans.values()].flatMap(p=>p.tasks.map(t=>t.key)));
  for(const p of Permanents.list){
    const step=Mission.plans.get(p.zone).tasks.find(t=>t.key===p.key);
    assert.ok(step?.action.includes(p.gain),p.id);
    assert.equal(step.action.includes('sin confirmar'),!p.verified,p.id);
    for(const k of p.needs)assert.ok(keys.has(k),p.id+' '+k);
  }
  // Nobody writes an amount by hand: it would outlive the next patch.
  const {readFileSync}=require('node:fs');
  assert.doesNotMatch(readFileSync(require.resolve('../src/itineraries'),'utf8'),/· \+|\+\d+ (de|%|pasivas)/);
});

test('The boss comes first and the reward waits for its own confirmation',()=>{
  const Campaign=require('../src/campaign');
  const p=Campaign.defaults();
  for(const [zone,boss,reward] of [['blight','blight','gemcrust'],['den','den','armando'],['journey','hartlin','tome'],
    ['whakapanu','shark','lesson'],['prison','forael','justice'],['eye','eye','navali']]){
    p.status={};
    assert.equal(Mission.describe(zone,p).next,'mission.'+boss,zone);
    for(const k of Permanents.list.find(x=>x.id===reward).needs)p.status[k]='done';
    assert.equal(Mission.describe(zone,p).next,'mission.'+reward,zone);
  }
  assert.equal(Mission.milestones(5,p.status).find(m=>m.key==='mission.gemcrust').label,'+40 de espíritu');
});

test('The bog and the canals are reached where game 1.0 has them',()=>{
  const steps=zone=>Mission.plans.get(zone).tasks.map(t=>t.task);
  assert.ok(steps('matlan').includes('ignagduk'));
  assert.ok(steps('jungle').includes('matlan'));
  assert.ok(!steps('barrens').some(id=>['ignagduk','matlan'].includes(id)));
});
