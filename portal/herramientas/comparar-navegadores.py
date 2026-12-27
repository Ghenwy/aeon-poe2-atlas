"""Abre la web en Firefox y en WebKit, el motor de Safari, y la compara con Chromium. Las imágenes, dibujos y campos tienen que
medir lo mismo, y ninguna página puede salirse por los lados. El texto no se compara: cada navegador parte las líneas a su manera.
Tampoco las barras deslizantes, que llenan el hueco que les deja el texto, ni los caminos de la portada, que son tan altos como sus
paradas, ni el personaje de cada tarjeta de clase, que llena la suya.
Antes hay que montar la web con: node herramientas/componer-web.mjs. Necesita Playwright para Python con los tres navegadores.
Sin argumentos prueba los dos. Para uno solo: comparar-navegadores.py webkit"""
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parents[2] / '_web'
ANCHOS, MARGEN = (390, 1280), 20
PAGINAS = [p.relative_to(WEB).as_posix() for p in sorted(WEB.rglob('*.html')) if p.name != '404.html' and 'http-equiv="refresh"' not in p.read_text(encoding='utf8')]
# Pide las imágenes que esperan a que te acerques y mide. En WebKit, la que se queda sin pedir no llega nunca, y la prueba se paraba ahí
MIDE = """async () => {
  for (const i of document.images) i.loading = 'eager';
  for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
  await Promise.all([...document.images].filter((i) => i.offsetParent).map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 8000))])));
  const camino = (e) => e === document.body ? '' : camino(e.parentElement) + '>' + e.tagName + [...e.parentElement.children].filter((h) => h.tagName === e.tagName).indexOf(e);
  const piezas = [...document.querySelectorAll('img:not(.quien), svg:not(.ruta-pasos > svg), input:not([type=range]), select, .retrato, .orbe')].filter((e) => !e.parentElement.closest('svg'));
  return { sale: document.documentElement.scrollWidth - innerWidth, piezas: Object.fromEntries(piezas.map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width)
    .map(([e, r]) => [camino(e), [Math.round(r.width), Math.round(r.height), e.tagName.toLowerCase() + (e.id && '#' + e.id) + (e.getAttribute('class') ? '.' + e.getAttribute('class') : '')]])) };
}"""


class Mudo(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def medidas(navegador, raiz):
    salida = {}
    for ancho in ANCHOS:
        t = navegador.new_page(viewport={'width': ancho, 'height': 800}, reduced_motion='reduce')
        # Sin luces: aquí no se miden, y en un equipo sin gráfica solo hacen esperar
        t.add_init_script("localStorage.setItem('aeon-luces', 'apagadas')")
        for pagina in PAGINAS:
            t.goto(raiz + pagina)
            t.evaluate('document.fonts.ready.then(() => true)')
            salida[pagina, ancho] = t.evaluate(MIDE)
        t.close()
    return salida


servidor = ThreadingHTTPServer(('127.0.0.1', 0), partial(Mudo, directory=str(WEB)))
threading.Thread(target=servidor.serve_forever, daemon=True).start()
raiz, fallos = f'http://127.0.0.1:{servidor.server_port}/', []
with sync_playwright() as p:
    todos = {}
    for motor in ['chromium', *(sys.argv[1:] or ['firefox', 'webkit'])]:
        navegador = getattr(p, motor).launch()
        todos[motor] = medidas(navegador, raiz)
        navegador.close()
    modelo = todos['chromium']
    for motor, suyas in todos.items():
        for (pagina, ancho), m in suyas.items():
            if m['sale'] > 0:
                fallos.append(f'{motor} {ancho} {pagina}: se sale {m["sale"]} px')
            for sitio, (w, h, nombre) in m['piezas'].items():
                w0, h0, _ = modelo[pagina, ancho]['piezas'].get(sitio, (w, h, nombre))
                if abs(w - w0) > MARGEN or abs(h - h0) > MARGEN:
                    fallos.append(f'{motor} {ancho} {pagina}: {nombre} mide {w} x {h} y en Chromium {w0} x {h0}')
        print(motor, len(suyas), 'páginas,', sum(len(m['piezas']) for m in suyas.values()), 'piezas', flush=True)
assert PAGINAS, 'Falta montar la web'
assert not fallos, '\n'.join([f'{len(fallos)} diferencias:', *fallos[:25]])
print('Los navegadores coinciden')
