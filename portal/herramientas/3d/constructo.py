"""Constructo de hueso: costillares sin cabeza sobre patas humanas, con un cuello de vértebras que acaba en guadaña.
   python constructo.py <variante 0-2> <muestras> <escala>"""
from util2 import *
import numpy as np
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3]);random.seed(i*7+5);r=random.uniform
H,B=base_huesos(claro=(.40,.36,.32),oscuro=(.022,.014,.012))
yaw=[-50,-34,-66][i];G=Matrix.Rotation(D(yaw),4,'Z')
cuerda=tela('cuerda',c=(.07,.03,.022),c2=(.02,.009,.008),rotos=0);filo=mat.hueso('filo',claro=(.50,.45,.37),oscuro=(.05,.03,.024))
f=lambda n:(lambda m:(m,eje(m)))(malla(H,n))
fe=[f([f'{l} femur']) for l in('right','left')];ti=[f([f'{l} tibia',f'{l} fibula']) for l in('right','left')];br=[f([f'{l} humerus']) for l in('right','left')];an=[f([f'{l} radius',f'{l} ulna']) for l in('right','left')]
manos=[f([n for n in H if re.search(rf'metacarpal|phalanx of {l} (index|middle|ring|little) f|capit|hamat|trapez',n) and l in n]) for l in('right','left')]
def centrada(ns):
    m=malla(H,ns);a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',a);a=a.reshape(-1,3);c=(a.max(0)+a.min(0))/2;m.transform(Matrix.Translation(-Vector(c.tolist())));return m
costillar=centrada([n for n in H if re.search(r'\brib\b|costal|thoracic vertebra',n)])
vt=centrada(['sixth thoracic vertebra']);vl=centrada(['third lumbar vertebra'])
def curva(pts,n):
    P=[Vector(p) for p in pts];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];o=[]
    for k in range(n):
        u=k/(n-1)*(len(P)-3);j=min(int(u),len(P)-4);t=u-j;a,b,c,d=P[j:j+4]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def marco(dr,ref):
    zz=-dr;yy=ref-zz*zz.dot(ref);yy.normalize();return Matrix((yy.cross(zz),yy,zz)).transposed().to_4x4()
def cadena(pts,n,me,s0,s1,ref=Vector((0,1,0))):
    o=curva(pts,n)
    for k,p in enumerate(o):
        dr=(o[min(k+1,n-1)]-o[max(k-1,0)]).normalized();pon(me,G@Matrix.Translation(p)@marco(dr,ref)@Matrix.Rotation(r(-.1,.1),4,'Z')@Matrix.Scale(s0+(s1-s0)*k/(n-1),4))
    return o
def cono(a,b,ra,m,cv=0,seg=8):
    a,b=Vector(a),Vector(b);d=b-a;L=d.length;c=rev('c',[(ra,0),(ra*.84,L*.25),(ra*.58,L*.55),(ra*.3,L*.82),(.0005,L)],m,seg=seg,rug=ra*.15,sem=L*9)
    if cv:
        for v in c.data.vertices: v.co.y+=cv*(v.co.z/L)**2*L
    c.rotation_mode='QUATERNION';c.rotation_quaternion=d.to_track_quat('Z','Y');c.location=a
def atado(p,dr,ra,n=2):
    for k in range(n):
        q=p+dr*(k-(n-1)/2)*.017;b=rev('atado',[(ra*.9,-.008),(ra*1.08,-.004),(ra*1.1,.003),(ra*.92,.008)],cuerda,seg=14,rug=ra*.16,sem=r(0,9));b.rotation_mode='QUATERNION';b.rotation_quaternion=(G.to_3x3()@(dr+Vector((r(-.2,.2),r(-.2,.2),r(-.2,.2))))).to_track_quat('Z','Y');b.location=G@q
def guadana(pts,ancho):
    """hoja curva de hueso, dentada por dentro"""
    n=44;o=curva(pts,n);vs=[];fs=[];lado=Vector((1,0,0))
    for k,p in enumerate(o):
        t=k/(n-1);dr=(o[min(k+1,n-1)]-o[max(k-1,0)]).normalized();x=(lado-dr*lado.dot(dr)).normalized();dn=dr.cross(x).normalized()
        if dn.dot((o[0]+o[-1])/2-p)<0: dn=-dn
        w=ancho*(.55+.6*math.sin(math.pi*min(1,t*1.25+.12)))*(1-t**3.2);g=.017*(1-t*.75);mella=1+.10*noise.noise(Vector((t*16,i,0)))
        for a,b in((0,-.34),(g,-.22),(g*1.1,.08),(g*.35,.5),(0,.72*mella),(-g*.35,.5),(-g*1.1,.08),(-g,-.22)):
            q=p+x*a*(1+.25*noise.noise(p*40))+dn*b*w;vs.append(G@q)
        if 8<k<40 and k%3==0: cono(G@(p+dn*w*.52),G@(p+dn*(w*.52+.046*(1-t*.6))+dr*.030),.011*(1-t*.5),filo,.1)
    for k in range(n-1):
        for q in range(8): a=k*8+q;b=k*8+(q+1)%8;fs.append((a,b,b+8,a+8))
    objeto('hoja',vs,fs,filo);return o
