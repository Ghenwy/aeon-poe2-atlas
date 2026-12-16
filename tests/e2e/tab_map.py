"""Opt-in local design replay. Supply five TAB PNGs, optionally two more without TAB.
No screenshots, filenames, pixels, game process or player logs are recorded.
"""
from pathlib import Path
import sys
from windows import desktop, temporary_profile, expect, sync_playwright


def exercise(page, files):
    page.select_option("#zone", "cemetery")
    page.click("#compact")
    before = page.evaluate("JSON.stringify(localStorage)")
    assert page.locator("#tabFile").count() == 1, "Missing desktop TAB reader"
    assert not page.locator("#tabArrow").is_visible()
    page_errors = []
    page.on("pageerror", lambda e: page_errors.append(str(e)))

    def submit(index, state):
        page.set_input_files("#tabFile", files[index])
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", state)
        expect(page.locator("#tabFile")).to_have_value("")
        expect(page.locator("#total")).to_have_text("0 / 5")
        print(index + 1, page.inner_text("#tabResult").replace("\n", " · "))

    # The visible landmarks were recorded before implementation. The directions
    # below are regression checks, not independent evidence of walkability.
    expect(page.locator("#tabOpen")).to_have_css("color", "rgb(33, 27, 20)")
    submit(0, "explore")
    expect(page.locator("#tabArrow")).to_have_text("↑")
    expect(page.locator("#tabTarget")).to_contain_text("Explorar")
    expect(page.locator("#tabResult")).not_to_contain_text("Mausoleo")
    expect(page.locator("#tabResult")).not_to_contain_text("consorte")
    expect(page.locator("#tabMessage")).not_to_contain_text("compatibles")
    submit(1, "explore")
    expect(page.locator("#tabMessage")).to_contain_text("Contornos compatibles")
    expect(page.locator("#tabArrow")).to_have_text("↖")
    expect(page.locator("#tabTarget")).to_contain_text("Explorar")
    submit(2, "here")
    expect(page.locator("#tabMessage")).to_contain_text("Contornos compatibles")
    expect(page.locator("#tabTarget")).to_contain_text("Tumba de la consorte")
    expect(page.locator("#tabArrow")).to_be_hidden()
    submit(3, "route")
    expect(page.locator("#tabMessage")).to_contain_text("Contornos compatibles")
    expect(page.locator("#tabArrow")).to_be_in_viewport()
    expect(page.locator("#tabArrow")).to_have_text("↓")
    expect(page.locator("#tabExtras")).to_contain_text("tramo incierto")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    expect(page.locator("#tabTarget")).to_contain_text("Tumba de la consorte")
    expect(page.locator("#tabResult")).to_contain_text("Mausoleo del pretor")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    page.click("#tabClear")
    submit(3, "route")
    expect(page.locator("#tabMessage")).not_to_contain_text("compatibles")
    page.set_input_files("#tabFile", {"name":"invalid.png", "mimeType":"image/png", "buffer":b"invalid"})
    expect(page.locator("#tabCompass")).to_have_attribute("data-state", "invalid")
    expect(page.locator("#tabArrow")).to_be_hidden()
    for index in range(5, len(files)):
        submit(index, "unsupported")
        expect(page.locator("#tabArrow")).to_be_hidden()
    submit(4, "mismatch")
    expect(page.locator("#tabArrow")).to_be_hidden()
    page.select_option("#zone", "tomb")
    submit(4, "located")
    expect(page.locator("#tabArrow")).to_be_hidden()
    expect(page.locator("#tabResult")).to_contain_text("Cementerio")
    page.click("#tabClear")
    expect(page.locator("#tabCompass")).to_have_attribute("data-state", "idle")
    page.select_option("#zone", "cemetery")
    # Change the active destination. Draven alone may not inherit the Tumba arrow.
    page.click("#options")
    page.check("[name=mode][value=focus]")
    page.select_option("#target", "draven")
    page.click("#apply")
    submit(3, "marker")
    expect(page.locator("#tabArrow")).to_be_hidden()
    expect(page.locator("#tabTarget")).to_have_text("Mausoleo del pretor")
    expect(page.locator("#tabExtras")).to_be_empty()
    page.select_option("#profile", label="Duelista")
    expect(page.locator("#tabCompass")).to_be_hidden()
    page.select_option("#zone", "mausoleum")
    expect(page.locator("#tabCompass")).to_be_visible()
    expect(page.locator("#tabArrow")).to_be_hidden()
    page.click("#tabManual")
    page.click("#bearingPad [data-side=SO]")
    page.click("#passOpen")
    expect(page.locator("#gameArrow")).to_have_text("↗")
    assert not page_errors, page_errors


