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
  assert.deepEqual(byAct(1).map(p=>p.key).sort(),Act1.critical.map(g=>g.id).sort());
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

test('A choice lists its options and only a choice can be changed later',()=>{
  for(const p of Permanents.list){
    assert.equal(p.options.length>0,p.type==='choice'||p.type==='charm',p.id);
    assert.notEqual(p.options.length,1,p.id);
    for(const o of p.options)assert.ok(o.name&&o.gain,p.id);
    if(p.changeable)assert.ok(p.options.length,p.id);
  }
});

test('What could not be confirmed says why, and nothing else carries a doubt',()=>{
  assert.deepEqual(Permanents.list.filter(p=>!p.verified).map(p=>p.id),['blind']);
  for(const p of Permanents.list)assert.equal(!!p.doubt,!p.verified,p.id);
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
