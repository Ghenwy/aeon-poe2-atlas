'use strict';
// Pure functions, shared by the offline lab and Node tests. Screen coordinates.
const Pathfinder = (() => {
  const directions = ['→','↘','↓','↙','←','↖','↑','↗'];
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
  function bearing(a,b) {
    if (!a || !b || !distance(a,b)) return null;
    return directions[(Math.round(Math.atan2(b.y-a.y,b.x-a.x)*4/Math.PI)+8)%8];
  }

  // Paths over verified connections only. Unreachable nodes keep infinite cost.
  function paths(map,start) {
    const rest = new Set(Object.keys(map.nodes));
    const result = Object.fromEntries([...rest].map(id=>[id,{cost:Infinity,steps:[]}]));
    if (!rest.has(start)) return result;
    result[start] = {cost:0,steps:[start]};
    while (rest.size) {
      const a = [...rest].sort((i,j)=>result[i].cost-result[j].cost)[0];
      if (!Number.isFinite(result[a].cost)) break;
      rest.delete(a);
      if (map.nodes[a].exit && a!==start) continue;
      for (const [u,v] of map.edges) {
        const b = u===a ? v : v===a ? u : null;
        if (!rest.has(b)) continue;
        const cost = result[a].cost + distance(map.nodes[a],map.nodes[b]);
        if (cost < result[b].cost) result[b] = {cost,steps:[...result[a].steps,b]};
      }
    }
    return result;
  }

  // Exact for small catalogs. Exit is a terminal, never an intermediate goal.
  function optimize(map,start,ids) {
    if (ids.length>9) throw new RangeError('Máximo de 9 destinos en el laboratorio');
    const table = Object.fromEntries([start,...ids].map(id=>[id,paths(map,id)]));
    const memo = new Map();
    function visit(at,left) {
      if (!left.length) return {cost:0,order:[]};
      const key = JSON.stringify([at,left]);
      if (memo.has(key)) return memo.get(key);
      let best = {cost:Infinity,order:[]};
      for (const id of left) {
        if (map.nodes[id].exit && left.length>1) continue;
        const tail = visit(id,left.filter(k=>k!==id));
        const cost = table[at][id].cost+tail.cost;
        if (cost<best.cost) best = {cost,order:[id,...tail.order]};
      }
      memo.set(key,best);
      return best;
    }
    return visit(start,ids).order;
  }

  function plan(map,{at,done=[],selected,mode='all',target,sort='route',limit=3}) {
    const pending = Object.keys(map.nodes).filter(k=>map.nodes[k].goal && !done.includes(k));
    const critical = pending.filter(k=>map.nodes[k].permanent);
    const allowed = pending.filter(id=>{
      if (mode==='exit') return map.nodes[id].exit;
      if (mode==='single') return id===target;
      if (mode==='permanent') return critical.includes(id);
      return !selected || selected.includes(id);
    });
    const from = paths(map,at);
    const unknown = allowed.filter(id=>!Number.isFinite(from[id].cost));
    let ids = allowed.filter(id=>Number.isFinite(from[id].cost));
    if (sort==='route') {
      const first = ids.find(id=>map.nodes[id].rank===1);
      ids = first ? [first,...optimize(map,first,ids.filter(id=>id!==first))] : optimize(map,at,ids);
    }
    else ids.sort((a,b)=>Number(!!map.nodes[a].exit)-Number(!!map.nodes[b].exit)
      || (sort==='priority' ? map.nodes[a].rank-map.nodes[b].rank : 0)
      || from[a].cost-from[b].cost);
    const routes = ids.slice(0,limit).map(id=>{
      const {steps,cost} = from[id];
      return {id,steps,cost,arrow:bearing(map.nodes[at],map.nodes[steps[1]])};
    });
    return {routes,unknown,critical,order:ids};
  }

  // Accept scene markers only, never chat or seed lines. No raw log retention.
  function scene(line) {
    const m = /^(?:[^\r\n]*?\[INFO Client \d+\] )?\[SCENE\] Set Source \[([^\[\]\r\n]{1,120})\]\s*$/.exec(line);
    return m?.[1].trim() || null;
  }
  return {bearing,paths,plan,scene};
})();
if (typeof module !== 'undefined') module.exports = Pathfinder;
