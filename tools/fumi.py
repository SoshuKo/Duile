"""エクストラキャラの部品：フミ・スノサメ（濃紺のスーツ・立ち襟のブラウス・青いリボン）と、二人の髪"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K,mio as M_,celia as C_
from body import A,J,UA,FA,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T;join=C_.join
op=lambda y:np.interp(y,[.95,1.05,1.20,1.36,1.44,1.47],[.066,.062,.060,.068,.058,.054])
def arms(p):
    d=np.full(p.shape[:-1],9.,np.float32)
    for s,sg in(('L',-1),('R',1)):
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];u=smin(cap(p,a,b,.060,.050),cap(p,b,b+(c-b)*.93,.051,.043),.02);t=(p-(b+(c-b)*.93))@((c-b)/FA);d=np.minimum(d,np.where(p[...,2]*sg>.05,smax(u,t,.004),9))
    return d
def coat(p): return smin(T(p)-np.interp(p[...,1],[.95,1.08,1.14,1.3,1.45],[.026,.018,.014,.013,.010]),arms(p),.028)
def jacket(h=.0085):
    def F(p):
        y=p[...,1];d=coat(p);d=smax(d,.975-y,.006);d=smax(d,y-1.470,.008);d=K.neck(p,d);return np.where(p[...,0]>.0,smax(d,op(y)-np.abs(p[...,2]),.004),d)
    m=mesh(F,(-.21,.95,-.62),(.21,1.50,.62),h);return pack(m,skin(m[0],W,.023))
def lapel(h=.0044):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);w=np.interp(y,[1.15,1.22,1.345,1.358,1.364,1.382,1.45],[.004,.026,.054,.052,.024,.044,.032]);d=np.abs(coat(p)-.0035)-.0045
        return smax(d,np.maximum(np.maximum(op(y)-.004-z,z-op(y)-w),np.maximum(np.maximum(1.15-y,y-1.452),-p[...,0])),.003)
    m=mesh(F,(-.02,1.13,-.17),(.20,1.47,.17),h);return pack(m,skin(m[0],W,.023))
def ruff(h=.0046):
    """立ち襟と、その上のひだ"""
    def F(p):
        c=cap(p,A([-.010,1.42,0]),A([-.002,1.58,0]),.0590,.0560);an=np.arctan2(p[...,2],p[...,0]);y=p[...,1]+p[...,0]*.10;k=np.clip((y-1.505)/.028,0,1);return smax(np.abs(c-.009*k*(1+.6*np.sin(an*18)))-.0040,np.maximum(1.446-y,y-1.532-.003*np.sin(an*18)),.003)
    m=mesh(F,(-.10,1.43,-.10),(.10,1.56,.10),h);return pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.57-p[:,1]))],.04))
def blouse(h=.0062):
    def F(p):
        y=p[...,1];z=np.abs(p[...,2]);d=T(p)-.0030-.0022*np.abs(np.sin(p[...,2]*85))*np.clip((y-1.08)*8,0,1);d=np.minimum(d,smax(np.abs(T(p)-.0062)-.003,z-.013,.002));d=smax(d,np.maximum(1.05-y,y-1.474),.004);return smax(np.maximum(d,-(d+.03)),np.maximum(z-op(y)-.022,-p[...,0]),.004)
    m=mesh(F,(-.02,1.03,-.13),(.18,1.50,.13),h);return pack(m,skin(m[0],W,.022))
def silver():
    """名札の首飾り・バックル・釦・耳飾り・腕時計"""
    f=lambda X:T(X)-.007;R=[];Pt=[];Bd=[]
    for dp in(.075,.135):Pt.append([K.surf((0,1.470-dp*np.sin(np.pi*(u+1)/2)**1.5,.056*u),(1,0,0),.004,f) for u in np.linspace(-1,1,19)])
    c=Pt[1][9]+A([.004,-.030,0]);q=lambda w,h_,x:[c+A([x,b*h_,a*w]) for a,b in((-1,-1),(-1,1),(1,1),(1,-1),(-1,-1))]
    Pt+=[q(.0125,.0185,.002),q(.0095,.0155,.005)];Bd+=[(c+A([.004,.002,0]),.0085),(c+A([.0,.022,0]),.006)]
    Pt.append([K.surf((0,1.062+dy,dz),(1,0,0),.022) for dy,dz in((-.017,-.023),(.017,-.023),(.017,.023),(-.017,.023),(-.017,-.023))])
    m=K.tubes(Pt,Bd);R.append(pack(m,skin(m[0],W,.022)));g=lambda X:coat(X)-.002
    m=K.tubes([],[(K.surf((0,y,-(op(y)+.014)),(1,0,0),.004,g),.0085) for y in(1.105,1.015)]);R.append(pack(m,skin(m[0],W,.023)))
    m=K.tubes([],[(A([-.004,1.598,s*.090]),.0075) for s in(-1,1)]);R.append(pack(m,rigid(m[0],'head')))
    b,c_=J['faL'],J['haL'];ax=(c_-b)/FA;u=np.cross(ax,A([1.,0,0]));u/=np.linalg.norm(u);w=np.cross(ax,u);o=b+(c_-b)*.965
    m=K.tubes([[o+(u*np.cos(t)+w*np.sin(t))*.032+ax*d for t in np.linspace(0,2*np.pi,15)] for d in(-.003,.003)],[(o+(-w)*.034,.012)]);R.append(pack(m,rigid(m[0],'faL')));return join(R)
def bow(c,n,L=((.35,.066,.040),(np.pi-.35,.066,.040),(-1.05,.075,.030),(np.pi+1.15,.082,.030)),h=.0046):
    c=A(c);n=A(n,float);n/=np.linalg.norm(n);u=np.cross(n,A([0,1.,0]));u/=np.linalg.norm(u);v=np.cross(n,u)*-1;v=v if v[1]>0 else -v
    def F(p):
        q=p-c;x,y,z=q@u,q@v,q@n;d=np.full(x.shape,9.,np.float32)
        for an,s,w in L:
            a=x*np.cos(an)+y*np.sin(an);b=-x*np.sin(an)+y*np.cos(an);hh=np.interp(a/s,[0,.2,.65,1],[.10,.18,.50,.46])*w;d=np.minimum(d,smax(np.maximum(np.maximum(a-s,-a),np.abs(b)-hh),np.abs(z-.014*np.sin(np.clip(a/s,0,1)*np.pi)-.003*abs(an))-.0055,.003)*.85)
        return smin(d,np.linalg.norm(q-n*.006,axis=-1)-.0135,.004)
    m=mesh(F,c-.10,c+.10,h);return pack(m,rigid(m[0],'head'))
def hair(kind,h=.006):
    """kind 0=フミ（まん中寄りの分け目、右前と背に結ぶ） 1=サツキ（右へ流す前髪、左の後ろに一つ）"""
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.025,.023,.018])*np.clip((y-1.54)/.09,.18,1)
        an=np.arctan2(z+.014,x+.012);d=d-.0032*np.sin(an*17+np.clip(1.76-y,0,1)*9)*np.clip((y-1.53)/.05,0,1)
        ln=np.interp(x,[-.09,-.03,.015,.045,.075,.09],[1.500,1.505,1.560,1.645,1.698,1.708]);d=smax(d,(ln-y)*.8,.009)
        if kind==0: S=[((-.014,.112,1.690,-.034),.0125),((-.016,.106,1.655,-.052),.0135),((-.018,.092,1.606,-.072),.0145),((-.020,.074,1.548,-.086),.0150),((-.008,.120,1.676,.018),.0135),((-.004,.114,1.644,.040),.0145),((.002,.098,1.600,.062),.0150),((.010,.080,1.548,.082),.0155)]
        else: S=[((-.022,.120,1.698,-.006),.0125),((-.018,.121,1.697,.014),.0125),((-.010,.114,1.694,.036),.0125),((.000,.101,1.640,.060),.0140),((.008,.090,1.574,.076),.0150),((-.030,.110,1.694,-.034),.0120),((-.034,.098,1.645,-.063),.0135)]
        for(z0,x1,y1,z1),r in S:
            k=max(0,abs(z1)-.025);a=A([.022,1.747,z0]);m_=A([.103-.46*k,1.722,z0*.40+z1*.60]);n_=A([x1+.001,y1+.030,z1*.96+z0*.04]);e=A([x1-.006,y1-.012,z1*1.03]);d=smin(d,smin(smin(cap(p,a,m_,r*1.05,r),cap(p,m_,n_,r,r*.78),.008),cap(p,n_,e,r*.78,.0028),.006),.0055)
        if kind==1:
            for s,y2 in((-1,1.36),(1,1.33)): # 顔の横の長い束
                q=[A([.044,1.712,s*.074]),A([.062,1.62,s*.090]),A([.068,1.53,s*.087]),A([.086,1.44,s*.090]),A([.104,y2,s*.082])];r=[.017,.016,.014,.011,.003]
                for i in range(4): d=smin(d,cap(p,q[i],q[i+1],r[i],r[i+1]),.007)
        Q=[(A([-.060,1.595,-.060]),A([-.066,1.530,-.086]),.036,.020)]+([(A([-.040,1.600,.070]),A([.036,1.532,.088]),.034,.020)] if kind==0 else [(A([-.060,1.600,.050]),A([-.060,1.535,-.060]),.038,.026)])
        for q in Q:d=smin(d,cap(p,*q),.020)
        return d
    m=mesh(F,(-.18,1.31 if kind else 1.46,-.14),(.16,1.81,.14),h)
    return pack(m,skin(m[0],[('head',lambda v:np.maximum(0,1.50-v[:,1])),('chest',lambda v:np.maximum(0,v[:,1]-1.42))],.03) if kind else rigid(m[0],'head'))
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(f_coat=jacket(),f_lapel=lapel(),f_ruff=ruff(),f_blouse=blouse(),f_silver=silver(),f_hair=hair(0),f_bow=bow((-.082,1.522,-.106),(-.55,.1,-1.)),t_hair=hair(1),t_bow=bow((-.082,1.522,-.106),(-.55,.1,-1.)))
    from saya import ties # 右前の結び目だけの細い輪
    c=A([.046,1.519,.092]);a=A([.45,-1.,.10]);a/=np.linalg.norm(a);u=np.cross(a,A([1.,0,0]));u/=np.linalg.norm(u);w=np.cross(a,u)
    m=mesh(lambda p:np.hypot(np.hypot((p-c)@u,(p-c)@w)-.0205,(p-c)@a)-.0085,c-.045,c+.045,.0046);N['f_ring']=pack(m,rigid(m[0],'head'))
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
