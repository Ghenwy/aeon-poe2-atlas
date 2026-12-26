"""Cosechador de plaga. Una mantis de más de dos metros, de pie, con cuatro alas de hoja seca y las hoces manchadas."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

pose, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia([-27, 24][pose], pose+211)
def quitina(nombre, oscuro, medio, claro, brillo=(.24,.58), grano=30, surco=.55, reflejo=.42):
    """Caparazón: tres tonos en manchas, motas negras, brillo desigual y surcos finos."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    tc = N(t, 'ShaderNodeTexCoord')
    gr = N(t, 'ShaderNodeTexNoise', inp={'Scale': 6.5, 'Detail': 9, 'Roughness': .66, 'Distortion': .6})
    mo = N(t, 'ShaderNodeTexNoise', inp={'Scale': grano*2.1, 'Detail': 3, 'Roughness': .6})
    su = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': grano, 'Randomness': 1})
    fi = N(t, 'ShaderNodeTexNoise', inp={'Scale': grano*4, 'Detail': 5, 'Roughness': .7})
    for k in (gr, mo, su, fi): l.new(tc.outputs['Object'], k.inputs['Vector'])
    c = mat.rampa(t, (.30, oscuro), (.50, medio), (.72, claro)); l.new(gr.outputs['Fac'], c.inputs[0])
    pi = mat.rampa(t, (.30, (.16,.15,.14)), (.44, (1,1,1))); l.new(mo.outputs['Fac'], pi.inputs[0])
    ao = N(t, 'ShaderNodeAmbientOcclusion', samples=8, inp={'Distance': .07})
    ho = mat.rampa(t, (.25, (.10,.085,.075)), (.88, (1,1,1))); l.new(ao.outputs['AO'], ho.inputs[0])
    x = c.outputs[0]
    for k in (pi, ho):
        mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mu.inputs[0].default_value = 1
        l.new(x, mu.inputs[6]); l.new(k.outputs[0], mu.inputs[7]); x = mu.outputs[2]
    l.new(x, b.inputs['Base Color'])
    ro = N(t, 'ShaderNodeMapRange', inp={'From Min': .34, 'From Max': .66, 'To Min': brillo[0], 'To Max': brillo[1]})
    l.new(fi.outputs['Fac'], ro.inputs['Value']); l.new(ro.outputs[0], b.inputs['Roughness'])
    b.inputs['Specular IOR Level'].default_value = reflejo
    b1 = N(t, 'ShaderNodeBump', inp={'Strength': surco, 'Distance': .006}); l.new(su.outputs['Distance'], b1.inputs['Height'])
    b2 = N(t, 'ShaderNodeBump', inp={'Strength': .5, 'Distance': .003}); l.new(fi.outputs['Fac'], b2.inputs['Height'])
    l.new(b1.outputs[0], b2.inputs['Normal']); l.new(b2.outputs[0], b.inputs['Normal'])
    return m
