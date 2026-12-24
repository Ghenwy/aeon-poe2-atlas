import bpy
def nodos(m): m.use_nodes=True;return m.node_tree.nodes,m.node_tree.links
def N(t,tipo,**k):
    n=t.new(tipo)
    for a,v in k.items():
        if a in('inp',):
            for i,x in v.items(): n.inputs[i].default_value=x
        else: setattr(n,a,v)
    return n
def rampa(t,*pts,interp='LINEAR'):
    n=t.new('ShaderNodeValToRGB');e=n.color_ramp;e.interpolation=interp
    while len(e.elements)<len(pts): e.elements.new(.5)
    for x,(p,c) in zip(e.elements,pts): x.position=p;x.color=(*c,1) if len(c)==3 else c
    return n
def hueso(nombre='hueso',claro=(.5,.43,.31),oscuro=(.035,.02,.011)):
    m=bpy.data.materials.new(nombre);t,l=nodos(m);b=t['Principled BSDF']
    tc=N(t,'ShaderNodeTexCoord');ge=N(t,'ShaderNodeNewGeometry');oi=N(t,'ShaderNodeObjectInfo')
    n1=N(t,'ShaderNodeTexNoise',inp={'Scale':14,'Detail':9,'Roughness':.68});l.new(tc.outputs['Object'],n1.inputs['Vector'])
    n2=N(t,'ShaderNodeTexNoise',inp={'Scale':95,'Detail':6,'Roughness':.7});l.new(tc.outputs['Object'],n2.inputs['Vector'])
    ao=N(t,'ShaderNodeAmbientOcclusion',samples=8,inp={'Distance':.03});
    cr=N(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',inp={'Scale':36,'Randomness':1})
    ds=N(t,'ShaderNodeMix',data_type='RGBA',blend_type='LINEAR_LIGHT');ds.inputs[0].default_value=.045
    l.new(tc.outputs['Object'],ds.inputs[6]);l.new(n1.outputs['Color'],ds.inputs[7]);l.new(ds.outputs[2],cr.inputs['Vector'])
    crr=rampa(t,(0,(0,0,0)),(.018,(1,1,1)));l.new(cr.outputs['Distance'],crr.inputs[0])
    # suciedad = cavidad * ruido
    aor=rampa(t,(.35,(0,0,0)),(.95,(1,1,1)));l.new(ao.outputs['AO'],aor.inputs[0])
    nr=rampa(t,(.36,(0,0,0)),(.62,(1,1,1)));l.new(n1.outputs['Fac'],nr.inputs[0])
    mu=N(t,'ShaderNodeMath',operation='MULTIPLY');l.new(aor.outputs[0],mu.inputs[0]);l.new(nr.outputs[0],mu.inputs[1])
    ad=N(t,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.72;l.new(mu.outputs[0],ad.inputs[0])
    m3=N(t,'ShaderNodeMath',operation='MULTIPLY');m3.inputs[1].default_value=.28;l.new(aor.outputs[0],m3.inputs[0]);l.new(m3.outputs[0],ad.inputs[2])
    col=rampa(t,(0,oscuro),(.4,tuple(x*.32 for x in claro)),(1,claro));l.new(ad.outputs[0],col.inputs[0])
    mg=N(t,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mg.inputs[0].default_value=.35;l.new(col.outputs[0],mg.inputs[6]);l.new(crr.outputs[0],mg.inputs[7])
    l.new(mg.outputs[2],b.inputs['Base Color'])
    ro=rampa(t,(.3,(.38,)*3),(.7,(.82,)*3));l.new(n2.outputs['Fac'],ro.inputs[0]);l.new(ro.outputs[0],b.inputs['Roughness'])
    b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.012,.006,.003);b.inputs['Subsurface Scale'].default_value=.6
    bm=N(t,'ShaderNodeBump',inp={'Strength':.55,'Distance':.0025});l.new(n2.outputs['Fac'],bm.inputs['Height'])
    bm2=N(t,'ShaderNodeBump',inp={'Strength':.7,'Distance':.0016});l.new(crr.outputs[0],bm2.inputs['Height']);l.new(bm.outputs[0],bm2.inputs['Normal']);l.new(bm2.outputs[0],b.inputs['Normal'])
    return m
