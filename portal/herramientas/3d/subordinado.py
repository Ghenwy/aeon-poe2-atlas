"""Subordinado, en pleno salto. Un siervo consumido, con un saco cosido por cabeza, vendas, calzón de arpillera y garras. La soga del cuello se quedó atrás.
0: cae sobre ti con las dos garras. 1: agazapado, a punto de saltar."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+503)
u_, V = random.uniform, Vector
t = Tropa((.46,.40,.31), (.070,.044,.030), cabeza=1.06, manos=1.32)
E, w = t.E, t.w
garra = lambda lado, a: {f'd{d}{k}.{lado}': (-a*[.40,.85,.70][k]*(.8+.1*d),0,(d-2.4)*[7,-7][lado=='right'] if k==0 else 0) for d in range(1,5) for k in range(3)}
def brazo_(lado, muneca, codo, dedos, dorso):
    t._dos_huesos('brazo.'+lado, 'codo.'+lado, 'muneca.'+lado, V(muneca), V(codo), V((0,1,0)))
    f, n = V(dedos).normalized(), -V(dorso).normalized()
    n = (n-f*n.dot(f)).normalized()
    t.orienta('muneca.'+lado, Matrix((n.cross(f), -n, -f)).transposed())
    posar(E, garra(lado, 40))
def pierna_(lado, tobillo, rodilla, baja):
    t._dos_huesos('cadera.'+lado, 'rodilla.'+lado, 'tobillo.'+lado, V(tobillo), V(rodilla), V((0,-1,0)))
    t.orienta('tobillo.'+lado, rot(baja,0,0).to_3x3())
if i == 0:
    E.J['raiz'].location.z += .10
    posar(E, {'raiz': (0,0,20), 'pelvis': (46,0,0), 'lum1': (8,4,-4), 'lum3': (8,4,-4), 'torax': (6,5,-8), 'cer1': (-24,0,-4), 'craneo': (-38,-8,-8)})
    brazo_('right', (-.330,-.720,1.330), (-1,.25,.10), (-.10,-.86,-.30), (-.10,-.28,.95))
    brazo_('left', (.430,-.610,1.120), (1,.35,-.10), (.20,-.90,-.42), (.12,-.35,.92))
    pierna_('left', (.250,.330,.430), (.55,-.80,.10), 62)
    pierna_('right', (-.130,.560,.560), (-.45,-.70,-.25), 78)
else:
    E.J['raiz'].location.z -= .420
    posar(E, {'raiz': (0,0,-22), 'pelvis': (38,0,0), 'lum1': (10,-3,4), 'lum3': (10,-3,4), 'torax': (8,-4,6), 'cer1': (-26,0,4), 'craneo': (-34,9,10)})
    brazo_('left', (.300,-.560,.115), (1,.30,.25), (.10,-.92,-.38), (.0,-.40,.92))
    brazo_('right', (-.470,-.440,.330), (-1,.25,.30), (-.05,-.80,-.55), (-.15,-.45,.88))
    t.pisa('left', .330, .020, 44, 34)
    t.pisa('right', -.290, .230, -38, 46)
pe = w('pelvis')
Rz, Rp, Rt, Rc = t.giro('raiz'), t.giro('pelvis'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rp@V((x,y,z))
LUZ = (.40,.12,1)

piel = cuero_vivo('piel', (.400,.330,.300), (.175,.120,.115), .46, 130)
una = mat.hueso('uña', claro=(.42,.34,.24), oscuro=(.075,.040,.024))
arpillera = tela('arpillera', (.210,.155,.095), (.070,.046,.028), 0)
lino = tela('venda', (.250,.215,.170), (.095,.072,.055), .30)
trapo_ = tela('calzón', (.115,.082,.052), (.038,.026,.018), 0)
trapo = tela('trapo', (.058,.044,.040), (.018,.014,.014), .85)
soga = metal('soga', (.27,.20,.115), (.085,.058,.032), .9, .5)
hierro = metal('hierro', (.13,.12,.11), (.075,.034,.016), .5, .46)
hilo = metal('hilo', (.045,.030,.024), (.016,.010,.008), .7, .4)

# ---------- cuerpo consumido: la piel pegada al hueso
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.bola(ho, .046)
    c.tramo(ho, co, .034, .025, .30)
    c.tramo(co, mu, .031, .019, .22)
    c.tramo(ho, P(s*.040,.020,1.420), .034, .036)
    c.tramo(ho+Rt@V((0,.0,-.030)), P(s*.064,-.092,1.270), .036, .024)
    c.tramo(P(s*.100,.080,1.360), P(s*.064,.076,1.090), .044, .036)
    c.tramo(ca, ro, .064, .040, .10)
    c.tramo(ro, to, .044, .026, .26)
    c.bola(ro, .041)
    pie = t.giro('tobillo.'+lado)
    c.tramo(to+pie@V((0,.018,-.020)), to+pie@V((s*.010,-.118,-.038)), .032, .020, 0, (1.2,1,.85), pie)
    c.mano(t, lado, 1.0)
c.tramo(K(0,.02,1.46), P(0,.03,1.39), .044, .048)
for z, r in ((1.12,.092),(1.18,.108),(1.25,.112),(1.32,.100),(1.38,.078)): c.bola(P(0,.010,z), r, (1.08,.76,.9), Rt)
c.tramo(P(0,-.004,1.120), bajo(0,-.010,.040), .084, .092, 0, (1.18,.80,1), Rp)
cuerpo = c.funde('cuerpo', piel, .0044, 5, 0, huesos(E, '^(?!.*(tooth|hyoid)).*'), ((.022,.0045),(.075,.0060)))
for lado in LADO:
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        e = (q[-1]-q[-2]).normalized()
        a = q[-1]+e*.024
        ab = t.giro('muneca.'+lado)@V((0,-1,0))
        tubo([a-e*.012, a+e*.030+ab*.002, a+e*.066-ab*.012], lambda f: .0088*(1-f)**.60+.0005, una, n=16, seg=9)
E.quitar('.')
B = malla(cuerpo)

# ---------- el saco de la cabeza: arpillera con costuras, dos rotos por ojos y la boca cosida
c = Carne()
c.bola(K(0,-.004,1.560), .108, (.92,1.08,1.02), Rc)
c.bola(K(0,-.030,1.500), .090, (.92,1.02,.98), Rc)
c.tramo(K(0,-.020,1.475), K(0,.004,1.420), .086, .070, 0, (1,1,.8), Rc)
c.tramo(K(.030,.050,1.650), K(.062,.105,1.735), .034, .012)      # la punta del saco, caída
for s in (-1,1): c.tramo(K(s*.060,-.050,1.420), K(s*.090,.0,1.395), .022, .030)
saco = c.funde('saco', arpillera, .0040, 4, 0, None, ((.050,.016),(.014,.006)))
S_ = malla(saco)
toca = lambda x, z: S_.ray_cast(K(x,-.40,z), Rc@V((0,1,0)))[0] or K(x,-.10,z)
hondo = metal('hueco', (.006,.003,.006), (.003,.002,.003), .8, .3)
ojos = []
for s, r in ((-1,1.0),(1,.84)):
    p = toca(s*.036, 1.548)
    o = bola((0,0,0), 1); o.matrix_world = T(p+Rc@V((0,.004,0)))@Rc.to_4x4()@rot(0,s*14,0)@Matrix.Diagonal((.0230*r,.0090,.0170*r,1)); o.data.materials.append(hondo)
    q = p+Rc@V((0,-.0055,-.001))
    remache(q, .0070*r, luminoso(f'ojo{s}', LUZ, 6))
    ojos.append(q)
    for k in range(9):      # hilos sueltos alrededor del roto
        a = k*math.tau/9+u_(-.2,.2)
        n = Rc@V((math.cos(a),0,math.sin(a)*.75))
        tubo([p+n*.0215*r, p+n*.030*r+Rc@V((0,-.006,0)), p+n*(.036+.010*u_(0,1))*r+Rc@V((0,-.003,-.006))], lambda f: .0014*(1-.6*f), hilo, n=8, seg=5)
boca = [toca(x, 1.478-.010*math.cos(x*32)) for x in [-.044+.011*k for k in range(9)]]
tubo([p+Rc@V((0,-.0015,0)) for p in boca], .0032, hilo, n=50, seg=6, rug=.3)
for k, p in enumerate(boca):
    d = Rc@V((.004*(-1)**k,0,.0145))
    tubo([p-d+Rc@V((0,.001,0)), p+Rc@V((0,-.006,0)), p+d+Rc@V((0,.001,0))], .0021, hilo, n=10, seg=6)
for k in range(12):     # la costura que sube por un lado
    z = 1.500+.0125*k
    p = toca(.064-.0016*k, z)
    tubo([p+Rc@V((-.009,.001,.002)), p+Rc@V((0,-.004,0)), p+Rc@V((.009,.001,-.002))], .0018, hilo, n=8, seg=5)
# Un parche.
p = toca(-.040, 1.606); q = T(p+Rc@V((0,-.001,0)))@Rc.to_4x4()@rot(0,16,0)
bloque(q, (.040,.006,.034), trapo, .25, .10, 3, 10)

# ---------- soga al cuello, vendas en el pecho y en los antebrazos, un grillete partido
cu_ = lambda a, z=0: K(.082*math.cos(a), .004+.086*math.sin(a), 1.424+z+.008*math.sin(a))
for z in (0,.017): cuerda([cu_(math.tau*j/16, z) for j in range(17)], .0110, soga, 70, 3, 20)
n0 = cu_(math.pi*.5, .010)
atras = Rz@V((0,1,0))
cola_ = [n0, n0+atras*.10+V((.03,0,.04)), n0+atras*.24+V((.09,0,[.10,-.02][i])), n0+atras*.36+V((.05,0,[.05,-.16][i])), n0+atras*.44+V((.12,0,[-.06,-.30][i]))]
cuerda(cola_, .0100, soga, 70, 3, 18)
for k in range(12): e = V((u_(-1,1),u_(-.3,1),u_(-1,.4))).normalized(); tubo([cola_[-1], cola_[-1]+e*.025, cola_[-1]+e*.050+V((0,0,-.012))], lambda f: .0022*(1-.7*f), soga, n=8, seg=5)
for k, (z, inc, gi, an) in enumerate(((1.345,14,.4,.030),(1.300,-10,1.9,.030),(1.250,8,3.0,.032),(1.205,-14,4.2,.030),(1.160,10,5.1,.028),(1.120,-6,.9,.028))): t.faja(lino, z, inc, gi, an, .012, k)
for lado, s in LADO.items():
    co, mu, ro, to = w('codo.'+lado), w('muneca.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    venda(co.lerp(mu,.30), co.lerp(mu,.95), .037, .026, lino, 8, .0110, s)
    if s > 0: venda(ro.lerp(to,.35), ro.lerp(to,.92), .044, .032, lino, 7, .0115, s)
to, ro = w('tobillo.right'), w('rodilla.right')
q = to.lerp(ro,.10)
aro(T(q)@base(ro-q,V((0,-1,0))).to_4x4(), .046, .020, hierro, .2, 28)
cadena([q+Rz@V((-.03,.03,0)), q+Rz@V((-.06,.10,[.06,-.02][i])), q+Rz@V((-.03,.20,[.03,-.05][i])), q+Rz@V((-.08,.29,[-.05,-.055][i]))], .0115, hierro, .028, .0040)

# ---------- calzón de arpillera y jirones
c = Carne()
for lado, s in LADO.items():
    ca, ro = w('cadera.'+lado), w('rodilla.'+lado)
    c.tramo(ca+Rp@V((s*.006,0,.02)), ca.lerp(ro,.78), .090, .070, .06)
c.tramo(bajo(0,0,.080), bajo(0,0,-.050), .118, .116, 0, (1.14,.84,1), Rp)
c.funde('calzón', trapo_, .0056, 5, 0, None, ((.034,.014),(.012,.004)))
C_ = lambda a, z=0, r=1: bajo(.150*r*math.cos(a), .118*r*math.sin(a), .085+z)
redondo = lambda p: (p-pe).normalized()
cuerda([C_(math.tau*j/20, .006*math.sin(j*1.7), 1.03) for j in range(21)], .0115, soga, 80, 3, 24)
aire = Rz@V((0,1,0))
for k in range(17):
    a = math.tau*k/17+u_(-.1,.1)
    p = C_(a, -.010, 1.04)
    lo, an = u_(.16,.38), u_(.016,.032)
    cae = (V((0,0,-1))+aire*[.95,.25][i]+redondo(p)*.25).normalized()
    tubo([p, p+cae*lo*.35+redondo(p)*.03, p+cae*lo*.7+V((0,0,.02*math.sin(k))), p+cae*lo], lambda f, an=an: an*(1-.55*f)*(1+.22*math.sin(f*15)), trapo, n=34, seg=8, plano=.12, normal=lambda q, p=p: redondo(p), rug=.5, sem=k)
for lado in LADO:       # el bajo del calzón, deshilachado
    ca, ro = w('cadera.'+lado), w('rodilla.'+lado)
    d = (ro-ca).normalized()
    for k in range(16):
        a = math.tau*k/16
        n = base(d,V((0,-1,0)))@V((math.cos(a),math.sin(a),0))
        p = ca.lerp(ro,.76)+n*.068
        tubo([p, p+d*.035+n*.006, p+d*u_(.055,.100)+n*u_(-.004,.010)], lambda f: .0100*(1-.7*f), trapo_, n=12, seg=6, plano=.25, rug=.4, sem=k)

plato(alto=2.10, centro=(1.02,.72)[i], res=(int(1080*esc),int(1140*esc)), cam_z=1.22, dist=5.4)
luz('AREA', (-1.2,-2.2,2.0), 118, (1,.87,.72), 1.0, (0,0,1.0))
luz('AREA', (1.1,-2.0,.7), 24, (.90,.88,.86), 1.0, (0,0,.8))
luz('POINT', K(0,-.26,1.52), .55, LUZ, .06, grupo='f')
luz('AREA', (1.3,.2,1.6), 26, LUZ, .8, (0,0,1.0), grupo='f')
luz('AREA', (-1.2,.8,1.7), 40, LUZ, .8, (0,0,1.0), grupo='f')
tomas(f'subordinado{i}', spp, {'ojos': ojos, 'fuego': [K(0,-.12,1.53)], 'pie': [(0,0,0)]})
