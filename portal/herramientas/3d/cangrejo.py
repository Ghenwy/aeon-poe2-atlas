"""Cangrejo tropical, el grande de Whakapanu. Caparazón de roca con las púas echadas hacia atrás, escarcha en las puntas y patas finas.
0: suelta una ráfaga. 1: en guardia, con las pinzas arriba."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *
from arena import granos

pose, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia([-34, 28][pose], pose+401)
V, u_ = Vector, random.uniform
LUZ = (.36,.22,1)

def costra(nombre, oscuro, medio, claro, brillo=(.34,.72), grano=26, hielo=0):
    """Caparazón áspero: tres tonos, granos en relieve y, si hace falta, escarcha en lo que mira hacia arriba."""
    m = bpy.data.materials.new(nombre)
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    tc = N(t, 'ShaderNodeTexCoord')
    gr = N(t, 'ShaderNodeTexNoise', inp={'Scale': 7, 'Detail': 9, 'Roughness': .68, 'Distortion': .5})
    gn = N(t, 'ShaderNodeTexVoronoi', inp={'Scale': grano, 'Randomness': 1})
    fi = N(t, 'ShaderNodeTexNoise', inp={'Scale': grano*4, 'Detail': 6, 'Roughness': .7})
    for k in (gr, gn, fi): l.new(tc.outputs['Object'], k.inputs['Vector'])
    c = mat.rampa(t, (.30, oscuro), (.50, medio), (.72, claro)); l.new(gr.outputs['Fac'], c.inputs[0])
    pu = mat.rampa(t, (.0, (1.25,1.22,1.15)), (.30, (1,1,1)), (.75, (.38,.36,.36))); l.new(gn.outputs['Distance'], pu.inputs[0])
    ao = N(t, 'ShaderNodeAmbientOcclusion', samples=8, inp={'Distance': .08})
    ho = mat.rampa(t, (.25, (.09,.08,.09)), (.88, (1,1,1))); l.new(ao.outputs['AO'], ho.inputs[0])
    x = c.outputs[0]
    for k in (pu, ho):
        mu = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mu.inputs[0].default_value = 1
        l.new(x, mu.inputs[6]); l.new(k.outputs[0], mu.inputs[7]); x = mu.outputs[2]
    if hielo:
        ge, sp = N(t, 'ShaderNodeNewGeometry'), N(t, 'ShaderNodeSeparateXYZ')
        l.new(ge.outputs['Normal'], sp.inputs[0])
        su = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD'); su.inputs[1].default_value = .55; l.new(sp.outputs[2], su.inputs[0]); l.new(gr.outputs['Fac'], su.inputs[2])
        fr = mat.rampa(t, (1.0-.22*hielo, (0,0,0)), (1.0, (.85,.85,.85))); l.new(su.outputs[0], fr.inputs[0])
        mx = N(t, 'ShaderNodeMix', data_type='RGBA'); l.new(fr.outputs[0], mx.inputs[0]); l.new(x, mx.inputs[6]); mx.inputs[7].default_value = (.46,.56,.66,1); x = mx.outputs[2]
    l.new(x, b.inputs['Base Color'])
    ro = N(t, 'ShaderNodeMapRange', inp={'From Min': .34, 'From Max': .66, 'To Min': brillo[0], 'To Max': brillo[1]})
    l.new(fi.outputs['Fac'], ro.inputs['Value']); l.new(ro.outputs[0], b.inputs['Roughness'])
    b1 = N(t, 'ShaderNodeBump', inp={'Strength': .8, 'Distance': .010}); b1.invert = True; l.new(gn.outputs['Distance'], b1.inputs['Height'])
    b2 = N(t, 'ShaderNodeBump', inp={'Strength': .5, 'Distance': .003}); l.new(fi.outputs['Fac'], b2.inputs['Height'])
    l.new(b1.outputs[0], b2.inputs['Normal']); l.new(b2.outputs[0], b.inputs['Normal'])
    return m
def pua():
    """Púa: oscura en la raíz, clara en medio y helada en la punta, que además tiene luz propia. Lo lleva el atributo «tono»."""
    m = bpy.data.materials.new('púa')
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    at = N(t, 'ShaderNodeAttribute', attribute_name='tono')
    c = mat.rampa(t, (.0,(.035,.030,.034)), (.16,(.130,.110,.095)), (.42,(.500,.450,.370)), (.72,(.640,.640,.640)), (1,(.560,.700,.860)))
    l.new(at.outputs['Fac'], c.inputs[0]); l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .30
    e = mat.rampa(t, (.66,(0,0,0)), (1,(1,1,1))); l.new(at.outputs['Fac'], e.inputs[0])
    f = N(t, 'ShaderNodeMath', operation='MULTIPLY'); f.inputs[1].default_value = .75; l.new(e.outputs[0], f.inputs[0]); l.new(f.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (.30,.34,1,1)
    m['emite'] = 1
    return m
coraza = costra('coraza', (.022,.026,.034), (.088,.098,.112), (.225,.225,.220), hielo=1)
pata_ = costra('pata', (.040,.022,.020), (.150,.082,.060), (.330,.215,.150), (.30,.62), 34)
panza = costra('panza', (.060,.044,.036), (.200,.150,.110), (.380,.300,.220), (.4,.7), 30)
junta = costra('juntura', (.012,.010,.012), (.036,.028,.028), (.080,.060,.055), (.3,.6), 40)
diente = mat.hueso('tubérculo', claro=(.62,.54,.42), oscuro=(.16,.09,.06))
PUA = pua()

# ---------- caparazón: ancho por delante, abombado y con el borde dentado
H = .62     # altura del centro
def capa_(u, v):
    """Superficie de arriba: u de 0 a 1 de izquierda a derecha y v de delante a atrás."""
    x, y = 2*u-1, 2*v-1
    ancho = .54*(1-.20*max(0,y)**1.6-.10*max(0,-y)**3)
    return V((x*ancho, y*.42, H+.02+.27*max(0,1-abs(x)**2.3)**.62*max(0,1-abs(y)**2.6)**.60-.05*y))
for k in range(17):
    for j in range(13):
        u, v = k/16, j/12
        p = capa_(u, v)
        borde = min(1, 3.2*min(u,1-u,v,1-v)+.25)
        s.bola(p-V((0,0,.075*borde)), .078*borde+.018, (1.05,1.05,.92))
for k in range(9):
    f = k/8
    s.bola((.42*(2*f-1), .02, H-.035), .115*(1-.45*abs(2*f-1)**2), (1.1,2.0,.78))
s.piel(coraza, .0085, 3, ((.09,.020),(.030,.010)))
arriba = s.m
P_, N_ = s.siembra(5200, lambda P, N: ((N[:,2] > .34) & (P[:,1] > -.27)).astype(float))
# La rendija de los ojos no deja ver el hueco de dentro.
o = bola((0,0,0), 1); o.matrix_world = s.G@T((0,.02,H+.010))@Matrix.Diagonal((.455,.330,.085,1)); o.data.materials.append(junta); o.data.shade_smooth()
# Dientes en el borde de delante y a los lados.
for k in range(23):
    f = k/22
    a = math.pi*(1+f)
    p = V((.545*math.cos(a), .02+.415*math.sin(a), H+.015-.03*math.sin(a)))
    n = V((math.cos(a), 1.1*math.sin(a), .20)).normalized()
    s.cuerno([p-n*.030, p+n*.030, p+n*(.058+.030*(k%3 == 0))+V((0,0,.018))], .0225, coraza if k%2 else diente, n=14, seg=9)
# Nudos sobre la frente.
for k in range(26):
    x, y = u_(-.40,.40), u_(-.36,-.18)
    p = capa_((x/.54+1)/2, (y/.42+1)/2)
    s.cono(p-V((0,0,.02)), p+V((u_(-.01,.01),-.018,.030+.022*u_(0,1))), .020*u_(.7,1.2), diente if k%3 == 0 else coraza)

# ---------- púas: miles de agujas huecas echadas hacia atrás. En la ráfaga, las del centro ya están en el aire
def agujas(lista, seg=6, n=9):
    """lista: (raíz, hacia dónde, largo, grueso, cuánto cae). Todo en una malla, con el tono a lo largo."""
    vs, fs, tt = [], [], []
    for p, d, lo, r, cae in lista:
        d = V(d).normalized()
        x = d.orthogonal().normalized(); y = d.cross(x)
        e = len(vs)
        for k in range(n):
            f = k/(n-1)
            c = V(p)+d*lo*f+V((0,.25,-1))*cae*lo*f*f
            g = r*(.55+.45*math.sin(math.pi*min(1,f*1.25+.12)))*(1-f)**.42+.0004
            for j in range(seg):
                a = math.tau*j/seg
                vs.append(s.G@(c+(x*math.cos(a)+y*math.sin(a))*g))
                tt.append(f)
        for k in range(n-1):
            for j in range(seg): fs.append((e+k*seg+j, e+k*seg+(j+1)%seg, e+(k+1)*seg+(j+1)%seg, e+(k+1)*seg+j))
    o = objeto('agujas', vs, fs, PUA)
    o.data.attributes.new('tono','FLOAT','POINT').data.foreach_set('value', tt)
def peinado(p, n):
    """Hacia atrás y en abanico, más tiesas cuanto más al centro."""
    x, y = p[0]/.54, p[1]/.42
    alza = (.95,1.25)[pose]-.35*max(0,y)-.30*abs(x)
    return V((x*.95, .95+.25*y, alza))+V(n)*.35+V((random.gauss(0,.10),random.gauss(0,.10),random.gauss(0,.10)))
l_ = []
for p, n in zip(P_.tolist(), N_.tolist()):
    x, y = p[0]/.54, p[1]/.42
    if random.random() > .20+.16*(1-abs(x)): continue
    grande = random.random() < .42
    lo = (.40 if grande else .20)*(1-.42*abs(x)**2)*(.60+.40*min(1,(y+.66)/.7))*u_(.72,1.25)
    l_.append((V(p)-V(n)*.012, peinado(p, n), lo, (.0098 if grande else .0060)*u_(.8,1.2), .10))
agujas(l_)

# ---------- cara: dos ojos en sus pedúnculos, antenas y la boca, que son muchas piezas
frente = V((0,-.415,H-.020))
s.esferas = []
s.bola(frente+V((0,.050,-.030)), .105, (1.65,.70,.80))
for x in (-1,1): s.tramo(frente+V((x*.050,.0,-.040)), frente+V((x*.040,-.030,-.130)), .042, .026, 6, 0, (.9,.7,1))
s.piel(panza, .006, 3, ((.05,.008),(.014,.004)))
lente = metal('ojo', (.010,.008,.016), (.004,.003,.008), .08, .9)
ojos = []
for x in (-1,1):
    a, b, c_ = frente+V((x*.075,.010,.030)), frente+V((x*.098,-.060,.085)), frente+V((x*.112,-.085,.135))
    tubo([s.G@q for q in (a,b,c_)], lambda f: .0185-.004*f, pata_, n=20, seg=12, rug=.12)
    o = bola(s.G@(c_+V((0,-.006,.012))), .0300, (1,1,1.15)); o.data.materials.append(lente); o.data.shade_smooth()
    ojos.append(s.ojo(c_+V((x*.004,-.034,.016)), .0085, LUZ, 9))
    s.cuerno([frente+V((x*.045,-.010,.020)), frente+V((x*.085,-.120,.110)), frente+V((x*.190,-.190,.260)), frente+V((x*.330,-.150,.340))], .0085, junta, n=40, seg=8, potencia=.4)
    s.cuerno([frente+V((x*.028,-.020,.010)), frente+V((x*.040,-.095,.050)), frente+V((x*.075,-.140,.110))], .0065, junta, n=24, seg=8, potencia=.4)
    for k in range(3):
        q = frente+V((x*(.018+.020*k),-.048+.008*k,-.065-.016*k))
        s.cuerno([q+V((x*.012,.02,.03)), q+V((x*.010,-.022,-.010)), q+V((-x*.004,-.026,-.058))], .0145-.002*k, panza if k%2 else pata_, n=22, seg=9, potencia=.5)
        s.cuerno([q+V((0,-.012,-.030)), q+V((x*.004,-.044,-.060)), q+V((-x*.006,-.040,-.095))], .0070, junta, n=18, seg=8, potencia=.5)

# ---------- patas: cuatro a cada lado, finas, en arco y acabadas en uña
def tramo_(a, b, r0, r1, m, giba=.12, rug=.10):
    a, b = V(a), V(b)
    tubo([s.G@a, s.G@a.lerp(b,.5), s.G@b], lambda f: (r0+(r1-r0)*f)*(1+giba*math.sin(math.pi*f)), m, n=22, seg=12, rug=rug, sem=a.x*9)
def nudo(p, r): o = bola(s.G@V(p), r); o.data.materials.append(junta); o.data.shade_smooth()
for x in (-1,1):
    for k in range(4):
        g = D((-38,-8,20,50)[k])+(.06 if (k+pose+(x > 0))%2 else -.05)
        f = V((x*math.cos(g), math.sin(g), 0))
        a = V((x*(.34-.03*k), -.17+.125*k, H-.075))
        largo = (.98,1.04,1.02,.92)[k]*(.98,1)[pose]
        alto = (.24,.28,.27,.22)[k]
        b = a+f*.13+V((0,0,.030))
        c_ = a+f*.40*largo+V((0,0,alto))
        d_ = a+f*.66*largo+V((0,0,alto*.10-.10))
        e_ = V((a.x+f.x*.80*largo, a.y+f.y*.80*largo, .012))
        tramo_(a, b, .036, .034, junta)
        tramo_(b, c_, .036, .029, pata_, .22)
        tramo_(c_, d_, .027, .021, pata_, .15)
        s.cuerno([d_, d_.lerp(e_,.5)+f*.020, e_], .0200, pata_, n=26, seg=11, potencia=.62)
        for q, r in ((b,.036),(c_,.030),(d_,.0225)): nudo(q, r)
        h = (c_-b).normalized()
        for j in range(5):
            q = b.lerp(c_, .16+.17*j)+V((0,0,.026))
            s.cono(q, q+V((0,0,.040))+h*.020, .0085, diente if j%2 else pata_)
        for j in range(3):
            q = c_.lerp(d_, .2+.28*j)+f*.016
            s.cono(q, q+f*.030+V((0,0,.012)), .0065, pata_)

# ---------- pinzas: una más grande que la otra
def pinza(x, codo, muneca, hacia, abre_, k):
    """hacia: a dónde apunta la palma. k: su tamaño."""
    hombro = V((x*.285,-.305,H-.060))
    codo, muneca, hacia = V(codo), V(muneca), V(hacia).normalized()
    tramo_(hombro, codo, .046*k, .052*k, pata_, .16)
    tramo_(codo, muneca, .054*k, .050*k, pata_, .22)
    nudo(hombro, .050*k); nudo(codo, .053*k); nudo(muneca, .046*k)
    for j in range(4):
        q = hombro.lerp(codo, .25+.2*j)+V((0,0,.042*k))
        s.cono(q, q+V((0,0,.044*k)), .011*k, diente)
    lado = hacia.cross(V((0,0,1))).normalized()*(-x)      # hacia dentro
    alto = lado.cross(hacia).normalized()
    alto = alto if alto.z > 0 else -alto
    Q = lambda a, b, c_: muneca+hacia*a*k+lado*b*k+alto*c_*k
    s.esferas = []
    for j in range(8):
        f = j/7
        s.bola(Q(.040+.170*f, 0, .004), (.052+.034*math.sin(math.pi*min(1,.18+.72*f)))*k, (1,1,1.12))
    s.bola(Q(.150,.010,-.030), .066*k); s.bola(Q(.150,.0,.040), .062*k)
    s.piel(coraza, .0052, 3, ((.05,.010),(.016,.005)))
    fijo = [Q(.190,0,-.044), Q(.285,.004,-.062), Q(.375,.010,-.040), Q(.430,.012,.004)]
    a_ = abre_
    movil = [Q(.185,0,.052), Q(.255,.004,.085+.60*a_), Q(.345,.010,.070+.95*a_), Q(.420,.012,.016+1.02*a_)]
    for q in (fijo, movil):
        tubo([s.G@p for p in q], lambda f: .038*k*(1-f)**.55+.0010, coraza, n=34, seg=14, rug=.10, sem=k)
        c_ = curva(q, 13)
        o_ = curva(movil if q is fijo else fijo, 13)
        for j in range(2,11):
            v = (o_[j]-c_[j]).normalized()
            r = .038*k*(1-j/12)**.55
            s.cono(c_[j]+v*r*.7, c_[j]+v*(r+.016*k), .0105*k*(1-j/18), diente)
        s.cono(c_[-3], c_[-1]+(c_[-1]-c_[-3])*.25, .0150*k, diente)
    for j in range(7):
        f = j/6
        q = Q(.045+.150*f, 0, .064+.020*math.sin(math.pi*f))
        s.cono(q, q+alto*.040*k+hacia*.006, .0125*k, diente if j%2 else coraza)
    return Q(.33,.01,.02+.4*a_)
if pose == 0:
    pinza(1, (.500,-.520,H+.020), (.420,-.760,H-.060), (-.42,-.85,-.10), .055, 1.18)
    pinza(-1, (-.480,-.510,H-.010), (-.420,-.720,H-.120), (.38,-.90,-.16), .035, .96)
else:
    pinza(1, (.560,-.430,H+.130), (.560,-.560,H+.330), (-.18,-.35,.95), .070, 1.22)
    pinza(-1, (-.520,-.480,H-.010), (-.500,-.730,H-.020), (.34,-.88,.18), .060, 1.0)

# ---------- la ráfaga: púas de hielo que salen por delante, y la escarcha que levantan
halo = luminoso('escarcha', (.32,.40,1), 1.3)
foco = V((0,-.10,H+.42))
if pose == 0:
    l_ = []
    for k in range(26):
        d = V((random.gauss(0,.42), -1, .30+random.gauss(0,.20))).normalized()
        p = V((random.gauss(0,.10),-.05,H+.30))+d*u_(.20,.78)
        l_.append((p, d, u_(.17,.27), .0085, 0))
    agujas(l_)
    foco = V((0,-.52,H+.46))
    granos([s.G@(V((random.gauss(0,.13),-.05,H+.30))+V((random.gauss(0,.34),-1,.32+random.gauss(0,.22))).normalized()*u_(.05,.90)) for _ in range(420)], halo, (.0014,.0046))
# Vaho helado a ras de suelo, en granos.
granos([V((max(-.8,min(.8,random.gauss(0,.42))),max(-.5,min(.6,random.gauss(0,.28))),abs(random.gauss(0,.05))+.006)) for _ in range(360)], halo, (.0010,.0036))

plato(alto=2.10, centro=.66, res=(int(1560*esc),int(1120*esc)), cam_z=1.30, dist=5.4)
luz('AREA', (-1.5,-2.2,2.3), 132, (1,.90,.78), 1.2, (0,0,.6))
luz('AREA', (1.5,-1.8,.7), 26, (.72,.86,1), 1.0, (0,0,.5))
luz('AREA', (.9,1.2,1.7), 50, LUZ, 1.0, (0,0,.7), grupo='f')
luz('AREA', (-1.4,.9,1.2), 30, (.30,.36,1), .9, (0,0,.6), grupo='f')
luz('POINT', s.G@foco, 1.6, (.34,.36,1), .10, grupo='f')
tomas(f'cangrejo{pose}', spp, {'ojos': ojos, 'fuego': [s.G@foco], 'pie': [(0,0,0)]})
