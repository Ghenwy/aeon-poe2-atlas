"""One operator-supplied TAB crop, two offsets in a blank frame. No desktop reads."""
from pathlib import Path
import sys
from covered_door import packet
from f9 import BRIDGE
from windows import ROOT, desktop, temporary_profile, expect, sync_playwright


def geometry(page, raw, centered):
    for sample, has_pin in [(raw, False), (centered, True)]:
        result = page.evaluate("""raw=>{
          const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
          const rows=OneMap.use(bytes.buffer,frame=>{
            const {mask,width:w}=frame;
            const {player:p,waypoint,checkpoints}=TabMap.references(frame);
            const go=(goal='frontier')=>TabRoute.survey(frame,'mine',goal);
            const r=go().routes[0],back=go('waypoint');
            const rows=[p.x,p.y,!!waypoint,checkpoints.length,r?.arrow,r?.short,r?.target,
              back.state,back.routes[0]?.arrow];
            // Use an altered copy of the color flags in memory, never a
            // screenshot. Remove a tip and one central pixel above the waist.
            const saved=mask.slice(),i=p.y*w+p.x;
            if(!waypoint){
              // Physical footprints at the edges of the reconstructed frame,
              // including the same 12 px guard band used before capture.
              for (const [left,right] of [[0,412],[0,1047],[w-1047,w]]){
                for(let y=180;y<950;y++)mask.fill(4096,y*w+left,y*w+right);
                const plan=go(),leg=plan.routes[0];
                const sequence=leg?leg.arrow+(leg.bends||[]).join(''):plan.state;
                if(sequence!==(right===1047?'noCross':'←↖↑'))throw Error('panel: '+sequence);
                mask.set(saved);
              }
            }
            mask[i-2*w-2]&=~8;
            mask[i-w]&=~32;
            rows.push(go().routes[0]?.arrow);
            mask[i]&=~4;
            rows.push(go().state);
            mask.set(saved);
            for(const flag of [1,4096]){
              for(let j=-90;j<=90;j++)mask[i-9+j*w]=flag;
              rows.push(!go().routes.length);
              mask.set(saved);
            }
            for(let d=-3;d<=3;d++)for(let x=-5;x<=5;x++)mask[i+100+d*w+x]|=mask[i+d*w+x]&60;
            rows.push(go().state);
            mask.set(saved);
            saved.fill(0);
            for(let j=0;j<mask.length;j++)mask[j]&=~2;
            rows.push(!go().routes.length);
            return rows;
          });
          if(!bytes.every(b=>b===0))throw Error('retained input');
          return rows;
        }""", sample)
        location = [1266, 787] if has_pin else [958, 786]
        expected = ['route', '←'] if has_pin else ['noWaypoint', None]
        assert result == location + [has_pin, 4, '←', True, 'junction'] + expected + [
            '←', 'noCross', True, True, 'ambiguousCross', True], result
    print('OK: mine bend, four checkpoints, excluded and visible waypoint, damaged X and five vetoes at both offsets')


def viewer(runtime, raw, centered):
    browser = runtime.chromium.launch()
    context = browser.new_context(viewport={"width": 354, "height": 610})
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    geometry(page, raw, centered)
    page.click("#compact")
    page.evaluate("scene(null,'Mawdun Mine')")
    expect(page.locator("#panel-target")).to_contain_text("Rudja")
    expect(page.locator("#itinerary svg")).to_contain_text("Entradas posibles")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    page.click("#openOne")
    page.check("#oneReturn")
    expect(page.locator("#oneContext")).to_contain_text("Regreso")
    page.click("#startOne")
    hud = context.new_page()
    hud.set_viewport_size({"width": 354, "height": 308})
    hud.add_init_script("window.__AEON_HUD='" + page.evaluate("test.key") + "';window.__AEON_DENSITY='compact'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    expect(hud.locator("#state")).to_have_text("Regreso")
    before = page.evaluate("JSON.stringify(localStorage)")
    page.evaluate("data=>{test.data=data;once(1)}", raw)
    expect(hud.locator("#target")).to_have_text("Centra el transportador")
    expect(hud.locator("#hudPlan .missionNext")).to_contain_text("Regreso")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    page.evaluate("data=>{test.data=data;once(2)}", centered)
    expect(hud.locator("#target")).to_have_text('Transportador')
    expect(hud.locator("#dial")).to_have_attribute('aria-label', '←')
    page.evaluate("window.dispatchEvent(new Event('aeon-edit'));once(3)")
    page.click("#openOne")
    expect(page.locator("#oneReturn")).not_to_be_checked()
    page.click("#startOne")
    expect(hud.locator("#state")).to_have_text("Visor activo")
    expect(hud.locator("#hudPlan .missionNext")).to_contain_text("Rudja")
    assert page.evaluate("test.reads===2")
    page.evaluate("data=>{test.data=data;once(4)}", raw)
    for view, prefix in [(hud, '#'), (page, '#panel-')]:
        expect(view.locator(prefix+'target')).to_have_text('Paso corto')
        expect(view.locator(prefix+'dial')).to_have_attribute('aria-label', '←')
        expect(view.locator(prefix+'bends')).to_have_text('↖ · ↑')
    assert hud.evaluate("document.getElementById('card').getBoundingClientRect().bottom<=innerHeight+1")
    assert page.evaluate("test.reads===3&&test.buffer.every(n=>n===0)")
    expect(page.locator("#oneSummary")).to_have_text('F9 · 2 de 3 con flecha')
    expect(page.locator("#oneCounts")).to_contain_text("Regreso sin transportador visible · 1")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    assert not errors, errors
    browser.close()
    print("OK: Mawdun Mine, exploration vs return, view and dashboard, consent, erasure and revocation")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        raise SystemExit("Pass encoder, supplied mine crop, optionally an isolated Windows binary")
    encoder, image, *exe = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    samples = [packet(encoder, image, offset) for offset in [(305, 114), (613, 115)]]
    with sync_playwright() as runtime:
        if exe:
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe[0], hidden=True) as (page, _):
                geometry(page, *samples)
        else:
            viewer(runtime, *samples)
