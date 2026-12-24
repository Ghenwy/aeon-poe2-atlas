const test=require('node:test');
const assert=require('node:assert/strict');
const Quests=require('../src/quests');
const Mission=require('../src/mission');

const at=text=>{
  const index=Quests.phrases.indexOf(text);
  assert.notEqual(index,-1,text);
  return index;
};
// What the Windows reader hands over: line and phrase, never the text.
const seen=(...lines)=>lines.map((text,line)=>[line,at(text)]);

test('A task proves the steps before it, only under its own mission',()=>{
  assert.deepEqual(Quests.proven(seen('Altares siniestros','Derrota al Rey de las nieblas'),{}),['altars']);
  assert.deepEqual(Quests.proven(seen('Ominous Altars','Talk to Finn'),{}),['altars','mission.king']);
  assert.deepEqual(Quests.proven(seen('Una corona de piedra','Derrota al Rey de las nieblas'),{}),[]);
  assert.deepEqual(Quests.proven(seen('Derrota al Rey de las nieblas'),{}),[]);
  // Several missions in one reading, one of them without news.
  assert.deepEqual(Quests.proven(seen('Lamentos entre lápidas','El rastro de la corrupción','Habla con Leitis',
    'Altares siniestros','Derrota al Rey de las nieblas'),{}),['executioner','altars']);
});

test('Decisions already taken stay and a second reading adds nothing',()=>{
  const lines=seen('Altares siniestros','Habla con Finn');
  assert.deepEqual(Quests.proven(lines,{altars:'done'}),['mission.king']);
  assert.deepEqual(Quests.proven(lines,{altars:'skip','mission.king':'na'}),[]);
  assert.deepEqual(Quests.proven(lines,{altars:'done','mission.king':'done'}),[]);
  assert.deepEqual(Quests.proven([],{}),[]);
  assert.deepEqual(Quests.proven([[0,-1],[1,9999]],{}),[]);
});

test('Being sent to a place never marks what happens there',()=>{
  // "Entra al Mausoleo" was seen in play with Asinia and Draven alive. The horn
  // is asked for before its pieces, and "Habla con Elwynian" opens and closes.
  for(const task of ['Entra al Mausoleo','Entra a la Tumba de la consorte','Explora la Tumba de la consorte',
    'Reconstruye el Cuerno de Vastiri','Habla con Elwynian','Regresa a la caravana','Habla con Alva','Habla con Asala']){
    assert.ok(!Quests.phrases.includes(task),task);
  }
  // A reward is read on the character, not on the list.
  const rewards=['spirit','lute','mission.kabala','mission.letter','mission.ignagduk','mission.venom','mission.yama','mission.veronica','mission.supply'];
  for(const {text,steps=[]} of Quests.known)for(const id of rewards)assert.ok(!steps.includes(id),text+' '+id);
});

test('Every task leads to real steps and no phrase can be taken for another',()=>{
  const steps=new Set([...Mission.plans.values()].flatMap(p=>p.tasks.map(t=>t.key)));
  for(const {text,steps:ids=[]} of Quests.known)for(const id of ids)assert.ok(steps.has(id),text+' '+id);
  assert.equal(new Set(Quests.phrases).size,Quests.phrases.length);
  assert.ok(Quests.phrases.length<=200);
  // Same rule as desktop/src/vision/quests.rs: one misread letter in eight.
  const plain=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
  const opens=(line,phrase)=>{
    let row=Array.from({length:line.length+1},(_,j)=>j);
    [...phrase].forEach((letter,i)=>{
      const next=[i+1];
      for(let j=1;j<=line.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(line[j-1]===letter?0:1));
      row=next;
    });
    return Math.min(...row)<=Math.floor(phrase.length/8);
  };
  for(const a of Quests.phrases)for(const b of Quests.phrases)if(a!==b)assert.ok(!opens(plain(a),plain(b)),a+' / '+b);
});
