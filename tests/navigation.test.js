'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {evaluate,compass}=require('../src/navigation');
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
