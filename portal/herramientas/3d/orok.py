"""Asesino orok: un caníbal con el cuerpo pintado de barro blanco, colmillos en la frente, cráneos al cinto y dos dagas de hueso.
0: a la carrera. 1: agazapado, a punto de saltar."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import pelaje

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+331)
u_, V = random.uniform, Vector
t = Tropa((.46,.38,.27), (.060,.032,.020), cabeza=1.07, manos=1.2)
E, w = t.E, t.w
for lado, s in LADO.items(): E.J['brazo.'+lado].location.x += s*.012
if i == 0:
    E.J['raiz'].location.z -= .130
    posar(E, {'raiz': (0,0,16), 'pelvis': (14,0,0), 'lum1': (8,2,-4), 'lum3': (8,2,-4), 'torax': (8,4,-12), 'cer1': (-10,-2,2), 'craneo': (-22,-4,0), 'mandibula': (14,0,0)})
    t.pisa('left', .150, -.430, 10)
    t.pisa('right', -.150, .520, -14, 58)
    pu = {'right': (V((-.430,-.420,1.300)), V((-.30,-.62,.72))), 'left': (V((.520,.020,1.010)), V((.62,-.60,-.42)))}
    codos = {'right': V((-1,.10,-.55)), 'left': V((.75,.75,-.10))}
else:
    E.J['raiz'].location.z -= .270
    posar(E, {'raiz': (0,0,-10), 'pelvis': (16,0,0), 'lum1': (9,0,2), 'lum3': (9,0,2), 'torax': (9,-3,6), 'cer1': (-10,0,0), 'craneo': (-26,5,8), 'mandibula': (16,0,0)})
    t.pisa('left', .400, -.170, 44)
    t.pisa('right', -.380, .020, -52, 22)
    pu = {'right': (V((-.400,-.480,1.110)), V((-.12,-.52,.84))), 'left': (V((.400,-.390,.780)), V((.50,-.80,.16)))}
    codos = {'right': V((-1,.10,-.35)), 'left': V((1,.35,-.25))}
for lado, (p, e) in pu.items(): t.agarra(lado, p, e.normalized(), codos[lado], 74)
pe = w('pelvis')
Rz, Rp, Rt, Rc = t.giro('raiz'), t.giro('pelvis'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rp@V((x,y,z))
LUZ = (.36,.13,1)

piel = piel_pintada('piel', (.120,.060,.035), (.045,.021,.013), (.560,.520,.430), (.270,.225,.165), .46)
hueso_ = mat.hueso('hueso', claro=(.62,.53,.38), oscuro=(.17,.10,.05))
colmillo_ = mat.hueso('colmillo', claro=(.60,.45,.22), oscuro=(.16,.075,.030))
sangre = metal('sangre seca', (.075,.006,.004), (.028,.003,.002), .34, .60)
sangre.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0
cuero = metal('cuero', (.095,.050,.028), (.028,.015,.009), .60, .48)
soga = metal('soga', (.30,.225,.125), (.095,.065,.036), .9, .5)
hondo = metal('garganta', (.012,.003,.003), (.005,.001,.001), .6, .3)
paja = pelaje('paja', (0,(.050,.034,.016)), (.35,(.135,.095,.042)), (.70,(.300,.225,.105)), (1,(.470,.370,.190)))
pelo_ = pelaje('pelo', (0,(.004,.003,.003)), (.5,(.012,.008,.007)), (1,(.040,.024,.018)))
pluma = pelaje('pluma', (0,(.004,.003,.004)), (.35,(.014,.009,.012)), (.62,(.120,.012,.010)), (.85,(.330,.040,.018)), (1,(.520,.430,.300)))
caña = metal('cañón', (.30,.26,.18), (.12,.10,.07), .5, .1)
trapo = tela('trapo', (.085,.045,.025), (.026,.014,.009), .60)

# ---------- cuerpo pintado
c = atleta(t)
cuerpo = c.funde('cuerpo', piel, .0034, 8, .0022, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'), ((.034,.0016),))
To, tr = E.J['torax'].matrix_world.inverted(), E.P['torax'][0]
clava = lambda x, a, b: max(0, min(1, (x-a)/(b-a)))
def ejes_(q):
    """El miembro más cercano: nombre, cuánto lleva recorrido y a qué distancia."""
    mejor = (9, None, 0, 0)
    for lado in LADO:
        for n, a, b, r in (('brazo','brazo','codo',.070),('ante','codo','muneca',.060),('muslo','cadera','rodilla',.105),('pierna','rodilla','tobillo',.070)):
            A, B_ = ANCLA[a+'.'+lado], ANCLA[b+'.'+lado]
            f = (q-A).dot(B_-A)/(B_-A).length_squared
            d = (q-A.lerp(B_,max(0,min(1,f)))).length/r
            if d < mejor[0]: mejor = (d, n, f, lado)
    return mejor
ANCLA = {n+'.'+l: w(n+'.'+l) for n in ('brazo','codo','muneca','cadera','rodilla','tobillo') for l in LADO}
def pintura(q):
    d, n, f, lado = ejes_(q)
    r = To@q+tr
    if d > 1.02 or n == 'muslo' and f < .06:
        # El tronco: costillas negras sobre barro blanco, y el espinazo y el esternón limpios.
        x = abs(r.x)
        if r.z > 1.085:
            onda = (r.z+.42*x-.9*max(0,x-.09)-(.10*x if r.y > 0 else 0))/.0400
            raya = abs(onda-math.floor(onda)-.5)*2
            return 1 if x < .020 or raya > .44 or r.z > 1.375 else .05
        return 1 if abs(((r.z*26+x*9)%1)-.5) > .16 else .1
    if n == 'brazo': return 0 if any(abs(f-k) < .030 for k in (.46,.58,.70)) else 1
    if n == 'ante': return clava(.60-f, -.02, .02) if abs(f-.30) > .035 else 0
    if n == 'muslo': return 0 if abs(((f*7)%1)-.5) < .17 else clava(.90-f, -.02, .02)
    return 0
pinta(cuerpo, pintura)
dentadura(t, hueso_, hondo)
cabeza = rostro(t, piel, .0030, .85)
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
def calavera(q):
    """Una calavera: blanca, con las cuencas, la nariz y los dientes en negro."""
    r = Mi@q+rep
    x = abs(r.x)
    if r.y > .030: return 1 if r.z > 1.47 else .1
    if ((x-.0305)/.0215)**2+((r.z-1.5345)/.0185)**2 < 1: return 0
    if x < .0125-.30*(r.z-1.500) and 1.498 < r.z < 1.524: return 0
    if x < .040 and abs(r.z-1.4755) < .0135: return 0 if abs((x/.0088)%1-.5) > .30 or abs(r.z-1.4755) < .0022 else 1
    if .036 < x-.25*(1.50-r.z) and 1.468 < r.z < 1.507: return 0
    return 1 if r.z > 1.443 else .1
pinta(cabeza, calavera)
# Un cráneo pequeño, sacado del esqueleto, para los trofeos del cinto.
me = bpy.data.meshes.new('trofeo')
bm = huesos(E, 'frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|upper .*tooth')
bm.transform(E.J['craneo'].matrix_world.inverted())
bm.to_mesh(me); bm.free()
me.materials.append(hueso_); me.shade_smooth()
def trofeo(p, r3, esc_):
    o = bpy.data.objects.new('trofeo', me)
    sc().collection.objects.link(o)
    o.matrix_world = T(p)@r3.to_4x4()@Matrix.Scale(esc_, 4)@T((0,.02,-.06))
E.quitar('.')
B = malla(cuerpo)
fuera_ = lambda p, alza: saca(B, p, alza)

# ---------- cabeza: melena corta, cinta con colmillos y cresta de plumas
def casco(a, v):
    """Cuero cabelludo, de oreja a oreja por detrás: v baja desde la coronilla. Por delante va rapado."""
    g = math.tau*(.27+.46*a)
    b = D(14+100*v)
    return K(.079*math.sin(b)*math.sin(g), -.006-.100*math.sin(b)*math.cos(g), 1.556+.093*math.cos(b))
centro = K(0,0,1.545)
tapiz(casco, pelo_, 60, 14, False)
pelambre(casco, lambda p: (p-centro).normalized(), 2200, lambda a, v: .060+.150*v, pelo_, .45, .40, lambda a, v: .35, .0020)
cinta = [K(.0865*math.sin(a), -.012-.1015*math.cos(a), 1.583+.012*math.cos(a)) for a in [math.tau*j/28 for j in range(29)]]
tubo(cinta, .0165, cuero, n=130, seg=9, plano=.38, normal=lambda p: (p-centro).normalized(), rug=.2)
for k in range(15):
    a = (k-7)*.30
    p = K(.0930*math.sin(a), -.012-.1090*math.cos(a), 1.583+.012*math.cos(a))
    remache(p, .0066, hueso_ if k%2 else colmillo_)
for a, l_, ab in ((.34,.120,.35),(-.34,.120,-.35),(.86,.200,.75),(-.86,.200,-.75)):
    p = K(.0860*math.sin(a), -.012-.1000*math.cos(a), 1.590)
    d = Rc@V((math.sin(ab)*1.1, -.42*math.cos(a), 1)).normalized()
    o_ = Rc@V((math.sin(ab), .10, .30))
    tubo([p, p+d*l_*.38+o_*l_*.20, p+d*l_*.78+o_*l_*.18, p+d*l_*1.10-o_*l_*.08], lambda f, l_=l_: (.0085+l_*.055)*(1-f)**.62+.0006, colmillo_, n=30, seg=12, rug=.06, sem=a)
plumas = Plumas()
for k in range(17):
    g = (k-8)*.135
    p = K(.040*math.sin(g*1.2), .045, 1.632-.020*abs(g))
    plumas.pon(p, Rc@V((math.sin(g)*1.15,.55,math.cos(g)*.95)), Rc@V((u_(-.2,.2),-1,.3)), (.250-.050*abs(g))*u_(.85,1.1), .0260, .22, 46, (lambda f: .16+.30*f+(.42 if f > .86 else 0)) if k%2 else (lambda f: .55+.30*f))
tubo([K(-.034,-.104,1.4985), K(0,-.1120,1.5000), K(.034,-.104,1.4985)], lambda f: .0040+.0022*abs(2*f-1)**3, hueso_, n=24, seg=8)
for s in (-1,1):
    p = K(s*.082,.004,1.500)
    for k in range(3): aro(T(p-V((0,0,.014*k)))@base(Rc@V((0,1,.1)), V((0,0,1))).to_4x4(), .0110-.001*k, .0022, hueso_, .30, 20)

# ---------- collar de vértebras, dientes y cuerda
def cuello(a, v):
    r, de = .076+.125*v, max(0,-math.sin(a))
    return fuera_(P(r*1.16*math.cos(a), .014+r*(.86+.10*de)*math.sin(a), 1.428-.050*v-.050*v*v-.105*de*v**1.25), .007)
for v in (.10,.52): cuerda([cuello(math.tau*j/36, v) for j in range(37)], .0068, soga, 70, 2, 26)
for k in range(24):
    a = math.tau*(k+.5)/24
    p, q = cuello(a, .14), cuello(a, .30)
    bloque(T(p+(p-P(0,.012,1.36)).normalized()*.004)@base((q-p).normalized(), (p-P(0,.012,1.36)).normalized()).to_4x4(), (.0170,.0150,.0140), hueso_, .5, .25, k, 7)
for k in range(26):
    a = math.tau*(k+.5)/26
    p, q = cuello(a, .54), cuello(a, .54+(.36 if k%2 else .24))
    e = (p-P(0,.012,1.34)).normalized()
    tubo([p+e*.004, p.lerp(q,.55)+e*.013, q+e*.006], lambda f, k=k: (.0085 if k%2 else .0062)*(1-f)**.62+.0004, colmillo_ if k%3 else hueso_, n=14, seg=9)

# ---------- brazos y piernas: ataduras con plumas y huesos
for lado, s in LADO.items():
    ho, co, mu, ro, to = (w(n+'.'+lado) for n in ('brazo','codo','muneca','rodilla','tobillo'))
    e, d, h = (co-ho).normalized(), (mu-co).normalized(), (to-ro).normalized()
    venda(ho.lerp(co,.30), ho.lerp(co,.41), .062, .060, soga, 4, .0070, s)
    for k in range(7):
        g = k*.9+.2
        n = base(e,V((0,-1,0)))@V((math.sin(g),math.cos(g),0))
        plumas.pon(ho.lerp(co,.40)+n*.058, e+n*.30, n, .115*u_(.85,1.15), .0165, .10, 24, lambda f: .25+.45*f)
    venda(co.lerp(mu,.56), co.lerp(mu,.92), .044, .034, cuero, 7, .0105, s)
    venda(ro.lerp(to,.10), ro.lerp(to,.17), .066, .064, soga, 3, .0066, s)
    pajas, tonos_ = [], []
    for k in range(150):
        g = u_(0,math.tau)
        n = base(h,V((0,-1,0)))@V((math.sin(g),math.cos(g),0))
        p, lo = ro.lerp(to,.16)+n*.060, u_(.11,.22)
        cae = (h*.55+V((0,0,-.45))).normalized()
        pajas.append([p, p+cae*lo*.5+n*.022, p+cae*lo+n*u_(.0,.030)])
        tonos_.append(u_(.1,.95))
    haz(pajas, lambda f: .0030*(1-.6*f), paja, 6, 4, tonos_)
    venda(ro.lerp(to,.86), ro.lerp(to,.96), .043, .041, soga, 4, .0064, s)

# ---------- faldellín de paja, taparrabos y cráneos al cinto
C_ = lambda a, z=0, r=1: bajo(.164*r*math.cos(a), .136*r*math.sin(a), .078+z)
redondo = lambda p: (Rp@V((lambda q: (q.x,q.y,0))(Rp.inverted()@(p-pe)))).normalized()
cu = [bola(pe, .150, (1.08,.84,.9)), bola(bajo(0,0,-.12), .156, (1.10,.86,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .100), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .058)]
def gira(g): return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
for g in (0, math.pi):
    manto(lambda v: (.176+.12*v,(.176+.12*v)*.90,pe.z+.058-.44*v,.03*v if g == 0 else -.03*v), trapo, nu=40, nv=60, abre=lambda v: 148-4*v, sem=3+g, cuerpos=cu, fijos=lambda u, v: 1 if v < .06 else 0, cuadros=36, defo=gira(g))
quita(cu)
pajas, tonos_ = [], []
muslos = [(w('cadera.'+l), w('rodilla.'+l)) for l in LADO]
def aparta(p, r):
    """Fuera de los muslos, que si no la paja los atraviesa."""
    for a, b in muslos:
        f = max(0, min(1, (p-a).dot(b-a)/(b-a).length_squared))
        q = a.lerp(b, f)
        d = p-q
        if d.length < r: p = q+d.normalized()*r
    return p
for k in range(1500):
    a = u_(0, math.tau)
    p = C_(a, u_(-.020,.008), 1.05)
    n, lo = redondo(p), u_(.20,.34)*(.80 if math.sin(a) < -.88 else 1)
    q = [p]
    for f in (.34,.68,1.): q.append(aparta(p+V((0,0,-lo*f))+n*(.030+.055*f+u_(-.008,.014)), .112-.012*f))
    pajas.append(q)
    tonos_.append(u_(0,1)**1.3)
haz(pajas, lambda f: .0034*(1-.65*f), paja, 9, 4, tonos_)
tubo([C_(math.tau*j/18, .004*math.sin(j*1.3), 1.05) for j in range(19)], .0300, cuero, n=120, seg=10, plano=.32, normal=redondo, rug=.12)
for z in (-.020,.020): cuerda([C_(math.tau*j/24, z+.003*math.sin(j*1.7), 1.115) for j in range(25)], .0070, soga, 70, 2, 24)
for a, z, r, e_ in (((-2.22,-.185,1.80,.46),(-.90,-.190,1.80,.50),(-.28,-.165,1.76,.40),(-2.90,-.160,1.76,.40)), ((-1.98,-.190,1.86,.46),(-1.12,-.200,1.90,.50),(.10,-.150,1.72,.42),(-3.24,-.150,1.72,.42)))[i]:
    p = C_(a, z, r)
    n = redondo(p)
    x = V((0,0,1)).cross(-n).normalized()
    cuerda([C_(a, -.012, 1.14), C_(a, -.050, 1.42), p+V((0,0,.085))-n*.020, p+V((0,0,.040))], .0042, soga, 14, 2, 5)
    trofeo(p, Matrix((-x, -n, V((0,0,1)))).transposed()@rot(u_(-10,12),u_(-8,8),u_(-14,14)).to_3x3(), e_)

# ---------- dagas: hoja de hueso tallada, con el filo manchado y el mango forrado
def daga(p, e, l_):
    e = e.normalized()
    M = T(p)@base(e, V((0,-1,0))).to_4x4()
    pieza(M, [(.001,-.088),(.014,-.084),(.019,-.072),(.014,-.060),(.0125,0),(.0145,.052),(.020,.060),(.019,.072),(.012,.080)], hueso_, 24, .003, l_)
    venda(M@V((0,0,-.055)), M@V((0,0,.052)), .0145, .0150, cuero, 8, .0078, 1)
    hoja = [(.016,.072),(.026,.110),(.030,.160),(.027,.215),(.031,.262),(.024,.310),(.012,.352),(-.004,.385),(-.014,.330),(-.019,.260),(-.020,.180),(-.018,.110),(-.014,.072)]
    filo([(x*1.12,.070+(z-.072)*l_) for x, z in hoja], .0085, hueso_, M, .42)
    corta = [(x*1.14,.070+(z-.072)*l_) for x, z in hoja[2:8]]
    filo(corta+[(x-.013,z-.006) for x, z in corta[::-1]], .0092, sangre, M, .30)
    for k in range(3): bloque(M@T((-.002,0,.105+.040*k)), (.026,.0185,.0050), cuero, .4, .1, k, 6)
    for k in range(4):
        a = k*1.6
        n = M.to_3x3()@V((math.sin(a),math.cos(a),0))
        plumas.pon(M@V((.010*math.sin(a),.010*math.cos(a),-.080)), -e+n*.35+V((0,0,-.35)), n, .095*u_(.9,1.1), .0140, .12, 22, lambda f: .30+.45*f)
    return M@V((0,0,.24*l_))
centros = [daga(t.palma(l), pu[l][1], 1.18) for l in LADO]
plumas.cierra(pluma, caña)
ojos = mira(t, LUZ, 5)

plato(alto=2.36, centro=1.04, res=(int(1240*esc),int(1280*esc)), cam_z=1.16, dist=5.4)
luz('AREA', (-1.2,-2.1,1.9), 150, (1,.87,.70), 1.0, (0,0,1.0))
luz('AREA', (1.0,-2.2,.8), 26, (1,.86,.72), 1.0, (0,0,.7))
luz('POINT', K(0,-.26,1.52), .55, LUZ, .06, grupo='f')
luz('AREA', (1.3,-.2,1.5), 22, LUZ, .8, (0,0,1.0), grupo='f')
luz('AREA', (-1.2,.8,1.7), 44, LUZ, .8, (0,0,1.1), grupo='f')
tomas(f'orok{i}', spp, {'ojos': ojos, 'fuego': [K(0,-.10,1.52)], 'pie': [(0,0,0)]})
