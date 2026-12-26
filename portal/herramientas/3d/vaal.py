"""Guardia vaal, el bombardero. 0: a punto de lanzar la vasija. 1: hace girar una con la cuerda y guarda otra. 2: prende la mecha.
A pecho descubierto, con casco de fiera, collar y faldar de oro y penacho de plumas. La luz violeta es la de su carga."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from mathutils.bvhtree import BVHTree

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+211)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.06, manos=1.24)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.026
    E.J['cadera.'+lado].location.x += s*.012
E.J['raiz'].location.z -= (.062,.046,.020)[i]
def ofrece(lado, muneca, codo, dedos, palma, cierra):
    """La mano con la palma hacia palma y los dedos hacia dedos, algo cerrada sobre lo que lleva."""
    posar(E, puno(lado, cierra))
    t._dos_huesos('brazo.'+lado, 'codo.'+lado, 'muneca.'+lado, muneca, codo, V((0,1,0)))
    f, n = dedos.normalized(), palma.normalized()
    n = (n-f*n.dot(f)).normalized()
    t.orienta('muneca.'+lado, Matrix((n.cross(f), -n, -f)).transposed())
    return n
if i == 0:
    posar(E, {'raiz': (0,0,-16), 'pelvis': (-3,0,0), 'lum1': (-3,-3,-3), 'lum3': (-4,-3,-4), 'torax': (-3,-5,-8), 'cer1': (4,2,10), 'craneo': (5,3,26), 'mandibula': (3,0,0)})
    t.pisa('left', .300, -.255, 34)
    t.pisa('right', -.235, .165, -42, 8)
    n_ = ofrece('right', V((-.455,.055,1.665)), V((-1,.30,-.42)), V((-.30,.80,.30)), V((.05,-.20,1)), 27)
    ofrece('left', V((.560,-.395,1.420)), V((.35,.25,-1)), V((.82,-.52,.16)), V((.20,-.35,-1)), 9)
elif i == 2:
    posar(E, {'raiz': (0,0,-7), 'pelvis': (0,2,0), 'lum1': (1,-1,0), 'lum3': (1,-1,0), 'torax': (3,-1,2), 'cer1': (5,1,2), 'craneo': (9,3,3), 'mandibula': (1,0,0)})
    t.pisa('left', .185, -.110, 24)
    t.pisa('right', -.180, .075, -30)
    n_ = ofrece('left', V((.215,-.300,1.080)), V((.95,.60,-.55)), V((-.72,-.66,.06)), V((-.04,-.10,1)), 25)
    chisquero, fin_ = V((-.262,-.350,1.402)), V((.128,-.425,1.420))
    palo = (fin_-chisquero).normalized()
    t.agarra('right', chisquero, -palo, V((-1,.35,-.65)), 72)
else:
    posar(E, {'raiz': (0,0,15), 'pelvis': (-2,0,0), 'lum1': (2,2,3), 'lum3': (2,2,3), 'torax': (3,4,6), 'cer1': (0,-2,-8), 'craneo': (2,-4,-24), 'mandibula': (2,0,0)})
    t.pisa('left', .215, .185, 24, 20)
    t.pisa('right', -.225, -.250, -20)
    agarre = V((-.545,-.175,1.505))
    vuelo = V((-.62,-.05,-.52)).normalized()
    t.agarra('right', agarre, -vuelo, V((-.55,.45,-1)), 74)
    n_ = ofrece('left', V((.345,-.170,1.055)), V((.95,.55,-.45)), V((-.32,-.90,.10)), V((.05,-.12,1)), 27)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
VIOLETA = (.36,.13,1)

oro = metal('oro', (.640,.400,.125), (.230,.110,.036), .27, .66)
viejo = metal('oro viejo', (.370,.215,.074), (.105,.050,.022), .36, .58)
jade = metal('turquesa', (.05,.30,.27), (.022,.215,.200), -.16, .06)
cuero = metal('cuero', (.125,.066,.034), (.036,.019,.011), .56, .48)
soga = metal('soga', (.30,.225,.125), (.095,.065,.036), .9, .5)
colmillo_ = mat.hueso('colmillos', claro=(.66,.57,.42), oscuro=(.20,.12,.06))
lino = tela('lino teñido', (.052,.094,.128), (.015,.027,.042), 0)
piel = cuero_vivo('piel', (.158,.078,.044), (.072,.034,.020), .50, 170, raya=(.012,.105,.118))
pluma = pelaje('pluma', (0,(.004,.016,.024)), (.34,(.008,.066,.090)), (.60,(.014,.185,.180)), (.80,(.050,.330,.215)), (1,(.500,.400,.110)))
pluma.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .38
caña = metal('cañón', (.30,.26,.18), (.12,.10,.07), .5, .1)
vaso = ardiente('vasija', (.092,.039,.019), (.30,.09,1), 4.6, 7.5, .030, .13)
mecha = luminoso('mecha', (.42,.17,1), 4)
def cenefa(m, bandas, n=9):
    """Franjas de otro color a lo ancho de la tela, por su altura. Las que llevan True, en dientes."""
    t_, l = mat.nodos(m)
    b, N = t_['Principled BSDF'], mat.N
    sale = b.inputs['Base Color'].links[0].from_socket
    uv = N(t_, 'ShaderNodeUVMap')
    sp = N(t_, 'ShaderNodeSeparateXYZ')
    l.new(uv.outputs[0], sp.inputs[0])
    def cuenta(op, a, b_=None):
        o = N(t_, 'ShaderNodeMath', operation=op)
        for k, x in enumerate((a, b_)):
            if x is None: continue
            if isinstance(x, (int, float)): o.inputs[k].default_value = x
            else: l.new(x, o.inputs[k])
        return o.outputs[0]
    diente = cuenta('MULTIPLY', cuenta('ABSOLUTE', cuenta('SUBTRACT', cuenta('FRACT', cuenta('MULTIPLY', sp.outputs[0], n)), .5)), 2)
    for v0, v1, color, dientes in bandas:
        f = cuenta('MULTIPLY', cuenta('GREATER_THAN', sp.outputs[1], v0), cuenta('LESS_THAN', sp.outputs[1], v1))
        if dientes: f = cuenta('MULTIPLY', f, cuenta('GREATER_THAN', diente, cuenta('DIVIDE', cuenta('SUBTRACT', sp.outputs[1], v0), v1-v0)))
        mx = N(t_, 'ShaderNodeMix', data_type='RGBA')
        l.new(f, mx.inputs[0])
        l.new(sale, mx.inputs[6])
        mx.inputs[7].default_value = (*color, 1)
        sale = mx.outputs[2]
    l.new(sale, b.inputs['Base Color'])
ORO_, AGUA = (.34,.195,.056), (.014,.190,.180)
cenefa(lino, [(.0,.10,(.030,.050,.068),False), (.58,.600,ORO_,False), (.62,.735,ORO_,True), (.755,.775,AGUA,False), (.795,.90,AGUA,True), (.92,.945,ORO_,False), (.945,1.01,(.020,.036,.052),False)], 7)

# ---------- cuerpo
for n in piel.node_tree.nodes:
    if n.type == 'BUMP': n.inputs['Strength'].default_value *= .38
hilo = pelaje('hilo', (0,(.010,.019,.030)), (.5,(.042,.080,.110)), (1,(.150,.225,.265)))
def pinta(o, f):
    """Dónde lleva pintura, de 0 a 1."""
    o.data.attributes.new('tono', 'FLOAT', 'POINT').data.foreach_set('value', [f(v.co) for v in o.data.vertices])
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(P(s*.080,-.094,1.270), .072, (1.24,.60,.85), Rt)
    c.bola(P(s*.094,-.102,1.240), .056, (1.18,.56,.58), Rt)
    c.bola(P(s*.055,-.070,1.326), .056, (1.22,.7,.8), Rt)
    c.tramo(P(s*.164,.020,1.308), P(s*.118,.010,1.085), .064, .048)
    c.tramo(P(s*.032,.032,1.432), P(s*.166,.018,1.360), .046, .051)
    c.bola(ho+Rt@V((s*.010,-.006,.004)), .074, (1,1.03,1.09))
    c.tramo(ho, P(s*.120,-.072,1.306), .056, .048)
    eb, ea = (co-ho).normalized(), (mu-co).normalized()
    dentro = (ea-eb*ea.dot(eb)).normalized()
    c.tramo(ho, co, .052, .040, .06)
    c.tramo(ho.lerp(co,.27)+dentro*.019, ho.lerp(co,.80)+dentro*.016, .038, .031, .35)
    c.tramo(ho.lerp(co,.15)-dentro*.018, ho.lerp(co,.74)-dentro*.014, .039, .029, .27)
    c.tramo(co, mu, .048, .0265, .11)
    c.tramo(co+dentro*.005, co.lerp(mu,.54)+dentro*.007, .045, .032, .16)
    c.mano(t, lado, 1.12)
    a, b = P(s*.035,-.100,1.188), bajo(s*.032,-.117,.030)
    for k in range(34):
        f = k/33
        c.bola(a.lerp(b,f)+Rz@V((0,-.009*math.sin(math.pi*f),0)), .0325*(1+.085*math.cos(f*math.pi*7)), (1.14,.60,1), Rz)
    c.tramo(P(s*.108,-.006,1.090), bajo(s*.112,-.005,.075), .042, .049)
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.010,0,.02)), ro, .096, .060, .05)
    c.tramo(ca.lerp(ro,.30)+Rz@V((0,-.030,0)), ca.lerp(ro,.88)+Rz@V((0,-.018,0)), .062, .044, .16)
    c.bola(ro+Rz@V((0,-.022,.004)), .050, (1,.86,1.10), Rz)
    c.tramo(ro, to, .058, .036)
    c.tramo(ro.lerp(to,.10)+Rz@V((0,.022,0)), ro.lerp(to,.55)+Rz@V((0,.016,0)), .046, .033, .24)
    pie = t.giro('tobillo.'+lado)
    c.tramo(to+pie@V((0,.018,-.020)), to+pie@V((s*.012,-.118,-.038)), .036, .023, 0, (1.25,1,.85), pie)
c.tramo(P(0,-.084,1.305), P(0,-.089,1.150), .044, .051, 0, (1.1,.62,1), Rt)
for z, r in ((1.12,.116),(1.17,.127),(1.23,.132),(1.29,.124),(1.35,.103)): c.bola(P(0,.008,z), r, (1.15,.80,.8), Rt)
c.tramo(P(0,-.022,1.130), bajo(0,-.020,.050), .112, .119, 0, (1.17,.80,1), Rz)
c.tramo(cara(0,.004,1.455), P(0,.013,1.372), .064, .074)
cuerpo = c.funde('cuerpo', piel, .0034, 8, .0022, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'), ((.034,.0016),))
def rayas(q):
    """Franjas de pintura en los brazos y en las espinillas."""
    for lado in LADO:
        for a, b, k_, r in ((w('brazo.'+lado), w('codo.'+lado), (.60,.74,.88), .10), (w('cadera.'+lado), w('rodilla.'+lado), (.72,.84), .13)):
            f = (q-a).dot(b-a)/(b-a).length_squared
            if 0 < f < 1 and (q-a.lerp(b,f)).length < r:
                return max(0, min(1, 1-max(0,min(abs(f-k)-.022 for k in k_))/.010))
    return 0
pinta(cuerpo, rayas)
cabeza = rostro(t, piel, .0030, .75)
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
def guerra(q):
    """Una banda de sien a sien y tres trazos en la barbilla."""
    r = Mi@q+rep
    if r.y > -.020: return 0
    x = abs(r.x)
    banda = 1-max(0,abs(r.z-1.5330)-.0150)/.0025
    trazo = 1-max(0,min(x,abs(x-.016))-.0036)/.0015 if r.z < 1.462 else 0
    return max(0, min(1, max(banda, trazo)))
pinta(cabeza, guerra)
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
def fuera_(p, alza):
    """Saca de la carne un punto que se haya hundido en ella."""
    h = B.find_nearest(p)
    d = (p-h[0]).dot(h[1])
    return p if d > alza else p+h[1]*(alza-d)

# ---------- plumas: cañón y barbas, una a una
barbas, tonos, cañones = [], [], []
def penacho(p, d, frente, largo, ancho, cae=.18, n=60, tono=lambda f: .3+.4*f):
    d = d.normalized()
    z = (frente-d*d.dot(frente)).normalized()
    x = d.cross(z)
    q = lambda f: p+d*largo*(f-.10*f*f)-z*largo*cae*f*f
    for j in range(n):
        f = max(.03, min(1, .05+.95*(j+u_(-.3,.3))/(n-1)))
        T_ = (q(f+.02)-q(f-.02)).normalized()
        l_ = ancho*min(1,(f/.28)**.7)*(1-.60*max(0,(f-.66)/.34)**1.5)
        va = .50+.95*f*f
        for s in (-1,1):
            k = l_*u_(.84,1.12)
            barbas.append([q(f), q(f)+(x*s+T_*va).normalized()*k*.52+z*k*.05, q(f)+(x*s*.84+T_*(va+.40)).normalized()*k-z*k*.10])
            tonos.append(max(0, min(1, tono(f)+u_(-.07,.07))))
    cañones.append([q(0), q(.5), q(.985)])

# ---------- casco: cabeza de fiera con las fauces abiertas sobre la frente
K = cara
c = Carne()
c.bola(K(0,.004,1.594), .098, (.94,1.12,.92), Rc)
c.tramo(K(0,.058,1.560), K(0,.082,1.474), .070, .046, 0, (1.16,.62,1), Rc)
c.tramo(K(0,-.078,1.606), K(0,-.164,1.592), .052, .037, 0, (1.10,1,.66), Rc)
c.bola(K(0,-.188,1.600), .023, (1.30,.80,.86), Rc)
for s in (-1,1):
    c.arco([K(s*.014,-.172,1.616), K(s*.034,-.138,1.634), K(s*.062,-.092,1.650), K(s*.094,-.044,1.654)], .0145)
    c.arco([K(s*.012,-.192,1.584), K(s*.038,-.170,1.576), K(s*.064,-.118,1.566), K(s*.088,-.052,1.552)], .0125)
    c.tramo(K(s*.074,.004,1.652), K(s*.106,.016,1.706), .024, .009, 0, (1,.6,1), Rc)
    c.arco([K(s*.090,-.030,1.556), K(s*.094,-.026,1.510), K(s*.080,-.050,1.468), K(s*.056,-.082,1.446)], .0135)
casco = c.funde('casco', oro, .0028, 5, 0, None, ((.016,.0016),))
for s in (-1,1):
    for p, l_ in ((K(s*.026,-.180,1.572),.040),(K(s*.045,-.158,1.566),.021),(K(s*.057,-.132,1.562),.019),(K(s*.067,-.106,1.557),.018),(K(s*.010,-.190,1.574),.017)):
        tubo([p, p+Rc@V((0,.002,-l_*.55)), p+Rc@V((0,.009,-l_))], lambda f: .0062*(l_/.026)**.5*(1-f)**.65+.0004, colmillo_, n=12, seg=9)
    remache(K(s*.0430,-.1230,1.6190), .0115, jade)
    q = T(K(s*.0990,-.022,1.540))@base(Rc@V((s,-.10,0)), Rc@V((0,0,1))).to_4x4()
    aro(q, .027, .008, oro, .30, 30)
    remache(q@V((0,0,.002)), .0120, jade)
    tubo([K(s*.088,-.060,1.500), K(s*.100,-.052,1.474), K(s*.092,-.050,1.446), K(s*.074,-.066,1.436)], lambda f: .0085*(1-.5*f), oro, n=24, seg=9)
# Diadema de chapas y turquesas por delante de las plumas.
arriba_ = lambda g, r, y: K(r*math.sin(g), y, 1.594+r*.98*math.cos(g))
for k in range(13):
    g = (k-6)*.205
    d = Rc@V((math.sin(g),.16,math.cos(g)))
    q = T(arriba_(g,.088,.012))@base(d, Rc@V((0,-1,.12))).to_4x4()
    a = .074 if k%2 == 0 else .050
    filo([(-.0135,0),(-.0165,a*.55),(0,a),(.0165,a*.55),(.0135,0)], .008, oro if k%2 == 0 else viejo, q, .45)
    if k%2 == 0: remache(q@V((0,.007,a*.50)), .0070, jade)
for k in range(19):
    g = (k-9)*.150+u_(-.02,.02)
    d = Rc@V((math.sin(g)*1.02,.34+.10*(k%2),math.cos(g)))
    penacho(arriba_(g,.070,.034+.010*(k%2)), d, Rc@V((u_(-.14,.14),-1,.30)), (.400-.075*(g/1.35)**2)*u_(.95,1.05), .043, .20, 74, lambda f: .22+.42*f+(.36 if f > .88 else 0))
for k in range(15):
    g = (k-7)*.178+u_(-.03,.03)
    d = Rc@V((math.sin(g)*1.05,.10,math.cos(g)))
    penacho(arriba_(g,.078,.020), d, Rc@V((u_(-.14,.14),-1,.20)), .200*u_(.92,1.08), .032, .12, 38, lambda f: .10+.55*f)

# ---------- collar de placas y turquesas, con fleco de plumas
def collar(a, v):
    r, d, e = .078+.150*v, max(0,-math.sin(a)), max(0,math.sin(a))
    return fuera_(P(r*1.18*math.cos(a), .014+r*(.86+.10*d)*math.sin(a), 1.434-.060*v-.085*v*v-.060*d*max(0,v)**1.2+.006*e*v), .011+.003*v)
def marco(a, v):
    """Base sobre el collar: Z hacia el cuello, Y hacia fuera."""
    p = collar(a, v)
    z = (collar(a, v-.05)-collar(a, v+.05)).normalized()
    x = (collar(a+.06, v)-collar(a-.06, v)).normalized()
    y = z.cross(x)
    if y.dot(p-P(0,.01,1.30)) < 0: y = -y
    return p, base(z, y)
tapiz(lambda a, v: collar(2*math.pi*a, .04+.88*v), cuero, 96, 14)
for v, r, m in ((.03,.0125,oro),(.17,.0060,viejo),(.445,.0060,viejo),(.90,.0075,oro)):
    q = [marco(2*math.pi*j/40, v) for j in range(41)]
    tubo([p+m_@V((0,.004,0)) for p, m_ in q], r, m, n=170, seg=8)
for k in range(26):
    p, m_ = marco(2*math.pi*(k+.5)/26, .31)
    bloque(T(p+m_@V((0,.008,0)))@m_.to_4x4(), (.0300,.0125,.0350), oro, .26, .05, k, 9)
    if k%2 == 0: remache(p+m_@V((0,.015,0)), .0058, jade)
for k in range(44):
    p, m_ = marco(2*math.pi*k/44, .515)
    remache(p+m_@V((0,.009,0)), .0088, jade)
for k in range(28):
    p, m_ = marco(2*math.pi*(k+.5)/28, .60)
    filo([(-.0190,.004),(-.0190,-.024),(0,-.044),(.0190,-.024),(.0190,.004)], .006, oro if k%2 == 0 else viejo, T(p+m_@V((0,.012,0)))@m_.to_4x4(), .30)
    remache(p+m_@V((0,.018,-.014)), .0062, jade if k%2 == 0 else oro)
for k in range(40):
    p, m_ = marco(2*math.pi*(k+.5)/40, .815)
    bloque(T(p+m_@V((0,.010,0)))@m_.to_4x4(), (.0235,.0120,.0215), jade if k%2 else oro, .30, .05, k, 7)
for k in range(50):
    a = 2*math.pi*(k+u_(-.2,.2))/50
    p, m_ = marco(a, .90)
    atras = max(0,math.sin(a))
    penacho(p, m_@V((u_(-.10,.10),.10,-1)), m_@V((u_(-.2,.2),1,0)), (.098+.085*atras)*u_(.88,1.12), .0185, .10, 26, (lambda f: .16+.44*f) if k%2 else (lambda f: .26+.40*f+(.34 if f > .80 else 0)))
# Disco solar, prendido del collar.
p, m_ = marco(-math.pi/2, .86)
q = T(p+m_@V((0,.026,0)))@base((m_@V((0,1,.10))).normalized(), V((0,0,1))).to_4x4()@Matrix.Scale(1.12,4)
pieza(q, [(.001,.012),(.022,.011),(.026,.006),(.040,.006),(.046,.011),(.054,.008),(.056,-.004),(.001,-.008)], oro, 44, .001)
for k in range(16): filo([(-.0085,.052),(0,.086 if k%2 == 0 else .072),(.0085,.052)], .006, oro if k%2 == 0 else viejo, q@rot(90,0,0)@rot(0,22.5*k,0), .4)
for k in range(12): remache(q@V((.033*math.cos(k*math.pi/6),.033*math.sin(k*math.pi/6),.008)), .0052, jade)
corazon = q@V((0,0,.014))
o = bola((0,0,0), 1)
o.matrix_world = q@T((0,0,.010))@Matrix.Diagonal((.0165,.0165,.0095,1))
o.data.materials.append(luminoso('corazón', VIOLETA, 2.4))

# ---------- hombreras con voluta, brazaletes y brazales
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    brazo = (co-ho).normalized()
    alta = (Rt@V((s*.55,-.10,.90))-brazo*.10).normalized()
    for k in range(3):
        f = k/2
        d = (alta*(1-.62*f)+brazo*.62*f+Rt@V((s*.14,-.05,0))).normalized()
        r = .098
        q = T(ho+alta*(.042-.026*f)+brazo*(.004+.078*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.04-.10*f,1.16-.12*f,1,1))
        pieza(q, [(.001,r*.60),(r*.42,r*.55),(r*.80,r*.31),(r,-.004),(r*1.07,-.026),(r*.99,-.030),(r*.92,-.006),(r*.55,r*.32)], oro if k%2 == 0 else viejo, 40, .002, k)
        for g in range(-4,5): remache(q@V((r*1.00*math.sin(g*.38),-r*1.00*math.cos(g*.38),-.014)), .0060, jade if g%2 == 0 else oro)
    q = T(ho+alta*.060)@base((alta+Rt@V((s*.10,-.10,0))).normalized(),V((0,-1,0))).to_4x4()
    x_ = (q.to_3x3().inverted()@(Rt@V((s,0,0)))).x
    x_ = 1 if x_ > 0 else -1
    esp = [V((x_*(.020+.052*math.cos(g)*(1-.10*g)), -.045, .078+.052*math.sin(g)*(1-.10*g))) for g in [-1.45+.55*j for j in range(12)]]
    tubo([q@p for p in esp], lambda f: .0150*(1-f)**.7+.0028, oro, n=70, seg=12, rug=.03)
    remache(q@V((x_*.012,-.052,.080)), .0125, jade)
    for k in range(9):
        g = (k-4)*.34
        m_ = base(-brazo, Rt@V((0,-1,0)))
        p = ho+brazo*.112+m_@V((math.sin(g)*.076,math.cos(g)*.076,0))
        n = m_@V((math.sin(g),math.cos(g),0))
        penacho(p, brazo+n*.16, n, .125*u_(.9,1.1), .0190, .08, 26, (lambda f: .16+.44*f) if k%2 else (lambda f: .26+.40*f+(.34 if f > .80 else 0)))
    d, L = (mu-co).normalized(), (mu-co).length
    mw = T(co.lerp(mu,.24))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.050,0),(.064,.003),(.063,L*.10),(.056,L*.32),(.048,L*.52),(.053,L*.60),(.044,L*.60)], viejo, 36, .002, s)
    for z, r, m in ((L*.03,.0665,oro),(L*.18,.0625,oro),(L*.36,.0565,oro),(L*.56,.0535,oro)): aro(mw@T((0,0,z)), r, .0062, m, .13, 36)
    for g in range(9): remache(mw@V((.0605*math.sin(g*.5-2),.0605*math.cos(g*.5-2),L*.27)), .0076, jade)
    for k in range(8):
        g = k*math.pi/4
        n = mw.to_3x3()@V((math.sin(g),math.cos(g),0))
        penacho(mw@V((.060*math.sin(g),.060*math.cos(g),.006)), -d*.9+n*.55, n, .072*u_(.9,1.1), .0140, .05, 20, lambda f: .18+.46*f)

# ---------- cinto, faldar de placas y paño
C_ = lambda a, z=0, r=1: bajo(.176*r*math.cos(a), .146*r*math.sin(a), .085+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .152, (1.08,.82,.9)), bola(bajo(0,0,-.12), .158, (1.10,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .106), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .060)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
def flecos(o, nu, nv, largo, por=5):
    """Hilos sueltos que siguen al borde de la tela."""
    ps, curvas = [o.data.vertices[nv*(nu+1)+k].co.copy() for k in range(nu+1)], []
    for a, b in zip(ps, ps[1:]):
        for _ in range(por):
            p, l_ = a.lerp(b, u_(0,1)), largo*u_(.84,1.10)
            curvas.append([p+V((0,0,.010)), p+V((u_(-.004,.004),u_(-.007,.004),-l_*.5)), p+V((u_(-.013,.013),u_(-.014,.010),-l_))])
    haz(curvas, lambda f: .0027*(1-.45*f), hilo, 6, 4, [u_(.05,.95) for _ in curvas])
flecos(manto(lambda v: (.190+.09*v,(.190+.09*v)*.84,pe.z+.060-.55*v,0), lino, nu=52, nv=76, abre=lambda v: 146-3*v, sem=7+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=36, defo=gira(math.pi+.03), rig=1.2), 52, 76, .165)
flecos(manto(lambda v: (.186+.15*v,(.186+.14*v)*.84,pe.z+.060-.52*v,.03*v), lino, nu=60, nv=72, abre=lambda v: 138, sem=3+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=36, defo=gira(0)), 60, 72, .150)
quita(cu)
tubo([C_(2*math.pi*j/18, .004*math.sin(j*1.3), 1.0) for j in range(19)], .0420, cuero, n=120, seg=10, plano=.26, normal=redondo, rug=.05)
for z in (-.034,.034): tubo([C_(2*math.pi*j/18, z+.004*math.sin(j*1.3), 1.05) for j in range(19)], .0088, oro, n=120, seg=8)
for k in range(28):
    a = 2*math.pi*k/28
    if abs(math.sin(a)+1) > .05: remache(C_(a,0,1.065), .0098, jade if k%2 else oro)
def vuelo_de(z, r, aire):
    """Radio del faldar a cada altura: por fuera de los muslos y sin escalones."""
    l = []
    for k in range(72):
        p = C_(2*math.pi*k/72, z, r)
        e = V((pe.x,pe.y,p.z))
        d, m = (p-e).normalized(), (p-e).length
        h = B.ray_cast(e+d*.60, -d, .60)
        l.append(max(m, (h[0]-e).length+aire) if h[0] is not None else m)
    l = [max(l[(k+x)%72] for x in (-2,-1,0,1,2)) for k in range(72)]
    return [sum(l[(k+x)%72] for x in range(-4,5))/9 for k in range(72)]
for j in range(3):
    n, z = 20+2*j, -.078-.066*j
    radios = vuelo_de(z, 1.10+.10*j, .013+.006*j)
    for k in range(n):
        a = 2*math.pi*(k+.5*(j%2))/n
        if -math.sin(a) > .93-.03*j or math.sin(a) > .95: continue
        p = C_(a, z)
        e = V((pe.x,pe.y,p.z))
        r = (p-e).normalized()
        p = e+r*radios[round(a/(2*math.pi)*72)%72]
        q = T(p)@base((r+Rz@V((0,0,.22-.06*j))).normalized(), V((0,0,1))).to_4x4()@rot(u_(-2,2),u_(-2,2),u_(-2,2))
        bloque(q, (.0650,.0640,.0130), oro if (j+k)%2 == 0 else viejo, .24, .06, k+20*j, 11)
        aro(q@T((0,0,.0065)), .0190, .0036, viejo if (j+k)%2 == 0 else oro, .34, 24)
        remache(q@V((0,0,.0072)), .0084, jade)
        if j == 2:
            for x in (-.018,.0,.018):
                b = q@V((x,-.034,0))
                tubo([b, b+V((0,0,-.030))+r*.004, b+V((0,0,-.056))+r*.002], .0042, soga, n=8, seg=6, rug=.4)
q = T(C_(-math.pi/2,-.004,1.12))@base((Rz@V((0,-1,.06))).normalized(),V((0,0,1))).to_4x4()
pieza(q, [(.001,.020),(.022,.018),(.030,.008),(.046,.008),(.053,.016),(.064,.012),(.067,-.006),(.001,-.010)], oro, 48, .001)
for k in range(18): filo([(-.0090,.062),(0,.098 if k%2 == 0 else .080),(.0090,.062)], .007, oro if k%2 == 0 else viejo, q@rot(90,0,0)@rot(0,20*k,0), .4)
o = bola((0,0,0), 1)
o.matrix_world = q@T((0,0,.014))@Matrix.Diagonal((.0215,.0215,.0130,1))
o.data.materials.append(jade)
o.data.shade_smooth()
for k in range(12): remache(q@V((.038*math.cos(k*math.pi/6),.038*math.sin(k*math.pi/6),.010)), .0056, jade)

# ---------- rodillas, vendas y sandalias
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d, L = (to-ro).normalized(), (to-ro).length
    mw = T(ro.lerp(to,.10))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(mw, [(.058,0),(.070,.003),(.0705,.030),(.066,.052),(.056,.052)], viejo, 36, .002, s)
    for z, r in ((.005,.0735),(.048,.0690)): aro(mw@T((0,0,z)), r, .0060, oro, .12, 36)
    for g in range(9): remache(mw@V((.0705*math.sin(g*.46-1.84),.0705*math.cos(g*.46-1.84),.026)), .0082, jade)
    for k in range(12):
        g = k*math.pi/6
        n = mw.to_3x3()@V((math.sin(g),math.cos(g),0))
        penacho(mw@V((.066*math.sin(g),.066*math.cos(g),.050)), d+n*.34, n, .098*u_(.88,1.12), .0165, .06, 22, (lambda f: .16+.44*f) if k%2 else (lambda f: .26+.40*f+(.34 if f > .80 else 0)))
    venda(ro.lerp(to,.40), ro.lerp(to,.90), .056, .043, cuero, 7, .0125, s)
    aro(T(ro.lerp(to,.93))@base(d,V((0,-1,0))).to_4x4(), .0480, .0085, oro, .16, 34)
    pie = t.giro('tobillo.'+lado)
    bloque(T(to+pie@V((s*.010,-.056,-.070)))@pie.to_4x4(), (.098,.262,.016), cuero, .42, .03, 2, 16)
    for y, z, h_ in ((-.010,-.066,.046),(-.090,-.066,.018)):
        tubo([to+pie@V((s*.010-.047,y,z)), to+pie@V((s*.010-.040,y-.006,z+h_*.8)), to+pie@V((s*.010,y-.014,z+h_*1.35)), to+pie@V((s*.010+.040,y-.006,z+h_*.8)), to+pie@V((s*.010+.047,y,z))], .0085, cuero, n=26, seg=7, plano=.4, normal=lambda p: (p-(to+pie@V((s*.010,y,z)))).normalized())

haz(barbas, lambda f: .0021*(1-f)**.5+.0003, pluma, 5, 3, tonos)
haz(cañones, lambda f: .0030*(1-f)+.0005, caña, 8, 5)

# ---------- la vasija: barro con la carga dentro, cinchos de oro, cuerda y mecha encendida
def vasija(p, r, arriba, prende=True):
    M = T(p)@base(arriba.normalized(),V((0,-1,0))).to_4x4()
    k = r/.112
    pieza(M, [(.002,-.106*k),(.050*k,-.100*k),(.090*k,-.070*k),(.112*k,-.012*k),(.104*k,.046*k),(.070*k,.080*k),(.044*k,.092*k),(.040*k,.104*k)], vaso, 48, .0015)
    for z, a in ((-.040,.1085),(.022,.1140)): aro(M@T((0,0,z*k)), a*k, .0085*k, oro, .10, 44)
    aro(M@T((0,0,.104*k)), .050*k, .0100*k, oro, .26, 34)
    pieza(M, [(.046*k,.106*k),(.044*k,.118*k),(.020*k,.130*k),(.001,.132*k)], viejo, 28, .001)
    for g in range(4):
        h_ = [M@V((x*k*math.cos(g*math.pi/2+.5),x*k*math.sin(g*math.pi/2+.5),z*k)) for x, z in ((.020,-.108),(.096,-.068),(.117,-.012),(.109,.046),(.052,.100))]
        tubo(h_, .0048*k, soga, n=30, seg=6, rug=.3)
    for g in range(8): remache(M@V((.115*k*math.cos(g*math.pi/4),.115*k*math.sin(g*math.pi/4),-.009*k)), .0085*k, jade)
    q = [M@V((0,0,.128*k)), M@V((.012*k,-.004*k,.160*k)), M@V((.040*k,-.010*k,.184*k))]
    tubo(q, .0048*k, soga, n=16, seg=7, rug=.3)
    if prende:
        remache(q[-1], .0095*k, mecha)
        for _ in range(46):
            d = V((random.gauss(0,1),random.gauss(0,1),random.gauss(.75,1))).normalized()
            a = u_(.010,.030)
            tubo([q[-1]+d*a*.4, q[-1]+d*(a+u_(.012,.050)*k)], lambda f: .0018*(1-f)+.0003, mecha, n=3, seg=4)
        for _ in range(26): remache(q[-1]+V((random.gauss(.02,.045),random.gauss(0,.04),abs(random.gauss(.05,.055))))*k, u_(.0011,.0028), mecha)
    return p
if i == 0:
    palma = t.palma('right')
    foco = vasija(palma+n_*.092, .116, V((.10,-.16,1)))
elif i == 2:
    palma = t.palma('left')
    foco = vasija(palma+n_*.092, .114, V((-.10,-.10,1)))
    # El palo con la brasa, que llega hasta la mecha.
    L = (fin_-chisquero).length-.020
    tubo([chisquero-palo*.080, chisquero, chisquero+palo*L], lambda f: .0088*(1-.35*f), caña, n=24, seg=9, rug=.1)
    venda(chisquero+palo*(L-.075), chisquero+palo*L, .0085, .0110, soga, 6, .0070, 1)
    remache(chisquero+palo*(L+.006), .0125, mecha)
else:
    palma = t.palma('left')
    guarda = vasija(palma+n_*.088, .100, V((-.10,-.16,1)), False)
    foco = agarre+vuelo*.440+V((0,0,-.012))
    vasija(foco+vuelo*.030, .112, -vuelo)
    cuerda([agarre-vuelo*.060, agarre, agarre+vuelo*.12+V((0,0,-.004)), agarre+vuelo*.330], .0088, soga, 60, 3, 11)
    for g in range(3):
        x = vuelo.orthogonal().normalized()
        x = Matrix.Rotation(2*math.pi*g/3+.4, 3, vuelo)@x
        tubo([agarre+vuelo*.320, agarre+vuelo*.350+x*.030, agarre+vuelo*.385+x*.062, agarre+vuelo*.425+x*.094], .0046, soga, n=20, seg=6, rug=.3)
ojos = mira(t, VIOLETA, 3.2)

plato(alto=2.66, centro=1.12, res=(int((920,1100,860)[i]*esc),int(1280*esc)), cam_z=1.14, dist=5.4)
luz('AREA', (-1,-2.0,1.8), 165, (1,.86,.66), 1.0, (0,0,1.1))
luz('AREA', (.9,-2.2,.9), 26, (1,.88,.72), 1.0, (0,0,.8))
luz('POINT', foco+V((0,-.22,.02)), 2.2, VIOLETA, .06, grupo='f')
if i == 1: luz('POINT', guarda+V((0,-.20,.02)), 1.2, VIOLETA, .05, grupo='f')
luz('POINT', cara(.02,-.26,1.50), .28, VIOLETA, .06, grupo='f')
luz('POINT', corazon+V((0,-.12,0)), .9, VIOLETA, .05, grupo='f')
luz('AREA', (1.2,-.6,1.4), 9, VIOLETA, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.6,1.7), 26, VIOLETA, .8, (0,0,1.2), grupo='f')
tomas(f'guardia{i}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
