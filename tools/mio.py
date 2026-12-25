"""エクストラキャラの部品：ミオの制服・制帽・編み上げ靴"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K
from body import A,J,UA,FA,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
W=K.W;T=K.T;op=lambda y:np.interp(y,[1.0,1.255,1.275,1.36,1.44],[.0012,.0012,.006,.046,.056])
CUT=.66
def jacket(h=.0085):
    def F(p):
        y=p[...,1];d=T(p)-.009
        for s,sg in(('L',-1),('R',1)):
            a,b=J['ua'+s],J['fa'+s];ax=(b-a)/UA;u=cap(p,a,b,.056,.053);u=smin(u,smax(cap(p,a,b,.059,.057),(CUT-.17)*UA-(p-a)@ax,.004),.003);d=smin(d,smax(u,np.where(p[...,2]*sg>.1,(p-a)@ax-CUT*UA,-1),.005),.028)
        d=smax(d,1.02-y,.006);d=smax(d,y-1.470,.008);d=K.neck(p,d);return np.where(p[...,0]>.0,smax(d,op(y)-np.abs(p[...,2]),.003),d)
    m=mesh(F,(-.19,.99,-.42),(.19,1.50,.42),h);return pack(m,skin(m[0],W,.022))
def arms(h=.0068):
    R={}
    for s in 'LR':
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];Q=[('ua'+s,lambda p:cap(p,a,b,.047,.040)),('fa'+s,lambda p:smin(cap(p,b,b+(c-b)*.98,.040,.0265),cap(p,b+(c-b)*.08,b+(c-b)*.45,.041,.034),.02))]
        F=lambda p:smax(smin(Q[0][1](p),Q[1][1](p),.014),(CUT-.14)*UA-(p-a)@((b-a)/UA),.004)
        m=mesh(F,np.minimum(a,c)-.07,np.maximum(a,c)+.07,h);R['m_arm'+s]=pack(m,skin(m[0],Q,.016))
    return R
def layer(f,off,th,lo,hi,h=.0048):
    """服の表面に重ねる布。f(y,|z|,z) が負の範囲だけ残す"""
    def F(p):return smax(np.maximum(np.abs(T(p)-off)-th,-p[...,0]),f(p[...,1],np.abs(p[...,2]),p[...,2]),.003)
    m=mesh(F,(-.02,lo-.02,-.17),(.19,hi+.02,.17),h);return pack(m,skin(m[0],W,.022))
def lapel():
    def f(y,z,_):
        w=np.interp(y,[1.262,1.30,1.372,1.382,1.388,1.402,1.45],[.004,.030,.056,.054,.026,.044,.034]);return np.maximum(np.maximum(op(y)-.004-z,z-op(y)-w),np.maximum(1.262-y,y-1.452))
    return layer(f,.0165,.0045,1.26,1.45,.0042)
shirt=lambda:layer(lambda y,z,_:np.maximum(z-op(y)-.022,np.maximum(1.24-y,y-1.470)),.001,.006,1.24,1.47)
tie=lambda:layer(lambda y,z,_:np.maximum(z-np.interp(y,[1.24,1.405,1.413,1.45],[.025,.013,.018,.021]),np.maximum(1.24-y,y-1.462)),.0095,.0055,1.24,1.465,.0042)
def flaps():
    f=lambda y,z,_:np.minimum(np.maximum(np.abs(z-.078)-.036,np.maximum(1.293-(np.abs(z-.078)*-.28)-.012-y,y-1.318)),np.maximum(np.abs(z-.078)-.031,np.maximum(1.215-y,y-1.30)))
    a=layer(f,.0125,.0045,1.21,1.32,.0044);R=[]
    for s,sg in(('L',-1),('R',1)):
        def F(p):
            u=A([-.012,1.4735,sg*.080]);v=A([-.012,1.462,sg*.180]);ax=(v-u)/np.linalg.norm(v-u);q=p-u;t=q@ax;r=q-t[...,None]*ax;return smax(np.maximum(np.abs(r[...,0])-.022,np.abs(r[...,1]+r[...,0]**2*2)-.006),np.maximum(-t,t-np.linalg.norm(v-u)),.004)
        m=mesh(F,(-.05,1.42,min(sg*.07,sg*.19)-.01),(.03,1.50,max(sg*.07,sg*.19)+.01),.0045);R.append(pack(m,skin(m[0],W,.022)))
    o=0;V=dict(v=[],n=[],t=[],bi=[],bw=[])
    for q in(a,*R):
        for k in V:V[k].append(q[k]+(o if k=='t' else 0))
        o+=len(q['v'])
    return{k:np.concatenate(v) for k,v in V.items()}
def belt(h=.0055):
    def F(p):
        d=T(p)-.021;return smax(np.maximum(d,-(d+.011)),np.abs(p[...,1]-1.066)-.0205,.004)
    m=mesh(F,(-.19,1.03,-.2),(.19,1.10,.2),h);return pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.10))],.05))
def gold():
    f=lambda X:T(X)-.009;Bd=[(K.surf((0,y,0),(1,0,0),.004,f),.0105) for y in(1.245,1.185,1.125)];Pt=[]
    for s in(-1,1):Bd+=[(K.surf((0,1.292,s*.078),(1,0,0),.011,f),.0075),(A([-.012,1.481,s*.092]),.008),(A([-.012,1.468,s*.166]),.008)]
    for k in(0,.0035):Pt.append([K.surf((0,1.066+dy,dz),(1,0,0),.016,f) for dy,dz in((-.024+k,-.022),(.024-k,-.022),(.024-k,.022),(-.024+k,.022),(-.024+k,-.022))])
    Pt.append([K.surf((0,1.066,z),(1,0,0),.017,f) for z in(-.020,-.003)])
    m=K.tubes(Pt,Bd);return pack(m,skin(m[0],W,.022))
def pants(h=.0088):
    P=[('pelvis',lambda p:ell(p,A([-.004,.945,0]),(.112,.090,.150)))]
    for s in 'LR':
        a,b,c=J['th'+s],J['sh'+s],J['ft'+s];P+=[('th'+s,lambda p,a=a,b=b:cap(p,a+A([0,-.02,0]),b,.096,.072)),('sh'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*.66,.071,.074))]
    def F(p):
        d=P[0][1](p);y=p[...,1]
        for k in(1,3):
            u=smin(P[k][1](p),P[k+1][1](p),.03);u=u-.0065*np.sin(y*66+np.arctan2(p[...,0],np.abs(p[...,2])-.14)*2)*np.exp(-((y-.29)/.08)**2)-.0035*np.sin(y*52+p[...,2]*20)*np.exp(-((y-.50)/.05)**2);d=smin(d,u,.022)
        return smax(d,.205-y,.022)
    m=mesh(F,(-.17,.18,-.36),(.17,1.08,.36),h);return pack(m,skin(m[0],P,.026))
def boot(s):
    m=B.boots(s=s);return m
def lace(s):
    a,b=J['ft'+s],J['sh'+s];ax=b-a;f=lambda X:cap(X,a+A([0,.005,0]),a+ax*.36,.046,.066);Q=[]
    for i in range(6):
        t0,t1=.10+i*.036,.10+(i+1)*.036
        for q in(-1,1):Q.append([K.surf(a+ax*(t0+(t1-t0)*u),(1,0,q*(1-2*u)*.42),.0015,f) for u in(0,.33,.66,1)])
    Q.append([K.surf(a+ax*.335,(np.cos(t),0,np.sin(t)),.002,f) for t in np.linspace(-np.pi,np.pi,17)]);m=K.tubes(Q);return pack(m,rigid(m[0],'sh'+s))
def hair(h=.006):
    H=headsdf();rs=np.random.RandomState(8);tuft=[]
    for an in np.linspace(1.15,2*np.pi-1.15,15):
        r0=A([np.cos(an)*.092-.008,1.640,np.sin(an)*.084]);l=rs.uniform(.085,.125)*(1 if abs(an-np.pi)>1.2 else 1.05);tuft.append((r0,r0+A([np.cos(an)*.030-.004,-l,np.sin(an)*.034+rs.uniform(-.010,.010)]),rs.uniform(.019,.024)))
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(H(p),9)-np.interp(x,[-.1,0,.1],[.018,.017,.014])*np.clip((y-1.57)/.07,.2,1)
        ln=np.interp(x,[-.09,-.02,.015,.045,.075,.09],[1.565,1.565,1.610,1.660,1.692,1.700]);d=smax(d,(ln-y)*.8,.009)
        for a,b,r in tuft:d=smin(d,cap(p,a,b,r,.0035),.009)
        for x0,z0,x1,y1,z1,r in((.060,-.034,.106,1.650,-.062,.016),(.064,-.018,.121,1.646,-.030,.016),(.066,-.004,.126,1.638,-.002,.016),(.066,.012,.121,1.654,.026,.016),(.058,.028,.106,1.642,.060,.016)):
            m_=A([(x0+x1)/2+.021,1.712,(z0+z1)/2]);d=smin(d,smin(cap(p,A([x0,1.738,z0]),m_,r,r*.92),cap(p,m_,A([x1,y1,z1]),r*.92,.003),.008),.009)
        return d
    m=mesh(F,(-.18,1.46,-.15),(.16,1.80,.15),h);return pack(m,rigid(m[0],'head'))
# 制帽。前が少し高い
TL=lambda p:p[...,1]-p[...,0]*.16
def cap_():
    def F(p):
        y=TL(p);e=np.sqrt((p[...,0]/.158)**2+(p[...,2]/.150)**2);pr=np.interp(e,[0,.55,.85,1.0],[1.816,1.812,1.800,1.780]);lo=np.interp(e,[.70,.80,1.0],[1.728,1.742,1.772])
        q=ell(p*A([1,0,1])+A([0,1.776,0]),A([0,1.776,0]),(.158,.045,.150));d=smax(smax(q,y-pr,.010),lo-y,.008);b=smax((np.sqrt((p[...,0]/.119)**2+(p[...,2]/.108)**2)-1)*.112,np.abs(y-1.727)-.022,.005);return smin(d,b,.004)
    m=mesh(F,(-.18,1.66,-.17),(.18,1.87,.17),.0060);return pack(m,rigid(m[0],'head'))
def band():
    def F(p):
        y=TL(p);r=(np.sqrt((p[...,0]/.123)**2+(p[...,2]/.112)**2)-1)*.116;a=smax(np.abs(r)-.0035,np.abs(y-1.722)-.0165,.003);e=(np.sqrt((p[...,0]/.158)**2+(p[...,2]/.150)**2)-1)*.153;c=np.hypot(e-.0005,y-1.779)-.0042;return np.minimum(a,c)
    m=mesh(F,(-.18,1.66,-.17),(.18,1.84,.17),.0046);return pack(m,rigid(m[0],'head'))
def visor():
    def F(p):
        x,z=p[...,0],p[...,2];r=np.sqrt((x/.121)**2+(z/.110)**2);R=np.sqrt(((x-.030)/.150)**2+(z/.118)**2);s=1.716-(r-1)*.115-z*z*1.1;return smax(np.abs(p[...,1]-s)-.0038,np.maximum(np.maximum((1-r)*.1,(R-1)*.12),(.030-x)),.003)
    m=mesh(F,(.0,1.62,-.14),(.20,1.76,.14),.0044);return pack(m,rigid(m[0],'head'))
def emblem():
    c=A([.150,1.796,0]);Bd=[(c+A([.004,0,0]),.0125)];Pt=[[c+A([.002,.021*np.sin(t),.021*np.cos(t)]) for t in np.linspace(-np.pi,np.pi,15)]]
    for s in(-1,1):
        L=[c+A([.0+.0*i,-.026+.040*u,s*(.012+.026*np.sin(np.pi*(u*.75+.1)))]) for i,u in enumerate(np.linspace(0,1,6))];Pt.append(L);Bd+=[(q,.0068) for q in L]
    m=K.tubes(Pt,Bd);return pack(m,rigid(m[0],'head'))
if __name__=='__main__':
    import satera as S
    S_op=S.op;S.op=lambda y:np.interp(y,[1.0,1.45],[.05,.06])
    M=pickle.load(open(DIR+'mesh.pkl','rb'));N=dict(m_jacket=jacket(),m_lapel=lapel(),m_shirt=shirt(),m_tie=tie(),m_flap=flaps(),m_belt=belt(),m_gold=gold(),m_pants=pants(),m_hair=hair(),m_cap=cap_(),m_band=band(),m_visor=visor(),m_emb=emblem());N.update(arms())
    for s in 'LR':N['m_lace'+s]=lace(s)
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
