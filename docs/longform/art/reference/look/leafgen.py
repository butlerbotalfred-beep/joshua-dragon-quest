import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S=2
def leaf_poly(L,W,n=14):
    t=np.linspace(0,1,n); w=np.sin(np.pi*t**.8)**.85*(1-.25*t)
    return np.concatenate([np.stack([t*L,w*W],1),np.stack([t[::-1]*L,-w[::-1]*W],1)])
def cluster(size,count,seed,Lr,ar,palette,spread=.42):
    r=np.random.default_rng(seed); Z=size*S; c=Image.new('RGBA',(Z,Z),(70,92,30,0)); n=Image.new('RGB',(Z,Z),(128,128,255))
    dc=ImageDraw.Draw(c); dn=ImageDraw.Draw(n)
    for u in np.sort(r.random(count)):
        a=r.random()*6.283; rad=(1-u*.75)*spread*Z*np.sqrt(r.random()); x=Z/2+np.cos(a)*rad; y=Z/2+np.sin(a)*rad
        L=r.uniform(*Lr)*Z; W=L*ar*r.uniform(.8,1.2); ang=a+r.normal(0,.7); P=leaf_poly(L,W); ca,sa=np.cos(ang),np.sin(ang); Q=[(x+px*ca-py*sa,y+px*sa+py*ca) for px,py in P]
        col=np.array(palette[r.integers(len(palette))],float)*(.45+.65*u)*r.uniform(.85,1.12); f=lambda k: tuple(int(min(255,v*k)) for v in col)+(255,)
        dc.polygon(Q,fill=f(1)); dc.polygon([(x+px*ca-py*sa,y+px*sa+py*ca) for px,py in P[:len(P)//2]],fill=f(1.13))
        dc.line([(x,y),(x+L*ca*.95,y+L*sa*.95)],fill=f(1.35),width=max(1,int(S*1.2)))
        nn=np.array([*r.normal(0,.32,2),1]); nn/=np.linalg.norm(nn); dn.polygon(Q,fill=tuple(int(v*127+128) for v in nn))
    c=c.resize((size,size),Image.LANCZOS); n=n.resize((size,size),Image.LANCZOS)
    A=np.asarray(c).copy(); m=A[...,3]<200; A[...,:3][m]=(np.array(palette[0])*.7).astype(np.uint8)
    return Image.fromarray(A),n
pal=[(96,128,34),(122,150,44),(74,108,30),(146,164,56),(110,138,36)]
atlas=Image.new('RGBA',(1024,1024)); na=Image.new('RGB',(1024,1024),(128,128,255))
for i in range(4):
    c,n=cluster(512,150,10+i,(.10,.17),.34,pal,.40); atlas.paste(c,((i%2)*512,(i//2)*512)); na.paste(n,((i%2)*512,(i//2)*512))
atlas.save('tex/leaf.png'); na.save('tex/leaf_n.png')
r=np.random.default_rng(3); W,H=256*S,1024*S; im=Image.new('RGBA',(W,H),(60,90,28,0)); d=ImageDraw.Draw(im)
for i in range(46):
    t=i/46; y=H*(.985-t*.95); L=W*.47*np.sin(np.pi*(t*.86+.12))**.7*(1-.25*t)
    for s in (-1,1):
        ang=-.45-.25*t; P=leaf_poly(L,L*.17+3,12); col=np.array([88+40*t,126+26*t,36])*r.uniform(.82,1.12)
        Q=[(W/2+s*(px*np.cos(ang)-py*np.sin(ang)),y+(px*np.sin(ang)+py*np.cos(ang))) for px,py in P]; d.polygon(Q,fill=tuple(int(min(255,v)) for v in col)+(255,))
        d.line([(W/2,y),(W/2+s*L*np.cos(ang),y+L*np.sin(ang))],fill=(168,186,92,255),width=2)
d.line([(W/2,H),(W/2,H*.04)],fill=(120,104,52,255),width=7)
im=im.resize((256,1024),Image.LANCZOS); A=np.asarray(im).copy(); m=A[...,3]<200; A[...,:3][m]=(74,104,32); Image.fromarray(A).save('tex/fern.png')
print('leaf ok')
