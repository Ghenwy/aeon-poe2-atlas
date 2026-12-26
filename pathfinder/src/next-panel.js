'use strict';
// «Siguiente pasiva». Off until the player ticks the box. Client.txt tells the
// passives, next.js answers in its own thread and the game is never touched.
(()=>{
  const key='aeon-next-passive';
  let on=false,armies={},worker=null,turn=0,wait,last=null;
  try{
    const kept=JSON.parse(localStorage.getItem(key));
    on=kept?.on===true;
    if(kept?.armies&&typeof kept.armies==='object')armies=kept.armies;
  }catch{/* A damaged preference starts again, switched off. */}
  const remember=()=>{try{localStorage.setItem(key,JSON.stringify({on,armies}));}catch{/* It lasts this session. */}};
  const points=n=>n+(n===1?' punto':' puntos');

  // Over the game only the name, and only while there is a point to spend.
  const line=button('',()=>{setCompact(false);$('next').scrollIntoView({block:'start'});});
  line.id='nextLine';line.className='aviso';line.hidden=true;
  $('leftLine').after(line);

  function draw(map){
    const make=(name,attributes)=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',name);
      for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
      return node;
    };
    const svg=make('svg',{viewBox:map.box.join(' ')});
    for(const kind of ['links','dots'])for(const state of ['rest','ahead','mine','now']){
      if(map[kind][state])svg.append(make('path',{d:map[kind][state],class:kind+' '+state}));
    }
    $('nextMap').replaceChildren(svg,...map.labels.map(({left,top,text,state})=>{
      const label=element('span',text,state);
      label.style.left=left+'%';label.style.top=top+'%';
      return label;
    }));
  }
  function row({point,name,gives},active){
    const item=element('li',null,'renglon'+(active?' activo':'')),text=element('div');
    text.append(element('b',name),element('p',gives));
    item.append(element('span',String(point),'tramo'),text);
    return item;
  }
  const quiet=text=>{$('nextState').textContent=text;$('nextBody').hidden=true;line.hidden=true;};
  function show(answer){
    if(answer.state==='nobody')return quiet('Client.txt no tiene todavía ninguna pasiva tuya. Saldrá en cuanto pongas un punto.');
    if(answer.state==='guideless')return quiet('Todavía no hay guía para '+answer.who.name+'. Las hay para '+
      answer.classes.slice(0,-1).join(', ')+' y '+answer.classes.at(-1)+'.');
    const {who,free,done,total,now,then,goal,guided,whole,map}=answer;
    if(answer.state==='locked')return quiet(who.name+' de nivel '+who.level+'. La ruta de tu ejército empieza en la zona de la '+answer.zone+', y ahí '+(answer.ascended?
      'solo puede comprar la '+answer.by+'. Con tu ascendencia no la puedes seguir.':
      'no puedes comprar hasta tu primera ascendencia. Hasta ese día, pon los puntos cerca de tu inicio: luego se devuelven.'));
    const names=now.map(one=>'«'+one.name+'»');
    $('nextState').textContent=who.name+' de nivel '+who.level+' · '+done+' de '+points(total)+'. '+
      (!now.length?'Has terminado la ruta.':free?'Tienes '+points(free)+' para poner.':'El siguiente, en cuanto subas de nivel.');
    $('nextBody').hidden=false;
    $('nextMap').hidden=!map;
    if(map)draw(map);
    $('nextPoints').replaceChildren(...now.map(one=>row(one,true)),...then.map(one=>row(one,false)));
    $('nextGoal').hidden=!goal;
    if(goal)$('nextGoal').textContent='Vas hacia «'+goal.name+'». Te '+(goal.left===1?'falta ':'faltan ')+points(goal.left)+'.';
    const note=!whole?'Al registro le falta parte de este personaje. Si en el juego tienes otras pasivas, no sigas esta ruta.':
      guided?'':'Te has salido de la ruta de la guía. Esta se ha calculado desde donde estás.';
    $('nextNote').hidden=!note;
    $('nextNote').textContent=note;
    $('nextArmy').replaceChildren(...answer.armies.map(([id,label])=>new Option(label,id,false,id===answer.army)));
    line.hidden=!free||!now.length;
    line.textContent=free>1?'Tienes '+points(free)+'. El primero, '+names[0]:'Te toca '+names[0];
    // Said once, when the level arrives while AEON is looking. Over the game
    // the line above is enough and moves nothing.
    if(last?.who.clase===who.clase&&who.level>last.who.level&&now.length&&!document.body.classList.contains('compact')){
      announce('Nivel '+who.level+'. Te toca '+names[0]+'.');
    }
    last=answer;
  }
  function drop(){worker?.terminate();worker=null;}
  async function refresh(){
    const mine=++turn;
    drop();
    if(!on)return quiet('Apagada. AEON no mira tus pasivas.');
    // The guide knows who is playing. Another character's point would be a lie.
    if(stranger)return quiet('No se sabe con qué personaje has entrado. En cuanto suba de nivel, saldrá su siguiente pasiva.');
    if($('nextBody').hidden)quiet('Buscando tu siguiente punto…');
    try{
      const text=await invoke('log_trees');
      if(mine!==turn)return;
      if(text===null){last=null;return quiet('Activa antes la zona automática. Sin Client.txt no se sabe qué pasivas tienes.');}
      worker=new Worker('src/next-worker.js');
      const answer=await new Promise((done,fail)=>{
        worker.onmessage=e=>done(e.data);
        worker.onerror=e=>{e.preventDefault();fail(e);};
        // The army is chosen for each class, which only the thread knows.
        worker.postMessage({text,armies,hero:current().hero});
      });
      if(mine!==turn)return;
      show(answer);
    }catch{
      if(mine===turn)quiet('No se ha podido calcular. Se intentará otra vez cuando cambie tu árbol.');
    }
    if(mine===turn)drop();
  }
  $('nextOn').checked=on;
  $('nextOn').onchange=e=>{on=e.target.checked;last=null;remember();refresh();};
  $('nextArmy').onchange=e=>{armies[last.who.clase]=e.target.value;remember();refresh();};
  $('profile').addEventListener('change',()=>{if(on)refresh();});
  // Several passives in a row are a single change.
  window.addEventListener('aeon-grown',()=>{if(!on)return;clearTimeout(wait);wait=setTimeout(refresh,700);});
  refresh();
})();
