"""Avispa ninfa terrestre. El mismo cuerpo en tres estados del catálogo."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
i, spp, esc = int(args[0]), int(args[1]), float(args[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
caparazon = metal('quitina',(.205,.198,.151),(.045,.037,.021),.31,.45)
filo = metal('marfil',(.59,.51,.32),(.133,.083,.05),.29,.53)
negro = metal('articulación',(.053,.039,.037),(.024,.012,.008),.25,.68)
lente = metal('ojo',(.36,.09,.014),(.055,.014,.006),.14,.68)
giro = Matrix.Rotation(D([-42,-26,-55][i]),3,'Z')
def p(x,y,z): return giro @ Vector((x,y,z))
def placa(c,r,m,rotacion=0):
    o=bola(p(*c),1,r)
    o.rotation_euler=(giro@Matrix.Rotation(D(rotacion),3,'X')).to_euler()
    o.data.materials.append(m)
    o.data.shade_smooth()
def garfio(a,b,r,m,curva=0,punta=False):
    d=p(*b)-p(*a)
    perfil=[(.42,0),(1,.11),(.89,.22),(.64,.51),(.46,.79),(.012 if punta else .38,1)]
    o=rev('garfio',[(r*x,d.length*z) for x,z in perfil],m,12,rug=.002,sem=i)
    for v in o.data.vertices:
        v.co.y += curva*4*(v.co.z/d.length)*(1-v.co.z/d.length)
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=d.to_track_quat('Z','Y')
    o.location=p(*a)

# Segmentos de la cola y quilla dorsal.
placa((0,0,.48),(.208,.36,.176),negro)
for j in range(7):
    y=-.125+j*.135
    z=.5+max(y,0)**2*.81
    r=.235-.019*j
    placa((0,y,z),(r,.165,r*.88),caparazon,9*j)
    placa((0,y+.045,z+.019),(r*.99,.128,r*.88),filo,9*j)
    garfio((0,y,z+.09),(0,y+.143,z+r+.055),.044,negro,.024,True)
garfio((0,.69,.88),(0,.48,1.22),.088,filo,-.085,True)
placa((0,-.339,.426),(.175,.148,.154),caparazon,-38)
ojos=[]
for lado in (-1,1):
    for j in range(3):
        q=(lado*(.107-.029*j),-.453-.016*j,.458-.026*j)
        placa(q,(.032,.031,.042),lente)
        if lado>0 or i==1: ojos.append(p(*q))
    garfio((lado*.115,-.397,.376),(lado*.021,-.602,.245),.043,filo,.048,True)
    garfio((lado*.074,-.39,.53),(lado*.164,-.76,.66),.016,negro,-.087,True)
    for j in range(3):
        avance=.062*lado*(1 if i==0 else -1)
        a=(lado*.125,.22*j-.215,.448)
        b=(lado*(.41+.098*(j==1)),.378*j-.365+avance,.60-.079*j)
        c=(lado*(.5+.114*(j==1)),.54*j-.511+avance,.128)
        d=(lado*(.57+.1*(j==1)),.56*j-.595+avance,.012)
        garfio(a,b,.068,caparazon,-.052)
        placa(b,(.049,.052,.054),negro)
        garfio(b,c,.051,filo,.049)
        garfio(c,d,.027,negro,-.014,True)
    # Dos hoces delanteras alzadas a distinta altura.
    a=(lado*.145,-.158,.512)
    b=(lado*.33,-.198,.872+lado*(.044+.045*i))
    c=(lado*.392,-.60,.695+lado*.07)
    garfio(a,b,.062,negro,-.036)
    garfio(b,c,.086,caparazon,-.055)
    garfio(c,(lado*.221,-.75,.298),.058,filo,.071,True)
    for j in range(4):
        garfio((lado*.363,-.29-.073*j,.86-j*.042+lado*.071),
               (lado*.398,-.38-.073*j,1.016-.078*j+lado*.068),.034,filo,0,True)

plato(alto=1.72,centro=.53,res=(int(930*esc),int(800*esc)),cam_z=1.24)
luz('AREA',(-1.6,-1.8,1.48),68,(1,.82,.59),1.35)
color=[(1,.74,.46),(.48,.86,.14),(.49,.19,1)][i]
luz('AREA',(.49,-.25,1.83),[18,38,53][i],color,.88,grupo='f')
luz('POINT',p(.14,-.577,.55),[.25,.95,1.3][i],color,.064,grupo='f')
tomas(f'avispa{i}',spp,{'ojos':ojos,'fuego':[p(.09,-.436,.455),p(0,.69,.857)]})
