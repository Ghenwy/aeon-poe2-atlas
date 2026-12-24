"""A distant unfinished room, with no foreground acquisition or input."""
from pathlib import Path
import re
import sys
from f9 import BRIDGE
from windows import ROOT, sync_playwright, expect, temporary_profile, desktop

# Only the first position is a player observation. Others are probes on
# the same contours. Do not treat them as independent navigation attempts.
STEPS = [(0, 0), (0, -10), (21, -31), (42, -52), (63, -73),
         (63, -83), (63, -93), (42, -114), (21, -135), (0, -156)]


def replay(page, raw):
    result = page.evaluate("""({raw,positions})=>{
      const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
      const outcomes=OneMap.use(bytes.buffer,frame=>{
        const {mask,width:w}=frame;
        const {player:p}=TabMap.masked(frame,'tomb');
        if(!p)throw Error('no player');
        const center=p.x+p.y*w;
        for(let dx=-8;dx<=8;dx++)for(let dy=-6;dy<=6;dy++)mask[center+dx+dy*w]&=~60;
        const rows=[];
        for(const [x,y] of positions){
          const pos=center+x+y*w,undo=[];
          for(const [d,bits] of [[0,4],[-2*w-2,8],[-2*w+3,16],...[-2,-1,0,1,2].map(n=>[n-w,32])]){
            undo.push([pos+d,mask[pos+d]]);
            mask[pos+d]|=bits;
          }
          const leg=TabRoute.analyze(frame,'tomb',['asinia']).routes[0];
          rows.push([leg?.arrow,leg?.after,leg?.short]);
          for(const [i,val] of undo)mask[i]=val;
        }
        return rows;
      });
      if(!bytes.every(b=>b===0))throw Error('retained input');
      const veto=flag=>OneMap.use(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer,frame=>{
        const {mask,width:w}=frame;
        const {player:{x,y}}=TabMap.masked(frame,'tomb');
        if(flag==='edge')for(let i=0;i<mask.length;i++)mask[i]&=~2;
        else if(flag==='cross')mask[y*w+x]&=~4;
        else for(let j=6;j<10;j++)mask.fill(flag,(y-j)*w+x-150,(y-j)*w+x+151);
        const plan=TabRoute.analyze(frame,'tomb',['asinia']);
        return !plan.routes.length;
      });
      return [outcomes,[veto(1),veto(4096),veto('edge'),veto('cross')]];
    }""", {"raw": raw, "positions": STEPS})
    rows, vetoes = result
    print("Stationary projection with virtual probes", rows, "vetoes", vetoes)
    assert "".join(row[0] or "-" for row in rows) == "↑↗↗↗↑↑↖↖↖-", rows
    assert rows[0][1:] == ["↗", True] and rows[5][1:] == ["↖", True]
    assert all(vetoes)


def exercise(context, raw):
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
    page.evaluate("v=>{test.data=v;once(1)}", raw)
    expect(hud.locator("#elapsed")).to_have_text("F9 ×1")
    expect(hud.locator("#state")).to_have_text("Paso corto")
    expect(hud.locator("#target")).to_have_text("Después")
    expect(hud.locator("#turn")).to_have_text("↗")
    expect(hud.locator("#further")).to_have_text("· ↖")
    expect(page.locator("#panel-further")).to_have_text("· ↖")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "↑")
    assert page.evaluate("test.buffer.every(n=>n===0)&&test.reads===1")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    hud.evaluate("() => {window.now=Date.now; Date.now=()=>now()+31000;}")
    expect(hud.locator("#turn")).to_be_hidden()
    expect(hud.locator("#further")).to_be_hidden()
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    hud.evaluate("Date.now=window.now")
    page.evaluate("once(2)")
    expect(hud.locator("#turn")).to_be_visible()
    page.evaluate("test.failure='foreground';once(3)")
    expect(hud.locator("#turn")).to_be_hidden()
    expect(hud.locator("#target")).to_contain_text("Activa PoE")
    page.evaluate("test.failure='';once(4)")
    expect(hud.locator("#turn")).to_be_visible()
    page.select_option("#zone", "cemetery")
    expect(hud.locator("#turn")).to_be_hidden()
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    assert page.evaluate("test.reads===4")
    assert not errors, errors
    print("OK: turn, single request, expiry, failure and scene change")
    replay(page, raw)


def measure(page, raw):
    times = page.evaluate("""raw=>{
      const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),ms=[];
      for(let i=0;i<22;i++){
        const packet=bytes.slice(),start=performance.now();
        const plan=OneMap.use(packet.buffer,frame=>TabRoute.analyze(frame,'tomb',['asinia']));
        ms.push(performance.now()-start);
        if(!packet.every(b=>b===0))throw Error('retained input');
        const leg=plan.routes[0];
        if(leg?.arrow!=='↑'||leg.after!=='↗'||leg.bends?.join('')!=='↗↖'||!leg.short)throw Error('lost turn');
      }
      return ms;
    }""", raw)
    print("WebView2, packet to decision only. Cold", round(times[0], 1),
          "ms, P95 of 20", round(sorted(times[2:])[18], 1), "ms")


