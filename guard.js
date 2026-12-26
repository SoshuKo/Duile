// 10人組み手の二つ目の相手「教導親衛隊」。game.js のあとに読み込む
'use strict';
/* ===== 3Dモデル（組み手で選んだときだけ読み込む） ===== */
const GD={ready:false,p:null};
function guardLoad(){return GD.p||(GD.p=new Promise((ok,ng)=>{const s=document.createElement('script');s.src=document.querySelector('meta[name=model2]').content;s.onload=ok;s.onerror=()=>{GD.p=null;s.remove();ng(new Error('model2'))};document.head.append(s)}).then(()=>{const m=window.MODEL2;for(const k in m.knives)Object.defineProperty(KNIVES,k,{value:m.knives[k],enumerable:false});const put=R=>{for(const k in m.mesh)R.mesh[k]=R.load(m.mesh[k]);for(const q of[m.props,m.knives])for(const k in q)R.kn[k]=R.knife(q[k])};G.R.more=put;if(!G.R.gone)put(G.R);window.MODEL2=null;GD.ready=true}))}

/* ===== 布 ===== */
{const tri=(c,col,L)=>{const n=5;for(const T of L){const uv=[],t=[],ix={};for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){ix[i+'_'+j]=uv.length;const a=(n-i-j)/n,b=i/n,d=j/n;uv.push([(T[0][0]*a+T[1][0]*b+T[2][0]*d)*(c.nx-1),T[0][1]*a+T[1][1]*b+T[2][1]*d])}for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){t.push(ix[i+'_'+j],ix[i+1+'_'+j],ix[i+'_'+(j+1)]);if(j<n-i-1)t.push(ix[i+1+'_'+j],ix[i+1+'_'+(j+1)],ix[i+'_'+(j+1)])}(c.dec=c.dec||[]).push(decal(col,.0085,uv,t))}return c};
 const coat=(L,a0,a1,nx,k)=>{const c=panel(L,a0,a1,nx,7,'top',.142,.172,.26,1.012);c.k=c.pts.map((_,u)=>k(u/(nx-1)));c.max=-.012;c.pad=.026;c.hull=.034;c.mem=.075;c.memE=1;c.it=3;return c};
 /** 隊服の裾。前は左が長く、右が短い。白・灰・茶・橙の三角の柄 */
 CLOTHS.guard=()=>{const a=coat(.58,-86,-3,8,u=>.80+.20*u),b=coat(.47,5,86,8,u=>1-.10*u),c=coat(.56,94,178,8,u=>.90+.10*u),d=coat(.56,182,266,8,u=>1-.10*u);
  tri(a,'shirt',[[[1,.62],[1,1],[.72,.80]],[[.42,1],[.55,.86],[.60,1]]]);tri(a,'cl',[[[1,1],[.72,.80],[.60,1]],[[.72,.80],[.55,.86],[.60,1]]]);tri(a,'tail',[[[.55,.86],[.42,1],[.06,1]],[[.55,.86],[.30,.90],[.06,1]]]);
  tri(b,'shirt',[[[.62,.55],[.98,1],[.55,.92]],[[.62,.55],[.98,1],[.90,.66]]]);tri(b,'tie',[[[.55,.92],[.98,1],[.40,1]]]);tri(b,'tail',[[[.30,.76],[.55,.92],[.05,1]],[[.55,.92],[.40,1],[.05,1]]]);
  tri(c,'cl',[[[1,.52],[1,.98],[.45,.80]]]);tri(c,'tie',[[[1,.98],[.45,.80],[.60,1]]]);tri(c,'tail',[[[.45,.80],[.60,1],[.10,1]]]);tri(d,'shirt',[[[.62,.58],[.02,1],[.66,1]],[[.62,.58],[.66,1],[.82,.92]]]);tri(d,'cl',[[[.62,.58],[.82,.92],[.90,.62]]]);return[a,b,c,d]};
 /** 回路の柄。裾から上へ伸び、折れ曲がって点で終わる */
 const circuit=(c,L)=>{const uv=[],t=[];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,W=.075,H=.0062,seg=(a,b)=>{const dx=b[0]-a[0],dy=(b[1]-a[1])*10,l=Math.hypot(dx,dy)+1e-6,nx=-dy/l*W,ny=dx/l*H,o=uv.length;uv.push([a[0]+nx,a[1]+ny],[a[0]-nx,a[1]-ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny]);t.push(o,o+1,o+2,o+1,o+3,o+2)},dot=p=>{const o=uv.length;uv.push([p[0]-.17,p[1]],[p[0],p[1]-.016],[p[0]+.17,p[1]],[p[0],p[1]+.016]);t.push(o,o+1,o+2,o,o+2,o+3)},N=c.nx-1,ln=P=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])*7)));for(let k=0;k<n;k++)seg(a.map((v,q)=>mix(v,b[q],k/n)),a.map((v,q)=>mix(v,b[q],(k+1)/n)))}};
  for(const[a,b]of[[.45,.985],[.95,.955]]){ln([[a,.02],[a,b],[N-a,b],[N-a,.02]])}
  for(let u=1.5;u<N-1;u+=.62){let x=u,v=.955;const top=.40+R()*.42,P=[[x,v]];while(v>top){v-=.05+R()*.10;P.push([x,v]);if(v>top&&R()<.7){x=clamp(x+(R()<.5?-.55:.55),1.3,N-1.3);v-=.045;P.push([x,v])}}ln(P);dot(P[P.length-1])}
  for(const m of[N*.28,N*.72])for(let r=1;r<4;r++)ln([[m-r*.45,.72],[m,.72-r*.055],[m+r*.45,.72],[m+r*.45,.80],[m,.80+r*.05],[m-r*.45,.80],[m-r*.45,.72]]);(c.dec=c.dec||[]).push(decal('tail',.0045,uv,t));return c};
 /** 狐の尾。先は黄色 */
 const fox=(e,m,k)=>{const nx=13,ny=11,o=[-.105,.030,k*.030],c=v=>[0,1,2].map(i=>(1-v)*(1-v)*o[i]+2*v*(1-v)*m[i]+v*v*e[i]),rad=v=>.022+.105*Math.pow(Math.sin(Math.PI*Math.min(1,.04+Math.pow(v,.86)*.96)),.80),rest=[];for(let y=0;y<ny;y++){const v=y/(ny-1),t=nz(sub(c(Math.min(1,v+.05)),c(Math.max(0,v-.05)))),s=nz(cross(t,[0,0,1])),w=cross(t,s);rest.push(Array.from({length:nx},(_,u)=>{const a=-u/(nx-1)*2*Math.PI,r=rad(v)*(1+(u%2?.09:-.07));return add(c(v),add(mul(s,Math.sin(a)*r),mul(w,Math.cos(a)*r)))}))}
  let L=0;for(let i=0;i<20;i++)L+=len(sub(c((i+1)/20),c(i/20)));const h=new Cloth('pelvis',rest[0],rest[0].map(()=>[-1,0,0]),ny,Array.from({length:ny},(_,y)=>2*Math.PI*rad(y/(ny-1))/(nx-1)),L,'hair');h.rest=rest;h.mem=.30;h.loop=1;h.it=2;h.pad=-.05;
  const uv=[],t=[],n=5,z=(nx-1)*2;for(let i=0;i<=z;i++)for(let j=0;j<=n;j++)uv.push([i/2,mix(.66+.085*(i%4===0?1:i%4===2?-.4:.2),1,j/n)]);for(let i=0;i<z;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;t.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}h.dec=[decal('cl',.0050,uv,t)];return h};
 const sleeve=s=>{const g=tamoto(s);g.dec=null;return g.edge('tail',.012)};
 /** パジェン：黒い長衣、回路の柄、三本の尾 */
 CLOTHS.pajen=()=>{const nx=25,w=panel(.88,-180,180,nx,8,'tr',.104,.128,.30,1.055);w.pad=.004;w.hull=.016;w.k=w.pts.map(()=>1);w.max=-.02;w.mem=.085;w.memE=1;w.it=3;w.loop=1;w.wave=(u,v)=>(u===0||u===nx-1?0:u%2?1:-1)*.020*Math.pow(v,.7);
  const c=panel(.76,20,340,21,8,'top',.158,.190,.20,1.004);c.pad=.040;c.hull=.066;c.k=c.pts.map(()=>1);c.max=-.012;c.mem=.085;c.memE=1;c.it=3;circuit(c);return[w,c,sleeve('L'),sleeve('R'),fox([-.40,.66,-.20],[-.46,.16,-.10],-1),fox([-.80,.20,.02],[-.46,-.06,0],0),fox([-.52,-.24,.36],[-.42,-.14,.12],1)]}}

