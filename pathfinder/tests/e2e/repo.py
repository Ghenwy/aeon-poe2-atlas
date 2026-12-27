"""The way to the public repository from the application. No browser is opened here.

Chromium with a simulated bridge. Needs dist/, prepared with --native, and site/."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
REPO = "https://github.com/Ghenwy/aeon-poe2-atlas"
BRIDGE = """
window.asked=[];
window.__TAURI__={core:{invoke:async command=>{
    window.asked.push(command);
    if(command==='open_repo'&&window.noBrowser)throw 'Sin navegador';
    return command==='panel_size';
}}};
"""


def application(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 740})
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    link = page.locator("#repo")
    expect(link).to_be_in_viewport()
    expect(link).to_contain_text("GitHub")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width

    # The player's browser opens it. AEON stays on its own page.
    here = page.url
    link.click()
    assert page.evaluate("asked.filter(c=>c==='open_repo').length") == 1
    assert page.url == here and len(page.context.pages) == 1

    page.evaluate("window.noBrowser=true")
    link.click()
    expect(page.locator("#alert")).to_contain_text(REPO.removeprefix("https://"))

    # Over the game there is only room for the route.
    page.click("#compact")
    expect(link).to_be_hidden()
    page.close()


errors = []
with sync_playwright() as p:
    chromium = p.chromium.launch()
    for size in (1024, 400, 340):
        application(chromium, size)
    # On the web the footer and the download already link it.
    web = chromium.new_page()
    web.goto((ROOT / "site/index.html").as_uri())
    expect(web.locator("#repo")).to_be_hidden()
    expect(web.locator(f'footer a[href="{REPO}"]')).to_be_visible()
    chromium.close()
assert not errors, errors
print("OK: the application shows the way to GitHub and never leaves its own page")
