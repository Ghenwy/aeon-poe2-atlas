const test=require('node:test');
const assert=require('node:assert/strict');
const Left=require('../src/left');
const Areas=require('../src/areas');
const Permanents=require('../src/permanents');

// Same shape as src/permanents.js, with only what the order looks at.
const items=[
  {key:'beira',act:1,zone:'clear',type:'resistance',gain:'+10 % al frío'},
  {key:'spirit',act:1,zone:'frey',type:'spirit',gain:'+30 de espíritu',why:'Más esbirros.'},
  {key:'crow',act:1,zone:'hunt',type:'passive',gain:'+2 pasivas'},
  {key:'mission.kabala',act:2,zone:'keth',type:'passive',gain:'+2 pasivas'},
  {key:'mission.sekhemas',act:2,zone:'sekhemas',type:'ascendancy',gain:'2 puntos de ascendencia'},
  {key:'mission.medallion',act:2,zone:'titans',type:'charm',gain:'+1 hueco de talismán'},
  {key:'mission.devourer2',act:1,zone:'mud',type:'life',gain:'inventada'},
  {key:'mission.blighted',act:5,zone:'blight',type:'spirit',gain:'+40 de espíritu'}
];
const act1=['bank','town','clear','wood','red','tangle','cemetery','tomb','mausoleum','hunt','farms','village','walls','manor'];
const review=(visited,here,status={},more={})=>Left.review({visited,status,...more},here,items);
const zones=stops=>stops.map(s=>s.zone);

test('Nothing is left behind until the campaign moves on without it',()=>{
  // Still in Clearfell, then back in town to sell: Beira can wait.
  assert.deepEqual(review(['bank','town','clear'],'town').behind,[]);
  // One step into the Grelwood it is late, and Clearfell is still next door.
  const on=review(['bank','town','clear','wood'],'wood');
  assert.deepEqual([zones(on.now),zones(on.behind)],[['clear'],['mud']]);
  assert.equal(on.ahead,6);
  // Keth and the Valley open at the same time, in any order.
  const act2=['vastiri','caravan','quarry','mine','traitor','halani','titans','grotto'];
  assert.ok(!zones(review(act2,'grotto').behind).includes('keth'));
  assert.ok(zones(review([...act2,'deshar'],'deshar').behind).includes('keth'));
  // A detour which was never entered counts once its entrance is far behind.
  assert.ok(!zones(review(['hunt'],'hunt').behind).includes('frey'));
  assert.ok(zones(review(['hunt','farms'],'farms').behind).includes('frey'));
});

test('A reward here or next door comes before any trip',()=>{
  const hunt=review(act1.slice(0,10),'hunt');
  assert.deepEqual(zones(hunt.now),['hunt','frey']);
  assert.equal(hunt.now[0].travel,'here');
  assert.equal(hunt.now[1].travel,'next');
  // Next door only while it belongs to this part of the campaign or is overdue.
  assert.deepEqual(zones(review(['bank','town'],'town').now),[]);
  assert.deepEqual(zones(review(act1,'wood').now),['clear']);
  // From a town every waypoint is one trip away, so the best reward goes first.
  const town=review(act1,'town');
  assert.deepEqual([zones(town.now),town.behind[0].zone],[[],'frey']);
  // A town opens its own stretch: islands not yet visited are next door.
  const isle=[{key:'a',act:4,zone:'kin',type:'resistance',gain:'x'}];
  assert.equal(Left.review({visited:['kingsmarch'],status:{}},'kingsmarch',isle).now[0].travel,'next');
});

