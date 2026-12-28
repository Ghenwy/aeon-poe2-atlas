"""Saved progress that this version cannot read as it is. Chromium on the web build, no game and no log."""
import json
import os
import shutil
import tempfile
from pathlib import Path
from windows import ROOT, expect, sync_playwright

KEY = "aeon-campaign-act1-v1"
PROFILE = {"name": "Bruja", "zone": "hunt", "status": {"crow": "done"}, "filter": ["story"], "scope": "zone", "sort": "priority",
           "mode": "explore", "limit": 3, "target": "spirit", "visited": [], "proof": {}}
stored = lambda key: "localStorage.getItem(%s)" % json.dumps(key)
# Every value that has been kept aside, oldest first. None is ever written over another.
COPIES = "Object.keys(localStorage).filter(key=>key.startsWith(%s)).sort().map(key=>localStorage.getItem(key))" % json.dumps(KEY + "-copia-")
STORE = "([key,value]) => localStorage.setItem(key,value)"


def opened(browser, saved, site=ROOT / "site"):
    context = browser.new_context(viewport={"width": 1035, "height": 900}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Stored from the page itself and then read again, as the regression cases do. A script that ran before every
    # load would write it again on each reload, whatever the page had saved in between.
    page.goto((site / "index.html").as_uri())
    page.evaluate(STORE, [KEY, saved])
    page.reload()
    return context, page, errors


def mended(browser):
    """A zone that no longer exists, and a field of a later version."""
    saved = json.dumps({"profiles": [{**PROFILE, "zone": "gone", "caught": ["wolf"]}], "active": 0})
    context, page, errors = opened(browser, saved)
    expect(page.locator("#alert")).to_contain_text("ya no valía")
    expect(page.locator("#alert")).to_contain_text("lo marcado se conserva")
    expect(page.locator("#restart")).to_be_hidden()
    assert page.evaluate("[profiles.length,current().zone,current().status.crow,current().caught.join()]") == [1, "hunt", "done", "wolf"]
    # Nothing is written until the player changes something. Then what was there is kept aside.
    assert page.evaluate(stored(KEY)) == saved
    assert page.evaluate(COPIES) == []
    page.evaluate("setStatus('lute','done')")
    now = json.loads(page.evaluate(stored(KEY)))["profiles"][0]
    assert [now["zone"], now["status"], now["caught"]] == ["hunt", {"crow": "done", "lute": "done"}, ["wolf"]], now
    assert page.evaluate(COPIES) == [saved]
    page.reload()
    expect(page.locator("#title")).to_be_visible()
    expect(page.locator("#alert")).to_be_hidden()
    assert page.evaluate("current().status.lute") == "done"
    assert not errors, errors
    context.close()


def lossy(browser):
    """A mark in a state that this version does not know cannot be shown. The page does not say that it is kept."""
    saved = json.dumps({"profiles": [{**PROFILE, "status": {"crow": "done", "lute": "later"}}], "active": 0})
    context, page, errors = opened(browser, saved)
    expect(page.locator("#alert")).to_contain_text("ya no valía")
    expect(page.locator("#alert")).to_contain_text("copia")
    expect(page.locator("#alert")).not_to_contain_text("lo marcado se conserva")
    assert page.evaluate("current().status") == {"crow": "done"}
    page.evaluate("setStatus('rust','done')")
    assert page.evaluate(COPIES) == [saved]
    assert not errors, errors
    context.close()


def copies(browser):
    """Two repairs and starting over: three values kept aside, and none of them written over."""
    first = json.dumps({"profiles": [{**PROFILE, "zone": "gone"}], "active": 0})
    context, page, errors = opened(browser, first)
    page.evaluate("setStatus('lute','done')")
    second = json.dumps({"profiles": [{**json.loads(page.evaluate(stored(KEY)))["profiles"][0], "target": "gone"}], "active": 0})
    page.evaluate(STORE, [KEY, second])
    page.reload()
    expect(page.locator("#alert")).to_contain_text("ya no valía")
    page.evaluate("setStatus('rust','done')")
    assert page.evaluate(COPIES) == [first, second]
    third = page.evaluate(stored(KEY))[:60]
    page.evaluate(STORE, [KEY, third])
    page.reload()
    page.locator("#restart").click()
    expect(page.locator("#restart")).to_be_hidden()
    assert page.evaluate(COPIES) == [first, second, third]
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
    assert page.evaluate(COPIES) == [saved]
    # What was marked while it could not be saved is not lost either.
    assert json.loads(page.evaluate(stored(KEY)))["profiles"][0]["status"] == {"lute": "done"}
    # Starting over is not a warning that stays: what the page says next is seen.
    page.evaluate("announce('Registro leído.')")
    expect(page.locator("#alert")).to_have_text("Registro leído.")
    page.reload()
    expect(page.locator("#title")).to_be_visible()
    expect(page.locator("#alert")).to_be_hidden()
    expect(restart).to_be_hidden()
    assert page.evaluate("current().status.lute") == "done"
    assert not errors, errors
    context.close()


def replaced(browser):
    """The button goes with its warning. Under another warning nobody would know what it starts over."""
    context, page, errors = opened(browser, json.dumps({"profiles": [PROFILE], "active": 0})[:60])
    expect(page.locator("#restart")).to_be_visible()
    page.evaluate("message('No se pudo abrir Client.txt. Si cambió de carpeta, olvídalo y vuelve a elegirlo.')")
    expect(page.locator("#restart")).to_be_hidden()
    assert not errors, errors
    context.close()


def broken_code(browser):
    """The page itself fails while reading healthy progress, as with one of its files from before an update.
    Nothing is wrong with what was saved: it stays as it is and nothing offers to start over."""
    saved = json.dumps({"profiles": [PROFILE], "active": 0})
    with tempfile.TemporaryDirectory() as folder:
        site = Path(folder) / "site"
        shutil.copytree(ROOT / "site", site)
        with open(site / "src/campaign.js", "a", encoding="utf-8") as script:
            script.write("\nCampaign.mend=()=>{throw Error('code')};\n")
        context, page, errors = opened(browser, saved, site)
        expect(page.locator("#alert")).to_contain_text("No se pudo recuperar")
        expect(page.locator("#restart")).to_be_hidden()
        page.evaluate("setStatus('lute','done')")
        assert page.evaluate(stored(KEY)) == saved
        assert page.evaluate(COPIES) == []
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
    assert page.evaluate(COPIES) == []
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT.parent / "atlas/browsers"))
    failed = []
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        # Every case runs, so that one that fails does not hide the next.
        for case in [mended, lossy, copies, unreadable, replaced, broken_code, healthy]:
            try:
                case(browser)
            except AssertionError as error:
                failed.append(case.__name__ + ": " + (str(error).strip().splitlines() or ["assert"])[0])
        browser.close()
    if failed:
        raise SystemExit("FAILED\n" + "\n".join(failed))
    print("OK: progress mended field by field, marks that cannot be kept, copies that pile up, starting over, a failure of the page and healthy progress left alone")
