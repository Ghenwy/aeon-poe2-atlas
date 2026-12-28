"""PNG de Blender -> WebP recortado para la web + js/datos-renders.js"""
from rutas import TALLER,PORTAL
from mediana import guarda
import json,os,glob,sys
from pathlib import Path
from PIL import Image
S=TALLER+'/out/s/';O=PORTAL+'/img/legion/';os.makedirs(O,exist_ok=True)
ALTO=dict(piro=2.15,arana=1.56,sabueso=1.52,crane=.34,bruja=2.75,
          escarcha=2.24,lobo=1.65,avispa=1.80,gema=1.96,zafiro=1.96,cetro=1.96,
          guerrero=2.2,guardia=2.66,enjambre=2.12,
          bruto=2.3,clerigo=2.15,tormenta=2.52,desgarrador=2.3,tirador=2.6,zombi=2.05,
          hormiga=1.62,saqueador=2.42,colmillo=1.62,gorila=2.05,oso=1.72,druida=2.42,
          genio=2.72,elemental=1.78,recipiente=2.36,estandarte=2.74,mercenario=2.12,hechicera=2.38,cazadora=2.24,exploradora=2.40,terracota=2.44,cosechador=3.06,fanatico=2.76,orok=2.36,cultista=2.74,maraketh=2.50,carcelero=2.06,cangrejo=2.10,avispon=2.14,subordinado=2.10,rompecostillas=2.24,portaestandarte=2.92,filocortante=2.66,monje=2.58,protector0=2.52,protector1=2.44,viviente=1.96,artillero=2.56)
# Todo vetas o granos sueltos: con la calidad de los demás pesarían varias veces más. Calidad del color y de la transparencia
LIGERAS=dict(recipiente=(60,45),hechicera=(68,55),genio=(74,65))
# Modelo, fondo de lámina, brillo de ojos, encuadre de retrato. Quien manda el ejército no lleva retrato.
FICHAS={
    'guerrero': ('guerrero0',(30,50,45),(117,211,182),(.47,.31,.42)),
    'guardia': ('guardia0',(51,27,64),(189,143,249),(.43,.345,.36)),
    'enjambre': ('enjambre0',(49,54,23),None,(.484,.527,.414)),
    'escarcha': ('escarcha0',(18,54,102),(105,197,255),(.464,.233,.36)),
    'lobos': ('lobo1',(45,57,25),(183,234,86),(.36,.34,.48)),
    'ninfa': ('avispa0',(62,45,21),None,(.43,.40,.68)),
    'avispaB': ('avispa1',(40,58,18),(175,219,79),(.44,.40,.68)),
    'avispa': ('avispa2',(55,36,81),(193,152,255),(.42,.40,.68)),
    'gema': ('gema',(16,60,55),None,(.5,.5,.75)),
    'zafiro': ('zafiro',(19,33,66),None,(.5,.5,.8)),
    'cetro': ('cetro',(56,46,26),(123,224,201),(.62,.27,.39)),
    'bruto': ('bruto0',(30,50,45),(117,211,182),(.43,.29,.42)),
    'clerigo': ('clerigo0',(38,52,46),(140,226,200),(.50,.36,.40)),
    'tormenta': ('tormenta0',(20,46,96),(140,196,255),(.50,.27,.42)),
    'segador': ('desgarrador0',(32,52,42),(130,222,176),(.52,.40,.42)),
    'tirador': ('tirador0',(28,50,38),(126,220,170),(.56,.42,.36)),
    'zombi': ('zombi0',(42,46,38),(130,212,180),(.55,.38,.42)),
    'hormigas': ('hormiga0',(55,36,81),(193,152,255),(.42,.46,.56)),
    'saqueador': ('saqueador0',(52,38,76),(193,152,255),(.36,.24,.40)),
    'hormigasB': ('hormiga2',(45,57,25),(183,234,86),(.58,.46,.56)),
    'saqueadorB': ('saqueador2',(45,57,25),(183,234,86),(.36,.24,.40)),
    'colmillo': ('colmillo0',(60,36,72),(255,176,112),(.36,.42,.62)),
    'gorila': ('gorila0',(45,57,25),(236,232,120),(.42,.36,.46)),
    'oso': ('oso0',(26,60,42),(150,240,186),(.36,.33,.52)),
    'kelari': ('genio0',(74,50,20),(255,96,52),(.47,.27,.36)),
    'sangre': ('elemental0',(72,18,24),(255,84,52),(.52,.24,.46)),
    'recipiente': ('recipiente0',(44,36,86),(214,200,255),(.36,.36,.56)),
    'estandarte': ('estandarte0',(74,30,14),None,(.5,.36,.50)),
    'terracota': ('terracota0',(51,30,60),(189,143,249),(.47,.34,.42)),
    'cosechador': ('cosechador0',(52,36,78),(193,152,255),(.45,.42,.34)),
    'fanatico': ('fanatico0',(38,34,84),(150,140,255),(.52,.43,.36)),
    'orok': ('orok0',(56,40,66),(193,152,255),(.56,.38,.40)),
    'cultista': ('cultista0',(58,32,84),(193,130,255),(.52,.36,.40)),
    'carcelero': ('carcelero1',(34,34,48),(193,130,255),(.53,.375,.36)),
    'maraketh': ('maraketh1',(20,52,60),(193,130,255),(.44,.33,.30)),
    'cangrejo': ('cangrejo0',(34,44,84),(150,165,255),(.42,.46,.46)),
    'avispon': ('avispon0',(62,45,21),(193,152,255),(.46,.42,.44)),
    'subordinado': ('subordinado0',(50,36,66),(193,152,255),(.54,.42,.31)),
    'rompecostillas': ('rompecostillas0',(50,40,64),(180,130,255),(.50,.245,.40)),
    'portaestandarte': ('portaestandarte0',(30,60,44),(150,240,186),(.50,.40,.40)),
    'filocortante': ('filocortante0',(50,36,70),(193,152,255),(.50,.315,.41)),
    'arma': ('viviente0',(74,32,12),(255,150,60),(.59,.30,.46)),
    'artilleria': ('artillero0',(74,32,12),(255,176,84),(.47,.35,.42)),
    'druida': ('druida',(45,57,25),(190,250,130),None),
    'mercenario': ('mercenario',(74,34,14),(255,176,84),None),
    'hechicera': ('hechicera',(62,34,70),(255,204,104),None),
    'cazadora': ('cazadora',(26,62,46),(150,255,150),None),
    'exploradora': ('exploradora',(46,40,74),(196,174,255),None),
    'titan': ('guerrero',(74,32,12),(255,150,60),None),
    'monje': ('monje',(58,28,92),(196,120,255),None),
    'protector': ('protector0',(52,30,84),(196,120,255),(.46,.43,.31)),
}
# Una segunda pose que además es otra criatura, con su lámina y su retrato: ficha de la que sale, modelo, fondo, ojos y encuadre
TAMBIEN={'hormigaRoja':('hormigas','hormiga1',(55,36,81),(193,152,255),(.58,.46,.56)),
         'plaga':('avispon','avispon1',(49,54,23),(193,152,255),(.46,.42,.44))}
