'use strict';
// «Mejoras permanentes»: the six acts in one window. What each reward gives,
// where it is and how to get it. The data is in permanents.js. Loaded after
// guide.js, which does not need to know about this window.
(()=>{
  const dialog=$('permanents'),groups=[];
  const list=(tag,items)=>{
    const node=element(tag);
    node.append(...items.map(text=>element('li',text)));
    return node;
  };
  function place(item){
    if(!item.zone)return item.source;
    const {boss,side}=item.effort,name=Mission.plans.get(item.zone).name;
    return name+(side?' · Desvío'+(boss?' con jefe':''):boss?' · Jefe':'');
  }
  function detail(item){
    const box=element('div',null,'mejora'),steps=list('ol',item.how),actions=element('div',null,'acciones');
    steps.className='pasos';
    if(item.zone)box.append(element('b',item.source));
    box.append(steps);
    if(item.claim)box.append(element('p','Dónde se cobra: '+item.claim.text+'.'));
    if(item.options.length)box.append(element('p','Eliges una.'+(item.changeable?' Se puede cambiar después en el árbol de pasivas.':'')),
      list('ul',item.options.map(o=>o.name+': '+o.gain)));
    if(item.doubt)box.append(element('p','Dato por confirmar. '+item.doubt));
    box.append(element('p','Para qué sirve: '+item.why,'menor'));
    if(item.zone)actions.append(button('Ver esquema de la zona',()=>previewZone(item.zone)));
    // The application never leaves its own page.
    if(!invoke){
      const link=element('a','Ver en PoE2DB');
      link.href=item.link;link.target='_blank';link.rel='noopener';
      actions.append(link);
    }
    if(actions.childElementCount)box.append(actions);
    return box;
  }
  function row(item){
    const line=element('li',null,'renglon'),own=element('input'),more=element('details'),head=element('summary');
    const state=element('small',null,'estado');
    own.type='checkbox';
    own.setAttribute('aria-label','Ya la tengo: '+item.gain+', '+place(item));
    own.onchange=()=>{setStatus(item.key,own.checked?'done':'unknown');refresh();};
    head.append(element('b',item.gain),element('small',place(item)),state);
    more.append(head,detail(item));
    line.append(own,more);
    return {item,line,own,state};
  }
  function group(title,items){
    const box=element('details'),head=element('summary',title),count=element('span'),rows=items.map(row),lines=element('ul',null,'renglones');
    head.append(count);
    lines.append(...rows.map(r=>r.line));
    box.append(head,lines);
    $('permanentActs').append(box);
    groups.push({box,count,rows});
  }
  function refresh(){
    const {status}=current(),{spirit,passive}=Permanents.totals(status);
    const done=items=>items.filter(item=>status[item.key]==='done').length;
    $('permanentTotals').textContent=done(Permanents.list)+' de '+Permanents.list.length+' recogidas · Espíritu '+spirit.got+' de '+spirit.total+
      ' · Pasivas de set de armas '+passive.got+' de '+passive.total;
    for(const {count,rows} of groups){
      count.textContent=done(rows.map(r=>r.item))+' de '+rows.length;
      for(const {item,line,own,state} of rows){
        const mark=status[item.key]||'unknown';
        own.checked=mark==='done';
        line.classList.toggle('hecha',own.checked);
        state.textContent=[item.verified?'':'Dato por confirmar',['done','unknown'].includes(mark)?'':statuses[mark]].filter(Boolean).join(' · ');
      }
    }
  }
  function open(){
    const act=Mission.plans.get($('zone').value)?.act||1;
    groups.forEach(({box},i)=>{box.open=i===act-1;});
    refresh();
    dialog.showModal();
    $('permanentActs').scrollTop=0;
  }
  Mission.roman.forEach((roman,i)=>group('Acto '+roman,Permanents.byAct(i+1)));
  group('Después de la campaña',Permanents.after);
  $('allPermanents').hidden=false;
  $('allPermanents').onclick=open;
  $('closePermanents').onclick=()=>dialog.close();
  window.addEventListener('aeon-settings',()=>dialog.close());
  if(location.hash==='#mejoras')open();
})();
