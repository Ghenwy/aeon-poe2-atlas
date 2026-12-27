"""Vaales desollados. 0 y 1: el Fanático de caos, el de la Chispa, con corona de cuchillas y una lanza de obsidiana. Suelta la bola de rayo o apunta con la lanza.
2: el Entusiasta portaestandarte, con chaleco verde y el estandarte que cura."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import pelaje

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+97)
u_, V = random.uniform, Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.05, manos=1.22)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.018
    E.J['cadera.'+lado].location.x += s*.008
if i == 0:
    E.J['raiz'].location.z -= .085
    posar(E, {'raiz': (0,0,-14), 'pelvis': (3,0,0), 'lum1': (4,3,4), 'lum3': (4,3,4), 'torax': (5,4,8), 'cer1': (-5,-2,-2), 'craneo': (-6,-3,-2), 'mandibula': (11,0,0)})
    t.pisa('left', .340, -.300, 32)
    t.pisa('right', -.280, .220, -48, 12)
    mango, eje = V((-.500,.030,1.330)), V((-.34,-.10,1)).normalized()
    t.agarra('right', mango, eje, V((-1,.45,-.35)), 72)
    n_ = ofrece(t, 'left', V((.545,-.440,1.335)), V((.40,.25,-1)), V((.42,-.42,.80)), V((.55,-.80,-.10)), 20)
    abajo, arriba = 1.20, .58
elif i == 2:
    E.J['raiz'].location.z -= .034
    posar(E, {'raiz': (0,0,-10), 'pelvis': (0,0,0), 'lum1': (-2,2,2), 'lum3': (-2,2,2), 'torax': (-3,3,5), 'cer1': (-2,0,-2), 'craneo': (-4,-3,4), 'mandibula': (12,0,0)})
    t.pisa('left', .235, -.150, 28)
    t.pisa('right', -.200, .100, -32)
    mango, eje = V((-.480,-.170,1.340)), V((-.03,.02,1)).normalized()
    t.agarra('right', mango, eje, V((-1,.40,-.55)), 72)
    n_ = ofrece(t, 'left', V((.480,-.330,1.215)), V((.45,.30,-1)), V((.62,-.62,.30)), V((.02,-.22,1)), 16)
    abajo, arriba = 1.335, 1.18
else:
    E.J['raiz'].location.z -= .100
    posar(E, {'raiz': (0,0,30), 'pelvis': (2,0,0), 'lum1': (5,0,3), 'lum3': (5,0,3), 'torax': (6,-2,4), 'cer1': (-5,2,-12), 'craneo': (-6,3,-26), 'mandibula': (13,0,0)})
    t.pisa('left', .300, -.330, 38)
    t.pisa('right', -.330, .260, -30, 14)
    mango = V((-.365,-.150,1.075))
    otra = V((.230,-.480,1.205))
    eje = (otra-mango).normalized()
    t.agarra('right', mango, eje, V((-1,.55,-.10)), 72)
    t.agarra('left', otra, eje, V((.55,.10,-1)), 72, False)
    abajo, arriba = .62, 1.24
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
RAYO, LUZ = (.30,.27,1), (.36,.13,1)

oro = metal('oro', (.640,.400,.125), (.230,.110,.036), .27, .66)
viejo = metal('oro viejo', (.370,.215,.074), (.105,.050,.022), .36, .58)
cuero = metal('cuero', (.075,.036,.022), (.022,.011,.007), .56, .48)
soga = metal('soga', (.30,.225,.125), (.095,.065,.036), .9, .5)
madera = metal('asta', (.115,.055,.030), (.035,.016,.010), .55, .42)
diente = mat.hueso('dientes', claro=(.66,.57,.42), oscuro=(.20,.12,.06))
hondo = metal('garganta', (.012,.003,.003), (.005,.001,.001), .6, .3)
vidrio = ardiente('obsidiana', (.020,.014,.032), RAYO, 7, 17, .028, .10)
vidrio.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .16
chispa = luminoso('rayo', RAYO, 3.2)
nucleo = luminoso('núcleo', (.50,.48,1), 7)
pluma = pelaje('pluma', (0,(.006,.004,.012)), (.40,(.030,.010,.040)), (.70,(.150,.016,.030)), (1,(.420,.120,.040)))
caña = metal('cañón', (.30,.26,.18), (.12,.10,.07), .5, .1)
faldon = tela('faldón', (.026,.011,.034), (.008,.004,.012), .12)
ORO_, SANGRE = (.30,.170,.048), (.110,.010,.012)
cenefa(faldon, [(.60,.615,ORO_,False), (.63,.72,SANGRE,True), (.735,.75,ORO_,False), (.765,.855,ORO_,True), (.875,.89,SANGRE,False)], 6)
pellejo = tela('pellejo', (.150,.080,.042), (.045,.020,.012), .74)

def carne_viva():
    """Músculo sin piel: la fibra sigue a cada haz y blanquea en los tendones. Brilla, que está húmedo."""
    m = bpy.data.materials.new('músculo')
    t_, l = mat.nodos(m)
    b, N = t_['Principled BSDF'], mat.N
    fi, te, tc = N(t_, 'ShaderNodeAttribute', attribute_name='fibra'), N(t_, 'ShaderNodeAttribute', attribute_name='tendon'), N(t_, 'ShaderNodeTexCoord')
    h = N(t_, 'ShaderNodeTexNoise', inp={'Scale': 1, 'Detail': 4, 'Roughness': .55})
    l.new(fi.outputs['Vector'], h.inputs['Vector'])
    g = N(t_, 'ShaderNodeTexNoise', inp={'Scale': 9, 'Detail': 5, 'Roughness': .6})
    l.new(tc.outputs['Object'], g.inputs['Vector'])
    c = mat.rampa(t_, (.28,(.050,.003,.003)), (.46,(.185,.010,.007)), (.60,(.330,.030,.018)), (.76,(.500,.150,.100)))
    l.new(h.outputs['Fac'], c.inputs[0])
    q = N(t_, 'ShaderNodeMath', operation='MULTIPLY_ADD')
    l.new(te.outputs['Fac'], q.inputs[0]); q.inputs[1].default_value = .42; l.new(h.outputs['Fac'], q.inputs[2])
    f = mat.rampa(t_, (.80,(0,0,0)), (1.0,(.85,.85,.85)))
    l.new(q.outputs[0], f.inputs[0])
    mx = N(t_, 'ShaderNodeMix', data_type='RGBA')
    l.new(f.outputs[0], mx.inputs[0]); l.new(c.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.400,.215,.140,1)
    ma = mat.rampa(t_, (.30,(.45,.40,.40)), (.62,(1,1,1)))
    l.new(g.outputs['Fac'], ma.inputs[0])
    ao = N(t_, 'ShaderNodeAmbientOcclusion', samples=8, inp={'Distance': .035})
    ho = mat.rampa(t_, (.25,(.16,.05,.05)), (.85,(1,1,1)))
    l.new(ao.outputs['AO'], ho.inputs[0])
    x = mx.outputs[2]
    for k in (ma, ho):
        mu = N(t_, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mu.inputs[0].default_value = 1
        l.new(x, mu.inputs[6]); l.new(k.outputs[0], mu.inputs[7]); x = mu.outputs[2]
    l.new(x, b.inputs['Base Color'])
    r = N(t_, 'ShaderNodeMapRange', inp={'From Min': .3, 'From Max': .7, 'To Min': .24, 'To Max': .50})
    l.new(g.outputs['Fac'], r.inputs['Value']); l.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = .25, .16
    b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = .08, .4
    b.inputs['Subsurface Radius'].default_value = (.015,.004,.003)
    bp = N(t_, 'ShaderNodeBump', inp={'Strength': .75, 'Distance': .0035})
    l.new(h.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
musculo = carne_viva()

# ---------- cuerpo: el del guerrero, con cada músculo por separado encima
c = atleta(t)
gira_ = lambda a, b, g: a*math.cos(g)+b*math.sin(g)
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    eb, ea = (co-ho).normalized(), (mu-co).normalized()
    de = (ea-eb*ea.dot(eb)).normalized()
    la = eb.cross(de)
    lat, fr = Rt@V((s,0,0)), Rt@V((0,-1,0))
    for d in (fr*.9+lat*.35, fr*.35+lat, lat*.75-fr*.7):
        d = d.normalized()
        c.tramo(ho+d*.050+Rt@V((0,0,.030)), ho.lerp(co,.47)+d*.032, .030, .013, .30)
    for g in (-1,1):
        c.tramo(ho.lerp(co,.20)+de*.036+la*g*.015, ho.lerp(co,.90)+de*.022+la*g*.007, .019, .010, .55)
        c.tramo(ho.lerp(co,.16)-de*.038+la*g*.019, ho.lerp(co,.88)-de*.024+la*g*.008, .020, .010, .50)
    ex = (de-ea*de.dot(ea)).normalized()
    ey = ea.cross(ex)
    for k in range(7):
        d = gira_(ex, ey, k*math.tau/7+.3)
        c.tramo(co.lerp(mu,.03)+d*.036, co.lerp(mu,.92)+d*.0205, .0165, .0062, .52)
    for k in range(6):      # el pecho, en abanico hacia el hombro
        c.tramo(P(s*.014,-.113+.004*k,1.345-.026*k), P(s*(.152-.004*k),-.066+.002*k,1.318-.012*k), .0135, .0120, .45)
    for k in range(5):      # y los dedos del serrato, entre las costillas
        c.tramo(P(s*(.106-.006*k),-.082+.006*k,1.205-.031*k), P(s*(.150-.008*k),-.010,1.232-.028*k), .0135, .0090, .3)
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    d0 = (ro-ca).normalized()
    fx = (Rz@V((0,-1,0))-d0*d0.dot(Rz@V((0,-1,0)))).normalized()
    fy = d0.cross(fx)
    for g, a0, b0, r in ((-.75,.10,.93,.036),(0,.06,.86,.034),(.75,.14,.95,.036),(1.7,.10,.90,.030),(-1.7,.10,.90,.030),(2.7,.08,.92,.030),(-2.7,.08,.92,.030)):
        d = gira_(fx, fy, g)
        c.tramo(ca.lerp(ro,a0)+d*.072, ca.lerp(ro,b0)+d*.044, r, .014, .40)
    d1 = (to-ro).normalized()
    gx = (Rz@V((0,-1,0))-d1*d1.dot(Rz@V((0,-1,0)))).normalized()
    gy = d1.cross(gx)
    for g, b0, r in ((.55,.86,.019),(-.55,.86,.017),(1.5,.88,.018),(-1.5,.88,.018),(2.5,.62,.030),(-2.5,.66,.030)):
        d = gira_(gx, gy, g)
        c.tramo(ro.lerp(to,.08)+d*.040, ro.lerp(to,b0)+d*.028, r, .0085, .48)
cuerpo = c.funde('cuerpo', musculo, .0032, 4, .0010, huesos(E, 'foot|calcane|talus|navicular|cuboid|cuneiform|metatars|toe'))
fibras(cuerpo, c.ejes)
dentadura(t, diente, hondo)
for o in bpy.data.objects:
    if o.name.startswith('dientes'): o.location += Rc@V((0,-.0095,0))
cabeza = rostro(t, musculo, .0006, .95)
fibras(cabeza, [(K(0,.010,1.640), K(0,-.030,1.400), .085)]+[(K(x*.060,-.030,1.525), K(x*.020,-.094,1.470), .030) for x in (-1,1)], .0026)
E.quitar('.')
B = malla(cuerpo)
fuera_ = lambda p, alza: saca(B, p, alza)

# ---------- corona de cuchillas, orejeras y gema en la frente
corona = lambda g, r, y=.012: K(r*math.sin(g), y, 1.585+r*.99*math.cos(g))
vuelta = [K(.083*math.sin(a), -.012-.098*math.cos(a), 1.592+.016*math.cos(a)) for a in [math.tau*j/28 for j in range(29)]]
for dz, r, m in ((0,.0105,oro),(.017,.0058,viejo),(-.016,.0058,viejo)): tubo([p+Rc@V((0,0,dz)) for p in vuelta], r, m, n=150, seg=9)
for k in range(15 if i < 2 else 0):
    g = (k-7)*.215
    d = Rc@V((math.sin(g)*1.04,.20,math.cos(g)))
    largo = (.235-.030*abs(g)**1.5)*(1 if k%2 else .62)
    q = T(corona(g,.078))@base(d.normalized(), Rc@V((0,-1,.20))).to_4x4()
    a = .0165 if k%2 else .0125
    filo([(-a*.75,-.01),(-a*1.05,largo*.30),(-a*.62,largo*.62),(0,largo),(a*.62,largo*.62),(a*1.05,largo*.30),(a*.75,-.01)], .0065, oro if k%2 else vidrio, q, .42)
    if k%2: remache(q@V((0,-.006,.018)), .0062, viejo)
frente = K(0,-.112,1.600)
o = bola((0,0,0), 1); o.matrix_world = T(frente)@Rc.to_4x4()@Matrix.Diagonal((.0125,.0075,.0165,1))
o.data.materials.append(luminoso('gema', LUZ, 1.5))
for s in (-1,1):
    q = T(K(s*.0860,.006,1.522))@base(Rc@V((s,-.12,0)), Rc@V((0,0,1))).to_4x4()
    aro(q, .0275, .0095, oro, .34, 34)
    remache(q@V((0,0,.002)), .0125, vidrio)
    for k in (-1,0,1): s_ = q@V((k*.011,-.026,0)); tubo([s_, s_+V((0,0,-.028)), s_+V((0,0,-.058+.010*abs(k)))], lambda f: .0040*(1-f*.4), oro, n=10, seg=7)

# ---------- gorguera: dos aros, colmillos y un disco
def cuello(a, v):
    r, de = .080+.120*v, max(0,-math.sin(a))
    return fuera_(P(r*1.18*math.cos(a), .014+r*(.86+.10*de)*math.sin(a), 1.428-.050*v-.060*v*v-.075*de*v**1.2), .009)
for v, r, m in ((.05,.0125,oro),(.22,.0080,viejo),(.36,.0115,oro)):
    tubo([cuello(math.tau*j/36, v) for j in range(37)], r, m, n=160, seg=10, rug=.03)
for k in range(30):
    a = math.tau*(k+.5)/30
    p, q = cuello(a, .40), cuello(a, .40+(.42 if k%2 else .27))
    e = (p-P(0,.012,1.36)).normalized()
    s_ = p+e*.006
    tubo([s_, s_.lerp(q+e*.020,.55)+e*.006, q+e*.010], lambda f, k=k: (.0088 if k%2 else .0066)*(1-f)**.62+.0004, diente, n=14, seg=9)
p = cuello(-math.pi/2, .62)
q = T(p+Rt@V((0,-.016,0)))@base((Rt@V((0,-1,.12))).normalized(), V((0,0,1))).to_4x4()
pieza(q, [(.001,.012),(.018,.011),(.022,.005),(.034,.005),(.039,.011),(.046,.007),(.048,-.004),(.001,-.008)], oro, 44, .001)
for k in range(12): filo([(-.0080,.044),(0,.072 if k%2 == 0 else .060),(.0080,.044)], .006, viejo if k%2 else oro, q@rot(90,0,0)@rot(0,30*k,0), .4)
corazon = q@V((0,0,.012))
o = bola((0,0,0), 1); o.matrix_world = q@T((0,0,.009))@Matrix.Diagonal((.0145,.0145,.0085,1))
o.data.materials.append(luminoso('corazón', LUZ, 1.4))

# ---------- brazaletes, correas y tobilleras
plumas = Plumas()
if i == 2:
    verdes = pelaje('pluma verde', (0,(.004,.016,.012)), (.40,(.010,.090,.062)), (.75,(.030,.260,.170)), (1,(.520,.400,.110)))
    cresta = Plumas()
    for k in range(11):     # en vez de cuchillas, una cresta de plumas cortas
        g = (k-5)*.17
        cresta.pon(corona(g,.072,.030), Rc@V((math.sin(g)*1.1,.42,math.cos(g))), Rc@V((u_(-.2,.2),-1,.2)), (.215-.030*abs(g))*u_(.92,1.08), .0250, .20, 44, lambda f: .16+.42*f+(.36 if f > .88 else 0))
    cresta.cierra(verdes, caña)
    chaleco = tela('chaleco', (.022,.120,.088), (.007,.038,.030), 0)
    c = Carne()
    for s in (-1,1):
        c.tramo(P(s*.112,.030,1.402), P(s*.118,.006,1.075), .058, .066)
        c.tramo(P(s*.126,-.052,1.352), P(s*.112,-.082,1.075), .050, .044)
        c.tramo(P(s*.070,.050,1.418), P(s*.128,-.030,1.372), .040, .046)
    c.tramo(P(0,.074,1.395), P(0,.066,1.075), .072, .070, 0, (1.55,.75,1), Rt)
    ropa = c.funde('chaleco', chaleco, .0046, 6, 0, None, ((.028,.007),(.009,.0018)))
    B2 = malla(ropa)
    for s in (-1,1):        # los cantos, con su cordón de oro
        q = [B2.ray_cast(P(s*x,-.40,z), Rt@V((0,1,0))) for x, z in ((.088,1.375),(.082,1.310),(.074,1.240),(.072,1.170),(.076,1.095))]
        tubo([h[0]+h[1]*.004 for h in q if h[0] is not None], .0062, oro, n=60, seg=8)
        for h in q[1:4]: remache(h[0]+h[1]*.006+Rt@V((s*.022,0,0)), .0085, vidrio)
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    d, L = (mu-co).normalized(), (mu-co).length
    mw = T(co.lerp(mu,.42))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.046,0),(.056,.003),(.050,L*.20),(.043,L*.42),(.047,L*.46),(.038,L*.46)], viejo, 36, .002, s)
    for z, r in ((L*.02,.0575),(L*.21,.0520),(L*.43,.0485)): aro(mw@T((0,0,z)), r, .0062, oro, .14, 36)
    for k in range(8):
        g = k*math.pi/4
        filo([(-.0075,0),(-.0055,-.026),(0,-.046),(.0055,-.026),(.0075,0)], .005, vidrio if k%2 else oro, mw@T((.053*math.sin(g),.053*math.cos(g),.004))@rot(0,0,-math.degrees(g)), .4)
    e = (co-ho).normalized()
    venda(ho.lerp(co,.56), ho.lerp(co,.72), .058, .055, cuero, 3, .0115, s)
    for k in range(5):
        g = k*1.25+.4
        n = base(e,V((0,-1,0)))@V((math.sin(g),math.cos(g),0))
        p = ho.lerp(co,.70)+n*.056
        lo = u_(.10,.17)
        tubo([p, p+V((0,0,-lo*.5))+n*.016, p+V((u_(-.02,.02),u_(-.02,.02),-lo))+n*.010], lambda f: .0068*(1-.55*f), cuero, n=16, seg=6, plano=.35, rug=.3, sem=k)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d1 = (to-ro).normalized()
    venda(ro.lerp(to,.44), ro.lerp(to,.86), .054, .042, cuero, 6, .0120, s)
    for f, r in ((.40,.0600),(.90,.0470)): aro(T(ro.lerp(to,f))@base(d1,V((0,-1,0))).to_4x4(), r, .0090, oro, .16, 36)
    for k in range(9):
        g = k*math.tau/9
        n = base(d1,V((0,-1,0)))@V((math.sin(g),math.cos(g),0))
        p = ro.lerp(to,.41)+n*.056
        tubo([p, p+d1*.026+n*.010, p+d1*.052+n*.004], lambda f: .0070*(1-f)**.62+.0004, diente, n=12, seg=8)

# ---------- cinto y faldones: uno de tela, por delante y por detrás, y tiras de pellejo a los lados
C_ = lambda a, z=0, r=1: bajo(.166*r*math.cos(a), .138*r*math.sin(a), .085+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .148, (1.08,.82,.9)), bola(bajo(0,0,-.12), .154, (1.10,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .100), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .058)]
def gira(g): return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))
manto(lambda v: (.182+.08*v,(.182+.08*v)*.84,pe.z+.066-.66*v,0), faldon, nu=50, nv=84, abre=lambda v: 150-5*v, sem=11+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=38, defo=gira(math.pi+.02), rig=1.1)
manto(lambda v: (.180+.14*v,(.180+.13*v)*.84,pe.z+.066-.58*v,.03*v), faldon, nu=64, nv=76, abre=lambda v: 136, sem=5+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=38, defo=gira(0))
for g, l_ in ((math.pi*.70,.40),(-math.pi*.70,.34),(math.pi*.50,.46),(-math.pi*.50,.44)):
    manto(lambda v, l_=l_: (.192+.09*v,(.192+.08*v)*.86,pe.z+.070-l_*v,0), pellejo, nu=26, nv=48, abre=lambda v: 163-3*v, sem=g*7, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=34, defo=gira(g), rig=.9)
quita(cu)
tubo([C_(math.tau*j/18, .004*math.sin(j*1.3), 1.0) for j in range(19)], .0360, cuero, n=120, seg=10, plano=.26, normal=redondo, rug=.05)
for z in (-.029,.029): tubo([C_(math.tau*j/18, z+.004*math.sin(j*1.3), 1.05) for j in range(19)], .0080, oro, n=120, seg=8)
for k in range(22):
    a = math.tau*k/22
    if abs(math.sin(a)+1) < .05: continue
    q = T(C_(a,0,1.085))@base(redondo(C_(a)),V((0,0,1))).to_4x4()
    aro(q, .0165, .0055, viejo if k%2 else oro, .42, 22)
    remache(q@V((0,0,.001)), .0070, vidrio if k%2 else oro)
    s_ = q@V((0,-.018,0))
    tubo([s_, s_+V((0,0,-.026))+redondo(s_)*.004, s_+V((0,0,-.054+.012*(k%2)))], lambda f: .0062*(1-f)**.6+.0004, diente, n=10, seg=8)
# Hebilla: una calavera de oro con los ojos encendidos.
q = T(C_(-math.pi/2,-.002,1.14))@Rz.to_4x4()
c = Carne()
Q = lambda x, y, z: q@V((x,y,z))
c.bola(Q(0,.006,.018), .040, (1,.72,.92), Rz)
c.bola(Q(0,-.004,-.018), .026, (1.05,.75,1.0), Rz)
for x in (-1,1):
    c.arco([Q(x*.008,-.028,.020), Q(x*.020,-.030,.030), Q(x*.034,-.016,.022)], .0068)
    c.bola(Q(x*.026,-.012,-.006), .0125)
c.tramo(Q(0,-.028,.014), Q(0,-.034,-.004), .0045, .0060)
c.funde('hebilla', oro, .0016, 3, 0, None, ((.010,.0012),))
for x in (-1,1): remache(Q(x*.0155,-.0255,.0095), .0072, vidrio)
for k in range(7): remache(Q((k-3)*.0062,-.0265,-.0310+.0012*abs(k-3)), .0036, diente)

# ---------- lanza: asta forrada, hoja de obsidiana con dientes y penacho
punta = mango+eje*arriba
cola = mango-eje*abajo
tubo([cola, cola.lerp(punta,.33)+V((0,0,.004)), cola.lerp(punta,.66)-V((0,0,.004)), punta], lambda f: .0150-.0025*f, madera, n=90, seg=12, rug=.10)
for a, b in ((-.16,.16),(arriba-.30,arriba-.06)): venda(mango+eje*a, mango+eje*b, .0165, .0155, cuero, 11, .0088, a)
venda(cola+eje*.06, cola+eje*.16, .0175, .0170, soga, 7, .0068, 2)
if i < 2:
    filo([(-.012,.0),(-.020,-.05),(0,-.16),(.020,-.05),(.012,.0)], .014, viejo, T(cola)@base(eje,V((0,-1,0))).to_4x4(), .4)
    M = T(punta-eje*.045)@base(eje, V((0,-1,.02))).to_4x4()
    pieza(M, [(.016,-.035),(.030,-.022),(.027,.012),(.034,.026),(.030,.052),(.016,.060)], oro, 36, .001)
    hoja = [(0,.560),(.026,.470),(.050,.360),(.060,.250),(.054,.150),(.036,.080),(.020,.030)]
    filo(hoja+[(-x,z) for x, z in hoja[::-1][:-1]], .016, vidrio, M, .46)
    for g in (-1,1):
        for (x0,z0), (x1,z1) in zip(hoja[1:-1], hoja[2:]):
            for f in (.25,.75):
                x, z = x0+(x1-x0)*f, z0+(z1-z0)*f
                filo([(0,-.014),(g*.026,-.004),(g*.010,.012),(0,.014)], .005, oro, M@T((g*x*.96,0,z)), .4)
        filo([(0,.030),(g*.060,.020),(g*.110,.062),(g*.118,.110),(g*.086,.076),(g*.040,.062),(0,.066)], .010, oro, M, .42)
    for k in range(16):
        g = k*math.tau/16
        n = M.to_3x3()@V((math.sin(g),math.cos(g),0))
        plumas.pon(M@V((.020*math.sin(g),.020*math.cos(g),-.030)), -eje*.92+n*.42, n, .150*u_(.85,1.12), .0175, .12, 26, (lambda f: .20+.45*f) if k%2 else (lambda f: .45+.45*f))
else:
    # ---------- estandarte: travesaño, paño con cenefas, disco solar y flecos
    x_ = Rz@V((1,0,0))
    y_ = Rz@V((0,1,0))
    alto_ = punta-eje*.150
    pieza(T(cola)@base(eje,V((0,-1,0))).to_4x4(), [(.001,-.030),(.012,.0),(.022,.060),(.020,.110),(.016,.120)], viejo, 22, .001)
    tubo([alto_+x_*k*.41+V((0,0,.008*math.sin(k*5))) for k in (-1,-.5,0,.5,1)], .0145, madera, n=60, seg=11, rug=.12)
    venda(alto_-eje*.030, alto_+eje*.030, .0235, .0235, soga, 5, .0085, 3)
    for s in (-1,1):
        pieza(T(alto_+x_*s*.41)@base(x_*s,V((0,-1,0))).to_4x4(), [(.017,-.030),(.022,.0),(.020,.030),(.010,.044),(.022,.064),(.001,.112)], oro, 22, .001)
        for k in range(5): plumas.pon(alto_+x_*s*(.39-.012*k)-V((0,0,.012)), V((s*.10*k-.1*s,-.06,-1)), y_*-1, .200*u_(.85,1.12), .0200, .10, 30, (lambda f: .20+.45*f) if k%2 else (lambda f: .45+.45*f))
    pendon = tela('pendón', (.030,.150,.112), (.010,.050,.040), .40)
    cenefa(pendon, [(.0,.050,SANGRE,False), (.055,.070,ORO_,False), (.080,.150,ORO_,True), (.160,.175,ORO_,False), (.660,.675,ORO_,False), (.690,.770,SANGRE,True), (.785,.800,ORO_,False), (.815,.895,ORO_,True), (.910,.925,ORO_,False)], 7)
    ancho, largo, nu, nv = .66, .90, 90, 120
    vs, fs, uv = [], [], []
    for j in range(nv+1):
        v = j/nv
        for k in range(nu+1):
            u = k/nu
            p = alto_+x_*((u-.5)*ancho*(1-.07*v+.02*math.sin(v*5)))-y_*(.032+(.008+.055*v)*(1+math.sin(u*7.4+v*2.4))+.014*v*(1+math.sin(u*15+v*4))+.04*v*v)  # siempre por delante del asta
            vs.append(p-V((0,0,.012+v*largo*(1+.10*abs(2*u-1))+.010*math.sin(u*math.pi*8)*(1-v)**3)))
            uv.append((u, v))
    for j in range(nv):
        for k in range(nu): q = j*(nu+1)+k; fs.append((q, q+1, q+nu+2, q+nu+1))
    o = objeto('pendón', vs, fs, pendon)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    o.modifiers.new('g', 'SOLIDIFY').thickness = .005
    for k in range(9): tubo([alto_+x_*(-.30+.075*k)+y_*(.021*math.cos(a))+V((0,0,.021*math.sin(a))) for a in [math.tau*j/10 for j in range(11)]], .0085, soga, n=22, seg=6, plano=.5)
    centro_ = vs[57*(nu+1)+nu//2]-y_*.016
    M = T(centro_)@base(-y_+V((0,0,.10)), V((0,0,1))).to_4x4()@Matrix.Scale(1.9,4)
    pieza(M, [(.001,.010),(.022,.009),(.026,.004),(.040,.004),(.046,.009),(.054,.006),(.056,-.003),(.001,-.006)], oro, 44, .001)
    for k in range(16): filo([(-.0085,.052),(0,.090 if k%2 == 0 else .072),(.0085,.052)], .004, oro if k%2 == 0 else viejo, M@rot(90,0,0)@rot(0,22.5*k,0), .4)
    o = bola((0,0,0), 1); o.matrix_world = M@T((0,0,.008))@Matrix.Diagonal((.0165,.0165,.0085,1)); o.data.materials.append(luminoso('sol', LUZ, 2.2))
    # El remate de la punta: otro disco, que es de donde sale la luz que cura.
    M = T(punta+eje*.060)@base(-y_, eje).to_4x4()@Matrix.Scale(1.35,4)
    pieza(T(punta-eje*.020)@base(eje,V((0,-1,0))).to_4x4(), [(.013,-.020),(.022,.0),(.014,.016),(.018,.030),(.001,.040)], oro, 22, .001)
    pieza(M, [(.001,.014),(.024,.013),(.029,.006),(.041,.006),(.047,.012),(.054,.008),(.056,-.008),(.047,-.012),(.001,-.014)], oro, 44, .001)
    for k in range(12): filo([(-.0100,.050),(-.0125,.074),(0,.118 if k%2 == 0 else .092),(.0125,.074),(.0100,.050)], .009, oro if k%2 == 0 else vidrio, M@rot(90,0,0)@rot(0,30*k,0), .42)
    sol = M@V((0,0,.012))
    o = bola((0,0,0), 1); o.matrix_world = M@T((0,0,.010))@Matrix.Diagonal((.0230,.0230,.0130,1)); o.data.materials.append(luminoso('remate', LUZ, 3))
plumas.cierra(pluma, caña)

# ---------- rayos
filo_ = M@V((0,0,.560))
if i == 2:
    from arena import granos
    foco, cura = sol, luminoso('cura', LUZ, 1.6)
    palma_ = t.palma('left')+n_*.055
    for k in range(3):      # hilos de luz que suben de la palma
        q = [palma_+V(((.012+.050*f)*math.cos(k*2.1+f*5.5),(.012+.050*f)*math.sin(k*2.1+f*5.5),.30*f)) for f in [j/13 for j in range(14)]]
        tubo(q, lambda f: .0034*math.sin(math.pi*min(1,f*.9+.1))**.8*(1-.55*f)+.0003, cura, n=70, seg=6, rug=.4, sem=k)
    granos([palma_+V((random.gauss(0,.045),random.gauss(0,.045),abs(random.gauss(0,.16)))) for _ in range(150)], cura, (.0012,.0040))
    granos([cola+V(((.16+.10*u_(0,1))*math.cos(a),(.16+.10*u_(0,1))*math.sin(a),u_(0,1)**2*1.5)) for a in [u_(0,math.tau) for _ in range(420)]], cura, (.0012,.0044))
    luz('POINT', palma_+V((0,-.04,.10)), 1.6, LUZ, .05, grupo='f')
elif i == 0:
    bolaR = t.palma('left')+n_*.120+V((0,0,.020))
    remache(bolaR, .030, nucleo)
    for k in range(34):
        d = V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()
        e = d.cross(V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))).normalized()
        rayo(bolaR+d*.030, bolaR+(d*.75+e*.65).normalized()*u_(.075,.118), .014, .0030, chispa, k, 1 if k%3 == 0 else 0)
    for k, (d, lo) in enumerate(((V((.72,-.30,.35)),.42),(V((.35,-.40,-.80)),.52),(V((.80,-.20,-.30)),.34))):
        rayo(bolaR+d.normalized()*.06, bolaR+d.normalized()*lo, .045, .0042, chispa, 60+k, 3)
    for k in range(3): rayo(w('codo.left')+V((0,-.05,.02)), t.palma('left')+n_*.03, .038, .0030, chispa, 80+k, 1)
    rayo(filo_, filo_+V((.16,-.05,.10)), .030, .0032, chispa, 91, 2)
    rayo(M@V((0,0,.08)), filo_, .050, .0034, chispa, 95, 2)
    foco = bolaR
else:
    for k, (d, lo) in enumerate(((V((.55,-.60,.50)),.25),(V((.50,-.60,-.60)),.28),(V((-.05,-.55,.75)),.27),(V((-.10,-.45,-.90)),.36),(V((.80,-.70,-.05)),.22))):
        rayo(filo_, filo_+d.normalized()*lo, .040, .0042, chispa, 20+k, 2)
    for k in range(3): rayo(M@V((0,0,-.04)), filo_, .060, .0034, chispa, 40+k, 1)
    remache(filo_, .013, nucleo)
    rayo(w('muneca.left')+V((0,-.05,.03)), M@V((0,0,.04)), .055, .0030, chispa, 50, 2)
    foco = filo_
ojos = mira(t, RAYO, 6)

plato(alto=(2.76,2.76,2.92)[i], centro=(1.24,1.24,1.38)[i], res=(int((1080,1540,1120)[i]*esc),int(1280*esc)), cam_z=1.18, dist=5.4)
luz('AREA', (-1.1,-2.1,1.9), 150, (1,.88,.72), 1.0, (0,0,1.1))
luz('AREA', (1.0,-2.2,.8), 24, (1,.84,.70), 1.0, (0,0,.8))
luz('POINT', foco+V((0,-.16,.02)), 2.6, RAYO, .06, grupo='f')
luz('POINT', K(.02,-.28,1.50), .35, RAYO, .06, grupo='f')
luz('POINT', corazon+V((0,-.12,0)), .5, LUZ, .05, grupo='f')
luz('AREA', (1.3,-.4,1.5), 14, RAYO, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.7,1.8), 30, LUZ, .8, (0,0,1.2), grupo='f')
tomas(('fanatico0','fanatico1','portaestandarte0')[i], spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
