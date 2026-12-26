"""El Guerrero. Titán y herrero: grita, con el mazo al rojo y las piedras levantándose a sus pies.
Se guarda como «guerrero», que es como se llama su clase. guerrero0 y guerrero1 son los esqueletos de centinelas.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from mathutils.bvhtree import BVHTree

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(97)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.32)
E, w = t.E, t.w
# Más ancho de hombros y de cadera que nadie.
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.046
    E.J['cadera.'+lado].location.x += s*.020
E.J['raiz'].location.z -= .062
posar(E, {'raiz': (0,0,6), 'pelvis': (-2,0,0), 'lum1': (3,-2,2), 'lum3': (4,-2,2), 'torax': (6,-3,-4), 'cer1': (-3,2,2), 'craneo': (-9,3,10), 'mandibula': (25,0,0)})
t.pisa('left', .375, -.17, 42)
t.pisa('right', -.330, .10, -34)
abajo, eje = V((-.205,-.345,.965)), V((.375,-.055,.440)).normalized()
arriba = abajo+eje*.440
t.agarra('right', abajo, eje, V((-1,.40,-.25)), 68)
t.agarra('left', arriba, eje, V((1,.20,-.55)), 68)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
BRASA = (1,.36,.08)

hierro = metal('hierro', (.165,.160,.158), (.075,.045,.032), .36, .60)
pavon = metal('pavón', (.075,.074,.080), (.040,.028,.022), .38, .64)
bronce = metal('bronce', (.44,.27,.12), (.13,.062,.028), .34, .62)
cuero = metal('cuero', (.140,.074,.036), (.040,.021,.012), .54, .46)
negro = metal('cuero negro', (.046,.036,.031), (.015,.012,.010), .50, .50)
venda_ = metal('venda', (.200,.150,.100), (.070,.048,.030), .92, .5)
mandil = tela('mandil', (.105,.058,.030), (.026,.015,.010), .55)
paño = tela('paño', (.150,.026,.016), (.040,.008,.007), .85)
calza = tela('calza', (.050,.044,.042), (.017,.015,.015), 0)
nogal = metal('nogal', (.130,.066,.032), (.040,.021,.012), .46, .50)
piel = cuero_vivo('piel', (.262,.142,.086), (.128,.062,.037), .40, 170)
crin = pelaje('pelo negro', (0,(.005,.004,.004)), (.6,(.018,.013,.011)), (1,(.060,.045,.036)))
oso_ = pelaje('piel de oso', (0,(.020,.013,.009)), (.45,(.070,.044,.028)), (1,(.220,.150,.095)))
fondo = metal('forro', (.06,.04,.028), (.03,.02,.014), .95, .5)
forja = ardiente('forja', (.052,.047,.045), BRASA, 3.4, 8.5, .030, .10)
roca = ardiente('roca', (.110,.092,.080), BRASA, 1.8, 6.5, .020, .14)

# ---------- músculo
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(P(s*.084,-.096,1.272), .078, (1.24,.62,.86), Rt)
    c.bola(P(s*.100,-.104,1.240), .060, (1.20,.58,.60), Rt)
    c.bola(P(s*.058,-.070,1.330), .062, (1.25,.7,.8), Rt)
    c.tramo(P(s*.178,.022,1.310), P(s*.126,.012,1.085), .072, .052)
    c.tramo(P(s*.034,.034,1.440), P(s*.182,.020,1.368), .054, .058)
    c.bola(ho+Rt@V((s*.012,-.006,.004)), .082, (1,1.04,1.10))
    c.tramo(ho, P(s*.130,-.074,1.312), .062, .052)
    eb, ea = (co-ho).normalized(), (mu-co).normalized()
    dentro = (ea-eb*ea.dot(eb)).normalized()
    c.tramo(ho, co, .058, .045, .06)
    c.tramo(ho.lerp(co,.26)+dentro*.022, ho.lerp(co,.80)+dentro*.018, .043, .034, .36)
    c.tramo(ho.lerp(co,.14)-dentro*.020, ho.lerp(co,.74)-dentro*.016, .044, .032, .28)
    c.tramo(co, mu, .054, .0300, .12)
    c.tramo(co+dentro*.006, co.lerp(mu,.55)+dentro*.008, .050, .036, .16)
    a, b = P(s*.036,-.102,1.190), bajo(s*.034,-.122,.030)
    for k in range(34):
        f = k/33
        c.bola(a.lerp(b,f)+Rz@V((0,-.014*math.sin(math.pi*f),0)), .0365*(1+.075*math.cos(f*math.pi*7)), (1.10,.62,1), Rz)
    c.tramo(P(s*.128,-.008,1.090), bajo(s*.128,-.006,.075), .054, .060)
    c.mano(t, lado, 1.22)
c.tramo(P(0,-.086,1.310), P(0,-.092,1.150), .048, .056, 0, (1.1,.62,1), Rt)
for z, r in ((1.12,.124),(1.17,.136),(1.23,.142),(1.29,.134),(1.35,.112)): c.bola(P(0,.008,z), r, (1.16,.80,.8), Rt)
c.tramo(P(0,-.022,1.130), bajo(0,-.020,.050), .120, .126, 0, (1.18,.80,1), Rz)
c.tramo(cara(0,.004,1.455), P(0,.014,1.372), .072, .086)
cuerpo = c.funde('cuerpo', piel, .0038, 8, 0, None, ((.030,.0030),))
marfil_ = mat.hueso('dientes', claro=(.62,.54,.42), oscuro=(.22,.15,.09))
dentadura(t, marfil_, metal('boca', (.050,.010,.008), (.020,.005,.004), .5, .5))
cabeza = rostro(t, piel, .0030, 1)
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.014,0,.02)), ro, .118, .080, .04)
    c.tramo(ro, ro.lerp(to,.4), .080, .070)
c.tramo(bajo(0,0,.08), bajo(0,0,-.05), .146, .140, 0, (1.16,.84,1), Rz)
c.funde('calzas', calza, .0074, 6, 0, None, ((.040,.013),(.013,.004)))
c = Carne()
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.12), to, .078, .056, .05)
    c.tramo(to+pie@V((0,.030,-.022)), to+pie@V((s*.010,-.158,-.044)), .054, .043, 0, (1.14,1,.82), pie)
c.funde('botas', negro, .0060, 7, 0, None, ((.035,.008),(.010,.0018)))
E.quitar('.')
def malla(*os_):
    vs, fs = [], []
    for o in os_:
        o.data.calc_loop_triangles()
        e = len(vs)
        vs += [v.co for v in o.data.vertices]
        fs += [tuple(e+k for k in x.vertices) for x in o.data.loop_triangles]
    return BVHTree.FromPolygons(vs, fs)
B = malla(cuerpo)
def correa(puntos, ancho, m, alza=.005, n=34, plano=.26):
    q = []
    for p in curva(puntos, n):
        h = B.find_nearest(p)
        q.append(h[0]+h[1]*alza)
    for _ in range(8): q = [q[0]]+[(a+b*2+c_)/4 for a, b, c_ in zip(q, q[1:], q[2:])]+[q[-1]]
    q = [p+B.find_nearest(p)[1]*max(0, alza-(p-B.find_nearest(p)[0]).dot(B.find_nearest(p)[1])) for p in q]
    return tubo(q, ancho, m, n=n*3, seg=8, plano=plano, normal=lambda p: B.find_nearest(p)[1], rug=.08)

# ---------- ojos, cejas, pelo corto y barba
ojos = mira(t, BRASA, 2.6)
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
reposo = lambda p: Mi@p+rep
Jm, gozne = E.J['mandibula'].matrix_world, E.P['mandibula'][0]
baja = lambda x, y, z: reposo(Jm@(V((x,y,z))-gozne))
labio = baja(0,-.1010,1.4664)
def raices(n, vale):
    ps, l = cabeza.data.polygons, []
    while len(l) < n:
        f = ps[random.randrange(len(ps))]
        r = reposo(f.center)
        if vale(r): l.append((r, (Mi.to_3x3()@f.normal).normalized()))
    return l
curvas, tonos = [], []
for r, n in raices(5200, lambda r: (r.z > 1.606 and r.y > -.080) or (r.z > 1.560 and r.y > -.030 and abs(r.x) > .050) or (r.y > .030 and r.z > 1.500)):
    alto_ = suave_ = max(0, min(1, (r.z-1.600)/.045))
    lo = u_(.010,.016)+.024*alto_*(1-.5*max(0,abs(r.x)/.06))
    d = V((u_(-.12,.12),.62,.10+.30*alto_))
    curvas.append([cara(*p) for p in (r-n*.001, r+n*lo*.55+d*lo*.35, r+n*lo*.62+d*lo)])
    tonos.append(u_(0,1))
haz(curvas, lambda f: .0014*(1-f)**.6+.0002, crin, 5, 4, tonos)
curvas, tonos = [], []
def barba(r):
    if r.y > .012 or r.z < labio.z-.075: return False
    x = abs(r.x)
    if x < .022 and labio.z-.004 < r.z < 1.4865: return False
    return r.z < 1.492-.55*max(0,-.052-r.y)+(.030 if x > .050 else 0) and r.z > labio.z-.075
for r, n in raices(3800, barba):
    lo = u_(.018,.030)+.016*max(0,1-abs(r.x)/.03)*(r.z < labio.z)
    curvas.append([cara(*p) for p in (r-n*.001, r+n*lo*.42+V((0,0,-lo*.30)), r+n*lo*.42+V((-r.x*.12,-.002,-lo*.95)))])
    tonos.append(u_(0,1))
for k in range(420):
    x = u_(-.027,.027)
    s = 1 if x > 0 else -1
    r = V((x,-.1050+abs(x)*.44,1.4900+u_(-.003,.004)))
    curvas.append([cara(*p) for p in (r, r+V((s*.004,-.0060,-.003)), r+V((s*.012,-.0020,-.011-u_(0,.007))))])
    tonos.append(u_(0,.8))
haz(curvas, lambda f: .0014*(1-f)**.55+.0002, crin, 6, 4, tonos)
curvas, tonos = [], []
for s in (-1,1):
    # Más bajas junto a la nariz: grita, no se ríe.
    a = curva([V((s*.006,-.1100,1.5425)), V((s*.026,-.1075,1.5535)), V((s*.044,-.0950,1.5605)), V((s*.056,-.0840,1.5575))], 40)
    for k in range(230):
        r = a[random.randrange(40)]+V((u_(-.001,.001),u_(0,.002),u_(-.0038,.0038)))
        curvas.append([cara(*p) for p in (r, r+V((s*.005,-.0030,.0028)), r+V((s*.012,-.0005,.0034+u_(-.002,.003))))])
        tonos.append(u_(0,.7))
haz(curvas, lambda f: .0013*(1-f)**.5+.0002, crin, 6, 4, tonos)

# ---------- correas, hombrera de hierro con piel de oso, brazales
correa([P(-.165,.05,1.405), P(-.110,-.12,1.350), P(.0,-.19,1.235), P(.110,-.13,1.110), P(.150,.02,1.030)], .0200, negro)
correa([P(.170,.05,1.400), P(.112,-.12,1.350), P(.0,-.19,1.235), P(-.110,-.13,1.110), P(-.150,.02,1.030)], .0200, negro)
h = B.find_nearest(P(0,-.20,1.235))
q = T(h[0]+h[1]*.012)@base(h[1],V((0,0,1))).to_4x4()
aro(q, .040, .008, bronce, .30, 34)
pieza(q, [(.001,.010),(.020,.006),(.030,-.004),(.001,-.006)], hierro, 28, .001)
s = -1
ho, co = w('brazo.right'), w('codo.right')
brazo = (co-ho).normalized()
alta = (Rt@V((s*.38,-.14,1))).normalized()
def lomo(a, v):
    g = 2*math.pi*a
    m_ = base((alta+brazo*.45*v).normalized(), V((0,-1,0)))
    return ho+alta*(.052-.075*v)+brazo*.030*v+m_@V((math.cos(g)*(.030+.105*v),math.sin(g)*(.034+.118*v),0))
fuera_ = lambda p: ((p-ho)+alta*.02).normalized()
tapiz(lomo, fondo, 60, 10)
pelambre(lomo, fuera_, 4200, lambda a, v: .030+.050*v, oso_, .50, .50, lambda a, v: .25+.55*v, .0021)
for k in range(4):
    f = k/3
    d = (alta*(1-.60*f)+brazo*.60*f+Rt@V((s*.16,-.06,0))).normalized()
    r = .112
    q = T(ho+alta*(.058-.030*f)+brazo*(.000+.090*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.05-.12*f,1.20-.14*f,1,1))
    pieza(q, [(.001,r*.62),(r*.42,r*.58),(r*.80,r*.33),(r,-.004),(r*1.06,-.032),(r*.98,-.032),(r*.92,-.006),(r*.55,r*.34)], hierro if k%2 == 0 else pavon, 40, .003, k)
    for g in range(-3,4): remache(q@V((r*.99*math.sin(g*.42),-r*.99*math.cos(g*.42),-.016)), .0074, bronce)
q = T(ho+alta*.060)@base((alta+Rt@V((s*.15,-.10,0))).normalized(),V((0,-1,0))).to_4x4()
for a, b in ((-.42,.0),(.0,.052),(.42,.0)): tubo([q@V((a*.12,-.050,.044)), q@V((a*.17,-.078,.084)), q@V((a*.19,-.088,.136))], lambda f: .0170*(1-f)**.75+.0008, pavon, n=20, seg=12, rug=.05)
for lado, s in LADO.items():
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.28))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.060,0),(.074,.004),(.073,L*.12),(.062,L*.40),(.054,L*.56),(.062,L*.64),(.052,L*.64)], hierro, 36, .003, s)
    for z, r in ((L*.03,.0765),(L*.22,.0700),(L*.42,.0635)): aro(mw@T((0,0,z)), r, .0075, bronce if z > .02 else pavon, .13, 36)
    for g in range(5): remache(mw@V((.066*math.sin(g*.5-1),.066*math.cos(g*.5-1),L*.32)), .0065, bronce)
    q = [w(f'd{k}0.{lado}') for k in range(1,5)]
    venda(b.lerp(sum(q,V())/4,.10), b.lerp(sum(q,V())/4,.72), .036, .043, venda_, 3, .0085, s)

    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    q = T(ro+Rz@V((0,-.036,.010)))@base(Rz@V((s*.10,-1,.10)),V((0,0,1))).to_4x4()
    pieza(q, [(.001,.074),(.038,.066),(.070,.040),(.084,.002),(.087,-.026),(.078,-.026),(.068,.010)], hierro, 32, .003, s)
    remache(q@V((0,0,.072)), .0135, bronce)
    mw = T(ro.lerp(to,.20))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(mw, [(.080,0),(.093,.004),(.092,.10),(.080,.24),(.072,.30),(.062,.30)], pavon, 36, .003, s)
    for z, r in ((.010,.0950),(.145,.0905),(.285,.0750)): aro(mw@T((0,0,z)), r, .009, bronce if z != .145 else hierro, .12, 36)

# ---------- mandil de herrero, faldones y cinto ancho
cu = [bola(pe, .170, (1.08,.82,.9)), bola(bajo(0,0,-.12), .176, (1.10,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .118), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .098)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.196+.17*v,(.196+.16*v)*.82,pe.z+.090-.72*v,.05*v), paño, nu=110, nv=80, abre=lambda v: 78+6*v, sem=3, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=36, defo=gira(.0))
manto(lambda v: (.204+.10*v,(.204+.10*v)*.82,pe.z+.092-.60*v,0), mandil, nu=70, nv=70, abre=lambda v: 131, sem=7, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=36, defo=gira(math.pi+.05), rig=1.6)
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.196*r*math.cos(a), .160*r*math.sin(a), .085+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
tubo([C_(2*math.pi*j/18, .006*math.sin(j*1.3), 1.0) for j in range(19)], .0480, negro, n=120, seg=10, plano=.24, normal=redondo, rug=.06)
for z in (-.034,.034): tubo([C_(2*math.pi*j/18, z+.006*math.sin(j*1.3), 1.055) for j in range(19)], .0070, bronce, n=120, seg=7)
for k in range(16):
    a = 2*math.pi*k/16+.2
    if abs(math.sin(a)+1) > .06: remache(C_(a,.0,1.065), .0100, hierro)
q = T(C_(-1.57,.0,1.09))@base(Rz@V((0,-1,0)),V((0,0,1))).to_4x4()
pieza(q, [(.001,.026),(.030,.024),(.056,.014),(.066,.0),(.068,-.012),(.001,-.014)], hierro, 40, .003)
aro(q@T((0,0,.006)), .066, .008, bronce, .16, 40)
for k in range(8): filo([(-.0075,.018),(0,.054 if k%2 == 0 else .038),(.0075,.018)], .006, bronce, q@T((0,0,.018))@rot(90,0,0)@rot(0,45*k,0), .4)


# ---------- el mazo: asta de nogal y cabeza al rojo
A = lambda v: abajo+eje*v
S_ = T(A(0))@base(eje,V((0,-1,.10))).to_4x4()
tubo([A(-.190), A(.30)+V((0,0,.003)), A(1.02)], lambda v: .0205+.0015*math.sin(v*17), nogal, n=90, seg=14, rug=.07)
venda(A(-.120), A(.115), .0215, .0215, cuero, 12, .0100, 1)
venda(A(.330), A(.560), .0215, .0215, cuero, 12, .0100, 4)
pieza(S_@T((0,0,-.190)), [(.001,-.062),(.020,-.058),(.034,-.036),(.034,-.012),(.024,.010),(.023,.026)], hierro, 28, .002)
for z in (.690,.800): aro(S_@T((0,0,z)), .0270, .012, bronce, .16, 28)
C0 = S_@T((0,0,.985))
bloque(C0, (.370,.200,.215), forja, .24, .07, 3, 40)
for x in (-.105,.105): bloque(C0@T((x,0,0)), (.038,.222,.238), hierro, .22, .03, x, 30)
for x in (-1,1):
    bloque(C0@T((x*.186,0,0)), (.040,.182,.198), pavon, .26, .06, x, 30)
    for y in (-1,1):
        for z in (-1,1): remache(C0@V((x*.105,y*.104,z*.084)), .0110, bronce)
pieza(C0@T((0,0,.108)), [(.046,-.02),(.050,.0),(.036,.022),(.020,.030),(.001,.032)], hierro, 28, .002)
pieza(C0@T((0,0,-.108))@Matrix.Diagonal((1,1,-1,1)), [(.052,-.02),(.054,.0),(.040,.030),(.026,.060)], hierro, 28, .002)
# La marca de la forja en la cara que se ve.
marca = luminoso('marca', BRASA, 2.6)
for k in range(4): filo([(-.012,.0),(0,.070 if k%2 == 0 else .046),(.012,.0)], .008, marca, C0@T((0,.099,0))@rot(0,90*k,0), .5)
cara_ = C0@V((0,.12,0))
frente_ = cara_ if cara_.y < (C0@V((0,-.12,0))).y else C0@V((0,-.12,0))

# ---------- el suelo se abre: agujas de roca y piedras que ya no pesan
def piedra(p, r, sem, m=roca):
    q = T(p)@Matrix.Rotation(u_(0,6.28),4,V((u_(-1,1),u_(-1,1),u_(-1,1))).normalized())
    bloque(q, (r*u_(1.4,2.1),r*u_(1.2,1.7),r*u_(1.0,1.5)), m, u_(.45,.8), .85, sem, 16)
def aguja(p, d, alto_, r):
    """Esquirla de roca de caras planas, rota por la punta."""
    d = d.normalized()
    x = d.cross(V((.2,1,.1))).normalized()
    y = d.cross(x)
    n_ = random.choice((5,6))
    giro = [2*math.pi*(k+u_(-.28,.28))/n_ for k in range(n_)]
    lados = [u_(.72,1.25) for _ in giro]
    vs = [p+d*(alto_*f+u_(-.05,.05)*alto_*(0 < f < 1))+(x*math.cos(g)+y*math.sin(g))*r*k*m_*u_(.90,1.10) for f, k in ((-.12,1.10),(.30,.86),(.66,.52),(.93,.16)) for g, m_ in zip(giro,lados)]
    vs.append(p+d*alto_+x*r*.10)
    fs = [(j*n_+k, j*n_+(k+1)%n_, (j+1)*n_+(k+1)%n_, (j+1)*n_+k) for j in range(3) for k in range(n_)]+[(3*n_+k, 3*n_+(k+1)%n_, 4*n_) for k in range(n_)]
    o = objeto('aguja', vs, fs, roca, suave=False)
    md = o.modifiers.new('b', 'BEVEL'); md.width = r*.05; md.segments = 1
for x, y, h_, r in ((-.60,.08,.40,.075),(-.76,-.08,.22,.060),(.66,.0,.46,.080),(.84,-.12,.24,.062),(.06,.36,.26,.066),(-.26,.38,.32,.066)):
    aguja(V((x,y,0)), V((x*.45,-.10,1)), h_, r)
    for _ in range(3):
        a = u_(0,6.28)
        aguja(V((x+math.cos(a)*r*1.25,y+math.sin(a)*r*.9-.02,0)), V((x*.45+math.cos(a)*.55,-.15+math.sin(a)*.4,1)), h_*u_(.32,.62), r*u_(.45,.70))
for k in range(17):
    a = u_(0,6.28)
    x = math.copysign(u_(.42,.92), math.cos(a))
    piedra(V((x,u_(-.28,.25),u_(.05,.62)*(1.25-abs(x)))), u_(.012,.034), k)
for k in range(26):
    a = u_(0,6.28)
    piedra(V((math.cos(a)*u_(.25,.90),math.sin(a)*u_(.12,.36),.008)), u_(.008,.020), k+40)

plato(alto=2.2, centro=1.0, res=(int(1200*esc),int(1090*esc)), cam_z=1.10, dist=5.4)
luz('AREA', (-1,-2.0,1.8), 150, (1,.85,.66), 1.0, (0,0,1.1))
luz('POINT', frente_+V((0,-.13,-.02)), 4.8, BRASA, .06, grupo='f')
luz('POINT', (C0@V((-.10,0,-.20)))+V((0,-.10,0)), 4.0, BRASA, .07, grupo='f')
luz('POINT', cara(.06,-.30,1.52), .3, BRASA, .06, grupo='f')
for x in (-.55,.60): luz('POINT', (x,-.32,.12), 1.7, BRASA, .08, grupo='f')
luz('AREA', (1.2,-.6,1.4), 16, BRASA, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.6,1.7), 34, BRASA, .8, (0,0,1.2), grupo='f')
tomas('guerrero', spp, {'ojos': ojos, 'fuego': [frente_], 'pie': [(0,0,0)]})
