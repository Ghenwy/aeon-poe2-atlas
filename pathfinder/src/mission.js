'use strict';
// A plan has no angle or coordinates, and cannot satisfy an observation.
const Mission=(()=>{
  const data=typeof module==='undefined'?Itineraries:require('./itineraries');
  const catalog=typeof module==='undefined'?PatternCatalog:require('./catalog');
  const act1=typeof module==='undefined'?Act1:require('./act1');
  const roman=['I','II','III','IV','V','VI'];
  const plans=new Map(),cards=[...catalog];
  const key=id=>Object.hasOwn(act1.entries,id)?id:'mission.'+id;
  for(const [index,group] of data.entries()){
    for(const [id,name,en,kind,hint,columns] of group){
      const act=index+1;
      const stages=columns.map(column=>column.map(([label,task,action])=>
        task?{label,task,action,key:key(task)}:{label}));
      const tasks=stages.flat().filter(n=>n.key);
      const reference=catalog.find(c=>c.id===id);
      plans.set(id,{id,name,en,kind,hint,act,stages,tasks,reference:!!reference,
        field:kind!=='base'&&!reference?.disabled});
      // Existing cards keep their identity, evidence controls and corrections.
      if(!reference)cards.push({id,name,en,act,hint,goal:tasks[0].action,
        source:'Esquema de zona · PoE2DB',revision:6,questions:[],advice:()=>hint});
    }
  }
  const prerequisites={
    gate:['asinia','draven'],tree:['obelisks'],king:['altars'],spirit:['altars','king'],
    essence:['azarian'],tusk:['bones'],ruby:['grotto'],core:['zicoatl'],ignagduk:['witch3'],
    horn:['tusk','essence','ruby'],oriana:['asala','doryani','tavakai'],orianabook:['oriana'],
    veronica:['thrax'],supply:['nests'],thrax:['cedrus']
  };
  // The key shared with a detour is confirmed at redemption. No boss or
  // scene event is treated as an inventory or character-sheet observation.
  const rewards={
    2:[['keth','kabala','+2 pasivas de armas'],['titans','medallion','Elección del medallón'],
       ['deshar','letter','+2 pasivas de armas']],
    3:[['azak','ignagduk','+30 de espíritu'],['jungle','silver','+2 pasivas de armas'],
       ['venom','venom','Elixir de veneno'],['machinery','jaw','+10 % al fuego'],['aggorat','aggorat','+2 pasivas de armas']],
    4:[['kin','blind','+10 % al rayo'],['halls','totems','Tatuajes ancestrales'],['halls','yama','+2 pasivas de armas']],
    5:[['cisterns','supply','Vial de Elwynian'],['arena','veronica','Libro de Cedrus']],
    6:[['oriana','orianabook','+2 pasivas de armas']]
  };
  function milestones(act,status){
    return (rewards[act]||[]).map(([zone,task,label])=>({zone,label,key:key(task),
      name:plans.get(zone).name,status:status[key(task)]||'unknown'}));
  }
  // Only dependencies present in this itinerary constrain the companion.
  // Visiting a later stage is never evidence of a prior kill, unlock or reward.
  function describe(id,profile,rows=[],rituals=0){
    const plan=plans.get(id);
    if(!plan)return null;
    const {stages,kind,act,hint,tasks}=plan;
    const {status}=profile;
    const done=t=>status[key(t)]==='done';
    const local=Object.hasOwn(act1.atlas,id);
    const requested=rows[0];
    const visible=n=>{
      if(!local)return true;
      if(profile.mode!=='explore')return [requested?.goal.id,requested?.task.id].includes(n.task)||
        (n.task==='king'&&requested?.goal.id==='spirit');
      const type=act1.entries[n.task]?.type;
      return profile.filter.includes(type)||n.task==='king'&&profile.filter.includes('spirit')||
        n.task==='altars'&&profile.filter.includes('spirit')||n.task===requested?.task.id;
    };
    const locked=n=>(prerequisites[n.task]||[]).some(t=>tasks.some(other=>other.task===t)&&!done(t));
    const considered=n=>visible(n)&&!['skip','na'].includes(status[n.key]);
    const pending=tasks.filter(n=>considered(n)&&!done(n.task)&&
      !(id==='frey'&&done('spirit')&&['altars','king'].includes(n.task)));
    const available=pending.filter(n=>!locked(n)&&status[n.key]!=='locked');
    let next=available[0];
    let action=next?.action;
    // Focus and campaign-wide recommendations can lead outside this diagram.
    if(requested&&local){
      const match=available.find(n=>n.task===requested.task.id)||available.find(n=>n.task===requested.goal.id);
      if(match){next=match;action=next.action;}
      else if(!tasks.some(n=>[requested.task.id,requested.goal.id].includes(n.task))){
        next=null;
        const to=act1.atlas[requested.route[1]];
        action=to?'Hacia '+to.es+' · '+requested.task.title:requested.task.title;
      }
    }
    const count=tasks.filter(n=>done(n.task)).length;
    const total=tasks.length;
    const last=stages.at(-1)[0];
    if(!action)action=pending.length?'Revisa requisitos y bloqueos':count!==total?'Revisa los filtros y las marcas':
      !last.key?'Continuar · '+last.label:'Pasos confirmados';
    const diagram=stages.map(col=>col.map(n=>({label:n.label,
      state:!n.key?'landmark':done(n.task)?'done':!considered(n)?'inactive':
        locked(n)||status[n.key]==='locked'?'locked':n===next?'next':'pending'})));
    if(id==='frey'){
      const progress=done('altars')?3:rituals;
      const altar=diagram[1][0];
      diagram[1]=[0,1,2].map(i=>({label:'Altar '+(i+1),state:i<progress?'done':
        altar.state==='next'&&i!==progress?'pending':altar.state}));
      if(next?.key==='altars')action='Purifica los altares · '+progress+'/3 confirmados';
      if(done('spirit')&&!pending.length)action='Espíritu confirmado · Vuelve a Terrenos de caza';
    }
    const confirmed=id==='frey'?diagram.flat().filter(n=>n.state==='done').length:count;
    return {act:roman[act-1],kind,diagram,hint,action,count:confirmed,total:id==='frey'?5:total,next:next?.key,
      ritual:id==='frey',
      source:kind==='rombo'?'Ejemplos de Act Decoder y Mobalytics':plan.reference?'Referencia del Atlas':
        kind==='evento'?'Encuentro opcional':'Guía de zona'};
  }
  // Only a requested connection may turn a positive door observation into a
  // route. Entries, skipped objectives and arbitrary checkpoints do not count.
  function exit(id,profile,rows){
    if(id==='quarry'){
      return ['skip','na','locked'].includes(profile.status[key('quarry')])?null:'mine';
    }
    if(!Object.hasOwn(act1.atlas,id))return null;
    const {next,branches}=act1.atlas[id];
    if(rows.length){
      const step=rows[0].route[1];
      return step&&(step===next||branches.includes(step))?step:null;
    }
    return profile.mode==='explore'&&profile.filter.length?next:null;
  }
  return {plans,cards,describe,roman,milestones,exit};
})();
if(typeof module!=='undefined')module.exports=Mission;
