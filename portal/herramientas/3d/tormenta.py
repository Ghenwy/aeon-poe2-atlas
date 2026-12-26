"""Mago de tormentas esqueleto. Embozo oscuro, falda en jirones y un báculo de ramas que suelta descargas. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+77)
t = Tropa((.48,.42,.31), (.034,.023,.015), cabeza=1.13, manos=1.24)
E, w = t.E, t.w
E.J['raiz'].location.z -= .06
posar(E, {'raiz': (0,0,[20,-18][i]), 'torax': (15,0,[-5,6][i]), 'cer0': (12,0,0), 'craneo': (-24,0,[8,-12][i]), 'mandibula': ([9,20][i],0,0)})
t.pisa('left', .17, [-.12,.08][i], [16,28][i])
t.pisa('right', -.19, [.09,-.11][i], [-28,-14][i])
pe = w('pelvis')
Rz = t.giro('raiz')
# El báculo cruza el cuerpo, o se planta en el suelo con la otra mano en alto.
pie, punta = [(Vector((.30,-.30,.16)), Vector((-.36,-.24,1.78))), (Vector((-.40,-.24,.02)), Vector((-.31,-.16,1.80)))][i]
eje = (punta-pie).normalized()
largo = (punta-pie).length
t.agarra('right', pie+eje*largo*[.71,.63][i], eje, Vector((-1,.35,-.35)))
if i == 0: t.agarra('left', pie+eje*largo*.36, eje, Vector((1,.5,.1)))
else:
    t.agarra('left', Vector((.40,-.30,1.45)), Vector((.1,-.1,1)), Vector((1,.4,-.5)), 30)
    palma = t.abre('left', -16, 12, 22)

noche = tela('embozo',(.036,.043,.062),(.009,.011,.018),.12)
falda = tela('falda',(.034,.040,.060),(.009,.010,.017),1.2)
venda_ = metal('fajas',(.040,.046,.064),(.012,.014,.021),.86,.5)
madera = metal('rama',(.16,.105,.062),(.045,.027,.017),.78,.46)
hierro = metal('hierro',(.15,.16,.19),(.040,.028,.022),.38,.55)
runa = ardiente('brazal',(.05,.06,.13),(.22,.34,1),9,26,.055,.08)
rayos = luminoso('rayo',(.20,.30,1),5.5)
venas = ardiente('rama viva',(.085,.056,.036),(.26,.36,1),7,30,.045,.15)

# Báculo: tronco nudoso, y una corona de ramas como dedos.
x = eje.orthogonal().normalized()
y = eje.cross(x)
def en(z, g=0, r=0): return pie+eje*z+(x*math.cos(g)+y*math.sin(g))*r
tubo([en(largo*k/9, k*2.1+i, .011*(k%2)) for k in range(10)], lambda s: .015+.011*s+.004*math.sin(s*41), madera, n=110, seg=12, rug=.55, sem=i)
for z in (.30,.34,.78,.82): aro(T(en(largo*z))@base(eje,x).to_4x4(), .031 if z>.5 else .026, .008, hierro)
puntas = []
for k in range(6):
    g = 2*math.pi*k/6+.3
    alto, sale = random.uniform(.30,.44), random.uniform(.12,.19)
    q = [en(largo-.05,g,.012), en(largo+.05,g+.2,.065), en(largo+alto*.5,g+.35,sale), en(largo+alto*.82,g+.2,sale*.85), en(largo+alto,g-.2,sale*.45)]
    tubo(q, lambda s: .0165*(1-s)**.7+.0022, venas if k%2 else madera, n=36, seg=8, rug=.5, sem=k)
    puntas.append(q[-1])
    for h in (.42,.66):
        c = curva(q,20)[int(h*19)]
        r = c+(c-en(largo+alto*h*.8)).normalized()*.075+eje*.055+x*random.uniform(-.03,.03)
        tubo([c, c.lerp(r,.55)+eje*.012, r], lambda s: .0085*(1-s)+.0015, madera, n=12, seg=6, rug=.4, sem=k+h)
        puntas.append(r)
foco = en(largo+.17)
for k in range(9):
    a, b = random.sample(puntas,2)
    rayo(a, b if k%3 else foco, .026, .0034, rayos, k+i*40, 1)
for k in range(4): rayo(random.choice(puntas), foco+Vector((random.uniform(-.24,.24),random.uniform(-.1,.05),random.uniform(.12,.30))), .03, .003, rayos, k+90+i*7, 2)

# Embozo, fajas del pecho y falda en dos capas.
embozo(t, noche, i*3+1)
for k in range(11): t.faja(venda_, 1.335-.026*k, 24+4*math.sin(k*2), 2.6, .027-.004*(k%2), .012, k)
cu = t.cuerpos()
for q, (ab, a_v, lo) in enumerate(((104,.5,.52),(112,3.3,.66),(140,1.9,.44))):
    manto(lambda v: (.150+.012*q+.10*v,.112+.01*q+.09*v,pe.z+.085-lo*v,.02*v), falda, nu=60, nv=62, abre=lambda v: ab, sem=i+5*q, cuerpos=cu if q else [],
          fijos=lambda u, v: 1 if v<.04 else 0, cuadros=32, defo=lambda p, v: Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(a_v,3,'Z')@Vector(p)))
quita(cu)
C = T((pe.x,pe.y,pe.z+.08))@Rz.to_4x4()@Matrix.Diagonal((1,.77,1,1))
for k in range(4): aro(C@T((0,0,.017*k-.02))@rot(2*math.sin(k*3),3*math.cos(k*2)), .163+.003*(k%2), .010, venda_, .1, 50)
remache(C@Vector((-.05,-.165,.004)), .022, hierro)

# Brazal de runas en el antebrazo izquierdo.
a, b = w('codo.left'), w('muneca.left')
d = (b-a).normalized()
mw = T(a.lerp(b,.38))@base(d,Vector((0,-1,0))).to_4x4()
L = (b-a).length*.56
pieza(mw, [(.036,0),(.048,.004),(.051,L*.3),(.047,L*.7),(.044,L),(.034,L)], runa, 30, .003)
for z, r in ((0,.053),(L*.5,.053),(L,.048)): aro(mw@T((0,0,z)), r, .007, hierro)
focos = [foco]
if i:
    q = palma+Vector((0,-.05,.05))
    focos.append(q)
    for d_ in range(5):
        n = f'd{d_}2.left'
        rayo(w(n), q+Vector((random.uniform(-.05,.05),-.02,random.uniform(-.02,.10))), .014, .0026, rayos, d_+200, 1)
        if d_: rayo(w(n), w(f'd{d_-1}2.left'), .014, .0022, rayos, d_+220, 0)
else:
    for k in range(3): rayo(b+Vector((0,-.05,.02)), a.lerp(b,.3)+Vector((.05*math.cos(k*2),-.05,.05*math.sin(k*2))), .016, .0024, rayos, k+240, 1)

plato(alto=2.52, centro=1.13, res=(int(780*esc),int(1000*esc)))
AZUL = (.22,.33,1)
luz('AREA', (-1,-1.8,1.6), 62, (1,.82,.60), 1)
luz('POINT', foco+Vector((0,-.05,0)), 34, AZUL, .07, grupo='f')
luz('POINT', w('codo.left').lerp(w('muneca.left'),.6)+Vector((0,-.11,0)), 1.6, AZUL, .03, grupo='f')
if i: luz('POINT', focos[1], 9, AZUL, .04, grupo='f')
luz('POINT', t.cara(0,-.19,1.52), .7, (.16,1,.68), .03, grupo='f')
luz('AREA', (.95,-.8,1.75), 30, AZUL, .8, (0,0,1), grupo='f')
tomas(f'tormenta{i}', spp, {'ojos': t.ojos(), 'fuego': focos, 'pie': [(0,0,0)]})
