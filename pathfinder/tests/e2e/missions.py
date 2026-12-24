"""The list of missions read with the same F9. Simulated reader, no game and no pixels."""
from f9 import BRIDGE
from windows import ROOT, expect, sync_playwright


def exercise(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.evaluate("scene(null,'Freythorn')")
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
    page.click("#panelF9")
    expect(page.locator("#oneConsent")).to_contain_text("lista de misiones")
    page.click("#startPanel")
    dial, alert, plan = page.locator("#panel-dial"), page.locator("#alert"), page.locator("#itinerary")
    status = "id=>current().status[id]||null"

    # Nothing new on the list, then a list that cannot be read. The arrow stays.
    page.evaluate("()=>{test.missions=['Altares siniestros'];once(1)}")
    expect(dial).to_have_attribute("aria-label", "↑")
    page.evaluate("()=>{test.unread=true;test.missions=['Altares siniestros','Derrota al Rey de las nieblas'];once(2)}")
    expect(page.locator("#panel-elapsed")).to_have_text("F9 ×2")
    expect(dial).to_have_attribute("aria-label", "↑")
    assert page.evaluate(status, "altars") is None
    expect(plan).to_contain_text("0/3")

    # The task after the altars proves them. The same press still gives an arrow.
    page.evaluate("()=>{test.unread=false;tabCompass.setReturn(false);once(3)}")
    expect(alert).to_contain_text("Marcado por la lista de misiones")
    expect(alert).to_contain_text("Tres altares")
    assert page.evaluate(status, "altars") == "done"
    assert page.evaluate(status, "mission.king") is None
    expect(dial).to_have_attribute("aria-label", "↑")
    expect(plan).not_to_contain_text("0/3")
    assert page.evaluate("test.asked.ticket===3&&test.asked.phrases.length===Quests.phrases.length")
    assert page.evaluate("test.reads") == 3

    # The player's correction stands until the list shows something else.
    page.evaluate("()=>{test.missions=['Altares siniestros','Habla con Finn'];setStatus('altars','skip');once(4)}")
    expect(alert).to_contain_text("Rey")
    assert page.evaluate(status, "altars") == "skip"
    assert page.evaluate(status, "mission.king") == "done"
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        for width in (1035, 340):
            page = browser.new_page(viewport={"width": width, "height": 760})
            page.set_default_timeout(5000)
            exercise(page)
            page.close()
        browser.close()
    print("OK: missions list settles steps, keeps the arrow, survives a failed reading and respects corrections")
