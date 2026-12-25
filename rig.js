// 骨格・IK・布。座標: x=前(右), y=上, z=手前。ポーズは「進む向き」を基準に書く
'use strict';
const D=Math.PI/180,BN=MODEL.bones,BI={};BN.forEach((n,i)=>BI[n]=i);
const J=MODEL.J,UA=.285,FA=.265,TH=.44,SH=.43;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),nz=a=>{const l=len(a)+1e-9;return[a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>x<a?a:x>b?b:x;
// 行列は行優先の9要素
const mm=(a,b)=>[a[0]*b[0]+a[1]*b[3]+a[2]*b[6],a[0]*b[1]+a[1]*b[4]+a[2]*b[7],a[0]*b[2]+a[1]*b[5]+a[2]*b[8],a[3]*b[0]+a[4]*b[3]+a[5]*b[6],a[3]*b[1]+a[4]*b[4]+a[5]*b[7],a[3]*b[2]+a[4]*b[5]+a[5]*b[8],a[6]*b[0]+a[7]*b[3]+a[8]*b[6],a[6]*b[1]+a[7]*b[4]+a[8]*b[7],a[6]*b[2]+a[7]*b[5]+a[8]*b[8]];
const mv=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]];
const tr=a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]];
const Ry=d=>{const c=Math.cos(d),s=Math.sin(d);return[c,0,-s,0,1,0,s,0,c]},Rp=p=>{const c=Math.cos(p),s=Math.sin(p);return[c,s,0,-s,c,0,0,0,1]},Rr=r=>{const c=Math.cos(r),s=Math.sin(r);return[1,0,0,0,c,-s,0,s,c]};
const Eu=(y,p,r)=>mm(mm(Ry(y*D),Rp(p*D)),Rr(r*D));
function frame(d,p){d=nz(d);const k=dot(p,d);p=[p[0]-d[0]*k,p[1]-d[1]*k,p[2]-d[2]*k];p=len(p)>1e-5?nz(p):nz(cross(d,[.3,.2,1]));const c=cross(d,p);return[d[0],p[0],c[0],d[1],p[1],c[1],d[2],p[2],c[2]]}
function blend(a,b,k){let x=[],y=[];for(let i=0;i<3;i++){x.push(mix(a[i*3],b[i*3],k));y.push(mix(a[i*3+1],b[i*3+1],k))}x=nz(x);const q=dot(x,y);y=nz([y[0]-x[0]*q,y[1]-x[1]*q,y[2]-x[2]*q]);const z=cross(x,y);return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]]}
const RFA={},RFL={};for(const s of'LR'){RFA[s]=tr(frame(sub(J['ha'+s],J['ua'+s]),[-1,0,0]));RFL[s]=tr(frame(sub(J['ft'+s],J['th'+s]),[1,0,0]))}
function ik(a,t,l1,l2,pole){let v=sub(t,a);const d=len(v),m=Math.min(d,(l1+l2)*.997),u=mul(v,1/(d+1e-9));t=add(a,mul(u,m));const k=dot(pole,u),p=nz([pole[0]-u[0]*k,pole[1]-u[1]*k,pole[2]-u[2]*k]),x=(l1*l1-l2*l2+m*m)/(2*m+1e-9),h=Math.sqrt(Math.max(0,l1*l1-x*x));return[add(add(a,mul(u,x)),mul(p,h)),t,p]}
const SJ=sub(J.spine,J.pelvis),CJ=sub(J.chest,J.spine),HJ=sub(J.head,J.chest);

// ---- ポーズ → 31要素の配列（手は肩からのベクトル）
const DEF={h:.9,pel:[0,0,0],ch:[0,0,0],hd:[0,0,0],hR:[.1,.92,.3],hL:[.1,.92,-.3],bR:[1,-.3,0],bL:[1,-.3,0],eR:[-.5,-.7,.5],eL:[-.5,-.7,-.5],fR:[0,.12,8],fL:[0,-.12,-8]};
const SWAP={hR:'hL',hL:'hR',bR:'bL',bL:'bR',eR:'eL',eL:'eR',fR:'fL',fL:'fR'};
function mirror(p){const o={};for(const n in p){const v=p[n];if(SWAP[n]){const q=v.slice();if(n[0]==='f'){q[1]=-q[1];q[2]=-(q[2]||0)}else q[2]=-q[2];o[SWAP[n]]=q}else if(n==='pel'||n==='ch'||n==='hd')o[n]=[-v[0],v[1],-v[2]];else o[n]=v}return o}
function shoulder(p,s){const rp=Eu(...p.pel),rc=Eu(...p.ch);let q=[0,p.h,0];q=add(q,mv(rp,SJ));q=add(q,mv(blend(rp,rc,.5),CJ));return add(q,mv(rc,sub(J['ua'+s],J.chest)))}
function bake(p){p={...DEF,...p};const f=x=>[x[0],x[1],(x[2]||0)*D,x[3]||0,(x[4]||0)*D];return{free:p.free||0,v:[0,0,p.h,0,...p.pel,...p.ch,...p.hd,...sub(p.hR,shoulder(p,'R')),...sub(p.hL,shoulder(p,'L')),...nz(p.bR),...nz(p.bL),...nz(p.eR),...nz(p.eL)],fR:f(p.fR),fL:f(p.fL)}}
function lerpPose(a,b,e){const o=new Array(31);for(let i=0;i<13;i++)o[i]=mix(a.v[i],b.v[i],e);for(let q=13;q<31;q+=3){const x=[a.v[q],a.v[q+1],a.v[q+2]],y=[b.v[q],b.v[q+1],b.v[q+2]],lx=len(x)+1e-9,ly=len(y)+1e-9,c=clamp(dot(x,y)/lx/ly,-1,1),w=Math.acos(c),l=mix(lx,ly,e);for(let k=0;k<3;k++)o[q+k]=w>.02&&w<3.05?(Math.sin((1-e)*w)*x[k]/lx+Math.sin(e*w)*y[k]/ly)/Math.sin(w)*l:mix(x[k],y[k],e)}const f=n=>a[n].map((v,i)=>mix(v,b[n][i],e));return{v:o,fR:f('fR'),fL:f('fL'),free:b.free}}
const FREQ=[9,9,9,7, 8,8,8, 7,7,7, 5.5,5.5,5.5, 8,8,8,8,8,8, 8,8,8,8,8,8, 5,5,5,5,5,5],ZETA=[.95,.95,.95,.95,.85,.85,.85,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.72,.72,.72,.72,.72,.72,1,1,1,1,1,1];

