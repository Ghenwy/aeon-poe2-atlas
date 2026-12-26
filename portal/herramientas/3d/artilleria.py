"""La escuadra de artillería del Estratega: tres arqueros en fila que apuntan al cielo con flechas encendidas, y un brasero para prenderlas."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from arena import granos
from mathutils.bvhtree import BVHTree

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+211)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.16)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.010
    E.J['cadera.'+lado].location.x += s*.008
E.J['raiz'].location.z -= .045
posar(E, {'raiz': (0,0,-6), 'pelvis': (0,0,0), 'lum1': (-4,-5,-3), 'lum3': (-5,-6,-3), 'torax': (-7,-8,-6), 'cer1': (-6,-3,10), 'craneo': (-10,-6,26), 'mandibula': (0,0,0)})
t.pisa('left', .270, -.15, 46)
t.pisa('right', -.235, .13, -26)
# Tiro alto: la flecha sube a unos cincuenta y cinco grados.
D_ = V((.520,-.250,.800)).normalized()
hb = w('brazo.left')
puño = hb+D_*.600+V((-.015,-.030,0))
mano_ = puño-D_*.640
U_ = V((-.80,-.05,.50))
U_ = (U_-D_*D_.dot(U_)).normalized()
t.agarra('left', puño, U_, V((.45,.45,-.7)), 64)
t.agarra('right', mano_, U_, V((-1,.30,-.10)), 62)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
BRASA = (1,.42,.10)

acero = metal('acero', (.30,.30,.30), (.140,.100,.078), .30, .62)
oscuro = metal('pavón', (.110,.112,.122), (.058,.042,.034), .36, .64)
laton = metal('latón', (.58,.38,.16), (.18,.085,.030), .32, .60)
cuero = metal('cuero', (.125,.068,.034), (.036,.020,.012), .54, .46)
negro = metal('cuero negro', (.044,.036,.032), (.015,.012,.011), .48, .50)
grana = tela('grana', (.175,.018,.014), (.048,.006,.007), .50)
grana_ = metal('grana dura', (.165,.018,.015), (.048,.007,.008), .84, .5)
acolchado = tela('acolchado', (.120,.092,.062), (.038,.028,.020), 0)
paño = tela('paño', (.070,.062,.054), (.023,.020,.018), 0)
nogal = metal('nogal', (.150,.078,.038), (.045,.023,.013), .44, .50)

# ---------- cuerpo
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.010,0,.02)), ro, .100, .068, .04)
    c.tramo(ro, ro.lerp(to,.4), .068, .058)
c.tramo(bajo(0,0,.10), bajo(0,0,-.05), .134, .124, 0, (1.12,.84,1), Rz)
c.funde('calzas', paño, .0072, 6, 0, None, ((.036,.012),(.012,.004)))
c = Carne()
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    pie = t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.16), to, .068, .047, .05)
    c.tramo(to+pie@V((0,.028,-.020)), to+pie@V((s*.008,-.144,-.044)), .043, .033, 0, (1.12,1,.82), pie)
c.funde('botas', negro, .0056, 7, 0, None, ((.030,.007),(.010,.0016)))
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho, .070)
    c.tramo(ho, co, .060, .046, .08)
    c.tramo(co, co.lerp(mu,.62), .046, .038)
    c.tramo(ho, P(s*.08,.0,1.33), .066, .080)
c.tramo(P(0,.004,1.32), P(0,.004,1.10), .112, .116, 0, (1.14,.84,1), Rt)
c.tramo(P(0,.004,1.12), bajo(0,0,.02), .116, .126, 0, (1.14,.84,1), Rz)
jubon = c.funde('jubón', acolchado, .0060, 6, 0, None, ((.024,.011),(.010,.003)))
c = Carne()
for lado in LADO:
    c.mano(t, lado, 1.06)
    c.tramo(w('codo.'+lado).lerp(w('muneca.'+lado),.55), w('muneca.'+lado), .034, .026)
c.funde('guantes', negro, .0042, 7, 0, None, ((.018,.0030),))
c = Carne()
c.tramo(cara(0,.004,1.455), P(0,.012,1.372), .056, .066)
c.bola(cara(0,-.012,1.550), .096, (.84,1.04,1.10), Rc)
c.funde('sombra', metal('sombra', (.030,.022,.018), (.012,.010,.009), .8, .5), .0060, 6)
E.quitar('.')

# ---------- brigantina de placas remachadas, faldar y cinto
B = BVHTree.FromPolygons([v.co for v in jubon.data.vertices], [x.vertices for x in (jubon.data.calc_loop_triangles() or jubon.data.loop_triangles)])
def anillo(perfil, m, dentro=P, seg=64, grueso=.006):
    vs, fs = [], []
    for z, rx, ry, cy in perfil:
        for k in range(seg):
            a = 2*math.pi*k/seg
            vs.append(dentro(rx*math.cos(a), cy+ry*math.sin(a)-.012*max(0,-math.sin(a))**12, z))
    for j in range(len(perfil)-1):
        for k in range(seg): fs.append((j*seg+k, j*seg+(k+1)%seg, (j+1)*seg+(k+1)%seg, (j+1)*seg+k))
    o = objeto('anillo', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    return o
anillo([(1.005,.142,.112,.002),(1.060,.143,.115,.002),(1.100,.147,.122,.002),(1.170,.162,.140,.0),(1.240,.174,.148,.0),(1.310,.172,.138,.004),(1.360,.148,.118,.012),(1.392,.116,.096,.018)], grana_, grueso=.007)
for fila in range(7):
    z = 1.037+.048*fila
    rx, ry = (.147+.030*math.sin(min(1,max(0,fila-1)/4)*math.pi/2)), (.124+.028*math.sin(min(1,max(0,fila-1)/4)*math.pi/2))
    for k in range(18):
        a = 2*math.pi*(k+.5*(fila%2))/18
        remache(P(rx*math.cos(a),.002+ry*math.sin(a)-.010*max(0,-math.sin(a))**12,z), .0062, laton)
for z, r in ((1.008,.148),(1.388,.121)): anillo([(z-.008,r,r*.82,.004 if z < 1.2 else .018),(z,r+.007,r*.82+.007,.004 if z < 1.2 else .018),(z+.008,r,r*.82,.004 if z < 1.2 else .018)], laton, grueso=.004)
cu = [bola(pe, .146, (1.08,.82,.9)), bola(bajo(0,0,-.12), .156, (1.1,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .098), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .080)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.166+.12*v,(.166+.12*v)*.82,pe.z+.100-.36*v,0), grana, nu=110, nv=50, abre=lambda v: 6+6*v, sem=3, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=30, defo=gira(.3))
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.170*r*math.cos(a), .140*r*math.sin(a), .085+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
tubo([C_(2*math.pi*j/16, .005*math.sin(j), 1.02) for j in range(17)], .0210, negro, n=100, seg=8, plano=.36, normal=redondo, rug=.1)
bloque(T(C_(-1.62,.0,1.10))@Rz.to_4x4(), (.052,.016,.044), laton, .3, .04)
bloque(T(C_(-.60,-.060,1.14))@Rz.to_4x4()@rot(0,0,56), (.080,.046,.086), cuero, .30, .12, 4, 18)
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    brazo = (co-ho).normalized()
    arriba = (Rt@V((s*.40,-.10,1))).normalized()
    for k in range(3):
        f = k/2
        d = (arriba*(1-.62*f)+brazo*.62*f+Rt@V((s*.16,-.05,0))).normalized()
        r = .082
        q = T(ho+arriba*(.024-.020*f)+brazo*(.004+.070*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.02-.08*f,1.16-.10*f,1,1))
        pieza(q, [(.001,r*.64),(r*.42,r*.59),(r*.80,r*.33),(r,-.004),(r*1.05,-.030),(r*.96,-.030),(r*.55,r*.34)], acero if k%2 == 0 else oscuro, 34, .002, k)
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.36))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.046,0),(.055,.004),(.050,L*.24),(.044,L*.48),(.040,L*.48)], cuero if lado == 'left' else oscuro, 32, .002, s)
    for z, r in ((L*.03,.0560),(L*.44,.0465)): aro(mw@T((0,0,z)), r, .006, laton, .14, 32)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    q = T(ro+Rz@V((0,-.030,.010)))@base(Rz@V((0,-1,.10)),V((0,0,1))).to_4x4()
    pieza(q, [(.001,.060),(.032,.055),(.058,.033),(.070,.002),(.072,-.020),(.064,-.020),(.056,.010)], acero, 30, .002)
    for z in (.30,.55,.80):
        aro(T(ro.lerp(to,z))@base(d,Rz@V((0,-1,0))).to_4x4(), .074-.020*z, .0085, cuero, .12, 32)

# ---------- capacete de ala ancha y embozo
embozo(t, grana, 4, r=(.074,.142), z=(1.462,1.366), pliegues=2.4)
for k in range(5):
    z = 1.512-.0165*k
    q = [cara((.082-.0014*k)*math.cos(a), -.020+(.102-.0040*k)*math.sin(a), z+.008*math.cos(a+k*1.9)) for a in [2*math.pi*j/18 for j in range(19)]]
    m_ = cara(0,-.01,z)
    tubo(q, .0150, grana_, n=70, seg=8, plano=.34, normal=lambda p: (p-m_).normalized(), rug=.5, sem=k)
C0 = T(cara(0,-.010,1.592))@Rc.to_4x4()@rot(-4)@Matrix.Diagonal((.92,1.10,1,1))
pieza(C0, [(.001,.116),(.030,.110),(.066,.086),(.092,.046),(.100,.006),(.112,-.004),(.150,-.030),(.172,-.044),(.170,-.050),(.146,-.038),(.098,-.010)], acero, 54, .003)
aro(C0@T((0,0,.006)), .1035, .0085, cuero, .10, 48)
aro(C0@T((0,0,-.046)), .1725, .0048, laton, .05, 60)
for k in range(12):
    a = 2*math.pi*k/12
    remache(C0@V((.1050*math.cos(a),.1050*math.sin(a),.007)), .0056, laton)
tubo([C0@V((0,-.100,.012)), C0@V((0,-.078,.074)), C0@V((0,0,.122)), C0@V((0,.078,.074)), C0@V((0,.100,.012))], .0075, acero, n=50, seg=8, plano=.8)
ojos = []
for x in (-1,1):
    p = cara(x*.030,-.1090,1.546)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@rot(0,x*10)@Matrix.Diagonal((.0115,.0050,.0048,1))
    o.data.materials.append(luminoso(f'ojo{x}', BRASA, 8))
    ojos.append(p)

# ---------- arco largo, tenso, con la flecha ardiendo
Pt = lambda u, d_: puño+U_*u+D_*d_
for s in (-1,1):
    pala = [Pt(s*.02,.004), Pt(s*.15,.010), Pt(s*.34,-.010), Pt(s*.52,-.075), Pt(s*.66,-.165), Pt(s*.735,-.225)]
    tubo(pala, lambda v: .0170*(1-.62*v**1.3), nogal, n=80, seg=11, rug=.06, plano=.75, normal=lambda p: D_)
    aro(T(pala[-1])@base(pala[-1]-pala[-2],D_).to_4x4(), .0085, .012, laton, .4, 18)
venda(Pt(-.070,.004), Pt(.070,.004), .0160, .0160, cuero, 8, .0068, 2)
hilo = metal('cuerda', (.56,.50,.42), (.26,.21,.16), .7, .5)
for s in (-1,1): tubo([Pt(s*.730,-.224), mano_], .0021, hilo, n=30, seg=6)
apoyo = puño+U_*.030
Df = (apoyo-mano_).normalized()
fl = lambda v: mano_+Df*v
largo = (apoyo-mano_).length
tubo([fl(-.012), fl(largo+.170)], .0044, nogal, n=20, seg=8)
from bestia import pelaje
pluma = pelaje('pluma', (0,(.100,.012,.010)), (.6,(.240,.030,.022)), (1,(.60,.54,.46)))
plumas = []
for j in range(3):
    n = Matrix.Rotation(2*math.pi*j/3+.5,3,Df)@U_
    plumas.append((fl(.030)+n*.003, Df*.95+n*.24, Df.cross(n), .085, .25+.3*j))
S_ = T(fl(largo+.170))@base(Df,V((0,-1,.2))).to_4x4()
filo([(0,.075),(.014,.026),(.010,.0),(-.010,.0),(-.014,.026)], .007, oscuro, S_, .5)
venda(fl(largo+.095), fl(largo+.165), .0140, .0150, luminoso('estopa', BRASA, 1.0), 7, .0105, 3)
punta = fl(largo+.135)
# Llama: lenguas que suben desde la estopa.
lengua = luminoso('lengua', (1,.20,.02), .62)
for k in range(13):
    a = u_(0,6.28)
    p = punta+V((math.cos(a)*.012,math.sin(a)*.012,u_(-.02,.02)))
    lo = u_(.07,.17)
    tubo([p, p+V((u_(-.016,.016),u_(-.01,.01),lo*.40)), p+V((u_(-.030,.010),u_(-.01,.01),lo*.75)), p+V((u_(-.050,.0),0,lo))], lambda v: .0120*math.sin(math.pi*min(1,.18+v*.82))**1.1+.0004, lengua, n=24, seg=8, rug=.6, sem=k)
# Carcaj al costado.
boca, culo = pe+V((-.215,.020,.075)), pe+V((-.300,.090,-.330))
d = (boca-culo).normalized()
Q = T(culo)@base(d,V((0,-1,0))).to_4x4()
L = (boca-culo).length
pieza(Q, [(.001,0),(.036,.004),(.044,.05),(.050,L*.6),(.056,L),(.050,L),(.044,L*.7),(.001,L*.65)], cuero, 32, .003)
for z, r in ((L*.10,.0465),(L*.95,.0575)): aro(Q@T((0,0,z)), r, .010, laton, .12, 32)
for k in range(9):
    a, r = 2*math.pi*k/9+.3, .032 if k%3 else .013
    p = Q@V((r*math.cos(a),r*math.sin(a),L*.72))
    e = (d+V((u_(-.06,.06),u_(-.04,.04),0))).normalized()
    fin = p+e*(L*.28+u_(.125,.175))
    tubo([p,fin], .0036, nogal, n=6, seg=7)
    x = e.cross(V((0,1,0))).normalized()
    for j in range(3):
        n = (Matrix.Rotation(2*math.pi*j/3+a,3,e)@x)
        plumas.append((fin-e*.072+n*.004, e*.95+n*.28, e.cross(n), .070, u_(0,1)))
hojas(plumas, pluma, .05, .17)

# ---------- la escuadra: otros dos iguales, un paso atrás
uno = [o for o in sc().collection.objects if o.type == 'MESH']
sitios = ((V((-.70,.42,0)), -5, .985), (V((.62,.60,0)), 4, 1.015))
for d, g, k in sitios:
    M = T(d)@Matrix.Rotation(D(g),4,'Z')@Matrix.Scale(k,4)
    for o in uno:
        q = o.copy()
        q.matrix_world = M@o.matrix_world
        sc().collection.objects.link(q)
fuegos = [punta+V((0,0,.05))]+[T(d)@Matrix.Rotation(D(g),4,'Z')@Matrix.Scale(k,4)@(punta+V((0,0,.05))) for d, g, k in sitios]
miradas = ojos+[T(d)@Matrix.Rotation(D(g),4,'Z')@Matrix.Scale(k,4)@p for d, g, k in sitios for p in ojos]
# Brasero de campaña.
br = V((-.52,-.30,0))
pieza(T(br+V((0,0,.33))), [(.001,-.045),(.060,-.040),(.105,-.005),(.122,.050),(.128,.052),(.114,-.010),(.070,-.055),(.001,-.062)], oscuro, 36, .004)
aro(T(br+V((0,0,.380))), .1290, .008, laton, .08, 40)
for k in range(3):
    a = 2*math.pi*k/3+.5
    tubo([br+V((math.cos(a)*.070,math.sin(a)*.070,.295)), br+V((math.cos(a)*.060,math.sin(a)*.060,.16)), br+V((math.cos(a)*.150,math.sin(a)*.150,0))], .0095, oscuro, n=24, seg=8)
for k in range(26):
    a, r = u_(0,6.28), u_(0,.090)
    bloque(T(br+V((math.cos(a)*r,math.sin(a)*r,.365+u_(-.01,.018))))@Matrix.Rotation(u_(0,6.28),4,V((u_(-1,1),u_(-1,1),u_(-1,1))).normalized()), (u_(.022,.040),)*3, ardiente(f'carbón{k}', (.03,.02,.016), (1,.22,.03), 3, 14, .08) if k < 4 else bpy.data.materials[f'carbón{k%4}'], .5, .5, k, 8)
for k in range(16):
    a, r = u_(0,6.28), u_(0,.075)
    p = br+V((math.cos(a)*r,math.sin(a)*r,.375))
    lo = u_(.08,.24)*(1-r*5)
    tubo([p, p+V((u_(-.02,.02),0,lo*.40)), p+V((u_(-.03,.02),0,lo*.75)), p+V((u_(-.05,.01),0,lo))], lambda v: .0170*math.sin(math.pi*min(1,.18+v*.82))**1.1+.0004, lengua, n=24, seg=8, rug=.6, sem=k+20)
pavesas = [q+V((random.gauss(-.03,.05),random.gauss(0,.04),abs(random.gauss(0,.13)))) for q in fuegos for _ in range(50)]+[br+V((random.gauss(0,.07),random.gauss(0,.06),.42+abs(random.gauss(0,.20)))) for _ in range(90)]
granos(pavesas, luminoso('pavesa', BRASA, 3), (.0014,.0042))

plato(alto=2.56, centro=1.16, res=(int(1700*esc),int(1190*esc)), cam_z=1.20, dist=5.6)
luz('AREA', (-1,-2.2,1.9), 150, (1,.86,.68), 1.2, (0,0,1.1))
for q in fuegos: luz('POINT', q+V((0,-.10,.02)), 2.2, BRASA, .05, grupo='f')
luz('POINT', br+V((0,-.04,.60)), 3.6, BRASA, .08, grupo='f')
luz('AREA', (1.4,.9,1.6), 24, BRASA, .9, (0,0,1.2), grupo='f')
luz('AREA', (-1.5,.9,1.6), 24, BRASA, .9, (0,0,1.2), grupo='f')
tomas(f'artillero{i}', spp, {'ojos': miradas, 'fuego': fuegos+[br+V((0,0,.46))], 'pie': [(0,.20,0)]})
