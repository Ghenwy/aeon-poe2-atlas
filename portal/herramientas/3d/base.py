"""Esqueleto anatómico -> piezas por hueso, en metros, pies en z=0, mirando a -Y."""
from rutas import TALLER,PORTAL
import bpy, os, re, sys, math
from mathutils import Vector, Matrix
D=TALLER+'/bp3d/BodyParts3D-main/assets/BodyParts3D_data/'
def partes():
    n={}
    for l in open(D+'parts_list_e.txt',encoding='utf8').read().split('\n')[1:]:
        if '\t' in l:
            i,t=l.split('\t');n[i]=t
    ok={}
    si=re.compile(r'(^| )(bone|femur|tibia|fibula|humerus|radius|ulna|scapula|clavicle|sternum|sacrum|patella|vertebra|rib|tooth|talus|calcaneus|mandible|maxilla|ethmoid|vomer|axis|atlas|coccyx|manubrium)( |$)|phalanx of|process of sternum|costal cartilage|cuneiform|cuboid|navicular|scaphoid|lunate|triquetral|pisiform|trapezi|trapezoid|capitate|hamate',re.I)
    no=re.compile(r'muscle|artery|vein|nerve|ligament|disk|head of|tract|tendon|nucle|cartilage of|gyrus|pubo|cortex',re.I)
    for i,t in n.items():
        if si.search(t) and not no.search(t) and os.path.exists(D+f'stl/{i}.stl'): ok[i]=t
    return ok
def importar():
    objs={}
    for i,t in partes().items():
        bpy.ops.wm.stl_import(filepath=D+f'stl/{i}.stl',global_scale=.001)
        o=bpy.context.object;o.name=t;objs[t]=o
    return objs
