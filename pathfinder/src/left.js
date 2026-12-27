'use strict';
// What the player is leaving behind, what to pick up first and why. It only
// reads the profile: zones entered, steps confirmed and level.
const Left=(()=>{
  const node=typeof module!=='undefined';
  const areas=node?require('./areas'):Areas;
  const acts=new Map((node?require('./itineraries'):Itineraries).flatMap((zones,i)=>zones.map(([id])=>[id,i+1])));
  // Zones in the order of the main quest. The zones of a line open together,
  // so a reward is late only once a later line has been reached. The quest
  // can be finished without ever entering the ones marked with "?".
  const order=`
    bank town
    clear mud?
    wood red catacombs?
    tangle
    cemetery tomb mausoleum
    hunt frey?
    farms
    village
    walls
    manor
    vastiri caravan
    quarry mine
    traitor
    halani
    keth lost shrines mastodon bones titans grotto sekhemas? lightless? well?
    deshar skull?
    mourning
    spires
    dread
    marsh ziggurat
    jungle venom?
    barrens mystic?
    wetlands chaos?
    machinery
    sanctum
    matlan azak?
    drowned molten?
    apex
    kopec
    utzaal
    aggorat
    black
    kingsmarch kin? warrens? kedge? journey? whakapanu? singing? eye? halls? ancestors? prison? solitary? shrike? plunder?
    arastas
    excavation
    ngakanu
    heart
    harbour
    hideaway slums
    cisterns
    plaza arena?
    pantheon
    hallowed blight?
    gardens
    fallen
    estate
    undercroft den?
    cradle
    procession
    terraces
    saviour
    remains expanse asala doryani tavakai
    oriana
    domain
    nexus
    refuge`.trim().split('\n').map(line=>line.trim().split(' '));
  const stages=order.map(line=>line.map(id=>id.replace('?','')));
  const stage=new Map(stages.flatMap((line,i)=>line.map(id=>[id,i])));
  const detour=new Set(order.flat().filter(id=>id.endsWith('?')).map(id=>id.slice(0,-1)));
  // Order of importance of docs/PRD.md. A trial is last because it is the
  // only one which can take longer than everything else together.
  const tiers=['spirit','passive','resistance','life','mana','charm','choice','ascendancy'];
  // Degrees clockwise from the top. GGG's passive tree 1.0.1 draws the rewards
  // of the campaign around its centre, by node number. Neighbours are up to
  // seven degrees further apart than there, so that each one can be pressed.
  const ring={34570:20,46213:30,17386:40,22820:84,49308:94,52660:140,49123:150,14354:160,64768:186,61963:196,9654:205,
    30762:215,61559:224,7855:233,48343:266,55625:276,44745:320,7753:330,57906:340};
  const closed=['done','skip','na'];
  const catalog=()=>node?require('./permanents').list:Permanents.list;
  const tier=stop=>Math.min(...stop.items.map(item=>tiers.indexOf(item.type)));
  const reached=visited=>Math.max(-1,...visited.map(id=>stage.get(id)??-1));
  // Certainly missing. The player said so or, if the log has followed the
  // character since the first zone, it lacks the line every book leaves or has
  // never been where the reward is. Of the rest the log knows nothing.
  const missing=({status,visited=[],whole},item)=>status[item.key]==='pending'||!!whole&&(item.type==='passive'||!visited.includes(item.zone));

  // Nearest zone the player can travel to, and the doors to cross from it.
  function reach(zone,known){
    const queue=[[zone,0]],seen=new Set([zone]);
    for(const [id,walk] of queue){
      if(known(id)&&areas.waypoint(id))return {to:id,walk};
      for(const other of areas.near(id))if(!seen.has(other)){seen.add(other);queue.push([other,walk+1]);}
    }
    return {to:null,walk:0};
  }

  // The character with the zone it is in. An island before its time is not a
  // step forward: the log would have it among the visited zones.
  const standing=(profile,here)=>profile.hero&&areas.twice(here)&&!profile.visited.includes(here)?profile:
    {...profile,visited:[...profile.visited,here]};

  function review(profile,here,items=catalog()){
    const {status,visited=[],level}=profile;
    const last=reached(visited),near=areas.ids.includes(here)?areas.near(here):[];
    const town=near.length>0&&areas.town(here);
    const known=id=>visited.includes(id)||!detour.has(id)&&stage.get(id)<last;
    const stops=new Map();
    let ahead=0;
    for(const item of items){
      if(closed.includes(status[item.key]))continue;
      const {zone}=item,at=stage.get(zone);
      // From a town every waypoint is as close as the next door.
      const door=near.includes(zone)&&(town?at===last:at<=last);
      const travel=zone===here?'here':door?'next':at<last?'trip':null;
      if(!travel){ahead++;continue;}
      if(!stops.has(zone))stops.set(zone,{zone,travel,...travel==='trip'?reach(zone,known):{to:null,walk:0},items:[],why:[]});
      stops.get(zone).items.push({...item,sure:missing(profile,item)});
    }
    const list=[...stops.values()];
    for(const stop of list){
      stop.items.sort((a,b)=>tiers.indexOf(a.type)-tiers.indexOf(b.type));
      const ground=areas.level(stop.zone);
      stop.why.push(stop.items[0].why);
      if(level>=ground+5)stop.why.push('La zona es de nivel '+ground+' y tú eres de nivel '+level+'.');
    }
    const rank=(a,b)=>tier(a)-tier(b)||a.walk-b.walk||stage.get(a.zone)-stage.get(b.zone);
    // Everything reached from one waypoint is a single trip.
    const trips=[...Map.groupBy(list.filter(s=>s.travel==='trip').sort(rank),s=>s.to||s.zone).values()].flat();
    // What another act left behind can wait. Where the act of this zone is not
    // known, such as a hideout, it is the one the character has reached.
    const act=acts.get(here)??acts.get(stages[last]?.[0]),ofAct=s=>acts.get(s.zone)===act;
    return {
      now:list.filter(s=>s.travel!=='trip').sort((a,b)=>(a.travel==='next')-(b.travel==='next')||rank(a,b)),
      behind:trips.filter(ofAct),
      other:trips.filter(s=>!ofAct(s)),
      ahead,
      done:items.filter(item=>status[item.key]==='done').length,
      total:items.filter(item=>status[item.key]!=='na').length
    };
  }

  // What stays in the stretch the player moves on from. Only the first time a
  // later one is reached, so a trip to town or back never repeats it. If the
  // log follows the character, only what is certain: the rest may be taken.
  function leaving(profile,to,items=catalog()){
    const from=reached(profile.visited||[]);
    if(from<0||!(stage.get(to)>from))return [];
    return items.filter(item=>stage.get(item.zone)>=from&&stage.get(item.zone)<stage.get(to)&&!closed.includes(profile.status[item.key])&&
      (!profile.whole||missing(profile,item)))
      .sort((a,b)=>tiers.indexOf(a.type)-tiers.indexOf(b.type));
  }
  return {stages,tiers,ring,standing,review,leaving};
})();
if(typeof module!=='undefined')module.exports=Left;
