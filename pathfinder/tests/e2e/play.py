"""Exercise UI recovery without ever registering an OS shortcut.

This uses Chromium with a deliberately fallible native bridge. Real Tauri
and Win32 behavior is covered separately in hud.py.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
BRIDGE = """
window.rejectKey=true;
window.rejectDisplay=false;
window.__TAURI__={core:{invoke:async (command,options={})=>{
    if(command==='hud_available'||command==='panel_size')return true;
    if(command==='hotkey'&&window.rejectKey)throw Error('occupied');
    if(command==='play_hud'){
        if(window.rejectDisplay)throw Error('unavailable');
        window.candidate = options.channel;
    }
    return false;
}}};
"""


def panel(context, width, errors):
    page = context.new_page()
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_viewport_size({"width": width, "height": 580})
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.click("#compact")
    expect(page.locator("#playHud")).to_be_in_viewport()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    return page


def manual(page, side):
    page.select_option("#zone", "mausoleum")
    if page.locator("#tabCompass").is_visible():
        expect(page.locator("#bearingPad")).to_be_hidden()
        page.click("#tabManual")
    page.click("#bearingPad [data-side=" + side + "]")
    page.click("#passOpen")


def open_hud(context, page):
    button = page.locator("#playHud")
    button.click()
    expect(button).to_have_attribute("aria-pressed", "true")
    key = page.evaluate("window.candidate")
    assert len(key) == 32 and int(key, 16)
    hud = context.new_page()
    hud.set_viewport_size({"width": 316, "height": 108})
    hud.add_init_script("window.__AEON_HUD='" + key + "'")
    hud.goto((ROOT / "dist/hud.html").as_uri())
    return hud


def test(context):
    errors = []
    first, second = [panel(context, w, errors) for w in (340, 400)]
    key = first.locator("#hotkey")
    key.click()
    expect(key).not_to_be_checked()
    expect(key).to_be_enabled()
    expect(first.locator("#alert")).to_contain_text("F8 global no disponible")
    first.evaluate("window.rejectKey=false")
    key.click()
    expect(key).to_be_checked()
    first.evaluate("window.rejectKey=true")
    key.click()
    expect(key).to_be_checked()
    expect(first.locator("#alert")).to_contain_text("sigue activo")
    first.evaluate("window.rejectKey=false")
    key.click()
    expect(key).not_to_be_checked()
    first.evaluate("window.rejectDisplay=true")
    first.click("#playHud")
    expect(first.locator("#alert")).to_contain_text("No se pudo cambiar el visor")
    expect(first.locator("#playHud")).to_have_attribute("aria-pressed", "false")
    first.evaluate("window.rejectDisplay=false")
    manual(first, "SO")
    manual(second, "NE")
    a = open_hud(context, first)
    b = open_hud(context, second)
    assert first.evaluate("window.candidate") != second.evaluate("window.candidate")
    expect(a.locator("#dial")).to_have_attribute("aria-label", "↗")
    expect(b.locator("#dial")).to_have_attribute("aria-label", "↙")
    expect(a.locator("#state")).to_have_text("Pista manual")
    second.select_option("#zone", "cemetery")
    expect(b.locator("#zone")).to_have_text("Cementerio de los eternos")
    expect(b.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
    expect(a.locator("#zone")).to_have_text("Mausoleo del pretor")
    expect(a.locator("#dial")).to_have_attribute("aria-label", "↗")
    first.evaluate("window.dispatchEvent(new Event('aeon-edit'))")
    expect(first.locator("#playHud")).to_have_attribute("aria-pressed", "false")
    expect(first.locator("#playHud")).to_have_text("Solo brújula")
    assert not errors, errors
    print("OK: F8 unavailable, refusal to unregister, HUD failure, isolated windows, manual controls")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        context = browser.new_context()
        context.set_default_timeout(5000)
        test(context)
        browser.close()