/* ===== 構えと技 ===== */
const GP={
 rlow:{h:.86,pel:[14,1,0],ch:[26,3,0],hd:[-6,4,0],hR:[.17,1.10,.17],hL:[.37,1.03,.08],bR:[.30,.95,0],bL:[.3,.95,0],eR:[-.5,-.8,.6],eL:[-.1,-1,-.4],fL:[.28,-.08,0],fR:[-.26,.10,42]},
 raim:{h:.83,pel:[14,4,0],ch:[24,7,0],hd:[-6,8,6],hR:[.165,1.345,.135],hL:[.385,1.325,.105],bR:[.10,1,0],bL:[.06,1,0],eR:[-.3,-.7,.9],eL:[0,-1,-.3],fL:[.34,-.08,0],fR:[-.32,.11,46]},
 rkick:{h:.835,pel:[13,3,0],ch:[23,4,0],hd:[-6,6,6],hR:[.135,1.360,.140],hL:[.355,1.350,.110],bR:[.02,1,0],bL:[0,1,0],eR:[-.3,-.7,.9],eL:[0,-1,-.3],fL:[.34,-.08,0],fR:[-.32,.11,46]},
 wRB:{h:.82,pel:[24,3,0],ch:[44,4,0],hd:[-12,2,0],hR:[.06,1.24,.34],hL:[.26,1.30,.20],bR:[.2,.95,0],bL:[.2,.95,0],eR:[-.6,-.5,.8],eL:[-.1,-1,-.2],fL:[.30,-.08,0],fR:[-.30,.11,44]},
 sRB:{h:.76,pel:[-22,6,0],ch:[-44,10,0],hd:[-2,2,0],hR:[.50,1.30,.10],hL:[.36,1.38,-.10],bR:[.5,.8,-.2],bL:[.5,.8,-.2],eR:[-.1,-.8,.8],eL:[-.4,-.8,-.4],fR:[.44,.07,0],fL:[-.36,-.10,-46]},
 pj0:{h:.945,pel:[-12,-1,0],ch:[-18,-3,0],hd:[0,4,0],hR:[.27,.99,.20],hL:[-.02,.92,-.27],bR:[.88,-.47,.05],bL:[0,-1,0],eR:[-.4,-.8,.6],eL:[-.6,-.5,-.7],fR:[.14,.07,2],fL:[-.13,-.08,-26]},
 pj1:{h:.93,pel:[-14,0,0],ch:[-22,0,0],hd:[0,3,0],hR:[.40,1.16,.14],hL:[-.04,.98,-.32],bR:[.94,.34,.02],bL:[0,-1,0],eR:[-.1,-1,.5],eL:[-.6,-.5,-.7],fR:[.22,.07,2],fL:[-.20,-.08,-34]},
 pjc:{h:.95,pel:[-6,-4,0],ch:[-8,-10,0],hd:[0,-8,0],hR:[.16,1.92,.18],hL:[.14,1.12,-.46],bR:[.05,1,0],bL:[0,.6,-.8],eR:[-.2,-.5,1],eL:[-.3,-.9,-.5],fR:[.12,.08,4],fL:[-.12,-.09,-24]},
 pjs:{h:.97,pel:[0,-4,0],ch:[0,-12,0],hd:[0,-10,0],hR:[.06,1.50,.60],hL:[.06,1.50,-.60],bR:[.2,.98,.05],bL:[0,.9,-.4],eR:[-.3,-.9,.4],eL:[-.3,-.9,-.4],fR:[.05,.07,8,.06,40],fL:[-.05,-.07,-12,.10,46],free:1},
 pjq:{h:.70,pel:[-6,16,0],ch:[-10,34,0],hd:[0,-4,0],hR:[.44,.62,.10],hL:[-.10,1.05,-.46],bR:[.25,-.97,0],bL:[0,.6,-.8],eR:[-.2,-.6,.9],eL:[-.4,-.7,-.7],fR:[.42,.08,0],fL:[-.38,-.10,-46,0,20]}};
