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

test('A damaged upper arm requires a waist, the lower arms and both diagonals. Multiple crosses veto a route',()=>{
  function observation(x,y,opts={}){
    const frame=surveyCase({missing:true,waypoint:false,...opts});
    const {mask,width:w}=frame,i=y*w+x;
    for(const offset of [-1,0,2])mask[i+offset]|=4;
    mask[i-2*w+3]|=16;
    mask[i+2*w-3]|=8;
    mask[i+2*w+4]|=16;
    for(const offset of [-2,-1,1,2]){
      mask[i-w+offset]|=32;
      mask[i+w+offset]|=32;
    }
    return {frame,i,w};
  }
  for(const [x,y] of [[212,43],[652,466],[480,270]]){
    const {frame}=observation(x,y);
    assert.deepEqual(TabMap.references(frame).player,{x,y});
  }
  for(const delta of [0,-1,2,2*960-3,960-2]){
    const {frame,i}=observation(654,220);
    frame.mask[i+delta]=0;
    assert.equal(TabMap.references(frame).state,'noCross');
  }
  const {frame,i,w}=observation(629,81);
  frame.mask[i+2*w]|=32;
  assert.equal(TabMap.references(frame).state,'noCross');
  const duplicate=observation(522,310,{missing:false}).frame;
  assert.equal(TabMap.references(duplicate).reason,'ambiguousCross');
  assert.deepEqual(TabRoute.survey(duplicate,'mine','frontier').routes,[]);
  assert.equal(TabRoute.survey(duplicate,'mine','waypoint').state,'ambiguousCross');
  assert.equal(TabRoute.survey(surveyCase({faded:true}),'mine','waypoint').state,'noWaypoint');
});

test('A faint tip requires both tails, clear centre gap and narrow waist, even when panned',()=>{
  const frame=surveyCase({missing:true,waypoint:false}),{mask,width:w}=frame;
  const x=568,y=83,i=y*w+x;
  for(const d of [-1,0,1,w,w+1,2*w+2])mask[i+d]|=4;
  for(const d of [-w-2,-w-1,-w+1,-w+2,2,w-2,w-1,w+2,2*w-2,2*w-1,3*w-2,3*w+3])mask[i+d]|=32;
  mask[i-2*w+3]|=16;
  mask[i+2*w-3]|=8;
  assert.deepEqual(TabMap.references(frame).player,{x,y});
  for(const d of [-1,0,1,2,w,w+1,2*w-3,2*w+2,3*w-2,3*w+3]){
    const saved=mask[i+d];
    mask[i+d]=0;
    assert.equal(TabMap.references(frame).state,'noCross',String(d));
    mask[i+d]=saved;
  }
  mask[i+2*w+1]|=32;
  assert.equal(TabMap.references(frame).state,'noCross');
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
