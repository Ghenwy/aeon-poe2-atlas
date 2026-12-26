"""Gorila de cuatro brazos. Dos sostienen el peso y dos se abren para agarrar."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia(-20, i+71)
C = Vector((0,-.50,1.02))
cab = rot(4,0,8).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
# Tronco encorvado: caderas bajas y una espalda enorme.
s.tramo((0,.42,.58), (0,.12,.78), .195, .255)
s.tramo((0,.12,.78), (0,-.14,1.02), .265, .315, r3=(1.18,1,1))
s.bola((0,-.02,1.23), .235, (1.55,1.05,.95))
s.tramo((0,-.12,1.16), C, .240, .150)
# Cabeza: arco de las cejas, morro corto y la boca abierta.
s.bola(K(0,.0,.055), .128, (.92,1.05,1))
s.tramo(K(0,-.055,-.010), K(0,-.150,-.030), .092, .076, 6)
s.tramo(K(-.062,-.105,.062), K(.062,-.105,.062), .040, .040, 7)
s.tramo(K(0,-.030,-.105), K(0,-.140,-.150), .074, .052, 6)
for x in (-1,1): s.bola(K(x*.070,-.075,-.030), .056)
def dedos(m, hacia, abre, largo, r):
    """Cuatro dedos y el pulgar desde la muñeca. Devuelve dónde nacen las uñas."""
    hacia = Vector(hacia).normalized()
    lado = hacia.cross(Vector((0,0,1))).normalized()
    palma = Vector(m)+hacia*.075
    s.tramo(m, palma, .066, .064, 4)
    puntas = []
    for k in range(4):
        a = palma+lado*(k-1.5)*.036
        b = a+hacia*largo*.55+lado*(k-1.5)*abre*.5+Vector((0,0,-.012))
        c = b+hacia*largo*.32+lado*(k-1.5)*abre*.2+Vector((0,-.012,-largo*.42))
        s.tramo(a, b, r, r*.86, 5)
        s.tramo(b, c, r*.86, r*.70, 5)
        puntas.append((c, c+(c-b).normalized()*.045+Vector((0,-.006,-.010))))
    a = Vector(m)+hacia*.030-lado*.058
    b = a+hacia*largo*.38-lado*.052+Vector((0,-.03,-.02))
    s.tramo(a, b, r*1.05, r*.75, 6)
    puntas.append((b, b+(b-a).normalized()*.040))
    return puntas
uñas = []
ramas = []
for x in (-1,1):
    # Brazos de abajo, con los nudillos en el suelo.
    h, c, m, f = (x*.27,-.20,.93), (x*.40,-.20,.55), (x*.335,-.40-.05*x,.185), Vector((x*.325,-.455-.05*x,.060))
    s.tramo(h, c, .150, .108, 9); s.tramo(c, m, .110, .078, 9, .14); s.tramo(m, f, .078, .068, 4)
    for k in range(4): s.tramo(f+Vector(((k-1.5)*.040,.0,.01)), f+Vector(((k-1.5)*.044,-.070,-.022)), .031, .027, 4)
    ramas += [(h,c,.19), (c,m,.17)]
    # Brazos de arriba, abiertos. El derecho, más alto.
    alto = .10 if x < 0 else 0
    h, c, m = (x*.38,-.02,1.23), (x*.82,-.08,1.30+alto*.7), (x*1.04,-.30,.98+alto*2.1)
    s.tramo(h, c, .152, .100, 11); s.tramo(c, m, .104, .066, 10, .20)
    uñas += dedos(m, (x*.16,-.62,-.52+alto*4.6), [.052,.034][x > 0], .150, .026)
    ramas += [(h,c,.19), (c,m,.17)]
    # Patas cortas, dobladas.
    h, r_, t_ = (x*.17,.40,.56), (x*.285,.20,.36), (x*.255,.42,.115)
    s.tramo(h, r_, .155, .108, 8); s.tramo(r_, t_, .102, .064, 8, .12)
    s.tramo(t_, (x*.275,.22,.050), .062, .044, 7)
    for k in range(4): s.tramo((x*.275+(k-1.5)*.030,.24,.045), (x*.285+(k-1.5)*.038,.155,.032), .024, .020, 4)
piel = cuero_vivo('piel', (.115,.100,.096), (.040,.033,.032), .50, 52)
s.piel(piel, .0085, 6, ((.07,.014),(.020,.008)))

adelante = np.array((cab@Vector((0,-1,0)))[:])
def cara(P):
    d = P-np.array(C)
    return suave(d@adelante, .015, .075)*(1-suave(np.linalg.norm(d,axis=1),.22,.28))
def manos(P):
    x, y, z = np.abs(P[:,0]), P[:,1], P[:,2]
    m = np.maximum(cerca(P,(-1.04,-.30,1.19),(-1.13,-.50,1.13),.20), cerca(P,(1.04,-.30,.98),(1.14,-.48,.76),.20))
    return np.maximum(m, 1-suave(z,.075,.17))
def corriente(P, N):
    """Por el lomo hacia atrás, por los brazos hacia la mano."""
    f = np.stack([P[:,0]*.9, np.full(len(P),.75), np.full(len(P),-.65)], 1)
    for a, b, r in ramas:
        w = cerca(P, a, b, r*1.35)[:,None]
        d = np.array((Vector(b)-Vector(a)).normalized()[:])+np.array((0,.12,-.55))
        f = f*(1-w)+d*w
    return f
lomo = lambda P: suave(P[:,2],.95,1.30)*suave(P[:,1],-.42,-.10)
largo = lambda P, N: (.070+.085*lomo(P)+.055*suave(-N[:,2],-.2,.6)*suave(P[:,2],.55,.9))*(1-.45*suave(-N[:,1],.55,.95)*(np.abs(P[:,0])<.22))
gris = pelaje('pelo', (0,(.013,.013,.015)), (.38,(.058,.056,.058)), (.70,(.185,.180,.176)), (1,(.47,.46,.44)))
s.pelo(74000, gris, largo, corriente, lambda P, N: .20+.55*lomo(P)*suave(P[:,1],-.25,.10)+.18*suave(N[:,2],-.2,.9)+.10*ruido(P,5,9),
       vale=lambda P, N: (1-cara(P))*(1-manos(P)), alza=.36, grueso=.80, cae=.42)
# Crin que nace de la frente y se abre sobre los hombros.
s.pelo(16000, gris, lambda P, N: np.full(len(P),.185), lambda P, N: np.stack([P[:,0]*3.4, np.full(len(P),.9), np.full(len(P),.10)],1), lambda P, N: .46+0*P[:,0],
       vale=lambda P, N: cerca(P,K(0,.06,.10)[:],(0,-.06,1.40),.24)*suave(N[:,2],-.1,.5)*(1-cara(P)), alza=.62, grueso=.75, cae=.30, sem=4)

hueso = marfil(claro=(.50,.42,.31), oscuro=(.09,.045,.026))
asta = marfil('asta', (.20,.165,.130), (.035,.024,.018))
uña = metal('uña', (.060,.053,.050), (.026,.018,.015), .40, .5)
for a, b in uñas: s.cono(a, b, .0145, uña, .12)
for x in (-1,1):
    s.cuerno([K(x*.030,-.128,.085), K(x*.078,-.150,.128), K(x*.128,-.140,.190), K(x*.150,-.105,.262)], .0275, asta, anillos=1, rug=.2)
    s.cuerno([K(x*.040,-.188,-.055), K(x*.043,-.205,-.085), K(x*.041,-.200,-.122)], .0125, hueso)
    s.cuerno([K(x*.034,-.178,-.128), K(x*.038,-.200,-.100), K(x*.037,-.200,-.066)], .0120, hueso)
    for k in range(4):
        s.cono(K(x*(.010+.011*k),-.206+.006*k*k*.4,-.060), K(x*(.010+.011*k),-.208+.006*k*k*.4,-.082), .0062, hueso)
        s.cono(K(x*(.008+.010*k),-.188+.004*k,-.124), K(x*(.008+.010*k),-.192+.004*k,-.104), .0058, hueso)
o = bola((0,0,0), 1)
o.matrix_world = s.G@T(K(0,-.150,-.092))@cab.to_4x4()@Matrix.Diagonal((.046,.045,.022,1))
o.data.materials.append(metal('boca', (.115,.018,.014), (.040,.008,.007), .22, .95))
ojos = [s.ojo(K(x*.040,-.142,.030), .0105, (1,.42,.08), 30) for x in (-1,1)]

plato(alto=2.05, centro=.84, res=(int(1440*esc),int(980*esc)), cam_z=1.0, dist=5.5)
VERDE = (.52,.88,.20)
luz('AREA', (-.8,-2.2,2.0), 118, (1,.86,.68), 1.5)
luz('AREA', (.9,-.3,2.1), 26, VERDE, 1.1, (0,0,.8), grupo='f')
luz('AREA', (-1.5,.4,1.4), 24, VERDE, 1.0, (0,0,.8), grupo='f')
luz('POINT', s.G@K(0,-.33,.02), .8, (1,.55,.16), .04, grupo='f')
tomas(f'gorila{i}', spp, {'ojos': ojos, 'fuego': [s.G@K(0,-.142,.030)], 'pie': [(0,0,0)]})
