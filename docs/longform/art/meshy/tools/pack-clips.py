# Packs the four Meshy clip files into one small file: skeleton and movements only, no body, and with the
# Hips turned upright so the clips play directly on the rig-*-rigged_character_glb.glb skeletons.
import json,struct,sys,numpy as np
out,*files=sys.argv[1:]
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
W={'SCALAR':1,'VEC3':3,'VEC4':4}
def arr(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert a['componentType']==5126 and not v.get('byteStride')
    return np.frombuffer(b,'<f4',a['count']*W[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
s=2**-.5
def qx(q): # turn +90 degrees about X, applied before q
    x,y,z,w=q[:,0],q[:,1],q[:,2],q[:,3];return np.stack([s*w+s*x,s*y-s*z,s*z+s*y,s*w-s*x],1)
def tx(t): return np.stack([t[:,0],-t[:,2],t[:,1]],1)
g=None;blob=bytearray()
def put(a,kind):
    a=np.ascontiguousarray(a,'<f4');o=len(blob);blob.extend(a.tobytes());g['bufferViews'].append({'buffer':0,'byteOffset':o,'byteLength':a.nbytes})
    d={'bufferView':len(g['bufferViews'])-1,'componentType':5126,'count':len(a),'type':kind}
    if kind=='SCALAR': d.update(min=[float(a.min())],max=[float(a.max())])
    g['accessors'].append(d);return len(g['accessors'])-1
for f in files:
    j,b=load(f);names=[n.get('name') for n in j['nodes']]
    if g is None:
        nodes=[{k:v for k,v in n.items() if k not in('mesh','skin')} for n in j['nodes']]
        for n in nodes:
            if n['name']=='SmartRigArmature': n.pop('rotation',None)
            if n['name']=='Hips': n['rotation']=qx(np.array([n['rotation']]))[0].tolist();n['translation']=tx(np.array([n['translation']]))[0].tolist()
        g={'asset':{'version':'2.0'},'scene':0,'scenes':j['scenes'],'nodes':nodes,'animations':[],'bufferViews':[],'accessors':[]};ref=names
    assert names==ref
    for a in j['animations']:
        A={'name':a['name'],'channels':[],'samplers':[]};times={}
        for c in a['channels']:
            sm=a['samplers'][c['sampler']];node=names[c['target']['node']];p=c['target']['path']
            if p=='scale' or (p=='translation' and node!='Hips'): continue # bone lengths belong to each character
            how=sm.get('interpolation','LINEAR'); assert how in('LINEAR','STEP')
            v=arr(j,b,sm['output'])
            if node=='Hips': v=qx(v) if p=='rotation' else tx(v)
            if sm['input'] not in times: times[sm['input']]=put(arr(j,b,sm['input']),'SCALAR')
            A['samplers'].append({'input':times[sm['input']],'output':put(v,'VEC4' if p=='rotation' else 'VEC3'),'interpolation':how})
            A['channels'].append({'sampler':len(A['samplers'])-1,'target':c['target']})
        g['animations'].append(A)
g['buffers']=[{'byteLength':len(blob)}];t=json.dumps(g,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(blob))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
print(len(g['animations']),'clips',(28+len(t)+len(blob))//1024,'KB')
