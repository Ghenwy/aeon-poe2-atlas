"""Figuras a mitad de tamaño, en img/legion/media. En un móvil y en una pantalla normal se ven igual y pesan la mitad.
Las guarda empaqueta.py. Para rehacerlas todas desde las que ya están en img/legion: python portal/herramientas/3d/mediana.py"""
import json
from pathlib import Path
from PIL import Image

LEGION = Path(__file__).resolve().parents[2] / 'img/legion'


def guarda(imagen, nombre):
    (LEGION / 'media').mkdir(exist_ok=True)
    imagen.resize((imagen.width // 2, imagen.height // 2), Image.LANCZOS).save(LEGION / 'media' / f'{nombre}.webp', quality=74, method=6, alpha_quality=80)


if __name__ == '__main__':
    datos = json.loads((LEGION.parents[1] / 'js/datos-renders.js').read_text(encoding='utf8').split('window.LEGION = ', 1)[1].strip().removesuffix(';'))
    for nombre in (f'{n}_{toma}' for n in datos if n != 'llama' for toma in 'fh'):
        with Image.open(LEGION / f'{nombre}.webp') as grande:
            guarda(grande.convert('RGBA'), nombre)
    print(sum(f.stat().st_size for f in (LEGION / 'media').iterdir()) // 1024, 'KB')