variantes={'escarcha':'escarcha1','sangre':'elemental1','lobos':'lobo0','maraketh':'maraketh0','carcelero':'carcelero0','guerrero':('guerrero1','guerrero2'),'guardia':('guardia1','guardia2'),'enjambre':'enjambre1','segador':'desgarrador1','hormigas':'hormiga1',
           **{k:k+'1' for k in ('bruto','clerigo','tormenta','tirador','zombi','saqueador','colmillo','terracota','cosechador','fanatico','orok','cultista','cangrejo','avispon','subordinado','protector')}}
coleccion='--coleccion' in sys.argv
elegidas=sys.argv[sys.argv.index('--coleccion')+1:] if coleccion else []
seleccion={k:FICHAS[k] for k in elegidas} if elegidas else FICHAS
nuevos={v[0] for v in seleccion.values()} | {x for k,v in variantes.items() if k in seleccion for x in ([v] if isinstance(v,str) else v)}
indice=Path(PORTAL,'js','datos-renders.js')
D={}
if indice.exists():
    D=json.loads(indice.read_text(encoding='utf8').split('window.LEGION = ',1)[1].strip().removesuffix(';'))
if coleccion:
    for n in sorted(nuevos):
        puntos=json.loads(Path(S,n+'.json').read_text())
        if not puntos['fuego'] or 'ojos' not in puntos: raise ValueError('Sin anclajes: '+n)
        with Image.open(S+n+'_f.png') as f, Image.open(S+n+'_h.png') as h:
            if f.size!=h.size: raise ValueError('Tamaños distintos: '+n)
            for toma in (f,h):
                x,y,x2,y2=toma.getchannel('A').getbbox()
                if min(x,y,toma.width-x2,toma.height-y2)<4: raise ValueError('Figura cortada: '+n)
    if 'enjambre' in seleccion:
        vuelo=Image.new('RGBA',(12*160,160))
        for i in range(12):
            with Image.open(S+f'vuelo{i}_f.png') as frame:
                if frame.size!=(160,160): raise ValueError('Tamaño de aleteo incorrecto')
                vuelo.paste(frame,(160*i,0))
        vuelo.save(O+'vuelo.webp',quality=84,method=6)
