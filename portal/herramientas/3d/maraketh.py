"""Tirador maraketh, de El sueño de Asala. Es una arquera: tocado alto de paja con velo, cota de monedas, un colmillo en cada hombro, faldón bordado hasta los pies y un arco de puntas en voluta.
0: tensa el arco, tumbado como lo llevan los jinetes, y el viento se enrosca en la flecha. 1: ya ha tirado. Saca otra del carcaj y a su lado quedan los torbellinos."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from arena import arenisca, granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+907)
u_, V = random.uniform, Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.04, manos=1.10)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x -= s*.002
    E.J['cadera.'+lado].location.x += s*.008
P, K = t.pecho, t.cara
if i == 0:
    E.J['raiz'].location.z -= .066
    posar(E, {'raiz': (0,0,4), 'pelvis': (-2,-3,0), 'lum1': (-2,3,3), 'lum3': (-2,3,3), 'torax': (-1,4,6), 'cer1': (1,-2,-14), 'craneo': (2,-4,-30)})
    t.pisa('right', -.320, -.200, -50)
    t.pisa('left', .290, .150, 26)
    mano_, puño = V((.088,-.172,1.392)), V((-.585,-.365,1.478))
    D_, U_ = (puño-mano_).normalized(), V((.50,-.10,.86))
    cA, cT_ = V((-.25,.55,-1)), V((1,.40,.22))
else:
    E.J['raiz'].location.z -= .044
    posar(E, {'raiz': (0,0,-10), 'pelvis': (0,2,0), 'lum1': (0,-2,-3), 'lum3': (0,-2,-3), 'torax': (-2,-3,-5), 'cer1': (3,0,-4), 'craneo': (4,2,-8)})
    t.pisa('right', -.250, -.245, -30)
    t.pisa('left', .230, .125, 34)
    puño, D_, U_ = V((-.500,-.330,1.070)), V((-.82,-.52,-.16)).normalized(), V((-.36,-.08,1))
    cA, cT_ = V((-.60,.55,-1)), V((.95,.75,-.25))
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
boca, culo = bajo(.205,.120,.150), bajo(.325,.225,-.235)
saca_ = (boca-culo).normalized()        # por aquí sale la flecha del carcaj
if i == 1: mano_ = boca+saca_*.150
U_ = (U_-D_*D_.dot(U_)).normalized()
t.agarra('right', puño, U_, cA, 62)
t.agarra('left', mano_, U_ if i == 0 else saca_, cT_, 64)
LUZ = (.42,.12,1)

def escama(nombre, c, c2, escala):
    """Cuero cubierto de escamas menudas."""
    m = metal(nombre, c, c2, .44, .46)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    tc, vo = mat.N(n, 'ShaderNodeTexCoord'), mat.N(n, 'ShaderNodeTexVoronoi', inp={'Scale': escala, 'Randomness': .30})
    l.new(tc.outputs['Object'], vo.inputs['Vector'])
    bp = mat.N(n, 'ShaderNodeBump', inp={'Strength': .9, 'Distance': .003})
    bp.invert = True
    l.new(vo.outputs['Distance'], bp.inputs['Height']); l.new(b.inputs['Normal'].links[0].from_socket, bp.inputs['Normal']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
piel = cuero_vivo('piel', (.205,.108,.062), (.098,.048,.028), .44, 210)
for n in piel.node_tree.nodes:
    if n.type == 'BUMP': n.inputs['Strength'].default_value *= .42
cota = escama('cota', (.250,.155,.100), (.082,.046,.030), 105)
moneda = metal('monedas', (.560,.380,.255), (.230,.130,.080), .30, .60)
oro = metal('oro', (.620,.440,.170), (.230,.130,.048), .30, .62)
bordado = metal('bordado', (.500,.370,.165), (.300,.210,.092), .52, .50)
azul = tela('velo', (.010,.098,.108), (.004,.036,.044), 0)
faldon = tela('faldón', (.010,.092,.100), (.004,.034,.040), .30)
bombacho = tela('bombachos', (.012,.074,.082), (.004,.026,.032), 0)
granate = tela('fajín', (.135,.022,.018), (.044,.009,.008), 0)
paja = metal('paja', (.560,.420,.190), (.300,.200,.080), .84, .42)
cuero = metal('cuero', (.092,.050,.030), (.028,.015,.010), .56, .47)
jade = metal('turquesa', (.05,.30,.27), (.022,.215,.200), -.16, .06)
marfil = mat.hueso('colmillo', claro=(.62,.52,.37), oscuro=(.150,.085,.045))
madera = metal('madera', (.115,.066,.040), (.040,.022,.014), .62, .40)
crin = pelaje('borlas', (0,(.260,.190,.080)), (.5,(.480,.370,.180)), (1,(.720,.600,.360)))
ceja_ = pelaje('cejas', (0,(.005,.004,.004)), (1,(.040,.026,.020)))
pluma = pelaje('emplumado', (0,(.080,.074,.066)), (.5,(.330,.310,.270)), (1,(.780,.750,.680)))


def monedas(lista, m, seg=16):
    """Discos con su reborde, todos en una malla. lista: (punto, hacia dónde mira, radio)."""
    vs, fs = [], []
    corte = ((.001,.30),(.30,.28),(.42,.10),(.62,.10),(.78,.36),(.95,.26),(1.,-.15))
    for p, n, r in lista:
        q, e = base(n, V((0,0,1)) if abs(n.normalized().z) < .9 else V((0,1,0))), len(vs)
        vs += [p+q@V((a*r*math.cos(math.tau*k/seg), a*r*math.sin(math.tau*k/seg), z*r*.60)) for a, z in corte for k in range(seg)]
        fs += [(e+j*seg+k, e+j*seg+(k+1)%seg, e+(j+1)*seg+(k+1)%seg, e+(j+1)*seg+k) for j in range(len(corte)-1) for k in range(seg)]
    return objeto('monedas', vs, fs, m)


def pliega(puntos, ancho, m, fuera, n=5, sem=0, plano=.62):
    """Una vuelta de tela con sus pliegues: tiras finas, una junto a otra, que suben y bajan."""
    N_ = 64
    o = curva(puntos, N_)
    for k in range(n):
        f, q = (k+.5)/n-.5, []
        for j, p in enumerate(o):
            d = (o[min(j+1,N_-1)]-o[max(j-1,0)]).normalized()
            h = fuera(p)
            x, g = d.cross(h).normalized(), math.tau*j/(N_-1)
            q.append(p+x*ancho*(f+.18*math.sin(g*2+k*1.7+sem)/n)+h*ancho*(.12*math.cos(f*math.pi)+.05*math.sin(g*3+k*2.1+sem)))
        tubo(q, lambda v, k=k: ancho/n*(.86+.17*math.sin(v*math.tau*2+k+sem)), m, n=120, seg=8, plano=plano, normal=fuera, rug=.20, sem=sem+k*1.3)


def borda(o, nu, nv, trazos, r, m, alza=.0060):
    """Cose un dibujo en una tela ya caída. Cada trazo es una lista de puntos (u, v) de la tela."""
    vs, eje_ = o.data.vertices, V((pe.x,pe.y,0))
    lado_ = 1 if sum(vs[k].normal.dot((vs[k].co-eje_)*V((1,1,0))) for k in range(0, len(vs), 37)) > 0 else -1
    def en(u, v):
        x, y = min(max(u,0),1)*nu, min(max(v,0),1)*nv
        a, b = min(int(x),nu-1), min(int(y),nv-1)
        f, g = x-a, y-b
        q = [(vs[(b+j)*(nu+1)+a+k], (f if k else 1-f)*(g if j else 1-g)) for j in (0,1) for k in (0,1)]
        n = sum((z.normal*p for z, p in q), V())*lado_
        return sum((z.co*p for z, p in q), V())+n.normalized()*alza, n.normalized()
    for trazo in trazos:
        l = []
        for (u0,v0), (u1,v1) in zip(trazo, trazo[1:]):
            n = max(2, int(max(abs(u1-u0)*nu, abs(v1-v0)*nv)/1.5))
            l += [en(u0+(u1-u0)*k/n, v0+(v1-v0)*k/n) for k in range(n)]
        l.append(en(*trazo[-1]))
        tubo([p for p, _ in l], r, m, n=max(12, len(l)*2), seg=6, plano=.34, normal=lambda p, l=l: min(l, key=lambda q: (q[0]-p).length_squared)[1])


# ---------- cuerpo: manos, cuello, pies descalzos y cabeza
c = Carne()
for lado, s in LADO.items():
    c.mano(t, lado, .92)
    c.tramo(w('codo.'+lado).lerp(w('muneca.'+lado),.55), w('muneca.'+lado), .027, .0208)
    ro, to, pie = w('rodilla.'+lado), w('tobillo.'+lado), t.giro('tobillo.'+lado)
    c.tramo(ro, to, .050, .032, .06)
    c.tramo(to+pie@V((0,.016,-.020)), to+pie@V((s*.010,-.112,-.038)), .033, .021, 0, (1.2,1,.85), pie)
c.tramo(K(0,.006,1.470), P(0,.012,1.375), .043, .050)
cuerpo = c.funde('cuerpo', piel, .0034, 8, .0020, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'), ((.034,.0014),))
cabeza = rostro(t, piel, .0028, .10)

# ---------- cota de escamas hasta la muñeca, y bombachos
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho+Rt@V((s*.002,0,.002)), .058)
    c.tramo(ho, co, .050, .040, .06)
    c.tramo(co, co.lerp(mu,.90), .041, .0275, .10)
    c.tramo(ho, P(s*.056,.008,1.352), .054, .058)
    c.bola(P(s*.054,-.064,1.270), .046, (1.40,.72,1.20), Rt)
    c.tramo(P(s*.090,-.002,1.330), P(s*.066,-.004,1.120), .064, .054)
    c.tramo(P(s*.066,-.004,1.120), bajo(s*.084,0,.050), .054, .072)
c.tramo(P(0,-.022,1.325), P(0,-.024,1.110), .084, .074, 0, (1.18,.88,1), Rt)
c.tramo(P(0,-.022,1.120), bajo(0,-.010,.040), .076, .098, 0, (1.2,.86,1), Rz)
c.tramo(P(0,.010,1.372), P(0,.004,1.330), .062, .080, 0, (1.2,.8,1), Rt)
torso = c.funde('cota', cota, .0042, 7, 0, None, ((.030,.003),))
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.010,0,.02)), ro, .100, .082, .05)
    c.tramo(ro, ro.lerp(to,.66), .086, .066, .16)
    c.tramo(ro.lerp(to,.66), ro.lerp(to,.84), .062, .038)
c.tramo(bajo(0,0,.08), bajo(0,0,-.05), .126, .124, 0, (1.14,.84,1), Rz)
c.funde('bombachos', bombacho, .0062, 6, 0, None, ((.040,.020),(.014,.005)))
E.quitar('.')
B, BT = malla(torso, cuerpo), malla(torso)

# Monedas: grandes en las mangas, menudas en el talle.
l_ = []
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    for a, b, fs, r in ((ho,co,(.20,.33,.46,.59,.72,.85),.0165),(co,mu,(.10,.24,.38,.52,.66,.79),.0140)):
        d = (b-a).normalized()
        M_ = base(d, V((0,-1,0)))
        for j, f in enumerate(fs):
            o = a.lerp(b,f)
            for k in range(6):
                g = math.tau*(k+.5*(j%2))/6
                h = M_@V((math.sin(g),math.cos(g),0))
                q = BT.ray_cast(o+h*.11, -h, .11)
                if q[0] is not None: l_.append((q[0], (q[1]+h).normalized(), r*(1-.12*f)))
monedas(l_, moneda)
def cerco(a, z, alza=.0):
    """Punto del torso a esa altura, por fuera, y hacia dónde mira. Se busca desde dentro, para no dar con un brazo."""
    h = Rt@V((math.cos(a), math.sin(a), 0))
    q = BT.ray_cast(P(0,.005,z), h, .30)
    return (q[0]+h*alza, (q[1]*(1 if q[1].dot(h) > 0 else -1)+h).normalized()) if q[0] is not None else (P(.130*math.cos(a), .005+.105*math.sin(a), z), h)
l_ = []
for j in range(9):
    z = 1.300-.0215*j
    for k in range(34):
        a = math.tau*(k+.5*(j%2))/34
        p, n = cerco(a, z)
        l_.append((p, n, .0105))
monedas(l_, moneda, 12)
# Collares: tres vueltas de monedas, sartas de cuentas y un fleco de dientes bajo el pecho.
def collar(a, v):
    r, d = .075+.090*v, max(0,-math.sin(a))
    return saca(B, P(r*1.16*math.cos(a), .012+r*(.86+.12*d)*math.sin(a), 1.418-.050*v-.050*v*v-.085*d*v**1.2), .006)
tapiz(lambda a, v: collar(math.tau*a, v), cota, 90, 14)
l_ = []
for v, n, r in ((.13,28,.0098),(.31,32,.0108),(.50,34,.0120),(.70,36,.0132),(.89,38,.0144)):
    for k in range(n):
        a = math.tau*(k+.5*(n%4 == 0))/n
        p = collar(a, v)
        x, y = collar(a+.05, v)-collar(a-.05, v), collar(a, v-.05)-collar(a, v+.05)
        h = x.cross(y).normalized()
        h = h if h.dot(p-P(0,.01,1.33)) > 0 else -h
        l_.append((p+h*.005, h, r))
monedas(l_, moneda)
for v, r, m in ((.02,.0095,oro),(1.0,.0052,oro)): tubo([collar(math.tau*j/40, v) for j in range(41)], r, m, n=170, seg=8)
l_ = []
for x, cae in ((.085,.090),(.105,.140),(.120,.195)):
    q = curva([saca(B, P(sx*x*(1-f)**.5, -.070-.060*f, 1.352-cae*f), .012) for sx, f in ((-1,0),(-1,.45),(-1,.85),(0,1),(1,.85),(1,.45),(1,0))], 34)
    l_ += [(saca(B, p, .010), (p-P(0,.02,p.z)).normalized()*1, .0068) for p in q]
for p, _, r in l_: remache(p, r*.86, oro)
curvas = []
for k in range(40):
    a = math.tau*k/40
    p, n = cerco(a, 1.118, .006)
    curvas.append([p, p+n*.006+V((0,0,-.018)), p+n*.002+V((0,0,-.040))])
haz(curvas, lambda f: .0062*(1-f)**.6+.0004, marfil, 7, 8)
tubo([cerco(math.tau*j/36, 1.122, .006)[0] for j in range(37)], .0060, oro, n=150, seg=8)

# ---------- tocado de paja, con su cenefa, borlas y el velo
M = T(K(0,.014,1.580))@Rc.to_4x4()@rot(5,0,0)
H = M@Matrix.Diagonal((1.05,1.18,1.06,1))
azul2 = metal('fieltro', (.012,.100,.112), (.005,.042,.052), .88, .42)
pieza(H, [(.082,-.004),(.0905,0),(.0915,.060),(.0930,.110),(.0985,.150),(.1080,.176)], azul2, 72, .0014)
pieza(H, [(.001,.170),(.060,.172),(.104,.178)], paja, 60, .003)
for k, (r, z) in enumerate(((.1020,.158),(.1090,.166),(.1160,.175),(.1225,.186),(.1265,.199),(.1265,.212),(.1200,.221))):
    cuerda([H@V((r*math.cos(math.tau*(j+k*3)/30), r*math.sin(math.tau*(j+k*3)/30), z)) for j in range(31)], .0092, paja, 130, 3, 44+k)
for z, r in ((.006,.0945),(.050,.0950),(.060,.0950),(.116,.0965)): tubo([H@V((r*math.cos(math.tau*j/30), r*math.sin(math.tau*j/30), z)) for j in range(31)], .0036, oro, n=150, seg=8)
for sg in (-1,1): tubo([H@V((.0955*math.cos(math.tau*j/44), .0955*math.sin(math.tau*j/44), .028+sg*.014*(1 if j%2 else -1))) for j in range(45)], .0030, oro, n=400, seg=6)
for k in range(18):
    a = math.tau*k/18
    h = (H.to_3x3()@V((math.cos(a),math.sin(a),0))).normalized()
    arriba = (H.to_3x3()@V((0,0,1))).normalized()
    filo([(-.0140,.0),(.0140,.0),(0,.040)], .0040, oro if k%2 else bordado, T(H@V((.0945*math.cos(a),.0945*math.sin(a),.068)))@base(arriba, h).to_4x4(), .30)
q = T(H@V((0,-.0975,.030)))@base((H.to_3x3()@V((0,-1,0))).normalized(), V((0,0,1))).to_4x4()
pieza(q, [(.001,.012),(.012,.010),(.016,.004),(.023,.004),(.027,-.002),(.001,-.006)], oro, 34, .0008)
o = bola((0,0,0), 1); o.matrix_world = q@T((0,0,.009))@Matrix.Diagonal((.0110,.0110,.0070,1)); o.data.materials.append(jade); o.data.shade_smooth()
def velo(a, v):
    """De una mejilla a la otra, por detrás: sale del tocado y cae hasta los hombros."""
    g = D(-46+272*a)
    r = 1+.10*v+.34*v**2.2+.050*math.sin(g*8+i)*v**.7+.018*math.sin(g*19)*v
    return K(.0925*r*math.cos(g), .014+.112*r*math.sin(g), 1.598-.205*v-.018*math.sin(g*8+i+1)*v)
o = tapiz(velo, azul, 130, 34, False)
for v in o.data.vertices: v.co = saca(B, v.co, .012)
for e in (0,1): tubo([velo(e, j/12)+V((0,-.002,0)) for j in range(13)], .0040, bordado, n=50, seg=7)
o = embozo(t, azul, 2+i, (.076,.128), (1.462,1.392), 2.4)
for v in o.data.vertices: v.co = saca(B, v.co, .014)
# Borlas: cordones que cuelgan del tocado, cuatro a cada lado, cada uno con su flequillo.
curvas = []
for s in (-1,1):
    for k, (g, lo) in enumerate(((36,.150),(52,.200),(68,.175),(86,.215))):
        a = D(-90+s*g)
        p = H@V((.0985*math.cos(a), .0985*math.sin(a), .022))
        h = (H.to_3x3()@V((math.cos(a),math.sin(a),0))).normalized()
        q = p+h*.010+V((0,0,-lo))
        cuerda([p, p.lerp(q,.5)+h*.004, q], .0044, paja, 26, 2, 11)
        remache(p, .0068, oro); remache(q, .0082, oro)
        curvas += [[q, q+V((u_(-.004,.004),u_(-.004,.004),-.022)), q+V((u_(-.010,.010),u_(-.010,.010),-.046))] for _ in range(26)]
haz(curvas, lambda f: .0016*(1-.4*f), crin, 5, 4, [u_(.1,.95) for _ in curvas])
tubo([K(x, y, z) for x, y, z in ((-.074,-.050,1.590),(-.048,-.092,1.579),(-.022,-.108,1.572),(0,-.112,1.568),(.022,-.108,1.572),(.048,-.092,1.579),(.074,-.050,1.590))], .0030, oro, n=60, seg=7)
o = bola((0,0,0), 1); o.matrix_world = T(K(0,-.1155,1.5560))@Rc.to_4x4()@Matrix.Diagonal((.0056,.0040,.0090,1)); o.data.materials.append(jade); o.data.shade_smooth()
curvas = []
for s in (-1,1):
    a = curva([V((s*.010,-.1040,1.5500)), V((s*.028,-.1025,1.5590)), V((s*.050,-.0860,1.5545))], 40)
    for _ in range(90):
        r = a[random.randrange(40)]+V((u_(-.001,.001),u_(0,.002),u_(-.0022,.0022)))
        curvas.append([K(*p) for p in (r, r+V((s*.005,-.0024,.0016)), r+V((s*.011,-.0008,.0018+u_(-.001,.002))))])
haz(curvas, lambda f: .0010*(1-f)**.5+.0002, ceja_, 7, 4, [u_(.05,.8) for _ in curvas])

# ---------- un colmillo en cada hombro
for s in (-1,1):
    q = [P(s*.060,.078,1.388), P(s*.140,.088,1.414), P(s*.240,.074,1.428), P(s*.335,.046,1.466), P(s*.398,.018,1.540), P(s*.424,.004,1.624)]
    tubo(q, lambda v: .0205*(1-v)**.60*(1+.05*math.sin(v*40))+.0011, marfil, n=100, seg=14, plano=.74, normal=lambda p: V((0,.3,1)), rug=.05)
    o = curva(q, 60)
    for j, m in ((8,cuero),(20,granate)): venda(o[j-3], o[j+3], .0205-.005*j/20, .0200-.005*j/20, m, 5, .0056, j)
    for j in (4,13,25): aro(T(o[j])@base((o[j+1]-o[j-1]).normalized(), V((0,-1,0))).to_4x4(), .0235-.0045*j/25, .0040, oro, .2, 28)
for lado, s in LADO.items():
    co, mu = w('codo.'+lado), w('muneca.'+lado)
    d = (mu-co).normalized()
    for f, r, h, m in ((.845,.0345,.0050,oro),(.885,.0325,.0075,granate),(.930,.0305,.0050,oro)): aro(T(co.lerp(mu,f))@base(d,V((0,-1,0))).to_4x4(), r, h, m, .16, 32)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    for f, r, h, m in ((.800,.0520,.0075,bordado),(.860,.0450,.0060,oro),(.905,.0430,.0090,cuero),(.950,.0425,.0055,oro)): aro(T(ro.lerp(to,f))@base(d,V((0,-1,0))).to_4x4(), r, h, m, .16, 34)

# ---------- faldón abierto por delante, paño bordado y ceñidor
C_ = lambda a, z=0, r=1: bajo(.150*r*math.cos(a), .122*r*math.sin(a), .080+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .138, (1.08,.82,.9)), bola(bajo(0,0,-.10), .146, (1.08,.85,1)), capsula(culo, boca, .056)]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .104), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .088)]
bpy.ops.mesh.primitive_plane_add(size=6, location=(0,0,.004)); cu.append(bpy.context.object)
def viento(g, k):
    """Gira el paño y lo lleva hacia la derecha y hacia atrás a medida que baja."""
    return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))+V((.24*k*v**1.5,.12*k*v,.04*k*v**2))
alto_ = pe.z+.100
NU, NV = 160, 100
f1 = manto(lambda v: (.152+.36*v,(.152+.33*v)*.86,alto_-(alto_-.050)*v,.04*v), faldon, nu=NU, nv=NV, abre=lambda v: 17-3*v, sem=4+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .035 else .03*v, cuadros=30, defo=viento(-.03,(.50,.30)[i]), rig=1.3)
f2 = manto(lambda v: (.158+.13*v,(.158+.13*v)*.86,alto_-(alto_-.120)*v,0), faldon, nu=46, nv=90, abre=lambda v: 152-2*v, sem=7+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=30, defo=viento(math.pi+.02,.18), rig=2.2)
quita(cu)
rombo = lambda u, v, a, b: [(u,v-b),(u+a,v),(u,v+b),(u-a,v),(u,v-b)]
borda(f1, NU, NV, [[(.010,.05),(.010,.982),(.990,.982),(.990,.05)]], .0078, bordado)
borda(f1, NU, NV, [[(.030,.05),(.030,.948),(.970,.948),(.970,.05)]], .0036, bordado)
l_ = []
for k in range(14):
    u = .075+.0654*k
    l_ += [rombo(u,.850,.0135,.050), rombo(u,.850,.0060,.022)] if k%2 == 0 else [[(u,.780),(u,.905)], [(u-.0085,.812),(u,.780),(u+.0085,.812)], [(u-.0085,.873),(u,.905),(u+.0085,.873)]]
borda(f1, NU, NV, l_, .0042, bordado)
borda(f2, 46, 90, [[(.045,.10),(.045,.975),(.955,.975),(.955,.10)]], .0074, bordado)
borda(f2, 46, 90, [[(.140,.10),(.140,.935),(.860,.935),(.860,.10)], rombo(.5,.255,.10,.040), rombo(.30,.255,.055,.026), rombo(.70,.255,.055,.026), [(.26,.345),(.5,.400),(.74,.345)], [(.26,.385),(.5,.440),(.74,.385)],
                   [(.5,.480),(.5,.720)], [(.28,.520),(.72,.680),(.72,.520),(.28,.680),(.28,.520)], rombo(.5,.600,.105,.045), rombo(.5,.825,.200,.075), rombo(.5,.825,.090,.034)], .0046, bordado)
redondo_t = lambda p: (p-P(0,.005,1.25)-Rt@V((0,0,(Rt.transposed()@(p-P(0,.005,1.25))).z))).normalized()
for k, z in enumerate((1.090,1.054,1.018)): pliega([cerco(math.pi/2+math.tau*j/20, z+.006*math.cos(math.tau*j/20+k*2), .008)[0] for j in range(21)], .052, azul, redondo_t, 4, k*3)
for z, r, sem, ladea, m, an in ((.030,1.05,1,.004,azul,.062),(-.016,1.09,5,-.008,azul,.060),(.002,1.14,9,.010,granate,.030),(-.050,1.13,3,-.014,granate,.036)): pliega([C_(math.pi/2+math.tau*j/20, z+ladea*math.cos(math.tau*j/20), r) for j in range(21)], an, m, redondo, 5 if an > .05 else 3, sem)
for k in range(22):     # la cadena del ceñidor: óvalos enlazados
    a = math.tau*k/22
    p, h = C_(a, -.012, 1.24), redondo(C_(a, -.012, 1.24))
    x = V((0,0,1)).cross(h).normalized()
    tubo([p+h*(.004 if k%2 else .009)+x*.0290*math.cos(g)+V((0,0,.0125*math.sin(g))) for g in [math.tau*j/14 for j in range(15)]], .0040, oro, n=36, seg=7)
q = T(C_(-math.pi/2,-.012,1.33))@base((Rz@V((0,-1,.04))).normalized(),V((0,0,1))).to_4x4()
pieza(q, [(.001,.012),(.013,.011),(.018,.005),(.027,.005),(.032,.010),(.038,.007),(.040,-.004),(.001,-.006)], oro, 44, .001)
o = bola((0,0,0), 1); o.matrix_world = q@T((0,0,.009))@Matrix.Diagonal((.0125,.0125,.0080,1)); o.data.materials.append(jade); o.data.shade_smooth()
nudo = C_(-.95,-.030,1.24)
remache(nudo, .0200, granate)
for k, (x, lo) in enumerate(((.022,.33),(-.018,.26))):
    tubo([nudo, nudo+V((x*.8,-.016,-.07)), nudo+V((x*1.6+.014,-.024,-lo*.55)), nudo+V((x*2+.044,-.016,-lo))], lambda v: .0250*(.45+.55*min(1,v*4)), granate, n=80, seg=10, plano=.10, normal=lambda p, k=k: V((.4*math.sin(p.z*16+k*2),-1,.1)).normalized(), rug=.30, sem=k+2)

# ---------- carcaj a la cadera
Q, L = T(culo)@base(saca_,Rt@V((0,1,0))).to_4x4(), (boca-culo).length
pieza(Q, [(.001,0),(.034,.004),(.042,.05),(.045,L*.6),(.052,L),(.046,L),(.040,L*.7),(.001,L*.65)], cuero, 34, .004)
for f in (.08,.50,.95): aro(Q@T((0,0,L*f)), .0455+.007*f, .0090, oro, .14, 34)
tubo([C_(.30,-.02,1.16), C_(.62,.0,1.24), Q@V((-.030,-.040,L*.86))], .0095, cuero, n=24, seg=8, plano=.4)
palo = metal('astil', (.200,.120,.064), (.075,.042,.024), .6, .5)
l_ = []
def emplumada(fin, e, a, tono, largo=.080):
    """Las tres plumas de una flecha que acaba en fin. e: hacia dónde sale la cola."""
    x = e.cross(V((0,1,0))).normalized()
    for j in range(3):
        n = Matrix.Rotation(math.tau*j/3+a,3,e)@x
        l_.append((fin-e*largo+n*.004, e*.95+n*.28, e.cross(n), largo, tono))
for k in range(9):
    a, r = math.tau*k/9+.3, .032 if k%3 else .012
    p = Q@V((r*math.cos(a),r*math.sin(a),L*.72))
    e = (saca_+V((u_(-.07,.07),u_(-.05,.05),0))).normalized()
    fin = p+e*(L*.28+u_(.100,.150))
    tubo([p,fin], .0034, palo, n=6, seg=7)
    emplumada(fin, e, a, (.95,.45,.70)[k%3], .070)

# ---------- el arco: palas largas con filo de oro y las puntas en voluta
Pt = lambda u, d_, x=0: puño+U_*u+D_*d_+U_.cross(D_)*x
PALA = (((.02,-.004),(.10,.030),(.21,.022),(.34,-.044),(.46,-.150),(.545,-.240),(.602,-.272),(.650,-.262),(.676,-.224),(.664,-.190),(.636,-.194)),
        ((.02,-.004),(.10,.034),(.22,.044),(.38,.008),(.54,-.066),(.66,-.120),(.735,-.128),(.785,-.098),(.800,-.052),(.782,-.022),(.756,-.030)))[i]
MUESCA = ((.592,-.274),(.712,-.132))[i]
for s in (-1,1):
    pala = [Pt(s*u, d_) for u, d_ in PALA]
    r_ = lambda v: .0195*(1-.56*v**1.1)
    tubo(pala, r_, madera, n=150, seg=14, plano=.62, normal=lambda p: D_, rug=.05)
    o = curva(pala, 150)
    for x in (-1,1): tubo([p+U_.cross(D_)*x*r_(j/149)*.98 for j, p in enumerate(o)][3::5], .0036, bordado, n=140, seg=7)
    for j, m, n in ((12,granate,8),(46,cuero,8),(82,granate,8)): venda(o[j-4], o[j+5], .0200-.0085*j/150, .0197-.0085*j/150, m, n, .0072, j)
    for j in (8,17,51,87): aro(T(o[j])@base((o[j+1]-o[j-1]).normalized(),D_).to_4x4()@Matrix.Diagonal((1,.74,1,1)), .0232-.0090*j/150, .0036, oro, .2, 28)
    remache(o[-1], .0105, oro)
venda(Pt(-.070,.000), Pt(.070,.000), .0190, .0190, cuero, 9, .0070, 2)
hilo = metal('cuerda', (.62,.57,.48), (.30,.25,.19), .7, .5)
if i == 0:
    for s in (-1,1): tubo([Pt(s*MUESCA[0],MUESCA[1]), mano_], .0022, hilo, n=30, seg=6)
else: tubo([Pt(MUESCA[0],MUESCA[1]), Pt(-MUESCA[0],MUESCA[1])], .0022, hilo, n=30, seg=6)

# ---------- la flecha y el viento
halo = luminoso('espectro', LUZ, 1.5)
arena = arenisca()
seca = metal('grano', (.62,.40,.19), (.34,.19,.085), .9, .9)
def lamina(eje_, radio_, x_, y_, giro, sem, rasga, nu=120, nv=90):
    """Una capa de arena que da vueltas alrededor de un eje. rasga dice cuánto se deshace en cada punto."""
    vs, fs, uv = [], [], []
    for j in range(nv+1):
        v = j/nv
        o, r = eje_(v), radio_(v)
        for k in range(nu+1):
            a = math.tau*k/nu
            h = a+giro*v**.8
            onda = 1+.13*math.sin(4*h+sem)+.07*math.sin(9*h+sem*2)+.10*noise.noise(V((math.cos(h)*2.2+sem, math.sin(h)*2.2, v*5)))
            vs.append(o+(x_*math.cos(a)+y_*math.sin(a))*r*onda)
            uv.append((h/math.tau, rasga(v, h)))
    for j in range(nv):
        for k in range(nu):
            a = j*(nu+1)+k
            fs.append((a, a+nu+1, a+nu+2, a+1))
    o = objeto('remolino', vs, fs, arena)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
def hilos(eje_, radio_, x_, y_, giro, n, r, f=1.12):
    """Vetas de luz que suben por el remolino."""
    for k in range(n):
        g, q = math.tau*k/n+u_(-.2,.2), []
        for j in range(40):
            v = j/39
            a = g+giro*v**.8
            q.append(eje_(v)+(x_*math.cos(a)+y_*math.sin(a))*radio_(v)*f*(1+.06*math.sin(v*17+k)))
        tubo(q, lambda v: r*math.sin(math.pi*min(1,v*.92+.06))**.8+.0002, halo, n=110, seg=6, rug=.4, sem=k)
def vuelo(eje_, radio_, x_, y_, giro, n, r=(.0012,.0040)):
    o = []
    for _ in range(n):
        v = u_(0,1)
        a = random.randrange(4)*math.tau/4+random.gauss(0,.32)+giro*v**.8
        o.append(eje_(v)+(x_*math.cos(a)+y_*math.sin(a))*(radio_(v)*u_(.95,1.55)+abs(random.gauss(0,.018)))+V((random.gauss(0,.008),random.gauss(0,.008),random.gauss(0,.008))))
    granos(o, seca, r)
brazos = lambda h, n, f=0: .5+.5*math.cos(n*h+f)
if i == 0:
    apoyo = puño+U_*.034
    Df = (apoyo-mano_).normalized()
    largo = (apoyo-mano_).length
    fl = lambda v: mano_+Df*v
    tubo([fl(-.012), fl(largo+.140)], .0042, palo, n=20, seg=8)
    emplumada(fl(.022), -Df, .5, .90, .088)
    S_ = T(fl(largo+.140))@base(Df,V((0,-1,.2))).to_4x4()
    filo([(0,.120),(.012,.070),(.021,.020),(.024,-.022),(.008,-.006),(.006,.014),(-.006,.014),(-.008,-.006),(-.024,-.022),(-.021,.020),(-.012,.070)], .0085, luminoso('punta', LUZ, 1.15), S_, .5)
    punta = S_@V((0,0,.050))
    x_ = Df.cross(V((0,0,1))).normalized()
    y_ = Df.cross(x_)
    eje_ = lambda v: fl(largo-.020+.400*v)
    radio_ = lambda v: .016+.100*v**1.35
    lamina(eje_, radio_, x_, y_, 8.5, 1, lambda v, h: .50+.42*brazos(h,3)+.10*v)
    lamina(eje_, lambda v: radio_(v)*1.35, x_, y_, 7.4, 5, lambda v, h: .66+.32*brazos(h,2,2)+.06*v)
    hilos(eje_, radio_, x_, y_, 8.5, 5, .0030)
    hilos(lambda v: fl(.10+(largo-.05)*v), lambda v: .010+.016*math.sin(math.pi*v), x_, y_, 9, 3, .0018)
    vuelo(eje_, radio_, x_, y_, 8.5, 3200)
else:
    # La que saca del carcaj, con la punta todavía dentro.
    tubo([boca-saca_*.10, mano_+saca_*.180], .0042, palo, n=20, seg=8)
    emplumada(mano_+saca_*.180, saca_, .5, .95, .088)
    X_, Y_ = V((1,0,0)), V((0,1,0))
    for k, (x, y, alto, an, n) in enumerate(((.740,.060,.960,.165,5200), (-.690,.380,.640,.115,2200), (.330,.560,.500,.095,1200))):
        eje_ = lambda v, x=x, y=y, alto=alto, k=k: V((x+.050*alto*math.sin(v*4.2+k*2), y+.030*alto*math.sin(v*3.1+k), .004+alto*v))
        radio_ = lambda v, an=an: an*(.16+.10*max(0,(.10-v)/.10)**2+.84*v**1.45)
        # Arriba se deshace, para que no parezca cortado.
        fin_ = lambda v, h: .85*max(0,(v-.64-.16*brazos(h,2,k))/.32)**1.4
        lamina(eje_, lambda v: radio_(v)*.72, X_, Y_, 9.5, 1+k, lambda v, h: .36+.28*v+fin_(v,h))
        lamina(eje_, radio_, X_, Y_, 8.6, 4+k, lambda v, h: .44+.40*brazos(h,3)+.10*v+fin_(v,h))
        lamina(eje_, lambda v: radio_(v)*1.32, X_, Y_, 7.6, 7+k, lambda v, h: .56+.38*brazos(h,2,1)+.06*v+fin_(v,h))
        hilos(lambda v: eje_(.80*v), lambda v: radio_(.80*v), X_, Y_, 7.2, (5,4,3)[k], (.0036,.0026,.0021)[k])
        vuelo(eje_, radio_, X_, Y_, 8.6, n)
        granos([V((x+math.cos(a)*r, y+math.sin(a)*r*.62, .004+.026*math.exp(-r*9)*u_(0,1))) for a, r in ((u_(0,math.tau), abs(random.gauss(0,.95*an))) for _ in range(n//3))], seca, (.0014,.0050))
        luz('POINT', tuple(eje_(.42)+V((0,-an*1.5,0))), (2.8,1.1,.6)[k], LUZ, .06, grupo='f')
        if k == 0: punta = eje_(.52)
hojas(l_, pluma, .05, .17)
# Es un sueño: los bajos del faldón se van en motas.
granos([V((pe.x+math.cos(a)*r+.10, pe.y+math.sin(a)*r*.8+.06, z)) for a, r, z in ((u_(0,math.tau), u_(.34,.62), .04+abs(random.gauss(0,.18))) for _ in range(420))], halo, (.0010,.0032))
ojos = mira(t, LUZ, 3.4)

plato(alto=2.50, centro=1.12, res=(int((1160,1160)[i]*esc),int(1280*esc)), cam_z=1.14, dist=5.4)
luz('AREA', (-1.0,-2.1,1.9), 158, (1,.87,.70), 1.0, (0,0,1.1))
luz('AREA', (1.0,-2.2,.7), 26, (1,.88,.76), 1.0, (0,0,.7))
if i == 0:
    luz('POINT', punta+V((0,-.10,-.02)), 2.6, LUZ, .05, grupo='f')
    luz('POINT', fl(largo*.62)+V((0,-.12,.05)), 1.2, LUZ, .07, grupo='f')
luz('POINT', K(-.04,-.34,1.50), .24, LUZ, .07, grupo='f')
luz('AREA', (1.2,-.5,1.8), 12, LUZ, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.1,.8,1.8), 32, LUZ, .8, (0,0,1.2), grupo='f')
tomas(f'maraketh{i}', spp, {'ojos': ojos, 'fuego': [punta], 'pie': [(0,0,0)]})
