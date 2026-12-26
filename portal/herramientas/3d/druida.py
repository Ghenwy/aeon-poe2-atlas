"""El Druida. Torso desnudo con marcas de raíces, manto de hojas y las dos manos alzadas llamando a sus animales."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
from bestia import cuero_vivo, pelaje, suave
from mathutils.bvhtree import BVHTree
import bmesh
import numpy as np

spp, esc = [f(x) for f, x in zip((int, float), argumentos())]
random.seed(23)
u_ = random.uniform
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.10, manos=1.16)
E, w = t.E, t.w
# Hombros más anchos que los del esqueleto de serie.
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.024
    E.J['cadera.'+lado].location.x += s*.010
E.J['raiz'].location.z -= .080
posar(E, {'raiz': (0,0,12), 'pelvis': (-2,-3,0), 'lum1': (-3,3,-3), 'lum3': (-3,4,-3), 'torax': (3,4,-12), 'cer1': (4,0,0), 'craneo': (6,-7,-1), 'mandibula': (3,0,0)})
t.pisa('left', .330, -.12, 40)
t.pisa('right', -.245, .04, -24)
t.agarra('right', Vector((-.47,-.30,1.62)), Vector((.2,-.1,1)), Vector((-.80,.30,-1)), 26)
t.agarra('left', Vector((.53,-.34,1.33)), Vector((-.2,-.1,1)), Vector((.65,.45,-1)), 26)
E.J['craneo'].rotation_mode = 'QUATERNION'
manos = {lado: t.abre(lado, s*[34,16][s > 0], -40, 24) for lado, s in LADO.items()}
# Dedos separados y curvados, como garras.
for lado, s in LADO.items():
    posar(E, {**{f'd{d}{k}.{lado}': (-[4,38,34][k],0,s*(d-2.4)*13 if k == 0 else 0) for d in range(1,5) for k in range(3)},
              f'd00.{lado}': (-6,0,s*30), f'd02.{lado}': (-26,0,0)})
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@Vector((x,y,z))

# ---------- carne sobre los huesos
def huesos(patron, fuera=None):
    bm = bmesh.new()
    for n, o in E.piezas.items():
        if not re.search(patron, n) or (fuera and re.search(fuera, n)): continue
        me = o.data.copy()
        me.transform(o.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    return bm
class Carne:
    def __init__(s): s.b = bmesh.new()
    def bola(s, p, r, r3=(1,1,1), m3=None):
        bmesh.ops.create_icosphere(s.b, subdivisions=3, radius=1, matrix=T(p)@(m3.to_4x4() if m3 else Matrix())@Matrix.Diagonal((r*r3[0],r*r3[1],r*r3[2],1)))
    def tramo(s, a, b, r0, r1, giba=0, r3=(1,1,1), m3=None):
        n = max(5, int((b-a).length/(min(r0,r1)*.32)))
        for k in range(n):
            f = k/(n-1)
            s.bola(a.lerp(b,f), (r0+(r1-r0)*f)*(1+giba*math.sin(math.pi*f)), r3, m3)
    def arco(s, puntos, r):
        for p in curva(puntos, 15): s.bola(p, r)
    def funde(s, nombre, m, vox, alisa, infla=0, base_=None, relieves=()):
        me = bpy.data.meshes.new(nombre)
        s.b.to_mesh(me)
        s.b.free()
        if base_:
            base_.from_mesh(me)
            base_.to_mesh(me)
            base_.free()
        o = bpy.data.objects.new(nombre, me)
        sc().collection.objects.link(o)
        if infla:
            # Engordar antes de fundir cierra las suturas del cráneo y las juntas de los dedos.
            md = o.modifiers.new('i', 'DISPLACE'); md.strength = infla; md.mid_level = 0
        md = o.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = vox; md.use_smooth_shade = True
        md = o.modifiers.new('s', 'SMOOTH'); md.iterations = alisa; md.factor = .5
        for k, (tam, f) in enumerate(relieves):
            tx = bpy.data.textures.new(f'{nombre}{k}', 'CLOUDS'); tx.noise_scale = tam
            md = o.modifiers.new(f'd{k}', 'DISPLACE'); md.texture = tx; md.strength = f; md.mid_level = .5; md.texture_coords = 'GLOBAL'
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear()
        o.data = me
        me.materials.clear()
        me.materials.append(m)
        me.shade_smooth()
        return o
def arbol(o):
    o.data.calc_loop_triangles()
    return BVHTree.FromPolygons([v.co for v in o.data.vertices], [x.vertices for x in o.data.loop_triangles])

piel = cuero_vivo('piel', (.330,.190,.122), (.185,.094,.060), .46, 170)
c = Carne()
for lado, s in LADO.items():
    # Pecho, dorsales, trapecios y hombros.
    c.bola(P(s*.076,-.092,1.268), .066, (1.24,.60,.84), Rt)
    c.bola(P(s*.088,-.100,1.240), .052, (1.18,.56,.56), Rt)
    c.bola(P(s*.052,-.068,1.322), .052, (1.2,.7,.8), Rt)
    c.tramo(P(s*.150,.020,1.305), P(s*.112,.010,1.085), .058, .044)
    c.tramo(P(s*.030,.030,1.425), P(s*.150,.018,1.352), .040, .044)
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho+Rt@Vector((s*.010,-.006,.004)), .066, (1,1.02,1.08))
    c.tramo(ho, P(s*.110,-.070,1.300), .050, .044)
    eje_b, eje_a = (co-ho).normalized(), (mu-co).normalized()
    dentro = (eje_a-eje_b*eje_a.dot(eje_b)).normalized()
    c.tramo(ho, co, .047, .036, .06)
    c.tramo(ho.lerp(co,.28)+dentro*.017, ho.lerp(co,.80)+dentro*.014, .034, .028, .34)
    c.tramo(ho.lerp(co,.16)-dentro*.016, ho.lerp(co,.74)-dentro*.013, .035, .026, .26)
    c.tramo(co, mu, .043, .0235, .10)
    c.tramo(co+dentro*.004, co.lerp(mu,.52)+dentro*.006, .040, .028, .16)
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        c.tramo(mu, q[0], .0165, .0112)
        for a, b in zip(q,q[1:]): c.tramo(a, b, .0092, .0080)
        fin = q[-1]+(q[-1]-q[-2]).normalized()*.025
        c.tramo(q[-1], fin, .0078, .0056)
    q = [w(f'd{d}0.{lado}') for d in range(1,5)]
    for a, b in zip(q,q[1:]): c.tramo(a, b, .0110, .0110)
    c.tramo(mu.lerp(w('d00.'+lado),.35), w('d00.'+lado).lerp(w('d10.'+lado),.35), .021, .016)
    # Vientre y costados.
    a, b = P(s*.033,-.098,1.185), bajo(s*.031,-.112,.030)
    for k in range(34):
        f = k/33
        c.bola(a.lerp(b,f)+Rz@Vector((0,-.012*math.sin(math.pi*f),0)), .0315*(1+.075*math.cos(f*math.pi*7)), (1.06,.62,1), Rz)
    c.tramo(P(s*.112,-.010,1.090), bajo(s*.112,-.008,.075), .044, .050)
    # Gemelos y pies descalzos.
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ro, to, .056, .033)
    c.tramo(ro.lerp(to,.10)+Rz@Vector((0,.022,0)), ro.lerp(to,.55)+Rz@Vector((0,.016,0)), .042, .030, .22)
    pie = t.giro('tobillo.'+lado)
    c.tramo(to+pie@Vector((0,.018,-.020)), to+pie@Vector((s*.012,-.115,-.038)), .034, .021, 0, (1.25,1,.85), pie)
c.tramo(P(0,-.082,1.300), P(0,-.086,1.150), .040, .046, 0, (1.1,.62,1), Rt)
for z, r in ((1.12,.108),(1.17,.118),(1.23,.122),(1.29,.114),(1.35,.094)): c.bola(P(0,.008,z), r, (1.14,.80,.8), Rt)
c.tramo(P(0,-.022,1.130), bajo(0,-.020,.050), .104, .112, 0, (1.16,.80,1), Rz)
c.tramo(cara(0,.004,1.455), P(0,.012,1.372), .056, .064)
cuerpo = c.funde('cuerpo', piel, .0032, 9, .0022, huesos('.', 'tooth|hyoid|frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|mandible|femur|patella'), ((.030,.0028),))

c = Carne()
K = cara
for s in (-1,1):
    c.bola(K(s*.031,-.058,1.533), .0180)
    c.arco([K(s*.0145,-.0810,1.5375), K(s*.030,-.0885,1.5462), K(s*.0475,-.0755,1.5365)], .0034)
    c.arco([K(s*.0145,-.0800,1.5300), K(s*.030,-.0850,1.5205), K(s*.0470,-.0735,1.5290)], .0034)
    # Ceño bajo y duro.
    c.arco([K(s*.007,-.0985,1.5500), K(s*.027,-.0955,1.5600), K(s*.050,-.0800,1.5570)], .0092)
    c.bola(K(s*.0128,-.1075,1.5045), .0088)
    c.bola(K(s*.014,-.0930,1.5150), .0125)
    c.bola(K(s*.012,-.0910,1.5020), .0135)
    c.arco([K(s*.0170,-.0860,1.5060), K(s*.0330,-.0800,1.5075), K(s*.0480,-.0680,1.5090), K(s*.0590,-.0400,1.5130)], .0130)
    c.arco([K(s*.0190,-.0860,1.4940), K(s*.0340,-.0770,1.4930), K(s*.0460,-.0610,1.4910), K(s*.0520,-.0360,1.4900)], .0145)
    c.arco([K(s*.0240,-.0790,1.4780), K(s*.0370,-.0660,1.4740), K(s*.0460,-.0460,1.4720), K(s*.0490,-.0220,1.4700)], .0165)
    c.tramo(K(s*.047,-.0200,1.4530), K(s*.017,-.0800,1.4400), .0125, .0130)
    c.bola(K(s*.016,-.0915,1.4890), .0112)
    c.bola(K(s*.015,-.0855,1.4460), .0130)
    c.bola(K(s*.053,-.0380,1.5600), .0180)
    c.bola(K(s*.056,-.0080,1.5450), .0170)
    c.bola(K(s*.076,.0120,1.5250), .0170, (.5,.95,1.7), Rc)
    c.tramo(K(s*.054,.014,1.486), P(s*.018,-.052,1.350), .0145, .0125)
c.tramo(K(0,-.0975,1.5490), K(0,-.1110,1.5290), .0072, .0086)
c.tramo(K(0,-.1110,1.5290), K(0,-.1220,1.5085), .0086, .0118)
c.bola(K(0,-.1110,1.5010), .0068)
c.bola(K(0,-.0965,1.4910), .0100)
c.arco([K(-.024,-.0900,1.4785), K(-.010,-.1015,1.4822), K(0,-.1018,1.4806), K(.010,-.1015,1.4822), K(.024,-.0900,1.4785)], .0054)
c.arco([K(-.021,-.0900,1.4705), K(0,-.1005,1.4662), K(.021,-.0900,1.4705)], .0060)
c.bola(K(0,-.0925,1.4460), .0150)
c.bola(K(0,-.0560,1.4380), .0230)
c.tramo(K(0,.004,1.480), P(0,.010,1.380), .054, .058)
c.bola(K(0,-.0420,1.4230), .0125)
cabeza = c.funde('cabeza', piel, .0019, 9, .0030, huesos('frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|mandible'), ((.012,.0012),))
E.quitar('.')
BC, BH = arbol(cuerpo), arbol(cabeza)

VERDE = (.30,1,.36)
ojos = []
blanco = luminoso('iris', (.42,1,.40), 7)
for s in (-1,1):
    remache(K(s*.0305,-.0725,1.5333), .0128, metal('globo', (.62,.58,.50), (.40,.30,.24), .12, .95))
    p = K(s*.0300,-.0848,1.5335)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@Matrix.Diagonal((.0054,.0020,.0054,1))
    o.data.materials.append(blanco)
    ojos.append(p+Rc@Vector((0,-.004,0)))

# ---------- pelo, barba y cejas
pelo = pelaje('melena', (0,(.012,.008,.006)), (.45,(.052,.033,.022)), (.76,(.135,.102,.080)), (1,(.40,.37,.34)))
Mi = E.J['craneo'].matrix_world.inverted()
reposo = lambda p: Mi@p+E.P['craneo'][0]
def raices(n, vale, B=cabeza):
    ps, l = B.data.polygons, []
    while len(l) < n:
        f = ps[random.randrange(len(ps))]
        r = reposo(f.center)
        if vale(r): l.append((r, (Mi.to_3x3()@f.normal).normalized()))
    return l
gris = lambda q=.24: u_(.62,1) if random.random() < q else u_(.12,.55)
cabellera = lambda r: (r.z > 1.592 and r.y > -.066) or (r.z > 1.545 and r.y > -.020 and abs(r.x) > .050) or (r.y > .035 and r.z > 1.490)
curvas, tonos = [], []
for r, n in raices(1900, cabellera):
    s = (1 if r.x > 0 else -1) if abs(r.x) > .010 else random.choice((-1,1))
    j = lambda a: u_(-a,a)
    if r.y < .040:
        y = -.034+(r.y+.066)*.78+j(.010)
        q = [r, r+n*.008+Vector((s*.012,.004,.002)), Vector((s*(.086+u_(0,.016)),y,1.560+j(.008))), Vector((s*(.095+u_(0,.026)),y+j(.012),1.492)),
             Vector((s*(.098+u_(0,.040)),y+.006+j(.020),1.428)), Vector((s*(.094+u_(0,.054)),y+.004+j(.030),1.352+u_(-.045,.040)))]
    else:
        q = [r, r+n*.014+Vector((0,.004,-.006)), Vector((r.x*1.18+j(.010),.112+u_(0,.018),1.500)), Vector((r.x*1.30+j(.018),.120+u_(0,.026),1.430)),
             Vector((r.x*1.38+j(.030),.112+u_(0,.040),1.345+u_(-.04,.04)))]
    curvas.append([cara(*p) for p in q])
    tonos.append(gris())
haz(curvas, lambda f: .0023*(.55+.45*min(1,f*6))*(1-f)**.40+.0003, pelo, 18, 5, tonos)
curvas, tonos = [], []
barba = lambda r: r.z < 1.500-.55*max(0,-.052-r.y) and r.z > 1.424 and r.y < .006 and not (abs(r.x) < .023 and 1.4625 < r.z < 1.4870) and not (abs(r.x) < .034 and r.z > 1.486)
for r, n in raices(1250, barba):
    lo = u_(.030,.052)+.030*max(0,1-abs(r.x)/.03)
    q = [r, r+n*.0065+Vector((0,0,-.008)), r+n*.010+Vector((-r.x*.10+u_(-.006,.006),-.002,-lo*.55)), r+n*.004+Vector((-r.x*.38+u_(-.012,.012),u_(-.004,.010),-lo))]
    curvas.append([cara(*p) for p in q])
    tonos.append(gris(.42))
for k in range(150):
    x = u_(-.026,.026)
    s = 1 if x > 0 else -1
    r = Vector((x,-.0985+abs(x)*.42,1.4895+u_(-.003,.003)))
    curvas.append([cara(*p) for p in (r, r+Vector((s*.006,-.0065,-.004)), r+Vector((s*.015,-.0030,-.014)), r+Vector((s*.020,.0060,-.030-u_(0,.012))))])
    tonos.append(gris(.36))
haz(curvas, lambda f: .0020*(1-f)**.5+.00025, pelo, 11, 4, tonos)
curvas, tonos = [], []
for s in (-1,1):
    a = curva([Vector((s*.009,-.1060,1.5530)), Vector((s*.028,-.1040,1.5640)), Vector((s*.052,-.0870,1.5590))], 40)
    for k in range(120):
        r = a[random.randrange(40)]+Vector((u_(-.001,.001),u_(0,.002),u_(-.0035,.0035)))
        curvas.append([cara(*p) for p in (r, r+Vector((s*.005,-.0030,.0025)), r+Vector((s*.012,-.0010,.0030+u_(-.002,.003))))])
        tonos.append(gris(.25))
haz(curvas, lambda f: .00125*(1-f)**.5+.0002, pelo, 7, 4, tonos)

# ---------- marcas de raíces que suben por el pecho
marca = luminoso('marca', VERDE, .85)
marca.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.045,.022,.014,1)
def sobre(x, z):
    a, b = P(x,-.45,z), P(x,0,z)
    q = BC.ray_cast(a, (b-a).normalized(), .6)[0]
    return q
def raiz(x, z, ang, lo, nivel):
    puntos = []
    for k in range(int(lo/.009)+1):
        q = sobre(x,z)
        if q is None or abs(x) > .175 or z > 1.385: break
        puntos.append(q)
        ang += u_(-.24,.24)
        x, z = x+.009*math.sin(ang), z+.009*math.cos(ang)
    if len(puntos) > 3: tubo(puntos, lambda f: .0030*.80**nivel*(1-.55*f)+.0005, marca, n=len(puntos)*2, seg=6, rug=.5, sem=nivel)
    if nivel < 6 and len(puntos) > 3:
        for g in (-1,1): raiz(x, z, ang+g*u_(.32,.72), lo*u_(.60,.84), nivel+1)
raiz(-.012, 1.045, .06, .095, 0)
raiz(.028, 1.120, .55, .070, 1)
raiz(-.040, 1.130, -.60, .070, 1)

# ---------- ropa: calzón, vendas, falda de lana y musgo, sogas
lana = tela('lana', (.098,.118,.058), (.030,.038,.020), .95)
musgo = tela('musgo', (.120,.165,.058), (.036,.052,.020), 1.15)
pano = tela('paño', (.105,.074,.047), (.034,.024,.016), 0)
venda_ = metal('venda', (.150,.120,.066), (.048,.040,.024), .92, .5)
soga = metal('soga', (.27,.205,.115), (.090,.062,.035), .9, .5)
rama = metal('raíz', (.125,.078,.044), (.038,.024,.015), .82, .48)
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@Vector((s*.012,0,.02)), ro, .108, .080)
    c.tramo(ro, ro.lerp(to,.30), .080, .066)
c.funde('calzón', pano, .0072, 6, 0, None, ((.035,.012),(.012,.004)))
for lado in LADO:
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    venda(to.lerp(ro,.06), ro.lerp(to,.12), .044, .078, venda_, 17, .0165, LADO[lado])
cu = [bola(pe, .160, (1.05,.80,.9)), bola(bajo(0,0,-.10), .165, (1.1,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .102), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .080)]
gira = lambda g: lambda p, v: Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@Vector(p))
for q, (m, ab, g, lo, r0) in enumerate(((lana,8,1.0,.56,.158),(musgo,74,-.35,.50,.168),(lana,96,2.4,.62,.172),(musgo,118,.55,.40,.178))):
    manto(lambda v: (r0+.17*v,(r0+.16*v)*.80,pe.z+.092-lo*v,.02*v), m, nu=110, nv=64, abre=lambda v: ab, sem=q*4+2, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=34, defo=gira(g))
quita(cu)
C_ = lambda a, z=0, r=1: bajo(.170*r*math.cos(a), .136*r*math.sin(a), .085+z)
for k in range(4): cuerda([C_(2*math.pi*j/14, .019*k-.030+.007*math.sin(j*1.3+k*2), 1.02+.03*(k%2)) for j in range(15)], .0125, soga, 74, 2, 30)
for a, lo, g in ((-1.25,.40,.03),(-1.05,.30,-.02),(-1.95,.36,.02),(-2.20,.24,-.03)):
    p = C_(a,-.02,1.12)
    cuerda([p, p+Vector((g*.5,-.030,-lo*.35)), p+Vector((g,-.022,-lo*.72)), p+Vector((g*.4,-.030,-lo))], .0092, soga, 34, 2, 13)
    remache(p+Vector((g*.4,-.030,-lo)), .0155, soga)
# Raíces que el viento lleva hacia un lado.
for k in range(9):
    a = u_(2.7,3.7)
    p = C_(a,u_(-.05,.02),1.06)
    lo = u_(.22,.46)
    tubo([p, p+Vector((-lo*.35,u_(-.06,.03),u_(-.03,.05))), p+Vector((-lo*.70,u_(-.10,.04),u_(-.10,.04))), p+Vector((-lo,u_(-.10,.05),u_(-.10,.10)))], lambda f: .0072*(1-f)**.7+.0010, rama, n=40, seg=7, rug=.6, sem=k)

# ---------- hojas: manto de los hombros, puños, cintura y las que vuelan
hoja = pelaje('hoja', (0,(.060,.032,.013)), (.28,(.040,.044,.015)), (.58,(.060,.098,.026)), (.82,(.135,.160,.040)), (1,(.36,.235,.065)))
hoja.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .48
viva = pelaje('hoja viva', (0,(.040,.060,.016)), (1,(.130,.200,.045)))
b = viva.node_tree.nodes['Principled BSDF']
b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (*VERDE,1), .45
viva['emite'] = 1
tinte = lambda: random.choice((u_(0,.25),u_(.3,.7),u_(.4,.85),u_(.86,1)))
l = []
for capa in range(6):
    n = 26+7*capa
    for k in range(n):
        a = 2*math.pi*(k+u_(-.35,.35))/n
        delante = max(0,-math.sin(a))
        r = .108+.026*capa
        # Por delante deja el pecho a la vista.
        if delante > .62 and capa > 2: continue
        z = 1.440-.017*capa-.050*(capa/5)**1.4*abs(math.cos(a))-.030*delante
        p = P(r*1.16*math.cos(a), .016+r*.84*math.sin(a), z+u_(-.008,.008))
        d = Rt@Vector((math.cos(a),math.sin(a)*.85,-.55-.10*capa+u_(-.30,.42)))
        l.append((p, d, Rt@Vector((math.cos(a)*.45,math.sin(a)*.45,1)), u_(.075,.125), tinte()))
for lado, s in LADO.items():
    ho = w('brazo.'+lado)
    for k in range(46):
        a, h = u_(0,2*math.pi), u_(-.02,.085)
        n = Rt@Vector((s*(.55+.45*math.cos(a)),.75*math.sin(a),.72))
        l.append((ho+n.normalized()*(.066+.4*max(0,.03-h))+Vector((0,0,h*.35)), n+Vector((s*.5,0,-.75+u_(-.3,.3))), n+Vector((0,0,.5)), u_(.070,.120), tinte()))
    co, mu = w('codo.'+lado), w('muneca.'+lado)
    e = (mu-co).normalized()
    x = e.orthogonal().normalized()
    for k in range(64):
        f, a = u_(.38,.94), u_(0,2*math.pi)
        n = x*math.cos(a)+e.cross(x)*math.sin(a)
        l.append((co.lerp(mu,f)+n*(.040-.012*f), -e*.9+n*u_(.35,.8)+Vector((0,0,-.25)), n, u_(.042,.075), tinte()))
    for k in range(3): cuerda([co.lerp(mu,.46+.17*k)+(x*math.cos(j*1.047)+e.cross(x)*math.sin(j*1.047))*(.0445-.0045*k) for j in range(7)], .0060, soga, 24, 2, 12)
for k in range(230):
    a = u_(0,2*math.pi)
    n = Rz@Vector((math.cos(a),math.sin(a),0))
    baja = u_(-.15,.012)
    l.append((C_(a,baja,1.07-baja*1.1), n*.42+Vector((u_(-.25,.25),0,-1)), n+Vector((0,0,.35)), u_(.070,.130), tinte()))
hojas(l, hoja)
l = []
for lado, s in LADO.items():
    o_ = manos[lado]
    for k in range(17):
        a, h = u_(0,2*math.pi), u_(.03,.34)
        r = .035+.20*h
        l.append((o_+Vector((r*math.cos(a)+s*.10*h,r*.7*math.sin(a)-.05,h)), Vector((u_(-1,1),u_(-1,1),u_(-.4,1))), Vector((u_(-1,1),u_(-1,.2),u_(-1,1))), u_(.026,.052), u_(0,1)))
hojas(l, viva, .5, .40)

# ---------- collares de colmillos
marfil_ = mat.hueso('colmillos', claro=(.56,.47,.33), oscuro=(.12,.06,.03))
for r, z, n, lo in ((.098,1.405,9,.040),(.118,1.375,7,.052)):
    q = []
    for k in range(25):
        a = 2*math.pi*k/24
        d = max(0,-math.sin(a))
        p = P(r*.95*math.cos(a), .010+r*.92*math.sin(a), z-.085*d**2)
        if d > .15:
            f = BC.find_nearest(p)
            p = f[0]+f[1]*.010
        q.append(p)
    tubo(q, .0034, soga, n=90, seg=6)
    c_ = curva(q, 121)
    for k in range(n):
        p = c_[90+int((k-(n-1)/2)*3.1)]
        g = 1-.10*abs(k-(n-1)/2)
        tubo([p, p+Vector((0,-.007,-lo*.5*g)), p+Vector((0,-.002,-lo*g))], lambda f: .0068*g*(1-f)**.6+.0004, marfil_, n=12, seg=8)

plato(alto=2.42, centro=1.10, res=(int(1040*esc),int(1090*esc)), cam_z=1.05, dist=5.2)
luz('AREA', (-1.1,-1.9,1.9), 98, (1,.82,.62), .9, (0,0,1.1))
for lado, s in LADO.items():
    luz('POINT', manos[lado]+Vector((-s*.03,-.12,.12)), 3.2, VERDE, .06, grupo='f')
luz('POINT', cara(0,-.42,1.40), 1.3, VERDE, .10, grupo='f')
luz('AREA', (.95,.75,1.9), 30, VERDE, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.0,.75,1.9), 24, VERDE, .8, (0,0,1.2), grupo='f')
tomas('druida', spp, {'ojos': ojos, 'fuego': [manos['right']+Vector((0,-.03,.06))], 'mano': [manos['left']+Vector((0,-.03,.06))], 'pie': [(0,0,0)]})
