'use strict';
const Campaign=(()=>{
  const {zones,types,goals,atlas,entries,critical}=typeof module==='undefined'?Act1:require('./act1');
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
  const names=new Map(zones.flatMap(z=>[z.es,z.en].map(name=>[normalize(name),z.id])));
  function resolve(s){return typeof s==='string'?names.get(normalize(s))||null:null;}
  function sceneName(line){
    const m=/^(?:[^\[\]\r\n]*\[INFO Client \d+\] )?\[SCENE\] Set Source \[([^\[\]\r\n]{1,120})\]$/.exec(line.trim());
    if(!m||!m[1].trim()||m[1].startsWith('('))return undefined;
    return m[1];
  }
  function parse(line){
    const name=sceneName(line);
    return name===undefined?undefined:resolve(name);
  }
  // One name follows each loading screen. Opening the world map writes more
  // scenes ("Acto 1" and the same zone again) which are not a change of area.
  function replayName(text){
    let zone,named=false,loading=false;
    for(const line of text.split(/\r?\n/)){
      if(/^(?:[^\[\]\r\n]*\[(?:INFO|DEBUG) Client \d+\] )?Generating level \d+ area "\w+"/.test(line)){
        loading=true;named=false;
        continue;
      }
      const found=sceneName(line);
      if(found===undefined||/^(?:Acto?|Acte|Akt|Ato) \d$/.test(found)||loading&&named)continue;
      zone=found;named=true;
    }
    return zone;
  }
  function replay(text){
    const name=replayName(text);
    return name===undefined?undefined:resolve(name);
  }
  const statuses={unknown:'Sin confirmar',pending:'Pendiente',done:'Completado',skip:'Omitido',locked:'Bloqueado',na:'No aplicable'};
  const defaults=()=>({zone:'hunt',status:{},filter:Object.keys(types),scope:'zone',sort:'priority',mode:'explore',limit:3,target:'spirit',visited:[],proof:{}});
  // Saved progress outlives the data it was saved with. Each profile keeps what still holds
  // and takes the default for the rest; fields this version does not know stay as they were.
  // lost counts the marks that cannot be kept: a state that this version does not know, or
  // marks that are not states at all. Null when nothing can be read.
  function mend(data){
    if(!data||!Array.isArray(data.profiles))return null;
    const base=defaults(),profiles=[];
    let mended=0,lost=0,active=0;
    const or=(fine,value,fallback)=>fine?value:(mended++,fallback);
    data.profiles.forEach((p,i)=>{
      if(!p||typeof p!=='object'||Array.isArray(p)){mended++;return;}
      const filter=Array.isArray(p.filter)?p.filter.filter(k=>Object.hasOwn(types,k)):base.filter;
      const plain=p.status&&typeof p.status==='object'&&!Array.isArray(p.status);
      const status=Object.fromEntries(Object.entries(plain?p.status:{}).filter(([,k])=>Object.hasOwn(statuses,k)));
      lost+=plain?Object.keys(p.status).length-Object.keys(status).length:p.status===undefined?0:1;
      if(i===data.active)active=profiles.length;
      profiles.push({...p,
        name:or(typeof p.name==='string',p.name,'Personaje '+(profiles.length+1)),
        zone:or(zones.some(z=>z.id===p.zone),p.zone,base.zone),
        filter:or(Array.isArray(p.filter)&&filter.length===p.filter.length,filter,filter),
        limit:or([1,2,3,5].includes(p.limit),p.limit,base.limit),
        mode:or(['explore','permanent','focus'].includes(p.mode),p.mode,base.mode),
        target:or(goals.some(g=>g.id===p.target),p.target,base.target),
        status:or(plain&&Object.keys(status).length===Object.keys(p.status).length,status,status)});
    });
    return profiles.length?{profiles,active,mended,lost}:null;
  }
  const outstanding=(s,g)=>!['done','skip','na'].includes(s.status[g.id]);
  function unmet(s,g){return g.requires.filter(id=>!['done','na'].includes(s.status[id])).map(id=>entries[id]);}
  // Pairs are connections between zones, not a measured map layout.
  function path(start,end){
    const queue=[[start]],seen=new Set([start]);
    for(const route of queue){
      const here=route.at(-1);
      if(here===end)return route;
      const z=atlas[here];
      if(!z)return [];
      const neighbors=[z.next,...z.branches,...zones.filter(o=>o.next===here||o.branches.includes(here)).map(o=>o.id)];
      for(const id of neighbors)if(id&&!seen.has(id)){seen.add(id);queue.push([...route,id]);}
    }
    return [];
  }
  const gates={wood:['obelisks','tree'],cemetery:['asinia','draven','gate'],village:['executioner'],manor:['count']};
  function forward(s){
    const todo=(gates[s.zone]||[]).find(id=>!['done','na'].includes(s.status[id]));
    if(todo)return {to:entries[todo].zone,task:entries[todo]};
    if(s.zone==='wood')return {to:'tangle'};
    return {to:atlas[s.zone].next};
  }
  function warnings(s){
    return critical.filter(g=>(g.zone===s.zone||s.zone==='manor'||(s.zone==='hunt'&&g.zone==='frey')) && !['done','na'].includes(s.status[g.id]));
  }
  function suggest(s) {
    if(!atlas[s.zone]) return [];
    const local=goals.filter(g=>s.scope==='act' || g.zone===s.zone);
    const rank=g=>Object.keys(types).indexOf(g.type);
    const preferred=local.filter(g=>s.filter.includes(g.type)).sort((a,b)=>rank(a)-rank(b));
    if(s.scope!=='act' && s.zone==='hunt' && s.filter.includes('spirit'))preferred.unshift(entries.spirit);
    if(s.scope!=='act' && s.zone==='clear' && s.filter.includes('side'))preferred.push(entries.devourer);
    if(s.scope!=='act' && s.zone==='wood' && s.filter.includes('story'))preferred.push(entries.obelisks);
    // Only an explicit fragment confirmation unlocks the default trip back.
    const fragment=s.zone==='mausoleum'?'draven':s.zone==='tomb'?'asinia':null;
    if(s.scope!=='act'&&fragment&&s.status[fragment]==='done'&&s.filter.includes('story')){
      preferred.push(entries.gate);
    }
    const candidates=s.mode==='focus'?[entries[s.target]]:s.mode==='permanent'?critical:preferred;
    const unique=new Map();
    for(const g of candidates){
      if(!g || (!outstanding(s,g)&&!(s.mode==='focus'&&s.status[g.id]==='skip'))) continue;
      if(s.status[g.id]==='locked' && s.mode!=='focus') continue;
      const prerequisites=s.status[g.id]==='locked'?[]:unmet(s,g);
      for(const item of prerequisites.length?prerequisites:[g]){
        if(['locked','skip'].includes(s.status[item.id])&&s.mode!=='focus')continue;
        const route=path(s.zone,item.zone);
        if(!route.length)continue;
        let advice={task:item,route,goal:g};
        // Never advise crossing a story gate without warning.
        for(let i=0;i<route.length-1;i++){
          const key=route[i]+'-'+route[i+1];
          if(!['wood-tangle','cemetery-hunt','village-walls'].includes(key)) continue;
          const gate=forward({...s,zone:route[i]});
          if(gate.task){
            advice={task:gate.task,route:path(s.zone,gate.to),goal:g,gate:true};
            break;
          }
        }
        // In focus mode the user can explicitly review a blocked step.
        if(['locked','skip'].includes(s.status[advice.task.id]) && s.mode!=='focus')continue;
        if(!unique.has(advice.task.id))unique.set(advice.task.id,advice);
      }
    }
    const rows=[...unique.values()];
    // Stable ties retain editorial priority. Only measure the next actionable hop.
    if(s.sort==='near')rows.sort((a,b)=>a.route.length-b.route.length);
    return rows.slice(0,s.limit);
  }
  return {resolve,parse,replay,replayName,statuses,defaults,mend,path,unmet,forward,warnings,suggest};
})();
if(typeof module!=='undefined')module.exports=Campaign;
