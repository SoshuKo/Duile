"""エクストラキャラの部品：セリアの黒いドレス・紫の炎・黄緑の髪と黒いリボン"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K,mio as M_
from body import A,J,UA,FA,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T
def sleeves(p):
    d=np.full(p.shape[:-1],9.,np.float32)
    for s,sg in(('L',-1),('R',1)):
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];ax=(b-a)/UA;bx=(c-b)/FA;an=np.arctan2(p[...,0],p[...,1]-a[1])
        u=cap(p,a,b,.052,.045);u=smin(u,ell(p,a+ax*.060,(.072,.082,.070))-.0030*np.abs(np.sin(an*8)),.022)                                      # 肩のふくらみ
        q=p-b;t=q@bx;rad=np.linalg.norm(q-t[...,None]*bx,axis=-1);r=np.interp(t/FA,[-.1,.1,.45,.68,.80,.86,.93],[.044,.044,.054,.066,.060,.040,.039]);l=smax(rad-r+.0028*np.abs(np.sin(np.arctan2(p[...,0],p[...,1])*9))*np.clip((t/FA-.3)*4,0,1)*np.clip((.84-t/FA)*20,0,1),np.maximum(-t-.02,t-.93*FA),.005)
        d=np.minimum(d,np.where(p[...,2]*sg>.05,smin(u,l,.016),9))
    return d
def bodice(h=.0085):
    def F(p):
        y=p[...,1];d=T(p)-.006;d=smin(d,sleeves(p),.02);d=smax(d,1.00-y,.006);d=smax(d,y-1.474,.008);return K.neck(p,d)
    m=mesh(F,(-.19,.98,-.62),(.19,1.50,.62),h);return pack(m,skin(m[0],W,.022))
def tongue(y,z,z0,y0,h,w,ph):
    t=np.clip((y-y0)/h,0,1);c=z0+.010*np.sin(t*5.2+ph)*t;return np.maximum(np.abs(z-c)-w*(1-t)**.8*(.72+.28*np.cos(t*9+ph)),np.maximum(y0-y,y-y0-h))
def flames():
    """胸と袖口の紫の炎"""
    f=lambda y,_,z:np.minimum.reduce([tongue(y,z,s*(.080+dz),1.145+dy,h,w,ph) for s in(-1,1) for dz,dy,h,w,ph in((0,0,.165,.013,0),(.022,.012,.090,.009,1.7),(-.020,.006,.075,.008,3))])
    R=[M_.layer(f,.0075,.0042,1.14,1.32,.0040)]
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA;u=np.cross(ax,A([1.,0,0]));u/=np.linalg.norm(u);w=np.cross(ax,u)
        def F(p):
            q=p-b;t=(q@ax)/FA;an=np.arctan2(q@u,q@w);r=np.linalg.norm(q-(q@ax)[...,None]*ax,axis=-1);k=np.mod(an,2*np.pi/7)-np.pi/7;hh=.20+.07*np.sin(np.floor(an/(2*np.pi/7))*2.3)
            z=np.clip((.82-t)/hh,0,1);fl=np.maximum(np.abs(k+.10*np.sin(z*5))*.060-.019*(1-z)**.8,np.maximum(t-.82,.82-hh-t)*FA);return smax(np.abs(sleeves(p)-.0015)-.0035,fl,.002)
        m=mesh(F,np.minimum(b,c)-.085,np.maximum(b,c)+.085,.0044);R.append(pack(m,rigid(m[0],'fa'+s)))
    return join(R)
def join(R):
    o=0;V=dict(v=[],n=[],t=[],bi=[],bw=[])
    for q in R:
        for k in V:V[k].append(q[k]+(o if k=='t' else 0))
        o+=len(q['v'])
    return{k:np.concatenate(v) for k,v in V.items()}
def lace():
    """襟・袖口・前立てのひだ飾り"""
    R=[]
    def F(p):
        c=cap(p,A([-.010,1.42,0]),A([-.002,1.56,0]),.060,.056);an=np.arctan2(p[...,2],p[...,0]);k=np.clip((p[...,1]-1.485)/.03,0,1);return smax(np.abs(c-.012*k*(1+.55*np.sin(an*17)))-.0040,np.maximum(1.452-p[...,1],p[...,1]-1.522-.004*np.sin(an*17)),.003)
    m=mesh(F,(-.10,1.44,-.10),(.10,1.54,.10),.0044);R.append(pack(m,skin(m[0],[('chest',lambda p:p[:,1]*0),('head',lambda p:np.maximum(0,1.56-p[:,1]))],.04)))
    for s in 'LR':
        b,c=J['fa'+s],J['ha'+s];ax=(c-b)/FA
        def G(p):
            q=p-b;t=(q@ax)/FA;r=np.linalg.norm(q-(q@ax)[...,None]*ax,axis=-1);an=np.arctan2(p[...,0],p[...,1]);k=np.clip((t-.90)/.11,0,1);return smax(np.abs(r-.0385-.020*k*(1+.4*np.sin(an*10)))-.0040,np.maximum(.89-t,t-1.01)*FA,.003)
        m=mesh(G,np.minimum(b,c)-.075,np.maximum(b,c)+.075,.0046);R.append(pack(m,rigid(m[0],'fa'+s)))
    f=lambda y,z,_:np.maximum(np.abs(z-.030)-.0085-.003*np.sin(y*190),np.maximum(1.085-y,y-1.445));R.append(M_.layer(f,.0085,.0045,1.085,1.445,.0044));return join(R)
def bows():
    """喉元のリボン、腰の大きなリボン（前と後ろ）"""
    R=[]
    def loops(c,n,s,w,tail,bone,h):
        n=A(n,float)/np.linalg.norm(n);u=np.cross(A([0,1.,0]),n);u/=np.linalg.norm(u);v=np.cross(n,u);c=A(c)
        def F(p):
            q=p-c;x,y,z=q@u,q@v,q@n;ax=np.abs(x);hh=np.interp(ax/s,[0,.12,.55,1.0],[.10,.13,.46,.52])*w;d=smax(np.maximum(ax-s,np.abs(y-.10*ax)-hh),np.abs(z-.018*np.sin(np.clip(ax/s,0,1)*np.pi))-.0085-.0025*np.cos(y/w*9),.004)*.85
            d=smin(d,box(q@np.stack([u,v,n],1),A([0,0,.006]),A([.15*w,.20*w,.017]),.006),.005)
            if tail:
                k=np.clip(-y/tail,0,1);d=np.minimum(d,smax(np.abs(ax-(.10+.42*k)*s)-(.10+.20*k)*w,np.maximum(np.abs(z-.004-.010*np.sin(k*4))-.0045,np.maximum(y,-y-tail-ax*.25)),.003))
            return d
        e=max(s,tail)+.03;lo=c-A([.06 if abs(n[0])>.7 else e,e,e if abs(n[0])>.7 else .08]);hi=c+A([.06 if abs(n[0])>.7 else e,w+.03,e if abs(n[0])>.7 else .08]);m=mesh(F,lo,hi,h);return pack(m,rigid(m[0],bone) if bone!='W' else skin(m[0],W,.022))
    x=K.surf((0,1.432,0),(1,0,0),.014);R.append(loops(x,(1,.25,0),.080,.050,.105,'chest',.0044));f=K.surf((0,1.055,0),(1,0,0),.020);R.append(loops(f,(1,.05,0),.125,.085,.0,'spine',.0058));g=K.surf((0,1.055,0),(-1,0,0),.020);R.append(loops(g,(-1,.05,0),.150,.100,.0,'spine',.0064));return join(R)
def belt():
    F=lambda p:smax(np.maximum(T(p)-.019-.0025*np.cos(p[...,1]*330),-(T(p)-.008)),np.abs(p[...,1]-1.055)-.030,.005)
    m=mesh(F,(-.19,1.01,-.2),(.19,1.10,.2),.0058);return pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.10))],.05))
def silver():
    """銀の釦・十字の首飾り"""
    f=lambda X:T(X)-.006;Bd=[(K.surf((0,y,0),(1,0,0),.005,f),.0052) for y in(1.345,1.310,1.275,1.240)];n=[K.surf((0,1.452-.235*np.sin(np.pi*(u+1)/2)**1.6,.066*u),(1,0,0),.008,f) for u in np.linspace(-1,1,23)];c=n[11];Pt=[n]
    for a,b in((A([.004,-.002,0]),A([.004,-.078,0])),(A([.004,-.026,-.027]),A([.004,-.026,.027])),(A([.007,-.002,0]),A([.007,-.070,0]))):Pt.append([c+a+(b-a)*u for u in(0,.5,1)])
    Bd+=[(c+A(q),r) for q,r in(((.006,-.026,0),.0095),((.004,-.080,0),.0085),((.004,-.026,-.029),.0075),((.004,-.026,.029),.0075),((.004,-.004,0),.0065))];m=K.tubes(Pt,Bd);return pack(m,skin(m[0],W,.022))
def jewels():
    x=K.surf((0,1.432,0),(1,0,0),.036);y=K.surf((0,1.426-.235+.0,0),(1,0,0),.018)
    m=K.tubes([],[(x,.0135)]);a=pack(m,rigid(m[0],'chest'));m=K.tubes([],[(A([.013,1.737,-.121]),.0125)]);return join([a,pack(m,rigid(m[0],'head'))])
def hair(h=.006):
    H=headsdf();rs=np.random.RandomState(5);tuft=[]
    for i,an in enumerate(np.linspace(.92,2*np.pi-.92,21)):
        r0=A([np.cos(an)*.094-.010,1.655,np.sin(an)*.088]);l=rs.uniform(.135,.170);m1=r0+A([np.cos(an)*.022,-l*.55,np.sin(an)*.024]);k_=(-.014,.040)[i%2];e=m1+A([np.cos(an)*(k_+rs.uniform(-.006,.008)),-l*rs.uniform(.30,.55),np.sin(an)*(k_+rs.uniform(-.006,.008))]);tuft.append((r0,m1,e,rs.uniform(.021,.026)))
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.022,.022,.018])*np.clip((y-1.57)/.07,.2,1);d=d-.0030*np.sin(np.arctan2(z+.028,x+.012)*21+np.clip(1.76-y,0,1)*8)
        ln=np.interp(x,[-.09,-.02,.015,.045,.075,.09],[1.555,1.555,1.600,1.655,1.695,1.705]);d=smax(d,(ln-y)*.8,.009)
        for a,b,c,r in tuft:d=smin(d,smin(cap(p,a,b,r,r*.95),cap(p,b,c,r*.95,.0035),.010),.010)
        # 左の分け目から右目の上へ流れる大きな前髪
        for z0,x1,y1,z1,r in((-.030,.130,1.628,.004,.017),(-.024,.129,1.604,.022,.019),(-.016,.123,1.585,.041,.020),(-.004,.111,1.570,.060,.020),(.010,.092,1.556,.078,.020)):
            a=A([.022,1.746,z0]);m_=A([.102-.42*max(0,z1-.02),1.712,z0*.45+z1*.55+.002]);e=A([x1-.012,y1-.030,z1+.006]);d=smin(d,smin(smin(cap(p,a,m_,r,r),cap(p,m_,A([x1,y1+.020,z1]),r,r*.85),.010),cap(p,A([x1,y1+.020,z1]),e,r*.85,.003),.010),.010)
        for z0,x1,y1,z1 in((-.036,.112,1.662,-.050),(-.042,.094,1.625,-.074)):a=A([.022,1.745,z0]);m_=A([.092,1.714,(z0+z1)/2-.006]);d=smin(d,smin(cap(p,a,m_,.016,.014),cap(p,m_,A([x1,y1,z1]),.014,.003),.008),.009)
        return d
    m=mesh(F,(-.20,1.42,-.18),(.16,1.81,.18),h);return pack(m,rigid(m[0],'head'))
def ribbon():
    """髪の黒いリボン（左）"""
    c=A([.008,1.730,-.100]);n=A([.22,.30,-.93]);n/=np.linalg.norm(n);u=np.cross(A([0,1.,0]),n);u/=np.linalg.norm(u);v=np.cross(n,u)
    def F(p):
        q=p-c;x,y,z=q@u,q@v,q@n;d=np.full(x.shape,9.,np.float32)
        for an,s,w in((.25,.062,.040),(np.pi-.25,.062,.040),(1.25,.048,.034),(np.pi+1.0,.050,.034),(-1.0,.050,.034)):
            a=x*np.cos(an)+y*np.sin(an);b=-x*np.sin(an)+y*np.cos(an);hh=np.interp(a/s,[0,.2,.65,1],[.10,.16,.48,.50])*w;d=np.minimum(d,smax(np.maximum(np.maximum(a-s,-a),np.abs(b)-hh),np.abs(z-.012*np.sin(np.clip(a/s,0,1)*np.pi)-.004*abs(an))-.0055,.003)*.85)
        return smin(d,np.linalg.norm(q-n*.008,axis=-1)-.013,.004)
    m=mesh(F,c-.085,c+.085,.0046);return pack(m,rigid(m[0],'head'))
def straps(s):
    a=J['ft'+s];z=a[2];yb=a[1]-.085;foot=lambda p:smin(cap(p,A([-.030,yb+.046,z]),A([.09,yb+.034,z]),.035,.031),cap(p,a,a+A([0,.09,0]),.033,.034),.03)
    Q=[]
    for x,y0,tl in((.030,yb+.050,.75),(-.002,yb+.092,.35)):Q.append([K.surf(A([x+.02*tl*0,y0,z])+A([0,0,0]),(np.cos(t)*tl,np.sin(t),np.cos(t)*0+np.sin(t-np.pi/2)*1.0),.003,foot) for t in np.linspace(0,np.pi,11)])
    m=K.tubes([[q+A([d,0,0]) for q in P] for P in Q for d in(-.004,0,.004)]);return pack(m,rigid(m[0],'ft'+s))
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(c_body=bodice(),c_flame=flames(),c_lace=lace(),c_bow=bows(),c_belt=belt(),c_silver=silver(),c_jewel=jewels(),c_hair=hair(),c_rib=ribbon())
    for s in 'LR':N['c_strap'+s]=straps(s)
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
