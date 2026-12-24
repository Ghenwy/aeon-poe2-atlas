'use strict';
// A single decision about what can be shown, independent of display size.
function createCompanion(){
  const paint=Instrument.mount($('panelInstrument'));
  let mission=null,rituals=0,panelPresses=null;
  function snapshot(scanning=false,presses=0){
    const zone=$('title').textContent;
    const tab=$('tabCompass'),manual=$('gameCompass');
    const base={type:'bearing',zone,mission,arrow:null,tone:'idle',state:'Sin rumbo',at:0};
    if(scanning){
      base.f9=true;
      base.presses=presses;
      if(!tabCompass.canScan())return {...base,title:'Zona sin cobertura'};
      if(tabCompass.returning()&&mission){
        base.mission={...mission,action:'Regreso al transportador · F9',
          hint:'Mantén la cruz y el icono dentro del mapa central. Para explorar, vuelve al panel y abre F9 sin marcar el regreso.'};
      }
      if(tab.dataset.state==='idle')return {...base,state:tabCompass.returning()?'Regreso':'Visor activo',title:'Abre TAB y pulsa F9'};
    }
    if(!tab.hidden&&tab.dataset.state!=='idle'){
      const kind=tab.dataset.state;
      const arrow=$('tabArrow').hidden?null:$('tabArrow').textContent;
      const title=$('tabTarget').textContent;
      const at=Number(tab.dataset.at)||0;
      if(kind==='expired')return {...base,at,title:'Actualiza la referencia'};
      if(arrow){
        const route=kind==='route';
        const inferred=tab.dataset.reference==='alignment';
        const after=tab.dataset.after;
        const brief=tab.dataset.short&&(after||title!=='Paso corto');
        const state=brief?'Paso corto':after?'Explorar':inferred?'Contornos':route?'Estimación':'Explorar';
        return {...base,at,arrow,after,bends:tab.dataset.bends,title,state,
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
      if(kind==='refused')return {...base,state:'Sin lectura',title:tab.dataset.notice};
      if(kind==='located')return {...base,state:'Te he situado',title:
        $('zone').value==='mausoleum'?'Busca el cruce circular':'Falta un paso claro'};
      if(kind==='unclear')return {...base,title:'Falta cruz o entrada'};
      if(kind==='noCross')return {...base,title:panelPresses!==null?'Deja la cruz visible':'Centra tu cruz en TAB'};
      if(kind==='ambiguousCross')return {...base,title:'Veo varias cruces'};
      if(kind==='noReference')return {...base,title:'Falta un punto visible'};
      if(kind==='noWaypoint')return {...base,state:'Regreso',title:'Centra el transportador'};
      if(kind==='surveyed')return {...base,state:'Te he situado',title:
        tab.dataset.reason==='split'?'Los caminos discrepan':'Sin paso común'};
      if(kind==='conflict')return {...base,title:'Revisa la zona'};
      if(kind==='unaligned')return {...base,state:'Mapa reiniciado',title:'TAB abierto y F9'};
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
    if(mission)return {...base,state:'Siguiente paso',title:mission.action};
    const next=$('routes').querySelector('.step b');
    const goal=!manual.hidden&&$('bearingGoal').textContent;
    return {...base,title:next?next.textContent:goal||'Sin destino activo'};
  }

  function refresh(){
    paint(snapshot(panelPresses!==null,panelPresses));
  }
  function chapter(plan,profile){
    const rewards=$('chapterRewards'),examples=$('variations');
    rewards.replaceChildren();
    $('permanentBook').hidden=plan?.act!==1;
    rewards.hidden=plan?.act===1;
    if(!plan)rewards.append(element('p','Esperando una zona conocida.'));
    if(plan?.act>1){
      const items=Mission.milestones(plan.act,profile.status);
      const count=items.filter(t=>t.status==='done').length;
      rewards.append(element('div','Mejoras · Acto '+mission.act+' · '+count+' / '+items.length,'kicker'));
      for(const item of items){
        const b=button('',()=>previewZone(item.zone));
        b.className='perk'+(item.status==='done'?' complete':'');
        const text=element('span');
        text.append(element('b',item.label),element('small',item.name+' · '+statuses[item.status]));
        b.append(element('i',item.status==='done'?'✓':'◇'),text);
        rewards.append(b);
      }
      rewards.append(element('small','Selección de mejoras. Abre un esquema sin cambiar de zona. Confirma la recompensa en «Revisar pasos».'));
    }
    examples.hidden=plan?.id!=='frey';
    if(!examples.hidden&&!examples.childElementCount){
      examples.append(element('div','Villafrey · posibles variantes','kicker'));
      Instrument.variants(examples);
      examples.append(element('small','El rombo del jefe cambia de lado. Los círculos son posibles altares. El claro central por sí solo no fija el rumbo.'));
    }
  }
  const watch=new MutationObserver(refresh);
  for(const id of ['tabCompass','gameCompass','landmarks']){
    watch.observe($(id),{childList:true,attributes:true,subtree:true,characterData:true});
  }
  function visit(id,profile,rows,newVisit){
    const plan=Mission.plans.get(id);
    if(newVisit||profile.status.altars==='done')rituals=0;
    mission=Mission.describe(id,profile,rows,rituals);
    chapter(plan,profile);
    if(newVisit)$('missionBook').open=false;
    Instrument.scheme($('itinerary'),mission);
    $('missionControls').hidden=!plan;
    $('missionList').replaceChildren();
    $('confirmMission').onclick=null;
    $('confirmMission').hidden=true;
    if(plan){
      const next=plan.tasks.find(n=>n.key===mission.next);
      if(next){
        const confirm=$('confirmMission');
        confirm.hidden=false;
        confirm.textContent=next.task==='spirit'?'Confirmar +30 de espíritu':'Confirmar · '+next.label;
        confirm.title=next.action;
        confirm.onclick=()=>setStatus(next.key,'done');
        if(next.key==='altars'){
          confirm.textContent='Confirmar altar '+(rituals+1)+' de 3';
          confirm.onclick=()=>{
            if(++rituals===3)setStatus('altars','done');
            else render();
          };
          if(rituals)$('missionList').append(button('Reiniciar altares de esta visita',()=>{rituals=0;render();}));
        }
      }
      for(const task of plan.tasks){
        const label=element('label',task.action);
        const control=showStatus({id:task.key,title:task.action});
        if(task.key==='altars')control.onchange=()=>{rituals=0;setStatus(task.key,control.value);};
        label.append(control);
        $('missionList').append(label);
      }
    }
    refresh();
  }
  return {visit,snapshot,panelReader(presses){panelPresses=presses;refresh();}};
}
