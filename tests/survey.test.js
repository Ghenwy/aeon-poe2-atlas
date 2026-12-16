'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabRoute=require('../src/tab-route');
const TabMap=require('../src/tab-map');
const surveyCase=require('./e2e/survey_case');
const Act1=require('../src/act1');
const PatternCatalog=require('../src/catalog');

test('An isolated checkpoint or waypoint requires both the ink and its own blue symbol',()=>{
  const read=opts=>TabMap.references(surveyCase(opts));
  const wp=read({control:false});
  assert.equal(wp.state,'located');
  assert.deepEqual(wp.waypoint,{id:'waypoint',x:555,y:270});
  assert.equal(wp.checkpoints.length,0);
  const cp=read({waypoint:false});
  assert.equal(cp.state,'located');
  assert.equal(cp.waypoint,undefined);
  assert.deepEqual(cp.checkpoints,[{x:259,y:140}]);
  for(const opts of [{waypoint:false,misplaced:true},{faded:true},{control:false,waypoint:false},
    {waypoint:false,cut:true}]){
    assert.equal(read(opts).state,'noReference');
  }
  assert.equal(read({duplicate:true}).state,'conflict');
  for(const flag of ['missing','second'])assert.equal(read({[flag]:true}).state,'noCross');
  assert.equal(TabMap.references({mask:new Uint16Array(10),width:960,height:540}).state,'invalid');
});

test('All eight bearings survive four grid resolutions and an offset, independently of a named entrance',()=>{
  for(const [sector,arrow] of [...'→↘↓↙←↖↑↗'].entries()){
    for(const [dx,dy] of [[0,0],[17,11],[-12,-17]]){
      const frame=surveyCase({sector,dx,dy});
      const result=goal=>TabRoute.survey(frame,'hunt',goal);
      assert.deepEqual(result('frontier').routes,[{state:'explore',arrow,target:null}],sector+' frontier');
      assert.deepEqual(result('waypoint').routes,[{state:'route',arrow,target:'waypoint'}],sector+' waypoint');
    }
  }
});

test('Blocked, opposing, partial or excluded paths, no marks, unsupported scenes and goals remain distinct',()=>{
  const go=(opts,goal='frontier',zone='hunt')=>TabRoute.survey(surveyCase(opts),zone,goal);
  for(const opts of [{obstacle:1},{obstacle:4096},{opposite:true},{partial:true}]){
    assert.deepEqual(go(opts).routes,[],JSON.stringify(opts));
  }
  const route=go({obstacle:1},'waypoint');
  assert.equal(route.state,'marker');
  assert.equal(route.routes[0].arrow,null);
  assert.equal(route.marks.waypoint,'→');
  assert.equal(go({waypoint:false},'waypoint').state,'noWaypoint');
  assert.equal(go({waypoint:false}).state,'explore');
  assert.equal(go({control:false}).state,'explore');
  assert.equal(go({faded:true}).state,'noReference');
  for(const z of ['town','unknown','__proto__',null,undefined]){
    assert.equal(go({},'frontier',z===undefined?'':z).state,'unsupported');
  }
  assert.equal(go({},'draven').state,'unsupported');
});

test('Survey eligibility follows the local catalog without assigning hidden quests to any act',()=>{
  const zones=new Set([...Act1.zones,...PatternCatalog.filter(p=>!p.disabled)].map(p=>p.id));
  zones.delete('town');
  assert.equal(TabRoute.fieldZone('town'),false);
  for(const id of zones)assert.ok(TabRoute.fieldZone(id),id);
  for(let act=1;act<=6;act++){
    const {id}=PatternCatalog.find(p=>p.act===act&&!p.disabled);
    const res=TabRoute.survey(surveyCase({waypoint:false}),id,'frontier');
    assert.equal(res.state,'explore');
    assert.equal(res.routes[0].target,null);
    assert.equal(res.registration,undefined);
  }
});
