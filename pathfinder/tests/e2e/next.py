"""«Siguiente pasiva». Chromium with a simulated reader, or the real application on a fake log."""
import functools
import http.server
import json
import os
from pathlib import Path
import subprocess as sp
import sys
import threading
from windows import ROOT, desktop, expect, sync_playwright, temporary_profile

BRIDGE = """
window.test={queue:[],trees:null,read:0};
window.__TAURI__={core:{invoke:async command=>{
  if(['resume_log','hud_available','one_available','panel_size'].includes(command))return true;
  if(command==='log_history')return null;
  if(command==='log_trees'){test.read++;return test.trees;}
  if(command==='poll_log')return test.queue.shift()||[false,null,[],[],[],false];
  return false;
}}};
"""
# The route of a guide, with the codes of the game, and a passive beside its
# first twenty that the guide never takes.
ROUTES = """
global.window=global;const fs=require('fs');
for(const f of ['guias/datos/arbol.js','optimizador/datos/arbol.js','optimizador/datos/ejercitos.js'])(0,eval)(fs.readFileSync('../'+f,'utf8'));
const A=require(process.cwd()+'/../optimizador/js/datos.js')(ARBOL,PASIVAS),route=EJERCITOS.builds['bruja-tormenta'].ruta;
const aside=route.slice(5,20).flatMap(id=>A.vecinos[id]).find(id=>A.sePuedePoner(id)&&!route.includes(id));
console.log(JSON.stringify([route.map(A.clave),A.clave(aside)]));
"""


