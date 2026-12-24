import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rutas import TALLER,PORTAL
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from base import *
o=importar();print(len(o))
mn=[1e9]*3;mx=[-1e9]*3
for x in o.values():
    for c in x.bound_box:
        for k in range(3): mn[k]=min(mn[k],c[k]);mx[k]=max(mx[k],c[k])
print(mn,mx);
for n in('frontal bone','mandible','right femur','left femur','right humerus','sacrum','body of sternum'):
    b=o[n].bound_box;print(n,[round(sum(c[k] for c in b)/8,3) for k in range(3)])
print(sorted(o))
bpy.ops.wm.save_as_mainfile(filepath=TALLER+'/huesos.blend')