for(const k in GP){BAKED.R[k]=bake(GP[k]);BAKED.L[k]=bake(mirror(GP[k]))}
Object.assign(MOVES,{
 SP:{su:34,ac:1,rec:26,dmg:0,post:0,reach:0,arc:10,trk:7,go:[0,1,0],kb:0,stun:0,stop:0,gun:1,ray:1,sfx:'tap',keys:[[10,'aim','out'],[33,'aim'],[36,'recoil','out'],[48,'aim']]},
 RF:{su:52,ac:14,rec:30,dmg:0,post:0,reach:0,arc:10,trk:5,go:[0,1,0],kb:0,stun:0,stop:0,burst:1,ray:1,sfx:'tap',keys:[[14,'raim','out'],[51,'raim'],[53,'rkick','out'],[57,'raim'],[59,'rkick','out'],[63,'raim'],[65,'rkick','out'],[74,'raim']]},
 RB:{su:15,ac:3,rec:24,dmg:7,post:24,reach:1.18,arc:55,trk:6,go:[4,15,.42],kb:.17,stun:24,stop:8,blunt:1,sfx:'sw2',keys:[[8,'wRB','out'],[12,'wRB'],[15,'sRB','out'],[24,'sRB']]},
 MI:{su:31,ac:3,rec:24,dmg:9,post:18,reach:1.34,arc:95,trk:30,go:[29,33,.2],kb:.08,stun:24,stop:8,blink:19,sfx:'sw2',keys:[[6,'mu0','out'],[18,'wLR'],[27,'wLR'],[31,'sLR','out'],[40,'sLR']]},
 PA1:{su:17,ac:4,rec:18,dmg:8,post:14,reach:1.7,arc:78,trk:6,go:[6,18,.30],kb:.07,stun:20,stop:6,beam:1,sfx:'sw2',keys:[[10,'wRL','out'],[13,'wRL'],[17,'sRL','out'],[26,'sRL']],nx:'PA2'},
 PA2:{su:16,ac:4,rec:20,dmg:8,post:14,reach:1.7,arc:78,trk:6,go:[5,17,.30],kb:.07,stun:20,stop:6,beam:1,sfx:'sw2',keys:[[9,'wLR','out'],[12,'wLR'],[16,'sLR','out'],[26,'sLR']],nx:'PA3'},
 PA3:{su:27,ac:5,rec:34,dmg:15,post:34,reach:2.2,arc:20,trk:4,go:[14,28,.45],kb:.18,stun:32,stop:11,big:1,beam:1,sfx:'sw3',keys:[[12,'wOV'],[21,'wOV'],[26,'sOV','in'],[42,'sOV']]},
 PT:{su:36,ac:6,rec:32,dmg:13,post:28,reach:6,arc:4,trk:3.2,go:[30,38,.3],kb:.16,stun:30,stop:10,big:1,beam:1,ray:2,sfx:'sw3',keys:[[14,'wTH'],[31,'wTH'],[36,'sTH','out'],[50,'sTH']]},
 PB:{su:33,ac:4,rec:28,dmg:10,post:20,reach:1.7,arc:95,trk:30,go:[31,35,.2],kb:.10,stun:25,stop:8,beam:1,blink:20,sfx:'sw2',keys:[[6,'pj0','out'],[19,'wLR'],[29,'wLR'],[33,'sLR','out'],[44,'sLR']]},
 PC:{su:26,ac:1,rec:38,dmg:0,post:0,reach:0,arc:10,trk:4,go:[0,1,0],kb:0,stun:0,stop:0,sfx:'cloth',keys:[[16,'pjc','out'],[44,'pjc'],[60,'pj0']]},
 PR:{su:26,ac:1,rec:46,dmg:0,post:0,reach:0,arc:10,trk:4,go:[0,1,0],kb:0,stun:0,stop:0,sfx:'cloth',keys:[[16,'pjc','out'],[52,'pjc'],[68,'pj0']]},
 PQ:{su:34,ac:1,rec:36,dmg:0,post:0,reach:0,arc:10,trk:3,go:[0,1,0],kb:0,stun:0,stop:0,sfx:'sw3',keys:[[14,'pjc','out'],[26,'pjc'],[34,'pjq','in'],[56,'pjq']]}});

/* ===== 相手の十人 ===== */
{const U={top:'#29292d',tr:'#232327',sash:'#19191c',boot:'#1d1d20',skin:'#e3bfa2',hair:'#34343a',blade:'#e0892c',hilt:'#17171a',cl:'#98968f',tail:'#e8912a',shirt:'#e2ded6',tie:'#7d6432'};
 const base={mob:1,knife:'mob',full:'',stance:'',icon:'mob',field:'#c9b08a',trail:'#ffb45e',voice:'v_a',wp:'R',special:'',spName:'',sp:'mob',guard:'守',gdName:'',win:'win4',ex:'',whiff:4,brk:1,tip:''},v=(mesh='guard',col=U,cloth='guard')=>({face:null,stand:null,mesh,cloth,col});
 const A={...U,skin:'#d9b18f',hair:'#1b1a1c',tail:'#ee9226'},P={top:'#1d1713',tr:'#17120f',sash:'#33201a',boot:'#141315',skin:'#f3dfd0',hair:'#d8802a',blade:'#141315',hilt:'#141315',cl:'#d9c65a',tail:'#c0a93a',shirt:'#f4f1ea',tie:'#e0862a'};
 const L=[{name:'隊員',visual:v(),pow:.86,walk:.0215,idle:'stand5',near:'near2',L:'W1',H:'W3',hp:28},
  {name:'隊員',visual:v(),pow:.88,walk:.0220,idle:'stand6',near:'near6',L:'W5',H:'H',hp:30},
  {name:'隊員　拳銃',visual:v('guardL'),wp:'L',sp:'mio',nk:1,pst:1,sd:1.9,pow:.72,walk:.0215,idle:'stand13',near:'near13',L:'Q2',H:'QH',ex:'弾',hp:32},
  {name:'隊員',visual:v(),pow:.80,walk:.0238,idle:'stand9',near:'near9',L:'G1',H:'KH',hp:38},
  {name:'軍曹',field:'#d09a55',visual:v('gunso'),wp:'L',sp:'mio',sd:1.1,pow:.82,brk:1,walk:.0232,idle:'stand13',near:'near13',L:'Q1',H:'QH',ex:'弾',hp:60},
  {name:'隊員　ロント刀',visual:v(),knife:'gunto',rx:.24,pow:.70,walk:.0225,idle:'stand18',near:'near18',gp:'guardF',bp:'blockF',L:'F1',H:'FH',hp:40,whiff:4},
  {name:'隊員',visual:v(),pow:.60,walk:.0235,idle:'stand12',near:'near12',L:'L1',H:'H',hp:30},
  {name:'隊員　小銃',visual:v(),sp:'rifle',nk:1,rf:1,sd:1.0,pow:.8,walk:.0215,idle:'rlow',near:'rlow',L:'RB',H:'RB',hp:24},
  {name:'タゲン・アガケイ',field:'#a39c92',trail:'#5a5a64',visual:v('agakei',A),knife:'kuro',sp:'mushin',pow:.86,whiff:-1,walk:.0230,idle:'stand4',near:'near4',L:'R1',H:'H',ex:'静寂',hp:92,alt:{sp:'moi',noise:1,ex:'',field:'#c08c50',trail:'#ffb338',idle:'pj1',near:'pj1',L:'L1',H:'H',pow:.78,walk:.0255}},
  {name:'パジェン・■',field:'#a2988d',trail:'#ffa21f',visual:v('pajen',P,'pajen'),knife:'t00',ks:1,noise:1,nk:2,sp:'pajen',pow:1,whiff:0,walk:.0215,idle:'pj0',near:'pj1',L:'PA1',H:'PA3',hp:230}];
 L.forEach((c,i)=>{const o={...base,...c};if(o.alt)o.alt=Object.assign(Object.create(o),o.alt);Object.defineProperty(CHARS,'s'+(i+1),{value:o,enumerable:false})});
 Object.assign(CPU,{s1:[.5,.55,.65,.75],s2:[.55,.6,.7,.8],s3:[.6,.7,.8,.9],s4:[.65,.7,.8,.9],s5:[.6,.7,.8,.85],s6:[.6,.7,.8,.85],s7:[.5,.55,.65,.7],s8:[.7,.8,.9,1],s9:[.6,.75,.85,.75],s10:[1,1,1,1]})}

