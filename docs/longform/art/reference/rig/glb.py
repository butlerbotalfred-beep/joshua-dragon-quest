import json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l]); o=20+l; bl=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+bl]
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; n=NC[a['type']]; off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride')
    sz=np.dtype(t).itemsize*n
    if st and st!=sz: r=np.frombuffer(B,np.uint8,count=st*(a['count']-1)+sz,offset=off); idx=np.arange(a['count'])[:,None]*st+np.arange(sz)[None]; r=r[idx].copy().view(t).reshape(a['count'],n)
    else: r=np.frombuffer(B,t,count=a['count']*n,offset=off).reshape(a['count'],n)
    return r
def save(p,j,chunks):
    B=bytearray(); 
    for c,v in zip(chunks,j['bufferViews']):
        while len(B)%4: B+=b'\0'
        v['buffer']=0; v['byteOffset']=len(B); v['byteLength']=len(c); B+=c
    while len(B)%4: B+=b'\0'
    j['buffers']=[{'byteLength':len(B)}]; s=json.dumps(j,separators=(',',':')).encode(); s+=b' '*((4-len(s)%4)%4)
    open(p,'wb').write(b'glTF'+struct.pack('<III',2,12+8+len(s)+8+len(B),0)[0:8]+struct.pack('<I',len(s))+b'JSON'+s+struct.pack('<I',len(B))+b'BIN\0'+bytes(B))
