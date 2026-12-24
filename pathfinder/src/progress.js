'use strict';
// What Client.txt can prove about a character, in any client language.
// The 1.0 client only logs passive points. Spirit, resistances and life
// leave no line, so they always wait for the player's own confirmation.
const Progress=(()=>{
  const act1=typeof module==='undefined'?Act1:require('./act1');
  const key=id=>Object.hasOwn(act1.entries,id)?id:'mission.'+id;
  // "+2 weapon set passives" by the area of the log line, likeliest first.
  // The book can be used later, so a camp also accepts the act's other one.
  const rewards={
    G1_11:['crow'],G1_13_1:['lute','crow'],G1_town:['lute','crow'],
    G2_4_1:['kabala'],G2_8:['letter','kabala'],G2_town:['letter','kabala'],
    G3_3:['silver'],G3_16:['aggorat'],G4_2_2:['hartlin'],G4_4_2:['yama'],G4_4_3:['yama']
  };
  // Steps the game itself forces before the area can be entered. Never add
  // an optional boss or a permanent bonus: a visit does not prove those.
  const passed={
    G1_town:['miller'],G1_7:['obelisks','tree'],G1_11:['asinia','draven','gate'],
    G1_14:['executioner'],G2_1:['count'],G2_town:['vastiri'],G2_10_2:['quarry'],
    G2_2:['rudja'],G2_3:['rudja'],G2_4_1:['halani'],G2_5_1:['halani'],G2_6:['halani'],
    G2_4_3:['lost'],G2_5_2:['mastodon'],G2_7:['seals'],Abyss_Hub:['lightless'],
    G2_8:['bones','tusk','azarian','essence','grotto','ruby','horn'],
    G3_1:['tor','dread'],G3_town:['marsh']
  };
  const keys=[...new Set([...Object.values(rewards),...Object.values(passed)].flat().map(key))];
  // Steps to mark as done. Skipped and not applicable stay as chosen. A line
  // proves one reward, the likeliest without a line of its own. If that one is
  // already marked, the line is its proof and says nothing about the next.
  function proven(areas,points,status){
    const found=new Set(),explained=new Set();
    const open=id=>!found.has(id)&&!['done','skip','na'].includes(status[id]);
    for(const area of points){
      const id=(rewards[area]||[]).map(key).find(id=>!explained.has(id)&&!['skip','na'].includes(status[id]));
      if(!id)continue;
      explained.add(id);
      if(open(id))found.add(id);
    }
    for(const area of areas)for(const id of (passed[area]||[]).map(key))if(open(id))found.add(id);
    return [...found];
  }
  return {proven,keys,key};
})();
if(typeof module!=='undefined')module.exports=Progress;