def routes():
    return json.loads(sp.run(["node", "-e", ROUTES], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def lines(name, spanish, level, passives, first=2):
    said = [f": {name} ({spanish}) es ahora nivel {n}" for n in range(first, level + 1)]
    return ["Connected to x.login.pathofexile2.com in 9ms.", *said, *put(passives)]


def put(passives):
    return [f"Successfully allocated passive skill id: {code}, name: Algo" for code in passives]


def summary(*rows):
    return "".join(f"2026/12/26 10:00:00 [INFO Client 1] {row}\n" for row in rows)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def exercise(page, address, route, aside, shots=None):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(BRIDGE)
    page.goto(address)
    state, points, line = page.locator("#nextState"), page.locator("#nextPoints li"), page.locator("#nextLine")
    fits = "document.documentElement.scrollWidth<=innerWidth"

    # Nothing is read until the player asks for it.
    expect(state).to_have_text("Apagada. AEON no mira tus pasivas.")
    page.evaluate("dispatchEvent(new Event('aeon-grown'))")
    page.wait_for_timeout(900)
    assert page.evaluate("test.read") == 0
    page.check("#nextOn")
    expect(state).to_contain_text("Activa antes la zona automática")

    def log(*rows):
        page.evaluate("text=>{test.trees=text;test.queue.push([false,null,[],[],[],false,true])}", summary(*rows))

    # On the route of the guide: one point, what it gives and where it is.
    log(*lines("85944171f73967e8", "Bruja", 21, route[:20]))
    expect(state).to_have_text("Bruja de nivel 21 · 20 de 110 puntos. El siguiente, en cuanto subas de nivel.")
    expect(points).to_have_count(4)
    expect(points.first).to_have_class("renglon activo")
    expect(points.first.locator(".tramo")).to_have_text("21")
    expect(page.locator("#nextMap .now")).to_have_count(3)
    assert points.first.locator("b").inner_text() == page.locator("#nextMap span.now").inner_text()
    expect(line).to_be_hidden()
    assert page.evaluate(fits)

    # A new level says it once, and the line stays until the point is spent.
    log(*lines("85944171f73967e8", "Bruja", 22, route[:20]))
    name = points.first.locator("b").inner_text()
    expect(page.locator("#alert")).to_have_text(f"Nivel 22. Te toca «{name}».")
    expect(state).to_contain_text("Tienes 1 punto para poner")
    page.click("#compact")
    expect(line).to_be_visible()
    expect(line).to_have_text(f"Te toca «{name}»")
    assert page.evaluate(fits)
    if shots:
        page.screenshot(path=Path(shots) / f"next-compact-{page.viewport_size['width']}.png")
    line.click()
    expect(page.locator("#next")).to_be_in_viewport()
    if shots:
        page.locator("#next").screenshot(path=Path(shots) / f"next-{page.viewport_size['width']}.png")
        page.evaluate("scrollTo(0,0)")
        page.screenshot(path=Path(shots) / f"next-page-{page.viewport_size['width']}.png", full_page=True)
    log(*lines("85944171f73967e8", "Bruja", 22, route[:21]))
    expect(state).to_contain_text("21 de 110 puntos. El siguiente, en cuanto subas de nivel.")
    expect(line).to_be_hidden()

    # Away from the guide there is another route, from where the character is.
    log(*lines("85944171f73967e8", "Bruja", 24, route[:20]), *put([aside]))
    expect(page.locator("#nextNote")).to_contain_text("Te has salido de la ruta de la guía", timeout=20000)
    expect(state).to_contain_text("21 de 110 puntos. Tienes 2 puntos para poner")
    expect(page.locator("#nextPoints .activo")).to_have_count(2)
    # The army chosen is remembered for that class.
    page.select_option("#nextArmy", "bruja-liche")
    expect(page.locator("#nextArmy")).to_have_value("bruja-liche")
    page.reload()
    expect(page.locator("#nextOn")).to_be_checked()
    log(*lines("85944171f73967e8", "Bruja", 21, route[:20]))
    expect(page.locator("#nextArmy")).to_have_value("bruja-liche")

    # Someone new without a single passive: never the point of the one before.
    log(*lines("85944171f73967e8", "Bruja", 21, route[:20]), *lines("0000000000000001", "Sombra", 2, []))
    expect(state).to_contain_text("Todavía no hay guía para Sombra")
    # The open profile says whose point it is. While nobody knows who has entered, nobody's.
    page.evaluate("()=>{current().hero='85944171f73967e8';dispatchEvent(new Event('aeon-grown'))}")
    expect(state).to_contain_text("Bruja de nivel 21")
    page.evaluate("()=>{stranger=true;dispatchEvent(new Event('aeon-grown'))}")
    expect(state).to_contain_text("No se sabe con qué personaje has entrado")
    expect(line).to_be_hidden()
    page.evaluate("()=>{stranger=false;delete current().hero}")

    # A route that starts where this character cannot buy yet.
    log(*lines("0000000000000002", "Exploradora", 9, []))
    expect(state).to_contain_text("empieza en la zona de la Hechicera, y ahí no puedes comprar hasta tu primera ascendencia")
    expect(page.locator("#nextBody")).to_be_hidden()

    # No guide, nobody yet, and off again: nothing else is read.
    log(*lines("0000000000000001", "Sombra", 9, [aside]))
    expect(state).to_contain_text("Todavía no hay guía para Sombra")
    log("Connected to .login.")
    expect(state).to_contain_text("no tiene todavía ninguna pasiva tuya")
    expect(page.locator("#nextBody")).to_be_hidden()
    page.uncheck("#nextOn")
    expect(state).to_have_text("Apagada. AEON no mira tus pasivas.")
    read = page.evaluate("test.read")
    log(*lines("85944171f73967e8", "Bruja", 30, route[:20]))
    page.wait_for_timeout(1500)
    assert page.evaluate("test.read") == read
    page.reload()
    expect(page.locator("#nextOn")).not_to_be_checked()
    assert not errors, errors


def native(runtime, folder, executable, route):
    log = Path(folder) / "Steam/steamapps/common/Path of Exile 2/logs/Client.txt"
    log.parent.mkdir(parents=True)

    def write(*rows):
        with log.open("a", encoding="utf-8") as file:
            file.writelines(f"2026/12/26 10:00:00 1 a [INFO Client 7] {row}\n" for row in rows)

    write(*lines("Prueba", "Bruja", 21, route[:20]), "#alguien: : Prueba (Bruja) es ahora nivel 99")
    with desktop(runtime, folder, hidden=True, executable=executable) as (page, _):
        page.check("#nextOn")
        expect(page.locator("#nextState")).to_contain_text("Activa antes la zona automática")
        page.click("#autoZone")
        expect(page.locator("#nextState")).to_contain_text("Bruja de nivel 21 · 20 de 110 puntos")
        write(": Prueba (Bruja) es ahora nivel 22")
        expect(page.locator("#nextState")).to_contain_text("Tienes 1 punto para poner")
        expect(page.locator("#alert")).to_contain_text("Nivel 22. Te toca «")
        write(*put(route[20:21]))
        expect(page.locator("#nextState")).to_contain_text("21 de 110 puntos. El siguiente")
        assert "Prueba" not in page.evaluate("invoke('log_trees')")
        # Another character that has just been created.
        write(*lines("Otra", "Sombra", 2, []))
        expect(page.locator("#nextState")).to_contain_text("Todavía no hay guía para Sombra")
    print("OK: real reader, new level, point spent and new character on a fake log, without the name")


if __name__ == "__main__":
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT.parent / "atlas/browsers"))
    route, aside = routes()
    with sync_playwright() as runtime:
        if len(sys.argv) > 1 and sys.argv[1] != "--shots":
            with temporary_profile() as folder:
                native(runtime, folder, Path(sys.argv[1]).resolve(strict=True), route)
            sys.exit()
        # A page opened as a file cannot start a thread.
        handler = functools.partial(Quiet, directory=str(ROOT / "dist"))
        with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            browser = runtime.chromium.launch()
            for width, height in ((1180, 1000), (400, 580), (340, 580)):
                # Without a graphics card the lights take the whole thread. Here they stay still.
                page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2, reduced_motion="reduce")
                page.set_default_timeout(8000)
                exercise(page, f"http://127.0.0.1:{server.server_port}/index.html", route, aside, sys.argv[2] if len(sys.argv) > 2 else None)
                page.close()
            browser.close()
            server.shutdown()
        print("OK: off by default, next point, new level, point spent, own route, army, new character, no guide and three widths")
