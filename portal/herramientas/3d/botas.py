from rutas import TALLER,PORTAL
from util2 import *
spp=int(sys.argv[1]);random.seed(2)
H,B=base_huesos(claro=(.46,.37,.24));hi=metal('hierro',c=(.2,.18,.16),oxido=(.07,.028,.012),cant=.5);cu=tela('cuero',c=(.09,.05,.028),c2=(.02,.012,.008),rotos=0)
import re
for L,x,yaw,y in(('left',.10,38,0),('right',-.09,30,-.10)):
    pie=malla(H,[n for n in H if L in n and re.search('tibia|fibula|talus|calcan|cuneif|cuboid|navic|metatars|toe',n)])
    c=cen(H[f'{L} talus']);M=Matrix.Translation((x,y,0))@Matrix.Rotation(D(-yaw),4,'Z')@Matrix.Translation((-c.x,-c.y,0));pon(pie,M)
    for z,r_,h in((.36,.062,.03),(.27,.055,.018),(.18,.047,.018),(.105,.046,.02)):
        b=rev('aro',[(r_*.92,-h),(r_,-h*.8),(r_*1.04,0),(r_,h*.8),(r_*.92,h)],hi if z in(.36,.105) else cu,seg=40,rug=.003,sem=z);b.location=M@Vector((c.x,c.y,z));b.location.z=z
    for k in range(3):
        a=D(-yaw-90+(-38+38*k));p=M@Vector((c.x,c.y,0));q=rev('pua',[(.013,0),(.009,.022),(.004,.048),(.0005,.07)],hi,seg=9,rug=.001);d=Vector((math.cos(a),math.sin(a),.35));q.rotation_mode='QUATERNION';q.rotation_quaternion=d.to_track_quat('Z','Y');q.location=Vector((p.x,p.y,.36))+d*.055
plato(alto=.56,centro=.2,res=(560,560),cam_z=1.5,dist=6)
for o in FRIO: o.data.energy*=1.5
luz('POINT',(-.35,-.5,.42),14,(1,.62,.32),.12,grupo='f')
s=sc()
for o in FRIO: o.location.z*=1
s.cycles.samples=spp;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.024,.026,1);os.makedirs(TALLER+'/out/u',exist_ok=True);s.render.filepath=TALLER+'/out/u/botas.png';bpy.ops.render.render(write_still=True)
