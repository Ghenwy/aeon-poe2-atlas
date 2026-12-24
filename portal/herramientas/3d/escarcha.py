"""Mago de escarcha. Dos poses con báculo, gargantilla y manto de paño."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util2 import *

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
i, spp, escala = int(args[0]), int(args[1]), float(args[2])
random.seed(i+28)
H, hueso = base_huesos((.48,.41,.31),(.036,.024,.016))
E = Esqueleto(H)
E.J['craneo'].scale = (1.13,)*3
for lado in ('left','right'):
    E.J['muneca.'+lado].scale = (1.2,)*3
postura = {
    'raiz': (0,0,[-12,23][i]), 'mandibula': (12+10*i,0,0),
    'craneo': (-12,5-9*i,9-20*i), 'torax': (10,0,0), 'cer0': (8,0,0),
    'cadera.left': (-18,-10,14), 'rodilla.left': (15,0,0), 'cadera.right': (9,12,-16),
    'rodilla.right': (16,0,0), 'tobillo.right': (-21,0,0),
    'brazo.right': ([-17,-36][i],[44,23][i],-30), 'codo.right': ([-96,-70][i],0,0),
    'brazo.left': ([-32,-11][i],[-51,-73][i],55), 'codo.left': ([-68,-104][i],0,0),
    'muneca.left': (-14,0,0), **puno('right',59), **puno('left',14)
}
posar(E,postura)
def w(n): return E.J[n].matrix_world.translation.copy()
E.J['raiz'].location.z += .074 - min(w('tobillo.left').z,w('tobillo.right').z)
bpy.context.view_layer.update()
R = E.J['raiz'].matrix_world.to_3x3()
cabeza = E.J['craneo'].matrix_world
def casco(x,y,z): return cabeza @ (Vector((x,y,z))-E.P['craneo'][0])
def mano(lado):
    return sum((w(f'd{d}1.'+lado) for d in range(1,5)),Vector())*.15 + w('d02.'+lado)*.4

plata = metal('plata vieja',(.42,.50,.61),(.027,.051,.075),.32,.55)
oro = metal('latón',(.53,.32,.115),(.066,.031,.011),.31,.60)
asta = metal('pavón',(.09,.13,.17),(.028,.012,.008))
hielo = ardiente('escarcha',base=(.028,.24,.53),luz=(.026,.31,1),fuerza=6,escala=18,ancho=.025)
def aguja(a,b,radio,m=hielo):
    d = Vector(b)-Vector(a)
    o = rev('punta',[(.0001,0),(radio,.24*d.length),(.67*radio,.68*d.length),(.0001,d.length)],m,seg=6)
    o.data.shade_flat()
    o.location=a
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=d.to_track_quat('Z','Y')
    return o

# Las placas del cuello se solapan sobre el paño. La túnica se fija a la cintura.
pe, cuello = w('pelvis'),w('cer2')
t = tela('añil',(.068,.123,.23),(.006,.011,.029),.71)
colisiones = [bola(pe,.15,(1,.72,.92))]
for lado in ('left','right'):
    colisiones.extend([capsula(w('cadera.'+lado),w('rodilla.'+lado),.059),
                       capsula(w('rodilla.'+lado),w('tobillo.'+lado),.055),
                       capsula(w('brazo.'+lado),w('codo.'+lado),.042)])
def caida(p,v):
    return R@Vector(p) + Vector((pe.x, pe.y, 0))
manto(lambda v:(.165+.17*v,.135+.16*v,pe.z+.083-v*.96,.14*v*v),t,sem=i+11,
      fijos=lambda u,v: 1 if v<.049 else 0,cuerpos=colisiones,abre=lambda v:9+15*v,cuadros=31,defo=caida)
manto(lambda v:(.155+.32*v,.102+.24*v,cuello.z-.015-v*1.29,.29*v),t,sem=26+i,
      fijos=lambda u,v: 1 if v<.075 else 0,cuerpos=colisiones,abre=lambda v:45+54*min(1,v*3),cuadros=32,defo=caida)
quita(colisiones)
def aro(p,radio,alto,m):
    o=rev('ribete',[(radio*.90,-alto),(radio,-alto*.8),(radio,alto*.8),(radio*.90,alto)],m,seg=40,rug=.002)
    o.location=p
    o.scale=(1,.8,1)
    o.rotation_euler=R.to_euler()
for z,r in [(.053,.169),(.013,.161),(.087,.16)]:
    aro(pe+Vector((0,0,z)),r,.022 if z==.053 else .006,plata if z==.053 else oro)
for k in range(3):
    aro(cuello+Vector((0,0,-.036*k)),.128+.025*k,.022,asta if k!=1 else oro)
for k in range(-5,6):
    a=k*.235
    c=cuello+R@Vector((.172*math.sin(a),-.146*math.cos(a),-.07))
    aguja(c,c+R@Vector((.043*math.sin(a),-.038,-.142+.021*abs(k))),.022,plata)
    bola(c,.012).data.materials.append(oro)
for k in range(-3,4):
    c=pe+R@Vector((.036*k,-.142+.005*k*k,.057))
    bola(c,.012).data.materials.append(oro)
    if k%2==0:
        aguja(c,c+R@Vector((0,-.023,-.18+.04*abs(k))),.017,plata)
for lado,sg in [('left',1),('right',-1)]:
    hombro=w('brazo.'+lado)
    for k in range(3):
        q=hombro+R@Vector((sg*.034*k,0,.024-.039*k))
        o=rev('escama',[(.001,.076),(.072,.048),(.098,-.018),(.104,-.032),(.091,-.032)],plata,seg=12,rug=.004)
        o.location=q
        o.rotation_euler.y=sg*.6
        if k<2: aguja(q,q+R@Vector((sg*(.07+k*.055),0,.19-.043*k)),.033)
# Diadema y carámbanos. Se orientan con el propio cráneo.
diadema=rev('diadema',[(.083,-.018),(.086,-.013),(.084,.011),(.079,.014)],oro,rug=.001)
diadema.matrix_world=Matrix.Translation(casco(0,-.018,1.589))@cabeza.to_3x3().to_4x4()
diadema.scale.y*=1.24
for k in range(-3,4):
    a=k*.462
    aguja(casco(.078*math.sin(a),-.018-.098*math.cos(a),1.58),
          casco(.135*math.sin(a),-.018-.09*math.cos(a),1.71-.016*abs(k)),.018,plata if k%2 else hielo)
# El eje atraviesa el puño y apoya en el suelo.
p=mano('right')
eje=Vector(([-.13,.09][i],.055,1))
def palo(z): return p+eje*(z-p.z)
vara=rev('báculo',[(.002,0),(.022,.061),(.013,.13),(.017,1.38),(.023,1.49),(.048,1.52),(.033,1.65)],asta,rug=.002)
vara.location=palo(.005)
vara.rotation_mode='QUATERNION'
vara.rotation_quaternion=eje.to_track_quat('Z','Y')
for z in (.08,.16,.75,1.36,1.41,1.48,1.54,1.58):
    aro(palo(z),.025 if z<1.46 else .051,.009,oro)
for j in range(6):
    a=math.pi*j/3
    aguja(palo(1.47),palo(1.76)+Vector((.107*math.cos(a),.107*math.sin(a),0)),.028,plata)
aguja(palo(1.55),palo(1.94),.064)
q=mano('left')+Vector((0,-.04,.114))
for k in (-1,0,1):
    aguja(q+Vector((.032*k,0,-.071)),q+Vector((.109*k,0,.124-.061*abs(k))),.027)
ojos=[casco(x,-.105,1.545) for x in (-.031,.031)]
plato(alto=2.24,centro=.99-.054*i,res=(int(680*escala),int(850*escala)))
for foco,potencia in [(palo(1.76),35),(q,14),(casco(0,-.21,1.55),.8),((0,-1.6,.59),26)]:
    luz('POINT',foco,potencia,(.067,.36,1),.065,grupo='f')
tomas(f'escarcha{i}',spp,{'ojos':ojos,'fuego':[palo(1.76),q],'pie':[(0,0,0)]})
