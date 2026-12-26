"""El Mercenario. Capitán de granaderos: ballesta al hombro, el brazo por delante dando la orden y seis granadas cruzadas en el pecho."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import pelaje

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(37)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.20)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.024
    E.J['cadera.'+lado].location.x += s*.008
E.J['raiz'].location.z -= .035
posar(E, {'raiz': (0,0,10), 'lum1': (-2,2,-4), 'lum3': (-2,3,-5), 'torax': (3,3,-10), 'cer1': (3,0,0), 'craneo': (-1,-4,26), 'mandibula': (3,0,0)})
t.pisa('left', .285, -.17, 34)
t.pisa('right', -.215, .11, -30)
# La ballesta va del puño, delante del pecho, a la espalda, por encima del hombro.
a_, b_ = V((-.245,-.300,1.155)), V((-.300,.215,1.640))
eje = (b_-a_).normalized()
t.agarra('right', a_, eje, V((-1,.15,-.55)), 60)
orden = V((.80,-.62,.13)).normalized()
t.agarra('left', V((.635,-.545,1.455)), V((0,0,1)), V((.55,.35,-1)), 24)
posar(E, {**puno('left', 66), 'd10.left': (-4,0,0), 'd11.left': (-3,0,0), 'd12.left': (-3,0,0), 'd00.left': (-10,0,16)})
t.orienta('muneca.left', base(-orden, -V((-.55,-.25,-.80))))
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))

acero = metal('acero', (.33,.33,.33), (.150,.115,.090), .27, .68)
oscuro = metal('pavón', (.120,.122,.132), (.060,.044,.036), .33, .68)
laton = metal('latón', (.62,.41,.17), (.19,.090,.030), .30, .60)
cuero = metal('cuero', (.125,.068,.034), (.036,.020,.012), .52, .46)
negro = metal('cuero negro', (.044,.036,.032), (.015,.012,.011), .48, .50)
nogal = metal('nogal', (.155,.082,.040), (.048,.025,.014), .44, .50)
grana = tela('grana', (.175,.018,.014), (.048,.006,.007), .62)
grana_ = metal('grana dura', (.165,.018,.015), (.048,.007,.008), .84, .5)
gaban = tela('gabán', (.094,.066,.044), (.028,.020,.015), .58)
paño = tela('paño', (.080,.070,.058), (.026,.023,.020), 0)
mecha = luminoso('mecha', (1,.45,.10), 22)

# ---------- cuerpo: calzas, botas, mangas y guantes
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.012,0,.02)), ro, .102, .070, .04)
    c.tramo(ro, ro.lerp(to,.35), .070, .062)
c.tramo(bajo(0,0,.10), bajo(0,0,-.04), .135, .120, 0, (1.1,.82,1), Rz)
c.funde('calzas', paño, .0075, 6, 0, None, ((.040,.013),(.013,.004)))
c = Carne()
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.16), to, .073, .050, .05)
    c.tramo(to+pie@V((0,.030,-.022)), to+pie@V((s*.010,-.150,-.044)), .047, .037, 0, (1.12,1,.82), pie)
c.funde('botas', negro, .0056, 7, 0, None, ((.035,.007),(.010,.0016)))
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho, .080)
    c.tramo(ho, co, .070, .052, .08)
    c.tramo(co, co.lerp(mu,.55), .052, .045)
    c.tramo(ho, P(s*.09,.0,1.33), .078, .090)
c.tramo(P(0,.004,1.16), bajo(0,0,.02), .128, .130, 0, (1.12,.84,1), Rz)
c.funde('mangas', paño, .0068, 6, 0, None, ((.030,.014),(.011,.004)))
c = Carne()
for lado in LADO:
    c.mano(t, lado, 1.12)
    c.tramo(w('codo.'+lado).lerp(w('muneca.'+lado),.60), w('muneca.'+lado), .034, .028)
c.funde('guantes', negro, .0040, 7, 0, None, ((.018,.0030),))
c = Carne()
c.tramo(cara(0,.004,1.455), P(0,.012,1.372), .060, .070)
c.bola(cara(0,-.012,1.550), .098, (.84,1.04,1.10), Rc)
c.funde('sombra', metal('sombra', (.030,.022,.018), (.012,.010,.009), .8, .5), .0060, 6)
E.quitar('.')

# ---------- coraza: peto con quilla, escarcelas y hombrera grande en el brazo que manda
def anillo(perfil, m, dentro=P, seg=76, quilla=.0, grueso=.006):
    """Revolución elíptica en el espacio del tórax: [(z, rx, ry, cy)]."""
    vs, fs = [], []
    for z, rx, ry, cy in perfil:
        for k in range(seg):
            a = 2*math.pi*k/seg
            q = max(0, -math.sin(a))
            vs.append(dentro(rx*math.cos(a), cy+ry*math.sin(a)-quilla*q**14, z))
    for j in range(len(perfil)-1):
        for k in range(seg): fs.append((j*seg+k, j*seg+(k+1) % seg, (j+1)*seg+(k+1) % seg, (j+1)*seg+k))
    o = objeto('anillo', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    return o
anillo([(1.040,.150,.120,.006),(1.075,.152,.126,.002),(1.120,.160,.140,-.002),(1.180,.176,.156,-.004),(1.240,.190,.164,-.002),(1.300,.193,.158,.004),(1.350,.176,.138,.012),(1.395,.132,.108,.018),(1.412,.108,.094,.020)], acero, quilla=.018)
for z, r in ((1.046,.1545),(1.128,.1665),(1.404,.118)): anillo([(z-.009,r,r*.80,.004),(z,r+.007,r*.80+.007,.004),(z+.009,r,r*.80,.004)], laton, quilla=.018 if z < 1.2 else 0, grueso=.004)
for k in range(3):
    r = .163+.012*k
    anillo([(.985-.052*k,r+.012,(r+.012)*.82,.004),(1.012-.052*k,r+.004,(r+.004)*.82,.004),(1.040-.052*k,r-.006,(r-.006)*.82,.004)], oscuro, dentro=lambda x, y, z: bajo(x,y,z-1.040+.135))
def hombrera(lado, capas, r, m1, m2):
    """Placas que montan una sobre otra y siguen al brazo."""
    s = LADO[lado]
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    brazo = (co-ho).normalized()
    arriba = (Rt@V((s*.35,-.12,1))).normalized()
    for k in range(capas):
        f = k/max(1,capas-1)
        d = (arriba*(1-.62*f)+brazo*.62*f+Rt@V((s*.18,-.05,0))).normalized()
        q = T(ho+arriba*(.030-.022*f)+brazo*(.004+.082*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.04-.10*f,1.20-.12*f,1,1))
        pieza(q, [(.001,r*.66),(r*.42,r*.61),(r*.80,r*.34),(r,-.004),(r*1.05,-.034),(r*.98,-.034),(r*.92,-.006),(r*.55,r*.36)], m1 if k%2 == 0 else m2, 38, .002, k)
        for g in range(-3,4): remache(q@V((r*.99*math.sin(g*.42),-r*.99*math.cos(g*.42),-.018)), .0068, laton)
hombrera('left', 3, .104, acero, oscuro)
hombrera('right', 2, .088, oscuro, acero)
for lado, s in LADO.items():
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d = (b-a).normalized()
    L = (b-a).length
    mw = T(a.lerp(b,.34))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.046,0),(.060,.004),(.064,L*.10),(.054,L*.38),(.049,L*.52),(.056,L*.64),(.048,L*.64)], acero if lado == 'left' else oscuro, 34, .002)
    for z, r in ((L*.03,.064),(L*.40,.0555)): aro(mw@T((0,0,z)), r, .0065, laton)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    q = T(ro+Rz@V((0,-.030,.010)))@base(Rz@V((0,-1,.10)),V((0,0,1))).to_4x4()
    pieza(q, [(.001,.066),(.034,.060),(.062,.036),(.074,.002),(.076,-.022),(.069,-.022),(.060,.010)], acero, 30, .002)
    mw = T(ro.lerp(to,.20))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(mw, [(.070,0),(.081,.004),(.080,.10),(.069,.24),(.062,.30),(.054,.30)], oscuro, 34, .002)
    for z, r in ((.010,.0825),(.285,.0645)): aro(mw@T((0,0,z)), r, .008, laton)

# ---------- gabán abierto, fajín y pañuelo
cu = [bola(pe, .160, (1.08,.82,.9)), bola(bajo(0,0,-.12), .172, (1.1,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .100), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .088)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.186+.20*v,(.186+.19*v)*.82,pe.z+.110-.70*v,.035*v), gaban, nu=130, nv=84, abre=lambda v: 34+10*v, sem=3, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=36, defo=gira(.06))
manto(lambda v: (.190+.09*v,(.190+.09*v)*.82,pe.z+.075-.44*v,.0), grana, nu=44, nv=60, abre=lambda v: 142, sem=8, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=34, defo=gira(-2.55))
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.186*r*math.cos(a), .152*r*math.sin(a), .085+z)
for k in range(4): tubo([C_(2*math.pi*j/16, .021*k-.022+.010*math.sin(j*1.1+k*2), 1.0+.02*(k%2)) for j in range(17)], .0185, grana_, n=90, seg=8, plano=.42, normal=lambda p: (p-V((pe.x,pe.y,p.z))).normalized(), rug=.5, sem=k)
bloque(T(C_(-1.62,.008,1.08))@Rz.to_4x4(), (.086,.020,.070), laton, .3, .05)
embozo(t, grana, 4, r=(.080,.158), z=(1.462,1.352), pliegues=2.6)

# ---------- bandolera con seis granadas, una con la mecha encendida
def granada(p, r, arriba, prende=False):
    M = T(p)@base(arriba,V((0,-1,0))).to_4x4()
    o = bola((0,0,0), 1); o.matrix_world = M@Matrix.Diagonal((r,r,r,1)); o.data.materials.append(oscuro); o.data.shade_smooth()
    aro(M, r*1.02, r*.13, laton, .1, 30)
    pieza(M, [(r*.42,r*.86),(r*.44,r*1.12),(r*.30,r*1.16),(r*.28,r*1.28),(.001,r*1.28)], laton, 20, .001)
    q = [M@V((0,0,r*1.25)), M@V((r*.10,0,r*1.6)), M@V((r*.42,-r*.12,r*1.9))]
    tubo(q, .0034, cuero, n=14, seg=6)
    if prende:
        for k in range(26):
            d = V((random.gauss(0,1),random.gauss(0,1),random.gauss(.7,1))).normalized()
            tubo([q[-1]+d*.004, q[-1]+d*u_(.018,.052)], lambda v: .0019*(1-v)+.0004, mecha, n=4, seg=4)
        remache(q[-1], .0075, mecha)
    return q[-1]
tira = curva([P(-.140,.060,1.398), P(-.098,-.108,1.352), P(-.020,-.172,1.262), P(.068,-.172,1.170), P(.138,-.108,1.085), P(.160,.0,1.035)], 46)
fuera = lambda p: (p-V((nk.x,nk.y+.02,p.z))).normalized()
tubo(tira, .0270, cuero, n=80, seg=8, plano=.24, normal=fuera, rug=.1)
chispa = None
for k in range(6):
    p = tira[7+6*k]
    n = fuera(p)
    q = granada(p+n*.030, .0335, V((.42,-.10,1)), k == 1)
    chispa = q if k == 1 else chispa
    tubo([p+n*.002+V((-.030,0,-.012)), p+n*.050+V((0,0,-.034)), p+n*.002+V((.030,0,-.012))], .0055, cuero, n=16, seg=6)

# ---------- casco: morrión con cresta y ala, y penacho grana
Mc = E.J['craneo'].matrix_world
C0 = cara(0,-.012,1.598)
M = T(C0)@Rc.to_4x4()@rot(-7)
def morrion():
    vs, fs, nu, nv = [], [], 84, 40
    for j in range(nv+1):
        v = j/nv
        for k in range(nu):
            a = 2*math.pi*k/nu
            c_, s_ = math.cos(a), math.sin(a)
            if v < .72:
                f = v/.72
                r = math.sin(f*math.pi/2)**.82
                x, y, z = .098*r*c_, .122*r*s_, .118*math.cos(f*math.pi/2)**.9
                z += .040*max(0,1-abs(x)/.016)*math.sin(min(1,f*1.05)*math.pi/2+.35)*(f < .92)
            else:
                f = (v-.72)/.28
                x, y = (.098+.050*f)*c_, (.122+.078*f)*s_
                z = -.012*f+.060*f*f*abs(s_)**3-.034*f*(1-abs(s_))
            vs.append(M@V((x,y,z)))
    for j in range(nv):
        for k in range(nu): fs.append((j*nu+k, j*nu+(k+1) % nu, (j+1)*nu+(k+1) % nu, (j+1)*nu+k))
    o = objeto('morrión', vs, fs, acero)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .0045
    borde = vs[-nu:]
    tubo(borde+[borde[0]], .0050, laton, n=180, seg=7)
morrion()
for k in range(20):
    a = 2*math.pi*k/20
    remache(M@V((.0995*math.cos(a), .1235*math.sin(a), .006)), .0052, laton)
rojo = pelaje('penacho', (0,(.050,.007,.006)), (.45,(.230,.026,.018)), (1,(.520,.090,.050)))
cañon = M@V((.0,.118,.030))
pieza(T(cañon)@base(Rc@V((0,.45,1)),V((1,0,0))).to_4x4(), [(.011,-.030),(.013,.030),(.018,.040),(.010,.040)], laton, 18, .001)
curvas, tonos = [], []
for g, (lado_, largo_) in enumerate(((-.030,.42),(.035,.36),(.004,.47))):
    guia = curva([cañon, cañon+Rc@V((lado_*.5,.050,.120)), cañon+Rc@V((lado_,.170,.150)), cañon+Rc@V((lado_*1.4,.170+largo_*.36,.060)), cañon+Rc@V((lado_*1.8,.150+largo_*.52,-largo_*.32))], 70)
    for k in range(1500):
        j = random.randrange(3, 69)
        d = (guia[j+1 if j < 69 else j]-guia[j-1]).normalized()
        x = d.cross(V((0,0,1))).normalized()
        n = (x*random.choice((-1,1))*u_(.6,1)+d.cross(x)*u_(-.6,.6)).normalized()
        lo = u_(.030,.062)*math.sin(math.pi*min(1,.18+j/70*.86))**.6
        p = guia[j]
        curvas.append([p, p+n*lo*.45+d*lo*.35, p+n*lo*.80+d*lo*.85-V((0,0,lo*.18))])
        tonos.append(u_(.15,.95))
haz(curvas, lambda f: .0013*(1-f)**.6+.0002, rojo, 6, 4, tonos)
# El pañuelo le tapa media cara: solo se ven los ojos bajo el ala.
for k in range(6):
    z = 1.515-.0165*k
    q = [cara((.084-.0014*k)*math.cos(a), -.020+(.105-.0040*k)*math.sin(a), z+.008*math.cos(a+k*1.9)) for a in [2*math.pi*j/18 for j in range(19)]]
    m_ = cara(0,-.01,z)
    tubo(q, .0150, grana_, n=70, seg=8, plano=.34, normal=lambda p: (p-m_).normalized(), rug=.5, sem=k)
BRASA = (1,.42,.10)
ojos = []
for x in (-1,1):
    p = cara(x*.031,-.1115,1.548)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@rot(0,x*10)@Matrix.Diagonal((.0125,.0055,.0052,1))
    o.data.materials.append(luminoso(f'ojo{x}', BRASA, 20))
    ojos.append(p)

# ---------- ballesta pesada
B = T(a_)@base(eje,V((0,-1,.6))).to_4x4()
largo = .98
bloque(B@T((0,0,.36)), (.046,.066,largo), nogal, .22, .04, 1)
bloque(B@T((0,.012,-.150)), (.052,.100,.17), nogal, .34, .05, 2)
for z in (.02,.30,.52,.74): aro(B@T((0,0,z))@Matrix.Diagonal((1,1.32,1,1)), .0335, .012, laton if z in (.02,.74) else acero, .16, 30)
Z = .800
pala_ = [B@V((x,-.012+.0*x,Z-.150*(abs(x)/.47)**1.9+.030*max(0,abs(x)-.40)/.07)) for x in (-.47,-.34,-.18,0,.18,.34,.47)]
tubo(pala_, lambda v: .0215*(1-.55*abs(2*v-1)**1.5), acero, n=80, seg=12, rug=.05, plano=.62, normal=lambda p: eje)
for x in (-1,1):
    aro(T(pala_[0 if x < 0 else -1].lerp(pala_[1 if x < 0 else -2],.10))@base(pala_[0 if x < 0 else -1]-pala_[1 if x < 0 else -2],eje).to_4x4(), .0135, .010, laton)
nuez = B@V((0,-.040,.300))
hilo = metal('cuerda', (.46,.40,.30), (.20,.16,.11), .72, .5)
for x in (0,-1): cuerda([pala_[x].lerp(pala_[1 if x == 0 else -2],.05), pala_[x].lerp(nuez,.5), nuez], .0052, hilo, 44, 2, 20)
remache(nuez, .0155, acero)
tubo([B@V((x,-.004,Z+.02)) for x in (-.040,.040)], .010, acero, n=10, seg=10)
tubo([B@V(q) for q in ((-.045,0,Z+.02),(-.060,0,Z+.085),(0,0,Z+.135),(.060,0,Z+.085),(.045,0,Z+.02))], .0085, acero, n=40, seg=9)
tubo([B@V(q) for q in ((0,.040,.250),(0,.082,.170),(0,.086,.060),(0,.066,-.020))], .0075, acero, n=30, seg=8)
tubo([B@V((0,-.048,.310)), B@V((0,-.048,.90))], .0072, nogal, n=14, seg=8)
filo([(0,.985),(.022,.905),(.010,.880),(-.010,.880),(-.022,.905)], .006, acero, B@T((0,-.048,0)), .5)

# ---------- farol y bolsas en el cinto
q = C_(-.62,-.10,1.13)
cadena([C_(-.62,.0,1.06), C_(-.62,-.045,1.10), q+V((0,0,.040))], .0085, laton, .020, .0028)
MF = T(q)@Rz.to_4x4()
pieza(MF, [(.001,.044),(.010,.040),(.030,.020),(.034,.012),(.028,.012)], laton, 22, .001)
pieza(MF, [(.024,-.056),(.034,-.054),(.034,-.068),(.001,-.070)], laton, 22, .001)
for k in range(6): tubo([MF@V((.030*math.cos(k*1.047),.030*math.sin(k*1.047),z)) for z in (.014,-.022,-.056)], .0026, laton, n=8, seg=5)
remache(MF@V((0,0,-.022)), .0165, luminoso('vela', BRASA, 16))
farol = MF@V((0,0,-.022))
for a, h in ((-2.45,-.07),(-2.85,-.06),(2.95,-.07)):
    M_ = T(C_(a,h,1.12))@Rz.to_4x4()@rot(0,0,math.degrees(a)+90)
    bloque(M_, (.088,.050,.092), cuero, .30, .12, a, 18)
    bloque(M_@T((0,-.012,.024)), (.092,.044,.046), negro, .34, .10, a+4, 18)
    remache(M_@V((0,-.036,.010)), .0085, laton)

plato(alto=2.12, centro=.955, res=(int(1040*esc),int(1180*esc)), cam_z=1.30, dist=5.4)
luz('AREA', (-1,-2.0,1.9), 138, (1,.86,.68), 1.1)
luz('POINT', chispa+V((0,-.05,.02)), 7, BRASA, .03, grupo='f')
luz('POINT', farol+V((.01,-.07,0)), 2.2, BRASA, .03, grupo='f')
luz('POINT', cara(0,-.20,1.53), .8, BRASA, .03, grupo='f')
luz('AREA', (1.1,-.8,.7), 20, BRASA, .9, (0,0,1.2), grupo='f')
luz('AREA', (-1.2,.5,1.7), 34, BRASA, .8, (0,0,1.4), grupo='f')
tomas('mercenario', spp, {'ojos': ojos, 'fuego': [chispa], 'pie': [(0,0,0)]})
