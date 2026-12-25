import os;DIR=os.path.dirname(os.path.abspath(__file__))+'/'
import numpy as np,pickle,json,base64,fast_simplification as fs
from scipy.spatial import cKDTree
from body import J,B,BN
M=pickle.load(open(DIR+'mesh.pkl','rb'))
PAL=['top','tr','sash','boot','skin','hair','blade','hilt','cl','tail','shirt','tie']
ZC=float((M['grip']['v'][:,2].max()+M['grip']['v'][:,2].min())/2)
def red(m,n):
    if len(m['t'])<=n: return m['v'],m['n'],m['t'],np.arange(len(m['v']))
    # 重複頂点をまとめてから間引く
    v,t=fs.simplify(m['v'].astype(np.float32),m['t'].astype(np.int32),target_count=n,agg=5)
    ix=cKDTree(m['v']).query(v)[1];return v,m['n'][ix],t,ix
def build(parts):
    V,N,T,BI,BW,C=[],[],[],[],[],[];o=0
    for name,col,n,bone in parts:
        m=M[name];v,nn,t,ix=red(m,n);v=v.copy();nn=nn.copy()
        if bone:
            sd=bone[-1]
            if name.rstrip('_') in('knife','grip') and sd=='R': v[:,2]*=-1;nn[:,2]*=-1
            v=v+J[bone];bi=np.zeros((len(v),4),int);bi[:]=B[bone];bw=np.zeros((len(v),4));bw[:,0]=1
        else: bi,bw=m['bi'][ix],m['bw'][ix]
        V.append(v);N.append(nn);T.append(t+o);BI.append(bi);BW.append(bw);C.append(np.full(len(v),PAL.index(col)));o+=len(v)
    V,N,T,BI,BW,C=map(np.concatenate,(V,N,T,BI,BW,C));w=np.round(BW*255).astype(int);w[:,0]+=255-w.sum(1)
    b=lambda a,d:base64.b64encode(a.astype(d).tobytes()).decode()
    print(len(V),'verts',len(T),'tris');assert len(V)<65536
    return dict(n=len(V),nt=len(T),v=b(np.round(V/2*32767),'<i2'),nr=b(np.round(N*127),'i1'),t=b(T,'<u2'),bi=b(BI,'u1'),bw=b(np.clip(w,0,255),'u1'),c=b(C,'u1'))
def suit(w): # 廻焔：上着（陰・逆手）と、脱いだシャツ（陽・順手）
    k=dict(M['knife']);g=dict(M['grip'])
    if not w:
        for q in(k,g): q['v']=q['v'].copy();q['n']=q['n'].copy();q['v'][:,1]*=-1;q['n'][:,1]*=-1;q['v'][:,2]=2*ZC-q['v'][:,2];q['n'][:,2]*=-1
    M['knife_'],M['grip_']=k,g
    top=[('top_shirt','shirt',5200,None)] if w else [('top_suit','top',5200,None),('vneck','shirt',900,None),('vtie','tie',500,None)]
    return build(top+[('tr_slim','tr',2800,None),('belt','sash',900,None),('shoeL','boot',800,None),('shoeR','boot',800,None),('head','skin',2600,None),('hair_perm','hair',2400,None),('collar','shirt',300,None),('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL'),('knife_','blade',99999,'haR'),('grip_','hilt',99999,'haR')])
def fighter(hair,wp):
    o='L' if wp=='R' else 'R'
    return build([('top_robe','top',4600,None),('tr_baggy','tr',3000,None),('sash','sash',1100,None),('bootL','boot',800,None),('bootR','boot',800,None),('head','skin',2600,None),(hair,'hair',2200,None),('collar','top',300,None),
        (('L' if wp=='R' else 'R')+'fist','skin',900,'ha'+wp),(('L' if o=='R' else 'R')+'open','skin',900,'ha'+o),('knife','blade',99999,'ha'+wp),('grip','hilt',99999,'ha'+wp)])
