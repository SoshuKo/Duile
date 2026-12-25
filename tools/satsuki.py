"""エクストラキャラの部品：サツキ・スノサメ（桜色の矢絣の着物・臙脂の帯・白い前掛け）"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,koto as K,kakuya as H
from body import A,J,FA,ell,cap,box,smin,smax,mesh,pack,rigid,skin
W=K.W;T=K.T;join=H.join
def coat(p): return smin(T(p)-np.interp(p[...,1],[.95,1.05,1.18,1.3,1.45],[.026,.016,.012,.011,.009]),H.sleeves(p),.026)
def kimono(h=.0080):
    def F(p):
        y=p[...,1];d=coat(p);d=smax(d,.985-y,.006);d=smax(d,y-1.470,.008);d=K.neck(p,d);v=np.interp(y,[1.330,1.452],[-.006,.046]);return np.where(p[...,0]>0,smax(d,v-np.abs(p[...,2]+.004),.003),d)
    return mesh(F,(-.22,.96,-.68),(.22,1.50,.68),h)
def obi():
    F=lambda p:smax(np.maximum(T(p)-.026-.0020*np.cos(p[...,1]*150),-(T(p)-.008)),np.abs(p[...,1]-1.108)-.066,.006)
    m=mesh(F,(-.20,1.0,-.2),(.20,1.20,.2),.0066);return pack(m,skin(m[0],W,.03))
def band():
    """前掛けの紐と、前の結び"""
    F=lambda p:smax(np.maximum(T(p)-.036-.0018*np.cos(p[...,1]*300),-(T(p)-.018)),np.abs(p[...,1]-1.026)-.019,.004);m=mesh(F,(-.21,.99,-.21),(.21,1.06,.21),.0060);R=[pack(m,skin(m[0],W,.03))]
    c=K.surf((0,1.026,-.045),(1,0,-.35),.040);n=A([1,.05,-.35]);n/=np.linalg.norm(n);u=np.cross(n,A([0,1.,0]));u/=np.linalg.norm(u);v=np.cross(u,n)
    def G(p):
        q=p-c;x,y,z=q@u,q@v,q@n;d=np.full(x.shape,9.,np.float32)
        for an,s,w in((.12,.062,.040),(np.pi-.12,.062,.040),(-1.15,.085,.030),(np.pi+1.2,.075,.030)):
            a=x*np.cos(an)+y*np.sin(an);b=-x*np.sin(an)+y*np.cos(an);d=np.minimum(d,smax(np.maximum(np.maximum(a-s,-a),np.abs(b)-np.interp(a/s,[0,.2,.65,1],[.12,.18,.48,.46])*w),np.abs(z-.012*np.sin(np.clip(a/s,0,1)*np.pi))-.0050,.003)*.85)
        return smin(d,np.linalg.norm(q-n*.005,axis=-1)-.012,.004)
    m=mesh(G,c-.10,c+.10,.0048);R.append(pack(m,rigid(m[0],'pelvis')));return join(R)
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));H.coat=coat
    H.skin=lambda v,w,s:skin(v,w,s);a,b=H.yagasuri(kimono(),2600,.050,.170);N=dict(t_ya=a,t_ji=b,t_eri=H.eri(.0135,-.056,.060,.0125,1.17,1.452,0),t_han=H.eri(.0075,-.020,.043,.0095,1.33,1.452,0),t_obi=obi(),t_band=band())
    M.update(N);pickle.dump(M,open(DIR+'mesh.pkl','wb'));print({k:len(v['t']) for k,v in N.items()})
