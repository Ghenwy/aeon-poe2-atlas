"""Exercise only our isolated Windows debug executable. No game input or real log."""
from contextlib import contextmanager
import ctypes
import os
from pathlib import Path
import subprocess as sp
import tempfile
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
EXE = ROOT / "desktop/target/debug/aeon-pathfinder.exe"


@contextmanager
def desktop(runtime, folder, *, hidden=False, executable=EXE):
    # WebView2 chooses a local debugging port for this test instance only.
    env = dict(os.environ, WEBVIEW2_USER_DATA_FOLDER=folder,
               WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS="--remote-debugging-port=0")
    port_file = Path(folder) / "EBWebView/DevToolsActivePort"
    port_file.unlink(missing_ok=True)
    args = [str(executable)] + (["--test-hidden"] if hidden else [])
    with sp.Popen(args, env=env) as process:
        try:
            deadline = time.monotonic() + 15
            while not port_file.exists() or not port_file.stat().st_size:
                if process.poll() is not None or time.monotonic() > deadline:
                    raise RuntimeError("Test WebView2 did not start")
                time.sleep(0.05)
            port = int(port_file.read_text().splitlines()[0])
            browser = runtime.chromium.connect_over_cdp(f"http://127.0.0.1:{port}", timeout=10000)
            context = browser.contexts[0]
            page = context.pages[0] if context.pages else context.wait_for_event("page", timeout=5000)
            page.set_default_timeout(5000)
            expect(page.locator("#title")).to_be_visible()
            assert page.evaluate("typeof window.__TAURI__?.core?.invoke") == "function"
            try:
                yield page, process.pid
            finally:
                browser.close()
        finally:
            # Close only the test process by its own window, allowing storage to flush.
            user = ctypes.windll.user32

            @ctypes.WINFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)
            def close(hwnd, _):
                pid = ctypes.c_ulong()
                user.GetWindowThreadProcessId(ctypes.c_void_p(hwnd), ctypes.byref(pid))
                if pid.value == process.pid:
                    title = ctypes.create_unicode_buffer(256)
                    user.GetWindowTextW(ctypes.c_void_p(hwnd), title, len(title))
                    if title.value == "AEON POE2 PathFinder":
                        user.PostMessageW(ctypes.c_void_p(hwnd), 0x0010, 0, 0)
                return True

            if process.poll() is None:
                user.EnumWindows(close, 0)
                try:
                    process.wait(timeout=5)
                except sp.TimeoutExpired:
                    process.kill()
                    raise


def route(page):
    expect(page.locator("#title")).to_have_text("Terrenos de caza")
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.click("#title")
    page.wait_for_function("document.hasFocus()")
    page.keyboard.press("F8")
    expect(page.locator("#menu")).to_be_visible()
    page.select_option("#sort", "near")
    page.keyboard.press("Escape")
    page.keyboard.press("F8")
    expect(page.locator("#sort")).to_have_value("priority")
    page.select_option("#scope", "act")
    page.select_option("#sort", "near")
    page.select_option("#limit", "2")
    page.click("#apply")
    expect(page.locator(".step b")).to_have_text(["El cuervo repicador", "Ritual driádico"])
    page.keyboard.press("F8")
    page.click("#resetFilters")
    page.click("#apply")
    expect(page.locator(".step")).to_have_count(3)
    page.click("#forward")
    expect(page.locator("#unclaimed")).to_contain_text("+30 de espíritu")
    page.click("#prioritize")
    page.get_by_role("button", name="Ver Villafrey", exact=True).click()
    page.get_by_role("button", name="Marcar hecho", exact=True).click()
    expect(page.locator("#total")).to_have_text("0 / 5")
    page.get_by_role("button", name="Confirmar mejora", exact=True).click()
    expect(page.locator("#total")).to_have_text("1 / 5")


@contextmanager
def temporary_profile():
    profile = tempfile.TemporaryDirectory(prefix="aeon-webview-test-")
    try:
        yield profile.name
    finally:
        # WebView2 can retain its lock briefly after the host has exited.
        deadline = time.monotonic() + 10
        while True:
            try:
                profile.cleanup()
                break
            except OSError as error:
                # WebView2 can still flush files (directory not empty, WinError 145).
                if error.winerror not in (5, 32, 145) or time.monotonic() >= deadline:
                    raise
                time.sleep(0.1)


def main():
    with temporary_profile() as folder, sync_playwright() as runtime:
        with desktop(runtime, folder) as (page, _):
            route(page)
        with desktop(runtime, folder) as (page, _):
            expect(page.locator("#title")).to_have_text("Villafrey")
            expect(page.locator("#total")).to_have_text("1 / 5")
            page.select_option("#profile", label="Duelista")
            expect(page.locator("#total")).to_have_text("0 / 5")
            page.select_option("#profile", label="Bruja")
            expect(page.locator("#total")).to_have_text("1 / 5")
            print("OK: AEON.exe, local F8, preferences, spirit, restart and profiles")


if __name__ == "__main__":
    main()
