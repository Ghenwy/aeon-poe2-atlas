"""Elemental de sangre. La sangre de un charco que se levanta con la forma de quien la perdió, y no deja de gotear. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
import numpy as np, bmesh

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+131)
u_ = random.uniform
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.13, manos=1.26)
E, w = t.E, t.w
for lado, s in LADO.items(): E.J['brazo.'+lado].location.x += s*.022
E.J['raiz'].location.z -= .10
posar(E, {'raiz': (0,0,[17,-20][i]), 'lum0': (6,[5,-5][i],0), 'lum2': (8,[5,-5][i],0), 'lum4': (7,0,0), 'torax': ([15,8][i],[6,-6][i],[10,-8][i]), 'cer0': (12,0,0), 'cer2': (6,0,0),
          'craneo': ([-26,-30][i],[-10,9][i],[-12,12][i]), 'mandibula': ([27,33][i],0,0)})
# Un brazo busca a quien mira y el otro cuelga, o los dos abiertos.
largo, corto = [('right','left'),('left','right')][i]
s = LADO[largo]
t.agarra(largo, [Vector((-.52,-.46,1.42)), Vector((.60,-.34,1.50))][i], Vector((-s*.6,.1,.5)), Vector((s*.9,.35,-.55)), 24)
t.agarra(corto, [Vector((.50,-.22,.80)), Vector((-.60,-.40,1.02))][i], Vector((LADO[corto]*.2,-1,.15)), Vector((LADO[corto]*.7,.8,.1)), 24)
garra = lambda lado, a: {f'd{d}{k}.{lado}': (-a*[.30,.85,.75][k]*(.8+.1*d),0,(d-2.4)*[8,-8][lado == 'right'] if k == 0 else 0) for d in range(1,5) for k in range(3)}
for lado in LADO: posar(E, garra(lado, 34))
pe, Rz = w('pelvis'), t.giro('raiz')
P = t.pecho

# ---------- los huesos de cintura para arriba, y sangre por encima hasta que se funden
E.quitar('femur|tibia|fibula|patella|talus|calcan|cuneif|cuboid|navic|sesam|metatars|of (left|right) (big|second|third|fourth|little) toe|hip bone|sacrum')
bm = bmesh.new()
for n, o in E.piezas.items():
    if re.search('hyoid', n): continue
    me = o.data.copy()
    me.transform(o.matrix_world)
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
esferas = []
def bola_(p, r, r3=(1,1,1)): esferas.append((Vector(p), (r*r3[0],r*r3[1],r*r3[2])))
def tramo(a, b, r0, r1, giba=0, n=0):
    a, b = Vector(a), Vector(b)
    n = max(n, 5, int((b-a).length/(min(r0,r1)*.34)))
    for k in range(n):
        f = k/(n-1)
        bola_(a.lerp(b,f), (r0+(r1-r0)*f)*(1+giba*math.sin(math.pi*f)))
def chorro(p, largo_, r):
    """Hilo que cuelga, se adelgaza y acaba en gota."""
    q = p+Vector((u_(-.012,.012),u_(-.012,.012),-largo_))
    m = p.lerp(q,.42)
    tramo(p, m, r, r*.42)
    tramo(m, q, r*.42, r*.30)
    bola_(q, r*.74, (1,1,1.5))
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    bola_(ho, .058)
    tramo(ho, co, .047, .033, .22)
    tramo(co, mu, .039, .025, .20)
    tramo(ho, P(s*.03,.02,1.43), .042, .044)
    tramo(ho+Vector((0,.01,-.03)), P(s*.05,-.088,1.27), .042, .024)
    tramo(P(s*.112,.04,1.34), P(s*.085,.03,1.08), .056, .048)
    bola_(P(s*.066,-.078,1.285), .050, (1.25,.42,.95))
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        tramo(mu, q[0], .0170, .0125)
        for a, b in zip(q, q[1:]): tramo(a, b, .0115, .0100)
        fin = q[-1]+(q[-1]-q[-2]).normalized()*.062
        tramo(q[-1], fin, .0100, .0034)
        if d and random.random() < .75: chorro(fin.lerp(q[-1],.3), u_(.03,.13), .0085)
    for k in range(9):
        f = u_(.12,1)
        chorro((ho.lerp(co,f*2) if f < .5 else co.lerp(mu,f*2-1))+Vector((0,0,-.018)), u_(.05,.24), u_(.0105,.0165))
    tramo(t.cara(s*.026,.03,1.47), P(s*.055,.02,1.40), .024, .028)
    # Goterones de la cara: resbalan de las cuencas y de la mandíbula.
    tramo(t.cara(s*.033,-.082,1.522), t.cara(s*.038,-.070,1.472), .0085, .0060)
    chorro(t.cara(s*.022,-.058,1.420), u_(.04,.10), .0105)
tramo(t.cara(0,.02,1.46), P(0,.03,1.40), .052, .056)
bola_(t.cara(0,.012,1.600), .070, (1,1.12,.72))
for z, r in ((1.17,.108),(1.24,.114),(1.31,.102),(1.37,.080)): bola_(P(0,.018,z), r, (1.06,.72,.9))
for k in range(10):
    p = P(u_(-.11,.11), -.118, u_(1.10,1.24))
    chorro(p+Vector((0,-.004,0)), u_(.10,.26), u_(.012,.019))

# ---------- de la cintura al charco: un tronco que se retuerce y se abre
suelo = Vector((pe.x*.5, pe.y*.5+.03, 0))
cima = P(0,.004,1.12)
def tronco(v):
    """Centro, radio y giro de los pliegues. v = 0 en las costillas y 1 en el suelo."""
    c = cima.lerp(Vector((pe.x,pe.y,pe.z)), min(1,v/.28)) if v < .28 else Vector((pe.x,pe.y,pe.z)).lerp(suelo, (v-.28)/.72)
    return c, .100+.030*math.sin(math.pi*min(1,v/.55))+.205*max(0,(v-.45)/.55)**2.6
# En rodajas finas: con bolas enteras, las de abajo asomarían por el suelo.
for k in range(90):
    c, r = tronco(k/89)
    c.z = max(c.z, .030)
    bola_(c, r, (1.12,.90,.028/r))
for g in range(15):
    a0, r1 = 2*math.pi*g/15+u_(-.15,.15), u_(.015,.031)
    for k in range(70):
        v = .02+.98*k/69
        c, r = tronco(v)
        a = a0+1.9*v+.25*math.sin(v*7+g)
        p = c+Vector((math.cos(a)*r*1.05, math.sin(a)*r*.87, 0))
        p.z = max(p.z, r1)
        bola_(p, r1*(.75+.75*v))
# La salpicadura: hilos que suben, se vencen y sueltan una gota.
for k in range(13):
    a = 2*math.pi*(k+u_(-.3,.3))/13
    d, z = Vector((math.cos(a), math.sin(a)*.86, 0)), Vector((0,0,1))
    alto, sale = u_(.07,.17)*(1.6 if k%4 == 0 else 1), u_(.10,.20)
    q = curva([suelo+d*.24, suelo+d*.31+z*.030, suelo+d*(.33+sale*.38)+z*alto*.80, suelo+d*(.33+sale*.80)+z*alto, suelo+d*(.33+sale*1.10)+z*alto*.80], 26)
    for j, p in enumerate(q): bola_(p, .026*(1-j/25)**.9+.0044)
    bola_(q[-1], .0105, (1,1,1.3))
    bola_(q[-1]+d*u_(.03,.06)-z*u_(.02,.05), .0068, (1,1,1.35))

ico = bmesh.new()
bmesh.ops.create_icosphere(ico, subdivisions=2, radius=1)
v0, f0 = np.array([v.co[:] for v in ico.verts]), np.array([[v.index for v in f.verts] for f in ico.faces])
ico.free()
centros, radios = np.array([p[:] for p, _ in esferas]), np.array([r for _, r in esferas])
me = bpy.data.meshes.new('sangre')
me.from_pydata((v0[None]*radios[:,None]+centros[:,None]).reshape(-1,3).tolist(), [], (f0[None]+np.arange(len(esferas))[:,None,None]*len(v0)).reshape(-1,3).tolist())
bm.from_mesh(me)
bm.to_mesh(me)
bm.free()
cuerpo = bpy.data.objects.new('sangre', me)
sc().collection.objects.link(cuerpo)
md = cuerpo.modifiers.new('i', 'DISPLACE'); md.strength = .0040; md.mid_level = 0
md = cuerpo.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .0046; md.use_smooth_shade = True
md = cuerpo.modifiers.new('s', 'SMOOTH'); md.iterations = 9; md.factor = .55
tx = bpy.data.textures.new('ola', 'CLOUDS'); tx.noise_scale = .11
md = cuerpo.modifiers.new('o', 'DISPLACE'); md.texture = tx; md.strength = .012; md.mid_level = .5; md.texture_coords = 'GLOBAL'
bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(cuerpo.evaluated_get(bpy.context.evaluated_depsgraph_get()))
cuerpo.modifiers.clear()
cuerpo.data = me
def sangre(luz_=1):
    """Espesa: casi negra donde hay mucha y roja en los bordes finos, con un brillo de barniz."""
    m = bpy.data.materials.new('sangre')
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    tc, ca = N(n,'ShaderNodeTexCoord'), N(n,'ShaderNodeLayerWeight',inp={'Blend':.30})
    gr = N(n,'ShaderNodeTexNoise',inp={'Scale':6,'Detail':5,'Roughness':.6}); l.new(tc.outputs['Object'], gr.inputs['Vector'])
    s_ = N(n,'ShaderNodeMath',operation='MULTIPLY_ADD'); s_.inputs[1].default_value = .45; l.new(gr.outputs['Fac'], s_.inputs[0]); l.new(ca.outputs['Facing'], s_.inputs[2])
    c = mat.rampa(n,*((x, tuple(k*luz_ for k in c)) for x, c in ((.20,(.0230,.0010,.0013)),(.55,(.1080,.0030,.0030)),(1,(.4100,.0140,.0100))))); l.new(s_.outputs[0], c.inputs[0]); l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .20
    b.inputs['Specular IOR Level'].default_value = .5
    b.inputs['Coat Weight'].default_value = .55; b.inputs['Coat Roughness'].default_value = .06
    b.inputs['Subsurface Weight'].default_value = .18; b.inputs['Subsurface Radius'].default_value = (.030,.003,.002); b.inputs['Subsurface Scale'].default_value = .5
    es = N(n,'ShaderNodeMapping'); es.inputs['Scale'].default_value = (22,22,4.2); l.new(tc.outputs['Object'], es.inputs[0])
    fl = N(n,'ShaderNodeTexNoise',inp={'Scale':1,'Detail':3,'Roughness':.5,'Distortion':.5}); l.new(es.outputs[0], fl.inputs['Vector'])
    h = N(n,'ShaderNodeBump',inp={'Strength':.28,'Distance':.006}); l.new(fl.outputs['Fac'], h.inputs['Height']); l.new(h.outputs[0], b.inputs['Normal'])
    return m
roja = sangre()
me.materials.clear()
me.materials.append(roja)
me.shade_smooth()
E.quitar('.')

# ---------- charco fino, con ondas alrededor del cuerpo, y gotas en el aire
vs, fs, nr, na = [tuple(suelo+Vector((0,0,.012)))], [], 46, 150
for j in range(1, nr+1):
    f = j/nr
    for k in range(na):
        a = 2*math.pi*k/na
        borde = .62*(1+.22*noise.noise(Vector((math.cos(a)*1.6+i*7, math.sin(a)*1.6, 3)))+.10*noise.noise(Vector((math.cos(a)*4, math.sin(a)*4+i, 9))))
        z = .014*max(0, 1-f**7)**.5+.0036*math.sin(f*34)*max(0,1-f*1.15)
        vs.append((suelo.x+math.cos(a)*borde*f, suelo.y+math.sin(a)*borde*f*.86, z))
fs += [(0, 1+k, 1+(k+1) % na) for k in range(na)]
for j in range(nr-1):
    for k in range(na):
        a, b = 1+j*na+k, 1+j*na+(k+1) % na
        fs.append((a, a+na, b+na, b))
objeto('charco', vs, fs, sangre(.42))
for k in range(66):
    a, r = u_(0,2*math.pi), u_(.32,.60)
    z, g = (u_(.05,.80)**1.4, u_(.0035,.0105)) if k < 44 else (.003, u_(.006,.018))
    if k >= 44: r = u_(.60,.80)
    o = bola((0,0,0), 1)
    o.matrix_world = T(suelo+Vector((math.cos(a)*r, math.sin(a)*r*.86, z)))@Matrix.Diagonal((g,g,g*(1.4 if k < 44 else .35),1))
    o.data.materials.append(roja)
    o.data.shade_smooth()

# ---------- una brasa en el fondo de cada cuenca
ROJO, VIOLETA = (1,.13,.05), (.49,.19,1)
ojos = []
for x in (-1,1):
    p = t.cara(x*.031,-.066,1.541)
    remache(p, .0085, luminoso(f'ojo{x}', ROJO, 26))
    ojos.append(t.cara(x*.031,-.100,1.541))
plato(alto=[1.78,1.80][i], centro=[.76,.77][i], res=(int(1000*esc),int(1000*esc)), cam_z=1.05, dist=5.4)
luz('AREA', (-.9,-2.3,1.9), 150, (1,.86,.72), .7)
luz('AREA', (1.1,-2.0,1.2), 46, (1,.60,.50), .6, (0,0,1))
luz('AREA', (.95,-.45,1.95), 40, VIOLETA, 1.0, (0,0,1), grupo='f')
luz('AREA', (-1.3,.55,1.4), 46, VIOLETA, .9, (0,0,1), grupo='f')
luz('AREA', (0,-1.1,.10), 20, (1,.07,.03), .9, (0,0,.9), grupo='f')
for x in (-1,1): luz('POINT', t.cara(x*.031,-.088,1.541), .22, ROJO, .012, grupo='f')
luz('POINT', t.cara(0,-.060,1.455), .30, ROJO, .02, grupo='f')
tomas(f'elemental{i}', spp, {'ojos': ojos, 'fuego': [t.cara(0,-.10,1.45)], 'pie': [tuple(suelo)]})
