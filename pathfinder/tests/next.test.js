const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');

// The files the thread of the panel loads, in the same order.
const root=path.join(__dirname,'../..'),file=name=>path.join(root,name);
const page={};
for(const name of ['guias/datos/atlas.js','guias/datos/arbol.js','optimizador/datos/arbol.js','optimizador/datos/ejercitos.js']){
  new Function('window',readFileSync(file(name),'utf8'))(page);
}
const Arbol=require(file('optimizador/js/datos.js'));
const Motor=new Function(readFileSync(file('optimizador/js/motor.js'),'utf8')+';return Motor;')();
const answer=require('../src/next')({...page,Arbol,Motor,Registro:require(file('optimizador/js/registro.js')),Plan:require(file('optimizador/js/plan.js'))});
const tree=Arbol(page.ARBOL,page.PASIVAS),builds=page.EJERCITOS.builds;

const line=body=>'2026/12/26 10:00:00 [INFO Client 1] '+body+'\n';
const put=ids=>ids.map(id=>line('Successfully allocated passive skill id: '+tree.clave(id))).join('');
// What trees() of log.rs writes for a character that has always been followed.
function log(clase,level,ids,first=2,who='85944171f73967e8'){
  let text=line('Connected to .login.');
  for(let n=first;n<=level;n++)text+=line(': '+who+' ('+clase+') is now level '+n);
  return text+put(ids);
}
const witch=builds['bruja-tormenta'].ruta;
// Every army of the Witch starts with the same thirty. Without a choice, the one that kills most while walking.
const first=Object.keys(builds).filter(id=>builds[id].clase==='Witch'&&witch.slice(0,30).every(passive=>builds[id].ruta.includes(passive)))
  .sort((a,b)=>page.ATLAS.builds[b].andando-page.ATLAS.builds[a].andando)[0];
// The first steps of the ascendancy of a guide, which open its starting place.
const ascend=(id,codes=builds[id].ascendencia.slice(0,1).map(([code])=>code))=>
  codes.map(code=>line('Successfully allocated passive skill id: '+code)).join('');

test('On the route of the guide the next point is the next of the guide',()=>{
  const r=answer({text:log('Bruja',31,witch.slice(0,30))});
  assert.deepEqual([r.state,r.who.name,r.who.level,r.army,r.done,r.total,r.free,r.guided,r.whole],
    ['ready','Bruja',31,first,30,110,0,true,true]);
  assert.deepEqual([...r.now,...r.then].map(one=>one.point),[31,32,33,34]);
  assert.ok([...r.now,...r.then].every(one=>one.name&&one.gives.endsWith('.')));
  assert.ok(r.goal.name&&r.goal.left>1);
  // The army of its class first, and never those of another class.
  assert.equal(r.armies.length,Object.values(builds).filter(b=>b.clase==='Witch').length);
});

test('Points to spend come from the level and from the books',()=>{
  const free=text=>answer({text}).free;
  assert.equal(free(log('Bruja',33,witch.slice(0,30))),2);
  assert.equal(free(log('Bruja',31,witch.slice(0,30))+line(': Has recibido 2 puntos de habilidades pasivas.')),2);
  // Many at once: five are told and the rest come later.
  assert.equal(answer({text:log('Bruja',41,witch.slice(0,30))}).now.length,5);
  // A passive given back is a point again.
  assert.equal(free(log('Bruja',31,witch.slice(0,30))+line('Successfully unallocated passive skill id: '+tree.clave(witch[29]))),1);
});

test('Away from the guide the route starts from what the character has',()=>{
  const own=witch.slice(0,20),aside=own.slice(5).flatMap(id=>tree.vecinos[id]).find(id=>tree.sePuedePoner(id)&&!witch.includes(id));
  const r=answer({text:log('Bruja',22,[...own,aside])});
  assert.deepEqual([r.guided,r.whole,r.done],[false,true,21]);
  assert.equal(r.now[0].point,22);
});

test('An army chosen for the class is followed, and one of another class is not',()=>{
  const text=log('Bruja',31,witch.slice(0,30));
  assert.equal(answer({text,armies:{Witch:'bruja-liche'}}).army,'bruja-liche');
  assert.equal(answer({text,armies:{Witch:'druida-nube'}}).army,first);
});

test('A character without a single passive is told its first one, not the next of another',()=>{
  const before=log('Bruja',22,witch.slice(0,20)),after=(clase,level)=>before+log(clase,level,[],2,'af63dc4c8601ec8c');
  const druid=answer({text:after('Druida',3)});
  assert.deepEqual([druid.state,druid.who.name,druid.who.level,druid.done,druid.free],['ready','Druida',3,0,2]);
  assert.equal(druid.now[0].point,1);
  const shadow=answer({text:after('Sombra',2)});
  assert.deepEqual([shadow.state,shadow.who.name],['guideless','Sombra']);
  // The profile of the guide knows better who is playing.
  assert.deepEqual([answer({text:after('Sombra',2),hero:'85944171f73967e8'}).who.name,answer({text:before,hero:'af63dc4c8601ec8c'}).state],['Bruja','nobody']);
});

test('Nobody is sent to a part of the tree that their ascendancy has not opened yet',()=>{
  const id='exploradora-marabunta',young=log('Exploradora',2,[]);
  const locked=answer({text:young});
  assert.deepEqual([locked.state,locked.who.name,locked.army,locked.zone,locked.by,locked.ascended],
    ['locked','Exploradora',id,'Hechicera','Rastreadora',false]);
  assert.ok(!('now' in locked));
  // With another ascendancy it never opens. With its own, the route starts.
  const other=answer({text:young+ascend(id,['AscendancyRanger1Notable1'])});
  assert.deepEqual([other.state,other.ascended,other.who.name],['locked',true,'Tiradora']);
  const open=answer({text:young+ascend(id)});
  assert.deepEqual([open.state,open.who.name,open.now[0].point],['ready','Rastreadora',1]);
});

test('A character known only in part, without a guide or without passives says so',()=>{
  assert.equal(answer({text:log('Bruja',31,witch.slice(0,30),12)}).whole,false);
  const none=answer({text:log('Sombra',9,witch.slice(0,3))});
  assert.deepEqual([none.state,none.who.name],['guideless','Sombra']);
  assert.ok(none.classes.includes('Bruja'));
  assert.equal(answer({text:''}).state,'nobody');
});

test('Every guide has its next point inside the piece of tree that is drawn',()=>{
  const spanish=en=>page.PASIVAS.clases.find(one=>one.en===en).es;
  for(const [id,{clase,ruta}] of Object.entries(builds))for(const n of [1,2,25,59,60,85]){
    const r=answer({text:log(spanish(clase),n+2,ruta.slice(0,n))+ascend(id),armies:{[clase]:id}}),where=id+' '+n;
    assert.deepEqual([r.army,r.done,r.guided],[id,n,true],where);
    const [x,y,wide,high]=r.map.box,[,cx,cy]=r.map.dots.now.match(/^M(-?\d+) (-?\d+)/).map(Number);
    assert.ok(cx>x&&cx<x+wide&&cy>y&&cy<y+high,where);
    assert.ok(!/NaN|undefined/.test(JSON.stringify(r.map)),where);
    assert.ok(r.map.dots.mine&&r.map.links.now,where);
    for(const {left,top} of r.map.labels)assert.ok(left>0&&left<100&&top>0&&top<100,where);
  }
});
