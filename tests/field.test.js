const assert=require('node:assert/strict');
const {test}=require('node:test');
const {record,stats,decode,validPatch,schema}=require('../src/field');
const example={zone:'tangle',index:0,patch:'1.0.1b',result:'N'};
test('cuaderno local separa denominadores por zona, parche y tipo de pista',()=>{
  const row=changes=>record({...example,...changes});
  const items=[row({}),row({result:'NE'}),row({index:-1,result:'none'}),row({patch:'1.0'}),row({zone:'wood',result:'useful'})];
  assert.deepEqual(stats(items,'tangle',example.patch),{total:3,hits:1,arrows:2,clues:0,useful:0,absent:1});
  assert.deepEqual(stats(items,'wood',example.patch),{total:1,hits:0,arrows:0,clues:1,useful:1,absent:0});
  assert.equal(stats(items,'hunt','1.0').total,0);
});
test('solo se guardan campos enumerados y números de parche válidos',()=>{
  const clean=record({...example,alias:'ficticio',text:'chat',proposed:'E'});
  assert.deepEqual(clean,{...example,proposed:'N'});
  assert.deepEqual(decode(JSON.stringify({schema,items:[{...clean,other:'extra'}]})),[clean]);
  for(const patch of ['','x','1.0-personal','1.0.0 extra','1.1234',1.2])assert.ok(!validPatch(patch));
  for(const change of [{zone:'toString'},{zone:'manor'},{index:'0'},{index:8},{index:-1},{result:'useful'},{zone:'wood'}]){
    assert.equal(record({...example,...change}),null);
  }
  assert.throws(()=>decode('{"schema":2,"items":[]}'));
  assert.throws(()=>decode(JSON.stringify({schema,items:[{...clean,proposed:'S'}]})));
});
