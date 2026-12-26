"""Estandarte de guerra del Mercenario. Asta con regatón, travesaño atado con soga, paño rasgado con el emblema de AEON y un brasero en lo alto."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia(-13, i+19)
u_ = random.uniform
V = Vector
hierro = metal('hierro', (.17,.17,.17), (.060,.032,.018), .36, .52)
oro = metal('latón', (.62,.42,.17), (.19,.090,.030), .32, .58)
madera = metal('madera', (.150,.090,.050), (.045,.026,.015), .74, .46)
soga = metal('soga', (.260,.190,.110), (.090,.058,.032), .88, .5)
piedra = metal('piedra', (.110,.112,.108), (.046,.046,.043), .82, .42)
uso = lambda p: s.G@V(p)

# ---------- asta, travesaño y ataduras
tubo([uso((.010*math.sin(k*1.7),.008*math.cos(k*1.3),.0+.245*k)) for k in range(10)], lambda v: .0265-.006*v, madera, n=110, seg=14, rug=.35, sem=3)
for z in (.16,.62,1.30,1.86,2.17): aro(T(uso((0,0,z)))@s.G, .0315, .012 if z != 1.30 else .020, hierro)
pieza(T(uso((0,0,.0)))@s.G, [(.001,-.06),(.018,-.04),(.034,.06),(.036,.13),(.030,.14)], hierro, 22, .002)
tubo([uso((x,-.030,1.985+.010*math.sin(x*9))) for x in (-.52,-.26,0,.26,.52)], lambda v: .0195, madera, n=70, seg=12, rug=.35, sem=5)
for x in (-1,1):
    pieza(T(uso((x*.52,-.030,1.985)))@s.G@rot(0,x*90), [(.022,-.02),(.026,.0),(.026,.045),(.012,.060),(.024,.082),(.001,.130)], oro, 22, .002)
    cuerda([uso((x*.46,-.030,1.985)), uso((x*.24,-.018,2.090)), uso((x*.03,.0,2.175))], .0075, soga, 40, 2, 14)
    cadena([uso((x*.40,-.040,1.970)), uso((x*.40,-.055,1.84)), uso((x*.40,-.050,1.72))], .0095, hierro, .024, .0034)
    # Un casco vencido a cada lado.
    q = uso((x*.40,-.055,1.655))
    pieza(T(q)@s.G@rot(8*x,10*x), [(.001,.085),(.034,.078),(.062,.048),(.074,.004),(.077,-.022),(.069,-.022),(.066,.002),(.050,.040)], hierro, 28, .004, x)
    aro(T(q)@s.G@rot(8*x,10*x)@T((0,0,-.020)), .0785, .0085, oro)
for k in range(7): cuerda([uso((.036*math.cos(a)*(1 if k%2 else -1), -.030+.040*math.sin(a), 1.985+.010*(k-3)+.030*math.cos(a)*(1 if k%2 else -1))) for a in [2*math.pi*j/12 for j in range(13)]], .0060, soga, 30, 2, 12)

# ---------- paño: rojo oscuro, rasgado por abajo, con el astro bordado
def pano():
    m = tela('pendón', (.215,.026,.016), (.062,.008,.008), .90)
    n, l = m.node_tree.nodes, m.node_tree.links
    b, N = n['Principled BSDF'], mat.N
    uv, sp = N(n,'ShaderNodeUVMap'), N(n,'ShaderNodeSeparateXYZ')
    l.new(uv.outputs[0], sp.inputs[0])
    def cuenta(op, a, k=None):
        q = N(n,'ShaderNodeMath',operation=op)
        for j, x in enumerate((a, k)):
            if x is None: continue
            if isinstance(x, (int, float)): q.inputs[j].default_value = x
            else: l.new(x, q.inputs[j])
        return q.outputs[0]
    # El astro de cuatro puntas: |x|^0,44 + |y|^0,44 < r^0,44, con un aro alrededor.
    x = cuenta('ABSOLUTE', cuenta('MULTIPLY', cuenta('SUBTRACT', sp.outputs[0], .5), 1.0))
    y = cuenta('ABSOLUTE', cuenta('MULTIPLY', cuenta('SUBTRACT', sp.outputs[1], .40), 1.62))
    astro = cuenta('LESS_THAN', cuenta('ADD', cuenta('POWER', x, .44), cuenta('POWER', y, .44)), .365**.44)
    r = cuenta('SQRT', cuenta('ADD', cuenta('MULTIPLY', x, x), cuenta('MULTIPLY', y, y)))
    corona = cuenta('LESS_THAN', cuenta('ABSOLUTE', cuenta('SUBTRACT', r, .235)), .0125)
    orla = cuenta('GREATER_THAN', x, .452)
    dibujo = cuenta('MAXIMUM', cuenta('MAXIMUM', astro, corona), orla)
    hilo = N(n,'ShaderNodeTexNoise',inp={'Scale':60,'Detail':4,'Roughness':.7})
    l.new(uv.outputs[0], hilo.inputs['Vector'])
    gasto = cuenta('GREATER_THAN', hilo.outputs['Fac'], .40)
    k = cuenta('MULTIPLY', dibujo, gasto)
    color = b.inputs['Base Color'].links[0].from_socket
    mx = N(n,'ShaderNodeMix',data_type='RGBA')
    l.new(k, mx.inputs[0]); l.new(color, mx.inputs[6]); mx.inputs[7].default_value = (.70,.44,.15,1); l.new(mx.outputs[2], b.inputs['Base Color'])
    ro = N(n,'ShaderNodeMix',data_type='FLOAT'); l.new(k, ro.inputs[0]); ro.inputs[2].default_value = .86; ro.inputs[3].default_value = .42; l.new(ro.outputs[0], b.inputs['Roughness'])
    l.new(cuenta('MULTIPLY', k, .75), b.inputs['Metallic'])
    return m
def colgar(m, ancho, alto, arriba, sem, nu=110, nv=170):
    """Paño colgado: ondas que crecen hacia abajo y dos picos en el bajo."""
    vs, fs, uv = [], [], []
    for j in range(nv+1):
        v = j/nv
        for k in range(nu+1):
            u = k/nu
            c = abs(2*u-1)
            x = (u-.5)*ancho*(1-.10*v+.03*math.sin(v*5+sem))
            z = arriba-v*alto*(1+.20*c)-.012*math.sin(u*math.pi*9)*(1-v)**3
            y = -.052+(.012+.105*v)*math.sin(u*8.2+v*2.6+sem)+.030*v*math.sin(u*17+v*4.2+sem*2)-.16*v*v+.020*noise.noise(V((u*4,v*5,sem)))
            vs.append(uso((x+.03*v*math.sin(v*4+sem),y,z)))
            uv.append((u, v))
    for j in range(nv):
        for k in range(nu):
            a = j*(nu+1)+k
            fs.append((a, a+1, a+nu+2, a+nu+1))
    o = objeto('pendón', vs, fs, m)
    l = o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    o.modifiers.new('g', 'SOLIDIFY').thickness = .006
    return o
colgar(pano(), .84, 1.24, 1.980, .6)
for k in range(9):
    x = -.36+.09*k
    tubo([uso((x,-.030+.030*math.cos(a),1.984+.030*math.sin(a))) for a in [2*math.pi*j/10 for j in range(11)]], .0120, soga, n=22, seg=6, plano=.5)

# ---------- brasero en la punta
C = uso((0,0,2.235))
M = T(C)@s.G
pieza(M, [(.020,-.045),(.034,-.030),(.060,.005),(.088,.052),(.094,.062),(.086,.062),(.055,.016),(.001,.004)], hierro, 34, .003)
aro(M@T((0,0,.060)), .096, .008, oro)
for k in range(6):
    a = 2*math.pi*k/6
    p = lambda r, z: M@V((math.cos(a)*r, math.sin(a)*r, z))
    tubo([p(.090,.055), p(.112,.120), p(.082,.190), p(.030,.232)], lambda v: .0072*(1-.35*v), hierro, n=22, seg=8)
pieza(M@T((0,0,.232)), [(.030,-.006),(.034,.004),(.014,.018),(.010,.040),(.016,.058),(.001,.150)], hierro, 18, .002)
ascuas = ardiente('ascuas', (.030,.018,.012), (1,.26,.045), 26, 26, .16, .10)
for k in range(34):
    a, r = u_(0,2*math.pi), .066*u_(0,1)**.5
    bloque(M@T((math.cos(a)*r, math.sin(a)*r, .036+u_(0,.045)))@rot(u_(0,90),u_(0,90),u_(0,90)), (u_(.022,.036),)*3, ascuas, .3, .3, k, 10)

# ---------- al pie, piedras que lo sujetan
for k in range(11):
    a = 2*math.pi*k/11+u_(-.2,.2)
    r = u_(.10,.19)
    t = u_(.075,.135)
    bloque(T(uso((math.cos(a)*r, math.sin(a)*r*.9, t*.32)))@rot(u_(-16,16),u_(-16,16),u_(0,90)), (t*1.3,t,t*.85), piedra, .34, .20, k, 16)

FUEGO_ = (1,.36,.09)
foco = M@V((0,0,.14))
plato(alto=2.74, centro=1.30, res=(int(620*esc),int(1040*esc)), cam_z=1.35, dist=5.4)
luz('AREA', (-.9,-2.2,2.1), 128, (1,.86,.68), 1.1)
luz('POINT', foco, 30, FUEGO_, .05, grupo='f')
luz('POINT', uso((0,-.42,2.30)), 8, FUEGO_, .10, grupo='f')
luz('AREA', (.9,-.9,.4), 14, FUEGO_, .8, (0,0,1.2), grupo='f')
tomas(f'estandarte{i}', spp, {'ojos': [], 'fuego': [foco], 'pie': [(0,0,0)]})
