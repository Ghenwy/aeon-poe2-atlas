"""Centinelas de las guías. El guerrero lleva espada y rodela. El guardia, una bomba."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util2 import *

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
tipo,i,spp,esc = args[0],int(args[1]),int(args[2]),float(args[3])
vaal=tipo=='guardia'
random.seed(i+84)
H,B=base_huesos((.43,.37,.26),(.028,.019,.012))
E=Esqueleto(H)
E.J['craneo'].scale=(1.11,)*3
for L in ('left','right'): E.J['muneca.'+L].scale=(1.22,)*3
posar(E,{'raiz':(0,0,[-17,21][i]),'torax':(12,0,0),'craneo':(-8,-5,[14,-16][i]),
    'cadera.left':(-29,-14,18),'rodilla.left':(26,0,0),'cadera.right':(8,15,-18),
    'rodilla.right':(17,0,0),'tobillo.right':(-24,0,0),
    'brazo.right':(-15,49,-35) if vaal else (-17,19+i*12,-21),
    'codo.right':(-112+i*28,0,0) if vaal else (-38-i*20,0,0),
    'brazo.left':(15,-37,24) if vaal else (-22,-13,10),'codo.left':(-58,0,-12),
    **puno('right',37 if vaal else 65),**puno('left',55)})
def w(n): return E.J[n].matrix_world.translation.copy()
E.J['raiz'].location.z += .074 - min(w('tobillo.left').z,w('tobillo.right').z)
bpy.context.view_layer.update()
R=E.J['raiz'].matrix_world.to_3x3().to_4x4()
def mano(lado):
    return sum((w(f'd{d}1.'+lado) for d in range(1,5)),Vector())*.15 + w('d02.'+lado)*.4
T=Matrix.Translation
bronce=metal('bronce',(.48,.265,.073),(.076,.03,.008),.33,.53)
acero=metal('acero',(.26,.26,.23),(.054,.034,.023),.32,.56)
negro=metal('pavón',(.072,.095,.091),(.023,.011,.009),.39,.55)
cuero=metal('cueros',(.102,.034,.009),(.028,.013,.012),.73,.14)
oro=bronce if vaal else acero
borde=acero if vaal else bronce
def pieza(n,mw,perfil,m,seg=24,plana=False):
    o=rev(n,perfil,m,seg=seg,rug=.002,sem=i)
    if plana: o.data.shade_flat()
    o.matrix_world=mw
    return o
def anillo(mw,r,h,m,seg=28):
    return pieza('borde',mw,[(r*.88,-h),(r,-.77*h),(r,.77*h),(r*.88,h)],m,seg,seg<12)
def escama(a,b,r,m):
    v=b-a
    mw=T(a)@v.to_track_quat('Z','Y').to_matrix().to_4x4()
    pieza('placa',mw,[(r*.75,.0),(r,.036),(.77*r,v.length-.024),(.65*r,v.length)],m,10,True)
    for k in (.04,v.length-.035): anillo(mw@T((0,0,k)),r*(1.06 if k==.04 else .86),.012,oro,10)
pe=w('pelvis')
# Lóriga y faldón de tiras con remaches.
for k in range(3):
    anillo(T(pe)@R@T((0,0,.026*k))@Matrix.Diagonal((1,.78,1,1)),.167,.016,bronce if k==1 else negro)
for k in range(15):
    mw=T(pe)@R@rot(0,0,k*24)@T((0,-.139,.018))@rot(-15)
    largo=.24+.093*math.cos(D(k*24))**4
    pieza('tira',mw@Matrix.Diagonal((1,.175,1,1)),[(.001,-largo),(.049,-largo+.046),(.044,0)],cuero if k%2 else negro,6,True)
    for z in (-.039,-largo+.051): bola(mw@Vector((0,-.008,z)),.009).data.materials.append(oro)
cuello=w('cer2')
for k in range(4 if vaal else 2):
    centro=cuello+R@Vector((0,.026*k,-.044-.052*k))
    anillo(T(centro)@R@Matrix.Diagonal((1,.74,1,1)),.159+.015*k,.035,oro if k%2==0 else negro,10)
for lado,s in [('left',1),('right',-1)]:
    ho=w('brazo.'+lado)
    for k in range(3):
        q=T(ho)@R@T((s*k*.032,0,-k*.041))@rot(0,s*27)
        pieza('hombrera',q,[(.001,.085),(.075,.067),(.115,.023),(.117,-.011),(.098,-.018)],oro if not k%2 else negro,12,True)
        anillo(q,.119,.007,borde)
    escama(w('codo.'+lado),w('muneca.'+lado),.056,negro)
    if vaal:
        escama(ho,w('codo.'+lado),.062,cuero)
        escama(w('cadera.'+lado),w('rodilla.'+lado),.083,negro)
        escama(w('rodilla.'+lado),w('tobillo.'+lado),.074,negro)
        zapato=bola(w('tobillo.'+lado)+R.to_3x3()@Vector((.032*s,-.073,-.031)),.065,(1.12,2.58,.81))
        zapato.rotation_euler=(R@rot(0,0,s*16)).to_euler()
        zapato.data.materials.append(cuero)
# Casco, ojos y cresta.
cara=E.J['craneo'].matrix_world@T(-E.P['craneo'][0])@T((0,-.021,1.545))
ojos=[cara@Vector((x,-.089,0)) for x in (-.031,.031)]
pieza('yelmo',cara@Matrix.Diagonal((1,1.19,1,1)),[(.084,-.014),(.097,.024),(.085,.085),(.047,.122),(.001,.155)],negro,12,True)
anillo(cara@T((0,0,.019))@Matrix.Diagonal((1,1.19,1,1)),.099,.011,oro,12)
for lado in (-1,1):
    pieza('carrillera',cara@T((lado*.072,-.035,.023))@rot(0,lado*11),
          [(.008,-.11),(.036,-.042),(.038,0)],oro,5,True)
pu=mano('right')
if vaal:
    # Máscara escalonada y abanico de hojas de metal.
    for k in range(-5,6):
        mw=cara@rot(0,k*12)@T((0,0,.091))
        pieza('abanico',mw,[(.013,0),(.03,.07),(.021,.158),(.001,.225-.017*abs(k))],bronce if k%2==0 else negro,5,True)
    for k in (-1,1):
        for j in range(3):
            mw=cara@T((k*.083,-.085,.06-j*.06))@rot(90,0,0)
            pieza('dado',mw,[(.043,0),(.043,.024),(.027,.031),(.016,.027),(.014,.038)],bronce,4,True)
    pieza('máscara',cara@T((0,-.069,-.058)),[(.033,-.055),(.062,-.026),(.066,.037),(.036,.045)],bronce,6,True)
    for k in range(5):
        punto=pe.lerp(cuello,.18+.12*k)
        anillo(T(punto)@R@Matrix.Diagonal((1,.89,1,1)),.163+.009*k,.036,negro if k%2 else bronce,12)
    pieza('coraza',T(pe.lerp(cuello,.49))@R@T((0,-.156,0))@rot(90),
          [(.076,0),(.108,.025),(.061,.053),(.022,.089),(.001,.09)],bronce,4,True)
    foco=pu+Vector((0,-.02,.08))
    bomba=ardiente('vaso',(.082,.036,.012),(.58,.14,1),12,12,.044)
    pieza('vaso',T(foco),[(.002,-.107),(.081,-.085),(.115,-.016),(.102,.057),(.057,.092),(.042,.103)],bomba)
    for z,r in [(-.042,.114),(.05,.111),(.106,.06)]: anillo(T(foco)@T((0,0,z)),r,.012,bronce)
    color=(.48,.20,1)
else:
    # Hoja de sección romboidal, gavilán y rodela de hierro con umbo.
    espada=T(pu)@rot(-21,[-15,-10][i],8)
    pieza('empuñadura',espada,[(.001,-.159),(.037,-.126),(.018,-.071),(.016,.127)],cuero)
    pieza('hoja',espada@Matrix.Diagonal((1,.26,1,1)),[(.035,.091),(.058,.164),(.037,.662),(.001,.841)],acero,4,True)
    anillo(espada@T((0,0,.105))@Matrix.Diagonal((1,.31,1,1)),.112,.022,bronce,8)
    escudo=T(mano('left')+Vector((0,-.075,-.036)))@rot(87,-8,[-4,12][i])
    pieza('rodela',escudo,[(.002,-.01),(.294,-.012),(.301,.019),(.251,.043),(.074,.079),(.001,.087)],negro,44)
    for r,z,m in [(.288,.022,acero),(.249,.043,bronce),(.125,.076,acero),(.096,.081,bronce)]:
        anillo(escudo@T((0,0,z)),r,.009,m)
    for k in range(16):
        q=escudo@rot(0,0,k*22.5)
        bola(q@Vector((.21,0,.051)),.012).data.materials.append(bronce)
    pieza('umbo',escudo,[(.107,.077),(.075,.128),(.038,.145),(.001,.159)],acero)
    foco=cara@Vector((0,-.151,.003))
    color=(.22,.84,.66)
plato(alto=2.2,centro=.96,res=(int(680*esc),int(850*esc)))
luz('AREA',(-1,-1.7,1.53),55,(1,.79,.53),1)
luz('POINT',foco,18 if vaal else 1.26,color,.09,grupo='f')
luz('AREA',(.84,-.64,1.58),59,color,.94,grupo='f')
tomas(f'{tipo}{i}',spp,{'ojos':ojos,'fuego':[foco],'pie':[(0,0,0)]})
