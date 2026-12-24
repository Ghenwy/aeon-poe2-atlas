from rutas import TALLER,PORTAL
from util2 import *
import numpy as np, json
spp=int(sys.argv[1]);W_=int(sys.argv[2]);que=sys.argv[3] if len(sys.argv)>3 else 'fh';random.seed(11);r=random.uniform
H,B=base_huesos(claro=(.3,.25,.18));C,J=craneo(H)
def piedra(n,c=(.1,.105,.1),c2=(.022,.025,.025),esc=.55,mojado=False):
    m=bpy.data.materials.new(n);t,l=mat.nodos(m);b=t['Principled BSDF'];N=mat.N;ge=N(t,'ShaderNodeNewGeometry')
    a=N(t,'ShaderNodeTexNoise',inp={'Scale':esc,'Detail':12,'Roughness':.68});l.new(ge.outputs['Position'],a.inputs['Vector'])
    f=N(t,'ShaderNodeTexNoise',inp={'Scale':esc*11,'Detail':8,'Roughness':.7});l.new(ge.outputs['Position'],f.inputs['Vector'])
    q=mat.rampa(t,(.32,c2),(.68,c));l.new(a.outputs['Fac'],q.inputs[0]);l.new(q.outputs[0],b.inputs['Base Color'])
    bk=N(t,'ShaderNodeTexBrick',inp={'Scale':1.0,'Mortar Size':.022,'Mortar Smooth':.4,'Brick Width':1.25,'Row Height':.62});mp=N(t,'ShaderNodeMapping');sp=N(t,'ShaderNodeSeparateXYZ');cb=N(t,'ShaderNodeCombineXYZ');ad=N(t,'ShaderNodeMath',operation='ADD')
    l.new(ge.outputs['Position'],sp.inputs[0]);l.new(sp.outputs[0],ad.inputs[0]);l.new(sp.outputs[1],ad.inputs[1])
    if mojado: l.new(sp.outputs[0],cb.inputs[0]);l.new(sp.outputs[1],cb.inputs[1])
    else: l.new(ad.outputs[0],cb.inputs[0]);l.new(sp.outputs[2],cb.inputs[1])
    l.new(cb.outputs[0],bk.inputs['Vector'])
    bp=N(t,'ShaderNodeBump',inp={'Strength':.8,'Distance':.06});bp.invert=True;l.new(bk.outputs['Fac'],bp.inputs['Height'])
    b2=N(t,'ShaderNodeBump',inp={'Strength':.75,'Distance':.07});l.new(f.outputs['Fac'],b2.inputs['Height']);l.new(bp.outputs[0],b2.inputs['Normal']);l.new(b2.outputs[0],b.inputs['Normal'])
    if mojado: ro=mat.rampa(t,(.42,(.07,)*3),(.56,(.75,)*3));l.new(a.outputs['Fac'],ro.inputs[0]);l.new(ro.outputs[0],b.inputs['Roughness']);b2.inputs['Strength'].default_value=.35
    else: b.inputs['Roughness'].default_value=.88
    return m
P=piedra('piedra');S=piedra('suelo',c=(.075,.075,.07),c2=(.018,.02,.02),esc=.35,mojado=True);hi=metal()
def inst(me,mw):
    o=bpy.data.objects.new('i',me);sc().collection.objects.link(o);o.matrix_world=mw;return o
def curva(n,lineas,bevel,m,res=1):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=bevel;cu.bevel_resolution=res
    for L in lineas:
        s=cu.splines.new('POLY');s.points.add(len(L)-1)
        for p,q in zip(s.points,L): p.co=(*q,1)
    o=bpy.data.objects.new(n,cu);sc().collection.objects.link(o);cu.materials.append(m);return o
