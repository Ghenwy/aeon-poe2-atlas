"""An isolated adapter and controlled input only. Never acquire the desktop."""
import base64
from pathlib import Path
import struct
import subprocess as sp
import sys
from windows import desktop, temporary_profile, expect, sync_playwright, ROOT


def encode(program, image):
    from PIL import Image
    with Image.open(image) as bitmap:
        bgra = bitmap.convert("RGBA").tobytes("raw", "BGRA")
        raw = struct.pack("<HH", *bitmap.size) + bgra
    # The Rust adapter receives one image on stdin. The returned packet
    # represents color tests, not a file. No fixture is written to disk.
    data = sp.run([program], input=raw, capture_output=True, check=True).stdout
    return base64.b64encode(data).decode("ascii")


BRIDGE = """
window.test={reads:0,opened:0,unavailable:false};
window.__TAURI__={core:{invoke:async (command,options={})=>{
    if(command==='hud_available'||command==='one_available'||command==='panel_size')return true;
    if(command==='play_hud'){
        if(test.unavailable)throw 'busy';
        test.last=options;
        test.key=options.channel;
        if(options.active&&options.analyze)test.opened++;
        return;
    }
    if(command==='read_once'){
        test.reads++;
        if(test.failure)throw test.failure;
        if(!test.data)throw 'no_map';
        test.buffer=Uint8Array.from(atob(test.data),c=>c.charCodeAt(0));
        if(test.hideAnchors){
            const words=new Uint16Array(test.buffer.buffer);
            for(let i=3;i<words.length;i+=2)words[i]&=~(1|64);
        }
        if(test.delayed)await new Promise(r=>{test.finish=r;});
        return test.buffer.buffer;
    }
    if(command==='read_missions'){
        test.asked=options;
        if(test.unread)throw 'reader';
        return (test.missions||[]).map((text,line)=>[line,options.phrases.indexOf(text)]);
    }
    return false;
}}};
window.once=id=>window.dispatchEvent(new CustomEvent('aeon-tab-once',{detail:id}));
"""


def registration(page, fixtures):
    # Observations are sequential. The Mausoleum pair is a single instance.
    expected = {(1, 2): ("here", None), (1, 3): ("route", "↓"),
                (2, 3): ("route", "↓"), (5, 6): ("probe", "←")}
    matched = rejected = 0
    for i, zone in enumerate(["cemetery"] * 4 + ["tomb"] + ["mausoleum"] * 2):
        without, views = page.evaluate("""([raw,zone])=>{
            const packet=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
            return OneMap.use(packet.buffer,frame=>{
              const obs=TabMap.masked(frame,zone);
              const targets=zone==='mausoleum'?['draven']:zone==='tomb'?['cemetery']:['tomb','mausoleum'];
              const now=TabRoute.analyze(frame,zone,targets);
              const {x,y}=obs.entry;
              // Replace the entrance and waypoint by excluded cells in memory.
              for(let j=Math.max(0,y-115);j<=Math.min(frame.height-1,y+115);j++){
                frame.mask.fill(4096,j*frame.width+x-115,j*frame.width+x+116);
              }
              const noRef=TabRoute.analyze(frame,zone,targets);
              const views=[];
              window.outlines??=[];
              for(const saved of window.outlines){
                const previous={...saved,zone}; // force a same-zone claim even for foreign rooms
                const plan=TabRoute.analyze(frame,zone,targets,previous);
                const sample=[plan.state,plan.source??null,plan.routes[0]?.arrow??null];
                if(plan.registration?.outline!==previous&&plan.source==='alignment')throw Error('drift');
                views.push(sample);
              }
              window.outlines.push(now.registration.outline);
              return [noRef.state,views];
            });
        }""", [fixtures[i], zone])
        assert without == "unclear" and len(views) == i
        for j, (state, source, arrow) in enumerate(views):
            if (j, i) in expected:
                assert source == "alignment" and (state, arrow) == expected[j, i], (j, i, state, arrow)
                matched += 1
            else:
                assert state == "unaligned" and not source and not arrow, (j, i, state, arrow)
                rejected += 1
    page.evaluate("delete window.outlines")
    assert (matched, rejected) == (4, 17)
    print("OK: 4 masked registrations, 17 rejections, 7 controls without a measured reference")


