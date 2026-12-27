import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rutas import TALLER,PORTAL
from rig import *
import mat, json, os
from mathutils import noise
sc=lambda:bpy.context.scene
D=math.radians
def rot(x=0,y=0,z=0): return Matrix.Rotation(D(y),4,'Y')@Matrix.Rotation(D(x),4,'X')@Matrix.Rotation(D(z),4,'Z')
def posar(E,d):
    for n,r in d.items():
        j=E.J[n];j.rotation_mode='QUATERNION';j.rotation_quaternion=rot(*r).to_quaternion()
    bpy.context.view_layer.update()
def puno(L,a=55): return {f'd{d}{k}.{L}':((-a if k else -a*.8) if d else -a*.45,0,(0 if d else (30 if L=='left' else -30)) if k==0 else 0) for d in range(5) for k in range(3) if not(d==0 and k==1)}
def objeto(n,vs,fs,m=None,suave=True):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in vs],[],fs);o=bpy.data.objects.new(n,me);sc().collection.objects.link(o)
    if m: me.materials.append(m)
    if suave: me.shade_smooth()
    return o
def rev(n,perfil,m,seg=32,rug=0,sem=0):
    """sólido de revolución: perfil [(r,z)]"""
    vs=[];fs=[]
    for i,(r,z) in enumerate(perfil):
        for k in range(seg):
            a=2*math.pi*k/seg;p=Vector((r*math.cos(a),r*math.sin(a),z))
            if rug: p+=p.normalized()*rug*noise.fractal(p*9+Vector((sem,0,0)),1,2,4)
            vs.append(p)
    for i in range(len(perfil)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;fs.append((a,b,b+seg,a+seg))
    return objeto(n,vs,fs,m)
def bola(p,r,esc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1,location=p);o=bpy.context.object;o.scale=[r*e for e in esc];return o
def capsula(a,b,r):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=r,depth=d.length+r,location=(a+b)/2);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
# ---------- materiales
def tela(nombre='tela',c=(.045,.036,.03),c2=(.012,.011,.012),rotos=.5):
    """UV.y = 0 arriba, 1 en el bajo: el desgarro crece hacia el bajo"""
    m=bpy.data.materials.new(nombre);t,l=mat.nodos(m);b=t['Principled BSDF'];N=mat.N
    uv=N(t,'ShaderNodeUVMap');sp=N(t,'ShaderNodeSeparateXYZ');l.new(uv.outputs[0],sp.inputs[0]);tc=N(t,'ShaderNodeTexCoord')
    n=N(t,'ShaderNodeTexNoise',inp={'Scale':7,'Detail':8,'Roughness':.65});l.new(tc.outputs['Object'],n.inputs['Vector'])
    st=N(t,'ShaderNodeMapping');st.inputs['Scale'].default_value=(46,3.2,1);l.new(uv.outputs[0],st.inputs[0])
    nh=N(t,'ShaderNodeTexNoise',inp={'Scale':1,'Detail':5,'Roughness':.7});l.new(st.outputs[0],nh.inputs['Vector'])
    wv=N(t,'ShaderNodeMapping');wv.inputs['Scale'].default_value=(420,420,1);l.new(uv.outputs[0],wv.inputs[0])
    ck=N(t,'ShaderNodeTexWave',wave_type='BANDS',bands_direction='DIAGONAL',inp={'Scale':1,'Distortion':2});l.new(wv.outputs[0],ck.inputs['Vector'])
    r=mat.rampa(t,(.3,c2),(.7,c));l.new(n.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.86;b.inputs['Sheen Weight'].default_value=.25;b.inputs['Sheen Roughness'].default_value=.4;b.inputs['Specular IOR Level'].default_value=.25
    bp=N(t,'ShaderNodeBump',inp={'Strength':.35,'Distance':.004});l.new(nh.outputs['Fac'],bp.inputs['Height'])
    b2=N(t,'ShaderNodeBump',inp={'Strength':.25,'Distance':.001});l.new(ck.outputs['Fac'],b2.inputs['Height']);l.new(bp.outputs[0],b2.inputs['Normal']);l.new(b2.outputs[0],b.inputs['Normal'])
    # alfa: ruido en tiras + ruido grueso contra la altura
    s=N(t,'ShaderNodeMath',operation='MULTIPLY_ADD');s.inputs[1].default_value=.62;l.new(nh.outputs['Fac'],s.inputs[0])
    s2=N(t,'ShaderNodeMath',operation='MULTIPLY');s2.inputs[1].default_value=.5;l.new(n.outputs['Fac'],s2.inputs[0]);l.new(s2.outputs[0],s.inputs[2])
    p=N(t,'ShaderNodeMath',operation='POWER');p.inputs[1].default_value=3.2;l.new(sp.outputs[1],p.inputs[0])
    q=N(t,'ShaderNodeMath',operation='MULTIPLY_ADD');q.inputs[1].default_value=rotos;q.inputs[2].default_value=.26;l.new(p.outputs[0],q.inputs[0])
    g=N(t,'ShaderNodeMath',operation='GREATER_THAN');l.new(s.outputs[0],g.inputs[0]);l.new(q.outputs[0],g.inputs[1]);l.new(g.outputs[0],b.inputs['Alpha'])
    return m
def metal(nombre='hierro',c=(.16,.15,.14),oxido=(.09,.028,.01),rug=.42,cant=.5):
    m=bpy.data.materials.new(nombre);t,l=mat.nodos(m);b=t['Principled BSDF'];N=mat.N;tc=N(t,'ShaderNodeTexCoord')
    n=N(t,'ShaderNodeTexNoise',inp={'Scale':16,'Detail':10,'Roughness':.7});l.new(tc.outputs['Object'],n.inputs['Vector'])
    f=mat.rampa(t,(cant-.08,(0,0,0)),(cant+.12,(1,1,1)));l.new(n.outputs['Fac'],f.inputs[0])
    mx=N(t,'ShaderNodeMix',data_type='RGBA');l.new(f.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=(*c,1);mx.inputs[7].default_value=(*oxido,1);l.new(mx.outputs[2],b.inputs['Base Color'])
    iv=N(t,'ShaderNodeMath',operation='SUBTRACT');iv.inputs[0].default_value=1;l.new(f.outputs[0],iv.inputs[1]);l.new(iv.outputs[0],b.inputs['Metallic'])
    ro=N(t,'ShaderNodeMath',operation='MULTIPLY_ADD');ro.inputs[1].default_value=.45;ro.inputs[2].default_value=rug;l.new(f.outputs[0],ro.inputs[0]);l.new(ro.outputs[0],b.inputs['Roughness'])
    bp=N(t,'ShaderNodeBump',inp={'Strength':.5,'Distance':.002});l.new(n.outputs['Fac'],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def ardiente(nombre,base=(.03,.02,.016),luz=(1,.16,.02),fuerza=14,escala=9,ancho=.05,dist=.12):
    """superficie carbonizada con grietas al rojo"""
    m=bpy.data.materials.new(nombre);t,l=mat.nodos(m);b=t['Principled BSDF'];N=mat.N;tc=N(t,'ShaderNodeTexCoord')
    n=N(t,'ShaderNodeTexNoise',inp={'Scale':escala*1.3,'Detail':8,'Roughness':.65});l.new(tc.outputs['Object'],n.inputs['Vector'])
    ds=N(t,'ShaderNodeMix',data_type='RGBA',blend_type='LINEAR_LIGHT');ds.inputs[0].default_value=dist;l.new(tc.outputs['Object'],ds.inputs[6]);l.new(n.outputs['Color'],ds.inputs[7])
    v=N(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',inp={'Scale':escala});l.new(ds.outputs[2],v.inputs['Vector'])
    g=mat.rampa(t,(0,(1,1,1)),(ancho,(.12,)*3),(ancho*2.6,(0,0,0)));l.new(v.outputs['Distance'],g.inputs[0])
    mk=mat.rampa(t,(.42,(0,0,0)),(.6,(1,1,1)));l.new(n.outputs['Fac'],mk.inputs[0])
    mu=N(t,'ShaderNodeMath',operation='MULTIPLY');l.new(g.outputs[0],mu.inputs[0]);l.new(mk.outputs[0],mu.inputs[1])
    e=N(t,'ShaderNodeMath',operation='MULTIPLY');e.inputs[1].default_value=fuerza;l.new(mu.outputs[0],e.inputs[0]);l.new(e.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(*luz,1)
    r=mat.rampa(t,(.3,tuple(x*.4 for x in base)),(.75,base));l.new(n.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75
    bp=N(t,'ShaderNodeBump',inp={'Strength':.9,'Distance':.006});l.new(v.outputs['Distance'],bp.inputs['Height']);b2=N(t,'ShaderNodeBump',inp={'Strength':.6,'Distance':.004});l.new(n.outputs['Fac'],b2.inputs['Height']);l.new(bp.outputs[0],b2.inputs['Normal']);l.new(b2.outputs[0],b.inputs['Normal'])
    m['emite']=1
    return m
# ---------- tela simulada
def manto(perfil,m,nu=90,nv=70,abre=lambda v:.0,frentes=(),fijos=lambda u,v:0,cuerpos=(),cuadros=45,sem=0,rig=.6,centro=(0,0),defo=None):
    """perfil(v)->(rx,ry,z,dy) en v 0..1; abre(v)=semiángulo de la abertura delantera (grados)"""
    vs=[];fs=[];uv=[]
    for j in range(nv+1):
        v=j/nv;rx,ry,z,dy=perfil(v);ab=D(abre(v))
        for i in range(nu+1):
            u=i/nu;a=-math.pi/2+ab+(2*math.pi-2*ab)*u   # empieza delante (−Y)
            f=1+.05*math.sin(a*9+sem)*min(1,v*2)+.05*noise.noise(Vector((a*2,v*3,sem)))
            p=(centro[0]+rx*f*math.cos(a),centro[1]+dy+ry*f*math.sin(a),z);vs.append(defo(p,v) if defo else p);uv.append((u,v))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i;fs.append((a,a+nu+1,a+nu+2,a+1))
    o=objeto('manto',vs,fs,m);ul=o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices: ul.data[li].uv=uv[o.data.loops[li].vertex_index]
    vg=o.vertex_groups.new(name='pin')
    for k,(u,v) in enumerate(uv):
        w=fijos(u,v)
        if w>0: vg.add([k],w,'REPLACE')
    for c in cuerpos:
        md=c.modifiers.new('c','COLLISION');c.collision.thickness_outer=.008;c.collision.cloth_friction=12;c.hide_render=True
    md=o.modifiers.new('t','CLOTH');s=md.settings;s.quality=6;s.mass=.35;s.tension_stiffness=18;s.compression_stiffness=18;s.shear_stiffness=8;s.bending_stiffness=rig;s.air_damping=2;s.vertex_group_mass='pin'
    md.collision_settings.distance_min=.006;md.collision_settings.use_self_collision=False
    e=sc();e.frame_start=1;e.frame_end=cuadros;md.point_cache.frame_end=cuadros
    for f in range(1,cuadros+1): e.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    e.frame_set(1)
    md=o.modifiers.new('g','SOLIDIFY');md.thickness=.004;md=o.modifiers.new('s','SUBSURF');md.levels=md.render_levels=1;me.shade_smooth()
    return o
def quita(l):
    for o in l: bpy.data.objects.remove(o)
# ---------- plató
FRIO=[];FUEGO=[]
def luz(t,loc,e,c,size=1,al=(0,0,1),grupo=None):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=c
    if t=='AREA': d.size=size
    else: d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d);sc().collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(al)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    (FUEGO if grupo=='f' else FRIO).append(o);return o
def plato(alto=1.9,centro=1.0,res=(560,700),dist=5.2,yaw=0,cam_z=1.35):
    s=sc();w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;s['bg']=1
    k=alto/1.9
    luz('AREA',(1.7*k,2.0*k,2.9*k),620*k*k,(.5,.82,.9),1.3*k,(0,0,centro));luz('AREA',(-2.1*k,1.7*k,2.2*k),520*k*k,(.45,.75,.85),1.1*k,(0,0,centro))
    luz('AREA',(-.6*k,-3.2*k,3.4*k),85*k*k,(.6,.8,.85),2.4*k,(0,0,centro))
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);cam.location=(0,-dist*k,cam_z*k);cam.rotation_euler=(Vector((0,0,centro))-cam.location).to_track_quat('-Z','Y').to_euler()
    cd.sensor_fit='VERTICAL';cd.angle=2*math.atan(alto/2/(dist*k));s.camera=cam
    s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.cycles.transparent_max_bounces=12;s.render.film_transparent=True
    s.render.resolution_x,s.render.resolution_y=res;s.render.use_persistent_data=True
    if os.environ.get('GRAFICA'):   # lo pone coleccion.py --grafica
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type=os.environ['GRAFICA'];p.get_devices()
        for d in p.devices: d.use=d.type==p.compute_device_type
        s.cycles.device='GPU'
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.render.image_settings.color_mode='RGBA'
    return cam
def proy(p):
    from bpy_extras.object_utils import world_to_camera_view as w
    q=w(sc(),sc().camera,Vector(p));return [round(q.x,4),round(1-q.y,4)]
def emision(si):
    for m in bpy.data.materials:
        if m.get('emite'):
            b=m.node_tree.nodes['Principled BSDF'];i=b.inputs['Emission Color']
            if 'c0' not in m: m['c0']=list(i.default_value)
            i.default_value=m['c0'] if si else (0,0,0,1)
HOLGURA=1.14
def tapado(p,margen):
    """Si la propia figura se interpone entre la cámara y el punto. El margen deja fuera lo que lo envuelve: el cristal, la llama, la cuenca"""
    o=sc().camera.matrix_world.translation;r=Vector(p)-o
    return sc().ray_cast(bpy.context.evaluated_depsgraph_get(),o,r.normalized(),distance=r.length-margen)[0]
def dos_luces():
    """Las tomas _f y _h de un solo render: cada luz en su grupo, y cada grupo limpio de ruido y revelado aparte. Devuelve las dos salidas"""
    s=sc();vl=s.view_layers[0];s.cycles.use_denoising=False;vl.cycles.denoising_store_passes=True
    for g in ('f','h'): vl.lightgroups.add(name=g)
    s.world.lightgroup='f'
    for o in s.objects:
        emite=o.type=='MESH' and any(m and m.get('emite') for m in o.data.materials)
        o.lightgroup='h' if o in FUEGO or emite else 'f'
    s.use_nodes=True;nt=s.node_tree;nt.nodes.clear();capas=nt.nodes.new('CompositorNodeRLayers');salidas=[]
    for g in ('f','h'):
        limpia=nt.nodes.new('CompositorNodeDenoise');alfa=nt.nodes.new('CompositorNodeSetAlpha');alfa.mode='REPLACE_ALPHA';sale=nt.nodes.new('CompositorNodeOutputFile')
        sale.base_path=TALLER+'/out/v';sale.format.file_format='PNG';sale.format.color_mode='RGBA'
        for a,b in ((capas.outputs['Combined_'+g],limpia.inputs['Image']),(capas.outputs['Denoising Normal'],limpia.inputs['Normal']),(capas.outputs['Denoising Albedo'],limpia.inputs['Albedo']),
                    (limpia.outputs['Image'],alfa.inputs['Image']),(capas.outputs['Alpha'],alfa.inputs['Alpha']),(alfa.outputs['Image'],sale.inputs[0])): nt.links.new(a,b)
        salidas.append(sale)
    return salidas
def vuelta(nombre,n,spp,puntos):
    """La figura por todos lados. Giran la cámara y los focos del plató; las luces que lleva la figura se quedan con ella.
    De lado y de espaldas ocupa más que de frente: la cámara abre un poco, y hoja.py lo descuenta.
    Con cada lado va dónde caen los ojos y el fuego y si se ven, para que en la web sigan brillando"""
    s=sc();c=s.camera.data;c.angle=2*math.atan(math.tan(c.angle/2)*HOLGURA);s.cycles.samples=min(spp,32);s.render.resolution_percentage=56;s.render.resolution_x=int(s.render.resolution_x*1.35);eje=objeto('eje',[],[]);os.makedirs(TALLER+'/out/v',exist_ok=True)
    for o in [s.camera,*[o for o in FRIO+FUEGO if o.data.type=='AREA']]: o.parent=eje
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(.006,.011,.013,1);lados=[]
    for k in range(n):
        eje.rotation_euler.z=2*math.pi*k/n;bpy.context.view_layer.update()
        lados.append({q:[proy(p)+[int(not tapado(p,margen))] for p in puntos[q]] for q,margen in (('ojos',.04),('fuego',.13))})
    json.dump({'holgura':HOLGURA,'lados':lados},open(TALLER+f'/out/v/{nombre}.json','w'))
    if os.environ.get('SOLO_LUCES'): return
    salidas=dos_luces()
    for k in range(int(os.environ.get('LADOS',n))):
        eje.rotation_euler.z=2*math.pi*k/n
        for g,sale in zip('fh',salidas): sale.file_slots[0].path=f'{nombre}-{k:02}_{g}_'
        bpy.ops.render.render()
def tomas(nombre,spp=48,puntos=None,solo=None):
    """dos tomas: _f luz fría, _h solo fuego; en la web se suman y el fuego parpadea"""
    if os.environ.get('VUELTA'): return vuelta(nombre,int(os.environ['VUELTA']),spp,puntos)
    s=sc();s.cycles.samples=spp;bg=s.world.node_tree.nodes['Background'].inputs[0];os.makedirs(TALLER+'/out/s',exist_ok=True)
    for k in ('f','h'):
        if solo and k!=solo: continue
        for o in FRIO: o.hide_render=k=='h'
        for o in FUEGO: o.hide_render=k=='f'
        bg.default_value=(.006,.011,.013,1) if k=='f' else (0,0,0,1);emision(k=='h')
        s.render.filepath=TALLER+f'/out/s/{nombre}_{k}.png';bpy.ops.render.render(write_still=True)
    if puntos: json.dump({k:[proy(p) for p in v] for k,v in puntos.items()},open(TALLER+f'/out/s/{nombre}.json','w'))