# --- pilares fasciculados
X=9.2;PASO=6.6;HP=6.8
def pilar():
    vs=[];fs=[]
    def cil(cx,cy,pr,seg=14):
        b=len(vs)
        for q,z in pr:
            for k in range(seg): a=2*math.pi*k/seg;vs.append((cx+q*math.cos(a),cy+q*math.sin(a),z))
        for i in range(len(pr)-1):
            for k in range(seg): e=b+i*seg+k;f=b+i*seg+(k+1)%seg;fs.append((e,f,f+seg,e+seg))
    bz=[(1.45,0),(1.45,.5),(1.3,.6),(1.3,1.0),(1.12,1.15),(1.18,1.25),(1.05,1.4),(.78,1.5)]
    cil(0,0,bz+[(.78,HP*.5),(.78,HP-.9),(.9,HP-.75),(.86,HP-.6),(1.15,HP-.1),(1.28,HP),(1.28,HP+.3),(.8,HP+.32),(.8,HP+9)],24)
    for k in range(8):
        a=2*math.pi*k/8+.39;cil(.8*math.cos(a),.8*math.sin(a),[(.19,1.4),(.19,HP*.48),(.25,HP*.485),(.25,HP*.5),(.19,HP*.505),(.19,HP-.8),(.3,HP-.4),(.3,HP-.1)],10)
    me=bpy.data.meshes.new('pilar');me.from_pydata(vs,[],fs);me.materials.append(P);me.shade_smooth();return me
pi_=pilar()
ys=[-2.5+PASO*k for k in range(7)]
for y in ys:
    for s in(-1,1): inst(pi_,Matrix.Translation((s*X,y,0))@Matrix.Rotation(r(0,6),4,'Z'))
def ojiva(a,b,z0,n=18,alt=1.0):
    """arco apuntado de a hasta b en una coordenada"""
    L=b-a;R=L*.95;out=[]
    c1=a+R;am=math.acos((R-L/2)/R)
    for k in range(n+1): t=am*k/n;out.append((c1-R*math.cos(t),z0+R*math.sin(t)*alt))
    return out+[(a+b-x,z) for x,z in reversed(out[:-1])]
# arcadas laterales con muro encima
for s in(-1,1):
    for y0,y1 in zip(ys,ys[1:]):
        ar=ojiva(y0+.75,y1-.75,HP-.1)
        top=24;vs=[];fs=[]
        for y,z in ar: vs+=[(s*X,y,z),(s*X,y,top)]
        for k in range(len(ar)-1): fs.append((2*k,2*k+1,2*k+3,2*k+2))
        n=len(vs);vs+=[(s*X,y0,HP),(s*X,y0,top),(s*X,y1,HP),(s*X,y1,top)];fs+=[(n,n+1,1,0),(2*len(ar)-2,2*len(ar)-1,n+3,n+2)]
        o=objeto('muro',vs,fs,P,False);m=o.modifiers.new('g','SOLIDIFY');m.thickness=1.1;m.offset=0
        for d,b in((0,.24),(.36,.17)): curva('mold',[[(s*(X-.56),y,z+d) for y,z in ar]],b,P,3)
# nervios de bóveda; faltan dos: está en ruinas
for k,y in enumerate(ys):
    ar=[(x,y,z) for x,z in ojiva(-X,X,HP+3.0,26,.95)]
    if k==1: curva('nervio',[ar[:13]],.42,P,3)
    elif k==3: curva('nervio',[ar[31:]],.42,P,3)
    else: curva('nervio',[ar],.42,P,3)
# muro del fondo con el rosetón
YF=ys[-1]+3.2;CZ=9.7;RO=8.4;vs=[];fs=[];n=96
for k in range(n):
    a=2*math.pi*k/n;c,s=math.cos(a),math.sin(a);q=30/max(abs(c),abs(s));vs+=[(RO*c,YF,CZ+RO*s),(q*c,YF,CZ+q*s)]
