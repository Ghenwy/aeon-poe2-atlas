"""Formas que se repiten en tropas y animales: aros, tubos, correas, cuerdas, hojas, cintas de tela y descargas."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
T = Matrix.Translation


def argumentos():
    return sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]


def base(z, y):
    """Matriz con el eje Z en z y el Y lo más cerca posible de y."""
    z = z.normalized()
    y = (y - z*z.dot(y)).normalized()
    return Matrix((y.cross(z), y, z)).transposed()


def pieza(mw, perfil, m, seg=28, rug=.0015, sem=0):
    o = rev('pieza', perfil, m, seg=seg, rug=rug, sem=sem)
    o.matrix_world = mw
    return o


def aro(mw, r, h, m, grueso=.12, seg=36):
    """Banda maciza con el canto redondeado."""
    g = r*(1-grueso)
    return pieza(mw, [(g, -h), (r*.97, -h), (r, -.6*h), (r, .6*h), (r*.97, h), (g, h), (g, -h)], m, seg)


def curva(puntos, n):
    """Catmull-Rom que pasa por todos los puntos."""
    P = [Vector(p) for p in puntos]
    P = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]
    o = []
    for k in range(n):
        u = k/(n-1)*(len(P)-3)
        j = min(int(u), len(P)-4)
        t = u-j
        a, b, c, d = P[j:j+4]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o


def tubo(puntos, radio, m, n=40, seg=10, rug=0, sem=0, plano=1, normal=None):
    """Barrido por una curva. radio(t) o un número. plano < 1 lo aplasta hacia la normal, que puede ser función del punto."""
    o = curva(puntos, n)
    vs, fs = [], []
    ref = Vector((.31, .17, .93))
    for k, p in enumerate(o):
        t = k/(n-1)
        d = (o[min(k+1, n-1)]-o[max(k-1, 0)]).normalized()
        q = normal(p) if normal else ref
        y = (q-d*d.dot(q)).normalized()
        ref = ref if normal else y
        x = y.cross(d)
        r = radio(t) if callable(radio) else radio
        for j in range(seg):
            a = 2*math.pi*j/seg
            f = 1+rug*noise.noise(p*34+Vector((math.cos(a)*1.4+sem, math.sin(a)*1.4, 0)))
            vs.append(p+(x*math.cos(a)+y*math.sin(a)*plano)*r*f)
    for k in range(n-1):
        for j in range(seg):
            fs.append((k*seg+j, k*seg+(j+1) % seg, (k+1)*seg+(j+1) % seg, (k+1)*seg+j))
    fs += [tuple(range(seg))[::-1], tuple(range((n-1)*seg, n*seg))]
    return objeto('tubo', vs, fs, m)


def cuerda(puntos, r, m, n=70, cabos=2, vueltas=16):
    """Soga de cabos trenzados."""
    o = curva(puntos, n*2)
    for c in range(cabos):
        q = []
        for k, p in enumerate(o):
            d = (o[min(k+1, len(o)-1)]-o[max(k-1, 0)]).normalized()
            x = d.cross(Vector((.2, .3, .93))).normalized()
            a = 2*math.pi*(c/cabos+vueltas*k/len(o))
            q.append(p+(x*math.cos(a)+d.cross(x)*math.sin(a))*r*.55)
        tubo(q[::2]+[q[-1]], r*.62, m, n=n*2, seg=7)


def venda(a, b, r0, r1, m, vueltas=9, ancho=.013, sem=0):
    """Tira enrollada en un hueso, con los cantos montados."""
    a, b = Vector(a), Vector(b)
    d = (b-a).normalized()
    x = d.orthogonal().normalized()
    y = d.cross(x)
    p = []
    for k in range(vueltas*10+1):
        t = k/(vueltas*10)
        g = 2*math.pi*vueltas*t+sem
        r = (r0+(r1-r0)*t)*(1+.09*noise.noise(Vector((t*9, sem, 2))))
        p.append(a.lerp(b, t)+(x*math.cos(g)+y*math.sin(g))*r)

    def fuera(q):
        c = a+d*(q-a).dot(d)
        return (q-c).normalized()
    return tubo(p, ancho, m, n=len(p)*2, seg=6, plano=.3, normal=fuera, rug=.25, sem=sem)


def filo(contorno, grueso, m, mw, bisel=.35):
    """Hoja plana: contorno [(x, z)] con el canto afilado."""
    c = sum((Vector((x, 0, z)) for x, z in contorno), Vector())/len(contorno)
    vs, n = [], len(contorno)
    for f, g in ((1, 0), (1-bisel, grueso), (1-bisel, -grueso)):
        for x, z in contorno:
            p = Vector((x, 0, z))
            q = c+(p-c)*f
            vs.append((q.x, g, q.z))
    fs = [tuple(n+k for k in range(n)), tuple(2*n+k for k in range(n))[::-1]]
    for k in range(n):
        j = (k+1) % n
        fs += [(k, j, n+j, n+k), (j, k, 2*n+k, 2*n+j)]
    o = objeto('filo', vs, fs, m, suave=False)
    o.matrix_world = mw
    return o


def bloque(mw, lados, m, canto=.16, rug=0, sem=0, n=28):
    """Caja de cantos romos y caras algo irregulares."""
    vs, fs = [], []
    pot = lambda c, e: math.copysign(abs(c)**e, c)
    for j in range(n+1):
        v = -math.pi/2+math.pi*j/n
        for k in range(2*n):
            u = math.pi*k/n
            p = Vector((pot(math.cos(v), canto)*pot(math.cos(u), canto), pot(math.cos(v), canto)*pot(math.sin(u), canto), pot(math.sin(v), canto)))
            q = Vector(p[a]*lados[a]/2 for a in range(3))
            vs.append(q*(1+rug*noise.fractal(q*11+Vector((sem, 0, 0)), 1, 2, 4)))
    for j in range(n):
        for k in range(2*n):
            fs.append((j*2*n+k, j*2*n+(k+1) % (2*n), (j+1)*2*n+(k+1) % (2*n), (j+1)*2*n+k))
    o = objeto('bloque', vs, fs, m)
    o.matrix_world = mw
    return o


def remache(p, r, m):
    bola(p, r).data.materials.append(m)
    bpy.context.object.data.shade_smooth()


def cinta(camino, ancho, m, normal, fijos, cuerpos=(), nu=9, nv=90, sem=0, cuadros=34, rig=.5):
    """Tira de tela que sigue camino(v), sujeta donde fijos(v) > 0 y suelta en lo demás. Se simula con manto()."""
    ab = D(20)

    def coloca(p, v):
        u = ((math.atan2(p[1], p[0])+math.pi/2-ab) % (2*math.pi))/(2*math.pi-2*ab)
        c, d = camino(v), camino(min(1, v+.01))-camino(max(0, v-.01))
        n = normal(v)
        x = d.cross(n).normalized()
        return c+x*(u-.5)*ancho(v)
    return manto(lambda v: (1, 1, 0, 0), m, nu=nu, nv=nv, abre=lambda v: 20, defo=coloca, cuerpos=cuerpos,
                 fijos=lambda u, v: fijos(v), sem=sem, cuadros=cuadros, rig=rig)


def cadena(puntos, r, m, paso=.019, hilo=.0032):
    """Eslabones alternos."""
    largo = sum((Vector(q)-Vector(p)).length for p, q in zip(puntos, puntos[1:]))
    n = max(3, int(largo/paso))
    o = curva(puntos, n)
    for k, p in enumerate(o):
        d = (o[min(k+1, n-1)]-o[max(k-1, 0)]).normalized()
        x = d.orthogonal().normalized()
        x = Matrix.Rotation(math.pi/2*(k % 2)+.4, 3, d)@x
        tubo([p+d*r*1.5*math.cos(a)+x*r*math.sin(a) for a in [2*math.pi*j/8 for j in range(9)]], hilo, m, n=18, seg=5)


def rayo(a, b, desvio, r, m, sem=0, ramas=2):
    """Descarga quebrada entre dos puntos, con alguna rama suelta."""
    rng = random.Random(sem)
    p, d = [Vector(a), Vector(b)], desvio
    for _ in range(4):
        q = [p[0]]
        for x, y in zip(p, p[1:]):
            q += [(x+y)/2+Vector((rng.gauss(0, d), rng.gauss(0, d), rng.gauss(0, d))), y]
        p, d = q, d*.55
    vs, fs = [], []
    for k, c in enumerate(p):
        g = r*(1-.55*k/len(p))*rng.uniform(.7, 1.2)
        for j in range(4):
            vs.append(c+Vector((math.cos(j*1.571)*g, .4*g*(j % 2), math.sin(j*1.571)*g)))
    for k in range(len(p)-1):
        for j in range(4):
            fs.append((k*4+j, k*4+(j+1) % 4, k*4+4+(j+1) % 4, k*4+4+j))
    objeto('rayo', vs, fs, m, suave=False)
    for _ in range(ramas):
        c = p[rng.randrange(3, len(p)-3)]
        fin = c+(Vector(b)-Vector(a))*.28+Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1)))*desvio*2.2
        rayo(c, fin, desvio*.45, r*.55, m, rng.random(), 0)


def luminoso(nombre, color, fuerza):
    """Solo se ve encendido en la toma de luz propia."""
    m = bpy.data.materials.new(nombre)
    n, _ = mat.nodos(m)
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (.01, .01, .012, 1)
    b.inputs['Emission Color'].default_value = (*color, 1)
    b.inputs['Emission Strength'].default_value = fuerza
    m['emite'] = 1
    return m


def haz(curvas, radio, m, n=14, seg=5, tonos=None):
    """Muchos mechones en una sola malla. radio(t) y, si hace falta, un tono 0-1 para cada uno."""
    vs, fs, tt = [], [], []
    for c, puntos in enumerate(curvas):
        o = curva(puntos, n)
        ref = Vector((.31, .17, .93))
        e = len(vs)
        for k, p in enumerate(o):
            d = (o[min(k+1, n-1)]-o[max(k-1, 0)]).normalized()
            y = (ref-d*d.dot(ref)).normalized()
            ref, x, r = y, y.cross(d), radio(k/(n-1))
            for j in range(seg):
                a = 2*math.pi*j/seg
                vs.append(p+(x*math.cos(a)+y*math.sin(a)*.6)*r)
        tt += [tonos[c] if tonos else .5]*(n*seg)
        for k in range(n-1):
            for j in range(seg):
                fs.append((e+k*seg+j, e+k*seg+(j+1) % seg, e+(k+1)*seg+(j+1) % seg, e+(k+1)*seg+j))
    o = objeto('haz', vs, fs, m)
    o.data.attributes.new('tono', 'FLOAT', 'POINT').data.foreach_set('value', tt)
    return o


def hojas(lista, m, dobla=.32, ancho=.34):
    """Hojas en una sola malla. lista: (punto, hacia dónde, cara, largo, tono)."""
    vs, fs, tt = [], [], []
    for p, d, cara, largo, tono in lista:
        z, d = cara.normalized(), d.normalized()
        x = d.cross(z).normalized()
        z = x.cross(d).normalized()
        e = len(vs)
        for k in range(7):
            t = k/6
            w = ancho*largo*math.sin(math.pi*min(1, t**.72*.97+.03))*(1 if k < 6 else .02)
            c = p+d*largo*(t-dobla*.28*t*t)-z*largo*dobla*t*t
            for g in (-1, 0, 1):
                vs.append(c+x*g*w+z*(abs(g)*w*.38))
            tt += [tono]*3
        for k in range(6):
            for g in (0, 1):
                fs.append((e+k*3+g, e+k*3+g+1, e+k*3+g+4, e+k*3+g+3))
    o = objeto('hojas', vs, fs, m)
    o.data.attributes.new('tono', 'FLOAT', 'POINT').data.foreach_set('value', tt)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .0012
    return o


def cenefa(m, bandas, n=9):
    """Franjas de otro color a lo ancho de la tela, por su altura. Las que llevan True, en dientes."""
    t_, l = mat.nodos(m)
    b, N = t_['Principled BSDF'], mat.N
    sale = b.inputs['Base Color'].links[0].from_socket
    uv = N(t_, 'ShaderNodeUVMap')
    sp = N(t_, 'ShaderNodeSeparateXYZ')
    l.new(uv.outputs[0], sp.inputs[0])
    def cuenta(op, a, b_=None):
        o = N(t_, 'ShaderNodeMath', operation=op)
        for k, x in enumerate((a, b_)):
            if x is None: continue
            if isinstance(x, (int, float)): o.inputs[k].default_value = x
            else: l.new(x, o.inputs[k])
        return o.outputs[0]
    diente = cuenta('MULTIPLY', cuenta('ABSOLUTE', cuenta('SUBTRACT', cuenta('FRACT', cuenta('MULTIPLY', sp.outputs[0], n)), .5)), 2)
    for v0, v1, color, dientes in bandas:
        f = cuenta('MULTIPLY', cuenta('GREATER_THAN', sp.outputs[1], v0), cuenta('LESS_THAN', sp.outputs[1], v1))
        if dientes: f = cuenta('MULTIPLY', f, cuenta('GREATER_THAN', diente, cuenta('DIVIDE', cuenta('SUBTRACT', sp.outputs[1], v0), v1-v0)))
        mx = N(t_, 'ShaderNodeMix', data_type='RGBA')
        l.new(f, mx.inputs[0])
        l.new(sale, mx.inputs[6])
        mx.inputs[7].default_value = (*color, 1)
        sale = mx.outputs[2]
    l.new(sale, b.inputs['Base Color'])
