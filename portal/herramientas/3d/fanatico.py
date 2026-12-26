"""Fanático de caos, el de la Chispa: un vaal desollado, con corona de cuchillas y una lanza de obsidiana.
0: suelta la bola de rayo. 1: apunta con la lanza."""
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
for k in range(15):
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
plumas.cierra(pluma, caña)

# ---------- rayos
filo_ = M@V((0,0,.560))
if i == 0:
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

plato(alto=2.76, centro=1.24, res=(int((1080,1540)[i]*esc),int(1280*esc)), cam_z=1.18, dist=5.4)
luz('AREA', (-1.1,-2.1,1.9), 150, (1,.88,.72), 1.0, (0,0,1.1))
luz('AREA', (1.0,-2.2,.8), 24, (1,.84,.70), 1.0, (0,0,.8))
luz('POINT', foco+V((0,-.16,.02)), 2.6, RAYO, .06, grupo='f')
luz('POINT', K(.02,-.28,1.50), .35, RAYO, .06, grupo='f')
luz('POINT', corazon+V((0,-.12,0)), .5, LUZ, .05, grupo='f')
luz('AREA', (1.3,-.4,1.5), 14, RAYO, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.7,1.8), 30, LUZ, .8, (0,0,1.2), grupo='f')
tomas(f'fanatico{i}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
