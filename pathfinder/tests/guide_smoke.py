"""Browser acceptance on the static site. No player data or game required."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
shots=root/"captures"
shots.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1400,"height":1030},device_scale_factor=1)
    page.set_default_timeout(3500)
    errors,web=[],[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("request",lambda req:web.append(req.url) if req.url.startswith("http") else None)
    page.goto((root/"site"/"index.html").as_uri())
    assert page.inner_text("#title")=="Terrenos de caza",errors
    assert page.is_visible(".alpha") and "en desarrollo" in page.inner_text(".alpha").casefold()
    assert "Espíritu primero" in page.inner_text("#routeOrder")
    assert page.locator(".step").count()==3
    assert "Villafrey" in page.locator(".step").first.inner_text()
    page.screenshot(path=shots/"campaign.jpg",quality=85,full_page=True)
    page.keyboard.press("F8")
    page.screenshot(path=shots/"navigation.jpg",quality=80)
    page.check('[name=mode][value=exit]')
    page.click("#apply")
    assert "+30" in page.inner_text("#unclaimed")
    page.click("#prioritize")
    page.locator(".step button").first.click()
    assert page.inner_text("#title")=="Villafrey"
    page.locator(".step button").first.click()
    assert "El rey" in page.inner_text("#routes")
    page.locator(".step button").first.click()
    page.reload()
    assert page.inner_text("#total")=="1 / 5"
    page.select_option("#profile",label="Duelista")
    assert page.inner_text("#total")=="0 / 5"
    page.click("#new")
    page.fill("#alias","Bruja · Liga")
    page.click("#profileForm button.gold")
    assert page.inner_text("#title")=="La orilla del río"
    # Keep a distant target when following the next step through several zones.
    page.click("#actBook > summary")
    page.locator(".perk").first.click()
    for zone in ["town","clear","wood","red"]:
        page.locator(".step button").first.click()
        assert page.input_value("#zone")==zone
        assert "El rey de las nieblas" in page.inner_text("#heading")
    page.locator(".step button").first.click()
    assert "árbol de las almas" in page.inner_text("#routes")
    page.select_option("#zone","hunt")
    page.click("#log summary")
    for area,title in [("The Grelwood","El bosque singular"),("unknown","Zona sin identificar"),("Villafrey","Villafrey")]:
        page.set_input_files("#file",{"name":"Client.txt","mimeType":"text/plain","buffer":f"[SCENE] Set Source [{area}]\r\n".encode()})
        page.get_by_role("heading",name=title,exact=True).wait_for()
        assert page.inner_text("#total")=="0 / 5"
        if area=="unknown":
            assert page.is_disabled("#forward")
    suffix=b"[SCENE] Set Source [Freythorn]\n"
    fake=b"[INFO Client 1] #mock: "+suffix+b" "*(262144-len(suffix))
    page.set_input_files("#file",{"name":"Client.txt","mimeType":"text/plain","buffer":fake})
    page.get_by_role("heading",name="Zona sin identificar",exact=True).wait_for()
    page.select_option("#zone","tangle")
    assert page.inner_text("#logState")=="Desconectado"
    page.click("#log summary")
    page.select_option("#evidence","0")
    assert page.inner_text("#needle")=="↑ N"
    page.screenshot(path=shots/"bearing.jpg",quality=86,full_page=True)
    assert page.locator("#pointer").get_attribute("transform")=="rotate(0 60 60)"
    assert "Cementerio" in page.inner_text("#landmarkGoal")
    page.click("#rejectCue")
    assert page.is_hidden("#rose") and not page.inner_text("#needle")
    page.select_option("#evidence","1")
    assert page.inner_text("#needle")=="↓ S"
    page.select_option("#evidence","0")
    assert "descartada" in page.inner_text("#adviceText")
    page.click("#rejectCue")
    assert page.is_visible("#rose")
    page.keyboard.press("F8")
    page.check('[name=mode][value=focus]')
    page.select_option("#target","ervig")
    page.click("#apply")
    assert page.is_hidden("#rose") and "otra salida" in page.inner_text("#adviceText")
    page.keyboard.press("F8")
    page.click("#resetFilters")
    page.click("#apply")
    page.set_viewport_size({"width":400,"height":580})
    page.click("#compact")
    page.evaluate("window.scrollTo(0,0)")
    assert page.is_visible("#rose") and page.is_hidden(".step p")
    page.screenshot(path=shots/"compact.jpg",quality=90)
    page.click(".detailButton")
    assert page.is_visible(".step p")
    page.click("#resetCue")
    assert page.is_hidden("#advice")
    page.click("#allTasks")
    assert page.is_visible("#tasks") and page.get_attribute("#compact","aria-pressed")=="false"
    page.select_option("#zone","hunt")
    assert page.is_hidden("#advice")
    assert "Tierras de cultivo" in page.inner_text("#forward")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=shots/"mobile.jpg",quality=80,full_page=True)
    page.click("#options")
    assert page.is_visible("#menu")
    page.select_option("#scope","act")
    page.select_option("#sort","near")
    page.select_option("#limit","2")
    page.click("#apply")
    assert page.locator(".step").count()==2
    assert "cuervo" in page.locator(".step").first.inner_text()
    page.reload()
    page.keyboard.press("F8")
    assert page.input_value("#sort")=="near" and page.input_value("#scope")=="act"
    page.click("#resetFilters")
    page.keyboard.press("Escape")
    assert "Todo el acto" in page.inner_text("#routeOrder")
    page.select_option("#profile",label="Duelista")
    assert "Zona y desvíos" in page.inner_text("#routeOrder")
    page.select_option("#zone","walls")
    page.select_option("#evidence","1")
    page.click("#compact")
    for width in [320,340,390,400,540,1024]:
        page.set_viewport_size({"width":width,"height":580})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
        page.keyboard.press("F8")
        assert page.evaluate("document.querySelector('#menu').scrollWidth <= document.querySelector('#menu').clientWidth"),width
        page.keyboard.press("F8")
    page.click("#field summary")
    assert page.is_disabled("#addTrial")
    page.fill("#patch","1.0.2")
    page.select_option("#outcome","NO")
    page.click("#addTrial")
    assert "Rumbos acertados 1 / 1" in page.inner_text("#trialStats")
    assert page.is_disabled("#addTrial")
    page.click("#reviewTrials")
    assert "Duelista" not in page.input_value("#localReport")
    page.click("#undoTrial")
    assert "0 visitas" in page.inner_text("#trialStats")
    page.select_option("#outcome","SE")
    page.click("#addTrial")
    assert "Rumbos acertados 0 / 1" in page.inner_text("#trialStats")
    page.click("#newVisit")
    assert page.is_hidden("#advice")
    page.click("#field summary")
    page.select_option("#outcome","none")
    page.click("#addTrial")
    assert "Sin pista 1" in page.inner_text("#trialStats")
    page.reload()
    page.click("#field summary")
    page.fill("#patch","1.0.2")
    assert "2 visitas" in page.inner_text("#trialStats")
    assert page.inner_text("#total")=="0 / 5"
    assert not errors and not web,(errors,web)
    print("OK: F8, ruta de espíritu, aviso, perfiles, seguimiento manual, ES/EN, brújula, filtros, descartes, compacto, móvil y cero HTTP(S)")
    browser.close()
