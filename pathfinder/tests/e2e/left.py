"""«¿Qué me dejo atrás?» in the guide. Chromium with a simulated reader, and the web
version with an invented Client.txt. Needs dist/ (--native) and site/."""
import json
import os
from pathlib import Path
import tempfile
from windows import ROOT, expect, sync_playwright

ACT1 = "G1_1 G1_town G1_2 G1_4 G1_5 G1_6 G1_7 G1_8 G1_9 G1_11".split()
WITCH = ["Bruja", 14, ACT1, ["G1_11"], [], "aaaaaaaaaaaaaaaa"]
BRIDGE = """
window.test={queue:[],history:JSON.parse(sessionStorage.history||'null')||%s};
window.__TAURI__={core:{invoke:async command=>{
  if(['resume_log','hud_available','one_available','panel_size'].includes(command))return true;
  if(command==='log_history')return test.history;
  if(command==='poll_log')return test.queue.shift()||[false,null,[],[],[]];
  return false;
}}};
""" % json.dumps(WITCH)


def send(page, scene=None, areas=(), points=(), feats=(), login=False, grown=False):
    page.evaluate("row=>new Promise(done=>{test.queue.push(row);const t=setInterval(()=>{if(!test.queue.length){clearInterval(t);setTimeout(done,60)}},20)})",
                  [False, scene, list(areas), list(points), list(feats), login, grown])


def reopen(page, history):
    page.evaluate("h=>sessionStorage.history=JSON.stringify(h)", history)
    page.reload()


