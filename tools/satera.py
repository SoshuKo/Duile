"""エクストラキャラの部品：サテラの紺のスーツ・開襟シャツ・金髪・パンプス"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K
from body import A,J,FA,SH,TH,ell,cap,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T
op=lambda y:np.interp(y,[.86,.95,1.05,1.095,1.125,1.25,1.36,1.44],[.085,.050,.016,.0,.004,.044,.066,.060])
def jacket(h=.0085):
    def F(p):
        y=p[...,1];d=K.body(p)-.009;d=smax(d,.962-y,.006);d=smax(d,y-1.468,.008);d=K.neck(p,d)
        return np.where(p[...,0]>.0,smax(d,op(y)-np.abs(p[...,2]),.005),d)
    m=mesh(F,(-.19,.84,-.62),(.19,1.50,.62),h);return pack(m,skin(m[0],W,.022))
vn=lambda y:np.interp(y,[1.325,1.36,1.43,1.47],[0,.018,.050,.056])        # シャツの開き
def shirt(h=.0065):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);d=T(p)-.001;d=smax(d,np.maximum(.90-y,y-1.462),.004);d=K.neck(p,d);d=smax(d,vn(y)-z,.004)
        return smax(np.maximum(d,-(d+.03)),np.maximum(z-op(y)-.022,-p[...,0]),.004)
    m=mesh(F,(-.02,.88,-.13),(.18,1.48,.13),h);return pack(m,skin(m[0],W,.022))
def bare(h=.0065):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);d=T(p)+.003;d=smax(d,np.maximum(1.30-y,y-1.470),.004);return smax(np.maximum(d,-(d+.03)),np.maximum(z-vn(y)-.018,-p[...,0]),.004)
    m=mesh(F,(-.02,1.28,-.11),(.18,1.49,.11),h);return pack(m,skin(m[0],W,.022))
def lapel(h=.0042):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);w=np.interp(y,[1.12,1.20,1.355,1.368,1.375,1.39,1.45],[.004,.026,.052,.050,.022,.040,.030]);d=np.abs(T(p)-.0165)-.0045
        return smax(d,np.maximum(np.maximum(op(y)-.004-z,z-op(y)-w),np.maximum(np.maximum(1.12-y,y-1.452),.0-p[...,0])),.003)
    m=mesh(F,(-.02,1.10,-.16),(.19,1.47,.16),h);return pack(m,skin(m[0],W,.022))
def wing(h=.0048):
    """シャツの襟。前は開いて、角が上着の上へ出る"""
    def F(p):
        x,y,z=p[...,0],p[...,1],np.abs(p[...,2]);c=cap(p,A([-.012,1.42,0]),A([-.004,1.56,0]),.061,.058)-np.clip(1.505-y,0,.08)*.42
        an=np.arctan2(z,x);lo=np.interp(an,[.55,.85,1.3,3.2],[1.420,1.440,1.462,1.466]);return smax(np.abs(c)-.0050,np.maximum(np.maximum(lo-y,y-1.507),(.62-an)*.06),.003)
    m=mesh(F,(-.12,1.39,-.12),(.12,1.53,.12),h);return pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.55-p[:,1]))],.04))
def gold():
    f=lambda X:K.body(X)-.004;Bd=[];Pt=[]
    Bd+=[(K.surf((0,1.098,0),(1,0,0),.010),.013)]                                      # 上着のボタン
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];sg=1 if s=='R' else -1
        for t in(.70,.76,.82):Bd.append((K.surf(b+(c-b)*t,(-.75,0,.65*sg),.004,lambda X:K.ARM[0 if s=='L' else 2][1](X)*0+cap(X,b,b+(c-b)*.9,.041,.034)),.0062))
    n=[K.surf((-.0,1.468-.085*np.sin(np.pi*(u+1)/2)**1.5,.050*u),(1,0,0),.0015) for u in np.linspace(-1,1,17)];Pt.append(n);Bd.append((n[8]-A([-.003,.012,0]),.010)) # 首飾り
    q=[K.surf((0,1.0+dy,dz),(1,0,0),.013) for dy,dz in((-.014,-.017),(.014,-.017),(.014,.017),(-.014,.017),(-.014,-.017))];Pt.append(q)                      # バックル
    m=K.tubes(Pt,Bd);return pack(m,skin(m[0],W,.022))
def slacks(h=.0085):
    P=[('pelvis',lambda p:ell(p,A([-.004,.945,0]),(.112,.088,.150)))]
    for s in 'LR':
        a,b,c=J['th'+s],J['sh'+s],J['ft'+s];P+=[('th'+s,lambda p,a=a,b=b:cap(p,a+A([0,-.02,0]),b,.094,.062)),('sh'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*1.02,.060,.060))]
    def F(p):
        d=P[0][1](p)
        for k in(1,3): d=smin(d,smin(P[k][1](p),P[k+1][1](p),.03),.022)
        for s in 'LR': # 折り目
            z0=np.interp(p[...,1],[.07,.93],[J['ft'+s][2],J['th'+s][2]]);d=smin(d,np.hypot(p[...,2]-z0,p[...,0]-np.interp(p[...,1],[.07,.5,.9],[.056,.057,.088]))-.004,.012)
        return smax(smax(d,.066-p[...,1],.006),p[...,1]-1.03,.01)
    m=mesh(F,(-.16,.05,-.36),(.16,1.06,.36),h);return pack(m,skin(m[0],P,.026))
def pump(s,h=.0060):
    a=J['ft'+s];z=a[2];yb=a[1]-.085
    foot=lambda p:smin(cap(p,A([-.030,yb+.046,z]),A([.09,yb+.034,z]),.035,.031),cap(p,A([.09,yb+.031,z]),A([.172,yb+.024,z]),.031,.016),.02)
    def F(p):
        d=smax(foot(p),yb+.010-p[...,1],.004);x=p[...,0];d=smax(d,p[...,1]-np.interp(x,[-.06,-.02,.05,.085],[yb+.074,yb+.050,yb+.046,yb+.090]),.004)
        hl=smax(cap(p*A([1,0,1]),A([-.046,0,z]),A([-.040,0,z]),.017,.017),np.abs(p[...,1]-yb-.02)-.022,.003);so=smax(cap(p*A([1,0,1]),A([.06,0,z]),A([.165,0,z]),.033,.020),np.abs(p[...,1]-yb-.007)-.008,.003);return np.minimum(np.minimum(d,hl),so)
    m=mesh(F,(-.10,yb-.01,z-.07),(.22,yb+.13,z+.07),h);q=mesh(lambda p:smin(foot(p)+.004,cap(p,a+A([0,.0,0]),a+A([0,.05,0]),.032,.029),.03),(-.09,yb,z-.07),(.2,yb+.15,z+.07),.0075)
    return pack(m,rigid(m[0],'ft'+s)),pack(q,rigid(q[0],'ft'+s))
def hair(h=.006):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2]
        d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.017,.020,.018])*np.clip((y-1.555)/.09,.12,1)
        an=np.arctan2(z,(x+.10)*.9+.02);d=d-.0030*np.sin(an*19)*np.clip((x+.085)/.03,0,1) # 高い位置の結び目へ集まる流れ
        ln=np.interp(x,[-.09,-.03,.015,.045,.075,.09],[1.565,1.565,1.625,1.672,1.700,1.708]);d=smax(d,(ln-y)*.8,.009)
        d=smin(d,ell(p,A([-.092,1.762,0]),(.040,.034,.036)),.014)
        for x0,z0,x1,y1,z1,r in((.050,-.026,.106,1.662,-.066,.017),(.060,-.016,.120,1.652,-.034,.017),(.062,-.004,.124,1.662,-.004,.016),(.060,.010,.120,1.650,.026,.017),(.050,.026,.104,1.658,.062,.017)):
            m_=A([(x0+x1)/2+.019,1.722,(z0+z1)/2]);d=smin(d,smin(cap(p,A([x0-.02,1.738,z0]),m_,r,r*.92),cap(p,m_,A([x1,y1,z1]),r*.92,.0035),.008),.013)
        for s in(-1,1):
            q=[A([.048,1.715,s*.074]),A([.068,1.635,s*.088]),A([.074,1.560,s*.080]),A([.082,1.490,s*.092]),A([.100,1.430,s*.082])];r=[.017,.016,.013,.011,.003]
            for i in range(4): d=smin(d,cap(p,q[i],q[i+1],r[i],r[i+1]),.008)
        return d
    m=mesh(F,(-.17,1.40,-.13),(.16,1.82,.13),h);w=skin(m[0],[('head',lambda v:np.maximum(0,1.50-v[:,1])),('chest',lambda v:np.maximum(0,v[:,1]-1.44))],.03);return pack(m,w)
def cuffs():
    R={}
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA;p0,p1=b+(c-b)*.86,b+(c-b)*.965
        def F(p):
            q=p-p0;t=q@ax;return smax(np.abs(np.linalg.norm(q-t[...,None]*ax,axis=-1)-.0375)-.005,np.maximum(-t,t-np.linalg.norm(p1-p0)),.003)
        m=mesh(F,np.minimum(p0,p1)-.055,np.maximum(p0,p1)+.055,.0052);R['s_cuff'+s]=pack(m,rigid(m[0],'fa'+s))
    return R
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(s_jacket=jacket(),s_shirt=shirt(),s_bare=bare(),s_lapel=lapel(),s_wing=wing(),s_gold=gold(),s_tr=slacks(),s_hair=hair(),s_belt=B.sash(y0=.985,y1=1.015,g=.93));N.update(cuffs())
    for s in 'LR':N['s_pump'+s],N['s_foot'+s]=pump(s)
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