// ---- 1体ぶんの体
class Body{
 constructor(x,yaw,pose,wp,z=0){this.wp=wp;this.s=pose.v.slice();this.s[0]=x;this.s[1]=z;this.s[3]=yaw;this.vel=new Array(31).fill(0);this.air=0;this.P={};this.M={};this.H={};this.Q=new Float32Array(16*12);this.t=0;this.onStep=null;
  this.feet={};for(const s of'RL'){const f=this.ftarget(pose['f'+s],x,yaw,z);this.feet[s]={x:f[0],z:f[1],y:f[2],l:f[3],p:f[4],a:null}}this.solve()}
 ftarget(f,x,yaw,z){const c=Math.cos(yaw*D),s=Math.sin(yaw*D);return[x+f[0]*c-f[1]*s,z+f[0]*s+f[1]*c,yaw*D+f[2],f[3],f[4]]}
 /** dt秒進める。x,yaw=目標の位置と向き */
 update(dt,x,yaw,pose,fr,z=0){this.t+=dt;const T=pose.v,n=Math.max(1,Math.round(dt*240)),h=dt/n;
  for(let k=0;k<n;k++)for(let i=0;i<31;i++){const w=2*Math.PI*FREQ[i]*(i<4?1.25:fr),g=i===0?x:i===3?yaw:i===1?z:T[i];this.vel[i]+=h*(w*w*(g-this.s[i])-2*ZETA[i]*w*this.vel[i]);this.s[i]+=h*this.vel[i]}
  this.steps(dt,x,yaw,pose,z);this.solve()}
 steps(dt,x,yaw,pose,z){const vx=this.vel[0],vz=this.vel[1],sp=Math.hypot(vx,vz),ld=Math.min(.24,sp*.10)/(sp+1e-6),run=sp>.6;for(const s of'RL'){const f=this.feet[s],o=this.feet[s==='R'?'L':'R'],g=this.ftarget(pose['f'+s],x,yaw,z);
   if(pose.free){const k=1-Math.exp(-dt*(pose.free>1?42:16));f.x+=(g[0]-f.x)*k;f.z+=(g[1]-f.z)*k;f.y+=(g[2]-f.y)*k;f.l+=(g[3]-f.l)*k;f.p+=(g[4]-f.p)*k;f.a=null;continue}
   const lx=run?vx*ld:0,lz=run?vz*ld:0,d=Math.hypot(g[0]+lx-f.x,g[1]+lz-f.z),tw=Math.abs(Math.atan2(Math.sin(g[2]-f.y),Math.cos(g[2]-f.y)));
   if(!f.a){f.l*=.6;f.p+=(g[4]-f.p)*Math.min(1,dt*14);if((d>(run?2*Math.hypot(lx,lz)*.9+.08:sp>.3?.20:.07)||tw>.6)&&(!o.a||d>.62||o.a.u>.75)){f.a={u:0,x:f.x,z:f.z,y:f.y,d:d>.6?.13:.17}}}
   else{const a=f.a;a.u+=dt/a.d;const u=Math.min(1,a.u),e=u*u*(3-2*u),tx=g[0]+(run?lx:vx*(1-u)*.10),tz=g[1]+(run?lz:vz*(1-u)*.10);f.x=mix(a.x,tx,e);f.z=mix(a.z,tz,e);let dy=g[2]-a.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.y=a.y+dy*e;const up=4*e*(1-e);f.l=up*Math.min(.13,.05+.14*d+.04);f.p=mix(f.p,g[4]+up*.35,.5);if(u>=1){f.a=null;f.l=0;if(this.onStep)this.onStep(f.x,f.z)}}}}
 solve(){const o=this.s,P=this.P,M=this.M,Y=Ry(o[3]*D),br=Math.sin(this.t*2.3);
  const Rl=mm(Y,Eu(o[4],o[5],o[6])),Rc=mm(Y,Eu(o[7],o[8]+br*.9,o[9])),Rs=blend(Rl,Rc,.5),Rh=mm(Y,Eu(o[10],o[11],o[12]));
  const pel=[o[0],o[2]+br*.004+this.air,o[1]],sp=add(pel,mv(Rl,SJ)),ch=add(sp,mv(Rs,CJ)),hd=add(ch,mv(Rc,HJ));P.pelvis=pel;P.spine=sp;P.chest=ch;P.head=hd;M.pelvis=Rl;M.spine=Rs;M.chest=Rc;M.head=blend(Rc,Rh,.88);
  let k=0;for(const s of'RL'){let sh=add(ch,mv(Rc,sub(J['ua'+s],J.chest)));const v=mv(Y,[o[13+k],o[14+k],o[15+k]]),l=len(v),tg=add(sh,v);sh=add(sh,mul(nz(v),.045*clamp((l-.38)/.16,0,1)));
   const[el,wr,pp]=ik(sh,tg,UA,FA,mv(Y,[o[25+k],o[26+k],o[27+k]]));P['ua'+s]=sh;P['fa'+s]=el;P['ha'+s]=wr;M['ua'+s]=mm(frame(sub(el,sh),pp),RFA[s]);const fo=nz(sub(wr,el));M['fa'+s]=mm(frame(fo,pp),RFA[s]);
   const b=nz(mv(Y,[o[19+k],o[20+k],o[21+k]])),q=dot(fo,b);let X=[fo[0]-b[0]*q,fo[1]-b[1]*q,fo[2]-b[2]*q];const lx=len(X),up=mv(Rc,[1,0,0]),uq=dot(up,b),z=Math.max(0,.35-lx);X=nz([X[0]+(up[0]-b[0]*uq)*z,X[1]+(up[1]-b[1]*uq)*z,X[2]+(up[2]-b[2]*uq)*z]);const Y_=this.rev&&s===this.wp?mul(b,-1):b,Z=cross(X,Y_);M['ha'+s]=[X[0],Y_[0],Z[0],X[1],Y_[1],Z[1],X[2],Y_[2],Z[2]];if(s===this.wp){const g=add(wr,mv(M['ha'+s],[.072,0,.024*(s==='L'?1:-1)]));this.b0=add(g,mul(b,.08));this.b1=add(g,mul(b,this.tip||.392))}k+=3}
  for(const s of'RL'){const f=this.feet[s],Rf=Ry(f.y),hip=add(pel,mv(Rl,sub(J['th'+s],J.pelvis))),ball=add([f.x,f.l+.03,f.z],mv(Rf,[.11,0,0])),ank=p=>{const r=mv(mm(Rf,Rp(p)),[.11,-.055,0]);return sub(ball,r)},mx=(TH+SH)*.992;let ph=f.p;
   if(len(sub(ank(ph),hip))>mx){let lo=ph,hi=1.25;if(len(sub(ank(hi),hip))>mx)ph=hi;else{for(let i=0;i<10;i++){const m=(lo+hi)/2;if(len(sub(ank(m),hip))>mx)lo=m;else hi=m}ph=hi}}
   const a=mv(Rf,[1,.25,0]),b=mv(Rl,[1,0,0]),[kn,an,pp]=ik(hip,ank(ph),TH,SH,[a[0]*.8+b[0]*.5,a[1]*.8+b[1]*.5,a[2]*.8+b[2]*.5]);P['th'+s]=hip;P['sh'+s]=kn;P['ft'+s]=an;M['th'+s]=mm(frame(sub(kn,hip),pp),RFL[s]);M['sh'+s]=mm(frame(sub(an,kn),pp),RFL[s]);M['ft'+s]=mm(Rf,Rp(ph))}
  BN.forEach((n,i)=>{const R=M[n],p=P[n],r=mv(R,J[n]),Q=this.Q,q=i*12;Q[q]=R[0];Q[q+1]=R[1];Q[q+2]=R[2];Q[q+3]=p[0]-r[0];Q[q+4]=R[3];Q[q+5]=R[4];Q[q+6]=R[5];Q[q+7]=p[1]-r[1];Q[q+8]=R[6];Q[q+9]=R[7];Q[q+10]=R[8];Q[q+11]=p[2]-r[2]})}
 hairCaps(){const P=this.P,up=mv(this.M.head,[0,.14,0]);return[[P.chest,add(P.head,mul(up,.3)),.10],[P.uaL,P.uaR,.082],[add(P.head,mul(up,.8)),add(P.head,up),.105]]}
 capsules(){const P=this.P,c=[];for(const s of'LR')c.push([P['th'+s],P['sh'+s],.112],[P['sh'+s],P['ft'+s],.084]);c.push([P.pelvis,P.chest,.135]);if(this.sy)c.push(this.sy);return c}}

