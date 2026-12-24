# The Great Dragon's skeleton: joints read off the grid of turn.html, fingers along the shortest ways over the wing.
#   python3 dragon.py <raw.glb> <out.glb>
import sys; from autorig import *
J={'root':(None,(0,-.34,-.06)),'spine':('root',(0,-.26,.10)),'chest':('spine',(0,-.10,.28)),'neck1':('chest',(0,.06,.41)),'neck2':('neck1',(0,.24,.42)),'neck3':('neck2',(0,.42,.385)),'head':('neck3',(0,.56,.44)),'jaw':('head',(0,.525,.53))}
T=[(0,-.47,-.24),(0,-.56,-.42),(-.05,-.66,-.56),(-.17,-.755,-.68),(-.33,-.80,-.71),(-.47,-.81,-.63),(-.55,-.80,-.48),(-.56,-.785,-.31),(-.47,-.78,-.12),(-.337,-.794,.018)]
pv='root'
for i,t in enumerate(T[:-1]): J[f'tail{i+1}']=(pv,t); pv=f'tail{i+1}'
S=[('root',(0,-.34,-.06),(0,-.26,.10),1.6),('root',(0,-.47,-.2),(0,-.34,-.06),1.5),('spine',(0,-.26,.10),(0,-.10,.28),1.7),('chest',(0,-.10,.28),(0,.06,.41),1.7),('chest',(0,-.25,.30),(0,-.10,.42),1.5),('neck1',(0,.06,.41),(0,.24,.42),1.2),('neck2',(0,.24,.42),(0,.42,.385),1.1),('neck3',(0,.42,.385),(0,.56,.44)),('head',(0,.56,.44),(0,.60,.62),1.1),('head',(0,.60,.62),(0,.55,.76)),('jaw',(0,.515,.54),(0,.482,.74),.72)]
for i in range(len(T)-1): S.append((f'tail{i+1}',T[i],T[i+1],1.0))
for s,x in (('L',1),('R',-1)):
    m=lambda p:(p[0]*x,p[1],p[2]); sh,el,wr=(.13,.06,.17),(.35,.14,.0),(.46,.575,.20)
    J['arm'+s]=('chest',m(sh)); J['fore'+s]=('arm'+s,m(el)); J['hand'+s]=('fore'+s,m(wr)); S+=[('arm'+s,m(sh),m(el),.8),('fore'+s,m(el),m(wr),.85),('hand'+s,m(wr),m((.495,.55,.35)),.7)]
    F=[[(.55,.4,.15),(.63,-.04,-.06),(.53,-.46,-.30),(.435,-.65,-.378)],[(.53,.38,.0),(.58,.0,-.25),(.51,-.3,-.37),(.418,-.488,-.41)],[(.43,.36,-.03),(.43,.15,-.2),(.42,-.1,-.37),(.377,-.334,-.413)],[(.41,.4,-.01),(.39,.18,-.17),(.36,-.05,-.27),(.342,-.238,-.309)]]
    for k,(a,b,c,t) in enumerate(F):
        J[f'f{k}a{s}']=('hand'+s,m(wr)); J[f'f{k}b{s}']=(f'f{k}a{s}',m(b)); J[f'f{k}c{s}']=(f'f{k}b{s}',m(c)); S+=[(f'f{k}a{s}',m(wr),m(a),.8),(f'f{k}a{s}',m(a),m(b),.8),(f'f{k}b{s}',m(b),m(c),.8),(f'f{k}c{s}',m(c),m(t),.8)]
    for q in ([(.06,.70,.50),(.15,.76,.42),(.13,.86,.23),(.16,.95,.165)],[(.10,.62,.44),(.19,.655,.35)]):
        for a,b in zip(q,q[1:]): S.append(('head',m(a),m(b),.7))
    a,b,c,d=(.19,-.16,.36),(.20,-.47,.35),(.20,-.82,.41),(.22,-.92,.52); J['shoulder'+s]=('chest',m(a)); J['elbow'+s]=('shoulder'+s,m(b)); J['paw'+s]=('elbow'+s,m(c)); S+=[('shoulder'+s,m(a),m(b),1.25),('elbow'+s,m(b),m(c)),('paw'+s,m(c),m(d)),('paw'+s,m(d),m((.25,-.93,.60)))]
    a,b,c,d=(.16,-.40,-.10),(.24,-.60,.02),(.22,-.72,-.24),(.24,-.90,-.17); J['thigh'+s]=('root',m(a)); J['shin'+s]=('thigh'+s,m(b)); J['foot'+s]=('shin'+s,m(c)); J['toes'+s]=('foot'+s,m(d)); S+=[('thigh'+s,m(a),m(b),1.35),('shin'+s,m(b),m(c),1.1),('foot'+s,m(c),m(d)),('toes'+s,m(d),m((.27,-.93,.0)))]
