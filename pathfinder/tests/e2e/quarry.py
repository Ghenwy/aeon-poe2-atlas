"""One private Spanish design crop, passed by the operator. No capture or game input."""
from pathlib import Path
import sys
from covered_door import packet
from f9 import BRIDGE
from windows import ROOT, desktop, temporary_profile, expect, sync_playwright


def geometry(page, raw):
    result = page.evaluate("""raw=>{
      const buf=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
      const rows=OneMap.use(buf.buffer,frame=>{
        const {mask,width:w}=frame;
        const {player,doors,checkpoints}=TabMap.references(frame);
        const door=doors.find(d=>d.id==='mine');
        if(!player||!door||checkpoints.length!==3)throw Error('control or door');
        const go=(zone='quarry',goal='frontier',dest='mine')=>TabRoute.survey(frame,zone,goal,dest);
        const initial=go();
        const rows=[initial.state,initial.routes[0]?.arrow,go('mine').state,go('quarry','waypoint').state,
          go('quarry','frontier',null).routes.length];
        // Remove one piece of evidence at a time. Never fall back to a
        // directional mine recommendation. A route is not a map bearing.
        for(const [x,y,flag,r] of [[door.x,door.y-25,128,6],[door.x,door.y,64,9],
          [checkpoints[0].x,checkpoints[0].y,256,12],[player.x,player.y,4,3]]){
          const undo=[];
          for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
            const offset=(y+v)*w+x+u;
            undo.push([offset,mask[offset]]);
            mask[offset]&=~flag;
          }
          rows.push(!go().routes.some(row=>row.target==='mine'));
          for(const [i,b] of undo)mask[i]=b;
        }
        const saved=mask.slice();
        for(const [left,right] of [[0,412],[0,1047],[w-1047,w]]){
          for(let y=180;y<950;y++)mask.fill(4096,y*w+left,y*w+right);
          const leg=go().routes[0];
          const sequence=leg.arrow?leg.arrow+(leg.bends||[]).join(''):leg.state;
          if(sequence!==(left?'marker':'→↘→'))throw Error('panel: '+sequence);
          mask.set(saved);
        }
        saved.fill(0);
        // A short obstruction permits a detour. Extending it across
        // the entire lower room separates both sides of the route.
        for(const span of [150,300])for(const obstacle of [1,4096]){
          for(let y=player.y-span;y<=player.y+span;y++)mask[y*w+player.x+12]=obstacle;
          const blocked=go();
          rows.push(span===150?blocked.routes[0]?.arrow==='↓':blocked.state==='marker'&&!blocked.routes[0].arrow);
        }
        return rows;
      });
      if(!buf.every(v=>v===0))throw Error('buffer');
      return rows;
    }""", raw)
    assert result == ['route', '→', 'conflict', 'noWaypoint', 0] + [True]*8, result
    print('OK: named exit, three checkpoints, right first step, two detours and nine negative controls')


def viewer(runtime, raw):
    browser = runtime.chromium.launch()
    context = browser.new_context(viewport={"width": 354, "height": 610})
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    geometry(page, raw)
    page.click("#compact")
    page.evaluate("scene(null,'Mawdun Quarry')")
    expect(page.locator("#panel-target")).to_contain_text("puente")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    page.click("#openOne")
    page.click("#startOne")
    hud = page.context.new_page()
    hud.set_viewport_size({"width": 354, "height": 308})
    hud.add_init_script("window.__AEON_HUD='" + page.evaluate("test.key") + "';window.__AEON_DENSITY='compact'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
    before = page.evaluate("JSON.stringify(localStorage)")
    page.evaluate("data=>{test.data=data;once(1)}", raw)
    for view, prefix in [(hud, '#'), (page, '#panel-')]:
        expect(view.locator(prefix+'target')).to_have_text('Mina Mawdun')
        expect(view.locator(prefix+'dial')).to_have_attribute('aria-label', '→')
        expect(view.locator(prefix+'bends')).to_have_text('↘ · →')
    assert hud.evaluate("document.getElementById('card').getBoundingClientRect().bottom<=innerHeight+1")
    assert page.evaluate("test.reads===1&&test.buffer.every(n=>n===0)")
    page.evaluate("test.failure='no_map';once(2)")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    expect(hud.locator("#forecast")).to_be_hidden()
    expect(page.locator("#oneSummary")).to_have_text('F9 · 1 de 2 con flecha')
    page.evaluate("window.dispatchEvent(new Event('aeon-edit'));once(3)")
    page.click("#oneSummary")
    expect(page.locator("#oneCounts")).to_contain_text("Ruta hacia una marca · 1")
    expect(page.locator("#oneCounts")).to_contain_text("No veo el mapa TAB · 1")
    page.click("#oneReset")
    expect(page.locator("#oneReport")).to_be_hidden()
    assert page.evaluate("test.reads===2&&JSON.stringify(localStorage)") == before
    assert not errors, errors
    browser.close()
    print("OK: Mawdun Quarry to Mawdun Mine, dashboard and compact visor, counters, erasure and revocation")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        raise SystemExit("Pass encoder, supplied design crop, optionally an isolated Windows binary")
    encoder, image, *exe = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    sample = packet(encoder, image, (7, 0))
    with sync_playwright() as runtime:
        if exe:
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe[0], hidden=True) as (page, _):
                geometry(page, sample)
        else:
            viewer(runtime, sample)