// ---- 布（格子の質点。上の1行を骨に固定）
class Cloth{
 constructor(bone,pts,dirs,ny,rowW,len_,col){this.bone=bone;this.pts=pts;this.dirs=dirs;this.nx=pts.length;this.ny=ny;this.w=rowW;this.l=len_/(ny-1);this.col=col;const n=this.nx*ny;this.x=new Float32Array(n*3);this.p=new Float32Array(n*3);this.n=new Float32Array(n*3);const t=[];for(let y=0;y<ny-1;y++)for(let u=0;u<this.nx-1;u++){const a=y*this.nx+u;t.push(a,a+1,a+this.nx,a+1,a+this.nx+1,a+this.nx)}this.t=t;this.ready=false}
 pins(b){const R=b.M[this.bone],p=b.P[this.bone];return this.pts.map(q=>add(p,mv(R,q)))}
 reset(b){const pin=this.pins(b),R=b.M[this.bone];for(let y=0;y<this.ny;y++)for(let u=0;u<this.nx;u++){const d=mv(R,this.dirs[u]),i=(y*this.nx+u)*3,g=this.rest?add(b.P[this.bone],mv(R,this.rest[y][u])):0;for(let k=0;k<3;k++)this.x[i+k]=this.p[i+k]=g?g[k]:pin[u][k]+d[k]*this.l*(this.k?this.k[u]:1)*y}this.ready=true}
 link(i,j,L,s){const x=this.x,n=this.free?0:this.nx;i*=3;j*=3;const a=x[j]-x[i],b=x[j+1]-x[i+1],c=x[j+2]-x[i+2],d=Math.sqrt(a*a+b*b+c*c)+1e-9,f=(d-L)/d*s,pi=i<n*3,pj=j<n*3,wa=pi?0:pj?1:.5,wb=pj?0:pi?1:.5;x[i]+=a*f*wa;x[i+1]+=b*f*wa;x[i+2]+=c*f*wa;x[j]-=a*f*wb;x[j+1]-=b*f*wb;x[j+2]-=c*f*wb}
 step(b,caps,dt){if(!this.ready)this.reset(b);const K=this.k,pad=this.pad||0;if(this.hairy)caps=[...caps,...b.hairCaps()];{const c=b.P[this.bone],o=this.o;if(o&&len(sub(c,o))>.3){const d=sub(c,o);for(let i=0;i<this.x.length;i++){this.x[i]+=d[i%3];this.p[i]+=d[i%3]}}this.o=c.slice()}const{x,p,nx,ny}=this,N=nx*ny,g=-9.8*dt*dt,dr=1-1.5*dt;for(let i=0;i<N*3;i++){const v=clamp((x[i]-p[i])*dr,-.14,.14);p[i]=x[i];x[i]+=v+(i%3===1?g:0)}
  const pin=this.pins(b);if(this.rest){const R=b.M[this.bone],c=b.P[this.bone];for(let y=1;y<ny;y++){const k=this.mem*Math.pow(1-y/ny,1.4)+.012;for(let u=0;u<nx;u++){const g=add(c,mv(R,this.rest[y][u])),i=(y*nx+u)*3;for(let q=0;q<3;q++)x[i+q]+=(g[q]-x[i+q])*k}}}else if(this.mem){const R=b.M[this.bone],e=this.memE||.6;for(let u=0;u<nx;u++){const d=mv(R,this.dirs[u]),v=[d[0]*e,mix(-1,d[1],e),d[2]*e],l=this.l*(K?K[u]:1);for(let y=1;y<ny;y++){const i=(y*nx+u)*3,k=this.mem*(1.3-y/ny);for(let c=0;c<3;c++)x[i+c]+=(pin[u][c]+v[c]*l*y-x[i+c])*k}}}let hs,hd;for(let q=0;q<(this.it||4);q++){if(!this.free)for(let u=0;u<nx;u++){x[u*3]=pin[u][0];x[u*3+1]=pin[u][1];x[u*3+2]=pin[u][2]}
   for(let y=0;y<ny;y++)for(let u=0;u<nx;u++){const i=y*nx+u,kk=K?K[u]:1,l=this.l*kk,w=K?this.w[0]+(this.w[y]-this.w[0])*kk:this.w[y];if(y+1<ny)this.link(i,i+nx,l,1);if(u+1<nx){this.link(i,i+1,w,1);if(y+1<ny){const L=Math.hypot(w,l);this.link(i,i+nx+1,L,.35);this.link(i+1,i+nx,L,.35)}}if(y+2<ny)this.link(i,i+2*nx,l*2,.5);if(u+2<nx&&nx>3)this.link(i,i+2,w*1.97,.4)}
   if(this.loop)for(let y=1;y<ny;y++){const a=y*nx*3,b=a+(nx-1)*3;for(let c=0;c<3;c++)x[a+c]=x[b+c]=(x[a+c]+x[b+c])/2}
   if(!q&&this.hull!==undefined){hs=[];for(const n of'LR')for(const[A,B,r]of[[b.P['th'+n],b.P['sh'+n],.098],[b.P['sh'+n],b.P['ft'+n],.072]])if(A[1]-B[1]>.02)hs.push([...A,...B,r,1/(A[1]-B[1])]);for(const n of'LR'){const K=b.P['sh'+n];hs.push([K[0],K[1]+.07,K[2],K[0],K[1]-.07,K[2],.076,1/.14])}hd=this.dirs.map(d=>{const v=mv(b.M[this.bone],[d[0],0,d[2]]),l=Math.hypot(v[0],v[2])+1e-9;return[v[0]/l,v[2]/l,v[1]]})}
   for(let i=this.free?0:nx;i<N;i++){const o=i*3;for(const[A,B,r0]of caps){const r=r0+pad,bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],L=bx*bx+by*by+bz*bz+1e-9,t=clamp(((x[o]-A[0])*bx+(x[o+1]-A[1])*by+(x[o+2]-A[2])*bz)/L,0,1),dx=x[o]-A[0]-t*bx,dy=x[o+1]-A[1]-t*by,dz=x[o+2]-A[2]-t*bz,d2=dx*dx+dy*dy+dz*dz;if(d2<r*r){const d=Math.sqrt(d2)+1e-6,f=(r-d)/d;x[o]+=dx*f;x[o+1]+=dy*f;x[o+2]+=dz*f}}if(this.hull!==undefined)this.out(b.P.pelvis,hs,o,hd[i%nx]);if(x[o+1]<.012)x[o+1]=.012;if(this.max!==undefined){const m=pin[i%nx][1]+this.max*(this.k?1:0);if(x[o+1]>m)x[o+1]=m}}}
  if(this.hull!==undefined){const low=b.P.pelvis[1]<.42;for(let i=nx;i<N;i++){const d=hd[i%nx];if(low){if(d[2]>.25)this.lay(b,i*3)}else this.out(b.P.pelvis,hs,i*3,d,p)}}}
 /** 長い裾：両脚を包む形より内側へ入らないようにする */
 out(c,hs,o,d,p){const x=this.x,y=x[o+1],dx=d[0],dz=d[1];let m=-9;for(const s of hs){if(y>s[1]+.02||y<s[4]-.02)continue;const t=clamp((s[1]-y)*s[7],0,1),q=(s[0]+(s[3]-s[0])*t-c[0])*dx+(s[2]+(s[5]-s[2])*t-c[2])*dz+s[6];if(q>m)m=q}m+=this.hull;const v=(x[o]-c[0])*dx+(x[o+2]-c[2])*dz;if(v<m){const k=(m-v)*(p?1:.8);x[o]+=dx*k;x[o+2]+=dz*k;if(p){p[o]+=dx*k;p[o+2]+=dz*k}}}
 /** 倒れているとき：表側の布を脚の上にかける */
 lay(b,o){const x=this.x;for(const n of'LR')for(const[A,B,r]of[[b.P['th'+n],b.P['sh'+n],.105],[b.P['sh'+n],b.P['ft'+n],.085]]){const e=B[0]-A[0],f=B[2]-A[2],t=clamp(((x[o]-A[0])*e+(x[o+2]-A[2])*f)/(e*e+f*f+1e-9),0,1),g=Math.hypot(x[o]-A[0]-e*t,x[o+2]-A[2]-f*t);if(g<r*1.25){const y=A[1]+(B[1]-A[1])*t+r*Math.sqrt(Math.max(0,1-(g/r/1.3)**2))+this.hull*.5;if(x[o+1]<y){this.p[o+1]+=y-x[o+1];x[o+1]=y}}}}
 calc(x){const{n,nx,ny}=this;for(let y=0;y<ny;y++)for(let u=0;u<nx;u++){const l=(y*nx+Math.max(0,u-1))*3,r=(y*nx+Math.min(nx-1,u+1))*3,a=(Math.max(0,y-1)*nx+u)*3,b=(Math.min(ny-1,y+1)*nx+u)*3,e=[x[r]-x[l],x[r+1]-x[l+1],x[r+2]-x[l+2]],f=[x[b]-x[a],x[b+1]-x[a+1],x[b+2]-x[a+2]],q=nz(cross(e,f)),i=(y*nx+u)*3;n[i]=q[0];n[i+1]=q[1];n[i+2]=q[2]}}
 /** wave があれば、見た目だけにひだ（髪なら波）をつける。trim があれば縁取りの帯も作る */
 normals(){const{x,n,nx,ny}=this;this.calc(x);if(this.wave){const d=this.d||(this.d=new Float32Array(x.length));for(let y=0;y<ny;y++)for(let u=0;u<nx;u++){const i=(y*nx+u)*3,a=this.wave(u,y/(ny-1));for(let k=0;k<3;k++)d[i+k]=x[i+k]+n[i+k]*a}this.calc(d)}
  if(this.dec)for(const e of this.dec)this.map(e);const T=this.trim;if(!T)return;const X=this.d||x;T.e.forEach(([o,q],j)=>{o*=3;q*=3;const v=[X[q]-X[o],X[q+1]-X[o+1],X[q+2]-X[o+2]],f=Math.min(1,T.wd/(len(v)+1e-6));for(let k=0;k<3;k++){const nn=n[o+k];T.x[j*3+k]=X[o+k]+nn*.004-v[k]*f*.15;T.x[(T.nx+j)*3+k]=X[o+k]+v[k]*f+nn*.004;T.n[j*3+k]=T.n[(T.nx+j)*3+k]=nn}})}
 /** 布の上に貼る模様。uv は列と縦の割合、t は三角形 */
 map(e){const X=this.d||this.x,{n,nx,ny}=this;e.uv.forEach(([a,b],j)=>{const u=clamp(a,0,nx-1.001),v=b*(ny-1),i=Math.floor(u),k=clamp(Math.floor(v),0,ny-2),f=u-i,g=v-k,p=(k*nx+i)*3;for(let c=0;c<3;c++){const m=(1-g)*((1-f)*n[p+c]+f*n[p+3+c])+g*((1-f)*n[p+nx*3+c]+f*n[p+nx*3+3+c]);e.x[j*3+c]=(1-g)*((1-f)*X[p+c]+f*X[p+3+c])+g*((1-f)*X[p+nx*3+c]+f*X[p+nx*3+3+c])+m*e.o;e.n[j*3+c]=m}})}
 edge(col,wd){const{nx,ny}=this,e=[];for(let y=0;y<ny;y++)e.push([y*nx,y*nx+1]);for(let u=1;u<nx-1;u++)e.push([(ny-1)*nx+u,(ny-2)*nx+u]);for(let y=ny-1;y>=0;y--)e.push([y*nx+nx-1,y*nx+nx-2]);const m=e.length,t=[];for(let i=0;i<m-1;i++)t.push(i,i+1,i+m,i+1,i+m+1,i+m);this.trim={e,wd,nx:m,ny:2,t,col,x:new Float32Array(m*6),n:new Float32Array(m*6)};return this}}
