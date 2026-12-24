"""Una nube de insectos con dos formaciones. Las alas, el cuerpo y las patas son geometría."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
i,spp,esc=int(args[0]),int(args[1]),float(args[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(i+180)
ala=metal('ala',(.52,.46,.294),(.15,.128,.09),.19,.64)
negro=metal('caparazón',(.052,.105,.069),(.008,.015,.013),.25,.5)
ocre=metal('anillos',(.39,.21,.046),(.094,.058,.027),.24,.47)
puntos=[]
alas=[]
def insecto(mw):
    def volumen(p,r,m):
        o=bola((0,0,0),1)
        o.matrix_world=mw@T(p)@Matrix.Diagonal((*r,1))
        o.data.materials.append(m)
        o.data.shade_smooth()
    volumen((0,0,0),(.108,.143,.123),negro)
    volumen((0,-.136,-.023),(.083,.084,.093),negro)
    for k in range(5):
        radio=.096-.009*k
        volumen((0,.112+.061*k,-.026*k),(radio,.082,radio),ocre if k in (1,3) else negro)
    for lado in (-1,1):
        volumen((.056*lado,-.177,-.007),(.046,.045,.059),ocre)
        for j in range(2):
            q=mw@T((.046*lado,.044*j,.068))@rot(0,-lado*(39-17*j),lado*(22+29*j))
            o=bola((0,0,0),1)
            o.matrix_world=q@T((.294*lado,0,0))@Matrix.Diagonal((.303-.067*j,.079,.011,1))
            o.data.materials.append(ala)
            o.data.shade_smooth()
            v=rev('nervio',[(.011,0),(.004,.56-.08*j)],ocre,6)
            v.matrix_world=q@rot(0,90*lado)
            if len(args)>3:
                pivote=mw@T((.046*lado,.044*j,.068))
                for parte in [v,o]:
                    alas.append((parte,pivote,pivote.inverted()@parte.matrix_world,lado,j))
        for j in range(3):
            q=mw@T((0,.053*j-.064,-.048))@rot(0,lado*128,lado*(j-1)*35)
            o=rev('pata',[(.018,0),(.009,.17),(.002,.25)],negro,6)
            for v in o.data.vertices:
                if v.co.z>.18: v.co.x+=lado*.076
            o.matrix_world=q

T=Matrix.Translation
if args[3:]==['vuelo']:
    # Un insecto de primer plano. El ala y su nervio giran juntos desde el tórax.
    insecto(T((0,0,.92))@rot(17,0,-36))
    plato(alto=1.61,centro=.99,res=(160,160),cam_z=1.1)
    luz('AREA',(-1,-1.02,1.63),135,(1,.72,.36),.71)
    luz('AREA',(1.18,-.56,.84),95,(.63,.93,.22),.94)
    for k in range(12):
        for o,pivote,local,lado,par in alas:
            fase=k*math.tau/12-.37*par
            o.matrix_world=pivote@rot(0,lado*(17+38*math.cos(fase)))@local
        tomas('vuelo'+str(k),spp,solo='f')
    sys.exit(0)
for k in range(35):
    t=k/34
    a=t*math.pi*2.35-.4+i*.65
    c=Vector((.47*math.sin(a)+rng.uniform(-.135,.135),rng.uniform(-.24,.25),.38+t*1.1+rng.uniform(-.18,.18)))
    g=rng.uniform(.076,.224)
    if k%9==0: puntos.append(c)
    insecto(T(c)@rot(rng.uniform(-30,56),rng.uniform(-47,51),rng.uniform(-95,95))@Matrix.Scale(g,4))
q=Vector((-.058,-.404,.86))
insecto(T(q)@rot(24,-14,[-45,53][i])@Matrix.Scale(.54,4))
puntos.append(q)
plato(alto=2.12,centro=.97,res=(int(680*esc),int(850*esc)))
luz('AREA',(-1,-1.02,1.63),114,(1,.72,.36),.71)
luz('AREA',(1.18,-.56,.84),94,(.63,.93,.22),.94,grupo='f')
tomas(f'enjambre{i}',spp,{'ojos':[],'fuego':puntos})