for k in range(n): a=2*k;b=2*((k+1)%n);fs.append((a,a+1,b+1,b))
o=objeto('fondo',vs,fs,P,False);m=o.modifiers.new('g','SOLIDIFY');m.thickness=1.4;m.offset=1
circ=lambda R,y,m=120:[(R*math.cos(2*math.pi*k/m),y,CZ+R*math.sin(2*math.pi*k/m)) for k in range(m+1)]
for R,b,dy in((RO+.55,.3,-.75),(RO+.1,.24,-.6),(RO-.1,.16,-.2),(RO+1.15,.18,-.72)): curva('aro',[circ(R,YF+dy)],b,P,3)
# tracería = el árbol de pasivas de verdad
A=json.load(open(TALLER+'/arbol.json'));K=(RO-.15)/13300;L=[]
for a in A['a']:
    x1,y1,x2,y2=a[2:6]
    if len(a)>6 and a[6] is not None:
        cx,cy=a[6:8];R=math.hypot(x1-cx,y1-cy);a1=math.atan2(y1-cy,x1-cx);d=math.atan2(y2-cy,x2-cx)-a1
        d=(d+math.pi)%(2*math.pi)-math.pi;m_=max(2,int(abs(d)*6)+1);pts=[(cx+R*math.cos(a1+d*k/m_),cy+R*math.sin(a1+d*k/m_)) for k in range(m_+1)]
    else: pts=[(x1,y1),(x2,y2)]
    L.append([(x*K,YF+.1,CZ-y*K) for x,y in pts])
curva('traza',L,.036,hi,0)
br=bpy.data.materials.new('brasa');t,_=mat.nodos(br);t['Principled BSDF'].inputs['Emission Color'].default_value=(1,.33,.06,1);t['Principled BSDF'].inputs['Emission Strength'].default_value=9;br['emite']=1
import bmesh
for sel,mt,q in((0,hi,1.0),(1,br,1.35)):
    bm=bmesh.new()
    for p in A['p']:
        f=p[4] if len(p)>4 else 0
        if bool(f)!=bool(sel): continue
        bmesh.ops.create_circle(bm,cap_ends=True,segments=8,radius=(34,48,62,96)[p[3]]*1.15*q*K,matrix=Matrix.Translation((p[1]*K,YF-.02,CZ-p[2]*K))@Matrix.Rotation(math.pi/2,4,'X'))
    me=bpy.data.meshes.new('nudos');bm.to_mesh(me);bm.free();me.materials.append(mt);o=bpy.data.objects.new('nudos',me);sc().collection.objects.link(o)
# cielo tras el rosetón
ci=bpy.data.materials.new('cielo');t,l=mat.nodos(ci);t.remove(t['Principled BSDF']);em=mat.N(t,'ShaderNodeEmission');ge=mat.N(t,'ShaderNodeNewGeometry');no=mat.N(t,'ShaderNodeTexNoise',inp={'Scale':.13,'Detail':7,'Roughness':.6,'Distortion':.6});l.new(ge.outputs['Position'],no.inputs['Vector']);q=mat.rampa(t,(.34,(.015,.05,.06)),(.52,(.12,.36,.38)),(.7,(.6,1,.98)));l.new(no.outputs['Fac'],q.inputs[0]);l.new(q.outputs[0],em.inputs[0]);em.inputs[1].default_value=.9;l.new(em.outputs[0],t['Material Output'].inputs[0])
cie=objeto('cielo',[(-30,YF+9,-10),(30,YF+9,-10),(30,YF+9,40),(-30,YF+9,40)],[(0,1,2,3)],ci,False);cie.visible_diffuse=cie.visible_glossy=True
FRIOO=[cie]
# --- suelo con relieve y escombros
nx,ny=150,150;vs=[];fs=[]
def zs(x,y):
    b=noise.fractal(Vector((x*.22,y*.22,3)),1,2,5)*.1
    lad=max(0,(abs(x)-5.2)/4);return b+lad**1.5*(.55+.5*noise.noise(Vector((x*.4,y*.4,1))))-.02
