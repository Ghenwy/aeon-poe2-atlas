"""Objetos de las guías. Facetas y engastes propios, sin texturas externas."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util2 import *

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
pieza, spp, escala = args[0], int(args[1]), float(args[2])
if pieza=='cetro':
    H,B=base_huesos((.54,.41,.235),(.061,.041,.013))
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
oro=metal('oro viejo',(.73,.422,.114),(.141,.077,.022),.27,.63)
hierro=metal('pavón',(.066,.077,.092),(.038,.021,.015),.35,.49)
plata=metal('plata',(.48,.53,.57),(.047,.051,.056),.21,.59)
T=Matrix.Translation
centro=Vector((0,0,.91))
ojos=[]

def arco(a,b,radio,m):
    v=Vector(b)-Vector(a)
    o=rev('nervio',[(.65*radio,0),(radio,.082*v.length),(radio*.76,v.length*.73),(.32*radio,v.length)],m,12)
    o.matrix_world=T(a)@v.to_track_quat('Z','Y').to_matrix().to_4x4()
    return o

def talla(mw,r,m,lados=8):
    perfil=[(.005,-.55),(.78,-.18),(1,0),(.96,.106),(.74,.37),(.53,.44),(.001,.44)]
    o=rev('talla',[(a*r,b*r) for a,b in perfil],m,seg=lados)
    for k,v in enumerate(o.data.vertices):
        if k//lados in (1,4): v.co=Matrix.Rotation(math.pi/lados,3,'Z')@v.co
    o.data.shade_flat()
    o.matrix_world=mw
    return o

def mineral(color):
    m=ardiente('inclusiones',base=color,luz=color,fuerza=3.1,escala=5.1,ancho=.03)
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value=.31
    b.inputs['Coat Weight'].default_value=.57
    b.inputs['Roughness'].default_value=.16
    b.inputs['Metallic'].default_value=.31
    return m

if pieza=='cetro':
    mw=T(centro)@rot(-4,23,-14)@T(-centro)
    vara=rev('vara',[(.001,.085),(.055,.185),(.036,.246),(.035,.57),(.042,.68),
                     (.029,.78),(.025,1.10),(.081,1.21),(.059,1.37),(.001,1.38)],hierro,rug=.003)
    vara.matrix_world=mw
    for z,r in [(.18,.064),(.23,.05),(.58,.051),(.62,.061),(.688,.05),(.97,.04),
                (1.14,.073),(1.2,.116),(1.24,.105),(1.275,.088)]:
        o=rev('nudo',[(.73*r,-.025),(r,-.016),(r,.013),(.69*r,.024)],oro,seg=12,rug=.002)
        o.matrix_world=mw@T((0,0,z))
    for k in range(13):
        an=rev('trenza',[(.031,-.01),(.043,0),(.032,.01)],oro if k%4==0 else hierro,seg=13)
        an.matrix_world=mw@T((0,0,.266+k*.024))@rot(10)
    foco=mw@Vector((0,-.045,1.46))
    cc,j=craneo(H)
    cara=mw@T((0,0,1.452))@rot(-11,0,14)@Matrix.Scale(1.84,4)@T(-CC)
    for m in (cc,j): pon(m,cara)
    ojos=[cara@Vector((x,-.105,1.545)) for x in (-.031,.031)]
    color=(.12,.87,.7)
    for s in (-1,1):
        a,b,c,d=[mw@Vector((s*x,0,z)) for x,z in [(0,1.176),(.199,1.315),(.25,1.54),(.213,1.763)]]
        for x,y,r in [(a,b,.037),(b,c,.028),(c,d,.018)]: arco(x,y,r,oro)
        bola(c,.03).data.materials.append(plata)
        u=mw@Vector((s*.19,0,1.28))
        for k in range(8):
            v=u+Vector((0,0,-.032))
            arco(u,v,.009,oro)
            u=v
        talla(T(u)@rot(90),.037,oro,5)
    luz('POINT',foco,3,color,.07,grupo='f')
elif pieza in ('gema','zafiro'):
    gema=pieza=='gema'
    color=(.012,.73,.60) if gema else (.028,.152,1)
    m=mineral(color)
    mw=T(centro)@rot(78,-7,-13 if gema else 9)
    foco=mw@Vector((0,0,.21))
    if gema:
        # Rombo de cuatro puntas sujeto por dos alas de filigrana.
        talla(mw@Matrix.Diagonal((.83,1.24,1,1)),.557,m,4)
        for lado in (-1,1):
            for arriba in (-1,1):
                u=mw@Vector((0,.083*arriba,.263))
                for k in range(12):
                    t=(k+1)/12
                    v=mw@Vector((lado*.524*math.sin(2.35*t),arriba*(.082+.48*t*t),.263-.236*t))
                    arco(u,v,.041*(1-.63*t),oro)
                    if k==6: bola(v,.058).data.materials.append(oro)
                    u=v
        talla(mw@T((0,0,.27)),.092,oro,4)
    else:
        talla(mw@rot(0,0,22.5),.44,m)
        for radio,material in [(.486,oro),(.555,hierro),(.612,plata)]:
            o=rev('engaste',[(radio-.038,-.049),(radio,.005),(radio-.018,.076),(radio-.054,.069)],material,seg=48,rug=.003)
            o.matrix_world=mw
        for k in range(16):
            ancla=mw@rot(0,0,k*22.5)
            if k%4==0:
                talla(ancla@T((0,.518,.062))@Matrix.Diagonal((.7,1.58,1,1)),.145,oro,4)
                talla(ancla@T((0,.517,.135)),.049,m,4)
            else:
                bola(ancla@Vector((0,.537,.064)),.036).data.materials.append(oro)
    luz('POINT',foco+Vector((-.38,-.22,.13)),6,color,.21,grupo='f')
else:
    raise ValueError(pieza)
plato(alto=1.96,centro=.91,res=(int(680*escala),int(800*escala)),cam_z=1.05)
luz('AREA',(-1,-1.37,2),90,(1,.72,.44),1.04)
luz('AREA',(1.25,-1,.86),45,color,.79,grupo='f')
tomas(pieza,spp,{'ojos':ojos,'fuego':[foco]})
