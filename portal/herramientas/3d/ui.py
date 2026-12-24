from rutas import TALLER,PORTAL
from util2 import *
import numpy as np
que=sys.argv[1];spp=int(sys.argv[2]);random.seed(4);r=random.uniform
H,B=base_huesos(claro=(.42,.35,.24));C,J=craneo(H);Cc=C.copy();Cc.transform(Matrix.Translation(-CC))
hi=metal('hierro',c=(.13,.125,.12),oxido=(.05,.02,.01),cant=.54,rug=.35);oro=metal('oro',c=(.62,.4,.15),oxido=(.07,.04,.018),rug=.28,cant=.58)
s=sc();w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.026,.028,1)
def cam(an,al):
    cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=(0,-10,0);c.rotation_euler=(D(90),0,0);cd.type='ORTHO';cd.ortho_scale=an;cd.sensor_fit='HORIZONTAL';s.camera=c
    s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.render.image_settings.color_mode='RGBA'
def tubo(lineas,b,m,res=4,cerr=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=b;cu.bevel_resolution=res
    for L in lineas:
        q=cu.splines.new('POLY');q.points.add(len(L)-1);q.use_cyclic_u=cerr
        for p,x in zip(q.points,L): p.co=(*x[:3],1);p.radius=x[3] if len(x)>3 else 1
    o=bpy.data.objects.new('t',cu);s.collection.objects.link(o);cu.materials.append(m);return o
luz('AREA',(-3,-6,6),1300,(1,.86,.66),3,(0,0,0));luz('AREA',(5,-4,2),480,(.45,.85,.9),2,(0,0,0));luz('AREA',(0,-8,-4),130,(.6,.8,.8),4,(0,0,0))
if que=='marco':   # 9 cortes: 3x3 unidades, esquina = 0.8
    cam(3.2,1);s.render.resolution_x=s.render.resolution_y=480
    a=1.42
    for d,b,m in((0,.075,hi),(.13,.03,oro),(-.09,.026,oro)):
        q=a-d;k=.36;tubo([[(-q+k,0,q),(q-k,0,q),(q,0,q-k),(q,0,-q+k),(q-k,0,-q),(-q+k,0,-q),(-q,0,-q+k),(-q,0,q-k)]],b,m,4,True)
    for x in(-1,1):
        for z in(-1,1):
            cx,cz=x*(a-.17),z*(a-.17)
            o=pon(Cc,Matrix.Translation((cx,-.22,cz))@rot(0,x*z*-0+ (0),x*22)@Matrix.Scale(1.95,4))
            for an_ in(-1,0,1):
                th=math.atan2(z,x)+an_*.95;L=.34 if an_ else .0
                if not L: continue
                pts=[(cx+math.cos(th)*L*t,-.08+.05*t,cz+math.sin(th)*L*t,(1-t)**.7+.02) for t in np.linspace(0,1,12)];tubo([pts],.05,B)
elif que=='orbe':
    cam(3.0,1);s.render.resolution_x=s.render.resolution_y=560
    an=lambda R,y=0,m=120:[(R*math.cos(2*math.pi*k/m),y,R*math.sin(2*math.pi*k/m)) for k in range(m)]
    for R,b,m in((1.12,.10,hi),(1.02,.035,oro),(1.24,.03,oro)): tubo([an(R)],b,m,5,True)
    for k in range(9):   # garras de costilla
        th=2*math.pi*k/9+math.pi/2+math.pi/9
        pts=[]
        for t in np.linspace(0,1,18): R=1.3-.52*t;pts.append((R*math.cos(th+.28*t),-.08-.42*math.sin(t*2.2),R*math.sin(th+.28*t),(1-t)**.6+.03))
        tubo([pts],.062,B)
    pon(Cc,Matrix.Translation((0,-.35,-1.2))@Matrix.Scale(2.7,4))
elif que.startswith('nodo'):   # engaste de una pasiva: apagado o encendido
    cam(2.6,1);s.render.resolution_x=s.render.resolution_y=128
    an=lambda R,m=64:[(R*math.cos(2*math.pi*k/m),0,R*math.sin(2*math.pi*k/m)) for k in range(m)]
    tubo([an(1.0)],.17,oro if que=='nodo_on' else hi,6,True);tubo([an(.8)],.05,oro,4,True)
    for k in range(4):
        a=k*math.pi/2+math.pi/4;o=rev('p',[(.001,-.16),(.12,0),(.001,.16)],oro,seg=4);o.location=(1.12*math.cos(a),-.12,1.12*math.sin(a))
    if que=='nodo_on': pm=ardiente('n',base=(.09,.03,.01),fuerza=26,escala=3.2,ancho=.09)
    else: pm=metal('n',c=(.05,.07,.07),oxido=(.02,.026,.026),rug=.3)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.8,location=(0,.35,0));o=bpy.context.object;o.data.materials.append(pm);o.data.shade_smooth()
