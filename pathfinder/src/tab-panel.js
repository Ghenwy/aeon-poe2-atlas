'use strict';
// The PNG reader and one-shot adapter are both opt-in desktop experiments.
function createTabCompass(manual){
  const panel=$('tabCompass'),arrow=$('tabArrow'),result=$('tabResult');
  let ticket=0,timer,previous,activeZone,targets=[],pilot=false,returning=false;
  let destination=null,expiry;
  function remember(outline){
    clearTimeout(expiry);
    previous=outline;
    if(outline){
      const ttl=outline.mode==='survey'?Math.min(30000,outline.at+30000-Date.now()):30000;
      if(ttl<=0)previous=null;
      else expiry=setTimeout(()=>{previous=null;},ttl);
    }
  }
  const count=typeof OneMap==='undefined'?null:OneMap.report();
  // An unnamed scene can still be explored. Only towns are left out.
  const canScan=()=>!activeZone||pilot||TabRoute.fieldZone(activeZone);
  const sideOf=arrow=>Object.keys(Navigation.compass).find(k=>Navigation.compass[k]===arrow);
  function clear(keepOutline=false){
    if(!keepOutline)remember(null);
    panel.hidden=!pilot;
    ticket++;
    clearInterval(timer);
    panel.dataset.state='idle';
    delete panel.dataset.manual;
    $('tabManual').setAttribute('aria-expanded','false');
    $('tabManual').textContent='Modo manual';
    delete panel.dataset.at;
    delete panel.dataset.notice;
    delete panel.dataset.reference;
    delete panel.dataset.mark;
    delete panel.dataset.after;
    delete panel.dataset.bends;
    delete panel.dataset.short;
    $('tabSource').textContent='Mapa TAB · PNG local';
    arrow.hidden=true;
    arrow.textContent='';
    arrow.removeAttribute('aria-label');
    $('tabAge').textContent='';
    $('tabClear').hidden=true;
    $('tabExtras').replaceChildren();
    $('tabTarget').textContent='Brújula de prueba';
    $('tabMessage').textContent='Elige un PNG con TAB abierto en español.';
  }
  function show({state,routes=[],marks={},entry,registration,side,source},fromKey=false){
    // A failed HUD alignment must not trap the player in a loop. The next
    // voluntary press starts fresh and never retries the current capture.
    if(state!=='unaligned'||fromKey)remember(registration?.outline);
    const first=routes[0];
    const sector=route=>route?.state==='marker'&&marks[route.target]?sideOf(marks[route.target]):'';
    const mark=sector(first);
    if(mark)panel.dataset.mark=mark;
    const label=route=>{
      if(route.target==='sheet')return route.name+' · mapa reconocido';
      if(route.target==='edge'){
        const name=route.towards&&Mission.plans.get(route.towards)?.name;
        return name?'Hacia '+name:'Sigue el borde azul';
      }
      if(route.target==='junction'){
        if(route.branches>1)return (route.short?'Paso corto':'Tramo común')+' · '+route.branches+' ramales';
        return route.short?'Paso corto':'Sigue el pasillo';
      }
      if(route.target==='passage')return route.short?'Paso corto':'Explorar el pasillo';
      if(route.target==='wheel')return 'Rueda · salida '+sideOf(side);
      if(route.target==='waypoint')return 'Transportador';
      if(route.target==='portal')return 'Portal al Cementerio';
      if(route.target==='cemetery')return 'Entrada al Cementerio';
      return route.target?Mission.plans.get(route.target)?.name||'Acceso visible':'Explorar el borde visible';
    };
    if(source==='alignment')$('tabSource').textContent=(fromKey?'F9':'TAB')+' · Referencia por contornos';
    else if(source==='survey')$('tabSource').textContent='F9 · Referencias visibles';
    else if(source==='sheet')$('tabSource').textContent='F9 · Mapa de referencia de la zona';
    else if(source==='centre')$('tabSource').textContent='F9 · Cruz tapada, cuento con el centro del mapa';
    else if(fromKey)$('tabSource').textContent='F9 · Zona de la guía';
    else if(source==='context')$('tabSource').textContent='Zona de la guía · TAB';
    panel.dataset.state=state;
    panel.dataset.reference=source||'';
    $('tabClear').hidden=false;
    const descriptions={
      unaligned:fromKey?'Referencia borrada. Abre TAB y pulsa F9.':'Las vistas no encajan. Pulsa Quitar si cambió el mapa o la escala.',
      mismatch:'El mapa pertenece a otra zona.',
      invalid:'Elige un PNG válido de hasta 9 megapíxeles y 20 MB.',
      unsupported:'No reconozco el título o la escala del mapa.',
      unclear:'Falta la cruz, la entrada o el transportador.',
      noCross:fromKey?'No veo suelo del mapa alrededor de tu personaje. Abre TAB y pulsa F9.':
        'No distingo la cruz del personaje. Acércala al centro de TAB.',
      noWaypoint:'Regreso activo. Acerca el transportador al centro de TAB o desmarca el regreso para explorar.',
      surveyed:'No queda borde azul al que ir en esta vista.',
      conflict:'Los marcadores se contradicen.',
      located:source==='alignment'?'Referencia estimada':entry?'Entrada · '+atlas[entry].es:'',
      wheel:'Rueda visible · paso incierto',
      mouth:'En la salida de la rueda · comprueba el siguiente tramo',
      probe:'Prueba este primer giro. Si el paso se cierra, descarta el rumbo.',
      explore:first?.towards?'Ya se ve, falta descubrir el paso':'El destino aún no se ve en el mapa',
      route:'Primer tramo estimado',
      marker:'Acceso visible · tramo incierto',
      here:'Aquí · junto al acceso'
    };
    $('tabTarget').textContent=first?label(first):state==='mouth'||state==='wheel'?
      'Cruce del Mausoleo':entry?'Posición en la imagen':'Sin rumbo';
    const markerInfo=route=>sector(route)?'Marca al '+sector(route)+' · tramo incierto':descriptions[route.state];
    $('tabMessage').textContent=(mark?markerInfo(first):descriptions[state])+(registration?.state==='aligned'?' · Contornos compatibles':'');
    if(first?.arrow){
      if(first.short)panel.dataset.short='true';
      if(first.after)panel.dataset.after=first.after;
      if(first.bends?.length)panel.dataset.bends=first.bends.join('');
      const forecast=first.bends?.join(' · ')||first.after;
      if(forecast)$('tabMessage').textContent='Después '+forecast+' · '+$('tabMessage').textContent;
      arrow.textContent=first.arrow;
      arrow.setAttribute('aria-label','Primer giro de prueba '+sideOf(first.arrow));
      arrow.hidden=false;
    }
    for(const route of routes.slice(1)){
      const row=element('div');
      row.append(element('b',route.arrow||'◇'),element('span',label(route)),element('small',markerInfo(route)));
      $('tabExtras').append(row);
    }
    if(entry||first){
      const start=Date.now();
      panel.dataset.at=String(start);
      const age=()=>{
        const seconds=Math.floor((Date.now()-start)/1000);
        if(seconds<0||seconds>=30){
          clearInterval(timer);
          remember(null);
          panel.dataset.state='expired';
          delete panel.dataset.bends;
          delete panel.dataset.after;
          arrow.hidden=true;
          arrow.textContent='';
          arrow.removeAttribute('aria-label');
          $('tabExtras').replaceChildren();
          $('tabTarget').textContent='Referencia caducada';
          $('tabMessage').textContent='Actualiza la referencia';
          $('tabAge').textContent='';
          return;
        }
        $('tabAge').textContent='Análisis de hace '+seconds+' s';
      };
      age();timer=setInterval(age,1000);
    }
    if(!fromKey){
      // The large dial already carries the first turn. Scroll just enough
      // to expose the corresponding observation, without skipping the plan.
      (arrow.hidden?result:arrow).scrollIntoView({block:'nearest'});
    }
  }
  async function analyze(file,zone,targets,id){
    let bitmap,canvas,pixels;
    try{
      const head=new DataView(await file.slice(0,24).arrayBuffer());
      if(id!==ticket)return;
      if(file.size>20*1024*1024||head.byteLength!==24||head.getUint32(0)!==0x89504e47||
         head.getUint32(4)!==0x0d0a1a0a||head.getUint32(8)!==13||head.getUint32(12)!==0x49484452)throw Error();
      const width=head.getUint32(16),height=head.getUint32(20);
      if(width<480||height<320||width*height>9000000||width>5120||height>2880)throw Error();
      bitmap=await createImageBitmap(file,{colorSpaceConversion:'none'});
      if(id!==ticket)return;
      if(bitmap.width!==width||bitmap.height!==height)throw Error();
      canvas=new OffscreenCanvas(width,height);
      const context=canvas.getContext('2d',{willReadFrequently:true});
      context.drawImage(bitmap,0,0);
      pixels=context.getImageData(0,0,width,height);
      show(TabRoute.analyze(pixels,zone,targets,previous));
    }catch{
      if(id===ticket)show({state:'invalid'});
    }finally{
      pixels?.data.fill(0);
      if(canvas)canvas.width=0;
      bitmap?.close();
    }
  }
  $('tabClear').onclick=()=>clear();
  $('tabManual').onclick=()=>{
    const open=panel.dataset.manual===undefined;
    clear();
    manual.reset();
    if(open){
      panel.dataset.manual='true';
      $('tabManual').setAttribute('aria-expanded','true');
      $('tabManual').textContent='Cerrar modo manual';
    }
  };
  function reading(){
    clear(true);
    panel.hidden=false;
    manual.reset();
    panel.dataset.state='reading';
    $('tabMessage').textContent='Analizando el mapa…';
    return ticket;
  }
  // The same key press copied the list of missions. A step it settles changes
  // where the arrow has to go, so it counts before looking at the map.
  async function missions(token,id){
    if(typeof Quests==='undefined')return id;
    const hits=await invoke('read_missions',{ticket:token,phrases:Quests.phrases}).catch(()=>null);
    const ids=id===ticket&&Array.isArray(hits)?Quests.proven(hits,current().status):[];
    if(!ids.length)return id;
    const back=returning;
    credit(ids,'la lista de misiones');
    returning=back;
    return reading();
  }
  async function once(token){
    if(!count)return;
    if(!canScan())return count('disabled');
    let id=reading();
    try{
      const data=await invoke('read_once',{ticket:token});
      id=await missions(token,id);
      OneMap.use(data,frame=>{
        if(id!==ticket)return count('cancelled');
        // A portal back to the Cemetery appears once the encounter is over.
        const wanted=returning?['waypoint']:!pilot?[destination]:
          targets.includes('cemetery')?['portal','cemetery']:[...targets,'portal'];
        let plan=TabExplore.read(frame,wanted);
        let leg=plan.routes[0];
        if(returning&&leg?.target!=='waypoint'&&!leg?.towards){
          plan={state:'noWaypoint',routes:[]};
          leg=null;
        }
        // A mark in view beats a reference map. Otherwise a map of the zone
        // that fits what is on screen knows the way beyond the blue line.
        const walls=!returning&&leg?.state!=='route'&&sheets?.covers()&&TabSheet.walls(frame);
        const known=walls&&sheets.follow(walls,plan.player);
        if(known){plan=known;leg=known.routes[0];}
        show(plan,true);
        if(leg?.arrow){
          count(leg.state==='route'?'route':'probe',null,leg.bends?.length||0);
        }else count(leg?.state||plan.state);
        if(walls&&!known)sheets.search(walls,plan.player).then(found=>{
          if(found&&id===ticket)show(found,true);
        }).catch(()=>{/* The arrow already on screen stays. */});
      });
    }catch(error){
      if(id!==ticket)return count('cancelled');
      remember(null);
      if(error instanceof Error)count('failed');
      else count('refused',String(error));
      const notice=OneMap.error(String(error));
      panel.dataset.notice=notice;
      panel.dataset.state='refused';
      $('tabSource').textContent='Lectura F9';
      $('tabTarget').textContent='Sin rumbo';
      $('tabMessage').textContent=notice;
      $('tabClear').hidden=false;
    }
  }
  return {once,clear,canScan,
    canReturn:()=>TabRoute.fieldZone(activeZone),
    returning:()=>returning,
    pause(){
      // Revoke outstanding reads and the outline. A settled bearing keeps
      // its original expiry when the dashboard replaces the passive HUD.
      remember(null);
      if(panel.dataset.state==='reading')clear();
      else ticket++;
    },
    setReturn:on=>{
      const next=on&&TabRoute.fieldZone(activeZone);
      if(next!==returning)clear();
      returning=next;
    },
    visit(zone,rows,exit=null){
    activeZone=zone;
    destination=exit;
    pilot=['cemetery','tomb','mausoleum'].includes(zone);
    returning=false;
    targets=[];
    clear();
    $('tabOpen').hidden=!pilot;
    $('tabManual').hidden=true;
    panel.querySelector('.actions small').hidden=!pilot;
    // A selector opened in a previous visit must never supply the next visit.
    const old=$('tabFile'),picker=old.cloneNode(false);
    old.replaceWith(picker);
    if(!pilot)return;
    targets=rows.map(r=>r.route[1]||(['asinia','draven'].includes(r.task.id)?r.task.id:null)).filter(Boolean);
    $('tabMessage').textContent=targets[0]==='asinia'?'Con TAB abierto, busca un pasillo por explorar.':
      targets[0]==='draven'?'En el cruce, analiza una imagen con TAB abierto.':
      targets[0]==='cemetery'?'Regreso al Cementerio · elige una imagen con TAB abierto.':
      targets.length?'Elige un PNG con TAB abierto en español.':'Elige un PNG para situar la entrada y tu posición.';
    $('tabManual').hidden=!targets.includes('draven');
    $('tabOpen').onclick=()=>{clear(true);manual.reset();picker.click();};
    picker.oncancel=()=>{if(picker.isConnected)clear();};
    picker.onchange=()=>{
      const file=picker.files[0];
      picker.value='';
      if(!file||!picker.isConnected)return;
      clear(true);
      manual.reset();
      panel.dataset.state='reading';
      $('tabMessage').textContent='Analizando el mapa…';
      analyze(file,zone,targets,ticket);
    };
  }};
}
