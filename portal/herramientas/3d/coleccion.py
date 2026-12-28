"""Genera una selección de fichas del portal con Blender en segundo plano."""
import argparse
import os
from pathlib import Path
import subprocess
import sys

aqui = Path(__file__).resolve().parent
recetas = {
    'escarcha': [('escarcha', i, 32, 1) for i in range(2)],
    'lobos': [('sabueso', i, 30, .9, 'lobo') for i in range(2)],
    'ninfa': [('avispa', 0, 30, 1)],
    'avispaB': [('avispa', 1, 30, 1)],
    'avispa': [('avispa', 2, 30, 1)],
    'enjambre': [('enjambre', i, 30, 1) for i in range(2)] + [('enjambre', 0, 20, 1, 'vuelo')],
    'guerrero': [('rodelero', i, 48, 1) for i in range(3)],
    'guardia': [('vaal', i, 48, 1) for i in range(3)],
    **{k: [('relicario', k, 30, 1)] for k in ('gema','zafiro','cetro')},
    **{k: [(k, i, 48, 1) for i in range(2)] for k in ('bruto','clerigo','tormenta','tirador','zombi','saqueador','colmillo','cosechador','fanatico','orok','cultista','maraketh','carcelero','cangrejo','avispon','subordinado')},
    'segador': [('desgarrador', i, 48, 1) for i in range(2)],
    'hormigas': [('hormiga', i, 48, 1) for i in range(2)],
    'hormigasB': [('hormiga', 2, 48, 1)],
    'saqueadorB': [('saqueador', 2, 48, 1)],
    **{k: [(k, 0, 48, 1)] for k in ('gorila','oso','recipiente','estandarte','rompecostillas','filocortante')},
    'portaestandarte': [('fanatico', 2, 48, 1)],
    'monje': [('monje', 0, 48, 1)],
    'protector': [('monje', i, 48, 1) for i in (1,2)],
    'kelari': [('genio', 0, 48, 1)],
    'sangre': [('elemental', i, 48, 1) for i in range(2)],
    'terracota': [('terracota', i, 48, 1) for i in range(2)],
    'arma': [('viviente', 0, 48, 1)],
    'artilleria': [('artilleria', 0, 48, 1)],
    **{k: [(k, 48, 1)] for k in ('druida','mercenario','hechicera','cazadora','exploradora','titan')},
}
CON_HUESOS = {'escarcha','guerrero','guardia','cetro','bruto','clerigo','tormenta','segador','tirador','zombi','druida','mercenario','hechicera','cazadora','exploradora','titan','kelari','sangre','terracota','artilleria','fanatico','orok','cultista','maraketh','carcelero','subordinado','rompecostillas','portaestandarte','monje','protector','filocortante'}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('fichas', nargs='+', choices=[*recetas,'todas'])
parser.add_argument('--blender', default='blender')
parser.add_argument('--hilos', default=6, type=int)
parser.add_argument('--grafica', metavar='TIPO', help='Usa la tarjeta gráfica: OPTIX o CUDA en NVIDIA, HIP en AMD, METAL en Mac')
op = parser.parse_args()
if 'TALLER' not in os.environ:
    parser.error('Define TALLER con la carpeta de trabajo, fuera del portal.')
# Un render se lleva la gráfica entera: con el juego abierto, no
if os.name == 'nt' and b'PathOfExile' in subprocess.run(['tasklist'], capture_output=True).stdout:
    parser.error('Path of Exile 2 está abierto. Ciérralo y vuelve a lanzarlo.')
taller = Path(os.environ['TALLER']).resolve()
taller.mkdir(parents=True, exist_ok=True)
os.environ['TALLER'] = str(taller)
os.environ['PYTHONDONTWRITEBYTECODE'] = '1'
if op.grafica:
    os.environ['GRAFICA'] = op.grafica
for variable in ['CONFIG','SCRIPTS','DATAFILES','EXTENSIONS']:
    os.environ['BLENDER_USER_'+variable]=str(taller / variable.lower())


def render(script, *args):
    print('Render',script,*args,flush=True)
    cmd = [op.blender, '--background','--factory-startup','--threads',str(op.hilos),
           '--python-exit-code','1','--python',str(aqui / (script+'.py'))]
    if args:
        cmd.extend(['--', *map(str,args)])
    subprocess.run(cmd, check=True)


seleccion = list(recetas) if 'todas' in op.fichas else list(dict.fromkeys(op.fichas))
if CON_HUESOS.intersection(seleccion):
    if not any((taller / fichero).exists() for fichero in ('norm.blend','huesos.blend')):
        from base import D, partes
        if not Path(D, 'parts_list_e.txt').is_file() or len(partes()) < 248:
            parser.error('Ejecuta prepara_huesos.py para obtener el esqueleto.')
        render('t1')

for ficha in seleccion:
    for tarea in recetas[ficha]:
        render(*tarea)
subprocess.run([sys.executable, '-B', str(aqui / 'empaqueta.py'), '--coleccion', *seleccion], check=True)