elif que=='remate':  # adorno separador horizontal
    cam(9,1);s.render.resolution_x,s.render.resolution_y=1300,190
    pon(Cc,Matrix.Translation((0,-.3,.03))@Matrix.Scale(5.6,4))
    for x in(-1,1):
        for k in range(5):
            pts=[(x*(.28+t*(1.5+.35*k)),-.02*k,(.40-.2*k)*math.sin(t*math.pi*.9)*(1+.1*k),(1-t)**.6+.03) for t in np.linspace(0,1,26)];tubo([pts],.055,B)
        tubo([[(x*(.4+4*t),.1,0,1-t*.85) for t in np.linspace(0,1,30)]],.035,oro)
        for k in range(4): o=rev('p',[(.001,-.09),(.06,0),(.001,.09)],oro,seg=4);o.location=(x*(2.3+k*.55),0,0)
elif que in('losa','placa'):
    luces=[o for o in FRIO]
    for o in luces: bpy.data.objects.remove(o)
    luz('AREA',(-5,-3.2,5),900 if que=='losa' else 700,(1,.93,.84),2.5,(0,0,0));luz('AREA',(5,-4,-3),130,(.4,.8,.85),3,(0,0,0))
    cam(6 if que=='losa' else 4,1);s.render.resolution_x,s.render.resolution_y=(1000,640) if que=='losa' else (640,140);s.render.film_transparent=False
    m=bpy.data.materials.new('l');t,l=mat.nodos(m);b=t['Principled BSDF'];N=mat.N;tc=N(t,'ShaderNodeTexCoord')
    n=N(t,'ShaderNodeTexNoise',inp={'Scale':1.3,'Detail':8,'Roughness':.66});l.new(tc.outputs['Object'],n.inputs['Vector']);v=N(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',inp={'Scale':.9});dd=N(t,'ShaderNodeMix',data_type='RGBA',blend_type='LINEAR_LIGHT');dd.inputs[0].default_value=.16;l.new(tc.outputs['Object'],dd.inputs[6]);l.new(n.outputs['Color'],dd.inputs[7]);l.new(dd.outputs[2],v.inputs['Vector'])
    g=mat.rampa(t,(0,(0,0,0)),(.03,(1,1,1)));l.new(v.outputs['Distance'],g.inputs[0])
    if que=='losa': q=mat.rampa(t,(.3,(.016,.022,.022)),(.7,(.075,.085,.08)))
    else: q=mat.rampa(t,(.32,(.16,.085,.03)),(.62,(.75,.5,.22)));b.inputs['Metallic'].default_value=.9;b.inputs['Roughness'].default_value=.42
    l.new(n.outputs['Fac'],q.inputs[0]);l.new(q.outputs[0],b.inputs['Base Color'])
    b1=N(t,'ShaderNodeBump',inp={'Strength':.7 if que=='losa' else 0,'Distance':.05});l.new(g.outputs[0],b1.inputs['Height']);b2=N(t,'ShaderNodeBump',inp={'Strength':.8 if que=='losa' else .45,'Distance':.12});l.new(n.outputs['Fac'],b2.inputs['Height']);l.new(b1.outputs[0],b2.inputs['Normal']);l.new(b2.outputs[0],b.inputs['Normal'])
    objeto('p',[(-9,0,-9),(9,0,-9),(9,0,9),(-9,0,9)],[(0,1,2,3)],m,False)
os.makedirs(TALLER+'/out/u',exist_ok=True);s.render.filepath=TALLER+f'/out/u/{que}.png';bpy.ops.render.render(write_still=True)
