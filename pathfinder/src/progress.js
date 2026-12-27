'use strict';
// What Client.txt can prove about a character, in any client language.
// The 1.0 client only logs passive points. Resistances and life leave no
// line, and spirit only the first time in the account, as an achievement.
// Those wait for the player's own confirmation.
const Progress=(()=>{
  const {key,list}=typeof module==='undefined'?Permanents:require('./permanents');
  const areas=typeof module==='undefined'?Areas:require('./areas');
  // "+2 weapon set passives" by the area of the log line, likeliest first.
  // The book can be used later, so a line in its place, or in the camp, also
  // accepts the others of the act.
  const rewards={},books=list.filter(p=>p.type==='passive');
  const places=book=>[book.area,book.claim?.area];
  for(const {act} of books){
    const rest=books.filter(b=>b.act===act);
    for(const code of ['G'+act+'_town',...rest.flatMap(places)])if(code){
      const here=b=>places(b).includes(code);
      rewards[code]=[...rest.filter(here),...rest.filter(b=>!here(b))].map(b=>b.id);
    }
  }
  // Carried to another zone of the act, where it can be any book already found.
  function carried(code){
    const zone=areas.zone(code);
    return zone?books.filter(b=>code.startsWith('G'+b.act+'_')&&areas.level(b.zone)<=areas.level(zone)).map(b=>b.id):[];
  }
  // Steps the game itself forces before the area can be entered. Never add
  // an optional boss or a permanent bonus: a visit does not prove those.
  const passed={
    G1_town:['miller'],G1_7:['obelisks','tree'],G1_11:['asinia','draven','gate'],
    G1_14:['executioner'],G2_1:['count'],G2_town:['vastiri'],G2_10_2:['quarry'],
    G2_2:['rudja'],G2_3:['rudja'],G2_4_1:['halani'],G2_5_1:['halani'],G2_6:['halani'],
    G2_4_3:['lost'],G2_5_2:['mastodon'],G2_7:['seals'],Abyss_Hub:['lightless'],
    G2_8:['bones','tusk','azarian','essence','grotto','ruby','horn'],G2_12:['tor'],
    G3_1:['tor','dread'],G3_town:['marsh'],
    // From here on, in the order of the quest states of PoE2DB.
    G3_6_1:['chimera'],G3_6_2:['machines'],G3_2_2:['zicoatl','core'],G3_8:['matlan'],
    G3_12:['queen'],G3_14:['kopec'],G3_16:['utzaal'],G4_town:['black'],
    G4_2_2:['kedge'],G4_4_2:['eye'],G4_10:['arastas'],G4_11_1b:['excavation'],
    G4_11_2:['ngakanu'],G5_1:['heart'],
    G5_town:['harbour'],G5_5:['vermin'],G5_8_1:['innocence'],G5_12:['estate'],G5_14:['cradle'],
    G5_15:['procession'],G5_16:['terraces'],G6_town:['saviour'],
    G6_5:['asala','doryani','tavakai'],G6_6_1:['oriana'],G6_6_2:['domain']
  };
  // Achievements the client stores, once in the life of an account. The three
  // skulls are the spirit rewards. They are used from the inventory.
  const feats={
    FRGemSkull1:'spirit',FRGemSkull2:'ignagduk',FRGemSkull3:'gemcrust',FRAct1Complete:'count',FRAct2Complete:'dread',
    FRAct3Complete:'black',FRAct4Complete:'heart',FRAct5Complete:'saviour',FRAct6Complete:'nexus'
  };
  // Any of them can give the first ascendancy, so the place decides.
  const trials={Sanctum_1:'sekhemas',G3_10:'chaos'};
  function feat(text){
    const [name,area='']=text.split('@');
    if(!/^FRAscend\d$/.test(name))return Object.hasOwn(feats,name)?feats[name]:null;
    return trials[Object.keys(trials).find(code=>area===code||area.startsWith(code+'_'))]||null;
  }
  const keys=[...new Set([...Object.values(rewards),...Object.values(passed),...Object.values(feats),...Object.values(trials)].flat().map(key))];
  // Steps to mark as done. Skipped and not applicable stay as chosen. A line
  // proves one reward, the likeliest without a line of its own. If that one is
  // already marked, the line is its proof and says nothing about the next.
  function proven(areas,points,status,feats=[]){
    const found=new Set(),explained=new Set();
    const open=id=>!found.has(id)&&!['done','skip','na'].includes(status[id]);
    for(const area of points){
      const left=(rewards[area]||carried(area)).map(key).filter(id=>!explained.has(id)&&!['skip','na'].includes(status[id]));
      // Elsewhere, one already marked may own the line and two cannot be told apart.
      const id=rewards[area]?left[0]:left.find(id=>!open(id))||(left.length===1?left[0]:null);
      if(!id)continue;
      explained.add(id);
      if(open(id))found.add(id);
    }
    for(const area of areas)for(const id of (passed[area]||[]).map(key))if(open(id))found.add(id);
    for(const id of feats.map(feat).filter(Boolean).map(key))if(open(id))found.add(id);
    return [...found];
  }
  // Marks of the log that its whole story does not prove. An earlier version
  // got them wrong. What the player or another reading said is not touched.
  function undue({areas,points,feats},{status,proof}){
    const marked=Object.keys(status).filter(id=>status[id]==='done'&&proof[id]==='el registro');
    const rest=Object.fromEntries(Object.entries(status).filter(([id])=>!marked.includes(id)));
    const due=proven(areas,points,rest,feats);
    return marked.filter(id=>!due.includes(id));
  }
  return {proven,undue,keys,key};
})();
if(typeof module!=='undefined')module.exports=Progress;