function panel(L,a0,a1,nx,ny,col,rx=.142,rz=.17,fl=.22,y0=1.01){const pts=[],dirs=[];for(let i=0;i<nx;i++){const a=(a0+(a1-a0)*i/(nx-1))*D;pts.push([Math.cos(a)*rx,y0-J.pelvis[1],Math.sin(a)*rz]);dirs.push(nz([Math.cos(a),-1/fl,Math.sin(a)]))}let w=0;for(let i=1;i<nx;i++)w+=len(sub(pts[i],pts[i-1]));w/=nx-1;return new Cloth('pelvis',pts,dirs,ny,Array.from({length:ny},(_,i)=>w*(1+fl*1.9*i*L/(ny-1)/.45)),L,col)}
function strip(off,dir,w,L,ny,col,bone='pelvis'){const o=sub(off,J[bone]);return new Cloth(bone,[[o[0],o[1],o[2]-w/2],[o[0],o[1],o[2]+w/2]],[nz(dir),nz(dir)],ny,Array(ny).fill(w),L,col)}
const low=c=>{c.k=c.pts.map(()=>1);c.max=-.015;return c}; // 帯より上へはめくれない
const robe=pony=>[low(panel(.44,-82,82,9,6,'cl')),low(panel(.44,98,262,9,6,'cl')),strip([-.1,1.03,-.12],[-.4,-1,0],.055,.55,8,'tail'),strip([-.1,1.03,-.07],[-.5,-1,.2],.05,.44,7,'tail'),...(pony?[strip([-.135,1.70,0],[-1,-.5,0],.06,.38,8,'hair','head')]:[])];

