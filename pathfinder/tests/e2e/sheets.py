"""Reference maps in the panel. Needs the local sheets of tools/sheets.py and a build made with --sheets.

The reading is drawn from a sheet, mirrored and only partly walked. No capture of the game.
"""
import base64
import re
from PIL import Image
from f9 import BRIDGE
from windows import ROOT, expect, sync_playwright

SHEET, WALKED, ZOOM = "g1_5_1_1_1.jpg", 150, 3.2


def reading(at):
    width, height = 2560, 1440
    rows = [[0] * width for _ in range(height)]

    def put(x, y, bit):
        if 435 <= x < 2125 and 0 <= y < 1310:
            rows[y][x] |= bit

    with Image.open(ROOT / "dist/sheets" / SHEET) as image:
        pixels = image.convert("RGB").load()
    for y in range(6, 594):
        for x in range(6, 594):
            color = pixels[x, y]
            if min(color) <= 70 or max(color) - min(color) >= 28 or (x-at[0])**2 + (y-at[1])**2 > WALKED**2:
                continue
            for v in range(4):
                for u in range(4):
                    put(round(1279 - (x-at[0])*ZOOM) + u, round(699 + (y-at[1])*ZOOM) + v, 1)
    for x, y, bit in [(1279, 699, 4), (1277, 697, 8), (1282, 697, 16)] + [(1279+d, 698, 32) for d in range(-2, 3)]:
        put(x, y, bit)
    words = [width, height]
    for row in rows:
        row[:435] = [4096] * 435
        row[2125:] = [4096] * (width-2125)
        start = 0
        for i in range(1, width + 1):
            if i == width or row[i] != row[start]:
                words += [i-start, row[start]]
                start = i
    return base64.b64encode(b"".join(w.to_bytes(2, "little") for w in words)).decode()


def exercise(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.select_option("#zone", "red")
    box = page.locator("#sheets")
    # Clues first. Opening one leads to its complete map.
    expect(box.locator("button.sheet")).to_have_count(8)
    expect(box.get_by_role("button", name="Volver")).to_have_count(0)
    box.locator("button.sheet").first.click()
    expect(box.locator("button.sheet")).to_have_count(1)
    box.get_by_role("button", name="Volver").click()
    expect(box.locator("button.sheet")).to_have_count(8)
    page.click("#panelF9")
    page.click("#startPanel")
    page.evaluate("data=>{test.data=data;once(1)}", reading((399, 126)))
    expect(page.locator("#panel-target")).to_have_text("Paso 1 · mapa reconocido", timeout=15000)
    # The first step lies to the lower right of the sheet, so to the lower left once mirrored.
    expect(page.locator("#panel-dial")).to_have_attribute("aria-label", re.compile("^[↓↙]$"))
    expect(box.locator(".you")).to_be_visible()
    expect(box.locator(".pin.chosen")).to_have_attribute("aria-label", "Ir a Paso 1")
    assert page.evaluate("test.buffer.every(n=>n===0)&&test.reads===1")
    # Another symbol changes the goal of the next reading.
    box.get_by_role("button", name="Ir a Paso 3").click()
    page.evaluate("once(2)")
    expect(page.locator("#panel-target")).to_have_text("Paso 3 · mapa reconocido")
    # A new visit forgets the map. A zone without sheets hides the panel.
    page.select_option("#zone", "wood")
    expect(box.locator(".you")).to_have_count(0)
    expect(box.locator("button.sheet")).to_have_count(3)
    page.select_option("#zone", "town")
    expect(box).to_be_hidden()
    assert not errors, errors
    print("OK: clues, recognised mirrored map, chosen goal, new visit and zone without sheets")


if __name__ == "__main__":
    with sync_playwright() as runtime:
        # The canvas may only read local images with this switch. The app serves them itself.
        browser = runtime.chromium.launch(args=["--allow-file-access-from-files"])
        page = browser.new_page(viewport={"width": 1035, "height": 1200})
        page.set_default_timeout(5000)
        exercise(page)
        browser.close()
