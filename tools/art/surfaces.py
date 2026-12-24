# Every tiling surface that is not in texgen2.py: planks, plaster, thatch, blocks, slate, cobbles, meadow, metals, volcanic rock, ash, snow, ice, tiles, cloth.
# Writes assets/textures/<name>_c.webp (color) and <name>_n.webp (normal in red and green, roughness in blue).
# Run in a folder holding texgen.py and tex/ (after texgen.py, texgen2.py and leafgen.py):  python3 surfaces.py <out folder>
import sys, os
import numpy as np
from PIL import Image, ImageFilter
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'texgen.py')).read().split('# rock')[0]
exec(src)
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
def sample(a,X,Y):
    X=X%N; Y=Y%N; x0=X.astype(int); y0=Y.astype(int); fx=X-x0; fy=Y-y0; x1=(x0+1)%N; y1=(y0+1)%N; x0%=N; y0%=N
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
def warp(a,amp,f,seed): return sample(a,xx+(fbm(N,f,f,4,seed)-.5)*amp,yy+(fbm(N,f,f,4,seed+99)-.5)*amp)
def flat(c): return C(*c)*np.ones((N,N,3),np.float32)
def put(name,col,h,rough,s=12,size=1024,q=84):
    a=np.clip(col*255,0,255).astype(np.uint8); Image.fromarray(a).resize((size,size),Image.LANCZOS).save(f'{OUT}/{name}_c.webp',quality=q,method=4)
    n=normal(h,s)*.5+.5; r=np.clip(rough*np.ones((N,N),np.float32),0,1); Image.fromarray(np.clip(np.dstack([n[...,0],n[...,1],r])*255,0,255).astype(np.uint8)).resize((size,size),Image.LANCZOS).save(f'{OUT}/{name}_n.webp',quality=90,method=4)
fine=fbm(N,48,48,5,900,.62); mid=fbm(N,9,9,5,910); big=fbm(N,3,3,5,920); grain=fbm(N,140,140,3,930,.7)
def bricks(rows,cols,gap,seed,jit=.25):   # rows of blocks of uneven width; returns edge distance (0 at a joint) and a number for each block
    r=np.random.default_rng(seed); v=yy/N*rows; ri=v.astype(int)%rows; fy=v-np.floor(v); ed=np.ones((N,N),np.float32)*9; idn=np.zeros((N,N),np.float32)
    for k in range(rows):
        cut=np.sort((np.arange(cols)+r.random()*.9+r.uniform(-jit,jit,cols))/cols%1); m=ri==k; u=(xx/N)[m]; j=np.searchsorted(cut,u)%cols; a=cut[j-1]; b=cut[j]; d=np.minimum((u-a)%1,(b-u)%1)*N; e=np.minimum(fy[m],1-fy[m])*N/rows; ed[m]=np.minimum(d,e); idn[m]=r.random(cols)[j]
    return ss(gap*.4,gap*1.6,ed+(fine-.5)*gap*1.4),idn
