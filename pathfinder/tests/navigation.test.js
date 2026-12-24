'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {evaluate,compass,identify,connections}=require('../src/navigation');
const catalog=require('../src/catalog');
const zone=id=>catalog.find(z=>z.id===id);
const ask=(id,data)=>evaluate(zone(id),data);
const rows=readFileSync(require.resolve('../docs/act-decoder-audit.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(','));

test('el inventario no confunde archivos, referencias auxiliares e imágenes distintas',()=>{
  assert.equal(rows.length,331);
  assert.equal(new Set(rows.map(r=>r[0])).size,80);
  assert.equal(new Set(rows.map(r=>r[7])).size,330);
  assert.equal(rows.filter(r=>r[1].startsWith('x')).length,27);
  const keys=new Set(rows.map(([area,sheet])=>area+' '+sheet));
  assert.equal(keys.size,331);
  for(const [area,sheet,parent,w,h,border,pct,sha] of rows){
    if(parent)assert.ok(keys.has(area+' '+parent)&&sheet.startsWith(parent+'_'));
    assert.ok(+w>0&&+h>0&&+pct>=80&&+pct<=100);
    assert.match(sha,/^[a-f0-9]{40}$/);
  }
  assert.deepEqual(['white','orange','dark'].map(color=>rows.filter(r=>r[5]===color).length),[91,109,131]);
});
test('seis actos, fuentes y preguntas únicas, todos los estados finitos son consultables',()=>{
  assert.deepEqual([...new Set(catalog.map(z=>z.act))],[1,2,3,4,5,6]);
  assert.equal(new Set(catalog.map(z=>z.id)).size,catalog.length);
  for(const z of catalog){
    assert.ok(z.name&&z.goal&&z.revision&&z.source);
    if(z.act<=4)assert.ok(rows.some(r=>r[0]===z.source.split(' ')[0]));
    assert.equal(new Set(z.questions.map(q=>q[0])).size,z.questions.length);
    assert.equal(evaluate(z).arrow,null);
    let states=[{}];
    for(const [id,,values] of z.questions){
      states=states.flatMap(s=>[s,...Object.keys(values).map(v=>({...s,[id]:v}))]);
    }
    for(const s of states){
      const r=evaluate(z,s);
      assert.ok(typeof r.text==='string'&&r.text.length>0);
      if(s.reject)assert.equal(r.state,'rejected');
      if(r.arrow)assert.ok(!s.reject&&s.entry&&s.open==='yesOpen'&&Object.values(compass).includes(r.arrow)&&r.count>0);
    }
  }
});
test('un control no identifica una tumba y encontrar una no sitúa la otra',()=>{
  assert.match(ask('cemetery',{control:'yes'}).text,/rótulo/);
  assert.match(ask('cemetery',{tomb:'yes'}).text,/Busca el rótulo del Mausoleo/);
  assert.match(ask('cemetery',{mausoleum:'yes',tomb:'yes'}).text,/Comprueba los dos fragmentos/);
  assert.match(ask('mausoleum',{entry:'SO'}).prompt,/desde la rueda/);
  assert.equal(ask('mausoleum',{entry:'SO',open:'yesOpen'}).arrow,'↗');
  assert.match(ask('mausoleum',{entry:'SO',open:'no'}).text,/laterales/);
  assert.match(ask('tomb',{twice:'yes'}).text,/transportador/);
});
test('la pregunta del paso es solo suya y la Cantera responde a sus dos observaciones',()=>{
  // The Atlas keeps the control named "open" disabled until there is a passage to ask about.
  for(const z of catalog)for(const [id,,values] of z.questions){
    if(id==='open')assert.ok(values.yesOpen&&values.no&&z.candidates?.length,z.id);
  }
  const marks=zone('quarry').questions.map(q=>q[0]);
  const one=ask('quarry',{[marks[0]]:'yes'}).text;
  const both=ask('quarry',{[marks[0]]:'yes',[marks[1]]:'yes'}).text;
  assert.match(one,/siguiente puente/);
  assert.match(both,/rótulo de la Mina/);
});
test('una pista parcial no prueba el paso y un conflicto retira la flecha',()=>{
  for(const id of ['marsh','kin','jungle']){
    assert.equal(ask(id,{}).count,8);
    assert.equal(ask(id,{entry:'S'}).count,1);
    assert.equal(ask(id,{entry:'S'}).arrow,null);
    assert.equal(ask(id,{open:'yesOpen'}).arrow,null);
    assert.match(ask(id,{entry:'S'}).prompt,/arriba/);
    assert.equal(ask(id,{entry:'S',open:'yesOpen'}).arrow,'↑');
    assert.equal(ask(id,{entry:'S',open:'no'}).state,'conflict');
    assert.equal(ask(id,{entry:'SO',open:'yesOpen'}).arrow,'↗');
  }
});
test('la casa y los carros suspenden la orientación hacia el pueblo',()=>{
  const trail={entry:'NE',open:'yesOpen'};
  assert.equal(ask('farms',trail).arrow,'↙');
  const stop=ask('farms',{...trail,carts:'yes'});
  assert.equal(stop.arrow,null);
  assert.match(stop.text,/laúd/);
  assert.match(ask('red',{loop:'yes'}).text,/río/);
});
test('Vastiri requiere acuerdo entre las dos referencias sin identificar el mapa',()=>{
  assert.equal(ask('vastiri',{entry:'NO',open:'yesOpen'}).arrow,null);
  assert.equal(ask('vastiri',{entry:'NO',edge:'NE',open:'yesOpen'}).state,'conflict');
  assert.equal(ask('vastiri',{entry:'NO',edge:'NO',open:'no'}).arrow,null);
  const agreed=ask('vastiri',{entry:'NO',edge:'NO',open:'yesOpen'});
  assert.equal(agreed.count,2);
  assert.equal(agreed.arrow,'↖');
  assert.match(agreed.text,/izquierda/);
});
test('datos ajenos, versión desactivada y observación rechazada nunca producen rumbo',()=>{
  const data={entry:'NE',edge:'NE',open:'yesOpen'};
  assert.equal(ask('vastiri',{...data,reject:'yes'}).arrow,null);
  assert.equal(ask('vastiri',{...data,control:'yes'}).state,'invalid');
  assert.equal(ask('vastiri',{entry:'constructor'}).state,'invalid');
  assert.equal(evaluate({...zone('vastiri'),disabled:true},data).state,'unsupported');
  assert.equal(ask('missing',data).arrow,null);
});
test('V y VI separan desvíos y rescates de una dirección',()=>{
  assert.match(ask('plaza',{sign:'arena'}).text,/Regresa/);
  assert.match(ask('expanse',{Asala:'yes',Tavakai:'yes'}).text,/Doryani/);
  assert.match(ask('expanse',{Asala:'yes',Tavakai:'yes',Doryani:'yes'}).text,/Encapuchado/);
});

test('nombres completos ES/EN, sin adivinar escenas desconocidas o duplicadas',()=>{
  for(const z of catalog){
    assert.equal(identify(catalog,z.name),z);
    assert.equal(identify(catalog,z.en),z);
    assert.equal(identify(catalog,z.en+' extra'),null);
  }
  assert.equal(identify(catalog,' Doryani’s Dream ').id,'doryani');
  assert.equal(identify(catalog,'The Vastiri Outskirts').id,'vastiri');
  assert.equal(identify(catalog,'Cienaga de arena').id,'marsh');
  assert.equal(identify([...catalog,catalog[0]],catalog[0].name),null);
  assert.equal(identify(catalog,'Dream'),null);
});
test('conexiones del acto por primer salto, rutas inversas y bloqueos',()=>{
  for(const z of catalog){
    const peers=catalog.filter(t=>t.act===z.act&&t!==z);
    const routes=connections(catalog,z.id);
    assert.deepEqual(new Set(routes.map(r=>r.id)),new Set(peers.map(t=>t.id)));
    for(const route of routes){
      const back=connections(catalog,route.id).find(r=>r.id===z.id);
      assert.deepEqual([z.name,...route.steps],[route.name,...back.steps].reverse());
    }
  }
  const go=(from,to)=>connections(catalog,from).find(r=>r.id===to);
  assert.deepEqual(go('lost','titans').steps,['Keth','La caravana de los ardura','Valle de los titanes']);
  assert.deepEqual(go('warrens','halls').steps,['Isla del clan','Marca del rey','El ojo de Hinekora','Salones de los muertos']);
  assert.match(go('asala','oriana').warnings.join(' '),/rescates/);
  assert.equal(go('plaza','oriana'),undefined);
  assert.deepEqual(connections(catalog.filter(z=>z.id!=='cisterns'),'slums'),[]);
  assert.deepEqual(connections(catalog,'unknown'),[]);
});
