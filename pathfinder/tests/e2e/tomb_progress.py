"""Replay a pair of views inside Tomb of the Consort, without touching PoE."""
from pathlib import Path
import sys
from covered_door import packet
from f9 import BRIDGE
from windows import ROOT, sync_playwright, expect, temporary_profile, desktop


def exercise(context, cases):
    errors = []
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append("network") if r.url.startswith(("http:", "https:")) else None)
    page.set_viewport_size({"width": 340, "height": 580})
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.select_option("#zone", "tomb")
    page.click("#compact")
    page.click("#openOne")
    page.click("#startOne")
    hud = context.new_page()
    hud.set_viewport_size({"width": 316, "height": 108})
    hud.add_init_script("window.__AEON_HUD='" + page.evaluate("test.key") + "'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
    before = page.evaluate("JSON.stringify(localStorage)")
    for i, value in enumerate(cases):
        # The same two organic views differ by camera position and loot occlusion.
        # The old guide discarded Asinia because the itinerary had no zone transition.
        page.evaluate("v=>{test.data=v;once(test.reads+1)}", value)
        expect(hud.locator("#elapsed")).to_contain_text(f"F9 ×{i + 1}")
        expect(hud.locator("#state")).to_have_text("Explorar")
        expect(hud.locator("#target")).to_have_text(["Explorar el pasillo", "Paso corto"][i])
        expect(hud.locator("#dial")).to_have_attribute("aria-label", ["↗", "↑"][i])
        assert page.evaluate("test.buffer.every(n=>n===0)")
        assert page.evaluate("JSON.stringify(localStorage)") == before
        # Reject the same observation if the passage closes, the far end
        # loses support, the entrance disappears or only a return is wanted.
        page.evaluate("""([raw,index])=>{
          const check=(fn,targets=['asinia'])=>OneMap.use(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer,
            frame=>{
              const obs=TabMap.masked(frame,'tomb');
              if(!obs.player||obs.entry&&index===0||!obs.entry&&index===1)throw Error('wrong entrance');
              if(obs.anchors.length!==0||index===0&&!obs.directionOnly)throw Error('wrong anchor');
              const {x,y}=obs.player;
              fn(frame,x,y);
              const plan=TabRoute.analyze(frame,'tomb',targets);
              if(plan.routes.length||plan.registration)throw Error('unsafe advice '+JSON.stringify(plan.routes));
            });
          check(({mask,width},x,y)=>{
            for(let d=-100;d<=100;d++)mask[(y-12)*width+x+d]=1;
          });
          check(({mask,width},x,y)=>{
            for(let d=-100;d<=100;d++)mask[(y-12)*width+x+d]=4096;
          });
          check(({mask})=>{for(let k=0;k<mask.length;k++)mask[k]&=~2;});
          check(({mask})=>{for(let k=0;k<mask.length;k++)mask[k]&=~64;});
          check(({mask})=>{for(let k=0;k<mask.length;k++)mask[k]&=~128;});
          check(()=>{},['cemetery']);
          check(()=>{},[]);
        }""", [value, i])
        print("OK:", hud.inner_text("#target"), hud.get_attribute("#dial", "aria-label"))
    page.click("#allTasks")
    page.select_option("#tasks select", "done")
    page.evaluate("once(83)")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    expect(hud.locator("#target")).not_to_contain_text("pasillo")
    assert page.evaluate("test.reads===3")
    assert not errors, errors
    print("OK: 2 views, 14 vetoes, no progress writes, switch to return")


def measure(page, samples, goal="asinia"):
    # Keep the native foreground gate locked. Measure the built WebView
    # engine from packet consumption to result, excluding GDI and IPC.
    result = page.evaluate("""({samples,goal})=>{
        const data=samples.map(raw=>Uint8Array.from(atob(raw),c=>c.charCodeAt(0)));
        const ms=[],legs=[];
        for(let i=0;i<22;i++){
          const bytes=data[i%2].slice();
          const start=performance.now();
          const plan=OneMap.use(bytes.buffer,frame=>TabRoute.analyze(frame,'tomb',[goal]));
          ms.push(performance.now()-start);
          if(!bytes.every(b=>b===0))throw Error('retained input');
          legs.push(plan.routes[0]?.arrow||null);
        }
        return {cold:ms[0],p95:ms.slice(2).sort((a,b)=>a-b)[18],legs};
    }""", {"samples": samples, "goal": goal})
    print("WebView2, packet to decision only. Cold", round(result['cold'], 1),
          "ms, P95 of 20", round(result['p95'], 1), "ms", result["legs"][:2])
    assert result["legs"] == ["↗", "↑"] * 11


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5):
        raise SystemExit("Pass encoder, two private crops and optionally an isolated Windows binary")
    encoder, first, second, *exe = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    samples = [packet(encoder, first, (11, 110)), packet(encoder, second, (18, 120))]
    with sync_playwright() as runtime:
        if exe:
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe[0], hidden=True) as (page, _):
                measure(page, samples)
        else:
            browser = runtime.chromium.launch()
            ctx = browser.new_context()
            ctx.set_default_timeout(5000)
            exercise(ctx, samples)
            browser.close()
