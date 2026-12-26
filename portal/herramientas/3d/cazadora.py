"""La Cazadora. Lanza en alto, piel de lobo al hombro y pintura de guerra. El brazo libre les dice a sus bestias a por quién ir."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from arena import granos
from mathutils.bvhtree import BVHTree

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(71)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.12)
E, w = t.E, t.w
for lado, s in LADO.items(): E.J['cadera.'+lado].location.x += s*.010
E.J['raiz'].location.z -= .085
posar(E, {'raiz': (0,0,-4), 'pelvis': (-2,4,0), 'lum1': (-1,-4,-3), 'lum3': (-1,-5,-4), 'torax': (0,-5,-6), 'cer1': (2,3,8), 'craneo': (3,5,24), 'mandibula': (2,0,0)})
t.pisa('left', .335, -.20, 48)
t.pisa('right', -.270, .15, -28, 12)
# La lanza cruza por encima de la cabeza y apunta adonde mira.
agarre, eje = V((-.330,-.030,1.735)), V((.945,-.280,.130)).normalized()
t.agarra('right', agarre, eje, V((-1,.18,-.45)), 62)
orden = V((.86,-.46,.22)).normalized()
t.agarra('left', V((.640,-.420,1.375)), V((0,0,1)), V((.40,.45,-1)), 20)
t.orienta('muneca.left', base(-orden, -V((.15,-.55,-1))))
# Los dedos del esqueleto descansan algo doblados: aquí se estiran.
posar(E, {**{f'd{d}{k}.left': ((22,16,8)[k]-5*d,0,(d-2.4)*11 if k == 0 else 0) for d in range(1,5) for k in range(3)}, 'd00.left': (0,0,18), 'd02.left': (0,0,0)})
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
VERDE = (.30,1,.36)

cuero = metal('cuero', (.150,.082,.040), (.042,.022,.012), .56, .46)
curtido = metal('curtido', (.235,.140,.072), (.078,.040,.020), .62, .48)
negro = metal('cuero negro', (.050,.038,.031), (.016,.012,.010), .52, .50)
soga = metal('soga', (.30,.225,.125), (.095,.065,.036), .9, .5)
hueso_ = mat.hueso('talla', claro=(.60,.51,.37), oscuro=(.14,.075,.036))
bronce = metal('bronce', (.42,.25,.11), (.12,.058,.028), .32, .62)
gamuza = tela('gamuza', (.185,.108,.054), (.060,.033,.017), .90)
teñida = tela('teñida', (.020,.105,.110), (.006,.030,.034), .85)
sayo = tela('sayo', (.086,.064,.045), (.027,.021,.016), 0)
piel = cuero_vivo('piel', (.330,.188,.118), (.180,.092,.056), .44, 190, raya=(.010,.135,.140))
pelo_l = pelaje('lobo', (0,(.045,.038,.034)), (.32,(.170,.150,.128)), (.62,(.430,.400,.350)), (1,(.820,.790,.720)))
fondo = metal('piel de lobo', (.16,.14,.12), (.06,.05,.045), .95, .5)

# ---------- cuerpo
def pinta(o, f):
    """Dónde lleva pintura, de 0 a 1."""
    o.data.attributes.new('tono', 'FLOAT', 'POINT').data.foreach_set('value', [f(v.co) for v in o.data.vertices])
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    eb, ea = (co-ho).normalized(), (mu-co).normalized()
    dentro = (ea-eb*ea.dot(eb)).normalized()
    c.bola(ho+Rt@V((s*.004,-.004,.002)), .054)
    c.tramo(ho, co, .043, .032, .05)
    c.tramo(ho.lerp(co,.28)+dentro*.013, ho.lerp(co,.78)+dentro*.010, .030, .024, .30)
    c.tramo(ho.lerp(co,.16)-dentro*.012, ho.lerp(co,.70)-dentro*.010, .030, .023, .22)
    c.tramo(co, mu, .036, .0205, .14)
    c.tramo(ho, P(s*.060,.006,1.350), .048, .052)
    c.tramo(P(s*.028,.026,1.425), P(s*.140,.014,1.355), .034, .038)
    c.mano(t, lado, .94)
c.tramo(cara(0,.006,1.470), P(0,.012,1.375), .046, .052)
for z, r in ((1.22,.108),(1.29,.112),(1.35,.092)): c.bola(P(0,-.002,z), r, (1.12,.78,.8), Rt)
cuerpo = c.funde('cuerpo', piel, .0038, 9, 0, None, ((.040,.0022),))
def rayas(q):
    """Tres franjas en cada brazo, entre el hombro y el codo."""
    for lado in LADO:
        a, b = w('brazo.'+lado), w('codo.'+lado)
        f = (q-a).dot(b-a)/(b-a).length_squared
        if (q-a.lerp(b,max(0,min(1,f)))).length < .075:
            return max(0, 1-max(0,min(abs(f-k)-.030 for k in (.42,.55,.68)))/.012)
    return 0
pinta(cuerpo, rayas)
cabeza = rostro(t, piel)
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
def guerra(q):
    """Una banda de sien a sien y dos trazos que bajan de cada ojo."""
    r = Mi@q+rep
    if r.y > -.020: return 0
    x = abs(r.x)
    banda = 1-max(0,abs(r.z-1.5385-.10*x)-.0105)/.0022
    trazo = 1-max(0,min(abs(x-.030),abs(x-.044))-.0032)/.0014 if 1.478+.10*x < r.z < 1.535 else 0
    menton = 1-max(0,x-.0034)/.0014 if r.z < 1.460 else 0
    return max(0, min(1, max(banda, trazo, menton)))
pinta(cabeza, guerra)
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.010,0,.02)), ro, .098, .062, .04)
    c.tramo(ro, ro.lerp(to,.4), .062, .054)
c.tramo(bajo(0,0,.09), bajo(0,0,-.05), .130, .126, 0, (1.14,.84,1), Rz)
c.funde('calzas', sayo, .0066, 6, 0, None, ((.036,.011),(.012,.004)))
c = Carne()
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.22), to, .062, .043, .06)
    c.tramo(to+pie@V((0,.026,-.020)), to+pie@V((s*.008,-.138,-.044)), .041, .031, 0, (1.10,1,.82), pie)
c.funde('botas', negro, .0054, 7, 0, None, ((.030,.007),(.010,.0018)))
E.quitar('.')

# ---------- peto de cuero, cordones y correas
c = Carne()
for s in (-1,1):
    c.bola(P(s*.064,-.074,1.262), .060, (1.08,.80,.95), Rt)
    c.tramo(P(s*.094,-.004,1.290), P(s*.070,-.004,1.120), .066, .056)
    c.tramo(P(s*.070,-.004,1.120), bajo(s*.082,0,.070), .056, .068)
c.tramo(P(0,-.030,1.300), P(0,-.026,1.110), .084, .076, 0, (1.15,.85,1), Rt)
c.tramo(P(0,-.022,1.120), bajo(0,-.012,.060), .078, .094, 0, (1.2,.86,1), Rz)
peto = c.funde('peto', cuero, .0046, 7, 0, None, ((.030,.005),(.009,.0014)))
def malla(*os_):
    vs, fs = [], []
    for o in os_:
        o.data.calc_loop_triangles()
        e = len(vs)
        vs += [v.co for v in o.data.vertices]
        fs += [tuple(e+k for k in x.vertices) for x in o.data.loop_triangles]
    return BVHTree.FromPolygons(vs, fs)
B = malla(peto, cuerpo)
def pega(puntos, alza=.004, n=30):
    o = []
    for p in curva(puntos, n):
        q = B.find_nearest(p)
        o.append(q[0]+q[1]*alza)
    return o
lisa = lambda p: B.find_nearest(p)[1]
def correa(puntos, ancho, m, alza=.004, n=30): return tubo(pega(puntos, alza, n), ancho, m, n=n*3, seg=8, plano=.26, normal=lisa, rug=.1)
delante = lambda x, z: P(x,-.30,z)
for k in range(7):
    z = 1.060+.030*k
    for a, b in ((-1,1),(1,-1)):
        q = [B.ray_cast(delante(x,h), Rt@V((0,1,0)))[0] for x, h in ((a*.024,z),(0,z+.015),(b*.024,z+.030))]
        tubo([p+Rt@V((0,-.004,0)) for p in q], .0030, soga, n=16, seg=6)
    for x in (-1,1): remache(B.ray_cast(delante(x*.026,z), Rt@V((0,1,0)))[0], .0050, bronce)
correa([P(-.150,-.02,1.360), P(-.090,-.13,1.330), P(.010,-.17,1.240), P(.110,-.12,1.130), P(.130,0,1.070)], .0165, negro)
correa([P(.0,-.16,1.190), P(-.090,-.12,1.170), P(-.140,0,1.160), P(-.09,.12,1.165)], .0125, curtido)
correa([P(.0,-.16,1.190), P(.090,-.12,1.170), P(.140,0,1.160), P(.09,.12,1.165)], .0125, curtido)
q = pega([P(.010,-.17,1.240), P(.012,-.17,1.238)], .010, 2)[0]
aro(T(q)@base(lisa(q),V((0,0,1))).to_4x4(), .030, .006, hueso_, .30, 30)

# ---------- cinto, pieles de la cadera, faldar abierto y colas
C_ = lambda a, z=0, r=1: bajo(.156*r*math.cos(a), .126*r*math.sin(a), .088+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .146, (1.08,.82,.9)), bola(bajo(0,0,-.10), .152, (1.08,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .096), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .072)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.158+.22*v,(.158+.21*v)*.82,pe.z+.085-.62*v,.05*v), gamuza, nu=120, nv=74, abre=lambda v: 62+8*v, sem=3, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=36, defo=gira(.10))
manto(lambda v: (.170+.13*v,(.170+.13*v)*.82,pe.z+.088-.56*v,.0), teñida, nu=40, nv=66, abre=lambda v: 150, sem=7, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=36, defo=gira(math.pi+.12))
manto(lambda v: (.172+.18*v,(.172+.18*v)*.82,pe.z+.086-.40*v,.0), gamuza, nu=40, nv=56, abre=lambda v: 138, sem=12, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=34, defo=gira(-1.95))
quita(cu)
def cadera(a, v):
    g = -2.75+2.05*a if False else -.75+2.9*a
    return bajo((.166+.060*v)*math.cos(g), (.134+.052*v)*math.sin(g), .092-(.135+.055*math.sin(a*9))*v)
tapiz(cadera, fondo, 60, 12, False)
pelambre(cadera, redondo, 3600, lambda a, v: .062, pelo_l, .55, .30, lambda a, v: .35+.35*v)
tubo([C_(2*math.pi*j/16, .010*math.sin(j*1.3), 1.06) for j in range(17)], .0230, negro, n=110, seg=8, plano=.36, normal=redondo, rug=.1)
for k in range(2): cuerda([C_(2*math.pi*j/14, .030*k-.014+.007*math.sin(j*1.3+k*2), 1.13) for j in range(15)], .0085, soga, 74, 2, 34)
M_ = T(C_(-1.50,0,1.17))@base(Rz@V((0,-1,0)),V((0,0,1))).to_4x4()
pieza(M_, [(.001,.012),(.020,.012),(.036,.006),(.040,-.004),(.001,-.006)], hueso_, 30, .002)
aro(M_@T((0,0,.008)), .029, .004, bronce, .2, 30)
def cola(a, lo, sem):
    """Cola de lobo colgada del cinto."""
    p = C_(a,-.02,1.16)
    n = redondo(p)
    g = curva([p, p+n*.030+V((.010,0,-lo*.35)), p+n*.040+V((-.012,0,-lo*.75)), p+n*.020+V((.012*sem,0,-lo))], 40)
    curvas, tonos = [], []
    for _ in range(1300):
        j = random.randrange(0, 39)
        d = (g[j+1]-g[j]).normalized()
        x = d.orthogonal().normalized()
        r = Matrix.Rotation(u_(0,6.28), 3, d)@x
        l_ = u_(.030,.060)*(.55+.9*math.sin(math.pi*min(1,.12+j/40)))
        curvas.append([g[j], g[j]+r*l_*.36+d*l_*.45, g[j]+r*l_*.42+d*l_])
        tonos.append(max(0,min(1,.85-.75*abs(j/39-.45)*1.5+u_(-.2,.2))) if j < 33 else u_(0,.2))
    haz(curvas, lambda f: .0020*(1-f)**.6+.0002, pelo_l, 6, 4, tonos)
cola(-.42, .38, 1)
cola(-.12, .33, -1)
for k in range(4):
    a = -2.55+.17*k
    p = C_(a,-.022,1.15)
    lo = (.075,.105,.088,.070)[k]
    tubo([p, p+V((0,0,-.03)), p+V((0,0,-.05))], .0026, soga, n=8, seg=5)
    tubo([p+V((0,0,-.045)), p+redondo(p)*.012+V((.004,0,-.045-lo*.55)), p+V((.012,0,-.045-lo))], lambda f: .0100*(1-f)**.6+.0005, hueso_, n=16, seg=9)

# ---------- piel de lobo al cuello, más larga sobre el hombro que señala
def loba(a, v):
    g = 2*math.pi*a
    izq, del_, atr = max(0,math.cos(g)), max(0,-math.sin(g)), max(0,math.sin(g))
    r = .084+(.104+.064*izq+.030*atr)*v**.85
    z = 1.414+.018*atr-(.070+.095*izq+.120*atr)*v**1.35-.046*del_*(.35+v)
    return P(r*1.06*math.cos(g), .016+r*(.86+.10*atr)*math.sin(g), z)
eje_c = P(0,.012,1.30)
afuera = lambda p: ((p-eje_c)+Rt@V((0,0,.05))).normalized()
tapiz(loba, fondo, 90, 20)
pelambre(loba, afuera, 9500, lambda a, v: .026+.052*v+.016*max(0,math.cos(2*math.pi*a)), pelo_l, .46, .42, lambda a, v: .26+.45*v+.18*math.sin(a*19), .0019)
# Cuerda de colmillos por encima de la piel.
q = [P(.112*math.cos(g), -.012+.150*math.sin(g), 1.398-.104*max(0,-math.sin(g))**2) for g in [math.pi*(-1.02+1.04*j/14) for j in range(15)]]
q = [p+Rt@V((0,-.024,0)) for p in q]
tubo(q, .0036, soga, n=70, seg=6)
c_ = curva(q, 90)
for k in range(9):
    p, g = c_[45+int((k-4)*4.2)], 1-.09*abs(k-4)
    tubo([p, p+Rt@V((0,-.010,-.028*g)), p+Rt@V((0,-.004,-.056*g))], lambda f: .0074*g*(1-f)**.6+.0004, hueso_, n=12, seg=8)

# ---------- brazales con plumas, grebas de piel
pluma = pelaje('pluma', (0,(.018,.014,.013)), (.40,(.070,.048,.034)), (.62,(.36,.30,.22)), (1,(.74,.69,.58)))
pluma.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .5
plumas = []
for lado, s in LADO.items():
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.30))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.041,0),(.049,.003),(.047,L*.18),(.040,L*.40),(.035,L*.58),(.031,L*.58)], cuero, 32, .003, s)
    venda(a.lerp(b,.42), a.lerp(b,.76), .0455, .0385, curtido, 5, .0090, s)
    for z, r in ((L*.02,.0500),(L*.56,.0365)): aro(mw@T((0,0,z)), r, .0055, bronce, .14, 32)
    abajo = (V((0,0,-1))-d*d.dot(V((0,0,-1)))).normalized()
    for k in range(6):
        p = a.lerp(b,.34+.09*k)+abajo*.036
        plumas.append((p, abajo*(1 if lado == 'left' else .5)-d*(.75 if lado == 'left' else -.2)+V((u_(-.1,.1),u_(-.1,.1),-.15)), V((0,-1,0))+V((u_(-.3,.3),0,u_(-.3,.3))), u_(.110,.160), u_(0,.9)))
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    x = d.cross(V((0,1,0))).normalized()
    y = d.cross(x)
    def caña(a_, v, ro=ro, d=d, x=x, y=y):
        g = 2*math.pi*a_
        r = .072+.012*v
        return ro+d*(.060+.050*v)+(x*math.cos(g)+y*math.sin(g))*r
    tapiz(caña, fondo, 40, 6)
    pelambre(caña, lambda p, ro=ro, d=d: ((p-ro)-d*(p-ro).dot(d)).normalized(), 1700, lambda a_, v: .052, pelo_l, .50, .20, lambda a_, v: .35+.3*v)
    for j in range(2):
        for g in (-1,1): venda(ro.lerp(to,.42), ro.lerp(to,.96), .0600, .0470, soga if g > 0 else curtido, 3, .0052, g*1.1+j*3)

# ---------- rastas, cinta con colmillos y plumas
rasta = metal('rasta', (.080,.047,.028), (.020,.012,.008), .86, .52)
def cuenta(q, g):
    o = curva(q, 40)
    j = random.randrange(24, 37)
    aro(T(o[j])@base(o[j+1]-o[j-1],V((.3,1,.2))).to_4x4(), g*1.25, u_(.006,.011), random.choice((hueso_,bronce,hueso_)), .2, 16)
for s in (-1,1):
    # Las de las sienes caen por delante de la piel.
    for k in range(12):
        f = k/11
        r = V((s*(.040+.036*f),-.066+.040*f+u_(-.004,.004),1.622-.040*f))
        lo = u_(.21,.30)
        q = [r, r+V((s*.016,-.010,.008)), V((s*(.092+.008*f),-.066+.030*f,1.555)), V((s*(.104+.010*f)+u_(-.010,.010),-.082+.028*f,1.560-lo*.55)), V((s*(.098+.014*f)+u_(-.020,.020)-.016,-.108+.030*f+u_(-.012,.012),1.560-lo))]
        q = [cara(*p) for p in q]
        g = u_(.0066,.0092)
        tubo(q, lambda v, g=g: g*(1-.45*v), rasta, n=34, seg=7, rug=.42, sem=s*k)
        if k%2: cuenta(q, g)
for k in range(26):
    # Las de la frente van hacia atrás por encima de la cinta.
    x = u_(-.062,.062)
    r = V((x,-.082+.32*abs(x)+u_(0,.030),1.622-.10*abs(x)+u_(0,.012)))
    lo = u_(.12,.24)
    q = [r, r+V((x*.12,.012,.020)), V((x*1.25+u_(-.008,.008),.028,1.676-.30*abs(x))), V((x*1.7+u_(-.012,.012),.098,1.630)), V((x*2.1+u_(-.02,.02)-.012,.128,1.560)), V((x*2.4+u_(-.03,.03)-.040,.132,1.560-lo))]
    q = [cara(*p) for p in q]
    g = u_(.0072,.0098)
    tubo(q, lambda v, g=g: g*(1-.42*v), rasta, n=40, seg=7, rug=.42, sem=k+.5)
for k in range(84):
    a = math.pi*u_(-.06,1.06)
    f = u_(.02,1)**.75
    al = math.pi/2*(1-f)
    r = V((math.cos(a)*math.cos(al)*.076, -.004+math.sin(a)*math.cos(al)*.092, 1.572+math.sin(al)*.086))
    n = V((math.cos(a),math.sin(a),.35)).normalized()
    lado_ = 1 if r.x > 0 else -1
    cae = u_(.13,.25)
    vuela = V((-.055,.030,.010))*u_(.3,1.1)
    q = [r, r+n*.020+V((0,.004,.004)), V((r.x*1.14+lado_*.014,r.y*1.08+.008,1.545))+n*.014+vuela*.2, V((math.cos(a)*.108,.004+math.sin(a)*.118,1.548-cae*.55))+vuela*.6, V((math.cos(a)*.120+u_(-.02,.02),.012+math.sin(a)*.130,1.548-cae))+vuela*1.3]
    q = [cara(*p) for p in q]
    g = u_(.0070,.0100)
    tubo(q, lambda v, g=g: g*(1-.45*v), rasta, n=34, seg=7, rug=.42, sem=k)
    if k%3 == 0: cuenta(q, g)
cinta_ = [cara(.0845*math.cos(a), -.010+.1010*math.sin(a), 1.592+.006*max(0,-math.sin(a))) for a in [2*math.pi*j/28 for j in range(29)]]
tubo(cinta_, .0125, cuero, n=110, seg=8, plano=.34, normal=lambda p: (p-cara(0,-.010,1.592)).normalized(), rug=.1)
for k in range(5):
    a = -math.pi/2+(k-2)*.30
    p = cara(.0875*math.cos(a), -.010+.1050*math.sin(a), 1.600)
    tubo([p, p+Rc@V((0,-.006,-.012)), p+Rc@V((0,-.003,-.028+.004*abs(k-2)))], lambda f: .0052*(1-f)**.6+.0004, hueso_, n=10, seg=8)
for k in range(7):
    p = cara(.074, .034+.006*k, 1.588-.004*k)
    plumas.append((p, Rc@V((.40+.05*k,.55,-.55+.26*k)), Rc@V((1,-.6,.2)), .150+.016*(3-abs(k-3)), (.15,.95,.30,.85,.10,.75,.40)[k]))
hojas(plumas, pluma, .22, .105)

# ---------- la lanza: asta, hoja de hueso y bronce con el filo vivo, y el espíritu que la sigue
A = lambda v: agarre+eje*v
punta, cola_ = 1.215, -.700
palo = metal('asta', (.115,.066,.036), (.036,.021,.013), .55, .5)
tubo([A(cola_), A(cola_*.5)+V((0,0,.004)), A(0), A(.45)-V((0,0,.004)), A(.895)], lambda v: .0128+.0012*math.sin(v*19), palo, n=120, seg=12, rug=.10)
venda(A(-.090), A(.100), .0135, .0135, curtido, 9, .0085, 1)
venda(A(.700), A(.860), .0140, .0150, soga, 14, .0048, 2)
S_ = T(A(0))@base(eje,V((0,-1,.15))).to_4x4()
pieza(S_@T((0,0,cola_)), [(.001,-.105),(.006,-.060),(.0145,-.004),(.0165,.030),(.0150,.040)], bronce, 24, .001)
pieza(S_@T((0,0,.880)), [(.0165,-.030),(.0205,-.018),(.0190,.016),(.0140,.060),(.001,.100)], bronce, 24, .001)
hoja_ = [(0,punta),(.018,1.150),(.034,1.080),(.040,1.020),(.034,.965),(.016,.930),(.012,.905),(-.012,.905),(-.016,.930),(-.034,.965),(-.040,1.020),(-.034,1.080),(-.018,1.150)]
acero = metal('acero', (.46,.47,.46), (.17,.13,.10), .24, .72)
filo(hoja_, .0100, acero, S_, .46)
vivo = luminoso('filo vivo', VERDE, 1.5)
filo([(x*.36,1.035+(z-1.035)*.66) for x, z in hoja_], .0122, vivo, S_, .5)
for x in (-1,1): tubo([S_@V((x*.013,0,.915)), S_@V((x*.046,0,.905)), S_@V((x*.066,0,.935)), S_@V((x*.060,0,.968))], lambda f: .0085*(1-f)**.5+.0006, bronce, n=26, seg=9)
curvas, tonos = [], []
for _ in range(900):
    a, v = u_(0,6.28), u_(.838,.878)
    r = (S_.to_3x3()@V((math.cos(a),math.sin(a),0)))
    lo = u_(.035,.075)
    curvas.append([A(v)+r*.014, A(v)+r*(.014+lo*.45)-eje*lo*.35-V((0,0,lo*.15)), A(v)+r*(.014+lo*.40)-eje*lo*.75-V((0,0,lo*.60))])
    tonos.append(u_(.2,1))
haz(curvas, lambda f: .0018*(1-f)**.6+.0002, pelo_l, 6, 4, tonos)
atadas = [(A(.845)+V((0,-.012,-.014)), V((.10*(k-1)-.12,-.10,-1)), V((.3*(k-1),-1,0)), .150+.030*(k%2), (.1,.9,.35)[k]) for k in range(3)]
hojas(atadas, pluma, .20, .115)
mota = luminoso('espíritu', VERDE, 1.1)
for k in range(4):
    q, g0 = [], u_(0,6.28)
    for j in range(26):
        f = j/25
        r = .030+.115*f**1.2
        a = g0+f*(5.2+.5*k)
        q.append(A(1.10-f*(.62+.09*k))+(S_.to_3x3()@V((math.cos(a)*r,math.sin(a)*r,0)))+V((0,0,.05*f*f)))
    tubo(q, lambda v: .0024*math.sin(math.pi*min(1,v*.9+.1))**.8*(1-.6*v)+.0002, mota, n=90, seg=6, rug=.4, sem=k)
puntos = []
for _ in range(700):
    f = u_(0,1)**1.4
    puntos.append(A(1.16-f*.85)+V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))*(.022+.075*f)+V((0,0,.05*f*f)))
granos(puntos, mota, (.0010,.0034))
ojos = mira(t, VERDE, 2.6)

plato(alto=2.24, centro=.985, res=(int(1240*esc),int(1090*esc)), cam_z=1.12, dist=5.4)
filo_ = S_@V((0,0,1.04))
luz('AREA', (-1.1,-1.9,1.8), 122, (1,.85,.66), 1.0, (0,0,1.1))
luz('POINT', filo_+V((0,-.13,-.03)), 2.2, VERDE, .05, grupo='f')
luz('POINT', A(.62)+V((0,-.12,.03)), 1.6, VERDE, .08, grupo='f')
luz('POINT', cara(.10,-.36,1.60), .45, VERDE, .08, grupo='f')
luz('AREA', (1.1,-.6,1.9), 10, VERDE, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.1,.75,1.8), 24, VERDE, .8, (0,0,1.2), grupo='f')
tomas('cazadora', spp, {'ojos': ojos, 'fuego': [filo_], 'pie': [(0,0,0)]})
