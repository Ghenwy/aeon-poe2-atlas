"""Guerrero esqueleto. Casco con nasal y crin raída, medio peto sobre las costillas, espada mellada y rodela de tablas.
0: espada en alto. 1: avanza con la espada tendida. 2: espera, con la espada recta y la rodela baja.
Se guarda como guerrero0 y guerrero1. El personaje de la clase Guerrero es titan.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
from bestia import pelaje

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+57)
u_ = random.uniform
V = Vector
t = Tropa((.47,.41,.30), (.034,.023,.014), cabeza=1.10, manos=1.26)
E, w = t.E, t.w
E.J['raiz'].location.z -= (.050,.075,.022)[i]
posar(E, {'raiz': (0,0,[-14,20,8][i]), 'lum1': ([3,6,1][i],0,[-3,3,1][i]), 'torax': ([7,13,4][i],0,[-8,8,3][i]), 'cer0': (4,0,[4,-4,-2][i]), 'craneo': ([-7,-12,-3][i],[0,0,5][i],[18,-24,-15][i]), 'mandibula': ([7,12,4][i],0,0)})
if i == 0:
    t.pisa('left', .215, -.215, 24)
    t.pisa('right', -.205, .140, -30, 6)
    puño_e, filo_ = V((-.405,-.175,1.120)), V((-.20,.12,.97)).normalized()
    centro_r, cara_r = V((.345,-.375,1.065)), V((.30,-1,.06)).normalized()
elif i == 2:
    t.pisa('left', .175, .060, 30)
    t.pisa('right', -.165, -.105, -16)
    puño_e, filo_ = V((-.325,-.265,1.085)), V((-.16,.46,.87)).normalized()
    centro_r, cara_r = V((.405,-.265,.870)), V((.48,-.87,.08)).normalized()
else:
    t.pisa('left', .200, .185, 22, 16)
    t.pisa('right', -.215, -.235, -18)
    puño_e, filo_ = V((-.455,-.250,1.055)), V((-.66,-.34,.67)).normalized()
    centro_r, cara_r = V((.325,-.375,1.090)), V((.24,-1,.12)).normalized()
t.agarra('right', puño_e, filo_, V((-1,.45,-.55)), 68)
t.agarra('left', centro_r-cara_r*.075, V((.25,.05,1)), V((1,.55,-.50)), 66)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
ALMA = (.16,1,.68)

hierro = metal('hierro', (.215,.225,.215), (.085,.042,.022), .34, .555)
canto = metal('canto', (.40,.385,.33), (.090,.048,.024), .30, .58)
bronce = metal('bronce', (.42,.27,.105), (.060,.115,.090), .34, .56)
cuero = metal('cuero', (.098,.054,.029), (.030,.016,.010), .58, .45)
negro = metal('cuero negro', (.040,.034,.030), (.014,.012,.010), .55, .5)
madera = metal('tablas', (.150,.086,.044), (.046,.027,.016), .66, .47)
clara = metal('tablas claras', (.200,.122,.066), (.066,.038,.022), .66, .47)
malla_ = tela('malla', (.060,.062,.058), (.014,.014,.014), 1.05)
paño = tela('paño', (.026,.066,.066), (.008,.020,.022), .95)
crin = pelaje('crin', (0,(.005,.010,.010)), (.5,(.018,.044,.042)), (1,(.090,.135,.115)))
runa = luminoso('runa', ALMA, 1.6)

def borde(q, r, m, n=120): return tubo(q, r, m, n=n, seg=8)
def chapa(sup, m, nu=36, nv=18, grueso=.0055, canto_=None, r=.0052):
    """Placa curva sobre sup(u, v), con su reborde."""
    vs = [sup(a/nu, b/nv) for b in range(nv+1) for a in range(nu+1)]
    fs = [(b*(nu+1)+a, b*(nu+1)+a+1, (b+1)*(nu+1)+a+1, (b+1)*(nu+1)+a) for b in range(nv) for a in range(nu)]
    o = objeto('chapa', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    if canto_:
        q = [sup(a/12,0) for a in range(13)]+[sup(1,b/8) for b in range(1,9)]+[sup(1-a/12,1) for a in range(1,13)]+[sup(0,1-b/8) for b in range(1,9)]
        borde(q, r, canto_, 170)
    return o

# ---------- casco: bóveda con nervio, banda, nasal, carrilleras y cubrenuca
Q = T(cara(0,-.012,1.600))@Rc.to_4x4()@rot(-7)
O = Q@Matrix.Diagonal((1,1.20,1,1))
pieza(O, [(.0985,-.020),(.1025,-.014),(.1020,.010),(.0965,.040),(.0840,.070),(.0620,.095),(.0350,.111),(.0120,.118),(.001,.119)], hierro, 56, .0022, i)
aro(O@T((0,0,-.006)), .1060, .0145, bronce, .08, 56)
for k in range(18):
    a = 2*math.pi*k/18
    remache(O@V((.1068*math.cos(a),.1068*math.sin(a),-.006)), .0052, canto)
nervio = [O@V((0,.1040*math.sin(f),-.002+.1220*math.cos(f))) for f in [D(-92+23*k) for k in range(9)]]
tubo(nervio, .0115, bronce, n=60, seg=9, plano=.7, normal=lambda p: (p-Q@V((0,0,.02))).normalized())
for g in (-1,1):
    q = [O@V((g*.1015*math.sin(f),-.010,.004+.1150*math.cos(f))) for f in [D(4+17*k) for k in range(6)]]
    tubo(q, .0062, canto, n=40, seg=8, plano=.6, normal=lambda p: (p-Q@V((0,0,.02))).normalized())
filo([(-.0145,.012),(-.0110,-.030),(-.0135,-.062),(0,-.074),(.0135,-.062),(.0110,-.030),(.0145,.012)], .0060, bronce, Q@T((0,-.1290,-.006))@rot(-7), .35)
def carrillera(s):
    def f(a, v):
        g = -math.pi/2+s*(D(26)+D(62)*a)
        bajo_ = .108-.050*abs(a-.38)**1.3*1.6-.020*(a < .12)
        r = .1020-.0060*v
        return O@V((r*math.cos(g), r*math.sin(g)*(1-.06*v), -.012-bajo_*v))
    return f
for s in (-1,1):
    chapa(carrillera(s), hierro, canto_=canto, r=.0044)
    remache(carrillera(s)(.40,.10)+Rc@V((s*.004,-.003,0)), .0085, bronce)
chapa(lambda a, v: O@V(((.1040+.034*v*v)*math.cos(D(8+164*a)), (.1040+.034*v*v)*math.sin(D(8+164*a)), -.014-.092*v)), hierro, canto_=canto, r=.0048)
# Crin raída a lo largo del nervio, que cae hacia atrás.
curvas, tonos = [], []
for _ in range(1500):
    f = D(u_(-58,92))
    p = O@V((u_(-.006,.006), .1040*math.sin(f), .004+.1220*math.cos(f)))
    n = (p-Q@V((0,0,.01))).normalized()
    atras = Rc@V((u_(-.30,.30),1,.10))
    lo = u_(.055,.105)*(1.15 if f > 0 else .85)*(.55 if u_(0,1) < .22 else 1)
    curvas.append([p, p+n*lo*.62+atras*lo*.18, p+n*lo*.72+atras*lo*.62, p+n*lo*.50+atras*lo*1.05-V((0,0,lo*.35))])
    tonos.append(u_(0,1))
haz(curvas, lambda f: .0021*(1-f)**.55+.0003, crin, 7, 4, tonos)

# ---------- medio peto, correas y hombreras
def talle(z):
    k = [(1.02,.140,.104),(1.10,.150,.116),(1.19,.166,.134),(1.28,.172,.138),(1.35,.158,.120),(1.41,.120,.096)]
    for p, q in zip(k, k[1:]):
        if z <= q[0]:
            f = max(0,(z-p[0])/(q[0]-p[0]))
            return p[1]+(q[1]-p[1])*f, p[2]+(q[2]-p[2])*f
    return k[-1][1:]
def peto(a, v):
    z = 1.388-.300*v+.050*math.sin(math.pi*a)*v
    g = D(-97+128*a+30*(v-.5)*(1-a))
    rx, ry = talle(z)
    quilla = .008*max(0,1-abs(a-.10)/.10)
    return P((rx+.012)*math.cos(g), .006+(ry+.012)*math.sin(g)-quilla, z)
chapa(peto, hierro, 48, 26, .0070, bronce, .0068)
for a in (.05,.26,.47,.68,.89):
    for v in (.05,.955): remache(peto(a,v)+(peto(a,v)-P(0,.006,1.24)).normalized()*.004, .0062, canto)
for v in (.36,.66): borde([peto(.04+.92*k/12,v+.05*math.sin(math.pi*k/12))+(peto(.04+.92*k/12,v)-P(0,.006,1.24)).normalized()*.003 for k in range(13)], .0046, canto, 80)
fuera = lambda p: (p-V((nk.x,nk.y+.02,p.z))).normalized()
tubo([P(-.146,.02,1.385), P(-.128,-.100,1.340), P(-.080,-.152,1.300), P(.000,-.162,1.275)], .0150, cuero, n=50, seg=8, plano=.28, normal=fuera, rug=.1)
tubo([P(-.148,.03,1.150), P(-.137,-.080,1.140), P(-.086,-.140,1.135), P(.030,-.150,1.135)], .0140, cuero, n=50, seg=8, plano=.28, normal=fuera, rug=.1)
for x, y, z, g in ((-.066,-.158,1.293,24),(-.066,-.154,1.135,2)): bloque(T(P(x,y,z))@Rt.to_4x4()@rot(0,g,-22), (.034,.013,.030), canto, .2, .05)
def hombrera(lado, capas, r):
    s = LADO[lado]
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    brazo = (co-ho).normalized()
    alta = (Rt@V((s*.42,-.12,1))).normalized()
    for k in range(capas):
        f = k/max(1,capas-1)
        d = (alta*(1-.66*f)+brazo*.66*f+Rt@V((s*.20,-.05,0))).normalized()
        q = T(ho+alta*(.020-.020*f)+brazo*(.000+.080*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.04-.08*f,1.22-.10*f,1,1))
        pieza(q, [(.001,r*.66),(r*.42,r*.61),(r*.80,r*.35),(r,-.002),(r*1.05,-.030),(r*.98,-.030),(r*.92,-.004),(r*.55,r*.36)], hierro, 44, .003, k+i)
        aro(q@T((0,0,-.024)), r*1.055, .0052, bronce if k == 0 else canto, .06, 44)
        for g in range(-3,4): remache(q@V((r*.99*math.sin(g*.42),-r*.99*math.cos(g*.42),-.008)), .0056, canto)
hombrera('left', 3, .092)
hombrera('right', 2, .080)
embozo(t, paño, i+3, (.070,.150), (1.462,1.352), 2.4)

# ---------- brazales, greba, rodillera y vendas
for lado, s in LADO.items():
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.12))@base(d,V((0,-1,0))).to_4x4()
    m = hierro if lado == 'left' else cuero
    pieza(mw, [(.040,0),(.053,-.004),(.055,.006),(.049,L*.30),(.041,L*.62),(.045,L*.72),(.036,L*.72)], m, 34, .003, s)
    for f, r in ((.03,.0565),(.34,.0500),(.70,.0465)): aro(mw@T((0,0,L*f)), r, .0062, canto if lado == 'left' else bronce, .12, 34)
    if lado == 'right':
        for g in range(5):
            x = mw.to_3x3()@V((math.sin(g*.42-.84),math.cos(g*.42-.84),0))
            tubo([mw@V((0,0,L*.05))+x*.0545, mw@V((0,0,L*.35))+x*.0495, mw@V((0,0,L*.66))+x*.0430], .0062, hierro, n=18, seg=7, plano=.6, normal=lambda p: x)
ro, to = w('rodilla.left'), w('tobillo.left')
d, L = (to-ro).normalized(), (to-ro).length
mw = T(ro.lerp(to,.14))@base(d,Rz@V((0,-1,0))).to_4x4()
pieza(mw, [(.046,0),(.060,.003),(.061,.02),(.058,L*.26),(.047,L*.58),(.043,L*.68),(.050,L*.72),(.040,L*.72)], hierro, 36, .003)
for f, r in ((.02,.0625),(.68,.0485)): aro(mw@T((0,0,L*f)), r, .0070, bronce, .12, 36)
borde([mw@V((0,.0625,.012)), mw@V((0,.0625,L*.26)), mw@V((0,.0500,L*.60))], .0058, canto, 24)
q = T(ro+Rz@V((0,-.030,.006)))@base(Rz@V((0,-1,.10)),V((0,0,1))).to_4x4()
q = q@Matrix.Diagonal((1.02,1.22,1,1))
pieza(q, [(.001,.030),(.014,.029),(.030,.021),(.048,.012),(.060,-.004),(.063,-.020),(.056,-.020),(.048,-.004)], hierro, 40, .002)
aro(q@T((0,0,-.014)), .0640, .0050, bronce, .08, 40)
aro(q@T((0,0,.018)), .0300, .0040, canto, .2, 30)
remache(q@V((0,0,.028)), .0100, bronce)
venda(w('tobillo.right').lerp(w('rodilla.right'),.08), w('tobillo.right').lerp(w('rodilla.right'),.60), .034, .042, cuero, 9, .0125, i)

# ---------- faldón de malla, tiras de cuero herradas y cinto
cu = t.cuerpos()
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.150+.085*v,.113+.075*v,pe.z+.075-.40*v,0), malla_, nu=130, nv=60, abre=lambda v: 6, sem=i+5, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=30, defo=gira(.4))
manto(lambda v: (.172+.09*v,.132+.08*v,pe.z+.070-.60*v,0), paño, nu=44, nv=70, abre=lambda v: 143, sem=i+9, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=34, defo=gira(math.pi+(-.10,.12,.05)[i]))
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.166*r*math.cos(a), .128*r*math.sin(a), .080+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
for k in range(20):
    a = 2*math.pi*(k+.5)/20
    if -math.sin(a) > .965: continue
    r, lo = redondo(C_(a)), u_(.205,.250)
    x = r.cross(V((0,0,1))).normalized()*u_(-.012,.012)
    q = [C_(a,.0,1.06), C_(a,-lo*.45,1.17)+x*.5, C_(a,-lo,1.36)+x]
    tubo(q, lambda f: .0215*(1-.16*f), cuero if k%2 else negro, n=26, seg=10, plano=.16, normal=lambda p: r, rug=.08, sem=k)
    e = (q[2]-q[1]).normalized()
    filo([(-.0190,.012),(-.0200,-.014),(0,-.034),(.0200,-.014),(.0190,.012)], .0050, hierro if k%3 else bronce, T(q[2]+r*.003)@base(-e,r).to_4x4(), .35)
    for f in (.34,.66): remache(q[0].lerp(q[2],f)+r*(.006+.010*math.sin(math.pi*f)), .0068, canto)
tubo([C_(2*math.pi*j/18, .004*math.sin(j*1.3), 1.05) for j in range(19)], .0300, cuero, n=110, seg=10, plano=.26, normal=redondo, rug=.06)
for z in (-.024,.024): borde([C_(2*math.pi*j/18, z+.004*math.sin(j*1.3), 1.10) for j in range(19)], .0056, bronce, 110)
q = T(C_(-math.pi/2,.0,1.17))@base((Rz@V((0,-1,.05))).normalized(),V((0,0,1))).to_4x4()
pieza(q, [(.001,.016),(.020,.014),(.026,.006),(.036,.006),(.042,.010),(.045,-.004),(.001,-.008)], bronce, 38, .001)
remache(q@V((0,0,.010)), .0150, canto)
for k in range(8): remache(q@V((.0315*math.cos(k*math.pi/4),.0315*math.sin(k*math.pi/4),.006)), .0042, canto)

# ---------- espada ancha, con mellas y un canal con runas que apenas arden
S_ = T(puño_e)@base(filo_, (V((.25,-1,.10)), V((.35,-1,-.15)), V((.55,-1,.40)))[i]).to_4x4()
venda(S_@V((0,0,-.070)), S_@V((0,0,.070)), .0165, .0165, negro, 9, .0098, 2)
tubo([S_@V((0,0,-.085)), S_@V((0,0,.085))], .0145, cuero, n=6, seg=12)
pieza(S_@T((0,0,-.085)), [(.001,-.040),(.016,-.037),(.027,-.022),(.027,-.008),(.017,.004),(.015,.012)], bronce, 28, .001)
tubo([S_@V((x,0,z)) for x, z in ((-.120,.118),(-.085,.094),(-.030,.086),(0,.086),(.030,.086),(.085,.094),(.120,.118))], lambda f: .0115+.0050*abs(2*f-1)**4, bronce, n=50, seg=10, plano=.8, normal=lambda p: S_.to_3x3()@V((0,1,0)))
pieza(S_@T((0,0,.086))@Matrix.Diagonal((1.5,.9,1,1)), [(.001,-.014),(.020,-.012),(.026,.002),(.022,.022),(.001,.026)], bronce, 26, .001)
izq = [(-.034,.100),(-.036,.200),(-.033,.300),(-.0265,.312),(-.0330,.326),(-.038,.440),(-.041,.540),(-.0335,.552),(-.040,.568),(-.036,.680),(-.022,.772),(0,.838)]
der = [(.020,.780),(.034,.690),(.0290,.676),(.0360,.660),(.041,.560),(.039,.430),(.0330,.418),(.0385,.402),(.034,.280),(.036,.190),(.034,.100)]
filo(izq+der, .0072, canto, S_, .42)
for y in (-1,1):
    tubo([S_@V((0,y*.0060,.120)), S_@V((0,y*.0060,.420)), S_@V((0,y*.0045,.690))], lambda f: .0078*(1-.55*f), hierro, n=24, seg=8, plano=.35, normal=lambda p: S_.to_3x3()@V((0,1,0)))
    for k in range(6):
        z = .180+.080*k
        g = random.Random(k).choice((-38,0,38))
        filo([(-.0024,-.019),(-.0024,.019),(.0024,.019),(.0024,-.019)], .0011, runa, S_@T((0,y*.0098,z))@rot(0,g), .2)
        if k%2: filo([(-.0020,-.010),(-.0020,.010),(.0020,.010),(.0020,-.010)], .0011, runa, S_@T((.004,y*.0098,z+.012))@rot(0,g+80), .2)

# ---------- rodela: tablas, llantas, estrella, umbo y dos flechas partidas
R_ = T(centro_r)@base(cara_r, V((.10,0,1))).to_4x4()
RAD = .312
for k in range(8):
    x = -RAD+RAD*2*(k+.5)/8
    h = 2*math.sqrt(max(0,RAD**2-(abs(x)-.006)**2))-.018
    bloque(R_@T((x,(0,.004,-.003,.002)[k%4],.004*math.sin(k*2.1))), (RAD*2/8-.0045,h,.020), clara if k%3 == 1 else madera, .14, .05, k+i*9, 16)
aro(R_, RAD+.010, .0165, hierro, .075, 90)
for z in (.0165,-.0165): borde([(R_@V(((RAD+.006)*math.cos(2*math.pi*k/40),(RAD+.006)*math.sin(2*math.pi*k/40),z)) ) for k in range(41)], .0056, canto, 170)
for k in range(24):
    a = 2*math.pi*k/24
    remache(R_@V(((RAD-.008)*math.cos(a),(RAD-.008)*math.sin(a),.0185)), .0070, canto)
    if k%2 == 0:
        # Grapas que abrazan el canto.
        bloque(R_@rot(0,0,360*k/24)@T((RAD-.010,0,.014)), (.046,.020,.007), bronce, .3, .04, k, 8)
for k in range(8):
    g, lo = 45*k, (.205 if k%2 == 0 else .140)
    filo([(-.0230 if k%2 == 0 else -.0165,.070),(0,lo+.055),(.0230 if k%2 == 0 else .0165,.070)], .0062, bronce if k%2 == 0 else hierro, R_@rot(0,0,g)@T((0,0,.0150))@rot(90)@rot(0,180), .42)
for r, z, m in ((.106,.018,hierro),(.078,.030,bronce)): aro(R_@T((0,0,z)), r, .0075, m, .16, 48)
pieza(R_, [(.100,.012),(.098,.022),(.084,.028),(.072,.046),(.048,.072),(.022,.085),(.001,.088)], hierro, 48, .002)
remache(R_@V((0,0,.088)), .0125, bronce)
for k in range(8): remache(R_@V((.090*math.cos(k*math.pi/4+.39),.090*math.sin(k*math.pi/4+.39),.027)), .0062, canto)
for x, y, lo, d in (((-.150,.170,.240,(-.75,.85,1)),(.185,-.120,.110,(.80,-.30,1))) if i == 0 else ((.120,.195,.230,(.55,.95,1)),(-.190,-.090,.090,(-.6,-.2,1)))):
    p = R_@V((x,y,.012))
    d = (R_.to_3x3()@V(d)).normalized()
    tubo([p-d*.012, p+d*lo*.5, p+d*lo], .0056, clara, n=8, seg=7)
    if lo > .2:
        for g in range(3): filo([(.004,-.075),(.024,-.066),(.025,-.012),(.004,-.002)], .0013, negro, T(p+d*lo)@base(d,V((0,0,1))).to_4x4()@rot(0,0,120*g+20), .1)

plato(alto=2.2, centro=1.0, res=(int((900,1180,860)[i]*esc),int(1030*esc)))
luz('AREA', (-1,-1.8,1.6), 82, (1,.82,.60), 1)
luz('POINT', cara(0,-.17,1.50), 1.5, ALMA, .03, grupo='f')
luz('AREA', (.95,-.6,1.85), 19, ALMA, .8, (0,0,1.1), grupo='f')
luz('AREA', (-.9,.5,1.2), 20, ALMA, .8, (0,0,1), grupo='f')
tomas(f'guerrero{i}', spp, {'ojos': t.ojos(), 'fuego': [cara(0,-.12,1.5)], 'pie': [(0,0,0)]})
