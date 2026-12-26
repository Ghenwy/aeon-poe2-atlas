"""Arena en el aire: el material que se deshace en los bordes y los granos sueltos. Lo usan Kelari y quien lo invoca."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
u_ = random.uniform


def arenisca():
    """Arena en el aire. UV.y dice cuánto se deshace: los bordes se rompen en granos."""
    m = bpy.data.materials.new('arena')
    n, l = mat.nodos(m)
    b, N = n['Principled BSDF'], mat.N
    uv, sp, tc = N(n,'ShaderNodeUVMap'), N(n,'ShaderNodeSeparateXYZ'), N(n,'ShaderNodeTexCoord')
    l.new(uv.outputs[0], sp.inputs[0])
    es = N(n,'ShaderNodeMapping'); es.inputs['Scale'].default_value = (26,2.2,1); l.new(uv.outputs[0], es.inputs[0])
    veta = N(n,'ShaderNodeTexNoise',inp={'Scale':1,'Detail':6,'Roughness':.66}); l.new(es.outputs[0], veta.inputs['Vector'])
    grano = N(n,'ShaderNodeTexNoise',inp={'Scale':150,'Detail':3,'Roughness':.8}); l.new(tc.outputs['Object'], grano.inputs['Vector'])
    c = mat.rampa(n,(.34,(.190,.098,.040)),(.52,(.430,.250,.108)),(.72,(.660,.440,.220))); l.new(veta.outputs['Fac'], c.inputs[0]); l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .1
    h = N(n,'ShaderNodeBump',inp={'Strength':.9,'Distance':.007}); l.new(veta.outputs['Fac'], h.inputs['Height'])
    g = N(n,'ShaderNodeBump',inp={'Strength':.8,'Distance':.003}); l.new(grano.outputs['Fac'], g.inputs['Height']); l.new(h.outputs[0], g.inputs['Normal']); l.new(g.outputs[0], b.inputs['Normal'])
    s = N(n,'ShaderNodeMath',operation='MULTIPLY_ADD'); s.inputs[1].default_value = .55; l.new(veta.outputs['Fac'], s.inputs[0])
    k = N(n,'ShaderNodeMath',operation='MULTIPLY'); k.inputs[1].default_value = .45; l.new(grano.outputs['Fac'], k.inputs[0]); l.new(k.outputs[0], s.inputs[2])
    r = N(n,'ShaderNodeMapRange',inp={1:0,2:1,3:.30,4:.66}); l.new(sp.outputs[1], r.inputs[0])
    a = N(n,'ShaderNodeMath',operation='GREATER_THAN'); l.new(s.outputs[0], a.inputs[0]); l.new(r.outputs[0], a.inputs[1]); l.new(a.outputs[0], b.inputs['Alpha'])
    return m


def granos(puntos, m, r=(.0014,.0046)):
    vs, fs = [], []
    for p in puntos:
        g, a, b = u_(*r), u_(0,6.28), u_(-1,1)
        e = len(vs)
        for q in ((1,0,-.5),(-.5,.87,-.5),(-.5,-.87,-.5),(0,0,1)):
            vs.append(p+Matrix.Rotation(a,3,(b,1,.3))@Vector(q)*g)
        fs += [(e,e+1,e+2),(e,e+3,e+1),(e+1,e+3,e+2),(e+2,e+3,e)]
    return objeto('granos', vs, fs, m, suave=False)
