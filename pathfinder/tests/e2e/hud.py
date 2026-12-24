"""Only AEON test windows outside the desktop. No system input events."""
import ctypes as c
from ctypes import wintypes as wt
from pathlib import Path
import sys
from windows import desktop, temporary_profile, expect, sync_playwright


def offscreen_hit_test(pid):
    """Use only the two windows of this isolated debug host. No input events."""
    user = c.windll.user32
    user.WindowFromPoint.argtypes = [wt.POINT]
    user.WindowFromPoint.restype = wt.HWND
    user.GetAncestor.argtypes = [wt.HWND, wt.UINT]
    user.GetAncestor.restype = wt.HWND
    user.GetForegroundWindow.restype = wt.HWND
    user.SetWindowPos.argtypes = [wt.HWND, wt.HWND, c.c_int, c.c_int, c.c_int, c.c_int, wt.UINT]
    user.ShowWindow.argtypes = [wt.HWND, c.c_int]
    user.GetWindowRect.argtypes = [wt.HWND, c.POINTER(wt.RECT)]
    user.IsWindowVisible.argtypes = [wt.HWND]
    user.GetWindowThreadProcessId.argtypes = [wt.HWND, c.POINTER(wt.DWORD)]
    user.GetWindowTextW.argtypes = [wt.HWND, wt.LPWSTR, c.c_int]
    user.SetWindowLongW.argtypes = [wt.HWND, c.c_int, c.c_long]
    user.GetWindowLongW.argtypes = [wt.HWND, c.c_int]
    windows = {}

    @c.WINFUNCTYPE(c.c_int, c.c_void_p, c.c_void_p)
    def inspect(hwnd, _):
        owner = wt.DWORD()
        user.GetWindowThreadProcessId(hwnd, c.byref(owner))
        if owner.value == pid:
            title = c.create_unicode_buffer(256)
            user.GetWindowTextW(hwnd, title, len(title))
            if title.value in ("AEON · Brújula", "AEON POE2 PathFinder"):
                windows[title.value] = hwnd
        return True

    assert user.EnumWindows(inspect, 0)
    main, hud = windows["AEON POE2 PathFinder"], windows["AEON · Brújula"]
    assert not user.IsWindowVisible(main) and not user.IsWindowVisible(hud)
    left = user.GetSystemMetrics(76) - 3200  # SM_XVIRTUALSCREEN
    top = user.GetSystemMetrics(77) - 2400
    origin = user.GetForegroundWindow()
    point = wt.POINT(left + 130, top + 110)
    style = user.GetWindowLongW(hud, -20)
    # WS_EX_TRANSPARENT, LAYERED, NOACTIVATE and TOPMOST
    assert style & 0x20 and style & 0x80000 and style & 0x8000000 and style & 8, hex(style)

    def hit():
        return user.GetAncestor(user.WindowFromPoint(point), 2)  # GA_ROOT

    try:
        # Keep test windows outside the virtual screen. Never move the pointer.
        for handle, delta in [(main, 0), (hud, 70)]:
            assert user.SetWindowPos(handle, -1, left + delta, top + delta, 0, 0, 0x11)
            rect = wt.RECT()
            assert user.GetWindowRect(handle, c.byref(rect))
            assert rect.right < user.GetSystemMetrics(76) and rect.bottom < user.GetSystemMetrics(77)
            assert rect.left < point.x < rect.right and rect.top < point.y < rect.bottom
            user.ShowWindow(handle, 4)  # SW_SHOWNOACTIVATE
            assert user.IsWindowVisible(handle)
            assert hit() == main, "Test panel not reachable"
        assert origin == user.GetForegroundWindow(), "Focus changed during the check"
        # Negative control on this offscreen debug HUD only. It must actually
        # intercept the point when it loses click-through. Restore immediately.
        assert user.SetWindowLongW(hud, -20, style & ~0x20)
        assert hit() == hud, "Negative control does not intercept the point"
        assert user.SetWindowLongW(hud, -20, style)
        assert hit() == main
        print("OK: Win32 hit test, main / main / HUD control / main. Focus unchanged.")
    finally:
        user.ShowWindow(hud, 0)
        user.ShowWindow(main, 0)
        user.SetWindowLongW(hud, -20, style)


def exercise(runtime, folder, exe, image):
    path = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    path.parent.mkdir(parents=True)
    path.write_text("[SCENE] Set Source [Mausoleo del pretor]\n", encoding="utf-8")
    errors = []
    with desktop(runtime, folder, hidden=True, executable=exe) as (page, pid):
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        expect(page.locator("#autoZone")).to_have_text("Usar Client.txt de Steam")
        page.click("#autoZone")
        expect(page.locator("#title")).to_have_text("Mausoleo del pretor")
        page.click("#compact")
        before = page.evaluate("JSON.stringify(localStorage)")
        page.set_input_files("#tabFile", image)
        expect(page.locator("#tabArrow")).to_have_text("←")
        expect(page.locator("#panel-dial")).to_have_attribute("aria-label", "←")
        expect(page.locator("#tabArrow")).to_be_in_viewport()
        button = page.locator("#playHud")
        expect(button).to_be_in_viewport()
        with page.context.expect_page(timeout=8000) as popup:
            button.click()
        hud = popup.value
        hud.on("pageerror", lambda exc: errors.append(str(exc)))
        expect(button).to_be_enabled()
        expect(button).to_have_attribute("aria-pressed", "true")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "←")
        expect(hud.locator("#target")).to_have_text("Rueda · salida SO")
        expect(hud.locator("#shaft")).to_have_attribute("transform", "rotate(270 50 50)")
        expect(hud.locator("#state")).to_have_text("Explorar")
        expect(hud.locator("#zone")).to_have_text("Mausoleo del pretor")
        assert hud.evaluate("() => Math.abs(innerWidth-316) <= 1 && Math.abs(innerHeight-108) <= 1")
        assert hud.evaluate("() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight")
        offscreen_hit_test(pid)
        assert page.evaluate("JSON.stringify(localStorage)") == before
        # Simulate age inside this one WebView, without changing the OS clock.
        hud.evaluate("() => {const real = Date.now; Date.now=()=>real()+31000;}")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
        expect(hud.locator("#target")).to_have_text("Actualiza la referencia")
        page.set_input_files("#tabFile", image)
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", "probe")
        with path.open("a", encoding="utf-8") as file:
            file.write("[SCENE] Set Source [Tomb of the Consort]\n")
        expect(hud.locator("#zone")).to_have_text("Tumba de la consorte")
        expect(hud.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
        expect(hud.locator("#shaft")).to_have_attribute("visibility", "hidden")
        expect(hud.locator("#target")).not_to_contain_text("Rueda")
        with hud.expect_event("close", timeout=5000):
            button.click()
        expect(button).to_have_attribute("aria-pressed", "false")
        with page.context.expect_page(timeout=8000) as popup:
            button.click()
        second = popup.value
        expect(second.locator("#zone")).to_have_text("Tumba de la consorte")
        expect(second.locator("#dial")).to_have_attribute("aria-label", "Sin rumbo")
        assert hud.is_closed()
        # Leave it open, closing main must not orphan the second window.
        assert not errors, errors
    print("OK: native HUD, compass, scene change, close without orphan process")


if __name__ == "__main__":
    exe, image = [Path(arg).resolve(strict=True) for arg in sys.argv[1:]]
    with temporary_profile() as folder, sync_playwright() as runtime:
        exercise(runtime, folder, exe, image)
