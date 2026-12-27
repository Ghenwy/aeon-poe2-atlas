"""Volúmenes blandos para personas: esferas que se funden en una sola malla. Sirve para carne, para calzas y mangas gruesas y para guantes."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
import bmesh
import numpy as np
from mathutils.bvhtree import BVHTree


def huesos(E, patron, fuera=None):
    """Los huesos que casan con el patrón, ya en su postura, para fundirlos con la carne."""
    bm = bmesh.new()
    for n, o in E.piezas.items():
        if not re.search(patron, n) or (fuera and re.search(fuera, n)): continue
        me = o.data.copy()
        me.transform(o.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    return bm


class Carne:
    def __init__(s): s.l, s.ejes = [], []
    def bola(s, p, r, r3=(1,1,1), m3=None):
        s.l.append(T(p)@(m3.to_4x4() if m3 else Matrix())@Matrix.Diagonal((r*r3[0],r*r3[1],r*r3[2],1)))
    def tramo(s, a, b, r0, r1, giba=0, r3=(1,1,1), m3=None):
        n = max(5, int((b-a).length/(min(r0,r1)*.32)))
        s.ejes.append((a, b, max(r0,r1)*(1+giba)*max(r3)))
        for k in range(n):
            f = k/(n-1)
            s.bola(a.lerp(b,f), (r0+(r1-r0)*f)*(1+giba*math.sin(math.pi*f)), r3, m3)
    def arco(s, puntos, r):
        for p in curva(puntos, 15): s.bola(p, r)
    def funde(s, nombre, m, vox, alisa, infla=0, base_=None, relieves=()):
        ico = bmesh.new()
        bmesh.ops.create_icosphere(ico, subdivisions=3, radius=1)
        v0, f0 = np.array([(*v.co, 1) for v in ico.verts]), np.array([[v.index for v in f.verts] for f in ico.faces])
        ico.free()
        M = np.array([[list(f) for f in m_] for m_ in s.l])
        me = bpy.data.meshes.new(nombre)
        me.from_pydata(np.einsum('kij,nj->kni', M, v0)[:,:,:3].reshape(-1,3).tolist(), [], (f0[None]+np.arange(len(s.l))[:,None,None]*len(v0)).reshape(-1,3).tolist())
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
    def mano(s, t, lado, r=1.):
        """Los cinco dedos y la palma, por encima de los huesos."""
        w, E = t.w, t.E
        mu = w('muneca.'+lado)
        for d in range(5):
            q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
            s.tramo(mu, q[0], .0175*r, .0120*r)
            for a, b in zip(q, q[1:]): s.tramo(a, b, .0104*r, .0092*r)
            s.tramo(q[-1], q[-1]+(q[-1]-q[-2]).normalized()*.026, .0090*r, .0068*r)
        q = [w(f'd{d}0.{lado}') for d in range(1,5)]
        for a, b in zip(q, q[1:]): s.tramo(a, b, .0120*r, .0120*r)


def ofrece(t, lado, muneca, codo, dedos, palma, cierra):
    """La mano con la palma hacia palma y los dedos hacia dedos, algo cerrada sobre lo que lleva."""
    posar(t.E, puno(lado, cierra))
    t._dos_huesos('brazo.'+lado, 'codo.'+lado, 'muneca.'+lado, muneca, codo, Vector((0,1,0)))
    f, n = dedos.normalized(), palma.normalized()
    n = (n-f*n.dot(f)).normalized()
    t.orienta('muneca.'+lado, Matrix((n.cross(f), -n, -f)).transposed())
    return n


def malla(*os_):
    """Árbol de la superficie de varios objetos, para apoyar cosas en ella."""
    vs, fs = [], []
    for o in os_:
        o.data.calc_loop_triangles()
        e = len(vs)
        vs += [v.co for v in o.data.vertices]
        fs += [tuple(e+k for k in x.vertices) for x in o.data.loop_triangles]
    return BVHTree.FromPolygons(vs, fs)


def saca(B, p, alza):
    """Saca de la carne un punto que se haya hundido en ella."""
    h = B.find_nearest(p)
    d = (p-h[0]).dot(h[1])
    return p if d > alza else p+h[1]*(alza-d)


class Plumas:
    """Penachos hechos barba a barba. Se van poniendo y se cierran todos juntos, en dos mallas."""
    def __init__(s): s.barbas, s.tonos, s.cañones = [], [], []
    def pon(s, p, d, frente, largo, ancho, cae=.18, n=60, tono=lambda f: .3+.4*f):
        u_ = random.uniform
        d = d.normalized()
        z = (frente-d*d.dot(frente)).normalized()
        x = d.cross(z)
        q = lambda f: p+d*largo*(f-.10*f*f)-z*largo*cae*f*f
        for j in range(n):
            f = max(.03, min(1, .05+.95*(j+u_(-.3,.3))/(n-1)))
            T_ = (q(f+.02)-q(f-.02)).normalized()
            l_ = ancho*min(1,(f/.28)**.7)*(1-.60*max(0,(f-.66)/.34)**1.5)
            va = .50+.95*f*f
            for g in (-1,1):
                k = l_*u_(.84,1.12)
                s.barbas.append([q(f), q(f)+(x*g+T_*va).normalized()*k*.52+z*k*.05, q(f)+(x*g*.84+T_*(va+.40)).normalized()*k-z*k*.10])
                s.tonos.append(max(0, min(1, tono(f)+u_(-.07,.07))))
        s.cañones.append([q(0), q(.5), q(.985)])
    def cierra(s, pluma, caña):
        haz(s.barbas, lambda f: .0021*(1-f)**.5+.0003, pluma, 5, 3, s.tonos)
        haz(s.cañones, lambda f: .0030*(1-f)+.0005, caña, 8, 5)


def atleta(t):
    """Los volúmenes de un guerrero a pecho descubierto, por músculos. Quien lo llama los funde con los huesos del pie."""
    w, P, cara, c = t.w, t.pecho, t.cara, Carne()
    pe, Rz, Rt = w('pelvis'), t.giro('raiz'), t.giro('torax')
    bajo = lambda x, y, z: pe+Rz@Vector((x,y,z))
    for lado, s in LADO.items():
        ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
        c.bola(P(s*.080,-.094,1.270), .072, (1.24,.60,.85), Rt)
        c.bola(P(s*.094,-.102,1.240), .056, (1.18,.56,.58), Rt)
        c.bola(P(s*.055,-.070,1.326), .056, (1.22,.7,.8), Rt)
        c.tramo(P(s*.164,.020,1.308), P(s*.118,.010,1.085), .064, .048)
        c.tramo(P(s*.032,.032,1.432), P(s*.166,.018,1.360), .046, .051)
        c.bola(ho+Rt@Vector((s*.010,-.006,.004)), .074, (1,1.03,1.09))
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
            c.bola(a.lerp(b,f)+Rz@Vector((0,-.009*math.sin(math.pi*f),0)), .0325*(1+.085*math.cos(f*math.pi*7)), (1.14,.60,1), Rz)
        c.tramo(P(s*.108,-.006,1.090), bajo(s*.112,-.005,.075), .042, .049)
        ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
        c.tramo(ca+Rz@Vector((s*.010,0,.02)), ro, .096, .060, .05)
        c.tramo(ca.lerp(ro,.30)+Rz@Vector((0,-.030,0)), ca.lerp(ro,.88)+Rz@Vector((0,-.018,0)), .062, .044, .16)
        c.bola(ro+Rz@Vector((0,-.022,.004)), .050, (1,.86,1.10), Rz)
        c.tramo(ro, to, .058, .036)
        c.tramo(ro.lerp(to,.10)+Rz@Vector((0,.022,0)), ro.lerp(to,.55)+Rz@Vector((0,.016,0)), .046, .033, .24)
        pie = t.giro('tobillo.'+lado)
        c.tramo(to+pie@Vector((0,.018,-.020)), to+pie@Vector((s*.012,-.118,-.038)), .036, .023, 0, (1.25,1,.85), pie)
    c.tramo(P(0,-.084,1.305), P(0,-.089,1.150), .044, .051, 0, (1.1,.62,1), Rt)
    for z, r in ((1.12,.116),(1.17,.127),(1.23,.132),(1.29,.124),(1.35,.103)): c.bola(P(0,.008,z), r, (1.15,.80,.8), Rt)
    c.tramo(P(0,-.022,1.130), bajo(0,-.020,.050), .112, .119, 0, (1.17,.80,1), Rz)
    c.tramo(cara(0,.004,1.455), P(0,.013,1.372), .064, .074)
    return c


def rostro(t, m, infla=.0028, recio=0):
    """Cabeza sobre el cráneo: cejas, párpados, nariz, labios, pómulos, mandíbula, orejas y el arranque del cuello.
    recio va de 0, facciones finas, a 1, ceño y quijada de guerrero. Lo de abajo sigue a la mandíbula: si se abre, grita."""
    K, P, c, Rc = t.cara, t.pecho, Carne(), t.giro('craneo')
    J, gozne = t.E.J['mandibula'].matrix_world, t.E.P['mandibula'][0]
    B = lambda x, y, z: J@(Vector((x,y,z))-gozne)
    g = lambda a, b: a+(b-a)*recio
    for s in (-1,1):
        c.bola(K(s*.031,-.058,1.533), .0180)
        c.arco([K(s*.0145,-.0805,1.5375), K(s*.030,-.0880,1.5465), K(s*.0480,-.0750,1.5385)], .0034)
        c.arco([K(s*.0145,-.0795,1.5300), K(s*.030,-.0845,1.5215), K(s*.0475,-.0730,1.5305)], .0031)
        c.arco([K(s*.008,-.0955-.004*recio,1.5520-.007*recio), K(s*.028,-.0935-.004*recio,1.5640-.009*recio), K(s*.051,-.0780,1.5605-.004*recio)], g(.0068,.0100))
        c.bola(K(s*g(.0112,.0132),-.1030-.004*recio,1.5050), g(.0070,.0092))
        c.bola(K(s*.012,-.0905,1.5150), g(.0118,.0128))
        c.bola(K(s*.012,-.0890,1.5020), g(.0130,.0138))
        c.arco([K(s*.0170,-.0845,1.5080), K(s*.0330,-.0800,1.5115), K(s*.0490,-.0670,1.5135), K(s*.0590,-.0400,1.5160)], g(.0130,.0142))
        c.arco([K(s*.0180,-.0850,1.4940), K(s*.0320,-.0760,1.4930), K(s*.0440,-.0590,1.4920), K(s*.0510,-.0350,1.4920)], .0140)
        c.arco([B(s*.0200,-.0800,1.4780), B(s*.0330,-.0670,1.4760), B(s*.0430,-.0460,1.4750), B(s*.0480,-.0210,1.4740)], g(.0150,.0175))
        # Lo que va entre arco y arco, para que la mejilla no haga pliegues.
        c.arco([K(s*.0178,-.0845,1.5010), K(s*.0328,-.0782,1.5022), K(s*.0468,-.0632,1.5028), K(s*.0552,-.0375,1.5040)], .0137)
        c.arco([B(s*g(.0192,.0290),-.0825+.010*recio,1.4860), B(s*g(.0327,.0370),-.0716+.006*recio,1.4845), B(s*.0437,-.0526,1.4835), B(s*.0496,-.0280,1.4830)], .0146)
        c.arco([B(s*.0170,-.0805,1.4700), B(s*.0300,-.0655,1.4672), B(s*.0402,-.0445,1.4666), B(s*.0462,-.0205,1.4666)], g(.0136,.0165))
        c.tramo(B(s*.045,-.0190,1.4590), B(s*g(.012,.018),-.0800,1.4440), g(.0110,.0140), g(.0110,.0145))
        c.bola(K(s*.015,-.0905,1.4885), .0105)
        c.bola(K(s*.053,-.0380,1.5600), .0180)
        c.bola(K(s*.056,-.0080,1.5450), .0170)
        c.bola(K(s*.075,.0120,1.5250), g(.0150,.0172), (.5,.95,1.7), Rc)
        c.tramo(K(s*.052,.014,1.486), P(s*.018,-.046,1.355), g(.0125,.0190), g(.0105,.0165))
    c.tramo(K(0,-.0955,1.5500), K(0,-.1070,1.5300), g(.0062,.0080), g(.0070,.0092))
    c.tramo(K(0,-.1070,1.5300), K(0,-.1170-.003*recio,1.5090), g(.0070,.0092), g(.0088,.0118))
    c.bola(K(0,-.1070,1.5020), .0058)
    c.bola(K(0,-.0955,1.4910), .0096)
    c.arco([K(-.0210,-.0895,1.4790), K(-.0085,-.1010,1.4832), K(0,-.1012,1.4812), K(.0085,-.1010,1.4832), K(.0210,-.0895,1.4790)], .0056)
    c.arco([B(-.0180,-.0895,1.4710), B(0,-.1010,1.4664), B(.0180,-.0895,1.4710)], .0068)
    c.bola(B(0,-.0920,1.4475), g(.0128,.0165))
    c.bola(B(0,-.0560,1.4420), g(.0200,.0240))
    c.tramo(K(0,.004,1.480), P(0,.010,1.380), g(.046,.066), g(.050,.074))
    return c.funde('cabeza', m, .0019, 14, infla, huesos(t.E, 'frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|mandible'), ((.012,.0010),))


def dentadura(t, m, hondo):
    """Los dientes del esqueleto y el hueco de la boca, para quien grita. Antes de quitar los huesos."""
    me = bpy.data.meshes.new('dientes')
    bm = huesos(t.E, 'tooth')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('dientes', me)
    sc().collection.objects.link(o)
    me.materials.append(m)
    me.shade_smooth()
    o = bola((0,0,0), 1)
    o.matrix_world = T(t.cara(0,-.066,1.470))@t.giro('craneo').to_4x4()@Matrix.Diagonal((.026,.022,.020,1))
    o.data.materials.append(hondo)


def mira(t, color, fuerza=9, globo=(.62,.58,.50)):
    """Los dos ojos, con el iris encendido. Devuelve sus puntos."""
    K, Rc, o_ = t.cara, t.giro('craneo'), []
    blanco, iris = metal('globo', globo, (.40,.30,.24), .12, .95), luminoso('iris', color, fuerza)
    for s in (-1,1):
        remache(K(s*.0305,-.0720,1.5340), .0128, blanco)
        p = K(s*.0300,-.0845,1.5342)
        o = bola((0,0,0), 1)
        o.matrix_world = T(p)@Rc.to_4x4()@Matrix.Diagonal((.0056,.0020,.0056,1))
        o.data.materials.append(iris)
        o_.append(p+Rc@Vector((0,-.004,0)))
    return o_


def pelambre(sup, fuera, n, largo, m, alza=.55, cae=.35, tono=None, r=.0019):
    """Pelo sembrado sobre sup(a, v), con a y v de 0 a 1, y peinado hacia donde crece v. fuera(p) dice hacia dónde sale."""
    curvas, tonos = [], []
    u = random.uniform
    for _ in range(n):
        a, v = u(0,1), u(0,1)
        p = sup(a, v)
        d = (sup(a, min(1,v+.03))-sup(a, max(0,v-.03))).normalized()
        g = fuera(p)
        d = (d+Vector((u(-.35,.35),u(-.35,.35),u(-.2,.2)))).normalized()
        lo = largo(a, v)*u(.55,1.3)
        curvas.append([p-g*.004, p+(d*.75+g*alza)*lo*.5, p+(d+g*alza*.8)*lo-Vector((0,0,lo*cae))])
        tonos.append(max(0,min(1,(tono(a, v) if tono else .5)+u(-.34,.34))))
    return haz(curvas, lambda f: r*(1-f)**.6+.0002, m, 6, 4, tonos)


def tapiz(sup, m, na=90, nv=24, cierra=True):
    """La malla de debajo del pelo, para que no se vea el hueco."""
    vs = [sup(k/na, j/nv) for j in range(nv+1) for k in range(na+(not cierra))]
    w = na if cierra else na+1
    fs = [(j*w+k, j*w+(k+1)%w, (j+1)*w+(k+1)%w, (j+1)*w+k) for j in range(nv) for k in range(na)]
    o = objeto('tapiz', vs, fs, m)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .004
    return o


def fibras(o, ejes, grueso=.0032):
    """Deja en cada punto la dirección de su músculo: «fibra» son las coordenadas que peinan el dibujo y «tendon», lo cerca que está de un extremo."""
    P = np.empty(len(o.data.vertices)*3, 'f')
    o.data.vertices.foreach_get('co', P)
    P = P.reshape(-1,3)
    cerca = np.full(len(P), 1e9, 'f')
    F, Q = np.zeros((len(P),3), 'f'), np.zeros(len(P), 'f')
    for k, (a, b, r) in enumerate(ejes):
        d = b-a
        L = d.length
        d = d/L
        x = d.orthogonal().normalized()
        y = d.cross(x)
        R = P-np.array(a, 'f')
        t = np.clip(R@np.array(d, 'f'), 0, L)
        R -= t[:,None]*np.array(d, 'f')
        m = np.linalg.norm(R, axis=1)
        v = m/r < cerca
        cerca[v] = (m/r)[v]
        g = np.arctan2(R@np.array(y, 'f'), R@np.array(x, 'f'))[v]
        F[v] = np.stack([np.cos(g)*r/grueso, np.sin(g)*r/grueso, t[v]*9+k*17.3], 1)
        # Solo los haces finos acaban en tendón. En los gordos saldría una mancha.
        Q[v] = (1-np.clip(np.minimum(t, L-t)[v]/(.13*L), 0, 1))*min(1, max(0, (.054-r)/.016))
    o.data.attributes.new('fibra', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', F.reshape(-1))
    o.data.attributes.new('tendon', 'FLOAT', 'POINT').data.foreach_set('value', Q)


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


def piel_pintada(nombre, claro, oscuro, barro, sucio, brillo=.48, poro=150, grieta=34):
    """Piel con pintura de barro seco encima, por el atributo «tono»: cuarteada y con el borde mal dado."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    tc, at = N(t, 'ShaderNodeTexCoord'), N(t, 'ShaderNodeAttribute', attribute_name='tono')
    def ruido_(escala, detalle=6, aspereza=.65):
        n = N(t, 'ShaderNodeTexNoise', inp={'Scale': escala, 'Detail': detalle, 'Roughness': aspereza})
        l.new(tc.outputs['Object'], n.inputs['Vector'])
        return n.outputs['Fac']
    def cuenta(op, *a):
        n = N(t, 'ShaderNodeMath', operation=op)
        for k, x in enumerate(a):
            if isinstance(x, (int, float)): n.inputs[k].default_value = x
            else: l.new(x, n.inputs[k])
        return n.outputs[0]
    def tono(fac, *puntos):
        r = mat.rampa(t, *puntos)
        l.new(fac, r.inputs[0])
        return r.outputs[0]
    gordo, fino = ruido_(8), ruido_(poro)
    vo = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': grieta, 'Randomness': 1})
    l.new(tc.outputs['Object'], vo.inputs['Vector'])
    borde = cuenta('ADD', at.outputs['Fac'], cuenta('MULTIPLY', cuenta('SUBTRACT', ruido_(46), .5), .75))
    capa = cuenta('MULTIPLY', tono(borde, (.42,(0,0,0)), (.58,(1,1,1))), tono(vo.outputs['Distance'], (.012,(.12,)*3), (.045,(1,1,1))))
    capa = cuenta('MULTIPLY', capa, tono(gordo, (.30,(.45,)*3), (.48,(1,1,1))))
    mx = N(t, 'ShaderNodeMix', data_type='RGBA')
    l.new(capa, mx.inputs[0])
    l.new(tono(gordo, (.32,oscuro), (.66,claro)), mx.inputs[6])
    l.new(tono(ruido_(21), (.36,sucio), (.60,barro)), mx.inputs[7])
    ao = N(t, 'ShaderNodeAmbientOcclusion', samples=8, inp={'Distance': .05})
    mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    mu.inputs[0].default_value = 1
    l.new(mx.outputs[2], mu.inputs[6])
    l.new(tono(ao.outputs['AO'], (.3,(.22,.17,.15)), (.85,(1,1,1))), mu.inputs[7])
    l.new(mu.outputs[2], b.inputs['Base Color'])
    l.new(cuenta('ADD', cuenta('MULTIPLY', capa, .88-brillo), brillo), b.inputs['Roughness'])
    b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = .08, .5
    b.inputs['Subsurface Radius'].default_value = (.015,.006,.004)
    b1 = N(t, 'ShaderNodeBump', inp={'Strength': .5, 'Distance': .002})
    l.new(capa, b1.inputs['Height'])
    b2 = N(t, 'ShaderNodeBump', inp={'Strength': .25, 'Distance': .002})
    l.new(fino, b2.inputs['Height'])
    l.new(b1.outputs[0], b2.inputs['Normal'])
    l.new(b2.outputs[0], b.inputs['Normal'])
    return m


def pinta(o, f):
    """Cuánta pintura lleva cada punto, de 0 a 1."""
    o.data.attributes.new('tono', 'FLOAT', 'POINT').data.foreach_set('value', [f(v.co) for v in o.data.vertices])
