from lib import *
def base_huesos(claro=(.36,.29,.19),oscuro=(.026,.016,.009)):
    H=limpia();B=mat.hueso(claro=claro,oscuro=oscuro)
    for h in H.values(): h.data.materials.clear();h.data.materials.append(B);h.hide_render=True;h.hide_viewport=True
    return H,B
def malla(H,nombres):
    """une huesos en una malla nueva"""
    import bmesh
    bm=bmesh.new()
    for n in nombres: bm.from_mesh(H[n].data)
    me=bpy.data.meshes.new('u');bm.to_mesh(me);bm.free();me.materials.append(bpy.data.materials['hueso']);me.shade_smooth();return me
def eje(me,z0=None):
    """centra la malla y la alinea: extremo superior en 0, eje hacia -Z, longitud L"""
    import numpy as np
    a=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',a);a=a.reshape(-1,3);u=a[:,2]
    s=a[u>u.max()-.03*np.ptp(u)].mean(0);i=a[u<u.min()+.03*np.ptp(u)].mean(0);d=Vector((i-s).tolist())
    me.transform(d.to_track_quat('-Z','Y').to_matrix().to_4x4().inverted()@Matrix.Translation(-Vector(s.tolist())));return d.length
def entre(me,L,a,b,g=1,giro=0):
    a,b=Vector(a),Vector(b);d=b-a;o=bpy.data.objects.new('h',me);sc().collection.objects.link(o)
    o.matrix_world=Matrix.Translation(a)@d.to_track_quat('-Z','Y').to_matrix().to_4x4()@Matrix.Rotation(giro,4,'Z')@Matrix.Diagonal((g,g,d.length/L,1));return o
def pon(me,mw): o=bpy.data.objects.new('h',me);sc().collection.objects.link(o);o.matrix_world=mw;return o
def craneo(H): 
    r=re.compile('frontal|parietal|occipital|temporal|zygom|nasal bone|maxilla|palat|lacrimal|sphenoid|ethmoid|vomer|upper .*tooth')
    return malla(H,[n for n in H if r.search(n)]),malla(H,[n for n in H if re.search('mandible|lower .*tooth',n)])
CC=Vector((0,-.04,1.55))   # centro del cráneo
