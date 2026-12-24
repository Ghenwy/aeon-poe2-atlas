"""Recupera solo las piezas anatómicas que utiliza el taller. Ejecutar fuera de Blender."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import time
from urllib.request import urlopen
from urllib.error import HTTPError
from base import D, partes

REV = '2c83c698788cff57f6317bddcf712e7acfbea7d8'
URL = f'https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/{REV}/assets/BodyParts3D_data/'


def obtener(nombre):
    ruta = Path(D, nombre)
    if ruta.is_file():
        return True
    for intento in range(3):
        try:
            with urlopen(URL + nombre, timeout=45) as respuesta:
                datos = respuesta.read()
            if nombre.endswith('.stl'):
                if len(datos) < 84 or len(datos) != 84 + 50 * int.from_bytes(datos[80:84], 'little'):
                    raise ValueError(f'STL binario incompleto: {nombre}')
            elif b'frontal bone' not in datos:
                raise ValueError('Índice anatómico incompleto')
            ruta.write_bytes(datos)
            return True
        except (OSError, ValueError) as error:
            if isinstance(error, HTTPError) and error.code == 404:
                return False
            if intento == 2:
                raise
            time.sleep(intento + 1)


if __name__ == '__main__':
    Path(D, 'stl').mkdir(parents=True, exist_ok=True)
    if not obtener('parts_list_e.txt'):
        raise SystemExit('Falta el índice de BodyParts3D')
    piezas = [i for i in partes(False) if re.fullmatch(r'FMA\d+', i)]
    with ThreadPoolExecutor(max_workers=6) as pool:
        disponibles = sum(pool.map(obtener, (f'stl/{i}.stl' for i in piezas)))
    print(f'{disponibles} mallas de {len(piezas)} nombres anatómicos.')
    if not {'frontal bone', 'mandible', 'right femur', 'atlas'} <= set(partes().values()):
        raise SystemExit('Faltan piezas esenciales para el esqueleto.')