const hem=()=>[panel(.15,14,346,18,4,'cl',.134,.160,.06,.965)];
/** コト：前の短い白いひだスカート、紺の長い裾（金の縁）、波うつ髪 */
function dress(){const C0=-.10;const S=panel(.80,-74,74,13,7,'cl',.110,.140,.27,.985),nx=S.nx;S.k=S.pts.map((_,u)=>{const a=Math.abs(u/(nx-1)*2-1);return .60+.38*Math.pow(a,1.3)});S.max=C0;S.wave=(u,v)=>(u%2?1:-1)*.026*Math.pow(v,.8)*(1-.75*Math.pow(Math.abs(u/6-1),2));
 const C=panel(.84,33,327,17,7,'top',.128,.162,.40,.985);C.pad=.050;C.max=C0;C.k=C.pts.map((_,u)=>1-.16*Math.pow(Math.abs(u/16*2-1),3));C.wave=(u,v)=>(u%2?1:-1)*.016*v;C.edge('tail',.017);
 const nh=15,pts=[],dirs=[];for(let i=0;i<nh;i++){const a=(74+212*i/(nh-1))*D,o=[Math.cos(a)*.126-.012,1.612-J.head[1],Math.sin(a)*.108];pts.push(o);dirs.push(nz([Math.cos(a)*.34,-1,Math.sin(a)*.34]))}
 const L=.92,H=new Cloth('head',pts,dirs,10,Array.from({length:10},(_,i)=>.027+.030*Math.min(1,i/5)),L,'hair');H.hairy=1;H.max=-.02;H.pad=.016;H.it=3;H.mem=.022;H.k=pts.map((_,u)=>[1,.86,.97,.80,1.02,.90][u%6]);H.wave=(u,v)=>.030*Math.sqrt(v)*Math.sin(u*2.45+v*8.5)+.012*(u%2?1:-1);return[S,C,H]}
/** サテラ：高く結んで背へ流れる金髪。輪を連ねた筒の布 */
function pony(){const nx=17,ny=10,L=.66,c=v=>[-.112-.115*Math.sin(Math.min(1,v*1.25)*Math.PI*.5)+.02*v,1.768+.050*Math.sin(Math.min(1,v*2.6)*Math.PI)-.62*Math.pow(v,1.35)-J.head[1],0],rad=v=>.020+.078*Math.pow(Math.sin(Math.PI*Math.min(1,.06+v*.94)),.75)*(1-.25*v),rest=[];
 for(let y=0;y<ny;y++){const v0=y/(ny-1),vk=u=>v0*(1-.13*(u%4===2)-.07*(u%4===0)*(u>0&&u<nx-1)),v=v0,o0=c(v),o=o0,t=nz(sub(c(Math.min(1,v+.05)),c(Math.max(0,v-.05)))),s=[0,0,1],w=cross(t,s);rest.push(Array.from({length:nx},(_,u)=>{const a=-u/(nx-1)*2*Math.PI,r=rad(v)*(1+(u%2?.22:-.16));return add(c(vk(u)),add(mul(s,Math.sin(a)*r*1.12),mul(w,Math.cos(a)*r)))}))}
 const h=new Cloth('head',rest[0],rest[0].map(()=>[-.5,-1,0]),ny,Array.from({length:ny},(_,y)=>2*Math.PI*rad(y/(ny-1))*1.08/(nx-1)),L,'hair');h.rest=rest;h.mem=.10;h.hairy=1;h.pad=.012;h.it=3;h.wave=(u,v)=>u===0||u===nx-1?0:.016*Math.sqrt(v)*Math.sin(u*1.57+v*11);const w=panel(.150,21,339,17,4,'cl',.128,.162,.26,.982);w.pad=.012;w.k=w.pts.map(()=>1);w.max=-.012;w.mem=.05;return[h,w]}
