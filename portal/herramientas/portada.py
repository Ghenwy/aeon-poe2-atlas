"""La entrada de la portada: nuestra tropa junto a la hoguera de la ilustración del camino, y las fotos de sus seis puertas.
   Todo sale de renders y dibujos que ya están en img/. Solo necesita Pillow:
   python portal/herramientas/portada.py
   Escribe img/portada.webp, img/puertas/*.webp e img/ventanas/brujula.webp. Después, node portal/herramientas/datos-escenas.mjs"""
from pathlib import Path
from PIL import Image, ImageChops as C, ImageDraw, ImageFilter

IMG = Path(__file__).resolve().parents[1] / 'img'
CAMINO = Image.open(IMG / 'pathfinder.jpg').convert('RGB')
W, H = CAMINO.size
HOGUERA = (882, 575)  # en píxeles de la ilustración, como los pies y el alto de cada figura
# figura, x, y, alto, su propia luz, cuánto le llega de la hoguera
TROPA = [
    ('zombi0', 352, 672, 205, .6, .7), ('escarcha0', 428, 642, 218, .62, .8), ('guardia0', 520, 652, 262, .5, .8),
    ('bruto0', 612, 630, 222, .62, .95), ('tormenta0', 662, 606, 200, .55, 1), ('guerrero0', 716, 646, 208, .75, 1),
    ('guerrero1', 574, 694, 196, .8, .9), ('tirador0', 800, 618, 176, .6, 1), ('lobo0', 752, 700, 124, 1.3, .5),
]
# De dónde se recorta cada puerta. La de los filtros no lleva foto: son sus propias etiquetas
PUERTAS = {
    'guias': ('legion/lamina-invocadora.webp', (0, 24, 480, 430)),
    'optimizador': ('ventanas/optimizador.webp', (676, 150, 1196, 590)),
    'pathfinder': ('pathfinder.jpg', (1226, 10, 1796, 492)),
    'companion': ('ventanas/companion.webp', (486, 60, 1186, 652)),
    'brujula': ('pathfinder.jpg', (1636, 226, 2134, 647)),
}


def mancha(cx, cy, rx, ry):
    """Una luz redonda: 255 en el centro y 0 en el borde."""
    g = C.invert(Image.radial_gradient('L')).resize((round(2 * rx), round(2 * ry)), Image.BICUBIC).point(lambda v: max(0, round((v - 75) / 180 * 255)))
    o = Image.new('L', (W, H))
    o.paste(g, (round(cx - rx), round(cy - ry)))
    return o


def por(im, rgb):
    return Image.merge('RGB', [c.point(lambda v, k=k: min(255, round(v * k))) for c, k in zip(im.split(), rgb)])


def gris(l):
    return Image.merge('RGB', (l,) * 3)


def figura(nombre, x, y, alto):
    a = Image.open(IMG / 'legion' / f'{nombre}.webp').convert('RGBA')
    a = a.resize((round(a.width * alto / a.height), alto), Image.LANCZOS)
    o = Image.new('RGBA', (W, H))
    o.paste(a, (round(x - a.width / 2), y - alto))
    return o


def portada():
    im, fuego = CAMINO, mancha(*HOGUERA, 640, 520)
    for nombre, x, y, alto, propia, llega in sorted(TROPA, key=lambda f: f[2]):
        f, luz = figura(nombre + '_f', x, y, alto), figura(nombre + '_h', x, y, alto)
        forma, color = f.getchannel('A'), f.convert('RGB')
        # La hoguera queda a la derecha: la sombra cae hacia el otro lado
        im = Image.composite(Image.new('RGB', (W, H)), im, mancha(x - alto * .16, y - 2, alto * .5, alto * .07).point(lambda v: round(v * .85)))
        # De noche casi no tienen color. El que se ve es el que les da el fuego
        cuerpo = C.add(por(Image.blend(color, gris(color.convert('L')), .5), (.17, .25, .26)), C.multiply(por(color, (1.5 * llega, .78 * llega, .33 * llega)), gris(fuego)))
        # El filo que mira al fuego arde, y el otro coge el frío de la niebla
        paso = max(2, round(alto / 62))
        filo = lambda dx: gris(C.multiply(C.subtract(forma, C.offset(forma, dx, 0)).filter(ImageFilter.GaussianBlur(.8)), forma))
        cuerpo = C.add(cuerpo, C.multiply(por(filo(-paso), (llega, .5 * llega, .17 * llega)), gris(fuego.point(lambda v: min(255, round(v * 1.25))))))
        cuerpo = C.add(cuerpo, por(filo(paso), (.1, .2, .21)))
        im = Image.composite(cuerpo, im, forma)
        im = C.add(im, C.multiply(por(luz.convert('RGB'), (propia,) * 3), gris(luz.getchannel('A'))))
        # Los pies se pierden en la niebla del suelo
        bajo = Image.new('L', (W, H))
        ImageDraw.Draw(bajo).rectangle((0, y - alto * .1, W, H), fill=105)
        im = Image.composite(Image.new('RGB', (W, H), (9, 16, 17)), im, C.multiply(bajo.filter(ImageFilter.GaussianBlur(alto * .05)), forma))
    return im


def guarda(im, ruta, calidad):
    ruta.parent.mkdir(exist_ok=True)
    im.save(ruta, quality=calidad, method=6)
    print(ruta.relative_to(IMG), im.size, ruta.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    guarda(portada(), IMG / 'portada.webp', 84)
    for nombre, (de, corte) in PUERTAS.items():
        guarda(Image.open(IMG / de).convert('RGB').crop(corte).resize((520, 440), Image.LANCZOS), IMG / 'puertas' / f'{nombre}.webp', 80)
    # La brújula está en pruebas: mientras no se pueda fotografiar la de verdad, sale la de la ilustración
    guarda(CAMINO.crop((1272, 184, 2172, 724)).resize((1200, 720), Image.LANCZOS), IMG / 'ventanas' / 'brujula.webp', 80)
