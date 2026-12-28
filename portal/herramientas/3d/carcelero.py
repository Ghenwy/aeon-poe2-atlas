"""Guardia eterno, de la Prisión abandonada. Un carcelero muerto que sigue de guardia: capucha de cuero con su hebilla, cara de cadáver, manos ensangrentadas con garras de un palmo y un sayo hecho jirones.
0: sale de la nada al lado de alguien, con la garra en alto y la onda del golpe en el suelo. 1: de ronda, agachado y con las garras por delante."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo
from arena import granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+641)
u_, V = random.uniform, Vector
t = Tropa((.46,.40,.31), (.070,.044,.030), cabeza=1.05, manos=1.26)
E, w = t.E, t.w
garra = lambda lado, a: {f'd{d}{k}.{lado}': (-a*[.35,.80,.60][k]*(.8+.1*d),0,(d-2.4)*[9,-9][lado=='right'] if k==0 else 0) for d in range(1,5) for k in range(3)}
def brazo_(lado, muneca, codo, dedos, dorso, cierra=34):
    t._dos_huesos('brazo.'+lado, 'codo.'+lado, 'muneca.'+lado, V(muneca), V(codo), V((0,1,0)))
    f, n = V(dedos).normalized(), -V(dorso).normalized()
    n = (n-f*n.dot(f)).normalized()
    t.orienta('muneca.'+lado, Matrix((n.cross(f), -n, -f)).transposed())
    posar(E, garra(lado, cierra))
if i == 0:
    E.J['raiz'].location.z -= .235
    posar(E, {'raiz': (0,0,-16), 'pelvis': (20,0,0), 'lum1': (8,-5,6), 'lum3': (8,-5,6), 'torax': (8,-7,10), 'cer1': (-14,0,3), 'craneo': (-22,6,8), 'mandibula': (13,0,0)})
    brazo_('right', (-.590,-.250,1.470), (-.9,.55,-.45), (.02,-.26,.96), (-.70,.52,.28), 24)
    brazo_('left', (.505,-.440,.905), (1,.45,.20), (.10,-.86,-.42), (.25,-.30,.92))
    t.pisa('left', .330, -.270, 26)
    t.pisa('right', -.330, .260, -40, 26)
else:
    E.J['raiz'].location.z -= .150
    posar(E, {'raiz': (0,0,16), 'pelvis': (18,0,0), 'lum1': (9,2,-3), 'lum3': (9,2,-3), 'torax': (10,4,-5), 'cer1': (-15,0,-2), 'craneo': (-22,-5,-16), 'mandibula': (5,0,0)})
    brazo_('left', (.330,-.430,.985), (1,.45,.05), (-.42,-.72,-.52), (.10,-.50,.85))
    brazo_('right', (-.360,-.400,1.075), (-1,.45,.10), (.12,-.84,-.50), (-.15,-.35,.90))
    t.pisa('right', -.265, -.265, -24)
    t.pisa('left', .280, .170, 38, 10)
pe = w('pelvis')
Rz, Rp, Rt, Rc = t.giro('raiz'), t.giro('pelvis'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rp@V((x,y,z))
LUZ = (.42,.12,1)

piel = cuero_vivo('piel', (.215,.192,.168), (.082,.066,.060), .52, 170)
manos = cuero_vivo('manos', (.170,.040,.032), (.060,.014,.012), .40, 150)
pies = cuero_vivo('pies', (.080,.062,.056), (.030,.023,.021), .50, 150)
una = metal('garras', (.110,.026,.022), (.022,.010,.010), .30, .54)
cuero = metal('cuero negro', (.034,.030,.031), (.011,.009,.010), .30, .42)
cuero2 = metal('cuero viejo', (.036,.024,.019), (.013,.010,.009), .40, .40)
capa_ = tela('capucha', (.018,.015,.016), (.006,.005,.006), 0)
jiron = tela('jirones', (.024,.020,.021), (.007,.006,.007), .78)
forro = tela('forro', (.040,.022,.018), (.012,.008,.007), .74)
venda_ = tela('venda', (.125,.088,.058), (.044,.029,.020), 0)
venda_r = tela('venda rota', (.125,.088,.058), (.044,.029,.020), .78)
hierro = metal('hierro', (.20,.19,.18), (.085,.045,.026), .40, .56)
plata = metal('hebilla', (.46,.44,.41), (.14,.11,.09), .28, .66)
oro = metal('oro sucio', (.360,.235,.085), (.115,.062,.026), .42, .52)
hondo = metal('hueco', (.006,.004,.006), (.003,.002,.003), .85, .3)
diente = mat.hueso('dientes', claro=(.52,.44,.30), oscuro=(.120,.075,.040))

# ---------- carne: cara, cuello, antebrazos y pies
c = Carne()
for lado, s in LADO.items():
    co, mu = w('codo.'+lado), w('muneca.'+lado)
    c.tramo(w('brazo.'+lado).lerp(co,.6), co, .036, .029, .10)
    c.tramo(co, mu, .034, .0205, .20)
c.tramo(K(0,.012,1.465), P(0,.020,1.380), .046, .054)
c.funde('cuerpo', piel, .0040, 6, 0, None, ((.026,.0036),))
c = Carne()
for lado, s in LADO.items():
    ro, to, pie = w('rodilla.'+lado), w('tobillo.'+lado), t.giro('tobillo.'+lado)
    c.tramo(ro.lerp(to,.55), to, .036, .027)
    c.tramo(to+pie@V((0,.018,-.020)), to+pie@V((s*.010,-.118,-.038)), .033, .021, 0, (1.2,1,.85), pie)
c.funde('pies', pies, .0038, 6, .0010, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'), ((.026,.0030),))
c = Carne()
for lado in LADO:
    c.mano(t, lado, 1.02)
    c.tramo(w('codo.'+lado).lerp(w('muneca.'+lado),.74), w('muneca.'+lado), .0235, .0220)
c.funde('manos', manos, .0034, 5, 0, None, ((.016,.0022),))
dentadura(t, diente, hondo)
cabeza = rostro(t, piel, .0012, .55)
def filos(q, ab, lo, r, m):
    """Una uña larga y curva, que sigue al dedo y se vuelve hacia la palma."""
    e = (q[-1]-q[-2]).normalized()
    a = q[-1]+e*.020
    tubo([a-e*.014, a+e*lo*.34+ab*lo*.05, a+e*lo*.70-ab*lo*.02, a+e*lo-ab*lo*.17], lambda f: r*(1-f)**.62+.0004, m, n=26, seg=10, plano=.66, normal=lambda p: ab)
for lado, s in LADO.items():
    ab = t.giro('muneca.'+lado)@V((0,-1,0))
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        filos(q, ab, (.078,.150,.165,.150,.122)[d], .0098, una)
    pie, to = t.giro('tobillo.'+lado), w('tobillo.'+lado)
    for k in range(5):
        x = s*(.040-.0175*k)
        a = to+pie@V((x,-.150+.007*abs(k-1),-.052))
        tubo([a+pie@V((0,.018,.004)), a+pie@V((0,-.014,.004)), a+pie@V((0,-.040,-.012))], lambda f, k=k: (.0090-.0010*k)*(1-f)**.6+.0004, una, n=16, seg=8)

# ---------- jubón de cuero con hombros, media manga rota y calzas
c = Carne()
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    c.bola(ho+Rt@V((s*.004,0,.006)), .066)
    c.tramo(ho, ho.lerp(co,.66), .060, .050)
    c.tramo(ho+Rt@V((0,.006,.006)), P(s*.056,.014,1.376), .062, .050)
    c.tramo(P(s*.106,.004,1.335), P(s*.080,0,1.110), .066, .058)
    c.tramo(P(s*.080,0,1.110), bajo(s*.088,0,.040), .058, .074)
    c.bola(P(s*.068,-.062,1.272), .052, (1.30,.70,1), Rt)
c.tramo(P(0,-.014,1.335), P(0,-.018,1.110), .094, .082, 0, (1.16,.86,1), Rt)
c.tramo(P(0,-.018,1.120), bajo(0,-.010,.030), .084, .100, 0, (1.2,.84,1), Rp)
jubon = c.funde('jubón', cuero, .0048, 5, 0, None, ((.034,.012),(.011,.0030)))
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rp@V((s*.008,0,.02)), ro, .088, .060, .05)
    c.tramo(ro, ro.lerp(to,.72), .060, .040, .10)
c.tramo(bajo(0,0,.08), bajo(0,0,-.05), .122, .120, 0, (1.14,.84,1), Rp)
c.funde('calzas', cuero2, .0052, 5, 0, None, ((.030,.010),(.010,.0026)))
E.quitar('.')
B = malla(jubon)
redondo_t = lambda p: (p-P(0,.006,1.25)-Rt@V((0,0,(Rt.transposed()@(p-P(0,.006,1.25))).z))).normalized()
def correa(puntos, ancho, m, alza=.006, n=34):
    q = [saca(B, p, alza) for p in curva(puntos, n)]
    for _ in range(8): q = [q[0]]+[(a+b*2+c_)/4 for a, b, c_ in zip(q, q[1:], q[2:])]+[q[-1]]
    return tubo([saca(B, p, alza) for p in q], ancho, m, n=n*3, seg=8, plano=.28, normal=redondo_t)
class Jirones:
    """Tiras de tela rota, todas en una malla. El material las deshilacha hacia la punta."""
    def __init__(j): j.vs, j.fs, j.uv = [], [], []
    def pon(j, p, cae, lo, an, fuera, desde=.10):
        d = cae.normalized()
        x = d.cross(fuera).normalized()
        n = x.cross(d).normalized()
        n = n if n.dot(fuera) > 0 else -n
        a, b, e, u0, nu, nv = u_(-1,1), u_(0,6.3), len(j.vs), u_(0,9), 6, 16
        for r in range(nv+1):
            v = r/nv
            o = p+d*lo*v+n*lo*(.075*math.sin(v*4.2+b)*v+.03*v)+x*lo*.16*a*v*v
            g = an*(1-.30*v**1.6)*(1+.10*math.sin(v*11+b))
            for k in range(nu+1):
                f = k/nu-.5
                j.vs.append(o+x*g*2*f+n*g*(.34*math.cos(f*5.2+b)-.20)*(.25+.75*v))
                j.uv.append((u0+f*an*2.6, desde+(1-desde)*v))
        j.fs += [(e+r*(nu+1)+k, e+r*(nu+1)+k+1, e+(r+1)*(nu+1)+k+1, e+(r+1)*(nu+1)+k) for r in range(nv) for k in range(nu)]
    def cierra(j, m):
        o = objeto('jirones', j.vs, j.fs, m)
        l = o.data.uv_layers.new(name='UVMap')
        for c_ in o.data.polygons:
            for li in c_.loop_indices: l.data[li].uv = j.uv[o.data.loops[li].vertex_index]
        o.modifiers.new('g', 'SOLIDIFY').thickness = .0026
negros, pardos, tiras = Jirones(), Jirones(), Jirones()

# ---------- capucha honda con su hebilla, y la esclavina que cae de ella
def capucha(b, u):
    """b va del borde a la nuca y u, de un lado a otro por encima. Arriba acaba en un pico caído hacia atrás."""
    th = D(-54+288*u)
    ci = math.sqrt(max(0,1-max(0,(b-.34)/.66)**2.4))
    arr = max(0,math.sin(th))
    q = V(((.096+.004*(1-b))*ci*math.cos(th), -.136+.276*b-.050*arr**2*(1-b), 1.540+(.121+.006*(1-b))*(.32+.68*ci)*math.sin(th)+.040*arr**5*(1-.4*b)-.082*arr**3*max(0,1-b/.34)**1.6))
    z = noise.noise(V((u*5,b*4,2+i)))
    pl = .0045*math.sin(b*21+3*math.sin(u*6))*math.sin(math.pi*min(1,b*3))
    return K(q.x*(1+.07*z)+pl*math.cos(th), q.y+.012*z, q.z+.010*noise.noise(V((u*9,b*3,6)))+pl*math.sin(th))
def lona(f, m, nu, nv, grueso, por=2.):
    vs, fs = [f(j/nv, k/nu) for j in range(nv+1) for k in range(nu+1)], []
    for j in range(nv):
        for k in range(nu): a = j*(nu+1)+k; fs.append((a, a+1, a+nu+2, a+nu+1))
    o = objeto('lona', vs, fs, m)
    l = o.data.uv_layers.new(name='UVMap')
    for c_ in o.data.polygons:
        for li in c_.loop_indices: n = o.data.loops[li].vertex_index; l.data[li].uv = ((n%(nu+1))/nu*por, .25)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    return o
lona(capucha, cuero, 120, 64, .007)
borde = [capucha(0, k/60) for k in range(61)]
tubo(borde, .0068, cuero2, n=170, seg=8, rug=.2)
for k in range(4,57,4):         # puntadas del borde
    a, b = capucha(.035, k/60), capucha(.075, (k+1)/60)
    n = (a-K(0,.0,1.545)).normalized()
    tubo([a+n*.002, a.lerp(b,.5)+n*.008, b+n*.002], .0022, oro, n=8, seg=5)
tapiz(lambda a, v: K((.094+.030*v)*math.cos(math.pi*a), .024+(.104+.046*v)*math.sin(math.pi*a), 1.600-.220*v), capa_, 40, 12, False)
o = bola((0,0,0), 1); o.matrix_world = T(K(0,.012,1.560))@Rc.to_4x4()@Matrix.Diagonal((.082,.098,.104,1)); o.data.materials.append(hondo); o.data.shade_smooth()   # el fondo, negro
h_ = capucha(.02, .5)
q = T(h_+Rc@V((0,-.010,-.010)))@Rc.to_4x4()@rot(-14,0,0)
for x in (-1,1): bloque(q@T((x*.0165,0,0)), (.0060,.0070,.0290), plata, .4, .05, x, 8)
for z in (-1,1): bloque(q@T((0,0,z*.0125)), (.0390,.0070,.0060), plata, .4, .05, z, 8)
tubo([q@V((0,-.004,-.011)), q@V((0,-.007,.004)), q@V((0,-.004,.016))], .0026, plata, n=12, seg=7)
tubo([capucha(.03,.5)+Rc@V((0,-.004,.004)), capucha(.22,.5)+Rc@V((0,0,.010)), capucha(.50,.5)+Rc@V((0,.002,.011)), capucha(.80,.5)+Rc@V((0,.012,.008))], .0140, cuero2, n=50, seg=8, plano=.30, normal=lambda p: (p-K(0,0,1.540)).normalized())
o = embozo(t, capa_, 5+i, (.076,.190), (1.462,1.320), 2.6)
for v in o.data.vertices: v.co = saca(B, v.co, .012)
for fila, (n, r, z, lo, an) in enumerate(((24,.196,1.338,.150,.034),(19,.140,1.392,.125,.034))):         # la esclavina, rota y en dos vueltas
    for k in range(n):
        a = math.tau*(k+u_(-.3,.3))/n
        p = saca(B, P(r*math.cos(a), .012+r*.88*math.sin(a), z-.070*max(0,-math.sin(a))**2), .016+.006*fila)
        f = redondo_t(p)
        negros.pon(p+f*.004, V((0,0,-1))+f*(.42+.3*fila), lo*u_(.7,1.35), an*u_(.8,1.25), f, .30)

# ---------- correajes, hombreras de cuero cosido y mangas rotas con lo que queda del galón
correa([P(-.130,.030,1.392), P(-.100,-.090,1.330), P(.010,-.150,1.215), P(.110,-.110,1.110), P(.140,.010,1.050)], .0165, cuero2, .010)
p = saca(B, P(.006,-.160,1.215), .022)
bloque(T(p)@Rt.to_4x4()@rot(0,-42,0), (.040,.010,.032), hierro, .3, .06)
for z in (1.175,1.120): correa([P(.135*math.cos(math.tau*j/16), .006+.115*math.sin(math.tau*j/16), z+.008*math.sin(j)) for j in range(17)], .0120, cuero2, .008)
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    brazo, ante = (co-ho).normalized(), (mu-co).normalized()
    alta = (Rt@V((s*.50,.05,.92))-brazo*.10).normalized()
    for k in range(2):
        d = (alta*(1-.55*k)+brazo*.55*k+Rt@V((s*.12,0,0))).normalized()
        r = .082
        q = T(ho+alta*(.030-.020*k)+brazo*(.002+.050*k))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.02,1.12,1,1))
        pieza(q, [(.001,r*.52),(r*.42,r*.48),(r*.80,r*.28),(r,-.004),(r*1.06,-.022),(r*.98,-.024),(r*.92,-.006),(r*.55,r*.26)], cuero2 if k else cuero, 40, .006, k+s)
        for g in range(-4,5): remache(q@V((r*math.sin(g*.38),-r*math.cos(g*.38),-.010)), .0042, hierro)
    M_ = base(brazo, V((0,-1,0)))
    q = ho.lerp(co,.60)
    aro(T(q)@M_.to_4x4(), .0585, .0070, oro, .12, 40)
    tubo([q+brazo*.020+M_@V((math.cos(a)*.0565,math.sin(a)*.0565,.010*(-1)**j)) for j, a in enumerate([math.tau*j/22 for j in range(23)])], .0028, oro, n=130, seg=6)
    for k in range(15):
        a = math.tau*k/15+u_(-.1,.1)
        n = M_@V((math.cos(a),math.sin(a),0))
        negros.pon(q+n*.052+brazo*.020, brazo*.7+V((0,0,-.8))+n*.35, u_(.090,.210), u_(.016,.028), n, .25)
    venda(co.lerp(mu,.02), co.lerp(mu,.70), .0405, .0300, venda_, 8, .0112, s)
    for k in range(3):
        n = base(ante, V((0,0,1)))@V((math.cos(k*2.1),math.sin(k*2.1),0))
        tiras.pon(co.lerp(mu,.30+.18*k)+n*.030, V((0,0,-1))+n*.3, u_(.070,.130), .0100, n, .30)

# ---------- el sayo: dos paños rotos, muchos jirones, cinto y el manojo de llaves
C_ = lambda a, z=0, r=1: bajo(.148*r*math.cos(a), .120*r*math.sin(a), .075+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .138, (1.08,.82,.9)), bola(bajo(0,0,-.10), .144, (1.08,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .092), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .070)]
aire = V((0,0,.55)) if i == 0 else V((0,0,0))
def cae_(g, k): return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))+V((.05*k*v,.14*k*v,.10*k*v**2))
alto_ = pe.z+.070
manto(lambda v: (.152+.22*v,(.152+.20*v)*.86,alto_-(.66,.70)[i]*v,.05*v), jiron, nu=120, nv=84, abre=lambda v: 46+14*v, sem=3+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=30, defo=cae_(0,(1.6,.4)[i]))
manto(lambda v: (.150+.10*v,(.150+.10*v)*.86,alto_-.56*v,0), forro, nu=60, nv=64, abre=lambda v: 146-4*v, sem=8+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=30, defo=cae_(math.pi,.3))
quita(cu)
for k in range(46):
    a = math.tau*(k+u_(-.3,.3))/46
    p = C_(a, -.006, 1.08+.05*(k%2))
    n = redondo(p)
    (negros if k%3 else pardos).pon(p, V((0,0,-1))+n*u_(.12,.50)+aire*u_(.0,1.0)*.55+Rz@V((0,1,0))*(.45,.12)[i], u_(.34,.66), u_(.030,.054), n, .05)
tubo([C_(math.tau*j/18, .006*math.sin(j*1.3), 1.10) for j in range(19)], .0230, cuero2, n=120, seg=8, plano=.34, normal=redondo, rug=.08)
q = T(C_(-1.62,.0,1.20))@Rz.to_4x4()
bloque(q, (.058,.014,.050), hierro, .3, .06, 2, 14)
bloque(q@T((0,-.006,0)), (.036,.012,.028), cuero2, .3, .04, 3, 10)
aza = C_(-.62,-.020,1.50)
aro(T(aza+V((0,0,-.050)))@rot(82,0,24), .0420, .0036, hierro, .18, 40)
for k, (g, lo) in enumerate(((-.5,.110),(-.15,.135),(.2,.120),(.55,.095))):
    a = aza+V((.026*math.sin(g*2),-.012,-.088))
    d = V((math.sin(g)*.6,-.05,-1)).normalized()
    x = d.cross(V((0,1,0))).normalized()
    tubo([a, a+d*lo], .0042, hierro, n=8, seg=8)
    aro(T(a-d*.004)@base(V((0,1,0)),d).to_4x4(), .0135, .0030, hierro, .30, 24)
    for j in (0,1): bloque(T(a+d*(lo-.010-.020*j)+x*.010)@base(d,V((0,1,0))).to_4x4(), (.020,.0050,.0080), hierro, .3, .04, j, 6)

# ---------- rodillas deshilachadas y vendas en las espinillas
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    M_ = base(d, V((0,-1,0)))
    for f, r in ((-.02,.0700),(.10,.0680)): aro(T(ro+d*f)@M_.to_4x4(), r, .0075, cuero2, .12, 36)
    for k in range(17):
        a = math.tau*k/17+u_(-.1,.1)
        n = M_@V((math.cos(a),math.sin(a),0))
        negros.pon(ro+d*.090+n*.063, d+n*.42, u_(.080,.170), u_(.016,.026), n, .28)
    venda(ro.lerp(to,.36), ro.lerp(to,.62), .0510, .0440, venda_, 4, .0125, s)
    venda(ro.lerp(to,.70), ro.lerp(to,.98), .0410, .0330, cuero2, 5, .0115, s+2)
    aro(T(ro.lerp(to,.66))@M_.to_4x4(), .0455, .0046, oro, .14, 34)

negros.cierra(jiron); pardos.cierra(forro); tiras.cierra(venda_r)

# ---------- de dónde sale: humo que se le pega a la espalda y, en el golpe, la onda del suelo
halo = luminoso('espectro', LUZ, 1.5)
humo = luminoso('humo', (.30,.10,.85), .75)
ojos = mira(t, LUZ, 6, (.085,.055,.052))
def voluta(p, d, lo, r, giro, sem, m):
    x = d.orthogonal().normalized()
    y = d.cross(x)
    q = []
    for j in range(16):
        f = j/15
        a = sem+giro*f
        q.append(p+d*lo*f+(x*math.cos(a)+y*math.sin(a))*(.012+.055*f)*(1+.3*math.sin(f*9+sem)))
    tubo(q, lambda f: r*math.sin(math.pi*min(1,f*.94+.05))**.8*(1-.45*f)+.0002, m, n=70, seg=6, plano=.45, rug=.5, sem=sem)
espalda = Rz@V((0,1,0))
for k in range((40,16)[i]):
    a = u_(0,math.tau)
    z = u_(.0,.42)
    p = P(.120*math.cos(a), .060+.085*abs(math.sin(a)), 1.02+z*.85)
    voluta(p, (espalda*u_(.5,1.1)+V((u_(-.5,.5),0,u_(.1,.9)))).normalized(), u_(.14,(.42,.24)[i]), u_(.0030,.0085), u_(2,6)*random.choice((-1,1)), k*1.7, humo if k%7 else halo)
granos([P(random.gauss(0,.17), .13+abs(random.gauss(0,.20)), 1.18+random.gauss(0,.22)) for _ in range((900,360)[i])], halo, (.0010,.0034))
if i == 0:
    centro = V((.060,-.080,.006))
    for r, g in ((.560,.0050),(.500,.0026),(.440,.0016)):
        tubo([centro+V((r*math.cos(a)*(1+.03*math.sin(a*7+r*9)), r*.92*math.sin(a)*(1+.03*math.sin(a*5)), .004+.010*abs(math.sin(a*11+r*20)))) for a in [math.tau*j/70 for j in range(71)]], lambda f, g=g: g*(.45+.55*abs(math.sin(f*31))), halo, n=420, seg=6, rug=.5, sem=r*9)
    l_ = []
    for _ in range(3200):
        a, r = u_(0,math.tau), .530+random.gauss(0,.034)
        l_.append(centro+V((r*math.cos(a), r*.92*math.sin(a), abs(random.gauss(0,.030)))))
    granos(l_, halo, (.0010,.0036))
    for k in range(30):         # esquirlas que saltan con la onda
        a = math.tau*k/30+u_(-.1,.1)
        d = V((math.cos(a),.92*math.sin(a),0))
        p = centro+d*.52
        tubo([p, p+d*u_(.03,.07)+V((0,0,u_(.03,.10)))], lambda f: .0040*(1-f)+.0003, halo, n=6, seg=5)
    luz('POINT', centro+V((0,-.30,.12)), 2.6, LUZ, .10, grupo='f')
    luz('POINT', centro+V((-.35,-.10,.10)), 1.2, LUZ, .10, grupo='f')
    foco = centro+V((0,-.40,.05))
else: foco = K(0,-.13,1.53)

plato(alto=2.06, centro=(.87,.88)[i], res=(int((1400,1140)[i]*esc),int(1200*esc)), cam_z=1.08, dist=5.4)
luz('AREA', (-1.1,-2.2,2.0), 150, (1,.88,.74), 1.0, (0,0,1.0))
luz('AREA', (1.1,-2.0,.7), 34, (.92,.90,.88), 1.0, (0,0,.8))
luz('POINT', K(.02,-.30,1.50), .50, LUZ, .06, grupo='f')
luz('AREA', (1.5,.5,1.7), 24, LUZ, .8, (0,0,1.0), grupo='f')
luz('AREA', (-1.2,.8,1.7), 46, LUZ, .8, (0,0,1.0), grupo='f')
tomas(f'carcelero{i}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