print(rig(sys.argv[1],sys.argv[2],{'joints':J,'segments':S,'groups':{},'taper':[],'stiff':.02},cut=False,levels=0))
# Her mouth was modeled shut. Cut it open along the lip line, give the lower half to the jaw, and let the throat follow a little.
j,B=load(sys.argv[2]); pr=j['meshes'][0]['primitives'][0]; at=pr['attributes']; get=lambda n: acc(j,B,at[n]).copy()
P,N,U,O,W=get('POSITION').astype(np.float32),get('NORMAL').astype(np.float32),get('TEXCOORD_0').astype(np.float32),get('JOINTS_0').astype(np.uint8),get('WEIGHTS_0').astype(np.float32); I=acc(j,B,pr['indices']).reshape(-1,3).astype(np.int64)
LZ=[.60,.62,.64,.665,.68,.70,.72,.74,.77]; LY=[.545,.53,.523,.521,.515,.510,.507,.504,.503]; hd,jw=[list(J).index(n) for n in ('head','jaw')]
lip=lambda z: np.interp(z,LZ,LY); C=P[I].mean(1); mouth=(P[I][:,:,2].min(1)>.60)&(C[:,1]>.44)&(np.abs(C[:,0])<.12)&(C[:,1]<.56); low=C[:,1]<lip(C[:,2]); smooth=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# the points of the lower triangles become points of their own
lt=np.where(mouth&low)[0]; used=np.unique(I[lt]); up=np.unique(I[~(mouth&low)]); shared=np.intersect1d(used,up); front=shared[(P[shared,2]>.605)&(np.abs(P[shared,1]-lip(P[shared,2]))<.02)]
new=np.full(len(P),-1); new[front]=len(P)+np.arange(len(front)); T=I[lt]; T=np.where(new[T]>=0,new[T],T); I[lt]=T; P,N,U,O,W=[np.concatenate([a,a[front]]) for a in (P,N,U,O,W)]
full=np.zeros((len(P),len(J)),np.float32); np.put_along_axis(full,O.astype(np.int64),W,1); full[np.arange(len(P))[:,None].repeat(4,1)[W<=0],O[W<=0]]=np.where(False,0,full[np.arange(len(P))[:,None].repeat(4,1)[W<=0],O[W<=0]])
zone=(P[:,2]>.50)&(P[:,1]>.43)&(P[:,1]<.60)&(np.abs(P[:,0])<.13); isl=np.zeros(len(P),bool); isl[used]=True; isl[front]=False; isl[len(P)-len(front):]=True
k=np.where(isl&(P[:,2]>.60),smooth(.585,.70,P[:,2])*.55+.45*smooth(.55,.66,P[:,2]),0); back=zone&~isl&(P[:,2]<=.62)&(P[:,1]<.53); k=np.where(back,smooth(.50,.66,P[:,2])*smooth(.545,.47,P[:,1])*.9,k)
rest=full.copy(); rest[:,hd]+=rest[:,jw]; rest[:,jw]=0; nose=zone&(P[:,2]>.6); rest[nose]=0; rest[nose,hd]=1; full=np.where(zone[:,None]|isl[:,None],rest*(1-k)[:,None],full); full[:,jw]+=np.where(zone|isl,k,0); full/=full.sum(1,keepdims=True)
O=np.argsort(-full,1)[:,:4]; W=np.take_along_axis(full,O,1); W/=W.sum(1,keepdims=True); ch=[bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in j['bufferViews']]
def put(i,a,ct=None): v=j['accessors'][i]; v['count']=len(a); v.pop('byteOffset',None); j['bufferViews'].append({'buffer':0}); ch.append(a.tobytes()); v['bufferView']=len(ch)-1; v['componentType']=ct or 5126
put(at['POSITION'],P); put(at['NORMAL'],N); put(at['TEXCOORD_0'],U); put(at['JOINTS_0'],O.astype(np.uint8),5121); put(at['WEIGHTS_0'],W.astype(np.float32)); put(pr['indices'],I.reshape(-1,1).astype(np.uint32),5125); at.pop('TANGENT',None); j['accessors'][at['POSITION']].update(min=P.min(0).tolist(),max=P.max(0).tolist())
save(sys.argv[2],j,ch); print('lips',len(front))
