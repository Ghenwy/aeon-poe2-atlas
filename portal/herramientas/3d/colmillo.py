"""Jabalí colmillo siniestro. Joroba de cerdas, manos de ariete y una boca llena de colmillos. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia([-50,44][i], i+61)
baja = [0,-.15][i]
C = Vector((0,-.56,.80+baja))
cab = rot([6,-12][i],0,[13,-12][i]).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
# Tronco: todo el peso va delante.
s.tramo((0,.50,.64), (0,.16,.70), .165, .20)
s.tramo((0,.16,.70), (0,-.20,.83), .205, .28)
s.bola((0,-.13,1.01), .225, (.88,1.15,1))
s.bola((0,.09,.90), .19, (.86,1.25,1))
s.tramo((0,-.20,.85), C, .265, .185)
# Cabeza en cuña, con la frente hundida entre las cejas y el morro largo.
s.tramo(K(0,.02,.02), K(0,-.17,-.02), .165, .120)
s.tramo(K(0,-.17,-.035), K(0,-.43,-.150), .108, .070, 9)
s.bola(K(0,-.468,-.162), .071, (1.05,.55,1))
s.tramo(K(0,-.05,-.140), K(0,-.37,-.250), .088, .040)
for x in (-1,1):
    s.bola(K(x*.102,-.075,-.045), .082)
    s.tramo(K(x*.058,-.135,.090), K(x*.080,-.225,.045), .046, .032, 5)
    s.tramo(K(x*.055,-.30,-.105), K(x*.060,-.41,-.150), .036, .032, 5)
def pata(hombro, codo, muneca, pie, r):
    s.tramo(hombro, codo, r[0], r[1], 8)
    s.tramo(codo, muneca, r[1]*.96, r[2], 8, .10)
    s.tramo(muneca, pie, r[2], r[2]*1.05, 4)
paso = [1,-1][i]
suelas = []
for x in (-1,1):
    k = x*paso
    d = Vector((x*.245,-.30-.13*k-[0,.06][i],.085))
    pata((x*.19,-.20,.80), (x*.285,-.10-.05*k,.47), (x*.250,-.25-.11*k,.20), d, (.165,.104,.068))
    a = Vector((x*.165,.50-.12*k,.075))
    pata((x*.115,.44,.62), (x*.185,.28-.09*k,.41), (x*.165,.54-.10*k,.235), a, (.135,.074,.040))
    suelas += [(d,1), (a,.74)]
s.tramo((0,.62,.70), (.03,.74,.55), .030, .016, 6)
piel = cuero_vivo('piel', (.235,.180,.150), (.080,.056,.048), .55, 46)
s.piel(piel, .0085, 6, ((.09,.016),(.022,.010)))

adelante = np.array((cab@Vector((0,-1,0)))[:])
def zonas(P):
    x, y, z = P.T
    q = (P-np.array(C))@adelante
    return x, y, z, q
def joroba(P):
    x, y, z, q = zonas(P)
    eje = .80+.26*np.exp(-((y+.10)/.34)**2)
    return suave(z, eje-.17, eje+.02)*(1-suave(y,.46,.62))*(1-suave(q,.02,.13))
cerda = pelaje('cerda', (0,(.018,.011,.008)), (.40,(.080,.040,.018)), (.72,(.235,.125,.050)), (1,(.46,.31,.15)))
def corriente(P, N):
    x, y, z, q = zonas(P)
    return np.stack([x*2.2, np.ones(len(P)), -.10-.85*(1-joroba(P))], 1)
s.pelo(52000, cerda, lambda P, N: .060+.135*joroba(P), corriente, lambda P, N: .30+.45*joroba(P)+.22*suave(N[:,2],0,1),
       vale=lambda P, N: joroba(P), alza=lambda P, N: .52+.30*joroba(P)*suave(N[:,2],.2,.9), grueso=1.15)
# Barba del cuello y pelo ralo por el resto.
def barba(P, N):
    x, y, z, q = zonas(P)
    return suave(-y,.22,.40)*suave(-N[:,2],-.35,.3)*(1-suave(q,.10,.20))*suave(z,.34,.46)*(1-cerca(P,(.25,-.2,.6),(.25,-.3,.1),.17))*(1-cerca(P,(-.25,-.2,.6),(-.25,-.3,.1),.17))
s.pelo(16000, cerda, lambda P, N: .050+.050*barba(P,N), lambda P, N: np.stack([0*P[:,0], .35+0*P[:,0], -1+0*P[:,0]],1), lambda P, N: .22+0*P[:,0], vale=barba, alza=.34, sem=3)
s.pelo(20000, cerda, lambda P, N: np.full(len(P),.017), lambda P, N: np.stack([0*P[:,0], .7+0*P[:,0], -.7+0*P[:,0]],1), lambda P, N: .16+0*P[:,0],
       vale=lambda P, N: .30*(1-suave(zonas(P)[3],.02,.20))*suave(P[:,2],.20,.40), alza=.24, sem=7)

hueso = marfil(claro=(.60,.50,.36), oscuro=(.13,.055,.026))
uña = metal('pezuña', (.055,.048,.044), (.026,.018,.014), .42, .5)
humedo = metal('morro', (.085,.042,.038), (.040,.018,.016), .26, .9)
for p, g in suelas:
    for x in (-1,1):
        o = bola((0,0,0), 1)
        o.matrix_world = s.G@T(p+Vector((x*.036*g,-.052*g,-.050*g)))@rot(0,0,-x*7)@Matrix.Diagonal((.034*g,.078*g,.044*g,1))
        o.data.materials.append(uña)
        o.data.shade_smooth()
        s.cono(p+Vector((x*.050*g,.040*g,-.012*g)), p+Vector((x*.066*g,.068*g,-.062*g)), .015*g, uña)
for x in (-1,1):
    # Dos grandes desde el morro, dos en los carrillos, dos abajo y las esquirlas de los pómulos.
    s.cuerno([K(x*.066,-.385,-.145), K(x*.170,-.470,-.170), K(x*.262,-.590,-.090), K(x*.268,-.665,.080), K(x*.225,-.660,.190)], .037, hueso, anillos=.5)
    s.cuerno([K(x*.110,-.200,-.110), K(x*.200,-.245,-.120), K(x*.255,-.290,-.010), K(x*.232,-.290,.125)], .030, hueso, anillos=.5)
    s.cuerno([K(x*.040,-.355,-.245), K(x*.078,-.420,-.270), K(x*.100,-.450,-.215), K(x*.098,-.448,-.150)], .0185, hueso)
    s.cuerno([K(x*.130,-.110,.010), K(x*.185,-.130,.045), K(x*.205,-.120,.105)], .021, hueso)
    for k in range(4): s.cono(K(x*(.042-.003*k),-.375+.045*k,-.222+.012*k), K(x*(.047-.003*k),-.378+.045*k,-.180+.012*k), .0085, hueso)
    s.cono(K(x*.024,-.500,-.158), K(x*.022,-.470,-.160), .017, uña)
    # Orejas en hoja, rasgadas.
    o = filo([(0,0),(.045,.055),(.052,.120),(.020,.215),(-.018,.150),(-.030,.060)], .010, piel, s.G@T(K(x*.115,.010,.105))@cab.to_4x4()@rot(-18,x*36,x*24), .5)
    o.data.shade_smooth()
ojos = [s.ojo(K(x*.088,-.212,.022), .0165, (1,.085,.02), 34) for x in (-1,1)]
s.bola(K(0,-.50,-.16), 0)
o = bola((0,0,0), 1)
o.matrix_world = s.G@T(K(0,-.497,-.163))@cab.to_4x4()@Matrix.Diagonal((.066,.022,.062,1))
o.data.materials.append(humedo)
o.data.shade_smooth()

visto = [ojos[1], ojos[0]][i]
plato(alto=1.62, centro=.66, res=(int(1180*esc),int(860*esc)), cam_z=.95, dist=5.5)
luz('AREA', (-.7,-2.1,1.7), 88, (1,.84,.64), 1.4)
VIOLETA = (.49,.19,1)
luz('AREA', (.55,-.35,1.85), 40, VIOLETA, 1.0, (0,0,.6), grupo='f')
luz('AREA', (-1.3,.5,1.2), 26, VIOLETA, .9, (0,0,.6), grupo='f')
luz('POINT', visto+Vector((0,-.10,.02)), .9, (1,.12,.03), .03, grupo='f')
tomas(f'colmillo{i}', spp, {'ojos': [visto], 'fuego': [visto]})