def replay(context, encoder, files):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda r: errors.append("network") if r.url.startswith(("http:", "https:")) else None)
    page.set_viewport_size({"width": 340, "height": 580})
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.click("#compact")
    page.select_option("#zone", "cemetery")
    consent = page.locator("#oneConsent")
    expect(page.locator("#openOne")).to_be_in_viewport()
    page.click("#openOne")
    expect(consent).to_be_visible()
    assert consent.evaluate("e=>e.scrollTop===0 && e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight")
    expect(page.locator("#oneTitle")).to_be_in_viewport()
    expect(page.locator("#startOne")).to_be_in_viewport()
    page.evaluate("window.dispatchEvent(new Event('aeon-menu'))")
    expect(page.locator("#menu")).to_be_hidden()
    expect(consent).to_be_visible()
    page.click("#cancelOne")
    page.evaluate("once(1)")
    assert page.evaluate("test.reads===0&&test.opened===0")
    page.evaluate("test.unavailable=true")
    page.click("#openOne")
    page.click("#startOne")
    expect(page.locator("#alert")).to_contain_text("F9 no disponible")
    page.evaluate("test.unavailable=false")
    page.click("#openOne")
    page.click("#startOne")
    expect(page.locator("#playHud")).to_have_attribute("aria-pressed", "true")
    hud = context.new_page()
    hud.set_viewport_size({"width": 316, "height": 108})
    hud.add_init_script("window.__AEON_HUD='" + page.evaluate("test.key") + "'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
    assert page.evaluate("test.reads===0&&test.opened===1")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    fixtures = [encode(encoder, image) for image in files]

    registration(page, fixtures)

    def submit(index, state, arrow):
        count = page.evaluate("test.reads")
        before = page.evaluate("JSON.stringify(localStorage)")
        page.evaluate("data=>{test.data=data;once(test.reads+1);}", fixtures[index])
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", state)
        expect(hud.locator("#dial")).to_have_attribute("aria-label", arrow or "Sin rumbo")
        assert page.evaluate("test.reads") == count + 1
        expect(hud.locator("#elapsed")).to_contain_text(f"F9 ×{count + 1}")
        assert page.evaluate("JSON.stringify(localStorage)") == before
        if fixtures[index]:
            assert page.evaluate("test.buffer.every(i=>i===0)")
        assert hud.evaluate("document.querySelector('.copy').getBoundingClientRect().bottom<innerHeight")
        print(index + 1, state, arrow or "-", hud.inner_text("#target"))

    submit(0, "explore", "↑")
    submit(1, "explore", "↖")
    submit(2, "here", None)
    submit(3, "route", "↓")
    expect(hud.locator("#target")).to_contain_text("Tumba")
    expect(page.locator("#tabExtras")).to_contain_text("Marca al NO")
    # An unalignable frame must retire its reference in the passive HUD.
    # A second voluntary request with no walls cannot be "unaligned" again.
    page.evaluate("test.hideAnchors=true")
    submit(3, "unaligned", None)
    expect(hud.locator("#state")).to_have_text("Mapa reiniciado")
    submit(3, "unclear", None)
    page.evaluate("test.hideAnchors=false")
    submit(3, "route", "↓")
    expect(page.locator("#tabMessage")).not_to_contain_text("Contornos compatibles")
    page.click("#options")
    page.check("[name=mode][value=focus]")
    page.select_option("#target", "draven")
    page.click("#apply")
    submit(3, "marker", "Marca NO · Sin ruta")
    expect(hud.locator("#mark")).to_have_attribute("visibility", "visible")
    expect(hud.locator("#mark")).to_have_attribute("transform", "rotate(315 50 50)")
    expect(hud.locator("#shaft")).to_have_attribute("visibility", "hidden")
    expect(hud.locator("#target")).to_have_text("Mausoleo del pretor")
    assert hud.evaluate("document.getElementById('state').getBoundingClientRect().height<20")
    hud.evaluate("() => {window.now=Date.now; Date.now=()=>now()+31000;}")
    expect(hud.locator("#mark")).to_have_attribute("visibility", "hidden")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    hud.evaluate("Date.now=window.now")
    page.click("#options")
    page.click("#resetFilters")
    page.click("#apply")
    for index in (7, 8):
        submit(index, "refused", None)
        expect(hud.locator("#target")).to_have_text("No veo el mapa TAB")
        expect(hud.locator("#state")).to_have_text("Sin lectura")
    for code, text in [("empty", "Imagen negra"), ("obscured", "Despeja el mapa"),
                       ("copy", "No llegó la imagen"), ("changed", "Cambió la ventana")]:
        page.evaluate("code=>{test.failure=code;}", code)
        submit(7, "refused", None)
        expect(hud.locator("#target")).to_have_text(text)
    page.evaluate("test.failure=''")
    page.select_option("#zone", "tomb")
    submit(4, "located", None)
    page.select_option("#zone", "mausoleum")
    submit(5, "located", None)
    submit(6, "probe", "←")
    expect(hud.locator("#target")).to_have_text("Rueda · salida SO")
    expect(page.locator("#tabMessage")).to_contain_text("Contornos compatibles")
    page.click("#allTasks")
    page.select_option("#tasks select", "done")
    submit(6, "route", "←")
    expect(hud.locator("#target")).to_have_text("Portal al Cementerio")
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.evaluate("test.failure='foreground';once(555)")
    expect(hud.locator("#target")).to_contain_text("Activa PoE 2")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    page.evaluate("test.failure='';test.delayed=true;once(556)")
    expect(page.locator("#tabCompass")).to_have_attribute("data-state", "reading")
    page.select_option("#zone", "town")
    page.evaluate("test.finish()")
    page.wait_for_function("test.buffer.every(n=>n===0)")
    expect(hud.locator("#target")).to_have_text("Zona sin cobertura")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    count = page.evaluate("test.reads")
    page.evaluate("once(557)")
    page.select_option("#zone", "cemetery")
    page.evaluate("window.dispatchEvent(new Event('aeon-edit'));once(558)")
    assert page.evaluate("test.reads") == count
    expect(page.locator("#tabArrow")).to_be_hidden()
    survey(page, hud, fixtures)
    assert not errors, errors
    print("OK: offline crop, consent and revocation, stale input, blank output, negative controls")


def survey(page, hud, fixtures):
    """Same off-screen HUD and buffer contract. No screen read or system hotkeys."""
    for i, zone in enumerate(["cemetery"] * 4 + ["tomb"] + ["mausoleum"] * 2):
        codes = page.evaluate("""([raw,zone])=>OneMap.use(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer,
           frame=>{
             const refs=TabMap.references(frame);
             const back=TabRoute.survey(frame,zone,'waypoint');
             const edge=TabRoute.survey(frame,zone,'frontier');
             return [refs.waypoint?.id,refs.checkpoints.length,back.routes[0]?.arrow,
                back.marks.waypoint,edge.routes[0]?.arrow];
           })""", [fixtures[i], zone])
        assert codes == ["waypoint", [0, 0, 0, 3, 2, 3, 3][i],
                         ["↙", "↓", "←", None, None, None, "↑"][i],
                         [None, None, None, "↙", "←", "↑", None][i],
                         ["↑", "↖", None, None, None, None, None][i]], (i, codes)
    page.evaluate("test.delayed=false")
    page.click("#openOne")
    page.check("#oneReturn")
    page.click("#cancelOne")
    page.click("#openOne")
    expect(page.locator("#oneReturn")).not_to_be_checked()
    page.check("#oneReturn")
    page.click("#startOne")
    expect(hud.locator("#state")).to_have_text("Regreso")
    before = page.evaluate("JSON.stringify(localStorage)")
    page.evaluate("data=>{test.data=data;once(600);}", fixtures[0])
    expect(hud.locator("#target")).to_have_text("Transportador")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "↙")
    expect(hud.locator("#elapsed")).to_contain_text("F9 ×1")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    page.select_option("#zone", "hunt")
    expect(hud.locator("#state")).to_have_text("Visor activo")
    expect(page.locator("#tabCompass")).to_be_hidden()
    # This room belongs to the Cemetery. Its Grim Tangle label contradicts Hunting Grounds.
    page.evaluate("once(601)")
    expect(hud.locator("#target")).to_have_text("Revisa la zona")
    expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    cases = (ROOT / "tests/e2e/survey_case.js").read_text(encoding="utf-8-sig")
    page.evaluate("""() => {
    """ + cases + """
       window.injectMask=opts=>{
         const {width,height,mask}=surveyCase(opts),words=[width,height];
         for(let i=0;i<mask.length;){
           const first=i;
           while(i<mask.length&&mask[first]===mask[i]&&i-first<65535)i++;
           words.push(i-first,mask[first]);
         }
         test.data=btoa(String.fromCharCode(...new Uint8Array(new Uint16Array(words).buffer)));
         once(602);
       };
    }""")
    for zone in ["hunt", "vastiri", "jungle", "kin", "plaza", "expanse"]:
        page.evaluate("""id=>{
            const card=PatternCatalog.find(c=>c.id===id);
            scene(card.act===1?id:null,card.en);
        }""", zone)
        expect(hud.locator("#target")).to_have_text("Abre TAB y pulsa F9")
        before = page.evaluate("JSON.stringify(localStorage)")
        page.evaluate("injectMask({sector:7,waypoint:false})")
        expect(hud.locator("#target")).to_have_text("Explorar el borde visible")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "↗")
        assert page.evaluate("test.buffer.every(i=>i===0)")
        assert page.evaluate("JSON.stringify(localStorage)") == before
        assert hud.locator("#zone").inner_text() == page.locator("#title").inner_text()
        expect(page.locator("#tabOpen")).to_be_hidden()
    for opts, expected in [({"missing": True}, "Centra tu cruz en TAB"),
                           ({"second": True}, "Veo varias cruces"),
                           ({"opposite": True}, "Sin paso común"),
                           ({"faded": True}, "Falta un punto visible")]:
        page.evaluate("data=>injectMask(data)", opts)
        expect(hud.locator("#target")).to_have_text(expected)
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    count = page.evaluate("test.reads")
    page.evaluate("scene(null,'Unknown');once(603)")
    expect(hud.locator("#target")).to_have_text("Zona sin cobertura")
    page.evaluate("window.dispatchEvent(new Event('aeon-edit'));once(604)")
    assert page.evaluate("test.reads") == count
    expect(page.locator("#tabCompass")).to_be_hidden()
    print("OK: return is opt-in and local to the visit, 6 synthetic act changes, foreign and unclear views")