/* ===== 二人同時 ===== */
/** 狙う相手を入れ替える。G.fs[1] がいま狙っている相手 */
function swapFoe(){const[,p,q]=G.fs;G.fs[1]=q;G.fs[2]=p;G.foe=q.id;G.rt=0;name(q);q.exn='';mate()}
/** 近いほう、スティックを倒したほうの相手を狙う */
function retarget(){const[a,p,q]=G.fs;if(!q||q.st==='dead'||G.mode!=='fight')return;G.rt=(G.rt||0)+1;if(p.st==='dead'){swapFoe();return}if(G.rt<36||a.st==='attack'&&!a.hit&&a.f<a.mv.su+4)return;const m=Math.hypot(a.in.mx,a.in.mz),to=Math.atan2(a.in.mz,a.in.mx)/D,sc=t=>distance(a,t)+(m>.4?Math.abs(wrap(bearing(a,t)-to))/50:0)+(t.st==='down'?1.1:0);if(sc(q)<sc(p)-.8)swapFoe()}
/** もう一人の相手の名前と体力 */
function mate(){const e=$('mate'),q=G.fs[2],on=!!q&&q.st!=='dead';e.hidden=!on;if(on){e.firstElementChild.textContent=q.c.name;e.lastElementChild.firstElementChild.style.transform=`scaleX(${q.hp/q.max})`}}

/* ===== 小銃 ===== */
/** 小銃の位置。右手の握りから左手の前握りへ銃身を向ける */
function rifleMat(f,out){const b=f.body,c=s=>add(b.P['ha'+s],mv(b.M['ha'+s],[.072,0,s==='L'?.024:-.024])),r=c('R'),l=c('L'),v=sub(l,r),n=len(v);let x=n>.10&&n<.40?nz(add(v,[0,.018,0])):nz(mv(b.M.chest,[.86,-.30,-.42]));const y0=[0,1,0],k=dot(x,y0),y=nz(sub(y0,mul(x,k))),z=cross(x,y);b.mz=add(add(r,mul(x,.632)),mul(y,.104));out.set([x[0],y[0],z[0],r[0],x[1],y[1],z[1],r[1],x[2],y[2],z[2],r[2]]);return out}
/** 狙いをつけているときの、弾の飛ぶ向き。撃つ少し前から変わらない */
const aimed=f=>f.st==='attack'&&f.mv.ray&&f.f<f.mv.su+f.mv.ac;
function round(f){const u=fwd(f.yaw+rnd(-1.6,1.6)),m=f.body.mz||[f.x,1.35,f.z],T=f.side?[G.fs[0]]:G.fs.slice(1);let L=13,q=null;for(const o of T){const k=(o.x-f.x)*u[0]+(o.z-f.z)*u[1],g=Math.abs((o.x-f.x)*u[1]-(o.z-f.z)*u[0]);if(k>.2&&k<L&&g<.29){L=k;q=o}}if(q&&!shotHit(f,q,u,0))L=13;else if(q)L=Math.max(.15,L-.35);
 G.shots.push({a:m.slice(),b:[m[0]+u[0]*L,m[1]-(L<13?.1:.5),m[2]+u[1]*L],t:0,f});chips(m,8,'#ffe9a0',3.4,.015,[u[0]*3.4,u[1]*3.4]);chips(add(m,[-u[0]*.62,.0,-u[1]*.62]),1,'#c79a3c',1.8,.018,[u[1]*1.8,-u[0]*1.8]);G.shake=Math.max(G.shake,.018);Snd.play('shot',.62,rnd(1.08,1.2))}
/** 小銃使い：離れて狙い、三発ずつ撃つ。味方が射線に入ると撃たない */
CHARS.s8.brain=f=>{const o=other(f),i=f.in,V=f.lv||2,ai=f.ai||(f.ai={w:50,sd:1}),d=distance(f,o),b=fwd(bearing(f,o)),go=(v,s=0)=>{i.mx=b[0]*v-b[1]*s;i.mz=b[1]*v+b[0]*s};i.mx=i.mz=0;i.g=0;if(!f.free)return 1;const l=Math.hypot(f.x,f.z);
 if(d<1.25&&Math.random()<.05+.02*V){f.attack('RB');ai.w=20;return 1}
 const p=G.fs.find(q=>q!==f&&q!==o&&q.st!=='dead'),bl=p&&distance(f,p)<d&&Math.abs(wrap(bearing(f,p)-bearing(f,o)))<13;
 if(--ai.w<=0&&d>1.9&&!bl&&o.st!=='down'){f.attack('RF');ai.w=rnd(58,120)*[1,1.7,1.25,1,.8][V];ai.sd=Math.random()<.5?-1:1;return 1}
 if(d<3.1){const out=l>EDGE-1.1&&(f.x*b[0]+f.z*b[1])<0;go(out?0:-1,out?ai.sd:ai.sd*.35);if(d<1.6&&Math.random()<.02*V)i.pD=3}else if(d>4.6)go(.7,ai.sd*.3);else go(0,bl?ai.sd:ai.sd*.45);return 1};
/** 拳銃使い：離れたら狙い撃つ */
CHARS.s3.brain=f=>{const o=other(f),i=f.in,V=f.lv||2,d=distance(f,o);if(!f.free||f.ex<1||o.st==='down')return 0;if(d>1.7&&Math.random()<.010+.007*V){i.mx=i.mz=0;i.g=0;i.pS=4;return 1}if(d<1.5&&Math.random()<.012){const b=fwd(bearing(o,f));i.mx=b[0];i.mz=b[1];i.pD=3;return 1}return 0};
CHARS.s5.brain=f=>{const o=other(f),i=f.in,V=f.lv||2,d=distance(f,o);if(f.free&&f.ex>=1&&d>1.9&&o.st!=='down'&&Math.random()<.006+.005*V){i.mx=i.mz=0;i.g=0;i.pS=4;return 1}return 0};