for j in range(ny+1):
    for i_ in range(nx+1): x=-15+30*i_/nx;y=-9+(YF+9)*(j/ny)**1.4;vs.append((x,y,zs(x,y)))
for j in range(ny):
    for i_ in range(nx): a=j*(nx+1)+i_;fs.append((a,a+1,a+nx+2,a+nx+1))
objeto('suelo',vs,fs,S)
rocas=[]
for k in range(6):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
    for v in bm.verts:
        p=v.co.copy();d=1+.45*noise.noise(p*1.1+Vector((k*9,0,0)))+.12*noise.noise(p*4+Vector((k*5,0,0)));v.co=Vector((max(-.72,min(.72,p.x*d)),max(-.66,min(.66,p.y*d)),max(-.5,min(.5,p.z*d))))
    me=bpy.data.meshes.new('roca');bm.to_mesh(me);bm.free();me.materials.append(P);rocas.append(me)
giro=lambda:Euler((r(0,6.3),r(0,6.3),r(0,6.3))).to_matrix().to_4x4()
for k in range(520):
    s=random.choice((-1,1));x=s*(5+abs(random.gauss(0,1))*2.6) if k%5 else r(-6,6);y=-5+r(0,1)**1.3*40;q=(.08+random.expovariate(1)*.2) if abs(x)>5.5 else r(.03,.1);q=min(q,1.1)
    if y<0 and abs(x)<5: q=min(q,.07)
    inst(random.choice(rocas),Matrix.Translation((x,y,zs(x,y)+q*.12))@giro()@Matrix.Scale(q,4))
hs=[malla(H,[n]) for n in('left femur','right humerus','left tibia','right hip bone')]
for m in hs: a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',a);a=a.reshape(-1,3);m.transform(Matrix.Translation(-Vector(((a.max(0)+a.min(0))/2).tolist())))
Cc=C.copy();Cc.transform(Matrix.Translation(-CC))
for cx,cy,n_,ra in((-6.4,1.6,46,1.3),(6.3,1.0,46,1.3),(-7,8,40,1.5),(7,9.5,40,1.5),(-4.6,-2.6,16,.7),(4.9,-2.3,16,.7)):
    for k in range(n_):
        d=abs(random.gauss(0,.5))*ra;an=r(0,6.3);x,y=cx+d*math.cos(an),cy+d*math.sin(an);z=zs(x,y)+max(0,.55*ra-d)*r(.2,.85)+.05
        inst(Cc if k%5<3 else random.choice(hs),Matrix.Translation((x,y,z))@(rot(r(-35,25),r(-40,40),r(-70,70)) if k%5<3 else giro())@Matrix.Scale(1.08,4))
# estandartes rasgados
te=tela('estandarte',c=(.12,.025,.018),c2=(.03,.008,.007),rotos=.8)
for x,y,an_,al in((-5.4,10.7,2.0,7.5),(5.4,10.7,2.0,8.4),(-5.6,23.9,2.2,8),(5.6,23.9,2.2,7)):
    vs=[];fs=[];uv=[];zt=HP+5.2
    for j in range(61):
        for i_ in range(25): u,v=i_/24,j/60;vs.append((x+(u-.5)*an_*(1-.12*v),y+.16*math.sin(u*8+v*3+x)*(.3+v)+.3*v*v,zt-al*v));uv.append((u*.5,v))
    for j in range(60):
        for i_ in range(24): a=j*25+i_;fs.append((a,a+1,a+26,a+25))
    o=objeto('est',vs,fs,te);ul=o.data.uv_layers.new(name='UVMap')
    for lp in o.data.loops: ul.data[lp.index].uv=uv[lp.vertex_index]
    curva('palo',[[(x-an_*.6,y,zt),(x+an_*.6,y,zt)]],.05,hi,2);curva('cad',[[(x-.8,y,zt),(x-.8,y,zt+9)],[(x+.8,y,zt),(x+.8,y,zt+9)]],.025,hi,1)
