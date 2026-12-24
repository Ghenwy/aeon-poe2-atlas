from util2 import *
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3]);random.seed(i+3);r=random.uniform
H,B=base_huesos(claro=(.4,.33,.22));C,J=craneo(H)
fe=[malla(H,[f'{l} femur']) for l in('left','right')];ti=[malla(H,[f'{l} tibia',f'{l} fibula']) for l in('left','right')];Lf=[eje(m) for m in fe];Lt=[eje(m) for m in ti]
cu_=malla(H,['right radius','right ulna']);Lc=eje(cu_)
yaw=[-14,18,4][i]
G=Matrix.Rotation(D(yaw),4,'Z')
# cuerpo: caja torácica tumbada, dorso arriba; el vientre mira al suelo
costas=malla(H,[n for n in H if re.search(r'\brib\b|costal|sternum|manubrium|thoracic vertebra',n)])
pt=Vector((0,.0,1.24));B0=Vector((0,.12,.50))
pon(costas,G@Matrix.Translation(B0)@Matrix.Rotation(D(74),4,'X')@Matrix.Scale(1.05,4)@Matrix.Translation(-pt))
pel=malla(H,['left hip bone','right hip bone','sacrum']);pon(pel,G@Matrix.Translation((0,.42,.55))@Matrix.Rotation(D(105),4,'X')@Matrix.Translation((0,.05,-.9)))
# cabeza adelantada
hd=G@Matrix.Translation((0,-.24,.50))@rot(-4,[8,-10,0][i],[10,-14,4][i])@Matrix.Scale(1.25,4)
pon(C,hd@Matrix.Translation(-CC));pon(J,hd@Matrix.Translation(-CC)@Matrix.Translation((0,-.015,1.51))@Matrix.Rotation(D(26),4,'X')@Matrix.Translation((0,.015,-1.51)))
hi=metal(cant=.42)
# patas: fémur sube, tibia baja en punta de hierro
for s in(-1,1):
    for k,(yy,af,ex) in enumerate(((-.10,-38,.62),(.04,-10,.72),(.18,18,.72),(.3,46,.64))):
        a=D(af+r(-6,6));o=Vector((s*.11,yy,.50));d=Vector((s*math.cos(a),math.sin(a),0))
        ro=o+d*(ex*.52)+Vector((0,0,.27+r(-.04,.06)));pi=o+d*(ex*1.18+r(-.05,.05));pi.z=.02
        q=(s>0)*1
        entre(fe[q],Lf[q],G@o,G@ro,.92,r(0,6));mi=ro.lerp(pi,.86);entre(ti[q],Lt[q],G@ro,G@mi,1.0,r(0,6))
        c=rev('garra',[(.026,.02),(.022,-.0),(.014,-.05),(.001,-.13)],hi,seg=10,rug=.002,sem=k);dd=(G@pi-G@ro).normalized();c.rotation_mode='QUATERNION';c.rotation_quaternion=dd.to_track_quat('-Z','Y');c.location=G@mi-dd*.02
        # ataduras
        for t0 in(.12,.88):
            p=ro.lerp(mi,t0);b=rev('atado',[(.03,-.018),(.035,-.01),(.034,0),(.036,.01),(.03,.018)],bpy.data.materials.get('tela') or tela(c=(.1,.03,.02),c2=(.03,.01,.008),rotos=0),seg=14,rug=.006,sem=k+t0);b.rotation_mode='QUATERNION';b.rotation_quaternion=dd.to_track_quat('-Z','Y');b.location=G@p
# púas en el lomo: antebrazos clavados
for k in range(7):
    a=G@Vector((r(-.09,.09),-.02+k*.07,.62));b=a+(G.to_3x3()@Vector((r(-.16,.16),.12+r(0,.12),.26+r(0,.12))));entre(cu_,Lc,a,b,.9,r(0,6))
plato(alto=1.12,centro=.46,res=(int(980*esc),int(560*esc)),cam_z=1.0,dist=5.5)
luz('POINT',(0,.06,.47),14,(1,.3,.06),.04,grupo='f');luz('POINT',(.9,-1.2,.5),16,(1,.32,.08),.3,grupo='f');luz('POINT',(-1.0,-1,.7),14,(1,.34,.1),.3,grupo='f')
tomas(f'arana{i}',spp,{'ojos':[hd@(Vector((x,-.105,1.545))-CC) for x in(-.031,.031)],'fuego':[G@Vector((0,.05,.45))]})
