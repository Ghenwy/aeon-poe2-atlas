"""Volúmenes blandos para personas: esferas que se funden en una sola malla. Sirve para carne, para calzas y mangas gruesas y para guantes."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from esbirro import *
import bmesh
import numpy as np


def huesos(E, patron, fuera=None):
    """Los huesos que casan con el patrón, ya en su postura, para fundirlos con la carne."""
    bm = bmesh.new()
    for n, o in E.piezas.items():
        if not re.search(patron, n) or (fuera and re.search(fuera, n)): continue
        me = o.data.copy()
        me.transform(o.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    return bm


class Carne:
    def __init__(s): s.l = []
    def bola(s, p, r, r3=(1,1,1), m3=None):
        s.l.append(T(p)@(m3.to_4x4() if m3 else Matrix())@Matrix.Diagonal((r*r3[0],r*r3[1],r*r3[2],1)))
    def tramo(s, a, b, r0, r1, giba=0, r3=(1,1,1), m3=None):
        n = max(5, int((b-a).length/(min(r0,r1)*.32)))
        for k in range(n):
            f = k/(n-1)
            s.bola(a.lerp(b,f), (r0+(r1-r0)*f)*(1+giba*math.sin(math.pi*f)), r3, m3)
    def arco(s, puntos, r):
        for p in curva(puntos, 15): s.bola(p, r)
    def funde(s, nombre, m, vox, alisa, infla=0, base_=None, relieves=()):
        ico = bmesh.new()
        bmesh.ops.create_icosphere(ico, subdivisions=3, radius=1)
        v0, f0 = np.array([(*v.co, 1) for v in ico.verts]), np.array([[v.index for v in f.verts] for f in ico.faces])
        ico.free()
        M = np.array([[list(f) for f in m_] for m_ in s.l])
        me = bpy.data.meshes.new(nombre)
        me.from_pydata(np.einsum('kij,nj->kni', M, v0)[:,:,:3].reshape(-1,3).tolist(), [], (f0[None]+np.arange(len(s.l))[:,None,None]*len(v0)).reshape(-1,3).tolist())
        if base_:
            base_.from_mesh(me)
            base_.to_mesh(me)
            base_.free()
        o = bpy.data.objects.new(nombre, me)
        sc().collection.objects.link(o)
        if infla:
            # Engordar antes de fundir cierra las suturas del cráneo y las juntas de los dedos.
            md = o.modifiers.new('i', 'DISPLACE'); md.strength = infla; md.mid_level = 0
        md = o.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = vox; md.use_smooth_shade = True
        md = o.modifiers.new('s', 'SMOOTH'); md.iterations = alisa; md.factor = .5
        for k, (tam, f) in enumerate(relieves):
            tx = bpy.data.textures.new(f'{nombre}{k}', 'CLOUDS'); tx.noise_scale = tam
            md = o.modifiers.new(f'd{k}', 'DISPLACE'); md.texture = tx; md.strength = f; md.mid_level = .5; md.texture_coords = 'GLOBAL'
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear()
        o.data = me
        me.materials.clear()
        me.materials.append(m)
        me.shade_smooth()
        return o
    def mano(s, t, lado, r=1.):
        """Los cinco dedos y la palma, por encima de los huesos."""
        w, E = t.w, t.E
        mu = w('muneca.'+lado)
        for d in range(5):
            q = [w(f'd{d}{k}.{lado}') for k in range(3) if f'd{d}{k}.{lado}' in E.J]
            s.tramo(mu, q[0], .0175*r, .0120*r)
            for a, b in zip(q, q[1:]): s.tramo(a, b, .0104*r, .0092*r)
            s.tramo(q[-1], q[-1]+(q[-1]-q[-2]).normalized()*.026, .0090*r, .0068*r)
        q = [w(f'd{d}0.{lado}') for d in range(1,5)]
        for a, b in zip(q, q[1:]): s.tramo(a, b, .0120*r, .0120*r)
