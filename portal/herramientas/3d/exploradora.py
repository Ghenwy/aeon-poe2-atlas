"""La Exploradora. Arco tenso con una flecha de espectro, abrigo de cuello alto y la coleta al viento."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from arena import granos
from mathutils.bvhtree import BVHTree

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(83)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.04, manos=1.10)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x -= s*.002
    E.J['cadera.'+lado].location.x += s*.008
E.J['raiz'].location.z -= .050
posar(E, {'raiz': (0,0,-4), 'pelvis': (-2,3,0), 'lum1': (-2,-3,-3), 'lum3': (-2,-3,-3), 'torax': (-1,-4,-6), 'cer1': (1,2,16), 'craneo': (2,4,40), 'mandibula': (0,0,0)})
t.pisa('left', .285, -.17, 52)
t.pisa('right', -.255, .13, -24)
# La cuerda llega a la comisura y la flecha sale por encima del puño que sujeta el arco.
mano_, puño = V((-.070,-.150,1.452)), V((.592,-.352,1.522))
D_ = (puño-mano_).normalized()
U_ = V((-.12,-.05,1))
U_ = (U_-D_*D_.dot(U_)).normalized()
t.agarra('left', puño, U_, V((.25,.55,-1)), 62)
t.agarra('right', mano_, U_, V((-1,.40,.22)), 64)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
VIOLETA = (.36,.15,1)

cuero = metal('cuero', (.165,.088,.042), (.046,.024,.013), .50, .46)
claro = metal('cuero claro', (.290,.180,.096), (.095,.050,.026), .56, .48)
negro = metal('cuero negro', (.052,.040,.034), (.016,.012,.010), .48, .50)
plata = metal('plata', (.50,.49,.47), (.16,.13,.11), .26, .68)
abrigo = tela('abrigo', (.050,.092,.046), (.014,.027,.015), .45)
forro = metal('paño verde', (.048,.088,.044), (.014,.026,.014), .88, .5)
camisa = tela('camisa', (.300,.262,.205), (.120,.098,.074), 0)
calza = tela('calza', (.044,.042,.044), (.015,.014,.016), 0)
gamuza = tela('gamuza', (.150,.092,.050), (.052,.030,.017), .22)
soga = metal('soga', (.34,.27,.17), (.12,.085,.05), .9, .5)
piel = cuero_vivo('piel', (.470,.295,.215), (.310,.175,.120), .42, 210)
rubio = pelaje('rubio', (0,(.080,.048,.024)), (.42,(.290,.195,.100)), (.75,(.520,.390,.225)), (1,(.740,.610,.410)))

# ---------- cuerpo y ropa ceñida
def mano(lado, m, r):
    c = Carne()
    c.mano(t, lado, r)
    c.tramo(w('codo.'+lado).lerp(w('muneca.'+lado),.40), w('muneca.'+lado), .031, .0210*r/.90)
    c.funde('mano', m, .0036, 8, 0, None, ((.030,.0016),))
mano('left', piel, .90)
mano('right', negro, .94)  # el guante con el que tira de la cuerda
c = Carne()
c.tramo(cara(0,.006,1.470), P(0,.012,1.375), .044, .050)
c.bola(P(0,.0,1.350), .076, (1.10,.80,.8), Rt)
c.funde('cuerpo', piel, .0038, 9, 0, None, ((.040,.0020),))
cabeza = rostro(t, piel)
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho+Rt@V((s*.002,0,.002)), .058)
    c.tramo(ho, co, .050, .040, .06)
    c.tramo(co, co.lerp(mu,.62), .042, .034, .08)
    c.tramo(ho, P(s*.058,.008,1.345), .054, .060)
    c.arco([P(s*.004,-.100,1.318), P(s*.052,-.078,1.352), P(s*.074,-.010,1.392), P(s*.050,.050,1.405)], .0165)
mangas = c.funde('mangas', camisa, .0056, 6, 0, None, ((.026,.013),(.010,.004)))
c = Carne()
for s in (-1,1):
    c.bola(P(s*.056,-.068,1.272), .046, (1.38,.70,1.22), Rt)
    c.tramo(P(s*.092,-.002,1.330), P(s*.066,-.004,1.120), .064, .054)
    c.tramo(P(s*.066,-.004,1.120), bajo(s*.084,0,.050), .054, .070)
c.tramo(P(0,-.020,1.320), P(0,-.024,1.110), .082, .074, 0, (1.15,.88,1), Rt)
c.tramo(P(0,-.022,1.120), bajo(0,-.010,.040), .076, .096, 0, (1.2,.86,1), Rz)
jubon = c.funde('jubón', cuero, .0046, 7, 0, None, ((.028,.004),(.009,.0014)))
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.008,0,.02)), ro, .094, .060, .04)
    c.tramo(ro, ro.lerp(to,.4), .060, .052)
c.tramo(bajo(0,0,.08), bajo(0,0,-.05), .126, .124, 0, (1.14,.84,1), Rz)
c.funde('calzas', calza, .0062, 7, 0, None, ((.034,.008),(.012,.003)))
c = Carne()
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.06), to, .065, .042, .05)
    c.tramo(to+pie@V((0,.026,-.020)), to+pie@V((s*.008,-.138,-.044)), .040, .030, 0, (1.10,1,.82), pie)
c.funde('botas', negro, .0052, 7, 0, None, ((.030,.006),(.010,.0016)))
E.quitar('.')
def malla(*os_):
    vs, fs = [], []
    for o in os_:
        o.data.calc_loop_triangles()
        e = len(vs)
        vs += [v.co for v in o.data.vertices]
        fs += [tuple(e+k for k in x.vertices) for x in o.data.loop_triangles]
    return BVHTree.FromPolygons(vs, fs)
B = malla(jubon, mangas)
lisa = lambda p: B.find_nearest(p)[1]
def pega(puntos, alza=.004, n=30):
    o = []
    for p in curva(puntos, n):
        q = B.find_nearest(p)
        o.append(q[0]+q[1]*alza)
    return o
def correa(puntos, ancho, m, alza=.004, n=30):
    """Se apoya en la ropa y se tensa, para que no copie cada arruga."""
    q = pega(puntos, alza, n)
    for _ in range(10): q = [q[0]]+[(a+b*2+c_)/4 for a, b, c_ in zip(q, q[1:], q[2:])]+[q[-1]]
    q = [p+lisa(p)*max(0, .003-(p-B.find_nearest(p)[0]).dot(lisa(p))) for p in q]
    centro = sum(q, V())/len(q)
    return tubo(q, ancho, m, n=n*3, seg=8, plano=.26, normal=lambda p: ((p-centro)+Rt@V((0,-.10,0))).normalized())
frente = lambda x, z: B.ray_cast(P(x,-.30,z), Rt@V((0,1,0)))[0]
for k in range(8):
    z = 1.045+.027*k
    for a, b in ((-1,1),(1,-1)): tubo([frente(x,h)+Rt@V((0,-.004,0)) for x, h in ((a*.022,z),(0,z+.013),(b*.022,z+.027))], .0028, soga, n=16, seg=6)
    for x in (-1,1): remache(frente(x*.024,z), .0046, plata)


# ---------- brazal de arquera, guante y botas con vuelta
for lado, s in LADO.items():
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.30))@base(d,V((0,-1,0))).to_4x4()
    if lado == 'left':
        pieza(mw, [(.043,0),(.050,.003),(.048,L*.16),(.041,L*.40),(.035,L*.60),(.031,L*.60)], cuero, 34, .002, s)
        for z, r in ((L*.05,.0510),(L*.30,.0465),(L*.55,.0375)): aro(mw@T((0,0,z)), r, .0060, claro, .14, 32)
        for k in range(3): remache(mw@V((.0,.050-.005*k,L*(.05+.25*k))), .0065, plata)
    else:
        pieza(mw@T((0,0,L*.22)), [(.036,0),(.043,.004),(.038,L*.20),(.033,L*.40),(.029,L*.40)], negro, 34, .002, s)
        aro(mw@T((0,0,L*.25)), .0430, .0060, claro, .14, 32)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    mw = T(ro.lerp(to,.05))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(mw, [(.062,.004),(.074,-.004),(.085,.030),(.086,.066),(.078,.070),(.066,.050)], cuero, 40, .004, s)
    for z, r in ((.150,.0665),(.235,.0590),(.330,.0520)):
        aro(mw@T((0,0,z)), r, .0085, cuero, .10, 34)
        q = mw@V((r*.55*s,r*.86,z)) if (mw.to_3x3()@V((0,1,0))).y < 0 else mw@V((r*.55*s,-r*.86,z))
        remache(q, .0090, plata)

# ---------- abrigo: cuello alto, solapas y faldones abiertos que se lleva el viento
def cuello():
    vs, fs, uv, nu, nv = [], [], [], 84, 28
    for j in range(nv+1):
        v = j/nv
        for k in range(nu+1):
            u = k/nu
            a = -math.pi/2+D(40)+(2*math.pi-2*D(40))*u
            atras = max(0, math.sin(a))
            r = .066+.050*v+.020*v*v*atras
            vs.append(P(r*1.08*math.cos(a), .018+r*math.sin(a), 1.386+.118*v*(.62+.45*atras)+.006*v*math.sin(u*math.pi*6)))
            uv.append((u, .25*v))
    for j in range(nv):
        for k in range(nu): a = j*(nu+1)+k; fs.append((a, a+1, a+nu+2, a+nu+1))
    o = objeto('cuello', vs, fs, abrigo)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    o.modifiers.new('g', 'SOLIDIFY').thickness = .008
    tubo(vs[-(nu+1):], .0042, claro, n=140, seg=7)
    for lado in (0,nu): tubo([vs[j*(nu+1)+lado] for j in range(0,nv+1,4)], .0040, claro, n=30, seg=7)
cuello()
# Los hombros del abrigo van por encima de la camisa.
c = Carne()
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    c.bola(ho+Rt@V((s*.004,.004,.012)), .066)
    c.tramo(ho, ho.lerp(co,.34), .062, .058)
    c.tramo(ho+Rt@V((0,.006,.010)), P(s*.070,.026,1.392), .062, .048)
    c.tramo(P(s*.128,.030,1.360), P(s*.096,.050,1.120), .060, .056)
c.tramo(P(0,.072,1.380), P(0,.066,1.110), .070, .062, 0, (1.4,.8,1), Rt)
capa_ = c.funde('hombros', forro, .0054, 6, 0, None, ((.030,.008),(.011,.003)))
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    d = (co-ho).normalized()
    for k in range(3):
        q = T(ho+Rt@V((s*.006,-.004,.018))+d*(.012+.030*k))@base((Rt@V((s*.45,-.12,1))*(1-.30*k)+d*(.30*k)),V((0,-1,0))).to_4x4()@Matrix.Diagonal((1,1.12,1,1))
        pieza(q, [(.001,.050-.004*k),(.030,.045-.004*k),(.054,.024),(.066,-.004),(.066,-.014),(.058,-.010)], cuero if k%2 == 0 else claro, 34, .002, k)
cu = [bola(pe, .138, (1.08,.82,.9)), bola(bajo(0,0,-.10), .146, (1.08,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .092), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .080)]
def viento(g, k):
    """Gira el paño y lo lleva hacia la izquierda y hacia atrás a medida que baja."""
    return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))+V((-.34*k*v**1.5,.10*k*v,.10*k*v**2))
manto(lambda v: (.150+.30*v,(.150+.27*v)*.84,pe.z+.105-.80*v,.06*v), abrigo, nu=150, nv=96, abre=lambda v: 20+14*v, sem=5, cuerpos=cu, fijos=lambda u, v: 1 if v < .035 else .035*v, cuadros=30, defo=viento(.20,1), rig=.9)
# Los bajos del jubón: faldillas de cuero, partidas por delante.
for g, sem in ((math.pi,2),(math.pi+.95,4),(math.pi-.95,6)): manto(lambda v: (.146+.10*v,(.146+.10*v)*.84,pe.z+.075-.255*v,0), gamuza, nu=50, nv=34, abre=lambda v: 151, sem=sem, cuerpos=cu, fijos=lambda u, v: 1 if v < .06 else 0, cuadros=26, defo=viento(g,.10), rig=1.4)
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.152*r*math.cos(a), .122*r*math.sin(a), .080+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
tubo([C_(2*math.pi*j/16, .010*math.sin(j*1.3), 1.05) for j in range(17)], .0210, negro, n=110, seg=8, plano=.36, normal=redondo, rug=.1)
tubo([C_(2*math.pi*j/16, -.034+.030*math.sin(2*math.pi*j/16+.6), 1.12) for j in range(17)], .0150, cuero, n=110, seg=8, plano=.36, normal=redondo, rug=.1)
bloque(T(C_(-1.62,.006,1.13))@Rz.to_4x4(), (.054,.016,.046), plata, .3, .04)
for a, h in ((-2.35,-.075),(-.55,-.085)):
    M_ = T(C_(a,h,1.18))@Rz.to_4x4()@rot(0,0,math.degrees(a)+90)
    bloque(M_, (.076,.044,.084), claro, .30, .12, a, 18)
    bloque(M_@T((0,-.010,.024)), (.080,.040,.040), cuero, .34, .10, a+4, 18)
    remache(M_@V((0,-.032,.010)), .0075, plata)
# Cuchillo en el muslo.
q = C_(-.95,-.06,1.16)
S_ = T(q)@base(V((.16,-.05,-1)),V((0,-1,0))).to_4x4()
filo([(-.016,.0),(.016,0),(.018,.15),(0,.215),(-.018,.15)], .012, negro, S_, .3)
tubo([S_@V((0,0,-.095)), S_@V((0,0,-.05)), S_@V((0,0,.0))], .0095, claro, n=16, seg=9)
remache(S_@V((0,0,-.098)), .0130, plata)
aro(S_@T((0,0,.004)), .0180, .0055, plata, .3, 24)

# ---------- carcaj en la cadera, sujeto al cinto
boca, culo = pe+V((-.232,-.070,.050)), pe+V((-.330,.040,-.375))
d = (boca-culo).normalized()
Q = T(culo)@base(d,V((0,-1,0))).to_4x4()
L = (boca-culo).length
pieza(Q, [(.001,0),(.038,.004),(.046,.05),(.052,L*.6),(.060,L),(.054,L),(.046,L*.7),(.001,L*.65)], cuero, 34, .003)
for z, r in ((L*.10,.0485),(L*.55,.0535),(L*.97,.0615)): aro(Q@T((0,0,z)), r, .010, claro, .12, 34)
correa([P(-.120,.05,1.415), P(-.085,-.10,1.360), P(.0,-.16,1.240), P(.095,-.12,1.120), P(.120,.02,1.060)], .0150, negro, .006)
for f in (.52,.90): tubo([Q@V((-.040,-.030,L*f)), Q@V((.060,-.070,L*f+.030)), C_(-2.72,-.010,1.05)], .0085, negro, n=26, seg=8, plano=.4)
pluma = pelaje('pluma', (0,(.030,.024,.022)), (.5,(.20,.16,.13)), (1,(.72,.68,.60)))
palo = metal('asta', (.200,.120,.064), (.075,.042,.024), .6, .5)
plumas = []
for k in range(11):
    a, r = 2*math.pi*k/11+.3, .036 if k%3 else .015
    p = Q@V((r*math.cos(a),r*math.sin(a),L*.72))
    e = (d+V((u_(-.06,.06),u_(-.04,.04),0))).normalized()
    fin = p+e*(L*.28+u_(.135,.185))
    tubo([p,fin], .0034, palo, n=6, seg=7)
    x = e.cross(V((0,1,0))).normalized()
    for j in range(3):
        n = (Matrix.Rotation(2*math.pi*j/3+a,3,e)@x)
        plumas.append((fin-e*.072+n*.004, e*.95+n*.28, e.cross(n), .070, (.9,.25,.6)[k%3]))
hojas(plumas, pluma, .05, .17)

# ---------- pelo recogido y coleta al viento
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
reposo = lambda p: Mi@p+rep
def raices(n, vale):
    ps, l = cabeza.data.polygons, []
    while len(l) < n:
        f = ps[random.randrange(len(ps))]
        r = reposo(f.center)
        if vale(r): l.append((r, (Mi.to_3x3()@f.normal).normalized()))
    return l
cabellera = lambda r: (r.z > 1.600 and r.y > -.074) or (r.z > 1.548 and r.y > -.028 and abs(r.x) > .046) or (r.y > .020 and r.z > 1.492)
nudo = V((0,.116,1.578))
def casquete(p, k):
    """Lleva el punto a la superficie de la cabeza, para que el pelo no se hunda."""
    c_ = V((0,.006,1.552))
    v = p-c_
    return c_+v*(k/math.sqrt((v.x/.083)**2+(v.y/.106)**2+(v.z/.114)**2))
curvas, tonos = [], []
for r, n in raices(3000, cabellera):
    s = 1 if r.x > 0 else -1
    k_ = 1.05+u_(0,.06)
    q = [r]+[casquete(r.lerp(nudo,f), k_) for f in (.16,.38,.62,.84)]+[nudo+V((u_(-.012,.012),u_(-.004,.008),u_(-.012,.012)))]
    curvas.append([cara(*p) for p in q])
    tonos.append(u_(.1,.95))
haz(curvas, lambda f: .0016*(1-.30*f)+.0002, rubio, 18, 4, tonos)
aro(T(cara(*nudo))@Rc.to_4x4()@rot(80), .0240, .0100, cuero, .3, 26)
ini = cara(*nudo)
atras = (Rc@V((0,1,0))).normalized()
curvas, tonos = [], []
for k in range(2300):
    a, r = u_(0,6.28), abs(random.gauss(0,.5))
    lo = u_(.75,1.1)
    ab = V((math.cos(a)*r*.032,math.sin(a)*r*.026,math.sin(a+1)*r*.034))
    q = [ini+ab*.35, ini+atras*.050+ab*.9+V((0,0,.014)), ini+atras*.105*lo+V((-.060*lo,0,-.004))+ab*1.5, ini+atras*.135*lo+V((-.160*lo,0,-.070*lo+.010*math.sin(k*.02)))+ab*1.6, ini+atras*.130*lo+V((-.260*lo,.0,-.060*lo+.016*math.sin(k*.013)))+ab*1.3, ini+atras*.130*lo+V((-.350*lo,.0,-.100*lo+.020*math.sin(k*.017)))+ab*.9]
    curvas.append(q)
    tonos.append(u_(.1,1))
haz(curvas, lambda f: .0018*(1-f)**.45+.0002, rubio, 16, 4, tonos)
curvas, tonos = [], []
for s in (-1,1):
    for k in range(46):
        r = V((s*(.058+u_(0,.010)),-.052+u_(-.008,.020),1.588+u_(-.006,.008)))
        lo = u_(.6,1.1)
        q = [r, r+V((s*.014,-.012,-.010)), r+V((s*.026-.010,-.012,-.048*lo)), r+V((s*.018-.030*lo,.004,-.092*lo)), r+V((s*.014-.060*lo,.018,-.118*lo))]
        curvas.append([cara(*p) for p in q])
        tonos.append(u_(.3,1))
haz(curvas, lambda f: .0013*(1-f)**.5+.0002, rubio, 14, 4, tonos)
curvas, tonos = [], []
for s in (-1,1):
    a = curva([V((s*.010,-.1010,1.5560)), V((s*.028,-.0995,1.5680)), V((s*.052,-.0830,1.5630))], 40)
    for k in range(90):
        r = a[random.randrange(40)]+V((u_(-.001,.001),u_(0,.002),u_(-.0022,.0022)))
        curvas.append([cara(*p) for p in (r, r+V((s*.005,-.0020,.0018)), r+V((s*.010,0,.0018+u_(-.001,.002))))])
        tonos.append(u_(0,.35))
haz(curvas, lambda f: .0010*(1-f)**.5+.0002, rubio, 6, 4, tonos)
labio = metal('labio', (.330,.110,.095), (.22,.07,.06), .40, .5)
for q, r in (([(-.0190,-.0935,1.4792),(-.0080,-.1058,1.4838),(0,-.1060,1.4818),(.0080,-.1058,1.4838),(.0190,-.0935,1.4792)],.0030),([(-.0160,-.0938,1.4712),(0,-.1070,1.4664),(.0160,-.0938,1.4712)],.0036)): tubo([cara(*p) for p in q], lambda v, r=r: r*math.sin(math.pi*(.12+.76*v))**.6, labio, n=30, seg=7)

# ---------- el arco, la cuerda y la flecha
Pt = lambda u, d_, x=0: puño+U_*u+D_*d_+U_.cross(D_)*x
nogal = metal('nogal', (.145,.074,.036), (.042,.021,.012), .40, .52)
asta_ = mat.hueso('cuerno', claro=(.42,.34,.24), oscuro=(.09,.05,.03))
for s in (-1,1):
    pala = [Pt(s*.02,.004), Pt(s*.12,.012), Pt(s*.27,.010), Pt(s*.42,-.046), Pt(s*.535,-.122), Pt(s*.605,-.172), Pt(s*.665,-.170)]
    tubo(pala, lambda v: .0190*(1-.62*v**1.3), nogal, n=90, seg=12, rug=.05, plano=.62, normal=lambda p: D_)
    tubo(pala[-3:], lambda v: .0105*(1-.55*v), asta_, n=30, seg=10, rug=.06)
    o = curva(pala, 90)
    for j in (14,30,46): aro(T(o[j])@base(o[j+1]-o[j-1],D_).to_4x4()@Matrix.Diagonal((1,.72,1,1)), .0200-.0032*(j/46), .0085, plata, .14, 26)
    # Vetas encendidas en la cara de fuera.
    tubo([p+D_*.0105 for p in o[17:66:6]], lambda v: .0030*math.sin(math.pi*v)**.6+.0003, luminoso(f'veta{s}', VIOLETA, 2.6), n=60, seg=6, rug=.6, sem=s)
venda(Pt(-.075,.004), Pt(.075,.004), .0165, .0165, cuero, 9, .0070, 2)
hilo = metal('cuerda', (.56,.50,.42), (.26,.21,.16), .7, .5)
for s in (-1,1): tubo([Pt(s*.638,-.177), mano_], .0021, hilo, n=30, seg=6)
apoyo = puño+U_*.034
Df = (apoyo-mano_).normalized()
fl = lambda v: mano_+Df*v
largo = (apoyo-mano_).length
tubo([fl(-.012), fl(largo+.150)], .0040, palo, n=20, seg=8)
plumas = []
for j in range(3):
    n = Matrix.Rotation(2*math.pi*j/3+.5,3,Df)@U_
    plumas.append((fl(.030)+n*.003, Df*.95+n*.24, Df.cross(n), .085, .92))
hojas(plumas, pluma, .04, .17)
viva = luminoso('punta', VIOLETA, 2.2)
S_ = T(fl(largo+.150))@base(Df,V((0,-1,.2))).to_4x4()
filo([(0,.135),(.020,.052),(.030,-.012),(.007,.012),(-.007,.012),(-.030,-.012),(-.020,.052)], .0085, viva, S_, .5)
punta = S_@V((0,0,.050))
halo = luminoso('espectro', VIOLETA, 1.5)
x_ = Df.cross(V((0,0,1))).normalized()
y_ = Df.cross(x_)
for k in range(3):
    q, g0 = [], 2*math.pi*k/3
    for j in range(28):
        f = j/27
        r = .008+(.030+.014*k)*math.sin(math.pi*min(1,f*1.05))**1.1*(1+.8*f)
        a = g0+f*(6.0+1.3*k)
        q.append(fl(largo+.215-f*(.48+.05*k))+(x_*math.cos(a)+y_*math.sin(a))*r+V((0,0,.035*f*f)))
    tubo(q, lambda v: .0022*math.sin(math.pi*min(1,v*.9+.1))**.8*(1-.6*v)+.0002, halo, n=90, seg=6, rug=.4, sem=k)
puntos = []
for _ in range(650):
    f = u_(0,1)**1.5
    puntos.append(fl(largo+.22-f*.70)+V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))*(.014+.060*f)+V((0,0,.05*f*f)))
granos(puntos, halo, (.0010,.0032))
ojos = mira(t, VIOLETA, 2.6)

plato(alto=2.40, centro=1.095, res=(int(1160*esc),int(1190*esc)), cam_z=1.20, dist=5.4)
luz('AREA', (-.9,-2.0,1.9), 128, (1,.87,.70), 1.0, (0,0,1.1))
luz('POINT', punta+V((0,-.08,-.03)), 4.6, VIOLETA, .05, grupo='f')
luz('POINT', fl(largo*.72)+V((0,-.10,.05)), 1.8, VIOLETA, .07, grupo='f')
luz('POINT', cara(.12,-.34,1.56), .22, VIOLETA, .07, grupo='f')
luz('AREA', (1.2,-.5,1.8), 13, VIOLETA, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.1,.75,1.8), 26, VIOLETA, .8, (0,0,1.2), grupo='f')
tomas('exploradora', spp, {'ojos': ojos, 'fuego': [punta], 'pie': [(0,0,0)]})
