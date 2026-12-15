'use strict';
// Deliberately separate from campaign saves and the log reader.
function setupAtlas(currentZone){
  const dialog=$('navigator'),act=$('atlasAct'),zone=$('atlasZone');
  const inputs=$('atlasInputs'),card=$('atlasCard');
  let selected,observations,firstSeen,ticker;
  const roman=['I','II','III','IV','V','VI'];
  roman.forEach((name,i)=>act.add(new Option('Acto '+name,i+1)));

  function age(){
    const seconds=Math.floor((Date.now()-firstSeen)/1000);
    $('atlasAge').textContent=firstSeen?'Pistas desde hace '+(seconds<60?seconds+' s':Math.floor(seconds/60)+' min'):'';
  }
  function show(){
    const result=Navigation.evaluate(selected,observations);
    $('atlasArrow').hidden=!result.arrow;
    $('atlasArrow').textContent=result.arrow||'';
    $('atlasStatus').textContent={
      detour:'Comprueba el desvío',trial:'Primer tramo · hipótesis',manual:'Sin rumbo confirmado',rejected:'Descartada',
      conflict:'Pistas contradictorias',invalid:'Dato incompatible',unsupported:'Sin cobertura'
    }[result.state];
    $('atlasText').textContent=result.text;
    $('atlasResult').dataset.state=result.state;
    const opening=inputs.querySelector('[name=open]');
    if(opening){
      opening.disabled=!result.prompt;
      opening.parentNode.firstChild.textContent=result.prompt||
        'Identifica primero las referencias.';
    }
    age();
  }
  function reset(){
    observations={};
    firstSeen=null;
    inputs.replaceChildren();
    $('cemeteryExample').open=false;
    selected=PatternCatalog.find(item=>item.id===zone.value);
    card.hidden=!selected;
    if(!selected)return;
    const routes=Navigation.connections(PatternCatalog,selected.id);
    const destination=$('atlasDestination');
    $('atlasLinks').open=false;
    $('atlasLinks').hidden=!routes.length;
    destination.replaceChildren(new Option('Elige un destino…',''),...routes.map(r=>new Option(r.name,r.id)));
    destination.onchange=()=>{
      const route=routes.find(item=>item.id===destination.value);
      $('atlasSteps').textContent=route?['Desde aquí',...route.steps].join(' → ')+' '+route.warnings.join(' '):'';
    };
    destination.onchange();
    $('atlasGoal').textContent=selected.goal;
    $('atlasSource').textContent='En prueba · v'+selected.revision+' · '+selected.source;
    $('cemeteryExample').hidden=selected.id!=='cemetery';
    for(const [key,text,choices] of selected.questions){
      const label=element('label'),check=Object.hasOwn(choices,'yes');
      const control=element(check?'input':'select');
      control.name=key;
      if(check){
        control.type='checkbox';
        label.append(control,text);
      }else{
        control.add(new Option('Sin identificar',''));
        for(const [id,value] of Object.entries(choices)){
          control.add(new Option(value+(Navigation.compass[id]===value?' '+id:''),id));
        }
        label.append(text,control);
      }
      control.onchange=()=>{
        if(key==='entry'||key==='edge'||(selected.detour&&check)){
          delete observations.open;
          inputs.querySelector('[name=open]').value='';
          firstSeen=null;
        }
        const value=check?(control.checked?'yes':''):control.value;
        if(value)observations[key]=value;
        else delete observations[key];
        firstSeen=Object.keys(observations).length?(firstSeen||Date.now()):null;
        show();
      };
      inputs.append(label);
    }
    show();
  }
  function list(id){
    const choices=PatternCatalog.filter(item=>item.act===Number(act.value)&&!item.disabled);
    zone.replaceChildren(...choices.map(item=>new Option(item.name,item.id)));
    if(id!==undefined&&choices.some(item=>item.id===id))zone.value=id;
    else if(id!==undefined){
      zone.prepend(new Option('Elige una zona…',''));
      zone.value='';
    }
    reset();
  }
  act.onchange=()=>list();
  zone.onchange=$('atlasReset').onclick=reset;
  $('cemeteryExample').ontoggle=()=>{
    if($('cemeteryExample').open)$('cemeteryExample').scrollIntoView({block:'nearest'});
  };
  $('openAtlas').onclick=()=>{
    const id=currentZone();
    act.value=String(PatternCatalog.find(item=>!item.disabled&&item.id===id)?.act||1);
    list(id);
    dialog.showModal();
    dialog.scrollTop=0;
    clearInterval(ticker);
    ticker=setInterval(age,1000);
  };
  $('closeAtlas').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    if(dialog.open)return;
    clearInterval(ticker);
    zone.replaceChildren();
    reset();
  };
}
