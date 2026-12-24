# Give a still GLB a skeleton: hand-placed joints, computed skin weights (heat diffusion over the mesh), then write a skinned GLB.
import os,sys,json,copy,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from glb import *
def seg_dist(P,a,b):
    ab=b-a; t=np.clip(((P-a)@ab)/max(ab@ab,1e-12),0,1); return np.linalg.norm(P-(a+t[:,None]*ab),axis=1)
def refine(P,N,U,I,levels=1,al=.7):
    # Phong tessellation: split every triangle in four and pull the new points onto the curved surface the normals describe
    for _ in range(levels):
        e=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); es=np.sort(e,1); u,inv=np.unique(es,axis=0,return_inverse=True); inv=inv.ravel(); a,b=u.T
        m=(P[a]+P[b])/2; pa=m-((m-P[a])*N[a]).sum(1,keepdims=True)*N[a]; pb=m-((m-P[b])*N[b]).sum(1,keepdims=True)*N[b]
        flat=((N[a]*N[b]).sum(1,keepdims=True)>.2); m=np.where(flat,(1-al)*m+al*(pa+pb)/2,m); n=N[a]+N[b]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        k=len(P); t=len(I); m01,m12,m20=(k+inv[i*t:(i+1)*t] for i in range(3)); P=np.concatenate([P,m]); N=np.concatenate([N,n]); U=np.concatenate([U,(U[a]+U[b])/2])
        I=np.concatenate([np.stack([I[:,0],m01,m20],1),np.stack([m01,I[:,1],m12],1),np.stack([m20,m12,I[:,2]],1),np.stack([m01,m12,m20],1)])
    return P,N,U,I
