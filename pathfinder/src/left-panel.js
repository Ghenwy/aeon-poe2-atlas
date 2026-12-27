'use strict';
// «¿Qué me dejo atrás?» beside the guide, and one line of it over the game
// when the panel is compact. The answer comes from left.js.
function createLeftPanel(){
  let notice='';
  const zone=id=>Mission.plans.get(id).name;
  const gains=items=>items.map(item=>item.gain).join(' y ');
  function way({zone:id,travel,to,walk}){
    if(travel==='here')return 'Está en esta zona.';
    if(travel==='next')return 'Se entra desde donde estás.';
    if(!to)return 'Búscala en el mapa del mundo.';
    if(!walk)return 'Viaja a su punto de ruta.';
    return walk===1?'Viaja a '+zone(to)+' y entra desde allí.':'Viaja a '+zone(to)+'. Queda a '+walk+' zonas.';
  }
  function state(item){
    const text=!item.sure?'Sin confirmar':item.type==='passive'?'Pendiente · El registro no tiene su aviso':'Pendiente';
    return element('span',text,'estado'+(item.sure?'':' duda'));
  }
  function reward(item,i,{length}){
    const box=element('div',null,'mejora'),steps=element('ol',null,'pasos'),actions=element('div',null,'acciones');
    if(length>1)box.append(element('p',item.gain,'premio'));
    steps.append(...item.how.map(text=>element('li',text)));
    box.append(element('b',item.source),state(item),steps);
    if(item.options.length)box.append(element('p','Eliges una: '+item.options.map(o=>o.name+', '+o.gain.toLowerCase()).join('; ')+'.'+
      (item.swap?' '+item.swap:''),'menor'));
    if(item.doubt)box.append(element('p','Dato por confirmar. '+item.doubt,'menor'));
    const own=button('Ya la tengo',()=>setStatus(item.key,'done')),skip=button('La dejo',()=>setStatus(item.key,'skip'));
    own.className='boton chico';skip.className='boton chico hueco';
    actions.append(own,skip);
    // The application never leaves its own page.
    if(!invoke){
      const link=element('a','Ver en PoE2DB');
      link.href=item.link;link.target='_blank';link.rel='noopener';
      actions.append(link);
    }
    box.append(actions);
    return box;
  }
  function row(stop,number,open){
    const item=element('li',null,'parada'),more=element('details'),head=element('summary');
    const title=element('h4',zone(stop.zone));
    title.append(' ',element('small','Acto '+Mission.roman[Mission.plans.get(stop.zone).act-1]));
    head.append(title,element('span',gains(stop.items),'premio'));
    more.open=open;
    more.append(head,element('p',way(stop)),...stop.items.map(reward),element('p','Por qué: '+stop.why.join(' '),'menor'));
    item.append(element('span',String(number),'nodo'),more);
    return item;
  }
  // The same ring the game draws in the middle of the passive tree. What the
  // log cannot prove is settled by comparing one with the other.
  function compare(profile,stops){
    const drawn=Permanents.list.filter(item=>item.tree in Left.ring);
    const unsure=stops.flatMap(stop=>stop.items).filter(item=>item.tree in Left.ring&&!item.sure),doubts=unsure.length;
    $('leftCheck').hidden=!doubts&&!$('leftCheck').open;
    $('leftCheck').querySelector('summary').textContent=doubts?'Confirmar '+doubts+' de un vistazo':'Todo confirmado';
    // The game marks what is missing. Without a single mark, one press settles them all.
    $('leftAll').hidden=doubts<2;
    $('leftAll').textContent='Tengo las '+doubts;
    $('leftAll').onclick=()=>{for(const {key} of unsure)setStatus(key,'done');};
    $('leftRing').replaceChildren(element('kbd','P'),...drawn.map(item=>{
      const angle=Left.ring[item.tree]*Math.PI/180,done=profile.status[item.key]==='done';
      const at=stops.findIndex(stop=>stop.zone===item.zone);
      const node=button(done?'✓':at<0?'':String(at+1),()=>setStatus(item.key,done?'unknown':'done'));
      node.className='hito'+(done?' hecho':at<0?' lejos':'');
      node.title=zone(item.zone)+' · '+item.gain;
      node.setAttribute('aria-label',node.title);
      node.setAttribute('aria-pressed',String(done));
      node.style.left=50+45*Math.sin(angle)+'%';
      node.style.top=50-45*Math.cos(angle)+'%';
      return node;
    }));
  }
  function collected(profile){
    const items=Permanents.list.filter(item=>profile.status[item.key]==='done');
    $('leftDone').hidden=!items.length;
    $('leftDone').querySelector('summary').textContent='Ya recogidas · '+items.length;
    $('leftDone').querySelector('ul').replaceChildren(...items.map(item=>{
      const line=element('li',null,'estado firme');
      line.append(element('span',item.gain+' · '+zone(item.zone)+' · '+
        (profile.proof[item.key]?'Lo dice '+profile.proof[item.key]:'Lo marcaste tú')));
      return line;
    }));
  }
  // Beside the game there is room for one thing: what is here or certainly
  // missing in this act. If nothing is, one question about what the log cannot
  // know, which two buttons settle.
  function beside(stops){
    const at=stops.find(stop=>stop.travel==='here'),late=stops.filter(stop=>stop!==at&&stop.items.some(item=>item.sure));
    const first=at||late[0],doubt=!notice&&!first&&stops[0]?.items[0];
    $('leftLine').hidden=!first&&!notice;
    $('leftLine').textContent=notice||first&&(late.length?'Te dejas '+late.length+' · ':'')+
      (at?'Aquí: '+gains(at.items):zone(first.zone)+': '+gains(first.items.filter(item=>item.sure)));
    $('leftAsk').hidden=!doubt;
    if(!doubt)return;
    $('leftAskText').textContent=doubt.gain+' · '+zone(doubt.zone);
    $('leftYes').onclick=()=>setStatus(doubt.key,'done');
    $('leftNo').onclick=()=>setStatus(doubt.key,'pending');
  }
  function show(profile,here){
    const {now,behind,other,ahead,done,total}=Left.review(Left.standing(profile,here),here);
    const main=[...now,...behind],stops=[...main,...other];
    $('leftCount').textContent=done+' de '+total;
    $('leftMeter').max=total;
    $('leftMeter').value=done;
    $('leftNotice').hidden=!notice;
    $('leftNotice').textContent=notice;
    $('leftStops').replaceChildren(...main.map((stop,i)=>row(stop,i+1,i===0)));
    $('leftOrder').hidden=main.length<2;
    $('leftOther').hidden=!other.length;
    $('leftOther').firstElementChild.textContent='En otros actos · '+other.length;
    $('leftOther').lastElementChild.replaceChildren(...other.map((stop,i)=>row(stop,main.length+i+1,false)));
    $('leftEmpty').textContent=(main.length?'':other.length?'Nada pendiente en este acto. ':'Nada pendiente hasta aquí. ')+
      (ahead===1?'Queda 1 mejora más adelante.':ahead?'Quedan '+ahead+' mejoras más adelante.':'');
    collected(profile);
    compare(profile,stops);
    beside(main);
  }
  $('leftFile').onclick=$('heroFile').onclick=()=>$('file').click();
  $('leftLine').onclick=()=>{
    setCompact(false);
    $('left').scrollIntoView({block:'start'});
  };
  return {
    show,
    // Items which stay in the stretch the player has just moved on from.
    moved(items){
      const byZone=Map.groupBy(items,item=>item.zone);
      notice=items.length?'Te dejas atrás '+[...byZone].map(([id,list])=>gains(list)+' en '+zone(id)).join(', ')+'.':'';
    },
    settle(){notice='';}
  };
}