def synthetic(context):
    """The same geometry in all known scenes, through the wire and the passive display."""
    cases = (ROOT / "tests/e2e/junction_case.js").read_text(encoding="utf-8-sig")
    errors = []
    page = context.new_page()
    page.add_init_script(BRIDGE)
    page.set_viewport_size({"width": 340, "height": 580})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append("network") if r.url.startswith(("http:", "https:")) else None)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.select_option("#zone", "hunt")
    page.click("#compact")
    page.click("#openOne")
    page.click("#startOne")
    hud = context.new_page()
    hud.set_viewport_size({"width": 316, "height": 108})
    hud.add_init_script("window.__AEON_HUD='" + page.evaluate("test.key") + "'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
    rooms = page.evaluate("""() => {
    """ + cases + """
      window.projectJunction=opts=>{
        const {mask,width,height}=junctionCase({entry:false,...opts}),words=[width,height];
        for(let i=0;i<mask.length;){
          const first=i;
          while(i<mask.length&&mask[first]===mask[i]&&i-first<65535)i++;
          words.push(i-first,mask[first]);
        }
        test.data=btoa(String.fromCharCode(...new Uint8Array(new Uint16Array(words).buffer)));
        once(test.reads+1);
      };
      return [...Mission.plans.values()].filter(z=>z.kind!=='base')
        .map(z=>[Campaign.resolve(z.en),z.en,z.act]);
    }""")
    assert len(rooms) == 119 and {act for _, _, act in rooms} == set(range(1, 7))
    n = 0

    def send(opts, arrow):
        nonlocal n
        before = page.evaluate("JSON.stringify(localStorage)")
        page.evaluate("opts=>projectJunction(opts)", opts)
        n += 1
        expect(hud.locator("#elapsed")).to_have_text(f"F9 ×{n}")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", re.compile(f"^({arrow or 'Sin rumbo'})$"))
        assert page.evaluate("test.reads") == n
        assert page.evaluate("test.buffer.every(i=>i===0)")
        assert page.evaluate("JSON.stringify(localStorage)") == before

    for zone, name, act in rooms:
        page.evaluate("([id,name])=>scene(id,name)", [zone, name])
        expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
        send({"early": True, "position": [0, 115]}, "↑")
        send({"early": True, "position": [0, 20]}, "↑")
        send({}, "↑")
        expect(hud.locator("#target")).to_have_text("Sigue el borde azul")
        assert hud.locator("#zone").inner_text() == page.locator("#title").inner_text()
        # Both arms are equally good. Either is an answer, silence is not.
        fork = {"position": [0, -225], "offset": [0, -120]}
        send(fork, "→|←")
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", "explore")
        send({**fork, "left": False}, "→")
        send({**fork, "right": False}, "←")
    send({"barrier": True}, None)
    send({"exclude": True}, None)
    # Neither a waypoint nor a known scene is needed to follow the blue line.
    send({"waypoint": False}, "↑")
    send({"entry": True}, "↑")
    page.evaluate("scene(null,'Unknown')")
    send({}, "↑")
    for excluded in ["Clearfell Encampment", "The Ardura Caravan", "Ziggurat Encampment",
                     "Kingsmarch", "The Hideaway", "The Ziggurat Refuge"]:
        page.evaluate("name=>{scene(Campaign.resolve(name),name);once(800)}", excluded)
        expect(hud.locator("#target")).to_have_text("Zona sin cobertura")
        assert page.evaluate("test.reads") == n
    assert not errors, errors
    print("OK:", len(rooms), "scenes, six acts,", n, "synthetic requests including vetoes")


if __name__ == "__main__":
    if sys.argv[1:] == ["--synthetic"]:
        with sync_playwright() as runtime:
            browser = runtime.chromium.launch()
            synthetic(browser.new_context())
            browser.close()
        raise SystemExit(0)
    from covered_door import packet
    if len(sys.argv) not in (3, 4):
        raise SystemExit("Pass encoder, the private junction crop and optionally an isolated Windows binary")
    encoder, image, *exe = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    sample = packet(encoder, image, (2, 27))
    with sync_playwright() as runtime:
        if exe:
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe[0], hidden=True) as (page, _):
                replay(page, sample)
                measure(page, sample)
        else:
            browser = runtime.chromium.launch()
            ctx = browser.new_context()
            ctx.set_default_timeout(5000)
            exercise(ctx, sample)
            browser.close()
