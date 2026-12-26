"""Desgarrador esqueleto. Casi desnudo, a la carrera y con un hacha en cada mano. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+145)
t = Tropa((.50,.42,.29), (.040,.024,.014), cabeza=1.12, manos=1.26)
E, w = t.E, t.w
E.J['raiz'].location.z -= [.13,.10][i]
E.J['raiz'].location.y += .04
posar(E, {'raiz': (0,0,[26,-22][i]), 'torax': (24,0,[-12,14][i]), 'lum1': (6,0,0), 'lum3': (6,0,0), 'cer0': (12,0,0),
          'craneo': ([-34,-40][i],0,[-6,2][i]), 'mandibula': ([24,18][i],0,0)})
delante, detras = [('left','right'),('right','left')][i]
s = LADO[delante]
t.pisa(delante, s*.16, -.24, s*12)
t.pisa(detras, -s*.17, .24, -s*20, 26)
Rz, Rt = t.giro('raiz'), t.giro('torax')
pe = w('pelvis')
# Un hacha a punto de caer y la otra baja, o los brazos abiertos en un rugido.
alta, baja = [('right','left'),('left','right')][i]
s = LADO[alta]
ejes = {alta: [Vector((s*.46,-.30,.84)), Vector((s*.80,-.28,.52))][i], baja: [Vector((-s*.62,-.55,-.30)), Vector((-s*.86,-.32,-.12))][i]}
puntos = {alta: [Vector((s*.37,-.20,1.56)), Vector((s*.49,-.20,1.27))][i], baja: [Vector((-s*.36,-.34,.90)), Vector((-s*.46,-.27,.93))][i]}
codos = {alta: Vector((s*1,.35,[.1,-.7][i])), baja: Vector((-s*1,.6,-.2))}
for lado in LADO: t.agarra(lado, puntos[lado], ejes[lado], codos[lado], 64)

acero = metal('acero mellado',(.30,.30,.27),(.075,.034,.018),.34,.50)
borde = metal('filo',(.58,.58,.53),(.13,.07,.04),.22,.60)
hierro = metal('hierro',(.14,.13,.12),(.065,.030,.015),.45,.47)
cuero = metal('cuero',(.115,.055,.026),(.032,.016,.010),.60,.45)
madera = metal('astil',(.12,.066,.034),(.036,.020,.012),.72,.46)
cuerda_ = metal('soga',(.24,.18,.105),(.075,.050,.028),.88,.5)
trapo = tela('trapo',(.115,.052,.032),(.034,.016,.011),.95)

def hacha(lado):
    """Astil vendado y hoja de barba, mellada."""
    p, z = puntos[lado], ejes[lado].normalized()
    mira = Vector((0,0,-1)) if lado == alta else Vector((-LADO[lado]*.3,-1,-.6))
    M = T(p)@base(z, z.cross(mira)).to_4x4()
    if (M.to_3x3()@Vector((1,0,0))).dot(mira) < 0: M = M@rot(0,0,180)
    tubo([M@Vector((.004*math.sin(k*2),0,-.17+.115*k)) for k in range(7)], lambda f: .0165-.002*math.sin(f*9), madera, n=50, seg=10, rug=.3, sem=i)
    venda(M@Vector((0,0,-.075)), M@Vector((0,0,.07)), .019, .019, cuero, 8, .011, 1)
    aro(M@T((0,0,-.165)), .024, .012, hierro)
    c = [(-.028,.375),(.03,.385),(.075,.425),(.142,.470),(.158,.420),(.163,.350),(.150,.275),(.118,.205),(.095,.215),(.082,.265),(.060,.305),(.028,.320),(-.028,.325)]
    c = [(x+random.uniform(-.004,.004)*(x>.09), z_+random.uniform(-.004,.004)) for x, z_ in c]
    filo(c, .0115, acero, M, .16)
    # El filo, más claro, con mellas.
    f = curva([Vector((.142,0,.470)),Vector((.158,0,.420)),Vector((.163,0,.350)),Vector((.150,0,.275)),Vector((.118,0,.205))], 15)
    filo([(q.x+.006*(k%3!=1), q.z) for k, q in enumerate(f)]+[(q.x-.026, q.z) for q in f[::-1]], .0045, borde, M@T((0,-.0062,0)), .25)
    filo([(q.x+.006*(k%3!=1), q.z) for k, q in enumerate(f)]+[(q.x-.026, q.z) for q in f[::-1]], .0045, borde, M@T((0,.0062,0)), .25)
    filo([(-.028,.33),(-.028,.37),(-.095,.362),(-.028,.33)][:3], .013, acero, M, .3)
    for z_ in (.318,.385): aro(M@T((0,0,z_)), .0235, .008, hierro)
    remache(M@Vector((0,-.018,.352)), .009, borde)
for lado in LADO: hacha(lado)

# Hombreras de cuero ribeteadas, correas y chapa en el esternón.
for lado, s in LADO.items():
    ho = w('brazo.'+lado)
    for k in range(3 if lado == 'left' else 2):
        d = Rt@Vector((s*(.62+.40*k),-.10,1.0-.40*k))
        q = T(ho+Rt@Vector((s*(.004+.030*k),-.006,.040-.040*k)))@base(d,Vector((0,-1,0))).to_4x4()@Matrix.Diagonal((1,1.22,1,1))
        pieza(q, [(.001,.047),(.034,.044),(.063,.026),(.079,.001),(.083,-.020),(.078,-.020),(.071,.0),(.045,.024)], cuero, 30, .006, k+s)
        aro(q@T((0,0,-.018)), .0845, .0045, hierro, .06)
        for g in range(-2,3): remache(q@Vector((.079*math.sin(g*.55),-.079*math.cos(g*.55),-.004)), .0055, borde)
fuera = lambda p: (p-t.pecho(0,.03,1.24)).normalized()
for s in (-1,1):
    tubo([t.pecho(s*.125,.055,1.40),t.pecho(s*.100,-.085,1.35),t.pecho(s*.015,-.140,1.255),t.pecho(-s*.095,-.125,1.135),t.pecho(-s*.150,-.035,1.06),t.pecho(-s*.12,.09,1.05)],
         .0165, cuero, n=64, seg=8, plano=.28, normal=fuera, rug=.12, sem=s)
m = T(t.pecho(0,-.146,1.262))@Rt.to_4x4()@rot(12,45)
bloque(m, (.066,.020,.066), hierro, .2, .06, i)
remache(m@Vector((0,-.012,0)), .015, borde)

# Soga a la cintura, taparrabos y trofeos.
C = lambda a, z=0, r=1: Vector((pe.x,pe.y,pe.z+.068+z))+Rz@Vector((.150*r*math.cos(a),.118*r*math.sin(a),0))
for k in range(3): cuerda([C(2*math.pi*j/12, .017*k-.018+.006*math.sin(j+k*2)) for j in range(13)], .0125, cuerda_, 60, 2, 26)
cu = t.cuerpos()
for g, (a0, ancho, largo) in enumerate(((-math.pi/2,.100,.43),(math.pi/2,.115,.36),(-math.pi/2+.75,.045,.26))):
    ini = C(a0,-.02,1.05)
    sale = Rz@Vector((math.cos(a0),math.sin(a0),0))
    cinta(lambda v: ini+Vector((0,0,-largo*v))+sale*(.02+.03*v), lambda v: ancho*(1-.15*v), trapo, lambda v: sale, lambda v: 1 if v<.04 else 0, cu, nu=12, nv=60, sem=g+i*3, cuadros=30)
quita(cu)
for a, z in ((-.35,-.15),(-2.75,-.17)):
    p = C(a,-.02,1.08)
    q = p+Vector((0,0,z))
    cadena([p,p.lerp(q,.5)+Vector((.006,0,0)),q], .0062, hierro, .017, .0024)
    c = craneo(t.H)
    m = T(q+Vector((0,0,-.030)))@Rz.to_4x4()@rot(8,0,math.degrees(a)+90)@Matrix.Scale(.40,4)@T(-CC)
    for x in c: pon(x, m)
for lado in LADO:
    venda(w('codo.'+lado).lerp(w('muneca.'+lado),.42), w('codo.'+lado).lerp(w('muneca.'+lado),.93), .030, .027, cuero, 9, .0115, LADO[lado])
venda(w('tobillo.'+delante).lerp(w('rodilla.'+delante),.10), w('tobillo.'+delante).lerp(w('rodilla.'+delante),.50), .034, .039, cuero, 8, .012, 4)

plato(alto=2.3, centro=1.02, res=(int(1000*esc),int(900*esc)))
ALMA = (.16,1,.68)
luz('AREA', (-1,-1.8,1.6), 88, (1,.77,.52), 1)
luz('POINT', t.cara(0,-.18,1.52), 1.5, ALMA, .03, grupo='f')
luz('POINT', t.pecho(0,.0,1.22), 3.2, ALMA, .03, grupo='f')
luz('AREA', (.95,-.8,1.75), 17, ALMA, .8, (0,0,1), grupo='f')
luz('AREA', (-.9,.5,1.2), 13, ALMA, .8, (0,0,1), grupo='f')
tomas(f'desgarrador{i}', spp, {'ojos': t.ojos(), 'fuego': [t.pecho(0,-.06,1.22)], 'pie': [(0,0,0)]})