# planks: long boards with grain, knots, gaps and wear
v=xx/N*7; bi=v.astype(int)%7; fx=v-np.floor(v); rr=np.random.default_rng(4).random(7).astype(np.float32); edge=ss(.0,.035,np.minimum(fx,1-fx)); g=warp(fbm(N,60,3,5,700,.55,True),50,3,710); g2=fbm(N,120,4,4,720,.6); end=ss(0,.004,np.abs((yy/N+rr[bi]*.9)%1-.5)); h=(.35+.4*g+.25*g2)*edge*end; col=mix(flat((62,44,30)),C(156,120,82),ss(.2,.8,h)); col*= (.72+.5*rr[bi])[...,None]; col=mix(col,C(126,124,112),ss(.5,.75,big)*.4); put('planks',col,h,.72+.2*g2,14)
# plaster, warm and cracked, straw showing
cr1,cr2,_,_=worley(N,16,21); cr=ss(0,.006,warp(cr2-cr1,120,5,730)); st=warp(fbm(N,60,60,3,740,.5,True),40,8,741); h=.5*mid+.3*fine+.2*st; h*=.8+.2*cr; col=mix(flat((190,172,140)),C(228,214,184),ss(.3,.7,h)); col=mix(col,C(140,112,78),ss(.56,.7,big)*.5); col=mix(col,C(120,104,84),(1-cr)*.6); put('plaster',col,h,.9,7)
# thatch: layers of straw
lay=(yy/N*6)%1; s1=fbm(N,170,7,4,750,.6); h=.55*s1+.45*(1-lay)**.6; col=mix(flat((74,56,32)),C(196,160,92),ss(.25,.85,h)); col*=(.55+.6*ss(0,.3,1-lay+.1*s1))[...,None]; col=mix(col,C(88,100,48),ss(.55,.7,big)*.4); put('thatch',col,h,.95,16)
# cut stone blocks
e,idn=bricks(6,4,7,31); h=e*(.55+.2*mid+.15*idn)+.12*fine; col=mix(flat((58,55,50)),mix(flat((150,143,130)),C(176,160,136),idn),e); col*=(.7+.35*fine+.25*mid*1.0)[...,None]; col=mix(col,C(96,104,66),ss(.55,.72,mid)*(1-e*.7)*.6); put('blocks',col,h,.86,12)
# slate roof
e,idn=bricks(14,9,4,41,.12); lay=(yy/N*14)%1; h=e*(.4+.5*(1-lay))+.12*fine; col=mix(flat((28,32,38)),mix(flat((78,90,104)),C(104,108,112),idn),e); col*=(.75+.5*fine*(.6+.4*idn))[...,None]; col=mix(col,C(98,106,66),ss(.6,.74,mid)*.5); put('slate',col,h,.62+.2*fine,14)
# round cobbles
a,b,i,_=worley(N,170,51); e=ss(.0,.03,b-a); dome=np.clip(1-a/.055,0,1)**.5; rr=np.random.default_rng(8).random(170).astype(np.float32); h=e*(.35+.65*dome)+.08*fine; col=mix(flat((62,54,44)),C(148,142,132),e*(.4+.6*dome)); col*=(.72+.42*rr[i])[...,None]; col*=(.8+.35*fine)[...,None]; put('cobble',col,h,.8,14)
# earth road, worn, with small stones
a,b,i,_=worley(N,900,61); rs=np.random.default_rng(9).random(900).astype(np.float32); size=.004+.009*rs[i]**3; dome=np.clip(1-a/size,0,1)**.5*(np.random.default_rng(10).random(900)[i]>.62); h=.55*mid+.4*fine+.35*dome; col=mix(flat((74,57,40)),C(142,114,82),ss(.28,.78,.6*mid+.4*fine)); col=mix(col,flat((112,100,86))*(.7+.5*rs[i])[...,None],ss(.05,.5,dome)*.85); col*=(.9+.2*fbm(N,6,6,4,612))[...,None]; put('earth',col,h,.94,9)
# meadow ground: short grass and clover from above
gr=fbm(N,110,110,4,760,.7); h=.6*gr+.4*mid; col=mix(flat((44,62,22)),C(118,146,54),ss(.3,.72,h)); col=mix(col,C(160,156,82),ss(.6,.78,fbm(N,24,24,4,770))*.4); put('meadow',col,h,.95,9)
# bronze with verdigris
pit=ss(.5,.8,fine); ver=ss(.46,.62,.6*mid+.4*fbm(N,20,20,4,780)); h=.4*fine+.25*mid-.2*pit; col=mix(flat((126,86,42)),C(196,142,74),ss(.3,.8,mid)); col=mix(col,C(70,128,112),ver*.85); put('bronze',col,h,.34+.5*ver+.1*fine,6)
# dark iron
h=.5*fine+.3*mid; col=mix(flat((38,38,42)),C(84,84,90),ss(.3,.8,fine)); col=mix(col,C(120,66,36),ss(.6,.75,mid)*.6); put('iron',col,h,.45+.35*ss(.55,.75,mid),7,512)
# basalt: six-sided columns seen from the side and above, and lava skin
a,b,i,_=worley(N,60,71); e=ss(0,.012,b-a); rid=warp(fbm(N,5,5,6,790,.55,True),140,3,795); h=(.35*rid+.3*fine+.35*big)*(.7+.3*e); col=mix(flat((22,20,24)),C(92,84,84),ss(.25,.8,h)); col=mix(col,C(110,70,52),ss(.58,.75,mid)*.35); put('basalt',col,h,.7+.2*fine,18)
# ash
h=.4*mid+.35*fine+.25*grain; col=mix(flat((58,54,54)),C(134,126,120),ss(.3,.75,h)); put('ash',col,h,.98,7,512)
# snow: soft drifts and sparkle in the roughness
dr=warp(fbm(N,4,10,5,800),80,3,805); h=.7*dr+.18*mid+.12*grain; col=mix(flat((176,196,224)),C(246,249,254),ss(.25,.7,h)); put('snow',col,h,.62-.35*(grain>.72),5)
# blue ice: smooth, cracked white deep inside
a,b,_,_=worley(N,14,81); c1=ss(.02,0,warp(b-a,160,4,810)); a,b,_,_=worley(N,60,83); c2=ss(.012,0,warp(b-a,90,5,815)); h=.4*mid+.2*big+.3*c1; col=mix(flat((44,104,146)),C(150,206,230),ss(.3,.75,mid)); col=mix(col,C(232,246,252),np.clip(c1*.75+c2*.35,0,1)); put('ice',col,h,.08+.25*c1+.12*fine,3)
# floor tiles, worn and royal
tx=xx/N*6; ty=yy/N*6; te=np.minimum(np.minimum(tx%1,1-tx%1),np.minimum(ty%1,1-ty%1))*N/6; e=ss(2,7,te+(fine-.5)*5); idn=np.random.default_rng(3).random((6,6)).astype(np.float32)[ty.astype(int)%6,tx.astype(int)%6]; ck=(tx.astype(int)+ty.astype(int))%2; h=e*(.8+.1*idn)+.08*fine; col=mix(flat((60,52,48)),mix(flat((196,184,162)),C(92,104,128),ck.astype(np.float32)),e); col*=(.78+.3*mid+.1*fine)[...,None]; put('tile',col,h,.38+.35*fine,8)
# woven cloth (white: colored by the material)
wv=np.sin(xx/N*6.2832*96)*np.sin(yy/N*6.2832*96); h=.5+.3*wv+.2*fine; col=flat((214,210,204))*(.78+.12*wv+.2*mid)[...,None]; put('cloth',col,h,.92,5,512)
# dusty dry ground of the Craglands
a,b,i,_=worley(N,70,101); e=ss(0,.014,warp(b-a,60,6,820)); h=.5*mid+.3*fine+.25*e; col=mix(flat((120,88,66)),C(188,152,116),ss(.3,.75,.5*mid+.5*fine)); col*=(.72+.28*e)[...,None]; put('dust',col,h,.95,8)
# marble-dark stone of the castle's lower halls
h=.35*fine+.4*mid+.25*rid; e,idn=bricks(4,3,6,111,.1); h=h*.4+e*.6; col=mix(flat((26,24,34)),C(84,78,98),ss(.25,.85,.5*mid+.5*fine))*(.5+.5*e)[...,None]; col*=(.8+.35*idn)[...,None]; put('crypt',col,h,.5+.3*fine,10)
# the four from the first scene, packed the same way
for n,s in (('bark',1),('rock',1),('moss',1),('floor',1)):
    c=Image.open(f'tex/{n}_c.jpg'); c.save(f'{OUT}/{n}_c.webp',quality=86,method=4); m=np.asarray(Image.open(f'tex/{n}_n.jpg').convert('RGB')).copy(); m[...,2]=np.asarray(Image.open(f'tex/{n}_o.jpg').convert('RGB'))[...,1] if os.path.exists(f'tex/{n}_o.jpg') else 236; Image.fromarray(m).save(f'{OUT}/{n}_n.webp',quality=90,method=4)
for n in ('leaf','fern'): Image.open(f'tex/{n}.png').save(f'{OUT}/{n}.webp',quality=88,method=4,exact=True)
# a sheet to look at
names=sorted(f[:-7] for f in os.listdir(OUT) if f.endswith('_c.webp')); W=Image.new('RGB',(6*256,((len(names)+5)//6)*256))
for k,n in enumerate(names): W.paste(Image.open(f'{OUT}/{n}_c.webp').resize((512,512)).crop((0,0,256,256)),((k%6)*256,(k//6)*256))
W.save('surfaces.jpg',quality=88); print(' '.join(names))
