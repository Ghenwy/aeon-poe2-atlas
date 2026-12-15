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
    page.fill("#alias","Explorador de prueba")
    page.click("#profileForm button.gold")
    assert page.inner_text("#title")=="La orilla del río"
    # Keep a distant target when following the next step through several zones.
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
    page.select_option("#zone","tangle")
    page.select_option("#evidence","0")
    assert page.inner_text("#needle")=="↑ N"
    page.screenshot(path=shots/"bearing.jpg",quality=86,full_page=True)
    page.select_option("#zone","hunt")
    assert page.is_hidden("#advice")
    assert "Tierras de cultivo" in page.inner_text("#forward")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=shots/"mobile.jpg",quality=80,full_page=True)
    page.click("#options")
    assert page.is_visible("#menu")
    assert not errors and not web,(errors,web)
    print("OK: F8, ruta de espíritu, aviso, perfiles, seguimiento manual, ES/EN, abstención, móvil y cero HTTP(S)")
    browser.close()
