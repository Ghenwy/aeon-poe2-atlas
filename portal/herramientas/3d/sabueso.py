"""Sabueso infernal: mole de pelaje carbonizado, joroba alta, cabeza baja y ascuas entre el pelo.
   python sabueso.py <variante 0-1> <muestras> <escala> [lobo]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if '--' in sys.argv: sys.argv = [__file__] + sys.argv[sys.argv.index('--')+1:]
from util2 import *
import numpy as np, bmesh
from mathutils.bvhtree import BVHTree
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3]);random.seed(i+41);r=random.uniform;rng=np.random.default_rng(i+7)
lobo = sys.argv[4:] == ['lobo']
if lobo:
    bpy.ops.wm.read_factory_settings(use_empty=True)
else:
    H,B=base_huesos()
G=Matrix.Rotation(D([-58,-40][i]),4,'Z');g3=G.to_3x3();pas=[-1,1][i];bz=[0,.05][i]
def V(x,y,z): return G@Vector((x,y,z))
carne=[]   # (centro, radio) en el espacio del animal, mirando a -Y
def tramo(a,b,r0,r1,n=8,giba=0):
    a,b=Vector(a),Vector(b)
    for t in np.linspace(0,1,n): carne.append((a.lerp(b,t),(r0+(r1-r0)*t)*(1+giba*math.sin(math.pi*t))))
tramo((0,.50,.72),(0,.28,.80),.135,.135);tramo((0,.28,.80),(0,.05,.84),.14,.19);tramo((0,.05,.84),(0,-.14,.88),.19,.215);tramo((0,.05,.70),(0,-.20,.68),.16,.185)
C0=Vector((0,-.60,.60+bz));tramo((0,-.16,.86),(0,-.40,.76+bz*.6),.205,.165);tramo((0,-.40,.76+bz*.6),C0,.165,.112)
if lobo:
    # Lomo horizontal, cuello alzado y pecho estrecho.
    carne.clear()
    C0=Vector((0,-.585,1.005+bz))
    tramo((0,.50,.753),(0,.12,.756),.144,.13)
    tramo((0,.15,.726),(0,-.192,.74),.14,.176)
    tramo((0,-.19,.74),(0,-.455,.925),.174,.132)
    tramo((0,-.455,.925),C0,.129,.117)
# cabeza: cráneo ancho, arcos marcados, hocico largo y mandíbula abierta
cabeza = rot([5,12][i],0,[18,12][i]).to_3x3() if lobo else rot(-20+i*8,0,[10,-14][i]).to_3x3()
def K(x,y,z): return C0+cabeza@Vector((x,y,z))
tramo(K(0,.02,.0),K(0,-.09,.0),.105,.085);tramo(K(0,-.10,-.005),K(0,-.27,-.03),.066,.042,9);carne.append((K(0,-.285,-.026),.036))
for s in(-1,1):
    tramo(K(s*.045,-.05,.055),K(s*.052,-.115,.04),.036,.022,5);tramo(K(s*.07,.0,-.045),K(s*.05,-.08,-.075),.05,.032,5);tramo(K(s*.026,-.12,-.022),K(s*.022,-.26,-.045),.03,.022,7)
    tramo(K(s*.04,-.03,-.095),K(s*.02,-.20,-.150),.030,.017,8)
tramo(K(0,-.19,-.150),K(0,-.225,-.150),.022,.018,3)
if lobo:
    for lado in (-1,1):
        tramo(K(.066*lado,.018,.062),K(.109*lado,.041,.218),.056,.009,12)
garras=[]
def pie(e,s,g=1):
    for k in range(4):
        x=(k-1.5)*.036*g;a=e+Vector((x*.7,-.03,.0));b=e+Vector((x*1.25,-.115-.02*(k in(1,2)),-.012));tramo(a,b,.026*g,.019*g,5);garras.append((b+Vector((0,-.008,.004)),b+Vector((x*.25,-.085,-.030))))
for s in(-1,1):
    k=s*pas
    # delante: hombro macizo, antebrazo largo
    e=Vector((s*.19,-.24-.13*k,.045));c=Vector((s*.20,-.04-.05*k,.43));w=Vector((s*.19,-.20-.12*k,.13))
    tramo((s*.13,-.16,.74),c,.125,.062);tramo(c,w,.058,.036,8,.12);tramo(w,e,.036,.042,4);pie(e,s,1.15)
    # detrás: muslo corto, corvejón alto y caña muy fina
    e=Vector((s*.17,.56-.17*k,.04));kn=Vector((s*.18,.30-.10*k,.45));hk=Vector((s*.17,.68-.13*k,.30))
    tramo((s*.10,.46,.70),kn,.125,.06);tramo(kn,hk,.054,.026,8,.18);tramo(hk,e,.027,.030,7);pie(e,s,1.0)
cola=[Vector(p) for p in((0,.60,.74),(0,.74,.70),(.03,.88,.62),(.07,1.00,.60),(.09,1.10,.67))]
if lobo:
    cola=[Vector(p) for p in ((0,.54,.79),(0,.73,.695),(.01,.89,.53),(.02,1.02,.37),(.015,1.16,.33+.17*i))]
for a,b,q in zip(cola,cola[1:],(.068,.078,.073,.055) if lobo else (.045,.034,.025,.018)): tramo(a,b,q,q*.75,5)
bm=bmesh.new()
for p,q in carne: bmesh.ops.create_icosphere(bm,subdivisions=2,radius=float(q),matrix=Matrix.Translation(p))
me=bpy.data.meshes.new('carne');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('carne',me);sc().collection.objects.link(o)
me.materials.append(ardiente('piel',base=(.030,.024,.024),luz=(1,.11,.012),fuerza=2.6,escala=15,ancho=.016,dist=.05))
md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=.007;md.use_smooth_shade=True
if lobo: me.materials[0]=metal('subpelo',(.11,.096,.083),(.034,.033,.031),.9,.12)
md=o.modifiers.new('s','SMOOTH');md.iterations=7;md.factor=.6
for nom,sz,st in(('a',.06,.018),('b',.016,.008)):
    tx=bpy.data.textures.new(nom,'CLOUDS');tx.noise_scale=sz;md=o.modifiers.new(nom,'DISPLACE');md.texture=tx;md.strength=st;md.mid_level=.5
bpy.context.view_layer.update();ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m2=bpy.data.meshes.new_from_object(ev);o.modifiers.clear();o.data=m2;m2.shade_smooth();o.matrix_world=G
# ---------- pelaje: mechones sembrados por la superficie
nv=len(m2.vertices);co=np.empty(nv*3,'f');m2.vertices.foreach_get('co',co);co=co.reshape(-1,3);m2.calc_loop_triangles();T=np.empty(len(m2.loop_triangles)*3,'i');m2.loop_triangles.foreach_get('vertices',T);T=T.reshape(-1,3)
A,Bq,Cq=co[T[:,0]],co[T[:,1]],co[T[:,2]];N=np.cross(Bq-A,Cq-A);ar=np.linalg.norm(N,axis=1);N/=ar[:,None]+1e-12
M=46000;t=rng.choice(len(T),M,p=ar/ar.sum());u,v=rng.random((2,M));q=u+v>1;u[q]=1-u[q];v[q]=1-v[q]
P=A[t]+(Bq-A)[t]*u[:,None]+(Cq-A)[t]*v[:,None];n=N[t]
suave=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def ruido(P,e,s=0): return np.array([noise.noise(Vector((x*e+s,y*e,z*e))) for x,y,z in P.tolist()])
x,y,z=P.T;cab=np.array(C0);dc=np.linalg.norm(P-cab,axis=1)
tronco=suave(z,.42,.62)*(1-suave(y,.40,.62)*.45);melena=suave(-y,-.18,.12)*(1-suave(-y,.46,.62));lomo=suave(n[:,2],.1,.8)
L=.022+.030*tronco+.075*tronco*melena+.055*tronco*lomo+.02*suave(y,.62,.8)
if lobo: L=.031+.045*tronco+.05*tronco*melena+.084*suave(y,.55,.72)
hoc=(P-cab)@np.array((cabeza@Vector((0,-1,0)))[:])   # avance hacia el hocico
L=np.where((dc<.36)&(hoc>.05),.010+.018*np.clip(1-(hoc-.05)/.16,0,1),L)
if lobo:
    L=np.where((dc<.34)&(z>cab[2]-.07),.011+.012*suave(y,-.72,-.54),L)
    L=np.where((dc<.23)&(z>cab[2]+.085),.009,L)
L*=rng.uniform(.55,1.35,M)
fl=np.stack([0*x,np.full(M,1.),-.30-.75*suave(-n[:,2],-.5,.6)],1);fl[z<.40]=(0,.15,-1)
b1,b2=ruido(P,6),ruido(P,6,40);fl[:,0]+=b1*.7;fl[:,2]+=b2*.6
fl-=n*(fl*n).sum(1)[:,None];fl/=np.linalg.norm(fl,axis=1)[:,None]+1e-9
al=.42+.35*lomo*melena+rng.uniform(-.12,.22,M);d=fl*(1-al[:,None]*.45)+n*al[:,None];d/=np.linalg.norm(d,axis=1)[:,None]
sd=np.cross(d,n);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-9;up=np.cross(sd,d)
W=(.0040+.021*L)*rng.uniform(.7,1.3,M)
# brasas: manchas en lomo, cuello y costado
cal=np.clip((ruido(P,8,11)+.7*ruido(P,21,3)-.10)*2.6,0,1)*(rng.random(M)<.34)*rng.uniform(.35,1,M)*(.25+.75*tronco);cal*=1-.8*suave(hoc,.05,.12)*(dc<.36)
sec=((0,1.,0),(.38,.92,-.02),(.72,.52,-.10));vs=[];ca=[];ang=np.array((90,210,330))*math.pi/180
for f,w,ca_ in sec:
    c=P-n*.004+d*(L*f)[:,None]-n*(L*f*f*.32)[:,None]
    for g in ang: vs.append(c+sd*(W*w*math.cos(g))[:,None]+up*(W*w*math.sin(g)*.45)[:,None]);ca.append(cal*(1-.5*f))
vs.append(P+d*L[:,None]-n*(L*.32)[:,None]);ca.append(cal*.12)
VS=np.stack(vs,1).reshape(-1,3);CA=np.stack(ca,1).reshape(-1)
F=[]
for a in(0,3):
    for g in range(3): F.append((a+g,a+(g+1)%3,a+3+(g+1)%3,a+3+g))
F3=[(6+g,6+(g+1)%3,9,9) for g in range(3)]
base=np.arange(M)[:,None]*10
fa=[tuple(l) for f in F for l in (base+np.array(f)).tolist()]+[tuple(l[:3]) for f in F3 for l in (base+np.array(f)).tolist()]
pm=bpy.data.meshes.new('pelo');pm.from_pydata(VS.tolist(),[],fa);at=pm.attributes.new('calor','FLOAT','POINT');at.data.foreach_set('value',CA.astype('f'));pm.shade_smooth();po=bpy.data.objects.new('pelo',pm);sc().collection.objects.link(po);po.matrix_world=G
mp=bpy.data.materials.new('pelo');nt,l=mat.nodos(mp);b=nt['Principled BSDF'];Nn=mat.N
ge=Nn(nt,'ShaderNodeNewGeometry');rr=mat.rampa(nt,(0,(.012,.010,.011)),(.7,(.045,.038,.040)),(1,(.105,.092,.094)));l.new(ge.outputs['Random Per Island'],rr.inputs[0]);l.new(rr.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.35
aa=Nn(nt,'ShaderNodeAttribute',attribute_name='calor');mm=Nn(nt,'ShaderNodeMath',operation='POWER');mm.inputs[1].default_value=1.8;l.new(aa.outputs['Fac'],mm.inputs[0]);m3=Nn(nt,'ShaderNodeMath',operation='MULTIPLY');m3.inputs[1].default_value=5.5;l.new(mm.outputs[0],m3.inputs[0]);l.new(m3.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(1,.115,.010,1);mp['emite']=1;pm.materials.append(mp)
if lobo:
    # Pelaje gris, claro en el pecho y bajo la mandíbula, oscuro en la silla.
    b.inputs['Emission Color'].default_value=(0,0,0,1)
    mp['emite']=0
    capa=pm.attributes.new('manto','FLOAT','POINT')
    gris=np.clip(.39-.28*suave(z,.7,.88)+.25*suave(-y,.18,.55)+.15*b1+.19*(n[:,2]<-.4)+rng.uniform(-.24,.24,M),0,1)
    capa.data.foreach_set('value',np.repeat(gris.astype('f'),10))
    attr=Nn(nt,'ShaderNodeAttribute',attribute_name='manto')
    tonos=mat.rampa(nt,(0,(.018,.021,.028)),(.46,(.134,.115,.091)),(.86,(.55,.52,.45)))
    l.new(attr.outputs['Fac'],tonos.inputs[0])
    l.new(tonos.outputs[0],b.inputs['Base Color'])
# ---------- dientes, garras y ojos
col=mat.hueso('colmillo',claro=(.40,.32,.22),oscuro=(.05,.02,.01));neg=metal('garra',c=(.05,.045,.045),oxido=(.02,.014,.012),cant=.55)
def cono(a,b,ra,m,cv=0):
    a,b=Vector(a),Vector(b);dd=b-a;Lc=dd.length;c=rev('c',[(ra,0),(ra*.86,Lc*.25),(ra*.6,Lc*.55),(ra*.3,Lc*.82),(.0005,Lc)],m,seg=10,rug=ra*.1,sem=Lc)
    if cv:
        for w in c.data.vertices: w.co.y+=cv*(w.co.z/Lc)**2*Lc
    c.rotation_mode='QUATERNION';c.rotation_quaternion=dd.to_track_quat('Z','Y');c.location=a
for a,b in garras: cono(G@a,G@(a.lerp(b,.48) if lobo else b),.0135,neg,-.18)
for s in(-1,1):
    for yy,h,ra in((-.262,.060,.0095),(-.235,.026,.006),(-.21,.030,.0065),(-.18,.028,.007),(-.15,.024,.007)): cono(G@K(s*(.030-.02*(yy+.262)),yy,-.052),G@K(s*(.034-.02*(yy+.262)),yy-.004,-.056-h),ra,col)
    for yy,h,ra in((-.215,.048,.0085),(-.185,.022,.0055),(-.155,.024,.006),(-.125,.022,.006)): cono(G@K(s*.024,yy,-.140+(yy+.215)*.42),G@K(s*.029,yy-.006,-.140+(yy+.215)*.42+h),ra,col)
oj=bpy.data.materials.new('ojo');nt,l=mat.nodos(oj);b=nt['Principled BSDF'];b.inputs['Base Color'].default_value=(.02,.01,.01,1);b.inputs['Emission Color'].default_value=(1,.32,.05,1);b.inputs['Emission Strength'].default_value=40;oj['emite']=1
ojos=[G@K(s*.066,-.108,.022) for s in(-1,1)]
for p in ojos: e=bola(p,.0125);e.data.materials.append(oj)
if lobo:
    oj.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(.51,.91,.12,1)
    bola(G@K(0,-.308,-.02),.035,(1.13,1,.85)).data.materials.append(neg)
    plato(alto=1.65,centro=.64,res=(int(1150*esc),int(860*esc)),cam_z=.85,dist=5.5)
    luz('AREA',(-.4,-2,1.62),93,(1,.86,.66),1.5)
    luz('POINT',G@K(.12,-.2,.03),.36,(.54,.9,.16),.051,grupo='f')
    luz('AREA',(.4,.13,1.82),17,(.55,.82,.22),1.1,grupo='f')
    tomas(f'lobo{i}',spp,{'ojos':ojos[1:],'fuego':ojos[1:]})
    sys.exit(0)
plato(alto=1.52,centro=.60,res=(int(1140*esc),int(866*esc)),cam_z=.85,dist=5.5)
bo=G@K(0,-.12,-.09)
luz('POINT',bo,2.6,(1,.26,.05),.02,grupo='f');luz('POINT',(.3,-1.5,.15),13,(1,.26,.07),.4,grupo='f');luz('POINT',(-.9,-1.0,.8),13,(1,.30,.09),.3,grupo='f');luz('POINT',V(0,.15,1.35),9,(1,.26,.06),.15,grupo='f');luz('POINT',(1.1,-.9,.6),9,(1,.3,.09),.3,grupo='f')
tomas(f'sabueso{i}',spp,{'ojos':ojos[1:],'fuego':[bo],'lomo':[V(0,-.16,1.10),V(0,.14,1.03),V(0,.44,.88),V(.08,1.06,.68)]})
