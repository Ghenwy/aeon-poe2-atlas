const {infer}=require('../src/patterns');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const base={id:'trial',turns:[0,1,2,3],mirrors:[false,true],
  landmarks:{bridge:{x:1,y:0},river:{x:0,y:1}},step:{x:0,y:1}};
const bridge={id:'bridge',x:0,y:1};
const river={id:'river',x:1,y:0};
test('una pista simétrica admite dos rumbos opuestos',()=>{
  const r=infer([base],[bridge]);
  assert.equal(r.matches.length,2);
  assert.equal(r.arrow,null);
});
test('segunda pista distingue reflejo y rotación',()=>{
  const r=infer([base],[bridge,river]);
  assert.equal(r.matches.length,1);
  assert.equal(r.matches[0].mirror,true);
  assert.equal(r.arrow,'→');
});
test('consenso sin resolver la variante',()=>{
  const r=infer([{...base,step:{x:1,y:0}}],[bridge]);
  assert.equal(r.matches.length,2);
  assert.equal(r.arrow,'↓');
});
test('sin observaciones, sin coincidencia o con contradicción no hay flecha',()=>{
  assert.equal(infer([base],[]).arrow,null);
  assert.equal(infer([base],[bridge,{...bridge,y:-1}]).status,'UNKNOWN_LAYOUT');
  assert.equal(infer([{...base,mirrors:[false]}],[bridge,river]).arrow,null);
});
const {compare,transform}=require('../src/patterns');
test('el vado mantiene ocho hipótesis sin pistas y evita elegir por el jugador',()=>{
  const r=compare('','');
  assert.equal(r.matches.length,8);
  assert.equal(r.arrow,null);
  assert.equal(new Set(r.matches.map(m=>JSON.stringify(m.landmarks))).size,8);
});
test('el paso sugerido es el primer tramo transitable, incluso con dos reflejos',()=>{
  const arrows={N:'↑',E:'→',S:'↓',O:'←'};
  for(const [side,arrow] of Object.entries(arrows)){
    assert.equal(compare(side,'').arrow,null);
    const result=compare('',side);
    assert.equal(result.matches.length,2);
    assert.equal(result.arrow,arrow);
    for(const other of Object.keys(arrows)){
      const r=compare(other,side);
      const compatible=['N','S'].includes(side)!==['N','S'].includes(other);
      assert.equal(r.matches.length,compatible?1:0);
      assert.equal(r.arrow,compatible?arrow:null);
      assert.equal(r.status,compatible?'CONSENSUS':'CONTRADICTORY_DATA');
    }
  }
});
test('reflejar y girar no modifica la geometría original',()=>{
  const p={x:1,y:3};
  assert.deepEqual(transform(p,1,true),{x:-3,y:-1});
  assert.deepEqual(transform(transform(p,0,true),0,true),p);
  assert.deepEqual(transform(p,4,false),p);
});
