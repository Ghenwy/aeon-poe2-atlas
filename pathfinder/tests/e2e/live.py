"""Exercise automatic reconnect with an isolated saved selection and synthetic scenes."""
import ctypes as c
from pathlib import Path
import sys
from windows import desktop, temporary_profile, expect, sync_playwright


def check_topmost(pid, expected):
    user = c.windll.user32
    states = []

    @c.WINFUNCTYPE(c.c_int, c.c_void_p, c.c_void_p)
    def inspect(hwnd, _):
        handle, owner = c.c_void_p(hwnd), c.c_ulong()
        user.GetWindowThreadProcessId(handle, c.byref(owner))
        if owner.value == pid:
            title = c.create_unicode_buffer(256)
            user.GetWindowTextW(handle, title, len(title))
            if title.value == "AEON POE2 PathFinder":
                states.append((bool(user.GetWindowLongW(handle, -20) & 8), bool(user.IsWindowVisible(handle))))
        return True

    assert user.EnumWindows(inspect, 0) and states == [(expected, False)], states


def exercise(runtime, folder, exe):
    path = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    path.parent.mkdir(parents=True)
    selection = Path(folder) / "aeon-client.path"
    path.write_text("[SCENE] Set Source [Tomb of the Consort]\n"
                    "[INFO Client 1] #example: [SCENE] Set Source [Clearfell]\n", encoding="utf-8")
    with desktop(runtime, folder, hidden=True, executable=exe) as (page, pid):
        expect(page.locator("#pin")).to_be_enabled()
        check_topmost(pid, True)
        expect(page.locator("#autoZone")).to_have_text("Usar Client.txt de Steam")
        expect(page.locator("#title")).to_have_text("Terrenos de caza")
        assert not selection.exists()
        page.click("#autoZone")
        expect(page.locator("#title")).to_have_text("Tumba de la consorte")
        assert Path(selection.read_text(encoding="utf-8")) == path
        expect(page.locator("#liveState")).to_contain_text("Última escena")
        page.click("#compact")
        expect(page.locator("#gameArrow")).to_be_hidden()
        for scene, title, act in [
            ("Cemetery of the Eternals", "Cementerio de los eternos", 1),
            ("Mausoleo del pretor", "Mausoleo del pretor", 1),
            ("The Vastiri Outskirts", "Alrededores del Vastiri", 2),
            ("Yermo infestado", "Yermo infestado", 3),
            ("Eye of Hinekora", "El ojo de Hinekora", 4),
            ("The Cisterns", "Las cisternas", 5),
            ("Doryani's Dream", "El sueño de Doryani", 6),
            ("Other", "Zona sin identificar", None),
        ]:
            with path.open("a", encoding="utf-8") as file:
                file.write(f"[SCENE] Set Source [{scene}]\n")
            expect(page.locator("#title")).to_have_text(title)
            expect(page.locator("#total")).to_have_text("0 / 5")
            expect(page.locator("#gameArrow")).to_be_hidden()
            if act == 2:
                page.click("#bearingPad [data-side=NE]")
                page.click("#bearingPad [data-side=NO]")
                expect(page.locator("#gameArrow")).to_be_hidden()
                expect(page.locator("#passOpen")).to_be_hidden()
            if act != 1:
                expect(page.locator(".step")).to_have_count(0)
            # Exercise the menu message inside this WebView only. No global
            # registration, synthetic system key, capture or game input.
            before = page.evaluate("JSON.stringify(localStorage)")
            for visible in (True, False):
                page.evaluate("window.dispatchEvent(new Event('aeon-menu'))")
                dialog = page.locator("#menu" if act == 1 else "#navigator")
                if visible:
                    expect(dialog).to_be_visible()
                    if act != 1:
                        expect(page.locator("#atlasAct")).to_have_value(str(act or 1))
                        if act:
                            expect(page.locator("#atlasZone option:checked")).to_have_text(title)
                        else:
                            expect(page.locator("#atlasZone")).to_have_value("")
                else:
                    expect(dialog).to_be_hidden()
            assert page.evaluate("JSON.stringify(localStorage)") == before
            if act:
                page.click("#openAtlas")
                expect(page.locator("#atlasAct")).to_have_value(str(act))
                expect(page.locator("#atlasZone option:checked")).to_have_text(title)
                page.click("#closeAtlas")
            if scene == "Mausoleo del pretor":
                if page.locator("#tabCompass").is_visible():
                    page.click("#tabManual")
                page.click("#bearingPad [data-side=SO]")
                page.click("#passOpen")
                expect(page.locator("#gameArrow")).to_have_text("↗")
                expect(page.locator("#gameArrow")).to_be_in_viewport()
        page.uncheck("#pin")
        expect(page.locator("#pin")).to_be_enabled()
        check_topmost(pid, False)
    assert selection.exists()
    path.write_text("[SCENE] Set Source [Cemetery of the Eternals]\n", encoding="utf-8")
    with desktop(runtime, folder, hidden=True, executable=exe) as (page, pid):
        expect(page.locator("#title")).to_have_text("Cementerio de los eternos")
        expect(page.locator("#pin")).to_be_enabled()
        check_topmost(pid, False)
        page.check("#pin")
        expect(page.locator("#pin")).to_be_enabled()
        check_topmost(pid, True)
        page.click("#autoZone")
        expect(page.locator("#autoZone")).to_be_enabled()
        assert not selection.exists()
    path.write_text("[SCENE] Set Source [Freythorn]\n", encoding="utf-8")
    with desktop(runtime, folder, hidden=True, executable=exe) as (page, pid):
        expect(page.locator("#pin")).to_be_enabled()
        expect(page.locator("#autoZone")).to_have_text("Usar Client.txt de Steam")
        expect(page.locator("#stop")).to_be_disabled()
        expect(page.locator("#title")).to_have_text("Cementerio de los eternos")
        check_topmost(pid, True)


if __name__ == "__main__":
    with temporary_profile() as folder, sync_playwright() as runtime:
        exercise(runtime, folder, Path(sys.argv[1]).resolve(strict=True))
    print("OK: Win32 topmost on/off/on, automatic start and restart, I-VI, unknown, forget")