/* ===== アガケイ：■が宿る ===== */
/** 漆黒のナイフを捨て、狐色のナイフに持ち替える */
function possess(f){const u=fwd(f.yaw+115);G.lit={kn:'kuro',pal:f.pal,p:{x0:f.x,z0:f.z,x:f.x+u[0]*1.7,z:f.z+u[1]*1.7,t:0}};if(f.drop)f.drop=null;f.turnTo(1);f.kn='t00';hook(f);f.trc=hex(f.c.trail);f.set('merge',96);f.vx=f.vz=0;f.bal=0;f.anim([[12,'gut','out'],[40,'daze'],[62,'merge','out'],[84,'merge'],[96,f.idle]]);G.slow=.4;G.slowT=40;wipeTo(f,'#b0752c',70);for(let i=0;i<4;i++)ripple(f.x,f.z,1);Snd.play('stomp',.8,.7);Snd.play('ring',.9,.5);Snd.play('v_noise',.7);banner('■',70);name(f);say(f,'畏れみよ')}
/** ■の宿ったアガケイの動き。意識の外から斬る */
CHARS.s9.alt.brain=f=>{const o=other(f),i=f.in,V=f.lv||2,ai=f.ai||(f.ai={w:30,g:0,mv:0,sd:0,s:0,seen:0}),d=distance(f,o);ai.bk=(ai.bk??70)-1;if(!f.free||o.st==='down')return 0;if(ai.bk<=0&&Math.random()<.02+.012*V){i.mx=i.mz=0;i.g=0;f.attack('MI');ai.bk=rnd(120,220)*[1,1.5,1.2,1,.85][V];return 1}return 0};
/** 消えて、相手の背のほうに現れる */
function blink(f){const m=f.mv,o=other(f),n=f.f;if(n===7){f.hide=1;f.tr=[];ripple(f.x,f.z,1);noise(f.x,f.z,14);Snd.play('ring',.5,.62);Snd.play('cloth',.4,.7);say(f,'■')}else if(n===m.blink){const e=fwd(o.yaw+180+rnd(-62,62)),R=f.sp==='pajen'?1.25:1.02;f.x=o.x+e[0]*R;f.z=o.z+e[1]*R;f.yaw+=wrap(bearing(f,o)-f.yaw);f.body.update(.2,f.x,f.yaw,f.target,2,f.z);for(const c of f.cloth)c.ready=false;f.hide=0;ripple(f.x,f.z,1);noise(f.x,f.z,10);Snd.play('sw1',.4,.6)}f.hide=n>=7&&n<m.blink?1:0}
/** 四角いノイズの欠片 */
function noise(x,z,n,h=1.9){for(let i=0;i<n;i++)G.bits.push({p:[x+rnd(-.3,.3),rnd(.1,h),z+rnd(-.3,.3)],v:[rnd(-.5,.5),rnd(-.1,.3),rnd(-.5,.5)],a:Math.round(rnd(0,3))*1.5708,w:0,s:rnd(.012,.045),k:rnd(.25,1),t:0,l:rnd(.12,.42),col:hex(i%3?'#17161a':i%2?'#ffb02e':'#f7f4ec'),g:0})}
/** 正面から斬りかかると、意識の内。かわされる */
function unaware(a,d){if(d.sp!=='moi'||!(d.free||d.st==='guard')||a.kae>0||G.tf-(d.slT??-999)<[0,260,200,150,120][d.lv||2]||a.mv.ougi)return 0;if(Math.random()<.25)return 0;d.slT=G.tf;a.miss=1;d.sd=-(d.sd||1);d.set('slip',15);d.anim([[4,'pj1','out'],[15,d.idle]]);d.push(fwd(a.yaw+90*d.sd),.15);noise(d.x,d.z,8);Snd.play('cloth',.5,.8);say(a,'意識の内');return 1}

/* ===== パジェン・■：光 ===== */
/** 場に置く光。k line=帯 ring=輪 spot=円、su 予告の長さ */
const hz=o=>G.hz.push({t:0,ac:9,w:.34,dmg:11,om:0,hit:new Map(),...o});
function cross_(f,x,z,yaw,su,o={}){for(const a of[0,90])hz({k:'line',own:f,x,z,yaw:yaw+a,a0:-14,a1:14,su,...o})}
function hzTick(){if(!G.hz.length)return;for(const h of G.hz){h.t++;const n=h.t-h.su;if(n===0){if(h.k==='line'){if(!h.om||!h.snd)Snd.play('beam',.55,rnd(.94,1.06));G.shake=Math.max(G.shake,.035)}else if(h.k==='ring'){Snd.play('boom',.8,.7);G.shake=Math.max(G.shake,.10)}else{Snd.play('beam',.35,1.35);chips([h.x,.1,h.z],7,'#ffd27a',2.6,.018);G.shake=Math.max(G.shake,.025)}}if(n<0)continue;h.yaw+=h.om;
  for(const f of G.fs){if(f.side===h.own.side||G.mode!=='fight')continue;const l=h.hit.get(f);if(l!==undefined&&(!h.om||h.t-l<46))continue;const dx=f.x-h.x,dz=f.z-h.z;let u=null;
   if(h.k==='line'){if(n>=h.ac)continue;const e=fwd(h.yaw),a=dx*e[0]+dz*e[1],b=-dx*e[1]+dz*e[0];if(a>h.a0-.1&&a<h.a1+.1&&Math.abs(b)<h.w+.14)u=b>=0?[-e[1],e[0]]:[e[1],-e[0]]}
   else{const g=Math.hypot(dx,dz);if(h.k==='ring'?Math.abs(g-n*h.v)<.26:n<5&&g<h.w+.12)u=g>.05?[dx/g,dz/g]:fwd(f.yaw+180)}
   if(u&&zap(h.own,f,h,u))h.hit.set(f,h.t)}}
 G.hz=G.hz.filter(h=>h.t<h.su+(h.k==='ring'?(EDGE+1.4)/h.v:h.ac+8))}
/** 光が当たる。守れば削りだけ、避の出始めと、通す技はすり抜ける */
function zap(a,d,h,u){const S=d.st;if(d.hide||['down','dead','merge','muok','seiok','flowok','manok','win','slip'].includes(S)||S==='dash'&&d.f<=(d.inv??10))return 0;if(d.mg>0&&(d.free||S==='guard')){d.mg=Math.max(1,d.mg-24);say(d,'通す');return 1}if(S==='mu'&&d.f>=2&&d.f<=15+d.calm*3){ripple(d.x,d.z,.9);say(d,'通す');return 1}if((S==='flow'||S==='sei')&&d.f>=2&&d.f<=20){say(d,'流す');d.kae=60;return 1}
 const at=[d.x,1.15,d.z],P=h.dmg*a.c.pow*(a.lm||1)*(d.sp==='kaien'&&!d.md?.8:1);if(d.sp==='kaien'&&!d.md)learn(d,.5);if(S==='guard'||S==='block'){d.hp=Math.max(1,d.hp-P*.18);d.bal=Math.min(97,d.bal+16);d.balT=60;d.push(u,.06);chips(at,8,'#ffe3a0',2,.015);Snd.play('clash',.5,.8);return 1}
 d.hp=Math.max(0,d.hp-P);d.flash=.7;d.bal=Math.min(95,d.bal+10);d.balT=50;G.stop=6;G.shake=Math.max(G.shake,.06);chips(at,14,'#ffc35a',2.8,.02);Snd.play('heavy',.8,1.05);if(d.sp==='mushin')d.ex=0;if(d.hp<=0){ko(a,d,u);return 1}if(d.sp==='celia'&&!d.drop&&!h.down)return 1;
 if(h.down){d.yaw+=wrap(Math.atan2(-u[1],-u[0])/D-d.yaw);d.set('down',80);d.anim([[8,'air','out'],[24,'down'],[48,'down'],[66,'knee'],[80,d.idle]]);d.va=.05;d.push(u,.15)}else{d.set('hurt',26);d.anim([[3,'gut','out'],[15,'gut'],[26,d.idle]]);d.push(u,.10)}return 1}
