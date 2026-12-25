"""10人組み手の二つ目の相手：教導親衛隊。隊服の隊員・軍曹・アガケイ・パジェン、一七六式、軍刀、旗。model2.js に書き出す"""
import os,sys,json,base64;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B,koto as K,mio as M_,kakuya as H,satera as S_
from body import A,J,UA,FA,TH,SH,ell,cap,box,smin,smax,mesh,pack,rigid,skin,headsdf
import export as X
from celia import join
M=X.M;ax=lambda a,b:(J[b]-J[a])/np.linalg.norm(J[b]-J[a])
# ---- 上着（男の体つき）
_T=B.topsdf(1.02)
def T(p): return _T(p)-.002
def U(p):
    d=T(p)
    for s in 'LR':
        a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];u=smin(cap(p,a,b,.066,.051),cap(p,b,b+(c-b)*.92,.052,.044),.018);u=smin(u,cap(p,b+(c-b)*.80,b+(c-b)*.90,.050,.050),.006);d=smin(d,u,.034)
    return d
W=[('chest',lambda p:ell(p,A([.004,1.315,0]),(.122,.175,.172))),('chest',lambda p:cap(p,A([-.012,1.415,-.11]),A([-.012,1.415,.11]),.066,.066)),('spine',lambda p:ell(p,A([.004,1.13,0]),(.108,.15,.138))),('pelvis',lambda p:ell(p,A([0,.985,0]),(.118,.10,.150))),('chest',lambda p:cap(p,A([-.01,1.40,0]),A([0,1.475,0]),.075,.062))]
for s in 'LR':
    a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];W+=[('ua'+s,lambda p,a=a,b=b:cap(p,a,b,.066,.05)),('fa'+s,lambda p,b=b,c=c:cap(p,b,b+(c-b)*.90,.051,.044))]
def coat(h=.0088):
    def F(p):
        y=p[...,1];d=U(p)
        for s,sg in(('L',-1),('R',1)):
            b=J['fa'+s];t=(p-b)@ax('fa'+s,'ha'+s)-FA*.92;d=smax(d,np.where(p[...,2]*sg>.3,t,-1),.005)
        d=smax(d,.985-y,.010);d=smax(d,y-1.487,.010);d=np.where(y>1.40,smax(d,-cap(p,A([.012,1.45,0]),A([.016,1.60,0]),.054,.060),.008),d)
        ln=np.abs(p[...,2]+.012)-.0040;return np.where(p[...,0]>.03,smax(d,-np.maximum(ln,np.abs(d)-.006),.004),d)
    m=mesh(F,(-.2,.96,-.64),(.2,1.51,.64),h);return pack(m,skin(m[0],W,.022))
def boxes(L):
    """L: (骨, 中心, 半分の大きさ, 向き yaw 度, 丸み)"""
    R=[]
    for b,c,hs,yw,r in L:
        c=A(c,float);q=np.deg2rad(yw);Q=A([[np.cos(q),0,-np.sin(q)],[0,1,0],[np.sin(q),0,np.cos(q)]]);e=max(hs)*1.75+.01
        m=mesh(lambda p:box((p-c)@Q.T@np.eye(3) if 0 else (p-c)@Q,A([0,0,0.]),hs,r),c-e,c+e,.0062);R.append(pack(m,rigid(m[0],b)))
    return join(R)
def onb(a,y,off=.0):
    """腰まわりの点。a は前からの角度"""
    q=np.deg2rad(a);d=(np.cos(q),0,np.sin(q));return K.surf((0,y,0),d,off,T)
def belt():
    F=lambda p:smax(np.maximum(T(p)-.017,-(T(p)-.003)),np.abs(p[...,1]-1.030)-.0235,.004);m=mesh(F,(-.2,.99,-.21),(.2,1.07,.21),.0062);k=pack(m,skin(m[0],[('pelvis',lambda p:np.abs(p[:,1]-.98)),('spine',lambda p:np.abs(p[:,1]-1.10))],.05))
    L=[('pelvis',onb(a,y,.030),(.020,h,.030),a,.007) for a,y,h in((62,1.010,.040),(-58,1.012,.034),(98,.985,.058),(-96,.990,.050),(128,1.006,.036),(-130,1.006,.036))];return join([k,boxes(L)])
def shells():
    """胸の弾帯。左右に五本ずつ"""
    a,b=[],[]
    for s in(-1,1):
        for i in range(5):
            z=s*(.052+i*.0205);p0=K.surf((0,1.262,z),(1,0,s*.12),.008,T);p1=K.surf((0,1.352,z),(1,0,s*.12),.008,T);d=(p1-p0)/np.linalg.norm(p1-p0);f=lambda p:cap(p,p0,p1-d*.024,.0088,.0088);g=lambda p:cap(p,p1-d*.018,p1+d*.006,.0084,.0078)
            for q,o in((f,a),(g,b)):m=mesh(q,np.minimum(p0,p1)-.02,np.maximum(p0,p1)+.02,.0056);o.append(pack(m,rigid(m[0],'chest')))
        F=lambda p:smax(np.abs(T(p)-.013)-.0065,np.maximum(np.abs(p[...,2]*s-.093)-.056,np.maximum(np.abs(p[...,1]-1.302)-.012,-p[...,0])),.003);m=mesh(F,(.0,1.27,min(s*.03,s*.17)),(.19,1.34,max(s*.03,s*.17)),.0056);a.append(pack(m,skin(m[0],W,.022)))
    return join(a),join(b)
