"""PNG de Blender -> WebP recortado para la web + js/datos-renders.js"""
from rutas import TALLER,PORTAL
import json,os,glob
from PIL import Image
S=TALLER+'/out/s/';O=PORTAL+'/img/legion/';os.makedirs(O,exist_ok=True)
ALTO=dict(piro=2.15,arana=1.56,sabueso=1.52,crane=.34,bruja=2.75);D={}
for j in sorted(glob.glob(S+'*.json')):
    n=os.path.basename(j)[:-5];p=json.load(open(j))
    try: f,h=[Image.open(S+f'{n}_{k}.png').convert('RGBA') for k in 'fh']
    except FileNotFoundError: continue
    if f.size!=h.size: print('tamaños distintos',n);continue
    a=f.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();W,H=f.size;m=4;b=(max(0,a[0]-m),max(0,a[1]-m),min(W,a[2]+m),min(H,a[3]+m));w,al=b[2]-b[0],b[3]-b[1]
    base=[k for k in ALTO if n.startswith(k)][0]
    if 'pie' not in p:
        # pie: centro horizontal del encuadre y apoyo a la altura del suelo (los cráneos, su centro)
        p['pie']=[[.5,.5]] if base=='crane' else [[.5,(a[3]-(.02*H if base!='sabueso' else .045*H))/H]]
    D[n]=dict(w=w,h=al,alto=round(ALTO[base]*al/H,4),**{k:[[round((x*W-b[0])/w,4),round((y*H-b[1])/al,4)] for x,y in v] for k,v in p.items()})
    f.crop(b).save(O+n+'_f.webp',quality=82,method=6,alpha_quality=90)
    # la toma de fuego se suma: basta el color sobre negro, con su alfa para que no manche
    h.crop(b).save(O+n+'_h.webp',quality=80,method=6,alpha_quality=80)
L=sorted(glob.glob(TALLER+'/out/ll/*.png'))
if L:
    fr=[Image.open(x).convert('RGB') for x in L];w,h=fr[0].size;t=Image.new('RGBA',(w*len(fr),h))
    from PIL import ImageChops as IC,ImageMath
    import numpy as np
    for i,x in enumerate(fr):
        # la llama se suma: alfa = canal más vivo, color sin premultiplicar
        v=np.asarray(x).astype('uint16');a=v.max(2);a=np.where(a<7,0,a);c=np.where(a[...,None]>0,v*255//np.maximum(a,1)[...,None],0)
        t.paste(Image.fromarray(np.dstack([c,a]).astype('uint8'),'RGBA'),(i*w,0))
    t.save(O+'llama.webp',quality=82,method=6);D['llama']=dict(w=w,h=h,n=len(fr))
open(PORTAL+'/js/datos-renders.js','w').write('// Medidas de los renders de img/legion. Lo escribe herramientas/3d/empaqueta.py. No editar a mano.\nwindow.LEGION = '+json.dumps(D,separators=(',',':'))+';\n')
print(list(D),sum(os.path.getsize(x) for x in glob.glob(O+'*'))//1024,'KB')
# --- láminas y retratos (las dos tomas ya sumadas, con llama)
from PIL import ImageChops,ImageFilter,ImageDraw
def suma(n):
    f,h=[Image.open(S+f'{n}_{k}.png').convert('RGBA') for k in 'fh'];return f,h
def lamina(n,sal,w,h,rec,c1,llamas=()):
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
    for x,y in p['ojos']:
        X,Y=(x*W-b[0])*w/an,(y*H-b[1])*h/al;r=H*h/al*(.006 if n!='crane0' else .03);d.ellipse((X-r,Y-r,X+r,Y+r),fill=(120,255,215) if n=='bruja' else (255,150,60))
    bg=ImageChops.add(bg,z.filter(ImageFilter.GaussianBlur(H*h/al*.006)));bg.save(O+sal+'.webp',quality=84,method=6)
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
