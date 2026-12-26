"""v6 isolated: Chromium bridge, or the real passive Windows views on a fake log."""
from pathlib import Path
import sys
from f9 import BRIDGE
from windows import ROOT, desktop, temporary_profile, expect, sync_playwright


def synthetic(runtime):
    browser = runtime.chromium.launch()
    page = browser.new_page(viewport={"width": 400, "height": 580})
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.click("#compact")
    page.select_option("#zone", "frey")
    expect(page.locator("#panel-target")).to_contain_text("altares")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    page.click("#confirmMission")
    expect(page.locator("#panel-target")).to_contain_text("1/3")
    page.click("#confirmMission")
    expect(page.locator("#panel-target")).to_contain_text("2/3")
    page.evaluate("scene('frey')")
    expect(page.locator("#panel-target")).to_contain_text("0/3")
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.evaluate("once(0)")
    assert page.evaluate("test.reads===0")
    page.click("#openOne")
    page.click("#startOne")
    cases = (ROOT / "tests/e2e/junction_case.js").read_text(encoding="utf-8-sig")
    page.evaluate("""() => {
    """ + cases + """
        const {mask,width,height}=junctionCase({entry:false}),words=[width,height];
        for(let i=0;i<mask.length;){
          const first=i;
          while(i<mask.length&&mask[first]===mask[i]&&i-first<65535)i++;
          words.push(i-first,mask[first]);
        }
        test.data=btoa(String.fromCharCode(...new Uint8Array(new Uint16Array(words).buffer)));
        once(1);
    }""")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "↑")
    at = page.get_attribute("#tabCompass", "data-at")
    page.evaluate("()=>{window.dispatchEvent(new Event('aeon-edit'));once(2)}")
    for _ in range(2):
        page.click("#compact")
        expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "↑")
        expect(page.locator("#panel-target")).to_contain_text("Sigue el borde azul")
        assert page.get_attribute("#tabCompass", "data-at") == at
        assert page.evaluate("test.reads===1&&test.buffer.every(n=>n===0)")
    page.evaluate("()=>{window.now=Date.now;Date.now=()=>now()+31000}")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    expect(page.locator("#tabArrow")).to_be_hidden()
    page.evaluate("Date.now=window.now")
    page.click("#openOne")
    page.click("#startOne")
    page.evaluate("()=>{test.delayed=true;once(3)}")
    page.wait_for_function("typeof test.finish==='function'")
    page.evaluate("()=>{window.dispatchEvent(new Event('aeon-edit'));test.finish();once(4)}")
    page.wait_for_function("test.buffer.every(n=>n===0)")
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    assert page.evaluate("test.reads===2")
    expect(page.locator("#oneSummary")).to_have_text("F9 · 1 de 2 con flecha")
    expect(page.locator("#oneCounts")).to_contain_text("Cambio de vista o nueva lectura · 1")
    page.click("#oneSummary")
    page.click("#oneReset")
    expect(page.locator("#oneReport")).to_be_hidden()
    for _ in range(3):
        page.click("#confirmMission")
    expect(page.locator("#panel-target")).to_contain_text("Rey")
    page.click("#confirmMission")
    expect(page.locator("#panel-target")).to_contain_text("+30")
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.click("#confirmMission")
    expect(page.locator("#total")).to_have_text("1 / 5")
    expect(page.locator("#panel-target")).to_contain_text("Vuelve a Terrenos de caza")
    page.select_option("#zone", "asala")
    page.click("#confirmMission")
    page.select_option("#zone", "expanse")
    expect(page.locator("#itinerary .schemeCaption b")).to_have_text("1 / 4")
    expect(page.locator("#panel-target")).to_contain_text("Doryani")
    page.select_option("#profile", label="Duelista")
    page.select_option("#zone", "expanse")
    expect(page.locator("#itinerary .schemeCaption b")).to_have_text("0 / 4")
    page.reload()
    page.select_option("#profile", label="Bruja")
    page.select_option("#zone", "expanse")
    expect(page.locator("#itinerary .schemeCaption b")).to_have_text("1 / 4")
    page.evaluate("scene(null,'No such scene')")
    expect(page.locator("#itinerary")).to_be_hidden()
    expect(page.locator("#missionControls")).to_be_hidden()
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "Sin rumbo")
    assert not errors, errors
    # All real names via the common scene dispatcher. No map input or profile writes
    # should be necessary to render the next task and graph.
    page.click("#compact")
    for width in [320, 400, 1100]:
        page.set_viewport_size({"width": width, "height": 640})
        problems = page.evaluate("""() => {
            const issues=[];
            for(const plan of Mission.plans.values()){
                scene(Campaign.resolve(plan.en),plan.en);
                const labels=[...document.querySelectorAll('#itinerary svg text')];
                const expected=plan.id==='frey'?6:plan.stages.flat().length;
                if($('zone').value!==plan.id||$('itinerary').hidden||labels.length!==expected||
                   !$('panel-target').textContent||$('panel-dial').getAttribute('aria-label')!=='Sin rumbo'||
                   document.documentElement.scrollWidth>innerWidth)issues.push([plan.id,'layout']);
                const graph=$('itinerary').querySelector('svg').getBoundingClientRect();
                for(const label of labels){
                    const b=label.getBoundingClientRect();
                    if(b.left<graph.left-1||b.right>graph.right+1||b.top<graph.top-1||b.bottom>graph.bottom+1)
                        issues.push([plan.id,label.textContent]);
                }
            }
            return issues;
        }""")
        assert not problems, (width, problems[:12])
    assert not errors, errors
    print("OK: 125 schemes at three widths, no extra reads, expiry, cancellation and profile separation")
    browser.close()


