"""«Mejoras permanentes»: the window with the six acts. Chromium on the web version and on
the application with a simulated reader. Needs site/ and dist/ (--native)."""
from windows import ROOT, expect, sync_playwright

BRIDGE = """
window.test={queue:[]};
window.__TAURI__={core:{invoke:async command=>{
  if(['resume_log','hud_available','one_available','panel_size'].includes(command))return true;
  if(command==='poll_log')return test.queue.shift()||[false,null,[],[],[]];
  return false;
}}};
"""


def watch(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    return errors


def row(page, text):
    return page.locator("#permanentActs .renglon").filter(has_text=text)


def fits(page):
    """Nothing is cut sideways and closing never needs a scroll."""
    size = page.viewport_size
    box = page.locator("#permanents").bounding_box()
    close = page.locator("#closePermanents").bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= size["width"], box
    assert box["y"] >= 0 and close["y"] >= 0 and close["y"] + close["height"] <= size["height"], close
    # The list keeps most of a small window for itself.
    assert page.locator("#permanentList").bounding_box()["height"] > size["height"] * .55
    wide = page.evaluate("""[...document.querySelectorAll('#permanents, #permanents *')]
        .filter(n=>n.scrollWidth>n.clientWidth+1&&getComputedStyle(n).display!=='inline').map(n=>n.className||n.id||n.tagName)""")
    assert not wide, wide


def web(page):
    errors = watch(page)
    page.goto((ROOT / "site/index.html").as_uri())
    window, acts = page.locator("#permanents"), page.locator("#permanentActs > details")
    page.click("#allPermanents")
    expect(window).to_be_visible()
    expect(page.locator("#permanentTotals")).to_have_text("0 de 31 recogidas · Espíritu 0 de 100 · Pasivas de set de armas 0 de 24")
    # All of them, and only the act of the player open.
    expect(acts).to_have_count(7)
    expect(page.locator("#permanentActs > details[open] > summary")).to_have_text("Acto I0 de 5")
    expect(acts.last.locator("summary").first).to_have_text("Después de la campaña0 de 7")
    assert page.locator("#permanentActs input[type=checkbox]").count() == 38
    fits(page)

    # What it is, where, how and what for.
    king = row(page, "Villafrey")
    expect(king.locator("summary")).to_contain_text("+30 de espíritu")
    expect(king.locator("summary")).to_contain_text("Villafrey · Desvío con jefe")
    king.locator("summary").click()
    expect(king.locator("ol li")).to_have_text(["Purifica los tres altares de Villafrey.", "Activa el gran altar y derrota al rey.",
                                                "Rompe el cráneo con brotes de gemas con clic derecho."])
    expect(king).to_contain_text("El espíritu decide cuántos esbirros")
    link = king.get_by_role("link", name="Ver en PoE2DB")
    assert link.get_attribute("href") == "https://poe2db.tw/sp/Freythorn" and link.get_attribute("rel") == "noopener"
    fits(page)

    # One click settles it here, in the panel and in the saved profile. Another one takes it back.
    king.get_by_role("checkbox").check()
    expect(page.locator("#permanentTotals")).to_contain_text("1 de 31 recogidas · Espíritu 30 de 100")
    expect(acts.first.locator("summary").first).to_have_text("Acto I1 de 5")
    expect(page.locator("#leftCount")).to_contain_text("1 de 31")
    assert page.evaluate("JSON.parse(localStorage.getItem(storageKey)).profiles[0].status.spirit") == "done"
    assert king.locator("details").evaluate("d=>d.open")
    king.get_by_role("checkbox").uncheck()
    expect(page.locator("#permanentTotals")).to_contain_text("0 de 31 recogidas · Espíritu 0 de 100")

    # The other acts: a doubt is never told as a fact, a choice lists its options, and a claim its place.
    for name in ["Acto III", "Acto IV"]:
        page.locator("#permanentActs > details > summary").filter(has_text=name).first.click()
    blind = row(page, "Isla del clan")
    expect(blind.locator("summary")).to_contain_text("Dato por confirmar")
    blind.locator("summary").click()
    expect(blind).to_contain_text("GGG no incluye esta mejora en el árbol")
    venom = row(page, "Las criptas venenosas")
    venom.locator("summary").click()
    expect(venom.locator("ul li")).to_have_count(3)
    expect(venom).to_contain_text("Las guías no coinciden en si se puede cambiar después")
    expect(venom).to_contain_text("Entrega el veneno a Servi en el Campamento del zigurat")

    # What comes after the campaign has no zone of ours and counts apart.
    page.locator("#permanentActs > details > summary").last.click()
    boon = row(page, "Bendición de Uhtred")
    boon.get_by_role("checkbox").check()
    expect(acts.last.locator("summary").first).to_have_text("Después de la campaña1 de 7")
    expect(page.locator("#permanentTotals")).to_contain_text("0 de 31 recogidas · Espíritu 0 de 100")
    boon.locator("summary").click()
    expect(boon.get_by_role("button")).to_have_count(0)
    fits(page)

    # The scheme opens on top and closing it comes back here.
    venom.get_by_role("button", name="Ver esquema de la zona").click()
    expect(page.locator("#navigator")).to_be_visible()
    expect(page.locator("#atlasZone option:checked")).to_have_text("Las criptas venenosas")
    page.click("#closeAtlas")
    expect(window).to_be_visible()
    page.click("#closePermanents")
    expect(window).to_be_hidden()

    # A state chosen elsewhere is told, and it opens in the act of the zone.
    page.evaluate("setStatus('mission.jaw','skip')")
    page.select_option("#zone", label="Taller de máquinas de Jiquani")
    page.click("#allPermanents")
    expect(page.locator("#permanentActs > details[open] > summary")).to_have_text("Acto III0 de 6")
    expect(row(page, "Taller de máquinas de Jiquani").locator("summary")).to_contain_text("Omitido")
    # F8 goes on to what it opens in this act, not on top of the window.
    page.keyboard.press("F8")
    expect(window).to_be_hidden()
    expect(page.locator("#navigator")).to_be_visible()

    # The answer has an address, so that the portal can lead straight to it.
    page.goto("about:blank")
    page.goto((ROOT / "site/index.html").as_uri() + "#mejoras")
    expect(window).to_be_visible()
    assert not errors, errors


def application(page):
    errors = watch(page)
    page.add_init_script(BRIDGE)
    page.goto((ROOT / "dist/index.html").as_uri())
    page.click("#allPermanents")
    king = row(page, "Villafrey")
    king.locator("summary").click()
    # The application never leaves its own page.
    expect(king.get_by_role("button", name="Ver esquema de la zona")).to_be_visible()
    expect(page.locator("#permanents a:visible")).to_have_count(0)
    # A change of zone takes the window away: the player is back in the game.
    page.evaluate("test.queue.push([false,'Pueblo de Ogham',['G1_13_2'],[],[]])")
    expect(page.locator("#permanents")).to_be_hidden()
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        for run, width, height in [(web, 1280, 900), (web, 400, 580), (web, 320, 568), (application, 1100, 760)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            page.set_default_timeout(5000)
            # A busy computer loads slowly. That is not what this checks.
            page.set_default_navigation_timeout(60000)
            run(page)
            page.close()
        browser.close()
    print("OK: 38 rewards, how to get each one, marks, doubts, options and three widths")
