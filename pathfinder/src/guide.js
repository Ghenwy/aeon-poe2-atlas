'use strict';
const $=id=>document.getElementById(id);
const {atlas,goals,types,critical}=Act1;
const {statuses,defaults,mend,forward,warnings,suggest}=Campaign;
const invoke=window.__TAURI__?.core?.invoke;
const storageKey='aeon-campaign-act1-v1';
let profiles=[{name:'Bruja',...defaults()},{name:'Duelista',...defaults()}];
let active=0, unavailable=false, detected=null;
let follow=false, epoch=0, timer, globalKey=false;
const current=()=>profiles[active];
// The button to start over goes with the one warning that explains it.
const message=(text,restart=false)=>{$('alert').textContent=text;$('alert').hidden=!text;$('restart').hidden=!restart;};
function element(tag,text,css){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(css)node.className=css;
  return node;
}
function button(label,action){
  const node=element('button',label);
  node.type='button';node.onclick=action;
  return node;
}
let storedProgress, readable=true, mended=false;
// What is about to be written over is kept aside first, each time under a key of its own: no copy takes the place of another.
const keep=()=>localStorage.setItem(storageKey+'-copia-'+Date.now(),storedProgress);
function load(){
  // Starting over is offered only when what was saved cannot be read. If it is the page that fails, nothing is wrong with it.
  let unreadable=false;
  try{
    storedProgress=localStorage.getItem(storageKey);
    if(storedProgress===null)return;
    let data=null;
    try{data=JSON.parse(storedProgress);}catch{/* Not even JSON: there is nothing to mend. */}
    // A zone or a kind of step that no longer exists takes its default. The marks stay.
    data=mend(data);
    if(!data){unreadable=true;throw Error();}
    // Upgrade alpha.2 preferences without resetting journal entries.
    profiles=data.profiles.map(p=>({...p,scope:p.scope==='act'?'act':'zone',sort:p.sort==='near'?'near':'priority',
      visited:Array.isArray(p.visited)?p.visited.filter(id=>Areas.ids.includes(id)):[],
      proof:p.proof&&typeof p.proof==='object'&&!Array.isArray(p.proof)?p.proof:{}}));
    // The three tattoos of the Halls used to be a single step.
    for(const {status} of profiles)if(status['mission.totems']){
      for(const id of ['tawhoa','tasalio','ngamahu'])status['mission.'+id]??=status['mission.totems'];
      delete status['mission.totems'];
    }
    active=data.active;
    if(data.mended){
      mended=true;
      announce('Parte del progreso guardado ya no valía en esta versión. Se ha puesto al día'+
        (data.lost?', pero alguna marca no se ha podido conservar: lo que había queda en una copia.':' y lo marcado se conserva.'));
    }
  }catch{
    readable=false;
    // What could not be read stays where it is until the player asks to start over.
    message('No se pudo recuperar el progreso local. Se conserva la copia anterior. Los cambios solo durarán esta sesión'+(unreadable?', salvo que empieces de cero.':'.'),unreadable);
  }
}
$('restart').onclick=()=>{
  try{keep();}
  catch{message('Sin almacenamiento local. El progreso solo durará esta sesión.');return;}
  readable=true;
  // No longer a warning: what the page says next has to be seen.
  message('');
  announce('Empiezas de cero. Lo que había guardado queda en una copia, por si hace falta recuperarlo.');
  save();
};
function save(){
  if(!readable)return;
  try{
    if(localStorage.getItem(storageKey)!==storedProgress){
      message('El progreso ha cambiado en otra ventana. Estos cambios no se han guardado. Recarga para ver la última copia.');
      return;
    }
    // The first save after a repair writes over what was there, so that is kept aside.
    if(mended){keep();mended=false;}
    const encoded=JSON.stringify({profiles,active});
    localStorage.setItem(storageKey,encoded);
    storedProgress=encoded;
  }
  catch{message('Sin almacenamiento local. El progreso solo durará esta sesión.');}
}
function update(fields){
  Object.assign(current(),fields);
  save(); render();
}
function setStatus(id,value,proof){
  current().status[id]=value;
  if(proof)current().proof[id]=proof;
  else delete current().proof[id];
  left.settle();
  if(current().mode==='focus' && current().target===id && ['done','na','skip'].includes(value)){
    current().mode='explore';
  }
  save();render();
}
// The digest being looked at. One already answered is not asked about again.
const digestKey='aeon-pathfinder-registro';
let digestDate=null;
function digestAnswered(){
  if(digestDate)try{localStorage.setItem(digestKey,digestDate);}catch{/* It asks again next time. */}
}
// Evidence from the game's own log only ever adds "done". The player sees
// what was marked and can correct it like any other step.
let lastRun=null,stranger=false,notice,noticeText='';
function enter(id){
  if(id&&!current().visited.includes(id))current().visited.push(id);
}
function announce(text){
  // Never replace a warning, such as progress that could not be saved.
  if(![noticeText,''].includes($('alert').textContent))return;
  message(noticeText=text);
  clearTimeout(notice);
  notice=setTimeout(()=>{if($('alert').textContent===text)message('');},20000);
}
function stepName(id){
  return Act1.entries[id]?.title||[...Mission.plans.values()].flatMap(p=>p.tasks).find(t=>t.key===id)?.action||id;
}
function credit(ids,proof='el registro'){
  if(!ids.length)return;
  for(const id of ids)setStatus(id,'done',proof);
  announce('Marcado por '+proof+' en «'+current().name+'» · '+ids.map(stepName).join(' · '));
}
// The log of one character, in the open profile. From then on it is recognised
// by its number.
function adopt(run){
  const profile=current(),whole=run.areas.includes('G1_1');
  // The whole story of the character is here, so it also settles what an
  // earlier version of AEON took from it by mistake.
  if(whole){
    for(const id of Progress.undue(run,profile)){delete profile.status[id];delete profile.proof[id];}
    profile.visited=[];
  }
  const ids=Progress.proven(run.areas,run.points,profile.status,run.feats);
  for(const id of ids){profile.status[id]='done';profile.proof[id]='el registro';}
  for(const code of run.areas)if(!Areas.early(code))enter(Areas.zone(code));
  Object.assign(profile,{hero:run.id,level:run.level,whole,refused:undefined});
  stranger=false;
  digestAnswered();
  left.settle();save();render();
  return ids.length;
}
const steps=n=>n+(n===1?' paso':' pasos');
const whose=run=>'tu '+run.class+' de nivel '+run.level;
function freeName(name){
  let alias=name;
  for(let n=2;profiles.some(p=>p.name===alias);n++)alias=name+' '+n;
  return alias;
}
function newProfile(run){
  profiles.push({name:freeName(run.class),...defaults(),zone:current().zone});
  active=profiles.length-1;
}
// One line above the guide with a main button and another one beside it.
function ask(text,main,then,other,instead){
  $('recovered').hidden=!text;
  $('recoveredText').textContent=text;
  $('applyRecovered').textContent=main;$('applyRecovered').onclick=then;
  $('skipRecovered').textContent=other;$('skipRecovered').onclick=instead;
}
const askNothing=()=>{told=null;ask('','',null,'',null);};
// The character just linked. Its line stays until the player answers it.
let told=null;
// Only when the log cannot tell who is playing, or the player has undone it.
function offerProgress(){
  const run=lastRun,{hero,name}=current();
  if(told&&told===hero)return;
  const ids=run?Progress.proven(run.areas,run.points,current().status,run.feats):[];
  const other=!!run?.id&&!!hero&&hero!==run.id;
  const settled=!!run?.id&&profiles.some(p=>p.hero===run.id);
  if(!run||settled&&hero!==run.id||!other&&!ids.length&&(!run.id||settled))return askNothing();
  ask(other?'El registro es de otro personaje, '+whose(run)+'.':
    ids.length?'Client.txt demuestra '+steps(ids.length)+' de '+whose(run)+' sin marcar en «'+name+'».':
    '¿Es «'+name+'» '+whose(run)+'? Si lo es, AEON lo seguirá solo desde ahora.',
  other?'Crear su perfil':ids.length?'Marcar':'Sí, es este',()=>{
    if(other)newProfile(run);
    askNothing();
    adopt(run);
  },'Ahora no',()=>{lastRun=null;digestAnswered();askNothing();});
}
// The first time AEON meets a character. What the log proves is marked without
// asking: in the open profile if it is nobody's yet, and if not in a new one.
// A profile without a single mark takes the name of the character.
function link(run){
  const before=structuredClone({profiles,active});
  const blank=p=>!p.hero&&!p.visited.length&&!Object.keys(p.status).length;
  const own=profiles.findIndex(p=>blank(p)&&p.name===run.class);
  if(blank(current())||current().hero){
    if(own>=0){profiles[own].zone=current().zone;active=own;}
    else if(blank(current()))current().name=freeName(run.class);
    else newProfile(run);
  }
  const count=adopt(run);
  ask((count?steps(count)+(count===1?' marcado':' marcados')+' en «'+current().name+'». '+(count===1?'Lo':'Los')+' demuestra el registro de '+whose(run)+'.':
    'AEON sigue a '+whose(run)+' en «'+current().name+'».'),'Vale',askNothing,'Deshacer',()=>{
    ({profiles,active}=before);
    told=null;
    current().refused=run.id;
    save();render();
    lastRun=run;offerProgress();
  });
  told=run.id;
}
// A character already known is followed at once. With nobody certain at the
// keyboard, no profile changes by itself.
function meet(run){
  lastRun=run;
  const known=profiles.findIndex(p=>run.id&&p.hero===run.id);
  if(known<0)return run.id&&run.now!==false&&current().refused!==run.id?link(run):offerProgress();
  if(known!==active){
    if(run.now===false)return askNothing();
    profiles[known].zone=current().zone;
    active=known;
  }
  const count=adopt(run);
  if(count)announce(steps(count)+(count===1?' recuperado':' recuperados')+' del registro en «'+current().name+
    '». Revisa las mejoras que el juego no registra, como las resistencias.');
}
// A visible cue belongs to a visit, never to a character or saved profile.
let cueZone=null,cueExpiry,visitChanged=true;
const rejected=new Set();
const fieldPanel=createFieldPanel(preview);
function preview(){
  const s=current();
  const index=Number($('evidence').value);
  const route=s.mode==='explore'?null:(suggest(s)[0]?.route||[]);
  const item=Landmarks.guidance(cueZone,index,{discarded:rejected.has(index),route});
  fieldPanel.show(cueZone,item,index);
  $('advice').hidden=!item;
  $('rose').toggleAttribute('hidden',!item?.direction);
  $('pointer').removeAttribute('transform');
  $('needle').textContent='';
  $('adviceText').textContent='';
  $('landmarkGoal').textContent='';
  if(!item)return;
  const target=atlas[item.destination]?.es||Act1.entries[item.destination].title;
  $('landmarkGoal').textContent=(atlas[item.destination]?'Paso hacia ':'')+target;
  $('rejectCue').hidden=item.state==='different';
  $('rejectCue').textContent=item.state==='discarded'?'Recuperar pista':'No coincide';
  if(item.state==='discarded'){
    $('adviceText').textContent='Pista descartada para esta visita. Prueba otra referencia o reinicia al entrar en otra instancia.';
    return;
  }
  if(item.state==='different'){
    $('adviceText').textContent='Esta pista apunta a otra salida. No hay rumbo para el paso que has elegido.';
    return;
  }
  if(item.direction){
    const i=Landmarks.bearings.indexOf(item.direction);
    $('pointer').setAttribute('transform','rotate('+(45*i)+' 60 60)');
    $('needle').textContent=['↑','↗','→','↘','↓','↙','←','↖'][i]+' '+item.direction;
  }
  $('adviceText').textContent=item.detail;
}
function showClues(zone){
  const data=Landmarks.cues[zone];
  $('landmarks').hidden=!data;
  if(cueZone!==zone || !zone){
    cueZone=zone;
    rejected.clear();
    fieldPanel.reset();
    delete $('advice').dataset.at;
    $('evidence').replaceChildren(new Option('Selecciona una pista…','-1'));
    if(data){
      $('question').textContent=data.question;
      data.choices.forEach(([title],i)=>$('evidence').add(new Option(title,String(i))));
    }
  }
  preview();
}
$('evidence').onchange=()=>{
  $('advice').dataset.at=String(Date.now());
  clearTimeout(cueExpiry);
  cueExpiry=setTimeout(()=>{
    $('evidence').value='-1';
    delete $('advice').dataset.at;
    preview();
  },30000);
  preview();
};
$('rejectCue').onclick=()=>{
  const index=Number($('evidence').value);
  if(rejected.has(index))rejected.delete(index);
  else rejected.add(index);
  preview();
};
$('resetCue').onclick=()=>{
  cueZone=null;
  showClues(current().zone);
  $('evidence').focus();
};
function manualSource(){
  detected=null;
  if(follow)stop();
  else {
    epoch++;
    $('logState').textContent='Desconectado';
  }
  $('source').textContent='Selección manual';
}
function visit(id,keepRoute=false){
  left.moved(Left.leaving({...current(),visited:[...current().visited,current().zone]},id));
  visitChanged=true;
  cueZone=null;
  unavailable=false;
  manualSource();
  $('journal').open=false;
  update({zone:id,mode:keepRoute?current().mode:'explore'});
}
function showStatus(g){
  const menu=element('select');
  menu.setAttribute('aria-label',g.title);
  for(const [key,label] of Object.entries(statuses))menu.add(new Option(label,key));
  menu.value=current().status[g.id]||'unknown';
  menu.onchange=()=>setStatus(g.id,menu.value);
  return menu;
}
const gameCompass=createGameCompass();
const tabCompass=typeof createTabCompass==='function'?createTabCompass(gameCompass):null;
const companion=createCompanion();
const sheets=typeof createSheets==='function'?createSheets():null;
const left=createLeftPanel();
function render(){
  const s=current(),zone=atlas[s.zone];
  $('profile').replaceChildren(...profiles.map((p,i)=>new Option(p.name,String(i))));
  $('profile').value=String(active);
  $('zone').querySelector('[data-detected]')?.remove();
  $('zone').value=s.zone;
  const sceneId=detected?.id||(unavailable?null:s.zone);
  const newVisit=visitChanged;
  visitChanged=false;
  showClues(unavailable?null:s.zone);
  $('zoneInfo').textContent='Acto I  /  '+zone.en;
  $('title').textContent=zone.es;
  $('clue').textContent=zone.clue;
  const tasks=goals.filter(g=>g.zone===s.zone);
  $('tasks').replaceChildren(...tasks.map(g=>{
    const row=element('div',null,'row');
    row.append(element('span',g.title),showStatus(g));
    return row;
  }));
  $('count').textContent=tasks.filter(g=>s.status[g.id]==='done').length+' / '+tasks.length+' en esta zona';
  $('heading').textContent={explore:'Ruta recomendada',permanent:'Permanentes pendientes',focus:'Destino elegido'}[s.mode];
  if(s.mode==='focus') $('heading').textContent='Destino · '+Act1.entries[s.target].title;
  const rows=unavailable?[]:suggest(s);
  tabCompass?.visit(sceneId,rows,Mission.exit(sceneId,s,rows));
  const localCard=PatternCatalog.find(c=>c.id===s.zone&&c.act===1&&!c.disabled);
  const relevant=s.zone==='mausoleum'?rows.some(r=>r.task.id==='draven'):
    s.zone==='farms'&&(s.mode==='explore'||rows[0]?.route[1]==='village');
  gameCompass.visit(detected||(!unavailable&&relevant?localCard:null),newVisit);
  const scope=s.scope==='act'?'Todo el acto I':'Zona y desvíos';
  $('routeOrder').textContent=unavailable||s.mode==='focus'?'':(s.mode==='explore'?scope+' · ':'')+
    (s.sort==='near'?'Menos cambios de zona':'Espíritu primero');
  $('routes').replaceChildren();
  for(const [i,{task,route,goal,gate}] of rows.entries()){
    const row=element('div',null,'step');
    const body=element('div');
    const path=route.map(k=>atlas[k].es).join(' → ');
    const hops=route.length-1;
    const distance=hops===1?'1 cambio de zona':hops+' cambios de zona';
    body.append(element('b',task.title),element('small',hops?distance+' · '+path:'En esta zona · '+types[task.type]));
    if(task!==goal)body.append(element('small',(gate?'Comprueba el paso antes de ir a ':'Para obtener ')+(goal.reward||goal.title)));
    const detail=element('p',task.detail);
    detail.id='detail-'+task.id;
    body.append(detail);
    const actions=element('div',null,'row');
    if(route.length>1)actions.append(button('Ver '+atlas[route[1]].es,()=>visit(route[1],true)));
    else if(s.status[task.id]==='locked'||s.status[task.id]==='skip')actions.append(button('Revisar estado',openJournal));
    else actions.append(button(task.reward?'Confirmar mejora':'Marcar hecho',()=>setStatus(task.id,'done')));
    if(task.reward)actions.append(element('small',task.reward));
    const info=button('Pista',()=>{
      const open=detail.classList.toggle('visible');
      info.setAttribute('aria-expanded',String(open));
      info.textContent=open?'Cerrar pista':'Pista';
    });
    info.className='detailButton';
    info.setAttribute('aria-controls',detail.id);
    info.setAttribute('aria-expanded','false');
    actions.append(info);
    body.append(actions);
    row.append(element('div',String(i+1),'num'),body);
    $('routes').append(row);
  }
  if(unavailable){
    $('title').textContent='Zona sin identificar';
    $('zoneInfo').textContent='Sin datos de campaña';
    $('clue').textContent='Selecciona tu zona o espera al siguiente cambio de escena.';
    $('zone').selectedIndex=-1;
    $('count').textContent='';
    $('tasks').replaceChildren();
  }
  if(detected){
    $('zone').value=detected.id;
    $('title').textContent=detected.name;
    $('zoneInfo').textContent='Acto '+detected.act+' / '+detected.en;
    $('clue').textContent='';
    $('heading').textContent=detected.goal;
  }
  companion.visit(sceneId,s,rows,newVisit);
  sheets?.visit(sceneId,newVisit);
  left.show(s,sceneId);
  offerProgress();
  $('forward').disabled=unavailable;
  $('forward').hidden=$('allTasks').hidden=!!detected;
  $('apply').disabled=unavailable;
  $('options').title=unavailable?'Abrir Atlas · F8':'Centro de navegación · F8';
  $('allTasks').disabled=unavailable;
  if(!rows.length){
    const text=detected?detected.hint:unavailable?'Sin ruta hasta identificar la zona.':
      s.mode==='focus'?'Estado del destino · '+statuses[s.status[s.target]||'unknown']+'. Elige otro destino en Navegación.':
      'Sin recomendaciones activas. Revisa los filtros y los estados en el cuaderno.';
    $('routes').append(element('p',text));
    if(detected)$('routes').append(button('Ver referencias de la zona',()=>$('openAtlas').click()));
  }
  const done=critical.filter(g=>s.status[g.id]==='done').length;
  $('total').textContent=done+' / '+critical.length;
  $('meter').value=done;
  $('perks').replaceChildren(...critical.map(g=>{
    const state=s.status[g.id]||'unknown';
    const b=button('',()=>{if(unavailable)return visit(g.zone);if(state==='done'||state==='na'||state==='locked'){visit(g.zone);openJournal();}
      else update({mode:'focus',target:g.id});});
    b.className='perk'+(state==='done'?' complete':'');
    const text=element('span');
    text.append(element('b',g.reward),element('small',atlas[g.zone].es+' · '+statuses[state]));
    b.append(element('i',state==='done'?'✓':'◇'),text);
    return b;
  }));
  const step=forward(s);
  $('forward').textContent=unavailable?'Sin ruta':step.task?'Revisar paso · '+step.task.title:step.to?'Siguiente mapa → '+atlas[step.to].es:'Revisar fin del acto';
}
function openJournal(){
  if(document.body.classList.contains('compact')) setCompact(false);
  $('journal').open=true;
  $('journal').scrollIntoView({block:'nearest'});
}
function proceed(){
  const step=forward(current());
  if(step.task){
    if(current().status[step.task.id]==='locked'||current().status[step.task.id]==='skip'){
      visit(step.to);openJournal();
    }else update({mode:'focus',target:step.task.id});
  }else if(step.to)visit(step.to);
  else update({mode:'permanent'});
}
function leave(){
  const pending=warnings(current());
  if(!pending.length)return proceed();
  $('unclaimed').textContent='Sin confirmar: '+pending.map(g=>g.reward+' ('+atlas[g.zone].es+')').join(' · ')+'.';
  $('warning').showModal();
}
$('back').onclick=()=>$('warning').close();
$('prioritize').onclick=()=>{
  $('warning').close();update({mode:'focus',target:warnings(current())[0].id});
};
$('leave').onclick=()=>{$('warning').close();proceed();};
$('forward').onclick=leave;
$('allTasks').onclick=openJournal;
$('zone').onchange=e=>{
  const id=e.target.value;
  if(Object.hasOwn(atlas,id))return visit(id);
  manualSource();
  scene(null,Mission.plans.get(id)?.en);
  $('source').textContent='Selección manual';
  $('logState').textContent='Desconectado';
};
$('profile').onchange=e=>{
  const zone=current().zone;
  if(!follow){manualSource();unavailable=false;}
  cueZone=null;visitChanged=true;active=Number(e.target.value);
  // Keep the live scene when changing character. Only the journal changes.
  if(follow&&!unavailable)current().zone=zone;
  save();render();
};
$('new').onclick=()=>$('create').showModal();
$('abort').onclick=()=>$('create').close();
$('profileForm').onsubmit=e=>{
  e.preventDefault();
  const name=$('alias').value.trim();
  if(!name||profiles.some(p=>p.name.toLowerCase()===name.toLowerCase())){
    $('alias').setCustomValidity('Elige un alias nuevo para el personaje y la liga.');
    $('alias').reportValidity();return;
  }
  manualSource();
  cueZone=null;visitChanged=true;unavailable=false;profiles.push({name,...defaults(),zone:'bank'});active=profiles.length-1;
  $('create').close();$('alias').value='';save();render();
};
$('alias').oninput=()=>$('alias').setCustomValidity('');
let resizeQueue=Promise.resolve();
// The web calls the small panel over the game «Companion». Only the application has it.
const smaller='Compactar'+(invoke?' (Companion)':'');
$('compact').textContent=smaller;
function setCompact(compact){
  document.body.classList.toggle('compact',compact);
  $('compact').textContent=compact?'Expandir':smaller;
  $('compact').setAttribute('aria-pressed',String(compact));
  // The small panel sits over the game: no wall, no lights. The player's own choice comes back on expand.
  window.Aeon?.calma(compact);
  if(!invoke)return;
  // Queue quick toggles so a late resize never overwrites the restored size.
  resizeQueue=resizeQueue.then(async()=>{
    try{
      const resized=await invoke('panel_size',{compact});
      if(!resized && compact)message('Ventana maximizada. Se ha compactado el contenido.');
      return resized;
    }catch{
      message('No se pudo ajustar la ventana. Puedes cambiar el tamaño a mano.');
      return false;
    }
  });
  return resizeQueue;
}
$('compact').onclick=()=>setCompact(!document.body.classList.contains('compact'));
const previewZone=setupAtlas(()=>detected?.id||(unavailable?null:current().zone),gameCompass);
const controls=Object.entries(types).map(([id,text])=>{
  const label=element('label'),input=element('input');
  input.type='checkbox';input.value=id;
  label.append(input,' '+text);$('types').append(label);
  return input;
});
function sync(){
  const mode=$('form').elements.mode.value;
  $('target').hidden=mode!=='focus';
  $('filters').disabled=mode!=='explore';
  $('sort').disabled=$('limit').disabled=mode==='focus'||mode==='exit';
}
function options(){
  window.dispatchEvent(new Event('aeon-settings'));
  if($('navigator').open)return $('navigator').close();
  if($('warning').open||$('create').open||$('oneConsent')?.open)return;
  // Even an unknown scene can open the Atlas. Never show the previous
  // character's Act I destination in a different act.
  if(unavailable)return $('openAtlas').click();
  if($('menu').open)return $('menu').close();
  $('context').textContent=current().name+' · '+atlas[current().zone].es+' · '+$('total').textContent+' mejoras';
  fillOptions(current());
  $('menu').showModal();
  $('menu').scrollTop=0;
}
function fillOptions(s){
  $('form').elements.mode.value=s.mode;
  for(const key of ['target','limit','sort','scope'])$(key).value=s[key];
  for(const el of controls)el.checked=s.filter.includes(el.value);
  sync();
}
$('resetFilters').onclick=()=>fillOptions(defaults());
$('options').onclick=options;
$('close').onclick=()=>$('menu').close();
$('all').onclick=()=>controls.forEach(el=>el.checked=true);
$('none').onclick=()=>controls.forEach(el=>el.checked=false);
$('form').onchange=sync;
$('form').onsubmit=e=>{
  e.preventDefault();
  const mode=e.target.elements.mode.value;
  $('menu').close();
  if(mode==='exit')return leave();
  if(mode==='focus')return update({mode,target:$('target').value});
  const settings={mode,limit:Number($('limit').value),sort:$('sort').value};
  if(mode==='explore'){
    settings.scope=$('scope').value;
    settings.filter=controls.filter(el=>el.checked).map(el=>el.value);
  }
  update(settings);
};
document.addEventListener('keydown',e=>{
  if(e.key==='F8'&&!e.repeat&&!globalKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.metaKey){
    e.preventDefault();options();
  }
});
function scene(id,name){
  visitChanged=true;
  detected=id?null:Navigation.identify(Mission.cards,name);
  if(detected&&Object.hasOwn(atlas,detected.id)){id=detected.id;detected=null;}
  cueZone=null;
  unavailable=!id;
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  if(document.body.classList.contains('compact')||follow)window.scrollTo(0,0);
  if(detected){
    $('source').textContent='Acto '+detected.act+' · Atlas';
    $('logState').textContent=detected.name+(follow?' · Siguiendo cambios':' · Consulta puntual');
    render();
    return;
  }
  if(!id){
    $('source').textContent='Sin coincidencia · última zona manual o conocida';
    $('logState').textContent='Sin zona compatible. Selecciona una manualmente.';
    render();
    return;
  }

  $('source').textContent='Escena del registro';
  $('logState').textContent=atlas[id].es+(follow?' · Siguiendo cambios':' · Consulta puntual');
  update({zone:id});
}
// Said in sight, under the character: the section of the log starts folded.
function unread(text){
  announce(text);
  $('alert').scrollIntoView({block:'nearest'});
}
$('file').onchange=async e=>{
  const f=e.target.files[0];
  if(!f)return;
  e.target.value='';
  const token=++epoch;
  if(f.name.toLowerCase()!=='client.txt'){unread('Has elegido «'+f.name+'». Hace falta Client.txt, que está en la carpeta logs del juego.');return;}
  const reading='Leyendo tu registro…';
  announce(reading);
  try{
    const start=Math.max(0,f.size-262144);
    const text=await f.slice(start).text();
    // If the sample starts inside a chat line, a suffix could look like a scene.
    const sample=start?text.slice(text.indexOf('\n')===-1?text.length:text.indexOf('\n')+1):text;
    if(token===epoch){
      const name=Campaign.replayName(sample);
      scene(Campaign.resolve(name),name);
      await readRuns(f,token);
    }
  }catch{if(token===epoch)unread('No se pudo leer el archivo. Vuelve a elegirlo.');}
  // Choosing a zone meanwhile leaves it halfway.
  if($('alert').textContent===reading)announce('');
};
// The whole file, once and without leaving the browser, to know every step it
// proves. What stays is a digest without names or chat, so that no other page
// of AEON has to ask for the file again.
async function readRuns(file,token){
  const digest=Resumen(),reader=file.stream().pipeThrough(new TextDecoderStream()).getReader();
  for(let part;!(part=await reader.read()).done;)digest.anota(part.value);
  if(token!==epoch)return;
  digestDate=digest.guarda();
  showDigest();
  announce('');
  const text=digest.texto();
  if(!showRuns(text))return unread(text?'Es el registro del juego, pero aún no dice qué personaje llevas. Sube un nivel, gasta el punto y vuelve a leerlo. Si juegas en grupo, mejor a solas.':
    'Ese Client.txt no tiene personajes que reconocer. Tu progreso sigue igual.');
  // Pressing the button always gets an answer, also when there is nothing new.
  if($('recovered').hidden&&$('alert').hidden)announce('Registro leído. Nada nuevo que marcar en «'+current().name+'».');
  $($('recovered').hidden?'alert':'recovered').scrollIntoView({block:'nearest'});
}
// A log can hold several characters: the last one played goes first.
function showRuns(text){
  const journal=Journal.open(),box=$('runs');
  journal.read(text);
  const runs=journal.runs().reverse();
  box.replaceChildren(...runs.map((run,i)=>new Option(run.class+' · nivel '+run.level,String(i))));
  $('runsRow').hidden=runs.length<2;
  box.onchange=()=>meet({...runs[box.value],now:true});
  if(runs.length)meet(runs[0]);
  return runs[0];
}
function showDigest(){
  const kept=Resumen.lee();
  $('leftRead').hidden=!kept;
  if(kept)$('leftReadDate').textContent='Registro leído el '+new Date(kept.cuando).toLocaleString('es-ES',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})+'. Cuando avances, vuelve a leerlo.';
  return kept;
}
$('forgetDigest').onclick=()=>{
  Resumen.olvida();
  $('runsRow').hidden=true;lastRun=null;
  offerProgress();showDigest();
  announce('Registro olvidado en este navegador. Lo que ya estaba marcado se queda.');
};
let remembered=false,connecting=false,initial=false,steam=false;
function connectionState(){
  $('autoZone').disabled=connecting;
  $('otherLog').disabled=$('start').disabled=connecting||follow||remembered;
  $('stop').disabled=!follow;
  $('forgetLog').hidden=!remembered;
  $('autoZone').textContent=follow?(remembered?'Desactivar automático':'Desconectar'):
    remembered?'Reconectar':steam?'Usar Client.txt de Steam':'Activar zona automática';
  $('liveState').textContent=connecting?'Conectando…':follow?$('logState').textContent:
    remembered?'En pausa · Reconecta o usa «Olvidar Client.txt» en los ajustes.':
    steam?'Zona automática · Actívala una vez para recordar el registro de Steam y leer la última escena al abrir.':
    'Elige Client.txt una vez. AEON recordará su ruta y buscará la última zona al abrir.';
}
async function stop(forget=false){
  follow=false;initial=false;stranger=false;epoch++;clearTimeout(timer);
  lastRun=null;
  $('logState').textContent='Desconectado';
  cueZone=null;visitChanged=true;
  if(detected){detected=null;unavailable=false;}
  render();
  $('source').textContent='Selección manual';
  connecting=true;connectionState();
  try{
    await invoke('stop_log',{forget});
    if(forget)remembered=false;
    window.dispatchEvent(new Event('aeon-grown'));
  }catch{message('No se pudo desconectar u olvidar el registro. Revisa los permisos antes de reiniciar.');}
  finally{connecting=false;connectionState();}
}
async function poll(token){
  if(!follow||token!==epoch)return;
  try{
    const [reset,name,areas=[],points=[],feats=[],login=false,grown=false]=await invoke('poll_log');
    if(token!==epoch)return;
    if(grown){
      window.dispatchEvent(new Event('aeon-grown'));
      // Several passives in a row are a single reading.
      clearTimeout(growing);
      if(!stranger)growing=setTimeout(()=>levelUp(token),700);
    }
    // Someone enters, maybe with another character. Until the log tells who it
    // is nothing is marked. Once it does, its whole history comes along.
    if(login&&remembered)stranger=true;
    if(stranger){
      if(areas.length||grown)await recover(token);
      if(token!==epoch)return;
    }else{
      credit(Progress.proven(areas,points,current().status,feats));
      for(const id of areas.filter(code=>!Areas.early(code)).map(Areas.zone).filter(Boolean)){
        left.moved(Left.leaving(current(),id));
        enter(id);
      }
    }
    const snapshot=initial;
    initial=false;
    if(name){
      scene(Campaign.resolve(name),name);
      if(snapshot&&(!unavailable||detected)){
        $('source').textContent='Última escena · comprueba la zona';
        $('logState').textContent='Última escena · '+(detected?.name||atlas[current().zone].es)+' · Siguiendo cambios';
      }
      connectionState();
    }else if(reset||snapshot){
      scene(null);
      $('logState').textContent='Conectado · Esperando una escena nueva…';
      connectionState();
    }
  }catch{
    if(token===epoch){
      scene(null);
      $('logState').textContent='Registro no disponible. Reintentando…';
      connectionState();
    }
  }
  if(token===epoch)timer=setTimeout(()=>poll(token),600);
}
// Somebody has levelled up nearby. The history tells whether it is this character.
let growing;
async function levelUp(token){
  const run=await invoke('log_history').catch(()=>null),profile=current();
  if(token!==epoch||stranger||!Array.isArray(run)||run[6]===false)return;
  const [,level,,,,id]=run;
  // Born with AEON open: the first level-up says who the open profile belongs to.
  if(!profile.hero&&profile.refused!==id&&!profiles.some(p=>p.hero===id))return recover(token);
  if(id!==profile.hero||level===profile.level)return;
  profile.level=level;
  save();render();
}
async function recover(token){
  try{
    const run=await invoke('log_history');
    if(token!==epoch)return;
    if(!Array.isArray(run)){
      if(stranger)announce('El registro aún no dice qué personaje llevas. Sube un nivel y gasta el punto. Si juegas en grupo, mejor a solas. Hasta entonces no se marca nada.');
      return;
    }
    const [name,level,areas,points,feats=[],id,now]=run;
    stranger=now===false;
    if(stranger&&profiles.some(p=>p.hero===id))announce('No se sabe con qué personaje has entrado hasta que suba de nivel. Hasta entonces no se marca nada.');
    else meet({class:name,level,areas,points,feats,id,now});
    window.dispatchEvent(new Event('aeon-grown'));
  }catch{/* The live reader reports an unavailable log by itself. */}
}
if(invoke){
  document.body.classList.add('desktop');
  $('native').hidden=false;
  // Navigation away from this document ends polling. Do not leave a global shortcut registered.
  document.querySelector('a[href="lab.html"]').hidden=true;
  document.querySelector('.brand').removeAttribute('href');
  window.addEventListener('pagehide',()=>{
    if(follow)stop(false);
    if(globalKey)invoke('hotkey',{enabled:false}).catch(()=>{});
  });
  document.querySelectorAll('.web').forEach(el=>el.hidden=true);
  // The application never leaves its own page: the player's browser opens the repository.
  $('repo').hidden=false;
  $('repo').onclick=()=>invoke('open_repo').catch(()=>message('No se pudo abrir el navegador. El código está en github.com/Ghenwy/aeon-poe2-atlas'));
  window.addEventListener('aeon-menu',options);
  $('playControls').hidden=false;
  if(typeof setupPlayHud==='function')setupPlayHud();
  async function connect(resume,automatic,useSteam=false){
    if(connecting||follow)return;
    const token=++epoch;
    connecting=true;connectionState();
    try{
      const ok=resume?await invoke('resume_log'):useSteam?await invoke('use_steam'):await invoke('choose_log',{automatic});
      if(!ok)return;
      remembered=automatic;
      if(token!==epoch)return await stop(automatic&&!resume);
      follow=true;initial=automatic;
      $('logState').textContent=automatic?'Buscando la última escena…':'Esperando el próximo cambio de zona…';
      poll(token);
      if(automatic)recover(token);
    }catch{
      if(resume)remembered=true;
      if(token!==epoch)return;
      message('No se pudo abrir Client.txt. Si cambió de carpeta, olvídalo y vuelve a elegirlo.');
    }finally{connecting=false;connectionState();}
  }
  $('autoZone').onclick=()=>follow?stop(true):connect(remembered,true,steam);
  $('otherLog').onclick=()=>connect(false,true);
  $('start').onclick=()=>connect(false,false);
  $('stop').onclick=$('forgetLog').onclick=()=>stop(true);
  async function setPin(enabled){
    const pin=$('pin');
    pin.disabled=true;
    try{
      await invoke('pin',{enabled});
      pin.checked=enabled;
      try{localStorage.setItem('aeon-pin',String(enabled));}
      catch{message('No se pudo recordar la fijación para el próximo inicio.');}
    }catch{pin.checked=!enabled;message('No se pudo ajustar «Siempre visible».');}
    finally{pin.disabled=false;}
  }
  $('pin').onchange=e=>setPin(e.target.checked);
  let pinned=true;
  try{pinned=localStorage.getItem('aeon-pin')!=='false';}catch{}
  setPin(pinned);
  invoke('steam_available').then(available=>{steam=available;connectionState();}).catch(()=>{});
  connect(true,true);
  $('hotkey').onchange=async e=>{
    const key=e.target,enabled=key.checked;
    key.disabled=true;
    try{
      await invoke('hotkey',{enabled});
      globalKey=enabled;
    }catch{
      key.checked=globalKey;
      message(enabled?'F8 global no disponible. Utiliza el botón de navegación.':
        'F8 global sigue activo. Cierra AEON para liberarlo.');
    }finally{key.disabled=false;}
  };
}
Mission.roman.forEach((roman,index)=>{
  const group=element('optgroup');
  group.label='Acto '+roman;
  for(const z of Mission.plans.values())if(z.act===index+1)group.append(new Option(z.name,z.id));
  $('zone').append(group);
});
for(const g of goals)$('target').add(new Option(g.title,g.id));
load();$('source').textContent='Selección manual';render();
// On the web, whatever another page of AEON has read since the last visit.
if(!invoke){
  const kept=showDigest();
  if(kept&&kept.cuando>(localStorage.getItem(digestKey)||'')){
    digestDate=kept.cuando;
    const plan=Mission.plans.get(Areas.zone(showRuns(kept.texto)?.last));
    if(plan)scene(Campaign.resolve(plan.en),plan.en);
  }
}
// A development-only switch exercises the real WebView2 resize and restore path.
async function desktopCheck(){
  if(!await invoke('guide_ready'))return;
  const waitForSize=(width,height)=>new Promise(resolve=>{
    const start=performance.now();
    function check(){
      if(Math.abs(innerWidth-width)<=2 && Math.abs(innerHeight-height)<=2)resolve(true);
      else if(performance.now()-start>5000)resolve(false);
      else requestAnimationFrame(check);
    }
    check();
  });
  const original=[innerWidth,innerHeight];
  const small=await setCompact(true) && await waitForSize(400,580);
  const restored=await setCompact(false) && await waitForSize(...original);
  await invoke('smoke_complete',{success:small && restored});
}
if(invoke && $('title').textContent && $('routes').childElementCount && $('perks').childElementCount===5){
  desktopCheck().catch(()=>message('No se pudo comunicar con el contenedor de escritorio.'));
}
