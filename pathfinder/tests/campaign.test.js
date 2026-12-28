const assert=require('node:assert/strict');
const {test}=require('node:test');
const {zones,goals,critical,atlas,entries}=require('../src/act1');
const {resolve,parse,replay,path,suggest,forward,defaults,warnings,mend}=require('../src/campaign');
test('act 1 covers unique keys, resolvable links, dependencies and names',()=>{
  assert.equal(zones.length,16);
  assert.equal(goals.length,23);
  assert.equal(Object.keys(entries).length,goals.length);
  assert.equal(critical.length,5);
  for(const z of zones){
    for(const name of [z.es,z.en])assert.equal(resolve(name),z.id);
    for(const id of [z.next,...z.branches].filter(Boolean))assert.ok(atlas[id]);
    assert.ok(path('bank',z.id).length);
  }
  function verify(g,seen=[]){
    assert.ok(!seen.includes(g.id));
    assert.ok(atlas[g.zone]);
    for(const k of g.requires)verify(entries[k],[...seen,g.id]);
  }
  goals.forEach(g=>verify(g));
});
test('localised scenes and rejection of chat and seed',()=>{
  assert.equal(resolve('  MANSION de ogham '),'manor');
  assert.equal(parse('2026/12/15 12:14:00 205 abc [INFO Client 42] [SCENE] Set Source [El bosque singular]'),'wood');
  assert.equal(parse('[SCENE] Set Source [Freythorn]'),'frey');
  assert.equal(replay('[SCENE] Set Source [Villafrey]\r\n[SCENE] Set Source [(null)]'),'frey');
  assert.equal(replay('[SCENE] Set Source [Villafrey]\n[SCENE] Set Source [Distant zone]'),null);
  assert.equal(replay('[INFO Client 4] #name: [SCENE] Set Source [Freythorn]\nGenerating level 5 area "Clearfell"'),undefined);
});
test('Freythorn altar first, skull second, leaving never auto-completes',()=>{
  const s=defaults();
  assert.equal(suggest(s)[0].task.id,'altars');
  assert.deepEqual(suggest(s)[0].route,['hunt','frey']);
  assert.equal(warnings(s).length,2);
  s.zone='frey';s.status.altars='done';
  assert.equal(suggest(s)[0].task.id,'spirit');
  assert.equal(forward(s).to,'hunt');
  assert.equal(warnings(s).length,1);
  s.status.spirit='done';
  assert.equal(warnings(s).length,0);
  assert.equal(suggest(s).length,0);
});
test('route through two tombs and story gates, independent of player filters',()=>{
  const s={...defaults(),zone:'wood',mode:'focus'};
  for(const [zone,id] of [['wood','obelisks'],['wood','tree'],['cemetery','asinia'],['cemetery','draven'],['cemetery','gate']]){
    s.zone=zone;
    assert.equal(forward(s).task.id,id);
    assert.equal(suggest(s)[0].task.id,id);
    s.status[id]='done';
  }
  assert.equal(forward(s).to,'hunt');
  assert.deepEqual(suggest(s)[0].route,['cemetery','hunt','frey']);
});
test('filters and completion are independent, final review includes all critical rewards',()=>{
  const s={...defaults(),filter:[]};
  assert.deepEqual(suggest(s),[]);
  assert.equal(warnings(s).length,2);
  s.zone='manor';s.status.candle='done';
  assert.equal(warnings(s).length,4);
  s.status.spirit='skip';
  assert.ok(warnings(s).some(x=>x.id==='spirit'));
});
test('a blocked boss is not recommended',()=>{
  const s={...defaults(),zone:'frey',status:{altars:'done',spirit:'locked'}};
  assert.deepEqual(suggest(s),[]);
});
test('returning from Freythorn advances toward farms without looping',()=>{
  const s={...defaults(),zone:'frey',status:{spirit:'done',altars:'done'}};
  assert.equal(forward(s).to,'hunt');
  s.zone='hunt';
  assert.equal(forward(s).to,'farms');
  assert.ok(!suggest(s).some(step=>step.task.zone==='frey'));
});
test('unknown or nondirectional landmarks never create an arrow',()=>{
  const {recommend}=require('../src/landmarks');
  assert.equal(recommend('tangle',-1),null);
  assert.equal(recommend('wood',0).direction,null);
  assert.equal(recommend('hunt',1).direction,null);
  assert.equal(recommend('walls',1).direction,'NO');
  assert.equal(recommend('farms',0).direction,'SO');
  assert.equal(recommend('tangle',1).direction,'S');
});
test('la proximidad compara transiciones y mantiene la prioridad en empates',()=>{
  const s=defaults();
  assert.equal(s.scope,'zone');
  assert.equal(s.sort,'priority');
  assert.equal(suggest(s)[0].goal.id,'spirit');
  s.sort='near';
  assert.deepEqual(suggest(s).map(r=>r.task.id),['crow','treant','altars']);
  s.limit=2;
  assert.deepEqual(suggest(s).map(r=>r.route.length),[1,1]);
  assert.equal(warnings(s).length,2);
  s.mode='permanent';
  assert.deepEqual(suggest(s).map(r=>r.task.id),['crow','altars']);
});
test('revisar el acto completo conserva filtros, pasos previos y límites',()=>{
  const s={...defaults(),zone:'bank',filter:['spirit']};
  assert.deepEqual(suggest(s),[]);
  s.scope='act';
  const [first]=suggest(s);
  assert.equal(first.goal.id,'spirit');
  assert.equal(first.task.id,'obelisks');
  s.filter=[];
  assert.deepEqual(suggest(s),[]);
  s.mode='focus';
  assert.equal(suggest(s)[0].task.id,'obelisks');
  s.mode='explore';s.filter=['passive','spirit'];
  assert.equal(suggest(s).length,1);
  s.zone='hunt';
  assert.deepEqual(suggest(s).map(r=>r.task.id),['altars','crow','lute']);
});
test('un bloqueo no se disfraza de sugerencia y se puede revisar de forma explícita',()=>{
  const s={...defaults(),filter:['spirit']};
  for(const id of ['altars','spirit']){
    s.status={[id]:'locked'};
    assert.deepEqual(suggest(s),[]);
    s.mode='focus';
    assert.equal(suggest(s)[0].task.id,id);
    s.mode='explore';
  }
});
test('las doce pistas identifican destino y permiten descartar sin inventar rumbos',()=>{
  const {cues,bearings,guidance}=require('../src/landmarks');
  let count=0;
  for(const [zone,data] of Object.entries(cues))for(const i of data.choices.keys()){
    count++;
    const item=guidance(zone,i);
    assert.ok(atlas[item.destination] || entries[item.destination]);
    assert.equal(guidance(zone,i,{discarded:true}).direction,null);
    if(item.direction){
      assert.ok(bearings.includes(item.direction));
      assert.equal(item.destination,atlas[zone].next);
      assert.equal(guidance(zone,i,{route:[zone]}).direction,null);
      assert.equal(guidance(zone,i,{route:[zone,'hunt']}).direction,null);
      assert.equal(guidance(zone,i,{route:[zone,item.destination]}).direction,item.direction);
    }
  }
  assert.equal(count,12);
  assert.equal(guidance('hunt',-1),null);
  assert.equal(guidance('unknown',0),null);
});
test('todos los destinos se pueden recorrer desde las 16 zonas sin completar por visita',()=>{
  for(const source of zones)for(const goal of goals){
    const state={...defaults(),mode:'focus',zone:source.id,target:goal.id};
    for(let step=0;step<60;step++){
      const before=structuredClone(state);
      const [row]=suggest(state);
      assert.deepEqual(state,before);
      if(!row)break;
      if(row.route.length>1)state.zone=row.route[1];
      else state.status[row.task.id]='done';
    }
    assert.equal(state.status[goal.id],'done',source.id+' → '+goal.id);
  }
});