/** パジェンに攻撃が当たったとき。ひるまないが、重なると膝をつく */
function sturdy(a,d,dmg){d.pz=(d.pz||0)+dmg;if(d.pz<(d.rm?20:27)){d.combo=0;G.stop=Math.min(G.stop,3);d.vx*=.2;d.vz*=.2;return}d.pz=d.rm?-16:-24;d.combo=0;G.hz=G.hz.filter(h=>h.t>=h.su&&!h.om);d.sw=0;d.hide=0;d.set('daze',d.rm?74:96);d.kneel=1;d.anim([[10,'knee','out'],[d.n-18,'knee'],[d.n,d.idle]]);G.slow=.4;G.slowT=20;G.shake=.06;noise(d.x,d.z,22);wipeTo(d,a.field,36);Snd.play('land',.9);Snd.play('v_noise',.4);say(a,'膝をつく')}
/** 光の刃の長さ */
function beamTick(f){const m=f.mv,on=f.st==='attack'&&m.beam&&!f.hide&&f.f>=m.su-9&&f.f<m.su+m.ac+7,w=on?Math.max(0,m.reach-.95)*(m.ray?Math.min(1,Math.max(0,(f.f-m.su+4)/5)):1):f.rm&&f.st!=='daze'?.5:.10;f.beamL=(f.beamL||0)+(w-(f.beamL||0))*(on?.42:.22)}
const pjPace=[1,.60,.78,.92,1.05];
CHARS.s10.brain=f=>{const o=other(f),i=f.in,V=f.lv||2,q=pjPace[V],ai=f.ai||(f.ai={w:50,sd:1,last:''}),d=distance(f,o),b=fwd(bearing(f,o)),go=(v,s=0)=>{i.mx=b[0]*v-b[1]*s;i.mz=b[1]*v+b[0]*s},R=Math.random;i.mx=i.mz=0;i.g=0;
 if(f.st==='attack'){const m=f.mv;if(f.f===m.su+m.ac+4&&m.nx&&(f.hit||R()<.35+.25*q)&&o.st!=='down')swing(f,m.nx);return 1}if(!f.free)return 1;
 if(f.rm){ // 抹消のあいだ：中央から回る光の十字を出し続ける
  const l=Math.hypot(f.x,f.z);if(l>.3){i.mx=-f.x/l;i.mz=-f.z/l}if(--ai.w<=0){const n=ai.n=(ai.n||0)+1;if(n%4===0){f.attack('PQ');ai.w=60}else if(n%4===2){f.attack('PC');ai.w=70}else if(d<1.9&&n%2){swing(f,'PA1');ai.w=50}else{f.attack('PC');f.spin=1;ai.w=150}ai.w/=q}return 1}
 if(--ai.w>0){if(d<1.7)go(-.55,ai.sd);else if(d>3.4)go(.9,ai.sd*.3);else go(.05,ai.sd*.5);return 1}
 const h=f.hp/f.max,L=[['PA1',d<2.6?5:d<3.6?2:0],['PT',d>1.8?3.2:.4],['PC',2.6],['PQ',h<.85?d<3?2.2:1:.6],['PB',h<.75?2.6:.8],['PR',h<.6?2.4:0]].filter(v=>v[0]!==ai.last);let s=R()*L.reduce((a,v)=>a+v[1],0),n='PA1';for(const[k,w]of L){s-=w;if(s<=0){n=k;break}}ai.last=n;ai.sd=R()<.5?-1:1;ai.w=rnd(38,72)/q*(h<.5?.8:1);swing(f,n);return 1};
/** 光の長さを決めて斬る */
function swing(f,n){const d=distance(f,other(f)),m=MOVES[n];f.attack(n);if(m.beam&&!m.ray)f.mv={...m,reach:clamp(d+.45,m.reach,n==='PA3'?4.6:3.7)}}
/** 構えたあとに光を置く */
function castTick(f){const n=f.mn,m=f.mv,o=other(f),q=pjPace[f.lv||2],h=f.hp/f.max;if(f.f!==m.su)return;
 if(n==='PC'){if(f.spin){f.spin=0;cross_(f,f.x,f.z,rnd(0,90),Math.round(54/q),{om:(Math.random()<.5?-1:1)*(.50+.12*q),ac:190,w:.24,dmg:8,snd:1});return}const y=rnd(0,90),su=Math.round(46/q);cross_(f,o.x,o.z,y,su);if(h<.75||f.rm)cross_(f,o.x+rnd(-.5,.5),o.z+rnd(-.5,.5),y+45,su+Math.round(34/q));if(h<.45&&!f.rm)cross_(f,f.x,f.z,y+20,su+Math.round(68/q));Snd.play('ring',.7,.8)}
 else if(n==='PR'){const N=Math.round(5+q*4);for(let k=0;k<N;k++){const a=rnd(0,360),r=k%3?rnd(.4,2.6):0,e=fwd(a);let x=o.x+e[0]*r,z=o.z+e[1]*r;const l=Math.hypot(x,z);if(l>EDGE-.4){x*=(EDGE-.4)/l;z*=(EDGE-.4)/l}hz({k:'spot',own:f,x,z,w:.62,su:Math.round((44+k*9)/q),dmg:9,ac:6})}Snd.play('ring',.7,1.1)}
 else if(n==='PQ'){hz({k:'ring',own:f,x:f.x,z:f.z,v:.085+.02*q,su:1,dmg:10,down:1});if(h<.5)hz({k:'ring',own:f,x:f.x,z:f.z,v:.085+.02*q,su:Math.round(42/q),dmg:10,down:1});chips([f.x,.05,f.z],16,'#8d7650',2.4,.026)}}
/** 世界の抹消。時間内に倒しきれないと、すべて消える */
function sudo(f){f.rm=1;f.sdT=0;f.sdL=[0,42,36,30,27][f.lv||2]*60;f.sw=0;f.pz=0;f.hide=0;G.hz=[];noise(f.x,f.z,24);f.x=f.z=0;f.vx=f.vz=0;f.bal=0;f.ai=null;f.fld='#efe6cf';f.trc=hex('#fff0bf');f.yaw=bearing(f,G.fs[0]);f.set('merge',130);f.anim([[24,'pjs','out'],[116,'pjs'],[130,f.idle]]);for(const c of f.cloth)c.ready=false;const a=G.fs[0],l=distance(a,f);if(l<2.4){const u=l>.05?[a.x/l,a.z/l]:[1,0];a.push(u,.22)}G.slow=.5;G.slowT=40;G.shake=.12;wipeTo(f,'#f6f3ea',110);for(let i=0;i<4;i++)ripple(0,0,1);Snd.play('final',.9,.7);Snd.play('v_noise',.9);G.term={t:0};$('term').hidden=false}
function pajenTick(f){beamTick(f);if(f.st==='pass'&&f.f>26)f.toIdle();if(f.st==='attack'&&f.mv.blink)blink(f);else if(f.st!=='attack')f.hide=0;if(f.st==='attack'&&!f.mv.beam)castTick(f);const up=f.st==='merge'&&f.rm?.55:f.rm&&f.free?.16:f.free?.03:0;if(f.st!=='dead'&&f.st!=='down'){f.air+=(up-f.air)*.07;f.va=0;if(f.air<.004)f.air=0}
 if(G.mode!=='fight'||f.st==='dead')return;if(!f.rm&&f.hp<f.max*.33&&f.st!=='merge'&&f.st!=='pass'){sudo(f);return}if(f.rm&&f.st!=='merge'&&G.fs[0].st!=='dead'&&++f.sdT>=f.sdL)erase(f)}
