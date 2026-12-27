"""Animales: carne hecha de esferas que se funden, pelo sembrado por la piel, cuernos, garras y ojos. Y lo de los insectos: patas, placas, púas y hoces."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
import numpy as np, bmesh

suave = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)


def ruido(P, e, s=0):
    return np.array([noise.noise(Vector((x*e+s, y*e, z*e))) for x, y, z in P.tolist()])


def cerca(P, a, b, r):
    """1 junto al segmento a-b y 0 a partir de r."""
    a, b = np.array(a, 'f'), np.array(b, 'f')
    d = b-a
    t = np.clip(((P-a)@d)/max(1e-9, d@d), 0, 1)
    return 1-suave(np.linalg.norm(P-(a+t[:, None]*d), axis=1), r*.6, r)


class Bestia:
    """El animal mira a -Y. Todo se da en su espacio, y giro lo coloca ante la cámara."""
    def __init__(s, giro, semilla):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        random.seed(semilla)
        s.rng = np.random.default_rng(semilla)
        s.G = Matrix.Rotation(D(giro), 4, 'Z')
        s.esferas = []

    def p(s, *q):
        return s.G@Vector(q)

    def bola(s, p, r, r3=(1, 1, 1)):
        s.esferas.append((Vector(p), r, r3))

    def tramo(s, a, b, r0, r1, n=8, giba=0, r3=(1, 1, 1)):
        a, b = Vector(a), Vector(b)
        for k in range(n):
            t = k/(n-1)
            s.bola(a.lerp(b, t), (r0+(r1-r0)*t)*(1+giba*math.sin(math.pi*t)), r3)

    def par(s, a, b, r0, r1, n=8, giba=0, r3=(1, 1, 1)):
        """El mismo tramo a los dos lados."""
        for x in (-1, 1):
            s.tramo((x*a[0], *a[1:]), (x*b[0], *b[1:]), r0, r1, n, giba, r3)

    def piel(s, m, vox=.008, alisa=7, relieves=((.06, .018), (.016, .008)), tono=None):
        """Funde las esferas. tono(P) deja en cada punto el valor 0-1 que lee la piel."""
        bm = bmesh.new()
        for p, r, r3 in s.esferas:
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=T(p)@Matrix.Diagonal((*[r*k for k in r3], 1)))
        me = bpy.data.meshes.new('piel')
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new('piel', me)
        sc().collection.objects.link(o)
        md = o.modifiers.new('r', 'REMESH')
        md.mode, md.voxel_size, md.use_smooth_shade = 'VOXEL', vox, True
        md = o.modifiers.new('s', 'SMOOTH')
        md.iterations, md.factor = alisa, .6
        for k, (tam, f) in enumerate(relieves):
            tx = bpy.data.textures.new(f'relieve{k}', 'CLOUDS')
            tx.noise_scale = tam
            md = o.modifiers.new(f'd{k}', 'DISPLACE')
            md.texture, md.strength, md.mid_level = tx, f, .5
        bpy.context.view_layer.update()
        s.m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear()
        o.data = s.m
        s.m.materials.clear()
        s.m.materials.append(m)
        s.m.shade_smooth()
        if tono:
            at = s.m.attributes.new('tono', 'FLOAT', 'POINT')
            at.data.foreach_set('value', np.clip(tono(s.vertices()), 0, 1).astype('f'))
        o.matrix_world = s.G
        return o

    def vertices(s):
        a = np.empty(len(s.m.vertices)*3, 'f')
        s.m.vertices.foreach_get('co', a)
        return a.reshape(-1, 3)

    def siembra(s, n, vale=None):
        """Puntos al azar sobre la piel, repartidos por superficie. vale(P, N) es la probabilidad de quedarse."""
        co = s.vertices()
        s.m.calc_loop_triangles()
        t = np.empty(len(s.m.loop_triangles)*3, 'i')
        s.m.loop_triangles.foreach_get('vertices', t)
        t = t.reshape(-1, 3)
        a, b, c = co[t[:, 0]], co[t[:, 1]], co[t[:, 2]]
        nn = np.cross(b-a, c-a)
        ar = np.linalg.norm(nn, axis=1)
        nn /= ar[:, None]+1e-12
        k = s.rng.choice(len(t), n, p=ar/ar.sum())
        u, v = s.rng.random((2, n))
        q = u+v > 1
        u[q], v[q] = 1-u[q], 1-v[q]
        P, N = a[k]+(b-a)[k]*u[:, None]+(c-a)[k]*v[:, None], nn[k]
        if vale:
            si = s.rng.random(n) < vale(P, N)
            P, N = P[si], N[si]
        return P, N

    def pelo(s, n, m, largo, corriente, tono, vale=None, alza=.42, grueso=1, cae=.32, desorden=.65, calor=None, sem=0):
        """Mechones de tres caras. largo, corriente, tono y calor reciben (P, N) en el espacio del animal."""
        P, N = s.siembra(n, vale)
        M = len(P)
        L = largo(P, N)*s.rng.uniform(.55, 1.35, M)
        f = corriente(P, N).astype('f')
        f[:, 0] += ruido(P, 6, sem)*desorden
        f[:, 2] += ruido(P, 6, 40+sem)*desorden*.85
        f -= N*(f*N).sum(1)[:, None]
        f /= np.linalg.norm(f, axis=1)[:, None]+1e-9
        al = (alza(P, N) if callable(alza) else np.full(M, alza))+s.rng.uniform(-.12, .20, M)
        d = f*(1-al[:, None]*.45)+N*al[:, None]
        d /= np.linalg.norm(d, axis=1)[:, None]
        x = np.cross(d, N)
        x /= np.linalg.norm(x, axis=1)[:, None]+1e-9
        y = np.cross(x, d)
        w = (.0036+.018*L)*s.rng.uniform(.7, 1.3, M)*grueso
        to = np.clip(tono(P, N)+s.rng.uniform(-.17, .17, M), 0, 1)
        ca = calor(P, N) if calor else np.zeros(M)
        vs, tt, cc = [], [], []
        for f_, g, b_ in ((0, 1., 0), (.38, .92, -.02), (.72, .52, -.10)):
            c = P-N*.004+d*(L*f_)[:, None]-N*(L*f_*f_*cae)[:, None]
            c[:, 2] -= L*f_*f_*cae*.45
            for a in np.radians((90, 210, 330)):
                vs.append(c+x*(w*g*math.cos(a))[:, None]+y*(w*g*math.sin(a)*.45)[:, None])
                tt.append(to*(.62+.38*f_))
                cc.append(ca*(1-.5*f_))
        c = P+d*L[:, None]-N*(L*cae)[:, None]
        c[:, 2] -= L*cae*.45
        vs.append(c)
        tt.append(to)
        cc.append(ca*.12)
        b = np.arange(M)[:, None]*10
        caras = [(h+g, h+(g+1) % 3, h+3+(g+1) % 3, h+3+g) for h in (0, 3) for g in range(3)]
        fs = [tuple(q) for k in caras for q in (b+np.array(k)).tolist()]+[tuple(q) for g in range(3) for q in (b+np.array((6+g, 6+(g+1) % 3, 9))).tolist()]
        me = bpy.data.meshes.new('pelo')
        me.from_pydata(np.stack(vs, 1).reshape(-1, 3).tolist(), [], fs)
        for nom, val in (('tono', tt), ('calor', cc)):
            me.attributes.new(nom, 'FLOAT', 'POINT').data.foreach_set('value', np.stack(val, 1).reshape(-1).astype('f'))
        me.materials.append(m)
        me.shade_smooth()
        o = bpy.data.objects.new('pelo', me)
        sc().collection.objects.link(o)
        o.matrix_world = s.G
        return o

    def cono(s, a, b, r, m, curva_=0, seg=12):
        """Diente, uña o púa."""
        a, b = Vector(a), Vector(b)
        largo = (b-a).length
        medio = a.lerp(b, .5)+Vector((0, 0, curva_*largo))
        return tubo([s.G@a, s.G@medio, s.G@b], lambda t: r*(1-t)**.62+.0004, m, n=16, seg=seg)

    def cuerno(s, puntos, r, m, n=46, seg=14, rug=.10, anillos=0, potencia=.8):
        """Colmillo o cuerno por una curva, con anillos si hacen falta."""
        return tubo([s.G@Vector(p) for p in puntos], lambda t: r*(1-t)**potencia*(1+.05*anillos*math.sin(t*70))+.0006, m, n=n, seg=seg, rug=rug, sem=r*99)

    def placa(s, c, r, m, mat3=None):
        """Placa de caparazón: un elipsoide, orientado con mat3."""
        o = bola((0, 0, 0), 1)
        o.matrix_world = s.G@T(c)@(mat3.to_4x4() if mat3 else Matrix.Identity(4))@Matrix.Diagonal((*r, 1))
        o.data.materials.append(m)
        o.data.shade_smooth()

    def pata(s, puntos, radios, m, junta, giba=.35):
        """Pata de insecto: un tramo por radio, más gordo en medio, con su juntura al empezar."""
        for (a, b), r in zip(zip(puntos, puntos[1:]), radios):
            a, b = Vector(a), Vector(b)
            medio = a.lerp(b, .5)+Vector((0, .012, .020))
            tubo([s.G@a, s.G@medio, s.G@b], lambda f, r=r: r*(.70+giba*math.sin(math.pi*min(1, f*.9+.08))), m, n=26, seg=12, rug=.07)
            s.placa(a, (r*.98,)*3, junta)

    def placas(s, a, b, r, fuera, m, canto, n=4):
        """Tejas de caparazón a lo largo de un tramo de pata, cada una con su canto."""
        a, b, h = Vector(a), Vector(b), Vector(fuera)
        d = (b-a).normalized()
        h = (h-d*h.dot(d)).normalized()
        m3 = base(d, h)
        l = (b-a).length
        for k in range(n):
            f = (k+.55)/n
            g = r*(.80+.42*math.sin(math.pi*min(1, f*.9+.08)))
            s.placa(a.lerp(b, f)+h*g*.40, (g*.80, g*.70, l/n*.92), m, m3@rot(-7, 0, 0).to_3x3())
            s.placa(a.lerp(b, f)+h*g*.375+d*l/n*.09, (g*.80, g*.70, l/n*.90), canto, m3@rot(-7, 0, 0).to_3x3())

    def puas(s, a, b, hacia, n, largo, r, m, desde=.15, hasta=.92):
        """Fila de púas en un canto de la pata."""
        a, b, h = Vector(a), Vector(b), Vector(hacia)
        d = (b-a).normalized()
        h = (h-d*h.dot(d)).normalized()
        for k in range(n):
            q = a.lerp(b, desde+(hasta-desde)*k/max(1, n-1))
            s.cono(q+h*r*.4, q+h*(r*.4+largo*(1-.35*k/n))+d*largo*.35, r*.30, m)

    def filo(s, puntos, ancho, grueso, m, lado, dientes=11):
        """Hoja curva: plana hacia los lados, gruesa por el lomo y afilada por dentro, con sus dientes."""
        c = curva([Vector(p) for p in puntos], 34)
        vs, fs, seg = [], [], 14
        n = Vector((lado, 0, 0))
        for k, q in enumerate(c):
            f = k/(len(c)-1)
            d = (c[min(len(c)-1, k+1)]-c[max(0, k-1)]).normalized()
            w = n.cross(d).normalized()*(-lado)
            nn = d.cross(w).normalized()
            A = ancho*(.55+.62*math.sin(math.pi*min(1, f*.80+.10)))*(1-f)**.42+.001
            G_ = grueso*(1-f)**.55+.0008
            for j in range(seg):
                a = math.tau*j/seg
                u = math.cos(a)
                vs.append(s.G@(q+w*A*u+nn*G_*math.sin(a)*(.55+.45*u)))
        for k in range(len(c)-1):
            for j in range(seg):
                a, b = k*seg+j, k*seg+(j+1) % seg
                fs.append((a, b, b+seg, a+seg))
        objeto('hoja', vs, fs, m)
        for k in range(dientes):
            i = 5+round((len(c)-12)*k/(dientes-1))
            f = i/(len(c)-1)
            d = (c[i+1]-c[i-1]).normalized()
            w = n.cross(d).normalized()*lado
            A = ancho*(.55+.62*math.sin(math.pi*min(1, f*.80+.10)))*(1-f)**.42
            s.cono(c[i]+w*A*.72, c[i]+w*(A+.050*(1-.5*f))+d*.030, .0105, m)

    def ala(s, base, d, largo, ancho, normal, dobla, x, sem, membrana, nervio, atras, delante, nervios):
        """Un ala con su contorno, delante y detrás del eje, y los nervios en relieve. x: a qué lado va. Deja el atributo «borde» para comerle el canto."""
        def sigue(tabla, u):
            for (a, p), (b, q) in zip(tabla, tabla[1:]):
                if u <= b: return p+(q-p)*(u-a)/(b-a)
            return tabla[-1][1]
        base, d, n = Vector(base), Vector(d).normalized(), Vector(normal).normalized()
        w = d.cross(n).normalized()*x     # hacia el borde de atrás
        n = w.cross(d).normalized()
        nu, nv = 74, 16
        centro = lambda u: base+d*(largo*u)+w*(-dobla*largo*u*u*.30+.11*largo*max(0,u-.84)**2*28)+n*(.10*largo*math.sin(u*2.4))
        onda = lambda u, v: .012*math.sin(u*19+sem)*v+.020*noise.noise(Vector((u*7,v*3,sem)))
        lado = lambda u, v: -sigue(delante,u)*ancho*(1-v)+sigue(atras,u)*ancho*v
        vs, fs, uv, borde = [], [], [], []
        for a in range(nu+1):
            u = a/nu
            for b in range(nv+1):
                v = b/nv
                q = lado(u, v)
                vs.append(s.G@(centro(u)+w*q+n*(onda(u, v)-.35*q*q)))
                uv.append((u*largo*15+sem, q*15))
                borde.append(max(0,(v-.45)/.55)*min(1,u*3))
        for a in range(nu):
            for b in range(nv):
                i = a*(nv+1)+b
                fs.append((i,i+1,i+nv+2,i+nv+1))
        o = objeto('ala', vs, fs, membrana)
        ul = o.data.uv_layers.new(name='UVMap')
        for p in o.data.polygons:
            for li in p.loop_indices: ul.data[li].uv = uv[o.data.loops[li].vertex_index]
        o.data.attributes.new('borde','FLOAT','POINT').data.foreach_set('value', borde)
        for v0, v1, r, hasta in nervios:
            q = []
            for k in range(26):
                u = hasta*k/25
                v = v0+(v1-v0)*u
                e = lado(u, v)
                q.append(s.G@(centro(u)+w*e+n*(onda(u, v)-.35*e*e)))
            tubo(q, lambda f, r=r: r*(1-f)**.55+.0016, nervio, n=60, seg=8)

    def ojo(s, p, r, color, fuerza=30):
        q = s.G@Vector(p)
        remache(q, r, luminoso(f'ojo{len(bpy.data.materials)}', color, fuerza))
        return q


def cuero_vivo(nombre, claro, oscuro, brillo=.62, poro=60, raya=None):
    """Piel desnuda y arrugada. Con raya, el atributo «tono» mezcla hacia ese color."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    tc = N(t, 'ShaderNodeTexCoord')
    ao = N(t, 'ShaderNodeAmbientOcclusion', samples=8, inp={'Distance': .05})
    gr = N(t, 'ShaderNodeTexNoise', inp={'Scale': 7, 'Detail': 7, 'Roughness': .65})
    fi = N(t, 'ShaderNodeTexNoise', inp={'Scale': poro, 'Detail': 6, 'Roughness': .7})
    ar = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': poro*.55, 'Randomness': 1})
    for k in (gr, fi, ar):
        l.new(tc.outputs['Object'], k.inputs['Vector'])
    c = mat.rampa(t, (.32, oscuro), (.66, claro))
    l.new(gr.outputs['Fac'], c.inputs[0])
    sale = c.outputs[0]
    if raya:
        at = N(t, 'ShaderNodeAttribute', attribute_name='tono')
        mx = N(t, 'ShaderNodeMix', data_type='RGBA')
        l.new(at.outputs['Fac'], mx.inputs[0])
        l.new(sale, mx.inputs[6])
        mx.inputs[7].default_value = (*raya, 1)
        sale = mx.outputs[2]
    h = mat.rampa(t, (.3, (.22, .17, .15)), (.85, (1, 1, 1)))
    l.new(ao.outputs['AO'], h.inputs[0])
    mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    mu.inputs[0].default_value = 1
    l.new(sale, mu.inputs[6])
    l.new(h.outputs[0], mu.inputs[7])
    l.new(mu.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = brillo
    b.inputs['Subsurface Weight'].default_value = .10
    b.inputs['Subsurface Radius'].default_value = (.015, .006, .004)
    b.inputs['Subsurface Scale'].default_value = .5
    b1 = N(t, 'ShaderNodeBump', inp={'Strength': .6, 'Distance': .004})
    l.new(ar.outputs['Distance'], b1.inputs['Height'])
    b2 = N(t, 'ShaderNodeBump', inp={'Strength': .55, 'Distance': .003})
    l.new(fi.outputs['Fac'], b2.inputs['Height'])
    l.new(b1.outputs[0], b2.inputs['Normal'])
    l.new(b2.outputs[0], b.inputs['Normal'])
    return m


def pelaje(nombre, *tonos, brasa=None, fuerza=5.5):
    """Color por el atributo «tono», con cada mechón algo distinto. brasa: luz propia por el atributo «calor»."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    at, ge = N(t, 'ShaderNodeAttribute', attribute_name='tono'), N(t, 'ShaderNodeNewGeometry')
    s = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD')
    s.inputs[1].default_value = .22
    l.new(ge.outputs['Random Per Island'], s.inputs[0])
    r_ = N(t, 'ShaderNodeMath', operation='SUBTRACT')
    l.new(at.outputs['Fac'], r_.inputs[0])
    r_.inputs[1].default_value = .11
    l.new(r_.outputs[0], s.inputs[2])
    r = mat.rampa(t, *tonos)
    l.new(s.outputs[0], r.inputs[0])
    l.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .6
    b.inputs['Specular IOR Level'].default_value = .32
    if brasa:
        c = N(t, 'ShaderNodeAttribute', attribute_name='calor')
        p = N(t, 'ShaderNodeMath', operation='POWER')
        p.inputs[1].default_value = 1.6
        l.new(c.outputs['Fac'], p.inputs[0])
        f = N(t, 'ShaderNodeMath', operation='MULTIPLY')
        f.inputs[1].default_value = fuerza
        l.new(p.outputs[0], f.inputs[0])
        l.new(f.outputs[0], b.inputs['Emission Strength'])
        b.inputs['Emission Color'].default_value = (*brasa, 1)
        m['emite'] = 1
    return m


def marfil(nombre='marfil', claro=(.56, .47, .33), oscuro=(.10, .045, .022)):
    return mat.hueso(nombre, claro=claro, oscuro=oscuro)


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
