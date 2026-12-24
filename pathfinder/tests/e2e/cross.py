"""Paired occlusion probes on private TAB fixtures. Never save a bitmap or mask."""
from pathlib import Path
import sys
from covered_door import packet
from f9 import encode
from windows import ROOT, sync_playwright

# Same order and placement as f9, junction, tomb_progress, covered_door,
# quarry and mine. Input 8 and 9 are the two controls without TAB.
OFFSETS = [None] * 9 + [(2, 27), (11, 110), (18, 120), (18, 38), (44, 107),
                        (13, 38), (7, 303), (7, 0), (305, 114)]


def probe(page, sample, zone):
    return page.evaluate("""([raw,zone])=>{
      const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
      const results=OneMap.use(bytes.buffer,frame=>{
        const {mask,width:w}=frame;
        const read=()=>TabMap.references(frame).player;
        const p=read();
        if(!p)throw Error('Missing unmodified player');
        // A single independent observation. No inferred history or shifted player.
        const targets={tomb:['asinia'],mausoleum:['draven'],cemetery:['tomb','mausoleum']}[zone];
        const run=()=>targets?TabRoute.analyze(frame,zone,targets,undefined,true):
          TabRoute.survey(frame,zone,'frontier',zone==='quarry'?'mine':null);
        const result=run();
        const leg=result.routes[0];
        const sequence=leg?.arrow?leg.arrow+(leg.bends?.join('')||leg.after||''):'';
        const i=p.y*w+p.x;
        // Independent supercover on the original feature bits, not the
        // solver's grids. This tests immediate clearance, not boss accuracy.
        if(leg?.arrow){
          const angle='→↘↓↙←↖↑↗'.indexOf(leg.arrow)*Math.PI/4;
          const x=Math.round(Math.cos(angle)),y=Math.round(Math.sin(angle));
          const step=x+w*y;
          for(let t=1;t<=(leg.short?12:25);t++){
            const j=i+t*step;
            const bits=mask[j]|(x&&y?mask[j-x]|mask[j-y*w]:0);
            if(bits&4099)throw Error('Wall, frontier or exclusion on first stretch');
          }
          const saved=mask.slice();
          try{
            for(const flag of [1,4096]){
              for(let k=-15;k<=15;k++)mask[i+8*step+k*(x*w-y)]=flag;
              if(run().routes[0]?.arrow===leg.arrow)throw Error('Blocked direction repeated');
              mask.set(saved);
            }
          }finally{saved.fill(0)}
        }
        function trial(tip){
          const a=mask[tip],b=mask[i-w];
          mask[tip]&=~60;
          mask[i-w]&=~60;
          const q=read();
          mask[tip]=a;
          mask[i-w]=b;
          if(q&&(q.x!==p.x||q.y!==p.y))throw Error('False replacement');
          return !!q;
        }
        const left=trial(i-2*w-2),right=trial(i-2*w+3);
        const centre=mask[i];
        mask[i]&=~4;
        if(read())throw Error('Missing centre did not veto');
        mask[i]=centre;
        mask[i-2*w-2]&=~60;
        mask[i-2*w+3]&=~60;
        const paired=read();
        if(paired&&(paired.x!==p.x||paired.y!==p.y))throw Error('False replacement with two missing tips');
        mask[i]&=~4;
        if(read())throw Error('Inferred centre without tips');
        return [sequence,[left,right,!!paired]];
      });
      if(!bytes.every(b=>b===0))throw Error('Retained bytes');
      return results;
    }""", [sample, zone])


def exercise(page, encoder, files):
    pairs = []
    sequences = []
    zones = ['cemetery']*4 + ['tomb', 'mausoleum', 'mausoleum', None, None] + \
            ['tomb']*3 + ['cemetery']*4 + ['quarry', 'mine']
    for n, (path, offset) in enumerate(zip(files, OFFSETS, strict=True), 1):
        raw = packet(encoder, path, offset) if offset else encode(encoder, path)
        if n in (8, 9):
            assert not raw, n
            continue
        sequence, result = probe(page, raw, zones[n-1])
        sequences.append(sequence)
        # In the first design view a label also covers the lower tips.
        assert result == [n != 1] * 3, (n, result)
        pairs.append(result)
    print('Independent TAB sequences:', sequences)
    assert sequences == ['↑', '↖', '', '↓', '', '', '←', '↑↗↖', '↗', '↑↗',
                         '→↘→↘', '↓↘', '↓↘', '↘', '→↘→', '←↖↑']
    print(f'OK: {sum(map(bool, sequences))} first stretches, {2*sum(map(bool, sequences))} blocked directions, '
          f'{len(pairs)} original crosses, {sum(all(x) for x in pairs)} sets of three occlusions recovered, '
          f'{2*len(pairs)} absent-centre vetoes, two rejections without TAB')


if __name__ == "__main__":
    if len(sys.argv) != 2 + len(OFFSETS):
        raise SystemExit('Pass encoder then the original 18 design samples in test order')
    encoder, *files = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page()
        page.goto((ROOT / "dist/index.html").as_uri())
        exercise(page, encoder, files)
        browser.close()
