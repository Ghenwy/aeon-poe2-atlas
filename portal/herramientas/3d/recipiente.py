"""Recipiente de espíritu. Un guiverno hecho de espíritu, con las alas en alto. Se le ve por los bordes y las vetas, y en el pecho lleva la vasija de la que sale."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bestia import *
import lib
lib.HOLGURA = 1.36  # de espaldas, la cola se acerca a la cámara

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
s = Bestia(-40, i+61)
u_ = random.uniform
C = Vector((0,-.80,1.50))
cab = rot(6,0,8).to_3x3()
K = lambda x, y, z: C+cab@Vector((x,y,z))
V = Vector

# ---------- cuerpo, cuello en S y cola que levanta la punta
s.tramo((0,.46,.70), (0,.14,.80), .175, .205, 8)
s.tramo((0,.14,.80), (0,-.20,.97), .205, .235, 8)
s.bola((0,-.24,1.00), .225, (.92,1,1.12))
for a, b, r0, r1 in ((V((0,-.30,1.10)),V((0,-.47,1.33)),.165,.112), (V((0,-.47,1.33)),V((0,-.60,1.47)),.112,.092), (V((0,-.60,1.47)),K(0,.05,.0),.092,.088)): s.tramo(a, b, r0, r1, 7)
cola = curva([(0,.46,.70),(-.01,.76,.57),(-.03,1.06,.37),(.0,1.38,.23),(.06,1.70,.20),(.10,1.96,.30),(.08,2.12,.50)], 60)
for k, p in enumerate(cola): s.bola(p, .150*(1-k/59)**.85+.016)
# Cabeza larga, con la boca abierta.
s.bola(K(0,.0,.012), .098, (.86,1.06,.92))
s.tramo(K(0,-.03,.012), K(0,-.300,-.020), .078, .040, 10)
s.tramo(K(0,-.03,-.055), K(0,-.245,-.165), .052, .025, 9)
s.bola(K(0,-.300,-.004), .036, (1,1,.8))
for x in (-1,1):
    s.tramo(K(x*.030,-.120,.062), K(x*.068,-.010,.070), .022, .030, 6)
    s.tramo(K(x*.062,-.010,-.020), K(x*.034,-.150,-.090), .032, .020, 6)
    # Patas traseras de ave.
    s.tramo((x*.150,.40,.68), (x*.235,.16,.44), .140, .084, 9)
    s.tramo((x*.235,.16,.44), (x*.225,.40,.20), .080, .046, 9)
    s.tramo((x*.225,.40,.20), (x*.225,.26,.055), .046, .044, 6)
garras = []
for x in (-1,1):
    o = V((x*.225,.25,.050))
    for g in (-1,0,1):
        a, b = o+V((g*.020,-.02,0)), o+V((g*.085,-.170+.03*abs(g),-.012))
        s.tramo(a, b, .034, .021, 6)
        garras.append((b, b+V((g*.030,-.085,-.030))))
    a, b = o+V((0,.05,0)), o+V((0,.14,-.012))
    s.tramo(a, b, .028, .018, 4)
    garras.append((b, b+V((0,.060,-.025))))

# ---------- alas: hombro, codo, muñeca y cuatro varillas
ALAS = {}
for x in (-1,1):
    ho, co = V((x*.185,-.16,1.12)), V((x*.500,.13,1.36))
    mu = V((x*.630,-.16,1.80))
    puntas = [V((x*1.30,-.02,1.96)), V((x*1.42,.34,1.46)), V((x*1.12,.60,1.04)), V((x*.66,.66,.84))]
    s.tramo(ho, co, .092, .056, 10, .10)
    s.tramo(co, mu, .056, .036, 11, .10)
    s.bola(mu, .042)
    garras.append((mu+V((x*-.01,-.02,.02)), mu+V((x*-.05,-.10,.09))))
    ALAS[x] = (ho, co, mu, puntas)
    for p in puntas:
        m = mu.lerp(p,.5)+V((0,.02,.075))
        q = curva([mu, m, p], 90)
        for k, c in enumerate(q): s.bola(c, .025*(1-k/89)**.7+.0070)


ESP, CLARO = (.40,.24,1), (.70,.58,1)
corazon = s.p(0,-.215,.985)
def espectral(nombre, dentro=.30, filo_=.95, vetas=1., escala=5.5, baja=(-.16,.20)):
    """Se ve en los bordes y en las vetas; de frente es casi aire. Cerca del suelo se deshace."""
    m = bpy.data.materials.new(nombre)
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    tc, ge, ca = N(n,'ShaderNodeTexCoord'), N(n,'ShaderNodeNewGeometry'), N(n,'ShaderNodeLayerWeight',inp={'Blend':.42})
    sp = N(n,'ShaderNodeSeparateXYZ'); l.new(ge.outputs['Position'], sp.inputs[0])
    gr = N(n,'ShaderNodeTexNoise',inp={'Scale':escala,'Detail':5,'Roughness':.62,'Distortion':1.1}); l.new(tc.outputs['Object'], gr.inputs['Vector'])
    # Vetas: donde el ruido pasa por el medio, como el humo.
    d = N(n,'ShaderNodeMath',operation='SUBTRACT'); d.inputs[1].default_value = .5; l.new(gr.outputs['Fac'], d.inputs[0])
    a = N(n,'ShaderNodeMath',operation='ABSOLUTE'); l.new(d.outputs[0], a.inputs[0])
    v = mat.rampa(n,(0,(1,1,1)),(.030,(.22,)*3),(.085,(0,0,0))); l.new(a.outputs[0], v.inputs[0])
    f = mat.rampa(n,(.10,(0,0,0)),(.55,(.16,)*3),(.92,(1,1,1))); l.new(ca.outputs['Facing'], f.inputs[0])
    vf = N(n,'ShaderNodeMath',operation='MULTIPLY_ADD'); vf.inputs[1].default_value = .75*vetas; l.new(v.outputs[0], vf.inputs[0]); l.new(f.outputs[0], vf.inputs[2])
    baja_ = N(n,'ShaderNodeMapRange',inp={1:baja[0],2:baja[1],3:0,4:1}); l.new(sp.outputs[2], baja_.inputs[0])
    hu = N(n,'ShaderNodeMath',operation='MULTIPLY_ADD'); hu.inputs[1].default_value = 1.6; hu.inputs[2].default_value = -.35; l.new(gr.outputs['Fac'], hu.inputs[0])
    su = N(n,'ShaderNodeMath',operation='ADD',use_clamp=True); l.new(baja_.outputs[0], su.inputs[0]); l.new(hu.outputs[0], su.inputs[1])
    pie = N(n,'ShaderNodeMath',operation='MULTIPLY',use_clamp=True); l.new(su.outputs[0], pie.inputs[0]); l.new(baja_.outputs[0], pie.inputs[1])
    e = N(n,'ShaderNodeMath',operation='MULTIPLY'); e.inputs[1].default_value = 2.6; l.new(vf.outputs[0], e.inputs[0])
    e2 = N(n,'ShaderNodeMath',operation='MULTIPLY'); l.new(e.outputs[0], e2.inputs[0]); l.new(pie.outputs[0], e2.inputs[1]); l.new(e2.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (*ESP,1)
    m['emite'] = 1
    al = N(n,'ShaderNodeMapRange',inp={1:0,2:1,3:dentro,4:filo_}); l.new(vf.outputs[0], al.inputs[0])
    al2 = N(n,'ShaderNodeMath',operation='MULTIPLY'); l.new(al.outputs[0], al2.inputs[0]); l.new(pie.outputs[0], al2.inputs[1])
    # Delante de la vasija se aclara, para que se vea lo que lleva dentro.
    di = N(n,'ShaderNodeVectorMath',operation='DISTANCE'); di.inputs[1].default_value = corazon; l.new(ge.outputs['Position'], di.inputs[0])
    ve = N(n,'ShaderNodeMapRange',inp={1:.17,2:.30,3:.16,4:1}); l.new(di.outputs['Value'], ve.inputs[0])
    al3 = N(n,'ShaderNodeMath',operation='MULTIPLY'); l.new(al2.outputs[0], al3.inputs[0]); l.new(ve.outputs[0], al3.inputs[1]); l.new(al3.outputs[0], b.inputs['Alpha'])
    c = mat.rampa(n,(.35,(.020,.014,.050)),(.70,(.085,.060,.190))); l.new(gr.outputs['Fac'], c.inputs[0]); l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .38
    h = N(n,'ShaderNodeBump',inp={'Strength':.5,'Distance':.010}); l.new(gr.outputs['Fac'], h.inputs['Height']); l.new(h.outputs[0], b.inputs['Normal'])
    return m
carne = espectral('espíritu', .50)
s.piel(carne, .0075, 7, ((.10,.014),(.030,.005)))

# Membranas: entre varilla y varilla, con el borde en arco y algo de comba.
tela_ = espectral('membrana', .16, .86, .85, 3.6)
def membrana(o, a, b, comba, arco, nu=26, nv=20):
    vs, fs = [], []
    n = (a-o).cross(b-o).normalized()
    for j in range(nu+1):
        for k in range(nv+1):
            v = k/nv
            u = j/nu*(1-arco*math.sin(math.pi*v))
            va, vb = o.lerp(a,u)+V((0,.02,.075))*4*u*(1-u)*.5, o.lerp(b,u)+V((0,.02,.075))*4*u*(1-u)*.5
            vs.append(s.G@(va.lerp(vb,v)+n*comba*math.sin(math.pi*v)*math.sin(math.pi*min(1,u*.8+.1))))
    for j in range(nu):
        for k in range(nv):
            q = j*(nv+1)+k
            fs.append((q, q+1, q+nv+2, q+nv+1))
    return objeto('membrana', vs, fs, tela_)
for x, (ho, co, mu, puntas) in ALAS.items():
    for k in range(3): membrana(mu, puntas[k], puntas[k+1], .060*x, .20)
    # Del ala al costado.
    lado = V((x*.150,.44,.80))
    membrana(co, puntas[3], lado, .045*x, .16)
    membrana(co, mu, puntas[3], .020*x, .05)
    membrana(ho, co, lado, .020*x, .10)

# ---------- cuernos, púas, dientes y garras, con más cuerpo que el resto
hueso = metal('cuerno', (.300,.260,.420), (.090,.070,.170), .34, .55)
for x in (-1,1):
    s.cuerno([K(x*.052,.040,.070), K(x*.105,.170,.150), K(x*.130,.330,.170), K(x*.105,.470,.245)], .030, hueso, anillos=1)
    s.cuerno([K(x*.076,.020,.010), K(x*.140,.110,.030), K(x*.165,.220,.085)], .018, hueso)
    for k in range(6):
        s.cono(K(x*(.022+.006*k),-.292+.034*k,-.040+.001*k), K(x*(.023+.006*k),-.300+.034*k,-.082+.004*k), .0085, hueso)
        s.cono(K(x*(.014+.005*k),-.236+.030*k,-.152+.013*k), K(x*(.015+.005*k),-.244+.030*k,-.112+.012*k), .0075, hueso)
for a, b in garras: s.cono(a, b, .0165, hueso, .20)
dorso = curva([K(0,.06,.095), (0,-.52,1.52), (0,-.40,1.38), (0,-.20,1.23), (0,.12,1.03), (0,.46,.90)], 15)
for k, p in enumerate(dorso): s.cono(p, p+V((0,.055+.012*math.sin(k),.080+.050*math.sin(math.pi*k/14))), .022, hueso, .10)
for k in range(9):
    p = cola[8+5*k]
    s.cono(p+V((0,0,.085*(1-k/11))), p+V((0,.02,.085*(1-k/11)+.055*(1-k/12))), .015, hueso)
filo([(-.004,-.02),(-.080,.09),(-.052,.150),(0,.290),(.052,.150),(.080,.09),(.004,-.02)], .010, hueso, s.G@T(cola[-1]-(cola[-1]-cola[-4]).normalized()*.045)@base(cola[-1]-cola[-4], V((1,-.5,0))).to_4x4())

# ---------- humo que se le escapa y la luz que lleva dentro
humo = espectral('humo', .02, .55, .5, 8, (-.05,.10))
hilos = []
for k in range(26):
    p = V((u_(-.16,.16), u_(-.10,.55), u_(.85,1.05))) if k < 10 else V((u_(-.30,.30), u_(-.05,.55), u_(.03,.12)))
    d = V((u_(-.10,.10), u_(.06,.22), u_(.10,.26)))
    lado = V((u_(-.12,.12), u_(-.05,.10), 0))
    hilos.append([s.G@q for q in (p, p+d*.7+lado, p+d*1.7-lado*.6, p+d*2.6+lado*.5)])
haz(hilos, lambda v: .026*math.sin(math.pi*min(1,v*.92+.05))+.001, humo, n=26, seg=9)
# La vasija: barro oscuro con grietas de luz, dentro del pecho.
barro = ardiente('vasija', (.070,.046,.040), (.62,.48,1), 5, 20, .032, .10)
urna = rev('vasija', [(.001,-.118),(.034,-.115),(.030,-.096),(.066,-.050),(.082,.005),(.072,.052),(.040,.080),(.032,.098),(.047,.114),(.040,.114),(.026,.094)], barro, rug=.003)
urna.location = corazon
urna.rotation_euler = (D(8),D(-10),0)
for z, r in ((-.028,.078),(.030,.080)): aro(T(corazon)@rot(8,-10)@T((0,0,z)), r+.003, .0055, metal('zuncho', (.62,.43,.20), (.20,.10,.03), .32, .6))
remache(corazon+V((0,0,.112)), .024, luminoso('boca', CLARO, 9))
brasa = luminoso('garganta', CLARO, 4)
o = bola((0,0,0), 1)
o.matrix_world = s.G@T(K(0,-.085,-.050))@cab.to_4x4()@Matrix.Diagonal((.030,.070,.022,1))
o.data.materials.append(brasa)
ojos = [s.ojo(K(x*.064,-.078,.050), .0135, (.86,.80,1), 26) for x in (-1,1)]
motas = luminoso('mota', CLARO, 8)
for k in range(70):
    a = u_(0,2*math.pi)
    remache(s.p(math.cos(a)*u_(.2,1.2), math.sin(a)*u_(.2,.8)+.1, u_(.05,1.5)), u_(.0020,.0060), motas)

plato(alto=2.36, centro=1.07, res=(int(1400*esc),int(1020*esc)), cam_z=1.25, dist=5.6)
luz('AREA', (-.9,-2.2,2.0), 90, (1,.86,.74), 1.2)
luz('POINT', corazon+V((0,-.13,.10)), 9, ESP, .05, grupo='f')
luz('POINT', s.G@K(0,-.12,-.05), 2.0, ESP, .03, grupo='f')
luz('AREA', (.9,-.5,2.2), 40, ESP, 1.0, (0,0,1), grupo='f')
luz('AREA', (-1.4,.5,1.4), 40, ESP, .9, (0,0,1), grupo='f')
tomas(f'recipiente{i}', spp, {'ojos': ojos[:1], 'fuego': [corazon], 'pie': [(0,0,0)]})