test('Trips are ordered by what they give, then by how long they take',()=>{
  const all=review([...act1,'vastiri','caravan','keth','deshar'],'deshar',{},{level:44});
  // Freythorn and the Hunting Grounds are one trip, as are Clearfell and its burrow.
  assert.deepEqual([zones(all.behind),zones(all.other)],[['keth','titans','sekhemas'],['frey','hunt','clear','mud']]);
  const [keth]=all.behind,[frey,hunt,clear,mud]=all.other;
  // Never entered: travel to the known waypoint next to it and walk.
  assert.deepEqual([frey.to,frey.walk],['hunt',1]);
  assert.deepEqual([hunt.to,hunt.walk],['hunt',0]);
  assert.deepEqual([keth.to,clear.to],['keth','clear']);
  // Mud Burrow has no waypoint.
  assert.deepEqual([mud.to,mud.walk],['clear',1]);
  assert.deepEqual(frey.why,['Más esbirros.','La zona es de nivel 11 y tú eres de nivel 44.']);
});

test('Done, skipped and not applicable leave the list, pending is certain',()=>{
  const status={spirit:'done',crow:'skip',beira:'na','mission.kabala':'pending'};
  const r=review([...act1,'vastiri','keth','deshar'],'deshar',status);
  assert.deepEqual([r.done,r.total],[1,7]);
  assert.deepEqual(zones(r.other),['mud']);
  const keth=r.behind.find(s=>s.zone==='keth');
  assert.equal(keth.items[0].sure,true);
  assert.equal(r.other[0].items[0].sure,false);
  // A whole log settles a book without its line and what is in a zone never entered.
  const whole=review(act1,'manor',{},{whole:true}).behind;
  assert.deepEqual(whole.flatMap(s=>s.items.map(i=>[i.key,i.sure])),
    [['spirit',true],['crow',true],['beira',false],['mission.devourer2',true]]);
});

test('What another act left behind waits apart, wherever the player is',()=>{
  const third=[...act1,'vastiri','keth','titans','deshar','marsh','jungle','machinery','matlan','drowned','apex'];
  const real=(here,visited=third,more={})=>Left.review({visited,status:{},...more},here);
  // The first game: in the third act the first thing on the list was from the first one.
  const apex=real('apex');
  assert.deepEqual(zones([...apex.now,...apex.behind]),['azak','jungle','venom','machinery','chaos']);
  assert.ok(zones(apex.other).includes('clear')&&zones(apex.other).includes('keth'));
  assert.ok(!zones(apex.other).some(zone=>zones(apex.behind).includes(zone)));
  // A hideout or a side area of no act: the act the character has reached.
  for(const here of [null,'azakVillage'])assert.deepEqual(zones(real(here).behind),zones(apex.behind),String(here));
  // Back in the first one on purpose, its own come first.
  const back=real('town');
  assert.ok(zones(back.behind).includes('clear')&&zones(back.other).includes('jungle'));
  // The numbers of the ring and of what is still ahead do not change.
  assert.equal(apex.ahead,back.ahead);
});

test('Only what the log proves is missing is told as missing',()=>{
  const sure=(whole,visited=['clear','wood','hunt','farms'])=>Object.fromEntries(['now','behind','other']
    .flatMap(list=>review(visited,'farms',{},{whole})[list]).flatMap(s=>s.items).map(i=>[i.key,i.sure]));
  // A book without its line and a zone never entered. The cold of Beira leaves
  // no trace, so it may be taken.
  assert.deepEqual(sure(true),{spirit:true,crow:true,beira:false,'mission.devourer2':true});
  // Without the whole story nothing is certain.
  assert.ok(Object.values(sure(false)).every(one=>!one));
});

test('Rewards of one zone share one trip and one stop',()=>{
  const two=[...items,{key:'x',act:1,zone:'frey',type:'life',gain:'otra'}];
  const r=Left.review({visited:act1,status:{}},'manor',two);
  assert.deepEqual(r.behind.find(s=>s.zone==='frey').items.map(i=>i.key),['spirit','x']);
});

