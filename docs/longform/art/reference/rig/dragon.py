import sys; sys.path.insert(0,'/home/user/scratch/rig'); from autorig import *
J={'root':(None,(0,-.10,.05)),'spine':('root',(0,-.03,.09)),'chest':('spine',(0,.03,.12)),'neck1':('chest',(0,.075,.135)),'neck2':('neck1',(0,.115,.165)),'head':('neck2',(0,.135,.215)),'jaw':('head',(0,.095,.235))}
T=[(.015,-.165,-.02),(.022,-.205,-.12),(.055,-.225,-.21),(.12,-.23,-.285),(.21,-.226,-.322),(.30,-.232,-.29),(.345,-.245,-.235),(.352,-.262,-.185)]
pv='root'
for i,t in enumerate(T[:-1]): J[f'tail{i+1}']=(pv,t); pv=f'tail{i+1}'
S=[('root',(0,-.10,.05),(0,-.03,.09),1.3),('root',(0,-.18,.06),(0,-.10,.05),1.2),('root',(0,-.10,.05),T[0],1.1),('spine',(0,-.03,.09),(0,.03,.12),1.25),('chest',(0,.03,.12),(0,.075,.135),1.2),('neck1',(0,.075,.135),(0,.115,.165)),('neck2',(0,.115,.165),(0,.135,.215)),('head',(0,.135,.215),(0,.105,.32)),('jaw',(0,.095,.235),(0,.068,.295),.8)]
for i in range(len(T)-1): S.append((f'tail{i+1}',T[i],T[i+1],1.1))
G={}; TP=[]
for s,x in (('L',1),('R',-1)):
    m=lambda p:(p[0]*x,p[1],p[2])
    sh,el,wr=(.06,.055,.075),(.115,.085,.045),(.128,.185,.075); tips=[(.445,.075,.085),(.33,.237,.10),(.31,-.215,-.02),(.16,-.115,-.065)]
    J['arm'+s]=('chest',m(sh)); J['fore'+s]=('arm'+s,m(el)); J['hand'+s]=('fore'+s,m(wr)); S+= [('arm'+s,m(sh),m(el),.9),('fore'+s,m(el),m(wr),.9)]
    for k,t in enumerate(tips):
        mid=tuple(wr[i]*.5+t[i]*.5+((.05 if i==1 and k!=1 else 0)) for i in range(3)); J[f'f{k}a{s}']=('hand'+s,m(wr)); J[f'f{k}b{s}']=(f'f{k}a{s}',m(mid)); S+=[(f'f{k}a{s}',m(wr),m(mid),.9),(f'f{k}b{s}',m(mid),m(t),.9)]
        G[f'f{k}a{s}']=G[f'f{k}b{s}']=2
    G['hand'+s]=G['fore'+s]=2
    J['horn'+s]=('head',m((.022,.165,.225))); hp=[(.022,.165,.225),(.035,.19,.20),(.065,.207,.165),(.10,.203,.125),(.118,.19,.10)]
    for q in range(4): S.append(('horn'+s,m(hp[q]),m(hp[q+1]),[.8,.8,.6,.42][q],[.05,.04,.026,.02][q]))
    TP.append(('horn'+s,m(hp[2]),m(hp[4]),.05))
    G['horn'+s]=1
    hi,kn,an,to=(.055,-.105,.055),(.085,-.15,.13),(.085,-.225,.06),(.105,-.28,.13)
    J['thigh'+s]=('root',m(hi)); J['shin'+s]=('thigh'+s,m(kn)); J['foot'+s]=('shin'+s,m(an)); S+=[('thigh'+s,m(hi),m(kn),1.1),('shin'+s,m(kn),m(an)),('foot'+s,m(an),m(to))]
spec={'joints':J,'segments':S,'groups':G,'taper':TP,'stiff':.02}
print(rig('/home/user/wt/claude/originals/3d/dragons/great_black_dragon.glb','/home/user/scratch/rig/dragon_rig.glb',spec,levels=1))
