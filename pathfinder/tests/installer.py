"""Install, open and uninstall the Windows download for real, without touching a button.

    python tests/installer.py desktop/target/descarga/AEON-PathFinder-Instalador.exe

It stops if AEON is already installed in this account. Where somebody plays with it, use a build
with its own identifier: see README.md."""
from contextlib import suppress
import os
from pathlib import Path
import re
from subprocess import run
import sys
import time
import winreg

APP = Path(__file__).resolve().parents[1]
NAME = "AEON POE2 PathFinder"
REPO = "https://github.com/Ghenwy/aeon-poe2-atlas"
KEY = r"Software\Microsoft\Windows\CurrentVersion\Uninstall" + "\\" + NAME
IDENTIFIER, TRIAL = "dev.ghenwy.aeonpathfinder", "dev.ghenwy.aeonpathfinder.ensayo"


def entry():
    """What Windows shows in the list of installed applications."""
    with suppress(FileNotFoundError), winreg.OpenKey(winreg.HKEY_CURRENT_USER, KEY) as key:
        return {name: value for name, value, _ in (winreg.EnumValue(key, i) for i in range(winreg.QueryInfoKey(key)[1]))}


def shortcuts():
    """Where the shortcuts of the desktop and the Start menu lead. The folders may have been moved."""
    script = f"""$s=New-Object -ComObject WScript.Shell
        foreach($f in 'Desktop','Programs'){{$l=Join-Path ([Environment]::GetFolderPath($f)) '{NAME}.lnk'
        if(Test-Path $l){{$s.CreateShortcut($l).TargetPath}}else{{'-'}}}}"""
    shell = run(["powershell", "-NoProfile", "-Command", script], capture_output=True, text=True, check=True)
    return shell.stdout.split("\n")[:2]


def main(installer):
    if entry():
        raise SystemExit("AEON ya está instalado en esta cuenta: no se toca")
    program = APP / "desktop/target/release/aeon-pathfinder.exe"
    trial = TRIAL.encode() in program.read_bytes()
    if not trial and not os.environ.get("CI"):
        raise SystemExit("Compílalo con otro identificador: este abriría el progreso de quien juega en este PC")
    data = Path(os.environ["LOCALAPPDATA"]) / (TRIAL if trial else IDENTIFIER)

    run([str(installer), "/S"], check=True, timeout=120)
    listed = entry()
    folder = Path(listed["InstallLocation"].strip('"'))
    installed = folder / program.name
    try:
        version = re.search(r'^version = "(.+)"$', (APP / "desktop/Cargo.toml").read_text(encoding="utf-8"), re.M)[1]
        assert (listed["DisplayName"], listed["DisplayVersion"], listed["Publisher"]) == (NAME, version, "Ghenwy"), listed
        assert listed["URLInfoAbout"] == listed["HelpLink"] == listed["URLUpdateInfo"] == REPO, listed
        # The account of whoever plays, so Windows never asks for an administrator.
        assert folder == Path(os.environ["LOCALAPPDATA"]) / NAME, folder
        assert {f.name for f in folder.iterdir()} == {program.name, "LICENCIAS.txt", "uninstall.exe"}, list(folder.iterdir())
        assert installed.read_bytes() == program.read_bytes(), "No es el programa que se ha probado"
        assert [Path(target.strip()) for target in shortcuts()] == [installed, installed], shortcuts()
        run([str(installed), "--smoke-test"], check=True, timeout=45)
        assert data.is_dir()
    finally:
        run([str(folder / "uninstall.exe"), "/S"], check=True, timeout=60)
        # It goes on from a copy of itself, to be able to delete its own file. The list of Windows is the last thing it cleans.
        deadline = time.monotonic() + 30
        while entry() and time.monotonic() < deadline:
            time.sleep(0.2)
    assert entry() is None and not folder.exists(), (entry(), folder)
    assert [target.strip() for target in shortcuts()] == ["-", "-"], shortcuts()
    assert data.is_dir(), "Al desinstalar se ha perdido el progreso"
    print("OK: se instala sin administrador, abre, enlaza el repositorio y al quitarlo conserva el progreso")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
