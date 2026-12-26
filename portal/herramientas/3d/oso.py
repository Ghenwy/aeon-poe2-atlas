"""Protector salvaje. Un oso de espíritu: pelaje oscuro con vetas de luz y un rugido que intimida."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia(-46, i+83)
C = Vector((0,-.74,.98))
cab = rot(10,0,14).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
s.tramo((0,.56,.76), (0,.18,.78), .265, .285)
s.tramo((0,.18,.78), (0,-.24,.86), .285, .300)
s.bola((0,-.20,1.08), .205, (.92,1.2,1))
s.tramo((0,-.26,.92), C, .265, .165)
s.tramo(K(0,.02,.0), K(0,-.09,.0), .158, .118, 6)
s.tramo(K(0,-.09,-.010), K(0,-.275,-.045), .088, .056, 8)
s.bola(K(0,-.300,-.040), .046)
s.tramo(K(0,-.03,-.115), K(0,-.235,-.200), .074, .036, 8)
for x in (-1,1):
    s.bola(K(x*.082,-.045,-.040), .072)
    s.tramo(K(x*.050,-.085,.078), K(x*.060,-.145,.052), .036, .024, 5)
    s.bola(K(x*.118,.045,.125), .050, (1,.55,1))
garras = []
def zarpa(p, g):
    for k in range(5):
        a = p+Vector(((k-2)*.042*g,-.050*g,-.008))
        b = a+Vector(((k-2)*.010*g,-.075*g,-.012))
        s.tramo(a, b, .036*g, .031*g, 4)
        garras.append((b+Vector((0,-.018*g,.004)), b+Vector(((k-2)*.006*g,-.098*g,-.030))))
for x in (-1,1):
    d = Vector((x*.235,-.36-.10*x,.070))
    s.tramo((x*.21,-.26,.80), (x*.265,-.15-.04*x,.47), .185, .128, 9)
    s.tramo((x*.265,-.15-.04*x,.47), (x*.240,-.29-.09*x,.165), .128, .098, 9, .08)
    s.tramo((x*.240,-.29-.09*x,.165), d, .098, .086, 5)
    zarpa(d, 1.05)
    a = Vector((x*.215,.56+.09*x,.065))
    s.tramo((x*.175,.52,.72), (x*.255,.36+.06*x,.42), .205, .138, 9)
    s.tramo((x*.255,.36+.06*x,.42), (x*.220,.62+.08*x,.185), .128, .086, 9)
    s.tramo((x*.220,.62+.08*x,.185), a, .086, .078, 5)
    zarpa(a+Vector((0,-.04,0)), .95)
s.tramo((0,.80,.80), (0,.88,.72), .055, .035, 4)
piel = cuero_vivo('piel', (.085,.060,.050), (.030,.021,.018), .5, 55)
s.piel(piel, .0085, 6, ((.08,.015),(.020,.008)))

adelante = np.array((cab@Vector((0,-1,0)))[:])
def morro(P): return suave((P-np.array(C))@adelante, .10, .22)*(1-suave(np.linalg.norm(P-np.array(C),axis=1),.40,.46))
def corriente(P, N):
    x, y, z = P.T
    baja = 1-suave(z,.46,.70)
    return np.stack([x*.7, 1-.75*baja, -.42-.75*baja-.5*suave(-N[:,2],-.3,.4)], 1)
lomo = lambda P: suave(P[:,2],.92,1.14)
collar = lambda P: suave(-P[:,1],.24,.44)*(1-suave(-P[:,1],.74,.86))
def largo(P, N): return (.046+.034*lomo(P)+.038*collar(P)+.030*suave(-N[:,2],.1,.7))*(1-.72*morro(P))*(1-.35*(1-suave(P[:,2],.15,.35)))
# Las vetas siguen el cuerpo como tatuajes: bandas de ruido estiradas a lo largo.
def vetas(P, N):
    q = P*np.array((1,.42,1))
    v = np.abs(ruido(q,5.4,21)+.45*ruido(q,12,4))
    return np.clip(1-v/.060,0,1)*suave(P[:,2],.30,.60)*(1-.75*morro(P))*(s.rng.random(len(P)) < .72)
pelo = pelaje('pelo', (0,(.012,.009,.008)), (.42,(.050,.034,.026)), (.74,(.135,.092,.064)), (1,(.27,.20,.145)), brasa=(.24,1,.46), fuerza=3.4)
s.pelo(70000, pelo, largo, corriente, lambda P, N: .26+.24*lomo(P)+.20*suave(N[:,2],-.1,.9)+.16*morro(P)+.10*ruido(P,4,2),
       vale=lambda P, N: 1-suave((P-np.array(C))@adelante,.245,.285)*(np.linalg.norm(P-np.array(C),axis=1)<.42), alza=.36, grueso=.95, calor=vetas)

hueso = marfil(claro=(.58,.50,.36), oscuro=(.10,.05,.026))
uña = metal('garra', (.075,.066,.056), (.030,.021,.016), .38, .5)
negro = metal('trufa', (.030,.026,.026), (.014,.011,.010), .20, .8)
for a, b in garras: s.cono(a, b, .0165, uña, .22)
for x in (-1,1):
    s.cuerno([K(x*.032,-.278,-.072), K(x*.036,-.292,-.110), K(x*.034,-.284,-.152)], .0145, hueso)
    s.cuerno([K(x*.026,-.232,-.178), K(x*.030,-.246,-.142), K(x*.029,-.242,-.100)], .0130, hueso)
    for k in range(5):
        s.cono(K(x*(.036+.002*k),-.236+.030*k,-.078-.002*k), K(x*(.037+.002*k),-.238+.030*k,-.104-.002*k), .0082, hueso)
        s.cono(K(x*(.029+.004*k),-.200+.030*k,-.172+.012*k), K(x*(.030+.004*k),-.202+.030*k,-.146+.012*k), .0078, hueso)
for r3, p in (((.030,.022,.024),(0,-.336,-.030)),):
    o = bola((0,0,0), 1)
    o.matrix_world = s.G@T(K(*p))@cab.to_4x4()@Matrix.Diagonal((*r3,1))
    o.data.materials.append(negro)
    o.data.shade_smooth()
o = bola((0,0,0), 1)
o.matrix_world = s.G@T(K(0,-.155,-.142))@cab.to_4x4()@rot(20)@Matrix.Diagonal((.030,.085,.015,1))
o.data.materials.append(metal('lengua', (.20,.040,.032), (.075,.016,.013), .24, .95))
o.data.shade_smooth()
ALMA = (.24,1,.46)
ojos = [s.ojo(K(x*.064,-.150,.040), .0125, ALMA, 30) for x in (-1,1)]

plato(alto=1.72, centro=.60, res=(int(1240*esc),int(880*esc)), cam_z=1.0, dist=5.5)
luz('AREA', (-.8,-2.1,1.9), 108, (1,.86,.68), 1.4)
luz('AREA', (.7,-.4,2.0), 36, ALMA, 1.1, (0,0,.7), grupo='f')
luz('AREA', (-1.4,.5,1.2), 26, ALMA, 1.0, (0,0,.7), grupo='f')
luz('POINT', s.G@K(0,-.20,-.115), 1.6, ALMA, .03, grupo='f')
tomas(f'oso{i}', spp, {'ojos': ojos[1:], 'fuego': [s.G@K(0,-.21,-.115)], 'pie': [(0,0,0)]})
