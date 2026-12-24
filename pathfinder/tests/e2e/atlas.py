"""Exercise the same manual atlas in a static build or an isolated Tauri process."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]


def atlas(page):
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: requests.append(r.url) if r.url.startswith("https://") else None)
    page.select_option("#zone", "cemetery")
    before = page.evaluate("JSON.stringify(localStorage)")
    page.click("#compact")
    page.click("#openAtlas")
    expect(page.locator("#atlasZone")).to_have_value("cemetery")
    page.check("#atlasInputs [name=control]")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.check("#atlasInputs [name=tomb]")
    expect(page.locator("#atlasText")).to_contain_text("Mausoleo")
    page.click("#atlasLinks summary")
    page.select_option("#atlasDestination", "hunt")
    expect(page.locator("#atlasSteps")).to_contain_text("Lachlann")
    page.click("#atlasLinks summary")
    page.click("#cemeteryExample summary")
    expect(page.locator("#cemeteryExample svg")).to_be_visible()
    page.select_option("#atlasZone", "tomb")
    page.check("#atlasInputs [name=twice]")
    expect(page.locator("#atlasText")).to_contain_text("transportador")
    page.select_option("#atlasZone", "mausoleum")
    page.select_option("#atlasInputs [name=entry]", "SO")
    expect(page.locator("#atlasInputs")).to_contain_text("desde la rueda")
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    expect(page.locator("#atlasArrow")).to_have_text("↗")
    expect(page.locator("#atlasProject")).to_be_hidden()
    page.select_option("#atlasInputs [name=open]", "no")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    expect(page.locator("#atlasText")).to_contain_text("laterales")
    page.select_option("#atlasZone", "farms")
    page.select_option("#atlasInputs [name=entry]", "NE")
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    expect(page.locator("#atlasArrow")).to_have_text("↙")
    page.check("#atlasInputs [name=carts]")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.uncheck("#atlasInputs [name=carts]")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    for act in range(1, 7):
        page.select_option("#atlasAct", str(act))
        for zone in page.locator("#atlasZone option").evaluate_all("list=>list.map(x=>x.value)"):
            page.select_option("#atlasZone", zone)
            expect(page.locator("#atlasArrow")).to_be_hidden()
            assert page.inner_text("#atlasText")
            # A box to tick is an observation. It never waits for another one.
            assert page.locator("#atlasInputs input:disabled").count() == 0, zone
            assert page.locator("#navigator").evaluate("d=>d.scrollWidth<=d.clientWidth")
    page.select_option("#atlasAct", "5")
    page.select_option("#atlasZone", "slums")
    page.click("#atlasLinks summary")
    page.select_option("#atlasDestination", "hallowed")
    expect(page.locator("#atlasSteps")).to_contain_text("Las cisternas → Plaza de los patrones → Panteón eterno")
    page.select_option("#atlasAct", "2")
    page.select_option("#atlasZone", "quarry")
    page.check("#atlasInputs [name=second]")
    expect(page.locator("#atlasText")).to_contain_text("siguiente puente")
    page.check("#atlasInputs [name=bridge]")
    expect(page.locator("#atlasText")).to_contain_text("rótulo de la Mina")
    page.select_option("#atlasZone", "vastiri")
    page.select_option("#atlasInputs [name=entry]", "NE")
    expect(page.locator("#atlasInputs [name=open]")).to_be_disabled()
    page.select_option("#atlasInputs [name=edge]", "NE")
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    expect(page.locator("#atlasArrow")).to_have_text("↗")
    page.select_option("#atlasInputs [name=edge]", "NO")
    expect(page.locator("#atlasStatus")).to_contain_text("contradictorias")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.select_option("#atlasAct", "3")
    page.select_option("#atlasInputs [name=entry]", "SO")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    expect(page.locator("#atlasArrow")).to_have_text("↗")
    page.check("#atlasInputs [name=reject]")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.uncheck("#atlasInputs [name=reject]")
    page.select_option("#atlasInputs [name=entry]", "N")
    expect(page.locator("#atlasArrow")).to_be_hidden()
    page.select_option("#atlasInputs [name=open]", "no")
    expect(page.locator("#atlasStatus")).to_contain_text("contradictorias")
    page.click("#atlasReset")
    expect(page.locator("#atlasInputs [name=open]")).to_be_disabled()
    page.keyboard.press("F8")
    expect(page.locator("#navigator")).to_be_hidden()
    expect(page.locator("#menu")).to_be_hidden()
    assert page.evaluate("JSON.stringify(localStorage)") == before
    page.click("#openAtlas")
    expect(page.locator("#atlasZone")).to_have_value("cemetery")
    page.check("#atlasInputs [name=tomb]")
    page.reload()
    expect(page.locator("#navigator")).to_be_hidden()
    expect(page.locator("#zone")).to_have_value("cemetery")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    page.click("#openAtlas")
    expect(page.locator("#atlasInputs [name=tomb]")).not_to_be_checked()
    page.keyboard.press("Escape")
    page.select_option("#zone", "mausoleum")
    page.click("#compact")
    before_bearing = page.evaluate("JSON.stringify(localStorage)")
    if page.locator("#tabCompass").is_visible():
        page.click("#tabManual")
    expect(page.locator("#bearingPad")).to_be_visible()
    for entry, arrow in zip(["N","NE","E","SE","S","SO","O","NO"], "↓↙←↖↑↗→↘"):
        page.click(f"#bearingPad [data-side={entry}]")
        expect(page.locator("#gameArrow")).to_be_hidden()
        page.click("#passOpen")
        expect(page.locator("#gameArrow")).to_have_text(arrow)
        expect(page.locator("#gameArrow")).to_be_in_viewport()
        expect(page.locator("#bearingAge")).to_contain_text("s")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.click("#bearingReset")
        expect(page.locator("#gameArrow")).to_be_hidden()
    page.click("#bearingPad [data-side=O]")
    page.click("#passClosed")
    expect(page.locator("#gameArrow")).to_be_hidden()
    assert page.evaluate("JSON.stringify(localStorage)") == before_bearing
    page.click("#openAtlas")
    page.select_option("#atlasInputs [name=entry]", "S")
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    page.click("#atlasLinks summary")
    expect(page.locator("#atlasProject")).to_be_hidden()
    page.click("#atlasLinks summary")
    page.click("#atlasProject")
    expect(page.locator("#navigator")).to_be_hidden()
    expect(page.locator("#gameArrow")).to_have_text("↑")
    page.select_option("#zone", "farms")
    expect(page.locator("#gameArrow")).to_be_hidden()
    page.click("#openAtlas")
    page.select_option("#atlasInputs [name=entry]", "NE")
    page.select_option("#atlasInputs [name=open]", "yesOpen")
    page.click("#atlasProject")
    expect(page.locator("#gameArrow")).to_have_text("↙")
    expect(page.locator("#landmarks")).to_be_hidden()
    page.click("#bearingReset")
    expect(page.locator("#landmarks")).to_be_visible()
    page.select_option("#zone", "cemetery")
    expect(page.locator("#gameCompass")).to_be_hidden()
    page.click("#compact")
    page.select_option("#profile", label="Duelista")
    page.click("#openAtlas")
    expect(page.locator("#atlasZone")).to_have_value("hunt")
    expect(page.locator("#atlasCard")).to_be_visible()
    page.click("#closeAtlas")
    page.select_option("#zone", "town")
    page.click("#openAtlas")
    expect(page.locator("#atlasZone")).to_have_value("town")
    expect(page.locator("#atlasCard")).to_be_visible()
    expect(page.locator("#atlasArrow")).to_be_hidden()
    expect(page.locator("#atlasText")).to_contain_text("encargos")
    expect(page.locator("#atlasProject")).to_be_hidden()
    page.click("#closeAtlas")
    assert not errors and not requests, (errors, requests)


if __name__ == "__main__":
    with sync_playwright() as runtime:
        if len(sys.argv) > 1:
            import windows
            exe = Path(sys.argv[1]).resolve(strict=True)
            with windows.temporary_profile() as folder, windows.desktop(
                runtime, folder, hidden=True, executable=exe
            ) as (page, pid):
                import ctypes
                user = ctypes.windll.user32
                windows_found = {}

                @ctypes.WINFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)
                def check(hwnd, _):
                    owner = ctypes.c_ulong()
                    handle = ctypes.c_void_p(hwnd)
                    user.GetWindowThreadProcessId(handle, ctypes.byref(owner))
                    if owner.value == pid:
                        title = ctypes.create_unicode_buffer(256)
                        user.GetWindowTextW(handle, title, len(title))
                        windows_found[title.value] = bool(user.IsWindowVisible(handle))
                    return True

                assert user.EnumWindows(check, 0) and windows_found.get("AEON POE2 PathFinder") is False, windows_found
                atlas(page)
                windows_found.clear()
                assert user.EnumWindows(check, 0) and windows_found.get("AEON POE2 PathFinder") is False, windows_found
            print("OK: Atlas I-VI WebView2")
        else:
            browser = runtime.chromium.launch()
            for width in (320, 400, 1280):
                page = browser.new_page(viewport={"width": width, "height": 580})
                page.set_default_timeout(4000)
                page.goto((ROOT / "site/index.html").as_uri())
                atlas(page)
                page.close()
            browser.close()
            print("OK: Atlas I-VI Chromium 320/400/1280")
