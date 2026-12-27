"""Fotografía la brújula para la portada: img/ventanas/brujula.webp. Es su visor de verdad, que contesta a un mapa inventado
   (mapa-inventado.js), encima de una escena nuestra. No hay ninguna partida detrás. Necesita Playwright y Pillow.
   Antes, en pathfinder/, node tools/prepare.mjs --native --tab-lab --f9. Con la web servida desde la raíz del repositorio
   con python -m http.server 8766: python portal/herramientas/brujula.py http://127.0.0.1:8766/"""
import base64
import io
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from playwright.sync_api import sync_playwright

WEB = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8766/'
AQUI = Path(__file__).resolve().parent
SALE = AQUI.parent / 'img' / 'ventanas' / 'brujula.webp'
W, H = 2400, 1440
# Hace de aplicación: el lector entrega siempre el mapa inventado
PUENTE = """window.__TAURI__ = { core: { invoke: async (orden, datos = {}) => {
  if (orden === 'play_hud') window.canal = datos.channel;
  if (orden === 'read_once') return lectura();
  return ['hud_available', 'one_available', 'panel_size', 'play_hud'].includes(orden);
} } };"""


def imagen(datos):
    return Image.open(io.BytesIO(datos)).convert('RGBA')


with sync_playwright() as p:
    n = p.chromium.launch()

    def abre(ruta, w, h, escala, guion='', contexto=None):
        c = contexto or n.new_context(device_scale_factor=escala, reduced_motion='reduce')
        t = c.new_page()
        t.set_viewport_size({'width': w, 'height': h})
        t.add_init_script(guion)
        t.goto(WEB + ruta)
        t.wait_for_timeout(800)
        return t

    # La escena de la portada, con la Cazadora a la derecha para dejarle sitio al mapa
    t = abre('portal/index.html?e=cazadora-zoo', 1760, 1080, 2)
    t.add_style_tag(content='.cabecera,.espina,.remate,.lema,.mando{visibility:hidden}.escena::after,.portada::before{display:none}')
    t.evaluate("document.getElementById('hueste').scrollIntoView({behavior: 'instant'})")
    t.wait_for_timeout(6000)
    escena = imagen(t.screenshot(clip={'x': 280, 'y': 195, 'width': W / 2, 'height': H / 2})).convert('RGB')

    # PathFinder lee el mapa una vez, y el visor enseña lo que contesta
    t = abre('pathfinder/dist/index.html', 1180, 860, 6, PUENTE + (AQUI / 'mapa-inventado.js').read_text(encoding='utf8'))
    t.evaluate("scene(Object.keys(atlas).find((z) => atlas[z].es === 'Terrenos de caza'), 'Terrenos de caza')")
    t.select_option('#hudDensity', 'micro')
    t.click('#panelF9')
    t.click('#startOne')
    t.wait_for_function('window.canal')
    visor = abre('pathfinder/dist/hud.html', 316, 108, 6, f"window.__AEON_HUD = '{t.evaluate('canal')}'; window.__AEON_DENSITY = 'micro';", t.context)
    t.evaluate("dispatchEvent(new CustomEvent('aeon-tab-once', { detail: 1 }))")
    visor.wait_for_selector('#dial[aria-label="↗"]')
    visor.wait_for_timeout(300)
    tarjeta = imagen(visor.screenshot(omit_background=True))
    mapa = imagen(base64.b64decode(t.evaluate('dibujo()')))
    n.close()


def mancha(caja, fuerza, borde, forma='rectangle'):
    m = Image.new('L', (W, H))
    getattr(ImageDraw.Draw(m), forma)(caja, fill=fuerza)
    return m.filter(ImageFilter.GaussianBlur(borde))


im = ImageEnhance.Brightness(escena).enhance(.86)
im.paste((4, 9, 12), mask=mancha((-420, 420, 1560, 1760), 205, 190, 'ellipse'))
# Del mapa, el trozo que enseña lo explorado
trozo = mapa.crop((636, 292, 2286, 1282)).resize((W, H), Image.LANCZOS)
im.paste(trozo, (0, 0), trozo)
tarjeta = tarjeta.resize((1240, 424), Image.LANCZOS)
x, y = W - tarjeta.width - 70, 70
im.paste((0, 0, 0), mask=mancha((x, y + 14, x + tarjeta.width, y + tarjeta.height + 34), 225, 40))
im.paste(tarjeta, (x, y), tarjeta)
im.resize((W // 2, H // 2), Image.LANCZOS).save(SALE, quality=82, method=6)
print(SALE.name, SALE.stat().st_size // 1024, 'KB')
