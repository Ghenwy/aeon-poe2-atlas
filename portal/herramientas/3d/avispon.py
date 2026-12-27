"""Avispas que vuelan, para la nube del Druida. 0: la Avispa abrumadora, ámbar y negra, que baja a picar. 1: el Enjambre de plaga, oscuro y con la cola hinchada."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia([-34, 30][i], i+719)
V, u_ = Vector, random.uniform
LUZ = (.49,.19,1)
negro = quitina('negro', (.006,.006,.008), (.020,.018,.020), (.062,.052,.046), (.18,.46), 34, .45, .55)
vivo = quitina('anillo', *[((.150,.040,.006), (.400,.150,.018), (.640,.330,.060)), ((.020,.028,.012), (.080,.098,.034), (.230,.225,.090))][i], (.20,.50), 30, .40, .50)
pata_ = quitina('pata', *[((.050,.016,.006), (.200,.070,.014), (.420,.190,.050)), ((.014,.012,.012), (.050,.044,.036), (.130,.115,.080))][i], (.24,.52), 40, .45)
hueso_ = quitina('filo', (.080,.056,.034), (.260,.200,.120), (.500,.420,.270), (.28,.56), 44)
lente = faceta('lente', (.010,.006,.012), (.40,.10,1), 4.5)
dentro = luminoso('dentro', (.38,.09,1), 1.25)
pelo_ = pelaje('pelusa', *[((0,(.020,.010,.006)), (.45,(.190,.085,.020)), (1,(.620,.390,.130))), ((0,(.008,.009,.007)), (.45,(.055,.060,.030)), (1,(.240,.235,.130)))][i])

def placa(c, r, m, m3=None):
    o = bola((0,0,0), 1)
    o.matrix_world = s.G@T(c)@(m3.to_4x4() if m3 else Matrix.Identity(4))@Matrix.Diagonal((*r,1))
    o.data.materials.append(m)
    o.data.shade_smooth()

# ---------- cola en anillos, con la luz asomando entre uno y otro
c = curva([V(p) for p in [((0,.17,1.12),(0,.33,1.10),(0,.52,.98),(0,.58,.74),(0,.46,.52),(0,.24,.42)), ((0,.17,1.12),(0,.34,1.17),(0,.58,1.18),(0,.80,1.08),(0,.95,.88),(0,.97,.66))][i]], 90)
cola = lambda t: c[min(89, max(0, round(t*89)))]
gordo = [lambda t: .036+.150*math.sin(math.pi*min(1,.06+.90*t))**.80*(1-.34*t), lambda t: .034+.196*math.sin(math.pi*min(1,.03+.86*t))**1.25][i]
placa(cola(.02), (.034,.070,.034), negro)
ANILLOS = 8
for k in range(ANILLOS):
    t = .13+.80*k/(ANILLOS-1)
    d = (cola(t+.04)-cola(t-.04)).normalized()
    m3 = d.to_track_quat('Z','X').to_matrix()
    g, paso = gordo(t), .80/(ANILLOS-1)*(c[0]-c[-1]).length*1.45
    placa(cola(t+.035), (g*.90, g*.86, paso*.72), dentro, m3)                          # lo encendido
    placa(cola(t), (g, g*.95, paso*.60), negro if k%2 else vivo, m3)                   # el anillo
    placa(cola(t)-d*paso*.16, (g*1.035, g*.985, paso*.26), vivo if k%2 else negro, m3) # y su canto
    for x in (-1,1):    # púas cortas a los lados
        n = (m3@V((x,0,0)))
        q = cola(t)+n*g*.92
        s.cono(q, q+n*.050+d*.030, .0120, hueso_)
fin, d = cola(1), (cola(1)-cola(.92)).normalized()
frente = V((0,-1,0))
s.cuerno([fin-d*.05, fin+d*.050, fin+d*.120+frente*.045, fin+d*.150+frente*.140], .030, hueso_, n=40, seg=12, potencia=.62)
if i == 1:      # la bolsa de la plaga, con sus bultos encendidos
    bulto = ardiente('bulto', (.070,.060,.030), LUZ, 5, 20, .05, .12)
    for k in range(26):
        t = u_(.40,.86)
        a = u_(0, math.tau)
        d_ = (cola(t+.04)-cola(t-.04)).normalized()
        m3 = d_.to_track_quat('Z','X').to_matrix()
        r = u_(.018,.042)
        placa(cola(t)+m3@V((math.cos(a),math.sin(a),0))*gordo(t)*.96, (r,r,r), bulto)

# ---------- tórax con pelusa y cabeza
s.bola((0,.000,1.120), .150, (.98,1.15,1.02))
s.bola((0,-.105,1.110), .118, (1.02,1,1.04))
s.bola((0,.100,1.150), .105, (1,1.05,.90))
s.piel(negro, .0070, 4, ((.05,.006),(.014,.002)))
s.pelo([5200,3600][i], pelo_, lambda P, N: .030+.034*np.clip(N[:,2]+.4,0,1), lambda P, N: np.stack([P[:,0]*0, P[:,0]*0+1, P[:,0]*0-.25], 1), lambda P, N: np.clip(.35+.5*N[:,2],0,1), lambda P, N: (P[:,1] < .15).astype(float)*.95, alza=.62, grueso=.55)
C = V((0,-.285,1.085))
cab = rot([14,-6][i],[-7,8][i],[9,-10][i]).to_3x3()
K = lambda x, y, z: C+cab@V((x,y,z))
s.tramo((0,-.16,1.10), (0,-.24,1.090), .052, .046, 5)
s.esferas = s.esferas[-5:]
s.bola(K(0,.010,.030), .088, (1.12,.74,.98))
s.bola(K(0,-.036,-.050), .062, (1.05,.72,1.10))
for x in (-1,1): s.tramo(K(x*.020,-.056,.050), K(x*.092,-.028,.090), .020, .013, 6)
s.piel(vivo, .0046, 4, ((.03,.004),(.010,.0016)))
ojos = []
for x in (-1,1):
    placa(K(x*.086,-.010,.028), (.040,.058,.080), lente, cab@rot(0,x*10,x*22).to_3x3())
    ojos.append(s.G@K(x*.104,-.056,.034))
    # Mandíbulas en tenaza, abiertas
    q = [K(x*.036,-.066,-.086), K(x*.078,-.112,-.118), K(x*.074,-.152,-.160), K(x*.022,-.168,-.196)]
    s.cuerno(q, .0230, hueso_, n=30, seg=10, potencia=.58)
    cq = curva(q, 13)
    for k in (5,7,9): s.cono(cq[k], cq[k]+(K(0,-.140,-.165)-cq[k]).normalized()*.026, .0060, hueso_)
    # Antenas en codo
    s.cuerno([K(x*.026,-.070,.052), K(x*.062,-.150,.150), K(x*.082,-.190,.176)], .0120, negro, n=22, seg=9, potencia=.12)
    s.cuerno([K(x*.080,-.188,.174), K(x*.140,-.300,.160), K(x*.200,-.400,.080), K(x*.240,-.460,-.030)], .0115, negro, n=40, seg=9, potencia=.30, anillos=1)
for x, z in ((0,.108),(-.020,.094),(.020,.094)): placa(K(x,-.040,z), (.0085,)*3, lente)

# ---------- patas que cuelgan: las de delante, listas para agarrar
def pata(puntos, radios):
    for (a, b), r in zip(zip(puntos, puntos[1:]), radios):
        a, b = V(a), V(b)
        tubo([s.G@a, s.G@(a.lerp(b,.5)+V((0,.006,.014))), s.G@b], lambda f, r=r: r*(.72+.42*math.sin(math.pi*min(1,f*.9+.08))), pata_, n=24, seg=11, rug=.07)
        placa(a, (r*.98,)*3, negro)
for x in (-1,1):
    e = .035*x*(1-2*i)
    for q, r in ((((x*.085,-.100,1.020), (x*.260,-.290+e,1.050), (x*.215,-.480+e,.860), (x*.150,-.560+e,.720)), (.034,.024,.013)),
                 (((x*.105,-.010,1.000), (x*.330,-.060-e,1.000), (x*.340,-.130-e,.730), (x*.300,-.230-e,.560)), (.034,.024,.013)),
                 (((x*.095,.085,1.005), (x*.300,.200+e,1.040), (x*.350,.290+e,.690), (x*.330,.240+e,.430)), (.038,.026,.014))):
        pata(q, r)
        a, b = V(q[1]), V(q[2])
        for k in range(5): s.cono(a.lerp(b,.2+.15*k), a.lerp(b,.26+.15*k)+V((x*.012,.040,-.012)), .0070, negro)
        for g in (-1,1): s.cuerno([q[3], V(q[3])+V((g*.020,-.030,-.030)), V(q[3])+V((g*.012,-.056,-.046))], .0080, negro, n=12, seg=8)

# ---------- cuatro alas de membrana, con sus nervios
def membrana():
    m = bpy.data.materials.new('membrana')
    t, l = mat.nodos(m)
    b, N = t['Principled BSDF'], mat.N
    uv = N(t, 'ShaderNodeUVMap')
    ce = N(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', inp={'Scale': .62, 'Randomness': .8}); l.new(uv.outputs[0], ce.inputs['Vector'])
    ru = N(t, 'ShaderNodeTexNoise', inp={'Scale': .5, 'Detail': 6, 'Roughness': .6}); l.new(uv.outputs[0], ru.inputs['Vector'])
    red = mat.rampa(t, (.0,(1,1,1)), (.030,(.75,.75,.75)), (.075,(0,0,0))); l.new(ce.outputs['Distance'], red.inputs[0])
    base = mat.rampa(t, (.30, [(.110,.040,.010),(.026,.030,.016)][i]), (.70, [(.460,.230,.070),(.200,.200,.105)][i])); l.new(ru.outputs['Fac'], base.inputs[0])
    mx = N(t, 'ShaderNodeMix', data_type='RGBA'); l.new(red.outputs[0], mx.inputs[0]); l.new(base.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.018,.012,.010,1)
    l.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .16
    b.inputs['Specular IOR Level'].default_value = .7
    # Entre nervio y nervio se ve a través, y el canto está algo comido
    al = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD')
    l.new(red.outputs[0], al.inputs[0]); al.inputs[1].default_value = .55; al.inputs[2].default_value = [.34,.42][i]
    at = N(t, 'ShaderNodeAttribute', attribute_name='borde')
    ma = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD'); ma.inputs[1].default_value = [.30,.56][i]; l.new(at.outputs['Fac'], ma.inputs[0]); l.new(ru.outputs['Fac'], ma.inputs[2])
    gt = N(t, 'ShaderNodeMath', operation='LESS_THAN'); gt.inputs[1].default_value = .98; l.new(ma.outputs[0], gt.inputs[0])
    mu = N(t, 'ShaderNodeMath', operation='MULTIPLY'); l.new(al.outputs[0], mu.inputs[0]); l.new(gt.outputs[0], mu.inputs[1])
    l.new(mu.outputs[0], b.inputs['Alpha'])
    return m
AVISPA = (membrana(), negro, [(0,.020),(.12,.070),(.34,.165),(.58,.235),(.78,.245),(.91,.165),(.97,.080),(1,.010)], [(0,.020),(.30,.030),(.70,.034),(.92,.020),(1,.006)],
          ((0,0,.0140,1.0), (.10,.10,.0085,.97), (.26,.40,.0060,.90), (.40,.66,.0050,.80), (.55,.95,.0042,.62)))
for x in (-1,1):
    e = [0, .12][i]
    s.ala((x*.075,-.020,1.235), (x*(.86+e),.30,.62-1.1*e), 1.18, 1.25, (x*.10,-1,.45), .20, x, 5+x+i, *AVISPA)
    s.ala((x*.085,.060,1.215), (x*(.98+e),.56,.20-.9*e), .86, 1.10, (x*.10,-1,.40), .26, x, 11+x+i, *AVISPA)

plato(alto=2.14, centro=1.02, res=(int(1340*esc),int(1060*esc)), cam_z=1.30, dist=5.4)
luz('AREA', (-1.5,-2.5,2.4), 120, (1,.88,.70), 1.2, (0,0,1.0))
luz('AREA', (1.5,-1.6,.8), 28, (.80,.92,.80), 1.0, (0,0,.9))
luz('AREA', (.9,1.1,2.1), 46, LUZ, 1.0, (0,.1,1.1), grupo='f')
luz('AREA', (-1.4,.9,1.0), 34, LUZ, .9, (0,.1,.9), grupo='f')
foco = cola(.55)
tomas(f'avispon{i}', spp, {'ojos': ojos, 'fuego': [s.G@foco], 'pie': [(0,0,0)]})