def revisit(page, folder, exterior):
    # The hidden debug host resolves Steam exclusively within its temporary profile.
    path = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    path.parent.mkdir(parents=True)
    line = "[SCENE] Set Source [Cemetery of the Eternals]\n"
    path.write_text(line, encoding="utf-8")
    page.reload()
    expect(page.locator("#autoZone")).to_have_text("Usar Client.txt de Steam")
    page.click("#autoZone")
    expect(page.locator("#title")).to_have_text("Cementerio de los eternos")
    for scene in (line, "[SCENE] Set Source [Unknown]\n"):
        page.set_input_files("#tabFile", exterior)
        expect(page.locator("#tabArrow")).to_have_text("↓")
        expect(page.locator("#tabMessage")).not_to_contain_text("compatibles")
        with path.open("a", encoding="utf-8") as file:
            file.write(scene)
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", "idle")
        expect(page.locator("#tabArrow")).to_be_hidden()
        expect(page.locator("#total")).to_have_text("0 / 5")
    expect(page.locator("#tabCompass")).to_be_hidden()
    expect(page.locator("#title")).to_have_text("Zona sin identificar")
    page.click("#autoZone")
    expect(page.locator("#autoZone")).to_have_text("Usar Client.txt de Steam")
    print("OK: repeated scene and unknown scene both clear the PNG bearing")


def stability(page, files):
    script = Path(__file__).with_name("tab_invariance.js").read_text(encoding="utf-8-sig")
    picker = page.evaluate_handle("""() => {
        const input = document.createElement('input');
        input.type = 'file';
        return input;
    }""").as_element()
    timings = []
    moved = levels = 0
    for i, file in enumerate(files):
        picker.set_input_files(file)
        probe = picker.evaluate(script, i)
        moved += probe["shifts"]
        levels += probe["levels"]
        if i < 5:
            timings.extend(probe["times"])
    assert moved == 85 and levels == 15 * len(files)
    timings.sort()
    print(f"Stable shifts {moved}, brightness {levels}. TAB core only, "
          f"n={len(timings)}, P95={timings[-(len(timings)//20+1)]} ms, max={max(timings)} ms")


if __name__ == "__main__":
    if len(sys.argv) not in (7, 9):
        raise SystemExit("Required: executable (or --dist), start, partial, door, exterior, interior")
    files = [Path(f).resolve(strict=True) for f in sys.argv[2:]]
    with sync_playwright() as runtime:
        if sys.argv[1] in ("--dist", "--stability"):
            browser = runtime.chromium.launch()
            page = browser.new_page(viewport={"width": 340, "height": 580})
            page.goto((Path(__file__).resolve().parents[2] / "dist/index.html").as_uri())
            # Observe aggregate alignment counts in Chromium only. Leave inputs, logic and results intact.
            page.evaluate("""() => {
                const analyze = TabRoute.analyze;
                window.alignment = [];
                TabRoute.analyze = (...args) => {
                    const result = analyze(...args);
                    const r = result.registration;
                    if (r?.state === 'aligned') window.alignment.push([r.count, r.matched, r.alternate]);
                    return result;
                };
            }""")
            exercise(page, files)
            counts = page.evaluate("window.alignment")
            print("Common field / aligned / strongest displaced control", counts)
            assert len(counts) == 3 and all(matched > control for _, matched, control in counts)
            if sys.argv[1] == "--stability":
                stability(page, files)
            browser.close()
        else:
            exe = Path(sys.argv[1]).resolve(strict=True)
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe, hidden=True) as (page, _):
                exercise(page, files)
                revisit(page, folder, files[3])
        print("OK: offline TAB design replay")