def native(runtime, folder, executable):
    from hud import offscreen_hit_test
    log = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    log.parent.mkdir(parents=True)
    log.write_text("[SCENE] Set Source [Freythorn]\n", encoding="utf-8")
    errors = []
    with desktop(runtime, folder, hidden=True, executable=executable) as (page, pid):
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.click("#autoZone")
        expect(page.locator("#title")).to_have_text("Villafrey")
        # The compass alone is only for the editions that see the map.
        expect(page.locator("#openPlan")).to_be_visible()
        assert page.locator("#playHud").is_visible() == page.evaluate("!!tabCompass")
        page.click("#compact")
        page.select_option("#profile", label="Duelista")
        expect(page.locator("#title")).to_have_text("Villafrey")
        expect(page.locator("#stop")).to_be_enabled()
        page.select_option("#profile", label="Bruja")
        for size in ["micro", "compact", "normal"]:
            page.select_option("#hudDensity", size)
            with page.context.expect_page(timeout=8000) as popup:
                page.click("#openPlan")
            hud = popup.value
            hud.on("pageerror", lambda exc: errors.append(str(exc)))
            expect(hud.locator("body")).to_have_attribute("data-density", size)
            expect(hud.locator("#target")).to_contain_text("altares")
            expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
            if size == "micro":
                expect(hud.locator("#hudPlan")).to_be_hidden()
            else:
                expect(hud.locator("#hudPlan svg")).to_be_visible()
                expect(hud.locator("#hudPlan")).to_contain_text("+30")
            offscreen_hit_test(pid)
            for name in ["Mawdun Quarry", "Jungle Ruins", "Eye of Hinekora",
                         "The Cisterns", "Corrupted Expanse", "Other", "Freythorn"]:
                with log.open("a", encoding="utf-8") as file:
                    file.write(f"[SCENE] Set Source [{name}]\n")
                label = page.evaluate("name=>Navigation.identify(Mission.cards,name)?.name||'Zona sin identificar'", name)
                expect(hud.locator("#zone")).to_have_text(label)
                expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
                if size != "micro" and name != "Other":
                    expect(hud.locator("#hudPlan svg")).to_be_visible()
                else:
                    expect(hud.locator("#hudPlan")).to_be_hidden()
                assert hud.evaluate("document.getElementById('card').getBoundingClientRect().bottom<=innerHeight+1"), (size, name)
            page.click("#playHud")
            expect(page.locator("#playHud")).to_have_attribute("aria-pressed", "false")
        assert not errors, errors
    print("OK: real Windows HUD, three densities, fake log I-VI, unknown scene, no activation")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        if len(sys.argv) > 1:
            with temporary_profile() as folder:
                native(runtime, folder, Path(sys.argv[1]).resolve(strict=True))
        else:
            synthetic(runtime)
