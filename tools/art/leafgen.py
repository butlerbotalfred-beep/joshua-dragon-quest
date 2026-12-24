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
# a frond: narrow leaflets with air between them, each cut into small lobes, darker toward the stem
for i in range(27):
    t=i/27; y=H*(.975-t*.95); L=W*.475*np.sin(np.pi*(t*.84+.14))**.75*(1-.22*t)
    for s in (-1,1):
        ang=-.30-.32*t+r.uniform(-.05,.05); k=r.uniform(.82,1.12); n=13; up=[]; dn=[]
        for j in range(n*4+1):
            q=j/(n*4); wide=(L*.105+5)*(1-q)**.55*(.35+.65*min(1,q*9)); lobe=.62+.38*abs(np.sin(q*n*np.pi)); up.append((q*L,-wide*lobe)); dn.append((q*L,wide*lobe+.10*L*q*q))
        up=[(x,yy+.10*L*(x/L)**2) for x,yy in up]; Q=[(W/2+s*(px*np.cos(ang)-py*np.sin(ang)),y+(px*np.sin(ang)+py*np.cos(ang))) for px,py in up+dn[::-1]]; col=np.array([62+34*t,104+26*t,34])*k; d.polygon(Q,fill=tuple(int(min(255,v)) for v in col)+(255,))
        m=[(W/2+s*(x*np.cos(ang)-.10*L*(x/L)**2*np.sin(ang)),y+x*np.sin(ang)+.10*L*(x/L)**2*np.cos(ang)) for x in np.linspace(0,L*.95,8)]; d.line(m,fill=tuple(int(v) for v in col*1.35)+(255,),width=5)
d.line([(W/2,H),(W/2,H*.03)],fill=(84,72,38,255),width=9)
im=im.resize((256,1024),Image.LANCZOS); A=np.asarray(im).copy(); m=A[...,3]<200; A[...,:3][m]=(64,100,34); Image.fromarray(A).save('tex/fern.png')
print('leaf ok')
