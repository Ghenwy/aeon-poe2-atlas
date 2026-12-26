"""Tirador esqueleto. Embozo verde, casquete con cresta, carcaj y un arco largo. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+203)
t = Tropa((.47,.42,.31), (.034,.024,.015), cabeza=1.11, manos=1.24)
E, w = t.E, t.w
E.J['raiz'].location.z -= [.07,.10][i]
# 0 tensa el arco hacia la derecha de la imagen. 1 avanza agachado con la flecha puesta.
mira = [Vector((.80,-.60,.10)), Vector((-.62,-.72,-.42))][i].normalized()
posar(E, {'raiz': (0,0,[-22,14][i]), 'torax': ([5,20][i],0,[-34,-8][i]), 'lum1': ([0,8][i],0,0), 'cer0': ([2,8][i],0,0),
          'craneo': ([-9,-24][i],0,[62,-30][i]), 'mandibula': (6,0,0)})
t.pisa('left', [.22,.15][i], [-.17,.16][i], [44,24][i], [0,16][i])
t.pisa('right', [-.20,-.18][i], [.12,-.20][i], [-22,-22][i])
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
pe = w('pelvis')
arriba = [Vector((-.10,-.02,1)), Vector((.70,-.10,.70))][i]
arriba = (arriba-mira*mira.dot(arriba)).normalized()
if i == 0:
    cuerda_p = t.cara(-.045,-.115,1.485)
    empu = cuerda_p+mira*.60
else:
    empu = Vector((-.24,-.44,.93))
    cuerda_p = empu-mira*.30
t.agarra('left' if i == 0 else 'right', empu, arriba, [Vector((.3,.3,-1)), Vector((-1,.5,-.2))][i], 60)
tensa, sujeta = ('right','left') if i == 0 else ('left','right')
t.agarra(tensa, cuerda_p, arriba, [Vector((-.85,.75,.10)), Vector((1,.45,-.1))][i], 48)

madera = metal('duela',(.17,.095,.042),(.055,.030,.016),.55,.50)
cuero = metal('cuero verde',(.050,.062,.036),(.017,.018,.012),.60,.46)
correa = metal('correa',(.115,.062,.031),(.034,.018,.011),.62,.45)
hierro = metal('hierro',(.20,.20,.18),(.060,.036,.020),.36,.55)
hilo = metal('hilo',(.42,.38,.30),(.20,.17,.12),.7,.5)
pluma = metal('pluma',(.075,.085,.065),(.022,.022,.018),.85,.5)
embozo_ = tela('embozo',(.066,.082,.052),(.018,.022,.015),.18)
falda = tela('falda',(.060,.066,.044),(.017,.018,.013),1.05)
veneno = ardiente('punta',(.03,.09,.04),(.22,1,.30),12,40,.12,.1)

# Arco largo con las palas curvas y la cuerda en ángulo.
flecha = [.16,.09][i]
def pala(s, f):
    return empu+arriba*s*(.055+.64*f)-mira*(flecha*1.35*f**2.1)+mira*(.075*math.sin(math.pi*f)*(1-f*.4)+.055*max(0,f-.82)/.18)
for s in (-1,1):
    tubo([pala(s,f) for f in (0,.15,.35,.55,.75,.9,1)], lambda f: .0155*(1-f)**.55+.0045, madera, n=60, seg=10, rug=.18, sem=s, plano=.72)
    for f in (.30,.62): aro(T(pala(s,f))@base(pala(s,f+.02)-pala(s,f-.02),mira).to_4x4(), .0165-.006*f, .010, correa, .2, 16)
    tubo([pala(s,.965), cuerda_p.lerp(pala(s,.965),.5), cuerda_p], .0026, hilo, n=16, seg=6)
venda(empu-arriba*.065, empu+arriba*.065, .0195, .0195, correa, 8, .010, 1)
def saeta(p, d, m=None, largo=.72):
    """Flecha con la punta en p+d*largo."""
    d = d.normalized()
    tubo([p, p+d*largo*.5, p+d*largo], .0052, madera, n=12, seg=7)
    M = T(p)@base(d,arriba).to_4x4()
    for k in range(3):
        filo([(.004,.015),(.030,.030),(.031,.095),(.005,.135)], .0014, pluma, M@rot(0,0,120*k+30), .1)
    if m:
        for k in (0,90): filo([(0,largo+.085),(.0175,largo+.018),(.008,largo-.006),(-.008,largo-.006),(-.0175,largo+.018)], .0045, m, M@rot(0,0,k), .5)
    return p+d*(largo+.04)
largo = (empu-cuerda_p).length+.13
foco = saeta(cuerda_p, empu+mira.cross(arriba)*.012-cuerda_p, veneno, largo)

# Carcaj cruzado a la espalda.
a, b = t.pecho(-.13,.175,1.50), t.pecho(.10,.165,1.04)
if i: a, b = t.pecho(.15,.17,1.52), t.pecho(-.09,.17,1.06)
eje_c = (a-b).normalized()
M = T(b)@base(eje_c,Rt@Vector((0,-1,0))).to_4x4()
L = (a-b).length
pieza(M@Matrix.Diagonal((1,.72,1,1)), [(.001,-.012),(.046,-.010),(.052,.01),(.057,L*.45),(.068,L*.92),(.074,L*.97),(.070,L),(.058,L),(.052,L*.9)], cuero, 30, .003)
for z, r in ((.03,.055),(L*.36,.0585),(L*.72,.066),(L*.97,.0765)): aro(M@Matrix.Diagonal((1,.72,1,1))@T((0,0,z)), r, .0085, correa, .08, 30)
for k in range(9):
    q = M@Vector((random.uniform(-.042,.042),random.uniform(-.028,.028),L*.45))
    d = (eje_c+Rt@Vector((random.uniform(-.09,.09),random.uniform(-.05,.05),0))).normalized()
    fin = q+d*random.uniform(.42,.52)
    tubo([q, fin], .005, madera, n=6, seg=6)
    for g in range(3): filo([(.004,.0),(.027,.012),(.028,.085),(.004,.115)], .0014, pluma, T(fin-d*.115)@base(d,arriba).to_4x4()@rot(0,0,120*g+k*25), .1)
fuera = lambda p: (p-t.pecho(0,.03,1.24)).normalized()
s = -1 if i == 0 else 1
tubo([t.pecho(s*.10,.12,1.43),t.pecho(s*.115,-.03,1.42),t.pecho(s*.055,-.145,1.31),t.pecho(-s*.045,-.165,1.18),t.pecho(-s*.145,-.095,1.07),t.pecho(-s*.12,.10,1.03)],
     .015, correa, n=64, seg=8, plano=.28, normal=fuera, rug=.1)

# Embozo, fajas, cinturón y falda corta.
embozo(t, embozo_, i+6, (.074,.205), (1.452,1.285), 2.7)
for k in range(9): t.faja(cuero, 1.33-.031*k, 7*math.sin(k*1.9), k*1.3, .028, .008, k)
cu = t.cuerpos()
for q, (ab, g, lo) in enumerate(((112,.35,.34),(118,3.4,.44))):
    manto(lambda v: (.152+.01*q+.08*v,.114+.01*q+.07*v,pe.z+.085-lo*v,0), falda, nu=56, nv=50, abre=lambda v: ab, sem=i+4*q, cuerpos=cu if q else [],
          fijos=lambda u, v: 1 if v<.05 else 0, cuadros=28, defo=lambda p, v: Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@Vector(p)))
quita(cu)
C = T((pe.x,pe.y,pe.z+.085))@Rz.to_4x4()
aro(C@Matrix.Diagonal((1,.77,1,1)), .166, .019, correa, .08, 56)
bloque(C@T((0,-.132,0)), (.048,.016,.048), hierro, .2, .05)
bloque(C@T((.13,-.085,-.06))@rot(0,0,50), (.085,.045,.085), correa, .3, .06, 4)

# Brazales acampanados y casquete con cresta.
for lado in LADO:
    p, q = w('codo.'+lado), w('muneca.'+lado)
    d = (q-p).normalized()
    M, L = T(p.lerp(q,.16))@base(d,Vector((0,-1,0))).to_4x4(), (q-p).length*.78
    pieza(M, [(.046,0),(.058,-.006),(.061,.004),(.052,L*.3),(.042,L*.7),(.037,L),(.031,L)], cuero, 28, .004, LADO[lado])
    for f, r in ((.24,.0555),(.55,.047),(.86,.0405)): aro(M@T((0,0,L*f)), r, .0065, correa, .12, 26)
Q = T(t.cara(0,-.012,1.602))@Rc.to_4x4()@rot(-6)
pieza(Q@Matrix.Diagonal((1,1.23,1,1)), [(.0925,-.012),(.0965,-.008),(.0955,.022),(.082,.062),(.052,.092),(.020,.106),(.001,.109)], cuero, 40, .002)
aro(Q@Matrix.Diagonal((1,1.23,1,1))@T((0,0,-.002)), .0985, .0095, hierro, .08, 44)
cresta = [Q@Vector((0,.121*math.sin(f),.112*math.cos(f)-.004)) for f in [math.radians(-86+22*k) for k in range(9)]]
tubo(cresta, lambda f: .0125+.005*math.sin(math.pi*f), hierro, n=50, seg=8, plano=1.25, normal=lambda p: (p-Q@Vector((0,0,.0))).normalized(), rug=.1)
for lado in LADO: venda(w('tobillo.'+lado).lerp(w('rodilla.'+lado),.10), w('tobillo.'+lado).lerp(w('rodilla.'+lado),.55), .034, .040, cuero, 9, .012, LADO[lado])

plato(alto=2.6, centro=1.2, res=(int(960*esc),int(1040*esc)))
ALMA = (.18,1,.50)
luz('AREA', (-1,-1.8,1.6), 86, (1,.79,.54), 1)
luz('POINT', foco+Vector((0,-.05,0)), 5, ALMA, .04, grupo='f')
luz('POINT', t.cara(0,-.18,1.52), 1.2, ALMA, .03, grupo='f')
luz('AREA', (.95,-.8,1.75), 13, ALMA, .8, (0,0,1), grupo='f')
luz('AREA', (-.9,.5,1.2), 11, ALMA, .8, (0,0,1), grupo='f')
tomas(f'tirador{i}', spp, {'ojos': t.ojos(), 'fuego': [foco], 'pie': [(0,0,0)]})
