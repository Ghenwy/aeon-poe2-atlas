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
