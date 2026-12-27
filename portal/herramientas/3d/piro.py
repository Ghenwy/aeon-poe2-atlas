from lib import *
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3])
random.seed(i)
H=limpia();B=mat.hueso(claro=(.36,.29,.19),oscuro=(.026,.016,.009))
for h in H.values(): h.data.materials.clear();h.data.materials.append(B);h.hide_render=True;h.hide_viewport=True
E=Esqueleto(H)
for L in('left','right'): E.J['muneca.'+L].scale=(1.16,)*3
E.J['craneo'].scale=(1.06,)*3
base={'mandibula':(14,0,0),'lum0':(5,0,0),'lum1':(5,0,0),'lum2':(6,0,0),'lum3':(6,0,0),'lum4':(5,0,0),'cer1':(5,0,0),'cer3':(5,0,0),'pelvis':(5,0,0),**puno('right',38),**puno('left',50)}
arriba=lambda ab=95,tw=-85,co=-62,fl=-10:{'brazo.right':(fl,ab,tw),'codo.right':(co,0,0),'muneca.right':(-25,0,0)}
def paso(a=1,k=1):
    f,b=('left','right') if a>0 else ('right','left');s1=1 if f=='left' else -1
    return {f'cadera.{f}':(-22*k,-11*s1,14*s1),f'rodilla.{f}':(20*k,0,0),f'tobillo.{f}':(2*k-5,0,0),f'cadera.{b}':(8*k,10*s1,-16*s1),f'rodilla.{b}':(20*k,0,0),f'tobillo.{b}':(-28*k-5+14,0,0)}
P=[
 dict(base,**arriba(),**paso(),**{'raiz':(0,0,-20),'brazo.left':(22,-30,20),'codo.left':(-58,0,0),'craneo':(-25,-8,16)}),
 dict(base,**arriba(118,-60,-38,10),**paso(1,1.2),**{'raiz':(0,0,24),'brazo.left':(-52,-16,0),'codo.left':(-30,0,0),'craneo':(-23,8,-18),'mandibula':(24,0,0)}),
 dict(base,**arriba(72,-95,-88,-14),**paso(-1,.9),**{'raiz':(0,0,8),'brazo.left':(10,-38,30),'codo.left':(-70,0,0),'craneo':(-27,10,-6)}),
 dict(base,**{'brazo.right':(-72,8,-10),'codo.right':(-52,0,0),'muneca.right':(-10,0,0)},**paso(1,1),**{'raiz':(0,0,-34),'brazo.left':(28,-24,0),'codo.left':(-40,0,0),'craneo':(-25,-4,26)}),
 dict(base,**arriba(104,-88,-30,4),**paso(-1,1.1),**{'raiz':(0,0,-6),'brazo.left':(16,-52,40),'codo.left':(-34,0,0),'craneo':(-29,12,8),'mandibula':(26,0,0)}),
 dict(base,**arriba(84,-70,-96,-20),**paso(1,.8),**{'raiz':(0,0,36),'brazo.left':(-20,-26,0),'codo.left':(-76,0,0),'craneo':(-25,-6,-28)}),
][i%6]
posar(E,P)
w=lambda n:E.J[n].matrix_world.translation.copy()
# apoyar el pie más bajo
zm=min((w('tobillo.left')).z,(w('tobillo.right')).z);E.J['raiz'].location.z-=zm-.075;bpy.context.view_layer.update()
T=E.J['torax'].matrix_world;cab=w('craneo')+E.J['craneo'].matrix_world.to_3x3()@Vector((0,-.02,.07))
p0=E.P['torax'][0]
pt=lambda x,y,z:T@(Vector((x,y,z))-p0)
cu=[bola(cab,.098,(.8,1,1.12)),bola(pt(0,.0,1.24),.15,(1,.72,1.25)),bola(w('pelvis'),.14,(1.05,.7,.9))]
for L in('left','right'):
    cu+=[bola(w('brazo.'+L),.05),capsula(w('brazo.'+L),w('codo.'+L),.034),capsula(w('codo.'+L),w('muneca.'+L),.03)]
    cu+=[capsula(w('cadera.'+L),w('rodilla.'+L),.055),capsula(w('rodilla.'+L),w('tobillo.'+L),.05)]
top=cab.z+.125;nk=w('cer2')
def perf(v):
    # capucha -> cuello -> hombros -> caída
    k=[(0,.012,.012,top,0),(.05,.075,.1,top-.012,-.01),(.12,.108,.15,top-.075,-.02),(.24,.112,.15,top-.2,-.012),(.32,.105,.11,nk.z-.02,.01),(.42,.19,.13,nk.z-.075,.02),(.52,.27,.17,nk.z-.14,.03),(1,.31,.24,nk.z-.86,.08)]
    for a,b in zip(k,k[1:]):
        if v<=b[0]: t=(v-a[0])/(b[0]-a[0]);return tuple(a[q]+(b[q]-a[q])*t for q in(1,2,3,4))
ab=lambda v:(1+55*min(1,max(0,v-.035)/.09)) if v<.24 else (56-30*(v-.24)/.08 if v<.32 else 26+62*min(1,(v-.32)/.3))
R=tela(c=(.075,.05,.034),c2=(.016,.011,.01),rotos=.8)
giro=E.J['craneo'].matrix_world.to_3x3().normalized()@E.J['raiz'].matrix_world.to_3x3().normalized().inverted()
Rz=E.J['raiz'].matrix_world.to_3x3().normalized()
def defo(p,v):
    k=max(0,1-max(0,v-.2)/.12) if v<.32 else 0
    q=Vector(p);c0=Vector((nk.x,nk.y,0));base=Rz@(q-c0)+c0
    if k<=0: return base
    e=Vector((cab.x,cab.y,cab.z));g=E.J['craneo'].matrix_world.to_3x3().normalized()@(q-Vector((nk.x*.0+cen0[0],cen0[1],cab.z)))+e
    return base.lerp(g,k)
