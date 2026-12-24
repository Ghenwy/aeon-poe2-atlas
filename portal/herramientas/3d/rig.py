from rutas import TALLER,PORTAL
import bpy, math, re, random
from mathutils import Vector, Matrix, Euler
ORD='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()
def limpia():
    import os
    if os.path.exists(TALLER+'/norm.blend'):
        bpy.ops.wm.open_mainfile(filepath=TALLER+'/norm.blend');return {o.name:o for o in bpy.data.objects}
    bpy.ops.wm.open_mainfile(filepath=TALLER+'/huesos.blend')
    H={}
    for o in list(bpy.data.objects):
        if 'trapezius' in o.name: bpy.data.objects.remove(o);continue
        o.data.name=o.name; H[o.name]=o
    for o in H.values():
        o.data.transform(Matrix.Translation((0,.09,0))@Matrix.Scale(.001 if o.dimensions.length>5 else 1,4)@o.matrix_world); o.matrix_world=Matrix()
        o.data.shade_smooth()
    bpy.ops.wm.save_as_mainfile(filepath=TALLER+'/norm.blend')
    return H
def cen(o):
    import numpy as np
    a=np.empty(len(o.data.vertices)*3,'f');o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3);return Vector(((a.min(0)+a.max(0))/2).tolist())
def ext(o,k,alto,frac=.06):
    """centro de los vértices del extremo (alto/bajo) en el eje k"""
    vs=[v.co for v in o.data.vertices];z=[v[k] for v in vs];a,b=min(z),max(z);u=(b-a)*frac
    s=[v for v in vs if (v[k]>b-u if alto else v[k]<a+u)]
    return sum(s,Vector())/len(s)
class Esqueleto:
    """Cada pieza cuelga de una articulación (empty). pose: {articulación:(rx,ry,rz) en grados}"""
    def __init__(s,H,nombre='esq'):
        s.n=nombre;s.J={};s.H=H;s.piezas={}
        s.P={}
        def art(n,p,padre): s.P[n]=(Vector(p),padre)
        c=lambda n:cen(H[n])
        art('raiz',(0,0,0),None)
        art('pelvis',c('sacrum'),'raiz')
        lum=[f'{x} lumbar vertebra' for x in reversed(ORD[:5])]; prev='pelvis'
        for i,v in enumerate(lum): art(f'lum{i}',c(v)-Vector((0,0,.015)),prev);prev=f'lum{i}'
        art('torax',c('twelfth thoracic vertebra'),prev)
        prev='torax'
        cer=['seventh cervical vertebra','sixth cervical vertebra','fifth cervical vertebra','fourth cervical vertebra','third cervical vertebra','axis','atlas']
        for i,v in enumerate(cer): art(f'cer{i}',c(v),prev);prev=f'cer{i}'
        art('craneo',c('atlas')+Vector((0,0,.012)),prev)
        m=H['mandible'];b=ext(m,2,True,.12);art('mandibula',(0,b.y,b.z),'craneo')
        for L,sg in(('left',1),('right',-1)):
            hu=H[f'{L} humerus'];ht=ext(hu,2,True,.1)
            art(f'hombro.{L}',ext(H[f'{L} clavicle'],0,sg<0,.1),'torax')
            art(f'brazo.{L}',ht,f'hombro.{L}')
            art(f'codo.{L}',ext(hu,2,False,.05),f'brazo.{L}')
            art(f'muneca.{L}',c(f'{L} lunate'),f'codo.{L}')
            for d,(o,nom) in enumerate(zip(ORD[:5],['thumb','index finger','middle finger','ring finger','little finger'])):
                pr=f'muneca.{L}'
                for k,seg in enumerate(['proximal','middle','distal']):
                    q=f'{seg} phalanx of {L} {nom}'
                    if q in H: art(f'd{d}{k}.{L}',ext(H[q],2,True,.12),pr);pr=f'd{d}{k}.{L}'
            fe=H[f'{L} femur'];hd=ext(fe,2,True,.1);hd2=ext(fe,0,sg<0,.08)
            art(f'cadera.{L}',(hd2.x,hd2.y,hd2.z),'pelvis')
            art(f'rodilla.{L}',ext(fe,2,False,.06),f'cadera.{L}')
            art(f'tobillo.{L}',c(f'{L} talus'),f'rodilla.{L}')
        s.crear()
    def dueno(s,n):
        L='left' if 'left' in n else 'right'
        if re.search('mandible|lower .*tooth',n): return 'mandibula'
        if re.search('tooth|frontal|parietal|occipital|temporal|zygom|nasal|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer',n): return 'craneo'
        if n=='sacrum' or 'hip bone' in n: return 'pelvis'
        if 'lumbar' in n: return 'lum%d'%(4-ORD.index(n.split()[0]))
        for i,v in enumerate(['seventh','sixth','fifth','fourth','third']):
            if n==v+' cervical vertebra': return f'cer{i}'
        if n in('axis','hyoid bone'): return 'cer5'
        if n=='atlas': return 'cer6'
        if re.search('clavicle|scapula',n): return 'hombro.'+L
        if 'humerus' in n: return 'brazo.'+L
        if re.search('radius|ulna',n): return 'codo.'+L
        m=re.match(r'(proximal|middle|distal) phalanx of (left|right) (.*)',n)
        if m:
            f=['thumb','index finger','middle finger','ring finger','little finger']
            if m[3] in f:
                d=f.index(m[3]);k=['proximal','middle','distal'].index(m[1]);return f'd{d}{k}.{L}'
            return 'tobillo.'+L
        if re.search('metacarp|scaph|lunat|triq|pisif|trapez|capit|hamat',n): return 'muneca.'+L
        if 'femur' in n: return 'cadera.'+L
        if re.search('tibia|fibula|patella',n): return 'rodilla.'+L
        if re.search('metatars|talus|calcan|cuneif|cuboid|navic|sesam',n): return 'tobillo.'+L
        return 'torax'
    def crear(s):
        col=bpy.context.scene.collection
        for n,(p,pa) in s.P.items():
            e=bpy.data.objects.new(f'{s.n}.{n}',None);col.objects.link(e);e.empty_display_size=.02
            if pa: e.parent=s.J[pa];e.location=p-s.P[pa][0]
            else: e.location=p
            e.rotation_mode='XYZ';s.J[n]=e
        for n,h in s.H.items():
            o=bpy.data.objects.new(f'{s.n}:{n}',h.data);col.objects.link(o);d=s.dueno(n);o.parent=s.J[d];o.location=-s.P[d][0];s.piezas[n]=o
    def pose(s,d):
        for n,r in d.items(): s.J[n].rotation_euler=[math.radians(x) for x in r]
        return s
    def quitar(s,rx):
        for n in list(s.piezas):
            if re.search(rx,n): bpy.data.objects.remove(s.piezas.pop(n))
