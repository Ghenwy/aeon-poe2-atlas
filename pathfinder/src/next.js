'use strict';
// The next passive of the character. The optimizer already knows how to read
// the log, follow the route of a guide and look for another one, so this file
// only asks it and cuts the piece of the tree worth drawing. It has no page:
// it runs in its own thread, and in Node.
function Next({ARBOL,PASIVAS,EJERCITOS,ATLAS,Arbol,Registro,Motor,Plan}){
  const tree=Arbol(ARBOL,PASIVAS),plan=Plan(Motor(tree.motor,EJERCITOS.tablas),tree,EJERCITOS);
  const attributes={F:'Fuerza',D:'Destreza',I:'Inteligencia'};
  const [NOTABLE,KEYSTONE,JEWEL,ATTRIBUTE,START]=[1,2,3,4,5];
  const radius=[31,52,74,50,31,96],together=5,after=3;
  const all=Object.entries(ARBOL.n).filter(([,node])=>!node[7])
    .map(([id,[x,y,type,,,group,orbit]])=>({id:+id,x,y,type,group,orbit}));
  const at=new Map(all.map(node=>[node.id,node]));

  // hero: the number of the character of the open profile. Without it, the last
  // one played. A new one has no passives yet, and the one before is not it.
  function character(text,hero){
    const reader=Registro(tree);
    reader.lee(text);
    const everyone=reader.personajes();
    return (hero?everyone.find(one=>one.id===hero):everyone[0])||null;
  }
  // Armies with a guide for that class. First, the one which shares more with
  // the character. Several share a whole tree: then, the one that clears best.
  function armies(who){
    const shared=id=>{
      const route=new Set(EJERCITOS.builds[id].ruta);
      return who.pasivas.filter(passive=>route.has(passive)).length+(ATLAS.builds[id].ascId===who.asc?1000:0);
    };
    return ATLAS.clases.flatMap(one=>one.builds).filter(id=>EJERCITOS.builds[id].clase===who.clase)
      .sort((a,b)=>shared(b)-shared(a)||(ATLAS.builds[b].andando??0)-(ATLAS.builds[a].andando??0));
  }

  // A straight line, or an arc for two passives of the same orbit.
  function link(a,b){
    const centre=a.group===b.group&&a.orbit===b.orbit&&a.orbit>0&&ARBOL.g[a.group];
    if(!centre)return 'M'+a.x+' '+a.y+'L'+b.x+' '+b.y;
    const angle=node=>Math.atan2(node.y-centre[1],node.x-centre[0]);
    const turn=(angle(b)-angle(a)+3*Math.PI)%(2*Math.PI)-Math.PI,r=Math.round(Math.hypot(a.x-centre[0],a.y-centre[1]));
    return 'M'+a.x+' '+a.y+'A'+r+' '+r+' 0 0 '+(turn>0?1:0)+' '+b.x+' '+b.y;
  }
  const dot=({x,y,type},grow=1)=>{
    const r=Math.round(radius[type]*grow);
    return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+-2*r+' 0';
  };
  // The next points, the way to the goal and enough of what the character has
  // around them to know which corner of the tree it is.
  function cut(now,ahead,mine,start,name){
    const [first]=now.map(id=>at.get(id)),far=node=>Math.hypot(node.x-first.x,node.y-first.y);
    const near=[start,...mine].map(id=>at.get(id)).filter(Boolean).sort((a,b)=>far(a)-far(b));
    const shown=[...now.map(id=>at.get(id)),...ahead.map(id=>at.get(id)).filter(node=>far(node)<1500),...near.slice(0,12).filter(node=>far(node)<1300)];
    const reach=values=>[Math.min(...values),Math.max(...values)];
    const [left,right]=reach(shown.map(node=>node.x)),[top,bottom]=reach(shown.map(node=>node.y));
    // Never so far that a passive becomes a speck, nor so close that it is
    // lost. A long way ahead may leave the picture, but never the next point.
    const high=Math.min(1700,Math.max(1050,bottom-top+420,(right-left+520)/1.8)),wide=high*1.8;
    const hold=(centre,point,size)=>Math.max(point-size*.32,Math.min(point+size*.32,centre));
    // The nearest passive the character has stays too, if both fit: without it
    // there is no telling where the next one hangs from.
    const beside=(centre,point,own,size)=>{
      const low=Math.max(point,own)-size/2+60,top=Math.min(point,own)+size/2-60;
      return low>top?centre:Math.min(top,Math.max(low,centre));
    };
    const middle=[beside(hold((left+right)/2,first.x,wide),first.x,near[0].x,wide),beside(hold((top+bottom)/2,first.y,high),first.y,near[0].y,high)];
    const box=[middle[0]-wide/2,middle[1]-high/2,wide,high].map(Math.round);
    const inside=(node,edge=0)=>Math.abs(node.x-middle[0])<wide/2+edge&&Math.abs(node.y-middle[1])<high/2+edge;
    const own=new Set([start,...mine]),next=new Set(now),later=new Set(ahead);
    const state=id=>next.has(id)?'now':own.has(id)?'mine':later.has(id)?'ahead':'rest';
    const links={rest:'',mine:'',ahead:'',now:''},dots={rest:'',mine:'',ahead:'',now:''};
    for(let i=0;i<ARBOL.e.length;i+=2){
      const a=at.get(ARBOL.e[i]),b=at.get(ARBOL.e[i+1]);
      if(!a||!b||!inside(a,120)&&!inside(b,120))continue;
      const ends=[state(a.id),state(b.id)];
      const kind=ends.includes('rest')?'rest':ends.includes('ahead')?'ahead':ends.includes('now')?'now':'mine';
      links[kind]+=link(a,b);
    }
    for(const node of all)if(inside(node,120))dots[state(node.id)]+=dot(node,state(node.id)==='now'?1.5:1);
    // Names of what it is about to get and of the landmarks around it.
    const landmark=id=>[NOTABLE,KEYSTONE].includes(at.get(id)?.type);
    const labels=[],place=id=>{
      const node=at.get(id),text=name(id),half=text.length*24+30;
      const x=node.x,gap=radius[node.type]*1.5+40,under=node.y+gap<middle[1]+high/2-30;
      const y=node.y+(under?gap:-gap);
      if(!inside(node,-20)||Math.abs(x-middle[0])+half>wide/2||labels.some(other=>Math.abs(other.x-x)<other.half+half&&Math.abs(other.y-y)<95))return;
      labels.push({x,y,half,text,state:state(id)});
    };
    [now[0],...ahead.filter(landmark),...near.map(node=>node.id).filter(landmark)].slice(0,6).forEach(place);
    return {box,links,dots,labels:labels.map(({x,y,text,state})=>
      ({left:100*(x-box[0])/wide,top:100*(y-box[1])/high,text,state}))};
  }

  // armies: the one the player chose for each class, if any.
  return function answer({text,hero,armies:chosen={}}){
    const who=character(text,hero);
    if(!who)return {state:'nobody'};
    const {clase,asc}=who,start=tree.clase(clase)?.inicio;
    const name=PASIVAS.ascendencias[asc]?.[0]??PASIVAS.clases.find(one=>one.en===clase)?.es??'Personaje';
    const about={who:{clase,name,level:who.nivel,placed:who.pasivas.length}},options=armies(who);
    if(!options.length)return {state:'guideless',...about,classes:ATLAS.clases.map(one=>one.n)};
    const army=options.includes(chosen[clase])?chosen[clase]:options[0],guide=ATLAS.builds[army];
    const choices=options.map(id=>[id,ATLAS.builds[id].n+' · '+ATLAS.builds[id].asc]);
    // A route may start beside another class, where only one ascendancy can buy.
    const zone=Plan.cerrada(guide,EJERCITOS.builds[army],asc);
    if(zone)return {state:'locked',...about,army,armies:choices,by:guide.asc,ascended:!!asc,
      zone:PASIVAS.clases.find(one=>one.en===zone).es};
    const {libres:free,enGuia:guided,supuestas:guessed,tal}=plan({ejercito:army,pasivas:who.pasivas,puntos:who.puntos,segs:.9});
    const {ruta:route,desde:done,elegir:choose,tramos:stretches}=tal;
    const named=id=>{
      const {es,tipo}=tree.pasiva(id,clase);
      return tipo===ATTRIBUTE&&choose[id]?'Atributo: '+attributes[choose[id]]:es;
    };
    const told=(id,i)=>{
      const {tipo,txt}=tree.pasiva(id,clase);
      return {point:i+1,name:named(id),gives:tipo===JEWEL?'Hueco para una joya.':tipo===ATTRIBUTE?'+5 a ese atributo.':txt.replace(/\n/g,'. ')+'.'};
    };
    const ready=Math.max(1,Math.min(free,together)),rows=route.map(told).slice(done);
    const goal=stretches.find(one=>one.a>done+ready);
    const now=route.slice(done,done+ready),ahead=route.slice(done+ready,goal?.a??done+ready);
    return {
      state:'ready',...about,army,armies:choices,
      free,done,total:route.length,guided,
      // Without the first login some passives may be missing from the count.
      whole:who.entero&&!guessed.length&&!who.desconocidas,
      now:rows.slice(0,ready),then:rows.slice(ready,ready+after),
      goal:goal&&{name:named(goal.meta),left:goal.a-done},
      map:now.length?cut(now,ahead,route.slice(0,done),start,named):null
    };
  };
}
if(typeof module!=='undefined')module.exports=Next;
