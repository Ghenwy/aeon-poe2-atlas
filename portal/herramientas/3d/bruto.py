"""Bruto esqueleto. Alto, encapuchado y con un mazo de losa al hombro. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+311)
t = Tropa((.47,.41,.30), (.034,.023,.014), cabeza=1.08, manos=1.3)
E, w = t.E, t.w
E.J['raiz'].location.z -= .05
posar(E, {'raiz': (0,0,[-16,18][i]), 'torax': (13,0,[-6,8][i]), 'cer0': (10,0,0), 'craneo': (-10,0,[14,-14][i]), 'mandibula': (6,0,0)})
t.pisa('left', .20, -.10, 14)
t.pisa('right', -.19, .10, -24)
pe, nk = w('pelvis'), w('cer2')
Rz = t.giro('raiz')
# Al hombro, o arrastrado con la losa casi en el suelo.
a, b = [(Vector((-.33,-.16,1.52)), Vector((.21,-.32,.83))), (Vector((-.39,-.20,.60)), Vector((.21,-.31,1.05)))][i]
t.agarra('right', a.lerp(b,[.2,.42][i]), a-b, [Vector((-1,.1,-.45)),Vector((-1,.7,.1))][i])
t.agarra('left', a.lerp(b,.93), a-b, [Vector((1,.55,.05)),Vector((1,.35,-.5))][i])

hierro = metal('hierro',(.15,.16,.15),(.05,.026,.014),.4,.52)
canto = metal('canto',(.34,.33,.29),(.07,.038,.02),.34,.55)
piedra = metal('piedra',(.115,.12,.112),(.045,.05,.046),.8,.42)
cuero = metal('cuero',(.085,.05,.028),(.026,.015,.01),.62,.42)
madera = metal('madera',(.11,.062,.032),(.034,.019,.011),.7,.46)
pano = tela('paño',(.052,.062,.05),(.013,.016,.013),.55)
capa = tela('capa',(.042,.05,.044),(.011,.014,.012),.5)
malla_ = tela('malla',(.05,.052,.048),(.012,.012,.012),1.15)

# Mazo: una losa con marco de hierro. El mango la cruza de lado a lado.
eje = (a-b).normalized()
M = base(eje, Vector((.35,-1,.2))).to_4x4()
tubo([a+eje*.60, a.lerp(b,.5), b-eje*[.2,.3][i]], .021, madera, rug=.2)
losa = T(a+eje*.36)@M
bloque(losa, (.40,.185,.36), piedra, .12, .10, i)
for y in (-.093,.093):
    for s in (-1,1):
        bloque(losa@T((s*.19,y,0)), (.042,.030,.385), hierro, .2, .05, s)
        bloque(losa@T((0,y,s*.172)), (.42,.030,.042), hierro, .2, .05, s+3)
        for k in (-.1,0,.1): remache(losa@Vector((s*.19,y*1.17,k)), .0105, canto)
        for k in (-.11,0,.11): remache(losa@Vector((k,y*1.17,s*.172)), .0105, canto)
    bloque(losa@T((0,y,0))@rot(0,45), (.16,.028,.16), hierro, .2, .06, 7)
    remache(losa@Vector((0,y*1.12,0)), .03, canto)
for z in (.2,-.2): aro(losa@T((0,0,z)), .034, .024, hierro)
for z in (-.72,-.78,-1.19)[:3-i]: aro(losa@T((0,0,z)), .026, .008, hierro)

# Jubón de cuero ceñido, faldón y capucha con esclavina.
cu = t.cuerpos(brazos=LADO)
cab = t.cara(0,-.02,1.565)
cu.append(bola(cab, .104, (.82,1.02,1.1)))
gira = lambda p, v: Vector((pe.x,pe.y,0))+Rz@Vector(p)
inclina = lambda p, v: gira(p,v)+(w('torax')+(nk-w('torax'))*1.0-Vector((pe.x,pe.y,nk.z)))*max(0,1-v/.5)
alto = nk.z-.045
manto(lambda v: (.112+.075*min(1,v/.16) if v<.2 else .187-.036*min(1,(v-.2)/.3), .10+.05*min(1,v/.2) if v<.2 else .15-.035*min(1,(v-.2)/.3), alto-v*(alto-pe.z-.06), 0),
      pano, nu=110, nv=70, abre=lambda v: 7, cuerpos=cu, sem=i, defo=lambda p, v: gira(p,v)+(nk-Vector((pe.x,pe.y,nk.z)))*(1-v),
      fijos=lambda u, v: 1 if v<.05 or v>.95 else 0, cuadros=26)
for q, (ab, largo) in enumerate(((118,.36),(120,.42))):
    manto(lambda v: (.157+.07*v,.118+.06*v,pe.z+.075-largo*v,0), malla_, nu=46, nv=50, abre=lambda v: ab, sem=i+5+q, cuerpos=[],
          fijos=lambda u, v: 1 if v<.04 else 0, cuadros=26,
          defo=lambda p, v: Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(math.pi*q+.5,3,'Z')@Vector(p)))
top = cab.z+.15
cen = (cab.x*.75+nk.x*.25, cab.y*.6+nk.y*.4)
def perfil(v):
    k = [(0,.008,.012,top+.055,.075),(.05,.055,.085,top+.0,.03),(.13,.108,.155,top-.09,-.018),(.27,.118,.16,top-.225,-.02),(.36,.112,.12,nk.z-.02,.0),
         (.46,.20,.145,nk.z-.07,.01),(.58,.262,.18,nk.z-.14,.02),(1,.285,.215,nk.z-.36,.03)]
    for p, q in zip(k, k[1:]):
        if v <= q[0]:
            f = (v-p[0])/(q[0]-p[0])
            return tuple(p[n]+(q[n]-p[n])*f for n in (1,2,3,4))
Rc = t.giro('craneo')
def cubre(p, v):
    f = max(0, 1-max(0,v-.25)/.11)
    q, c = Vector(p), Vector((nk.x,nk.y,0))
    suelto = Rz@(q-c)+c
    return suelto.lerp(Rc@(q-Vector((cen[0],cen[1],cab.z)))+cab, f)
manto(perfil, capa, nu=120, nv=90, defo=cubre, cuerpos=cu, centro=cen, sem=i+2, rig=.9, cuadros=30,
      abre=lambda v: (1+47*min(1,max(0,v-.05)/.1)) if v<.27 else (48-30*min(1,(v-.27)/.09) if v<.36 else 18-8*min(1,(v-.36)/.3)),
      fijos=lambda u, v: .7 if v<.12 else (1 if abs(v-.36)<.02 else 0))
quita(cu)
E.quitar('occipital|parietal|scapula')  # asomaban por detrás de la tela

# Cinto, correas cruzadas y placas atadas.
C = T((pe.x,pe.y,pe.z+.075))@Rz.to_4x4()
aro(C@Matrix.Diagonal((1,.77,1,1)), .172, .026, cuero, .08, 60)
bloque(C@T((0,-.136,0)), (.075,.02,.07), canto, .2, .05)
for s in (-1,1):
    remache(C@Vector((s*.075,-.125,0)), .009, canto)
    remache(C@Vector((s*.115,-.105,0)), .009, canto)
def ata(x, y, z): return t.pecho(x,y,z)
fuera = lambda p: (p-Vector((nk.x,nk.y+.02,p.z))).normalized()
tubo([ata(.165,.02,1.40),ata(.10,-.115,1.33),ata(-.02,-.158,1.21),ata(-.13,-.12,1.09),ata(-.17,.0,1.04)], .021, cuero, n=60, seg=8, plano=.28, normal=fuera, rug=.1)
bloque(T(ata(.045,-.148,1.275))@Rz.to_4x4()@rot(0,42), (.05,.02,.045), canto, .2, .05)
ho = w('brazo.left')
for k in range(3):
    d = Rz@Vector((.55+.42*k,-.16,1.05-.42*k))
    q = T(ho+Rz@Vector((.012+.034*k,-.012,.052-.048*k)))@base(d,Vector((0,-1,0))).to_4x4()@Matrix.Diagonal((1.08,1.3,1,1))
    pieza(q, [(.001,.058),(.04,.054),(.075,.032),(.094,.002),(.099,-.022),(.093,-.022),(.085,.0),(.05,.03)], cuero if k%2 else hierro, 32, .004, k)
    for g in range(-2,3): remache(q@Vector((.09*math.sin(g*.5),-.09*math.cos(g*.5),-.004)), .0065, canto)
def guarda(p, q, r0, r1, m, trozo=(.12,.88)):
    d = q-p
    z = d.normalized()
    largo = d.length*(trozo[1]-trozo[0])
    mw = T(p+d*trozo[0])@base(z, Rz@Vector((0,-1,0))).to_4x4()
    pieza(mw, [(r0*.9,0),(r0,0),(r0*1.03,.012),(r0*.97,largo*.3),(r1*1.06,largo*.7),(r1*1.02,largo-.012),(r1,largo),(r1*.9,largo)], m, 26, .003)
    for f, r in ((.05,r0*1.05),(.5,(r0+r1)*.54),(.95,r1*1.06)): aro(mw@T((0,0,largo*f)), r, .0085, cuero if m is hierro else hierro)
for lado in LADO: guarda(w('codo.'+lado), w('muneca.'+lado), .052, .043, hierro if lado=='left' else cuero)
guarda(w('cadera.left'), w('rodilla.left'), .082, .064, hierro, (.30,.94))
remache(w('rodilla.left')+Rz@Vector((0,-.045,.01)), .036, hierro)
venda(w('tobillo.right').lerp(w('rodilla.right'),.12), w('tobillo.right').lerp(w('rodilla.right'),.42), .036, .04, cuero, 6, .012, i)
venda(w('tobillo.left').lerp(w('rodilla.left'),.12), w('tobillo.left').lerp(w('rodilla.left'),.34), .036, .039, cuero, 5, .012, i+3)

plato(alto=2.3, centro=1.05, res=(int([760,900][i]*esc),int(900*esc)))
ALMA = (.16,1,.68)
luz('AREA', (-1,-1.8,1.6), 74, (1,.80,.56), 1)
luz('POINT', t.cara(0,-.17,1.50), 1.5, ALMA, .03, grupo='f')
luz('AREA', (.95,-.8,1.75), 34, ALMA, .8, (0,0,1), grupo='f')
luz('AREA', (-.9,.5,1.2), 20, ALMA, .8, (0,0,1), grupo='f')
tomas(f'bruto{i}', spp, {'ojos': t.ojos(), 'fuego': [t.cara(0,-.12,1.5)], 'pie': [(0,0,0)]})
