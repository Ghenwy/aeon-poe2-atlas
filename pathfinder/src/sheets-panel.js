'use strict';
// Reference maps of the current zone. Only in a build that carries the sheets.
// The player can browse them like a tree of clues, and F9 opens the right one
// by itself when the walls on screen match a fixed drawing.
function createSheets(){
  const box=element('details'),view=element('div'),tools=element('div',null,'actions');
  const head=element('summary');
  box.id='sheets';
  box.hidden=true;
  box.append(head,tools,view);
  $('gameCompass').after(box);
  const nodes=Sheets.map(([zone,image,path,border,marks])=>({zone,image,path,border,legend:path.includes('x'),
    marks:marks.map(([role,kind,n,x,y,r])=>({role,kind,n,x,y,r}))}));
  const names={step:n=>'Paso '+n,boss:()=>'Jefe',door:()=>'Salida',item:()=>'Punto de interés',spot:()=>'Posible lugar'};
  let zone=null,base=[],here=[],mirror=[1,1],lock=null,done=[],chosen=null,spot=null,visit=0;
  const models=new Map();
  const under=path=>nodes.filter(n=>n.zone===zone&&!n.legend&&n.path.length===path.length+1&&
    path.every((k,i)=>k===n.path[i]));
  const at=path=>nodes.find(n=>n.zone===zone&&!n.legend&&n.path.join()===path.join());
  const legend=depth=>nodes.find(n=>n.zone===zone&&n.legend&&n.path.length===depth);

  function picture(node,open){
    const frame=element(open?'button':'div',null,'sheet '+node.border);
    const image=element('img');
    image.src='sheets/'+node.image;
    image.alt=open?'Abrir el mapa de referencia '+node.path.join('.'):'Mapa de referencia '+node.path.join('.');
    frame.append(image);
    if(!node.legend)frame.style.transform='scale('+mirror+')';
    if(open){frame.type='button';frame.onclick=open;}
    return frame;
  }
  // The symbols of an opened map are buttons: they set where the arrow goes.
  function symbols(node,frame){
    for(const mark of node.marks){
      if(mark.kind==='start')continue;
      const pin=button('',()=>{chosen=mark;draw();});
      const name=names[mark.kind](mark.n);
      pin.className='pin'+(goal(node)===mark?' chosen':'')+(done.includes(mark)?' done':'');
      pin.title=name;
      pin.setAttribute('aria-label','Ir a '+name);
      pin.style.cssText='left:'+(mark.x-mark.r)/6+'%;top:'+(mark.y-mark.r)/6+'%;width:'+mark.r/3+'%;height:'+mark.r/3+'%';
      frame.append(pin);
    }
    if(spot&&lock?.node===node){
      const you=element('span',null,'you');
      you.title='Estás aquí';
      you.style.cssText='left:'+spot.x/6+'%;top:'+spot.y/6+'%';
      frame.append(you);
    }
  }
  const goal=node=>chosen&&node.marks.includes(chosen)?chosen:TabSheet.next(node.marks,done);
  function go(path){here=path;chosen=null;draw();}
  function draw(){
    const node=here.length?at(here):null,children=under(here);
    tools.replaceChildren();
    view.replaceChildren();
    if(here.length>base.length)tools.append(button('Volver',()=>go(here.slice(0,-1))));
    tools.append(button('Espejo ↔',()=>{mirror=[-mirror[0],mirror[1]];draw();}),
      button('Espejo ↕',()=>{mirror=[mirror[0],-mirror[1]];draw();}));
    if(node){
      const frame=picture(node);
      frame.classList.add('open');
      symbols(node,frame);
      view.append(frame);
      const to=goal(node);
      const note=lock?.node===node?'F9 ha reconocido este mapa.':'Mapa abierto a mano. F9 solo lo sigue si coincide con el tuyo.';
      view.append(element('p',note+(to?' La flecha va a: '+names[to.kind](to.n).toLowerCase()+'. Toca otro símbolo para cambiarla.':'')));
    }
    if(children.length){
      const clue=children.some(n=>n.border==='white');
      view.append(element('p',node?'Siguiente parte. Toca la que coincida.':
        clue?'Toca la pista que se parezca a lo que ves al entrar. Puede salir girada o en espejo.':
          'Ejemplos de esta zona. Tu mapa puede ser distinto. Fíjate en dónde suelen quedar la salida y el jefe.'));
      const grid=element('div',null,'sheetGrid');
      grid.append(...children.map(n=>picture(n,()=>go(n.path))));
      view.append(grid);
    }
    const key=legend(here.length+(children.length?1:0))||legend(here.length);
    if(key)view.append(picture(key));
  }
  function forget(){
    visit++;
    lock=spot=chosen=null;
    done=[];
    here=[];
    mirror=[1,1];
    models.clear();
  }
  let open=true;
  const remember=()=>{
    open=box.open;
    try{localStorage.setItem('aeon-sheets-open',String(open));}catch{/* Only a preference. */}
  };
  try{open=localStorage.getItem('aeon-sheets-open')!=='false';}catch{/* Only a preference. */}
  head.onclick=()=>setTimeout(remember);

  async function load(node){
    if(models.has(node))return models.get(node);
    const image=new Image();
    image.src='sheets/'+node.image;
    await image.decode();
    const canvas=new OffscreenCanvas(600,600),context=canvas.getContext('2d',{willReadFrequently:true});
    context.drawImage(image,0,0);
    const model=TabSheet.model(context.getImageData(0,0,600,600).data,node.marks);
    models.set(node,model);
    return model;
  }
  // The way from the character to the goal on the recognised map.
  function lead(player){
    const {node,sheet,pose}=lock;
    for(const mark of node.marks){
      const p=TabSheet.place(pose,mark);
      if(mark.kind!=='start'&&!done.includes(mark)&&Math.hypot(p.x-player.x,p.y-player.y)<70)done.push(mark);
    }
    if(done.includes(chosen))chosen=null;
    spot={x:(player.x-pose.x)/pose.zoom*pose.fx+300,y:(player.y-pose.y)/pose.zoom*pose.fy+300};
    const to=goal(node),way=to&&TabSheet.way(sheet,pose,player,to);
    draw();
    return way&&{state:'route',source:'sheet',routes:[{target:'sheet',name:names[to.kind](to.n),state:'route',...way}]};
  }
  return {
    visit(id,fresh){
      if(!fresh&&id===zone)return;
      forget();
      zone=id;
      base=[];
      box.hidden=!id||!under(base).length;
      if(box.hidden)return;
      // A single first clue is not a choice. Start at its options.
      while(under(base).length===1&&under(under(base)[0].path).length)base=under(base)[0].path;
      here=base;
      head.textContent='Mapas de esta zona · '+under(base).length;
      box.open=open&&!document.body.classList.contains('compact');
      draw();
    },
    covers:()=>!box.hidden,
    // A known map is checked again with every reading and dropped if it fails.
    follow(walls,player){
      if(!lock)return null;
      const pose=TabSheet.fit(lock.sheet,walls,lock.pose);
      if(!pose||pose.score<.7){lock=spot=null;draw();return null;}
      lock.pose=pose;
      return lead(player);
    },
    // Compare with the maps of the zone, one at a time to keep the panel alive.
    async search(walls,player){
      const turn=visit,fits=[];
      for(const node of nodes.filter(n=>n.zone===zone&&!n.legend&&n.border!=='white')){
        const sheet=await load(node);
        await new Promise(done=>setTimeout(done));
        if(turn!==visit)return null;
        if(sheet.points.length>=3000)fits.push({node,sheet,pose:TabSheet.fit(sheet,walls)});
      }
      const found=TabSheet.decide(fits);
      if(!found||turn!==visit)return null;
      lock=found;
      here=found.node.path;
      mirror=[found.pose.fx,found.pose.fy];
      return lead(player);
    }
  };
}
