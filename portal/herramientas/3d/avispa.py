"""Avispa ninfa: todavía sin alas, con dos hoces en alto y el abdomen levantado sobre el lomo. El mismo cuerpo en tres estados del catálogo."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia([-42,-26,-55][i], i+83)
coraza = quitina('coraza', (.026,.010,.007), (.105,.034,.018), (.250,.105,.048), reflejo=.30)
canto = quitina('canto', (.075,.042,.022), (.250,.155,.080), (.470,.345,.200), (.30,.62), 44)
junta = quitina('juntura', (.008,.004,.003), (.030,.010,.007), (.070,.028,.018), (.24,.52), 38)
hoz = quitina('hoz', (.012,.001,.001), (.090,.005,.002), (.215,.014,.006), (.32,.60), 34, .45, .14)
carne = cuero_vivo('carne', (.290,.034,.021), (.060,.004,.003), .36, 46)
tendon = cuero_vivo('tendón', (.470,.225,.150), (.170,.030,.020), .34, 60)
cerda = quitina('cerda', (.020,.010,.006), (.060,.030,.016), (.140,.080,.045), (.40,.60), 60, .2, .2)
hueso = marfil('hueso', (.540,.440,.300), (.075,.036,.018))
azar = s.rng.uniform

def mancha(m, puntos, radio):
    """Sangre seca alrededor de esos puntos, con el borde comido por el ruido."""
    t, l = m.node_tree.nodes, m.node_tree.links
    b, N = t['Principled BSDF'], mat.N
    pos = N(t, 'ShaderNodeNewGeometry')
    cerca = None
    for p in puntos:
        d = N(t, 'ShaderNodeVectorMath', operation='DISTANCE')
        d.inputs[1].default_value = s.G@Vector(p)
        l.new(pos.outputs['Position'], d.inputs[0])
        if cerca:
            mi = N(t, 'ShaderNodeMath', operation='MINIMUM')
            l.new(cerca, mi.inputs[0]); l.new(d.outputs['Value'], mi.inputs[1])
        cerca = mi.outputs[0] if cerca else d.outputs['Value']
    ru = N(t, 'ShaderNodeTexNoise', inp={'Scale': 26, 'Detail': 7, 'Roughness': .68}); l.new(pos.outputs['Position'], ru.inputs['Vector'])
    pe = N(t, 'ShaderNodeMath', operation='MULTIPLY'); pe.inputs[1].default_value = .55; l.new(ru.outputs['Fac'], pe.inputs[0])
    su = N(t, 'ShaderNodeMath', operation='MULTIPLY_ADD'); su.inputs[1].default_value = .5/radio
    l.new(cerca, su.inputs[0]); l.new(pe.outputs[0], su.inputs[2])
    f = mat.rampa(t, (.56,(1,1,1)), (.66,(.55,.55,.55)), (.84,(0,0,0))); l.new(su.outputs[0], f.inputs[0])
    mx = N(t, 'ShaderNodeMix', data_type='RGBA'); l.new(f.outputs[0], mx.inputs[0])
    l.new(b.inputs['Base Color'].links[0].from_socket, mx.inputs[6]); mx.inputs[7].default_value = (.085,.0045,.0025,1)
    l.new(mx.outputs[2], b.inputs['Base Color'])
    br = N(t, 'ShaderNodeMix', data_type='FLOAT'); l.new(f.outputs[0], br.inputs[0])
    l.new(b.inputs['Roughness'].links[0].from_socket, br.inputs[2]); br.inputs[3].default_value = .27
    l.new(br.outputs[0], b.inputs['Roughness'])

# ---------- Tórax de carne, cintura de avispa y abdomen que sube y se vuelve hacia delante
def camino(puntos):
    c = curva([Vector(p) for p in puntos], 80)
    return lambda t: c[min(len(c)-1, max(0, round(t*(len(c)-1))))]
vientre = camino([(0,.075,.600), (0,.175,.640), (0,.350,.745), (0,.480,.925), (0,.480,1.115), (0,.375,1.240)])
gordo = lambda t: .040+.112*math.sin(math.pi*min(1,.06+.90*t))**.85*(1-.55*max(0,t-.50)/.50)
s.tramo((0,-.400,.640), (0,-.250,.650), .078, .116, 5)
s.tramo((0,-.250,.650), (0,-.060,.636), .116, .096, 6)
s.tramo((0,-.060,.636), (0,.080,.600), .080, .034, 7)
for x in (-1,1): s.tramo((x*.040,-.330,.680), (x*.072,-.100,.680), .050, .058, 6)
for k in range(12): s.bola(vientre(k/11), gordo(k/11)*.94, (1.10,1,1))
s.piel(carne, .0065, 2, ((.055,.030),(.018,.016)))
# Tendones: por los costados, y jirones que cuelgan entre las patas
for x in (-1,1):
    for k in range(9):
        z = .705-.017*k+azar(-.010,.010)
        s.cuerno([(x*azar(.070,.090),-.400+.010*k,z), (x*(.122+.006*math.sin(k*2)),-.270,z-.012), (x*(.112+.006*math.cos(k*3)),-.090+azar(-.03,.03),z-.020+azar(-.014,.014)), (x*.040,.060,.622-.006*k)], azar(.004,.012), [carne,carne,tendon][k%3], n=40, seg=7, rug=.35, potencia=.18)
for k in range(18):
    x, y = (-1)**k*azar(.02,.10), azar(-.36,.03)
    s.cuerno([(x,y,.575), (x*1.25+azar(-.02,.02),y+azar(-.02,.03),.510), (x*1.35+azar(-.03,.03),y+azar(-.03,.05),.510-azar(.05,.17))], azar(.006,.012), [carne,carne,tendon][k%3], n=16, seg=7, rug=.35, potencia=.7)
# Placas del lomo: el pronoto, dos escudos y los muñones de las alas que aún no tiene
for x in (-1,1):
    s.placa((x*.052,-.345,.728), (.066,.092,.046), coraza, rot(-14,x*30,x*8).to_3x3())
    s.placa((x*.060,-.215,.752), (.074,.098,.050), coraza, rot(-4,x*32,x*4).to_3x3())
    s.placa((x*.058,-.085,.722), (.066,.084,.044), coraza, rot(14,x*34,0).to_3x3())
    for y, z in ((-.262,.752),(-.128,.744),(-.008,.690)): s.placa((x*.056,y,z), (.064,.020,.044), canto, rot(0,x*32,0).to_3x3())
    for y, z, h in ((-.350,.772,.070),(-.235,.800,.095),(-.110,.774,.080)):
        s.cuerno([(x*.062,y,z-.02), (x*.085,y+.020,z+h*.50), (x*.092,y+.075,z+h)], .0150, canto, n=14, seg=8)
    for (y0, z0), l, a in (((-.205,.742),.250,30),((-.095,.715),.200,44)):
        d = Vector((x*math.sin(D(a)),math.cos(D(a)),.34)).normalized()
        m3 = base(d, Vector((0,0,1)))
        p = Vector((x*.098,y0,z0))
        s.placa(p+d*l*.46, (.050,.011,l*.52), canto, m3)
        for g in (-.55,0,.55): s.cuerno([p+m3@Vector((g*.030,.010,.02)), p+m3@Vector((g*.075,.014,l*.55)), p+m3@Vector((g*.040,.008,l*1.02))], .0062, coraza, n=16, seg=7, potencia=.45)
# Anillos del abdomen. Cada uno monta sobre el siguiente, con dos espinas a los lados
ANILLOS = 9
for k in range(ANILLOS):
    t = .13+.85*k/ANILLOS
    d = (vientre(min(1,t+.04))-vientre(max(0,t-.04))).normalized()
    fuera = Vector((0,d.z,-d.y))              # el lomo queda por la parte convexa de la curva
    m3 = base(d, fuera)
    r, c = gordo(t), vientre(t)
    paso = .74*.85/ANILLOS
    s.placa(c+d*.012, (r*1.17, r*1.05, paso*.80), coraza, m3@rot(-7,0,0).to_3x3())
    s.placa(c+d*paso*.52, (r*1.16, r*1.045, .0125), canto, m3@rot(-7,0,0).to_3x3())
    s.placa(c+d*paso*.72, (r*1.03, r*.95, .022), junta, m3)
    for x in (-1,1):
        q = c+Vector((x*r*1.08,0,0))
        s.cuerno([q-Vector((x*.02,0,0)), q+Vector((x*.045,0,0))+d*.020, q+Vector((x*(.070+.05*r/.15),0,0))+d*.085], .0165*(.6+r*3), hueso, n=16, seg=8)
        q = c+fuera*r*.98+Vector((x*r*.36,0,0))
        s.cuerno([q-fuera*.015, q+fuera*.032+d*.022, q+fuera*.040+d*.072], .0105, canto, n=12, seg=7)
# Cerdas largas, sembradas por el lomo y los costados
for k in range(150):
    t, a = azar(.14,.97), D(azar(-118,118))
    d = (vientre(min(1,t+.03))-vientre(max(0,t-.03))).normalized()
    n = Vector((0,d.z,-d.y))*math.cos(a)+Vector((1,0,0))*math.sin(a)
    q, l = vientre(t)+n*gordo(t)*1.02, azar(.07,.19)
    s.cuerno([q, q+n*l*.62+d*l*.16, q+n*l*.86+d*l*.62], .0026, cerda, n=9, seg=5, rug=0, potencia=.55)
# El aguijón sale de tres piezas y mira hacia delante, por encima del lomo
A = vientre(1)
s.placa(A+Vector((0,-.012,.010)), (.052,.056,.046), junta)
s.cuerno([A, A+Vector((0,-.085,.040)), A+Vector((0,-.190,.012)), A+Vector((0,-.262,-.085))], .0270, hoz, n=40, seg=12, rug=.06, potencia=.62)
for x in (-1,1): s.cuerno([A+Vector((x*.024,0,.006)), A+Vector((x*.056,-.070,.042)), A+Vector((x*.050,-.140,.036))], .0150, canto, n=18, seg=9)

# ---------- Cabeza: escudo ancho, dos ojos a los lados y las mandíbulas cruzadas
C, E = Vector((0,-.515,.640)), 1.24
cab = rot([14,18,10][i],[-5,6,-7][i],[10,8,16][i]).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))*E
s.esferas = []
def bulto(a, b, r0, r1, n=7, r3=(1,1,1)):
    for k in range(n): s.bola(K(*Vector(a).lerp(Vector(b),k/(n-1))), (r0+(r1-r0)*k/(n-1))*E, r3)
bulto((0,.070,.005), (0,.000,.022), .068, .078, 5, (1.25,.85,1))
bulto((0,-.030,.010), (0,-.078,-.092), .056, .032, 8, (1.10,.9,1))
for x in (-1,1):
    bulto((x*.020,-.062,.058), (x*.128,-.010,.090), .022, .013, 8)
    bulto((x*.122,-.018,-.046), (x*.044,-.074,-.096), .020, .019, 8)
    bulto((x*.030,.040,.070), (x*.090,.030,.050), .034, .026, 5)
s.piel(coraza, .0045, 2, ((.03,.008),(.009,.004)))
s.placa((0,-.425,.640), (.078,.050,.068), junta)
COLOR = [(1,.24,.02), (.42,1,.06), (.44,.13,1)][i]
lente = faceta('lente', (.010,.004,.003), COLOR, [5,4.5,6][i], 130)
lente.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .22
ojos = []
for x in (-1,1):
    s.placa(K(x*.104,-.022,.020), (.043*E,.048*E,.066*E), lente, cab@rot(-8,x*-16,x*20).to_3x3())
    ojos.append(s.G@K(x*.122,-.056,.024))
    q = [K(x*.050,-.074,-.080), K(x*.098,-.124,-.104), K(x*.084,-.196,-.140), K(x*.006,-.236,-.168)]
    s.cuerno(q, .0250*E, hueso, n=34, seg=11, potencia=.52)
    cq = curva(q, 13)
    for k in (5,7,9): s.cono(cq[k], cq[k]+(K(0,-.150,-.170)-cq[k]).normalized()*.036, .0085, hueso)
    s.cuerno([K(x*.018,-.092,-.108), K(x*.034,-.128,-.146), K(x*.014,-.146,-.196)], .0120*E, hoz, n=22, seg=8, potencia=.6)
    s.cuerno([K(x*.034,-.070,-.100), K(x*.074,-.096,-.170), K(x*.060,-.140,-.236)], .0060*E, junta, n=20, seg=8, potencia=.35)
    # Antenas acodadas, como las de una avispa
    s.cuerno([K(x*.030,-.066,.050), K(x*.052,-.110,.118), K(x*.080,-.122,.176)], .0110*E, junta, n=18, seg=9, potencia=.12)
    s.cuerno([K(x*.080,-.122,.176), K(x*.150,-.160,.262), K(x*.250,-.120,.330), K(x*.350,-.010,.350)], .0088*E, junta, n=44, seg=8, rug=.05, anillos=3, potencia=.40)
    for k in range(3): s.cuerno([K(x*(.020+.034*k),.000+.012*k,.082), K(x*(.032+.050*k),.050,.124), K(x*(.036+.062*k),.112,.146-.014*k)], .0125*E, canto, n=14, seg=8)

# ---------- Patas de hueso con las puntas manchadas: cuatro que la sostienen y dos que siegan
puntas = [K(0,-.236,-.168)]
def cadera(q, centro):
    """Donde la pata sale del cuerpo: un cono de caparazón sobre la carne."""
    a, b = Vector(centro), Vector(q)
    s.cuerno([a, a.lerp(b,.55)+Vector((0,0,-.012)), b.lerp(a,-.10)], .052, coraza, n=16, seg=11, rug=.10, potencia=.30)
def aristas(a, b, r):
    """Nervios a lo largo del hueso, para que la pata no sea un tubo liso."""
    a, b = Vector(a), Vector(b)
    m3 = base(b-a, Vector((0,0,1)))
    for k in range(5):
        g = D(72*k+azar(-14,14))
        n = m3@Vector((math.cos(g),math.sin(g),0))
        u, v = azar(.06,.22), azar(.72,.95)
        s.cuerno([a.lerp(b,u)+n*r*.62+Vector((0,.012,.020))*u*2, a.lerp(b,.5)+n*r*1.06+Vector((0,.012,.020)), a.lerp(b,v)+n*r*.52+Vector((0,.012,.020))*(1-v)*2], r*.27, hueso, n=22, seg=7, rug=.30, potencia=.25)
for x in (-1,1):
    e = .045*x*(1 if i == 0 else -1)
    for y0, y1, y2, y3, zr, ab in ((-.180,-.250,-.330,-.400,.930,0), (-.050,.150,.400,.520,.965,.03)):
        q = [Vector(k) for k in ((x*.140,y0,.575), (x*(.405+ab),y1+e,zr), (x*(.560+ab),y2+e,.330), (x*(.655+ab),y3+e,.012))]
        puntas.append(q[3])
        cadera(q[0], (x*.045,y0,.615))
        s.pata(q[:3], (.033,.024), hueso, junta, .52)
        s.placas(q[0], q[1], .036, (x*.55,-.45,.7), coraza, canto, 5)
        aristas(q[0], q[1], .033); aristas(q[1], q[2], .024)
        s.puas(q[0], q[1], (0,0,-1), 5, .040, .028, hueso, .30)
        s.puas(q[1], q[2], (-x*1,0,-.2), 8, .058, .022, hueso)
        s.puas(q[1], q[2], (x*1,0,.3), 5, .040, .022, hueso)
        s.placa(q[2], (.024,)*3, junta)
        # El pie es un garfio con sierra
        s.cuerno([q[2], q[2].lerp(q[3],.5)+Vector((x*.026,0,.012)), q[3]], .0235, hueso, n=30, seg=11, rug=.07, potencia=.45)
        s.puas(q[2], q[3], (-x*1,0,-.2), 6, .034, .017, hueso, .10, .72)
ALTO = [(1,.62),(1,.80),(1,.50)][i]
for x, sube in zip((1,-1), ALTO):
    a = Vector((x*.115,-.305,.660))
    b = Vector((x*(.300+.030*sube),-.270,.850+.170*sube))
    c = Vector((x*(.350+.060*sube),-.560+.070*sube,.800+.330*sube))
    cadera(a, (x*.040,-.300,.650))
    s.pata((a,b,c), (.033,.040), hueso, junta, .48)
    s.placas(a, b, .035, (x*.8,-.5,.3), coraza, canto, 4)
    s.placas(b, c, .042, (x*.8,.2,.8), coraza, canto, 5)
    aristas(a, b, .033); aristas(b, c, .040)
    s.puas(b, c, (0,-.15,-1), 7, .066, .036, hueso)
    s.puas(b, c, (x*.4,.3,1), 4, .050, .034, canto)
    s.placa(c, (.034,)*3, junta)
    p1 = c+Vector((x*.012,-.170,.010+.050*sube))
    p2 = c+Vector((-x*.030,-.255,-.140))
    p3 = c+Vector((-x*.105,-.235,-.350))
    s.filo((c, p1, p2, p3), .046, .015, hueso, x, 11)
    puntas.append(p3)
mancha(hueso, puntas, .30)

plato(alto=1.80, centro=.565, res=(int(930*esc),int(800*esc)), cam_z=1.24)
LUZ = [(1,.74,.46),(.48,.86,.14),(.49,.19,1)][i]
luz('AREA', (-1.6,-1.8,1.48), 62, (1,.84,.64), 1.35)
luz('AREA', (1.5,-1.0,.62), 20, (.70,.82,1), 1.0, (0,-.1,.55))
luz('AREA', (.62,.80,1.75), [30,62,88][i], LUZ, .80, (0,.05,.75), grupo='f')
luz('AREA', (-1.0,.75,1.0), [16,40,58][i], LUZ, .80, (0,.0,.65), grupo='f')
foco = s.G@K(0,-.170,-.120)
luz('POINT', foco+Vector((0,-.06,0)), [.22,.50,.70][i], LUZ, .04, (0,0,0), grupo='f')
tomas(f'avispa{i}', spp, {'ojos': ojos, 'fuego': [foco, s.G@A], 'pie': [(0,0,0)]})
