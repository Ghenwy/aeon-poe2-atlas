import sys;from PIL import Image,ImageChops
d=sys.argv[1];ns=sys.argv[3:];W=[]
for n in ns:
    x=[Image.new('RGBA',Image.open(f'{d}/{n}_f.png').size,(9,14,14,255)) for _ in range(2)]
    f,h=[Image.open(f'{d}/{n}_{k}.png').convert('RGBA') for k in 'fh'];z=Image.new('RGBA',f.size,(0,0,0,255));z.alpha_composite(h);x[0].alpha_composite(f);W.append(ImageChops.add(x[0].convert('RGB'),z.convert('RGB')))
w=Image.new('RGB',(sum(a.width for a in W),max(a.height for a in W)));o=0
for a in W: w.paste(a,(o,0));o+=a.width
w.save(sys.argv[2],quality=92)
