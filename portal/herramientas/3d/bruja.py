from util2 import *
import numpy as np, bmesh
spp=int(sys.argv[1]);esc=float(sys.argv[2]);random.seed(5);r=random.uniform
H,B=base_huesos(claro=(.42,.35,.24));C,J=craneo(H)
E=Esqueleto(H)
posar(E,{**puno('right',62),**puno('left',16),'raiz':(0,0,10),'pelvis':(-2,0,0),'lum1':(-3,0,0),'lum3':(-3,0,0),
 'brazo.right':(-14,52,-70),'codo.right':(-78,0,0),'muneca.right':(-6,0,0),'brazo.left':(-34,-30,30),'codo.left':(-62,0,0),'muneca.left':(-30,0,40),
 'craneo':(4,0,-8),'cadera.left':(-12,-6,0),'rodilla.left':(14,0,0)})
w=lambda n:E.J[n].matrix_world.translation.copy()
Rz=E.J['raiz'].matrix_world.to_3x3().normalized();T=E.J['torax'].matrix_world;p0=E.P['torax'][0];pt=lambda x,y,z:T@(Vector((x,y,z))-p0)
hc=E.J['craneo'].matrix_world;cab=hc@(CC-E.P['craneo'][0]);pe=w('pelvis');nk=w('cer2')
def fundir(n,esf,vox,m,ruido=None):
    bm=bmesh.new()
    for p,q in esf: bmesh.ops.create_icosphere(bm,subdivisions=2,radius=float(q),matrix=Matrix.Translation(p))
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(n,me);sc().collection.objects.link(o);me.materials.append(m)
    md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=vox;md.use_smooth_shade=True;md=o.modifiers.new('s','SMOOTH');md.iterations=8;md.factor=.6
    if ruido: tx=bpy.data.textures.new(n,'CLOUDS');tx.noise_scale=ruido[0];md=o.modifiers.new('d','DISPLACE');md.texture=tx;md.strength=ruido[1];md.texture_coords='GLOBAL'
    return o
def linea(a,b,r0,r1,n=9): return [(a.lerp(b,t),r0+(r1-r0)*t) for t in np.linspace(0,1,n)]
cuero=tela('cuero',c=(.05,.03,.022),c2=(.014,.009,.008),rotos=0);cuero.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.45
piel=tela('piel',c=(.2,.17,.15),c2=(.1,.08,.075),rotos=0)
# torso y manos
c=[]
for (z,rx) in((1.33,.085),(1.26,.112),(1.18,.122),(1.10,.118),(1.02,.10),(.95,.106),(.87,.13)):
    for q in(-1,-.33,.33,1): c.append((pt(q*rx*.45,.012,z) if z>1.05 else Vector((pe.x,pe.y,0))+Rz@Vector((q*rx*.45,-.01,z+pe.z-.863)),rx*.62))
c+=linea(pt(0,0,1.32),cab-Vector((0,-.01,.05)),.05,.046)
fundir('torso',c,.009,cuero,(.05,.004))
for L in('left','right'):
    m=[]
    for d in range(5):
        ks=[k for k in range(3) if f'd{d}{k}.{L}' in E.J];ps=[w(f'd{d}{k}.{L}') for k in ks];a,b=ps[-2],ps[-1];ps.append(b+(b-a).normalized()*.026)
        m+=linea(w('muneca.'+L),ps[0],.017,.0125,7)
        for a,b in zip(ps,ps[1:]): m+=linea(a,b,.0105,.0088,6)
    m+=linea(w('muneca.'+L),w('codo.'+L),.022,.034,12);fundir('mano'+L,m,.0042,piel if L=='left' else cuero)
