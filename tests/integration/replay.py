"""Run from the checkout. Only the Tauri command transport and file picker are replaced."""
from pathlib import Path
import subprocess as sp
import tempfile
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]


def prompt(process):
    # The simulator prints the next prompt only after the previous append completes.
    text = ""
    while not text.endswith((" Intro para comprobar: ", " Intro para borrar la prueba. ")):
        char = process.stdout.read(1)
        if not char:
            raise RuntimeError("Simulator ended before the next prompt")
        text += char


def send(process, command=""):
    process.stdin.write(command + "\n")
    process.stdin.flush()


def exercise(browser, simulator, reader):
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def poll():
        send(reader, "poll")
        reset, name = reader.stdout.readline().rstrip("\r\n").split("\t")
        return [reset == "true", name or None]

    page.expose_function("readTail", poll)
    page.add_init_script("""window.reads = 0;
      window.__TAURI__ = {core:{invoke:async cmd=>{
        if(cmd==='choose_log') return true;
        if(['guide_ready','stop_log','pin','resume_log','steam_available'].includes(cmd)) return false;
        if(cmd!=='poll_log') throw Error(cmd);
        const row = await window.readTail();
        window.reads++;
        return row;
      }}};""")
    page.goto((ROOT / "site/index.html").as_uri())
    page.click("#new")
    page.fill("#alias", "Ensayo")
    page.click("#profileForm button.gold")
    page.click("#log summary")
    page.click("#start")
    page.wait_for_function("reads > 0")
    expect(page.locator("#title")).to_have_text("La orilla del río")
    expect(page.locator("#total")).to_have_text("0 / 5")
    for title in ["Terrenos de caza", "Terrenos de caza", "Villafrey",
                  "Zona sin identificar", "El enredo sombrío"]:
        send(simulator)
        prompt(simulator)
        # Also require a fresh read for chat, where the expected title does not change.
        count = page.evaluate("reads")
        page.wait_for_function("n => reads > n", arg=count)
        expect(page.locator("#title")).to_have_text(title)
        expect(page.locator("#total")).to_have_text("0 / 5")
        if title == "Zona sin identificar":
            expect(page.locator(".step")).to_have_count(0)
            expect(page.locator("#forward")).to_be_disabled()
            expect(page.locator("#rose")).to_be_hidden()
        else:
            expect(page.locator("#forward")).to_be_enabled()
        print(title, "0/5")
    page.click("#stop")
    expect(page.locator("#logState")).to_have_text("Desconectado")
    page.reload()
    expect(page.locator("#total")).to_have_text("0 / 5")
    assert not errors, errors
    page.close()


def main():
    pipes = dict(stdin=sp.PIPE, stdout=sp.PIPE, encoding="utf-8", cwd=ROOT)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as runtime:
        exe = Path(folder) / "reader.exe"
        sp.run(["rustc", "--edition=2021", "tests/integration/reader.rs", "-o", str(exe)],
               cwd=ROOT, check=True, timeout=60)
        browser = runtime.chromium.launch()
        with sp.Popen(["node", "tools/replay.mjs"], **pipes) as simulator:
            try:
                simulator.stdout.readline()
                path = Path(simulator.stdout.readline().strip())
                prompt(simulator)
                sample = Path(folder) / "Client.txt"
                sample.write_text("[SCENE] Set Source [Tomb of the Consort]\n", encoding="utf-8")
                first = sp.run([str(exe), str(sample), "--recent"], input="poll\npoll\n",
                               timeout=5, check=True, stdout=sp.PIPE, encoding="utf-8", cwd=ROOT)
                assert first.stdout.splitlines() == ["false\tTomb of the Consort", "false\t"]
                with sp.Popen([str(exe), str(path)], **pipes) as reader:
                    try:
                        exercise(browser, simulator, reader)
                    finally:
                        reader.stdin.close()
                assert reader.returncode == 0
                send(simulator)
                assert simulator.wait(timeout=5) == 0
                assert not path.parent.exists()
                print("OK: simulator cleaned up")
            finally:
                browser.close()
                if simulator.poll() is None:
                    simulator.stdin.close()
                    simulator.wait(timeout=5)


if __name__ == "__main__":
    main()