# --- costillares: el grande delante y otro más pequeño a rastras
alt=.43
pon(costillar,G@Matrix.Translation((0,-.02,alt))@Matrix.Rotation(D(80),4,'X')@Matrix.Rotation(D(r(-8,8)),4,'Y')@Matrix.Diagonal((1.5,1.62,1.75,1)))
pon(costillar,G@Matrix.Translation((r(-.03,.03),.52,alt-.04))@Matrix.Rotation(D(104),4,'X')@Matrix.Rotation(D(r(-10,10)),4,'Z')@Matrix.Diagonal((1.12,1.2,1.3,1)))
cadena([(0,.66,alt+.02),(0,.80,alt-.02),(.03,.93,alt+.08),(.05,.98,alt+.22)],15,vt,1.15,.5)
cadena([(0,-.30,alt+.20),(0,-.05,alt+.235),(0,.22,alt+.20),(0,.50,alt+.13),(0,.70,alt+.02)],24,vt,1.5,1.2)
# --- cuello en S y guadaña
cu=[[(0,-.26,alt+.20),(0,-.46,alt+.15),(.02,-.55,alt+.33),(.02,-.40,alt+.52),(0,-.27,alt+.62)],[(0,-.26,alt+.20),(.02,-.48,alt+.18),(.05,-.50,alt+.38),(.04,-.33,alt+.55)],[(0,-.26,alt+.20),(-.02,-.44,alt+.12),(-.03,-.58,alt+.25),(-.02,-.48,alt+.43),(0,-.34,alt+.54)]][i]
o=cadena(cu,[27,25,25][i],vt,1.75,1.45);p=o[-1]
hojas=[[[p+Vector((0,.05,-.05)),p+Vector((0,-.02,.07)),p+Vector((0,-.24,.13)),p+Vector((0,-.50,.02)),p+Vector((0,-.66,-.24))]],
 [[p+Vector((.03,.05,-.04)),p+Vector((.09,-.04,.08)),p+Vector((.17,-.26,.10)),p+Vector((.20,-.47,-.03)),p+Vector((.19,-.56,-.23))],[p+Vector((-.03,.05,-.04)),p+Vector((-.09,-.02,.09)),p+Vector((-.18,-.20,.15)),p+Vector((-.23,-.42,.06)),p+Vector((-.23,-.54,-.12))]],
 [[p+Vector((0,.05,-.05)),p+Vector((0,.0,.08)),p+Vector((0,-.20,.18)),p+Vector((0,-.48,.12)),p+Vector((0,-.70,-.10))]]][i]
for h in hojas:
    c=guadana(h,.135)
    for k in(5,9,13): atado(c[k],(c[k+1]-c[k-1]).normalized(),.034)
# nudo de la articulación: cabezas de hueso apretadas y astillas
for k in range(9):
    q=p+Vector((r(-.045,.045),r(-.045,.045),r(-.05,.05)));b=bola(G@q,r(.022,.034),(1,1,r(.8,1.1)));b.data.materials.append(B);bpy.ops.object.shade_smooth()
for k in range(6): d=Vector((r(-.6,.6),r(.2,1),r(-.1,1))).normalized();cono(G@p,G@(p+d*r(.09,.16)),.011,filo,.15)
# --- patas: brazos y piernas mezclados, unos acaban en mano y otros en punta
pies=[]
for s in(-1,1):
    for k,(yy,af,ex) in enumerate(((-.22,-44,.44),(.14,2,.46),(.52,42,.44))):
        a=D(af+r(-9,9));q=(s>0)*1;c=Vector((s*.17,yy,alt-.10));d=Vector((s*math.cos(a),math.sin(a),0))
        ro=c+d*(ex*.50)+Vector((0,0,.15+r(-.05,.06)));pi=c+d*(ex*1.16+r(-.06,.08));pi.z=.05
        A,Z=((fe,ti),(br,an))[(k+q+i)%2];entre(A[q][0],A[q][1],G@c,G@ro,1.45,r(0,6));entre(Z[q][0],Z[q][1],G@ro,G@pi,1.45,r(0,6))
        dd=(pi-ro).normalized();atado(ro+dd*.03,dd,.042);atado(c+(ro-c)*.16,(ro-c).normalized(),.042)
        m,L=manos[q];entre(m,L,G@(pi+Vector((0,0,.012))),G@(pi+d*.15+Vector((0,0,-.035))),1.55,r(-.4,.4));pies.append(pi)
# --- costillas sueltas y astillas
for k in range(14):
    s=(-1)**k;y=-.25+k*.055;q=[Vector((s*.10,y,alt+.17)),Vector((s*.26,y+.05,alt+.12+r(0,.05))),Vector((s*(.34+r(0,.05)),y+.12,alt-.06)),Vector((s*(.30+r(0,.06)),y+.19,alt-.24+r(-.04,.05)))]
    o=curva(q,14);vs=[];fs=[]
    for j,pp in enumerate(o):
        w=.0085*(1-(j/13)**4*.9)
        for a in range(6): vs.append(G@(pp+Vector((math.cos(a*1.047)*w,math.sin(a*1.047)*w*1.6,math.sin(a*1.047)*w*.3))))
    for j in range(13):
        for a in range(6): fs.append((j*6+a,j*6+(a+1)%6,(j+1)*6+(a+1)%6,(j+1)*6+a))
    if k%3!=1: objeto('suelta',vs,fs,B)
plato(alto=1.56,centro=.55,res=(int(1680*esc),int(960*esc)),cam_z=1.05,dist=5.5)
luz('POINT',G@Vector((0,.02,alt)),11,(1,.13,.03),.04,grupo='f');luz('POINT',G@Vector((0,.40,alt-.1)),6,(1,.13,.03),.04,grupo='f');luz('POINT',G@Vector((0,.1,.10)),9,(1,.12,.03),.2,grupo='f')
luz('POINT',(.9,-1.3,.7),9,(1,.32,.09),.3,grupo='f');luz('POINT',(-1.0,-1.1,.9),9,(1,.34,.1),.3,grupo='f')
tomas(f'arana{i}',spp,{'ojos':[],'fuego':[G@Vector((0,.08,alt-.08))]})
