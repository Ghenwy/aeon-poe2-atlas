"""Genio de arena. Encapuchado y de piel cuarteada. Una mano alza la gumía, de la otra cae arena, y de la cintura para abajo es un remolino."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
from bestia import Bestia
import numpy as np

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+41)
u_ = random.uniform
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.06, manos=1.16)
E, w = t.E, t.w
for lado, s in LADO.items(): E.J['brazo.'+lado].location.x += s*.020
E.J['raiz'].location.z += .27
posar(E, {'raiz': (0,0,-16), 'lum1': (3,-3,0), 'lum3': (4,-3,0), 'torax': (9,-5,8), 'cer0': (10,0,0), 'craneo': (-9,5,10), 'mandibula': (3,0,0)})
# La gumía en alto y la otra mano abierta, con la palma hacia el suelo.
puño, filo_ = Vector((-.45,-.27,1.86)), Vector((.50,-.10,.86)).normalized()
t.agarra('right', puño, filo_, Vector((-1,.25,-.55)))
t.agarra('left', Vector((.55,-.34,1.24)), Vector((0,-1,0)), Vector((.6,.5,-1)), 20)
posar(E, puno('left', 13))
t.orienta('muneca.left', base(-Vector((.80,-.42,-.30)), -Vector((-.10,-.35,-1))))
posar(E, {f'd{d}0.left': (-4,0,(d-2.4)*10) for d in range(1,5)})
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P = t.pecho

# ---------- carne
s_ = Bestia.__new__(Bestia)
s_.G, s_.esferas, s_.rng = Matrix(), [], np.random.default_rng(9)
c = s_
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(P(s*.074,-.090,1.268), .068, (1.2,.62,.86))
    c.bola(P(s*.092,-.098,1.236), .050, (1.15,.58,.56))
    c.tramo(P(s*.150,.020,1.300), P(s*.105,.010,1.070), .058, .046, 9)
    c.tramo(P(s*.030,.030,1.425), P(s*.155,.018,1.352), .042, .046, 9)
    c.bola(ho+Vector((0,0,.004)), .066)
    c.tramo(ho, P(s*.110,-.070,1.300), .050, .044, 7)
    c.tramo(ho, co, .047, .037, 12, .16)
    c.tramo(co, mu, .043, .0245, 13, .14)
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        c.tramo(mu, q[0], .0170, .0115, 9)
        for a, b in zip(q, q[1:]): c.tramo(a, b, .0098, .0085, 7)
        c.tramo(q[-1], q[-1]+(q[-1]-q[-2]).normalized()*.028, .0082, .0055, 6)
    q = [w(f'd{d}0.{lado}') for d in range(1,5)]
    for a, b in zip(q, q[1:]): c.tramo(a, b, .0115, .0115, 4)
    a, b = P(s*.033,-.098,1.185), pe+Rz@Vector((s*.030,-.106,.04))
    for k in range(26):
        f = k/25
        c.bola(a.lerp(b,f)+Rz@Vector((0,-.010*math.sin(math.pi*f),0)), .032*(1+.09*math.cos(f*math.pi*6)), (1.06,.64,1))
for z, r in ((1.12,.106),(1.17,.117),(1.23,.122),(1.29,.114),(1.35,.094)): c.bola(P(0,.008,z), r, (1.14,.80,.8))
c.tramo(P(0,-.022,1.130), pe+Rz@Vector((0,-.018,.02)), .104, .112, 10, 0, (1.14,.80,1))
c.tramo(t.cara(0,.004,1.455), P(0,.012,1.372), .056, .064, 6)
E.quitar('.')
tierra = ardiente('tierra', (.150,.082,.046), (1,.40,.075), 3.4, 8.0, .019, .10)
c.piel(tierra, .0046, 8, ((.05,.005),(.014,.0022)))

# ---------- ropa
indigo = tela('capa', (.030,.046,.105), (.008,.012,.032), .52)
velo = metal('velo', (.040,.056,.120), (.012,.017,.042), .86, .5)
rojo = tela('fajín', (.200,.052,.026), (.060,.015,.010), .9)
oro = metal('oro', (.66,.43,.16), (.20,.090,.028), .30, .60)
acero = metal('acero', (.52,.50,.46), (.16,.10,.055), .22, .66)
ambar = luminoso('ámbar', (1,.42,.08), 9)
cu = t.cuerpos(piernas=False, brazos=LADO)
cab = t.cara(0,-.02,1.565)
cu.append(bola(cab, .102, (.82,1.02,1.1)))
top = cab.z+.155
cen = (cab.x*.75+nk.x*.25, cab.y*.6+nk.y*.4)
def perfil(v):
    k = [(0,.008,.012,top+.075,.085),(.05,.050,.080,top+.012,.035),(.13,.106,.150,top-.090,-.016),(.27,.118,.158,top-.225,-.020),(.36,.112,.120,nk.z-.02,0),
         (.46,.200,.145,nk.z-.07,.01),(.58,.268,.180,nk.z-.14,.02),(1,.330,.260,nk.z-.50,.07)]
    for p, q in zip(k, k[1:]):
        if v <= q[0]:
            f = (v-p[0])/(q[0]-p[0])
            return tuple(p[n]+(q[n]-p[n])*f for n in (1,2,3,4))
def cubre(p, v):
    f = max(0, 1-max(0,v-.25)/.11)
    q, o = Vector(p), Vector((nk.x,nk.y,0))
    suelto = Rz@(q-o)+o
    return suelto.lerp(Rc@(q-Vector((cen[0],cen[1],cab.z)))+cab, f)
# Muy abierta por delante: deja ver el pecho y los brazos.
manto(perfil, indigo, nu=120, nv=96, defo=cubre, cuerpos=cu, centro=cen, sem=3, rig=.9, cuadros=30,
      abre=lambda v: (1+46*min(1,max(0,v-.05)/.1)) if v<.27 else (47-22*min(1,(v-.27)/.09) if v<.36 else 25+52*min(1,(v-.36)/.30)),
      fijos=lambda u, v: .7 if v<.12 else (1 if abs(v-.36)<.02 else 0))
quita(cu)
# El velo tapa de la nariz para abajo; detrás solo se ven los ojos.
cabeza = bola(cab, 1)
cabeza.matrix_world = T(cab+Rc@Vector((0,.004,-.008)))@Rc.to_4x4()@Matrix.Diagonal((.074,.092,.112,1))
cabeza.data.materials.append(metal('sombra', (.020,.016,.015), (.010,.008,.008), .85, .5))
cabeza.data.shade_smooth()
for k in range(7):
    z = 1.522-.0165*k
    q = [t.cara((.080-.0016*k)*math.cos(a), -.022+(.099-.0045*k)*math.sin(a), z+.010*math.cos(a+k*1.9)) for a in [2*math.pi*j/18 for j in range(19)]]
    m_ = t.cara(0,-.01,z)
    tubo(q, .0155, velo, n=70, seg=8, plano=.34, normal=lambda p: (p-m_).normalized(), rug=.5, sem=k)
for k in range(2):
    q = [t.cara(.079*math.cos(a), -.020+.098*math.sin(a), 1.590+.017*k+.004*math.cos(a*2+k)) for a in [2*math.pi*j/18 for j in range(19)]]
    m_ = t.cara(0,-.01,1.59)
    tubo(q, .0125, velo, n=70, seg=8, plano=.34, normal=lambda p: (p-m_).normalized(), rug=.4, sem=k+9)
remache(t.cara(0,-.121,1.598), .0105, oro)
ROJO = (1,.085,.030)
ojos = []
for x in (-1,1):
    p = t.cara(x*.030,-.1085,1.553)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@rot(0,x*14)@Matrix.Diagonal((.0145,.0060,.0062,1))
    o.data.materials.append(luminoso(f'ojo{x}', ROJO, 26))
    ojos.append(p)

# Medallón, brazales, cinto y dos tiras que se van con el remolino.
q = P(0,-.158,1.225)
for r, h in ((.047,.0075),(.030,.0055)): aro(T(q)@Rt.to_4x4()@rot(90), r, h, oro, .22, 44)
remache(q+Rt@Vector((0,-.004,0)), .0125, ambar)
for x in (-1,1): cadena([q+Rt@Vector((x*.030,0,.036)), P(x*.080,-.135,1.330), P(x*.092,-.055,1.418), P(x*.060,.040,1.440)], .0085, oro, .020, .0030)
for lado in LADO:
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d = (b-a).normalized()
    mw = T(a.lerp(b,.42))@base(d,Vector((0,-1,0))).to_4x4()
    L = (b-a).length*.46
    pieza(mw, [(.040,0),(.049,.004),(.050,L*.25),(.043,L*.7),(.039,L),(.030,L)], oro, 34, .003)
    for z, r in ((0,.0515),(L*.5,.0480),(L,.0415)): aro(mw@T((0,0,z)), r, .0065, oro)
    remache(mw@Vector((0,.049,L*.27)), .0095, ambar)
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    d = (co-ho).normalized()
    aro(T(ho.lerp(co,.52))@base(d,Vector((0,-1,0))).to_4x4(), .0535, .012, oro)
C = T((pe.x,pe.y,pe.z+.045))@Rz.to_4x4()@Matrix.Diagonal((1,.80,1,1))
for k in range(5): aro(C@T((0,0,.021*k-.045))@rot(3*math.sin(k*3),4*math.cos(k*2)), .152+.003*(k%2), .013, velo, .1, 54)
aro(C@T((0,0,.0)), .160, .016, oro, .08, 60)
bloque(T(C@Vector((0,-.163,0)))@Rz.to_4x4(), (.078,.020,.070), oro, .3, .05)
remache(C@Vector((0,-.180,0)), .017, ambar)

# ---------- remolino
def eje(v):
    """Del ombligo al suelo, con una curva de humo."""
    return Vector((pe.x*(1-v)+.085*math.sin(v*4.4), pe.y*(1-v)+.03*math.sin(v*3.1), (pe.z-.01)*(1-v)))
radio = lambda v: .150+.022*math.sin(math.pi*min(1,v/.5))-.118*max(0,v-.22)/.78+.150*max(0,(v-.86)/.14)**2
def lamina(m, f, giro, sem, rasga, nu=170, nv=150, desde=0.):
    vs, fs, uv = [], [], []
    for j in range(nv+1):
        v = desde+(1-desde)*j/nv
        o, r = eje(v), radio(v)*f
        for k in range(nu+1):
            a = 2*math.pi*k/nu
            h = a+giro*v**.8
            onda = 1+.13*math.sin(4*h+sem)*min(1,v*5)+.07*math.sin(9*h+sem*2)*min(1,v*4)+.10*noise.noise(Vector((math.cos(h)*2.2+sem, math.sin(h)*2.2, v*5)))*min(1,v*3)
            vs.append(o+Vector((math.cos(a)*r*onda, math.sin(a)*r*onda*.92, .010*math.sin(5*h))))
            uv.append((h/(2*math.pi), rasga(v, h)))
    for j in range(nv):
        for k in range(nu):
            a = j*(nu+1)+k
            fs.append((a, a+nu+1, a+nu+2, a+1))
    o = objeto('remolino', vs, fs, m)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    return o
def arenisca():
    """Arena en el aire. UV.y dice cuánto se deshace: los bordes se rompen en granos."""
    m = bpy.data.materials.new('arena')
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    uv, sp, tc = N(n,'ShaderNodeUVMap'), N(n,'ShaderNodeSeparateXYZ'), N(n,'ShaderNodeTexCoord')
    l.new(uv.outputs[0], sp.inputs[0])
    es = N(n,'ShaderNodeMapping'); es.inputs['Scale'].default_value = (26,2.2,1); l.new(uv.outputs[0], es.inputs[0])
    veta = N(n,'ShaderNodeTexNoise',inp={'Scale':1,'Detail':6,'Roughness':.66}); l.new(es.outputs[0], veta.inputs['Vector'])
    grano = N(n,'ShaderNodeTexNoise',inp={'Scale':150,'Detail':3,'Roughness':.8}); l.new(tc.outputs['Object'], grano.inputs['Vector'])
    c = mat.rampa(n,(.34,(.190,.098,.040)),(.52,(.430,.250,.108)),(.72,(.660,.440,.220))); l.new(veta.outputs['Fac'], c.inputs[0]); l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .1
    h = N(n,'ShaderNodeBump',inp={'Strength':.9,'Distance':.007}); l.new(veta.outputs['Fac'], h.inputs['Height'])
    g = N(n,'ShaderNodeBump',inp={'Strength':.8,'Distance':.003}); l.new(grano.outputs['Fac'], g.inputs['Height']); l.new(h.outputs[0], g.inputs['Normal']); l.new(g.outputs[0], b.inputs['Normal'])
    s = N(n,'ShaderNodeMath',operation='MULTIPLY_ADD'); s.inputs[1].default_value = .55; l.new(veta.outputs['Fac'], s.inputs[0])
    k = N(n,'ShaderNodeMath',operation='MULTIPLY'); k.inputs[1].default_value = .45; l.new(grano.outputs['Fac'], k.inputs[0]); l.new(k.outputs[0], s.inputs[2])
    r = N(n,'ShaderNodeMapRange',inp={1:0,2:1,3:.30,4:.66}); l.new(sp.outputs[1], r.inputs[0])
    a = N(n,'ShaderNodeMath',operation='GREATER_THAN'); l.new(s.outputs[0], a.inputs[0]); l.new(r.outputs[0], a.inputs[1]); l.new(a.outputs[0], b.inputs['Alpha'])
    return m
arena = arenisca()
brazos = lambda h, n, f=0: .5+.5*math.cos(n*h+f)
lamina(arena, .80, 9.5, 1, lambda v, h: .10+.34*v)
lamina(arena, 1.06, 8.6, 4, lambda v, h: .30+.42*brazos(h,3)+.12*v, desde=.02)
lamina(arena, 1.36, 7.6, 7, lambda v, h: .52+.40*brazos(h,2,1), desde=.12)
lamina(arena, 1.75, 6.8, 9, lambda v, h: .66+.32*brazos(h,2,3), desde=.40)
for q, (g, f, m_) in enumerate(((.4,1.32,rojo),(3.3,1.40,indigo),(4.9,1.28,rojo))):
    pts = []
    for k in range(12):
        v = .015+(.60+.10*q)*k/11
        a = g+4.1*v
        r = radio(v)*(1.05+(f-1.05)*min(1,v*6))+.035*v
        pts.append(eje(v)+Vector((math.cos(a)*r, math.sin(a)*r*.92, .014*math.sin(k*1.7+q))))
    tubo(pts, lambda v: .040*(1-.62*v), m_, n=120, seg=8, plano=.05, normal=lambda p: (p-Vector((0,0,p.z))).normalized(), rug=.35, sem=q)

def granos(puntos, m, r=(.0014,.0046)):
    vs, fs = [], []
    for p in puntos:
        g, a, b = u_(*r), u_(0,6.28), u_(-1,1)
        e = len(vs)
        for q in ((1,0,-.5),(-.5,.87,-.5),(-.5,-.87,-.5),(0,0,1)):
            vs.append(p+Matrix.Rotation(a,3,(b,1,.3))@Vector(q)*g)
        fs += [(e,e+1,e+2),(e,e+3,e+1),(e+1,e+3,e+2),(e+2,e+3,e)]
    return objeto('granos', vs, fs, m, suave=False)
def vuelo(n):
    o = []
    for _ in range(n):
        v = u_(.02,1)**.8
        brazo = random.randrange(5)*2*math.pi/5+random.gauss(0,.20)
        a = brazo+7.6*v**.8
        r = radio(v)*u_(1.15,1.62)+abs(random.gauss(0,.030))
        o.append(eje(v)+Vector((math.cos(a)*r, math.sin(a)*r*.92, random.gauss(0,.012))))
    return o
def suelo(n):
    o = []
    for _ in range(n):
        a, r = u_(0,2*math.pi), abs(random.gauss(0,.24))
        a += r*3
        o.append(eje(1)+Vector((math.cos(a)*r, math.sin(a)*r*.62, .004+.030*math.exp(-r*8)*u_(0,1))))
    return o
palma = t.palma('left')
def caida(n):
    """El chorro que suelta la mano y que el remolino recoge."""
    fin = eje(.62)+Vector((radio(.62)*1.4,-.05,0))
    o = curva([palma+Vector((.01,-.01,-.02)), palma+Vector((.015,.0,-.17)), palma.lerp(fin,.55)+Vector((.05,-.02,-.13)), fin], 60)
    return [o[min(59,int(60*u_(0,1)**1.15))]+Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))*.0105*u_(.3,1.5) for _ in range(n)]
seca = metal('grano', (.62,.40,.19), (.34,.19,.085), .9, .9)
granos(vuelo(15000), seca)
granos(suelo(9000), seca, (.0016,.0060))
granos(caida(3600), seca)
granos(vuelo(900)+caida(420)+suelo(200), ambar, (.0014,.0036))

# ---------- gumía
x = Vector((1,.0,-.2))
Mg = T(puño)@base(filo_, Vector((0,-1,0))).to_4x4()
def hoja(largo=.47, ancho=.058, curva_=.115):
    izq, der = [], []
    for k in range(25):
        v = k/24
        cx = curva_*(v**2.1)*1.25-.020*math.sin(math.pi*v)
        g = ancho*.5*(1-v)**.55*(1+.35*math.sin(math.pi*min(1,v*1.4)))
        izq.append((cx-g, .072+largo*v))
        der.append((cx+g, .072+largo*v))
    return izq+der[::-1][1:]
filo(hoja(), .0050, acero, Mg, .42)
pieza(Mg, [(.001,-.078),(.024,-.074),(.027,-.060),(.018,-.048),(.0145,-.020),(.0165,.010),(.0150,.040),(.019,.052)], oro, 24, .002)
pieza(Mg@T((0,0,.058))@Matrix.Diagonal((1.9,.72,1,1)), [(.001,-.012),(.024,-.009),(.028,.0),(.024,.010),(.001,.014)], oro, 24, .002)
remache(Mg@Vector((0,.022,.058)), .0075, ambar)

plato(alto=2.72, centro=1.20, res=(int(860*esc),int(1040*esc)))
ARENA = (1,.47,.13)
luz('AREA', (-1,-1.9,1.9), 118, (1,.84,.64), 1.1)
luz('POINT', eje(.30), 7.5, ARENA, .05, grupo='f')
luz('POINT', eje(.66), 6.5, ARENA, .04, grupo='f')
luz('POINT', eje(.93)+Vector((0,-.18,.05)), 6, ARENA, .08, grupo='f')
luz('POINT', palma+Vector((-.01,-.05,-.09)), 2.2, ARENA, .03, grupo='f')
luz('POINT', t.cara(0,-.17,1.553), .55, ROJO, .02, grupo='f')
luz('AREA', (.95,-.9,.55), 30, ARENA, .9, (0,0,1.3), grupo='f')
luz('AREA', (-1.0,.5,1.5), 26, ARENA, .8, (0,0,1.4), grupo='f')
tomas(f'genio{i}', spp, {'ojos': ojos, 'fuego': [eje(.62)], 'pie': [tuple(eje(1))]})