# cadenas
bpy.ops.mesh.primitive_torus_add(major_radius=.12,minor_radius=.028,major_segments=16,minor_segments=6);es=bpy.context.object;me=es.data;me.transform(Matrix.Rotation(math.pi/2,4,'X')@Matrix.Diagonal((.7,1.25,1,1)));me.materials.append(hi);me.shade_smooth();bpy.data.objects.remove(es)
for x,y,z0 in((-3.4,4.2,6.3),(3.9,7,7.5),(-6.9,4.5,4.4),(7.0,4.0,5.4),(2.2,17.3,9)):
    for k in range(70): inst(me,Matrix.Translation((x,y,z0+k*.23))@Matrix.Rotation(k*math.pi/2+.3,4,'Z'))
# --- cámara: horizonte al 58,5 % de alto, la primera fila de tropa a 7 m
s=sc();plato(alto=4.71,centro=.95,res=(W_,int(W_*.4)));[bpy.data.objects.remove(o) for o in FRIO];FRIO.clear()
cam=s.camera;cam.location=(0,-7,.95);cam.rotation_euler=(math.pi/2,0,0);cd=cam.data;cd.sensor_fit='HORIZONTAL';cd.angle=2*math.atan(4.71*2.5/2/7);cd.shift_y=(.585-.5)*.4;cd.clip_end=200
s.render.film_transparent=False
# niebla
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,17,11));v=bpy.context.object;v.scale=(29,60,27)
ne=bpy.data.materials.new('niebla');t,l=mat.nodos(ne);t.remove(t['Principled BSDF']);vs_=mat.N(t,'ShaderNodeVolumeScatter',inp={'Anisotropy':.45});vs_.inputs['Color'].default_value=(.8,.92,.95,1);ge=mat.N(t,'ShaderNodeTexCoord');vs_.inputs['Density'].default_value=.007;l.new(vs_.outputs[0],t['Material Output'].inputs['Volume']);v.data.materials.append(ne)
def foco(loc,al,e,c,ang,rad):
    d=bpy.data.lights.new('f','SPOT');d.energy=e;d.color=c;d.spot_size=D(ang);d.shadow_soft_size=rad;d.spot_blend=.3;o=bpy.data.objects.new('f',d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(al)-Vector(loc)).to_track_quat('-Z','Y').to_euler();FRIO.append(o)
foco((2,YF+8,CZ+7),(0,4,0),110000,(.5,.85,.92),60,.25)
luz('AREA',(0,8,23),2600,(.35,.6,.68),14,(0,8,0));luz('AREA',(-2,-8,9),900,(.4,.6,.66),8,(0,10,3))
for x,y,z,e in((-3.2,3,1.9,420),(3.0,2.2,1.9,420),(-1,8,2.2,520),(5.6,6.5,1.7,420),(-6,6.5,1.7,420),(1.6,12,2.4,520),(0,1,.5,120)): luz('POINT',(x,y,z),e,(1,.33,.08),.25,grupo='f')
for o in FRIO+FUEGO: o.visible_camera=False
s.cycles.volume_bounces=0;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2;s.cycles.volume_max_steps=64;s.render.image_settings.color_mode='RGB'
s.cycles.use_light_tree=True;s.render.image_settings.file_format='PNG'
import time
os.makedirs(TALLER+'/out/n',exist_ok=True);s.cycles.samples=spp;bg=s.world.node_tree.nodes['Background'].inputs[0]
for k in que:
    for o in FRIO: o.hide_render=k=='h'
    cie.hide_render=k=='h'
    for o in FUEGO: o.hide_render=k=='f'
    bg.default_value=(0,0,0,1);emision(k=='h');t0=time.time()
    s.render.filepath=TALLER+f'/out/n/nave_{W_}_{k}.png';bpy.ops.render.render(write_still=True);print('t',time.time()-t0)
