"""Log evidence in the guide. Chromium with a simulated reader, or the real Windows reader on a fake log."""
import os
from pathlib import Path
import sys
from windows import ROOT, desktop, expect, sync_playwright, temporary_profile

BRIDGE = """
window.test={queue:[],history:['Hechicera',28,['G1_town','G1_7','G1_11','G2_1','G2_town','G2_8'],['G1_11','G1_town','G2_4_1','G2_town']]};
window.__TAURI__={core:{invoke:async command=>{
  if(['resume_log','hud_available','one_available','panel_size'].includes(command))return true;
  if(command==='log_history')return test.history;
  if(command==='poll_log')return test.queue.shift()||[false,null,[],[]];
  return false;
}}};
"""


def send(page, scene=None, areas=(), points=()):
    page.evaluate("row=>new Promise(done=>{test.queue.push(row);const t=setInterval(()=>{if(!test.queue.length){clearInterval(t);setTimeout(done,60)}},20)})",
                  [False, scene, list(areas), list(points)])


def exercise(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    # Past progress is offered for the visible profile and applied on request.
    box = page.locator("#recovered")
    expect(box).to_contain_text("de tu Hechicera de nivel 28 sin marcar en «Bruja»")
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.select_option("#profile", "1")
    expect(box).to_contain_text("«Duelista»")
    page.select_option("#profile", "0")
    # A choice made while the offer is open is respected.
    page.evaluate("setStatus('gate','skip')")
    page.click("#applyRecovered")
    expect(box).to_be_hidden()
    expect(page.locator("#total")).to_have_text("2 / 5")
    status = page.evaluate("profiles[0].status")
    for key in ["crow", "lute", "asinia", "count", "mission.kabala", "mission.letter", "mission.horn"]:
        assert status[key] == "done", key
    assert status["gate"] == "skip"
    for key in ["spirit", "beira", "candle", "mission.medallion", "mission.garukhan"]:
        assert key not in status, key
    assert page.evaluate("Object.keys(profiles[1].status).length") == 0
    # A live reward marks its own objective and says so.
    send(page, "Ruinas de la jungla", ["G3_3"])
    expect(page.locator("#title")).to_have_text("Ruinas de la jungla")
    expect(page.locator("#chapterRewards")).to_contain_text("0 / 6")
    send(page, None, [], ["G3_3"])
    expect(page.locator("#chapterRewards")).to_contain_text("1 / 6")
    expect(page.locator("#alert")).to_contain_text("Marcado por el registro en «Bruja»")
    # Sailing to a quiet Ngakanu is not getting there. The other version is, and
    # it proves the Excavation.
    known = "[current().visited.includes('ngakanu'),current().status['mission.excavation']||''].join()"
    send(page, "Ngakanu", ["G4_11_1a"])
    expect(page.locator("#title")).to_have_text("Ngakanu")
    assert page.evaluate(known) == "false,"
    expect(page.locator("#leftNotice")).to_be_hidden()
    send(page, "Ngakanu", ["G4_11_1b"])
    assert page.evaluate(known) == "true,done"
    # A reading without a new scene keeps the altars confirmed in this visit.
    send(page, "Villafrey", ["G1_12"])
    page.click("#confirmMission")
    page.click("#confirmMission")
    expect(page.locator("#itinerary")).to_contain_text("2/3")
    send(page)
    expect(page.locator("#itinerary")).to_contain_text("2/3")
    page.reload()
    expect(page.locator("#total")).to_have_text("2 / 5")
    expect(box).to_be_hidden()
    # Declining leaves the profile untouched.
    page.select_option("#profile", "1")
    expect(box).to_be_visible()
    page.click("#skipRecovered")
    expect(box).to_be_hidden()
    expect(page.locator("#total")).to_have_text("0 / 5")
    # Never announce as done what another window kept from being saved.
    page.evaluate("localStorage.setItem(storageKey, storedProgress + ' ')")
    send(page, None, [], ["G1_11"])
    expect(page.locator("#alert")).to_contain_text("ha cambiado en otra ventana")
    assert not errors, errors
    print("OK: recovered and live log evidence, altars, second profile and refusal")


def outdated(page):
    """What an earlier version took from the log by mistake goes with the first whole reading."""
    page.add_init_script(BRIDGE)
    page.add_init_script("test.history=['Exploradora',51,['G1_1','G1_town','G4_town','G4_11_1a','G4_10'],[],[],7,true]")
    page.goto((ROOT / "dist/index.html").as_uri())
    page.evaluate("""()=>{
        const log='el registro',marks={'mission.black':log,'mission.excavation':log,'mission.eye':''};
        Object.assign(current(),{hero:7,whole:true,visited:['bank','town','kingsmarch','ngakanu']});
        for(const [id,proof] of Object.entries(marks)){current().status[id]='done';if(proof)current().proof[id]=proof;}
        save();
    }""")
    page.reload()
    page.wait_for_function("current().visited.includes('excavation')")
    kept = "['mission.black','mission.excavation','mission.eye','mission.arastas'].map(id=>current().status[id]||'')"
    assert page.evaluate(kept) == ["done", "", "done", "done"]
    assert page.evaluate("current().visited") == ["bank", "town", "kingsmarch", "excavation"]
    page.reload()
    assert page.evaluate(kept) == ["done", "", "done", "done"]
    print("OK: a mark the whole log does not prove is taken back")


def native(runtime, folder, executable):
    log = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    log.parent.mkdir(parents=True)

    def write(*lines):
        with log.open("a", encoding="utf-8") as file:
            file.writelines("2026/12/24 10:00:00 1 a [INFO Client 7] " + line + "\n" for line in lines)

    def area(code, name):
        write(f'Generating level 9 area "{code}" with seed 3', "[SCENE] Set Source [(null)]", f"[SCENE] Set Source [{name}]")

    points = ": Has recibido 2 puntos de habilidad pasiva de set de armas."
    write("Connected to x.login.pathofexile2.com in 9ms.")
    area("G1_11", "Terrenos de caza")
    write(points, ": Prueba (Bruja) es ahora nivel 12")
    with desktop(runtime, folder, hidden=True, executable=executable) as (page, _):
        page.click("#autoZone")
        expect(page.locator("#title")).to_have_text("Terrenos de caza")
        # What the log proves of the character that is playing is marked at once.
        expect(page.locator("#recovered")).to_contain_text("4 pasos marcados en «Bruja». Los demuestra el registro de tu Bruja de nivel 12")
        expect(page.locator("#total")).to_have_text("1 / 5")
        page.get_by_role("button", name="Deshacer").click()
        expect(page.locator("#total")).to_have_text("0 / 5")
        page.get_by_role("button", name="Marcar", exact=True).click()
        expect(page.locator("#total")).to_have_text("1 / 5")
        area("G1_12", "Villafrey")
        expect(page.locator("#title")).to_have_text("Villafrey")
        page.click("#confirmMission")
        page.click("#confirmMission")
        expect(page.locator("#itinerary")).to_contain_text("2/3")
        write("[SCENE] Set Source [Acto 1]", "[SCENE] Set Source [(null)]", "[SCENE] Set Source [Villafrey]",
              "#alguien: : Has recibido 2 puntos de habilidad pasiva de set de armas.")
        page.wait_for_timeout(1500)
        expect(page.locator("#title")).to_have_text("Villafrey")
        expect(page.locator("#itinerary")).to_contain_text("2/3")
        expect(page.locator("#total")).to_have_text("1 / 5")
        area("G1_13_1", "Tierras de cultivo de Ogham")
        write(points)
        expect(page.locator("#total")).to_have_text("2 / 5")
        expect(page.locator("#alert")).to_contain_text("Marcado por el registro")
        # The level follows the log while playing.
        write(": Prueba (Bruja) es ahora nivel 13")
        page.wait_for_timeout(2500)
        assert page.evaluate("current().level") == 13
    with desktop(runtime, folder, hidden=True, executable=executable) as (page, _):
        expect(page.locator("#title")).to_have_text("Tierras de cultivo de Ogham")
        expect(page.locator("#total")).to_have_text("2 / 5")
        expect(page.locator("#recovered")).to_be_hidden()
    print("OK: real Windows reader, offer, world map, live reward and restart on a fake log")


if __name__ == "__main__":
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT.parent / "atlas/browsers"))
    with sync_playwright() as runtime:
        if len(sys.argv) > 1:
            with temporary_profile() as folder:
                native(runtime, folder, Path(sys.argv[1]).resolve(strict=True))
            sys.exit()
        browser = runtime.chromium.launch()
        for width in (1035, 340):
            context = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            page = context.new_page()
            page.set_default_timeout(5000)
            exercise(page)
            context.close()
        context = browser.new_context()
        page = context.new_page()
        page.set_default_timeout(5000)
        outdated(page)
        context.close()
        browser.close()