const decal=(col,o,uv,t)=>({col,o,uv,t,nx:uv.length,ny:1,x:new Float32Array(uv.length*3),n:new Float32Array(uv.length*3)});
/** セリア：炎の柄と銀の帯、ひだ飾りのついた黒いスカートと、リボンの端 */
function gown(){const nx=27,w=panel(.80,-180,180,nx,8,'cl',.120,.142,.62,1.045);w.pad=.012;w.k=w.pts.map(()=>1);w.max=-.02;w.mem=.075;w.memE=1;w.it=3;w.loop=1;w.wave=(u,v)=>(u===0||u===nx-1?0:u%2?1:-1)*.034*Math.pow(v,.9);w.dec=[];
 const F=[],T=[],tongue=(c,h,b,ph)=>{const o=F.length,N=11;for(let i=0;i<N;i++){const t=i/(N-1),m=c+.34*Math.sin(t*5.2+ph)*t,q=b*Math.pow(1-t,.8)*(.70+.30*Math.cos(t*9+ph));F.push([m-q,.885-h*t],[m+q,.885-h*t])}for(let i=0;i<N-1;i++){const a=o+i*2;T.push(a,a+1,a+2,a+1,a+3,a+2)}};
 for(let k=0;k<9;k++){const c=1.5+k*3;tongue(c,.40+.10*Math.sin(k*2.1),.40,k*1.3);tongue(c+.72,.24+.05*Math.sin(k*3.3),.28,k*2.2+1);tongue(c-.70,.20+.05*Math.cos(k*2.7),.26,k*1.9+2.4);tongue(c+1.42,.13,.18,k)}w.dec.push(decal('tail',.007,F,T));
 const band=(v0,v1,col,o,zig=0)=>{const U=[],t=[],M=(nx-1)*3;for(let i=0;i<=M;i++){const u=i/3;U.push([u,v0],[u,v1+(zig&&i%2?zig:0)])}for(let i=0;i<M;i++){const a=i*2;t.push(a,a+1,a+2,a+1,a+3,a+2)}w.dec.push(decal(col,o,U,t))};band(.895,.945,'shirt',.007);band(.960,1.075,'tie',.004,.028);
 const S=(p,d,wd,l,b='pelvis')=>{const s=strip(p,d,wd,l,7,'sash',b);s.pad=.04;return s};return[w,S([.128,1.050,.030],[.5,-1,.25],.062,.40),S([.128,1.050,-.030],[.5,-1,-.25],.062,.34),S([-.128,1.050,.034],[-.6,-1,.3],.070,.56),S([-.128,1.050,-.034],[-.6,-1,-.3],.070,.50),strip([.006,1.722,-.108],[-.2,-1,-.3],.026,.27,6,'boot','head'),strip([-.020,1.722,-.104],[-.4,-1,-.2],.026,.32,6,'boot','head')]}
/** ミオ：上着の裾。帯の下で前を合わせ、裾へ広がる */
function skirtlet(){const w=panel(.235,3,357,19,5,'top',.112,.134,.40,1.052);w.pad=.014;w.k=w.pts.map((_,u)=>1-.05*Math.pow(Math.abs(u/9-1),6));w.max=-.012;w.mem=.05;w.wave=(u,v)=>(u%2?1:-1)*.006*v;return[w]}
/** ひと房の髪。道 c(v) に沿った筒の布 */
function tress(c,rad,nx,ny,L,mem){const rest=[];for(let y=0;y<ny;y++){const v=y/(ny-1),t=nz(sub(c(Math.min(1,v+.05)),c(Math.max(0,v-.05)))),s=nz(cross(t,Math.abs(t[0])>.8?[0,0,1]:[1,0,.2])),w=cross(t,s);rest.push(Array.from({length:nx},(_,u)=>{const a=-u/(nx-1)*2*Math.PI,r=rad(v)*(1+(u%2?.20:-.14)),q=c(Math.min(1,v*(1-.10*(u%4===2)-.05*(u%4===0)*(u>0&&u<nx-1))));return add(q,add(mul(s,Math.sin(a)*r),mul(w,Math.cos(a)*r)))}))}
 const h=new Cloth('head',rest[0],rest[0].map(()=>[0,-1,0]),ny,Array.from({length:ny},(_,y)=>2*Math.PI*rad(y/(ny-1))*1.06/(nx-1)),L,'hair');h.rest=rest;h.mem=mem;h.hairy=1;h.pad=.010;h.it=3;h.wave=(u,v)=>u===0||u===nx-1?0:.011*Math.sqrt(v)*Math.sin(u*1.57+v*10);return h}
/** サヤ：臙脂の長いスカート、カーディガンの裾、二つに結んだ黒髪 */
function sayaCloth(){const nx=25,w=panel(.80,-180,180,nx,8,'cl',.106,.130,.50,1.060);w.pad=.004;w.hull=.016;w.k=w.pts.map(()=>1);w.max=-.02;w.mem=.075;w.memE=1;w.it=3;w.loop=1;w.wave=(u,v)=>(u===0||u===nx-1?0:u%2?1:-1)*.026*Math.pow(v,.8);
 const c=panel(.225,30,330,19,4,'top',.150,.186,.20,1.000);c.pad=.038;c.hull=.074;c.k=c.pts.map(()=>1);c.max=-.012;c.mem=.10;c.memE=1;c.it=3;c.edge('tie',.030);
 const H=J.head[1],R=v=>.017+.044*Math.pow(Math.sin(Math.PI*Math.min(1,.05+v*.95)),.8)*(1-.2*v);
 return[w,c,tress(v=>[.050+.098*Math.sin(Math.min(1,v*2.8)*Math.PI/2)-.012*v,1.514-.50*v-H,.092+.014*Math.sin(v*Math.PI)-.020*v],R,13,9,.52,.08),tress(v=>[-.074-.082*Math.sin(Math.min(1,v*2.6)*Math.PI/2),1.514-.54*v-H,-.088-.004*v],R,13,9,.55,.06)]}
