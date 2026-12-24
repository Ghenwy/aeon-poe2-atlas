from util2 import *
import numpy as np
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3]);random.seed(i+30);r=random.uniform
H,B=base_huesos(claro=(.17,.115,.075),oscuro=(.012,.008,.006));C,J=craneo(H)
yaw=[-52,-38][i];G=Matrix.Rotation(D(yaw),4,'Z');g3=G.to_3x3()
def V(x,y,z): return G@Vector((x,y,z))
def deforma(me,man=False):
    n=len(me.vertices);a=np.empty(n*3,'f');me.vertices.foreach_get('co',a);a=a.reshape(-1,3)-np.array(CC,'f')
    y=a[:,1];d=np.clip(-.012-y,0,None);k=np.clip(d/.045,0,1.2)
    a[:,1]=y-d*2.7;a[:,0]*=1-.42*np.clip(k,0,1);a[:,2]=np.where(a[:,2]>.0,a[:,2]*.66,a[:,2])+(.03*k if not man else .035*k)
    a[:,1]*=1.12
    me.vertices.foreach_set('co',a.ravel());me.update();return me
C=deforma(C);J=deforma(J,True)
def punta(me,zc):
    a=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',a);a=a.reshape(-1,3);return float(a[np.abs(a[:,2]-zc)<.012][:,1].min())
fu,fl=punta(C,-.03),punta(J,-.055);print('morro',fu,fl)
# --- tronco
costas=malla(H,[n for n in H if re.search(r'\brib\b|costal|sternum|manubrium|thoracic vertebra',n)])
pt=Vector((0,-.0,1.24));T0=Vector((0,-.02,.66))
pon(costas,G@Matrix.Translation(T0)@Matrix.Rotation(D(84),4,'X')@Matrix.Diagonal((.86,1.22,1.12,1))@Matrix.Translation(-pt))
vert=[malla(H,[n]) for n in('third lumbar vertebra','fourth cervical vertebra')]
import mathutils
for m in vert:
    a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',a);a=a.reshape(-1,3);c=(a.max(0)+a.min(0))/2;m.transform(Matrix.Translation(-Vector(c.tolist())))
def cadena(pts,n,me,s0,s1,m2=None):
    """vértebras a lo largo de una curva de Catmull"""
    P=[Vector(p) for p in pts];out=[]
    P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]
    for k in range(n):
        u=k/(n-1)*(len(P)-3);j=min(int(u),len(P)-4);t=u-j;a,b,c,d=P[j:j+4]
        p=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);out.append(p)
    for k,p in enumerate(out):
        dr=(out[min(k+1,n-1)]-out[max(k-1,0)]).normalized();s=s0+(s1-s0)*k/(n-1)
        zz=-dr;yy=Vector((0,0,1))-zz*zz.z;yy.normalize();xx=yy.cross(zz)
        pon(me,G@Matrix.Translation(p)@Matrix((xx,yy,zz)).transposed().to_4x4()@Matrix.Scale(s,4))
    return out
cadena([(0,.18,.775),(0,.36,.80),(0,.50,.75)],8,vert[0],.95,.9)
ne=cadena([(0,-.20,.80),(0,-.33,.90),(0,-.46,.95)],7,vert[1],1.25,1.35)
co=cadena([(0,.60,.72),(0,.78,.74),(.05,.98,.88),(.08,1.08,.98),(.05,1.14,1.08)],17,vert[1],.95,.28)
pel=malla(H,['left hip bone','right hip bone','sacrum']);pon(pel,G@Matrix.Translation((0,.55,.70))@Matrix.Rotation(D(62),4,'X')@Matrix.Diagonal((.72,1,1,1))@Matrix.Translation((0,.05,-.9)))
# --- cabeza
hd=G@Matrix.Translation((0,-.55,.955))@rot([6,2][i],[6,-8][i],[26,18][i])@Matrix.Scale(1.6,4)
pon(C,hd);pon(J,hd@Matrix.Translation((0,.0,-.035))@Matrix.Rotation(D(27),4,'X')@Matrix.Translation((0,0,.035)))
hi=metal(cant=.45);col=mat.hueso('colmillo',claro=(.42,.33,.2),oscuro=(.05,.02,.008))
def cono(a,b,ra,m,curva=0,seg=10):
    a,b=Vector(a),Vector(b);d=b-a;L=d.length
    c=rev('c',[(ra,0),(ra*.86,L*.25),(ra*.6,L*.55),(ra*.3,L*.82),(.0005,L)],m,seg=seg,rug=ra*.12,sem=L)
    if curva:
        for v in c.data.vertices: v.co.y+=curva*(v.co.z/L)**2*L
    c.rotation_mode='QUATERNION';c.rotation_quaternion=d.to_track_quat('Z','Y');c.location=a;return c
jw=hd@Matrix.Translation((0,.0,-.035))@Matrix.Rotation(D(27),4,'X')@Matrix.Translation((0,0,.035))
for s in(-1,1):
    for dy,h,ra0 in((.012,.058,.0085),(.03,.03,.005),(.05,.036,.0055)):
        cono(hd@Vector((s*(.014+dy*.2),fu+dy,-.03)),hd@Vector((s*(.018+dy*.25),fu+dy-.006,-.03-h)),ra0,col)
        cono(jw@Vector((s*(.012+dy*.22),fl+dy+.004,-.052)),jw@Vector((s*(.017+dy*.25),fl+dy-.004,-.052+h*.9)),ra0*.9,col)
    # cuernos hacia atrás
    cono(hd@Vector((s*.05,.02,.045)),hd@Vector((s*.115,.17,.12)),.021,col,.25,14)
    cono(hd@Vector((s*.06,.03,.01)),hd@Vector((s*.135,.13,.02)),.013,col,.2,12)
