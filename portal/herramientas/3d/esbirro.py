"""Esqueletos de tropa: manos que agarran, pies que pisan y paño al cuello."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util2 import *
from piezas import *
LADO = {'left': 1, 'right': -1}


class Tropa:
    """Esqueleto en pie. Las manos y los pies se colocan por su destino, no por ángulos."""
    def __init__(s, claro, oscuro, cabeza=1.1, manos=1.2):
        s.H, s.hueso = base_huesos(claro, oscuro)
        s.E = Esqueleto(s.H)
        s.E.J['craneo'].scale = (cabeza,)*3
        for lado in LADO:
            s.E.J['muneca.'+lado].scale = (manos,)*3
            # rig.py pone la cadera junto a la rodilla. No se cambia allí: movería las figuras ya publicadas.
            femur = [v.co for v in s.H[lado+' femur'].data.vertices]
            alto = max(v.z for v in femur)
            cabeza_femur = [v for v in femur if v.z > alto-.05 and abs(v.x) < .092]
            s._centro('cadera.'+lado, sum(cabeza_femur, Vector())/len(cabeza_femur))
        s.suela = s.E.P['tobillo.left'][0].z - min(v.co.z for v in s.H['left calcaneus'].data.vertices)

    def _centro(s, n, p):
        """Cambia el centro de giro de una articulación sin mover ningún hueso."""
        viejo, padre = s.E.P[n]
        s.E.P[n] = (p, padre)
        s.E.J[n].location += p-viejo
        for h in s.E.J[n].children:
            h.location -= p-viejo
        bpy.context.view_layer.update()

    def w(s, n):
        return s.E.J[n].matrix_world.translation.copy()

    def giro(s, n):
        return s.E.J[n].matrix_world.to_3x3().normalized()

    def orienta(s, n, m3):
        """Da a la articulación una orientación del mundo."""
        j = s.E.J[n]
        padre = j.parent.matrix_world.to_3x3().normalized()
        j.rotation_mode = 'QUATERNION'
        j.rotation_quaternion = (padre.inverted() @ m3).to_quaternion()
        bpy.context.view_layer.update()

    def _dos_huesos(s, a, b, c, destino, codo, reposo, torsion=None):
        """Dobla a-b-c hasta que c llega al destino, con b hacia codo. reposo: hacia dónde mira b sin doblar."""
        P = s.E.P
        l1, l2 = (P[b][0]-P[a][0]).length, (P[c][0]-P[b][0]).length
        o = s.w(a)
        d = destino-o
        largo = min(d.length, (l1+l2)*.999)
        d = d.normalized()
        x = (l1*l1+largo*largo-l2*l2)/(2*largo)
        lado = (codo-d*d.dot(codo)).normalized()
        m = o+d*x+lado*math.sqrt(max(0, l1*l1-x*x))
        for j, k, va, mira in ((a, b, m-o, lado), (b, c, o+d*largo-m, lado+torsion if torsion else lado)):
            s.orienta(j, base(va, mira) @ base(P[k][0]-P[j][0], reposo).transposed())

    def pisa(s, lado, x, y, punta=0, talon=0):
        """Planta el pie en (x, y) con la punta girada y el talón levantado, en grados."""
        s._dos_huesos('cadera.'+lado, 'rodilla.'+lado, 'tobillo.'+lado,
                      Vector((x, y, s.suela+.115*math.sin(D(talon)))), Vector((math.sin(D(punta)), -math.cos(D(punta)), .15)),
                      Vector((0, -1, 0)))
        s.orienta('tobillo.'+lado, (rot(0, 0, punta)@rot(talon)).to_3x3())

    def agarra(s, lado, punto, eje, codo, dedos=62, pulgar_arriba=True):
        """Cierra el puño sobre un mango que pasa por punto con la dirección eje."""
        posar(s.E, puno(lado, dedos))
        mu, P = 'muneca.'+lado, s.E.P
        inv = s.E.J[mu].matrix_world.inverted()
        esc = s.E.J[mu].scale.x
        palma = inv @ s.palma(lado)
        nudillos = P['d10.'+lado][0]-P['d40.'+lado][0]
        frente = P['d20.'+lado][0]-P[mu][0]
        eje = eje.normalized()*(1 if pulgar_arriba else -1)
        ante = punto-s.w('brazo.'+lado)
        for _ in range(8):
            r = base(eje, ante) @ base(nudillos, frente).transposed()
            s._dos_huesos('brazo.'+lado, 'codo.'+lado, mu, punto-r@(palma*esc), codo, Vector((0, 1, 0)),
                          (r@Vector((0, 1, 0)))*.9)
            ante = s.w(mu)-s.w('codo.'+lado)
        s.orienta(mu, r)
        return (s.palma(lado)-punto).length

    def palma(s, lado):
        """Centro del hueco que deja el puño."""
        return sum((s.w(f'd{d}1.'+lado) for d in range(1, 5)), Vector())*.15+s.w('d02.'+lado)*.4

    def cara(s, x, y, z):
        """Punto del cráneo en coordenadas de reposo."""
        return s.E.J['craneo'].matrix_world @ (Vector((x, y, z))-s.E.P['craneo'][0])

    def pecho(s, x, y, z):
        """Punto del tórax en coordenadas de reposo."""
        return s.E.J['torax'].matrix_world @ (Vector((x, y, z))-s.E.P['torax'][0])

    def ojos(s):
        return [s.cara(x, -.105, 1.545) for x in (-.031, .031)]

    def faja(s, m, z, inclina, giro, ancho, sube=0, sem=0):
        """Una vuelta de tela alrededor de las costillas."""
        q = []
        for k in range(25):
            a = 2*math.pi*k/24
            zz = z+math.tan(D(inclina))*.15*math.cos(a-giro)+sube*k/24
            r = .118+.052*math.sin(math.pi*min(1, max(0, (1.44-zz)/.42))**.7)+.003*(sem % 3)
            q.append(s.pecho(r*1.03*math.cos(a), .012+r*.88*math.sin(a), zz))
        centro = s.pecho(0, .012, z)
        return tubo(q, ancho, m, n=90, seg=8, plano=.22, normal=lambda p: (p-centro).normalized(), rug=.7, sem=sem)

    def abre(s, lado, giro=0, inclina=0, dedos=14):
        """Mano abierta con la palma hacia quien mira y los dedos arriba."""
        posar(s.E, puno(lado, dedos))
        s.orienta('muneca.'+lado, (rot(inclina, 0, giro)@rot(0, 180)).to_3x3())
        return s.palma(lado)

    def cuerpos(s, piernas=True, brazos=()):
        """Volúmenes invisibles contra los que cae la tela."""
        c = [bola(s.w('pelvis'), .148, (1.02, .74, .9)), bola(s.pecho(0, .0, 1.24), .152, (1, .74, 1.2))]
        for lado in LADO:
            if piernas:
                c += [capsula(s.w('cadera.'+lado), s.w('rodilla.'+lado), .058), capsula(s.w('rodilla.'+lado), s.w('tobillo.'+lado), .052)]
            if lado in brazos:
                c += [bola(s.w('brazo.'+lado), .052), capsula(s.w('brazo.'+lado), s.w('codo.'+lado), .036)]
        return c


def embozo(t, m, sem=0, r=(.075, .20), z=(1.455, 1.30), pliegues=3.2):
    """Paño enrollado al cuello que cae sobre los hombros."""
    vs, fs, nu, nv = [], [], 120, 46
    for j in range(nv+1):
        v = j/nv
        for k in range(nu):
            a = 2*math.pi*k/nu
            delante = max(0, -math.sin(a))
            onda = math.sin(2*math.pi*pliegues*v+1.1*math.sin(a*2+sem)+.6*math.sin(a*5+sem*2))
            g = r[0]+(r[1]-r[0])*v**.8+.012*onda+.012*noise.noise(Vector((math.cos(a)*2, math.sin(a)*2, v*5+sem)))
            alto = z[0]-(z[0]-z[1])*v**1.25-.085*delante**2*v+.010*math.cos(2*math.pi*pliegues*v+a*2)
            vs.append(t.pecho(g*1.04*math.cos(a), .012+g*(.80+.12*delante)*math.sin(a), alto))
    for j in range(nv):
        for k in range(nu):
            fs.append((j*nu+k, j*nu+(k+1) % nu, (j+1)*nu+(k+1) % nu, (j+1)*nu+k))
    o = objeto('embozo', vs, fs, m)
    u = o.data.uv_layers.new(name='UVMap')
    for c in o.data.polygons:
        for li in c.loop_indices:
            n = o.data.loops[li].vertex_index
            u.data[li].uv = ((n % nu)/nu, .55*(n//nu)/nv)
    o.modifiers.new('g', 'SOLIDIFY').thickness = .005
    return o
