"""Zombi. Un cadáver en los huesos: piel pegada a las costillas, carne al aire y harapos. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
import bmesh

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+17)
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.08, manos=1.14)
E, w = t.E, t.w
E.J['raiz'].location.z -= [.09,.07][i]
posar(E, {'raiz': (0,0,[20,-26][i]), 'lum0': (4,[4,-5][i],0), 'lum2': (8,[4,-5][i],0), 'lum4': (7,0,0), 'torax': ([20,15][i],[5,-7][i],[8,-10][i]), 'cer0': (18,0,0), 'cer2': (8,0,0),
          'craneo': ([-36,-22][i],[-13,17][i],[-8,14][i]), 'mandibula': ([25,17][i],0,0), 'hombro.left': (0,[8,-4][i],0), 'hombro.right': (0,[-3,9][i],0)})
t.pisa('left', .13, [-.20,.17][i], [8,34][i], [0,22][i])
t.pisa('right', -.15, [.19,-.17][i], [-40,-6][i], [24,0][i])
garra = lambda lado, a: {f'd{d}{k}.{lado}': (-a*[.35,.9,.75][k]*(.8+.1*d),0,(d-2.4)*[5,-5][lado=='right'] if k==0 else 0) for d in range(1,5) for k in range(3)}
# Un brazo busca y el otro cuelga.
largo, corto = [('right','left'),('left','right')][i]
s = LADO[largo]
t.agarra(largo, [Vector((-.27,-.55,1.20)), Vector((.33,-.50,1.02))][i], Vector((-s*.9,.1,.35)), Vector((s*.9,.45,-.45)), 30)
t.agarra(corto, Vector((-s*.34,-.13,.70)), Vector((-s*.2,-1,.15)), Vector((-s*.6,.9,.1)), 30)
for lado in LADO: posar(E, garra(lado, 38))
pe = w('pelvis')
Rz = t.giro('raiz')

# La piel: huesos y tendones fundidos en una sola malla que se pega a lo que hay debajo.
bm = bmesh.new()
for n, o in E.piezas.items():
    if re.search('tooth|hyoid', n): continue
    me = o.data.copy()
    me.transform(o.matrix_world)
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
# La carne se junta aparte: añadir cada esfera a la malla de los huesos, que pasa del millón de vértices, tarda minutos.
blando = bmesh.new()
def carne(p, r, r3=(1,1,1)):
    bmesh.ops.create_icosphere(blando, subdivisions=2, radius=1, matrix=T(p)@Matrix.Diagonal((r*r3[0],r*r3[1],r*r3[2],1)))
def tendon(a, b, r0, r1, n=9, barriga=0):
    n = max(n, int((b-a).length/(min(r0,r1)*.30)))
    for k in range(n):
        f = k/(n-1)
        carne(a.lerp(b,f), (r0+(r1-r0)*f)*(1+barriga*math.sin(math.pi*f)))
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    carne(ho, .043)
    tendon(ho, co, .031, .022, 10, .25)
    tendon(co, mu, .026, .017, 10, .25)
    tendon(ca, ro, .056, .034, 12, .12)
    tendon(ro, to, .037, .023, 12, .28)
    carne(ro+Rz@Vector((0,-.022,0)), .034)
    tendon(ho, t.pecho(s*.03,.02,1.43), .030, .034, 7)
    tendon(ho+Vector((0,.01,-.03)), t.pecho(s*.06,-.10,1.27), .034, .020, 7)
    tendon(t.pecho(s*.10,.09,1.36), t.pecho(s*.06,.08,1.10), .040, .034, 8)
    tendon(ca+Vector((s*.02,.03,.03)), pe+Rz@Vector((s*.05,.045,.02)), .060, .050, 5)
    for d in range(5):
        q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
        tendon(mu, q[0], .013, .0095, 6)
        for a, b in zip(q, q[1:]): tendon(a, b, .0085, .0075, 5)
        fin = q[-1]+(q[-1]-q[-2]).normalized()*.024
        tendon(q[-1], fin, .0075, .0055, 4)
    tendon(t.cara(s*.042,-.055,1.500), t.cara(s*.040,-.050,1.44), .017, .014, 5)
    tendon(t.cara(s*.026,.03,1.47), t.pecho(s*.055,.02,1.40), .018, .021, 9)
tendon(t.cara(0,.02,1.46), t.pecho(0,.03,1.40), .043, .045, 7)
# El vientre hundido y, por dentro, lo que asoma entre las costillas.
for k in range(9): carne(t.pecho(0,.0,1.13).lerp(pe+Vector((0,-.01,.03)),k/8), .078-.020*math.sin(math.pi*k/8), (1.28,.86,.9))
for z, r in ((1.17,.108),(1.24,.112),(1.31,.100),(1.37,.078)): carne(t.pecho(0,.012,z), r, (1.08,.74,.9))
for s in LADO.values(): carne(t.cara(s*.031,-.074,1.545), .0165)
me = bpy.data.meshes.new('piel')
blando.to_mesh(me)
bm.from_mesh(me)
bm.to_mesh(me)
bm.free()
blando.free()
piel = bpy.data.objects.new('piel', me)
sc().collection.objects.link(piel)
md = piel.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .0052; md.use_smooth_shade = True
md = piel.modifiers.new('s', 'SMOOTH'); md.iterations = 5; md.factor = .5
for nom, tam, f in (('arruga',.022,.0050),('pellejo',.075,.0075)):
    tx = bpy.data.textures.new(nom, 'CLOUDS'); tx.noise_scale = tam
    md = piel.modifiers.new(nom, 'DISPLACE'); md.texture = tx; md.strength = f; md.mid_level = .5; md.texture_coords = 'GLOBAL'
def pellejo():
    """Piel cetrina, morada en los bordes y carne viva en las roturas y en los huecos."""
    m = bpy.data.materials.new('pellejo')
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    tc, ao = N(n,'ShaderNodeTexCoord'), N(n,'ShaderNodeAmbientOcclusion',samples=8,inp={'Distance':.035})
    grande = N(n,'ShaderNodeTexNoise',inp={'Scale':5.5,'Detail':7,'Roughness':.66}); l.new(tc.outputs['Object'],grande.inputs['Vector'])
    fino = N(n,'ShaderNodeTexNoise',inp={'Scale':48,'Detail':7,'Roughness':.72}); l.new(tc.outputs['Object'],fino.inputs['Vector'])
    tono = mat.rampa(n,(.30,(.045,.034,.030)),(.46,(.120,.090,.066)),(.62,(.225,.178,.128)),(.8,(.150,.132,.098))); l.new(fino.outputs['Fac'],tono.inputs[0])
    rota = mat.rampa(n,(.535,(0,0,0)),(.575,(1,1,1))); l.new(grande.outputs['Fac'],rota.inputs[0])
    viva = mat.rampa(n,(.3,(.045,.006,.005)),(.65,(.235,.030,.018))); l.new(fino.outputs['Fac'],viva.inputs[0])
    a = N(n,'ShaderNodeMix',data_type='RGBA'); l.new(rota.outputs[0],a.inputs[0]); l.new(tono.outputs[0],a.inputs[6]); l.new(viva.outputs[0],a.inputs[7])
    hueco = mat.rampa(n,(.25,(.09,.03,.024)),(.8,(1,1,1))); l.new(ao.outputs['AO'],hueco.inputs[0])
    c = N(n,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); c.inputs[0].default_value = 1; l.new(a.outputs[2],c.inputs[6]); l.new(hueco.outputs[0],c.inputs[7])
    l.new(c.outputs[2],b.inputs['Base Color'])
    r = mat.rampa(n,(0,(.62,)*3),(1,(.24,)*3)); l.new(rota.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness'])
    b.inputs['Subsurface Weight'].default_value = .16; b.inputs['Subsurface Radius'].default_value = (.018,.005,.003); b.inputs['Subsurface Scale'].default_value = .5
    h = N(n,'ShaderNodeBump',inp={'Strength':.75,'Distance':.0035}); l.new(fino.outputs['Fac'],h.inputs['Height'])
    g = N(n,'ShaderNodeBump',inp={'Strength':.9,'Distance':.006}); g.invert = True; l.new(rota.outputs[0],g.inputs['Height']); l.new(h.outputs[0],g.inputs['Normal']); l.new(g.outputs[0],b.inputs['Normal'])
    return m
# Se aplica todo ya: si no, la piel se recalcula con cada tela y con cada pelo.
bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(piel.evaluated_get(bpy.context.evaluated_depsgraph_get()))
piel.modifiers.clear()
piel.data = me
me.materials.append(pellejo())
me.shade_smooth()
# Solo quedan a la vista los dientes, y unas costillas donde la piel ha cedido.
E.quitar('^(?!.*tooth).*')
rib = [n for n in t.H if re.search(r'^(left|right) (sixth|seventh|eighth|ninth) rib$' if i == 0 else r'^left (fifth|sixth|seventh|eighth) rib$', n)]
pon(malla(t.H, rib), E.J['torax'].matrix_world@T(-E.P['torax'][0])@T((0,-.012,1.2))@Matrix.Diagonal((1.055,1.07,1,1))@T((0,0,-1.2)))

# Harapos en la cadera, un grillete roto y greñas.
trapo = tela('harapo',(.070,.062,.052),(.021,.018,.016),1.25)
hierro = metal('hierro',(.13,.12,.11),(.075,.034,.016),.5,.46)
cuerda_ = metal('soga',(.22,.17,.10),(.07,.048,.028),.88,.5)
cu = t.cuerpos()
for q, (ab, g, lo) in enumerate(((96,.2,.44),(120,2.9,.34),(142,4.6,.52))):
    manto(lambda v: (.158+.008*q+.06*v,.120+.008*q+.06*v,pe.z+.055-lo*v,0), trapo, nu=54, nv=54, abre=lambda v: ab, sem=i*2+4*q, cuerpos=cu if q else [],
          fijos=lambda u, v: 1 if v<.05 else 0, cuadros=28, defo=lambda p, v: Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@Vector(p)))
quita(cu)
C = lambda a, z=0: Vector((pe.x,pe.y,pe.z+.055+z))+Rz@Vector((.166*math.cos(a),.130*math.sin(a),0))
for k in range(2): cuerda([C(2*math.pi*j/12, .02*k+.007*math.sin(j+k*2)) for j in range(13)], .0105, cuerda_, 56, 2, 26)
q = w('muneca.'+corto).lerp(w('codo.'+corto),.14)
aro(T(q)@base(w('codo.'+corto)-q,Vector((0,-1,0))).to_4x4(), .034, .017, hierro, .2, 28)
cadena([q+Vector((0,-.03,-.01)), q+Vector((.01,-.045,-.12)), q+Vector((0,-.04,-.25))], .0105, hierro, .027, .0038)
pelo = metal('greña',(.10,.088,.075),(.03,.026,.023),.7,.5)
for k in range(130):
    a = random.uniform(.10,math.pi-.10) if k%5 else random.uniform(-.25,.1)
    h = random.uniform(1.55,1.628)
    p = t.cara(.074*math.cos(a), -.015+.092*math.sin(a), h)
    f = (p-t.cara(0,-.01,1.55)).normalized()
    lo = random.uniform(.05,.21)
    tubo([p, p+f*.022+Vector((0,0,-.02*lo)), p+f*.032+Vector((random.uniform(-.02,.02),random.uniform(-.01,.02),-lo*.55)), p+f*.020+Vector((random.uniform(-.035,.035),random.uniform(-.02,.03),-lo))],
         lambda v: .0021*(1-v)+.0004, pelo, n=12, seg=4)

plato(alto=2.05, centro=.90, res=(int(800*esc),int(820*esc)))
ALMA = (.16,1,.68)
luz('AREA', (-1,-1.8,1.6), 92, (1,.82,.62), 1)
luz('POINT', t.cara(0,-.16,1.545), .7, ALMA, .02, grupo='f')
luz('AREA', (.95,-.8,1.75), 12, ALMA, .8, (0,0,1), grupo='f')
luz('AREA', (-.9,.5,1.2), 15, ALMA, .8, (0,0,1), grupo='f')
tomas(f'zombi{i}', spp, {'ojos': t.ojos(), 'fuego': [t.cara(0,-.13,1.53)], 'pie': [(0,0,0)]})
