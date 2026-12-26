"""Soldado de terracota. Guardián de una tumba, de barro cocido y agrietado. 0: hoz en alto y escudo. 1: maza al hombro, andando.
Dentro no hay nadie: por las grietas sale la luz del espectro."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carne import *

i, spp, esc = [f(x) for f, x in zip((int, int, float), argumentos())]
random.seed(i+131)
u_ = random.uniform
V = Vector
t = Tropa((.42,.34,.24), (.045,.022,.014), cabeza=1.12, manos=1.40)
E, w = t.E, t.w
for lado, s in LADO.items():
    E.J['brazo.'+lado].location.x += s*.034
    E.J['cadera.'+lado].location.x += s*.018
E.J['raiz'].location.z -= (.055,.040)[i]
if i == 0:
    posar(E, {'raiz': (0,0,-10), 'lum1': (3,-3,-3), 'lum3': (3,-3,-3), 'torax': (5,-4,-5), 'cer1': (2,2,4), 'craneo': (2,3,14), 'mandibula': (0,0,0)})
    t.pisa('left', .285, -.20, 30)
    t.pisa('right', -.255, .10, -26)
    t.agarra('right', V((-.455,-.120,1.640)), V((.42,-.40,.82)), V((-1,.25,-.55)), 68)
    t.agarra('left', V((.340,-.400,1.135)), V((.10,-.05,1)), V((1,.35,-.45)), 68)
else:
    posar(E, {'raiz': (0,0,14), 'lum1': (4,2,2), 'lum3': (4,2,2), 'torax': (6,3,4), 'cer1': (0,0,-4), 'craneo': (0,-3,-16), 'mandibula': (0,0,0)})
    t.pisa('left', .200, .17, 20, 26)
    t.pisa('right', -.205, -.24, -12)
    t.agarra('right', V((-.330,-.250,1.215)), V((-.34,.42,.84)), V((-1,.25,-.65)), 68)
    t.agarra('left', V((.470,-.250,1.010)), V((.15,-1,.10)), V((.9,.6,-.7)), 62)
pe, nk = w('pelvis'), w('cer2')
Rz, Rt, Rc = t.giro('raiz'), t.giro('torax'), t.giro('craneo')
P, cara = t.pecho, t.cara
bajo = lambda x, y, z: pe+Rz@V((x,y,z))
VIOLETA = (.30,.12,1)

barro = ardiente('barro', (.400,.165,.062), VIOLETA, 1.3, 5.2, .012, .17)
placa = ardiente('barro de las placas', (.270,.100,.038), VIOLETA, .9, 4.2, .010, .17)
bronce = metal('bronce viejo', (.340,.215,.100), (.060,.115,.090), .42, .50)
verdin = metal('verdín', (.095,.175,.140), (.150,.070,.036), .72, .52)

# ---------- cuerpo macizo, con los rasgos apenas marcados
c = Carne()
for lado, s in LADO.items():
    ho, co, mu = w('brazo.'+lado), w('codo.'+lado), w('muneca.'+lado)
    c.bola(ho, .082)
    c.tramo(ho, co, .064, .052, .05)
    c.tramo(co, mu, .056, .038, .12)
    c.tramo(ho, P(s*.09,.0,1.34), .080, .090)
    c.mano(t, lado, 1.36)
    ca, ro, to = w('cadera.'+lado), w('rodilla.'+lado), w('tobillo.'+lado)
    c.tramo(ca, ro, .108, .078)
    c.tramo(ro, to, .080, .058, .10)
    pie = t.giro('tobillo.'+lado)
    c.tramo(to+pie@V((0,.028,-.018)), to+pie@V((s*.008,-.150,-.040)), .056, .046, 0, (1.10,1,.80), pie)
for z, r in ((1.08,.128),(1.16,.148),(1.24,.164),(1.31,.156),(1.36,.128)): c.bola(P(0,.004,z), r, (1.14,.80,.84), Rt)
c.tramo(P(0,-.004,1.10), bajo(0,0,.0), .124, .140, 0, (1.14,.84,1), Rz)
c.tramo(cara(0,.006,1.450), P(0,.012,1.370), .066, .078)
c.funde('cuerpo', barro, .0066, 6, 0, None, ((.050,.007),(.012,.0026)))
# Cara de estatua: ceño recto, nariz, bigote y perilla tallados.
c = Carne()
K = cara
c.bola(K(0,-.018,1.560), .092, (.86,1.04,1.12), Rc)
c.bola(K(0,-.046,1.500), .064, (.94,.94,1.10), Rc)
c.bola(K(0,-.078,1.456), .026)
for s in (-1,1):
    c.arco([K(s*.006,-.1070,1.5530), K(s*.032,-.1040,1.5610), K(s*.058,-.0820,1.5570)], .0098)
    c.arco([K(s*.024,-.0960,1.5060), K(s*.046,-.0800,1.5080), K(s*.062,-.0500,1.5120)], .0170)
    c.bola(K(s*.080,.010,1.525), .020, (.5,.95,1.9), Rc)
    c.arco([K(s*.004,-.1090,1.4900), K(s*.018,-.1070,1.4850), K(s*.034,-.0960,1.4760), K(s*.044,-.0850,1.4820)], .0060)
c.tramo(K(0,-.1060,1.5500), K(0,-.1230,1.5080), .0086, .0128)
c.arco([K(-.018,-.0980,1.4720), K(0,-.1060,1.4690), K(.018,-.0980,1.4720)], .0064)
c.tramo(K(0,-.0980,1.4580), K(0,-.0980,1.4220), .0100, .0040)
c.funde('cara', barro, .0030, 7, 0, None, ((.020,.0024),))
E.quitar('.')
ojos = []
for s in (-1,1):
    p = K(s*.0320,-.0985,1.5355)
    o = bola((0,0,0), 1)
    o.matrix_world = T(p)@Rc.to_4x4()@rot(0,s*10)@Matrix.Diagonal((.0165,.0070,.0062,1))
    o.data.materials.append(luminoso(f'ojo{s}', VIOLETA, 3.5))
    ojos.append(p+Rc@V((0,-.006,0)))

# ---------- coraza de láminas cosidas, hombreras, faldón de pliegues y cinto
def radio(z):
    k = [(1.02,.158,.122),(1.10,.160,.128),(1.20,.184,.146),(1.29,.192,.146),(1.36,.166,.124),(1.41,.118,.100)]
    for p, q in zip(k, k[1:]):
        if z <= q[0]:
            f = max(0,(z-p[0])/(q[0]-p[0]))
            return p[1]+(q[1]-p[1])*f, p[2]+(q[2]-p[2])*f
    return k[-1][1:]
for fila in range(7):
    z = 1.050+.046*fila
    rx, ry = radio(z)
    n = 18
    for k in range(n):
        a = 2*math.pi*(k+.5*(fila%2))/n
        if u_(0,1) < .045 and fila > 0: continue  # alguna se cayó
        d = Rt@V((math.cos(a)/rx,math.sin(a)/ry,-.12)).normalized()
        q = T(P(rx*1.02*math.cos(a), .004+ry*1.02*math.sin(a), z))@base(d,Rt@V((0,0,1))).to_4x4()@rot(u_(-3,3),u_(-3,3),u_(-3,3))
        bloque(q, (.062,.060,.013), placa, .28, .10, k+fila*20, 9)
        for x in (-1,1): remache(q@V((x*.016,.018,.008)), .0044, bronce)
aro(T(P(0,.006,1.405))@Rt.to_4x4()@Matrix.Diagonal((1.10,.96,1,1)), .112, .013, placa, .16, 44)
def faldon():
    vs, fs, nu, nv = [], [], 220, 26
    for j in range(nv+1):
        v = j/nv
        for k in range(nu):
            a = 2*math.pi*k/nu
            pl = (abs(((a*17/(2*math.pi))%1)-.5)*2)**1.4
            r = 1+(.028+.050*v)*(pl-.5)
            onda = .012*v*math.sin(a*3+i*2)
            vs.append(bajo((.168+.125*v**.9)*r*math.cos(a), (.138+.110*v**.9)*r*math.sin(a)+(.05*v if i else .01*v), .075-.445*v+onda))
    for j in range(nv):
        for k in range(nu): fs.append((j*nu+k, j*nu+(k+1)%nu, (j+1)*nu+(k+1)%nu, (j+1)*nu+k))
    o = objeto('faldón', vs, fs, barro)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .014
    borde = [vs[nv*nu+k] for k in range(0,nu,4)]
    tubo(borde+[borde[0]], .0110, verdin, n=220, seg=7, rug=.3)
faldon()
C_ = lambda a, z=0, r=1: bajo(.178*r*math.cos(a), .148*r*math.sin(a), .070+z)
redondo = lambda p: (p-V((pe.x,pe.y,p.z))).normalized()
tubo([C_(2*math.pi*j/18, 0, 1.0) for j in range(19)], .0300, placa, n=110, seg=9, plano=.34, normal=redondo, rug=.12)
q = T(C_(-1.57,0,1.08))@base(Rz@V((0,-1,0)),V((0,0,1))).to_4x4()
pieza(q, [(.001,.020),(.024,.018),(.040,.008),(.046,-.006),(.001,-.008)], bronce, 30, .003)
for k in range(3):
    a = -1.57+(k-1)*.36
    M_ = T(C_(a,-.030,1.20))@base(redondo(C_(a)),V((0,0,1))).to_4x4()
    bloque(M_@T((0,-.130,.004))@rot(-8), (.078,.270-.05*abs(k-1),.014), placa, .22, .08, k+3, 14)
    for z in (-.04,-.13,-.21+.04*abs(k-1)): remache(M_@V((0,z,.018+.02*abs(z))), .0088, bronce)
for lado, s in LADO.items():
    ho, co = w('brazo.'+lado), w('codo.'+lado)
    brazo = (co-ho).normalized()
    arriba = (Rt@V((s*.40,-.10,1))).normalized()
    for k in range(4):
        f = k/3
        d = (arriba*(1-.72*f)+brazo*.72*f+Rt@V((s*.20,-.04,0))).normalized()
        r = .104-.006*k
        q = T(ho+arriba*(.034-.026*f)+brazo*(.004+.105*f))@base(d,V((0,-1,0))).to_4x4()@Matrix.Diagonal((1.04-.10*f,1.18-.12*f,1,1))
        pieza(q, [(.001,r*.60),(r*.44,r*.56),(r*.82,r*.32),(r,-.004),(r*1.05,-.030),(r*.94,-.030),(r*.55,r*.30)], placa if k%2 == 0 else barro, 30, .005, k+s)
    a, b = w('codo.'+lado), w('muneca.'+lado)
    d, L = (b-a).normalized(), (b-a).length
    mw = T(a.lerp(b,.32))@base(d,V((0,-1,0))).to_4x4()
    pieza(mw, [(.056,0),(.070,.004),(.066,L*.20),(.057,L*.50),(.062,L*.56),(.048,L*.56)], placa, 30, .005, s)
    aro(mw@T((0,0,L*.06)), .0730, .008, bronce, .14, 32)
    ro, to = w('rodilla.'+lado), w('tobillo.'+lado)
    d = (to-ro).normalized()
    mw = T(ro.lerp(to,.16))@base(d,Rz@V((0,-1,0))).to_4x4()
    pieza(mw, [(.082,0),(.096,.005),(.094,.09),(.080,.22),(.082,.27),(.066,.27)], placa, 30, .006, s)
    for z, r in ((.010,.0985),(.250,.0850)): aro(mw@T((0,0,z)), r, .009, bronce, .13, 32)

# ---------- casco de tumba, con la cresta partida
C0 = T(K(0,-.004,1.588))@Rc.to_4x4()@rot(-5)
pieza(C0@Matrix.Diagonal((.92,1.10,1,1)), [(.001,.150),(.012,.146),(.026,.118),(.062,.094),(.094,.052),(.108,.004),(.112,-.022),(.100,-.022)], placa, 44, .004)
for z, r in ((-.014,.1140),(.030,.1035)): aro(C0@Matrix.Diagonal((.92,1.10,1,1))@T((0,0,z)), r, .009, bronce, .12, 44)
for k in range(12):
    a = 2*math.pi*k/12
    tubo([C0@V((.92*r_*math.cos(a),1.10*r_*math.sin(a),z_)) for r_, z_ in ((.110,.0),(.096,.054),(.064,.098),(.028,.121))], .0058, barro, n=20, seg=6, rug=.3, sem=k)
# Cubrenuca de láminas y carrilleras.
for k in range(9):
    a = math.pi*(-.02+1.04*k/8)
    q = T(C0@V((.108*math.cos(a),.124*math.sin(a),-.062)))@base(Rc@V((math.cos(a),math.sin(a),.22)),Rc@V((0,0,1))).to_4x4()
    bloque(q, (.050,.098,.014), placa, .26, .10, k+50, 10)
    remache(q@V((0,.030,.009)), .0052, bronce)
def cresta():
    """Abanico de barro. Le falta un pedazo."""
    for k in range(9):
        g = -64+16*k
        if k in ((6,) if i == 0 else (2,)): continue
        lo = .118-.010*abs(k-4)*(.5 if k < 4 else .8)
        q = C0@T((0,0,.118))@rot(0,g*.72,0)
        filo([(-.0125,.020),(-.0165,lo*.80),(0,lo),(.0165,lo*.80),(.0125,.020)], .012, barro if k%2 else placa, q, .30)
cresta()
pieza(C0@T((0,-.010,.126)), [(.001,.036),(.018,.032),(.030,.014),(.032,-.010),(.001,-.014)], bronce, 26, .002)

# ---------- armas
if i == 0:
    # Hoz de guerra: recta en el mango y curva en el filo.
    g0 = V((-.455,-.120,1.640))
    e_ = V((.42,-.40,.82)).normalized()
    S_ = T(g0)@base(e_,V((0,-1,.2))).to_4x4()
    tubo([S_@V((0,0,z)) for z in (-.130,.0,.120)], .0165, bronce, n=20, seg=10, rug=.10)
    remache(S_@V((0,0,-.142)), .0260, bronce)
    aro(S_@T((0,0,.118)), .0300, .010, bronce, .3, 26)
    fuera, dentro = [], []
    for k in range(26):
        v = k/25
        a = -.10+2.35*v
        r = .235
        cx, cz = -r+.004, .330
        ancho = .050*math.sin(math.pi*min(1,.30+.62*v))**.8*(1-v**6)+.002
        c_ = (cx+r*math.cos(a), cz+r*math.sin(a))
        n_ = (math.cos(a), math.sin(a))
        fuera.append((c_[0]+n_[0]*ancho*.62, c_[1]+n_[1]*ancho*.62))
        dentro.append((c_[0]-n_[0]*ancho*.38, c_[1]-n_[1]*ancho*.38))
    pts = [(-.014,.115),(.014,.115)]+fuera+dentro[::-1]
    vs, fs, m_ = [], [], len(fuera)
    for x, z in fuera: vs.append(S_@V((x,0,z)))
    for x, z in dentro: vs += [S_@V((x,.0085,z)), S_@V((x,-.0085,z))]
    for k in range(m_-1):
        a_, b_, c1, d1 = k, k+1, m_+2*k, m_+2*k+2
        fs += [(a_,b_,d1,c1), (b_,a_,c1+1,d1+1), (c1,d1,d1+1,c1+1)]
    objeto('hoz', vs, fs, bronce, suave=False)
    tubo([S_@V((0,0,.110)), S_@V((.004,0,.200)), S_@V((.004,0,.300))], .0125, bronce, n=16, seg=9)
    # Escudo ovalado con el astro tallado.
    cm = w('muneca.left')
    dir_ = V((.30,-1,.12)).normalized()
    Q = T(cm+dir_*.085+V((.010,0,.020)))@base(dir_,V((.06,0,1))).to_4x4()
    vs, fs, nu, nv = [], [], 72, 16
    for j in range(nv+1):
        f = j/nv
        for k in range(nu):
            a = 2*math.pi*k/nu
            surco = .006*math.sin(f*math.pi*5)**2
            mella = 1-(.10 if 3.65 < a < 3.95 and f > .82 else 0)
            vs.append(Q@V((.215*f*mella*math.cos(a), .330*f*mella*math.sin(a), .070*(1-f**2)+surco)))
    for j in range(nv):
        for k in range(nu): fs.append((j*nu+k, (j+1)*nu+k, (j+1)*nu+(k+1)%nu, j*nu+(k+1)%nu))
    o = objeto('escudo', vs, fs, barro)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .018
    borde = [vs[nv*nu+k] for k in range(0,nu,2)]
    tubo(borde+[borde[0]], .0135, verdin, n=150, seg=8, rug=.3)
    for k in range(8): filo([(-.017,.030),(0,(.215,.110,.140,.110)[k%4]),(.017,.030)], .016, placa, Q@T((0,0,.074))@rot(90,0,0)@rot(0,45*k,0), .4)
    pieza(Q@T((0,0,.070)), [(.001,.030),(.026,.024),(.040,.008),(.044,-.008)], bronce, 30, .002)
    luz_ = Q@V((0,0,.10))
else:
    g0, e_ = V((-.330,-.250,1.215)), V((-.34,.42,.84)).normalized()
    S_ = T(g0)@base(e_,V((-.3,-1,.2))).to_4x4()
    tubo([S_@V((0,0,z)) for z in (-.210,.10,.420)], .0175, bronce, n=30, seg=10, rug=.10)
    remache(S_@V((0,0,-.222)), .0290, bronce)
    for z in (.330,.560): aro(S_@T((0,0,z)), .0420, .012, bronce, .4, 28)
    pieza(S_@T((0,0,.445)), [(.030,-.105),(.062,-.080),(.074,-.020),(.074,.020),(.062,.080),(.030,.105),(.001,.110)], barro, 8, .003)
    for k in range(6):
        filo([(.060,-.080),(.118,-.030),(.118,.030),(.060,.080)], .022, placa, S_@T((0,0,.445))@rot(0,0,60*k), .35)
    luz_ = S_@V((0,-.10,.445))
# Pedazos que se le sueltan y no caen.
sitios = [w('brazo.left')+V((.10,-.02,.12)), K(.10,.0,1.68), bajo(-.30,-.05,-.20)] if i == 0 else [w('brazo.left')+V((.09,.0,.13)), K(-.12,.0,1.68), bajo(.32,.02,-.16)]
for p in sitios:
    for k in range(4):
        r = u_(.010,.024)
        q = T(p+V((u_(-.07,.07),u_(-.05,.05),u_(-.05,.09))))@Matrix.Rotation(u_(0,6.28),4,V((u_(-1,1),u_(-1,1),u_(-1,1))).normalized())
        bloque(q, (r*2.0,r*1.5,r*.8), barro, .4, .5, k*7+r*999, 10)

plato(alto=2.44, centro=1.06, res=(int(1040*esc),int(1090*esc)), cam_z=1.10, dist=5.4)
luz('AREA', (-1,-2.0,1.8), 135, (1,.84,.64), 1.0, (0,0,1.1))
luz('POINT', cara(0,-.24,1.54), .18, VIOLETA, .04, grupo='f')
luz('POINT', P(.02,-.42,1.20), .22, VIOLETA, .08, grupo='f')
luz('POINT', luz_+V((0,-.16,0)), .25, VIOLETA, .07, grupo='f')
luz('POINT', bajo(0,-.42,-.35), .18, VIOLETA, .08, grupo='f')
luz('AREA', (1.2,.9,1.6), 9, VIOLETA, .8, (0,0,1.1), grupo='f')
luz('AREA', (-1.2,.9,1.6), 9, VIOLETA, .8, (0,0,1.1), grupo='f')
tomas(f'terracota{i}', spp, {'ojos': ojos, 'fuego': [P(0,-.20,1.24)], 'pie': [(0,0,0)]})