/** 時間切れ：真っ白な虚無だけが残る */
function erase(f){const a=G.fs[0];G.hz=[];if(G.watch){fallen(a,null,[0,0],170);a.hide=1;$('white').className='on';banner('すべて、消えた',110);Snd.play('v_noise',1);f.set('idle');return}a.hp=0;a.flash=1;G.mode='ko';G.tf=0;G.last=f;G.erased=1;G.stop=0;G.slow=.6;G.slowT=60;f.set('idle');$('white').className='on';Snd.play('v_noise',1);Snd.play('final',1,.6);Snd.duck(.04,.3)}
/** 十人目の光に対する、CPUのかわし方 */
function danger(f,L){const i=f.in,ok=f.free||f.st==='guard';if(!ok)return 0;{const o=other(f),m=o.mv;if(m?.blink&&o.st==='attack'){const n=m.su-o.f;if(n>0&&n<15){if(o.bk!==m.su-o.f+G.tf){o.bk=m.su-o.f+G.tf;o.br=Math.random()}if(o.br<L.gd*.45){i.mx=i.mz=0;i.g=1;return 1}if(o.br<L.gd*.9&&n<7){const b=fwd(bearing(f,o)+100);i.mx=b[0];i.mz=b[1];i.pD=3;i.g=0;return 1}if(o.br<L.gd*.9){i.g=0;return 1}}}}for(const h of G.hz){if(h.own.side===f.side)continue;const n=h.t-h.su,dx=f.x-h.x,dz=f.z-h.z,g=Math.hypot(dx,dz)+1e-6;h.ok??=Math.random()<L.gd*.96;if(!h.ok)continue;const out=(x,z,ds)=>{const l=Math.hypot(x,z)+1e-6;i.mx=x/l;i.mz=z/l;i.g=0;if(ds)i.pD=3;return 1};
  if(h.k==='line'){if(n>=h.ac)continue;const e=fwd(h.yaw),b=-dx*e[1]+dz*e[0],s=b>=0?1:-1,a=dx*e[0]+dz*e[1];if(h.om){if(n<-14)continue;const sg=a>=0?1:-1,gap=b*sg*Math.sign(h.om);if(g>.9&&gap>-.05&&gap<.62)return out(e[1]*sg*Math.sign(h.om),-e[0]*sg*Math.sign(h.om),1);continue}if(Math.abs(b)<h.w+.32)return out(-e[1]*s,e[0]*s,n>-9)}
  else if(h.k==='ring'){if(n>=0&&g-n*h.v<.62&&g-n*h.v>0)return out(-dx,-dz,1)}
  else if(n<5&&g<h.w+.32&&n>-34)return out(dx,dz,n>-8)}
 for(const q of G.fs)if(q.side!==f.side&&aimed(q)&&q!==other(f)||q.side!==f.side&&q.mv?.burst&&aimed(q)){const n=q.mv.su-q.f;if(n<9&&n>-14&&Math.abs(wrap(bearing(q,f)-q.yaw))<8){if(q.sk!==q.f-q.f%60){q.sk=0}if(Math.random()<L.gd*.22){const u=fwd(q.yaw+90),s=Math.random()<.5?1:-1;i.mx=u[0]*s;i.mz=u[1]*s;i.pD=3;i.g=0;return 1}}}
 return 0}

