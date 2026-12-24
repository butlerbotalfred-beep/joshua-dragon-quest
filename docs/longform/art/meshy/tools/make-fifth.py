# The black hatchling: Frosty's model with a new color map (black scales, bone horns, amber eyes, red heart scales). No credits.
# python3 make-fifth.py frosty.glb fifth.glb [bake.npz]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from glbtex import *
src,dst=sys.argv[1:3];j,b=load(src);p=j['meshes'][0]['primitives'][0]
im,info=image(j,b,j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']);A=np.asarray(im.convert('RGB')).astype('f4')/255
if len(sys.argv)>3: z=np.load(sys.argv[3]);pos,nor=z['pos'],z['nor']
else: pos,nor=bake(*(acc(j,b,p['attributes'][k]) for k in('POSITION','NORMAL','TEXCOORD_0')),acc(j,b,p['indices']).reshape(-1,3).astype(int),A.shape[0])
S=A.shape[0];x,y,d=np.nan_to_num(pos,nan=-9.).transpose(2,0,1);r,g,bl=A.transpose(2,0,1);L=A@np.array([.3,.59,.11],'f4');step=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
mix=lambda c,t,m:c+(np.array(t,'f4')*1.0-c)*m[...,None] if not isinstance(t,np.ndarray) else c+(t-c)*m[...,None]
v=step(L,.25,.95)                                            # light and shade of the old scales, kept
scale=(.03+.25*v**2.2)[...,None]*np.array([.62,.84,1.32],'f4')
warm=step(r-bl,-.10,-.02)*step(L,.45,.6)                     # the belly plates were white
belly=(.02+.20*v**2)[...,None]*np.array([1.0,.86,.90],'f4')
C=scale+(belly-scale)*warm[...,None]
eye=(np.hypot(np.abs(x)-.105,y-.31)<.055)&(d>0.683)&(L<.42)
horn=step(bl/(r+.02),1.7,2.3)*step(.45-L,0,.1)*(~eye)*(y>.2)
C=mix(C,(.10+.9*step(L,.1,.45))[...,None]*np.array([.42,.36,.29],'f4'),horn)
iris=eye*step(bl/(r+.02),2.0,2.6);C=mix(C,(.35+.65*step(bl,.15,.6))[...,None]*np.array([1.,.55,.08],'f4'),iris);C=mix(C,(.004,.004,.006),eye*step(.14-L,0,.06))
# hearts, laid on from the front down the throat and chest
front=np.isfinite(pos[...,0])&(np.abs(x)<.03)&(nor[...,2]>.1)
hearts=[(.085,.030),(.015,.037),(-.07,.045),(-.17,.054),(-.285,.062),(-.41,.064)]
for cy,s in hearts:
    near=front&(np.abs(y-cy)<s);top=np.percentile(d[near],98)
    m=(np.abs(x)<1.6*s)&(np.abs(y-cy)<1.6*s)&(nor[...,2]>-.6)&(d>top-.14)
    X=x/s*1.05;Y=(y-cy)/s*1.05+.12;q=X*X+Y*Y-1;f=q-np.cbrt(X*X)*Y      # inside where f<0
    inside=m*step(-f,-.03,.05);rim=m*step(.38-f,0,.12)*(1-inside)
    C=mix(C,(.006,.006,.009),rim*.8);C=mix(C,(.30+.70*v)[...,None]*np.array([.60,.06,.06],'f4')*(.75+.25*step(-f,.05,.5))[...,None],inside)
out=Image.fromarray((np.clip(C,0,1)**(1/1.0)*255+.5).astype('u1'));o=io.BytesIO();out.save(o,'JPEG',quality=94,subsampling=0)
k=info['bufferView'];data=[view(j,b,i) for i in range(len(j['bufferViews']))];data[k]=o.getvalue();info['mimeType']='image/jpeg';buf=bytearray()
for v_,q in zip(j['bufferViews'],data): buf+=b'\0'*(-len(buf)%4);v_['byteOffset']=len(buf);v_['byteLength']=len(q);buf+=q
buf+=b'\0'*(-len(buf)%4);j['buffers']=[{'byteLength':len(buf)}];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(buf))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(buf),b'BIN\0')+buf);print('eye texels',int(eye.sum()),'of',S*S)