def officer(): # 中庸の改：制服姿
    return build([('top_vest','top',5000,None),('tr_slim','tr',3000,None),('belt','sash',900,None),('bootL','boot',800,None),('bootR','boot',800,None),('head','skin',2600,None),('hair_short','hair',2200,None),('collar','top',300,None),('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
def ganari(): # エクストラ：三つ揃い、後ろへ流した黒髪に白いひと房、右目の傷
    return build([('top_suit','top',5200,None),('vneck','shirt',900,None),('vtie','tie',500,None),('tr_slim','tr',2800,None),('belt','sash',900,None),('shoeL','boot',800,None),('shoeR','boot',800,None),('head','skin',2600,None),('hair_slick','hair',2600,None),('lock','shirt',260,None),('scar','tail',99999,None),('collar','shirt',300,None),('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
def koto(): # エクストラ：紺の長い上着、白いひだスカート、両目の包帯、腰より長い髪
    q=[('k_coat','top',5200,None),('k_blouse','shirt',900,None),('k_corset','sash',900,None),('k_gold','tail',99999,None),('k_collar','top',500,None),('k_neck','shirt',300,None),('k_cring','tail',300,None),('k_tr','tr',2000,None),('head','skin',2600,None),('k_hair','hair',3600,None),('k_band','shirt',900,None),('k_star','tail',99999,None)]
    for s in 'LR':q+=[('kcuff'+s,'top',500,None),('kring'+s,'tail',300,None),('kfrill'+s,'shirt',600,None),('k_boot'+s,'boot',1500,None),('k_lace'+s,'tie',99999,None),('k_bg'+s,'tail',99999,None)]
    return build(q+[('Lfist','boot',900,'haR'),('Ropen','boot',900,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
def satera(): # エクストラ：紺のスーツ、開襟シャツ、高く結んだ金髪、パンプス
    q=[('s_jacket','top',5200,None),('s_lapel','sash',3200,None),('s_shirt','shirt',2000,None),('s_bare','skin',500,None),('s_wing','shirt',800,None),('s_gold','tail',99999,None),('s_belt','boot',500,None),('s_tr','tr',2800,None),('head','skin',2600,None),('s_hair','hair',3600,None)]
    for s in 'LR':q+=[('s_cuff'+s,'shirt',800,None),('s_pump'+s,'boot',900,None),('s_foot'+s,'skin',400,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
def mio(): # エクストラ：半袖の制服、制帽、編み上げ靴。左手にナイフ、右手に銃
    q=[('m_jacket','top',4600,None),('m_lapel','top',2400,None),('m_flap','cl',1500,None),('m_shirt','shirt',900,None),('m_tie','tie',700,None),('m_belt','sash',900,None),('m_gold','tail',99999,None),('m_pants','tr',3000,None),('head','skin',2600,None),('m_hair','hair',3000,None),('m_cap','top',2000,None),('m_band','sash',1500,None),('m_visor','hair',900,None),('m_emb','tail',99999,None),('s_wing','shirt',800,None)]
    for s in 'LR':q+=[('m_arm'+s,'skin',1200,None),('boot'+s,'boot',1000,None),('m_lace'+s,'hair',99999,None)]
    return build(q+[('Rfist','skin',900,'haL'),('Lfist','skin',900,'haR'),('knife','blade',99999,'haL'),('grip','hilt',99999,'haL')])
def celia(): # エクストラ：黒いドレス、紫の炎、黄緑の髪、黒いリボン
    q=[('c_body','top',5200,None),('c_flame','tail',2600,None),('c_lace','tie',4600,None),('c_bow','sash',3200,None),('c_belt','sash',1400,None),('c_silver','shirt',99999,None),('c_jewel','tail',99999,None),('tr_slim','tr',2400,None),('head','skin',2600,None),('c_hair','hair',4600,None),('c_rib','boot',1500,None)]
    for s in 'LR':q+=[('s_pump'+s,'boot',900,None),('s_foot'+s,'tr',400,None),('c_strap'+s,'boot',99999,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Ropen','skin',900,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
def saya(): # エクストラ：灰色のカーディガン、白いタートルネック、臙脂の長いスカート（布）、二つに結んだ黒髪
    q=[('y_coat','top',5600,None),('y_rib','tie',4200,None),('y_btn','sash',99999,None),('y_knit','shirt',2600,None),('y_buck','tie',99999,None),('y_belt','sash',900,None),('tr_slim','tr',2400,None),('head','skin',2600,None),('y_hair','hair',4200,None),('y_tie','tail',1500,None)]
    for s in 'LR':q+=[('y_shoe'+s,'boot',1300,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Rfist','skin',900,'haL')])
def kakuya(): # エクストラ：矢絣の羽織、生成りの小袖と裳（布）、臙脂の帯、まっすぐな長い黒髪
    q=[('h_ya','tie',99999,None),('h_ji','top',99999,None),('h_band','top',1600,None),('h_lin','cl',1600,None),('h_koso','cl',1800,None),('h_eri','tie',2200,None),('h_han','shirt',1800,None),('h_bare','skin',500,None),('h_obi','sash',1800,None),('h_cord','tail',99999,None),('tr_slim','cl',2000,None),('head','skin',2600,None),('h_hair','hair',4600,None)]
    for s in 'LR':q+=[('h_tabi'+s,'shirt',900,None),('h_zori'+s,'boot',600,None),('h_hana'+s,'tail',99999,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Rfist','skin',900,'haL')])
def fumi(): # エクストラ：濃紺のスーツと細いスカート（布）、ひだの立ち襟、青いリボン
    q=[('f_coat','top',5200,None),('f_lapel','cl',2600,None),('f_blouse','shirt',2200,None),('f_ruff','shirt',2200,None),('f_silver','tie',99999,None),('y_belt','sash',900,None),('tr_slim','tr',2400,None),('head','skin',2600,None),('f_hair','hair',4000,None),('f_bow','tail',1100,None),('f_ring','tail',400,None)]
    for s in 'LR':q+=[('s_pump'+s,'boot',900,None),('s_foot'+s,'tr',400,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Rfist','skin',900,'haL')])
def satsuki(): # エクストラ：桜色の矢絣の着物、臙脂の帯、白い前掛け（布）、左の後ろに結んだ長い髪
    q=[('t_ya','tie',99999,None),('t_ji','top',99999,None),('h_lin','shirt',1600,None),('t_eri','top',2200,None),('t_han','shirt',1600,None),('h_bare','skin',500,None),('t_obi','sash',1600,None),('t_band','shirt',1800,None),('tr_slim','cl',2000,None),('head','skin',2600,None),('t_hair','hair',4400,None),('t_bow','tail',1100,None)]
    for s in 'LR':q+=[('h_tabi'+s,'shirt',900,None),('h_zori'+s,'boot',600,None),('h_hana'+s,'tail',99999,None)]
    return build(q+[('Lfist','skin',900,'haR'),('Rfist','skin',900,'haL')])
def mob(): # 組み手の相手。どの部分も似た色にして、ひと目で人形だとわかるようにする
    return build([('q_suit','top',3400,None),('tr_slim','tr',2200,None),('bootL','boot',700,None),('bootR','boot',700,None),('q_head','skin',1500,None),('q_ring','sash',2200,None),('q_belt','sash',700,None),('q_bib','shirt',900,None),('Lfist','skin',800,'haR'),('Ropen','skin',800,'haL'),('knife','blade',99999,'haR'),('grip','hilt',99999,'haR')])
if __name__=='__main__':
    D=dict(bones=BN,J={k:[round(float(x),5) for x in v] for k,v in J.items()},pal=PAL,mesh=dict(parajei=fighter('hair_short','L'),kinabei=fighter('hair_short','R'),akau=fighter('hair_tail','R'),sai=officer(),ria=fighter('hair_long','R'),sarei=suit(0),sareiw=suit(1),ganari=ganari(),koto=koto(),satera=satera(),mio=mio(),celia=celia(),saya=saya(),kakuya=kakuya(),fumi=fumi(),satsuki=satsuki(),mob=mob()))
    open(DIR+'../model.js','w').write('// 3Dモデル（暫定）。頂点・骨の重みをまとめたデータ\nwindow.MODEL='+json.dumps(D,separators=(',',':'))+';\n')
