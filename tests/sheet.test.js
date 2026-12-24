'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const TabSheet=require('../src/tab-sheet');

// An invented drawing. Rooms on a 6 x 5 board joined by the given doors.
function drawing(doors,marks){
  const size=600,pixels=new Uint8Array(size*size*4);
  const dot=(x,y)=>{const p=4*(y*size+x);pixels[p]=pixels[p+1]=pixels[p+2]=210;};
  const cell=80,left=60,top=100,open=new Set(doors.map(String));
  const link=(a,b)=>open.has(String([a,b]))||open.has(String([b,a]));
  const id=(c,r)=>c>=0&&r>=0&&c<6&&r<5?r*6+c:-1;
  const used=new Set(doors.flat());
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){
    if(!used.has(id(c,r)))continue;
    const x=left+c*cell,y=top+r*cell;
    // Uneven walls, so that a room can be told from the next one.
    const wave=(k,s)=>Math.round(5*Math.sin((k+s*17+id(c,r)*31)/(4+id(c,r)%5))+(id(c,r)*s*13)%11-5);
    for(let k=8;k<=72;k++){
      const gate=k>=30&&k<=50;
      if(!(gate&&link(id(c,r),id(c+1,r))))dot(x+72+wave(k,1),y+k);
      if(!(gate&&link(id(c,r),id(c-1,r))))dot(x+8+wave(k,2),y+k);
      if(!(gate&&link(id(c,r),id(c,r+1))))dot(x+k,y+72+wave(k,3));
      if(!(gate&&link(id(c,r),id(c,r-1))))dot(x+k,y+8+wave(k,4));
    }
    for(let k=-10;k<=10;k++){
      if(link(id(c,r),id(c+1,r))){dot(x+cell+k,y+30);dot(x+cell+k,y+50);}
      if(link(id(c,r),id(c,r+1))){dot(x+30,y+cell+k);dot(x+50,y+cell+k);}
    }
  }
  const at=(role,kind,n,room)=>({role,kind,n,r:12,x:left+(room%6)*cell+40,y:top+Math.floor(room/6)*cell+40});
  return TabSheet.model(pixels,marks.map(m=>at(...m)));
}
const north=[[24,25],[25,19],[19,13],[13,14],[14,8],[8,2],[2,3],[3,4],[13,12],[14,20],[20,21],[19,18]];
const south=[[24,25],[25,26],[26,27],[27,21],[21,22],[22,28],[28,29],[27,28],[21,15],[15,16],[25,19],[16,17]];
const marks=[['goal','start',0,24],['goal','step',1,14],['goal','boss',0,4],['extra','step',1,12]];
const one=drawing(north,marks);
const two=drawing(south,[['goal','start',0,24],['goal','boss',0,17]]);

// What one reading would show of a sheet: its walls near the walked rooms.
function seen(sheet,{fx,fy,zoom,x,y},rooms,skip=0){
  const pose={fx,fy,zoom,x,y},points=[];
  for(let i=0;i<sheet.points.length;i+=2){
    const m={x:sheet.points[i]+300,y:sheet.points[i+1]+300};
    if(!rooms.some(r=>Math.abs(m.x-(60+(r%6)*80+40))<46&&Math.abs(m.y-(100+Math.floor(r/6)*80+40))<46))continue;
    if(skip&&i%(2*skip)===0)continue;
    const p=TabSheet.place(pose,m);
    points.push(Math.round(p.x+((i*7)%5-2)*.5),Math.round(p.y+((i*3)%5-2)*.5));
  }
  const step=Math.max(1,Math.ceil(points.length/900)),kept=[];
  for(let i=0;i<points.length/2;i+=step)kept.push(points[2*i],points[2*i+1]);
  return Int16Array.from(kept);
}
const centre=(pose,room)=>TabSheet.place(pose,{x:60+(room%6)*80+40,y:100+Math.floor(room/6)*80+40});

test('A partly walked map is named with its mirror, zoom and place',()=>{
  for(const [fx,fy,zoom] of [[1,1,3],[-1,1,3.6],[1,-1,4.4],[-1,-1,2.8]]){
    const pose={fx,fy,zoom,x:1200,y:640};
    const walls=seen(one,pose,[24,25,19,13,14,12,18],9);
    const found=TabSheet.decide([one,two].map(sheet=>({sheet,pose:TabSheet.fit(sheet,walls)})));
    // Never hand a sheet to a message: printing one takes minutes.
    assert.ok(found?.sheet===one,String([fx,fy,zoom]));
    assert.deepEqual([found.pose.fx,found.pose.fy],[fx,fy]);
    assert.ok(Math.abs(found.pose.zoom/zoom-1)<.03);
    assert.ok(Math.hypot(found.pose.x-1200,found.pose.y-640)<14);
  }
});

test('A map that is not in the collection gets no name',()=>{
  const other=drawing([[24,18],[18,12],[12,6],[6,7],[7,13],[7,1],[1,2],[13,19]],[['goal','start',0,24]]);
  const walls=seen(other,{fx:1,fy:1,zoom:3.2,x:1200,y:640},[24,18,12,6,7,13,1]);
  assert.ok(TabSheet.decide([one,two].map(sheet=>({sheet,pose:TabSheet.fit(sheet,walls)})))===null);
  assert.equal(TabSheet.decide([]),null);
});

test('Two drawings that agree on every symbol are not rivals',()=>{
  const twin={...one,marks:one.marks.map(m=>({...m}))};
  const walls=seen(one,{fx:1,fy:1,zoom:3,x:1200,y:640},[24,25,19,13,14,12,18]);
  assert.ok(TabSheet.decide([one,twin].map(sheet=>({sheet,pose:TabSheet.fit(sheet,walls)}))));
});

test('Goals go in the order of the sheet. Optional symbols are never chosen alone',()=>{
  const first=TabSheet.next(one.marks);
  assert.deepEqual([first.kind,first.n],['step',1]);
  assert.equal(TabSheet.next(one.marks,[first]).kind,'boss');
  assert.equal(TabSheet.next(one.marks,one.marks.filter(m=>m.role==='goal')),null);
});

test('The way crosses unexplored rooms and is mirrored with the map',()=>{
  const boss=one.marks.find(m=>m.kind==='boss');
  for(const [fx,arrow] of [[1,/[→↗]/],[-1,/[←↖]/]]){
    const pose={fx,fy:1,zoom:3,x:1200,y:640};
    // From the start room the only way out is towards the next column.
    const leg=TabSheet.way(one,pose,centre(pose,24),boss);
    assert.match(leg.arrow,arrow);
    assert.match(leg.bends[0],/[↑↗↖]/);
  }
});

test('A second reading only checks the known place',()=>{
  const pose={fx:-1,fy:1,zoom:3.6,x:1200,y:640};
  const moved={...pose,x:1460,y:500};
  const again=TabSheet.fit(one,seen(one,moved,[25,19,13,14,8,2]),pose);
  assert.ok(again.score>.9);
  assert.ok(Math.hypot(again.x-moved.x,again.y-moved.y)<12);
});
