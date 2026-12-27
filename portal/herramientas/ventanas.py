"""Fotografía nuestras herramientas para la portada: img/ventanas/<nombre>.webp.
   Navegador vacío y ejemplos puestos a mano: no sale nada de ningún jugador. Necesita Playwright y Pillow, y la web servida
   desde la raíz del repositorio con python -m http.server 8766. Después:
   python portal/herramientas/ventanas.py http://127.0.0.1:8766/"""
import io
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

WEB = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8766/'
SALE = Path(__file__).resolve().parents[1] / 'img' / 'ventanas'
MEDIDA = (1200, 720)
SALE.mkdir(exist_ok=True)


def foto(t, x, y, w, h):
    return Image.open(io.BytesIO(t.screenshot(clip={'x': x, 'y': y, 'width': w, 'height': h}))).convert('RGB')


def guarda(im, nombre):
    f = SALE / f'{nombre}.webp'
    im.resize(MEDIDA, Image.LANCZOS).save(f, quality=80, method=6)
    print(nombre, f.stat().st_size // 1024, 'KB')


with sync_playwright() as p:
    n = p.chromium.launch()

    def abre(ruta, w, h, espera=1500):
        t = n.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, reduced_motion='reduce').new_page()
        t.goto(WEB + ruta)
        t.evaluate('document.fonts.ready')
        t.wait_for_timeout(espera)
        return t

    # Las guías: los ejércitos de la Bruja, por nota
    t = abre('guias/clases/bruja.html', 1140, 800)
    arriba = t.evaluate("document.querySelector('.candidatos').getBoundingClientRect().top + scrollY")
    t.add_style_tag(content='.aqui{display:none!important}')
    t.evaluate(f"scrollTo({{top: {arriba} - 190, behavior: 'instant'}})")
    t.wait_for_timeout(700)
    guarda(foto(t, 0, 84, 1140, 684), 'guias')

    # El optimizador, con una Bruja que lleva 45 puntos de su ruta
    t = abre('optimizador/index.html', 1140, 760)
    t.evaluate("const r = document.getElementById('llevas'); r.value = 45; for (const s of ['input', 'change']) r.dispatchEvent(new Event(s))")
    t.wait_for_timeout(1800)
    guarda(foto(t, 0, 70, 1140, 684), 'optimizador')

    # PathFinder, en la primera zona con un desvío que importa
    t = abre('pathfinder/index.html', 1140, 800)
    arriba = t.evaluate("document.querySelector('.columns').getBoundingClientRect().top + scrollY")
    t.evaluate(f'scrollTo(0, {arriba} - 92)')
    t.wait_for_timeout(500)
    guarda(foto(t, 0, 84, 1140, 684), 'pathfinder')

    # El Companion: su ventana compacta, encima de una escena nuestra
    t = abre('portal/index.html?e=bruja-tormenta', 1760, 900)
    t.add_style_tag(content='.cabecera,.espina,.remate,.lema,.mando{visibility:hidden}.escena::after,.portada::before{display:none}')
    t.evaluate("document.getElementById('hueste').scrollIntoView({behavior: 'instant'})")
    t.wait_for_timeout(6000)
    fondo = foto(t, 480, 40, 1280, 768)
    t = abre('pathfinder/index.html', 420, 700)
    t.locator('#compact').click()
    t.wait_for_timeout(700)
    ventana = foto(t, 0, 0, 420, 632).resize((940, round(940 * 632 / 420)), Image.LANCZOS)
    sombra = Image.new('L', fondo.size, 0)
    x, y = fondo.width - ventana.width - 70, (fondo.height - ventana.height) // 2
    ImageDraw.Draw(sombra).rectangle((x - 6, y + 10, x + ventana.width + 6, y + ventana.height + 26), fill=235)
    fondo.paste((0, 0, 0), mask=sombra.filter(ImageFilter.GaussianBlur(34)))
    fondo.paste(ventana, (x, y))
    guarda(fondo, 'companion')
    n.close()