E.quitar('.')
# colisiones
cu=[bola(cab,.10,(.85,1.05,1.12)),bola(pt(0,-.01,1.24),.17,(.98,.8,1.0)),bola(pe,.155,(1.05,.8,.9))]
for L in('left','right'): cu+=[bola(w('brazo.'+L),.068),capsula(w('brazo.'+L),w('codo.'+L),.05),capsula(w('cadera.'+L),w('rodilla.'+L),.09),capsula(w('rodilla.'+L),w('tobillo.'+L),.07)]
ante=[capsula(w('codo.'+L),w('muneca.'+L),.04) for L in('left','right')]
def bordado(m,oro=(.55,.33,.1)):
    """cenefa dorada gastada en los bordes"""
    t,l=m.node_tree.nodes,m.node_tree.links;b=t['Principled BSDF'];N=mat.N
    uv=N(t,'ShaderNodeUVMap');sp=N(t,'ShaderNodeSeparateXYZ');l.new(uv.outputs[0],sp.inputs[0])
    def M(op,a,b2=None,c=None):
        q=N(t,'ShaderNodeMath',operation=op)
        for i,x in enumerate((a,b2,c)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: l.new(x,q.inputs[i])
        return q.outputs[0]
    u=M('MINIMUM',sp.outputs[0],M('SUBTRACT',1,sp.outputs[0]))
    banda=M('MULTIPLY',M('GREATER_THAN',u,.006),M('LESS_THAN',u,.03))
    mp=N(t,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(110,46,1);l.new(uv.outputs[0],mp.inputs[0])
    vo=N(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',inp={'Scale':1,'Randomness':.25});l.new(mp.outputs[0],vo.inputs['Vector'])
    tc=N(t,'ShaderNodeTexCoord');no=N(t,'ShaderNodeTexNoise',inp={'Scale':22,'Detail':6});l.new(tc.outputs['Object'],no.inputs['Vector'])
    k=M('MULTIPLY',M('MULTIPLY',banda,M('LESS_THAN',vo.outputs['Distance'],.13)),M('GREATER_THAN',no.outputs['Fac'],.4))
    old=b.inputs['Base Color'].links[0].from_socket;mx=N(t,'ShaderNodeMix',data_type='RGBA');l.new(k,mx.inputs[0]);l.new(old,mx.inputs[6]);mx.inputs[7].default_value=(*oro,1);l.new(mx.outputs[2],b.inputs['Base Color'])
    l.new(M('MULTIPLY',k,.9),b.inputs['Metallic']);l.new(M('MULTIPLY_ADD',k,-.5,.86),b.inputs['Roughness']);return m
tr=bordado(tela('tunica',c=(.055,.035,.06),c2=(.016,.011,.02),rotos=.36));tc_=bordado(tela('capa',c=(.03,.026,.034),c2=(.009,.008,.011),rotos=.5));bajo=tela('bajo',c=(.09,.06,.045),c2=(.025,.016,.013),rotos=.4)
P0=Vector((pe.x,pe.y,0))
giro=lambda p,v:P0+Rz@Vector(p)
fl=lambda r0,r1,z0:(lambda v:(r0+(r1-r0)*v**.85,(r0+(r1-r0)*v**.85)*.86,z0-(z0-.015)*v,.03*v))
manto(fl(.13,.36,pe.z+.09),bajo,nu=130,nv=70,abre=lambda v:0,defo=giro,sem=2,cuerpos=cu,fijos=lambda u,v:1 if v<.03 else 0,cuadros=30)
manto(fl(.142,.50,pe.z+.11),tr,nu=150,nv=80,abre=lambda v:4+20*v,defo=giro,sem=7,fijos=lambda u,v:1 if v<.03 else 0,cuadros=34)
# mangas
for L,s in(('right',-1),('left',1)):
    a,b,c1=w('brazo.'+L),w('codo.'+L),w('muneca.'+L)
    def dm(p,v,a=a,b=b,c1=c1):
        q=a.lerp(b,v/.5) if v<.5 else b.lerp(c1,(v-.5)/.5);d=((b-a).normalized().lerp((c1-b).normalized(),max(0,min(1,(v-.4)/.2)))).normalized()
        X=d.orthogonal().normalized();
        X=(Vector((0,0,1))-d*d.z).normalized();Y=d.cross(X);return q+X*p[0]+Y*p[1]
    manto(lambda v:(.07+.012*v+.10*max(0,v-.5)**1.2*2,.07+.012*v+.10*max(0,v-.5)**1.2*2,0,0),tr if L=='x' else bajo,nu=60,nv=60,defo=dm,sem=s+9,fijos=lambda u,v:1 if v<.05 else (.0),cuadros=26)
# capa con capucha
top=cab.z+.15
cen0=(cab.x*.8+nk.x*.2,cab.y*.6+nk.y*.4)
def perf(v):
    k=[(0,.008,.01,top+.05,.10),(.03,.05,.09,top+.005,.04),(.08,.115,.17,top-.075,-.015),(.15,.125,.175,top-.2,-.02),(.2,.115,.13,nk.z-.02,.0),(.26,.2,.15,nk.z-.07,.01),(.33,.275,.19,nk.z-.14,.03),(1,.62,.62,.02,.30)]
    for a,b in zip(k,k[1:]):
        if v<=b[0]: t=(v-a[0])/(b[0]-a[0]);return tuple(a[q]+(b[q]-a[q])*t for q in(1,2,3,4))
ab=lambda v:(1+45*min(1,max(0,v-.03)/.06)) if v<.15 else (46-20*(v-.15)/.05 if v<.2 else 26+60*min(1,(v-.2)/.25))
def dc(p,v):
    k=max(0,1-max(0,v-.13)/.07);q=Vector(p);c0=Vector((nk.x,nk.y,0));ba=Rz@(q-c0)+c0
    if k<=0: return ba
    g=hc.to_3x3().normalized()@(q-Vector((cen0[0],cen0[1],cab.z)))+cab;return ba.lerp(g,k)
manto(perf,tc_,nu=150,nv=130,abre=ab,defo=dc,centro=cen0,sem=3,rig=.9,fijos=lambda u,v:.7 if v<.09 else (1 if abs(v-.24)<.02 else 0),cuadros=34)
quita(cu+ante)
# máscara: cráneo con cuernos de hueso
hd=hc@Matrix.Translation(CC-E.P['craneo'][0])@Matrix.Translation((0,-.022,0))@Matrix.Scale(1.04,4)
pon(C,hd@Matrix.Translation(-CC))
hi=metal(c=(.2,.16,.1),cant=.5);oro=metal('oro',c=(.5,.33,.13),oxido=(.06,.035,.015),rug=.32,cant=.55)
def cono(a,b,ra,m,curva=Vector((0,0,0)),seg=14,n=16):
    a,b=Vector(a),Vector(b);vs=[];fs=[]
    d=(b-a).normalized();X=d.orthogonal().normalized();Y=d.cross(X)
    for i in range(n+1):
        t=i/n;p=a.lerp(b,t)+curva*math.sin(math.pi*t);q=ra*(1-t)**.75*(1+.09*math.sin(t*46))+.0008
        for k in range(seg): an=2*math.pi*k/seg;vs.append(p+(X*math.cos(an)+Y*math.sin(an))*q)
    for i in range(n):
        for k in range(seg): e=i*seg+k;f=i*seg+(k+1)%seg;fs.append((e,f,f+seg,e+seg))
    return objeto('c',vs,fs,m)
g3=hd.to_3x3()
for s in(-1,1):
    cono(hd@Vector((s*.055,.01,.075)),hd@Vector((s*.15,.05,.36)),.021,B,g3@Vector((s*.075,.0,0)),n=26)
    cono(hd@Vector((s*.066,.02,.055)),hd@Vector((s*.25,.05,.17)),.014,B,g3@Vector((s*.02,0,-.03)),n=20)
# gorguera de costillas en abanico y calaveras en los hombros
import re as _r
cos=[n for n in H if _r.search(r'(third|fourth|fifth|sixth|seventh) rib$',n)]
for L,s in(('left',1),('right',-1)):
    for k,o in enumerate(('third','fourth','fifth','sixth')):
        me=malla(H,[f'{L} {o} rib']);a=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',a);a=a.reshape(-1,3);ba=Vector(a[a[:,1].argmax()].tolist());me.transform(Matrix.Translation(-ba))
        pon(me,Matrix.Translation(pt(s*(.03+.036*k),.075,1.36-.012*k))@Rz.to_4x4()@rot(0,s*(-8+22*k)*1.0,s*(-34+4*k))@Matrix.Rotation(D(-96),4,'X')@Matrix.Scale(.95,4))
    ho=w('brazo.'+L)
    for k in range(3):
        c=rev('placa',[(.001,.066),(.034,.06),(.062,.036),(.078,.004),(.083,-.02),(.078,-.02),(.07,.002),(.05,.03)],hi,rug=.003,sem=k);d=Vector((s*(.35+.5*k),-.12,1.1-.45*k)).normalized();c.scale=(1.15-.1*k,1.25-.1*k,1);c.rotation_mode='QUATERNION';c.rotation_quaternion=(Rz@d).to_track_quat('Z','Y');c.location=ho+Rz@Vector((s*(.0+.03*k),0,.045-.04*k))
    q=Matrix.Translation(ho+Rz@Vector((s*.03,-.06,.09)))@Rz.to_4x4()@rot(-8,s*12,s*28)@Matrix.Scale(.62,4);pon(C,q@Matrix.Translation(-CC))
peto=malla(H,[n for n in H if re.search(r'\brib\b|costal|sternum|manubrium',n) and not re.search('eleventh|twelfth',n)])
pon(peto,T@Matrix.Translation(Vector((0,-.012,1.2))-p0)@Matrix.Diagonal((1.0,1.1,1.0,1))@Matrix.Translation((0,0,-1.2)))
# cinto
ci=rev('cinto',[(.15,-.03),(.158,-.027),(.16,0),(.158,.027),(.15,.03)],oro,seg=60,rug=.002);ci.location=(pe.x,pe.y,pe.z+.105);ci.scale=(.99,.86,1)
pon(C,Matrix.Translation(P0+Rz@Vector((0,-.15,pe.z+.10)))@Rz.to_4x4()@Matrix.Scale(.42,4)@Matrix.Translation(-CC))
# cetro: columna vertebral con cráneo
mano=sum((w(f'd{d}1.right') for d in range(1,5)),Vector())/4*.5+w('d02.right')*.5
ejeb=(Vector((.05,-.02,1))).normalized();ve=malla(H,['third cervical vertebra']);a=np.empty(len(ve.vertices)*3,'f');ve.vertices.foreach_get('co',a);a=a.reshape(-1,3);ve.transform(Matrix.Translation(-Vector(((a.max(0)+a.min(0))/2).tolist())))
q0=ejeb.to_track_quat('Z','Y').to_matrix().to_4x4()
def baston(z): return mano+ejeb*(z-mano.z)
cono(baston(.02),baston(2.0),.019,hi,n=30)
bpy.data.objects[-1] if 0 else None
for k in range(66):
    z=.12+k*.0285
    if abs(z-mano.z)<.07: continue
    pon(ve,Matrix.Translation(baston(z))@q0@Matrix.Rotation(k*.12,4,'Z')@Matrix.Scale(.82,4))
hs=Matrix.Translation(baston(2.12))@Rz.to_4x4()@rot(4,0,10)@Matrix.Scale(.98,4)
pon(C,hs@Matrix.Translation(-CC));pon(J,hs@Matrix.Translation(-CC)@Matrix.Translation((0,-.015,1.51))@Matrix.Rotation(D(18),4,'X')@Matrix.Translation((0,.015,-1.51)))
for s in(-1,1):
    for k in range(3): cono(baston(1.98-.02*k)+Vector((s*.012,0,0)),baston(2.34-.12*k)+Vector((s*(.10+.075*k),.02,0)),.013,B,Vector((s*(.10-.01*k),0,-.03)),n=22)
plato(alto=2.75,centro=1.2,res=(int(860*esc),int(1100*esc)),cam_z=.95,dist=5.2)
for L in FRIO: L.data.energy*=1.15
A=(.2,1,.78);so=baston(2.12);ml=w('muneca.left')+Vector((.02,-.08,.12))
luz('POINT',so+Vector((0,-.0,.0)),6,A,.04,grupo='f');luz('POINT',so+Vector((0,-.28,.1)),20,A,.12,grupo='f');luz('POINT',ml,11,A,.05,grupo='f');luz('POINT',cab+g3@Vector((0,-.62,-.25)),7,A,.12,grupo='f')
tomas('bruja',spp,{'ojos':[hd@(Vector((x,-.105,1.545))-CC) for x in(-.031,.031)],'cetro':[hs@(Vector((x,-.105,1.545))-CC) for x in(-.031,.031)],'fuego':[so+Vector((0,0,.05))],'mano':[ml]})