def boards():
    """肩章"""
    R=[]
    for sg in(-1,1):
        u=A([-.012,1.490,sg*.075]);v=A([-.012,1.478,sg*.190]);n=(v-u)/np.linalg.norm(v-u);F=lambda p:smax(np.maximum(np.abs((p-u)[...,0])-.026,np.abs(((p-u)-((p-u)@n)[...,None]*n)[...,1])-.0065),np.maximum(-((p-u)@n),(p-u)@n-.115),.004)
        m=mesh(F,(-.05,1.45,min(sg*.06,sg*.2)),(.03,1.51,max(sg*.06,sg*.2)),.0050);R.append(pack(m,skin(m[0],W,.022)))
    return join(R)
# ---- 三角の柄。色ごとに (点3つ) を服の面へ投影する
COL=dict(w='shirt',g='cl',b='tie',o='tail')
def tris(L,off=.0035):
    """L: (色, 起点, 射す向き, 横軸, 縦軸, 三角形[(u,v)*3], 面, 骨)"""
    G={}
    for c,o,d,ux,vx,tr,f,bone in L:
        o,d,ux,vx=[A(q,float) for q in(o,d,ux,vx)];tr=A(tr,float);n=max(3,int(max(np.linalg.norm(tr[i]-tr[(i+1)%3]) for i in range(3))/.016));V=[];ix={}
        for i in range(n+1):
            for j in range(n+1-i):
                q=(tr[0]*(n-i-j)+tr[1]*i+tr[2]*j)/n;ix[i,j]=len(V);V.append(K.surf(o+ux*q[0]+vx*q[1],d,off,f))
        V=A(V);e=.004;N=np.stack([f((V+e*np.eye(3)[k]).astype(np.float32))-f((V-e*np.eye(3)[k]).astype(np.float32)) for k in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        t=[(ix[i,j],ix[i+1,j],ix[i,j+1]) for i in range(n) for j in range(n-i)]+[(ix[i+1,j],ix[i+1,j+1],ix[i,j+1]) for i in range(n) for j in range(n-i-1)]
        m=(V.astype(np.float32),N.astype(np.float32),A(t,np.int32));G.setdefault(COL[c],[]).append(pack(m,rigid(V,bone) if isinstance(bone,str) else skin(m[0],bone,.022)))
    return{k:join(v) for k,v in G.items()}
def motif():
    L=[];SH_=[];fr=lambda *q:L.append(q)
    chest=((0,0,0),(1,0,0),(0,0,-1),(0,1,0))
    for c,t in(('w',[(.050,1.372),(.098,1.440),(.098,1.372)]),('g',[(.098,1.372),(.098,1.440),(.128,1.372)]),('b',[(.098,1.440),(.150,1.436),(.128,1.372)]),('o',[(.128,1.372),(.150,1.436),(.148,1.396)])):fr(c,*chest,t,T,W)
    back=((0,0,0),(-1,0,0),(0,0,1),(0,1,0))
    for c,t in(('w',[(.030,1.335),(.105,1.440),(.105,1.335)]),('g',[(.105,1.335),(.105,1.440),(.130,1.335)]),('b',[(.105,1.440),(.150,1.430),(.130,1.335)]),('o',[(.130,1.335),(.150,1.430),(.158,1.350)])):fr(c,*back,t,T,W)
    for s,sg in(('L',-1),('R',1)):
        n=(0,.694,.72*sg);a,b,c=J['ua'+s],J['fa'+s],J['ha'+s];d=ax('ua'+s,'fa'+s);x=(1,0,0);up=[('ua'+s,lambda p:0*p[:,0])]
        P=(a,n,x,d);k=1 if s=='R' else -1
        for c_,t in(('w',[(-.036,.150),(.004,.060),(.004,.150)]),('b',[(.004,.060),(.004,.150),(.036,.150)]),('g',[(.004,.060),(.036,.150),(.040,.100)]),('o',[(.004,.150),(.036,.150),(.004,.205)])):fr(c_,*P,[(u*k,v) for u,v in t],U,'ua'+s)
        P=(b,n,x,ax('fa'+s,'ha'+s))
        for c_,t in(('w',[(-.030,.060),(.034,.090),(-.026,.150)]),('g',[(.034,.090),(-.026,.150),(.030,.165)]),('b',[(-.030,.060),(-.036,.100),(-.026,.150)]),('o',[(-.026,.150),(.030,.165),(-.010,.205)])):fr(c_,*P,[(u*k,v) for u,v in t],U,'fa'+s)
        b,c=J['sh'+s],J['ft'+s];f=lambda p,b=b,c=c:cap(p,b,b+(c-b)*.80,.090,.060);P=(b,(.45,0,sg),(1,0,-.45*sg),ax('sh'+s,'ft'+s))
        for c_,t in(('w',[(-.030,.120),(.030,.150),(-.026,.215)]),('b',[(-.030,.120),(.030,.150),(.022,.080)]),('o',[(.030,.150),(-.026,.215),(.030,.225)])):SH_.append((c_,*P,t,f,'sh'+s))
    cl=lambda p:cap(p,A([-.010,1.42,0]),A([-.002,1.56,0]),.0745,.070);P=((0,0,0),(1,0,-.35),(.33,0,.94),(0,1,0))
    for c,t in(('w',[(-.022,1.478),(-.022,1.522),(.0,1.500)]),('g',[(-.022,1.522),(.022,1.522),(.0,1.500)]),('b',[(.022,1.522),(.022,1.478),(.0,1.500)]),('o',[(-.022,1.478),(.022,1.478),(.0,1.500)])):fr(c,*P,t,cl,'chest')
    a,b=tris(L),tris(SH_,.0125);return{k:join([q[k] for q in(a,b) if k in q]) for k in a}
# ---- 兜・覆面・ゴーグル・ベレー
HE=lambda p:smin(ell(p,A([-.004,1.680,0]),(.128,.116,.110)),ell(p,A([-.040,1.640,0]),(.096,.090,.106)),.03)
def mask():return M['q_head']
def helmet():
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];ln=np.interp(x,[-.10,.0,.04,.13],[1.590,1.630,1.690,1.704]);d=smax(np.maximum(HE(p),-(HE(p)+.014)),ln-y,.004);r=smax(np.abs(HE(p)-.004)-.006,np.abs(y-ln-.006)-.007,.003);return smin(d,r,.004)
    m=mesh(F,(-.16,1.56,-.13),(.15,1.82,.13),.0060);R=[pack(m,rigid(m[0],'head'))]
    for s in(-1,1): # 耳当てと送話器
        q=mesh(lambda p:smin(box(p,A([-.006,1.630,s*.108]),(.036,.042,.019),.012),cap(p,A([.010,1.604,s*.112]),A([.094,1.566,s*.052]),.0060,.0075),.006),A([-.06,1.54,min(s*.03,s*.14)]),A([.12,1.69,max(s*.03,s*.14)]),.0052);R.append(pack(q,rigid(q[0],'head')))
    return join(R)
def goggles():
    E=lambda p:ell(p,A([.004,1.655,0]),(.103,.122,.087));f=lambda p:smax(np.abs(E(p)-.007)-.0070,np.maximum(np.abs(p[...,1]-1.660)-.024,np.where(p[...,0]>.045,-1,np.abs(p[...,1]-1.660)-.009)),.003);a=mesh(f,(-.13,1.62,-.12),(.14,1.70,.12),.0050)
    g=lambda p:smax(np.abs(E(p)-.0155)-.0032,np.maximum(np.abs(p[...,1]-1.660)-.0165,.060-p[...,0]),.003);b=mesh(g,(.04,1.63,-.10),(.14,1.69,.10),.0044);return pack(a,rigid(a[0],'head')),pack(b,rigid(b[0],'head'))
def htri():
    L=[]
    for sg in(-1,1):
        P=((0,0,0),(.25,.35,sg),(1,0,-.25*sg),(0,1,0))
        for c,t in(('w',[(-.050,1.62),(.012,1.62),(-.012,1.700)]),('g',[(.012,1.62),(-.012,1.700),(.050,1.690)]),('o',[(.012,1.62),(.050,1.690),(.070,1.640)]),('b',[(-.050,1.62),(-.012,1.700),(-.056,1.690)])):L.append((c,*P,[(u,v+.02) for u,v in t],HE,'head'))
    return tris(L)
def beret():
    def F(p):
        q=p-A([-.006,1.752,.020]);y=q[...,1]-q[...,2]*-.34+q[...,0]*-.10;d=smax(ell(np.stack([q[...,0],y,q[...,2]],-1),A([0,0,0.]),(.134,.044,.130)),-y-.022,.012);b=smax((np.sqrt((p[...,0]/.112)**2+(p[...,2]/.098)**2)-1)*.104,np.abs(p[...,1]-1.722+p[...,0]*-.06)-.014,.004);return smin(d,b,.006)
    m=mesh(F,(-.16,1.68,-.15),(.16,1.86,.18),.0062);return pack(m,rigid(m[0],'head'))
def cape(h=.0070):
    """軍曹の片掛けの外套（左肩）"""
    f=lambda p:smin(T(p),cap(p,J['uaL'],J['uaL']+ax('uaL','faL')*.10,.070,.066),.034)
    def F(p):
        z=-p[...,2];y=p[...,1];r=np.linalg.norm((p-A([-.01,1.475,0]))*A([1,1,1]),axis=-1);return smax(np.abs(f(p)-.012)-.0048,np.maximum(np.maximum(.012-z,1.255+.32*np.abs(z-.10)-y),y-1.482),.004)
    m=mesh(F,(-.2,1.22,-.34),(.2,1.51,.02),h);return pack(m,skin(m[0],W,.024))
# ---- アガケイ
def hair_a(h=.0060):
    HD=headsdf();rs=np.random.RandomState(4);C=[]
    for x0,z0,x1,y1,z1,r in((.044,-.044,.108,1.668,-.066,.015),(.056,-.026,.123,1.652,-.040,.016),(.062,-.008,.128,1.662,-.014,.016),(.060,.012,.126,1.668,.014,.015),(.040,-.060,.078,1.632,-.090,.015)):C.append((A([x0,1.754,z0]),A([(x0+x1)/2+.022,1.722,(z0+z1)/2]),A([x1,y1,z1]),r))
    for an in np.linspace(1.0,2*np.pi-1.0,17):
        q=A([np.cos(an)*.092-.008,1.655+rs.uniform(-.01,.02),np.sin(an)*.084]);C.append((q,q+A([np.cos(an)*.022,-.045,np.sin(an)*.020]),q+A([np.cos(an)*.030,-rs.uniform(.075,.100),np.sin(an)*.022+rs.uniform(-.01,.01)]),.020))
    for i in range(9):
        a=rs.uniform(-2.6,2.6);q=A([np.cos(a)*.05-.012,1.762,np.sin(a)*.05]);C.append((q,q+A([np.cos(a)*.030,.001,np.sin(a)*.030]),q+A([np.cos(a)*.064,-.034,np.sin(a)*.058]),.014))
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(HD(p),9)-.018*np.clip((y-1.57)/.08,.25,1);d=d-.0028*np.sin(np.arctan2(z,x+.012)*17+y*40)
        ln=np.interp(x,[-.09,-.02,.015,.045,.075,.09],[1.555,1.565,1.618,1.665,1.695,1.702]);d=smax(d,(ln-y)*.8,.009)
        for a,b,c,r in C:d=smin(d,smin(cap(p,a,b,r,r*.86),cap(p,b,c,r*.86,.0028),.007),.008)
        return d
    m=mesh(F,(-.17,1.50,-.14),(.16,1.82,.14),h);return pack(m,rigid(m[0],'head'))
def streak():
    """右の前髪の橙のひと房"""
    P=[]
    for z0,z1,y1,x1,r in((.026,.034,1.640,.124,.0155),(.040,.056,1.612,.110,.0165),(.054,.076,1.600,.086,.0150)):P.append((A([.046,1.762,z0]),A([.100-.018*(z0>.05),1.725,(z0+z1)/2+.004]),A([x1,y1,z1]),r))
    def F(p):
        d=np.full(p.shape[:-1],9.)
        for a,b,c,r in P:d=smin(d,smin(cap(p,a,b,r*.8,r),cap(p,b,c,r,.0025),.007),.006)
        return d
    m=mesh(F,(.01,1.57,-.0),(.16,1.80,.12),.0050);return pack(m,rigid(m[0],'head'))
def glasses():
    HD=headsdf();Q=[]
    for s in(-1,1):
        c=(1.640,s*.034);R=[]
        for t in np.linspace(0,2*np.pi,17):
            u,v=np.cos(t),np.sin(t);k=(abs(u)**5+abs(v)**5)**-.2;R.append(A([.1185-abs(s*.034+u*k*.0255*1)*.16,c[0]+v*k*.0150,c[1]+u*k*.0255]))
        Q+=[R,[q+A([.0018,.0,0]) for q in R]];Q.append([A([.1085,1.646,s*.0600]),A([.070,1.648,s*.082]),A([.010,1.645,s*.090]),A([-.012,1.632,s*.091])])
    Q.append([A([.1175,1.643,-.009]),A([.1205,1.646,0]),A([.1175,1.643,.009])]);m=K.tubes(Q);return pack(m,rigid(m[0],'head'))
# ---- パジェン
def flat():
    """胸のふくらみのない体に差し替えて、羽織と小袖を作る"""
    P=K.P
    def T2(p):
        d=P[0][1](p)
        for _,q in P[1:]:d=smin(d,q(p),.045)
        return d
    for m in(K,H,M_):m.T=T2
def hair_p(h=.0062):
    HD=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];d=np.minimum(HD(p),9)-np.interp(x,[-.1,0,.1],[.026,.024,.016])*np.where(x<.03,np.clip((y-1.50)/.10,.25,1),np.clip((y-1.56)/.08,.3,1));d=d-.0036*np.sin(np.arctan2(z,x+.012)*15+y*18)
        ln=np.interp(x,[-.02,.012,.045,.075,.09],[1.475,1.53,1.635,1.700,1.712]);d=smax(d,(ln-y)*.8,.009)
        for s in(-1,1): # 真ん中で分けた前髪と、肩までの束
            q=[A([.066,1.762,s*.010]),A([.118,1.728,s*.030]),A([.112,1.672,s*.066]),A([.098,1.630,s*.092])];r=[.013,.017,.015,.004]
            for i in range(3):d=smin(d,cap(p,q[i],q[i+1],r[i],r[i+1]),.007)
            for x0,z0,y1,x1,z1,r0 in((.046,.080,1.395,.078,.108,.021),(.010,.090,1.375,.020,.128,.022),(-.034,.086,1.370,-.044,.118,.023),(-.074,.060,1.375,-.092,.082,.022),(-.092,.022,1.380,-.112,.030,.022)):
                a=A([x0,1.69,s*z0]);c=A([x1,y1,s*z1]);b=(a+c)/2+A([(.020 if x0>0 else -.014),.02,s*.010]);d=smin(d,smin(cap(p,a,b,r0,r0*.98),cap(p,b,c,r0*.98,.003),.010),.009)
        return d
    m=mesh(F,(-.17,1.34,-.17),(.17,1.82,.17),h);w=skin(m[0],[('head',lambda v:np.maximum(0,1.50-v[:,1])),('chest',lambda v:np.maximum(0,v[:,1]-1.42))],.03);return pack(m,w)
