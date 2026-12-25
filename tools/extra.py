"""エクストラキャラの部品：ガナリの髪・傷・賽子"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,body as B
from body import A,ell,cap,smin,smax,mesh,pack,rigid,headsdf
def slick(h=.0065):
    H=headsdf()
    def F(p):
        x,y,z=p[...,0],p[...,1],p[...,2];th=np.interp(x,[-.10,-.02,.05,.10],[.014,.020,.027,.020])*np.clip((y-1.57)/.11,.22,1)
        d=np.minimum(H(p),9)-th
        g=np.abs(np.sin(z*118+x*9))                                          # 前から後ろへ流れる毛束
        d=d-.0075*(1-g**.7)*np.clip((y-1.63)/.06,.15,1)+.003
        ln=np.interp(x,[-.10,-.055,-.02,.02,.05,.075,.10],[1.545,1.555,1.600,1.655,1.705,1.732,1.745]);d=smax(d,(ln-y)*.85,.007)
        for zz in(-.046,-.024,.0,.024,.046): d=smin(d,cap(p,A([-.088,1.60,zz]),A([-.118+abs(zz)*.5,1.530+abs(zz)*.35,zz*1.15]),.013,.004),.012) # 襟足
        return d
    m=mesh(F,(-.17,1.49,-.13),(.15,1.82,.13),h);return pack(m,rigid(m[0],'head'))
def lock(h=.0036):
    P=[(.030,1.766,.010),(.076,1.763,.018),(.101,1.742,.024),(.110,1.712,.022),(.103,1.682,.012)]
    def F(p):
        d=9.
        for i,(a,b) in enumerate(zip(P[:-1],P[1:])): d=smin(d,cap(p,A(a),A(b),.0125-.0025*i,.0100-.0025*i),.006) if i else cap(p,A(a),A(b),.013,.012)
        return d
    m=mesh(F,(.02,1.64,-.03),(.15,1.80,.05),h);return pack(m,rigid(m[0],'head'))
def scar():
    """右目を縦に通る金色の傷"""
    H=headsdf();ys=np.linspace(1.694,1.592,13);z=.0315;X=[]
    for y in ys:
        t=np.linspace(.16,.0,400);d=H(np.stack([t,np.full(400,y),np.full(400,z)],-1).astype(np.float32));X.append(t[np.argmax(d<0)]+.0020)
    X=np.convolve(np.r_[X[0],X,X[-1]],[.25,.5,.25],'valid');X=np.maximum(X,.0)
    v=[];t=[]
    for i,(x,y) in enumerate(zip(X,ys)):
        w=.0026*np.sin(np.pi*(i+.5)/len(ys))**.6;v+=[[x,y,z-w],[x+.0006,y,z],[x,y,z+w]]
    for i in range(len(ys)-1):
        for k in(0,1):a=i*3+k;t+=[[a,a+1,a+3],[a+1,a+4,a+3]]
    v=A(v,np.float32);n=np.tile(A([1,.1,.2],np.float32),(len(v),1))
    return pack((v,n,A(t,np.int32)),rigid(v,'head'))
def die():
    """面取りした賽子。1 の面が上"""
    T=[];iv,ink,red=(236,226,202),(38,36,32),(178,40,30);c=.5;b=.40
    fs={1:((0,1,0),(1,0,0)),6:((0,-1,0),(1,0,0)),2:((0,0,1),(1,0,0)),5:((0,0,-1),(1,0,0)),3:((1,0,0),(0,0,1)),4:((-1,0,0),(0,0,1))}
    PP={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    for f,(n,u) in fs.items():
        n,u=A(n,float),A(u,float);w=np.cross(n,u);q=[n*c+u*x*b+w*y*b for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];T+=[([q[0],q[1],q[2]],iv),([q[0],q[2],q[3]],iv)]
        r=.17 if f==1 else .085
        for x,y in PP[f]:
            o=n*(c+.004)+u*x*.235+w*y*.235;k=12
            for i in range(k):a0,a1=2*np.pi*i/k,2*np.pi*(i+1)/k;T.append(([o,o+(u*np.cos(a0)+w*np.sin(a0))*r,o+(u*np.cos(a1)+w*np.sin(a1))*r],red if f==1 else ink))
    for i in range(3): # 稜
        j,k=(i+1)%3,(i+2)%3
        for a in(-1,1):
            for d in(-1,1):
                def P(x,y,z):v=np.zeros(3);v[i],v[j],v[k]=x,y,z;return v
                q=[P(-b,a*c,d*b),P(b,a*c,d*b),P(b,a*b,d*c),P(-b,a*b,d*c)];T+=[([q[0],q[1],q[2]],iv),([q[0],q[2],q[3]],iv)]
    for x in(-1,1):
        for y in(-1,1):
            for z in(-1,1):T.append(([A([x*c,y*b,z*b]),A([x*b,y*c,z*b]),A([x*b,y*b,z*c])],iv))
    P=A([t[0] for t in T]);N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);N/=np.linalg.norm(N,axis=1,keepdims=True);N*=np.sign((N*P.mean(1)).sum(1))[:,None]
    return P.reshape(-1,3),np.repeat(N,3,0),np.repeat(A([[*t[1],0] for t in T]),3,0)
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));M['hair_slick'],M['lock'],M['scar']=slick(),lock(),scar();pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(M[k]['t']) for k in('hair_slick','lock','scar')})
