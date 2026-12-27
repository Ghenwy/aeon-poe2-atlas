"""Especialista filocortante, uno de los trascendidos vaales: carne muerta con capucha de oro, y hojas de acero donde tuvo los brazos y las piernas.
Al acecho, con una hoja baja y la otra en alto."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+631)
u_, V = random.uniform, Vector
t = Tropa((.360,.225,.080), (.052,.024,.010), cabeza=1.05, manos=1)
E, w = t.E, t.w
for lado, s in LADO.items(): E.J['brazo.'+lado].location.x += s*.030


def lleva(a, b, destino, mira):
    """Gira la articulación a para que b caiga hacia destino. Lo que sigue da igual: a partir de ahí es acero."""
    t.orienta(a, base(V(destino)-w(a), V(mira))@base(E.P[b][0]-E.P[a][0], V((0,-1,0))).transposed())
    return w(b)


E.J['raiz'].location.z += .185
posar(E, {'raiz': (0,0,-24), 'pelvis': (15,-3,0), 'lum1': (6,3,5), 'lum3': (6,3,5), 'torax': (7,5,11), 'cer1': (-11,-2,4), 'craneo': (-14,-6,10), 'mandibula': (17,0,0)})
rodillas = {'left': (.330,-.260,.810), 'right': (-.330,.060,.720)}
puntas = {'left': V((.505,-.250,0)), 'right': V((-.640,.350,0))}
codos = {'left': (.460,-.300,1.330), 'right': (-.470,-.150,1.660)}
hojas_ = {'left': V((.62,-.30,-.72)), 'right': V((-.80,-.10,.59))}
cortes = {'left': V((.72,-.35,.62)), 'right': V((-.59,-.35,-.80))}
for lado, s in LADO.items():
    lleva('cadera.'+lado, 'rodilla.'+lado, rodillas[lado], (s*.4,-1,.3))
    lleva('rodilla.'+lado, 'tobillo.'+lado, puntas[lado], (s*.2,-1,.1))
    lleva('brazo.'+lado, 'codo.'+lado, codos[lado], (0,-1,0))
    lleva('codo.'+lado, 'muneca.'+lado, w('codo.'+lado)+hojas_[lado], cortes[lado])
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+t.giro('pelvis')@V((x,y,z))
VIOLETA = (.36,.13,1)

oro = metal('oro', (.600,.365,.110), (.200,.096,.034), .32, .60)
viejo = metal('oro viejo', (.350,.200,.070), (.100,.048,.021), .42, .54)
talla = metal('madera dorada', (.480,.275,.085), (.185,.090,.032), .46, .50)
hondo = metal('surco', (.050,.026,.012), (.020,.010,.006), .75, .4)
acero = metal('acero', (.330,.338,.350), (.110,.096,.092), .30, .64)
mate_ = metal('acero mate', (.300,.308,.320), (.150,.146,.148), .44, .44)
canto = metal('filo', (.700,.700,.690), (.300,.260,.240), .18, .70)
sillar = metal('piedra', (.300,.305,.310), (.150,.146,.145), .62, .42)
cuero = metal('cuero', (.075,.042,.026), (.022,.012,.008), .56, .48)
soga = metal('soga', (.330,.265,.165), (.110,.080,.048), .9, .5)
calavera = mat.hueso('calavera', claro=(.560,.440,.280), oscuro=(.110,.060,.032))
paño = tela('paño', (.014,.070,.066), (.004,.018,.020), .56)
for n in paño.node_tree.nodes:  # jirones largos, y no solo en el bajo
    if n.type == 'MATH' and n.operation == 'POWER': n.inputs[1].default_value = 1.7
forro = tela('forro', (.012,.050,.048), (.004,.016,.017), 0)
piel = cuero_vivo('piel', (.098,.066,.050), (.034,.022,.019), .50, 150)
musculo = carne_viva()
pluma = pelaje('pluma', (0,(.003,.009,.016)), (.34,(.005,.036,.056)), (.62,(.012,.108,.118)), (.84,(.036,.205,.185)), (1,(.300,.370,.340)))
pluma.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .36
caña = metal('cañón', (.24,.22,.17), (.10,.08,.06), .5, .1)
viva = ardiente('piedra viva', (.120,.124,.132), VIOLETA, 6, 20, .034, .10)
runa = luminoso('runa', VIOLETA, 3.4)


def hoja(puntos, corta, ancho, grueso, m, n=110, mella=.002, sem=0):
    """Hoja larga con lomo, mesa y filo. corta: hacia dónde mira el filo. El filo va aparte, más claro y con mellas."""
    o, cuerpo_, filo_ = curva(puntos, n), [], []
    for k, p in enumerate(o):
        f = k/(n-1)
        d = (o[min(k+1,n-1)]-o[max(k-1,0)]).normalized()
        y = (corta-d*d.dot(corta)).normalized()
        z = d.cross(y)
        a, g = ancho(f), grueso*(1-.72*f)
        m_ = mella*(noise.noise(V((f*38,sem,3)))+7*max(0,noise.noise(V((f*13,sem,9)))-.36))
        cuerpo_.append([p-y*a*.34+z*g*.62, p+y*a*.18+z*g, p+y*a*.46+z*g*.40, p+y*a*.46-z*g*.40, p+y*a*.18-z*g, p-y*a*.34-z*g*.62])
        filo_.append([p+y*a*.455+z*g*.42, p+y*(a*.66-abs(m_)*min(1,a/.05)), p+y*a*.455-z*g*.42])
    for tiras, x in ((cuerpo_, m), (filo_, canto)):
        q = len(tiras[0])
        vs = [v for corte in tiras for v in corte]
        fs = [(k*q+j, k*q+(j+1)%q, (k+1)*q+(j+1)%q, (k+1)*q+j) for k in range(n-1) for j in range(q)]
        objeto('hoja', vs, fs+[tuple(range(q))[::-1], tuple(range((n-1)*q, n*q))], x, suave=False)


# ---------- carne: del pecho a los codos y a las rodillas. De ahí en adelante no queda
c = atleta(t)
def sobra(p):
    for a, b, ancho in [(w('codo.'+l), w('muneca.'+l), .16) for l in LADO]+[(w('rodilla.'+l), w('tobillo.'+l), .17) for l in LADO]:
        d = (b-a).normalized()
        f = (p-a).dot(d)
        if f > .012 and (p-a-d*f).length < ancho: return True
    return False
def muslo(p):
    for l in LADO:
        a, b = w('cadera.'+l), w('rodilla.'+l)
        f = (p-a).dot(b-a)/(b-a).length_squared
        if f > .16 and (p-a.lerp(b,f)).length < .13: return True
    return False
c.l = [m for m in c.l if not sobra(m.translation) and not muslo(m.translation)]
cuerpo = c.funde('cuerpo', piel, .0034, 9, .0010, None, ((.034,.0012),(.012,.0005)))
# Los muslos no tienen piel: cada músculo, por separado.
c = Carne()
for lado, s in LADO.items():
    ca, ro = w('cadera.'+lado), w('rodilla.'+lado)
    d = (ro-ca).normalized()
    fx = V((0,-1,0))
    fx = (fx-d*d.dot(fx)).normalized()
    fy = d.cross(fx)
    c.tramo(ca.lerp(ro,.06), ro, .080, .050, .06)
    for g, a0, b0, r in ((-.75,.02,.95,.035),(0,.02,.88,.034),(.75,.04,.97,.035),(1.7,.02,.92,.030),(-1.7,.02,.92,.030),(2.7,.02,.94,.030),(-2.7,.02,.94,.030)):
        e = fx*math.cos(g)+fy*math.sin(g)
        c.tramo(ca.lerp(ro,a0)+e*.066, ca.lerp(ro,b0)+e*.041, r, .015, .40)
muslos = c.funde('muslos', musculo, .0032, 4, .0010)
fibras(muslos, c.ejes)
for x in muslos.data.attributes['tendon'].data: x.value *= .35
E.quitar(r'^(?!.*(?:frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|mandible|tooth)).*$')
B = malla(cuerpo, muslos)

# ---------- capucha de oro, en ojiva, con el forro dentro
entre_ = lambda v, l: next(a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0]) for a, b in zip(l, l[1:]) if v <= b[0])
RX = [(0,.008),(.08,.040),(.18,.076),(.34,.115),(.52,.139),(.72,.153),(1,.180)]
RY = [(0,.012),(.08,.056),(.18,.092),(.34,.122),(.52,.138),(.72,.143),(1,.152)]
CY = [(0,-.082),(.18,-.044),(.45,-.010),(1,.014)]
AB = [(0,0),(.150,0),(.20,9),(.34,22),(.60,32),(.85,37),(1,39)]
def capucha(a, v, k=1.):
    g = D(entre_(v, AB))
    g += (2*math.pi-2*g)*a
    return K(entre_(v, RX)*k*math.sin(g), entre_(v, CY)-entre_(v, RY)*k*math.cos(g), 1.835-.430*v-(1-k)*.10)
def chapa_(sup, m, na, nv, grueso):
    vs = [sup(a/na, v/nv) for v in range(nv+1) for a in range(na+1)]
    fs = [(v*(na+1)+a, v*(na+1)+a+1, (v+1)*(na+1)+a+1, (v+1)*(na+1)+a) for v in range(nv) for a in range(na)]
    o = objeto('chapa', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = grueso
    return o
chapa_(capucha, viejo, 80, 60, .006)
o = chapa_(lambda a, v: capucha(a, .06+.94*v, .90), forro, 60, 40, .004)
u__ = o.data.uv_layers.new(name='UVMap')
borde = [capucha(1, .160+.84*k/16) for k in range(16,-1,-1)]+[capucha(0, .160+.84*k/16) for k in range(17)]
tubo(borde, .0095, oro, n=150, seg=10)
tubo([capucha(k/14, .995) for k in range(15)], .0085, oro, n=120, seg=9)
centro_ = K(0,0,1.56)
fuera_c = lambda p: (p-centro_).normalized()
# La greca del borde: escalones que siguen a la ojiva.
o_ = curva(borde, 31)
for k, p in enumerate(o_):
    if k in (0,30): continue
    d = (o_[k+1]-o_[k-1]).normalized()
    n = fuera_c(p)
    n = (n-d*d.dot(n)).normalized()
    a = .0150 if k%2 else .0240
    bloque(T(p+n*(a*.5+.004))@base(n, d).to_4x4(), (.0135,.0175,a+.008), oro if k%2 else viejo, .22, .05, k, 8)
sobre = lambda a, v, alza=.0085: capucha(a, v)+fuera_c(capucha(a, v))*alza
for g in (-1,1):
    en_ = lambda a, v: (a if g < 0 else 1-a, v)
    # Rombos en las dos hojas de delante, y un aspa a cada lado.
    for v in (.44,.62,.80):
        for q in ([(.035,v),(.080,v-.085),(.125,v)], [(.035,v),(.080,v+.085),(.125,v)]): tubo([sobre(*en_(*x)) for x in q], .0052, oro, n=26, seg=8)
        p = sobre(*en_(.080,v), .006)
        remache(p, .0125, sillar)
        aro(T(p)@base(fuera_c(p), V((0,0,1))).to_4x4(), .0170, .0042, oro, .3, 24)
    for q in ([(.140,.36),(.150,.60),(.150,.99)], [(.165,.42),(.290,.70),(.410,.99)], [(.165,.99),(.290,.70),(.420,.36)], [(.115,.26),(.250,.22),(.500,.20)]): tubo([sobre(*en_(*x)) for x in q], .0060, oro, n=50, seg=8)
    p = sobre(*en_(.290,.70), .007)
    remache(p, .0155, sillar)
    aro(T(p)@base(fuera_c(p), V((0,0,1))).to_4x4(), .0215, .0050, oro, .3, 26)
tubo([sobre(.5, v) for v in (0,.1,.25,.45,.7,.98)], lambda f: .0115-.003*f, oro, n=60, seg=10)
cima = capucha(0, 0)
filo([(-.016,-.030),(-.020,.008),(0,.050),(.020,.008),(.016,-.030)], .011, oro, T(cima+Rc@V((0,-.004,.004)))@Rc.to_4x4()@rot(12), .45)

plumas = Plumas()
for fila, (n, largo, ancho, y, sube) in enumerate(((17,.520,.054,.20,1.0), (18,.400,.048,.42,.95), (15,.260,.038,.75,.85))):
    for k in range(n):
        g = (k-(n-1)/2)*(2.75+.25*fila)/(n-1)+u_(-.035,.035)
        d = Rc@V((math.sin(g)*1.05, y+.10*(k%2), math.cos(g)*sube))
        a = .5+.16*math.sin(g)
        p = capucha(a, .13+.36*abs(math.sin(g))+.09*fila, 1.0)
        plumas.pon(p, d, Rc@V((u_(-.2,.2),-1,.35)), (largo-.110*(abs(g)/1.4)**2)*u_(.90,1.08), ancho, .34, 140-26*fila, lambda f: .10+.50*f+(.34 if f > .90 else 0))

# ---------- cuello y pecho: medallón de piedra viva con sus costillas de oro
def torso(a, z, alza=.012):
    """Punto sobre el tronco, por ángulo y altura en reposo, apoyado en la carne."""
    e = P(0,.010,z)
    d = Rt@V((math.cos(a),math.sin(a),0))
    h = B.ray_cast(e+d*.40, -d, .40)
    return (h[0] if h[0] is not None else e+d*.13)+d*alza, d
p, d = torso(-math.pi/2, 1.300, .020)
arr = (Rt@V((0,0,1))).normalized()
M = T(p)@base((d+arr*.10).normalized(), arr).to_4x4()
pieza(M, [(.001,.006),(.044,.006),(.049,.016),(.058,.018),(.066,.010),(.076,.008),(.080,-.004),(.074,-.014),(.001,-.014)], oro, 48, .001)
for k in range(16): filo([(-.0125,.070),(-.0100,.088),(0,.096),(.0100,.088),(.0125,.070)], .010, oro if k%2 == 0 else viejo, M@rot(90,0,0)@rot(0,22.5*k,0), .35)
o = bola((0,0,0), 1)
o.matrix_world = M@T((0,0,.008))@Matrix.Diagonal((.046,.046,.015,1))
o.data.materials.append(viva)
o.data.shade_smooth()
foco = M@V((0,0,.026))
for s in (-1,1):
    for k in range(3):
        l_ = [torso(-math.pi/2+s*g, 1.336-.032*k, .017)[0] for g in (.42,.62,.84,1.06)]
        tubo(l_, .0118, oro if k%2 == 0 else viejo, n=30, seg=9, plano=.62, normal=lambda q: (q-P(0,.01,1.30)).normalized())
        for q in l_[1:]: remache(q+(q-P(0,.01,1.30)).normalized()*.008, .0050, sillar)
    l_ = [torso(-math.pi/2+s*1.10, z, .019)[0] for z in (1.372,1.336,1.300,1.262,1.232)]
    tubo(l_, .0098, oro, n=36, seg=9)
    tubo([torso(-math.pi/2+s*g, z, .014)[0] for g, z in ((.10,1.400),(.45,1.395),(.95,1.380))], .0110, viejo, n=30, seg=8)
for k in range(3): tubo([torso(2*math.pi*j/20, 1.452-.015*k-.030*max(0,-math.sin(2*math.pi*j/20)), .006)[0] for j in range(21)], .0082, soga if k == 1 else cuero, n=120, seg=7, plano=.5, normal=lambda q: (q-P(0,.01,q.z)).normalized())

# El espinazo es de acero, y dos tendones lo atan a la capucha.
for k in range(10):
    z = 1.075+.036*k
    p, d = torso(math.pi/2, z, .004)
    q = T(p)@base(d, arr).to_4x4()
    bloque(q@T((0,0,.006)), (.046-.002*k,.027,.030), acero if k%2 else sillar, .22, .06, k, 10)
    filo([(-.010,-.006),(0,.040-.001*k),(.010,-.006)], .0085, viejo, q@T((0,0,.020))@rot(90,0,0), .4)
    if k%3 == 1:
        for g in (-1,1): remache(q@V((g*.0165,0,.0195)), .0048, runa)
for s in (-1,1):
    tubo([torso(math.pi/2+s*.20, 1.110, .004)[0], torso(math.pi/2+s*.34, 1.230, .010)[0], torso(math.pi/2+s*.40, 1.360, .012)[0], capucha(.5-s*.07, .97)], .0085, acero, n=60, seg=9)
    for z in (1.17,1.30): remache(torso(math.pi/2+s*(.27 if z < 1.2 else .37), z, .009)[0], .0140, viejo)

# ---------- hombreras: dos alas de oro que suben hacia fuera, con sus espigas
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    eje = [P(s*.050,-.060,1.425), P(s*.105,-.010,1.440), ho+Rt@V((s*.005,.0,.108)), ho+Rt@V((s*.100,.0,.128)), ho+Rt@V((s*.168,.0,.205))]
    LA = [(0,.050),(.25,.092),(.5,.132),(.75,.112),(1,.040)]
    linea = curva(eje, 41)
    atras = Rt@V((0,1,0))
    def ala(u, v):
        k = u*40
        j = min(39, int(k))
        p = linea[j].lerp(linea[j+1], k-j)
        d = (linea[j+1]-linea[j]).normalized()
        n = atras.cross(d)*(1 if s > 0 else -1)
        n = n.normalized() if n.dot(Rt@V((0,0,1))) > 0 else -n.normalized()
        g = 2*v-1
        a = entre_(u, LA)
        return p+atras*g*a-n*a*(.62-.30*u)*abs(g)**2.2, n, d
    chapa_(lambda a, v: ala(a, v)[0], viejo, 40, 26, .009)
    for v in (0,1): tubo([ala(k/12, v)[0] for k in range(13)], .0088, oro, n=70, seg=9)
    tubo([ala(k/12, .5)[0]+ala(k/12, .5)[1]*.004 for k in range(13)], .0078, oro, n=70, seg=9)
    tubo([ala(1, v/8)[0] for v in range(9)], .0088, oro, n=30, seg=9)
    for g in (-1,1):
        # La greca de cada cara: un zigzag con una piedra en cada hueco.
        fuera_a = lambda a, v: ala(a, v)[1]*.62+atras*g*.78
        z_ = [(.10,.5+g*.42),(.22,.5+g*.14),(.38,.5+g*.42),(.54,.5+g*.12),(.70,.5+g*.40),(.84,.5+g*.12)]
        for x, y in zip(z_, z_[1:]): tubo([ala(x[0]+(y[0]-x[0])*f, x[1]+(y[1]-x[1])*f)[0]+fuera_a(x[0]+(y[0]-x[0])*f, x[1]+(y[1]-x[1])*f)*.0100 for f in (0,.33,.67,1)], .0058, oro, n=20, seg=8)
        for a, v in ((.24,.5+g*.33),(.55,.5+g*.31)):
            p, n, d = ala(a, v)
            n = fuera_a(a, v).normalized()
            remache(p+n*.0095, .0150, sillar)
            aro(T(p+n*.0085)@base(n, d).to_4x4(), .0200, .0045, oro, .3, 24)
    for a, v, l_ in ((.46,.10,.050),(.72,.06,.056),(.98,.12,.050),(.72,.94,.052),(.98,.88,.046)):
        p, n, d = ala(a, v)
        n = (n+d*.35).normalized()
        q = T(p)@base(n, d).to_4x4()
        bloque(q@T((0,0,l_*.45)), (.0150,.0190,l_), oro, .2, .05, a, 9)
        bloque(q@T((0,0,l_*.98)), (.0170,.0520,.0170), oro, .2, .05, a+3, 10)

    # El brazo: correas, la bisagra y la hoja con su vaina de madera dorada
    e = (co-ho).normalized()
    for f in (.52,.74): venda(ho.lerp(co,f), ho.lerp(co,f+.10), .054, .051, cuero, 3, .0105, s+f)
    d = hojas_[lado].normalized()
    y = (cortes[lado]-d*d.dot(cortes[lado])).normalized()
    x = d.cross(y)
    en = lambda a, b, h: co+d*a+y*b+x*h
    remache(co+e*.012, .050, acero)
    for g in (-1,1):
        q = T(co+e*.012+x*g*.046)@base(x*g, d).to_4x4()
        pieza(q, [(.001,.012),(.020,.012),(.026,.006),(.038,.004),(.040,-.010),(.001,-.012)], oro if g > 0 else viejo, 28)
    hoja([en(-.060,.006,0), en(.18,.020,0), en(.45,.022,0), en(.72,.002,0), en(.965,-.060,0)], y, lambda f: .150*(1-.10*f)*(1-max(0,(f-.60)/.40)**2.0)+.004, .0150, acero, 150, .0024, s*3.1)
    # La vaina recoge el lomo y se abre en el codo como una flor.
    lomo = [en(-.120,-.040,0), en(-.030,-.036,0), en(.14,-.030,0), en(.34,-.030,0), en(.50,-.036,0), en(.585,-.044,0)]
    VA = [(0,.072),(.14,.060),(.32,.0465),(.60,.0440),(.88,.0400),(.965,.0280),(1,.006)]
    tubo(lomo, lambda f: entre_(f, VA), talla, n=90, seg=28, plano=.80, normal=lambda q: x, rug=.05, sem=s)
    for f, r in ((.335,.0520),(.64,.0490),(.865,.0460)):
        p = curva(lomo, 60)[int(f*59)]
        q = T(p)@base(d, x).to_4x4()@Matrix.Diagonal((1,.82,1,1))
        aro(q, r, .0095, oro, .22, 36)
    for k in range(7):
        g = 2*math.pi*k/7+.2
        n = y*math.cos(g)+x*math.sin(g)*.85
        p = co+d*(-.020)-y*.037+n*.054
        q = T(p)@base(-(d-n*.30).normalized(), n).to_4x4()
        filo([(-.024,-.075),(-.031,.020),(-.022,.075),(0,.128),(.022,.075),(.031,.020),(.024,-.075)], .0085, talla if k%2 else oro, q, .40)
    for g in (-1,1):
        for a, b, h in ((.17,-.052,.030),(.27,-.018,.034),(.37,-.052,.030),(.45,-.020,.031)):
            tubo([en(a-.045,b,g*h), en(a,b+.012,g*(h+.0045)), en(a+.045,b-.004,g*h)], lambda f: .0052*math.sin(math.pi*min(1,max(0,f*.94+.03)))+.0008, hondo, n=22, seg=6)
        for k in range(5):
            q = T(en(.645+.052*k,.004-.006*k*k*.5,g*(.0125-.0014*k)))@base(x*g, d).to_4x4()
            filo([(-.0062,0),(0,.0165-.0014*k),(.0062,0),(0,-.0165+.0014*k)], .0022, runa, q@rot(90,0,0), .3)

    # ---------- la pierna: muslo con argollas, tacón de piedra y la hoja que pisa
    ca, ro, pt = w('cadera.'+lado), w('rodilla.'+lado), puntas[lado]
    a_ = (ro-ca).normalized()
    b_ = (pt-ro).normalized()
    fr = V((s*.10,-1,.12))
    fr = (fr-b_*b_.dot(fr)).normalized()
    la = b_.cross(fr)
    if la.x*s < 0: la = -la
    L = (pt-ro).length
    q = T(ro-a_*.060)@base(a_, fr).to_4x4()
    pieza(q, [(.066,-.012),(.073,-.004),(.072,.020),(.064,.036),(.056,.038)], acero, 34, .0015, s)
    aro(q@T((0,0,.004)), .0760, .0085, oro, .16, 34)
    remache(ro, .056, acero)
    for g in (-1,1): pieza(T(ro+la*g*.050)@base(la*g, fr).to_4x4(), [(.001,.012),(.018,.012),(.026,.006),(.037,.004),(.039,-.012),(.001,-.012)], oro, 28)
    Mb = T(ro)@base(-b_, -fr).to_4x4()
    bloque(Mb@T((0,-.004,-.095)), (.086,.074,.150), sillar, .20, .05, s, 16)
    bloque(Mb@T((0,-.004,-.176)), (.100,.086,.030), acero, .20, .05, s+4, 14)
    hoja([ro+b_*.15-la*.006, ro+b_*.30-la*.018, ro+b_*(L*.62)-la*.030, ro+b_*(L*.84)-la*.022, pt], la, lambda f: (.150-.034*f)*(1-max(0,(f-.52)/.48)**1.9)+.006, .0240, mate_, 120, .0022, s*5.3)
    for f in (.47,.66):
        p = ro+b_*(L*f)-la*(.024-.02*abs(f-.55))
        tubo([p+la*g for g in (-.098,-.050,0,.060,.120)], lambda f: .0125 if .04 < f < .96 else .0090, talla, n=40, seg=12, rug=.05)
        for g in (-.052,.084): aro(T(p+la*g)@base(la, fr).to_4x4(), .0185, .0050, viejo, .3, 22)
    for k in range(3):
        for g in (-1,1):
            q = T(ro+b_*(L*(.300+.050*k))-la*.012+fr*g*.0235)@base(fr*g, b_).to_4x4()
            filo([(-.0062,0),(0,.0150),(.0062,0),(0,-.0150)], .0022, runa, q@rot(90,0,0), .3)

# ---------- cinto con la calavera, placas atadas con cuerda y el paño hecho jirones
C_ = lambda a, z=0, r=1: bajo(.170*r*math.cos(a), .142*r*math.sin(a), .080+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .148, (1.06,.80,.9))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .092), capsula(w('rodilla.'+lado), puntas[lado], .062)]
for g, (a0, ancho, largo) in enumerate(((-math.pi/2,.200,.80),(math.pi/2,.230,.84),(-math.pi/2+1.15,.085,.40),(-math.pi/2-1.15,.080,.44),(math.pi/2+.85,.095,.52),(math.pi/2-.85,.090,.48))):
    ini, sale = C_(a0,-.010,1.03), redondo(C_(a0))
    o = cinta(lambda v: ini+V((0,0,-largo*v))+sale*(.016+.05*v)+V((0,.035*v*v,0)), lambda v: ancho*(1-.18*v), paño, lambda v: sale, lambda v: 1 if v < .05 else 0, cu, nu=24, nv=90, sem=g*3+i, cuadros=34)
    # Los pliegues: la tira cae recta y se ondula después.
    for k, x in enumerate(o.data.vertices):
        u, v = k%25/24, k//25/90
        x.co += sale*min(1,v*3)*(.052*noise.noise(V((ancho*u*21,v*1.1,g*7+i)))+.020*noise.noise(V((ancho*u*55,v*2.2,g*7+i+40))))
quita(cu)
tubo([C_(2*math.pi*j/18, .004*math.sin(j*1.3), 1.03) for j in range(19)], .0360, cuero, n=120, seg=10, plano=.30, normal=redondo, rug=.05)
for z in (-.030,.030): tubo([C_(2*math.pi*j/18, z+.004*math.sin(j*1.3), 1.07) for j in range(19)], .0075, oro, n=120, seg=8)
for j in range(3):
    for k in range(-3,4):
        for s in (-1,1):
            a = -math.pi/2+s*(.62+.36*(k+3)+.10*(j%2))
            if k > 2-j or (j == 0 and k == -3): continue
            p = C_(a, -.030-.062*j, 1.13+.10*j)
            n = redondo(p)
            q = T(p)@base((n+V((0,0,.24))).normalized(), V((0,0,1))).to_4x4()@rot(u_(-5,5),u_(-5,5),u_(-6,6))
            bloque(q, (.0620,.0470,.0130), oro if (j+k)%2 == 0 else viejo, .22, .07, k+9*j+s, 10)
            for x_ in (-.016,.016): tubo([q@V((x_,.014,.008)), q@V((x_*.9,.034,.006)), q@V((x_*1.1,.052,-.002))], .0030, soga, n=12, seg=5)
p = C_(-math.pi/2, -.036, 1.0)+Rz@V((0,-.076,0))
m_ = T(p)@Rz.to_4x4()@rot(7,0,0)@Matrix.Scale(.80,4)@T(-CC)
for x in craneo(t.H):
    x.materials.clear()
    x.materials.append(calavera)
    pon(x, m_)
for s in (-1,1): tubo([C_(-math.pi/2+s*.62,.004,1.12), p+Rz@V((s*.058,.020,.050)), p+Rz@V((s*.030,-.010,.072)), p+Rz@V((0,-.020,.076))], .0052, soga, n=40, seg=6, rug=.3)

plumas.cierra(pluma, caña)
# Las dos ascuas del fondo de las cuencas.
ojos = []
for x in (-.0315,.0315):
    remache(K(x,-.0660,1.5400), .0080, luminoso('ojo', VIOLETA, 6))
    ojos.append(K(x,-.082,1.5400))

plato(alto=2.66, centro=1.12, res=(int(1240*esc),int(1280*esc)), cam_z=1.14, dist=5.4)
luz('AREA', (-1,-2.0,1.9), 185, (1,.86,.66), 1.0, (0,0,1.2))
luz('AREA', (.9,-2.2,.9), 30, (1,.88,.72), 1.0, (0,0,.8))
luz('POINT', foco+(M.to_3x3()@V((0,0,1)))*.10, 1.1, VIOLETA, .05, grupo='f')
luz('POINT', K(0,-.175,1.500), .10, VIOLETA, .05, grupo='f')
luz('AREA', (1.2,-.6,1.4), 10, VIOLETA, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.6,1.8), 28, VIOLETA, .8, (0,0,1.2), grupo='f')
tomas(f'filocortante{i}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