cen0=(cab.x*.7+nk.x*.3,cab.y*.5+nk.y*.5)
M=manto(perf,R,defo=defo,abre=ab,cuerpos=cu,centro=(cab.x*.7+nk.x*.3,cab.y*.5+nk.y*.5+.0),sem=i,fijos=lambda u,v:.6 if v<.1 else (1 if abs(v-.32)<.015 and (u<.05 or u>.95) else 0))
pe=w('pelvis')
TF=tela('falda',c=(.06,.034,.024),c2=(.012,.008,.007),rotos=1.25)
for q,(ab2,lar) in enumerate(((136,.6),(128,.85))):
    F=manto(lambda v:(.15+.03*v,.115+.05*v,pe.z+.02-lar*v,0),TF,nu=34,nv=60,abre=lambda v:ab2,cuerpos=[] ,centro=(0,0),sem=i+5+q*3,fijos=lambda u,v:1 if v<.03 else 0,cuadros=35,defo=lambda p,v:Vector((pe.x,pe.y,0))+Rz@(Matrix.Rotation(math.pi if q==0 else 0,3,'Z')@Vector(p)))
quita(cu)
# El faldón de atrás cae sin tropezar con los huesos: donde asoman, se ahueca
from mathutils.bvhtree import BVHTree
hs=[BVHTree.FromPolygons([h.matrix_world @ v.co for v in h.data.vertices],[p.vertices for p in h.data.polygons]) for n,h in E.piezas.items() if re.search('femur|hip bone',n)]
for v in F.data.vertices:
    c=Vector((pe.x,pe.y,v.co.z));d=v.co-c;r=d.length;d=d/r
    for b in hs:
        q=b.ray_cast(c+d*.6,-d,.6)[0]
        if q and 0<(q-c).length+.014-r<.07: r=(q-c).length+.014;v.co=c+d*r
# vasija ardiente en la mano
hm=E.J['muneca.right'].matrix_world;mano=sum((w(f'd{d}1.right') for d in range(1,5)),Vector())/4*.6+w('d02.right')*.4
barro=ardiente('barro',base=(.09,.04,.022),fuerza=9,escala=20,ancho=.022)
v=rev('vasija',[(.001,-.062),(.035,-.06),(.06,-.035),(.068,0),(.06,.032),(.04,.05),(.036,.06),(.045,.07),(.038,.07),(.03,.055),(.03,.03)],barro,rug=.004,sem=i);v.location=mano+Vector((0,-.01,.045))
lum=bpy.data.materials.new('ojos')
fuego=v.location+Vector((0,0,.09))
hi=metal()
co=rev('cinto',[(.152,-.02),(.158,-.018),(.158,.018),(.152,.02)],hi,seg=48,rug=.002);co.location=(pe.x,pe.y,pe.z+.035);co.scale=(.98,.77,1);co.rotation_euler=(0,0,Rz.to_euler().z)
for a in(-50,-15,35):
    q=rev('v',[(.001,-.05),(.03,-.047),(.05,-.02),(.052,.005),(.04,.032),(.024,.042),(.028,.055),(.02,.055)],mat.bpy.data.materials['barro'],rug=.003,sem=a);q.scale=(.8,)*3;q.location=Vector((pe.x,pe.y,pe.z-.03))+Rz@Vector((.165*math.sin(D(a)),-.135*math.cos(D(a)),0))
pu=[]
ho=w('brazo.left');dirh=(ho-w('cer0')).normalized()
if i%2==0:
    for k in range(3):
        c=rev('placa',[(.001,.062-.0*k),(.03,.057),(.056,.036),(.07,.006),(.073,-.012),(.069,-.012),(.064,.004),(.05,.03)],hi,rug=.004,sem=k);c.scale=(1.05-.12*k,1.15-.1*k,1);d=(dirh*(.5+.5*k)+Vector((0,-.1,1.15-.5*k))).normalized()
        c.rotation_mode='QUATERNION';c.rotation_quaternion=d.to_track_quat('Z','Y');c.location=ho+dirh*(.0+.035*k)+Vector((0,0,.03-.035*k))
        if k<2:
            q=rev('pua',[(.02,0),(.014,.03),(.007,.075),(.001,.12)],hi,seg=10,rug=.002,sem=k);q.rotation_mode='QUATERNION';q.rotation_quaternion=d.to_track_quat('Z','Y');q.location=c.location+d*.055
plato(alto=2.15,centro=.98,res=(int(600*esc),int(760*esc)))
luz('POINT',fuego+Vector((0,-.02,.08)),110,(1,.36,.09),.05,grupo='f')
luz('POINT',(0,-1.4,.25),34,(1,.32,.1),.5,grupo='f')
oj=[E.J['craneo'].matrix_world@(Vector((x,-.105,1.545))-E.P['craneo'][0]) for x in(-.031,.031)]
tomas(f'piro{i}',spp,{'ojos':oj,'fuego':[fuego],'pie':[(0,0,0)]})
