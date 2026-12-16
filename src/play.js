'use strict';
// A separate display keeps the dashboard recoverable. Only the currently
// visible instruction crosses the channel, never a profile or source image.
function setupPlayHud(){
  const toggle=$('playHud');
  // Two AEON sessions must never exchange bearings even if they share an origin.
  const channel=Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n=>n.toString(16).padStart(2,'0')).join('');
  const wire=new BroadcastChannel('aeon-'+channel);
  let active=false,scanning=false,previous='',presses=0;
  const consent=$('oneConsent');
  function snapshot(){
    const zone=$('title').textContent;
    const tab=$('tabCompass'),manual=$('gameCompass');
    const base={type:'bearing',zone,arrow:null,tone:'idle',state:'Sin rumbo',at:0};
    if(scanning){
      base.f9=true;
      base.presses=presses;
      if(!tabCompass.canScan())return {...base,title:'Zona sin cobertura'};
      if(tab.dataset.state==='idle')return {...base,state:tabCompass.returning()?'Regreso':'Visor activo',title:'Abre TAB y pulsa F9'};
    }
    if(!tab.hidden&&tab.dataset.state!=='idle'){
      const kind=tab.dataset.state;
      const arrow=$('tabArrow').hidden?null:$('tabArrow').textContent;
      const title=$('tabTarget').textContent;
      const at=Number(tab.dataset.at)||0;
      if(arrow){
        const route=kind==='route';
        const inferred=tab.dataset.reference==='alignment';
        const after=tab.dataset.after;
        const state=after?(tab.dataset.short?'Paso corto':'Explorar'):inferred?'Contornos':route?'Estimación':'Explorar';
        return {...base,at,arrow,after,title,state,
          tone:route&&!inferred?'route':'probe'};
      }
      if(kind==='here')return {...base,at,title,tone:'route',state:'Aquí'};
      if(kind==='marker'){
        const side=tab.dataset.mark;
        if(side&&Object.hasOwn(Navigation.compass,side)){
          return {...base,at,title,state:'Marca '+side+' · Sin ruta',tone:'marker',mark:Navigation.compass[side]};
        }
        return {...base,at,title,state:'Paso incierto'};
      }
      if(kind==='reading')return {...base,title:'Analizando TAB'};
      if(scanning&&kind==='refused')return {...base,state:'Sin lectura',title:tab.dataset.notice};
      if(scanning&&kind==='located')return {...base,state:'Te he situado',title:
        $('zone').value==='mausoleum'?'Busca el cruce circular':'Falta un paso claro'};
      if(scanning&&kind==='unclear')return {...base,title:'Falta cruz o entrada'};
      if(scanning&&kind==='noCross')return {...base,title:'No veo tu cruz'};
      if(scanning&&kind==='noReference')return {...base,title:'Falta un punto visible'};
      if(scanning&&kind==='noWaypoint')return {...base,title:'No veo el transportador'};
      if(scanning&&kind==='surveyed')return {...base,state:'Te he situado',title:'Sin borde claro'};
      if(scanning&&kind==='conflict')return {...base,title:'Revisa la zona'};
      if(scanning&&kind==='unaligned')return {...base,state:'Mapa reiniciado',title:'TAB abierto y F9'};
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
    if(scanning){tabCompass.setReturn(false);tabCompass.clear();}
    scanning=false;
    previous='';
    watch.disconnect();
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent='Solo brújula';
  }
  wire.onmessage=({data})=>{
    if(data==='ready'){previous='';send();}
  };
  window.addEventListener('aeon-edit',edit);
  async function change(one=false){
    if(toggle.disabled)return;
    toggle.disabled=true;
    const opening=!active;
    try{
      if(opening){
        active=true;
        scanning=one;
        presses=0;
        if(one){
          tabCompass.setReturn($('oneReturn').checked);
          tabCompass.clear();
        }
        previous='';
        listen();
        toggle.setAttribute('aria-pressed','true');
        toggle.textContent='Volver al panel';
      }
      await invoke('play_hud',{active:opening,channel,analyze:one});
      if(opening)send();
      else edit();
    }catch(e){
      edit();
      message(e==='busy'?'F9 no disponible. Cierra la aplicación que la usa o elige Analizar PNG.':
        e==='isolated'?'F9 desactivado en el perfil de ensayo.':
          'No se pudo cambiar el visor. Sigue usando el panel de AEON.');
    }finally{toggle.disabled=false;}
  }
  toggle.onclick=()=>change();
  if(consent&&typeof OneMap!=='undefined'&&tabCompass){
    invoke('one_available').then(ok=>{$('oneRow').hidden=!ok;}).catch(()=>{});
    $('openOne').onclick=()=>{
      if(active||toggle.disabled)return;
      $('oneReturn').checked=false;
      $('returnRow').hidden=!tabCompass.canReturn();
      const coverage=!tabCompass.canReturn()?'Zona sin cobertura.':
        !tabCompass.canScan()?'Requiere modo Exploración.':
        $('tabCompass').hidden?'Explorar el borde visible.':
        'Primer giro si hay paso.';
      $('oneContext').textContent=$('title').textContent+' · '+coverage+
        (follow?' Zona automática.':' Zona manual.');
      consent.showModal();
      consent.scrollTop=0;
    };
    $('cancelOne').onclick=()=>consent.close();
    $('startOne').onclick=()=>{
      if(!consent.open||active||toggle.disabled)return;
      consent.close();
      change(true);
    };
    window.addEventListener('aeon-tab-once',({detail})=>{
      if(!active||!scanning||!Number.isInteger(detail))return;
      presses++;
      tabCompass.once(detail);
      send();
    });
    window.addEventListener('aeon-f9-release-error',()=>{
      message('Lectura detenida. Cierra AEON para liberar F9.');
    });
  }
  invoke('hud_available').then(ok=>{toggle.hidden=!ok;}).catch(()=>{});
}
