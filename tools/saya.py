"""エクストラキャラの部品：サヤ・ハルゼラ（カーディガン・タートルネック・二つに結んだ黒髪・眼鏡）"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K,mio as M_,celia as C_
from body import A,J,UA,FA,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T;join=C_.join
op=lambda y:np.interp(y,[.95,1.05,1.20,1.36,1.44,1.47],[.092,.088,.078,.066,.050,.046])     # 前の開き
def sleeves(p):
    """ゆったりした袖。袖口でしぼる"""
    d=np.full(p.shape[:-1],9.,np.float32)
    for s,sg in(('L',-1),('R',1)):
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];bx=(c-b)/FA;an=np.arctan2(p[...,0],p[...,1]-a[1]);u=cap(p,a,b,.066,.070)
        q=p-b;t=q@bx;rad=np.linalg.norm(q-t[...,None]*bx,axis=-1);r=np.interp(t/FA,[-.1,.15,.45,.66,.77,.80,.985],[.068,.071,.075,.070,.052,.044,.041]);w=np.sin(t/FA*17+1.2*np.sin(an*2))*np.clip((t/FA)*4,0,1)*np.clip((.78-t/FA)*9,0,1)
        l=smax(rad-r+.0045*w,np.maximum(-t-.02,t-.985*FA),.006);d=np.minimum(d,np.where(p[...,2]*sg>.05,smin(u,l,.020),9))
    return d
def coat(p): return smin(T(p)-np.interp(p[...,1],[.95,1.08,1.3,1.45],[.034,.032,.020,.010]),sleeves(p),.030)
def cardigan(h=.0085):
    def F(p):
        y=p[...,1];d=coat(p);d=smax(d,.975-y,.008);d=smax(d,y-1.470,.008);d=K.neck(p,d);z=np.abs(p[...,2])
        return np.where(p[...,0]>.0,smax(d,op(y)-z,.006),d)
    m=mesh(F,(-.22,.95,-.64),(.22,1.50,.64),h);return pack(m,skin(m[0],W,.024))
def ribs():
    """前立てと袖口のリブ編み"""
    R=[]
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);return smax(np.maximum(np.abs(coat(p)-.0015)-.0050,-p[...,0]),np.maximum(np.abs(z-op(y)-.011)-.0105,np.maximum(.975-y,y-1.452)),.003)
    m=mesh(F,(-.02,.96,-.17),(.22,1.47,.17),.0052);R.append(pack(m,skin(m[0],W,.024)))
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA;u=np.cross(ax,A([1.,0,0]));u/=np.linalg.norm(u);w=np.cross(ax,u)
        def G(p):
            q=p-b;t=(q@ax)/FA;r=np.linalg.norm(q-(q@ax)[...,None]*ax,axis=-1);an=np.arctan2(q@u,q@w);return smax(np.abs(r-.0445-.0016*np.sin(an*13))-.0040,np.abs(t-.895)*FA-.090*FA-.002,.003)
        m=mesh(G,np.minimum(b,c)-.07,np.maximum(b,c)+.07,.0046);R.append(pack(m,rigid(m[0],'fa'+s)))
    return join(R)
def buttons():
    f=lambda X:coat(X)-.004;Bd=[(K.surf((0,y,op(y)+.011),(1,0,0),.004,f),.0105) for y in(1.225,1.115,1.005)];m=K.tubes([],Bd);return pack(m,skin(m[0],W,.024))
def knit(h=.0065):
    """白いタートルネック"""
    def F(p):
        y=p[...,1];d=T(p)-.0030-.0016*np.sin(y*70+np.abs(p[...,2])*60);d=smax(d,np.maximum(1.05-y,y-1.472),.004);return smax(np.maximum(d,-(d+.03)),np.maximum(np.abs(p[...,2])-op(y)-.022,-p[...,0]),.004)
    m=mesh(F,(-.02,1.03,-.14),(.18,1.49,.14),h);a=pack(m,skin(m[0],W,.022))
    def G(p):
        c=cap(p,A([-.010,1.42,0]),A([-.002,1.60,0]),.0605,.0575);y=p[...,1]+p[...,0]*.10;return smax(np.abs(c-.0022*np.exp(-((y-1.506)/.006)**2))-.0050,np.maximum(1.445-y,y-1.548),.005)
    m=mesh(G,(-.10,1.43,-.09),(.10,1.57,.09),.0050);return join([a,pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.56-p[:,1]))],.04))])
def buckle():
    q=[K.surf((0,1.062+dy,dz),(1,0,0),.026) for dy,dz in((-.017,-.024),(.017,-.024),(.017,.024),(-.017,.024),(-.017,-.024))];m=K.tubes([q],[]);return pack(m,rigid(m[0],'spine'))
def waist():
    F=lambda p:smax(np.maximum(T(p)-.0175,-(T(p)-.006)),np.abs(p[...,1]-1.062)-.0165,.004)
    m=mesh(F,(-.18,1.03,-.18),(.18,1.09,.18),.0056);return pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.10))],.05))
def loafer(s,h=.0058):
    a=J['ft'+s];z=a[2];yb=a[1]-.085
    foot=lambda p:smin(cap(p,A([-.030,yb+.046,z]),A([.09,yb+.036,z]),.037,.034),cap(p,A([.09,yb+.034,z]),A([.166,yb+.028,z]),.034,.022),.02)
    def F(p):
        x=p[...,0];d=smax(foot(p),yb+.010-p[...,1],.004);d=smax(d,p[...,1]-np.interp(x,[-.06,-.02,.045,.075],[yb+.076,yb+.060,yb+.058,yb+.095]),.004);d=np.minimum(d,smax(np.abs(foot(p)-.001)-.0032,np.maximum(np.abs(x-.074)-.012,yb+.034-p[...,1]),.003))
        hl=smax(cap(p*A([1,0,1]),A([-.040,0,z]),A([-.018,0,z]),.030,.030),np.abs(p[...,1]-yb-.012)-.015,.003);so=smax(cap(p*A([1,0,1]),A([-.03,0,z]),A([.162,0,z]),.036,.028),np.abs(p[...,1]-yb-.007)-.008,.003);return np.minimum(np.minimum(d,hl),so)
    m=mesh(F,(-.10,yb-.01,z-.07),(.22,yb+.13,z+.07),h);return pack(m,rigid(m[0],'ft'+s))
def hair(h=.006):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.024,.023,.018])*np.clip((y-1.54)/.09,.18,1)
        an=np.arctan2(z+.022,x+.012);d=d-.0034*np.sin(an*17+np.clip(1.76-y,0,1)*9)*np.clip((y-1.53)/.05,0,1)
        ln=np.interp(x,[-.09,-.03,.015,.045,.075,.09],[1.500,1.505,1.560,1.640,1.694,1.706]);d=smax(d,(ln-y)*.8,.009)
        # 左の分け目から右へ流す前髪。細い束に分けて、目もとを開ける
        for z0,x1,y1,z1,r in((-.026,.124,1.664,-.012,.0135),(-.024,.127,1.652,.012,.0140),(-.018,.123,1.640,.034,.0145),(-.008,.112,1.612,.055,.0150),(.004,.094,1.575,.074,.0155),(.016,.072,1.530,.086,.0165)):
            a=A([.022,1.746,z0]);m_=A([.103-.50*max(0,z1-.025),1.722,z0*.40+z1*.60]);n_=A([x1+.001,y1+.030,z1*.96+z0*.04]);e=A([x1-.006,y1-.012,z1+.004]);d=smin(d,smin(smin(cap(p,a,m_,r*1.05,r),cap(p,m_,n_,r,r*.78),.008),cap(p,n_,e,r*.78,.0028),.006),.0055)
        for z0,x1,y1,z1 in((-.032,.113,1.668,-.044),(-.036,.100,1.630,-.066),(-.040,.080,1.568,-.084)):a=A([.022,1.745,z0]);m_=A([.094-.30*max(0,-z1-.045),1.720,(z0+z1)/2-.006]);d=smin(d,smin(cap(p,a,m_,.0150,.0135),cap(p,m_,A([x1,y1,z1]),.0135,.0028),.008),.006)
        # 耳の下の結び目へ集まる流れ
        for q in((A([-.040,1.600,.070]),A([.036,1.532,.088]),.034,.020),(A([-.060,1.595,-.060]),A([-.066,1.530,-.086]),.036,.020)):d=smin(d,cap(p,*q),.020)
        return d
    m=mesh(F,(-.18,1.46,-.14),(.16,1.81,.14),h);return pack(m,rigid(m[0],'head'))
def ties():
    """髪を結ぶ、くすんだ赤の飾り布"""
    R=[]
    for c,ax in((A([.046,1.519,.092]),A([.45,-1.,.10])),(A([-.071,1.519,-.089]),A([-.40,-1.,-.10]))):
        ax=ax/np.linalg.norm(ax);u=np.cross(ax,A([1.,0,0]));u/=np.linalg.norm(u);w=np.cross(ax,u)
        def F(p):
            q=p-c;t=q@ax;x,y=q@u,q@w;r=np.hypot(x,y);an=np.arctan2(y,x);d=np.hypot(r-.021,t+.004*np.sin(an*3))-.0125-.0045*np.sin(an*7+1)
            for k,l in((.5,.040),(2.7,.038),(4.4,.034)):e=c*0+(u*np.cos(k)+w*np.sin(k));d=smin(d,smax(cap(q,e*.018,e*(l)+ax*.016,.006,.013),np.abs(q@ax-.010*(q@e)/l)-.0075,.004),.006)
            return d
        m=mesh(F,c-.065,c+.065,.0050);R.append(pack(m,rigid(m[0],'head')))
    return join(R)
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(y_coat=cardigan(),y_rib=ribs(),y_btn=buttons(),y_knit=knit(),y_buck=buckle(),y_belt=waist(),y_hair=hair(),y_tie=ties())
    for s in 'LR':N['y_shoe'+s]=loafer(s)
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
