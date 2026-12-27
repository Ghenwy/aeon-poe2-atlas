"""Rompecostillas, de Villafrey. Un espantajo de huesos atados que se tiene en una sola pierna: un yugo de fémures con cuatro brazos colgando y un sonajero de costillas, vértebras y cráneos. Dentro del costillar, la luz de la maldición."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util2 import *
from bestia import *
from arena import granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+877)
H, B = base_huesos((.47,.40,.29), (.040,.024,.014))
V, u_ = Vector, random.uniform
G = Matrix.Rotation(D([17,-20][i]), 4, 'Z')
X = lambda *p: G@V(p)
LUZ = (.42,.12,1)
soga = metal('soga', (.25,.185,.105), (.080,.054,.030), .9, .5)
cuero = metal('cuero', (.085,.046,.028), (.026,.014,.009), .60, .48)
harapo = tela('harapo', (.070,.050,.042), (.021,.016,.015), .60)
halo = luminoso('maldición', LUZ, 1.8)
brasa = ardiente('nudo', (.030,.018,.040), LUZ, 5, 6, .05, .12)

# ---------- las piezas, sacadas del esqueleto
def centrada(ns):
    m = malla(H, ns)
    a = np.empty(len(m.vertices)*3, 'f')
    m.vertices.foreach_get('co', a)
    a = a.reshape(-1,3)
    m.transform(Matrix.Translation(-V(((a.max(0)+a.min(0))/2).tolist())))
    return m
def larga(ns): m = malla(H, ns); return m, eje(m)
LADOS = ('left','right')
femur, pierna = [larga([f'{l} femur']) for l in LADOS], [larga([f'{l} tibia',f'{l} fibula']) for l in LADOS]
brazo, ante = [larga([f'{l} humerus']) for l in LADOS], [larga([f'{l} radius',f'{l} ulna']) for l in LADOS]
mano = [larga([n for n in H if re.search(rf'metacarpal|phalanx of {l} (thumb|index|middle|ring|little)|capit|hamat|trapez|scaph|lunat|triq',n) and l in n]) for l in LADOS]
pie = centrada([n for n in H if 'left' in n and re.search('metatars|talus|calcan|cuneif|cuboid|navic|toe',n)])
costillar = centrada([n for n in H if re.search(r'\brib\b|costal|thoracic vertebra|sternum',n)])
cadera = centrada(['left hip bone','right hip bone','sacrum'])
vertebra, lumbar = centrada(['sixth thoracic vertebra']), centrada(['third lumbar vertebra'])
costilla = [centrada([f'{l} {o} rib']) for l in LADOS for o in ('fourth','sixth','eighth')]
cara_, quijada = craneo(H)
for m in (cara_, quijada): m.transform(Matrix.Translation(-CC))
def hueso(par, a, b, g=1.2, giro=0): return entre(par[0], par[1], X(*a), X(*b), g, giro)
def ata(p, d, r, n=4, m=soga): d = (G.to_3x3()@V(d)).normalized(); venda(X(*p)-d*.022, X(*p)+d*.022, r, r, m, n, .0064, p[0]*9)

# ---------- una pierna: dos tibias y dos fémures atados, y un pie grande
pon(pie, T(X(.005,-.050,.062))@G@Matrix.Scale(1.62,4))
tob, rod, ing = (.0,.015,.110), (.030,-.105,.520), (.0,.030,.930)
for k, x in enumerate((-.030,.030)):
    hueso(pierna[k], (rod[0]+x,rod[1],rod[2]), (tob[0]+x*.8,tob[1],tob[2]), 1.25, k*2.1)
    hueso(femur[k], (ing[0]+x*1.5,ing[1],ing[2]), (rod[0]+x*1.1,rod[1],rod[2]), 1.22, k*2.6)
for p, d, r in ((tob,(0,0,1),.058),((.018,-.050,.330),(.05,-.3,1),.066),(rod,(0,0,1),.078),((.014,-.040,.730),(-.05,.35,1),.070)): ata(p, d, r, 5)

# ---------- cadera, espinazo y costillar
pon(cadera, T(X(0,.045,.995))@G@rot(12,0,4)@Matrix.Scale(1.18,4))
espina = curva([(0,.085,1.03),(.012,.115,1.18),(-.006,.095,1.36),(.0,.040,1.54),(0,.0,1.70)], 15)
for k, p in enumerate(espina):
    d = (espina[min(k+1,14)]-espina[max(k-1,0)]).normalized()
    m3 = base(d, V((0,1,0)))
    pon(lumbar if k < 6 else vertebra, G@T(p)@m3.to_4x4()@Matrix.Rotation(u_(-.12,.12),4,'Z')@Matrix.Scale(1.30-.012*k,4))
pon(costillar, T(X(0,-.030,1.330))@G@rot(9,0,3)@Matrix.Diagonal((1.22,1.20,1.10,1)))
foco = X(0,-.030,1.300)
o = bola(foco, .075, (1,.85,1.25)); o.data.materials.append(brasa); o.data.shade_smooth()

# ---------- el yugo: fémures cruzados arriba, cúbitos abajo y travesaños
A, Z = 1.690, 1.500
hueso(femur[0], (-.735,.030,A-.105), (-.265,.010,A-.012), 1.42, .4)
hueso(femur[1], (.040,-.020,A+.020), (-.420,.020,A-.045), 1.38, 2.2)
hueso(femur[1], (.735,.030,A-.105), (.265,.010,A-.012), 1.42, 1.1)
hueso(femur[0], (-.040,.030,A+.012), (.420,.0,A-.045), 1.38, 2.9)
for a, b, k in (((-.640,-.050,Z-.040),(-.200,-.070,Z+.004),0),((-.270,-.045,Z+.004),(.180,-.080,Z+.010),1),((.640,-.050,Z-.040),(.150,-.066,Z+.004),1)): hueso(pierna[k], a, b, 1.12, k*2)
for x, g in ((-.610,1.05),(-.340,1.10),(.335,1.10),(.612,1.05)):
    hueso(ante[int(x > 0)], (x,.006,A-.055-.05*abs(x)), (x*.985,-.050,Z-.02), g, x*7)
    ata((x,.006,A-.055-.05*abs(x)), (1,0,-.14*(1 if x > 0 else -1)), .046)
    ata((x*.985,-.052,Z-.022), (1,0,0), .040)
ata((0,.0,A+.004), (1,0,0), .062, 7); ata((0,-.004,A-.02), (0,.2,1), .070, 5, cuero)

# ---------- cabeza: un cráneo sin quijada delante del yugo, inclinado
K = T(X(.004,-.185,A+.055))@G@rot([15,12][i],[-9,8][i],[7,-8][i])@Matrix.Scale(1.26,4)
pon(cara_, K)
ata((.0,-.080,A+.010), (0,1,.2), .036, 5)
ojos = []
for s in (-1,1):
    p = K@V((s*.0305,-.040,-.012))
    remache(p, .0120, luminoso(f'ojo{s}', LUZ, 5))
    ojos.append(p)
for k in range(9):      # púas de hueso atadas detrás, como una corona torcida
    a = (k-4)*.26
    q = K@V((.052*math.sin(a),.040,.062+.020*math.cos(a)))
    e = G.to_3x3()@V((math.sin(a)*1.1,.30,math.cos(a)))
    tubo([q, q+e*.080, q+e*(.150+.050*(k%2))+V((u_(-.02,.02),0,0))], lambda f: .0115*(1-f)**.6+.0006, B, n=16, seg=9, rug=.12, sem=k)

# ---------- cuatro brazos que cuelgan, con las manos abiertas
for s in (-1,1):
    q = int(s > 0)
    e = [.03,-.04][i]*s
    for ho, co, mu, fin, g in (((s*.715,.020,A-.110), (s*.840,-.050,1.225+e), (s*.735,-.205,.900+e), (s*.700,-.265,.690+e), 1.26),
                               ((s*.430,.030,Z-.030), (s*.565,.060,1.190-e), (s*.450,-.060,.905-e), (s*.425,-.100,.715-e), 1.08)):
        hueso(brazo[q], ho, co, g, s*1.3); hueso(ante[q], co, mu, g, s*.8); hueso(mano[q], mu, fin, g*1.12, s*.5)
        ata(co, V(mu)-V(ho), .044*g); ata(ho, (1,0,0), .046*g); ata(mu, V(fin)-V(co), .032*g, 3)

# ---------- el sonajero
def cuelga(x, y, z, lo, que, k):
    a = X(x,y,z)
    b = a+V((u_(-.02,.02),u_(-.02,.01),-lo))
    cuerda([a+V((0,0,.02)), a.lerp(b,.5)+V((u_(-.012,.012),0,0)), b], .0044, soga, 30, 2, 10)
    r = Matrix.Rotation(u_(0,6.28),4,'Z')
    if que == 'cráneo':
        e = .50+.10*(k%2)
        pon(cara_, T(b-V((0,0,.055*e)))@G@rot(u_(-12,16),u_(-14,14),u_(-30,30))@Matrix.Scale(e,4)); pon(quijada, T(b-V((0,0,.055*e)))@G@rot(u_(10,24),0,0)@Matrix.Scale(e,4))
    elif que == 'costilla': pon(costilla[k%6], T(b-V((0,0,.055)))@r@rot(u_(50,100),u_(-20,20),0)@Matrix.Scale(.95,4))
    elif que == 'vértebras':
        for j in range(4): pon(vertebra, T(a.lerp(b,.45+.18*j))@r@rot(u_(-16,16),u_(-16,16),40*j)@Matrix.Scale(.86,4))
    else:
        for j in range(3):
            d = V((math.cos(j*2.1),math.sin(j*2.1),0))*.018
            tubo([b+d+V((0,0,.02)), b+d*1.5-V((0,0,.045)), b+d*1.3-V((0,0,.105+.02*j))], lambda f: .0085*(1+.35*abs(2*f-1)**3), B, n=16, seg=9, rug=.10, sem=j)
for k, (x, lo, que) in enumerate(((-.560,.170,'vértebras'),(-.475,.300,'cráneo'),(-.290,.190,'costilla'),(-.205,.095,'tabas'),(.215,.110,'tabas'),(.290,.230,'vértebras'),(.480,.190,'costilla'),(.545,.330,'cráneo'),(-.085,.080,'costilla'),(.105,.075,'costilla'))):
    cuelga(x, -.085, Z-.02, lo, que, k)
# Harapos atados al yugo.
for k in range(13):
    x = -.62+.103*k+u_(-.02,.02)
    a = X(x,.040,A-.06-.05*abs(x))
    lo, an = u_(.24,.52), u_(.018,.034)
    tubo([a, a+V((u_(-.02,.02),.03,-lo*.35)), a+V((u_(-.04,.04),.05,-lo*.7)), a+V((u_(-.06,.06),.04,-lo))], lambda f, an=an: an*(1-.45*f)*(1+.25*math.sin(f*17)), cuero if k%3 else harapo, n=40, seg=8, plano=.12, normal=lambda p: X(0,-1,0).normalized(), rug=.5, sem=k)

# ---------- la maldición: hilos de luz que giran alrededor, y motas
for k in range(5):
    q, g0 = [], math.tau*k/5
    for j in range(30):
        f = j/29
        a = g0+f*(5.2+.5*k)
        r = .16+.30*f+.05*math.sin(f*9+k)
        q.append(foco+V((math.cos(a)*r*1.35,math.sin(a)*r*.8,-.42*f+.30*math.sin(f*3+k)*f)))
    tubo(q, lambda f: .0036*math.sin(math.pi*min(1,f*.94+.06))**.8*(1-.55*f)+.0003, halo, n=110, seg=6, rug=.45, sem=k)
granos([foco+q for q in [V((random.gauss(0,.36),random.gauss(0,.24),random.gauss(-.10,.34))) for _ in range(400)] if abs(q.x) < .80 and abs(q.z) < .95], halo, (.0012,.0044))

plato(alto=2.24, centro=1.02, res=(int(1180*esc),int(1220*esc)), cam_z=1.22, dist=5.4)
luz('AREA', (-1.2,-2.2,2.0), 128, (1,.87,.70), 1.0, (0,0,1.1))
luz('AREA', (1.2,-2.0,.8), 26, (1,.90,.78), 1.0, (0,0,.9))
luz('POINT', foco, 7, LUZ, .05, grupo='f')
luz('POINT', foco+V((0,-.34,.05)), 1.4, LUZ, .08, grupo='f')
luz('AREA', (1.3,.4,1.7), 26, LUZ, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.3,.7,1.6), 32, LUZ, .8, (0,0,1.2), grupo='f')
tomas(f'rompecostillas{i}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