test('Moving on tells once what stays behind',()=>{
  const upTo=(id,status={})=>({visited:act1.slice(0,act1.indexOf(id)+1),status});
  const left=(profile,to)=>Left.leaving(profile,to,items).map(i=>i.key);
  // Freythorn too: a detour nobody entered is the easiest one to miss.
  assert.deepEqual(left(upTo('hunt'),'farms'),['spirit','crow']);
  assert.deepEqual(left(upTo('hunt',{crow:'done',spirit:'na'}),'farms'),[]);
  // Selling in town, a detour or a way back are not moving on.
  for(const to of ['town','frey','cemetery','hunt',null,'nowhere'])assert.deepEqual(left(upTo('hunt'),to),[],String(to));
  assert.deepEqual(left(upTo('farms'),'farms'),[]);
  assert.deepEqual(left(upTo('manor'),'hunt'),[]);
  assert.deepEqual(left({visited:[],status:{}},'manor'),[]);
  // With the log behind, what it cannot know is not told as left.
  const {visited}=upTo('clear');
  assert.deepEqual(left({visited,status:{}},'tangle'),['beira','mission.devourer2']);
  assert.deepEqual(left({visited,status:{},whole:true},'tangle'),['mission.devourer2']);
  assert.deepEqual(left({visited,status:{beira:'pending'},whole:true},'tangle'),['beira','mission.devourer2']);
});

test('An empty or unknown past never invents anything',()=>{
  const none=Left.review({status:{}},null,items);
  assert.deepEqual([none.behind,none.now,none.done,none.ahead],[[],[],0,8]);
  assert.deepEqual(review(['nowhere','constructor'],'nowhere').behind,[]);
  const profile={visited:['hunt'],status:{}};
  const before=JSON.stringify(profile);
  Left.review(profile,'hunt',items);
  assert.equal(JSON.stringify(profile),before);
});

test('Every stage is a zone of the game and appears once',()=>{
  const flat=Left.stages.flat();
  assert.equal(new Set(flat).size,flat.length);
  for(const id of flat)assert.ok(Areas.ids.includes(id),id);
});

test('The ring has a place for every reward the passive tree draws',()=>{
  const drawn=Permanents.list.filter(item=>item.tree);
  assert.ok(drawn.length>=16);
  for(const {tree,key} of drawn)assert.ok(Left.ring[tree]>=0&&Left.ring[tree]<360,key);
  // Clockwise, act by act.
  const angles=drawn.map(item=>[item.act,Left.ring[item.tree]]);
  for(const [act,angle] of angles)for(const [other,next] of angles)if(act<other)assert.ok(angle<next,act+' '+other);
});

test('Every permanent reward has a place in the order and turns up in time',()=>{
  const last=Left.stages.length-1;
  for(const item of Permanents.list){
    const at=Left.stages.findIndex(line=>line.includes(item.zone));
    assert.ok(at>=0&&Left.tiers.includes(item.type),item.key);
    if(at===last)continue;
    // One step later in the campaign, it is on the list with a way to get there.
    const walked=Left.stages.slice(0,at+2).flat();
    const {now,behind,other}=Left.review({visited:walked,status:{}},'nowhere');
    const stop=[...now,...behind,...other].find(s=>s.items.some(i=>i.key===item.key));
    assert.ok(stop?.to&&stop.walk<=1,item.key);
  }
  const {total,ahead}=Left.review({visited:[],status:{}},null);
  assert.deepEqual([total,ahead],[Permanents.list.length,Permanents.list.length]);
});

test('An island before its time is not a step forward',()=>{
  const profile={status:{},visited:['bank','town','kingsmarch'],hero:7,whole:true},catalog=Permanents.list;
  const behind=here=>zones(Left.review(Left.standing(profile,here),here,catalog).behind);
  assert.deepEqual(behind('ngakanu'),[]);
  assert.deepEqual(behind('excavation'),['journey','halls','eye','whakapanu','prison']);
  // Once the story has been there, or with the zone chosen by hand, it counts.
  for(const more of [{visited:[...profile.visited,'ngakanu']},{hero:undefined}])
    assert.ok(Left.standing({...profile,...more},'ngakanu').visited.includes('ngakanu'));
  assert.deepEqual(profile.visited,['bank','town','kingsmarch']);
});
