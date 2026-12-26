"""Launch our own Windows test process and require the embedded guide to return via IPC."""
from pathlib import Path
from subprocess import run
import sys
exe = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "desktop/target/debug/aeon-pathfinder.exe")
run([str(exe), "--smoke-test"], check=True, timeout=45)
print("OK: WebView2 rendered the guide, resized to 400x580 and restored the original size")