def rig(src,dst,spec,cut=True,levels=0):
    j,B=load(src); pr=j['meshes'][0]['primitives'][0]; at=pr['attributes']; P=acc(j,B,at['POSITION']).astype(np.float64); I=acc(j,B,pr['indices']).reshape(-1,3).astype(np.int64)
    if levels:
        q=np.unique(np.round(P*1e5).astype(np.int64),axis=0,return_inverse=True)[1].ravel(); N=acc(j,B,at['NORMAL']).astype(np.float64); s=np.zeros((q.max()+1,3)); np.add.at(s,q,N); s/=np.maximum(np.linalg.norm(s,axis=1,keepdims=True),1e-9)
        Ns=np.where(((s[q]*N).sum(1,keepdims=True)>.35),s[q],N); P,N,U,I=refine(P,Ns,acc(j,B,at['TEXCOORD_0']).astype(np.float64),I,levels)
    J=spec['joints']; names=list(J); ix={n:i for i,n in enumerate(names)}; pos=np.array([J[n][1] for n in names],float)
    u,first,inv=np.unique(np.round(P*1e5).astype(np.int64),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V=P[first]; T=inv[I]
    segs=[(ix[s[0]],np.array(s[1],float),np.array(s[2],float),(s[3] if len(s)>3 else 1.0)) for s in spec['segments']]
    D=np.stack([seg_dist(V,a,b)/k for _,a,b,k in segs],1); mxr=[s[4] if len(s)>4 else 9 for s in spec['segments']]; D=np.where(D*np.array([q[3] for q in segs])[None]>np.array(mxr)[None],9,D); near=D.argmin(1); lab=np.array([s[0] for s in segs])[near]; dn=D[np.arange(len(V)),near]
    # adjacency; optionally cut faces that weld two unrelated parts together (horn tips fused to wings)
    grp=spec.get('groups',{}); g=np.array([grp.get(names[l],0) for l in lab]); bad=[]
    if cut:
        G=g[T]; bad=(G.min(1)!=G.max(1))&(G.min(1)>0); T=T[~bad]
    E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); E=np.unique(np.sort(E[E[:,0]!=E[:,1]],1),axis=0); a,b=E.T
    n=len(V); m=len(names)
    ed=np.linalg.norm(V[a]-V[b],axis=1); we=1/np.maximum(ed,1e-3)**1; wdeg=np.bincount(a,we,n)+np.bincount(b,we,n)
    S=spec.get('stiff',.02); H=S/np.maximum(dn,2e-3)**2*wdeg.mean()*.02+1e-6
    p=np.zeros((n,m)); p[np.arange(n),lab]=1
    def A(x):
        y=x*(wdeg+H)[:,None]
        for c in range(m): y[:,c]-=np.bincount(a,we*x[b,c],n)+np.bincount(b,we*x[a,c],n)
        return y
    M=1/(wdeg+H)[:,None]; x=p.copy(); r=H[:,None]*p-A(x); z=M*r; d=z.copy(); rz=(r*z).sum(0)
    for it in range(160):
        q=A(d); al=rz/np.maximum((d*q).sum(0),1e-30); x+=al*d; r-=al*q; z=M*r; nz=(r*z).sum(0); d=z+(nz/np.maximum(rz,1e-30))*d; rz=nz
        if np.abs(r).max()<1e-7: break
    W=np.clip(x,0,None); W/=W.sum(1,keepdims=True); W=W[inv]
    o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w[w<.02]=0; w/=w.sum(1,keepdims=True); w=w.astype(np.float32); o=o.astype(np.uint8)
    keep=np.ones(len(I),bool)
    if cut: G=g[inv[I]]; keep=~((G.min(1)!=G.max(1))&(G.min(1)>0))
    for nm,a0,b0,t0 in spec.get('taper',[]):   # give a part that was fused to something else a clean point
        a0=np.array(a0,float); b0=np.array(b0,float); ab=b0-a0; l=lab[inv]==ix[nm]; q=P[l]; t=((q-a0)@ab)/(ab@ab); k=np.clip((t-t0)/(1-t0),0,1); ax=a0+np.clip(t,0,1)[:,None]*ab; P[l]=ax+(q-ax)*(1-k)[:,None]**.8
    # rebuild file
    ch=[bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in j['bufferViews']]
    def add(arr,typ,ct,target=None,mm=False):
        j['bufferViews'].append({'buffer':0,**({'target':target} if target else {})}); ch.append(arr.tobytes()); e={'bufferView':len(ch)-1,'componentType':ct,'count':len(arr),'type':typ}
        if mm: e['min']=arr.min(0).tolist(); e['max']=arr.max(0).tolist()
        j['accessors'].append(e); return len(j['accessors'])-1
    if levels or spec.get('taper'):
        at['POSITION']=add(P.astype(np.float32),'VEC3',5126,34962,True)
    if levels:
        at['NORMAL']=add(N.astype(np.float32),'VEC3',5126,34962); at['TEXCOORD_0']=add(U.astype(np.float32),'VEC2',5126,34962); at.pop('TANGENT',None)
    at['JOINTS_0']=add(o,'VEC4',5121,34962); at['WEIGHTS_0']=add(w,'VEC4',5126,34962); pr['indices']=add(I[keep].reshape(-1,1).astype(np.uint32),'SCALAR',5125,34963)
    base=len(j['nodes']); 
    for n_ in names:
        par=J[n_][0]; t=np.array(J[n_][1],float)-(np.array(J[par][1],float) if par else 0); j['nodes'].append({'name':n_,'translation':t.tolist()})
    for n_ in names:
        ch_=[base+ix[k] for k in names if J[k][0]==n_]; 
        if ch_: j['nodes'][base+ix[n_]]['children']=ch_
    ib=np.tile(np.eye(4,dtype=np.float32),(m,1,1)); ib[:,3,:3]=-pos; j['skins']=[{'joints':[base+i for i in range(m)],'inverseBindMatrices':add(ib.reshape(m,16).astype(np.float32),'MAT4',5126),'skeleton':base}]
    mi=[i for i,nd in enumerate(j['nodes']) if 'mesh' in nd][0]; j['nodes'][mi]['skin']=0; j['nodes'][mi].pop('matrix',None); sc=j['scenes'][j.get('scene',0)]; sc['nodes']=[mi,base]
    for nd in j['nodes'][:base]: nd.pop('children',None)
    save(dst,j,ch); return dict(tris=int(keep.sum()),verts=len(P),joints=m,cut=int((~keep).sum()),iters=it+1)
