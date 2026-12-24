"""Regression for a named exit partially covered by a checkpoint.
Pass the four player-supplied crops in order. Never capture the desktop.
"""
from pathlib import Path
import base64
import struct
import subprocess as sp
import sys
from PIL import Image
from windows import sync_playwright, ROOT


def packet(encoder, path, offset):
    with Image.open(path) as b:
        samples = b.convert("RGBA").tobytes("raw", "BGRA")
        width, height = b.size
    # Feed only the supplied samples into a synthetic 1440p layout. Unknown
    # regions have zero signal. No interpolation, screenshot or disk output.
    x, y = offset
    assert x >= 0 and y >= 0 and x + width <= 2560 and y + height <= 1440
    stride = 2560 * 4
    buf = bytearray(stride * 1440)
    for i in range(height):
        first = (y + i) * stride + 4 * x
        buf[first:first + width * 4] = samples[i * width * 4:(i + 1) * width * 4]
    data = sp.run([encoder], input=struct.pack("<HH", 2560, 1440) + buf,
                  capture_output=True, check=True).stdout
    return base64.b64encode(data).decode("ascii")


def check(page, encoder, files):
    offsets = [(18, 38), (44, 107), (13, 38), (7, 303)]
    # One position in two crops. A straight diagonal clips the corner.
    # The short southward setup must include the verified follow-up.
    expected = [("route", "→"), ("route", "↓"), ("route", "↓"), ("route", "↘")]
    landmarks = [(None, "←", None), ("↑", None, "↖"), ("↑", None, "↖"), ("↖", None, "↖")]
    if len(files) == 5:
        # An additional cropped design view, taken with the v2 visor visible.
        offsets.append((9, 203))
        # A tie between east and south on the coarsest grid. The same full
        # eastward leg is walkable on all four. Cutting it below must veto it.
        expected.append(("route", "→"))
        landmarks.append(("↙", None, None))
    for src, offset, decision, survey in zip(files, offsets, expected, landmarks, strict=True):
        result = page.evaluate("""([raw,corner])=>OneMap.use(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer,
            frame=>{
              const obs=TabMap.masked(frame,'cemetery');
              const run=()=>TabRoute.analyze(frame,'cemetery',['tomb','mausoleum']);
              const t=run();
              const other=TabRoute.analyze(frame,'cemetery',['mausoleum']);
              const back=TabRoute.survey(frame,'cemetery','waypoint');
              const edge=TabRoute.survey(frame,'cemetery','frontier');
              const refs=TabMap.references(frame);
              const door=obs.doors.find(d=>d.id==='tomb');
              const row=[obs.state,obs.doors.map(d=>d.id),t.state,t.routes[0]?.arrow,
                     other.routes.some(r=>r.target==='tomb'),back.routes[0]?.arrow,
                     back.marks.waypoint,edge.routes[0]?.arrow,refs.checkpoints.length];
              if(!door)return row;
              if(corner){
                const leg=t.routes[0],{x,y}=obs.player;
                if(!leg.short||leg.bends?.join('')!=='↘')throw Error('Missing immediate turn');
                const m=frame.mask,w=frame.width,k=x+y*w,saved=m.slice();
                try{
                  for(const flag of [1,4096])for(const bend of [false,true]){
                    if(bend)for(let y=16;y<55;y++)m[k+26+y*w]=flag;
                    else m.fill(flag,k+7*w-10,k+7*w+11);
                    const blocked=run().routes[0];
                    if(blocked?.arrow||blocked?.state!=='marker')throw Error('Unsafe shortcut');
                    m.set(saved);
                  }
                }finally{saved.fill(0)}
              }
              if(door.x-obs.player.x>600){
                const {x,y}=obs.player;
                for(let j=y-60;j<=y+60;j++)frame.mask[j*frame.width+x+9]=1;
                if(run().routes[0]?.arrow==='→')throw Error('wall was ignored');
              }
              // Knock out the intermediate label. A small orange block and a
              // distant matching string on their own must no longer qualify.
              for(let j=door.y-13;j<door.y-2;j++){
                for(let i=door.x-6;i<=door.x+6;i++)frame.mask[j*frame.width+i]&=~128;
              }
              return [...row,run().routes.some(r=>r.target==='tomb')];
            })""", [packet(encoder, src, offset), decision[1] == "↓"])
        print(result)
        assert result[0] == "located" and set(result[1]) == {"tangle", "tomb"}
        assert tuple(result[2:4]) == decision and result[4] is False and result[-1] is False
        assert tuple(result[5:8]) == survey and result[8] >= 1
    print(f"OK: {len(files)} covered doors, campaign filter, waypoint, boundary and negative overlay controls")


if __name__ == "__main__":
    if len(sys.argv) not in (6, 7):
        raise SystemExit("Pass encoder, then four private design crops and optionally the fifth v2 crop")
    encoder, *images = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page()
        page.goto((ROOT / "dist/index.html").as_uri())
        check(page, encoder, images)
        browser.close()
