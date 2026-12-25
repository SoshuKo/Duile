"""エクストラキャラの部品：カクヤ・ハルゼラ（矢絣の羽織・小袖・帯・長い黒髪・足袋と草履）"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K,mio as M_,celia as C_,fast_simplification as fs
from scipy.spatial import cKDTree
from body import A,J,UA,FA,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T;join=C_.join
op=lambda y:np.interp(y,[.95,1.05,1.20,1.36,1.44,1.47],[.080,.076,.076,.070,.054,.050])
SL=1.02
def arm(p,s,inner=0):
    a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];bx=(c-b)/FA;q=p-b;t=q@bx;rad=np.linalg.norm(q-t[...,None]*bx,axis=-1);r=np.interp(t/FA,[-.1,.2,.6,1.0],[.066,.072,.084,.098])-inner
    return smin(cap(p,a,b,.066-inner,.067-inner),smax(rad-r,np.maximum(-t-.02,t-(SL+(.1 if inner else 0))*FA),.006),.020),t
def sleeves(p):
    d=np.full(p.shape[:-1],9.,np.float32)
    for s,sg in(('L',-1),('R',1)):
        o,t=arm(p,s);i,_=arm(p,s,.0085);d=np.minimum(d,np.where(p[...,2]*sg>.05,smax(o,np.where(t>.30*FA,-i,-1),.004),9))
    return d
def coat(p): return smin(T(p)-np.interp(p[...,1],[.95,1.08,1.3,1.45],[.040,.036,.018,.010]),sleeves(p),.026)
def shell(h=.0080):
    def F(p):
        y=p[...,1];d=coat(p);d=smax(d,.985-y,.008);d=smax(d,y-1.470,.008);d=K.neck(p,d);return np.where(p[...,0]>.0,smax(d,op(y)-np.abs(p[...,2]),.006),d)
    m=mesh(F,(-.22,.96,-.68),(.22,1.50,.68),h);return m
def cut(V,N,X,T_,g):
    """値 g=0 の線で三角形を切り分ける"""
    V,N,X,g=list(V),list(N),list(X),list(g);C={};out=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in C:
            t=g[a]/(g[a]-g[b]);C[k]=len(V);V.append(V[a]+(V[b]-V[a])*t);n=N[a]+(N[b]-N[a])*t;N.append(n/(np.linalg.norm(n)+1e-9));X.append(X[a] if t<.5 else X[b]);g.append(0.)
        return C[k]
    for tri in T_:
        s=[1 if g[i]>1e-7 else -1 if g[i]<-1e-7 else 0 for i in tri]
        if not(1 in s and -1 in s): out.append(tri);continue
        if 0 in s:
            k=s.index(0);a,b,c=tri[k],tri[(k+1)%3],tri[(k+2)%3];m=mid(b,c);out+=[(a,b,m),(a,m,c)];continue
        k=[i for i in range(3) if s.count(s[i])==1][0];a,b,c=tri[k],tri[(k+1)%3],tri[(k+2)%3];p,q=mid(a,b),mid(a,c);out+=[(a,p,q),(p,b,c),(p,c,q)]
    return A(V),A(N),A(X),A(out)
def yagasuri(m,n=2600,w=.052,H=.165,sl=.95):
    """矢絣。列ごとに半分ずらした矢羽根の形に、面を切り分けて二色にする"""
    v,t=fs.simplify(m[0].astype(np.float32),m[2].astype(np.int32),target_count=n,agg=5);ix=cKDTree(m[0]).query(v)[1];nn=m[1][ix].astype(float);v=v.astype(float);X=np.arange(len(v))
    sk=skin(v.astype(np.float32),W,.024);src=v.copy()
    def uv(P):
        z=np.abs(P[:,2]);sg=np.where(P[:,2]>0,1,-1);ax=np.stack([0*z,np.full(len(z),J['haR'][1]-J['uaR'][1]),sg*(J['haR'][2]-J['uaR'][2])],1);ax/=np.linalg.norm(ax,axis=1)[:,None];o=np.stack([0*z,0*z+J['uaR'][1],sg*J['uaR'][2]],1);tt=((P-o)*ax).sum(1);arm=z>.185
        return np.where(arm,P[:,0],P[:,2]),np.where(arm,-tt,P[:,1]),arm
    # 袖の付け根でまず切る
    v,nn,X,t=cut(v,nn,X,t,np.abs(v[:,2])-.185)
    def lev(f,ks):
        nonlocal v,nn,X,t
        for k in ks:v,nn,X,t=cut(v,nn,X,t,f(v)-k)
    # 領域ごとに分けて切る（袖と胴で座標が違う）
    parts=[];ce=np.abs(v[t].mean(1)[:,2])>.185
    for arm in(0,1):
        q=t[ce==bool(arm)];u,iv=np.unique(q,return_inverse=True);v_,n_,x_,t_=v[u],nn[u],X[u],iv.reshape(-1,3)
        def f_u(P):return P[:,0] if arm else P[:,2]
        def f_v(P):
            if not arm:return P[:,1]
            sg=np.sign(P[:,2]);return -((P[:,1]-J['uaR'][1])*-.71998704+(P[:,2]*sg-J['uaR'][2])*.69398751)
        for k in np.arange(-6,7)*w/2:v_,n_,x_,t_=cut(v_,n_,x_,t_,f_u(v_)-k+w/4*0)
        g=lambda P:(f_v(P)-sl*np.abs(np.mod(f_u(P)+w/2,w)-w/2)) # 列の中心から下がる線
        lo,hi=f_v(v_).min()-.1,f_v(v_).max()
        for k in np.arange(np.floor(lo/(H/2)),np.ceil(hi/(H/2))+1):
            for e in(0,.42*H):v_,n_,x_,t_=cut(v_,n_,x_,t_,g(v_)-k*H/2-e)
        c=v_[t_].mean(1);col=np.floor((f_u(c)+w/2)/w).astype(int);on=np.mod(g(c)/H-(col%2)*.5,1)<.42;parts.append((v_,n_,x_,t_,on))
    R=[]
    for on in(True,False):
        P=[]
        for v_,n_,x_,t_,o in parts:
            q=t_[o==on];u,iv=np.unique(q,return_inverse=True);P.append(dict(v=v_[u].astype(np.float32),n=n_[u].astype(np.float32),t=iv.reshape(-1,3).astype(np.int32),bi=sk[0][x_[u]],bw=sk[1][x_[u]]))
        R.append(join(P))
    return R
def band():
    """羽織の衿（前立て）"""
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);return smax(np.maximum(np.abs(coat(p)-.002)-.0050,-p[...,0]),np.maximum(np.abs(z-op(y)-.010)-.0115,np.maximum(.985-y,y-1.455)),.003)
    m=mesh(F,(-.02,.97,-.17),(.22,1.47,.17),.0052);return pack(m,skin(m[0],W,.024))
def lining():
    """袖の中に見える小袖"""
    R=[]
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA
        def F(p):
            q=p-b;t=(q@ax)/FA;r=np.linalg.norm(q-(q@ax)[...,None]*ax,axis=-1);return smax(np.abs(r-np.interp(t,[.4,1.],[.050,.066]))-.0042,np.maximum(.40-t,t-.99)*FA,.003)
        m=mesh(F,np.minimum(b,c)-.09,np.maximum(b,c)+.09,.0058);R.append(pack(m,rigid(m[0],'fa'+s)))
    return join(R)
# 小袖の合わせ（左前が上）
def kosode(h=.0062):
    def F(p):
        y=p[...,1];z=p[...,2];d=T(p)-.004;d=smax(d,np.maximum(1.05-y,y-1.468),.004);v=np.interp(y,[1.335,1.452],[-.004,.040]);d=smax(d,v-np.abs(z+.004),.003);d=K.neck(p,d);return smax(np.maximum(d,-(d+.03)),np.maximum(np.abs(z)-op(y)-.022,-p[...,0]),.004)
    m=mesh(F,(-.02,1.03,-.14),(.18,1.49,.14),h);return pack(m,skin(m[0],W,.022))
def eri(off,w0,w1,wd,y0,y1,both=1,h=.0042):
    """衿。首から胸の合わせへ斜めに下りる帯"""
    R=[]
    for sg in(1,-1):
        yb=y0 if sg<0 else y0+.045*both
        def f(y,_,z):
            c=np.interp(y,[1.18,1.18+(1.452-1.18)*.52,1.452],[w0,0,w1]);return np.maximum(np.abs(z*sg-c)-wd,np.maximum(yb-y,y-y1))
        R.append(M_.layer(f,off+(.0045 if sg<0 else 0),.0040,1.05,1.46,h))
    def G(p):
        c=cap(p,A([-.014,1.42,0]),A([-.012,1.56,0]),.060+off*.5,.058+off*.5);y=p[...,1]+p[...,0]*.55;return smax(np.abs(c)-.0050,np.maximum(np.maximum(1.445-y,y-1.500+off*.6),p[...,0]-.040),.003)
    m=mesh(G,(-.11,1.42,-.10),(.10,1.54,.10),.0050);R.append(pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.58-p[:,1]))],.04)));return join(R)
def bare(h=.0062):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);d=T(p)+.003;d=smax(d,np.maximum(1.33-y,y-1.470),.004);return smax(np.maximum(d,-(d+.03)),np.maximum(z-.060,-p[...,0]),.004)
    m=mesh(F,(-.02,1.31,-.11),(.16,1.49,.11),h);return pack(m,skin(m[0],W,.022))
def obi():
    F=lambda p:smax(np.maximum(T(p)-.019-.0022*np.cos(p[...,1]*130),-(T(p)-.006)),np.abs(p[...,1]-1.105)-.072,.006)
    m=mesh(F,(-.19,1.0,-.2),(.19,1.20,.2),.0066);return pack(m,skin(m[0],W,.03))
def cords():
    """帯締めの紐と結び目、髪の赤い紐"""
    f=lambda X:T(X)-.019;ring=lambda y:[K.surf((0,y,0),(np.cos(t),0,np.sin(t)),.004,f) for t in np.linspace(-np.pi,np.pi,37)];x=K.surf((0,1.122,0),(1,0,0),.010,f);R=[];Pt=[ring(1.120),ring(1.128)]
    lp=lambda s,k:[x+A([.004+.010*np.sin(np.pi*u),.020*np.sin(np.pi*u)*(1 if k else -.4)+.010*np.sin(2*np.pi*u),s*(.052*np.sin(np.pi*u)**.8)]) for u in np.linspace(0,1,13)]
    for s in(-1,1):
        for d in(0,.0045):Pt.append([q+A([d,d,0]) for q in lp(s,1)])
    m=K.tubes(Pt,[(x+A([.004,0,0]),.013)]);R.append(pack(m,skin(m[0],W,.03)))
    c=A([-.030,1.672,-.108]);n=A([-.25,.1,-1.]);n/=np.linalg.norm(n);u=np.cross(n,A([0,1.,0]));u/=np.linalg.norm(u);v=np.cross(u,n);Pt=[]
    for a in(.5,np.pi-.5,1.35):
        for d in(0,.005):Pt.append([c+n*(.004+.012*np.sin(np.pi*t))+(u*np.cos(a)+v*np.sin(a))*(.056+d)*np.sin(np.pi*t)+(-u*np.sin(a)+v*np.cos(a))*.017*np.sin(2*np.pi*t) for t in np.linspace(0,1,13)])
    H=headsdf();Pt.append([K.surf((-.012,1.69-.02*(z/.09)**2,0),(-.9,-.02,z*8),.026,H) for z in np.linspace(-.10,.10,11)]);m=K.tubes(Pt,[(c+n*.008,.012)]);R.append(pack(m,rigid(m[0],'head')));return join(R)
def zori(s,h=.0056):
    a=J['ft'+s];z=a[2];yb=a[1]-.085;foot=lambda p:smin(smin(cap(p,A([-.030,yb+.052,z]),A([.09,yb+.040,z]),.033,.030),cap(p,A([.09,yb+.038,z]),A([.158,yb+.034,z]),.029,.019),.02),cap(p,a+A([0,.0,0]),a+A([0,.095,0]),.031,.038),.03)
    m=mesh(lambda p:smax(smax(foot(p),yb+.022-p[...,1],.004),p[...,1]-a[1]-.090,.004),(-.09,yb,z-.07),(.2,yb+.20,z+.07),h);t=pack(m,skin(m[0],[('ft'+s,lambda p:np.maximum(0,p[:,1]-a[1]-.02)),('sh'+s,lambda p:np.maximum(0,a[1]+.03-p[:,1]))],.02))
    F=lambda p:smax(cap(p*A([1,0,1]),A([-.040,0,z]),A([.150,0,z]),.036,.036),np.abs(p[...,1]-yb-.012)-.0125,.004);m=mesh(F,(-.10,yb-.01,z-.06),(.21,yb+.05,z+.06),h);so=pack(m,rigid(m[0],'ft'+s))
    sg=1 if s=='R' else -1;t0=K.surf(A([.118,yb+.036,z]),(0,1,0),.004,foot);P=[]
    for q in(-1,1):
        for d in(-.004,0,.004):P.append([t0+(A([.040,yb+.024,z+q*.037])-t0)*u+A([d,.018*np.sin(np.pi*u)*(1-.4*u),0]) for u in np.linspace(0,1,8)])
    P.append([t0,t0-A([-.006,.026,0])]);m=K.tubes(P);return t,so,pack(m,rigid(m[0],'ft'+s))
def hair(h=.006):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.024,.022,.017])*np.clip((y-1.52)/.09,.3,1);an=np.arctan2(z,x+.012);d=d-.0026*np.sin(an*23)
        ln=np.interp(x,[-.02,.012,.045,.072,.09],[1.49,1.53,1.625,1.690,1.700]);d=smax(d,(ln-y)*.8,.009)
        for i in range(11): # まっすぐ切りそろえた前髪
            k=(i-5)/5;zz=k*.066;x1=.113-.030*k*k;P_=[A([.040,1.764,zz*.45]),A([.080-.012*k*k,1.750,zz*.75]),A([x1-.002,1.712,zz*.95]),A([x1+.002,1.655,zz])];R_=[.0125,.0120,.0095,.0082]
            for j in range(3): d=smin(d,cap(p,P_[j],P_[j+1],R_[j],R_[j+1]),.0032)
        d=smax(d,np.where((x>.075)&(np.abs(z)<.071),1.657+.0025*np.sin(z*190)-y,-1),.0025)
        for s in(-1,1): # 顔の横の長い束
            q=[A([.050,1.715,s*.074]),A([.070,1.62,s*.089]),A([.076,1.53,s*.088]),A([.086,1.44,s*.090]),A([.108,1.34,s*.088]),A([.116,1.24,s*.086]),A([.116,1.17,s*.084])];r=[.018,.018,.017,.016,.014,.011,.003]
            for i in range(6): d=smin(d,smax(cap(p,q[i],q[i+1],r[i]*1.15,r[i+1]*1.15),np.abs(p[...,2]-np.interp(y,[1.17,1.44,1.53,1.62,1.715],[.084,.090,.088,.089,.074])*s)-.5*(r[i]+.008),.004),.006)
        return d
    m=mesh(F,(-.17,1.15,-.14),(.17,1.82,.14),h);w=skin(m[0],[('head',lambda v:np.maximum(0,1.50-v[:,1])),('chest',lambda v:np.maximum(0,v[:,1]-1.42))],.03);return pack(m,w)
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));a,b=yagasuri(shell());N=dict(h_ya=a,h_ji=b,h_band=band(),h_lin=lining(),h_koso=kosode(),h_eri=eri(.0110,-.056,.060,.0120,1.18,1.452,0),h_han=eri(.0050,-.020,.043,.0090,1.33,1.452,0),h_bare=bare(),h_obi=obi(),h_cord=cords(),h_hair=hair())
    for s in 'LR':N['h_tabi'+s],N['h_zori'+s],N['h_hana'+s]=zori(s)
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
