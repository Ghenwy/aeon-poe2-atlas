"""Saqueador del clan del sol. Medio hombre, medio hiena, con jabalinas de hueso a la espalda. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

pose, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
i = pose%2  # la 2 es la 0 domada: la misma figura con la luz de los compañeros
s = Bestia([-36,34][i], i+97)
C = Vector((0,-.42,1.675))
cab = rot([4,14][i],0,[18,-20][i]).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
par = lambda *a, **k: s.par(*a, **k)
# Cuerpo de hiena: cruz alta, grupa caída.
s.tramo((0,-.24,.82), (0,.12,.77), .195, .168, r3=(.92,1,1.05))
s.tramo((0,.12,.77), (0,.46,.69), .168, .150, r3=(.92,1,1))
paso = [1,-1][i]
zarpas, ramas = [], []
for x in (-1,1):
    k = x*paso
    d = Vector((x*.150,-.31-.13*k,.050))
    q = [(x*.115,-.24,.78), (x*.155,-.20-.05*k,.49), (x*.145,-.25-.11*k,.20), tuple(d)]
    s.tramo(q[0], q[1], .118, .068, 9); s.tramo(q[1], q[2], .066, .041, 9, .12); s.tramo(q[2], q[3], .041, .043, 5)
    zarpas.append((d,1.0))
    a = Vector((x*.145,.50-.13*k,.046))
    r = [(x*.100,.44,.66), (x*.155,.30-.08*k,.44), (x*.140,.55-.11*k,.26), tuple(a)]
    s.tramo(r[0], r[1], .128, .066, 9); s.tramo(r[1], r[2], .060, .034, 9); s.tramo(r[2], r[3], .034, .038, 6)
    zarpas.append((a,.9))
    ramas += [(q[0],q[1]),(q[1],q[2]),(q[2],q[3]),(r[0],r[1]),(r[1],r[2]),(r[2],r[3])]
garras = []
for p, g in zarpas:
    for k in range(4):
        a = p+Vector(((k-1.5)*.028*g,-.035*g,-.006))
        b = a+Vector(((k-1.5)*.009*g,-.052*g,-.010))
        s.tramo(a, b, .0245*g, .0205*g, 4)
        garras.append((b+Vector((0,-.012*g,.002)), b+Vector(((k-1.5)*.004*g,-.054*g,-.020))))
s.tramo((0,.58,.72), (0,.72,.56), .040, .026, 6)
# Torso de hombre, seco y fibroso.
s.tramo((0,-.27,.92), (0,-.325,1.13), .138, .112, r3=(1.12,.86,1))
s.tramo((0,-.325,1.13), (0,-.335,1.36), .122, .146, r3=(1.24,.80,1))
par((.05,-.335,1.462), (.205,-.320,1.462), .060, .074, 6)
par((.03,-.31,1.555), (.150,-.31,1.480), .048, .050, 5)
par((.135,-.29,1.37), (.098,-.29,1.13), .074, .056, 7)
for x in (-1,1):
    s.bola((x*.228,-.32,1.445), .084)
    s.bola((x*.082,-.430,1.372), .080, (1.12,.55,.80))
    for k, z in enumerate((1.262,1.188,1.112)): s.bola((x*.038,-.428+.010*k,z), .038, (1,.52,.82))
s.tramo((0,-.335,1.48), (0,-.395,1.625), .076, .072, 6)
# Cabeza de hiena.
s.tramo(K(0,.020,.012), K(0,-.050,.0), .092, .080, 6)
s.tramo(K(0,-.060,-.012), K(0,-.190,-.046), .061, .043, 8)
s.bola(K(0,-.208,-.036), .034)
s.tramo(K(0,-.015,-.075), K(0,-.170,-.128), .050, .025, 8)
for x in (-1,1):
    s.bola(K(x*.056,-.025,-.030), .044)
    s.tramo(K(x*.034,-.055,.052), K(x*.040,-.095,.030), .024, .017, 4)
# Brazos: uno con la jabalina y otro que apunta.
brazos = [{-1: [(-.235,-.32,1.450),(-.475,-.235,1.545),(-.455,-.415,1.775)], 1: [(.235,-.32,1.450),(.415,-.455,1.265),(.430,-.700,1.345)]},
          {1: [(.235,-.32,1.450),(.455,-.200,1.225),(.420,-.440,1.080)], -1: [(-.235,-.32,1.450),(-.480,-.375,1.340),(-.545,-.560,1.560)]}][i]
arma = [-1,1][i]
lanza = [Vector((.10,-1,-.10)), Vector((-.10,-1,.16))][i].normalized()
for x, (h, c, m) in brazos.items():
    s.tramo(h, c, .070, .050, 9, .16); s.tramo(c, m, .052, .034, 9, .16)
    ramas += [(h,c),(c,m)]
    m = Vector(m)
    hacia = (m-Vector(c)).normalized()
    if x == arma:
        p = m+hacia*.060
        s.bola(p, .044)
        lado = lanza.cross(hacia).normalized()
        for k in range(4):
            a = p+lanza*(k-1.5)*.024+hacia*.022
            s.tramo(a-lado*.034, a+lado*.034, .0165, .0165, 4)
        s.tramo(p-hacia*.02+lanza*.03, p+hacia*.018+lanza*.052-lado*.02, .018, .015, 4)
        puño = p+hacia*.012
    else:
        lado = hacia.cross(Vector((0,0,1))).normalized()
        palma = m+hacia*.052
        s.tramo(m, palma, .036, .037, 4)
        for k in range(4):
            a = palma+lado*(k-1.5)*.021+hacia*.018
            b = a+hacia*.050+lado*(k-1.5)*.010
            f = b+hacia*.030+Vector((0,-.004,-.022))
            s.tramo(a, b, .0135, .0120, 4); s.tramo(b, f, .0120, .0095, 4)
            garras.append((f, f+(f-b).normalized()*.032))
        a = m+hacia*.020-lado*.032*x
        b = a+hacia*.034-lado*.034*x
        s.tramo(a, b, .0150, .0115, 5)
        garras.append((b, b+(b-a).normalized()*.028))

def rayas(P):
    """Franjas de hiena: en bandas por el lomo, los flancos y las patas, y casi nada en el pecho."""
    x, y, z = P.T
    n = ruido(P,5,3)
    tronco = np.sin(y*44+n*4.5+np.abs(x)*9)
    alto = np.sin(z*46+n*5+np.abs(x)*30+y*8)
    hombre = suave(z,.92,1.02)
    r = np.where(z < .52, np.sin(z*62+n*4), tronco)*(1-hombre)+alto*hombre
    frente = suave(-y,.385,.43)*(np.abs(x) < .16)*hombre
    return suave(r+.30*ruido(P,16,8), .20, .62)*(1-.72*frente)*.95+.25*suave(ruido(P,3,30),.15,.4)
piel = cuero_vivo('piel', (.260,.238,.222), (.120,.104,.098), .55, 60, raya=(.030,.023,.021))
s.piel(piel, .0062, 6, ((.05,.008),(.016,.0045)), rayas)

adelante = np.array((cab@Vector((0,-1,0)))[:])
def corriente(P, N):
    f = np.stack([P[:,0]*.4, np.full(len(P),1.), np.full(len(P),-.42)], 1)
    for a, b in ramas[:12]:
        w = cerca(P, a, b, .15)[:,None]*suave(.66-P[:,2],0,.12)[:,None]
        f = f*(1-w)+(np.array((Vector(b)-Vector(a)).normalized()[:])+np.array((0,.15,0)))*w
    return f
manto = pelaje('manto', (0,(.014,.011,.010)), (.34,(.036,.029,.026)), (.62,(.165,.146,.130)), (1,(.38,.345,.305)))
s.pelo(46000, manto, lambda P, N: .017+.010*suave(P[:,2],.62,.84), corriente, lambda P, N: .70-.62*rayas(P),
       vale=lambda P, N: 1-suave(P[:,2],.86,.96), alza=.20, grueso=.95, cae=.2)
crin = pelaje('crin', (0,(.008,.007,.007)), (.5,(.030,.026,.025)), (1,(.115,.102,.094)))
def nuca(P, N):
    x, y, z = P.T
    lomo = suave(N[:,2],.35,.8)*(np.abs(x) < .055)*suave(y,-.12,.0)*(1-suave(y,.50,.62))*(z < .98)
    cuello = cerca(P,K(0,.055,.075)[:],(0,-.235,1.44),.115)*suave(N[:,1],-.15,.35)*(np.abs(x) < .085)
    cresta = cerca(P,K(0,-.045,.085)[:],K(0,.075,.045)[:],.070)*(np.abs(x) < .038)
    return np.clip(lomo+cuello+cresta,0,1)
s.pelo(24000, crin, lambda P, N: .085+.070*suave(P[:,2],1.35,1.7), lambda P, N: np.stack([P[:,0]*3, np.full(len(P),.62), np.full(len(P),.30)],1), lambda P, N: .40+0*P[:,0],
       vale=nuca, alza=.78, grueso=.85, cae=.22, sem=5)
s.pelo(9000, crin, lambda P, N: np.full(len(P),.085), lambda P, N: np.stack([0*P[:,0], .5+0*P[:,0], -1+0*P[:,0]],1), lambda P, N: .45+0*P[:,0], vale=lambda P, N: cerca(P,(0,.60,.70),(0,.74,.54),.07), alza=.42, sem=6)

hueso = marfil(claro=(.52,.44,.31), oscuro=(.12,.060,.030))
diente = marfil('diente', (.58,.50,.36), (.13,.055,.028))
uña = metal('uña', (.050,.044,.042), (.024,.018,.015), .4, .5)
cuero = metal('cuero', (.105,.058,.031), (.034,.019,.012), .66, .44)
soga = metal('soga', (.27,.205,.125), (.085,.058,.034), .9, .5)
venda_ = metal('venda', (.33,.27,.185), (.105,.076,.048), .92, .5)
trapo = tela('trapo', (.135,.066,.036), (.040,.020,.013), .92)
for a, b in garras: s.cono(a, b, .0085, uña, .15)
def uso(p): return s.G@Vector(p)
for x in (-1,1):
    o = filo([(-.006,0),(.030,.022),(.043,.070),(.030,.125),(.004,.172),(-.020,.118),(-.030,.055)], .008, piel, s.G@T(K(x*.060,.018,.068))@cab.to_4x4()@rot(-10,x*27,x*38), .45)
    o.data.shade_smooth()
    s.cuerno([K(x*.024,-.196,-.066), K(x*.027,-.206,-.094), K(x*.025,-.200,-.122)], .0088, diente)
    s.cuerno([K(x*.018,-.166,-.112), K(x*.021,-.176,-.088), K(x*.020,-.174,-.062)], .0080, diente)
    for k in range(5):
        s.cono(K(x*(.026+.002*k),-.168+.022*k,-.066+.001*k), K(x*(.027+.002*k),-.170+.022*k,-.086+.001*k), .0056, diente)
        s.cono(K(x*(.019+.003*k),-.146+.022*k,-.106+.008*k), K(x*(.020+.003*k),-.148+.022*k,-.086+.008*k), .0054, diente)
o = bola((0,0,0), 1)
o.matrix_world = s.G@T(K(0,-.236,-.032))@cab.to_4x4()@Matrix.Diagonal((.024,.014,.018,1))
o.data.materials.append(uña)
ojos = [s.ojo(K(x*.050,-.092,.022), .0082, (1,.60,.14), 26) for x in (-1,1)]

def jabalina(p, d, atras, largo, m=hueso):
    """Hueso largo: cabeza de fémur por un lado y punta tallada por el otro."""
    d = d.normalized()
    a, b = p-d*atras, p-d*atras+d*largo
    tubo([a, a.lerp(b,.33)+Vector((0,0,.006)), a.lerp(b,.66)-Vector((0,0,.004)), b], lambda t: .0165-.004*math.sin(math.pi*t)+.006*max(0,1-t*9) if t < .82 else .0165*(1-t)/.18+.0006, m, n=60, seg=12, rug=.10, sem=atras)
    q = base(d, Vector((0,0,1)))
    for x in (-1,1): remache(a+q@Vector((x*.016,0,-.004)), .0235, m)
    return a, b
a, b = jabalina(uso(puño), s.G.to_3x3()@lanza, .52, 1.22)
venda(uso(puño)-(b-a).normalized()*.075, uso(puño)+(b-a).normalized()*.075, .0185, .0185, soga, 9, .0085, 1)
# Carcaj con cinco jabalinas, correa, sogas y taparrabos.
fondo, boca = Vector((.115,-.135,1.135)), Vector((.235,-.105,1.62))
eje_c = (boca-fondo).normalized()
M = s.G@T(fondo)@base(eje_c, Vector((0,1,0))).to_4x4()
L = (boca-fondo).length
pieza(M, [(.001,0),(.050,.002),(.058,.02),(.066,L*.5),(.078,L*.95),(.080,L),(.070,L),(.060,L*.9)], cuero, 28, .004)
for z, r in ((.04,.062),(L*.45,.068),(L*.93,.081)): aro(M@T((0,0,z)), r, .009, soga, .12, 30)
for k in range(5):
    p = uso(fondo+eje_c*L*.55+Vector((random.uniform(-.038,.038),random.uniform(-.036,.036),0)))
    d = s.G.to_3x3()@(eje_c+Vector((random.uniform(-.13,.13),random.uniform(-.10,.10),0)))
    jabalina(p, -d, random.uniform(.40,.52), .62)
fuera = lambda p: (p-uso((0,-.315,p.z))).normalized()
tubo([uso(p) for p in ((.150,-.215,1.545),(.115,-.375,1.495),(.030,-.468,1.375),(-.070,-.462,1.225),(-.150,-.375,1.085),(-.130,-.230,1.02))], .0135, cuero, n=60, seg=8, plano=.32, normal=fuera, rug=.1)
def cintura(a, z=0, r=1): return uso((.168*r*math.cos(a), -.292+.140*r*math.sin(a), .985+z))
for k in range(3): cuerda([cintura(2*math.pi*j/12, .021*k-.02+.006*math.sin(j*1.7+k*2), 1+.02*k) for j in range(13)], .0125, soga, 62, 2, 26)
topes = [bola(uso((0,-.22,.80)), .205, (.95,1,1.1))]
for g, (a0, ancho, lo) in enumerate(((-math.pi/2,.185,.36),(-math.pi/2-.95,.110,.27),(-math.pi/2+.95,.110,.27))):
    ini, sale = cintura(a0,-.02,1.05), (s.G.to_3x3()@Vector((math.cos(a0),math.sin(a0),0)))
    cinta(lambda v: ini+Vector((0,0,-lo*v))+sale*(.025+.05*v), lambda v: ancho, trapo, lambda v: sale, lambda v: 1 if v<.05 else 0, topes, nu=14, nv=56, sem=g+i*3, cuadros=28)
quita(topes)
for k in range(5):
    a0 = -math.pi/2-.5+.25*k
    p = cintura(a0,-.02,1.10)
    q = p+Vector((0,0,-.17-.05*(k%2)))
    cuerda([p, p.lerp(q,.5)+Vector((.006,0,0)), q], .0062, soga, 16, 2, 7)
    remache(q, .0135, hueso)
for x, (h, c, m) in brazos.items():
    c, m = uso(c), uso(m)
    venda(c.lerp(m,.20), m.lerp(c,.04), .055, .037, venda_, 11, .0125, x)

LUZ = (.52,.88,.20) if pose == 2 else (.49,.19,1)
plato(alto=2.42, centro=1.03, res=(int(1100*esc),int(1040*esc)), cam_z=1.15, dist=5.4)
luz('AREA', (-.9,-2.1,2.0), 112, (1,.84,.64), 1.2)
luz('AREA', (.9,-.5,2.0), 20, LUZ, 1.0, (0,0,1), grupo='f')
luz('AREA', (-1.3,.5,1.5), 24, LUZ, .9, (0,0,1), grupo='f')
luz('POINT', uso(K(0,-.27,.02)), .35, (1,.55,.18), .03, grupo='f')
tomas(f'saqueador{pose}', spp, {'ojos': ojos, 'fuego': [b], 'pie': [(0,0,0)]})
