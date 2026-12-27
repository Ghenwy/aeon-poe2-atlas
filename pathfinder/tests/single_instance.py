"""A second double-click brings back the AEON already open instead of starting another one.

It uses the profile of the executable itself. On a PC where somebody plays with AEON it needs a
build with its own identifier: see README.md."""
import ctypes
from ctypes import wintypes
import os
from pathlib import Path
from subprocess import Popen, TimeoutExpired
import sys
import time

TITLE = "AEON POE2 PathFinder"
TRIAL = b"dev.ghenwy.aeonpathfinder.ensayo"
MINIMIZE, CLOSE = 6, 0x0010
EACH = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
user = ctypes.WinDLL("user32")


def window(process, wait=30):
    """The main window of that process, once it is on screen."""
    found = []

    @EACH
    def look(handle, _):
        pid, title = wintypes.DWORD(), ctypes.create_unicode_buffer(64)
        user.GetWindowThreadProcessId(handle, ctypes.byref(pid))
        user.GetWindowTextW(handle, title, len(title))
        if pid.value == process.pid and title.value == TITLE and user.IsWindowVisible(handle):
            found.append(handle)
        return True

    until(lambda: user.EnumWindows(look, 0) and found, wait, "No se abre la ventana")
    return found[0]


def ready(handle):
    """Whether the page is already inside. The window shows up a moment before."""
    inside = []

    @EACH
    def look(child, _):
        name = ctypes.create_unicode_buffer(64)
        user.GetClassNameW(child, name, len(name))
        inside.append(name.value)
        return True

    user.EnumChildWindows(handle, look, 0)
    return "Chrome_RenderWidgetHostHWND" in inside


def until(condition, wait, message):
    deadline = time.monotonic() + wait
    while not condition():
        if time.monotonic() > deadline:
            raise AssertionError(message)
        time.sleep(0.1)


def main(executable):
    if not os.environ.get("CI") and TRIAL not in executable.read_bytes():
        raise SystemExit("Compílalo con otro identificador: este abriría el progreso de quien juega en este PC")
    # A folder of its own would mean another profile, and those may be open together.
    env = {name: value for name, value in os.environ.items() if name != "WEBVIEW2_USER_DATA_FOLDER"}
    opened = [Popen([str(executable)], env=env)]
    try:
        first = window(opened[0])
        until(lambda: ready(first), 30, "La guía no llega a la ventana")
        user.ShowWindow(first, MINIMIZE)
        until(lambda: user.IsIconic(first), 5, "No se minimiza la ventana")
        opened.append(Popen([str(executable)], env=env))
        try:
            assert opened[1].wait(timeout=15) == 0, "La segunda copia termina con un error"
        except TimeoutExpired:
            raise AssertionError("Quedan dos copias abiertas") from None
        assert opened[0].poll() is None, "Se ha cerrado la primera copia"
        until(lambda: not user.IsIconic(first), 5, "La ventana que ya estaba abierta no vuelve")
    finally:
        for process in opened:
            if process.poll() is None:
                user.PostMessageW(window(process, 5), CLOSE, 0, 0)
                process.wait(timeout=10)
    print("OK: la segunda vez vuelve la ventana que ya estaba abierta")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
