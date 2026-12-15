"""Launch our own Windows test process and require the embedded guide to return via IPC."""
from pathlib import Path
from subprocess import run
exe = Path(__file__).resolve().parents[1] / "desktop/target/debug/aeon-pathfinder.exe"
run([str(exe), "--smoke-test"], check=True, timeout=45)
print("OK: WebView2 loaded the local campaign and reported readiness over the Tauri bridge")
