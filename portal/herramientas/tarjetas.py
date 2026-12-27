"""Hace las imágenes que enseñan Discord, Reddit o WhatsApp al pegar un enlace: img/tarjetas/<página>.jpg, de 1200 x 630.
Son la entrada de cada página, sin menú ni paneles. También hace icono.png a partir de icono.svg.
Se repite cuando cambia una entrada o llega una clase: tarjetas.py, o tarjetas.py bruja druida para hacer solo esas.
Necesita Playwright para Python, Chromium y una gráfica de verdad para que salgan las luces."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[2]
CLASES = sorted(p.stem for p in (RAIZ / 'guias/clases').glob('*.html'))
# Las páginas que no están aquí enseñan la de la portada
PAGINAS = {'portada': 'portal/index.html', 'guias': 'guias/index.html', 'espectros': 'guias/espectros.html', 'bestiario': 'portal/bestiario.html', 'optimizador': 'optimizador/index.html', 'pathfinder': 'pathfinder/index.html',
           **{c: f'guias/clases/{c}.html' for c in CLASES}}
# Solo el nombre, bien grande: la tarjeta se ve a un tercio de su tamaño en el móvil, y el texto ya lo pone cada red debajo
LIMPIA = """.cabecera nav,.luces,.secciones,.espina,.umbral .ruta,.entrada,.lema p,.puertas,.prueba-luz,.acciones,.bar,.mando-puntos,.zoom,.leyenda,.lado>section{display:none!important}
.cabecera{position:absolute!important;padding:38px 60px!important}.cabecera::before{content:none!important}.marca{font-size:36px!important}.marca svg{width:40px!important;height:40px!important}.fase{font-size:22px!important;padding:6px 14px 8px!important}
.umbral,.portada{height:630px!important;min-height:0!important;padding:0 60px 40px!important}.umbral{align-content:end!important;margin:0!important}.portada{justify-content:end!important}.hero{margin:0!important}main{padding:0!important}
h1{font-size:146px!important;max-width:6em!important}.umbral[data-lider=todos] h1{max-width:5.4em!important}.umbral:is([data-lider=tropa],[data-lider=todos],[data-lider=espectros]) h1{font-size:112px!important}
.umbral.frontis{align-content:start!important}.frontis .lema{height:auto!important;padding-top:122px!important}.frontis>.escena-fondo{height:100%!important}.frontis h1{font-size:118px!important;max-width:4.6em!important}
.portada .lema{max-width:none!important}.portada .mando{visibility:hidden!important;position:absolute!important;inset:auto 0 0!important;height:1px!important;min-height:0!important;padding:0!important;border:0!important;margin:0!important;overflow:hidden!important}
.lado{padding:0 0 40px 60px!important;height:630px;margin-top:-630px!important;align-content:end!important;width:760px!important}.arbol{height:630px!important}"""

with sync_playwright() as p:
    navegador = p.chromium.launch(args=['--enable-gpu', '--ignore-gpu-blocklist'])
    for nombre in sys.argv[1:] or PAGINAS:
        t = navegador.new_page(viewport={'width': 1200, 'height': 630}, bypass_csp=True)
        t.goto((RAIZ / PAGINAS[nombre]).as_uri())
        t.add_style_tag(content=LIMPIA)
        t.evaluate("dispatchEvent(new Event('resize'))")
        t.mouse.move(860, 250)
        t.wait_for_timeout(4200)  # que el ejército termine de levantarse
        destino = RAIZ / f'portal/img/tarjetas/{nombre}.jpg'
        t.screenshot(path=destino, type='jpeg', quality=80)
        print(nombre, destino.stat().st_size // 1024, 'KB', flush=True)
        t.close()
    if len(sys.argv) == 1:
        t = navegador.new_page(viewport={'width': 180, 'height': 180})
        t.set_content('<body style="margin:0;background:#0c1413"><style>svg{display:block;width:180px;height:180px}</style>' + (RAIZ / 'portal/img/icono.svg').read_text(encoding='utf8'))
        t.screenshot(path=RAIZ / 'portal/img/icono.png')
    navegador.close()