/** 矢絣の模様。列ごとに半分ずらした矢羽根 */
function yagasuri(c,L,W,hh=.165,sl=.95){const uv=[],t=[],H=hh/L,s=sl*W*.5/L;for(let i=0;i<c.nx-1;i++)for(let k=-1;k<1/H+1;k++){const v0=k*H+(i%2)*H/2;for(const q of[0,1]){const N=3,o=uv.length;for(let j=0;j<=N;j++){const v=v0+H*.42*j/N,a=clamp(v+(q?s:0),0,1),b=clamp(v+(q?0:s),0,1);uv.push([i+q*.5,a],[i+q*.5+.5,b])}for(let j=0;j<N;j++){const a=o+j*2;if(uv[a][1]!==uv[a+2][1]||uv[a+1][1]!==uv[a+3][1])t.push(a,a+1,a+2,a+1,a+3,a+2)}}}(c.dec=c.dec||[]).push(decal('tie',.0045,uv,t));return c}
/** 袖の袂。前腕の下に下がる袋 */
const tamoto=s=>{const a=J['fa'+s],b=J['ha'+s],n=5,P=[];for(let i=0;i<n*2+1;i++){const k=i<n?i:i<n*2?n*2-1-i:0,o=(i<n?1:i<n*2?-1:1)*(s==='R'?1:-1),t=.12+.88*k/(n-1),q=sub(b,a),r=.060+.030*t;P.push([q[0]*t-r,q[1]*t-o*.028*.694,q[2]*t+o*.028*(s==='R'?-.72:.72)])}const g=new Cloth('fa'+s,P,P.map(()=>[-1,0,0]),6,Array(6).fill(.055),.30,'top');g.pad=-.02;g.loop=1;g.it=2;return yagasuri(g,.30,.055)};
/** カクヤ：生成りの裳、羽織の裾と袂、まっすぐな長い髪、赤い紐の房 */
function kakuyaCloth(){const nx=25,w=panel(.86,-180,180,nx,8,'cl',.104,.128,.36,1.055);w.pad=.004;w.hull=.016;w.k=w.pts.map(()=>1);w.max=-.02;w.mem=.075;w.memE=1;w.it=3;w.loop=1;w.wave=(u,v)=>(u===0||u===nx-1?0:u%2?1:-1)*.022*Math.pow(v,.7);
 const c=yagasuri(panel(.56,30,330,17,6,'top',.158,.190,.24,1.000),.56,.066);c.pad=.040;c.hull=.070;c.k=c.pts.map(()=>1);c.max=-.012;c.mem=.07;c.memE=1;c.it=3;
 const nh=15,pts=[],dirs=[];for(let i=0;i<nh;i++){const a=(70+220*i/(nh-1))*D;pts.push([Math.cos(a)*.122-.010,1.600-J.head[1],Math.sin(a)*.104]);dirs.push(nz([Math.cos(a)*.16,-1,Math.sin(a)*.16]))}
 const h=new Cloth('head',pts,dirs,10,Array.from({length:10},(_,i)=>.026+.012*Math.min(1,i/6)),.92,'hair');h.hairy=1;h.max=-.02;h.pad=.014;h.it=3;h.mem=.016;h.k=pts.map((_,u)=>[1,.985,1.01,.98,1.005,.99][u%6]);h.wave=(u,v)=>(u%2?1:-1)*.007*Math.sqrt(v);
 const T=(p,L,b)=>strip(p,[.1,-1,0],.013,L,5,'tail',b);return[w,c,tamoto('L'),tamoto('R'),h,T([-.030,1.655,-.122],.17,'head'),T([-.012,1.655,-.122],.145,'head'),T([.146,1.110,.010],.17,'spine'),T([.146,1.110,-.010],.15,'spine')]}
/** フミ：細いスカート、上着の裾、右前と背に結んだ髪 */
function fumiCloth(){const nx=21,w=panel(.72,-180,180,nx,7,'cl',.104,.128,.06,1.060);w.w=w.w.map((v,i)=>v*(1+.42*i/6));w.pad=.003;w.hull=.018;w.k=w.pts.map(()=>1);w.max=-.02;w.mem=.13;w.memE=1;w.it=3;w.loop=1;
 const c=panel(.195,25,335,19,4,'top',.142,.176,.13,1.000);c.pad=.024;c.hull=.036;c.k=c.pts.map(()=>1);c.max=-.012;c.mem=.14;c.memE=1;c.it=3;
 const H=J.head[1],R=v=>.016+.036*Math.pow(Math.sin(Math.PI*Math.min(1,.05+v*.95)),.8)*(1-.25*v);
 return[w,c,tress(v=>[.050+.098*Math.sin(Math.min(1,v*2.8)*Math.PI/2)-.012*v,1.514-.42*v-H,.092+.012*Math.sin(v*Math.PI)-.020*v],R,13,8,.44,.08),tress(v=>[-.078-.082*Math.sin(Math.min(1,v*2.6)*Math.PI/2),1.512-.62*v-H,-.092-.004*v],R,13,10,.64,.05)]}
/** サツキ：着物の裾、前掛け、袂、左の後ろの長い髪、二本の尾 */
function satsukiCloth(){const nx=23,w=yagasuri(panel(.86,-180,180,nx,8,'top',.118,.146,.17,1.000),.86,.062,.190);w.w=w.w.map((v,i)=>v*(1+.22*i/7));w.pad=.004;w.hull=.014;w.k=w.pts.map(()=>1);w.max=-.012;w.mem=.10;w.memE=1;w.it=3;w.loop=1;
 const a=panel(.47,-56,56,13,6,'shirt',.158,.188,.20,1.024);a.pad=.036;a.hull=.058;a.k=a.pts.map((_,u)=>1-.20*Math.pow(Math.abs(u/6-1),3));a.max=-.012;a.mem=.09;a.memE=1;a.it=3;a.edge('cl',.044);a.wave=(u,v)=>(u%2?1:-1)*.007*v;
 const H=J.head[1],R=v=>.018+.046*Math.pow(Math.sin(Math.PI*Math.min(1,.05+v*.95)),.75)*(1-.30*v);
 return[w,a,tamoto('L'),tamoto('R'),tress(v=>[-.086-.080*Math.sin(Math.min(1,v*2.6)*Math.PI/2)+.02*v,1.512-.80*v-H,-.092-.030*Math.sin(v*2.2)],R,13,12,.84,.045),new Tail(-1),new Tail(1)]}