def ears():
    a,b=[],[]
    for s in(-1,1):
        o=A([-.004,1.770,s*.058]);t=A([-.016,1.880,s*.100]);u=(t-o)/np.linalg.norm(t-o);f=A([1,.08,s*.42]);f/=np.linalg.norm(f);f-=u*(f@u);f/=np.linalg.norm(f);w=np.cross(u,f);L=np.linalg.norm(t-o)
        def E(p,g):
            q=p-o;v=q@u;x=q@w;z=q@f;r=np.interp(v/L,[-.25,.0,.45,.8,1.],[.046,.046,.036,.018,.002])*g;return np.maximum(np.maximum(np.sqrt(x*x+(z*1.9)**2)-r,-v-.02),v-L)*.8
        fo=lambda p:smax(E(p,1.),-E(p-f*.017,.80),.004);m=mesh(fo,np.minimum(o,t)-.06,np.maximum(o,t)+.06,.0052);a.append(pack(m,rigid(m[0],'head')))
        gi=lambda p:E(p-f*.008+u*.006,.74);m=mesh(gi,np.minimum(o,t)-.06,np.maximum(o,t)+.06,.0056);b.append(pack(m,rigid(m[0],'head')))
    return join(a),join(b)
def marks():
    """額と頬の橙の紋"""
    HD=headsdf();L=[];P=((0,0,0),(1,0,0),(0,0,1),(0,1,0));q=lambda *t:L.append(('b',*P,t,HD,'head'))
    q((-.0045,1.700),(.0045,1.700),(0,1.722));q((-.0045,1.700),(.0045,1.700),(0,1.690))
    for s in(-1,1):
        q((s*.010,1.700),(s*.015,1.697),(s*.017,1.717));q((s*.020,1.700),(s*.024,1.698),(s*.027,1.711))
        for y in(1.618,1.606):q((s*.040,y),(s*.062,y+.004),(s*.041,y-.0045))
    return tris(L,.0016)['tie']
