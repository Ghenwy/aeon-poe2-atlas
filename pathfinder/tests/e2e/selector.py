"""Drive the Windows file picker owned by the test EXE only. No global input."""
import ctypes as c
from ctypes import wintypes as w
from pathlib import Path
import tempfile
import time

from windows import desktop, temporary_profile, expect, sync_playwright

user = c.WinDLL("user32", use_last_error=True)
user.FindWindowExW.restype = w.HWND
user.FindWindowExW.argtypes = [w.HWND, w.HWND, w.LPCWSTR, w.LPCWSTR]
user.GetWindowThreadProcessId.argtypes = [w.HWND, c.POINTER(w.DWORD)]
user.SendMessageTimeoutW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM, w.UINT, w.UINT,
                                     c.POINTER(c.c_size_t)]
user.PostMessageW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM]
user.GetDlgItem.restype = w.HWND
user.GetDlgItem.argtypes = [w.HWND, c.c_int]
user.IsWindowVisible.argtypes = [w.HWND]
user.GetClassNameW.argtypes = [w.HWND, w.LPWSTR, c.c_int]
child_callback = c.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
user.EnumChildWindows.argtypes = [w.HWND, child_callback, w.LPARAM]


def choose(pid, path):
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        hwnd = None
        while hwnd := user.FindWindowExW(None, hwnd, "#32770", "Selecciona Client.txt"):
            owner = w.DWORD()
            user.GetWindowThreadProcessId(hwnd, c.byref(owner))
            if owner.value != pid:
                continue
            edits = []

            @child_callback
            def find_edit(control, _):
                cls = c.create_unicode_buffer(64)
                user.GetClassNameW(control, cls, len(cls))
                if cls.value == "Edit" and user.IsWindowVisible(control):
                    edits.append(control)
                return True

            user.EnumChildWindows(hwnd, find_edit, 0)
            button = user.GetDlgItem(hwnd, 1)
            if len(edits) != 1 or not button:
                continue
            # Set and verify the file name before clicking Open in this dialog.
            name = c.create_unicode_buffer(str(path))
            result = c.c_size_t()
            if not user.SendMessageTimeoutW(edits[0], 0x000C, 0, c.addressof(name),
                                            2, 2000, c.byref(result)):
                raise c.WinError(c.get_last_error())
            value = c.create_unicode_buffer(len(name))
            if not user.SendMessageTimeoutW(edits[0], 0x000D, len(value), c.addressof(value),
                                            2, 2000, c.byref(result)) or value.value != str(path):
                raise RuntimeError("Unexpected filename")
            if not user.PostMessageW(button, 0x00F5, 0, 0):
                raise c.WinError(c.get_last_error())
            return
        time.sleep(0.05)
    raise RuntimeError("File dialog of the test instance not found")


def check(page, pid, path):
    page.click("#new")
    page.fill("#alias", "Ensayo")
    page.click("#profileForm button.gold")
    page.click("#log summary")
    page.click("#start")
    choose(pid, path)
    expect(page.locator("#stop")).to_be_enabled(timeout=8000)
    expect(page.locator("#title")).to_have_text("La orilla del río")
    expect(page.locator("#total")).to_have_text("0 / 5")
    print("connected, previous scene ignored", flush=True)
    for line, title in [
        ("[SCENE] Set Source [Hunting Grounds]", "Terrenos de caza"),
        ("[INFO Client 1] #test: [SCENE] Set Source [Clearfell]", "Terrenos de caza"),
        ("[SCENE] Set Source [Villafrey]", "Villafrey"),
        ("[SCENE] Set Source [Other]", "Zona sin identificar"),
        ("[SCENE] Set Source [The Grim Tangle]", "El enredo sombrío"),
    ]:
        with path.open("a", encoding="utf-8") as file:
            file.write(line + "\n")
        if line.startswith("[INFO"):
            # This is a bounded negative observation, not proof that poll ran.
            until = time.monotonic() + 1.5
            while time.monotonic() < until:
                assert page.inner_text("#title") == title
                time.sleep(0.1)
        expect(page.locator("#title")).to_have_text(title)
        expect(page.locator("#total")).to_have_text("0 / 5")
        if title == "Zona sin identificar":
            expect(page.locator("#forward")).to_be_disabled()
            expect(page.locator(".step")).to_have_count(0)
        print(title, "0/5", flush=True)
    page.click("#stop")
    expect(page.locator("#logState")).to_have_text("Desconectado")
    page.select_option("#evidence", "0")
    expect(page.locator("#needle")).to_have_text("↑ N")
    page.click("#rejectCue")
    expect(page.locator("#rose")).to_be_hidden()
    page.click("#resetCue")
    expect(page.locator("#total")).to_have_text("0 / 5")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="aeon-selector-") as directory:
        path = Path(directory) / "Client.txt"
        path.write_text("[SCENE] Set Source [The Grelwood]\n", encoding="utf-8")
        with temporary_profile() as folder, sync_playwright() as runtime:
            with desktop(runtime, folder) as (page, pid):
                check(page, pid, path)
    print("OK: native picker, reader, guide, disconnect, compass and cleanup")
