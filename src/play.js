'use strict';
// A separate display keeps the dashboard recoverable. Only the currently
// visible instruction crosses the channel, never a profile or source image.
function setupPlayHud(){
  const toggle=$('playHud');
  // Two AEON sessions must never exchange bearings even if they share an origin.
  const channel=Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n=>n.toString(16).padStart(2,'0')).join('');
  const wire=new BroadcastChannel('aeon-'+channel);
  let active=false,previous='';
  function snapshot(){
    const zone=$('title').textContent;
    const tab=$('tabCompass'),manual=$('gameCompass');
    const base={type:'bearing',zone,arrow:null,tone:'idle',state:'Sin rumbo',at:0};
    if(!tab.hidden&&tab.dataset.state!=='idle'){
      const kind=tab.dataset.state;
      const arrow=$('tabArrow').hidden?null:$('tabArrow').textContent;
      const title=$('tabTarget').textContent;
      const at=Number(tab.dataset.at)||0;
      if(arrow){
        const route=kind==='route';
        return {...base,at,arrow,title,state:route?'Estimación':'Explorar',tone:route?'route':'probe'};
      }
      if(kind==='here')return {...base,at,title,tone:'route',state:'Aquí'};
      if(kind==='marker')return {...base,at,title,state:'Paso incierto'};
      if(kind==='reading')return {...base,title:'Analizando TAB'};
      if(kind==='wheel')return {...base,title:'Cruce sin paso claro'};
      if(kind==='mouth')return {...base,title:'Salida de la rueda',state:'Aquí',at};
      if(kind!=='located')return {...base,title:'Revisa el mapa'};
    }
    if((tab.hidden||tab.dataset.manual)&&!manual.hidden&&!$('gameArrow').hidden&&manual.dataset.at){
      return {...base,title:$('bearingGoal').textContent,arrow:$('gameArrow').textContent,
        at:Number(manual.dataset.at),tone:'probe',state:'Pista manual'};
    }
    if(!$('landmarks').hidden&&!$('advice').hidden&&$('advice').dataset.at&&!$('rose').hasAttribute('hidden')&&$('needle').textContent){
      return {...base,title:$('landmarkGoal').textContent,arrow:$('needle').textContent[0],
        at:Number($('advice').dataset.at),tone:'probe',state:'Pista manual'};
    }
    const next=$('routes').querySelector('.step b');
    const goal=!manual.hidden&&$('bearingGoal').textContent;
    return {...base,title:next?next.textContent:goal||'Sin destino activo'};
  }
  function send(){
    if(!active)return;
    const msg=snapshot(),key=JSON.stringify(msg);
    if(key!==previous){
      previous=key;
      wire.postMessage(msg);
    }
  }
  const watch=new MutationObserver(send);
  function listen(){
    for(const id of ['title','tabCompass','gameCompass','landmarks','routes']){
      watch.observe($(id),{childList:true,attributes:true,subtree:true,characterData:true});
    }
  }
  function edit(){
    active=false;
    previous='';
    watch.disconnect();
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent='Solo brújula';
  }
  wire.onmessage=({data})=>{
    if(data==='ready'){previous='';send();}
  };
  window.addEventListener('aeon-edit',edit);
  toggle.onclick=async()=>{
    if(toggle.disabled)return;
    toggle.disabled=true;
    const opening=!active;
    try{
      if(opening){
        active=true;previous='';listen();
        toggle.setAttribute('aria-pressed','true');
        toggle.textContent='Volver al panel';
      }
      await invoke('play_hud',{active:opening,channel});
      if(opening)send();
      else edit();
    }catch{
      edit();
      message('No se pudo cambiar el visor. Sigue usando el panel de AEON.');
    }finally{toggle.disabled=false;}
  };
  invoke('hud_available').then(ok=>{toggle.hidden=!ok;}).catch(()=>{});
}