for j in sorted(glob.glob(S+'*.json')):
    n=os.path.basename(j)[:-5]
    if (n in nuevos)!=coleccion: continue
    p=json.load(open(j))
    try: f,h=[Image.open(S+f'{n}_{k}.png').convert('RGBA') for k in 'fh']
    except FileNotFoundError: continue
    if f.size!=h.size: print('tamaños distintos',n);continue
    a=f.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();W,H=f.size;m=4;b=(max(0,a[0]-m),max(0,a[1]-m),min(W,a[2]+m),min(H,a[3]+m));w,al=b[2]-b[0],b[3]-b[1]
    base=[k for k in ALTO if n.startswith(k)][0]
    if 'pie' not in p:
        # pie: centro horizontal del encuadre y apoyo a la altura del suelo (los cráneos, su centro)
        p['pie']=[[.5,.5]] if base=='crane' else [[.5,(a[3]-(.02*H if base!='sabueso' else .045*H))/H]]
    D[n]=dict(w=w,h=al,alto=round(ALTO[base]*al/H,4),**{k:[[round((x*W-b[0])/w,4),round((y*H-b[1])/al,4)] for x,y in v] for k,v in p.items()})
    f.crop(b).save(O+n+'_f.webp',quality=LIGERAS.get(base,(82,90))[0],method=6,alpha_quality=LIGERAS.get(base,(82,90))[1]);guarda(f.crop(b),n+'_f')
    # la toma de fuego se suma: basta el color sobre negro, con su alfa para que no manche
    h.crop(b).save(O+n+'_h.webp',quality=LIGERAS.get(base,(80,80))[0],method=6,alpha_quality=LIGERAS.get(base,(80,80))[1]);guarda(h.crop(b),n+'_h')
