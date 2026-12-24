import numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng=np.random.default_rng(7)
N=1024
def lattice(n,seed):
    r=np.random.default_rng(seed); return r.random((n,n)).astype(np.float32)
def vnoise(N,fx,fy,seed):
    g=np.random.default_rng(seed).random((fy,fx)).astype(np.float32)
    y=np.arange(N,dtype=np.float32)*fy/N; x=np.arange(N,dtype=np.float32)*fx/N
    yi=y.astype(int); xi=x.astype(int); yf=y-yi; xf=x-xi
    yf=yf*yf*yf*(yf*(yf*6-15)+10); xf=xf*xf*xf*(xf*(xf*6-15)+10)
    a=g[yi%fy][:,xi%fx]; b=g[yi%fy][:,(xi+1)%fx]; c=g[(yi+1)%fy][:,xi%fx]; d=g[(yi+1)%fy][:,(xi+1)%fx]
    xf=xf[None,:]; yf=yf[:,None]
    return (a*(1-xf)+b*xf)*(1-yf)+(c*(1-xf)+d*xf)*yf
def fbm(N,fx,fy,o,seed,gain=.5,ridged=False):
    s=0;a=1;t=0
    for i in range(o):
        n=vnoise(N,fx*2**i,fy*2**i,seed+i*17)
        if ridged: n=1-abs(2*n-1)
        s=s+n*a; t+=a; a*=gain
    return s/t
def worley(N,k,seed,sx=1.0,sy=1.0):
    r=np.random.default_rng(seed); p=r.random((k,2)).astype(np.float32)
    y,x=np.mgrid[0:N,0:N].astype(np.float32)/N
    f1=np.full((N,N),9,np.float32); f2=f1.copy(); idx=np.zeros((N,N),np.int32)
    for i,(px,py) in enumerate(p):
        dx=np.abs(x-px); dx=np.minimum(dx,1-dx)*sx; dy=np.abs(y-py); dy=np.minimum(dy,1-dy)*sy
        d=np.sqrt(dx*dx+dy*dy); m=d<f1; f2=np.where(m,f1,np.minimum(f2,d)); idx=np.where(m,i,idx); f1=np.where(m,d,f1)
    return f1,f2,idx,r
def normal(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n
def save(a,f): Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)).save('tex/'+f,quality=93)
def mix(a,b,t): t=t[...,None]; return a*(1-t)+b*t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
C=lambda *c: np.array(c,np.float32)/255
# rock
w1,w2,ci,_=worley(N,46,3,1,1.7); w1b,w2b,_,_=worley(N,260,5,1,1.5)
crack=ss(0,.035,w2-w1); crack2=ss(0,.014,w2b-w1b)
big=fbm(N,3,5,6,11); fine=fbm(N,16,24,5,40,.6); rid=fbm(N,4,7,6,70,.55,True)
h=.55*rid+.35*big+.16*fine; h=h*(.55+.45*crack)*(.8+.2*crack2)
h=(h-h.min())/(h.max()-h.min())
col=mix(C(78,74,70)*np.ones((N,N,3),np.float32),C(158,148,134),ss(.25,.85,h)); col=mix(col,C(112,92,74),ss(.5,.75,fbm(N,5,4,4,90))*.55); col=mix(col,C(48,46,50),(1-crack)*.8); col*= (.82+.36*fine)[...,None]
save(col,'rock_c.jpg'); save(normal(h,14)*.5+.5,'rock_n.jpg'); 
ao=ss(-.05,.5,h)*.6+.4; ro=np.clip(.72+.25*fine-.12*h,0,1); save(np.dstack([ao,ro,np.zeros_like(h)]),'rock_o.jpg')
# moss
m=fbm(N,20,20,5,120,.62); m2=fbm(N,90,90,3,140,.7); mh=.5*m+.5*m2
col=mix(C(38,52,18)*np.ones((N,N,3),np.float32),C(128,146,52),ss(.3,.72,mh)); col=mix(col,C(170,168,84),ss(.62,.8,m2)*ss(.5,.7,m)*.6)
save(col,'moss_c.jpg'); save(normal(mh,10)*.5+.5,'moss_n.jpg')
# bark
f=fbm(N,14,2,6,200,.55,True); f2=fbm(N,40,6,5,230,.6); wa,wb,_,_=worley(N,120,9,2.6,.7); pl=ss(0,.05,wb-wa)
bh=(.55*f+.25*f2)*(.35+.65*pl)+.1*pl; bh=(bh-bh.min())/(bh.max()-bh.min())
col=mix(C(34,25,20)*np.ones((N,N,3),np.float32),C(134,104,80),ss(.15,.8,bh)); col=mix(col,C(150,140,124),ss(.6,.95,f2)*.35); col*=(.8+.4*f2)[...,None]
save(col,'bark_c.jpg'); save(normal(bh,16)*.5+.5,'bark_n.jpg'); save(np.dstack([ss(0,.45,bh)*.7+.3,np.clip(.8+.2*f2,0,1),0*bh]),'bark_o.jpg')
# forest floor
g=fbm(N,6,6,6,300); g2=fbm(N,60,60,4,330,.65)
col=mix(C(52,38,26)*np.ones((N,N,3),np.float32),C(112,84,56),ss(.3,.75,g*.5+g2*.5))
im=Image.fromarray(np.clip(col*255,0,255).astype(np.uint8)); hm=Image.fromarray(np.clip((g2*.5+g*.3)*255,0,255).astype(np.uint8))
d=ImageDraw.Draw(im); dh=ImageDraw.Draw(hm); r=np.random.default_rng(5)
pal=[(122,74,34),(150,96,42),(98,60,34),(140,112,58),(86,82,40),(168,120,60),(74,50,32)]
for i in range(2600):
    x,y=r.random(2)*N; a=r.random()*6.283; L=r.uniform(7,20); W=L*r.uniform(.28,.5); c=pal[r.integers(len(pal))]; s=r.uniform(.55,1.1); c=tuple(int(min(255,v*s)) for v in c)
    pts=[]
    for t in np.linspace(0,1,9): pts.append((t*2-1,np.sin(t*3.1416)**.8))
    P=[(u*L,v*W) for u,v in pts]+[(u*L,-v*W) for u,v in pts[::-1]]
    ca,sa=np.cos(a),np.sin(a)
    for ox in (-N,0,N):
        for oy in (-N,0,N):
            if -30<x+ox<N+30 and -30<y+oy<N+30:
                Q=[(x+ox+px*ca-py*sa,y+oy+px*sa+py*ca) for px,py in P]; d.polygon(Q,fill=c); dh.polygon(Q,fill=int(150+r.random()*100)); d.line([(x+ox-L*ca,y+oy-L*sa),(x+ox+L*ca,y+oy+L*sa)],fill=tuple(int(v*.7) for v in c),width=1)
im.save('tex/floor_c.jpg',quality=93); hh=np.asarray(hm.filter(ImageFilter.GaussianBlur(1)),np.float32)/255; save(normal(hh,5)*.5+.5,'floor_n.jpg')
print('ok')
