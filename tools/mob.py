"""10人組み手の相手：顔のない単色の人形。胸と背に番号の札、関節に輪。中ボスは笠、ボスは月の前立て"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,koto as K,celia as C_
from body import A,J,UA,FA,TH,SH,ell,cap,smin,smax,mesh,pack,rigid,skin
W=K.W;join=C_.join
def T(p):
    """起伏のない胴"""
    d=ell(p,A([.004,1.320,0]),(.112,.165,.152))
    for _,q in K.P[1:]: d=smin(d,q(p),.050)
    return d
def body(p):
    d=T(p)
    for k,sg in((0,-1),(2,1)):
        d=smin(d,smin(K.ARM[k][1](p),K.ARM[k+1][1](p),.016),.03);c=J['ha'+'LR'[k//2]];b=J['fa'+'LR'[k//2]];t=(p-(b+(c-b)*.90))@((c-b)/FA);d=smax(d,np.where(p[...,2]*sg>.3,t,-1),.006)
    return d
def suit(h=.0088):
    def F(p):
        y=p[...,1];d=body(p)-.004;d=smax(d,.93-y,.01);return smax(d,y-1.478,.012)
    m=mesh(F,(-.19,.91,-.62),(.19,1.50,.62),h);return pack(m,skin(m[0],W,.024))
def head(h=.0062):
    """卵形の頭。顔はない"""
    F=lambda p:smax(smin(smin(ell(p,A([.004,1.655,0]),(.103,.122,.087)),ell(p,A([.030,1.590,0]),(.066,.070,.058)),.05),cap(p,A([-.012,1.43,0]),A([-.004,1.57,0]),.052,.050),.03),1.425-p[...,1],.004)
    m=mesh(F,(-.13,1.41,-.12),(.14,1.80,.12),h);return pack(m,skin(m[0],[('chest',lambda p:np.maximum(0,p[:,1]-1.44)),('head',lambda p:np.maximum(0,1.54-p[:,1]))],.03))
def ring(o,ax,r,w=.009,t=.0045):
    ax=ax/np.linalg.norm(ax);u=np.cross(ax,A([1.,0,0]));u/=np.linalg.norm(u);v=np.cross(ax,u)
    F=lambda p:smax(np.abs(np.hypot((p-o)@u,(p-o)@v)-r)-t,np.abs((p-o)@ax)-w,.003);e=r+.02;return mesh(F,o-e,o+e,.0062)
def rings():
    R=[]
    for s in 'LR':
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];R+=[(ring(a+(b-a)*.92,b-a,.0475),'ua'+s),(ring(b+(c-b)*.88,c-b,.0405),'fa'+s)]
        a,b,c=J['th'+s],J['sh'+s],J['ft'+s];R.append((ring(a+(b-a)*.90,b-a,.076),'th'+s))
    f=lambda p:smax(np.abs(ell(p,A([.004,1.655,0]),(.103,.122,.087))-.003)-.0045,np.abs(p[...,1]-1.700+p[...,0]*.05)-.011,.003);m=mesh(f,(-.13,1.66,-.12),(.14,1.74,.12),.0058);R.append((m,'head')) # 額の帯
    return join([pack(m,rigid(m[0],b)) for m,b in R])
def belt():
    F=lambda p:smax(np.maximum(T(p)-.016,-(T(p)-.004)),np.abs(p[...,1]-1.020)-.024,.004);m=mesh(F,(-.19,.98,-.19),(.19,1.06,.19),.0062);return pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.10))],.05))
B=lambda X:body(X)-.004
def bib():
    R=[]
    for s in(1,-1):
        F=lambda p:smax(np.abs(B(p)-.006)-.0035,np.maximum(np.maximum(np.abs(p[...,2])-.082,np.abs(p[...,1]-1.300)-.078),-p[...,0]*s),.003);lo,hi=((-.01,1.20,-.10),(.19,1.40,.10)) if s>0 else ((-.19,1.20,-.10),(.01,1.40,.10));m=mesh(F,lo,hi,.0060);R.append(pack(m,skin(m[0],W,.022)))
    return join(R)
# 番号（縦横 0〜1、線の太さ）
N={1:[[(.06,.50),(.94,.52)]],2:[[(.18,.76),(.82,.77)],[(.06,.22),(.94,.23)]],3:[[(.14,.84),(.86,.85)],[(.22,.52),(.78,.53)],[(.05,.16),(.95,.17)]],
 4:[[(.10,.84),(.10,.14)],[(.10,.84),(.90,.84),(.90,.14)],[(.10,.18),(.90,.18)],[(.38,.84),(.36,.58),(.24,.42)],[(.62,.84),(.62,.48),(.80,.46)]],
 5:[[(.12,.88),(.88,.88)],[(.46,.88),(.36,.12)],[(.20,.54),(.76,.54),(.72,.12)],[(.04,.10),(.96,.10)]],6:[[(.50,.96),(.50,.76)],[(.06,.66),(.94,.66)],[(.36,.48),(.10,.08)],[(.62,.48),(.90,.08)]],
 7:[[(.06,.50),(.92,.62)],[(.44,.94),(.44,.18),(.56,.10),(.90,.12),(.92,.28)]],8:[[(.38,.80),(.32,.44),(.06,.12)],[(.56,.86),(.68,.46),(.95,.12)]],9:[[(.10,.66),(.70,.68),(.68,.22),(.78,.11),(.94,.14),(.95,.30)],[(.42,.94),(.38,.46),(.08,.08)]],10:[[(.05,.54),(.95,.54)],[(.50,.95),(.50,.05)]]}
def num(n):
    """札の上に、胸と背の面に沿って番号を描く"""
    V,Nn,T_=[],[],[]
    for s in(1,-1):
        for st in N[n]:
            P=A(st,float);Q=[P[0]]
            for a,b in zip(P[:-1],P[1:]):
                k=max(2,int(np.linalg.norm(b-a)/.09));Q+=[a+(b-a)*i/k for i in range(1,k+1)]
            Q=A(Q);d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;m=np.c_[-d[:,1],d[:,0]]*.055;o=len(V)
            for q,w in zip(Q,m):
                for g in(q+w,q-w):V.append(K.surf((0,1.300+(g[1]-.5)*.122,(g[0]-.5)*.122*-s),(s,0,0),.0135,B));Nn.append((s,.05,0))
            for i in range(len(Q)-1):a=o+i*2;T_+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    return A(V)-J['chest'],A(Nn,float),A(T_)
def kasa(h=.0068):
    """笠"""
    def F(p):
        q=p-A([.012,1.722,0]);r=np.hypot(q[...,0],q[...,2]);an=np.arctan2(q[...,2],q[...,0]);y=q[...,1]+.10*q[...,0];top=.108-.60*r-.10*np.maximum(0,r-.13);return smax(np.abs(y-top-.0016*np.cos(an*28))*.90-.0065,r-.225,.004)
    m=mesh(F,(-.24,1.52,-.25),(.26,1.87,.25),h);return pack(m,rigid(m[0],'head'))
def crest():
    """三日月の前立てと、後ろの飾り紐の結び"""
    c=A([.098,1.800,0]);n=A([1,.25,0]);n=n/np.linalg.norm(n);u=A([0,0,1.]);v=np.cross(u,n);v=v if v[1]>0 else -v
    def F(p):
        q=p-c;x,y,z=q@u,q@v,q@n;a=np.hypot(x,y)-.098;b=np.hypot(x,y-.040)-.088;return smax(smax(a,-b,.003),np.abs(z+.10*(x*x)/.1)-.0050,.003)
    m=mesh(F,c-.13,c+.13,.0048);r=smax;g=lambda p:smin(ell(p,A([.092,1.708,0]),(.012,.020,.016)),9,.001);q=mesh(g,(.07,1.67,-.03),(.12,1.74,.03),.005);return join([pack(m,rigid(m[0],'head')),pack(q,rigid(q[0],'head'))])
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));O=dict(q_suit=suit(),q_head=head(),q_ring=rings(),q_belt=belt(),q_bib=bib(),q_kasa=kasa(),q_crest=crest());M.update(O);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in O.items()})
