"""El Monje, Acólito de Chayula, y su Protector de la Llama.
0: el Monje, en equilibrio sobre un pie, con el bastón en alto y una llama morada en la palma. La Máscara hueca, de corteza y raíces, le tapa la cara.
1 y 2: el Protector, un maestro encapuchado, de barba larga y piel de ceniza que arde por dentro. Espera con el bastón plantado o entra con él."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import cuero_vivo, pelaje
from arena import granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+311)
u_, V = random.uniform, Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.18)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.012
    E.J['cadera.'+lado].location.x += s*.006
def pierna(lado, tobillo, rodilla, baja, giro=0):
    t._dos_huesos('cadera.'+lado, 'rodilla.'+lado, 'tobillo.'+lado, V(tobillo), V(rodilla), V((0,-1,0)))
    t.orienta('tobillo.'+lado, (rot(0,0,giro)@rot(baja)).to_3x3())
if i == 0:
    E.J['raiz'].location.z -= .030
    posar(E, {'raiz': (0,0,12), 'pelvis': (-4,0,0), 'lum1': (-2,3,-3), 'lum3': (-2,3,-3), 'torax': (-3,4,-7), 'cer1': (4,-2,3), 'craneo': (5,-5,5)})
    t.pisa('left', .035, -.010, 22)
    pierna('right', (-.105,-.330,.600), (-.40,-1,.55), 52, -12)
    mango, eje = V((-.250,-.090,1.840)), V((1,-.16,.30)).normalized()
    t.agarra('right', mango, eje, V((-1,.15,-.10)), 70)
    ofrece(t, 'left', V((.475,-.345,1.255)), V((.35,.30,-1)), V((.42,-.90,.16)), V((-.05,-.20,1)), 20)
    abajo, arriba = .80, 1.00
elif i == 1:
    E.J['raiz'].location.z -= .035
    posar(E, {'raiz': (0,0,-14), 'pelvis': (2,0,0), 'lum1': (3,2,3), 'lum3': (3,2,3), 'torax': (4,3,6), 'cer1': (4,0,2), 'craneo': (9,-2,7)})
    t.pisa('left', .235, -.120, 26)
    t.pisa('right', -.190, .110, -34)
    mango, eje = V((-.440,-.150,1.180)), V((-.05,-.03,1)).normalized()
    t.agarra('right', mango, eje, V((-1,.45,-.40)), 68)
    ofrece(t, 'left', V((.130,-.345,1.180)), V((1,.20,-.60)), V((-.14,-.12,1)), V((-1,-.20,0)), 6)
    abajo, arriba = 1.12, .84
else:
    E.J['raiz'].location.z -= .150
    posar(E, {'raiz': (4,0,30), 'pelvis': (6,0,0), 'lum1': (5,0,-4), 'lum3': (5,0,-4), 'torax': (7,2,-8), 'cer1': (-6,0,-4), 'craneo': (-8,-2,-8)})
    t.pisa('left', .330, -.360, 24)
    t.pisa('right', -.300, .330, -48, 14)
    mango, eje = V((-.200,-.110,1.060)), V((.68,-.46,.36)).normalized()
    t.agarra('right', mango, eje, V((-1,.60,.10)), 68)
    t.agarra('left', mango+eje*.47, eje, V((1,.20,-.80)), 68)
    abajo, arriba = .62, 1.12
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
LUZ = (.50,.09,1)

madera = metal('madera', (.120,.066,.036), (.036,.019,.011), .50, .48)
bronce = metal('bronce', (.44,.27,.12), (.13,.062,.028), .34, .62)
cuero = metal('cuero', (.085,.046,.028), (.026,.014,.009), .60, .48)
if i == 0:
    piel = cuero_vivo('piel', (.300,.165,.098), (.150,.076,.045), .42, 170)
    paño = tela('paño', (.165,.022,.026), (.044,.008,.011), .62)
    faja_ = tela('faja', (.460,.225,.048), (.165,.066,.016), .42)
    calza = tela('calza', (.060,.046,.054), (.020,.015,.019), 0)
    venda_ = metal('venda', (.43,.35,.25), (.17,.12,.075), .92, .5)
else:
    piel = ardiente('ceniza', (.118,.108,.112), LUZ, 3.4, 9, .020, .12)
    paño = tela('paño', (.060,.026,.080), (.018,.009,.026), .66)
    faja_ = tela('faja', (.270,.235,.225), (.090,.076,.076), .50)
    calza = tela('calza', (.040,.034,.044), (.014,.012,.016), 0)
    venda_ = metal('venda', (.235,.205,.200), (.080,.066,.066), .92, .5)

# ---------- cuerpo de quien entrena a diario, calzas sueltas y vendas
cuerpo = atleta(t).funde('cuerpo', piel, .0036, 7, 0, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'), ((.030,.0020),))
cabeza = rostro(t, piel, .0028, .30 if i == 0 else .55)
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.010,0,.02)), ro, .106, .082, .05)
    c.tramo(ro, ro.lerp(to,.40), .082, .074, .10)
c.tramo(bajo(0,0,.085), bajo(0,0,-.05), .124, .124, 0, (1.16,.84,1), Rz)
calzas = c.funde('calzas', calza, .0068, 6, 0, None, ((.045,.018),(.014,.005)))
for lado, s in LADO.items():
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    venda(ro.lerp(to,.40), ro.lerp(to,.97), .057, .042, venda_, 10, .0110, s)
    co, mu = w('codo.'+lado), w('muneca.'+lado)
    venda(co.lerp(mu,.30), co.lerp(mu,.99), .0475, .0315, venda_, 10, .0098, s+3)
    q = sum((w(f'd{k}0.{lado}') for k in range(1,5)), V())/4
    venda(mu.lerp(q,.12), mu.lerp(q,.74), .0325, .0385, venda_, 3, .0080, s)
Mi, rep = E.J['craneo'].matrix_world.inverted(), E.P['craneo'][0]
reposo = lambda p: Mi@p+rep
palma = t.palma('left')
E.quitar('.')
B = malla(cuerpo, calzas)

# ---------- paño ancho ceñido al cuerpo, con los pliegues a lo largo
def banda(puntos, ancho, m, alza=.008, pliegues=3.5, nu=170, nv=30, sem=0):
    o = curva(puntos, nu+1)
    G = []
    for k, p in enumerate(o):
        d = (o[min(k+1,nu)]-o[max(k-1,0)]).normalized()
        h = B.find_nearest(p)
        x = d.cross(h[1]).normalized()
        G.append([p+x*(j/nv-.5)*ancho(k/nu) for j in range(nv+1)])
    for vez in range(3):
        for k in range(nu+1):
            for j in range(nv+1):
                h = B.find_nearest(G[k][j])
                f = math.sin(j/nv*math.tau*pliegues+1.8*noise.noise(V((k/nu*5,j/nv*2,sem))))
                G[k][j] = h[0]+h[1]*(alza+.0060*f+.0055*noise.noise(V((k/nu*14,j/nv*5,sem+7))))
        # Lo que tira de un sitio a otro no se mete en los huecos: la tela salva los hoyos del músculo.
        for _ in range(3): G = [[(G[max(k-1,0)][j]+G[k][j]*2+G[min(k+1,nu)][j]+G[k][max(j-1,0)]+G[k][min(j+1,nv)])/6 for j in range(nv+1)] for k in range(nu+1)]
    vs = [saca(B, p, alza*.6) for f in G for p in f]
    fs = [(k*(nv+1)+j, k*(nv+1)+j+1, (k+1)*(nv+1)+j+1, (k+1)*(nv+1)+j) for k in range(nu) for j in range(nv)]
    q = objeto('banda', vs, fs, m)
    l = q.data.uv_layers.new(name='UVMap')
    for c_ in q.data.polygons:
        for li in c_.loop_indices:
            n = q.data.loops[li].vertex_index
            l.data[li].uv = (n//(nv+1)/nu*2.2, .10+.55*abs((n%(nv+1))/nv*2-1)**6)
    q.modifiers.new('g', 'SOLIDIFY').thickness = .006
    return q
def cruzada(s, sube=0):
    """De un hombro a la cadera contraria, y vuelta por la espalda."""
    return [P(s*x,y,z+sube) for x, y, z in ((.070,.085,1.405),(.092,.000,1.436),(.074,-.085,1.368),(.012,-.135,1.258),(-.070,-.125,1.150),(-.136,-.060,1.072),(-.152,.020,1.052),(-.112,.095,1.092),(-.030,.130,1.190),(.040,.122,1.310),(.074,.082,1.408))]
if i == 0: bandas = [banda(cruzada(1), lambda u: .118+.062*math.sin(math.pi*min(1,u*1.05)), paño, .009, 4)]
else: bandas = [banda(cruzada(-1), lambda u: .150+.050*math.sin(math.pi*u), paño, .008, 4, sem=3), banda(cruzada(1), lambda u: .156+.056*math.sin(math.pi*u), paño, .017, 4, sem=5)]
B = malla(cuerpo, calzas, *bandas)

# ---------- cuentas de madera al cuello, con una encendida cada seis
N_ = 30
cuentas = []
for k in range(N_):
    a = math.tau*k/N_-math.pi/2
    de = max(0,-math.sin(a))
    cuentas.append(saca(B, P(.098*math.cos(a), .022+.104*math.sin(a), 1.425-.145*de**1.5), .0132))
lumbre = luminoso('cuenta', LUZ, 2.2)
for k, p in enumerate(cuentas):
    r = .0130 if k%6 else .0172
    remache(p, r, madera if k%6 else (lumbre if k else bronce))
    if k%6 == 0 and k:
        q = (cuentas[(k+1)%N_]-cuentas[k-1]).normalized()
        for z in (-1,1): aro(T(p+q*z*r*.74)@base(q, V((0,-1,0))).to_4x4(), r*.74, .0032, bronce, .3, 22)
p = cuentas[0]
borla = [[p+V((0,-.004,-.014)), p+V((u_(-.006,.006),-.010,-.050)), p+V((u_(-.018,.018),u_(-.018,.0),-.118+u_(-.014,.014)))] for _ in range(80)]
haz(borla, lambda f: .0015, faja_, 8, 4)
aro(T(p+V((0,-.005,-.024)))@Matrix.Identity(4), .0105, .0060, bronce, .3, 20)

# ---------- faldones, faja anudada y sus cabos
cu = [bola(pe, .148, (1.08,.82,.9)), bola(bajo(0,0,-.10), .154, (1.08,.84,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .110), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .082)]
gira = lambda g: lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
sujeta = lambda u, v: 1 if v < .04 else 0
manto(lambda v: (.176+.21*v,(.176+.20*v)*.80,pe.z+.088-.56*v,.07*v), paño, nu=130, nv=84, abre=lambda v: [62,34,50][i]+8*v, sem=3+i, cuerpos=cu, fijos=sujeta, cuadros=38, defo=gira([-.45,.10,.0][i]))
manto(lambda v: (.186+.15*v,(.186+.15*v)*.82,pe.z+.090-.62*v,-.02*v), faja_, nu=36, nv=80, abre=lambda v: 157, sem=9+i, cuerpos=cu, fijos=sujeta, cuadros=36, defo=gira(math.pi+[.34,.02,.10][i]), rig=1.2)
C_ = lambda a, z=0, r=1: bajo(.178*r*math.cos(a), .144*r*math.sin(a), .085+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
for k in range(4): tubo([C_(math.tau*j/18, .024*k-.036+.007*math.sin(math.tau*j/18*2+k*1.9), 1.0+.012*(k%2)) for j in range(19)], .0190, faja_, n=110, seg=9, plano=.45, normal=redondo, rug=.45, sem=k)
nudo = C_([-.62,-.95,-.80][i], .004, 1.10)
for d, r in ((V((0,0,0)),.030),(Rz@V((.026,-.006,.010)),.022),(Rz@V((-.022,-.008,-.010)),.021)): 
    o = bola(nudo+d, r, (1.15,.75,.85)); o.data.materials.append(faja_); o.data.shade_smooth()
lado_ = Rz@V((math.cos([-.62,-.95,-.80][i]),math.sin([-.62,-.95,-.80][i]),0))
for k, (x, lo) in enumerate(((.16,.62),(-.03,.50))):
    cinta(lambda v, x=x, lo=lo: nudo+lado_*(.012+.10*v)+V((x*v+.05*math.sin(v*4+k),-.02*v,-.012-lo*v)), lambda v: .060+.016*v, faja_, lambda v: lado_+V((0,0,.05)), lambda v: 1 if v < .05 else 0, cu, 8, 70, 13+k+i, 30, .4)

# ---------- el cabo suelto del paño, que cuelga del hombro y se lo lleva el aire
if i == 0:
    h0 = P(.088,.070,1.418)
    cinta(lambda v: h0+V((.10*v+.34*v*v,.05+.16*v,-.10*v-.66*v**1.35)), lambda v: .130+.075*v, paño, lambda v: V((.15,1,.35)), lambda v: 1 if v < .06 else .16*(1-v), [bola(P(0,.0,1.22), .150, (1,.80,1.3))], 16, 90, 21, 22, .5)
else:
    def manga(lado, sem):
        """Manga ancha, sujeta en el brazo; lo demás cae."""
        ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
        ruta = curva([ho.lerp(co,.18), co, co.lerp(mu,.62)], 40)
        def pasa(p, v):
            k = min(39, int(v*39))
            d = (ruta[min(39,k+1)]-ruta[max(0,k-1)]).normalized()
            x = d.cross(V((0,0,1))).normalized()
            z = x.cross(d)
            return ruta[k]+x*p[0]+z*(p[1]-.055*max(0,v-.45)*(1 if p[1] < 0 else .2)*2)
        c_ = [capsula(ho, co, .050), capsula(co, mu, .044)]
        manto(lambda v: (.066+.030*v,.068+.040*v,0,0), paño, nu=64, nv=64, abre=lambda v: 0, sem=sem, cuerpos=c_, fijos=lambda u, v: 1 if v < .10 else .12*(1-v), cuadros=30, defo=pasa)
        quita(c_)
    manga('right', 4)
    manga('left', 9)
quita(cu)

# ---------- la cabeza
fu = luminoso('mirada', LUZ, 7)
ojos = []
if i == 0:
    # Raíces, corteza y dos cuencas vacías con luz dentro. La forma es nuestra; del juego, la idea.
    def corteza():
        m = bpy.data.materials.new('corteza')
        n, l = mat.nodos(m)
        b, N = n['Principled BSDF'], mat.N
        tc, es = N(n,'ShaderNodeTexCoord'), N(n,'ShaderNodeMapping')
        es.inputs['Scale'].default_value = (46,46,7); l.new(tc.outputs['Object'], es.inputs[0])
        ve = N(n,'ShaderNodeTexNoise',inp={'Scale':1,'Detail':8,'Roughness':.68}); l.new(es.outputs[0], ve.inputs['Vector'])
        gr = N(n,'ShaderNodeTexNoise',inp={'Scale':13,'Detail':6,'Roughness':.6}); l.new(tc.outputs['Object'], gr.inputs['Vector'])
        c = mat.rampa(n,(.30,(.020,.013,.008)),(.47,(.110,.072,.040)),(.62,(.250,.180,.105)),(.80,(.430,.340,.215))); l.new(ve.outputs['Fac'], c.inputs[0])
        mu = mat.rampa(n,(.54,(0,0,0)),(.68,(.75,.75,.75))); l.new(gr.outputs['Fac'], mu.inputs[0])
        mx = N(n,'ShaderNodeMix',data_type='RGBA'); l.new(mu.outputs[0], mx.inputs[0]); l.new(c.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.070,.100,.028,1)
        l.new(mx.outputs[2], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = .82
        h = N(n,'ShaderNodeBump',inp={'Strength':1,'Distance':.006}); l.new(ve.outputs['Fac'], h.inputs['Height']); l.new(h.outputs[0], b.inputs['Normal'])
        return m
    leño = corteza()
    OJOS = ((.0355,1.5400,.0235,.0195,.30),(-.0365,1.5370,.0245,.0205,-.24))
    def dentro(x, z):
        """0 en el centro de una cuenca y 1 en su borde."""
        l = []
        for cx, cz, a, b, g in OJOS:
            dx, dz = x-cx, z-cz
            l.append(math.hypot((dx*math.cos(g)+dz*math.sin(g))/a, (-dx*math.sin(g)+dz*math.cos(g))/b))
        return min(l)
    ancho_ = lambda v: .040+.057*math.sin(math.pi*min(1,.16+.80*v))**.75-.020*v**3
    def cascara(a, v):
        x, z = ancho_(v)*math.sin(a), 1.676-.262*v
        nz = noise.noise(V((x*44,z*5,3)))*.6+noise.noise(V((x*110,z*13,9)))*.4
        e = dentro(x, z)
        sal = .112+.004*math.cos(math.pi*v)+.013*math.exp(-((z-1.573)/.015)**2)+.017*math.exp(-(x/.0125)**2)*math.exp(-((z-1.513)/.026)**2)+.007*math.exp(-((e-1.25)/.32)**2)-.010*math.exp(-((z-1.455)/.016)**2)
        return K(x*(1+.05*nz), -.012-sal*math.cos(a)*(1+.045*nz)-.006*nz, z+.004*nz)
    nu, nv = 150, 160
    A_ = D(88)
    vs, fs = [], []
    for j in range(nv+1):
        for k in range(nu+1): vs.append(cascara(-A_+2*A_*k/nu, j/nv))
    for j in range(nv):
        for k in range(nu):
            a, v = -A_+2*A_*(k+.5)/nu, (j+.5)/nv
            x, z = ancho_(v)*math.sin(a), 1.676-.262*v
            roto = noise.noise(V((a*3.2,v*7,5)))
            if dentro(x, z) < 1+.10*roto*2: continue
            # La boca es una grieta, y otra baja desde la frente.
            if abs(x) < .034 and abs(z-1.466-.10*x-.004*math.sin(x*190)) < .0052*(1-(x/.036)**2)+.0010: continue
            if z > 1.575 and abs(x-.030-.012*math.sin(z*90)-.20*(z-1.575)) < .0045*((z-1.575)/.10)+.0012: continue
            if min(k, nu-1-k)/nu < .035+.045*max(0,roto) or j/nv < .020+.075*max(0,noise.noise(V((a*4,2,8)))) or j/nv > .985-.05*max(0,roto): continue
            n = j*(nu+1)+k
            fs.append((n, n+1, n+nu+2, n+nu+1))
    o = objeto('máscara', vs, fs, leño)
    md = o.modifiers.new('g', 'SOLIDIFY'); md.thickness = .0085; md.offset = 1
    o.modifiers.new('b', 'BEVEL').width = .0008
    # Lo hueco: detrás de las cuencas no hay cara, hay luz.
    fondo = metal('hueco', (.010,.006,.012), (.004,.003,.006), .95, .5)
    o = bola((0,0,0), 1); o.matrix_world = T(K(0,-.030,1.540))@Rc.to_4x4()@Matrix.Diagonal((.078,.074,.078,1)); o.data.materials.append(fondo)
    for s in (1,-1):
        o = bola((0,0,0), 1); o.matrix_world = T(K(s*.0355,-.0990,1.5385))@Rc.to_4x4()@Matrix.Diagonal((.0092,.0060,.0076,1)); o.data.materials.append(fu)
        ojos.append(K(s*.0355,-.1160,1.5385))
    # Raíces: unas abrazan la cabeza y otras se escapan del borde.
    def raiz(p, d, lo, r, rizo, sem, hijas=0):
        q, a = [p], d.normalized()
        for k in range(5):
            a = (a+V((noise.noise(V((sem,k*.9,1))),noise.noise(V((sem,k*.9,5))),noise.noise(V((sem,k*.9,9)))))*rizo).normalized()
            q.append(q[-1]+a*lo/5)
        tubo(q, lambda f: r*(1-f)**.70+.0007, leño, n=34, seg=8, rug=.22, sem=sem)
        for h in range(hijas): raiz(q[2+h%3], a+V((u_(-1,1),u_(-.6,.6),u_(-.4,1))), lo*u_(.35,.6), r*.55, rizo*1.2, sem+h*3.7+1, 0)
    for k in range(40):
        s = 1 if k%2 else -1
        v = .03+.94*(k//2)/19
        p = cascara(s*A_*.93, v)
        fuera = Rc@V((s*1.0,.10+u_(-.25,.35),.55-1.25*v+u_(-.35,.35)))
        raiz(p, fuera, u_(.045,.085)*(1.5 if v < .22 else 1), u_(.0036,.0058), .85, k*2.3, 1 if v < .4 else 0)
    for k in range(9):
        a = A_*(-.70+1.40*k/8)
        raiz(cascara(a, .030), Rc@V((math.sin(a)*.9,.25,1.0)), u_(.060,.125), u_(.0042,.0066), .75, 90+k*1.9, 2)
    for s in (1,-1):
        for z, g in ((1.625,.9),(1.575,1.),(1.520,1.),(1.462,.86)):
            tubo([K(s*.090*g*math.cos(b), .004+.108*g*math.sin(b), z-.004*math.sin(b*3+z*40)) for b in [-.35+1.85*q/7 for q in range(8)]], lambda f: .0052-.0022*f, leño, n=60, seg=8, rug=.25, sem=z*9)
    # Una flor que ha brotado sola.
    flor = K(.0820,-.0760,1.6060)
    fr = (Rc@V((.55,-1,.35))).normalized()
    b0 = base(fr, V((0,0,1)))
    petalo = pelaje('pétalo', (0,(.420,.120,.210)), (.55,(.720,.330,.430)), (1,(.860,.620,.660)))
    hojas([(flor+b0@V((math.cos(g)*.004,math.sin(g)*.004,0)), b0@V((math.cos(g),math.sin(g),.42)), fr, .034, .35+.12*k) for k, g in enumerate([math.tau*q/5+.3 for q in range(5)])], petalo, .34, .40)
    remache(flor+fr*.006, .0052, faja_)
    verde = pelaje('hoja', (0,(.030,.060,.012)), (1,(.120,.190,.045)))
    hojas([(flor-fr*.004, b0@V((math.cos(g),math.sin(g),.05)), fr, .036, .5) for g in (.9,2.6,4.4)], verde, .20, .30)
    # Lados rapados y moño alto.
    crin = pelaje('pelo negro', (0,(.005,.004,.004)), (.6,(.018,.013,.011)), (1,(.060,.045,.036)))
    ps = cabeza.data.polygons
    corto, largo_, tc_, tl = [], [], [], []
    nudo_ = V((0,.066,1.668))
    for _ in range(26000):
        f = ps[random.randrange(len(ps))]
        r = reposo(f.center)
        n = (Mi.to_3x3()@f.normal).normalized()
        if r.y < -.055 or r.z < 1.505: continue
        if abs(r.x) < .050+.02*(r.y > .03) and r.z > 1.590:
            if len(largo_) < 2300:
                e = nudo_+V((u_(-.010,.010),u_(-.010,.010),u_(-.008,.008)))
                largo_.append([K(*q) for q in (r-n*.001, r+n*.012+(e-r)*.10, r.lerp(e,.55)+n*.010, e)]); tl.append(u_(0,1))
        elif (r.y > .012 or r.z > 1.555) and len(corto) < 5200:
            lo = u_(.004,.007)
            corto.append([K(*q) for q in (r-n*.001, r+n*lo*.6, r+n*lo+V((0,lo*.6,-lo*.3)))]); tc_.append(u_(0,.7))
    haz(corto, lambda f: .0010*(1-f)**.5+.0002, crin, 4, 3, tc_)
    haz(largo_, lambda f: .0016-.0006*f, crin, 9, 4, tl)
    ce, r_ = V((0,.080,1.704)), .031
    mo, tm = [], []
    for _ in range(520):
        ax = V((u_(-1,1),u_(-1,1),u_(-.35,.35))).normalized()
        a0, x = u_(0,math.tau), ax.orthogonal().normalized()
        y = ax.cross(x)
        mo.append([K(*(ce+(x*math.cos(a0+g*.55)+y*math.sin(a0+g*.55))*r_*(1+.04*math.sin(g))*u_(.96,1.05)+ax*r_*.12)) for g in range(5)]); tm.append(u_(0,1))
    haz(mo, lambda f: .0018*(1-abs(2*f-1)**4)+.0003, crin, 12, 4, tm)
    o = bola((0,0,0), 1); o.matrix_world = T(K(*ce))@Rc.to_4x4()@Matrix.Diagonal((.030,.030,.030,1)); o.data.materials.append(fondo)
    tubo([K(.0205*math.cos(g), .070+.0205*math.sin(g), 1.676) for g in [math.tau*q/12 for q in range(13)]], .0062, faja_, n=50, seg=8, rug=.3)
    for x in (-1,1): tubo([K(x*.012,.088,1.676), K(x*.034,.112,1.668), K(x*.062,.134,1.632), K(x*.074,.146,1.584)], lambda f: .0070*(1-.3*f), faja_, n=30, seg=8, plano=.22, rug=.2, sem=x)
else:
    ojos = mira(t, LUZ, 7, (.10,.08,.12))
    def capucha(b, u):
        """Capucha honda: b va del borde a la nuca y u, de un lado a otro por encima."""
        th = D(-52+284*u)
        ci = math.sqrt(max(0,1-max(0,(b-.30)/.70)**2.3))
        arr = max(0,math.sin(th))
        q = V(((.108+.022*(1-b))*ci*math.cos(th), -.128+.262*b-.040*arr**2*(1-b), 1.540+(.128+.016*(1-b))*(.30+.70*ci)*math.sin(th)+.018*arr**6))
        z = noise.noise(V((u*5,b*4,2)))
        return K(q.x*(1+.06*z), q.y+.010*z, q.z+.008*noise.noise(V((u*9,b*3,6))))
    vs, fs, nu, nv = [], [], 110, 60
    for j in range(nv+1):
        for k in range(nu+1): vs.append(capucha(j/nv, k/nu))
    for j in range(nv):
        for k in range(nu): a = j*(nu+1)+k; fs.append((a, a+1, a+nu+2, a+nu+1))
    o = objeto('capucha', vs, fs, paño)
    l = o.data.uv_layers.new(name='UVMap')
    for c_ in o.data.polygons:
        for li in c_.loop_indices: n = o.data.loops[li].vertex_index; l.data[li].uv = ((n%(nu+1))/nu*2, .25)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .007
    tubo(vs[:nu+1], .0062, faja_, n=160, seg=8, rug=.2)
    embozo(t, paño, 5+i, r=(.078,.205), z=(1.452,1.325), pliegues=2.6)
    # Por detrás, la capucha se queda corta: un paño tapa la nuca hasta el embozo.
    tapiz(lambda a, v: K((.096+.030*v)*math.cos(math.pi*a), .024+(.106+.046*v)*math.sin(math.pi*a), 1.605-.225*v), paño, 40, 12, False)
    # La barba del maestro, larga y con las puntas prendidas.
    canas = pelaje('canas', (0,(.120,.105,.115)), (.6,(.330,.300,.310)), (1,(.560,.520,.530)), brasa=LUZ, fuerza=1.6)
    cu_, to_ = [], []
    for _ in range(1500):
        x = u_(-1,1)
        p = V((x*.040,-.098+.030*abs(x)**1.6,1.452-.010*(1-abs(x))+u_(-.008,.010)))
        lo = u_(.12,.26)*(1-.45*abs(x))
        s = V((x*.010,-.020,0))
        cu_.append([K(*p), K(*(p+s+V((0,-.012,-.020)))), K(*p)+V((x*.012+u_(-.010,.010),-.030,-lo*.55)), K(*p)+V((x*.002+u_(-.016,.016)+.02,-.020+u_(-.012,.012),-lo))])
        to_.append(u_(0,1))
    o = haz(cu_, lambda f: .0017*(1-f)**.6+.0002, canas, 12, 4, to_)
    o.data.attributes.new('calor', 'FLOAT', 'POINT').data.foreach_set('value', [max(0,(n//4%12)/11-.70)*2.4 for n in range(len(o.data.vertices))])

# ---------- el bastón: asta envuelta, casquillos y un aro con la llama dentro
A = lambda v: mango+eje*v
tubo([A(-abajo), A(-.30)+V((0,0,.004)), A(.30)-V((0,0,.003)), A(arriba)], lambda v: .0152+.0012*math.sin(v*19), madera, n=120, seg=14, rug=.08)
centro_ = 0 if i < 2 else .235
venda(A(centro_-[.17,.15,.36][i]), A(centro_+[.17,.15,.36][i]), .0168, .0168, cuero, [15,13,28][i], .0095, 1)
S_ = T(A(arriba))@base(eje, V((0,-1,0))).to_4x4()
I_ = T(A(-abajo))@base(-eje, V((0,-1,0))).to_4x4()
for M_, n_ in ((S_,4),(I_,3)):
    pieza(M_, [(.0165,-.115),(.0200,-.112),(.0205,-.060),(.0185,-.050),(.0215,-.040),(.0225,-.006),(.0170,.006),(.001,.010)], bronce, 30, .0012)
    for z in (-.108,-.055,-.020): aro(M_@T((0,0,z)), .0238, .0045, bronce, .2, 30)
pieza(I_, [(.0170,.0),(.0190,.020),(.0110,.052),(.001,.082)], bronce, 24, .001)
gota = [V((.062*math.sin(a)*(1-.10*math.cos(a)),0,.082-.080*math.cos(a)+(.020*max(0,-math.cos(a))**6))) for a in [math.tau*k/28 for k in range(29)]]
tubo([S_@p for p in gota], .0068, bronce, n=130, seg=11, rug=.05)
filo([(-.0100,.0),(-.0120,.020),(0,.062),(.0120,.020),(.0100,.0)], .0070, bronce, S_@T((0,0,.180)), .45)
for x in (-1,1):
    tubo([S_@V((x*.030,0,.016)), S_@V((x*.040,0,-.006)), S_@V((x*.026,0,-.020))], lambda f: .0050*(1-.5*f), bronce, n=20, seg=8)
    for k in (8,10,12):
        p = S_@V((gota[k].x*x,0,gota[k].z))
        # Las anillas cuelgan de verdad: hacia el suelo, no hacia el bastón.
        tubo([p+V((.018*math.sin(a)*[1,.8,.9][k%3],.004*math.cos(a*2),-.016+.018*math.cos(a))) for a in [math.tau*q/12 for q in range(13)]], .0026, bronce, n=44, seg=7)

# ---------- llamas de Chayula
def aire(nombre, color, fuerza, opaco, filo_=1.6):
    """Luz sin cuerpo: se deshace en los bordes y en la toma fría casi no está."""
    m = bpy.data.materials.new(nombre)
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    b.inputs['Base Color'].default_value = (0,0,0,1)
    b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = 1, 0
    b.inputs['Emission Color'].default_value = (*color,1)
    b.inputs['Emission Strength'].default_value = fuerza
    fa = N(n,'ShaderNodeLayerWeight',inp={'Blend':.5})
    a = N(n,'ShaderNodeMath',operation='SUBTRACT'); a.inputs[0].default_value = 1; l.new(fa.outputs['Facing'], a.inputs[1])
    p = N(n,'ShaderNodeMath',operation='POWER'); p.inputs[1].default_value = filo_; l.new(a.outputs[0], p.inputs[0])
    uv, sp = N(n,'ShaderNodeUVMap'), N(n,'ShaderNodeSeparateXYZ'); l.new(uv.outputs[0], sp.inputs[0])
    y = N(n,'ShaderNodeMapRange',inp={1:.55,2:1,3:1,4:.10}); l.new(sp.outputs[1], y.inputs[0])
    q = N(n,'ShaderNodeMath',operation='MULTIPLY'); l.new(p.outputs[0], q.inputs[0]); l.new(y.outputs[0], q.inputs[1])
    z = N(n,'ShaderNodeMath',operation='MULTIPLY'); z.inputs[1].default_value = opaco; l.new(q.outputs[0], z.inputs[0]); l.new(z.outputs[0], b.inputs['Alpha'])
    m['emite'] = 1
    return m
CAPAS = ((aire('núcleo', (.62,.22,1), 3.4, .95, .8), .50, .56), (aire('llama', (.34,.03,1), 2.8, .76, 1.2), .82, .84), (aire('halo', (.48,.01,.86), 1.7, .50, 1.7), 1.12, 1.0))
chispa = luminoso('chispa', (.44,.07,1), 3.4)
def fuego(p, h, sem, sopla=V((0,0,0)), lenguas=5):
    def eje_(f): return p+V((h*.11*math.sin(f*4.6+sem)*f**1.2, h*.07*math.cos(f*3.9+sem*1.7)*f, h*f))+sopla*h*f**1.8
    for m, g, al in CAPAS:
        vs, fs, uv, nz, ns = [], [], [], 46, 26
        for j in range(nz+1):
            f = j/nz
            r = h*.215*g*(math.sin(math.pi*min(1,.03+.97*f**.60))**1.15)*(1-.18*f)
            for k in range(ns):
                a = math.tau*k/ns
                n = noise.noise(V((math.cos(a)*1.5,math.sin(a)*1.5,f*4.2-sem*3)))*.42*f**.5+noise.noise(V((math.cos(a)*3.4,math.sin(a)*3.4,f*9-sem*5)))*.20*f
                vs.append(eje_(f*al)+V((math.cos(a),math.sin(a),0))*r*(1+n)+V((0,0,h*.10*n*f)))
                uv.append((k/ns, f))
        for j in range(nz):
            for k in range(ns): fs.append((j*ns+k, j*ns+(k+1)%ns, (j+1)*ns+(k+1)%ns, (j+1)*ns+k))
        o = objeto('fuego', vs, fs, m)
        l = o.data.uv_layers.new(name='UVMap')
        for c_ in o.data.polygons:
            for li in c_.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    for k in range(lenguas):
        a, f0 = math.tau*k/lenguas+sem, u_(.18,.45)
        d = V((math.cos(a),math.sin(a)*.7,0))
        q = [eje_(f0)+d*h*.12, eje_(f0+.20)+d*h*u_(.17,.24), eje_(f0+.42)+d*h*u_(.10,.20), eje_(min(1.12,f0+.70))+d*h*u_(-.02,.14)]
        o = tubo(q, lambda f: h*.036*math.sin(math.pi*min(1,.12+.88*f))**.8*(1-f*.4)+.0006, CAPAS[1+k%2][0], n=34, seg=9, rug=.3, sem=sem+k)
        l = o.data.uv_layers.new(name='UVMap')
        for c_ in o.data.polygons:
            for li in c_.loop_indices: l.data[li].uv = (0, o.data.loops[li].vertex_index//9/34)
    granos([eje_(u_(.5,1.45))+V((u_(-1,1),u_(-.6,.6),0))*h*u_(.05,.26) for _ in range(int(34*h/.3))], chispa, (.0012,.0036))
remate = S_@V((0,0,.040))
fuego(remate, .165 if i else .150, 2.1, V((-.10,0,0)), 4)
if i == 0:
    foco = palma+V((0,-.012,.030))
    fuego(foco, .40, .7, V((.10,0,0)), 7)
    restos = ((-.60,-.18,.66,.215),(.62,-.10,.50,.185),(-.80,.10,1.14,.165),(.44,.30,1.66,.150),(-.33,-.36,.16,.150),(.86,.05,1.02,.140))
elif i == 1:
    foco = remate+V((0,0,.05))
    restos = ((.56,-.20,.78,.200),(-.72,.05,.62,.170),(.62,.10,1.34,.160),(.20,-.42,.20,.140))
else:
    foco = remate+V((0,0,.05))
    restos = ((-.62,-.10,1.02,.190),(.10,-.50,.24,.160),(-.52,.22,1.46,.160),(.62,.10,.54,.170))
for k, (x, y, z, h) in enumerate(restos): fuego(V((x,y,z)), h, 3.3+k*1.7, V((.16 if x > 0 else -.16,0,0)), 4)
# Ascuas que suben girando a su alrededor. Por delante del cuerpo no: parecen ruido
granos([q for q in [V((math.cos(g)*r,math.sin(g)*r*.55,z)) for g, r, z in [(f*math.tau*2.3+u_(-.25,.25), .34+.34*f+u_(-.07,.07), .02+2.05*f+u_(-.06,.06)) for f in [u_(0,1)**.85 for _ in range(520)]]] if q.y > .02 or abs(q.x) > .36], chispa, (.0011,.0036))

ALTO, CENTRO = [(2.58,1.200), (2.52,1.200), (2.44,1.050)][i]
plato(alto=ALTO, centro=CENTRO, res=(int([1240,1060,1240][i]*esc),int(1190*esc)), cam_z=1.20, dist=5.4)
sc().cycles.transparent_max_bounces = 40     # las llamas son varias capas, una dentro de otra
luz('AREA', (-1.1,-2.1,2.1), [146,120,120][i], (1,.87,.70), 1.0, (0,0,1.2))
luz('AREA', (1.1,-2.1,.8), 24, (1,.86,.74), 1.0, (0,0,.9))
luz('POINT', foco+V((0,-.10,.14)), [6.0,3.0,3.0][i], LUZ, .07, grupo='f')
if i == 0: luz('POINT', remate+V((0,-.10,.06)), 1.8, LUZ, .05, grupo='f')
luz('POINT', K(0,-.30,1.50), .35, LUZ, .06, grupo='f')
for x, y, z, h in restos: luz('POINT', (x,y-.06,z+h*.5), 7*h, LUZ, .05, grupo='f')
luz('AREA', (1.3,-.3,1.5), 14, LUZ, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.7,1.8), 34, LUZ, .8, (0,0,1.2), grupo='f')
tomas(('monje','protector0','protector1')[i], spp, {'ojos': ojos, 'fuego': [foco+V((0,0,.12))], 'pie': [(0,0,0)]})
