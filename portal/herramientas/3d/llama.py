"""Llama volumétrica en bucle: N fotogramas con el ruido girando en un círculo 4D."""
from rutas import TALLER,PORTAL
from lib import *
n=int(sys.argv[1]);de=int(sys.argv[2]);pas=int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
print('ok')
m=bpy.data.materials.new('fuego');t,l=mat.nodos(m);N=mat.N;t.remove(t['Principled BSDF']);out=t['Material Output']
tc=N(t,'ShaderNodeTexCoord');sep=N(t,'ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sep.inputs[0])
def M(op,a,b=None,c=None,clamp=False):
    q=N(t,'ShaderNodeMath',operation=op,use_clamp=clamp)
    for i,x in enumerate((a,b,c)):
        if x is None: continue
        if isinstance(x,(int,float)): q.inputs[i].default_value=x
        else: l.new(x,q.inputs[i])
    return q.outputs[0]
x,y,z=sep.outputs   # z de 0 a 2
F=bpy.data.node_groups
mp=N(t,'ShaderNodeMapping');l.new(tc.outputs['Object'],mp.inputs[0]);mp.inputs['Scale'].default_value=(1,1,.42)
# bucle: dos ruidos que suben, fundidos entre sí
def ruido(off,esc,det,w):
    m2=N(t,'ShaderNodeMapping');l.new(mp.outputs[0],m2.inputs[0]);m2.name=off;q=N(t,'ShaderNodeTexNoise',noise_dimensions='3D',inp={'Scale':esc,'Detail':det,'Roughness':.55});l.new(m2.outputs[0],q.inputs['Vector']);return q.outputs
A=ruido('A',2.6,4,0);Bq=ruido('B',2.6,4,0)
mx=N(t,'ShaderNodeMix',data_type='RGBA');mx.name='mezcla';l.new(A['Color'],mx.inputs[6]);l.new(Bq['Color'],mx.inputs[7])
s2=N(t,'ShaderNodeSeparateColor');l.new(mx.outputs[2],s2.inputs[0])
h=M('DIVIDE',z,2.0)
dx=M('MULTIPLY',M('SUBTRACT',s2.outputs[0],.5),M('MULTIPLY_ADD',h,2.5,.34));dy=M('MULTIPLY',M('SUBTRACT',s2.outputs[1],.5),M('MULTIPLY_ADD',h,2.5,.34))
X=M('ADD',x,dx);Y=M('ADD',y,dy);r=M('SQRT',M('ADD',M('MULTIPLY',X,X),M('MULTIPLY',Y,Y)))
# radio de la llama por altura
rf=N(t,'ShaderNodeFloatCurve');cu=rf.mapping.curves[0].points
for p in((.06,.27),(.2,.36),(.45,.22),(.75,.09)): cu.new(*p)
cu[0].location=(0,.1);cu[-1].location=(1,0);l.new(h,rf.inputs['Value'])
R=rf.outputs[0]
hz=M('ADD',h,M('MULTIPLY',M('SUBTRACT',s2.outputs[2],.5),.55))
d=M('SUBTRACT',M('MULTIPLY_ADD',M('SUBTRACT',s2.outputs[2],.5),.5,R),r)
dens=M('MULTIPLY',M('MULTIPLY',d,7.,clamp=True),M('MULTIPLY',M('SUBTRACT',1.02,hz),3.,clamp=True),clamp=True)
dens=M('POWER',dens,1.6)
col=mat.rampa(t,(0,(1,.05,.0)),(.4,(1,.13,.01)),(.8,(1,.3,.035)),(1,(1,.5,.12)));l.new(M('MULTIPLY',dens,M('SUBTRACT',1.15,h)),col.inputs[0])
em=N(t,'ShaderNodeEmission');l.new(col.outputs[0],em.inputs[0]);l.new(M('MULTIPLY',dens,3.4),em.inputs[1]);l.new(em.outputs[0],out.inputs['Volume'])
bpy.ops.mesh.primitive_cube_add(size=1);c=bpy.context.object;c.scale=(1.3,1.3,2.05);c.location=(0,0,1);bpy.ops.object.transform_apply(location=True,scale=True);c.data.materials.append(m)
s=sc();w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);cam.location=(0,-8,1);cam.rotation_euler=(D(90),0,0);cd.type='ORTHO';cd.ortho_scale=2.1;s.camera=cam
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=True;s.cycles.volume_step_rate=.6;s.cycles.volume_max_steps=96;s.cycles.max_bounces=0
s.render.resolution_x,s.render.resolution_y=128,208;cd.sensor_fit='VERTICAL';s.view_settings.view_transform='Standard';s.render.use_persistent_data=True
os.makedirs(TALLER+'/out/ll',exist_ok=True)
for f in range(de,n,pas):
    u=f/n
    for nom,o in(('A',0),('B',1)): t[nom].inputs['Location'].default_value=(3.1,1.7,-(u+(1-o))*1.5+4)   # A va una vuelta por delante
    mx.inputs[0].default_value=u
    s.render.filepath=TALLER+f'/out/ll/{f:02d}.png';bpy.ops.render.render(write_still=True)