# --- patas
f=lambda n:(lambda m:(m,eje(m)))(malla(H,n))
hu=[f([f'{l} humerus']) for l in('right','left')];ra=[f([f'{l} radius',f'{l} ulna']) for l in('right','left')];fe=[f([f'{l} femur']) for l in('right','left')];ti=[f([f'{l} tibia',f'{l} fibula']) for l in('right','left')]
esca=[malla(H,[f'{l} scapula']) for l in('right','left')]
manos=[]
for l in('right','left'):
    m=malla(H,[n for n in H if re.search(rf'metacarpal|phalanx of {l} (index|middle|ring|little) f|capit|hamat|trapez',n) and l in n]);L=eje(m);manos.append((m,L))
carne=[]
def pata(pts,rs,q,hs,garra=True):
    P=[Vector(p) for p in pts]
    for (a,b),(m,L),g in zip(zip(P,P[1:]),hs,(1.1,1.05,1.0)): entre(m,L,G@a,G@b,g)
    for a,b,(r0,r1) in zip(P,P[1:],rs):
        for t in np.linspace(0,1,9): carne.append((a.lerp(b,t),.74*(r0+(r1-r0)*t)*(1+.28*math.sin(math.pi*min(1,t*1.5)))))
    e=P[-1];p2=e+Vector((r(-.01,.01),-.17,-.045));m,L=manos[q];o=entre(m,L,G@(e+Vector((0,.02,.0))),G@p2,1.0,0)
    for k in range(4):
        x=(k-1.5)*.034;a=e+Vector((x,-.13-.02*(k in(1,2)),-.03));cono(G@a,G@(a+Vector((x*.2,-.075,-.028))),.011,hi,-.2)
pas=[1,-1][i]
for s,q in((-1,0),(1,1)):
    k=s*pas
    pon(esca[q],G@Matrix.Translation((s*.115,-.13,.74))@Matrix.Rotation(D(62),4,'X')@Matrix.Translation(-cen(H[('right','left')[q]+' scapula'])))
    pata([(s*.13,-.20,.63),(s*.15,-.07-.05*k,.41),(s*.15,-.17-.13*k,.10),(s*.15,-.21-.14*k,.05)],[(.074,.05),(.042,.026),(.028,.03)],q,[hu[q],ra[q],ra[q]])
    pata([(s*.10,.56,.68),(s*.14,.40-.08*k,.42),(s*.13,.66-.11*k,.22),(s*.13,.58-.13*k,.05)],[(.105,.055),(.056,.026),(.028,.03)],q,[fe[q],ti[q],ra[q]])
# carne quemada: esferas fundidas en un volumen, con relieve
for p,q0 in zip(ne,(.066,.066,.064,.06,.056,.052,.048)): carne.append((p+Vector((0,.01,-.015)),q0))
for t in np.linspace(0,1,8): carne.append((Vector((0,.2+.36*t,.755)),.04+.02*t))
for p,q0 in zip(co,np.linspace(.036,.012,17)): carne.append((p,q0))
for s in(-1,1):
    for t in np.linspace(0,1,6): carne.append((Vector((s*.11,-.2+.05*t,.62+.18*t)),.056-.018*t))
import bmesh
bm=bmesh.new()
for p,q0 in carne: bmesh.ops.create_icosphere(bm,subdivisions=2,radius=float(q0),matrix=G@Matrix.Translation(p))
me=bpy.data.meshes.new('carne');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('carne',me);sc().collection.objects.link(o);bpy.context.view_layer.objects.active=o
me.materials.append(ardiente('carne',base=(.028,.02,.017),luz=(1,.17,.02),fuerza=8,escala=11,ancho=.03,dist=.035))
md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=.006;md.use_smooth_shade=True
md=o.modifiers.new('s','SMOOTH');md.iterations=6;md.factor=.6
for nom,tipo,sz,st in(('a','CLOUDS',.05,.022),('b','CLOUDS',.016,.009)):
    tx=bpy.data.textures.new(nom,tipo);tx.noise_scale=sz;md=o.modifiers.new(nom,'DISPLACE');md.texture=tx;md.strength=st;md.mid_level=.55;md.texture_coords='GLOBAL'
# púas del lomo
for k in range(11):
    t=k/10;y=-.40+t*.98;z=.915-.13*min(1,t*3)+.0*t;h=.15*math.sin(math.pi*(.22+.7*t))
    cono(V(r(-.012,.012),y,z-.02),V(r(-.03,.03),y+.09,z+h),.017,col,.15)
plato(alto=1.5,centro=.6,res=(int(1000*esc),int(720*esc)),cam_z=.9,dist=5.5)
bo=hd@Vector((0,-.10,-.05))
luz('POINT',V(0,.02,.66),20,(1,.27,.05),.05,grupo='f');luz('POINT',bo,3.2,(1,.33,.07),.02,grupo='f');luz('POINT',hd@Vector((0,-.45,-.12)),10,(1,.3,.07),.12,grupo='f');luz('POINT',(.3,-1.5,.2),14,(1,.28,.07),.4,grupo='f')
tomas(f'sabueso{i}',spp,{'ojos':[hd@Vector((x,-.075,.004)) for x in(-.028,.028)],'fuego':[bo],'lomo':[V(0,.02,.8)]})
