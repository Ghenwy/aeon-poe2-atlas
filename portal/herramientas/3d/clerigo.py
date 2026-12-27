"""Clérigo esqueleto. Encorvado, con velo de lino, estola y un incensario encendido. Dos poses."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+52)
t = Tropa((.50,.44,.33), (.036,.024,.015), cabeza=1.12, manos=1.24)
E, w = t.E, t.w
E.J['raiz'].location.z -= .06
posar(E, {'raiz': (0,0,[16,-20][i]), 'torax': ([19,14][i],0,[4,-6][i]), 'lum2': (6,0,0), 'cer0': (13,0,0), 'cer3': (5,0,0),
          'craneo': ([-20,-32][i],0,[-10,14][i]), 'mandibula': ([7,17][i],0,0)})
t.pisa('left', .17, [-.13,.06][i], [18,30][i])
t.pisa('right', -.18, [.09,-.12][i], [-26,-12][i])
pe, nk = w('pelvis'), w('cer2')
Rz, Rt = t.giro('raiz'), t.giro('torax')
puno_d = [Vector((-.37,-.36,1.13)), Vector((-.33,-.33,.98))][i]
puno_i = [Vector((.17,-.33,1.05)), Vector((.36,-.30,1.50))][i]
eje_i = [Vector((-.42,-.05,1)), Vector((.20,-.12,1))][i]
t.agarra('right', puno_d, Vector((.9,-.45,.12)), Vector((-1,.4,-.4)), pulgar_arriba=False)
t.agarra('left', puno_i, eje_i, Vector((1,.45,-.35)), 50)

lino = tela('lino',(.44,.41,.33),(.17,.145,.105),.52)
lino_v = tela('velo',(.50,.47,.39),(.21,.185,.14),.42)
estola = tela('estola',(.17,.035,.030),(.05,.012,.012),.34)
venda_ = metal('venda',(.40,.36,.28),(.15,.12,.085),.86,.5)
bronce = metal('bronce',(.42,.26,.095),(.055,.035,.018),.34,.52)
hierro = metal('hierro',(.13,.13,.12),(.045,.026,.016),.45,.5)
cuero = metal('cuero',(.085,.05,.028),(.026,.015,.01),.62,.42)
brasa = ardiente('ascua',(.03,.10,.07),(.12,1,.55),16,14,.10,.2)

# Vendas de lino cruzadas sobre las costillas. Cada vuelta tiene su inclinación.
for k in range(13):
    t.faja(venda_, 1.385-.026*k, 9*math.sin(k*2.3), k*1.7, .024-.004*(k%3), .01, k)
for k in range(3): t.faja(venda_, 1.27-.03*k, 38, .3, .022, 0, k+20)

cu = t.cuerpos()
cab = t.cara(0,-.02,1.565)
cu += [bola(cab, .101, (.80,1.0,1.12)), bola(w('brazo.left'), .06), bola(w('brazo.right'), .06)]
Rc = t.giro('craneo')
# Velo: ceñido a la frente, cae por detrás de las orejas hasta media espalda.
top = cab.z+.128
cen = (cab.x, cab.y+.01)
def perfil(v):
    k = [(0,.01,.012,top,.01),(.07,.052,.07,top-.010,.0),(.16,.092,.118,top-.055,-.006),(.30,.106,.134,top-.17,.0),(.46,.128,.135,top-.31,.022),(1,.215,.175,top-.74,.07)]
    for p, q in zip(k, k[1:]):
        if v <= q[0]:
            f = (v-p[0])/(q[0]-p[0])
            return tuple(p[n]+(q[n]-p[n])*f for n in (1,2,3,4))
def cubre(p, v):
    f = 1-min(1,max(0,v-.28)/.3)
    q = Vector(p)-Vector((cen[0],cen[1],cab.z))
    return (Rt@q).lerp(Rc@q, f)+cab
manto(perfil, lino_v, nu=120, nv=90, defo=cubre, cuerpos=cu, centro=cen, sem=i+2, rig=.35, cuadros=36,
      abre=lambda v: -4+65*min(1,max(0,v-.10)/.07)+16*min(1,max(0,v-.2)/.3), fijos=lambda u, v: 1 if .10<v<.20 else 0)
# Aro de la frente, con cabujón.
q = T(t.cara(0,-.022,1.603))@Rc.to_4x4()@rot(-7)@Matrix.Diagonal((1,1.24,1,1))
aro(q, .094, .0085, hierro, .1, 48)
remache(q@Vector((0,-.095,0)), .013, bronce)
# Paño de la cintura y estola sobre los hombros.
manto(lambda v: (.150+.10*v,.112+.09*v,pe.z+.075-.40*v,.02*v), lino, nu=90, nv=60, abre=lambda v: 38+16*v, sem=i+9, cuerpos=cu,
      fijos=lambda u, v: 1 if v<.05 else 0, cuadros=34, defo=lambda p, v: Vector((pe.x,pe.y,0))+Rz@Vector(p))
aro(T((pe.x,pe.y,pe.z+.07))@Rz.to_4x4()@Matrix.Diagonal((1,.76,1,1)), .158, .014, cuero, .09, 50)
for lado, s in LADO.items():
    P = [t.pecho(s*.035,.105,1.405), t.pecho(s*.085,.03,1.418), t.pecho(s*.088,-.080,1.365), t.pecho(s*.080,-.158,1.24)]
    baja = P[-1]+Vector((s*.012,-.035,-.70))
    P += [P[-1].lerp(baja,f)+Vector((0,-.012*math.sin(math.pi*f),0)) for f in (.33,.66,1)]
    C = curva(P, 121)
    camino = lambda v, C=C: C[min(120,int(v*120))].lerp(C[min(120,int(v*120)+1)], v*120-int(v*120))
    fuera = lambda v, C=C: ((C[int(v*120)]-t.pecho(0,.02,C[int(v*120)].z*0+1.24))*Vector((1,1,0))+Vector((0,0,max(0,1-v*4)))).normalized()
    cinta(camino, lambda v: .068+.02*max(0,v-.8)*5, estola, fuera, lambda v: 1 if v<.36 else 0, cu, sem=s+i, cuadros=36)
quita(cu)
E.quitar('occipital|parietal')  # asomaban por detrás del velo
# Cuentas del cinto con una pieza de hueso.
c0 = Vector((pe.x,pe.y,pe.z+.065))
sarta = curva([c0+Rz@Vector((.10,-.105,0)), c0+Rz@Vector((.115,-.15,-.13)), c0+Rz@Vector((.085,-.165,-.24)), c0+Rz@Vector((.05,-.14,-.12)), c0+Rz@Vector((.045,-.125,0))], 30)
for k, p in enumerate(sarta): remache(p, .0105 if k%5 else .016, t.hueso if k%5 else bronce)

# Incensario de costillas de bronce con el ascua dentro.
def incensario(c, r):
    pieza(T(c), [(.001,-1.34*r),(.018,-1.30*r),(.024,-1.14*r),(.52*r,-1.02*r),(.93*r,-.72*r),(1.02*r,-.50*r),(1.05*r,-.44*r),(.96*r,-.42*r)], bronce, 32)
    pieza(T(c), [(.96*r,.42*r),(1.05*r,.44*r),(1.0*r,.54*r),(.78*r,.80*r),(.44*r,1.02*r),(.30*r,1.22*r),(.33*r,1.28*r),(.12*r,1.42*r),(.001,1.62*r)], bronce, 32)
    for k in range(8):
        a = 2*math.pi*k/8
        d = Vector((math.cos(a),math.sin(a),0))
        tubo([c+d*r*.98+Vector((0,0,-.46*r)), c+d*r*1.13, c+d*r*.98+Vector((0,0,.46*r))], .0068, bronce, n=12, seg=7)
    remache(c, .80*r, brasa)
    return c+Vector((0,0,1.6*r))
colgado = [Vector((-.02,-.02,-.43)), Vector((-.05,-.07,-.30))][i]
foco = puno_d+colgado
r = .078
arriba = incensario(foco, r)
nudo = puno_d+Vector((0,0,-.035))
for k in range(3):
    a = 2*math.pi*k/3+.5
    p = foco+Vector((r*math.cos(a),r*math.sin(a),.46*r))
    cadena([p, p.lerp(nudo,.45)+Vector((.02*math.cos(a),.02*math.sin(a),-.01)), nudo], .0062, bronce, .0175, .0024)
focos = [foco]
if i:
    # Mano abierta en alto con la luz que cura.
    focos.append(t.abre('left', -14, 10)+Vector((0,-.07,.05)))
else:
    # Reliquia: un fémur vendado con tiras de pergamino lacradas.
    f = malla(t.H, ['right femur'])
    L = eje(f)
    d = eje_i.normalized()
    entre(f, L, puno_i+d*.24, puno_i-d*.17, .98, .6)
    venda(puno_i+d*.15, puno_i-d*.10, .028, .027, venda_, 9, .012, 2)
    for k, (s, g) in enumerate(((.06,-.5),(-.06,.35),(.13,.1))):
        p0 = puno_i+d*s+Vector((.0,-.032,0))
        cam = lambda v, p0=p0, g=g: p0+Vector((.05*g*v,-.012*v,-.23*v))
        cinta(cam, lambda v: .036, lino, lambda v: Vector((.3*g,-1,0)), lambda v: 1 if v<.06 else 0, sem=k, nv=40, cuadros=14)
        remache(p0+Vector((0,-.008,-.006)), .014, metal('lacre',(.28,.02,.018),(.10,.008,.01),.3,.3))

plato(alto=2.15, centro=.93, res=(int(780*esc),int(860*esc)))
ALMA = (.16,1,.62)
luz('AREA', (-1,-1.8,1.6), 60, (1,.82,.58), 1)
for k, p in enumerate(focos): luz('POINT', p+Vector((0,-.03,.02)), [15,11][k], ALMA, .05, grupo='f')
luz('POINT', t.cara(0,-.19,1.52), 1.0, ALMA, .03, grupo='f')
luz('AREA', (.95,-.8,1.75), 26, ALMA, .8, (0,0,1), grupo='f')
tomas(f'clerigo{i}', spp, {'ojos': t.ojos(), 'fuego': focos, 'pie': [(0,0,0)]})
