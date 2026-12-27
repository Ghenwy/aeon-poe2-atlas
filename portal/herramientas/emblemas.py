"""Recorta de nuestras figuras el emblema de cada tema: img/ui/tema-<nombre>.webp. Necesita Pillow.
   python portal/herramientas/emblemas.py"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

IMG = Path(__file__).resolve().parents[1] / 'img'
LADO = 160
# figura, centro y lado del recorte en fracciones de su ancho, giro en grados y, si hay que aislarlo, radio del círculo
TEMAS = {
    'jugar': ('estandarte0', (.5, .62), 1.02, 0, None),
    'gemas': ('gema', (.5, .556), 1.14, 0, None),
    'equipo': ('cetro', (.52, .50), 1.02, 0, None),
    'ejercito': ('craneo0', (.5, .62), 1.28, 0, None),
    'aguante': ('guerrero0', (.754, .605), .53, 0, .488),
    'ascendencia': ('zafiro', (.5, .5), 1.04, 0, None),
    'forja': ('viviente0', (.68, .22), .60, 0, None),
    'domar': ('lobo1', (.20, .25), .46, 0, None),
    'nucleo': ('enjambre0', (.44, .60), .54, 0, None),
}


def figura(n):
    """Las dos tomas sumadas, como en la web."""
    f, h = (Image.open(IMG / 'legion' / f'{n}_{t}.webp').convert('RGBA') for t in 'fh')
    z = ImageChops.add(f.convert('RGB'), h.convert('RGB').point(lambda v: round(v * .85)))
    z.putalpha(f.getchannel('A'))
    return z


for nombre, (render, (x, y), lado, giro, radio) in TEMAS.items():
    z = figura(render)
    w = z.width
    r = round(lado * w / 2)
    c = z.crop((round(x * w) - r, round(y * w) - r, round(x * w) + r, round(y * w) + r)).rotate(giro, Image.BICUBIC)
    if radio:
        m = Image.new('L', c.size, 0)
        q = radio * c.width
        ImageDraw.Draw(m).ellipse((c.width / 2 - q, c.height / 2 - q, c.width / 2 + q, c.height / 2 + q), fill=255)
        c.putalpha(ImageChops.multiply(c.getchannel('A'), m.filter(ImageFilter.GaussianBlur(1.2))))
    c.resize((LADO, LADO), Image.LANCZOS).save(IMG / 'ui' / f'tema-{nombre}.webp', quality=86, alpha_quality=90, method=6)
    print(nombre, (IMG / 'ui' / f'tema-{nombre}.webp').stat().st_size // 1024, 'KB')
