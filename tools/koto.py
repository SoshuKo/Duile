"""エクストラキャラの部品：コトの上着・ブラウス・髪・包帯・長靴"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B
from body import A,J,FA,SH,ell,cap,smin,smax,mesh,pack,rigid,skin,headsdf,boots
RA,RW=.040,.034
P=[('chest',lambda p:ell(p,A([.002,1.325,0]),(.106,.158,.148))),('chest',lambda p:cap(p,A([-.012,1.412,-.095]),A([-.012,1.412,.095]),.056,.056)),
   ('spine',lambda p:ell(p,A([.002,1.13,0]),(.080,.14,.100))),('pelvis',lambda p:ell(p,A([-.004,.975,0]),(.116,.095,.150))),('chest',lambda p:cap(p,A([-.01,1.40,0]),A([0,1.475,0]),.066,.054))]
ARM=[]
for s in 'LR':
    a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];ARM+=[('ua'+s,lambda p,a=a,b=b:cap(p,a,b,.056,RA)),('fa'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*.90,RA*1.02,RW))]
W=P+ARM
def T(p):
    d=P[0][1](p)
    for _,q in P[1:]: d=smin(d,q(p),.045)
    for z in(-1,1): d=smin(d,ell(p,A([.070,1.318,.056*z]),(.056,.060,.058)),.030)
    return d
def body(p,arm=True):
    d=T(p)
    if arm:
        for k,sg in((0,-1),(2,1)):
            u=smin(ARM[k][1](p),ARM[k+1][1](p),.016);d=smin(d,u,.03)
            c=J['ha'+'LR'[k//2]];b=J['fa'+'LR'[k//2]];t=(p-(b+(c-b)*.90))@((c-b)/FA);d=smax(d,np.where(p[...,2]*sg>.3,t,-1),.006)
    return d
op=lambda y:np.interp(y,[.95,1.05,1.12,1.24,1.36,1.43,1.47],[.085,.066,.056,.074,.070,.046,.040])   # 前の開き
neck=lambda p,d:np.where(p[...,1]>1.40,smax(d,-cap(p,A([.012,1.45,0]),A([.016,1.60,0]),.052,.058),.008),d)
def coat(h=.0085):
    def F(p):
        y=p[...,1];d=body(p)-.006;d=smax(d,.955-y,.008);d=smax(d,y-1.470,.008);d=neck(p,d)
        return np.where(p[...,0]>.0,smax(d,op(y)-np.abs(p[...,2]),.005),d)
    m=mesh(F,(-.19,.93,-.62),(.19,1.50,.62),h);return pack(m,skin(m[0],W,.022))
def inner(y0,y1,off,h=.007,wide=.02,fold=0):
    def F(p):
        y=p[...,1];d=T(p)-off+fold*np.abs(np.sin(p[...,2]*150));d=smax(d,np.maximum(y0-y,y-y1),.004);d=neck(p,d);return smax(np.maximum(d,-(d+.03)),np.maximum(np.abs(p[...,2])-op(y)-wide,-p[...,0]),.004)
    m=mesh(F,(-.02,y0-.02,-.13),(.17,y1+.02,.13),h);return pack(m,skin(m[0],W,.022))
def surf(q,d,off,f=T):
    """q から d の向きに外へ出て、服の表面の点を返す"""
    d=A(d,float)/np.linalg.norm(d);t=np.linspace(0,.35,900);X=A(q)+t[:,None]*d;v=f(X.astype(np.float32))-off;i=np.where(v>0)[0][0];return X[i]
def tubes(paths,beads=(),h=.0036,ext=.012):
    """細い金の飾り。まとめて一つの形にする"""
    al=np.concatenate([A(p) for p in paths]+([A([b[0] for b in beads])] if len(beads) else []))
    out=[]
    for Q in paths:
        Q=A(Q);r=.0036
        # 円柱を直接つなぐ（四角い断面）
        d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;up=Q-A([0,0,0]);up=np.c_[Q[:,0],Q[:,1]*0,Q[:,2]];u=up-(up*d).sum(1,keepdims=True)*d;u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9;w=np.cross(d,u)
        k=6;an=np.arange(k)*2*np.pi/k;V=(Q[:,None]+r*(np.cos(an)[None,:,None]*u[:,None]+np.sin(an)[None,:,None]*w[:,None]));N=(V-Q[:,None])/r;n=len(Q)
        t=[[i*k+j,i*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)]+[[i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)];out.append((V.reshape(-1,3),N.reshape(-1,3),A(t)))
    for c,r in beads: # 八面体の粒
        c=A(c);D=A([[1,0,0],[-1,0,0],[0,1.5,0],[0,-1.5,0],[0,0,1],[0,0,-1]],float);t=A([[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]]);q=(c+D*r)[t].reshape(-1,3);fn=np.cross(D[t[:,1]]-D[t[:,0]],D[t[:,2]]-D[t[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True);out.append((q,np.repeat(fn,3,0),np.arange(24).reshape(-1,3)))
    v=[];n=[];t=[];o=0
    for a,b,c in out: v.append(a);n.append(b);t.append(c+o);o+=len(a)
    return np.concatenate(v).astype(np.float32),np.concatenate(n).astype(np.float32),np.concatenate(t).astype(np.int32)
def gold():
    Pt=[];Bd=[];C=lambda q:T(q)
    for s in(-1,1):
        ys=np.linspace(.965,1.462,22);e=[surf((0.0,y,s*op(y)*1.03),(1,0,0),.0085) for y in ys];Pt.append(e)                      # 前立て
        ys=np.linspace(1.06,1.405,12);v=[surf((0,y,s*np.interp(y,[1.06,1.2,1.405],[.076,.100,.104])),(1,0,s*.35),.0075) for y in ys];Pt.append(v)
        for q in v[1::2]: Bd.append((q,.0075))
        g=[surf((-.012,1.40,s*z),(.25,1,0),.0085,lambda X:body(X)) for z in np.linspace(.062,.185,8)];Pt.append(g);Bd+=[(q,.0075) for q in g[1::3]]                       # 肩
    for y in(1.045,1.175): Pt.append([surf((0,y,z),(1,0,0),.0085) for z in np.linspace(-op(y),op(y),9)])             # 胴衣の上下
    for y in(1.085,1.13): Bd.append((surf((0,y,0),(1,0,0),.010),.012))
    for z in(-.032,.032): Pt.append([surf((0,y,z),(1,0,0),.0085) for y in np.linspace(1.047,1.173,6)])
    x=surf((0,1.392,0),(1,0,0),.008);Bd+=[(x,.014),(x+A([0,.024,0]),.008),(x-A([0,.028,0]),.010),(x+A([-.003,0,.022]),.008),(x+A([-.003,0,-.022]),.008)]              # 胸の飾り
    m=tubes(Pt,Bd);return pack(m,skin(m[0],W,.022))
def rings():
    """袖口：金の縁と白いひだ、折り返し"""
    R={}
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA
        def sec(t0,t1,r0,r1,wav=0,h=.0055):
            p0,p1=b+(c-b)*t0,b+(c-b)*t1
            def F(p):
                q=p-p0;t=q@ax;rad=np.linalg.norm(q-t[...,None]*ax,axis=-1);L=np.linalg.norm(p1-p0);an=np.arctan2(p[...,0],p[...,1])
                rr=r0+(r1-r0)*np.clip(t/L,0,1)+wav*np.sin(an*9)*np.clip(t/L,0,1);return smax(np.abs(rad-rr)-.0045,np.maximum(-t,t-L),.003)
            lo=np.minimum(p0,p1)-.075;hi=np.maximum(p0,p1)+.075;m=mesh(F,lo,hi,h);return pack(m,rigid(m[0],'fa'+s))
        R['kcuff'+s]=sec(.66,.90,.043,.057);R['kring'+s]=sec(.885,.915,.0595,.0605,0,.0045);R['kfrill'+s]=sec(.86,1.02,.045,.056,.004)
    return R
def hair(h=.006):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];a=np.arctan2(z,x+.012)
        d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.026,.024,.016])*np.where(x<.02,np.clip((y-1.53)/.10,.10,1),np.clip((y-1.50)/.12,.45,1));d=d-.0040*np.sin(a*17+np.clip(1.75-y,0,1)*10)
        ln=np.interp(x,[-.02,.012,.045,.075,.09],[1.47,1.53,1.62,1.688,1.700]);d=smax(d,(ln-y)*.8,.009)
        # 前髪：右へ流れる束
        for x0,z0,x1,y1,z1,r in((.050,-.030,.112,1.672,-.052,.017),(.060,-.018,.120,1.660,-.022,.017),(.060,.000,.123,1.652,.012,.017),(.058,.014,.114,1.650,.043,.017),(.046,.030,.092,1.640,.066,.017)):
            m_=A([(x0+x1)/2+.020,1.728,(z0+z1)/2]);d=smin(d,smin(cap(p,A([x0,1.756,z0]),m_,r,r*.92),cap(p,m_,A([x1,y1,z1]),r*.92,.0035),.008),.007)
        for s in(-1,1): # 横の長い束
            q=[A([.046,1.70,s*.078]),A([.058,1.60,s*.094]),A([.066,1.50,s*.084]),A([.092,1.41,s*.092]),A([.104,1.34,s*.078])];r=[.018,.019,.017,.013,.003]
            for i in range(4): d=smin(d,cap(p,q[i],q[i+1],r[i],r[i+1]),.008)
        return d
    m=mesh(F,(-.17,1.30,-.14),(.16,1.82,.14),h);w=skin(m[0],[('head',lambda v:np.maximum(0,1.50-v[:,1])),('chest',lambda v:np.maximum(0,v[:,1]-1.42))],.03);return pack(m,w)
def bandage(h=.0046):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=H(p)-.0065;q=y-1.640+x*.05-z*.10;d=d-.0018*np.sin(q*230+z*22);return smax(np.maximum(d,-(d+.018)),np.abs(q)-.0275,.004)
    m=mesh(F,(-.14,1.58,-.12),(.14,1.71,.12),h);return pack(m,rigid(m[0],'head'))
def star():
    c=A([.030,1.722,-.098]);n=A([.25,.38,-.9]);n/=np.linalg.norm(n);u=np.cross(n,A([0,1,0]));u/=np.linalg.norm(u);w=np.cross(n,u);v=[];N=[]
    k=12;R=[.026 if i%2==0 else .0105 for i in range(k)];O=[c+(u*np.sin(i*np.pi/6)+w*np.cos(i*np.pi/6))*R[i] for i in range(k)];top=c+n*.011
    for i in range(k):
        t=[top,O[i],O[(i+1)%k]];f=np.cross(t[1]-t[0],t[2]-t[0]);f/=np.linalg.norm(f);f*=np.sign(f@n);v+=t;N+=[f]*3
    H=headsdf();ch=[]
    for dp in(.030,.055): # 髪に渡した鎖
        a,b=c,A([-.055,1.700,-.096]);ch.append([a+(b-a)*t-A([0,dp,0])*4*t*(1-t)+A([0,0,-.012])*np.sin(np.pi*t) for t in np.linspace(0,1,9)])
    m=tubes(ch);v=np.concatenate([A(v),m[0]]);N=np.concatenate([A(N),m[1]]);t=np.concatenate([np.arange(36).reshape(-1,3),m[2]+36]);return pack((v.astype(np.float32),N.astype(np.float32),t.astype(np.int32)),rigid(v,'head'))
def boot(s,h=.0065):
    a=J['ft'+s];z=a[2];yb=a[1]-.085;b=J['sh'+s]
    Q=[('ft'+s,lambda p:smin(cap(p,A([-.030,yb+.046,z]),A([.09,yb+.034,z]),.037,.032),cap(p,A([.09,yb+.032,z]),A([.165,yb+.026,z]),.032,.021),.02)),('sh'+s,lambda p:cap(p,a+A([0,.005,0]),a+(b-a)*.86,.039,.064))]
    def F(p):
        d=smin(Q[0][1](p),Q[1][1](p),.03);d=smax(d,yb+.010-p[...,1],.004);hl=smax(cap(p*A([1,0,1]),A([-.045,0,z]),A([-.030,0,z]),.024,.024),np.abs(p[...,1]-yb-.02)-.022,.003);so=smax(smin(cap(p*A([1,0,1]),A([.06,0,z]),A([.165,0,z]),.036,.026),9,.001),np.abs(p[...,1]-yb-.008)-.009,.003)
        t=(p-(a+(b-a)*.86))@((b-a)/SH);return smax(np.minimum(np.minimum(d,hl),so),t,.005)
    m=mesh(F,(-.13,yb-.01,z-.12),(.22,.56,z+.12),h);return pack(m,skin(m[0],Q,.02))
def lace(s):
    """編み上げの紐と、上の金の飾り"""
    a,b=J['ft'+s],J['sh'+s];z=a[2];ax=(b-a)/SH;Q=[];f=lambda X:cap(X,a+A([0,.005,0]),a+(b-a)*.86,.039,.064);g=[]
    for i in range(9):
        t0,t1=.16+i*.072,.16+(i+1)*.072
        for q in(-1,1): Q.append([surf(a+(b-a)*(t0+(t1-t0)*u),(1,0,q*(1-2*u)*.45),.0015,f) for u in(0,.33,.66,1)])
    c=[surf(a+(b-a)*.80,(np.cos(t),0,np.sin(t)),.002,f) for t in np.linspace(-np.pi,np.pi,17)];g=[c]
    m=tubes(Q);n=tubes(g,[(surf(a+(b-a)*.78,(1,0,0),.004,f),.012)]);return pack(m,rigid(m[0],'sh'+s)),pack(n,rigid(n[0],'sh'+s))
def collar():
    f=lambda r,y0,y1,x=0:B.collar(r,y0,y1)
    return f(.061,1.452,1.512)
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(k_coat=coat(),k_blouse=inner(1.15,1.475,.001,fold=.0030),k_corset=inner(.95,1.178,.005),k_gold=gold(),k_hair=hair(),k_band=bandage(),k_star=star(),k_collar=collar(),k_neck=B.collar(.0565,1.455,1.522),k_cring=B.collar(.0645,1.503,1.513))
    N.update(rings())
    for s in 'LR':N['k_boot'+s]=boot(s);N['k_lace'+s],N['k_bg'+s]=lace(s)
    q=M['tr_slim'];N['k_tr']=dict(q,t=q['t'][q['v'][q['t']][:,:,1].max(1)>.445])
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
