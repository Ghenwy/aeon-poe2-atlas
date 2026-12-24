"""Optional local check. Requires playwright and either Chromium or its bundled browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as runtime:
    browser = runtime.chromium.launch()
    page = browser.new_page(viewport={"width": 1360, "height": 900})
    errors, web = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: web.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.set_default_timeout(2500)
    page.goto((Path(__file__).resolve().parents[1] / "lab.html").as_uri())
    assert page.locator(".route").count() == 3, errors
    assert page.locator(".route b").first.inner_text() == "Espíritu"
    page.keyboard.press("F8")
    page.check('[name=mode][value=exit]')
    page.click("#apply")
    assert page.is_visible("#leave")
    page.click("#back")
    page.click("#cancel")
    page.locator(".route button").first.click()
    assert "1 / 4" in page.inner_text("#progress")
    page.select_option("#player",label="Duelista")
    assert "0 / 4" in page.inner_text("#progress")
    page.select_option("#player",label="Bruja")
    page.reload()
    assert "1 / 4" in page.inner_text("#progress")
    page.click("#open")
    page.check('[name=mode][value=single]')
    page.select_option("#target","event")
    page.click("#apply")
    assert not page.locator(".arrow").count()
    assert "Sin rumbo" in page.inner_text("#unknown")
    page.click("#open")
    page.check('[name=mode][value=exit]')
    page.click("#apply")
    page.click("#proceed")
    assert page.locator(".route b").inner_text() == "Siguiente mapa"
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Rotations, reflection, unobserved and contradicting landmarks.
    assert page.locator("#cards button").count()==8
    page.select_option("#bridge","S")
    assert "Sin rumbo" in page.inner_text("#verdict") and page.locator("#cards button").count()==2
    page.locator("#cards button").first.click()
    page.click("#zoomMap")
    page.click("#turnMap")
    assert "No encaja" in page.inner_text("#inspectHint")
    page.click("#mirrorMap")
    page.keyboard.press("F8")
    assert page.is_hidden("#panel")
    page.click("#closeMap")
    page.select_option("#river","S")
    assert "contradicen" in page.inner_text("#explain") and page.locator("#cards button").count()==0
    page.select_option("#river","E")
    assert "→" in page.inner_text("#verdict") and page.locator("#cards button").count()==1
    page.select_option("#bridge","")
    assert "→" in page.inner_text("#verdict") and page.locator("#cards button").count()==2
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width":1180,"height":910})
    shots=Path(__file__).resolve().parents[1]/"captures"
    shots.mkdir(exist_ok=True)
    page.locator("#variants").screenshot(path=shots/"variants.jpg",quality=90)
    page.click("#clearClues")
    assert "Sin rumbo" in page.inner_text("#verdict") and page.locator("#cards button").count()==8
    assert not errors and not web, (errors, web)
    print("OK: navegación, aviso, perfiles, persistencia, abstención y cero HTTP(S)")
    browser.close()
