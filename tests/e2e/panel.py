"""F9 in the interactive dashboard. Synthetic geometry, no Windows shortcuts or pixels."""
from f9 import BRIDGE
from windows import ROOT, expect, sync_playwright


def exercise(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.evaluate("scene(null,'The Halani Gates')")
    expect(page.locator("#panel-target")).to_contain_text("Jamanra")
    dial = page.locator("#panel-dial")
    button = page.locator("#panelF9")
    forecast = page.locator("#panel-forecast")
    cases = (ROOT / "tests/e2e/junction_case.js").read_text(encoding="utf-8-sig")
    page.evaluate("""() => {
    """ + cases + """
        const {mask,width,height}=junctionCase({entry:false,left:false}),words=[width,height];
        for(let i=0;i<mask.length;){
          const first=i;
          while(i<mask.length&&mask[first]===mask[i]&&i-first<65535)i++;
          words.push(i-first,mask[first]);
        }
        test.data=btoa(String.fromCharCode(...new Uint8Array(new Uint16Array(words).buffer)));
    }""")
    page.evaluate("document.getElementById('companion').scrollIntoView()")
    expect(page.locator("#openOne")).not_to_be_in_viewport()
    expect(button).to_be_in_viewport()
    button.click()
    page.click("#cancelOne")
    page.evaluate("once(0)")
    assert page.evaluate("test.reads===0&&test.opened===0")
    page.evaluate("test.unavailable=true")
    button.click()
    page.click("#startPanel")
    expect(page.locator("#alert")).to_be_in_viewport()
    expect(page.locator("#alert")).to_contain_text("F9 no disponible")
    page.evaluate("test.unavailable=false")
    button.click()
    page.click("#startPanel")
    expect(button).to_have_text("Parar F9")
    expect(page.locator("#panel-elapsed")).to_have_text("F9 ×0")
    assert page.evaluate("test.reads===0&&test.opened===1&&test.last.density==='panel'")
    assert len(page.context.pages) == 1
    storage = page.evaluate("JSON.stringify(localStorage)")

    for n, width in enumerate([1035, 400, 320, 1035], 1):
        if n in (2, 4):
            page.click("#compact")
        page.set_viewport_size({"width": width, "height": 580})
        assert page.evaluate("test.reads") == n - 1
        page.evaluate("id=>once(id)", n)
        expect(page.locator("#panel-elapsed")).to_have_text("F9 ×" + str(n))
        expect(dial).to_have_attribute("aria-label", "↑")
        expect(page.locator("#panel-bends")).to_have_text("↗ · →")
        expect(forecast).to_be_in_viewport()
        expect(button).to_be_in_viewport()
        expect(page.locator("#tabArrow")).to_be_hidden()
        assert page.evaluate("test.buffer.every(n=>n===0)&&test.opened===1")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("JSON.stringify(localStorage)") == storage
    page.evaluate("()=>{window.now=Date.now;Date.now=()=>now()+31000}")
    expect(dial).to_have_attribute("aria-label", "Sin rumbo")
    expect(forecast).to_be_hidden()
    page.evaluate("()=>{Date.now=window.now;test.failure='panel';once(5)}")
    expect(page.locator("#panel-target")).to_have_text("Aparta AEON del mapa")
    expect(forecast).to_be_hidden()
    page.evaluate("()=>{test.failure='';once(6)}")
    expect(forecast).to_be_visible()
    page.evaluate("scene(null,'Mawdun Mine')")
    expect(forecast).to_be_hidden()
    expect(dial).to_have_attribute("aria-label", "Sin rumbo")
    page.evaluate("()=>{test.delayed=true;once(7)}")
    page.wait_for_function("typeof test.finish==='function'")
    button.click()
    expect(button).to_have_text("Activar F9")
    page.evaluate("()=>{test.finish();once(8)}")
    page.wait_for_function("test.buffer.every(n=>n===0)")
    expect(forecast).to_be_hidden()
    assert page.evaluate("test.reads===7 && !test.last.active && test.last.density==='panel'")
    page.click("#compact")
    page.set_viewport_size({"width": 400, "height": 580})
    button.click()
    page.click("#startPanel")
    expect(button).to_have_text("Parar F9")
    page.evaluate("()=>{test.delayed=false;once(9)}")
    expect(forecast).to_be_visible()
    page.click("#options")
    page.evaluate("once(10)")
    expect(button).to_have_text("Activar F9")
    assert page.evaluate("test.reads===8 && test.opened===2 && !test.last.active")
    expect(page.locator("#oneSummary")).to_have_text("F9 · 6 de 8 con flecha")
    expect(page.locator("#oneTurns")).to_have_text("Con giro posterior · 6 / Con dos o más · 6")
    expect(page.locator("#oneEvidence")).to_contain_text("Patrón usado para elegir")
    page.evaluate("document.getElementById('oneReset').click()")
    expect(page.locator("#oneTurns")).to_have_text("")
    expect(page.locator("#oneEvidence")).to_have_text("")
    assert not errors, errors
    print("OK: Halani panel, three widths, explicit start, turns, expiry, occlusion, scene and stop")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page(viewport={"width": 1035, "height": 680})
        page.set_default_timeout(4000)
        exercise(page)
        browser.close()
