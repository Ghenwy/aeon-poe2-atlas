"""Fotogramas de una vuelta -> img/legion/gira/<modelo>.webp y sus medidas en js/datos-gira.js. hoja.py modelo..."""
from rutas import TALLER, PORTAL
import json, os, sys
from pathlib import Path
from PIL import Image, ImageChops

ALTO, AREA, COLUMNAS = 520, 240000, 6  # AREA: lo que puede ocupar cada lado. La hoja entera se queda en unos 9 megapíxeles, que un móvil abre sin ahogarse
indice = Path(PORTAL, 'js', 'datos-gira.js')
D = json.loads(indice.read_text(encoding='utf8').split('window.GIRA = ', 1)[1].strip().removesuffix(';')) if indice.exists() else {}
frente = json.loads(Path(PORTAL, 'js', 'datos-renders.js').read_text(encoding='utf8').split('window.LEGION = ', 1)[1].strip().removesuffix(';'))
os.makedirs(PORTAL+'/img/legion/gira', exist_ok=True)
silueta = lambda im: im.getchannel('A').point(lambda v: 255 if v > 6 else 0)
def lado(n, k):
    """Las dos luces sumadas, como en la web de frente: el fuego, a media respiración"""
    f, h = [Image.open(f'{TALLER}/out/v/{n}-{k:02}_{q}_0001.png').convert('RGBA') for q in 'fh']
    junto = ImageChops.add(f.convert('RGB'), h.convert('RGB').point(lambda v: round(v*.79)))
    junto.putalpha(f.getchannel('A'))
    return junto
for n in sys.argv[1:]:
    datos = json.loads(Path(TALLER, 'out/v', n+'.json').read_text())
    fotos = [lado(n, k) for k in range(len(datos['lados']))]
    W, H = fotos[0].size
    cajas = [silueta(f).getbbox() for f in fotos]
    x0, y0, x1, y1 = [f(c[i] for c in cajas) for i, f in enumerate((min, min, max, max))]
    if min(x0, y0, W-x1, H-y1) < 2: print(n, 'se sale del encuadre al girar:', (x0, y0, W-x1, H-y1))
    # Todo se mide sobre el recorte de la figura de frente, el de empaqueta.py: así no da un salto al empezar a girar
    with Image.open(f'{TALLER}/out/s/{n}_f.png') as quieta: (QW, QH), c = quieta.size, silueta(quieta).getbbox()
    c = max(0, c[0]-4), max(0, c[1]-4), min(QW, c[2]+4), min(QH, c[3]+4)
    ancho = datos['holgura']*W/H/(QW/QH)  # el encuadre de la vuelta es más ancho y más alto
    U = lambda x: ((.5+(x-.5)*ancho)*QW-c[0])/(c[2]-c[0])
    V = lambda y: ((.5+(y-.5)*datos['holgura'])*QH-c[1])/(c[3]-c[1])
    k = min(1, ALTO/(y1-y0), (AREA/((x1-x0)*(y1-y0)))**.5)
    w, h = round((x1-x0)*k), round((y1-y0)*k)
    hoja = Image.new('RGBA', (w*COLUMNAS, h*-(-len(fotos)//COLUMNAS)))
    for i, f in enumerate(fotos): hoja.paste(f.crop((x0, y0, x1, y1)).resize((w, h), 1), (i % COLUMNAS*w, i//COLUMNAS*h))
    sale = f'{PORTAL}/img/legion/gira/{n}.webp'
    for calidad in (60, 48, 38, 30):  # las de mucho hueso y mucho fleco pesan el doble
        hoja.save(sale, quality=calidad, method=6, alpha_quality=calidad)
        if os.path.getsize(sale) < 950000: break
    # Hasta dónde llegan las patas al girar, para que la peana las recoja: lo más lejos del eje, a ras de suelo
    px, py = frente[n]['pie'][0]
    px, py = (.5+((px*(c[2]-c[0])+c[0])/QW-.5)/ancho)*W, (.5+((py*(c[3]-c[1])+c[1])/QH-.5)/datos['holgura'])*H
    ras = [silueta(f).crop((0, min(H-1, round(py-.03*(y1-y0))), W, H)).getbbox() for f in fotos]
    aro = max(max(px-r[0], r[2]-px) for r in ras if r)*ancho*QW/W/(c[2]-c[0]) if any(ras) else 0  # las que vuelan no llegan al suelo
    # Dónde caen los ojos y el fuego en cada lado, en milésimas, y con qué fuerza se ven, de 0 a 10: al taparlos la figura no se apagan de golpe
    lados = datos['lados']
    def luz(q, i):
        ve = [l[q][i][2] for l in lados]
        fuerza = [round(2*sum(ve[(k+d) % len(ve)] for d in (-2, -1, 0, 1, 2))) for k in range(len(ve))]
        return [v for l, f in zip(lados, fuerza) for v in ((round(1000*U(l[q][i][0])), round(1000*V(l[q][i][1])), f) if f else (0, 0, 0))]
    D[n] = dict(n=len(fotos), c=COLUMNAS, w=w, h=h, aro=round(aro, 4), caja=[round(v, 4) for v in (U(x0/W), V(y0/H), U(x1/W)-U(x0/W), V(y1/H)-V(y0/H))],
                **{q: [luz(q, i) for i in range(len(lados[0][q]))] for q in ('ojos', 'fuego')})
    print(n, {q: v for q, v in D[n].items() if q not in ('ojos', 'fuego')}, os.path.getsize(sale)//1024, 'KB, calidad', calidad)
indice.write_text('// Las figuras de img/legion/gira por todos lados. Lo escribe herramientas/3d/hoja.py. No editar a mano.\nwindow.GIRA = '+json.dumps(D, separators=(',', ':'), sort_keys=True)+';\n', encoding='utf8', newline='\n')