def circuit():
    """羽織の衿と袖口に走る、金の回路"""
    Pt=[];Bd=[];rs=np.random.RandomState(6);C=lambda X:H.coat(X)
    for s in(-1,1):
        for off,ph in((.018,0),(.031,1)):
            L=[];z=0;y=1.000
            while y<1.448:L.append((y,H.op(y)+off+z));y+=.022;z+=(0,.006,0,-.006)[(len(L)//2+ph)%4]*1.0;z=np.clip(z,-.006,.008)
            q=[K.surf((0,y_,s*z_),(1,0,s*.15),.0105,C) for y_,z_ in L];Pt.append(q);Bd+=[(q[i],.0052) for i in range(3+ph*2,len(q)-2,7)]
        sd='R' if s>0 else 'L';b,c=J['fa'+sd],J['ha'+sd];e=ax('fa'+sd,'ha'+sd);x=A([1.,0,0]);n=np.cross(e,x);f=lambda X,sd=sd:H.arm(X,sd)[0]
        for t0,am in((.66,.0),(.74,.035),(.86,.030),(.96,.0)):
            q=[]
            for i,a in enumerate(np.linspace(-np.pi,np.pi,41)):q.append(K.surf(b+e*FA*(t0+am*((i//3)%2)),np.cos(a)*x+np.sin(a)*n,.0035,f))
            Pt.append(q);
            if am:Bd+=[(q[i],.0050) for i in range(2,40,9)]
    m=K.tubes(Pt,Bd);return pack(m,skin(m[0],K.W,.022))
def bars():
    """目元を隠す黒い帯。途切れた細い板（一枚ずつ動かす）"""
    v=A([[0,-.5,-.5],[0,.5,-.5],[0,.5,.5],[0,-.5,.5]],float);n=np.tile(A([1.,0,0]),(4,1));return v,n,A([[0,1,2],[0,2,3]])
# ---- 書き出し
def guard(wp,kind='guard'):
    o='L' if wp=='R' else 'R';q=[('g_coat','top',4800,None),('tr_baggy','tr',2600,None),('bootL','boot',800,None),('bootR','boot',800,None),('g_belt','sash',2600,None),('g_board','sash',500,None),('g_case','boot',1800,None),('g_tip','tie',700,None),('g_collar','top',500,None)]
    q+=[('g_'+k,k,99999,None) for k in COL.values()]
    if kind=='guard':q+=[('g_mask','hair',1500,None),('g_helm','sash',2600,None),('g_gog','boot',1100,None),('g_lens','tail',500,None)]+[('gh_'+k,k,99999,None) for k in COL.values()]
    if kind=='gunso':q+=[('g_mask','hair',1500,None),('g_beret','tail',1300,None),('g_gog','boot',1100,None),('g_lens','shirt',500,None),('g_cape','tail',1700,None)]
    if kind=='agakei':q+=[('head','skin',2600,None),('a_hair','hair',4200,None),('a_streak','tail',900,None),('a_glass','boot',99999,None)]
    return X.build(q+[(('L' if wp=='R' else 'R')+'fist','boot',900,'ha'+wp),(('L' if o=='R' else 'R')+'open','boot',900,'ha'+o),('knife','blade',99999,'ha'+wp),('grip','hilt',99999,'ha'+wp)])
def pajen():
    q=[('p_shell','top',5200,None),('p_band','top',1500,None),('p_lin','tr',1500,None),('p_koso','tr',1800,None),('p_eri','sash',2000,None),('p_han','shirt',1500,None),('h_bare','skin',500,None),('p_obi','sash',1700,None),('p_gold','tail',99999,None),('tr_slim','tr',1800,None),('head','skin',2600,None),('p_hair','hair',5200,None),('p_ear','hair',1500,None),('p_earin','cl',700,None),('p_mark','tie',99999,None),('shoeL','boot',800,None),('shoeR','boot',800,None)]
    return X.build(q+[('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL')])
b64=lambda a,d:base64.b64encode(np.asarray(a).astype(d).tobytes()).decode()
def prop(T_,s,ox,oy,flipx=1):
    P=A([t[0] for t in T_]);P=np.stack([(P[...,0]-ox)*s,-(P[...,1]-oy)*s,P[...,2]*s],-1);N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(N,axis=1);ok=l>1e-12;N=N[ok]/l[ok][:,None];C=A([[*t[1],255 if t[2] else 0] for t in T_])[ok]
    q=np.c_[np.round(P[ok].reshape(-1,3)*2.5e4),np.round(np.repeat(N,3,0)*127),np.repeat(C,3,0)].astype(int);u,ix=np.unique(q,axis=0,return_inverse=True);assert len(u)<65536;print('面',ok.sum(),'点',len(u),'大きさ',np.ptp(P,axis=(0,1)));return dict(s=2.5e4,v=b64(u[:,:3],'<i2'),n=b64(u[:,3:6],'i1'),k=b64(u[:,6:],'u1'),t=b64(ix.reshape(-1),'<u2'))
def rifle():
    """一七六式小銃。握りを原点に、銃身が x"""
    import knives as N_
    from shapely.geometry import Polygon
    k=N_.K(400,1);TAN,TD,BK,B2,GR='#c4a878','#a78c5e','#2b2c2e','#3a3b3e','#4a4b4f'
    body=[(85,352),(390,326),(655,318),(655,345),(960,345),(1000,372),(1010,398),(960,400),(690,404),(560,432),(430,470),(292,492),(200,625),(95,625)]
    k.plate(body,30,8,TAN,[[(262,358),(390,350),(390,366),(268,374)]],metal=0);k.plate([(30,372),(50,352),(92,350),(94,630),(72,632),(52,612),(52,440),(30,420)],31,6,BK,metal=0)
    k.plate([(430,440),(520,418),(566,436),(560,478),(432,474)],24,5,TD,metal=0)
    k.plate([(645,322),(920,300),(962,320),(978,345),(960,352),(650,352)],25,5,B2);k.plate([(740,318),(850,314),(850,330),(740,336)],27,2,BK,metal=0)
    k.plate([(518,299),(935,284),(935,301),(518,318)],16,3,BK,metal=0)
    for i in range(20):x=524+i*20.5;k.plate([(x,292-i*.72),(x+11,291.6-i*.72),(x+11,302-i*.72),(x,302-i*.72)],18,2,GR,metal=0)
    k.plate([(975,324),(1658,285),(1658,325),(975,364)],15,6,B2);k.plate([(1655,268),(1746,266),(1746,330),(1655,332)],23,6,BK,[[(1716,280),(1734,280),(1734,316),(1716,316)]])
    k.plate([(518,256),(828,199),(828,252),(530,281)],24,8,TAN,metal=0);k.plate([(518,268),(828,232),(828,253),(530,282)],25,4,BK,metal=0);k.plate([(822,194),(868,196),(868,256),(822,256)],28,6,BK,metal=0);k.plate([(866,203),(871,203),(871,248),(866,248)],22,1,'#6fc7d6',metal=1);k.plate([(680,252),(862,246),(866,284),(676,290)],17,3,GR,metal=0)
    k.plate([(432,470),(520,462),(582,690),(478,712)],18,5,TAN,metal=0);k.plate([(476,708),(581,686),(581,704),(486,731)],21,4,BK,metal=0)
    for i in range(6):
        y=492+i*34;x=440+i*8.6;k.plate([(x,y),(x+92,y-9),(x+95,y+3),(x+3,y+12)],19.5,1.5,TD,metal=0)
    k.plate([(568,422),(692,404),(694,440),(642,456),(630,500),(656,542),(702,546),(852,406),(902,402),(882,440),(746,574),(570,574),(600,470)],21,6,TAN,metal=0);k.plate([(556,436),(566,432),(576,470),(566,486),(554,482)],7,2,BK)
    k.plate([(880,404),(1056,400),(1056,430),(896,446)],15,4,BK,metal=0);k.plate([(955,440),(1041,440),(1036,590),(1042,613),(952,613),(966,580),(976,500)],19,6,TAN,metal=0)
    for i in range(7):k.plate([(1006,470+i*15),(1040,470+i*15),(1040,480+i*15),(1006,480+i*15)],20.5,1,BK,metal=0)
    k.plate([(1010,362),(1165,354),(1165,368),(1010,378)],12,3,BK,metal=0)
    r=np.random.default_rng(3);P0=Polygon(body).buffer(-7);C=['#8a5f45','#a58a56','#d8c294','#7d7a4d']
    for i in range(34): # 迷彩の斑
        x,y=r.uniform(100,980),r.uniform(335,600);n=9;R=r.uniform(12,34);g=Polygon([(x+np.cos(a)*R*r.uniform(.6,1.4)*1.3,y+np.sin(a)*R*r.uniform(.6,1.3)) for a in np.linspace(0,2*np.pi,n,endpoint=False)]).buffer(0).intersection(P0)
        for q in N_.polys(g):
            if q.area>120:k.plate(list(q.exterior.coords)[:-1],30.4+.25*(i%4),.2,C[i%4],metal=0)
    return prop(k.T,.00056,618,486)
def gunto():
    """隊の軍刀。黒い拵えに、橙の下緒の色"""
    import knives as N_
    k=N_.K(444,.96);N_.blade(k,'#b9c0c6','#d3d9dd','#e6eaec','#ffffff','#7f868c',True);k.T=[t for t in k.T if t[1] not in(N_.rgb('#8fc3e4'),N_.rgb('#cfe8f6'),N_.rgb('#bfe2f5'))];N_.tsuka(k,'#8a5a1c','#17171a','#6b6d70','#e8912a');N_.habaki(k,'#8f8f92')
    k.loft([(458,378,510,42),(464,372,516,50),(480,372,516,50),(486,378,510,42)],'#2a2a2d',8,1,1,nar=False);k.disc(471,444,50,11,'#e8912a',4,4,0)
    s=.94/1618;T=A([t[0] for t in k.T]);P=np.stack([(T[...,1]-k.cy)*s,(T[...,0]-452)*s+.052,T[...,2]*s],-1);N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(N,axis=1);ok=l>1e-11;P,N=P[ok],N[ok]/l[ok][:,None];C=A([[*t[1],255 if t[2] else 0] for t in k.T])[ok]
    r,nv=N_.pack(P.reshape(-1,3),np.repeat(N,3,0),np.repeat(C,3,0),'軍刀','#ffd9a0',3.5e4);r['s']=7e4;r['fix']=1;print('軍刀',len(P),nv,r['tip']);return r
def flag(path):
    """隊旗。柄は図のとおりに面で分け、狐は輪郭をたどって面にする"""
    import cv2,triangle as tr
    im=cv2.imread(path,cv2.IMREAD_UNCHANGED);g=(im[...,:3].min(2)>150).astype(np.uint8);w=np.zeros_like(g);w[84:262,270:424]=g[84:262,270:424]
    big=cv2.GaussianBlur(cv2.resize(w*255,None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC),(0,0),4);cs,_=cv2.findContours((big>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);F=[]
    for c in cs:
        if cv2.contourArea(c)<36*14:continue
        q=cv2.approxPolyDP(c,5.,True)[:,0]/6.
        if len(q)>=3:F.append(q)
    R=[('#fbfaf6',[(0,0),(117,0),(117,118),(0,118)]),('#8f8f8f',[(117,0),(232,0),(232,118),(117,118)]),('#65501e',[(0,118),(117,118),(117,232),(0,232)]),('#f29200',[(117,118),(232,118),(117,232)]),('#fbd6a0',[(117,232),(175,175),(232,232)]),('#a5a5a5',[(117,232),(117,350),(0,350)]),('#d6d6d6',[(117,232),(232,232),(232,350),(117,350)]),('#fbfaf6',[(232,232),(348,350),(232,350)]),
       ('#17171a',[(232,0),(767,0),(348,350),(232,232),(175,175),(232,118)]),('#17171a',[(0,232),(117,232),(0,350)])]
    R=[(c,p,0) for c,p in R]+[('#fbfaf6',q,1) for q in F];s=2.3/767;V,N,C=[],[],[];wv=lambda x,y:.13*np.sin(x*3.1+y*.7)*min(1,x/.5)+.03*np.sin(x*7+1)
    dw=lambda x,y,e=.01:(wv(x+e,y)-wv(x-e,y))/(2*e)
    for c,p,k in R:
        p=A(p,float)
        t=tr.triangulate(dict(vertices=p,segments=A([[i,(i+1)%len(p)] for i in range(len(p))])),'pqa900' if not k else 'pa900');v=t['vertices']*s
        for q in t['triangles']:
            for sd in((1,-1) if k else(0,)):
                for i in q:x,y=v[i];n=A([-dw(x,y),0,1.]);n/=np.linalg.norm(n);V.append([x,-y,wv(x,y)+sd*.006]);N.append(n);C.append([int(c[j:j+2],16) for j in(1,3,5)]+[0])
    for i in range(6): # 竿
        a,b=[np.pi/3*(i+k) for k in(0,1)];p=lambda t,y:[-.03+.028*np.cos(t),y,.028*np.sin(t)];n=[np.cos((a+b)/2),0,np.sin((a+b)/2)]
        for t in((p(a,.16),p(b,.16),p(a,-3.05)),(p(b,.16),p(b,-3.05),p(a,-3.05))):
            for x in t:V.append(x);N.append(n);C.append([58,56,54,0])
    q=np.c_[np.round(A(V)*1e4),np.round(A(N)*127),A(C)].astype(int);u,ix=np.unique(q,axis=0,return_inverse=True);print('旗 狐の面',len(F),'点',len(u));return dict(s=1e4,v=b64(u[:,:3],'<i2'),n=b64(u[:,3:6],'i1'),k=b64(u[:,6:],'u1'),t=b64(ix.reshape(-1),'<u2'))
if __name__=='__main__':
    c=dict(g_coat=coat(),g_belt=belt(),g_board=boards(),g_collar=B.collar(.0700,1.452,1.535),g_mask=mask(),g_helm=helmet(),g_beret=beret(),g_cape=cape(),a_hair=hair_a(),a_streak=streak(),a_glass=glasses());c['g_case'],c['g_tip']=shells();c['g_gog'],c['g_lens']=goggles()
    c.update({'g_'+k:v for k,v in motif().items()});c.update({'gh_'+k:v for k,v in htri().items()});M.update(c);print('隊服')
    mesh_=dict(guard=guard('R'),guardL=guard('L'),gunso=guard('L','gunso'),agakei=guard('R','agakei'))
    flat();sh=H.shell();c=dict(p_shell=pack(sh,skin(sh[0],K.W,.024)),p_band=H.band(),p_lin=H.lining(),p_koso=H.kosode(),p_eri=H.eri(.0110,-.056,.060,.0120,1.18,1.452,0),p_han=H.eri(.0050,-.020,.043,.0090,1.33,1.452,0),p_obi=H.obi(),p_hair=hair_p(),p_mark=marks(),p_gold=circuit());c['p_ear'],c['p_earin']=ears();M.update(c);mesh_['pajen']=pajen()
    v,n,t=bars();pr=dict(rifle=rifle(),hata=flag(DIR+'hata.png'),ita=dict(s=2e4,v=b64(v*2e4,'<i2'),n=b64(n*127,'i1'),c=b64(np.full(4,6),'u1'),t=b64(t.reshape(-1),'<u2')))
    open(DIR+'../model2.js','w').write('// 教導親衛隊の3Dモデル（guard.py で組み立て）。組み手で選んだときだけ読み込む\nwindow.MODEL2='+json.dumps(dict(mesh=mesh_,props=pr,knives=dict(gunto=gunto())),ensure_ascii=False,separators=(',',':'))+';\n');print(os.path.getsize(DIR+'../model2.js')/1e6,'MB')