coraza = quitina('coraza', (.018,.024,.016), (.074,.088,.048), (.215,.205,.108), reflejo=.26)
canto = quitina('canto', (.060,.046,.028), (.210,.175,.100), (.420,.360,.215), (.30,.62), 44)
junta = quitina('juntura', (.007,.008,.006), (.018,.020,.015), (.050,.050,.038), (.26,.55), 38)
palo = quitina('palo', (.070,.056,.036), (.235,.200,.128), (.440,.385,.255), (.34,.66), 46)
hoz = quitina('hoz', (.012,.001,.001), (.085,.004,.002), (.205,.012,.005), (.38,.66), 34, .45, .10)
def faceta(nombre, fondo, color, fuerza, celdas=150):
    """Ojo de insecto: vidrio oscuro en celdillas, encendido por dentro. Brilla el centro y se apaga hacia el borde."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    tc = N(t, 'ShaderNodeTexCoord')
    ce = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': celdas, 'Randomness': .25}); l.new(tc.outputs['Object'], ce.inputs['Vector'])
    re = mat.rampa(t, (.02, (0,0,0)), (.16, (1,1,1))); l.new(ce.outputs['Distance'], re.inputs[0])
    ca = N(t, 'ShaderNodeLayerWeight', inp={'Blend': .5})
    ap = mat.rampa(t, (.0, (1,1,1)), (.055, (.55,.55,.55)), (.17, (.10,.10,.10)), (.45, (.020,.020,.020)), (.8, (0,0,0))); l.new(ca.outputs['Facing'], ap.inputs[0])
    mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mu.inputs[0].default_value = 1
    l.new(re.outputs[0], mu.inputs[6]); l.new(ap.outputs[0], mu.inputs[7])
    fu = N(t, 'ShaderNodeMath', operation='MULTIPLY'); fu.inputs[1].default_value = fuerza; l.new(mu.outputs[2], fu.inputs[0])
    l.new(fu.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (*color, 1)
    b.inputs['Base Color'].default_value = (*fondo, 1)
    b.inputs['Roughness'].default_value = .24
    bp = N(t, 'ShaderNodeBump', inp={'Strength': .35, 'Distance': .0015}); l.new(re.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    m['emite'] = 1
    return m

base_ = base
def placa(c, r, m, mat3=None):
    o = bola((0,0,0), 1)
    o.matrix_world = s.G@T(c)@(mat3.to_4x4() if mat3 else Matrix.Identity(4))@Matrix.Diagonal((*r,1))
    o.data.materials.append(m)
    o.data.shade_smooth()

# ---------- Vientre colgante y tórax alto, en anillos
def camino(puntos):
    c = curva([Vector(p) for p in puntos], 60)
    return lambda t: c[min(len(c)-1, max(0, round(t*(len(c)-1))))]
vientre = camino([(0,.10,1.10), (0,.30,1.06), (0,.47,.84), (0,.47,.54), (0,.36,.30)])
torax = camino([(0,.12,1.08), (0,.06,1.24), (0,-.02,1.42), (0,-.15,1.58), (0,-.27,1.67)])
gordo = lambda t: .070+.150*math.sin(math.pi*min(1,.10+.86*t))**.9*(1-.62*max(0,t-.62)/.38)
pecho = lambda t: .072+.098*math.exp(-((t-.60)/.24)**2)
for k in range(9):
    t = k/8
    s.bola(vientre(t), gordo(t), (1,1,.86))
    s.bola(vientre(min(1,t+.05)), gordo(t)*.94, (1,1,.80))
for k in range(8):
    t = k/7
    s.bola(torax(t), pecho(t), (1.08,.92,1))
s.piel(coraza, .0080, 3, ((.06,.006),(.014,.0025)))
# Cada anillo del vientre asoma por debajo del anterior, con su canto claro y una espina
for k in range(1,8):
    t = k/8
    d = (vientre(min(1,t+.05))-vientre(max(0,t-.05))).normalized()
    base = d.to_track_quat('Z','X').to_matrix()
    placa(vientre(t), (gordo(t)*1.035, gordo(t)*1.035, .030), canto, base)
    placa(vientre(t)+d*.020, (gordo(t)*.985, gordo(t)*.985, .034), junta, base)
    fuera = Vector((0,1,.25))
    fuera = (fuera-d*fuera.dot(d)).normalized()
    p = vientre(t)+fuera*gordo(t)
    s.cuerno([p-fuera*.02, p+fuera*.050+d*.012, p+fuera*.088+d*.060], .018, canto, n=14, seg=8)
s.cuerno([vientre(1), vientre(1)+Vector((0,-.05,-.08)), vientre(1)+Vector((0,-.15,-.13))], .040, junta)
# Escudo del pronoto: dos placas que cubren los hombros
for x in (-1,1):
    placa((x*.085,.020,1.485), (.090,.150,.105), coraza, rot(-32,0,x*14).to_3x3())
    placa((x*.092,-.075,1.585), (.066,.120,.070), canto, rot(-38,0,x*12).to_3x3())
    for y, z, h in ((.110,1.500,.13),(.020,1.600,.15),(-.090,1.680,.12)):
        s.cuerno([(x*.080,y,z), (x*.120,y+.03,z+h*.55), (x*.128,y+.10,z+h)], .0170, canto, n=14, seg=8)

# ---------- Cabeza de mantis: dos ojos enormes, el morro en punta y una cresta
C = Vector((0,-.355,1.740))
cab = rot([24,30][pose],[-6,8][pose],[10,-12][pose]).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
s.esferas = []
def carne(a, b, r0, r1, n=7, r3=(1,1,1)):
    for k in range(n): s.bola(K(*Vector(a).lerp(Vector(b),k/(n-1))), r0+(r1-r0)*k/(n-1), r3)
carne((0,.075,-.010), (0,.010,.022), .070, .078)
carne((0,-.020,.010), (0,-.108,-.128), .058, .024, 9)
for x in (-1,1):
    carne((x*.020,-.070,.052), (x*.150,-.022,.098), .021, .012, 9)      # cejas que tapan el ojo por arriba
    carne((x*.128,-.030,-.020), (x*.030,-.104,-.118), .019, .015, 9)    # y pómulos que bajan hasta la boca
    carne((x*.050,.050,.050), (x*.120,.030,.030), .038, .026, 5)
s.piel(coraza, .0042, 3, ((.03,.005),(.009,.0025)))
placa((0,-.275,1.680), (.050,.090,.054), junta)
lente = faceta('lente', (.010,.006,.016), (.40,.10,1), 5)
ojos = []
for x in (-1,1):
    placa(K(x*.094,-.030,.032), (.044,.050,.054), lente, cab@rot(-10,0,x*18).to_3x3())
    ojos.append(s.G@K(x*.104,-.070,.038))
    # Dos pares de mandíbulas abiertas: las de fuera, claras y dentadas; las de dentro, rojas
    q = [K(x*.030,-.090,-.092), K(x*.066,-.126,-.128), K(x*.074,-.160,-.186), K(x*.040,-.180,-.236)]
    s.cuerno(q, .0205, canto, n=30, seg=10, potencia=.60)
    cq = curva(q, 13)
    for i in (5,7,9): s.cono(cq[i], cq[i]+(K(0,-.150,-.200)-cq[i]).normalized()*.026, .0055, canto)
    s.cuerno([K(x*.014,-.104,-.122), K(x*.030,-.132,-.160), K(x*.016,-.150,-.204)], .0105, hoz, n=22, seg=8, potencia=.6)
    s.cuerno([K(x*.046,-.070,-.080), K(x*.104,-.110,-.150), K(x*.112,-.140,-.230), K(x*.092,-.170,-.262)], .0062, junta, n=22, seg=8, potencia=.35)
    s.cuerno([K(x*.036,-.066,.066), K(x*.090,-.200,.260), K(x*.190,-.215,.440), K(x*.300,-.120,.560)], .0098, junta, n=40, seg=8, potencia=.45)
    for k in range(4):
        s.cuerno([K(x*(.016+.034*k),-.035+.010*k,.080), K(x*(.030+.052*k),.035,.140), K(x*(.036+.070*k),.120,.185-.018*k)], .0145, canto, n=14, seg=8)

# ---------- Patas
def pata(puntos, radios, m, giba=.35):
    for (a, b), r in zip(zip(puntos, puntos[1:]), radios):
        a, b = Vector(a), Vector(b)
        medio = a.lerp(b,.5)+Vector((0,.012,.020))
        tubo([s.G@a, s.G@medio, s.G@b], lambda f, r=r: r*(.70+giba*math.sin(math.pi*min(1,f*.9+.08))), m, n=26, seg=12, rug=.07)
        placa(a, (r*.98,)*3, junta)
def placas(a, b, r, fuera, n=4, m=coraza):
    a, b, h = Vector(a), Vector(b), Vector(fuera)
    d = (b-a).normalized()
    h = (h-d*h.dot(d)).normalized()
    m3 = base_(d, h)
    l = (b-a).length
    for k in range(n):
        f = (k+.55)/n
        g = r*(.80+.42*math.sin(math.pi*min(1,f*.9+.08)))
        placa(a.lerp(b,f)+h*g*.40, (g*.80, g*.70, l/n*.92), m, m3@rot(-7,0,0).to_3x3())
        placa(a.lerp(b,f)+h*g*.375+d*l/n*.09, (g*.80, g*.70, l/n*.90), canto, m3@rot(-7,0,0).to_3x3())
def puas(a, b, hacia, n, largo, r, m=canto, desde=.15, hasta=.92):
    a, b, h = Vector(a), Vector(b), Vector(hacia)
    d = (b-a).normalized()
    h = (h-d*h.dot(d)).normalized()
    for k in range(n):
        q = a.lerp(b, desde+(hasta-desde)*k/max(1,n-1))
        s.cono(q+h*r*.4, q+h*(r*.4+largo*(1-.35*k/n))+d*largo*.35, r*.30, m)
def filo_de(puntos, ancho, grueso, m, lado, dientes=11):
    """Hoja curva: plana hacia los lados, gruesa por el lomo y afilada por dentro, con sus dientes."""
    c = curva([Vector(p) for p in puntos], 34)
    vs, fs, seg = [], [], 14
    n = Vector((lado,0,0))
    for k, q in enumerate(c):
        f = k/(len(c)-1)
        d = (c[min(len(c)-1,k+1)]-c[max(0,k-1)]).normalized()
        w = n.cross(d).normalized()*(-lado)
        nn = d.cross(w).normalized()
        A = ancho*(.55+.62*math.sin(math.pi*min(1,f*.80+.10)))*(1-f)**.42+.001
        G_ = grueso*(1-f)**.55+.0008
        for j in range(seg):
            a = math.tau*j/seg
            u = math.cos(a)
            vs.append(s.G@(q+w*A*u+nn*G_*math.sin(a)*(.55+.45*u)))
    for k in range(len(c)-1):
        for j in range(seg):
            a, b = k*seg+j, k*seg+(j+1)%seg
            fs.append((a,b,b+seg,a+seg))
    objeto('hoja', vs, fs, m)
    for k in range(dientes):
        i = 5+round((len(c)-12)*k/(dientes-1))
        f = i/(len(c)-1)
        d = (c[i+1]-c[i-1]).normalized()
        w = n.cross(d).normalized()*lado
        A = ancho*(.55+.62*math.sin(math.pi*min(1,f*.80+.10)))*(1-f)**.42
        s.cono(c[i]+w*A*.72, c[i]+w*(A+.050*(1-.5*f))+d*.030, .0105, m)
# Los brazos de segar: uno arriba, a punto de caer, y el otro delante. Se alza el de fuera, que el otro taparía la cara
ALTOS = [(0, 1), (1, .38)][pose]
for x, sube in zip((1,-1), ALTOS):
    a = Vector((x*.135,-.130,1.530))
    b = Vector((x*(.375+.045*sube),-.150+.02*sube,1.600+.290*sube))
    c = Vector((x*(.420+.130*sube),-.560+.115*sube,1.430+.700*sube))
    pata((a,b,c), (.058,.066), coraza)
    placas(b, c, .066, (x*.5,.35,1), 4)
    puas(b, c, (0,-.15,-1), 6, .085, .058)
    puas(b, c, (x*.4,.3,1), 4, .055, .050)
    placa(c, (.050,.050,.050), junta)
    p1 = c.lerp(Vector((x*(.400+.13*sube),-.900+.03*sube,1.330+.80*sube)), .62)
    p2 = Vector((x*(.350+.12*sube),-.930-.02*sube,1.100+.72*sube))
    p3 = Vector((x*(.240+.07*sube),-.900-.03*sube,.790+.68*sube))
    filo_de((c, p1, p2, p3), .066, .021, hoz, x)
# Los de en medio, finos y claros, recogidos delante del vientre
for x in (-1,1):
    e = .03*x*(1-2*pose)
    q = ((x*.120,-.085,1.330), (x*.330,-.235,1.120+e), (x*.205,-.470,1.010+e), (x*.130,-.520,.830+e))
    pata(q, (.030,.024,.015), palo, .30)
    puas(q[1], q[2], (0,0,-1), 4, .040, .020, palo)
    for g in (-1,1): s.cono(q[3], Vector(q[3])+Vector((g*.022,-.034,-.062)), .0075, junta)
# Y los que lo sostienen
for x in (-1,1):
    y = .10*x*(1-2*pose)
    q = ((x*.105,.075,1.080), (x*.330,-.115-y,.905), (x*.345,.120-y,.420), (x*.405,-.030-y,.030))
    pata(q, (.066,.046,.026), coraza, .42)
    placas(q[0], q[1], .066, (x*1,-.5,.8), 4)
    puas(q[0], q[1], (x*.5,-.2,1), 4, .055, .055)
    puas(q[1], q[2], (0,1,0), 7, .070, .040)
    puas(q[2], q[3], (0,1,.2), 4, .045, .024)
    for g, l in ((-1,.105),(1,.105),(0,.13)): s.cuerno([q[3], Vector(q[3])+Vector((g*.050,-l*.55,.012)), Vector(q[3])+Vector((g*.075,-l,-.026))], .0145, junta, n=12, seg=8)

# ---------- Alas: hoja larga con una muesca, acabada en un rizo. Los nervios van en relieve y el resto lo dibuja el material
def membrana():
    m = bpy.data.materials.new('ala')
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    uv = N(t, 'ShaderNodeUVMap')
    ce = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': 1, 'Randomness': .85})
    ru = N(t, 'ShaderNodeTexNoise', inp={'Scale': .55, 'Detail': 7, 'Roughness': .62})
    for k in (ce, ru): l.new(uv.outputs[0], k.inputs['Vector'])
    base = mat.rampa(t, (.28,(.040,.052,.026)), (.50,(.130,.150,.066)), (.76,(.300,.265,.120)))
    l.new(ru.outputs['Fac'], base.inputs[0])
    nervio = mat.rampa(t, (.0,(.16,.15,.13)), (.050,(.42,.42,.40)), (.115,(1,1,1)))
    l.new(ce.outputs['Distance'], nervio.inputs[0])
    mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    mu.inputs[0].default_value = 1
    l.new(base.outputs[0], mu.inputs[6]); l.new(nervio.outputs[0], mu.inputs[7])
    l.new(mu.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .46
    b.inputs['Specular IOR Level'].default_value = .45
    bp = N(t, 'ShaderNodeBump', inp={'Strength': .55, 'Distance': .004})
    l.new(nervio.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    tr = N(t, 'ShaderNodeBsdfTranslucent'); l.new(mu.outputs[2], tr.inputs[0])
    me = N(t, 'ShaderNodeMixShader'); me.inputs[0].default_value = .42
    l.new(b.outputs[0], me.inputs[1]); l.new(tr.outputs[0], me.inputs[2])
    # El borde de atrás, comido: el atributo dice cuánto falta para llegar a él
    at = N(t, 'ShaderNodeAttribute', attribute_name='borde')
    ag = N(t, 'ShaderNodeTexNoise', inp={'Scale': 1.5, 'Detail': 4, 'Roughness': .7}); l.new(uv.outputs[0], ag.inputs['Vector'])
    ma = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD'); ma.inputs[1].default_value = .62; l.new(at.outputs['Fac'], ma.inputs[0]); l.new(ag.outputs['Fac'], ma.inputs[2])
    gt = N(t, 'ShaderNodeMath', operation='LESS_THAN'); gt.inputs[1].default_value = 1.03; l.new(ma.outputs[0], gt.inputs[0])
    no = N(t, 'ShaderNodeBsdfTransparent'); fi = N(t, 'ShaderNodeMixShader')
    l.new(gt.outputs[0], fi.inputs[0]); l.new(no.outputs[0], fi.inputs[1]); l.new(me.outputs[0], fi.inputs[2])
    l.new(fi.outputs[0], t['Material Output'].inputs[0])
    return m
ALA = membrana()
ATRAS = [(0,.030),(.10,.090),(.30,.200),(.46,.235),(.55,.215),(.605,.110),(.645,.095),(.72,.140),(.80,.120),(.90,.045),(1,.010)]
DELANTE = [(0,.022),(.20,.040),(.50,.052),(.75,.040),(.92,.020),(1,.008)]
def sigue(tabla, u):
    for (a, x), (b, y) in zip(tabla, tabla[1:]):
        if u <= b: return x+(y-x)*(u-a)/(b-a)
    return tabla[-1][1]
def ala(base, d, largo, ancho, normal, dobla, x, sem):
    base, d, n = Vector(base), Vector(d).normalized(), Vector(normal).normalized()
    w = d.cross(n).normalized()*x     # hacia el borde de atrás
    n = w.cross(d).normalized()
    nu, nv = 74, 16
    centro = lambda u: base+d*(largo*u)+w*(-dobla*largo*u*u*.30+.11*largo*max(0,u-.84)**2*28)+n*(.10*largo*math.sin(u*2.4))
    vs, fs, uv, borde = [], [], [], []
    for a in range(nu+1):
        u = a/nu
        for b in range(nv+1):
            v = b/nv
            q = -sigue(DELANTE,u)*ancho*(1-v)+sigue(ATRAS,u)*ancho*v
            onda = .012*math.sin(u*19+sem)*v+.020*noise.noise(Vector((u*7,v*3,sem)))
            vs.append(s.G@(centro(u)+w*q+n*(onda-.35*q*q)))
            uv.append((u*largo*15+sem, q*15))
            borde.append(max(0,(v-.45)/.55)*min(1,u*3))
    for a in range(nu):
        for b in range(nv):
            i = a*(nv+1)+b
            fs.append((i,i+1,i+nv+2,i+nv+1))
    o = objeto('ala', vs, fs, ALA)
    ul = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: ul.data[li].uv = uv[o.data.loops[li].vertex_index]
    o.data.attributes.new('borde','FLOAT','POINT').data.foreach_set('value', borde)
    def nervio(v0, v1, r, hasta=1.0):
        q = []
        for k in range(26):
            u = hasta*k/25
            v = v0+(v1-v0)*u
            e = -sigue(DELANTE,u)*ancho*(1-v)+sigue(ATRAS,u)*ancho*v
            q.append(s.G@(centro(u)+w*e+n*(.012*math.sin(u*19+sem)*v+.020*noise.noise(Vector((u*7,v*3,sem)))-.35*e*e)))
        tubo(q, lambda f: r*(1-f)**.55+.0016, junta, n=60, seg=8)
    nervio(0, 0, .0165)
    nervio(.10, .12, .0095)
    nervio(.24, .42, .0068, .86)
    nervio(.34, .74, .0056, .58)
    nervio(.44, .95, .0046, .50)
abre = [1, 1.16][pose]
for x in (-1,1):
    ala((x*.070,.105,1.540), (x*.56*abre,.38,.88), 1.42, 1.04, (x*.10,-1,.34), .55, x, 3+x+pose)
    ala((x*.085,.150,1.430), (x*.98*abre,.36,.38), 1.26, .96, (x*.12,-1,.30), .50, x, 9+x+pose)

LUZ = (.49,.19,1)
plato(alto=3.06, centro=1.43, res=(int(1160*esc),int(1120*esc)), cam_z=1.5, dist=5.4)
luz('AREA', (-1.7,-3.0,2.7), 165, (1,.86,.68), 1.5, (0,-.2,1.3))
luz('AREA', (1.9,-1.2,1.0), 46, (.75,.95,.62), 1.2, (0,-.1,1.1))
luz('AREA', (.9,1.0,2.5), 60, LUZ, 1.1, (0,.1,1.4), grupo='f')
luz('AREA', (-1.5,.9,1.1), 46, LUZ, 1.0, (0,.1,1.2), grupo='f')
foco = s.G@K(0,-.16,-.13)
luz('POINT', foco+Vector((0,-.10,0)), .8, LUZ, .05, (0,0,0), grupo='f')
tomas(f'cosechador{pose}', spp, {'ojos': ojos, 'fuego': [foco], 'pie': [(0,0,0)]})