/* ===== 見た目 ===== */
const LC=hex('#ffa324'),LW=hex('#fff3cf'),LK=hex('#1a181b');
/** 光・狙いの線・■・目元の黒い帯 */
function lights(L){const Rr=G.R.right||[0,0,1],E=G.R.eye||[0,1,3],y=.016,flat=(x,z,e,a,b,w,c,al)=>{const s=[-e[1]*w,0,e[0]*w],p=(t,k)=>[x+e[0]*t+s[0]*k,y,z+e[1]*t+s[2]*k];const n=Math.max(1,Math.ceil((b-a)/5));for(let i=0;i<n;i++){const t0=mix(a,b,i/n),t1=mix(a,b,(i+1)/n);L.push({quad:[p(t0,-1),p(t0,1),p(t1,1),p(t1,-1)],c,a:al})}},beam=(a,b,w,c,al,w1=w)=>{const v=sub(b,a),m=mul(add(a,b),.5),s=nz(cross(v,sub(E,m))),k=mul(s,w),j=mul(s,w1);L.push({quad:[sub(a,k),add(a,k),add(b,j),sub(b,j)],c,a:al})};
 for(const h of G.hz){const n=h.t-h.su;if(h.k==='line'){const e=fwd(h.yaw),A=Math.max(h.a0,-13),B=Math.min(h.a1,13);if(n<0){const u=h.t/h.su;flat(h.x,h.z,e,A,B,h.w,LC,.12+.26*u*u);flat(h.x,h.z,e,A,B,.022,LW,.5+.4*u)}else{const k=n<h.ac?1:1-(n-h.ac)/8,w=h.w*(1+.5*(n<3?1:0));flat(h.x,h.z,e,A,B,w*1.5,LC,-.95*k);flat(h.x,h.z,e,A,B,w*.72,LW,-.98*k);for(const t of h.om?[-3.4,3.4]:[-4.5,0,4.5]){const c=[h.x+e[0]*t,0,h.z+e[1]*t],hh=h.om?.9:1.5;const s=[e[0]*(h.om?3.4:2.3),0,e[1]*(h.om?3.4:2.3)];L.push({quad:[[c[0]-s[0],0,c[2]-s[2]],[c[0]-s[0],hh,c[2]-s[2]],[c[0]+s[0],hh,c[2]+s[2]],[c[0]+s[0],0,c[2]+s[2]]],c:LC,a:-.42*k,up:1})}}}
  else if(h.k==='ring'){if(n<0)continue;const r=n*h.v,N=40;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(t,q)=>[h.x+Math.cos(t)*q,y,h.z+Math.sin(t)*q],w=.26,f=Math.max(0,1-Math.max(0,r-EDGE)/1.4);L.push({quad:[p(a,Math.max(0,r-w)),p(a,r+w),p(b,r+w),p(b,Math.max(0,r-w))],c:LC,a:-.95*f});L.push({quad:[p(a,Math.max(0,r-w*.45)),p(a,r+w*.45),p(b,r+w*.45),p(b,Math.max(0,r-w*.45))],c:LW,a:-.95*f})}}
  else{const u=Math.min(1,h.t/h.su);if(n<0){L.push({p:[h.x,.014,h.z],s:h.w,c:LC,a:.12+.24*u,flat:1});L.push({p:[h.x,.017,h.z],s:h.w*u,c:LC,a:.16+.2*u,flat:1})}else{const k=1-n/(h.ac+8);L.push({p:[h.x,.018,h.z],s:h.w*1.35,c:LC,a:-.95*k,flat:1});beam([h.x,0,h.z],[h.x,5,h.z],h.w*.85*k,LC,-.9*k);beam([h.x,0,h.z],[h.x,5,h.z],h.w*.40*k,LW,-.98*k)}}}
 for(const f of G.fs){if(f.hide)continue;
  if(aimed(f)&&G.mode==='fight'){const n=f.mv.su-f.f,u=fwd(f.yaw),k=n<14?1:.55;if(f.mv.ray===2){flat(f.x,f.z,u,.5,f.mv.reach,.13,LC,.16+.30*(1-Math.max(0,n)/36));flat(f.x,f.z,u,.5,f.mv.reach,.018,LW,.8)}else if(n>0){const m=f.body.mz||[f.x,1.35,f.z];beam(m,[m[0]+u[0]*9,m[1]-.35,m[2]+u[1]*9],n<14?.012:.007,hex('#ff4a24'),k)}}
  if(f.sp==='pajen'&&f.st!=='dead'){const b=f.body,rz=f.st==='attack'&&f.mv.ray===2&&f.f>=f.mv.su-3&&f.f<f.mv.su+f.mv.ac+8,fw=fwd(f.yaw),d=rz?nz([fw[0],-.03,fw[1]]):nz(sub(b.b1,b.b0)),l=f.beamL||0,B1=rz?add(b.b0,mul(d,.70)):b.b1,e=add(B1,mul(d,l)),a=add(b.b0,mul(d,.03)),fl=.92+.08*Math.sin(G.t*37);beam(a,e,(.075+.03*Math.min(1,l))*fl,LC,-.62);beam(e,add(e,mul(d,.16)),(.075+.03*Math.min(1,l))*fl,LC,-.62,.004);if(l>.14){const z=sub(B1,mul(d,.06));beam(z,e,.052*fl,LC,-.95);beam(e,add(e,mul(d,.12)),.052*fl,LC,-.95,.003);beam(z,e,.024*fl,LW,-1);beam(e,add(e,mul(d,.09)),.024*fl,LW,-1,.002)}
   for(const s of[0,1]){let p=null;const S=nz(cross(d,[.2,1,.1])),T=cross(d,S);for(let i=0;i<=18;i++){const v=i/18,q=G.t*3.2+s*3.14+v*5,r=.16*Math.sin(v*Math.PI)*(1+.2*Math.sin(G.t*2)),x=add(add(add(b.b0,mul(d,v*(.42+l*.8))),mul(S,Math.cos(q)*r)),mul(T,Math.sin(q)*r));if(p)beam(p,x,.012,LC,-.85);p=x}}
   if(Math.random()<.5&&G.bits.length<90)G.bits.push({p:add(b.b0,mul(d,rnd(0,.4+l))),v:[rnd(-.2,.2),rnd(.1,.5),rnd(-.2,.2)],a:.78,w:0,s:rnd(.006,.013),k:1,t:0,l:rnd(.25,.6),col:LC,g:-.3});
   const M=b.M.head,c=b.P.head,at=(x,Y,z)=>add(c,mv(M,[x,Y,z])),n=Math.floor(G.t*14);for(let i=0;i<6;i++){const r=k=>{const v=Math.sin((n+i*7.3)*12.9+k*78.2)*43758.5;return v-Math.floor(v)},w=.040+.055*r(1),h=.0048+.0075*r(2),Y=.150+(i-2.5)*.0098,z0=(r(3)-.5)*.09,X=.122-Math.abs(z0)*.12;L.push({quad:[at(X,Y-h,z0-w),at(X,Y+h,z0-w),at(X,Y+h,z0+w),at(X,Y-h,z0+w)],c:LK,a:1})}}
  if(f.sp==='moi'&&f.st!=='dead'){const b=f.body,M=b.M.head,c=b.P.head,at=(x,Y,z)=>add(c,mv(M,[x,Y,z])),p=.9+.1*Math.sin(G.t*9);for(const s of[-1,1]){const q=.0105*p,z=s*.034;for(const[r,C,a]of[[3.4,LC,-.75],[1,hex('#ffb226'),1],[.42,LW,1]])L.push({quad:[at(.127,.140-q*r,z-q*r),at(.127,.140+q*r,z-q*r),at(.127,.140+q*r,z+q*r),at(.127,.140-q*r,z+q*r)],c:C,a,sq:r>2})}}}
 return L}
/** 隊旗 */
const HATA=Array.from({length:6},(_,i)=>{const a=(i+.5)/6*2*Math.PI,c=Math.cos(a),s=Math.sin(a),R=12.6,k=.68;return new Float32Array([-s*k,0,-c,c*R+s*.75,0,k,0,2.04,c*k,0,-s,s*R-c*.75])});
const GQ='█▓▒░■□▚▞#/_01';
/** 名前に入るノイズ */
function glitch(s,p){return[...s].map(c=>c==='・'?c:c==='■'?(Math.random()<.25?GQ[Math.floor(Math.random()*7)]:c):Math.random()<p?GQ[Math.floor(Math.random()*GQ.length)]:c).join('')}
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function noiseHud(){const f=G.fs[1],on=!!(f&&f.c.noise&&G.kumi),e=$('nm1');e.classList.toggle('noise',on);if(on&&!calmMotion){const n=Math.floor(G.t*12);if(G.nz!==n){G.nz=n;const b=Math.sin(n*.37)+Math.sin(n*.11)>1.1;e.textContent=glitch(f.c.name,b?.45:f.sp==='pajen'?.08:.04);if(G.msgT>0&&/■/.test(G.msg||''))$('banner').textContent=glitch(G.msg,.16)}}
 const s=f&&f.rm&&G.kumi&&G.mode==='fight';G.R.vd=s?mix(1.7,15,Math.pow(1-f.sdT/f.sdL,.85)):99;const w=$('term');if(s||G.term){if(s){const u=f.sdT/f.sdL,n=Math.floor(u*16),st=f.st==='merge',ty='SUDO_RM_RF_ALL'.slice(0,st?Math.floor(f.f/5):14);w.firstElementChild.textContent='> '+ty+(Math.floor(G.t*3)%2?'_':' ');w.lastElementChild.textContent=st?'':'█'.repeat(n)+'░'.repeat(16-n)+' '+String(Math.floor(u*100)).padStart(2,'0')+'%'}else{G.term=null;w.hidden=true}}}
/** 組み手が終わったとき、始まるとき */
function guardReset(){G.hz=[];G.lit=null;G.term=null;G.erased=0;G.R.vd=99;$('term').hidden=true;$('white').className='';mate()}
boot();
