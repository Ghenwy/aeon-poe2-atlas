'use strict';
// A separate display keeps the dashboard recoverable. Only the currently
// visible instruction crosses the channel, never a profile or source image.
function setupPlayHud(){
  const toggle=$('playHud');
  // Two AEON sessions must never exchange bearings even if they share an origin.
  const channel=Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n=>n.toString(16).padStart(2,'0')).join('');
  const wire=new BroadcastChannel('aeon-'+channel);
  let active=false,scanning=false,previous='',presses=0,inPanel=false;
  const consent=$('oneConsent');
  // An edition that never sees the map has no bearing to show alone. «Ver sin clics» opens the same display.
  const alone=!!tabCompass;
  let generation=0;
  function panelState(on){
    inPanel=on;
    if(!consent)return;
    $('openOne').textContent=on?'Parar F9':'Brújula F9';
    $('panelF9').textContent=on?'Parar F9':'Activar F9';
    $('panelF9').setAttribute('aria-pressed',String(on));
    $('openPlan').disabled=$('hudDensity').disabled=on;
    toggle.hidden=on;
    companion.panelReader(on?presses:null);
  }
  function send(){
    if(!active||inPanel)return;
    const msg=companion.snapshot(scanning,presses),key=JSON.stringify(msg);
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
    generation++;
    active=false;
    if(scanning)tabCompass.pause();
    scanning=false;
    if(inPanel)panelState(false);
    previous='';
    watch.disconnect();
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent='Solo brújula';
    if(!alone)toggle.hidden=true;
  }
  wire.onmessage=({data})=>{
    if(data==='ready'){previous='';send();}
  };
  window.addEventListener('aeon-edit',edit);
  async function change(one=false,density='micro'){
    if(toggle.disabled||inPanel)return;
    toggle.disabled=true;
    const opening=!active;
    try{
      if(opening){
        active=true;
        scanning=one;
        presses=0;
        if(one){
          tabCompass.setReturn($('oneReturn').checked);
        }
        previous='';
        listen();
        toggle.setAttribute('aria-pressed','true');
        toggle.textContent='Volver al panel';
        toggle.hidden=false;
      }
      await invoke('play_hud',{active:opening,channel,analyze:one,density});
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
  $('openPlan').onclick=()=>change(false,$('hudDensity').value);
  if(consent&&typeof OneMap!=='undefined'&&tabCompass){
    invoke('one_available').then(ok=>{$('oneRow').hidden=$('panelF9').hidden=!ok;}).catch(()=>{});
    const inline=$('panelF9');
    $('panelInstrument').querySelector('.heading').append(inline);
    async function stopPanel(){
      generation++;
      if(!inPanel)return;
      edit();
      toggle.disabled=true;
      try{
        await invoke('play_hud',{active:false,channel,analyze:false,density:'panel'});
      }catch{message('Lectura detenida. Cierra AEON para liberar F9.');}
      finally{toggle.disabled=false;}
    }
    window.addEventListener('aeon-settings',stopPanel);
    $('openOne').onclick=inline.onclick=()=>{
      if(inPanel)return stopPanel();
      if(active||toggle.disabled)return;
      $('oneReturn').checked=false;
      $('returnRow').hidden=!tabCompass.canReturn();
      const coverage=tabCompass.canScan()?'Va al destino si ya se ve en el mapa y, si no, a descubrirlo.':
        'Zona sin cobertura.';
      const updateGoal=()=>{
        const goal=$('oneReturn').checked?'Regreso. Centra el transportador y tu cruz en TAB.':coverage;
        $('oneContext').textContent=$('title').textContent+' · '+goal+(follow?' Zona automática.':' Zona manual.');
      };
      $('oneReturn').onchange=updateGoal;
      updateGoal();
      consent.showModal();
      consent.scrollTop=0;
    };
    $('cancelOne').onclick=()=>consent.close();
    $('startPanel').onclick=async()=>{
      if(!consent.open||active||toggle.disabled)return;
      consent.close();
      toggle.disabled=true;
      const back=$('oneReturn').checked;
      const request=++generation;
      try{
        await invoke('play_hud',{active:true,channel,analyze:true,density:'panel'});
        if(request!==generation){
          await invoke('play_hud',{active:false,channel,analyze:false,density:'panel'});
          return;
        }
        tabCompass.setReturn(back);
        active=scanning=true;
        presses=0;
        panelState(true);
        $('panelInstrument').scrollIntoView({block:'nearest'});
      }catch(e){
        message(e==='busy'?'F9 no disponible. Cierra la aplicación que la usa.':
          e==='isolated'?'F9 desactivado en el perfil de ensayo.':'No se pudo activar F9 en el panel.');
        $('alert').scrollIntoView({block:'nearest'});
      }finally{toggle.disabled=false;}
    };
    $('startOne').onclick=()=>{
      if(!consent.open||active||toggle.disabled)return;
      consent.close();
      change(true,$('hudDensity').value);
    };
    window.addEventListener('aeon-tab-once',({detail})=>{
      if(!active||!scanning||!Number.isInteger(detail))return;
      if(inPanel&&document.querySelector('dialog[open]'))return;
      presses++;
      const result=tabCompass.once(detail);
      if(inPanel){
        companion.panelReader(presses);
        const request=generation;
        result.then(()=>{
          if(request===generation&&inPanel)$('panelInstrument').scrollIntoView({block:'nearest'});
        });
      }
      send();
    });
    window.addEventListener('aeon-f9-release-error',()=>{
      message('Lectura detenida. Cierra AEON para liberar F9.');
    });
  }
  invoke('hud_available').then(ok=>{toggle.hidden=!ok||!alone;$('densityRow').hidden=$('openPlan').hidden=!ok;}).catch(()=>{});
}
