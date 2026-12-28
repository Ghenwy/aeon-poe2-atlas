"""Saved progress that this version cannot read as it is. Chromium on the web build, no game and no log."""
import json
import os
from windows import ROOT, expect, sync_playwright

KEY, COPY = "aeon-campaign-act1-v1", "aeon-campaign-act1-v1-copia"
PROFILE = {"name": "Bruja", "zone": "hunt", "status": {"crow": "done"}, "filter": ["story"], "scope": "zone", "sort": "priority",
           "mode": "explore", "limit": 3, "target": "spirit", "visited": [], "proof": {}}
stored = lambda key: "localStorage.getItem(%s)" % json.dumps(key)


def opened(browser, saved):
    context = browser.new_context(viewport={"width": 1035, "height": 900}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Stored from the page itself and then read again, as the regression cases do. A script that ran before every
    # load would write it again on each reload, whatever the page had saved in between.
    page.goto((ROOT / "site/index.html").as_uri())
    page.evaluate("([key,value]) => localStorage.setItem(key,value)", [KEY, saved])
    page.reload()
    return context, page, errors


def mended(browser):
    """A zone that no longer exists, and a field of a later version."""
    saved = json.dumps({"profiles": [{**PROFILE, "zone": "gone", "caught": ["wolf"]}], "active": 0})
    context, page, errors = opened(browser, saved)
    expect(page.locator("#alert")).to_contain_text("ya no valía")
    expect(page.locator("#restart")).to_be_hidden()
    assert page.evaluate("[profiles.length,current().zone,current().status.crow,current().caught.join()]") == [1, "hunt", "done", "wolf"]
    # Nothing is written until the player changes something. Then what was there is kept aside.
    assert page.evaluate(stored(KEY)) == saved
    assert page.evaluate(stored(COPY)) is None
    page.evaluate("setStatus('lute','done')")
    now = json.loads(page.evaluate(stored(KEY)))["profiles"][0]
    assert [now["zone"], now["status"], now["caught"]] == ["hunt", {"crow": "done", "lute": "done"}, ["wolf"]], now
    assert page.evaluate(stored(COPY)) == saved
    page.reload()
    expect(page.locator("#title")).to_be_visible()
    expect(page.locator("#alert")).to_be_hidden()
    assert page.evaluate("current().status.lute") == "done"
    assert not errors, errors
    context.close()


def unreadable(browser):
    """Half a file. Nothing is written over it until the player asks to start over."""
    saved = json.dumps({"profiles": [PROFILE], "active": 0})[:60]
    context, page, errors = opened(browser, saved)
    restart = page.locator("#restart")
    expect(page.locator("#alert")).to_contain_text("No se pudo recuperar")
    expect(restart).to_be_visible()
    page.evaluate("setStatus('lute','done')")
    assert page.evaluate(stored(KEY)) == saved
    restart.click()
    expect(restart).to_be_hidden()
    expect(page.locator("#alert")).to_contain_text("copia")
    assert page.evaluate(stored(COPY)) == saved
    # What was marked while it could not be saved is not lost either.
    assert json.loads(page.evaluate(stored(KEY)))["profiles"][0]["status"] == {"lute": "done"}
    page.reload()
    expect(page.locator("#title")).to_be_visible()
    expect(page.locator("#alert")).to_be_hidden()
    expect(restart).to_be_hidden()
    assert page.evaluate("current().status.lute") == "done"
    assert not errors, errors
    context.close()


def healthy(browser):
    """Progress that needs nothing is not copied anywhere."""
    saved = json.dumps({"profiles": [PROFILE], "active": 0})
    context, page, errors = opened(browser, saved)
    expect(page.locator("#title")).to_be_visible()
    expect(page.locator("#alert")).to_be_hidden()
    expect(page.locator("#restart")).to_be_hidden()
    page.evaluate("setStatus('lute','done')")
    assert json.loads(page.evaluate(stored(KEY)))["profiles"][0]["status"] == {"crow": "done", "lute": "done"}
    assert page.evaluate(stored(COPY)) is None
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT.parent / "atlas/browsers"))
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        mended(browser)
        unreadable(browser)
        healthy(browser)
        browser.close()
    print("OK: progress mended field by field, starting over with a copy, and healthy progress left alone")
