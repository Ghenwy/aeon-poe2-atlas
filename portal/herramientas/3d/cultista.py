"""Arquera cultista, de Freythorn. Máscara de cráneo de ciervo con su cornamenta, manto de plumas de cuervo, glasto en los brazos y un arco de ramas.
0: apunta al cielo para que llueva. 1: rodilla en tierra, tira de frente. A los pies, las vainas que dejan sus flechas."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *
from bestia import pelaje
from arena import granos

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+613)
u_, V = random.uniform, Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.04, manos=1.10)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x -= s*.002
    E.J['cadera.'+lado].location.x += s*.008
if i == 0:
    E.J['raiz'].location.z -= .060
    posar(E, {'raiz': (0,0,-6), 'pelvis': (-4,3,0), 'lum1': (-6,-3,-3), 'lum3': (-6,-3,-3), 'torax': (-8,-5,-7), 'cer1': (2,2,12), 'craneo': (9,2,26)})
    t.pisa('left', .300, -.190, 50)
    t.pisa('right', -.270, .150, -26)
    mano_, D_ = V((-.095,-.140,1.440)), V((.72,-.36,.56)).normalized()
    puño, U_ = mano_+D_*.552, V((-.60,-.10,.74))
    cL, cR = V((.55,.25,-1)), V((-1,.30,-.20))
else:
    E.J['raiz'].location.z -= .405
    posar(E, {'raiz': (0,0,-4), 'pelvis': (4,2,0), 'lum1': (-1,-2,-3), 'lum3': (-1,-2,-3), 'torax': (0,-3,-6), 'cer1': (0,2,14), 'craneo': (2,3,34)})
    t.pisa('left', .250, -.370, 26)
    t.pisa('right', -.200, .400, -14, 62)
    mano_, puño = V((-.085,-.165,1.060)), V((.580,-.400,1.120))
    D_, U_ = (puño-mano_).normalized(), V((-.20,-.05,1))
    cL, cR = V((.25,.55,-1)), V((-1,.30,.40))
U_ = (U_-D_*D_.dot(U_)).normalized()
t.agarra('left', puño, U_, cL, 62)
t.agarra('right', mano_, U_, cR, 64)
pe = w('pelvis')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, K = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
LUZ = (.42,.12,1)

piel = piel_pintada('piel', (.330,.225,.180), (.165,.098,.078), (.022,.062,.150), (.012,.030,.078), .44, 200, 48)
craneo_ = mat.hueso('cráneo de ciervo', claro=(.66,.58,.44), oscuro=(.19,.115,.060))
asta = mat.hueso('asta', claro=(.36,.255,.155), oscuro=(.085,.045,.024))
hondo = metal('cuenca', (.006,.003,.008), (.003,.002,.004), .8, .3)
cuero = metal('cuero', (.092,.050,.030), (.028,.015,.010), .58, .47)
negro = metal('cuero negro', (.040,.030,.028), (.013,.010,.010), .52, .48)
soga = metal('soga', (.30,.225,.125), (.095,.065,.036), .9, .5)
sayo = tela('sayo', (.060,.046,.040), (.018,.014,.013), .58)
sayo2 = tela('sayo morado', (.050,.026,.062), (.016,.009,.021), .64)
pelo_ = pelaje('melena', (0,(.006,.004,.004)), (.5,(.028,.016,.012)), (1,(.095,.055,.036)))
piel_ = pelaje('pellejo', (0,(.012,.009,.008)), (.45,(.055,.038,.028)), (1,(.190,.140,.100)))
pluma = pelaje('cuervo', (0,(.003,.003,.006)), (.45,(.010,.010,.022)), (.78,(.030,.026,.070)), (1,(.520,.480,.430)))
pluma.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .34
caña = metal('cañón', (.24,.21,.16), (.10,.08,.06), .5, .1)

# ---------- cuerpo: brazos al aire con glasto, jubón de cuero y piernas vendadas
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho+Rt@V((s*.002,0,.002)), .053)
    c.tramo(ho, co, .046, .036, .07)
    c.tramo(co, mu, .038, .0215, .12)
    c.tramo(ho, P(s*.050,.006,1.350), .052, .058)
    c.mano(t, lado, .92)
c.tramo(K(0,.006,1.470), P(0,.012,1.375), .044, .052)
c.bola(P(0,.0,1.350), .076, (1.10,.80,.8), Rt)
cuerpo = c.funde('cuerpo', piel, .0036, 9, 0, None, ((.034,.0016),))
ANCLA = {n+'.'+l: w(n+'.'+l) for n in ('brazo','codo','muneca') for l in LADO}
def glasto(q):
    """Aros, puntos y dedos azules. El cuello, entero."""
    for lado in LADO:
        for a, b, r in (('brazo','codo',.075),('codo','muneca',.060)):
            A, B_ = ANCLA[a+'.'+lado], ANCLA[b+'.'+lado]
            f = (q-A).dot(B_-A)/(B_-A).length_squared
            if a == 'codo' and f > .98: return 1 if f > 1.26 else 0
            if 0 <= f < 1 and (q-A.lerp(B_,f)).length < r:
                d = (B_-A).normalized()
                x = d.orthogonal().normalized()
                n = q-A.lerp(B_,f)
                g = math.atan2(n.dot(d.cross(x)), n.dot(x))
                if a == 'brazo': return 1 if abs(f-.50-.05*math.sin(3*g)) < .040 or abs(f-.68-.05*math.sin(3*g)) < .022 or abs(f-.86) < .018 else 0
                return 1 if abs(f-.16) < .035 or (abs(f-.33) < .035 and abs((g*4/math.pi)%1-.5) < .28) or .50 < f < .56 or abs(f-.72-.06*math.sin(4*g)) < .030 else 0
    return .75
pinta(cuerpo, glasto)
c = Carne()
for s in (-1,1):
    c.bola(P(s*.054,-.064,1.270), .045, (1.36,.70,1.20), Rt)
    c.tramo(P(s*.090,-.002,1.330), P(s*.064,-.004,1.120), .063, .053)
    c.tramo(P(s*.064,-.004,1.120), bajo(s*.084,0,.050), .053, .070)
    c.tramo(P(s*.090,.0,1.330), P(s*.070,.0,1.385), .058, .040)
c.tramo(P(0,-.020,1.330), P(0,-.024,1.110), .082, .073, 0, (1.15,.88,1), Rt)
c.tramo(P(0,-.022,1.120), bajo(0,-.010,.040), .075, .096, 0, (1.2,.86,1), Rz)
jubon = c.funde('jubón', cuero, .0046, 7, 0, None, ((.028,.006),(.009,.0018)))
c = Carne()
for lado, s in LADO.items():
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca+Rz@V((s*.008,0,.02)), ro, .092, .058, .04)
    c.tramo(ro, to, .058, .034, .05)
    pie = t.giro('tobillo.'+lado)
    c.tramo(to+pie@V((0,.024,-.022)), to+pie@V((s*.008,-.134,-.044)), .039, .029, 0, (1.10,1,.82), pie)
c.tramo(bajo(0,0,.08), bajo(0,0,-.05), .124, .122, 0, (1.14,.84,1), Rz)
c.funde('calzas', negro, .0056, 6, 0, None, ((.030,.009),(.010,.003)))
E.quitar('.')
B = malla(jubon, cuerpo)
frente = lambda x, z: B.ray_cast(P(x,-.30,z), Rt@V((0,1,0)))[0]
for k in range(7):      # los cordones del jubón
    z = 1.060+.029*k
    for a, b in ((-1,1),(1,-1)): tubo([frente(x,h)+Rt@V((0,-.004,0)) for x, h in ((a*.024,z),(0,z+.014),(b*.024,z+.029))], .0030, soga, n=16, seg=6)
for lado, s in LADO.items():
    ho, co, mu, ca, ro, to = (w(n+'.'+lado) for n in ('brazo','codo','muneca','cadera','rodilla','tobillo'))
    e, d, h = (co-ho).normalized(), (mu-co).normalized(), (to-ro).normalized()
    venda(co.lerp(mu,.58), co.lerp(mu,.93), .036, .029, cuero if lado == 'left' else negro, 8, .0092, s)
    venda(ho.lerp(co,.36), ho.lerp(co,.43), .053, .052, soga, 3, .0062, s)
    venda(ca.lerp(ro,.62), ro.lerp(to,.12), .076, .066, cuero, 6, .0140, s)
    # Polainas de pelo, atadas con cuerda.
    m_ = base(h, V((0,-1,0)))
    sup = lambda a, v, m_=m_, ro=ro, to=to: ro.lerp(to,.16+.74*v)+m_@V((math.sin(math.tau*a),math.cos(math.tau*a),0))*(.066-.018*v)
    tapiz(sup, piel_, 40, 10)
    pelambre(sup, lambda p, ro=ro, to=to, h=h: (p-ro-h*(p-ro).dot(h)).normalized(), 1500, lambda a, v: .060+.020*v, piel_, .42, .30, None, .0021)
    for f in (.24,.44,.64,.84): aro(T(ro.lerp(to,f))@m_.to_4x4(), .0730-.016*f, .0058, soga, .30, 30)

# ---------- máscara: un cráneo de ciervo, con su cornamenta
c = Carne()
c.bola(K(0,-.030,1.598), .088, (.98,1.02,.80), Rc)
c.tramo(K(0,-.092,1.585), K(0,-.222,1.448), .050, .0245, 0, (1.02,1,.84), Rc)
for s in (-1,1):
    c.arco([K(s*.020,-.122,1.590), K(s*.050,-.116,1.598), K(s*.078,-.082,1.586), K(s*.090,-.040,1.560)], .0135)
    c.arco([K(s*.088,-.040,1.556), K(s*.083,-.070,1.518), K(s*.060,-.120,1.494), K(s*.032,-.172,1.474)], .0128)
    c.tramo(K(s*.013,-.140,1.562), K(s*.011,-.236,1.452), .0110, .0075)
    c.tramo(K(s*.028,-.150,1.500), K(s*.018,-.226,1.440), .0150, .0105)
    c.tramo(K(s*.046,-.018,1.660), K(s*.056,-.014,1.700), .0200, .0170)
c.funde('máscara', craneo_, .0023, 5, 0, None, ((.013,.0022),))
for s in (-1,1):
    o = bola((0,0,0), 1); o.matrix_world = T(K(s*.0530,-.090,1.5470))@Rc.to_4x4()@rot(0,0,s*24)@Matrix.Diagonal((.0235,.0200,.0215,1)); o.data.materials.append(hondo)
    o = bola((0,0,0), 1); o.matrix_world = T(K(s*.0105,-.232,1.4620))@Rc.to_4x4()@rot(-46,0,0)@Matrix.Diagonal((.0062,.0050,.0200,1)); o.data.materials.append(hondo)
    for k in range(6):
        p = K(s*(.0400-.0040*k),-.150-.0135*k,1.484-.0085*k)
        bloque(T(p)@Rc.to_4x4()@rot(-30,s*10,0), (.0085,.0100,.0165), craneo_, .5, .1, k, 6)
# Tras la máscara no se ve la cara: solo sombra.
o = bola((0,0,0), 1); o.matrix_world = T(K(0,-.030,1.520))@Rc.to_4x4()@Matrix.Diagonal((.073,.066,.080,1)); o.data.materials.append(hondo); o.data.shade_smooth()
def rama(puntos, r, n=40): return tubo([K(*p) for p in puntos], lambda f: r*(1-f)**.55*(1+.10*math.sin(f*31))+.0010, asta, n=n, seg=12, rug=.13, sem=r*71)
for s in (-1,1):
    x = lambda a, b, c_: (s*a, b, c_)
    rama([x(.054,-.014,1.695), x(.110,.030,1.760), x(.205,.050,1.860), x(.262,.020,1.990), x(.235,-.040,2.115), x(.180,-.075,2.200)], .0175, 80)
    rama([x(.080,.004,1.728), x(.088,-.090,1.760), x(.075,-.150,1.835)], .0115)
    rama([x(.165,.044,1.820), x(.185,-.060,1.862), x(.170,-.125,1.955)], .0120)
    rama([x(.232,.040,1.905), x(.315,.030,1.960), x(.352,-.010,2.055)], .0115)
    rama([x(.262,.012,2.010), x(.330,-.020,2.085), x(.338,-.060,2.170)], .0100)
    rama([x(.240,-.030,2.090), x(.262,-.080,2.160), x(.246,-.120,2.225)], .0085)
    # Lo que cuelga de ellas: cordeles con huesecillos y plumas.
    for k, (a, b, h, lo) in enumerate(((.205,.050,1.852,.125),(.290,.034,1.940,.150),(.130,.034,1.776,.085))):
        p = K(s*a,b,h)
        q = p+V((u_(-.008,.008),0,-lo))
        cuerda([p, p.lerp(q,.5)+V((.004,0,0)), q], .0026, soga, 24, 2, 9)
        bloque(T(q)@rot(u_(-20,20),u_(-20,20),0), (.012,.012,.030), craneo_, .7, .2, k, 7)
        remache(p.lerp(q,.62), .0070, asta)
plumas = Plumas()
centro = K(0,0,1.545)
def nuca(a, v):
    g = math.tau*(.24+.52*a)
    b = D(20+96*v)
    return K(.086*math.sin(b)*math.sin(g), -.004-.104*math.sin(b)*math.cos(g), 1.556+.098*math.cos(b))
tapiz(nuca, pelo_, 60, 14, False)
pelambre(nuca, lambda p: (p-centro).normalized(), 2600, lambda a, v: .110+.230*v, pelo_, .40, .45, None, .0021)
for k in range(9):
    g = (k-4)*.30
    plumas.pon(K(.062*math.sin(g),.050,1.640-.022*abs(g)), Rc@V((math.sin(g)*1.3,.80,.62*math.cos(g))), Rc@V((u_(-.2,.2),-1,.4)), .190*u_(.85,1.15), .0225, .25, 38, lambda f: .10+.50*f+(.45 if f > .90 else 0))

# ---------- manto de plumas de cuervo sobre los hombros
def hombros(a, v):
    r, de = .078+.150*v, max(0,-math.sin(a))
    p = P(r*1.30*math.cos(a), .016+r*(.84+.06*de)*math.sin(a), 1.440-.050*v-.085*v*v-.030*de*v)
    return saca(B, p, .012)
tapiz(lambda a, v: hombros(math.tau*a, v), negro, 90, 14)
for fila, (v, n, lo, an) in enumerate(((.97,56,.230,.0270),(.72,50,.175,.0250),(.46,40,.150,.0230),(.22,30,.130,.0205))):
    for k in range(n):
        a = math.tau*(k+u_(-.3,.3)+.5*(fila%2))/n
        p = hombros(a, v)
        fu = (p-P(0,.012,1.36)); fu.z *= .3; fu.normalize()
        delante = max(0,-math.sin(a))
        # Cada pluma se tiende sobre el manto y levanta un poco la punta; las de abajo ya cuelgan.
        cae = (hombros(a, min(1,v+.06))-hombros(a, max(0,v-.06))).normalized()
        lado_ = cae.cross(fu).normalized()
        n_ = lado_.cross(cae).normalized()
        n_ = n_ if n_.dot(fu) > 0 else -n_
        plumas.pon(p+n_*.008, cae+n_*(.10+.05*(fila%2))+lado_*u_(-.12,.12)+V((0,0,-.55 if fila == 0 else -.05)), n_, lo*u_(.84,1.14)*(1-.30*delante), an*1.25, -.05 if fila else .10, 34, (lambda f: .12+.50*f+(.42 if f > .88 else 0)) if random.random() < .16 else (lambda f: .10+.56*f))
for v, m, r in ((.02,cuero,.0125),(.16,soga,.0062)):
    q = [hombros(math.tau*j/36, v)+V((0,0,.010)) for j in range(37)]
    tubo(q, r, m, n=150, seg=9, rug=.15)
for k in range(9):      # broche de huesos en el pecho
    a = -math.pi/2+(k-4)*.17
    p = hombros(a, .10)
    n = (p-P(0,.02,1.38)).normalized()
    s_ = p+n*.016
    tubo([s_, s_+n*.010+V((0,0,-.030)), s_+n*.004+V((0,0,-.066+.007*abs(k-4)))], lambda f: .0070*(1-f)**.6+.0004, craneo_, n=14, seg=8)

# ---------- cinto, sayo por capas y bolsas
C_ = lambda a, z=0, r=1: bajo(.152*r*math.cos(a), .122*r*math.sin(a), .080+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
cu = [bola(pe, .140, (1.08,.82,.9)), bola(bajo(0,0,-.10), .146, (1.08,.85,1))]
for lado in LADO: cu += [capsula(w('cadera.'+lado), w('rodilla.'+lado), .096), capsula(w('rodilla.'+lado), w('tobillo.'+lado), .082)]
if i == 1:      # el suelo, para que la tela se pose en él
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0,0,.004)); cu.append(bpy.context.object)
def gira(g, k=0): return lambda p, v: V((pe.x,pe.y,0))+Rz@(Matrix.Rotation(g,3,'Z')@V(p))+V((-.16*k*v**1.5,.12*k*v,0))
alto_ = pe.z+.090
manto(lambda v: (.150+.22*v,(.150+.20*v)*.86,alto_-(.74,.52)[i]*v,.05*v), sayo2, nu=130, nv=88, abre=lambda v: 34+8*v, sem=3+i, cuerpos=cu, fijos=lambda u, v: 1 if v < .04 else 0, cuadros=36, defo=gira(.12,1))
for g, lo, sem in ((math.pi+.9,.44,4),(math.pi-.95,.40,6),(.1,.42,8),(math.pi,.50,9)):
    manto(lambda v, lo=lo: (.160+.13*v,(.160+.12*v)*.86,alto_-lo*(1 if i == 0 else .84)*v,0), sayo, nu=52, nv=52, abre=lambda v: 142-4*v, sem=sem, cuerpos=cu, fijos=lambda u, v: 1 if v < .05 else 0, cuadros=34, defo=gira(g,.4))
quita(cu)
tubo([C_(math.tau*j/16, .010*math.sin(j*1.3), 1.10) for j in range(17)], .0240, cuero, n=110, seg=8, plano=.36, normal=redondo, rug=.1)
cuerda([C_(math.tau*j/24, -.028+.022*math.sin(math.tau*j/24+.6), 1.19) for j in range(25)], .0085, soga, 90, 3, 22)
bloque(T(C_(-1.62,.006,1.20))@Rz.to_4x4(), (.050,.018,.050), craneo_, .7, .12, 3, 12)
for a, h in ((-2.35,-.075),(-.50,-.085)):
    M_ = T(C_(a,h,1.28))@Rz.to_4x4()@rot(0,0,math.degrees(a)+90)
    bloque(M_, (.070,.044,.080), cuero, .45, .16, a, 16)
    remache(M_@V((0,-.030,.010)), .0075, craneo_)
# Carcaj de corteza en la cadera.
boca, culo = pe+Rz@V((-.215,.075,.090)), pe+Rz@V((-.330,.190,-.300))
d = (boca-culo).normalized()
Q, L = T(culo)@base(d,V((0,-1,0))).to_4x4(), (boca-culo).length
pieza(Q, [(.001,0),(.040,.004),(.047,.05),(.050,L*.6),(.056,L),(.050,L),(.044,L*.7),(.001,L*.65)], asta, 34, .010)
for f in (.12,.55,.95): aro(Q@T((0,0,L*f)), .0505+.007*f, .0095, cuero, .14, 34)
palo = metal('astil', (.115,.070,.040), (.042,.024,.015), .6, .5)
l_ = []
for k in range(10):
    a, r = math.tau*k/10+.3, .032 if k%3 else .012
    p = Q@V((r*math.cos(a),r*math.sin(a),L*.72))
    e = (d+V((u_(-.07,.07),u_(-.05,.05),0))).normalized()
    fin = p+e*(L*.28+u_(.13,.19))
    tubo([p,fin], .0034, palo, n=6, seg=7)
    x = e.cross(V((0,1,0))).normalized()
    for j in range(3):
        n = Matrix.Rotation(math.tau*j/3+a,3,e)@x
        l_.append((fin-e*.072+n*.004, e*.95+n*.28, e.cross(n), .072, (.2,.35,.95)[k%3]))
hojas(l_, pluma, .05, .17)

# ---------- el arco: dos ramas atadas, con puntas de asta. La cuerda y la flecha de caos
Pt = lambda u, d_, x=0: puño+U_*u+D_*d_+U_.cross(D_)*x
nudoso = metal('rama', (.098,.058,.034), (.034,.019,.012), .62, .47)
veta = luminoso('veta', LUZ, 1.8)
for s in (-1,1):
    pala = [Pt(s*.02,.004), Pt(s*.14,.022,.006*s), Pt(s*.31,.016,-.008*s), Pt(s*.47,-.050,.006*s), Pt(s*.60,-.140), Pt(s*.690,-.185), Pt(s*.765,-.165)]
    tubo(pala, lambda v: .0225*(1-.60*v**1.3)*(1+.14*math.sin(v*26)), nudoso, n=110, seg=12, rug=.22, plano=.74, normal=lambda p: D_)
    tubo(pala[-3:], lambda v: .0120*(1-.62*v), asta, n=30, seg=10, rug=.10)
    o = curva(pala, 100)
    for j in (15,33,52,70):
        venda(o[j-2], o[j+3], .0225-.0110*j/100, .0220-.0110*j/100, soga if j%2 else cuero, 4, .0050, j)
        e = (D_*u_(.6,1)+U_*s*u_(-.5,.5)+U_.cross(D_)*u_(-.7,.7)).normalized()
        tubo([o[j+5], o[j+5]+e*.030, o[j+5]+e*.052+U_*s*.018], lambda f: .0062*(1-f)**.6+.0005, nudoso, n=12, seg=8, rug=.2)
    tubo([p+D_*.0125+V((0,0,.002*math.sin(k*2))) for k, p in enumerate(o[12:78:5])], lambda v: .0032*math.sin(math.pi*v)**.6+.0003, veta, n=70, seg=6, rug=.6, sem=s)
    for k in range(3):
        plumas.pon(o[86]+D_*.004, -U_*s*.2+V((0,0,-1))+V((u_(-.3,.3),u_(-.2,.2),0)), D_, .120*u_(.8,1.15), .0165, .15, 26, lambda f: .10+.5*f+(.42 if f > .9 else 0))
venda(Pt(-.080,.004), Pt(.080,.004), .0195, .0195, cuero, 9, .0076, 2)
hilo = metal('cuerda', (.50,.45,.38), (.24,.19,.15), .7, .5)
for s in (-1,1): tubo([Pt(s*.735,-.178), mano_], .0022, hilo, n=30, seg=6)
apoyo = puño+U_*.036
Df = (apoyo-mano_).normalized()
fl = lambda v: mano_+Df*v
largo = (apoyo-mano_).length
tubo([fl(-.012), fl(largo+.150)], .0042, palo, n=20, seg=8)
hojas([(fl(.030)+n*.003, Df*.95+n*.24, Df.cross(n), .088, .25) for n in (Matrix.Rotation(math.tau*j/3+.5,3,Df)@U_ for j in range(3))], pluma, .04, .17)
S_ = T(fl(largo+.150))@base(Df,V((0,-1,.2))).to_4x4()
filo([(0,.170),(.016,.090),(.034,.030),(.044,-.030),(.018,-.004),(.008,.016),(-.008,.016),(-.018,-.004),(-.044,-.030),(-.034,.030),(-.016,.090)], .0095, luminoso('punta', LUZ, 1.15), S_, .5)
punta = S_@V((0,0,.060))
halo = luminoso('espectro', LUZ, 1.5)
x_ = Df.cross(V((0,0,1))).normalized()
y_ = Df.cross(x_)
for k in range(4):
    q, g0 = [], math.tau*k/4
    for j in range(28):
        f = j/27
        r = .010+(.034+.014*k)*math.sin(math.pi*min(1,f*1.05))**1.1*(1+.8*f)
        a = g0+f*(6.0+1.3*k)
        q.append(fl(largo+.235-f*(.52+.05*k))+(x_*math.cos(a)+y_*math.sin(a))*r)
    tubo(q, lambda v: .0026*math.sin(math.pi*min(1,v*.9+.1))**.8*(1-.6*v)+.0002, halo, n=90, seg=6, rug=.4, sem=k)
granos([fl(largo+.24-(f:=u_(0,1)**1.5)*.70)+V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))*(.016+.060*f) for _ in range(700)], halo, (.0010,.0034))
plumas.cierra(pluma, caña)

# ---------- las vainas que deja la lluvia de flechas
vivo = ardiente('vaina', (.070,.026,.110), LUZ, 5, 26, .05, .10)
petalo = ardiente('pétalo', (.085,.035,.140), LUZ, 1.8, 15, .035, .16)
raiz_ = metal('raicilla', (.060,.036,.070), (.022,.013,.026), .7, .5)
def vaina(x, y, r, sem):
    p = V((x,y,0))
    o = bola((0,0,0), 1); o.matrix_world = T(p+V((0,0,r*.72)))@Matrix.Diagonal((r*.56,r*.56,r*.74,1)); o.data.materials.append(vivo); o.data.shade_smooth()
    for capa_, (n, ab, al, an) in enumerate(((6,.62,1.42,.34),(8,.98,1.02,.36),(9,1.28,.62,.34))):
        for k in range(n):
            g = math.tau*(k+.5*(capa_%2))/n+sem
            f = V((math.cos(g),math.sin(g),0))
            z = V((0,0,1))
            tubo([p+f*r*.10, p+f*r*ab*.62+z*r*al*.30, p+f*r*ab*.95+z*r*al*.72, p+f*r*ab*(.72 if capa_ == 0 else 1.18)+z*r*al], lambda v, an=an: r*an*max(.02,math.sin(math.pi*(.10+.86*v)))**.9, petalo, n=20, seg=10, plano=.20, normal=lambda q, f=f: (f-z*.3).normalized(), rug=.06, sem=k)
    for k in range(16):
        g = u_(0,math.tau)
        f, h = V((math.cos(g),math.sin(g),0)), V((-math.sin(g),math.cos(g),0))
        lo = r*u_(1.2,2.3)
        tubo([p+f*r*.4+V((0,0,.010)), p+f*lo*.6+h*u_(-.3,.3)*r+V((0,0,.012)), p+f*lo+h*u_(-.6,.6)*r+V((0,0,.004))], lambda v: .0065*(1-v)**.7+.0008, raiz_, n=16, seg=6, rug=.3, sem=k)
    granos([p+V((random.gauss(0,.55)*r,random.gauss(0,.55)*r,r*(.8+abs(random.gauss(0,1.1))))) for _ in range(70)], halo, (.0012,.0036))
    luz('POINT', (x,y-.02,r*1.7), .5*(r/.1)**2, LUZ, .03, grupo='f')
for k, (x, y, r) in enumerate((((-.560,-.170,.098),(.640,.060,.112),(.560,-.420,.070)), ((-.560,-.060,.092),(.700,-.060,.110),(-.420,-.460,.066)))[i]): vaina(x, y, r, k+i)
ojos = []
for s in (-1,1):
    p = K(s*.0520,-.1070,1.5470)
    remache(p, .0075, luminoso(f'ojo{s}', LUZ, 5))
    ojos.append(p)

plato(alto=2.74, centro=1.21, res=(int((1160,1240)[i]*esc),int(1280*esc)), cam_z=1.20, dist=5.4)
luz('AREA', (-1.0,-2.1,1.9), 158, (1,.87,.70), 1.0, (0,0,1.1))
luz('AREA', (1.0,-2.2,.7), 22, (1,.88,.76), 1.0, (0,0,.7))
luz('POINT', punta+V((0,-.09,-.03)), 3.2, LUZ, .05, grupo='f')
luz('POINT', fl(largo*.66)+V((0,-.12,.05)), 1.8, LUZ, .07, grupo='f')
luz('POINT', K(.04,-.34,1.54), .30, LUZ, .07, grupo='f')
luz('AREA', (1.2,-.5,1.8), 14, LUZ, .8, (0,0,1.2), grupo='f')
luz('AREA', (-1.1,.8,1.8), 32, LUZ, .8, (0,0,1.2), grupo='f')
tomas(f'cultista{i}', spp, {'ojos': ojos, 'fuego': [punta], 'pie': [(0,0,0)]})
