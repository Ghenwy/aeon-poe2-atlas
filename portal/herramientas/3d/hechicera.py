"""La Hechicera, discípula de Varashta. Máscara dorada, y en alto la barya de la que sale la arena de sus genios."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import pelaje, cuero_vivo
from arena import arenisca, granos

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(53)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.04, manos=1.10)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x -= s*.004
    E.J['cadera.'+lado].location.x += s*.006
posar(E, {'raiz': (0,0,-12), 'pelvis': (0,-5,0), 'lum1': (-3,5,2), 'lum3': (-4,5,3), 'torax': (-2,4,8), 'cer1': (3,-3,0), 'craneo': (3,-6,8), 'mandibula': (0,0,0)})
E.J['raiz'].location.z -= .020
t.pisa('right', -.125, .030, -14)
t.pisa('left', .150, -.150, 18, 26)
t.agarra('right', V((-.335,-.245,1.845)), V((.15,-.10,1)), V((-1,.10,-.60)), 24)
t.agarra('left', V((.560,-.300,1.060)), V((0,-1,0)), V((.7,.5,-1)), 18)
E.J['craneo'].rotation_mode = 'QUATERNION'
posar(E, puno('right', 20))
t.orienta('muneca.right', base(-V((-.05,-.12,1)), -V((.35,-.85,.25))))
posar(E, puno('left', 12))
t.orienta('muneca.left', base(-V((.82,-.36,-.28)), -V((-.12,-.35,-1))))
for lado, s in LADO.items(): posar(E, {f'd{d}0.{lado}': (-6-3*d,0,s*(d-2.4)*8) for d in range(1,5)})
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))

oro = metal('oro', (.66,.44,.17), (.22,.105,.034), .24, .66)
bronce = metal('bronce', (.36,.20,.085), (.110,.052,.026), .30, .62)
noche = tela('noche', (.040,.046,.135), (.011,.013,.044), .60)
morado = tela('morado', (.135,.032,.150), (.040,.010,.050), .78)
jiron = tela('jirón', (.030,.024,.034), (.010,.008,.012), 1.15)
malla_ = metal('malla', (.045,.040,.060), (.016,.014,.022), .55, .5)
piel = cuero_vivo('piel', (.430,.265,.180), (.290,.160,.105), .42, 210)
AMBAR = (1,.50,.13)
ambar = luminoso('ámbar', AMBAR, 10)

# ---------- cuerpo: manos y cuello al aire, calzas oscuras
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho, .046)
    c.tramo(ho, co, .038, .029, .06)
    c.tramo(co, mu, .031, .0185, .10)
    c.tramo(ho, P(s*.050,.012,1.405), .040, .034)
    c.mano(t, lado, .86)
c.tramo(cara(0,.010,1.455), P(0,.012,1.385), .043, .046)
for z, r in ((1.22,.105),(1.28,.108),(1.34,.090),(1.385,.066)): c.bola(P(0,-.004,z), r, (1.10,.78,.8), Rt)
c.funde('cuerpo', piel, .0040, 9, 0, None, ((.040,.0020),))
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.006,0,.03)), ro, .088, .054, .04)
    c.tramo(ro, to, .053, .032, .14)
    c.tramo(to+pie@V((0,.022,-.018)), to+pie@V((s*.006,-.125,-.046)), .033, .025, 0, (1.05,1,.85), pie)
c.tramo(P(0,-.004,1.17), bajo(0,0,.09), .098, .118, 0, (1.10,.80,1), Rz)
c.tramo(bajo(0,0,.09), bajo(0,0,-.05), .128, .130, 0, (1.16,.84,1), Rz)
c.funde('calzas', malla_, .0058, 7, 0, None, ((.030,.004),))
E.quitar('.')

# ---------- corsé de bronce con remates de oro
def anillo(perfil, m, dentro=P, seg=80, pecho=0., grueso=.005):
    vs, fs = [], []
    for z, rx, ry, cy in perfil:
        for k in range(seg):
            a = 2*math.pi*k/seg
            dos = sum(math.exp(-((math.cos(a)*rx-x)/.050)**2) for x in (-.066,.066))*max(0,-math.sin(a))
            vs.append(dentro(rx*math.cos(a), cy+ry*math.sin(a)-pecho*dos*math.exp(-((z-1.255)/.050)**2), z))
    for j in range(len(perfil)-1):
        for k in range(seg): fs.append((j*seg+k, j*seg+(k+1) % seg, (j+1)*seg+(k+1) % seg, (j+1)*seg+k))
    o = objeto('anillo', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    return o
def talle(z):
    """Radios del corsé: cintura estrecha, y se abre hacia el pecho y la cadera."""
    k = [(1.005,.130,.102),(1.085,.112,.090),(1.180,.130,.108),(1.270,.154,.128),(1.345,.150,.112)]
    for p, q in zip(k, k[1:]):
        if z <= q[0]:
            f = max(0,(z-p[0])/(q[0]-p[0]))
            f = f*f*(3-2*f)
            return p[1]+(q[1]-p[1])*f, p[2]+(q[2]-p[2])*f
    return k[-1][1:]
anillo([(z,*talle(z),-.004) for z in [1.010+.0145*k for k in range(24)]], bronce, pecho=.026)
for z in (1.012,1.085,1.342): anillo([(z-.007,talle(z)[0]+.001,talle(z)[1]+.001,-.004),(z,talle(z)[0]+.008,talle(z)[1]+.008,-.004),(z+.007,talle(z)[0]+.001,talle(z)[1]+.001,-.004)], oro, pecho=.026, grueso=.004)
for x in (-1,1):
    tubo([P(x*(.012+.018*k),-.112-.036*min(1,k/3.5)+.004*k*k*.2,1.030+.056*k) for k in range(6)], .0052, oro, n=50, seg=8)
q = P(0,-.150,1.225)
aro(T(q)@Rt.to_4x4()@rot(90), .034, .006, oro, .24, 40)
remache(q, .0145, ambar)
# Faja y cinto de monedas.
seda = metal('seda', (.150,.036,.165), (.046,.012,.058), .66, .5)
for k in range(5): tubo([bajo(.139*math.cos(a), .111*math.sin(a), .118+.017*k+.007*math.sin(a*2+k*1.7)) for a in [2*math.pi*j/16 for j in range(17)]], .0165, seda, n=90, seg=8, plano=.42, normal=lambda p: (p-V((pe.x,pe.y,p.z))).normalized(), rug=.5, sem=k)
C_ = lambda a, z=0, r=1: bajo(.158*r*math.cos(a), .124*r*math.sin(a), .085+z)
def moneda(M, r, luz_=False):
    pieza(M, [(.001,-r*.10),(r*.92,-r*.10),(r,-r*.05),(r,r*.05),(r*.92,r*.10),(.001,r*.10)], oro, 34, 0)
    aro(M@T((0,0,r*.09)), r*.80, r*.05, oro, .12, 34)
    n = 5
    for k in range(4): filo([(-r*.10,.0),(0,r*.66),(r*.10,.0)], r*.05, ambar if luz_ else bronce, M@T((0,0,r*.12))@rot(90,0,0)@rot(0,90*k,0), .4)
for k in range(2): tubo([C_(2*math.pi*j/16, .022*k-.012+.006*math.sin(j*1.7+k)) for j in range(17)], .0125, bronce if k else oro, n=90, seg=8, plano=.5, normal=lambda p: (p-V((pe.x,pe.y,p.z))).normalized())
for k in range(15):
    a = -math.pi*(.02+.96*k/14)
    p = C_(a,-.045-.020*math.sin(math.pi*k/14),1.24)
    moneda(T(p)@base(Rz@V((math.cos(a),math.sin(a),.12)),V((0,0,1))).to_4x4(), .0215)

# ---------- falda abierta en capas, cola y mangas rotas
cu = [bola(pe, .134, (1.08,.82,.9)), bola(bajo(0,0,-.10), .146, (1.08,.84,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .086), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .062)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
largo = pe.z+.045
manto(lambda v: (.152+.27*v**1.25,(.152+.25*v**1.25)*.80,pe.z+.070-largo*v,.10*v*v), noche, nu=150, nv=100, abre=lambda v: 15+15*v, sem=2, cuerpos=cu, fijos=lambda u, v: 1 if v < .035 else 0, cuadros=40, defo=gira(.42))
manto(lambda v: (.172+.30*v,(.172+.28*v)*.80,pe.z+.076-largo*.80*v,.10*v), morado, nu=76, nv=84, abre=lambda v: 112, sem=6, cuerpos=cu, fijos=lambda u, v: 1 if v < .035 else 0, cuadros=38, defo=gira(2.75))
manto(lambda v: (.178+.30*v,(.178+.29*v)*.82,pe.z+.078-largo*.66*v,.0), morado, nu=36, nv=74, abre=lambda v: 156, sem=11, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=36, defo=gira(-.72))
quita(cu)
def manga(lado, m, sem):
    """Manga de campana, sujeta en el brazo y en la muñeca; lo demás cae."""
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    ruta = curva([ho.lerp(co,.30), co, co.lerp(mu,.72)], 40)
    def pasa(p, v):
        k = min(39, int(v/.55*39)) if v < .55 else 39
        o = ruta[k]
        d = (ruta[min(39,k+1)]-ruta[max(0,k-1)]).normalized()
        x = d.cross(V((0,0,1))).normalized()
        z = x.cross(d)
        q = o+x*p[0]+z*p[1]
        if v >= .55: q += V((0,0,-1))*(v-.55)*.62+d*(v-.55)*.10
        return q
    c_ = [capsula(ho, co, .034), capsula(co, mu, .026)]
    manto(lambda v: (.046+.050*max(0,v-.2),.046+.050*max(0,v-.2),0,0), m, nu=60, nv=80, abre=lambda v: 0 if v < .55 else 52*min(1,(v-.55)/.2), sem=sem, cuerpos=c_, fijos=lambda u, v: 1 if v < .52 else 0, cuadros=34, defo=pasa)
    quita(c_)
manga('right', jiron, 4)
manga('left', jiron, 9)
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    d = (mu-co).normalized()
    M_ = base(d,V((0,-1,0))).to_4x4()
    for k, (f, r) in enumerate(((.90,.0265),(.84,.0275),(.78,.0285))): aro(T(co.lerp(mu,f))@M_, r, .0055, oro if k != 1 else bronce, .16, 30)
    d = (co-ho).normalized()
    aro(T(ho.lerp(co,.30))@base(d,V((0,-1,0))).to_4x4(), .0455, .013, oro, .12, 36)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    q = T(ro.lerp(to,.14))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(q, [(.050,0),(.061,.004),(.058,.10),(.048,.24),(.041,.30),(.036,.30)], bronce, 34, .001)
    for z, r in ((.010,.0625),(.285,.0435)): aro(q@T((0,0,z)), r, .007, oro)

# ---------- hombreras, cuello alto y capa corta
for lado, s in LADO.items():
    ho = w('brazo.'+lado)
    d = Rt@V((s*.62,-.14,1))
    q = T(ho+Rt@V((s*.006,.002,.018)))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1,1.18,1,1))
    pieza(q, [(.001,.052),(.026,.048),(.050,.028),(.064,.0),(.067,-.018),(.061,-.018),(.056,.002)], bronce, 34, .001)
    aro(q@T((0,0,-.014)), .0675, .0055, oro)
embozo(t, morado, 5, r=(.062,.158), z=(1.430,1.338), pliegues=1.6)
def cuello():
    vs, fs, uv, nu, nv = [], [], [], 80, 26
    for j in range(nv+1):
        v = j/nv
        for k in range(nu+1):
            u = k/nu
            a = -math.pi/2+D(58)+(2*math.pi-2*D(58))*u
            atras = max(0, math.sin(a))
            r = .070+.052*v+.030*v*v*atras
            vs.append(P(r*1.06*math.cos(a), .020+r*math.sin(a), 1.392+.150*v*(.50+.62*atras)+.012*v*math.sin(u*math.pi*8)))
            uv.append((u, .30*v))
    for j in range(nv):
        for k in range(nu): a = j*(nu+1)+k; fs.append((a, a+1, a+nu+2, a+nu+1))
    o = objeto('cuello', vs, fs, morado)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    o.modifiers.new('g', 'SOLIDIFY').thickness = .006
    tubo(vs[-(nu+1):], .0046, oro, n=140, seg=7)
cuello()
for x in (-1,1): cadena([P(x*.070,-.066,1.405), P(x*.050,-.138,1.352), P(0,-.166,1.305)], .0070, oro, .015, .0024)
moneda(T(P(0,-.172,1.290))@Rt.to_4x4()@rot(90), .0205)

# ---------- cabeza: máscara de oro, media melena negra y tiara con el sol
c = Carne()
K = cara
c.bola(K(0,-.022,1.560), .086, (.84,1.02,1.12), Rc)
c.bola(K(0,-.050,1.505), .058, (.90,.92,1.15), Rc)
c.bola(K(0,-.076,1.462), .0235, (1.05,.9,.9), Rc)
for s in (-1,1):
    c.arco([K(s*.010,-.1010,1.5510), K(s*.030,-.0990,1.5610), K(s*.052,-.0800,1.5560)], .0070)
    c.bola(K(s*.036,-.0780,1.5120), .0220)
    c.arco([K(s*.050,-.0660,1.5000), K(s*.034,-.0760,1.4740), K(s*.012,-.0860,1.4560)], .0135)
c.tramo(K(0,-.0990,1.5500), K(0,-.1150,1.5130), .0060, .0082)
c.bola(K(0,-.1090,1.5060), .0092, (1.5,1,.8), Rc)
c.arco([K(-.0180,-.0950,1.4845), K(-.0075,-.1040,1.4880), K(0,-.1035,1.4862), K(.0075,-.1040,1.4880), K(.0180,-.0950,1.4845)], .0047)
c.arco([K(-.0150,-.0950,1.4775), K(0,-.1035,1.4735), K(.0150,-.0950,1.4775)], .0056)
c.funde('máscara', oro, .0021, 8, 0, None, ((.020,.0010),))
ojos = []
for s in (-1,1):
    o = bola((0,0,0), 1)
    o.matrix_world = T(K(s*.0305,-.0905,1.5345))@Rc.to_4x4()@rot(0,s*-8)@Matrix.Diagonal((.0165,.0120,.0078,1))
    o.data.materials.append(metal(f'hueco{s}', (.012,.010,.010), (.006,.005,.005), .7, .5))
    p = K(s*.0305,-.1020,1.5345)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@rot(0,s*-8)@Matrix.Diagonal((.0120,.0040,.0036,1))
    o.data.materials.append(luminoso(f'ojo{s}', (1,.62,.16), 22))
    ojos.append(p+Rc@V((0,-.004,0)))
pelo = pelaje('melena', (0,(.006,.005,.008)), (.5,(.020,.016,.024)), (1,(.070,.060,.085)))
curvas, tonos = [], []
for k in range(5200):
    a = u_(math.pi*-.17, math.pi*1.17)
    f = u_(0,1)**.7
    alto = math.pi/2*(1-f)
    r = V((math.cos(a)*math.cos(alto)*.082, -.010+math.sin(a)*math.cos(alto)*.098, 1.572+math.sin(alto)*.090))
    n = V((math.cos(a), math.sin(a)*1.0, .25)).normalized()
    baja = 1.445+u_(-.022,.022)+.020*max(0,math.sin(a))
    lado_ = 1 if r.x > 0 else -1
    vuelo_ = u_(0,.022)
    q = [r, r+n*.018+V((0,0,.004)), V((r.x*1.16+lado_*.012,r.y*1.10,1.540))+n*.012, V((math.cos(a)*(.100+vuelo_),-.006+math.sin(a)*(.114+vuelo_),1.492)), V((math.cos(a)*(.092+vuelo_)-lado_*.004,-.006+math.sin(a)*(.106+vuelo_)-.006,baja))]
    curvas.append([K(*p) for p in q])
    tonos.append(u_(.15,.95))
haz(curvas, lambda f: .0014*(1-f)**.45+.0003, pelo, 12, 4, tonos)
tiara = [K(.0885*math.cos(a), -.012+.1065*math.sin(a), 1.592+.016*max(0,-math.sin(a))) for a in [math.pi*(-1.10+1.20*j/24) for j in range(25)]]
tubo(tiara, .0095, oro, n=90, seg=9, plano=.40, normal=lambda p: (p-K(0,-.012,1.592)).normalized())
q = K(0,-.126,1.622)
aro(T(q)@Rc.to_4x4()@rot(82), .0225, .0045, oro, .26, 34)
remache(q, .0110, ambar)
for k in range(9):
    a = math.pi*(k/8)
    filo([(-.0042,.024),(0,.050+.010*(k%2)),(.0042,.024)], .0022, oro, T(q)@Rc.to_4x4()@rot(-8)@rot(0,-90+180*k/8), .4)

# ---------- la barya en alto, otras seis alrededor y la arena que sale de ella
palma = t.palma('right')
alta = palma+V((.015,-.030,.165))
moneda(T(alta)@base(V((.22,-1,.10)),V((0,0,1))).to_4x4(), .092, True)
aro(T(alta)@base(V((.22,-1,.10)),V((0,0,1))).to_4x4(), .108, .0065, oro, .08, 60)
for k in range(7):
    a = 2*math.pi*k/7+.5
    p = V((math.cos(a)*(.62+.10*math.sin(k*2)), math.sin(a)*.42-.05, 1.02+.34*math.sin(a*1.5+k)))
    moneda(T(p)@base(V((u_(-.7,.7),-1,u_(-.5,.5))),V((0,0,1))).to_4x4(), u_(.026,.040), k%3 == 0)
seca = metal('grano', (.62,.40,.19), (.34,.19,.085), .9, .9)
def hilo(n):
    """La arena baja de la moneda dando vueltas alrededor de ella hasta el suelo."""
    o = []
    for _ in range(n):
        v = u_(0,1)
        a = -2.25+v*8.4+random.gauss(0,.10+.10*v)
        r = (.05+.52*math.sin(math.pi*min(1,v*.80+.02))**.8)*(1+random.gauss(0,.045))
        c0 = alta.lerp(V((.02,.02,0)), min(1,v*1.9))
        z = alta.z*(1-v)**1.15+.012
        o.append(V((c0.x*(1-v)+math.cos(a)*r, c0.y*(1-v)+math.sin(a)*r*.66, z+random.gauss(0,.016))))
    return o
def suelo(n):
    o = []
    for _ in range(n):
        a, r = u_(0,2*math.pi), min(abs(random.gauss(0,.28))+.06, u_(.55,.74))
        o.append(V((math.cos(a)*r, math.sin(a)*r*.62, .003+.018*math.exp(-r*6)*u_(0,1))))
    return o
granos(hilo(11000), seca, (.0012,.0040))
granos(suelo(7000), seca, (.0014,.0050))
granos(hilo(1500)+suelo(200), ambar, (.0012,.0034))
mano_ = t.palma('left')
granos([mano_+V((random.gauss(0,.030),random.gauss(0,.030),-.02-abs(random.gauss(0,.10)))) for _ in range(900)], seca, (.0010,.0032))
granos([mano_+V((random.gauss(0,.030),random.gauss(0,.030),-.02-abs(random.gauss(0,.08)))) for _ in range(160)], ambar, (.0010,.0030))

plato(alto=2.38, centro=1.075, res=(int(1040*esc),int(1180*esc)), cam_z=1.30, dist=5.4)
luz('AREA', (-1,-2.0,1.9), 130, (1,.86,.70), 1.1)
luz('POINT', alta+V((0,-.13,0)), 9, AMBAR, .05, grupo='f')
luz('POINT', mano_+V((0,-.06,-.06)), 2.4, AMBAR, .03, grupo='f')
luz('POINT', cara(0,-.22,1.52), .28, AMBAR, .03, grupo='f')
luz('AREA', (.9,-1.1,.30), 22, AMBAR, .9, (0,0,1.0), grupo='f')
luz('AREA', (-1.2,.5,1.7), 30, AMBAR, .8, (0,0,1.3), grupo='f')
luz('AREA', (1.2,.5,1.5), 26, (.62,.34,1), .8, (0,0,1.2), grupo='f')
tomas('hechicera', spp, {'ojos': ojos, 'fuego': [alta], 'pie': [(0,0,0)]})