def isolated(page):
    # This host explicitly refuses registration and capture, even if a page
    # asks directly. It still presents the same confirmation and fallback.
    expect(page.locator("#openOne")).to_be_visible()
    assert page.evaluate("""async()=>{
        try{await window.__TAURI__.core.invoke('hotkey',{enabled:false});return false;}
        catch(e){return String(e).includes('aislado');}
    }""")
    page.click("#compact")
    page.select_option("#zone", "mausoleum")
    page.click("#panelF9")
    page.click("#startPanel")
    expect(page.locator("#alert")).to_contain_text("desactivado en el perfil de ensayo")
    expect(page.locator("#panelF9")).to_have_text("Activar F9")
    page.click("#openOne")
    expect(page.locator("#oneConsent")).to_be_visible()
    expect(page.locator("#oneContext")).to_contain_text("Mausoleo")
    expect(page.locator("#oneConsent")).to_contain_text("portapapeles")
    page.click("#startOne")
    expect(page.locator("#alert")).to_contain_text("desactivado en el perfil de ensayo")
    expect(page.locator("#playHud")).to_have_attribute("aria-pressed", "false")
    expect(page.locator("#tabArrow")).to_be_hidden()
    assert page.evaluate("""async()=>{
        try{await window.__TAURI__.core.invoke('read_once',{ticket:1});return false;}
        catch(e){return String(e)==='disabled';}
    }""")
    print("OK: isolated WebView2 cannot arm F9 or acquire pixels")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        if len(sys.argv) == 12 and sys.argv[1] == "--dist":
            encoder, *images = [Path(arg).resolve(strict=True) for arg in sys.argv[2:]]
            browser = runtime.chromium.launch()
            ctx = browser.new_context()
            ctx.set_default_timeout(5000)
            replay(ctx, encoder, images)
            browser.close()
        elif len(sys.argv) == 2:
            executable = Path(sys.argv[1]).resolve(strict=True)
            with temporary_profile() as folder, desktop(runtime, folder, executable=executable, hidden=True) as (page, _):
                isolated(page)
        else:
            raise SystemExit("Pass one local-f9 binary, or --dist, encoder and nine design cases")