def exercise(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    offer, stops, notice = page.locator("#recovered"), page.locator("#leftStops summary"), page.locator("#leftNotice")
    # The web calls the small panel over the game «Companion», and the application says so too.
    expect(page.locator("#compact")).to_have_text("Compactar (Companion)")
    expect(page.locator("#como")).to_be_hidden()

    # What the log proves is marked without asking. One button undoes it, and
    # then AEON only offers it.
    expect(offer).to_contain_text("Los demuestra el registro de tu Bruja de nivel 14")
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    page.get_by_role("button", name="Deshacer").click()
    expect(page.locator("#leftCount")).to_contain_text("0 de ")
    assert page.evaluate("Object.keys(current().status).length===0&&!current().hero")
    page.reload()
    expect(offer).to_contain_text("tu Bruja de nivel 14 sin marcar en «Bruja»")
    expect(page.locator("#leftCount")).to_contain_text("0 de ")
    page.get_by_role("button", name="Marcar", exact=True).click()
    expect(offer).to_be_hidden()
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    send(page, "Terrenos de caza", ["G1_11"])
    expect(stops.first).to_contain_text("Villafrey")
    expect(page.locator("#leftStops > li").first).to_contain_text("Se entra desde donde estás")

    # Selling in town says nothing. Moving on without the detour does, once.
    send(page, "Campamento de Sierraclara", ["G1_town"])
    expect(notice).to_be_hidden()
    send(page, "Tierras de cultivo de Ogham", ["G1_13_1"])
    expect(notice).to_contain_text("+30 de espíritu en Villafrey")
    assert "cuervo" not in notice.inner_text().lower()
    send(page, "Pueblo de Ogham", ["G1_13_2"])
    expect(notice).not_to_contain_text("Villafrey")
    # Una's lute is one door back. The spirit is the best trip after it.
    expect(stops.nth(0)).to_contain_text("Tierras de cultivo de Ogham")
    expect(stops.nth(1)).to_contain_text("Villafrey")
    expect(page.locator("#leftStops > li").nth(1)).to_contain_text("Viaja a Terrenos de caza y entra desde allí")

    # Both ways of settling a reward say where the mark comes from.
    send(page, None, [], [], ["FRGemSkull1@G1_12"])
    expect(page.locator("#leftCount")).to_contain_text("2 de ")
    # The ring of the passive tree settles at a glance what the log cannot prove.
    check = page.locator("#leftCheck > summary")
    expect(check).to_have_text("Confirmar 1 de un vistazo")
    check.click()
    ring = page.locator("#leftRing")
    assert ring.locator("button").count() >= 16
    expect(ring.get_by_label("Villafrey")).to_have_attribute("aria-pressed", "true")
    ring.get_by_label("Sierraclara").click()
    expect(page.locator("#leftCount")).to_contain_text("3 de ")
    expect(check).to_have_text("Todo confirmado")
    ring.get_by_label("Sierraclara").click()
    expect(page.locator("#leftCount")).to_contain_text("2 de ")
    page.locator("#leftStops > li").filter(has_text="Sierraclara").locator("summary").click()
    page.locator("#leftStops > li").filter(has_text="Sierraclara").get_by_role("button", name="Ya la tengo").click()
    page.locator("#leftDone summary").click()
    done = page.locator("#leftDone li")
    expect(done.filter(has_text="espíritu")).to_contain_text("Lo dice el registro")
    expect(done.filter(has_text="hielo")).to_contain_text("Lo marcaste tú")
    # The game draws a question mark on what is missing. With none of them, one press settles all.
    everything = page.locator("#leftAll")
    expect(everything).to_be_hidden()
    # A zone never entered leaves no doubt. The skull was taken in this one.
    page.evaluate("enter('frey')")
    for name in ("Villafrey", "Sierraclara"):
        ring.get_by_label(name).click()
    expect(check).to_have_text("Confirmar 2 de un vistazo")
    expect(everything).to_have_text("Tengo las 2")
    everything.click()
    expect(check).to_have_text("Todo confirmado")
    expect(everything).to_be_hidden()
    expect(page.locator("#leftCount")).to_contain_text("3 de ")

    # Opened again, the character is recognised and nothing is asked.
    later = WITCH[:1] + [16, ACT1 + ["G1_13_1", "G1_13_2", "G1_14"], ["G1_11", "G1_13_1"], []] + WITCH[5:]
    reopen(page, later)
    expect(page.locator("#alert")).to_contain_text("del registro en «Bruja»")
    expect(offer).to_be_hidden()
    expect(page.locator("#leftCount")).to_contain_text("4 de ")
    assert page.evaluate("current().level===16&&current().status.executioner==='done'")

    # A level gained while playing reaches the panel without entering again. The
    # one of somebody else does not.
    for level, who, shown in ((17, later[5], 17), (40, "cccccccccccccccc", 17)):
        page.evaluate("h=>{test.history=h}", later[:1] + [level] + later[2:5] + [who])
        send(page, grown=True)
        page.wait_for_timeout(900)
        assert page.evaluate("current().level") == shown
    # A log without a single level-up says what to do, and marks nothing.
    before = page.evaluate("JSON.stringify(profiles)")
    page.evaluate("()=>{test.history=null}")
    send(page, None, ["G2_1"], login=True)
    expect(page.locator("#alert")).to_contain_text("aún no dice qué personaje llevas. Sube un nivel y gasta el punto")
    assert page.evaluate("JSON.stringify(profiles)") == before

    # Another character gets a profile of its own, and coming back finds the first.
    chosen = page.locator("#profile option:checked")
    duelist = ["Duelista", 3, ["G1_1", "G1_town", "G1_2"], [], [], "bbbbbbbbbbbbbbbb"]
    reopen(page, duelist)
    expect(offer).to_contain_text("1 paso marcado en «Duelista». Lo demuestra el registro de tu Duelista de nivel 3")
    expect(chosen).to_have_text("Duelista")
    expect(page.locator("#leftCount")).to_contain_text("0 de ")
    page.get_by_role("button", name="Vale").click()
    expect(offer).to_be_hidden()
    # A third one, without a blank profile left for it.
    reopen(page, ["Duelista", 2, ["G1_1", "G1_town"], [], [], "dddddddddddddddd"])
    expect(chosen).to_have_text("Duelista 2")
    page.get_by_role("button", name="Deshacer").click()
    expect(chosen).to_have_text("Duelista")
    assert page.evaluate("profiles.length") == 2

    # The same without closing AEON: entering with the first one is noticed.
    page.evaluate("h=>{test.history=h}", later)
    send(page, "Campamento de Sierraclara", ["G1_town"], login=True)
    expect(chosen).to_have_text("Bruja")
    expect(page.locator("#leftCount")).to_contain_text("4 de ")
    # Two of them were last seen here. Nothing is marked until one levels up.
    page.evaluate("h=>{test.history=h}", later + [False])
    send(page, "Vastiri", ["G2_1"], login=True)
    expect(page.locator("#alert")).to_contain_text("No se sabe con qué personaje has entrado")
    send(page, None, [], ["G1_13_1"])
    assert page.evaluate("profiles.every(p=>!p.status.count&&!p.visited.includes('caravan'))")
    page.evaluate("h=>{test.history=h}", duelist[:1] + [4, duelist[2] + ["G2_1"]] + duelist[3:] + [True])
    send(page, grown=True)
    expect(chosen).to_have_text("Duelista")
    assert page.evaluate("profiles.map(p=>p.status.count||'')") == ["", "done"]
    reopen(page, later)
    expect(chosen).to_have_text("Bruja")
    expect(page.locator("#leftCount")).to_contain_text("4 de ")

    # Over the game only one line is left, and it opens the panel.
    line = page.locator("#leftLine")
    page.click("#compact")
    expect(line).to_be_hidden()
    expect(page.locator("#leftEmpty")).to_contain_text("Nada pendiente hasta aquí")
    # What the log cannot know is asked, and two buttons settle it.
    ask = page.locator("#leftAsk")
    expect(ask).to_be_hidden()
    page.evaluate("setStatus('beira','unknown')")
    expect(line).to_be_hidden()
    expect(ask).to_contain_text("¿La tienes ya? +10 % de resistencia al hielo · Sierraclara")
    ask.get_by_role("button", name="Sí").click()
    expect(ask).to_be_hidden()
    expect(line).to_be_hidden()
    assert page.evaluate("current().status.beira") == "done"
    page.evaluate("setStatus('beira','unknown')")
    ask.get_by_role("button", name="No").click()
    expect(ask).to_be_hidden()
    expect(line).to_have_text("Te dejas 1 · Sierraclara: +10 % de resistencia al hielo")
    # Two short lines at most, whatever the reward is called.
    assert line.bounding_box()["height"] < 70, line.bounding_box()
    line.click()
    expect(page.locator("#left")).to_be_visible()

    # In the third act the first one is out of the way. It was the first thing the
    # player saw in a real game, and the log cannot tell that it was taken.
    third = ["G2_1", "G2_town", "G2_6", "G2_9_2", "G2_12", "G3_1", "G3_town", "G3_3", "G3_4", "G3_6_1", "G3_2_2", "G3_9", "G3_11"]
    reopen(page, ["Bruja", 40, later[2] + ["G1_2", "G1_12", "G1_15"] + third, ["G1_11", "G1_town", "G3_3"], ["FRGemSkull1@G1_12"], WITCH[5]])
    page.evaluate("setStatus('beira','unknown')")
    send(page, "Apex of Filth", ["G3_11"])
    expect(page.locator("#title")).to_have_text("Ápice de la inmundicia")
    other = page.locator("#leftOther")
    assert all("Acto III" in stop for stop in page.locator("#leftStops h4").all_inner_texts())
    expect(other.locator(":scope > summary")).to_contain_text("En otros actos · ")
    expect(other.locator("h4").filter(has_text="Sierraclara")).to_be_hidden()
    other.locator(":scope > summary").click()
    expect(other.locator("h4").filter(has_text="Sierraclara")).to_be_visible()
    page.click("#compact")
    for text in (line.inner_text(), ask.inner_text()):
        assert "Sierraclara" not in text, text
    page.click("#compact")

    # A damaged profile loses the damage, not the progress.
    page.evaluate("()=>{const d=JSON.parse(localStorage.getItem(storageKey));d.profiles[0].visited=['frey','x',7];d.profiles[0].proof='no';localStorage.setItem(storageKey,JSON.stringify(d))}")
    reopen(page, ["Bruja", 16, [], [], [], WITCH[5]])
    expect(page.locator("#leftCount")).to_contain_text("4 de ")
    assert page.evaluate("JSON.stringify([profiles[0].visited,profiles[0].proof])") == '[["frey"],{}]'
    assert not errors, errors
    print("OK: marked without asking, undone, told on moving on, three characters, a doubt and compact line")


def newcomer(page):
    """Somebody who starts with AEON open is known from the first level-up, without entering again."""
    page.add_init_script(BRIDGE)
    page.add_init_script("test.history=null")
    page.goto((ROOT / "dist/index.html").as_uri())
    offer, known = page.locator("#recovered"), "[current().hero||'',current().level||''].join()"
    send(page, "La orilla del río", ["G1_1"])
    expect(page.locator("#title")).to_have_text("La orilla del río")
    expect(offer).to_be_hidden()
    assert page.evaluate(known) == ","
    page.evaluate("()=>{test.history=['Monje',2,['G1_1'],[],[],'eeeeeeeeeeeeeeee',true]}")
    send(page, grown=True)
    expect(offer).to_contain_text("tu Monje de nivel 2")
    assert page.evaluate(known) == "eeeeeeeeeeeeeeee,2"
    # Whoever says that it is not that one is not asked at every level.
    page.get_by_role("button", name="Deshacer").click()
    page.get_by_role("button", name="Ahora no").click()
    expect(offer).to_be_hidden()
    send(page, grown=True)
    page.wait_for_timeout(900)
    expect(offer).to_be_hidden()
    assert page.evaluate(known) == ","
    print("OK: a character born with AEON open is known from its first level-up")


def web(page, folder):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    log = Path(folder) / "Client.txt"

    def write(name, kind, level, areas, books=()):
        lines = ["[INFO Client 7] Connected to x.login.pathofexile2.com in 9ms."]
        for code in areas:
            lines += [f'[DEBUG Client 7] Generating level 9 area "{code}" with seed 3', "[INFO Client 7] [SCENE] Set Source [(null)]"]
            if code in books:
                lines.append("[INFO Client 7] : Has recibido 2 puntos de habilidad pasiva de set de armas.")
        lines += ["[INFO Client 7] [SCENE] Set Source [Mansión de Ogham]", f"[INFO Client 7] : {name} ({kind}) es ahora nivel {level}",
                  "[INFO Client 7] #otro: Achivement stored: FRGemSkull1"]
        with log.open("a", encoding="utf-8", newline="") as file:
            file.writelines("2026/12/24 10:00:00 1 a " + line + "\r\n" for line in lines)

    act1 = ACT1 + ["G1_13_1", "G1_13_2", "G1_14", "G1_15"]
    write("Primera", "Duelista", 5, ACT1[:4])
    write("Segunda", "Bruja", 16, act1, ["G1_11"])
    page.goto((ROOT / "site/index.html").as_uri())
    # Folded, but one press away: how it works and the program that sits over the game.
    guide = page.locator("#como details")
    expect(guide).not_to_have_attribute("open", "")
    page.get_by_role("link", name="Companion para Windows").click()
    expect(guide).to_have_attribute("open", "")
    expect(page.get_by_role("heading", name="Companion, mientras juegas")).to_be_in_viewport()
    expect(page.locator("#compact")).to_have_text("Compactar")
    page.click("#compact")
    expect(guide).to_be_hidden()
    page.click("#compact")
    # The game leaves another log beside it. The wrong one is told in sight.
    other = log.with_name("LatestClient.txt")
    other.write_text("hola\n", encoding="utf-8")
    with page.expect_file_chooser() as chosen:
        page.click("#heroFile")
    chosen.value.set_files(other)
    expect(page.locator("#alert")).to_contain_text("Has elegido «LatestClient.txt». Hace falta Client.txt")
    expect(page.locator("#alert")).to_be_in_viewport()
    expect(page.locator("#leftFile")).to_be_visible()
    with page.expect_file_chooser() as chosen:
        page.click("#leftFile")
    chosen.value.set_files(log)
    expect(page.locator("#recovered")).to_contain_text("Los demuestra el registro de tu Bruja de nivel 16")
    expect(page.locator("#runs option")).to_have_text(["Bruja · nivel 16", "Duelista · nivel 5"])
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    page.locator("#leftStops summary").first.wait_for()
    names = page.locator("#leftStops summary h4").all_inner_texts()
    assert any("Villafrey" in n for n in names) and any("Mansión de Ogham" in n for n in names), names
    # The book of Una left no line in a log which starts with the character.
    expect(page.locator("#leftStops > li").filter(has_text="Tierras de cultivo")).to_contain_text("El registro no tiene su aviso")
    assert page.locator("#leftStops a").first.get_attribute("href").startswith("https://poe2db.tw/")
    assert "Segunda" not in page.evaluate("localStorage.getItem(storageKey)")
    page.select_option("#runs", "1")
    expect(page.locator("#recovered")).to_contain_text("en «Duelista». Lo demuestra el registro de tu Duelista de nivel 5")
    page.click("#applyRecovered")
    # Read again after playing: nothing to answer.
    write("Segunda", "Bruja", 17, ["G2_1"], [])
    page.set_input_files("#file", log)
    expect(page.locator("#alert")).to_contain_text("del registro en «Bruja»")
    expect(page.locator("#recovered")).to_be_hidden()
    assert page.evaluate("current().status.count==='done'&&current().level===17")
    # And again without having played: it says so.
    page.set_input_files("#file", log)
    expect(page.locator("#alert")).to_have_text("Registro leído. Nada nuevo que marcar en «Bruja».")
    expect(page.locator("#alert")).to_be_in_viewport()
    # The answer is kept. Nothing is asked again until some page reads more.
    expect(page.locator("#leftRead")).to_contain_text("Registro leído el")
    assert "Segunda" not in page.evaluate("JSON.stringify(localStorage)")
    page.reload()
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    expect(page.locator("#recovered")).to_be_hidden()
    elsewhere = "text=>{const r=Resumen();r.anota(text);r.guarda()}"
    write("Segunda", "Bruja", 18, ["G2_2"], [])
    page.evaluate(elsewhere, log.read_text(encoding="utf-8"))
    page.reload()
    expect(page.locator("#alert")).to_contain_text("del registro en «Bruja»")
    assert page.evaluate("current().level===18")
    assert page.locator("#title").inner_text() == page.evaluate("Mission.plans.get(Areas.zone('G2_2')).name")
    write("Tercera", "Monje", 6, ["G1_1"], [])
    page.evaluate(elsewhere, log.read_text(encoding="utf-8"))
    page.reload()
    expect(page.locator("#recovered")).to_contain_text("tu Monje de nivel 6")
    expect(page.locator("#profile option:checked")).to_have_text("Monje")
    page.reload()
    expect(page.locator("#recovered")).to_be_hidden()
    page.select_option("#profile", label="Bruja")
    # Forgetting it keeps the marks and leaves nothing for the other pages.
    page.click("#forgetDigest")
    expect(page.locator("#leftRead")).to_be_hidden()
    assert page.evaluate("Resumen.lee()===null")
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    # The log of the game where nobody can be told yet says what to do.
    log.write_text('2026/12/24 10:00:00 1 a [DEBUG Client 7] Generating level 1 area "G1_1" with seed 3\n', encoding="utf-8")
    page.set_input_files("#file", log)
    expect(page.locator("#alert")).to_contain_text("aún no dice qué personaje llevas. Sube un nivel, gasta el punto y vuelve a leerlo")
    expect(page.locator("#alert")).to_be_in_viewport()
    # A file without the game's lines is refused without losing anything.
    log.write_text("hola\n", encoding="utf-8")
    page.set_input_files("#file", log)
    expect(page.locator("#alert")).to_contain_text("no tiene personajes que reconocer")
    expect(page.locator("#alert")).to_be_in_viewport()
    expect(page.locator("#leftCount")).to_contain_text("1 de ")
    assert not errors, errors
    print("OK: a chosen Client.txt is read whole, two characters, read again, shared, forgotten and nothing sent")


if __name__ == "__main__":
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT.parent / "atlas/browsers"))
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        for width in (1180, 400):
            page = browser.new_context(viewport={"width": width, "height": 580}, reduced_motion="reduce").new_page()
            page.set_default_timeout(4000)
            exercise(page)
            page = browser.new_context(viewport={"width": width, "height": 580}, reduced_motion="reduce").new_page()
            page.set_default_timeout(4000)
            newcomer(page)
            with tempfile.TemporaryDirectory() as folder:
                # The wall of lights is not part of this test and is slow without a graphics card.
                page = browser.new_context(viewport={"width": width, "height": 800}, reduced_motion="reduce").new_page()
                page.set_default_timeout(8000)
                web(page, folder)
        browser.close()
