from util2 import *
i=int(sys.argv[1]);spp=int(sys.argv[2]);esc=float(sys.argv[3])
H,B=base_huesos(claro=(.3,.2,.11));C,J=craneo(H)
g=[(-24,8,-4),(20,4,6),(-6,-6,10)][i]
R=rot(g[1],g[2],g[0]);pon(C,Matrix.Translation((0,0,.17))@R@Matrix.Translation(-CC))
ab=Matrix.Translation((0,0,.17))@R@Matrix.Translation(-CC)@Matrix.Translation((0,-.015,1.51))@Matrix.Rotation(D(24),4,'X')@Matrix.Translation((0,.015,-1.51));pon(J,ab)
plato(alto=.34,centro=.158,res=(int(360*esc),int(400*esc)),cam_z=.95)
mw=Matrix.Translation((0,0,.17))@R@Matrix.Translation(-CC)
for L in FRIO: L.data.energy*=.35
luz('POINT',(0,.0,.17),2.2,(1,.3,.06),.03,grupo='f')      # dentro
luz('POINT',(0,.07,.34),9,(1,.36,.08),.05,grupo='f');luz('POINT',(.12,-.3,.03),3.2,(1,.3,.06),.1,grupo='f');luz('POINT',(-.16,-.2,.29),3,(1,.34,.08),.08,grupo='f')
tomas(f'craneo{i}',spp,{'ojos':[mw@Vector((x,-.105,1.545)) for x in(-.031,.031)],'fuego':[(0,.02,.19)]})
