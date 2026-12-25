"""12本のナイフを部品から組み立てる。
絵は寸法と色の手本。面はすべて平らな面取り（既存のモブナイフと同じ作り）で、絵は貼らない。
座標は手本の絵の画素。x=柄尻→切っ先、y=峰→刃、z=厚み。最後に手の座標（m）へ直す。"""
import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,json,base64,pickle,triangle as tr
from shapely.geometry import Polygon,Point,LineString,MultiPoint,box
from shapely.ops import voronoi_diagram,unary_union
A=np.array
def rgb(h): return tuple(int(h[i:i+2],16) for i in(1,3,5))
def mixc(a,b,t): p,q=rgb(a),rgb(b);return'#%02x%02x%02x'%tuple(int(round(x+(y-x)*t)) for x,y in zip(p,q))
def polys(g):
    if g.is_empty: return[]
    return[g] if g.geom_type=='Polygon' else[p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
def tri2(P):
    """多角形（穴あり）を三角形に分ける"""
    V,S,H=[],[],[]
    for r in[P.exterior,*P.interiors]:
        c=list(r.coords)[:-1];q=[]
        for p in c:
            if not q or abs(p[0]-q[-1][0])+abs(p[1]-q[-1][1])>1e-4:q.append(p)
        o=len(V);V+=q;S+=[[o+i,o+(i+1)%len(q)] for i in range(len(q))]
    H=[list(Polygon(r).representative_point().coords[0]) for r in P.interiors]
    d=dict(vertices=A(V,float),segments=A(S))
    if H:d['holes']=A(H,float)
    t=tr.triangulate(d,'p');return t['vertices'],t['triangles']
class K:
    def __init__(s,cy,squeeze=.82): s.T=[];s.cy=cy;s.sq=squeeze
    def add(s,p,col,metal): s.T.append((A(p,float),rgb(col),metal))
    def both(s,p,col,metal): p=A(p,float);s.add(p,col,metal);s.add(p*[1,1,-1],col,metal)
    def n(s,y,on): return s.cy+(y-s.cy)*s.sq if on else y
    # 面の集まり。outline と segs で切り抜き、縁に側面を立てる
    def facets(s,F,outline=None,holes=[],segs=None,metal=1,wall=None,shards=None):
        tris=[]
        for pts,col in F:
            z={(round(p[0],3),round(p[1],3)):p[2] for p in pts};P=Polygon([p[:2] for p in pts])
            assert P.is_valid,(col,pts)
            v,t=tri2(P)
            for q in t: tris.append((A([[*v[i],z[(round(v[i][0],3),round(v[i][1],3))]] for i in q]),col))
        U=outline if outline is not None else unary_union([Polygon(t[:,:2]).buffer(.01) for t,_ in tris])
        for h in holes: U=U.difference(h)
        L=[(t,col,Polygon(t[:,:2]),np.linalg.solve(np.c_[t[:,:2],np.ones(3)],t[:,2])) for t,col in tris if abs((t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[1,1]-t[0,1])*(t[2,0]-t[0,0]))>1e-6]
        def zat(x,y):
            b=min(L,key=lambda l:l[2].distance(Point(x,y)));return b[3]@A([x,y,1])
        for g in([U] if segs is None else[U.intersection(q) for q in segs]):
            for R in polys(g):
                for t,col,P,e in L:
                    for q in polys(P.intersection(R)):
                        if q.area<.4: continue
                        for w,c2 in([(q,col)] if shards is None else[(k,shards(col)) for c in shards.cells for k in polys(q.intersection(c)) if k.area>.4]):
                            v,tt=tri2(w)
                            for a in tt: s.both([[*v[i],max(e@A([*v[i],1]),.6)] for i in a],c2,metal)
                for r in[R.exterior,*R.interiors]:
                    c=list(r.coords)
                    for a,b in zip(c[:-1],c[1:]):
                        ln=LineString([a,b]);ds={0.,ln.length}
                        if ln.length<.05: continue
                        for *_,P,e in L:
                            x=ln.intersection(P.exterior)
                            for q in getattr(x,'geoms',[x]):
                                if q.geom_type=='Point':ds.add(ln.project(q))
                        ds=sorted(ds);pp=[ln.interpolate(d) for d in ds]
                        for p,q in zip(pp[:-1],pp[1:]):
                            if p.distance(q)<.05: continue
                            m=ln.interpolate((ln.project(p)+ln.project(q))/2);ec=min(L,key=lambda l:l[2].distance(m));z0,z1=[max(ec[3]@A([k.x,k.y,1]),.6) for k in(p,q)]
                            w=wall or ec[1];s.add([[p.x,p.y,z0],[q.x,q.y,z1],[p.x,p.y,-z0]],w,metal);s.add([[q.x,q.y,z1],[q.x,q.y,-z1],[p.x,p.y,-z0]],w,metal)
    # 面取りした板
    def plate(s,pts,h,ch,col,holes=[],metal=1,nar=False,drop=None):
        P=Polygon([(x,s.n(y,nar)) for x,y in pts])
        if not P.is_valid:P=P.buffer(0)
        for q in holes:P=P.difference(Polygon([(x,s.n(y,nar)) for x,y in q]))
        P=max(polys(P),key=lambda p:p.area);I=P.buffer(-ch,join_style=2,mitre_limit=3);lo=h-(ch*.8 if drop is None else drop)
        for q in polys(I):
            v,t=tri2(q)
            for a in t:s.both([[*v[i],h] for i in a],col,metal)
        for q in polys(P.difference(I)):
            v,t=tri2(q);z=[lo if P.boundary.distance(Point(p))<ch*.3 else h for p in v]
            for a in t:s.both([[*v[i],z[i]] for i in a],col,metal)
        for r in[P.exterior,*P.interiors]:
            c=list(r.coords)
            for a,b in zip(c[:-1],c[1:]):s.add([[*a,lo],[*b,lo],[*a,-lo]],col,metal);s.add([[*b,lo],[*b,-lo],[*a,-lo]],col,metal)
    # 柄：断面をつなぐ
    def loft(s,st,col,n=14,metal=0,e=.86,nar=True,tilt=0,caps=True):
        st=[(x,s.n(a,nar),s.n(b,nar),t) for x,a,b,t in st];R=[]
        for x,a,b,t in st:
            q=[]
            for k in range(n):
                th=2*np.pi*(k+.5)/n;c,sn=np.cos(th),np.sin(th);q.append([x+tilt*c,(a+b)/2+(b-a)/2*np.sign(c)*abs(c)**e,t*np.sign(sn)*abs(sn)**e])
            R.append(A(q))
        for i in range(len(R)-1):
            for k in range(n):
                l=(k+1)%n;c=col(i,k) if callable(col) else col;s.add([R[i][k],R[i+1][k],R[i][l]],c,metal);s.add([R[i][l],R[i+1][k],R[i+1][l]],c,metal)
        if caps:
            for r,i in((R[0],0),(R[-1],len(R)-2)):
                m=r.mean(0);c=col(i,0) if callable(col) else col
                for k in range(n):s.add([m,r[k],r[(k+1)%n]],c,metal)
        s.st=st
    def surf(s,x,a,lift=0,e=.86):
        st=s.st;i=max(0,min(len(st)-2,int(np.searchsorted([q[0] for q in st],x))-1));p,q=A(st[i]),A(st[i+1]);u=np.clip((x-p[0])/(q[0]-p[0]+1e-9),0,1);_,t,b,h=p+(q-p)*u;c,sn=np.cos(a),np.sin(a)
        return[x,(t+b)/2-((b-t)/2+lift)*np.sign(c)*abs(c)**e,(h+lift)*np.sign(sn)*abs(sn)**e]
    def strap(s,x0,x1,w,col,lift=3.2,k=9,metal=0):
        """柄に巻いた帯。峰側 x0 から刃側 x1 へ"""
        P=[]
        for a in np.linspace(.0,np.pi,k):
            u=a/np.pi;x=x0+(x1-x0)*u;P.append([s.surf(x-w,a,lift),s.surf(x+w,a,lift),s.surf(x-w,a,-1),s.surf(x+w,a,-1)])
        for p,q in zip(P[:-1],P[1:]):
            for i,j in((0,1),(2,0),(1,3)):s.both([p[i],p[j],q[i]],col,metal);s.both([p[j],q[j],q[i]],col,metal)
    # 管（配線）。留め具は同じ道の短い太い管
    def path(s,pts,nar=True,step=4):
        p=A([[x,s.n(y,nar and x<505),z] for x,y,z in pts],float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
        for i in range(1,len(p)-2):
            for t in np.linspace(0,1,step,endpoint=False):a,b,c,d=p[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        return A(o+[p[-2]])
    def tube(s,P,r,col,n=6,metal=0,sq=False):
        R=[]
        for i,p in enumerate(P):
            d=P[min(i+1,len(P)-1)]-P[max(i-1,0)];d/=np.linalg.norm(d)+1e-9;x=np.cross(d,[0,0,1.]);x/=np.linalg.norm(x)+1e-9;y=np.cross(x,d);R.append(A([p+(x*np.cos(a)+y*np.sin(a))*r*(1.2 if sq else 1) for a in np.arange(n)/n*2*np.pi+(np.pi/4 if sq else 0)]))
        for a,b in zip(R[:-1],R[1:]):
            for k in range(n):l=(k+1)%n;s.both([a[k],b[k],a[l]],col,metal);s.both([a[l],b[k],b[l]],col,metal)
        for r_ in(R[0],R[-1]):
            for k in range(1,n-1):s.both([r_[0],r_[k],r_[k+1]],col,metal)
    def clamp(s,P,u,r,L,col):
        i=int(u*(len(P)-1));d=P[min(i+1,len(P)-1)]-P[max(i-1,0)];d/=np.linalg.norm(d);s.tube(A([P[i]-d*L,P[i]+d*L]),r,col,4,1,True)
    def disc(s,x,y,z,r,col,h=2,n=10,metal=1,nar=False):
        y=s.n(y,nar);c=[[x+r*np.cos(a),y+r*np.sin(a)] for a in np.arange(n)/n*2*np.pi]
        for k in range(n):
            a,b=c[k],c[(k+1)%n];s.both([[x,y,z+h],[*a,z+h],[*b,z+h]],col,metal);s.both([[*a,z+h],[*b,z+h],[*a,z-3]],col,metal);s.both([[*b,z+h],[*b,z-3],[*a,z-3]],col,metal)
    def screw(s,x,y,z,col,dark,r=5,nar=False):
        s.disc(x,y,z,r,dark,1,6,1,nar);s.disc(x,y,z,r*.62,col,2,5,1,nar)
def shard(seed,cols,bx,n=34):
    g=np.random.default_rng(seed);x0,y0,x1,y1=bx;P=MultiPoint(np.c_[g.uniform(x0,x1,n),g.uniform(y0,y1,n)]);f=lambda c:f.c
    cells=[c for c in voronoi_diagram(P,envelope=box(*bx)).geoms];k=[0]
    class S:
        def __init__(s):s.cells=cells;s.i=0;s.pick=g.integers(0,len(cols),len(cells))
        def __call__(s,col): s.i+=1;return cols[s.pick[(s.i-1)%len(cells)]]
    return S()
circle=lambda x,y,r,n=14:[(x+r*np.cos(a),y+r*np.sin(a)) for a in np.arange(n)/n*2*np.pi]
D_='#1b1c1d'
# ---------- 斜めの切れ込みが入る刃 ----------
def slit_blade(k,c,B=0):
    """c: up 平, low 刃の斜面, edge 刃先, tip 切っ先の峰側, core 芯。B=1 は装甲型（Takt04/05）"""
    if not B: X0,T,YR,YM,YB,A_,B_,C,D,E,Kp,Km,M1,sx,step=541,(1315,356),383,441,452,(1000,311),(1065,311),(1180,361),(1155,377),(1040,383),(1187,441),(1178,431),(1082,441),0,85.7;Y0=311
    else: X0,T,YR,YM,YB,A_,B_,C,D,E,Kp,Km,M1,sx,step=550,(1346,357),390,447,461,(1028,313),(1098,312),(1215,364),(1194,383),(1080,390),(1225,452),(1219,440),(1114,447),12,91.5;Y0=313
    rx=660 if not B else 690;v=lambda p,z:(p[0],p[1],z)
    F=[([(X0,Y0,10),v(A_,10),v(E,15),(rx,YR,15),(X0,YR,15)],c['up']),
       ([(X0,YR,15),(rx,YR,15),(rx-32,YM,12),(rx-36,YB+3,12),(X0,YB+3,12)],c['up']),
       ([(rx,YR,15),v(E,15),v(M1,5.5),(rx-32,YM,5.5)],c['low']),
       ([(rx-32,YM,5.5),v(M1,5.5),(M1[0]+1,YB+3,1),(rx-36,YB+3,1)],c['edge']),
       ([v(A_,10),v(B_,3.5),v(T,1),v(C,15)],c['tip']),([v(A_,10),v(C,15),v(D,15),v(E,15)],c['up']),
       ([v(E,15),v(D,15),v(Km,5.5),v(M1,5.5)],c['low']),([v(C,15),v(T,1),v(Km,5.5),v(D,15)],c['tipl']),
       ([v(M1,5.5),v(Km,5.5),v(Kp,1),(M1[0]+1,YB+3,1)],c['edge']),([v(Km,5.5),v(T,1),v(Kp,1)],c['edge'])]
    O=Polygon([(X0,Y0),A_,B_,T,Kp,(M1[0],YB-1),(rx-36,YB),(X0,YB)]) if not B else Polygon([(X0,Y0),A_,B_,T,Kp,(M1[0]+2,YB-1),(rx-36,YB+3),(X0,YB+3)])
    O=O.difference(Polygon(circle(643 if not B else 660,YB+(1 if not B else 8),20 if not B else 27)))
    S=[]
    for i in range(4):
        o=step*i+sx;w=9 if B else 0
        S.append(Polygon([(x+o,y+(YB-452)*(y-311)/141+(Y0-311)) for x,y in[(706,308),(737,308),(740,334),(764,371),(787,405),(829,456),(811,456),(778,401),(757,372),(729,335),(719,331)]]))
    cut=O
    for q in S:cut=cut.difference(q)
    k.facets(F,cut,wall=c['core'] if B else mixc(c['up'],c['core'],.5),shards=c.get('sh'))
    k.facets([([(X0,Y0+8,6.5),(E[0]+25,Y0+8,6.5),(E[0]+60,YB-9,3),(X0,YB-9,3)],c['core'])]) if B else k.facets([([(700,Y0+20,6.5),(1010,Y0+20,6.5),(1068,YB-9,3),(790,YB-9,3)],c['core'])])
def mech(k,c,o=0):
    """刃の付け根の機構"""
    m,d,l=c;f=lambda P,ox=0:[(x+o+ox,y+(2 if o else 0)) for x,y in P]
    k.plate(f([(541,297),(645,297),(655,286),(691,286),(705,302),(695,313),(541,313)]),21,3,m)
    k.plate(f([(541,313),(694,313),(694,340),(684,357),(574,357),(570,392),(557,392),(556,345),(541,341)]),19,2.5,mixc(m,d,.35))
    k.plate(f([(562,311),(680,311),(690,317),(694,326),(690,337),(680,343),(562,343)]),24,3,m)
    k.plate(f([(566,316),(600,320),(600,335),(566,339)]),25.5,1.5,mixc(m,d,.3))
    for i in range(6):k.plate(f([(606+i*6.3,314),(609.6+i*6.3,314),(609.6+i*6.3,341),(606+i*6.3,341)]),27,1,l)
    k.disc(676+o,327+(2 if o else 0),24,8.5,d,1.5,12);k.disc(676+o,327+(2 if o else 0),24,5,l,2.5,10)
    for i in range(3):k.plate(f([(559,372+i*6),(568,372+i*6),(568,374.6+i*6),(559,374.6+i*6)]),20.5,.6,d)
    k.plate(f([(585,346),(676,346),(676,350),(585,350)]),20.6,1,d)
def ring(k,col): k.plate([(40,346),(64,330),(76,330),(76,436),(64,436),(40,418)],6,2.5,col,[[(51,352),(66,343),(66,423),(51,412)]],nar=True)
def guardA(k,col,boss):
    k.plate([(511,234),(530,234),(541,266),(541,490),(530,521),(511,521),(517,478),(511,456),(497,440),(497,317),(511,300),(518,280)],17,5,col)
    if boss:k.plate([(446,356),(504,334),(541,330),(541,428),(504,422),(446,398)],36,7,boss,nar=False);k.plate([(466,364),(500,350),(500,404),(466,390)],37.5,2,mixc(boss,'#ffffff',.10))
def takt_grip(k,g,gd,tape,pom,boss,line):
    slot=lambda x:248<x<263 or 297<x<311
    X=[(98,304,464,32),(110,317,449,33),(144,322,437,33),(144.5,327,432,31),(155,327,432,31),(155.5,320,440,34),(185,314,444,36),(220,309,449,37),(248,305.5,452,38),(249,305,452,38),(262,304.5,453,38),(263,304,453,38),(297,303,454,38),(298,303,454,38),(310,303,454,38),(311,303,454,38),(340,304,453,38),(375,307,451,37),(419,313,445,34),(419.5,320,438,31),(431,320,438,31),(431.5,315,443,33),(465,318,440,31),(495,306,452,27),(512,284,472,20),(520,268,488,15)]
    n=16
    def col(i,q):
        x=(X[i][0]+X[i+1][0])/2
        if 145<x<155.2 or 420<x<431:return gd
        a=abs(np.cos(2*np.pi*(q+.5)/n+np.pi/n*0))
        return gd if slot(x) and a>.45 else g
    k.loft([(66,322,448,22),(79,304,464,31),(98,304,464,32)],pom,16,1);k.loft(X,col,n)
    k.plate([(80,330),(100,330),(120,356),(120,404),(100,440),(80,440)],35.5,5,pom,nar=True)
    for a in((189,176,15),(204,234,17),(354,391,17),(391,354,18)):k.strap(*a,tape,lift=2.6 if a in((189,176,15),(354,391,17)) else 4)
    k.tube(k.path([(233,379,39),(290,379,40),(318,380,39.5),(332,396,38.5),(345,414,36)],step=3),3,line,6)
def takt(name,L,trail,blade,grip,mc=None,rg='#b07f1e'):
    k=K(381);slit_blade(k,blade);takt_grip(k,*grip);guardA(k,grip[3],grip[4]);ring(k,rg)
    if mc:mech(k,mc)
    return k
# ---------- 装甲と配線（Takt04/05） ----------
def armor(P,E,fr,frd,c1,c2,cl,mc,rib):
    k=K(385);slit_blade(k,dict(up=P,low=mixc(P,'#000000',.07),edge=E,tip=mixc(P,'#ffffff',.25),tipl=mixc(P,'#000000',.12),core=frd),1)
    for i in range(4):k.screw(815+91.5*i,400,14.5,mixc(P,'#808080',.35),D_,5);
    k.screw(1206,386,14,mixc(P,'#808080',.35),D_,5)
    # 根元の装甲
    k.plate([(550,315),(716,315),(744,344),(741,372),(704,401),(650,416),(630,440),(550,452)],17,3,fr)
    k.plate([(668,402),(722,400),(738,391),(784,391),(812,432),(816,446),(694,446),(676,437),(648,437),(654,418)],18,3,P)
    for x,y in((668,424),(803,440)):k.screw(x,y,18,mixc(P,'#808080',.35),D_,4.5)
    for i in range(3):k.plate([(720+i*11,430),(724+i*11,430),(735+i*11,409),(731+i*11,409)],19,.6,D_)
    mech(k,mc,10);k.screw(712,363,17,mc[0],D_,5)
    # 柄：段の付いた黒い芯
    X=[];n=14
    for i,x in enumerate(range(100,500,25)):
        u=(x-100)/400;h=75-8*abs(u*2-1)**2+(4 if i%2 else 0);t=30+(3 if i%2 else 0)-6*max(0,u-.75)*4;X+=[(x,387-h,387+h,t),(x+21,387-h,387+h,t)]
    k.loft(X,lambda i,q:rib[0] if (i//2)%2 else rib[1],n)
    k.plate([(60,322),(73,308),(86,308),(86,470),(73,462),(60,442)],27,4,frd,nar=True)
    k.plate([(76,307),(108,307),(110,335),(138,362),(138,404),(112,428),(112,458),(106,472),(84,472),(76,462)],36,5,P,nar=True)
    for y in(337,438):k.screw(91,y,36,mixc(P,'#808080',.35),D_,5,True)
    for i in range(4):k.plate([(97+i*8,421-i*6),(101+i*8,418-i*6),(103+i*8,407-i*6),(99+i*8,410-i*6)],37,.5,D_,nar=True)
    k.plate([(264,305),(340,305),(354,320),(340,333),(303,334),(282,356),(240,356)],37.5,4,P,nar=True);k.screw(260,341,37.5,mixc(P,'#808080',.35),D_,5,True)
    ring(k,cl)
    # 鍔
    k.plate([(502,220),(525,220),(551,262),(551,500),(529,548),(503,548),(509,500),(497,474),(470,456),(455,440),(455,350),(478,334),(500,310),(507,285),(509,250)],25,5,frd)
    k.plate([(509,227),(522,227),(544,266),(544,356),(523,361),(509,374),(509,424),(522,437),(544,448),(544,497),(524,540),(510,540),(516,502),(505,470),(482,430),(455,416),(455,361),(472,350),(505,335),(515,300),(518,262)],30,4,P)
    for x,y in((533,285),(533,317),(472,407),(529,492)):k.screw(x,y,30,mixc(P,'#808080',.35),D_,5.5)
    # 配線
    M=k.path([(114,330,24),(124,312,32),(148,312,36),(172,340,40),(208,380,42),(246,425,42),(300,449,40),(370,459,37),(430,453,35),(500,440,26)]);k.tube(M,10.5,c1,9)
    k.clamp(M,.29,14,8,cl);k.clamp(M,.53,15,13,cl);k.clamp(M,.80,14,9,cl)
    a=k.path([(136,388,32),(180,404,40),(215,432,41),(250,462,31),(285,478,18),(306,466,14)]);k.tube(a,4.6,c2);k.clamp(a,.24,8,8,cl)
    b=k.path([(262,424,40),(300,413,43),(335,398,43),(362,370,43),(400,361,41),(458,378,30)]);k.tube(b,4.6,c2);b2=b+[2,9,-3];k.tube(b2,3.8,c1);k.clamp(b,.2,8.5,7,cl)
    k.tube(k.path([(172,322,30),(200,304,22),(226,299,16),(252,310,14)]),4.6,c2)
    d=k.path([(310,308,22),(335,299,24),(372,322,38),(414,345,38),(464,352,30)]);k.tube(d,4.6,c2);e=k.path([(365,304,24),(400,314,36),(450,333,36),(490,331,30),(512,316,24)]);k.tube(e,4.6,c2);k.clamp(d,.72,8.5,7,cl);k.clamp(e,.34,8,7,cl)
    k.tube(k.path([(404,448,38),(424,418,40),(456,403,31)]),4.8,c2)
    for x,y in((529,384),(529,421),(612,381),(736,352)):k.disc(x,y,16,9,mc[0],3,10);k.disc(x,y,16,5.5,D_,4,8)
    k.tube(k.path([(530,385,19),(560,404,24),(588,403,24),(612,382,19)]),5.2,c2);w=k.path([(530,422,19),(570,436,24),(602,430,25),(632,398,25),(660,381,24),(705,380,23),(728,368,21),(736,352,18)]);k.tube(w,5.4,c2);k.clamp(w,.27,9,7,cl);k.clamp(w,.45,9,7,cl)
    k.tube(k.path([(550,281,6),(580,283,8),(602,298,8)]),4.4,c2)
    return k
# ---------- 両刃の短剣 ----------
def dagger(k,cy,sh,r0,tip,hw,up,low,neck=None,z=14.5):
    U=[(sh,hw),(900,hw),(1030,hw*.94),(1120,hw*.82),(1210,hw*.60),(1285,hw*.30),(tip,0)];e=lambda s:[(x,cy+s*h,1.0) for x,h in U];rd=[(r0,cy,z),(1000,cy,z),(1200,cy,z*.72),(tip,cy,1.0)]
    for s,c in((-1,up),(1,low)):
        E=e(s);R=rd;k.facets([([E[0],E[1],E[2],R[1],R[0]],c),([E[2],E[3],E[4],R[2],R[1]],c),([E[4],E[5],R[3],R[2]],c)])
def grid(k,st,c1,c2,n=22,m=26):
    """滑り止めの格子"""
    x=[q[0] for q in st];X=np.linspace(x[0],x[-1],m);S=[(a,*[float(np.interp(a,x,[q[j] for q in st])) for j in(1,2,3)]) for a in X];k.loft(S,lambda i,q:c1 if(i+q)%2 else c2,n)
def fox0():
    k=K(383);F,F2,F3,G,G2='#b59a68','#9d8052','#86693f','#3f4041','#333435'
    k.loft([(46,362,404,10),(53,345,421,20),(63,331,435,27),(78,337,429,28)],F,16,1);k.loft([(78,337,429,29),(97,336,430,30)],'#2a2b2c',16);grid(k,[(97,336,430,31),(180,327,439,35),(270,322,443,36),(360,326,439,34),(433,332,433,31)],G,G2);k.loft([(433,332,434,31),(452,333,433,30)],'#2a2b2c',16);k.loft([(452,333,433,30),(472,329,437,28)],F2,16,1)
    for s in(1,-1):
        f=lambda P:[(x,383+s*(y-383),z) for x,y,z in P]
        k.facets([(f([(470,383,30),(472,330,24),(482,265,13),(500,215,7),(518,186,3),(497,265,15),(493,320,24),(505,383,33)]),F),(f([(505,383,33),(493,320,24),(497,265,15),(518,186,3),(537,233,4),(514,264,8),(507,295,11),(512,325,15),(522,352,19),(536,383,24)]),F2)])
    k.facets([([(508,330,10),(537,338,12),(568,321,8),(593,383,16),(535,383,17),(508,383,17)],F2),([(508,436,10),(537,430,12),(568,445,8),(593,383,16),(535,383,17),(508,383,17)],F3)])
    dagger(k,383,568,592,1350,62,'#b9a172','#a5895c');return k
def crimson():
    k=K(383);R1,R2,R3='#bb2322','#a21c1d','#8b1518'
    k.loft([(54,364,404,10),(61,341,425,20),(70,335,434,28),(85,341,429,29)],R2,16,1)
    X=[];cx=[85,170,270,340,420,490];tp=[341,333,325,324,331,332];bt=[429,435,442,443,436,436]
    for i in range(16):
        for d in(1.5,5,21,24.5):x=85+i*25.3+d;j=0 if d in(1.5,24.5) else 1;X.append((x,np.interp(x,cx,tp)+(0 if j else 6),np.interp(x,cx,bt)-(0 if j else 6),(35 if j else 32)-3*abs(i-8)/8))
    k.loft(X,lambda i,q:'#5d2418' if i%4==3 or i%4==0 and 0 else('#8f3e29' if (i//4)%2 else '#84361f'),16,tilt=6)
    for s in(1,-1):
        f=lambda P:[(x,383+s*(y-383),z) for x,y,z in P]
        k.facets([(f([(489,383,28),(489,330,24),(497,290,13),(503,235,8),(505,193,6),(514,194,7),(507,250,10),(506,300,16),(515,345,24),(541,383,28)]),R1),(f([(541,383,28),(515,345,24),(506,300,16),(507,250,10),(514,194,7),(524,196,4),(518,240,5),(515,290,7),(521,330,11),(530,350,14)]),R3)])
    k.facets([([(520,335,10),(545,336,11),(570,321,8),(593,383,16),(520,383,17)],R2),([(520,431,10),(545,430,11),(570,445,8),(593,383,16),(520,383,17)],R3)])
    dagger(k,383,573,592,1339,60,'#c02423','#a81d1e');return k
def white():
    k=K(384,.92);g=np.random.default_rng(5);P=set(map(tuple,g.integers(0,[14,16],(44,2))));X=[(50,436,458,8),(57,400,462,20),(80,366,461,29),(120,346,455,34),(160,338,448,36),(200,331,441,36),(240,327,435,36),(285,325,430,35),(330,327,425,34),(380,331,421,33),(420,335,419,31),(455,338,420,30),(490,335,428,29),(526,322,440,26)]
    k.loft(X,lambda i,q:'#f6d8d4' if(i,q) in P else('#f5f1f0' if(i+q)%3 else '#efe9e8'),16,1)
    C=[]
    for x,a in((282,.62),(330,.70),(380,.85),(425,1.08),(465,1.45),(500,2.0),(522,2.5)):C.append(k.surf(x,a,1))
    k.tube(k.path(C,nar=False,step=3),2.4,'#cfc4c2',6)
    k.plate([(531,281),(544,281),(544,486),(534,486),(530,458),(524,442),(524,325),(530,312)],20,3,'#d9cbc9')
    k.plate([(543,318),(568,318),(587,384),(568,446),(543,446)],15.5,3,'#dcdddd')
    dagger(k,384,569,587,1340,60,'#fdfdfc','#ebecec',z=14);return k
def koto():
    k=K(278,.94);S1,S2='#d2d4d6','#c3c6c9';HO=[(514,12),(566,10),(618,9),(667,7),(716,5)];H=[Polygon(circle(x,278,r)) for x,r in HO]
    k.plate([(76,278),(82,245),(95,226),(116,226),(136,241),(136,316),(120,330),(95,332),(82,310)],9,3,'#dfe0e1',[[(91,280),(96,256),(107,241),(110,262),(110,298),(107,317),(97,305)]])
    X=[];C=('#17479a','#123b83')
    for i in range(22):
        x=134+i*12.1;t=np.interp(x,[134,260,400],[242,236,241]);b=np.interp(x,[134,260,400],[315,323,317]);X+=[(x+.8,t+3.5,b-3.5,24),(x+3.5,t,b,26.5),(x+9,t,b,26.5),(x+11.4,t+3.5,b-3.5,24)]
    k.loft(X,lambda i,q:'#0c2a60' if i%4==3 else C[(i//4)%2],16)
    for i in range(8):
        x=150+i*31
        for y0,y1 in((258,300),(300,258)):
            P=[]
            for u in np.linspace(0,1,5):y=y0+(y1-y0)*u;P.append([x+24*u,k.n(y,True),27.2-4*abs((y-278)/22)**2])
            k.tube(A(P),3.6,'#1d55b3' if y0<y1 else '#164591',5)
    edge=[(485,216),(620,219),(720,227),(820,243),(900,262),(963,278)];inn=[(467,238),(492,252),(620,254),(720,262),(832,278)]
    for s,c in((1,'#f7f8f9'),(-1,'#dfe2e5')):
        f=lambda P,z:[(x,278+s*(y-278),z) for x,y in P]
        k.facets([([*f([(467,238)],9),*f(edge[:3],1),*f([(720,262)],10),*f([(620,254)],10),*f([(492,252)],10)],c),([*f([(720,227)],1),*f(edge[3:5],1),*f([(963,278)],1),*f([(832,278)],10),*f([(720,262)],10)],c)])
        k.facets([([*f([(400,240),(406,230),(402,203),(411,203),(421,223),(440,239),(467,238),(492,252)],10),*f([(620,254),(720,262),(832,278)],10.5),*f([(400,278)],11.5)],S1 if s>0 else S2)],holes=H,wall='#8f9498')
    return k
def ganari():
    k=K(380,1);BZ,BZ2='#756d62','#5f5a55';b=lambda *p:list(p)
    slot=Polygon([(116,352),(372,356),(383,370),(380,383),(340,388),(305,403),(255,409),(210,402),(165,383),(116,376)])
    O=Polygon([(43,322),(52,313),(472,321),(482,335),(490,338),(500,334),(508,322),(700,308),(850,297),(960,292),(1050,294),(1130,303),(1200,320),(1250,347),(1300,385),(1334,416),(1255,434),(1150,454),(1060,464),(970,467),(880,460),(850,456),(790,437),(720,424),(640,420),(560,426),(500,434),(447,441),(420,428),(385,424),(355,426),(320,440),(265,448),(205,442),(160,424),(110,419),(75,425),(46,438)])
    # 握り：縁を落とした板。穴の縁も面取り
    H=O.intersection(box(0,0,424,900));k.plate(list(H.exterior.coords)[:-1],13,5,BZ,[list(slot.exterior.coords)[:-1]])
    for x0,x1 in((150,176),(214,226),(262,300),(330,342)):
        for q in polys(H.difference(slot).buffer(-6).intersection(Polygon([(x0,300),(x1,300),(x1+44,460),(x0+44,460)]))):k.plate(list(q.exterior.coords)[:-1],13.4,.5,BZ2 if x1-x0>20 else mixc(BZ,'#ffffff',.14))
    s1,s2,s3,s4='#3b3c3e','#66686a','#9b9da0','#55575a'
    k.facets([([(424,320,14),(474,321,14),(484,337,14),(490,367,14),(447,404,14),(447,441,14),(424,430,14)],s4),
      ([(484,337,14),(508,322,8),(700,308,8),(850,297,8),(937,293,8),(1010,329,14),(1125,357,14),(1000,342,14),(850,343,14),(700,352,14),(490,367,14)],s1),
      ([(490,367,14),(700,352,14),(850,343,14),(1000,342,14),(1125,357,14),(1200,385,14),(1255,416,14),(1243,434,14),(1100,444,14),(970,447,14),(910,436,14),(850,412,14),(790,400,14),(700,396,14),(620,402,14),(530,427,14),(447,441,14),(447,404,14)],s2),
      ([(937,293,8),(960,292,3),(1050,294,2),(1130,303,2),(1200,320,2),(1250,347,2),(1300,385,2),(1334,416,1),(1255,416,14),(1200,385,14),(1125,357,14),(1010,329,14)],BZ),
      ([(1255,416,14),(1334,416,1),(1255,436,1),(1243,434,14)],BZ2),
      ([(530,427,14),(620,402,14),(700,396,14),(790,400,14),(850,412,14),(910,436,14),(970,447,14),(1100,444,14),(1243,434,14),(1255,438,1),(1150,456,1),(1060,466,1),(970,469,1),(880,462,1),(850,458,1),(790,439,1),(720,426,1),(640,422,1),(560,428,3)],s3)],O.intersection(box(424,0,2000,900)))
    return k
def black():
    k=K(374);c1,c2,c3,c4='#2b2c2e','#222325','#54534f','#3c3d3f'
    k.loft([(44,331,420,17),(78,318,432,22)],c4,8,1);k.loft([(78,294,456,30),(115,294,456,30)],c1,16,1);X=[(115,297,452,30),(136,305,442,31),(158,312,434,31)];k.loft(X,c4,16,1)
    X=[];cx=[158,270,380,460];tp=[312,301,304,315];bt=[434,446,442,434]
    for i in range(8):
        for d,j in((1,0),(4,1),(34,1),(36.6,0)):x=158+i*37.7+d;X.append((x,np.interp(x,cx,tp)+(0 if j else 5),np.interp(x,cx,bt)-(0 if j else 5),(37 if j else 34)))
    k.loft(X,lambda i,q:'#131415' if i%4==3 else('#38393b' if (i//4)%2 else '#2e2f31'),16,tilt=-10);k.strap(300,322,17,'#424345',3.5)
    k.loft([(460,314,434,34),(480,306,442,33),(499,299,447,30)],c4,16,1)
    G=(552,373,36);V=[(530,221,5),(571,252,7),(571,493,7),(530,525,5),(499,448,28),(499,299,28)]
    k.facets([([V[0],V[1],G],c1),([V[1],V[2],G],c2),([V[2],V[3],G],c1),([V[3],V[4],G],c4),([V[4],V[5],G],'#454648'),([V[5],V[0],G],c4)])
    T=[(571,299),(597,299),(603,312),(611,316),(618,313),(624,300),(684,300),(695,314),(702,319),(707,314),(706,301),(721,301),(732,316),(741,319),(746,315),(745,301),(762,301),(772,315),(783,319),(787,314),(785,302),(800,302),(810,315),(820,319),(826,314),(825,301),(841,301),(850,314),(862,319),(867,314),(865,301),(890,299),(902,320),(912,328),(921,325),(920,312),(911,296),(947,293),(957,315),(970,325),(980,320),(981,305),(969,290),(1000,290),(1065,306),(1070,316),(1075,318),(1080,309),(1091,311),(1096,323),(1102,325),(1107,314),(1118,317),(1124,328),(1131,330),(1137,321),(1146,323),(1151,335),(1158,336),(1167,325),(1230,334),(1331,349)]
    B=[(1205,437),(1185,418),(1180,449),(1130,462),(1050,474),(950,481),(884,480),(882,460),(868,448),(855,446),(815,449),(808,436),(803,433),(790,440),(785,450),(773,449),(770,436),(762,434),(748,443),(742,452),(730,451),(726,439),(718,436),(705,446),(700,456),(690,455),(688,447),(678,461),(641,468),(625,446),(605,437),(571,440)]
    sw=[(1015,305,14.5),(1050,330,14.5),(1120,352,14.5),(1200,361,14.5)]
    k.facets([([(571,287,14.5),(1000,287,14.5),*sw,(1120,392,14.5),(1000,405,14.5),(905,410,14.5),(890,385,14.5),(860,380,14.5),(720,383,14.5),(640,398,14.5),(618,446,14.5),(571,446,14.5)],c1),
      ([(1000,287,14.5),(1070,302,5),(1167,321,3),(1331,348,1),*sw[::-1]],c3),
      ([(618,446,14.5),(640,398,14.5),(720,383,14.5),(860,380,14.5),(890,385,14.5),(905,410,14.5),(884,482,3),(866,452,5),(760,458,3),(641,470,1.5)],c2),
      ([(905,410,14.5),(1000,405,14.5),(1120,392,14.5),(1200,361,14.5),(1318,350,3),(1190,436,5),(1125,452,5),(1045,464,5),(950,470,5),(888,469,5)],c2),
      ([(888,469,5),(950,470,5),(1045,464,5),(1125,452,5),(1190,436,5),(1318,350,3),(1331,348,1),(1205,440,1),(1135,464,1),(1050,476,1),(950,483,1),(884,482,1)],'#6a6964')],Polygon(T+B),wall='#4b4b4a')
    k.plate([(676,340),(1002,340),(1010,347),(1002,355),(676,355),(668,347)],15.4,1,'#141516')
    return k
NV=dict(up='#3d3c61',low='#33325a',edge='#5c5a8c',tip='#4a4974',tipl='#383764',core='#1c1b30');MC=('#8f9296','#44474b','#a9acb0')
RED=dict(up='#c02c25',low='#b3231f',edge='#e8847a',tip='#cf4438',tipl='#b82a24',core='#5a100f')
def gun7l():
    """Cukiomos 7L。銃身が x、上が y。灰色の本体に黄緑の撃鉄・引き金・滑り止め・弾倉の底"""
    k=K(400,1);G1,G2,G3,G4,LM,LD,BK='#8b8c8e','#7d7e80','#66676a','#525356','#c9ef1a','#a3c512','#2e2f31'
    k.plate([(296,143),(533,143),(547,155),(646,155),(646,143),(886,143),(890,150),(890,229),(275,229)],31,7,G1)                                  # 遊底
    k.plate([(546,150),(646,150),(646,182),(632,197),(546,197)],32,1.5,G3)
    k.plate([(476,182),(546,182),(546,196),(484,196),(476,190)],32.5,1,'#6b625c');k.plate([(300,190),(886,190),(886,196),(298,196)],31.6,.5,G2)
    for i in range(8):x=292+i*16.2;k.plate([(x,228),(x+17,166),(x+27,166),(x+10,228)],33,1,LM,metal=0)
    k.plate([(888,161),(901,163),(901,205),(888,207)],17,4,G2);k.plate([(888,222),(895,224),(895,238),(888,240)],9,2,G3);k.disc(894,184,0,8,BK,6,12,0)
    H=[[(497,345),(502,322),(514,306),(530,297),(648,296),(666,304),(677,320),(680,340),(675,362),(664,377),(640,389),(600,394),(560,393),(525,384),(505,367)]]
    k.plate([(229,288),(242,252),(262,242),(275,229),(889,229),(889,289),(885,295),(870,295),(870,287),(850,287),(850,295),(724,295),(704,318),(690,358),(681,378),(650,397),(610,404),(570,406),(514,393),(484,398),(468,420),(440,510),(418,586),(420,600),(238,602),(233,592),(245,520),(270,430),(308,360),(312,345),(306,318),(290,297),(268,291)],27,5,G2,H)
    k.plate([(725,284),(733,262),(886,262),(886,284)],30,4,G1);k.plate([(312,238),(400,233),(404,280),(392,292),(330,272)],28.5,1.5,G3);k.plate([(317,249),(324,236),(336,246),(362,236),(392,238),(392,258),(330,265)],33,3,G4)
    k.plate([(290,571),(300,528),(340,432),(385,388),(440,371),(443,387),(385,572)],33,6,BK,metal=0);k.plate([(398,562),(444,426),(469,421),(426,566)],29.5,3,BK,metal=0);k.plate([(238,560),(248,505),(311,356),(323,366),(264,520),(253,562)],29.5,3,BK,metal=0)
    k.plate([(x*27+371,y*21+473) for x,y in[(np.cos(a),np.sin(a)) for a in np.arange(16)/16*2*np.pi]],39,9,LM,metal=0)
    k.plate([(255,625),(262,601),(420,598),(437,609),(439,620),(400,628)],31,4,LM,metal=0)
    k.plate([(518,296),(583,294),(573,325),(572,350),(580,374),(594,387),(580,389),(562,376),(555,350),(552,325),(530,312)],9,2.5,LM,metal=0)
    k.plate([(237,182),(243,167),(257,161),(272,166),(286,164),(280,200),(270,216),(264,203),(250,202),(240,195)],10,2.5,LM,[circle(257,182,10,10)],metal=0)
    for x,y,r in((631,247,15),(462,371,15),(568,257,6),(303,267,6)):k.disc(x,y,28,r,G4,3,12)
    k.plate([(303,146),(308,129),(330,129),(343,140),(343,146)],14,2,BK,metal=0);k.plate([(843,146),(848,129),(878,130),(883,146)],8,2,BK,metal=0)
    s=.000345;T=A([t[0] for t in k.T]);P=np.stack([(T[...,0]-362)*s,-(T[...,1]-446)*s,T[...,2]*s],-1);N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(N,axis=1);ok=l>1e-12;N=N[ok]/l[ok][:,None];C=A([[*t[1],255 if t[2] else 0] for t in k.T])[ok]
    r,nv=pack(P[ok].reshape(-1,3),np.repeat(N,3,0),np.repeat(C,3,0),'',None);print('gun 面',ok.sum(),'点',nv);return{q:r[q] for q in'vnkt'}
def t03():
    RED['sh']=shard(4,['#c22d25','#b1221d','#d2473b','#a51c19','#dd675a','#bd2a23'],(530,300,1330,470),46);return takt(0,0,0,RED,('#8f3335','#5a1a1c','#d01512','#5e2627','#5e2627','#7c0f0f'),MC,'#c08c14')
FX=dict(up='#b3925f',low='#99774a',edge='#cbb083',tip='#bf9f6c',tipl='#8f6e43',core='#5f492b')
def fox1():
    k=K(381);F,F2='#b3925f','#957449';slit_blade(k,FX);guardA(k,F2,None);ring(k,F2)
    k.loft([(66,322,440,22),(78,309,454,30),(96,309,454,31),(112,326,437,29),(121,329,434,29)],F2,16,1);k.loft([(121,327,436,31),(132,328,435,31)],F,16,1);grid(k,[(132,330,432,31),(200,320,440,35),(300,316,443,36),(400,322,438,35),(476,331,428,31)],'#47484a','#393a3b');k.loft([(476,325,434,32),(492,323,436,32)],F,16,1);k.loft([(492,322,437,31),(504,312,448,26),(514,288,470,18),(520,270,488,14)],F2,16,1);return k
# ---- ロント刀「桜月」。y=峰→刃
MU=[(520,411),(640,421),(760,428),(880,432),(1000,434),(1120,431),(1240,425),(1360,418),(1470,410),(1560,404)];ED=[(520,480),(640,485),(760,490),(880,492),(1000,491),(1120,488),(1240,480),(1360,469),(1470,457),(1560,446)]
def blade(k,up='#dba3ae',mid='#e6b6be',low='#f2d3d9',edge='#fbecef',ridge='#c98c9a',wave=False):
    sh=lambda i:MU[i][1]+(ED[i][1]-MU[i][1])*.60;hm=lambda i:MU[i][1]+(ED[i][1]-MU[i][1])*.80;n=len(MU)
    st=lambda a,b,za,zb,c:[(k.both([[MU[i][0],a(i),za],[MU[i+1][0],a(i+1),za],[MU[i][0],b(i),zb]],c,1),k.both([[MU[i][0],b(i),zb],[MU[i+1][0],a(i+1),za],[MU[i+1][0],b(i+1),zb]],c,1)) for i in range(n-1)]
    m=lambda i:MU[i][1];e=lambda i:ED[i][1];q=lambda i:m(i)+4
    st(m,q,3.4,5.2,ridge);st(q,sh,5.2,7.2,up);st(lambda i:sh(i),hm,7.2,4.2,mid);st(hm,e,4.2,.5,edge)
    for i in range(n-1):k.add([[*MU[i],3.4],[*MU[i+1],3.4],[*MU[i],-3.4]],ridge,1);k.add([[*MU[i+1],3.4],[*MU[i+1],-3.4],[*MU[i],-3.4]],ridge,1)
    T=(1646,394);a,b,c,d,f=(1560,404,3.4),(1560,408,5.2),(1560,sh(n-1),7.2),(1560,hm(n-1),4.2),(1560,446,.5);t=(*T,.5);g=(1608,425,.5);h=(1600,413,4.6) # 切っ先
    for p,c2 in(((a,(*T,.5),b),ridge),((b,t,h),up),((b,h,c),up),((c,h,d),low),((h,t,g),edge),((d,h,g),edge),((d,g,f),edge)):k.both(list(p),c2,1)
    k.add([[*a[:2],3.4],[*T,.5],[*a[:2],-3.4]],ridge,1)
    # 刃の中ほどに、霞んだ紫の山並み
    r=np.random.default_rng(12);x=575.;ys=lambda x:float(np.interp(x,[p[0] for p in MU],[sh(i) for i in range(n)]));yq=lambda x:float(np.interp(x,[p[0] for p in MU],[q(i) for i in range(n)]))
    def pt(x,h):y0,y1=ys(x),yq(x);u=np.clip(h/(y0-y1),0,1);return[x,y0-(y0-y1)*u-.6,7.2-2.0*u+.55]
    if wave: # 刃の中ほどを流れる波
        for ph,am,wd,c2,lf in((0,.30,4.2,'#8fc3e4',.5),(1.9,.24,2.4,'#cfe8f6',.8)):
            R=[]
            for i,x_ in enumerate(np.linspace(545,1500,74)):
                e=np.sin(np.pi*(x_-545)/955)**.5;h0=(ys(x_)-yq(x_));u=.40+am*e*np.sin((x_-545)/48+ph)*(1+.3*np.sin(x_/210));w_=wd*(.45+.55*abs(np.cos((x_-545)/48+ph)))*e+.5;a_,b_=pt(x_,h0*u-w_),pt(x_,h0*u+w_);a_[2]+=lf;b_[2]+=lf;R.append((a_,b_))
            for (a_,b_),(c_,d_) in zip(R[:-1],R[1:]):k.both([a_,c_,b_],c2,0);k.both([b_,c_,d_],c2,0)
        for i in range(26):
            x_=r.uniform(560,1480);h0=ys(x_)-yq(x_);p_=pt(x_,h0*r.uniform(.45,.92));z_=r.uniform(1.1,2.2);k.both([[p_[0]-z_,p_[1],p_[2]+.3],[p_[0],p_[1]-z_,p_[2]+.3],[p_[0]+z_,p_[1]+z_*.3,p_[2]+.3]],'#bfe2f5',0)
        return
    V=['#a98bb4','#8f73a3','#c4a9c9','#7f6696'];j=0
    while x<1430:
        w=r.uniform(24,46);amp=1-abs((x-1000)/470)**2.2;hh=r.uniform(11,26)*max(.25,amp);a_,b_,c_=pt(x,0),pt(x+w*r.uniform(.4,.6),hh),pt(x+w,0);m_=pt(x+w*.62,0)
        k.both([a_,b_,m_],V[j%4],0);k.both([m_,b_,c_],V[(j+1)%4],0);s_=[(p[0]+(b_[0]-p[0])*.62,p[1]+(b_[1]-p[1])*.62,p[2]+(b_[2]-p[2])*.62+.35) for p in(a_,m_)];k.both([s_[0],[*b_[:2],b_[2]+.35],s_[1]],'#eadcf0',0);x+=w*r.uniform(.62,.95);j+=1
def tsuka(k,core,wrap,fit,dk,x0=52,x1=452,hw=34):
    cy=k.cy;k.loft([(x0,cy-hw,cy+hw,21),(250,cy-hw+3,cy+hw-3,19),(x1,cy-hw,cy+hw,21)],core,14,0)
    for x in np.arange(x0+22,x1-26,25.5):k.strap(x,x+25.5,7.6,wrap,3.4,9);k.strap(x+25.5,x,7.6,wrap,4.6,9)
    k.loft([(26,cy-hw+6,cy+hw-6,16),(32,cy-hw-1,cy+hw+1,23),(66,cy-hw-3,cy+hw+3,25),(74,cy-hw-1,cy+hw+1,23)],fit,14,1);k.disc(56,cy,24,9,dk,3,6,1)
    k.loft([(x1-16,cy-hw-1,cy+hw+1,23),(x1+4,cy-hw-1,cy+hw+1,23)],fit,14,1)
def habaki(k,c):
    k.loft([(484,408,481,13),(518,410,481,11)],c,10,1,.6,nar=False)
def sakura():
    """いまの桜月。黒鉄の拵え"""
    k=K(444,.96);blade(k);tsuka(k,'#4d352c','#262120','#5c5750','#45413c');habaki(k,'#6a655e')
    I='#544f49'
    for s in(-1,1):k.loft([(458,444+s*(78 if s<0 else 78)-2,444+s*78+2,3),(464,444+s*82-3,444+s*82+3,4),(482,444+s*82-3,444+s*82+3,4)],I,6,1,1,nar=False)
    k.loft([(456,372,516,40),(462,366,522,48),(480,366,522,48),(486,372,516,40)],I,12,1,1.25,nar=False);k.loft([(487,392,496,30),(490,396,492,27)],'#6f6a62',12,1,1,nar=False)
    k.disc(471,444,47,11,'#b79be6',7,8,0);k.disc(471,444,46,15,'#3d3935',2,10,1);return k
def sakura2():
    """カクヤが持っていたころの桜月。銀の丸い鍔に月の欠片"""
    k=K(444,.96);blade(k);tsuka(k,'#cfc8bb','#1d1b1f','#a59f93','#7c766b');habaki(k,'#c9c2b4')
    k.loft([(458,372,516,64),(463,366,522,70),(479,366,522,70),(484,372,516,64)],'#a8a297',18,1,1,nar=False);k.loft([(485,384,504,54),(488,388,500,50)],'#77716a',18,1,1,nar=False);k.loft([(452,384,504,54),(456,388,500,50)],'#77716a',18,1,1,nar=False)
    k.disc(471,444,69,15,'#c3b1f2',9,8,0);k.disc(471,444,68,20,'#7d776f',2,12,1);return k
def choseki():
    """潮汐。青い刃に波、紺の柄、水の透かしの丸い鍔"""
    k=K(444,.96);blade(k,'#2f679f','#5fa3cb','#9fd0e2','#e2f4f6','#3f78ae',True);tsuka(k,'#2f7196','#1c2f5e','#6d6d70','#5a9cc4');habaki(k,'#77777a')
    k.loft([(456,372,516,60),(462,366,522,66),(479,366,522,66),(485,372,516,60)],'#6a6a6e',18,1,1,nar=False);k.loft([(486,386,502,50),(489,390,498,46)],'#4d4d52',18,1,1,nar=False)
    for y0,y1,z_ in((374,398,53),(396,420,60),(470,494,60),(490,512,53)):k.loft([(484,y0,y1,z_-20),(489.5,y0+4,y1-4,z_-24)],'#6fb4d8',8,1,1,nar=False)
    k.disc(470,444,65,12,'#b9a6ea',8,8,0);k.disc(470,444,64,17,'#48484d',2,12,1);return k
def saya_(k,col,mouth,end,band=None):
    """鞘。刀身と同じ反り"""
    S=[(x,(a+b)/2-(b-a)/2-7,(a+b)/2+(b-a)/2+7,17) for (x,a),(_,b) in zip(MU,ED)];S[0]=(496,*S[0][1:]);S+=[(1640,392,452,15),(1668,396,446,13),(1676,404,438,9)]
    k.loft(S,col,14,0,.8,nar=False);k.loft([(488,398,491,20),(494,396,493,22),(528,398,493,21)],mouth,14,1,.8,nar=False);k.loft([(1622,391,455,18),(1662,394,449,17),(1684,402,440,11)],end,14,1,.8,nar=False)
    if band:k.loft([(640,411,497,21),(664,413,499,21)],band,12,0,.8,nar=False);k.loft([(676,414,500,21),(684,415,500,21)],band,12,0,.8,nar=False)
    return k
SW=[('sakura','桜月',sakura,'#f7b9c9'),('sakura2','桜月（カクヤ）',sakura2,'#d9c3ff'),('choseki','潮汐',choseki,'#7cc4ec'),('saya3',None,lambda:saya_(K(444),'#1b1c22','#6d6d70','#6d6d70','#23365f'),None),('saya1',None,lambda:saya_(K(444),'#2c2528','#5c5750','#5c5750','#7e2b34'),None),('saya2',None,lambda:saya_(K(444),'#efe7da','#2b282b','#2b282b'),None)]
def megane():
    """細い縁の眼鏡（頭の骨からの位置）"""
    from koto import tubes
    Q=[];o=A([.005,1.50,0.])
    for s in(-1,1):
        c=A([.119,1.634,.034*s]);n=14;L=[c+A([-.006*abs(np.sin(a))*0-.010*(np.cos(a)*s>0)*abs(np.cos(a)),.0185*np.sin(a),.0255*np.cos(a)]) for a in np.arange(n+1)/n*2*np.pi];Q.append(L);Q.append([A([.109,1.640,.0595*s]),A([.098,1.643,.074*s]),A([.050,1.644,.088*s]),A([-.005,1.636,.093*s])])
    Q.append([A([.119,1.638,-.0085]),A([.124,1.642,0]),A([.119,1.638,.0085])]);v,n,t=tubes(Q);v=A(v)
    d=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;v=v-n/d*.0036+n/d*.0021;return v-o,n/d,t
def eyes4():
    """四つの赤い眼（頭の骨からの位置）。両の目と、その上にもう二つ"""
    V,N,T=[],[],[];o=A([.005,1.50,0.])
    for s in(-1,1):
        for c,n,w,h_,ti in((A([.1085,1.638,.0315*s]),A([1,.05,.30*s]),.0165,.0068,.10),(A([.1035,1.6735,.0275*s]),A([1,.32,.30*s]),.0150,.0062,.42)):
            n=n/np.linalg.norm(n);u=np.cross(A([0,1.,0]),n);u/=np.linalg.norm(u);u=u*(1 if u[2]*s>0 else -1);v=np.cross(n,u);v=v if v[1]>0 else -v;u,v=u*np.cos(ti)+v*np.sin(ti),v*np.cos(ti)-u*np.sin(ti)
            m=12;P=[c+u*w*np.cos(a)+v*h_*np.sin(a)*(abs(np.sin(a))**.35) for a in np.arange(m)/m*2*np.pi];q=len(V);V.append(c+n*.0045);N.append(n)
            for p in P:V.append(p);N.append(n)
            for i in range(m):T.append([q,q+1+i,q+1+(i+1)%m])
    return A(V)-o,A(N),A(T)
LIST=[('t00','狐色のナイフ Takt00',fox0,.505,472,46,1350,'#e8bd74'),('t01','狐色のナイフ Takt01',fox1,.50,500,40,1315,'#e8bd74'),
 ('t02','Takt02+24',lambda:takt(0,0,0,NV,('#255a38','#0f2f1b','#b08a36','#48606b','#48606b','#173c25'),MC,'#a57c28'),.50,508,40,1315,'#7f7bc0'),('t03','Takt03',t03,.50,508,40,1315,'#ff6a58'),
 ('t04','Takt04',lambda:armor('#343a42','#5b5955','#4a4846','#262729','#b4b6ba','#a2a4a8','#bdb5aa',('#928e87','#3b3937','#aaa69f'),('#4b4a47','#3c3b39')),.51,498,28,1346,'#6c747f'),
 ('t05','Takt05',lambda:armor('#e6e8ec','#7c7a78','#6b6967','#45444a','#b01d1a','#d23a31','#bfb4ae',('#9d9a96','#4a4846','#b8b5b0'),('#595856','#494846')),.51,498,28,1346,'#ffffff'),
 ('t06','Takt06',lambda:takt(0,0,0,NV,('#4c4d4f','#1a1a1b','#ffe91a','#6b7f92','#6b7f92','#2a2a2b'),MC,'#a57c28'),.50,508,40,1315,'#8c86ea'),
 ('shiro','純白のナイフ',white,.505,524,50,1340,'#ffffff'),('shinku','真紅のナイフ',crimson,.505,489,54,1339,'#e8382e'),('kuro','漆黒のナイフ',black,.505,500,44,1331,'#3a3a42'),('koto','コトのナイフ',koto,.45,398,76,963,'#dce8fa'),('ganari','ガナリのナイフ',ganari,.51,430,43,1334,'#b3a99d')]
b64=lambda a,d:base64.b64encode(np.asarray(a).astype(d).tobytes()).decode()
def pack(P,N,C,name,trail,S=5e4):
    q=np.c_[np.round(P*S),np.round(N*127),C].astype(int);u,ix=np.unique(q,axis=0,return_inverse=True);assert len(u)<65536
    return dict(name=name,trail=trail,tip=round(float(P[:,1].max()),4),v=b64(u[:,:3],'<i2'),n=b64(u[:,3:6],'i1'),k=b64(u[:,6:],'u1'),t=b64(ix.reshape(-1),'<u2')),len(u)
out={}
if __name__=='__main__':
    M=pickle.load(open(DIR+'mesh.pkl','rb'));HC=A([.072,0,.024]);k,g=M['knife'],M['grip'];vv=np.concatenate([k['v'],g['v']])-HC;nn=np.concatenate([k['n'],g['n']]);tt=np.concatenate([k['t'],g['t']+len(k['v'])])
    out['mob']=dict(name='モブナイフ',trail=None,tip=round(float(vv[:,1].max()),4),v=b64(vv*5e4,'<i2'),n=b64(np.round(nn*127),'i1'),c=b64(np.r_[np.full(len(k['v']),6),np.full(len(g['v']),7)],'u1'),t=b64(tt,'<u2'))
    out['mob']['name']='モブナイフ 構えの色'
    # 同じ形の色ちがい。動画とゲームに出てきたもののうち、名前のある色（純白・真紅・漆黒・狐色）と重ならないもの
    for n,name,col,trail in(('m_murasaki','モブナイフ 紫','#8f6bb0','#c9a3ea'),('m_kimidori','モブナイフ 黄緑','#b9c063','#dfe88a'),('m_kinari','モブナイフ 生成り','#d6d2b4','#f1edd2'),('m_hagane','モブナイフ 鋼','#9da6aa','#cdd6da'),('m_gin','モブナイフ 銀','#dfe5ee','#eef4ff')):
        C=np.where((np.r_[np.zeros(len(k['v'])),np.ones(len(g['v']))]>0)[:,None],A([[*rgb('#252924'),0]]),A([[*rgb(col),255]]))
        out[n]=dict(name=name,trail=trail,tip=out['mob']['tip'],v=out['mob']['v'],n=out['mob']['n'],k=b64(C,'u1'),t=out['mob']['t'])
    for n,name,f,L,g0,x0,x1,trail in LIST:
        k=f();s=L/(x1-x0);T=A([t[0] for t in k.T]);P=np.stack([(T[...,1]-k.cy)*s,(T[...,0]-g0)*s+.052,T[...,2]*s],-1)
        N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(N,axis=1);ok=l>1e-11;P,N=P[ok],N[ok]/l[ok][:,None];C=A([[*t[1],255 if t[2] else 0] for t in k.T])[ok]
        out[n],nv=pack(P.reshape(-1,3),np.repeat(N,3,0),np.repeat(C,3,0),name,trail);print(n,'面',len(P),'点',nv,'切っ先 %.3f 幅 %.3f 厚み %.3f'%(P[...,1].max(),np.ptp(P[...,0]),np.ptp(P[...,2])))
    own={}
    for n,name,f,trail in SW:
        k=f();s=.94/1618;T=A([t[0] for t in k.T]);P=np.stack([(T[...,1]-k.cy)*s,(T[...,0]-452)*s+.052,T[...,2]*s],-1);N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(N,axis=1);ok=l>1e-11;P,N=P[ok],N[ok]/l[ok][:,None]
        C=A([[*t[1],255 if t[2] else 0] for t in k.T])[ok];r,nv=pack(P.reshape(-1,3),np.repeat(N,3,0),np.repeat(C,3,0),name,trail,3.5e4);r['s']=7e4;print(n,'面',len(P),'点',nv,'切っ先',r['tip'])
        if name:out[n]={**r,'fix':1}
        else:own[n]={q:r[q] for q in'vnkts'}
    v,nn,tt=eyes4();own['eyes4']=dict(v=b64(np.round(v*5e4),'<i2'),n=b64(np.round(nn*127),'i1'),c=b64(np.full(len(v),6),'u1'),t=b64(tt.reshape(-1),'<u2'))
    from mob import num
    for i in range(1,11):v,nn,tt=num(i);own['num%d'%i]=dict(v=b64(np.round(v*5e4),'<i2'),n=b64(np.round(nn*127),'i1'),c=b64(np.full(len(v),5),'u1'),t=b64(tt.reshape(-1),'<u2'))
    from export import red
    for n_,q_,m_,ci in(('kasa','q_kasa',2400,11),('crest','q_crest',1300,9)):
        v,nn,tt,_=red(M[q_],m_);own[n_]=dict(v=b64(np.round((v-A([.005,1.50,0.]))*5e4),'<i2'),n=b64(np.round(nn*127),'i1'),c=b64(np.full(len(v),ci),'u1'),t=b64(tt.reshape(-1),'<u2'))
    v,nn,tt=megane();own['megane']=dict(v=b64(np.round(v*5e4),'<i2'),n=b64(np.round(nn*127),'i1'),c=b64(np.full(len(v),6),'u1'),t=b64(tt.reshape(-1),'<u2'))
    from extra import die
    p,n_,c_=die();q=np.c_[np.round(p*1e4),np.round(n_*127),c_].astype(int);u,ix=np.unique(q,axis=0,return_inverse=True)
    props='window.PROPS='+json.dumps(dict(die=dict(v=b64(u[:,:3],'<i2'),n=b64(u[:,3:6],'i1'),k=b64(u[:,6:],'u1'),t=b64(ix.reshape(-1),'<u2')),gun=gun7l(),**own),separators=(',',':'))+';\n' # 賽子（一辺 .2 として格納）
    open(DIR+'../knives.js','w').write('// ナイフの3Dモデル（knives.py で組み立て）。v 位置 n 向き k 色と金属 t 面\nwindow.KNIVES='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'+props)
