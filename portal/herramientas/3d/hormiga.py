"""Hormigas picadoras. La del acto 6, pálida y con sierras. La del acto 3, oscura, de patas rojas y con el vientre erizado."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

pose, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
i = min(pose,1)  # la 2 es la 1 domada: la misma figura con la luz de los compañeros
s = Bestia([-42,38][i], i+113)
palida = i == 0
coraza = metal('coraza', *[((.50,.465,.40),(.150,.115,.085)), ((.085,.050,.036),(.026,.017,.014))][i], .30, .56)
filo_ = metal('filo', *[((.66,.60,.47),(.21,.135,.080)), ((.44,.105,.030),(.130,.034,.016))][i], .27, .60)
pata_ = metal('pata', *[((.40,.355,.29),(.105,.078,.058)), ((.46,.120,.034),(.110,.030,.015))][i], .30, .58)
negro = metal('juntura', (.050,.040,.038), (.022,.014,.011), .30, .6)
def placa(c, r, m, rx=0, rz=0):
    o = bola((0,0,0), 1)
    o.matrix_world = s.G@T(c)@rot(rx,0,rz)@Matrix.Diagonal((*r,1))
    o.data.materials.append(m)
    o.data.shade_smooth()
# Vientre en anillos. Se funde para poder sembrarle las cerdas.
sube = [.12,.04][i]
eje_v = lambda t: Vector((0,.30+.56*t,.46+sube*t+.10*math.sin(math.pi*t)))
radio = lambda t: (.115+.135*math.sin(math.pi*min(1,t*.86+.10)))*(1-.55*max(0,t-.72)/.28)
for k in range(7):
    t = k/6
    s.bola(eje_v(t), radio(t), (1,.62,.92))
    s.bola(eje_v(min(1,t+.055)), radio(t)*.955, (1,.60,.92))
s.piel(coraza, .0068, 3, ((.05,.004),))
if palida:
    # Crestas de sierra sobre cada anillo.
    for k in range(1,7):
        t = k/6
        for g in range(-3,4):
            a = g*.40
            n = Vector((math.sin(a),0,math.cos(a)))
            p = eje_v(t)+Vector((n.x*radio(t),0,n.z*radio(t)*.90))
            s.cuerno([p-n*.02, p+n*.045+Vector((0,.030,0)), p+n*.070+Vector((0,.088,0))], .0145, filo_, n=12, seg=8)
else:
    cerda = pelaje('cerda', (0,(.030,.026,.025)), (.5,(.150,.135,.125)), (1,(.42,.385,.35)))
    s.pelo(5200, cerda, lambda P, N: .125+.075*suave(N[:,2],-.2,.8), lambda P, N: np.stack([P[:,0]*1.2, np.full(len(P),1.), np.full(len(P),.12)],1),
           lambda P, N: .42+.30*suave(N[:,2],-.1,.9), vale=lambda P, N: suave(P[:,1],.30,.42), alza=.95, grueso=1.25, cae=.10, desorden=.35)
s.cuerno([eje_v(1)+Vector((0,.02,0)), eje_v(1)+Vector((0,.12,-.03)), eje_v(1)+Vector((0,.20,-.12))], .030, negro)
# Cintura, tórax en tres piezas y cabeza.
placa((0,.225,.455), (.046,.055,.085), negro)
placa((0,.225,.515), (.036,.026,.050), filo_)
for c, r in (((0,.085,.480),(.088,.112,.090)), ((0,-.085,.515),(.105,.120,.108)), ((0,-.265,.500),(.120,.130,.115))):
    placa(c, r, coraza)
    placa((c[0],c[1]+.025,c[2]+.016), (r[0]*.92,r[1]*.80,r[2]*.98), negro)
for x in (-1,1):
    for y, z, h in ((.12,.545,.10),(-.06,.605,.12),(-.25,.600,.13)):
        s.cuerno([(x*.050,y,z), (x*.085,y+.035,z+h*.6), (x*.095,y+.10,z+h)], .0145, filo_, n=14, seg=8)
C = Vector((0,-.505,.455))
cab = rot([14,8][i],0,[14,-16][i]).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
def cabeza(c, r, m, rx=0):
    o = bola((0,0,0), 1)
    o.matrix_world = s.G@T(K(*c))@cab.to_4x4()@rot(rx)@Matrix.Diagonal((*r,1))
    o.data.materials.append(m)
    o.data.shade_smooth()
cabeza((0,0,0), (.158,.172,.122), coraza, -10)
cabeza((0,.045,.012), (.150,.145,.122), filo_, -10)
cabeza((0,-.115,-.052), (.098,.086,.058), negro)
ojos = []
for x in (-1,1):
    cabeza((x*.088,-.035,-.018), (.078,.105,.088), coraza)
    cabeza((x*.126,-.062,.046), (.026,.044,.034), metal('lente', (.09,.030,.012), (.03,.012,.008), .10, .9))
    ojos.append(s.ojo(K(x*.142,-.086,.052), .0100, [(.62,.30,1),(1,.42,.10)][i], 22))
    # Mandíbulas de sierra.
    q = [K(x*.070,-.140,-.050), K(x*.170,-.255,-.050), K(x*.165,-.400,-.065), K(x*.048,-.485,-.085)]
    s.cuerno(q, .034, filo_, n=40, seg=12, potencia=.55)
    c = curva(q, 12)
    for k in range(3,11):
        d = (c[k+1]-c[k-1]).normalized()
        dentro = cab@Vector((-x,0,0))
        dentro = (dentro-d*dentro.dot(d)).normalized()
        s.cono(c[k]+dentro*.010, c[k]+dentro*(.050-.0022*k)+d*.012, .0098, filo_)
    # Antenas acodadas.
    s.cuerno([K(x*.052,-.120,.070), K(x*.130,-.165,.250), K(x*.165,-.215,.395)], .0135, pata_, n=20, seg=8, potencia=.15)
    s.cuerno([K(x*.165,-.215,.395), K(x*.200,-.400,.410), K(x*.215,-.560,.330), K(x*.205,-.640,.215)], .0120, pata_, n=34, seg=8, potencia=.45)
# Patas: rodillas por encima del lomo y pies afilados.
paso = [1,-1][i]
for x in (-1,1):
    for k, (y0, yr, yp) in enumerate(((-.23,-.46,-.74),(-.05,-.04,-.04),(.10,.38,.72))):
        d = .055*x*paso*(1 if k%2 else -1)
        a = Vector((x*.095,y0,.445))
        r = Vector((x*(.40+.05*(k==1)),yr+d*.6,.80-.05*k))
        t = Vector((x*(.60+.10*(k==1)),yp+d,.225))
        p = Vector((x*(.68+.11*(k==1)),yp*1.10+d*1.2,.006))
        placa(a, (.050,.050,.055), negro)
        for u, v, g, m in ((a,r,.040,pata_),(r,t,.031,filo_),(t,p,.0175,pata_)):
            medio = u.lerp(v,.5)+Vector((x*.012,0,.030 if u is a else -.004))
            tubo([s.G@u, s.G@medio, s.G@v], lambda f, g=g, u=u: g*(.62+.62*math.sin(math.pi*(f*.8+.12))**1.3) if u is not t else g*(1-f)**.7+.0012, m, n=26, seg=10, rug=.06)
        placa(r, (.031,.031,.031), negro)
        placa(t, (.021,.021,.021), negro)
        sierra = 7 if (palida and k == 0) else 4 if palida else 3
        for n in range(sierra):
            q = r.lerp(t,.16+.72*n/max(1,sierra-1))
            s.cono(q, q+Vector((x*.030,-.034 if k == 0 else .020,.012))*(1.35 if palida and k == 0 else .8), .0085, filo_)

LUZ = (.52,.88,.20) if pose == 2 else (.49,.19,1)
plato(alto=1.62, centro=.485, res=(int(1180*esc),int(860*esc)), cam_z=1.25, dist=5.5)
luz('AREA', (-1.0,-2.0,1.8), 84, (1,.84,.64), 1.3)
luz('AREA', (.5,-.4,1.9), 27, LUZ, 1.0, (0,0,.5), grupo='f')
luz('AREA', (-1.3,.6,1.1), 22, LUZ, .9, (0,0,.5), grupo='f')
foco = s.G@K(0,-.20,-.055)
luz('POINT', foco+Vector((0,-.10,0)), .8, LUZ, .05, grupo='f')
tomas(f'hormiga{pose}', spp, {'ojos': [ojos[1-i]], 'fuego': [foco], 'pie': [(0,0,0)]})