test('The confirmed fragment activates a return via the cemetery without completing its other steps',()=>{
  for(const [zone,here,other] of [['tomb','asinia','draven'],['mausoleum','draven','asinia']]){
    const s={...defaults(),zone};
    assert.deepEqual(suggest(s).map(r=>r.task.id),[here]);
    for(const state of ['skip','locked','na']){
      s.status[here]=state;
      assert.deepEqual(suggest(s),[]);
    }
    s.status[here]='done';
    assert.deepEqual(suggest(s).map(r=>r.route),[[zone,'cemetery',entries[other].zone]]);
    assert.equal(s.status[other],undefined);
    assert.deepEqual(suggest({...s,filter:['spirit']}),[]);
    assert.deepEqual(suggest({...s,mode:'focus',target:here}),[]);
    s.status[other]='done';
    assert.deepEqual(suggest(s).map(r=>r.route),[[zone,'cemetery']]);
    s.status.gate='done';
    assert.deepEqual(suggest(s),[]);
  }
});
// Saved progress outlives the data it was saved with: a zone gets renamed, a kind of step goes away.
const saved=fields=>({name:'Bruja',...defaults(),...fields});
test('a saved zone that no longer exists takes the default one and keeps every mark',()=>{
  const {profiles,active,mended,lost}=mend({profiles:[saved({zone:'gone',status:{crow:'done',lute:'skip'},caught:['wolf'],kind:'witch'})],active:0});
  assert.deepEqual([mended,lost],[1,0]);
  assert.equal(active,0);
  assert.equal(profiles[0].zone,defaults().zone);
  assert.deepEqual(profiles[0].status,{crow:'done',lute:'skip'});
  // What this version does not know is somebody else's and stays as it was.
  assert.deepEqual([profiles[0].caught,profiles[0].kind],[['wolf'],'witch']);
});
test('each damaged field takes its default and the rest stays',()=>{
  const broken=saved({filter:['story','gone'],limit:4,mode:'fast',target:'gone',status:{crow:'done',lute:'burnt',count:7},visited:['bank']});
  const {profiles:[p],mended,lost}=mend({profiles:[broken],active:0});
  assert.deepEqual(p.filter,['story']);
  assert.deepEqual([p.limit,p.mode,p.target],[defaults().limit,defaults().mode,defaults().target]);
  assert.deepEqual(p.status,{crow:'done'});
  assert.deepEqual(p.visited,['bank']);
  assert.equal(mended,5);
  // A mark in a state this version does not know cannot be shown: the page has to say that it is not here.
  assert.equal(lost,2);
  const unreadable=mend({profiles:[saved({filter:'all',status:['done']})],active:0});
  assert.deepEqual(unreadable.profiles[0],saved({}));
  assert.equal(unreadable.lost,1);
});
test('a profile without a name gets one, what is not a profile goes, and the active one follows',()=>{
  const second=saved({name:'Duelista',status:{crow:'done'}}),nameless=saved({status:{lute:'done'}});
  delete nameless.name;
  const {profiles,active,mended}=mend({profiles:[null,nameless,'x',second],active:3});
  assert.deepEqual(profiles.map(p=>p.name),['Personaje 1','Duelista']);
  assert.deepEqual(profiles.map(p=>p.status),[{lute:'done'},{crow:'done'}]);
  assert.equal(active,1);
  assert.equal(mended,3);
  assert.equal(mend({profiles:[second],active:9}).active,0);
});
test('healthy progress comes back as it was',()=>{
  const data={profiles:[saved({status:{crow:'done'},filter:[]}),saved({name:'Duelista',zone:'manor',limit:5,mode:'focus'})],active:1};
  assert.deepEqual(mend(JSON.parse(JSON.stringify(data))),{...data,mended:0,lost:0});
});
test('nothing that can be read gives nothing',()=>{
  for(const data of [null,7,'x',[],{},{profiles:{}},{profiles:[]},{profiles:[7,'x',null,[saved({})]]}])assert.equal(mend(data),null,JSON.stringify(data));
});