/** アンキューバルの尾。骨盤の後ろから生え、先は矢じりの形。b.tl={g 出ている割合, k:[左,右] 突き出す割合, p 突く先} */
class Tail{
 constructor(s){this.s=s;this.nx=9;const S=this.S=[];for(let i=0;i<15;i++)S.push(.86*i/14);S.push(.866,.885,.92,.96,1);this.ny=S.length;const N=this.nx*this.ny;this.x=new Float32Array(N*3);this.n=new Float32Array(N*3);const t=[];for(let y=0;y<this.ny-1;y++)for(let u=0;u<8;u++){const a=y*9+u;t.push(a,a+9,a+1,a+1,a+9,a+10)}this.t=t;this.col='hilt';this.g=0;this.q=null;this.tm=s;this.ready=false}
 step(b,_,dt){const T=b.tl||{g:0,k:[0,0]};this.tm+=dt;this.g+=((T.g||0)-this.g)*(1-Math.exp(-dt*(T.g?7:11)));const M=b.M.pelvis,o=add(b.P.pelvis,mv(M,[-.105,.035,this.s*.036]));if(this.g<.015||!this.ready&&!T.g){this.q=null;this.o=o;this.ready=true;return}
  const fx=nz([M[0],0,M[6]]),sz=[-fx[2],0,fx[0]],k=T.k[this.s<0?0:1],e=k*k*(3-2*k),g=this.g,s_=this.s,t=this.tm,at=(x,y,z)=>[o[0]+fx[0]*x+sz[0]*z,o[1]+y,o[2]+fx[2]*x+sz[2]*z],fresh=!this.q||len(sub(this.q[0],o))>.8;if(fresh)this.q=this.S.map(()=>o.slice());
  const c1=at(-.42,.30,s_*.50),p=T.p||at(1.2,.3,0),c2=[p[0]-fx[0]*.62+sz[0]*s_*.34,p[1]+.24,p[2]-fx[2]*.62+sz[2]*s_*.34];
  this.S.forEach((s,j)=>{const w=s*g,sw=Math.sin(t*1.5+s*3.4+s_*1.3),r=at(-.52*Math.sin(w*2.0)+.05*sw*s,-.26*Math.sin(w*2.7)+.92*Math.pow(w,2.1)+.05*Math.cos(t*1.9+s*2.6+s_)*s,s_*(.05*s+.38*Math.sin(w*1.75))+.10*sw*s);let z=r;if(e>0){const u=1-s,B=[0,1,2].map(i=>u*u*u*o[i]+3*u*u*s*c1[i]+3*u*s*s*c2[i]+s*s*s*p[i]);z=r.map((v,i)=>mix(v,B[i],e))}const f=j?1-Math.exp(-dt*(k>.02?70:24-13*s)):1,q=this.q[j];for(let i=0;i<3;i++)q[i]+=(z[i]-q[i])*f;if(q[1]<.03)q[1]=.03});this.ready=true}
 normals(){const{x,n,S,q,g}=this;if(!q){const o=this.o||[0,-9,0];for(let i=0;i<x.length;i++)x[i]=o[i%3];return}let a=[0,1,0];const G=Math.min(1,g*1.6);S.forEach((s,j)=>{const t=nz(sub(q[Math.min(S.length-1,j+1)],q[Math.max(0,j-1)]));let w=cross(t,a);if(len(w)<.05)w=cross(t,[1,0,.2]);w=nz(w);const v=cross(w,t);a=v;let rw=mix(.027,.013,s)*G,rt=rw;if(s>.863){const u=(s-.863)/.137;rw=(u<.16?mix(.013,.066,u/.16):.066*Math.pow(1-(u-.16)/.84,.9)+.0008)*G;rt=(.013*(1-u)+.001)*G}for(let i=0;i<9;i++){const c=Math.cos(i/8*2*Math.PI),d=Math.sin(i/8*2*Math.PI),o=(j*9+i)*3,m=nz(add(mul(w,c*rt),mul(v,d*rw)));for(let h=0;h<3;h++){x[o+h]=q[j][h]+w[h]*c*rw+v[h]*d*rt;n[o+h]=m[h]}}})}}
/** 腰の左の鞘。鯉口から後ろ下へ */
function sayaMat(b,out){const M=b.M.pelvis,m=add(b.P.pelvis,mv(M,[.120,.070,-.196])),t=nz(mv(M,[-.83,-.50,-.10])),e=mv(M,[-.45,.86,0]),k=dot(e,t),x=nz(sub(e,mul(t,k))),z=cross(x,t),p=sub(m,mul(t,.058));b.sy=[add(p,mul(t,.34)),add(p,mul(t,.72)),.026];out.set([x[0],t[0],z[0],p[0],x[1],t[1],z[1],p[1],x[2],t[2],z[2],p[2]]);return out}
/** 手の刀と、鞘に納めた刀のあいだ。k=1 で鞘の中 */
function sheathe(h,s,k){if(k<=0)return h;if(k>=1)return s;const c=(m,i)=>[m[i],m[4+i],m[8+i]],l=(i)=>c(h,i).map((v,j)=>mix(v,c(s,i)[j],k)),t=nz(l(1)),x0=l(0),d=dot(x0,t),x=nz(sub(x0,mul(t,d)));return matOf(x,t,cross(x,t),l(3))}
/** ナイフを持たないほうの手の銃。銃身は手の先、上は握りの上 */
function gunMat(b,out){const s=b.wp==='L'?'R':'L',M=b.M['ha'+s],g=add(b.P['ha'+s],mv(M,[.074,.004,s==='L'?.022:-.022]));for(let i=0;i<3;i++){out[i*4]=M[i*3];out[i*4+1]=M[i*3+1];out[i*4+2]=M[i*3+2];out[i*4+3]=g[i]}b.mz=add(g,mv(M,[.19,.088,0]));b.mb=g;return out}
/** 左手の指にはさんだ投げナイフ。i 番目（-1,0,1）の位置 */
function fanMat(b,i,out){const M=b.M.haL,g=add(b.P.haL,mv(M,[.118,.012*i,.012])),a=.55+i*.30,t=nz(mv(M,[Math.sin(a),Math.cos(a),.10])),z=nz(mv(M,[0,0,1])),x=nz(cross(t,z));return slim(x,t,cross(x,t),g,out)}
/** 細い投げナイフの行列（幅と厚みを細く） */
function slim(x,t,z,p){return matOf(mul(x,.56),mul(t,.66),mul(z,.62),p)}

/** 脱ぎ捨てた上着。どこにも固定しない布 */
function jacket(b,dir){const nx=9,ny=10,c=new Cloth('chest',Array.from({length:nx},(_,i)=>[.1,.1,(i/(nx-1)-.5)*.6]),Array(nx).fill([0,-1,0]),ny,Array(ny).fill(.6/(nx-1)),.62,'top');c.reset(b);c.free=true;for(let i=0;i<nx*ny;i++){const k=i*3;c.x[k]+=dir[0]*.12+Math.sin(i*.9)*.03;c.x[k+2]+=dir[1]*.12;const s=.016+Math.sin(i*.37)*.004;c.p[k]=c.x[k]-dir[0]*s;c.p[k+1]=c.x[k+1]-.022;c.p[k+2]=c.x[k+2]-dir[1]*s}return c}

/** 手の骨の行列に、握りの中心と順手・逆手をかけて、ナイフの位置にする（3行4列） */
function handMat(b,out){const n='ha'+b.wp,q=BI[n]*12,Q=b.Q,r=b.rev?-1:1,o=[J[n][0]+.072,J[n][1],J[n][2]+(b.wp==='L'?.024:-.024)];for(let i=0;i<3;i++){const k=q+i*4;out[i*4]=Q[k];out[i*4+1]=Q[k+1]*r;out[i*4+2]=Q[k+2]*r;out[i*4+3]=Q[k]*o[0]+Q[k+1]*o[1]+Q[k+2]*o[2]+Q[k+3]}return out}
/** 向き（刃の側 x・切っ先 y・面 z）と位置から行列を作る */
const matOf=(x,y,z,p)=>new Float32Array([x[0],y[0],z[0],p[0],x[1],y[1],z[1],p[1],x[2],y[2],z[2],p[2]]);

/** 布の組み合わせ。guard.js が教導親衛隊のぶんを足す */
const CLOTHS={none:()=>null,hem,dress,pony,skirtlet,gown,saya:sayaCloth,kakuya:kakuyaCloth,fumi:fumiCloth,satsuki:satsukiCloth};
