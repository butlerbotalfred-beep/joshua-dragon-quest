# helpers: read a GLB, and map every texel of its color map to a point and a normal on the body
import json,struct,io,numpy as np
from PIL import Image
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),bytearray(b[28+n:])
def view(j,b,i): v=j['bufferViews'][i];o=v.get('byteOffset',0);return bytes(b[o:o+v['byteLength']])
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    assert not v.get('byteStride') or v['byteStride']==w*np.dtype(t).itemsize
    return np.frombuffer(bytes(b),t,a['count']*w,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,w)
def image(j,b,tex): i=j['images'][j['textures'][tex]['source']];return Image.open(io.BytesIO(view(j,b,i['bufferView']))),i
def bake(P,N,U,T,S):
    pos=np.full((S,S,3),np.nan,'f4');nor=np.zeros((S,S,3),'f4')
    for t in T:
        u=U[t]*S-.5;x0,y0=np.maximum(np.floor(u.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(u.max(0)+1).astype(int),S-1)
        d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
        if abs(d)<1e-9 or x1<x0 or y1<y0: continue
        y,x=np.mgrid[y0:y1+1,x0:x1+1];a=((x-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(y-u[0,1]))/d;c=((u[1,0]-u[0,0])*(y-u[0,1])-(x-u[0,0])*(u[1,1]-u[0,1]))/d
        e=1.5/max(abs(d)**.5,1);m=(a>=-e)&(c>=-e)&(a+c<=1+e)
        w=np.stack([1-a-c,a,c],-1)[m];pos[y0:y1+1,x0:x1+1][m]=w@P[t];nor[y0:y1+1,x0:x1+1][m]=w@N[t]
    return pos,nor
