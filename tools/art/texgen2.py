import numpy as np
from PIL import Image, ImageDraw, ImageFilter
exec(open('texgen.py').read().split('# rock')[0])
def sample(a,X,Y):  # bilinear wrap
    X=X%N; Y=Y%N; x0=X.astype(int); y0=Y.astype(int); fx=X-x0; fy=Y-y0; x1=(x0+1)%N; y1=(y0+1)%N; x0%=N; y0%=N
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
def warp(a,amp,f,seed): return sample(a,xx+(fbm(N,f,f,4,seed)-.5)*amp,yy+(fbm(N,f,f,4,seed+99)-.5)*amp)
# rock: warped strata + faceted breaks + fine grain
r1=fbm(N,3,9,6,11,.52,True); r2=fbm(N,6,5,6,31,.55,True); big=fbm(N,3,3,5,61); fine=fbm(N,32,32,5,81,.62)
w1,w2,_,_=worley(N,30,3,1,1.9); facet=w1/w1.max()
h=.42*r1+.30*r2+.30*big+.30*facet; h=warp(h,190,3,140); h=h+.10*(fine-.5); 
cr=ss(0,.02,warp(w2-w1,150,5,210)); h=h*(.72+.28*cr); h=(h-h.min())/(h.max()-h.min())
col=mix(C(66,64,64)*np.ones((N,N,3),np.float32),C(150,142,130),ss(.2,.85,h)); col=mix(col,C(120,98,78),ss(.5,.72,fbm(N,4,4,4,90))*.45); col=mix(col,C(168,170,160),ss(.60,.74,fbm(N,11,11,5,190))*.40); col*=(.80+.40*fine)[...,None]
save(col,'rock_c.jpg'); save(normal(h,20)*.5+.5,'rock_n.jpg'); save(np.dstack([ss(-.05,.5,h)*.55+.45,np.clip(.74+.2*fine-.1*h,0,1),0*h]),'rock_o.jpg')
# bark: long warped ridges
b=1-np.abs(2*((sample(fbm(N,18,1,3,400,.5),xx,yy)+.10*fbm(N,6,3,4,430)))%1-1); b=fbm(N,22,2,5,440,.55,True); b=warp(b,120,3,470); plates=ss(.25,.6,warp(fbm(N,9,7,4,500,.55,True),90,4,520)); fi=fbm(N,70,10,5,540,.6)
bh=.62*b+.22*plates+.20*fi; bh=(bh-bh.min())/(bh.max()-bh.min()); bh=bh**1.25
col=mix(C(30,22,18)*np.ones((N,N,3),np.float32),C(128,102,80),ss(.12,.7,bh)); col=mix(col,C(158,146,126),ss(.62,.95,bh)*.5); col=mix(col,C(92,104,52),ss(.52,.72,fbm(N,5,3,4,600))*.45); col*=(.78+.44*fi)[...,None]
save(col,'bark_c.jpg'); save(normal(bh,22)*.5+.5,'bark_n.jpg'); save(np.dstack([ss(0,.42,bh)*.7+.3,np.clip(.82+.18*fi,0,1),0*bh]),'bark_o.jpg')
# floor
g=fbm(N,6,6,6,300); g2=fbm(N,60,60,4,330,.65); col=mix(C(44,33,24)*np.ones((N,N,3),np.float32),C(104,78,52),ss(.3,.75,g*.5+g2*.5))
im=Image.fromarray(np.clip(col*255,0,255).astype(np.uint8)); hm=Image.fromarray(np.clip((g2*.5+g*.3)*255,0,255).astype(np.uint8)); d=ImageDraw.Draw(im); dh=ImageDraw.Draw(hm); r=np.random.default_rng(5)
pal=[(122,74,34),(150,96,42),(98,60,34),(140,112,58),(86,82,40),(168,120,60),(74,50,32)]
for i in range(3000):
    x,y=r.random(2)*N; a=r.random()*6.283; L=r.uniform(6,17); W=L*r.uniform(.28,.5); c=pal[r.integers(len(pal))]; s=r.uniform(.5,1.05); c=tuple(int(min(255,v*s)) for v in c); t=np.linspace(0,1,9); w=np.abs(np.sin(t*np.pi))**.8
    P=np.concatenate([np.stack([(t*2-1)*L,w*W],1),np.stack([(t[::-1]*2-1)*L,-w*W],1)]); ca,sa=np.cos(a),np.sin(a); hv=int(130+r.random()*120)
    for ox in (-N,0,N):
        for oy in (-N,0,N):
            if -30<x+ox<N+30 and -30<y+oy<N+30:
                Q=[(x+ox+px*ca-py*sa,y+oy+px*sa+py*ca) for px,py in P]; d.polygon(Q,fill=c); dh.polygon(Q,fill=hv); d.line([(x+ox-L*ca,y+oy-L*sa),(x+ox+L*ca,y+oy+L*sa)],fill=tuple(int(v*.7) for v in c),width=1)
im.save('tex/floor_c.jpg',quality=93); hh=np.asarray(hm.filter(ImageFilter.GaussianBlur(1)),np.float32)/255; save(normal(hh,5)*.5+.5,'floor_n.jpg')
W=Image.new('RGB',(1536,768),(40,40,40))
for i,f in enumerate(['rock_c.jpg','bark_c.jpg','floor_c.jpg','rock_n.jpg','bark_n.jpg','floor_n.jpg']): W.paste(Image.open('tex/'+f).resize((512,512)).crop((0,0,512,384)),((i%3)*512,(i//3)*384))
W.save('texsheet.jpg',quality=88)
