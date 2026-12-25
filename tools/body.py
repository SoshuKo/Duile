"""rest pose: x=前, y=上, z=右. SDF -> marching cubes -> skin weights"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np, pickle
from skimage.measure import marching_cubes
BN=['pelvis','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR']
B={n:i for i,n in enumerate(BN)}
A=np.array
UA,FA,TH,SH=.285,.265,.44,.43
J={'pelvis':A([0,.955,0.]),'spine':A([0,1.06,0.]),'chest':A([0,1.20,0.]),'head':A([.005,1.50,0.])}
for s,sg in(('L',-1),('R',1)):
    J['ua'+s]=A([0,1.425,.175*sg]); d=A([0,-.72,.694*sg]);d/=np.linalg.norm(d)
    J['fa'+s]=J['ua'+s]+d*UA; J['ha'+s]=J['fa'+s]+d*FA
    J['th'+s]=A([0,.93,.095*sg]); e=A([0,-1,.10*sg]);e/=np.linalg.norm(e)
    J['sh'+s]=J['th'+s]+e*TH; J['ft'+s]=J['sh'+s]+e*SH
ADIR={s:(J['ha'+s]-J['ua'+s])/np.linalg.norm(J['ha'+s]-J['ua'+s]) for s in 'LR'}
LDIR={s:(J['ft'+s]-J['th'+s])/np.linalg.norm(J['ft'+s]-J['th'+s]) for s in 'LR'}
def cap(P,a,b,r1,r2):
    ab=b-a;t=np.clip(((P-a)@ab)/(ab@ab),0,1);return np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(r1+(r2-r1)*t)
def ell(P,c,r,rot=None):
    q=P-c
    if rot is not None:q=q@rot
    k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(A(r)**2),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def box(P,c,h,r):
    q=np.abs(P-c)-(A(h)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
HS=1.0
def mesh(f,lo,hi,h):
    h=h*HS
    g=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]
    P=np.stack(np.meshgrid(*g,indexing='ij'),-1).astype(np.float32);D=np.empty(P.shape[:3],np.float32)
    for i in range(0,P.shape[0],16): D[i:i+16]=f(P[i:i+16])
    v,t,n,_=marching_cubes(D,0,spacing=(h,)*3);v=v+A(lo)
    e=h*.6;n=np.stack([f((v+e*np.eye(3)[k]).astype(np.float32))-f((v-e*np.eye(3)[k]).astype(np.float32)) for k in range(3)],-1)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    # orientation: make tri normal agree with n
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);fl=(fn*n[t[:,0]]).sum(1)<0;t=t.copy();t[fl]=t[fl][:,::-1]
    return v.astype(np.float32),n.astype(np.float32),t.astype(np.int32)
def skin(v,prims,sig):
    """prims: (bone, fn)"""
    d=np.stack([f(v) for _,f in prims],1);w=np.exp(-(d-d.min(1,keepdims=True))/sig);W=np.zeros((len(v),16))
    for k,(b,_) in enumerate(prims): W[:,B[b]]+=w[:,k]
    for bl in('thL','shL','ftL'):
        pass
    L=[B['thL'],B['shL'],B['ftL']];R=[B['thR'],B['shR'],B['ftR']]
    lz=v[:,2]<0;W[np.ix_(lz,R)]*=0;W[np.ix_(~lz,L)]*=0
    ix=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,ix,1);w4/=w4.sum(1,keepdims=True)
    return ix.astype(np.int32),w4.astype(np.float32)
def rigid(v,b): 
    ix=np.zeros((len(v),4),np.int32);ix[:]=B[b];w=np.zeros((len(v),4),np.float32);w[:,0]=1;return ix,w
def pack(m,sk): return dict(v=m[0],n=m[1],t=m[2],bi=sk[0],bw=sk[1])

def top(style='robe',h=.0095):
    """上衣"""
    f=dict(robe=(1.0,.052,.058),suit=(.95,.044,.040),shirt=(.88,.040,.036),vest=(1.0,.047,.040))[style];g,ra,rw=f
    P=[('chest',lambda p:ell(p,A([.004,1.315,0]),(.122*g,.175,.172*g))),('chest',lambda p:cap(p,A([-.012,1.415,-.11]),A([-.012,1.415,.11]),.066*g,.066*g)),
       ('spine',lambda p:ell(p,A([.004,1.13,0]),(.108*g,.15,.138*g))),('pelvis',lambda p:ell(p,A([0,.985,0]),(.118*g,.10,.150*g))),
       ('chest',lambda p:cap(p,A([-.01,1.40,0]),A([0,1.475,0]),.075,.062))]
    for s in 'LR':
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s]
        P+= [('ua'+s,lambda p,a=a,b=b:cap(p,a,b,.066*g,ra)),('fa'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*.90,ra*1.02,rw))]
    def F(p):
        d=P[0][1](p)
        for _,q in P[1:5]: d=smin(d,q(p),.05)
        ar=None
        for s,k in(('L',5),('R',7)):
            u=smin(P[k][1](p),P[k+1][1](p),.018);d=smin(d,u,.035)
            # cuff
            c=J['ha'+s];b=J['fa'+s];ax=(c-b)/FA;q=(p-(b+(c-b)*.90));t=q@ax
            d=smax(d,np.where((p[...,2]*(1 if s=='R' else -1)>.3),t,-1),.006)
            if style=='robe':
                e=cap(p,b+(c-b)*.84,b+(c-b)*.885,rw*1.04,rw*1.04);d=smin(d,e,.006)
        # 裾・襟の切り落とし
        d=smax(d,.93-p[...,1],.012);d=smax(d,p[...,1]-1.487,.01)
        d=np.where(p[...,1]>1.40,smax(d,-cap(p,A([.012,1.45,0]),A([.016,1.60,0]),.056,.062),.008),d)
        if style in('robe','suit','vest'):  # 前合わせ
            s=(p[...,1]-1.05);ln=np.abs(p[...,2]+(.10*(s/.42) if style!='suit' else np.clip((p[...,1]-1.17)*.42,0,.2)*np.sign(p[...,2])*-1))-.0045
            on=(p[...,0]>.03);d=np.where(on,smax(d,-np.maximum(ln,np.abs(d)-.007),.004),d)
        if style=='suit':
            for zz in(-1,1): d=smin(d,cap(p,A([.128,1.17,.012*zz]),A([.10,1.44,.062*zz]),.010,.022),.012)
        return d
    m=mesh(F,(-.2,.90,-.62),(.2,1.50,.62),h);return pack(m,skin(m[0],P,.022))
def trousers(style='baggy',h=.0095):
    r=dict(baggy=(.103,.094,.088,.058),slim=(.090,.064,.057,.050))[style]
    P=[('pelvis',lambda p:ell(p,A([0,.945,0]),(.106,.085,.142)))]
    for s in 'LR':
        a,b,c=J['th'+s],J['sh'+s],J['ft'+s]
        P+=[('th'+s,lambda p,a=a,b=b:cap(p,a+A([0,-.02,0]),b,r[0],r[1])),('sh'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*(.80 if style=='baggy' else .99),r[2],r[3]))]
    def F(p):
        d=P[0][1](p);
        for k in(1,3):
            u=smin(P[k][1](p),P[k+1][1](p),.03)
            if style=='baggy':
                yy=p[...,1];u=u-.007*np.sin(yy*62+np.arctan2(p[...,0],p[...,2])*2)*np.exp(-((yy-.27)/.13)**2)
            d=smin(d,u,.022)
        return smax(d,(.155 if style=='baggy' else .075)-p[...,1],.012)
    m=mesh(F,(-.16,.06,-.36),(.16,1.08,.36),h);return pack(m,skin(m[0],P,.026))
def sash(h=.0075,y0=1.0,y1=1.10,g=1.0):
    def F(p):
        e=np.sqrt(((p[...,0]-.004)/(.137*g))**2+(p[...,2]/(.166*g))**2);d=(e-1)*.135
        d=d-.0035*np.cos((p[...,1]-y0)/(y1-y0)*2*np.pi*3)-.003
        q=np.abs(p[...,1]-(y0+y1)/2)-(y1-y0)/2;return smax(d,q,.018)
    m=mesh(F,(-.19,y0-.03,-.22),(.19,y1+.03,.22),h)
    return pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.12))],.05))
def boots(h=.0075,shaft=True,s='R'):
    a=J['ft'+s];z=a[2];yb=a[1]-.085;b=J['sh'+s]
    P=[('ft'+s,lambda p:smin(cap(p,A([-.035,yb+.045,z]),A([.10,yb+.034,z]),.043,.037),cap(p,A([.10,yb+.034,z]),A([.165,yb+.031,z]),.038,.030),.02)),
       ('sh'+s,lambda p:cap(p,a+A([0,.005,0]),a+(b-a)*(.36 if shaft else .10),.046,.066 if shaft else .05))]
    def F(p):
        d=smin(P[0][1](p),P[1][1](p),.035);d=smax(d,yb-p[...,1],.006)
        so=smax(smin(cap(p*A([1,0,1]),A([-.04,0,z]),A([.17,0,z]),.049,.042),9,.001),np.abs(p[...,1]-(yb+.011))-.011,.003);d=np.minimum(d,so)
        top=((p-(a+(b-a)*(.36 if shaft else .10)))@((b-a)/SH));return smax(d,top,.006)
    m=mesh(F,(-.13,yb-.01,z-.10),(.24,.36,z+.10),h);return pack(m,skin(m[0],P,.02))
def headsdf():
    def F(p):
        d=ell(p,A([-.008,1.652,0]),(.098,.103,.079));d=smin(d,ell(p,A([.030,1.588,0]),(.066,.074,.057)),.045)
        d=smin(d,ell(p,A([.060,1.548,0]),(.030,.026,.030)),.03)            # 顎
        d=smin(d,cap(p,A([.080,1.668,-.028]),A([.080,1.668,.028]),.013,.013),.022) # 眉
        for zz in(-1,1):
            d=smax(d,-ell(p,A([.108,1.637,.031*zz]),(.030,.015,.022)),.016)    # 眼窩
            d=smin(d,ell(p,A([.066,1.612,.043*zz]),(.026,.018,.018)),.02)      # 頬
            d=smin(d,ell(p,A([-.010,1.625,.081*zz]),(.020,.030,.009)),.008)
        d=smin(d,cap(p,A([.088,1.652,0]),A([.112,1.612,0]),.006,.013),.014)     # 鼻
        d=smin(d,ell(p,A([.090,1.578,0]),(.014,.012,.024)),.012)
        d=smin(d,cap(p,A([-.012,1.43,0]),A([-.004,1.57,0]),.056,.052),.03);return smax(d,1.425-p[...,1],.004)
    return F
def head(h=.006):
    m=mesh(headsdf(),(-.12,1.41,-.11),(.14,1.77,.11),h)
    return pack(m,skin(m[0],[('chest',lambda p:np.maximum(0,p[:,1]-1.44)),('head',lambda p:np.maximum(0,1.54-p[:,1]))],.03))
def hair(style,h=.0065):
    rs=np.random.RandomState(3);cs=[]
    if style=='perm':
        for i in range(120):
            u=rs.normal(size=3);u/=np.linalg.norm(u)
            if u[1]<-.35 or(u[0]>.45 and u[1]<.42): continue
            cs.append((A([-.012,1.662,0])+u*A([.100,.105,.084]),rs.uniform(.017,.027)))
    H=headsdf()
    def F(p):
        th={'short':.017,'tail':.015,'perm':.010,'long':.020,'old':.008}[style];x,y,z=p[...,0],p[...,1],p[...,2]
        d=np.minimum(H(p),9)-th*np.clip((y-1.56)/.10,.35,1)
        if style!='perm':
            a=np.arctan2(z,x+.012);d=d-.0035*np.sin(a*15+y*55*(1 if style!='tail' else .3))
        ln=np.interp(x,[-.03,.02,.055,.09],[1.565,1.625,1.690,1.712]) if style!='old' else np.interp(x,[-.05,0,.04,.09],[1.57,1.64,1.735,1.79])
        if style=='long': ln=np.where(x<.0,1.50,ln)
        d=smax(d,(ln-y)*.8,.010)
        if style in('short','long'):
            for zz in(-.05,-.022,.008,.038,.06): d=smin(d,cap(p,A([.050,1.760,zz*.55]),A([.104,1.712,zz]),.016,.005),.014)
        if style=='tail': d=smin(d,ell(p,A([-.125,1.705,0]),(.032,.030,.030)),.012)
        if style=='perm':
            for c,r in cs: d=smin(d,np.linalg.norm(p-c,axis=-1)-r,.007)
        if style=='old':
            d=smin(d,smax(ell(p,A([.075,1.525,0]),(.034,.062,.040)),p[...,1]-1.572,.01),.01)
        return d
    m=mesh(F,(-.17,1.45,-.13),(.15,1.80,.13),h);return pack(m,rigid(m[0],'head'))
def band(h=.006):
    def F(p):
        d=ell(p,A([-.004,1.645,0]),A([.104,.112,.086]));d=np.minimum(d+.0,9);q=np.abs(p[...,1]-1.640-p[...,0]*-.06)-.021;return smax(np.abs(d)-.005,q,.004)
    m=mesh(F,(-.14,1.58,-.12),(.14,1.70,.12),h);return pack(m,rigid(m[0],'head'))
# 手: 局所 X=前腕の延長, Y=握り軸(刃の向き), Z=掌側
def hand(kind,h=.0042):
    ys=(.030,.010,-.010,-.029)
    def F(p):
        d=box(p,A([.045,0,0]),(.046,.041,.017),.014);d=smin(d,cap(p,A([-.018,0,0]),A([.02,0,0]),.026,.029),.018)
        for i,y in enumerate(ys):
            if kind=='fist': q=[A([.088,y,-.002]),A([.103,y,.024]),A([.082,y,.044]),A([.060,y,.036])]
            else:
                l=(.9,1,.95,.78)[i];sp=(y)*.35;q=[A([.088,y,0]),A([.088+.040*l,y+sp*.5,.006]),A([.088+.066*l,y+sp*.8,.017]),A([.088+.084*l,y+sp,.031])]
            u=np.minimum(np.minimum(cap(p,q[0],q[1],.0125,.0115),cap(p,q[1],q[2],.0115,.0105)),cap(p,q[2],q[3],.0105,.009));d=smin(d,u,.006)
        t=[A([.020,.036,.010]),A([.052,.050,.030]),A([.082,.040,.050])] if kind=='fist' else [A([.020,.036,.008]),A([.050,.062,.022]),A([.080,.070,.034])]
        return smin(d,np.minimum(cap(p,t[0],t[1],.015,.013),cap(p,t[1],t[2],.0125,.010)),.01)
    v,n,t=mesh(F,(-.065,-.06,-.03),(.19,.10,.075),h);return dict(v=v,n=n,t=t)
def lathe(prof,n=14):
    pr=A(prof);a=np.linspace(0,2*np.pi,n,endpoint=False);v=[];
    for y,r in pr:
        for t in a: v.append([r*np.cos(t),y,r*np.sin(t)])
    T=[]
    for i in range(len(pr)-1):
        for k in range(n):
            a0=i*n+k;b0=i*n+(k+1)%n;T+=[[a0,a0+n,b0],[b0,a0+n,b0+n]]
    return flat(A(v),A(T))
def flat(v,t):
    q=v[t].reshape(-1,3);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
    return dict(v=q.astype(np.float32),n=np.repeat(fn,3,0).astype(np.float32),t=np.arange(len(q)).reshape(-1,3).astype(np.int32))
HC=A([.072,0,.024]) # 握りの中心
def knife(L=.33,w=.046,th=.010):
    ys=np.array([0,.03,.45,.70,.86,.95,1.0])*L+.062;ws=A([.8,1,1.03,.95,.70,.36,.02])*w;sk=A([0,0,.0,.03,.12,.24,.36])*w
    v=[]
    for y,ww,s in zip(ys,ws,sk):
        e_=ww-w*.5;b_=-w*.5+.10*w*max(0,(y-.062)/L-.72)/.28;t_=th*.5*max(ww/w,.02)**.6;m_=b_+(e_-b_)*.42;v+=[[max(e_,b_+.0008),y,0],[m_,y,t_],[b_,y,0],[m_,y,-t_]]
    v=A(v);T=[]
    for i in range(len(ys)-1):
        for k in range(4):
            a=i*4+k;b=i*4+(k+1)%4;T+=[[a,b,a+4],[b,b+4,a+4]]
    T=A(T);m=flat(v,T);out=(m['n']*(m['v']-A([0,0,0])*1)).sum(1)
    c=m['v'].reshape(-1,3,3).mean(1);nn=m['n'][::3]
    bad=(nn*np.c_[c[:,0]*1,c[:,1]*0,c[:,2]*50]).sum(1)<0
    m['n']=np.where(np.repeat(bad,3)[:,None],-m['n'],m['n'])
    m['v']=m['v']+HC.astype(np.float32);return m
def grip(): m=lathe([(-.075,0),(-.075,.016),(-.06,.0145),(0,.0125),(.05,.0145),(.052,.021),(.064,.021),(.066,0)]);m['v']=m['v']+HC.astype(np.float32);return m
def rod(L0,L1,r): m=lathe([(L0,0),(L0,r),(L1,r),(L1,0)]);m['v']=m['v']+HC.astype(np.float32);return m
def topsdf(g,ra=.044):
    def F(p):
        d=ell(p,A([.004,1.315,0]),(.122*g,.175,.172*g))
        for q in(cap(p,A([-.012,1.415,-.11]),A([-.012,1.415,.11]),.066*g,.066*g),ell(p,A([.004,1.13,0]),(.108*g,.15,.138*g)),ell(p,A([0,.985,0]),(.118*g,.10,.150*g)),cap(p,A([-.01,1.40,0]),A([0,1.475,0]),.075,.062)): d=smin(d,q,.05)
        return d
    return F
def patch(kind,g=.95,h=.0055):
    T=topsdf(g)
    def F(p):
        y,z,x=p[...,1],np.abs(p[...,2]),p[...,0]
        if kind=='vneck': d=smax(np.abs(T(p)-.004)-.006,np.maximum(z-np.clip((y-1.185)*.27,0,.07),np.maximum(1.18-y,y-1.475)),.003)
        else: d=smax(np.abs(T(p)-.011)-.006,np.maximum(z-np.interp(y,[1.18,1.42,1.435,1.47],[.026,.014,.021,.018]),np.maximum(1.18-y,y-1.465)),.004)
        return np.maximum(d,-(x-.02))
    m=mesh(F,(-.02,1.15,-.12),(.17,1.50,.12),h);return pack(m,skin(m[0],[('chest',lambda p:np.maximum(0,1.24-p[:,1])),('spine',lambda p:np.maximum(0,p[:,1]-1.10))],.05))
def collar(r=.064,y0=1.452,y1=1.50,h=.0055):
    def F(p):
        c=cap(p,A([-.010,1.42,0]),A([-.002,1.56,0]),r,r*.94);yy=p[...,1]-p[...,0]*-.10
        return smax(np.abs(c)-.0055,np.abs(yy-(y0+y1)/2)-(y1-y0)/2,.004)
    m=mesh(F,(-.09,1.42,-.09),(.09,1.53,.09),h);return pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.56-p[:,1]))],.04))
if __name__=='__main__':
    import time,sys
    if len(sys.argv)>1: HS=float(sys.argv[1])
    t=time.time();M={}
    for s in('robe','suit','shirt','vest'): M['top_'+s]=top(s)
    for s in('baggy','slim'): M['tr_'+s]=trousers(s)
    M['sash']=sash();M['belt']=sash(y0=.985,y1=1.02,g=.97)
    for s in 'LR': M['boot'+s]=boots(s=s);M['shoe'+s]=boots(s=s,shaft=False)
    M['vneck']=patch('vneck');M['vtie']=patch('vtie');M['collar']=collar();M['head']=head();M['band']=band()
    for s in('short','tail','perm','long','old'): M['hair_'+s]=hair(s)
    for k in('fist','open'):
        m=hand(k);M['R'+k]=m;q=dict(v=m['v']*A([1,1,-1],np.float32),n=m['n']*A([1,1,-1],np.float32),t=m['t'][:,::-1].copy());M['L'+k]=q
    M['knife']=knife();M['grip']=grip();M['baton']=rod(-.07,.50,.014);M['pipe']=rod(-.12,.72,.016);M['cane']=rod(-.10,.80,.014)
    pickle.dump(M,open(DIR+'mesh.pkl','wb') if len(sys.argv)<2 else open(DIR+'mesh_lo.pkl','wb'));print({k:len(v['t']) for k,v in M.items()},time.time()-t)