L=[] if coleccion else sorted(glob.glob(TALLER+'/out/ll/*.png'))
if L:
    fr=[Image.open(x).convert('RGB') for x in L];w,h=fr[0].size;t=Image.new('RGBA',(w*len(fr),h))
    from PIL import ImageChops as IC,ImageMath
    import numpy as np
    for i,x in enumerate(fr):
        # la llama se suma: alfa = canal más vivo, color sin premultiplicar
        v=np.asarray(x).astype('uint16');a=v.max(2);a=np.where(a<7,0,a);c=np.where(a[...,None]>0,v*255//np.maximum(a,1)[...,None],0)
        t.paste(Image.fromarray(np.dstack([c,a]).astype('uint8'),'RGBA'),(i*w,0))
    t.save(O+'llama.webp',quality=60,alpha_quality=70,method=6);D['llama']=dict(w=w,h=h,n=len(fr))
indice.write_text('// Medidas de los renders de img/legion. Lo escribe herramientas/3d/empaqueta.py. No editar a mano.\nwindow.LEGION = '+json.dumps(D,separators=(',',':'))+';\n',encoding='utf8',newline='\n')
print(list(D),sum(os.path.getsize(x) for x in glob.glob(O+'*'))//1024,'KB')
# --- láminas y retratos (las dos tomas ya sumadas, con llama)
from PIL import ImageChops,ImageFilter,ImageDraw
def suma(n):
    f,h=[Image.open(S+f'{n}_{k}.png').convert('RGBA') for k in 'fh'];return f,h
def lamina(n,sal,w,h,rec,c1,llamas=(),ojos=(255,150,60)):
    """rec=(cx,cy,alto) en fracciones del encuadre"""
    try: f,q=suma(n)
    except FileNotFoundError: return
    if f.size!=q.size: return
    W,H=f.size;al=rec[2]*H;an=al*w/h;b=(int(rec[0]*W-an/2),int(rec[1]*H-al/2),int(rec[0]*W+an/2),int(rec[1]*H+al/2))
    bg=Image.new('RGB',(w,h),(7,11,11));gl=Image.new('L',(w//4,h//4),0);ImageDraw.Draw(gl).ellipse((w*.02,h*.03,w*.23,h*.21),fill=150);gl=gl.filter(ImageFilter.GaussianBlur(w//16)).resize((w,h),3)
    bg=Image.composite(Image.new('RGB',(w,h),c1),bg,gl)
    p=json.load(open(S+n+'.json'))
    f=f.crop(b).resize((w,h),1);q=q.crop(b).resize((w,h),1);bg.paste(f,(0,0),f);z=Image.new('RGB',(w,h));z.paste(q,(0,0),q);bg=ImageChops.add(bg,z)
    for cual,tam,i,dy in llamas:
        x,y=p[cual][0];hh=int(tam*H*h/al);ff=Image.open(L[i%len(L)]).convert('RGB');ww=int(hh*ff.width/ff.height);ff=ff.resize((ww,hh),1);z=Image.new('RGB',(w,h));z.paste(ff,(int((x*W-b[0])*w/an-ww/2),int((y*H-b[1])*h/al-hh*.93+dy*h)));bg=ImageChops.add(bg,z)
    z=Image.new('RGB',(w,h));d=ImageDraw.Draw(z)
    for x,y in p['ojos'] if ojos else []:
        X,Y=(x*W-b[0])*w/an,(y*H-b[1])*h/al;r=H*h/al*(.006 if n!='crane0' else .03);d.ellipse((X-r,Y-r,X+r,Y+r),fill=(120,255,215) if n=='bruja' else ojos)
    bg=ImageChops.add(bg,z.filter(ImageFilter.GaussianBlur(H*h/al*.006)));bg.save(O+sal+'.webp',quality=84,method=6)
if coleccion:
    for ficha,(n,fondo,ojos,rec) in {**seleccion,**{k:v for k,(de,*v) in TAMBIEN.items() if de in seleccion}}.items():
        with Image.open(S+n+'_f.png') as f:
            x,y,x2,y2=f.getchannel('A').getbbox()
            alto=max((x2-x)*4/3,y2-y)*1.13
            centro=((x+x2)/2/f.width,(y+y2)/2/f.height,alto/f.height)
        lamina(n,'lamina-'+ficha,480,640,centro,fondo,ojos=ojos)
        if rec: lamina(n,'retrato-'+ficha,300,170,rec,fondo,ojos=ojos)
    sys.exit(0)
if L:
    C1=(74,34,14);T1=(18,66,60)
    for sal,w,h,z in(('lamina',480,640,1),('retrato',300,170,.42)):
        r=sal=='retrato'
        lamina('piro0',sal+'-piromanos',w,h,(.36,.30,.42) if r else (.45,.5,1.05),C1,[('fuego',.26,3,.02)])
        lamina('craneo0',sal+'-espiritus',w,h,(.32,.40,1.25) if r else (.5,.36,1.55),C1,[('fuego',1.0,6,.02 if r else .06)])
        lamina('arana0',sal+'-constructos',w,h,(.37,.36,.78) if r else (.54,.5,1.9),(52,44,30))
        lamina('sabueso0',sal+'-sabuesos',w,h,(.31,.42,.62) if r else (.52,.5,1.62),(80,22,14))
        if not r: lamina('bruja','lamina-invocadora',w,h,(.40,.5,1.02),T1)
U=TALLER+'/out/u/';V=PORTAL+'/img/ui/';os.makedirs(V,exist_ok=True)
for n in('marco','orbe','remate','losa','placa','botas','nodo_off','nodo_on'):
    if os.path.exists(U+n+'.png'):
        a=Image.open(U+n+'.png');a=a if n not in('losa','placa') else a.convert('RGB')
        if n=='remate': a=a.crop(a.getbbox())
        if n=='placa':   # el latón sale oscuro del render: se aclara para que el texto del botón se lea
            a=Image.merge('RGB',[c.point(lambda v,k=k,b=b:min(255,int(v*k+b))) for c,k,b in zip(a.split(),(1.5,1.5,1.3),(74,46,22))])
        a.save(V+n+'.webp',quality=84,method=6)
try:
    f,h=suma('craneo0');b=f.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox();k=Image.new('RGBA',f.size);A=f.getchannel('A');rgb=ImageChops.add(f.convert('RGB'),h.convert('RGB').convert('L').convert('RGB'));rgb.putalpha(A);rgb.crop(b).resize((84,int(84*(b[3]-b[1])/(b[2]-b[0]))),1).save(V+'calavera.webp',quality=88)
except FileNotFoundError: pass

# --- la nave, en sus dos luces
for k,n in(('f','nave_2560_f'),('h','nave_1600_h')):
    if os.path.exists(TALLER+f'/out/n/{n}.png'): Image.open(TALLER+f'/out/n/{n}.png').convert('RGB').save(O+f'nave_{k}.webp',quality=80 if k=='f' else 74,method=6)
