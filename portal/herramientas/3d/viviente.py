"""Arma viviente: la copia de la maza del Guerrero, que pelea sola. Hierro al rojo, cadenas rotas y un ojo de forja."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
from arena import granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(i+157)
u_ = random.uniform
V = Vector
BRASA = (1,.34,.07)
hierro = metal('hierro', (.165,.160,.158), (.075,.045,.032), .36, .60)
pavon = metal('pavón', (.075,.074,.080), (.040,.028,.022), .38, .64)
bronce = metal('bronce', (.44,.27,.12), (.13,.062,.028), .34, .62)
cuero = metal('cuero', (.140,.074,.036), (.040,.021,.012), .54, .46)
nogal = metal('nogal', (.130,.066,.032), (.040,.021,.012), .46, .50)
forja = ardiente('forja', (.052,.047,.045), BRASA, 3.4, 8.0, .032, .10)

# Va inclinada, como si acabara de coger impulso, y flota por encima de los soldados.
eje = V((.40,-.16,.90)).normalized()
centro = V((0,0,1.42))
S_ = T(centro)@base(eje,V((.10,-1,.10))).to_4x4()
A = lambda v: S_@V((0,0,v))
tubo([A(-.62), A(-.25)+V((.004,0,0)), A(.10)-V((.004,0,0)), A(.36)], lambda v: .0250+.0018*math.sin(v*17), nogal, n=90, seg=14, rug=.08)
venda(A(-.500), A(-.210), .0262, .0262, cuero, 13, .0120, 1)
for z in (-.170,.080): aro(S_@T((0,0,z)), .0330, .014, bronce, .16, 28)
pieza(S_@T((0,0,-.620)), [(.001,-.078),(.024,-.072),(.042,-.044),(.042,-.014),(.030,.012),(.028,.032)], hierro, 30, .002)
aro(S_@T((0,0,-.712))@rot(90), .0300, .0080, hierro, .34, 30)

C0 = S_@T((0,0,.400))
bloque(C0, (.460,.250,.270), forja, .24, .08, 3, 44)
for x in (-.130,.130): bloque(C0@T((x,0,0)), (.048,.278,.298), hierro, .22, .03, x, 32)
for x in (-1,1):
    bloque(C0@T((x*.232,0,0)), (.052,.228,.248), pavon, .26, .06, x, 32)
    for y in (-1,0,1):
        for z in (-1,0,1):
            if y or z: tubo([C0@V((x*.250,y*.074,z*.082)), C0@V((x*.300,y*.080,z*.088))], lambda f: .0190*(1-f)**.7+.0008, hierro, n=12, seg=10)
    for y in (-1,1):
        for z in (-1,1): remache(C0@V((x*.130,y*.130,z*.106)), .0135, bronce)
pieza(C0@T((0,0,.136)), [(.056,-.02),(.060,.0),(.044,.026),(.026,.040),(.001,.044)], hierro, 30, .002)
tubo([C0@V((0,0,.160)), C0@V((0,0,.215)), C0@V((0,0,.290))], lambda f: .0270*(1-f)**.8+.0008, hierro, n=18, seg=12)
pieza(C0@T((0,0,-.136))@Matrix.Diagonal((1,1,-1,1)), [(.066,-.02),(.068,.0),(.052,.036),(.034,.076)], hierro, 30, .002)
# El ojo: una raja en la cara que da a quien mira.
g = 1 if (C0.to_3x3()@V((0,1,0))).y < 0 else -1
pieza(C0@T((0,g*.122,0))@rot(-90*g)@Matrix.Diagonal((1.45,.86,1,1)), [(.074,-.010),(.080,.004),(.070,.018),(.056,.014),(.050,-.004)], hierro, 44, .003)
ojo = C0@V((0,g*.126,0))
o = bola((0,0,0), 1)
o.matrix_world = C0@T((0,g*.112,0))@Matrix.Diagonal((.076,.030,.044,1))
o.data.materials.append(luminoso('ojo', BRASA, 4.2))
o.data.shade_smooth()
filo([(-.0085,0),(0,.046),(.0085,0),(0,-.046)], .010, metal('pupila', (.012,.008,.006), (.006,.004,.003), .4, .5), C0@T((0,g*.143,0)), .4)
for s in (-1,1): tubo([C0@V((s*.120,g*.128,.012)), C0@V((s*.066,g*.150,.052)), C0@V((0,g*.156,.050))], lambda f: .0125*math.sin(math.pi*(.12+.80*f)), pavon, n=26, seg=9)

# Cadenas partidas que ya no la sujetan.
def suelta(p, puntos, r):
    q = [p]+[p+V(d) for d in puntos]
    cadena(q, r, hierro, r*2.5, r*.36)
s0 = A(-.700)
suelta(s0, ((-.06,-.03,-.10),(-.18,-.05,-.13),(-.30,-.03,-.05)), .0170)
suelta(C0@V((-.130,g*.12,-.150)), ((-.08,-.05,-.10),(-.15,-.04,-.24),(-.26,-.02,-.30)), .0145)
suelta(C0@V((.130,-g*.10,-.150)), ((.07,.03,-.12),(.17,.02,-.20),(.29,.0,-.17)), .0145)
# Estela del golpe: tiras de aire caliente alrededor del asta, y chispas.
aire = luminoso('aire', BRASA, 1.3)
for k in range(4):
    q, g0 = [], 1.57*k
    for j in range(26):
        f = j/25
        r = .055+.12*f
        a = g0+f*(3.6+.4*k)
        q.append(S_@V((math.cos(a)*r,math.sin(a)*r,.16-f*(.72+.05*k)))+V((-.10*f*f,0,-.03*f)))
    tubo(q, lambda v: .0034*math.sin(math.pi*min(1,v*.9+.1))**.8*(1-.6*v)+.0002, aire, n=80, seg=6, rug=.4, sem=k)
puntos = []
for _ in range(420):
    f = u_(0,1)**1.3
    puntos.append(S_@V((random.gauss(0,.05+.13*f),random.gauss(0,.05+.10*f),.38-1.0*f))+V((-.10*f,0,0)))
granos(puntos, luminoso('chispa', BRASA, 3), (.0014,.0050))

plato(alto=1.96, centro=1.38, res=(int(1040*esc),int(1090*esc)), cam_z=1.48, dist=5.2)
luz('AREA', (-1,-2.0,2.2), 120, (1,.86,.68), 1.0, (0,0,1.4))
luz('POINT', ojo+V((0,-.15,0)), 3.4, BRASA, .05, grupo='f')
luz('POINT', A(.05)+V((-.05,-.22,0)), 2.2, BRASA, .07, grupo='f')
luz('AREA', (1.1,.4,2.0), 26, BRASA, .7, (0,0,1.5), grupo='f')
luz('AREA', (-1.1,.5,1.6), 26, BRASA, .7, (0,0,1.4), grupo='f')
tomas(f'viviente{i}', spp, {'ojos': [ojo], 'fuego': [C0@V((0,g*.10,0))], 'pie': [(0,0,0)]})
