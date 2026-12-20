// ===== 조각 도구: 거리장(SDF)으로 빚고 → 그물로 뜨고 → 음영·색을 미리 칠한다 =====
import * as THREE from '../vendor/three.module.min.js';
export {THREE};
export const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const hyp=Math.hypot,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),l=lerp;return l(l(l(h3(X,Y,Z),h3(X+1,Y,Z),u),l(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v),l(l(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),l(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v),w)*2-1}
export const fbm=(x,y,z,o=3)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.9;a*=.5}return s};
// 조각용 잔무늬는 약하게만
export const qnoise=(x,y,z)=>noise(x*.35,y*.35,z*.35)*.3,qfbm=(x,y,z)=>fbm(x*.35,y*.35,z*.35,2)*.3;
const cc={};export const C=h=>Array.isArray(h)?h:cc[h]||(cc[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
export const mix=(a,b,t)=>{a=C(a);b=C(b);t=clamp(t);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
export const mul=(a,k)=>{a=C(a);return[a[0]*k,a[1]*k,a[2]*k]};
export const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
// 재질 [금속, 거칠기, 발광, 종류]  종류: 0 피부 .25 천 .5 머리카락 .75 금속 1 일반
export const SKIN=[0,.55,0,0],CLOTH=[0,.92,0,.25],HAIR=[0,.5,0,.5],STEEL=[.75,.34,0,.75],GOLD=[.85,.3,0,.75],LEATHER=[0,.68,0,1],STONE=[0,.95,0,1],GLOW=k=>[0,.4,k,1],BONE=[0,.5,0,1];
// ---- 기본 도형 (세계 좌표 닫힘 함수) ----
const inv=(c,rot)=>{if(!rot)return null;const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).invert().elements;return[e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]]};
export const P={
 ell(c,r,rot){const[cx,cy,cz]=c,[a,b,d]=typeof r==='number'?[r,r,r]:r,m=inv(c,rot),mn=Math.min(a,b,d);return(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(m){const X=m[0]*x+m[1]*y+m[2]*z,Y=m[3]*x+m[4]*y+m[5]*z;z=m[6]*x+m[7]*y+m[8]*z;x=X;y=Y}const p=x/a,q=y/b,s=z/d,k0=Math.sqrt(p*p+q*q+s*s);if(k0<1e-5)return-mn;const p2=p/a,q2=q/b,s2=s/d,k1=Math.sqrt(p2*p2+q2*q2+s2*s2);return k0*(k0-1)/k1}},
 cap(a,b,r1,r2=r1){const[ax,ay,az]=a,bx=b[0]-ax,by=b[1]-ay,bz=b[2]-az,l2=bx*bx+by*by+bz*bz||1e-9;return(x,y,z)=>{x-=ax;y-=ay;z-=az;const t=clamp((x*bx+y*by+z*bz)/l2);const X=x-bx*t,Y=y-by*t,Z=z-bz*t;return Math.sqrt(X*X+Y*Y+Z*Z)-(r1+(r2-r1)*t)}},
 box(c,h,r=.02,rot){const[cx,cy,cz]=c,[a,b,d]=h,m=inv(c,rot);return(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(m){const X=m[0]*x+m[1]*y+m[2]*z,Y=m[3]*x+m[4]*y+m[5]*z;z=m[6]*x+m[7]*y+m[8]*z;x=X;y=Y}const X=Math.abs(x)-a+r,Y=Math.abs(y)-b+r,Z=Math.abs(z)-d+r;const u=Math.max(X,0),v=Math.max(Y,0),w=Math.max(Z,0);return Math.sqrt(u*u+v*v+w*w)+Math.min(Math.max(X,Y,Z),0)-r}},
 tor(c,R,r,rot,sq=[1,1]){const[cx,cy,cz]=c,m=inv(c,rot);return(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(m){const X=m[0]*x+m[1]*y+m[2]*z,Y=m[3]*x+m[4]*y+m[5]*z;z=m[6]*x+m[7]*y+m[8]*z;x=X;y=Y}const q=Math.sqrt((x/sq[0])**2+(z/sq[1])**2)-R;return Math.sqrt(q*q+y*y)-r}},
 // 윤곽(반지름 표)을 y축으로 돌린 몸체: pts=[[y,rx,rz?,cz?]...]
 lathe(c,pts){const[cx,cy,cz]=c,n=pts.length;return(x,y,z)=>{x-=cx;y-=cy;z-=cz;const yy=clamp(y,pts[0][0],pts[n-1][0]);let i=0;while(i<n-2&&yy>pts[i+1][0])i++;const a=pts[i],b=pts[i+1],t=sm(0,1,(yy-a[0])/(b[0]-a[0])),rx=lerp(a[1],b[1],t),rz=lerp(a[2]??a[1],b[2]??b[1],t),oz=lerp(a[3]||0,b[3]||0,t);z-=oz;const k=hyp(x/rx,z/rz),q=k<1e-4?-Math.min(rx,rz):hyp(x,z)*(1-1/k),w=Math.abs(y-yy);return w>0?(q>0?hyp(q,w):w):Math.max(q*.9,-Math.min(y-pts[0][0],pts[n-1][0]-y))}},
 // 매끈한 윤곽: pts=[[y,rx,rz?,cz?,cx?]...] 을 세제곱 곡선으로 이어 마디가 없다
 prof(c,pts){const[cx,cy,cz]=c,n=pts.length,y0=pts[0][0],y1=pts[n-1][0],N=96,T=new Float64Array((N+1)*4),V=pts.map(p=>[p[1],p[2]??p[1],p[3]||0,p[4]||0]);for(let j=0;j<=N;j++){const y=y0+(y1-y0)*j/N;let i=0;while(i<n-2&&y>pts[i+1][0])i++;const h=pts[i+1][0]-pts[i][0],t=(y-pts[i][0])/h;for(let q=0;q<4;q++){const sl=a=>(V[a+1][q]-V[a][q])/(pts[a+1][0]-pts[a][0]),m=a=>a===0?sl(0):a===n-1?sl(n-2):(()=>{const u=sl(a-1),v=sl(a);return q<2&&u*v<=0?0:(u+v)/2})(),a=V[i][q],b=V[i+1][q],ma=m(i)*h,mb=m(i+1)*h;T[j*4+q]=(2*t**3-3*t*t+1)*a+(t**3-2*t*t+t)*ma+(-2*t**3+3*t*t)*b+(t**3-t*t)*mb}}
  return(x,y,z)=>{x-=cx;y-=cy;z-=cz;const yy=y<y0?y0:y>y1?y1:y,f=(yy-y0)/(y1-y0)*N,j=Math.min(N-1,f|0),t=f-j,k=j*4,rx=T[k]+(T[k+4]-T[k])*t,rz=T[k+1]+(T[k+5]-T[k+1])*t;z-=T[k+2]+(T[k+6]-T[k+2])*t;x-=T[k+3]+(T[k+7]-T[k+3])*t;const l=Math.sqrt(x*x+z*z),u=x/rx,v=z/rz,e=Math.sqrt(u*u+v*v),q=e<1e-4?-Math.min(rx,rz):l*(1-1/e),w=Math.abs(y-yy);return w>0?(q>0?Math.sqrt(q*q+w*w):w):Math.max(q*.95,-Math.min(y-y0,y1-y)-.004)}},
 line(pts,r,k=0){const f=[];for(let i=0;i<pts.length-1;i++)f.push(P.cap(pts[i],pts[i+1],Array.isArray(r)?r[i]:r,Array.isArray(r)?r[i+1]:r));return(x,y,z)=>{let d=1e9;for(const g of f)d=smin(d,g(x,y,z),k);return d}}};
const LG={5:1,13:1,7:2,12:2,8:3,9:3,10:4,11:4};
export class Field{
 constructor(m,o={}){this.m=m;this.p=[];Object.assign(this,{cell:.016,name:''},o)}
 add(b,d,c,mt,o={}){this.p.push({b,d,c:C(typeof c==='function'?'#888':c||'#888'),cf:typeof c==='function'?c:null,mt:mt||CLOTH,k:o.k??.03,op:o.op||0,bw:o.bw});return this}
 sub(d,k=.015){this.p.push({d,k,op:1});return this}
 cut(d,k=.01){this.p.push({d,k,op:2});return this}
 // 사람 몸: 아래팔과 두 다리는 서로, 또 골반과 들러붙지 않게 따로 빚는다 (묶음 0 몸통 1·2 아래팔 3·4 다리)
 dg(x,y,z,g){let d=1e9;for(const q of this.p){if(q.op===0){const b=LG[q.b]||0;if(b!==g&&!(b===0&&g>2))continue}const v=q.d(x,y,z);d=q.op===0?smin(d,v,q.k):q.op===1?smax(d,-v,q.k):smax(d,v,q.k)}if(this.disp)d+=this.disp(x,y,z);return d}
 core(x,y,z){return Math.min(this.dg(x,y,z,3),this.dg(x,y,z,4))}
 near(b){const g=LG[b]||0;return g?(x,y,z)=>this.dg(x,y,z,g):(x,y,z)=>this.core(x,y,z)}
 d(x,y,z){if(this.split)return this.split==='core'?this.core(x,y,z):Math.min(this.core(x,y,z),this.dg(x,y,z,1),this.dg(x,y,z,2));let d=1e9;for(const q of this.p){const v=q.d(x,y,z);d=q.op===0?smin(d,v,q.k):q.op===1?smax(d,-v,q.k):smax(d,v,q.k)}if(this.disp)d+=this.disp(x,y,z);return d}
 ng(x,y,z,e=.002){const a=this.d(x+e,y-e,z-e),b=this.d(x-e,y-e,z+e),c=this.d(x-e,y+e,z-e),d=this.d(x+e,y+e,z+e);let X=a-b-c+d,Y=-a-b+c+d,Z=-a+b-c+d;const l=hyp(X,Y,Z)||1;return[X/l,Y/l,Z/l]}
 attr(x,y,z){const W={},h=this.wh||.022;const c=[0,0,0];let s=0,mn=1e9,best=null;const v=[],sp=this.split,og=x>0?4:3;for(const q of this.p)if(q.op===0){const d=sp&&LG[q.b]===og?9:q.d(x,y,z);v.push(d);if(d<mn){mn=d;best=q}}let i=0;const bone=this.bone===undefined;
  for(const q of this.p)if(q.op===0){const e=v[i++]-mn;if(e>.2)continue;const w=Math.exp(-e/h);if(bone){if(q.bw)for(const[b,k]of q.bw(x,y,z))W[b]=(W[b]||0)+w*k;else W[q.b]=(W[q.b]||0)+w}const wc=Math.exp(-e/(this.ch||.004));if(wc<1e-4)continue;s+=wc;let qc=q.c;if(q.cf){const r=q.cf(x,y,z);qc=C(r[0]);if(q===best)best={mt:r[1]}}for(let j=0;j<3;j++)c[j]+=qc[j]*wc}
  return{W:bone?Object.entries(W).map(([b,w])=>[+b,w]):typeof this.bone==='function'?this.bone(x,y,z):[[this.bone,1]],c:c.map(a=>a/s),m:best.mt.slice()}}
 // 색만 (칠할 때)
 col(x,y,z){const P=this.p,v=this._v||(this._v=new Float64Array(64)),sp=this.split,og=x>0?4:3;let mn=1e9,best=null;for(let i=0;i<P.length;i++){const q=P[i];if(q.op!==0)continue;const d=sp&&LG[q.b]===og?9:q.d(x,y,z);v[i]=d;if(d<mn){mn=d;best=q}}let r=0,g=0,b=0,s=0,m=best.mt;const ch=1/(this.ch||.004);for(let i=0;i<P.length;i++){const q=P[i];if(q.op!==0)continue;const e=(v[i]-mn)*ch;if(e>9)continue;const w=Math.exp(-e);let c=q.c;if(q.cf){const t=q.cf(x,y,z);c=C(t[0]);if(q===best)m=t[1]}s+=w;r+=c[0]*w;g+=c[1]*w;b+=c[2]*w}return{c:[r/s,g/s,b/s],m:m.slice()}}}
// ---- 모델 ----
export class Model{
 constructor(rig,hi){this.rig=rig;this.hi=hi;this.off=rig.map(()=>[0,0,0]);rig.forEach((r,i)=>{const p=r[0]>=0?this.off[r[0]]:[0,0,0];this.off[i]=[p[0]+r[1],p[1]+r[2],p[2]+r[3]]});this.fields=[];this.parts=[]}
 w(b,x=0,y=0,z=0){const o=this.off[b];return[o[0]+x,o[1]+y,o[2]+z]}
 field(o){const f=new Field(this,o);if(this.rig.length===18&&f.name==='body')f.split='all';this.fields.push(f);return f}
 // 다른 거리장 위에 덧씌운 판: 몸을 off 만큼 부풀려 영역으로 자르고 테두리를 두른다
 shell(base,off,region,o){const f=this.field({cell:.0125,...o});let bd=null;const t=o.trim||0,tw=o.tw||.014;f.p.push({b:o.b??2,c:C(o.c),mt:o.mt||STEEL,k:0,op:0,d:(x,y,z)=>{const r=region(x,y,z);bd=bd||(base.split?base.near(typeof o.bone==='number'?o.bone:2):(a,b,c)=>base.d(a,b,c));return smax(bd(x,y,z)-off-(t?.007*sm(-tw*1.8,-tw*.8,r):0),r,.009)}});
  const op=o.paint;f.paint=(p,n,c,m)=>{const r=region(...p);if(t&&r>-tw){m.splice(0,4,...GOLD);return C(t)}return op?op(p,n,c,m,r):c};return f}
 // 일반 도형 조각
 add(b,g,mx,c,mt=LEATHER,o={}){if(g.index)g=g.toNonIndexed();const q=g.attributes.position,nn=g.attributes.normal,v=new THREE.Vector3,n3=new THREE.Matrix3().getNormalMatrix(mx),of=b>=0?this.off[b]:[0,0,0],part={v:[],i:[],o},flip=mx.determinant()<0,key=new Map;const col=C(c);
  for(let i=0;i<q.count;i++){const k=flip?(i%3===1?i+1:i%3===2?i-1:i):i;v.fromBufferAttribute(q,k).applyMatrix4(mx);const p=[v.x+of[0],v.y+of[1],v.z+of[2]];v.fromBufferAttribute(nn,k).applyMatrix3(n3).normalize();const n=[v.x,v.y,v.z],s=p.map(a=>Math.round(a*2e4)).join()+'|'+n.map(a=>Math.round(a*40)).join();let id=key.get(s);if(id===undefined){id=part.v.length;key.set(s,id);const m=mt.slice();const cc=o.paint?o.paint([p[0]-of[0],p[1]-of[1],p[2]-of[2]],n,col,m):col;part.v.push({p,n,c:C(cc),m,W:o.bonef?o.bonef(p[0]-of[0],p[1]-of[1],p[2]-of[2]):[[b,1]],e:o.e||0})}part.i.push(id)}
  for(let i=0;i<part.i.length;i+=3){const[a,c2,d]=[part.i[i],part.i[i+1],part.i[i+2]];if(a===c2||c2===d||a===d){part.i.splice(i,3);i-=3}}part.shade=(v,p,n)=>{const m=v.m.slice();return{c:o.paint?C(o.paint([p[0]-of[0],p[1]-of[1],p[2]-of[2]],n,col,m)):col,m,e:o.e||0}};this.parts.push(part);return part}
 // 곡면 천: f(u,v)→세계 좌표
 sheet(nu,nv,f0,o){const part={v:[],i:[],o};const e=1e-3,f=(u,v)=>f0(u,clamp(v)),ln=(n,ex)=>{const s=new Set;for(let i=0;i<=n;i++)s.add(i/n);const a=[...s].filter(x=>!ex.some(q=>Math.abs(q-x)<.35/n&&x>0&&x<1));return[...a,...ex].sort((x,y)=>x-y)},U=ln(nu,o.eu||[]),Vv=ln(nv,o.ev||[]);nu=U.length-1;nv=Vv.length-1;{const D=(g)=>{let l=0;for(let i=0;i<12;i++){const a=g(i/12),b=g((i+1)/12);l+=hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2])}return l};part.sz=[Math.max(D(t=>f(t,.8)),D(t=>f(t,.2))),D(t=>f(.5,t))]}for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=U[i],v=Vv[j],p=f(u,v),a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e);const A=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],B=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];const l=hyp(...n)||1;n=n.map(q=>q/l*(o.flip?-1:1));const m=(o.mt||CLOTH).slice();part.v.push({p,n,c:C(typeof o.c==='function'?o.c(u,v,m):o.c),m,W:typeof o.bonef==='function'?o.bonef(u,v,p):[[o.b,1]],ds:1,ax:[u,v]})}part.shade=(v,p,n,ax)=>{const m=v.m.slice();return{c:C(typeof o.c==='function'?o.c(clamp(ax[0]),clamp(ax[1]),m):o.c),m,e:0,cloth:1}};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;o.flip?part.i.push(a,b,c,b,d,c):part.i.push(a,c,b,b,c,d)}this.parts.push(part);return part}
 // 머리카락 한 가닥 묶음: 납작하게 흐르는 줄기
 lock(pts,r0,o){const n=o.n||(this.hi?10:6),k=this.hi?6:4,cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),ctr=o.ctr||[0,0,0],part={v:[],i:[],o,sz:[r0*4.4,cv.getLength()]},fl=o.flat??.42,v=o.var??0,tw=o.twist||0,sd=pts[0][0]*31+pts[1][1]*17,hc=(t,ca,sa)=>{let c=mix(o.c2||o.c,o.c,sm(0,.45,t));if(o.c3)c=mix(c,o.c3,sm(.55,1,t));const st=noise(ca*2.6+sd,t*.8,sd*3);return mul(c,(1+v*.45)*(.93+.1*Math.max(0,sa)-.1*ca*ca)*(1+.16*st))};part.shade=(v,p,n,ax)=>({c:hc(ax[0],ax[1],ax[2]),m:v.m,e:0});
  for(let j=0;j<=n;j++){const t=j/n,p=cv.getPoint(t),T=cv.getTangent(t);let N=new THREE.Vector3(p.x-ctr[0],(p.y-ctr[1])*(o.ny??.3),p.z-ctr[2]).normalize();N.addScaledVector(T,-N.dot(T)).normalize();let B=new THREE.Vector3().crossVectors(T,N);if(tw){const a=tw*t,c=Math.cos(a),s=Math.sin(a),N2=N.clone().multiplyScalar(c).addScaledVector(B,s);B.multiplyScalar(c).addScaledVector(N,-s);N=N2}
   const w=r0*(o.prof?o.prof(t):Math.max(.03,Math.pow(1-Math.pow(t,o.tp||2.4),.8))*(t<.2?Math.sqrt(.06+t*4.7):1));
   for(let i=0;i<k;i++){const a=i/k*TAU,ca=Math.cos(a),sa=Math.sin(a),q=[p.x+(B.x*ca+N.x*sa*fl)*w,p.y+(B.y*ca+N.y*sa*fl)*w,p.z+(B.z*ca+N.z*sa*fl)*w];let nn=new THREE.Vector3().addScaledVector(B,ca*fl*1.2).addScaledVector(N,sa).normalize();if(!o.raw){const R=new THREE.Vector3(q[0]-ctr[0],(q[1]-ctr[1])*.35,q[2]-ctr[2]).normalize();nn.lerp(R,.55).normalize()}
    const c=hc(t,ca,sa);part.v.push({p:q,n:[nn.x,nn.y,nn.z],c,ax:[t,ca,sa],m:(o.mt||HAIR).slice(),W:typeof o.bonef==='function'?o.bonef(q,t):[[o.b,1]],e:0})}}
  const e=part.v.length-k;for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=j*k+i,b=j*k+(i+1)%k,c=a+k,d=b+k;part.i.push(a,b,c,b,d,c)}for(let i=1;i<k-1;i++)part.i.push(e,e+i,e+i+1);
  // 방향 확인
  {const[a,b,c]=part.i.slice(0,3).map(i=>part.v[i]);const u=b.p.map((q,i)=>q-a.p[i]),w=c.p.map((q,i)=>q-a.p[i]),x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(x[0]*a.n[0]+x[1]*a.n[1]+x[2]*a.n[2]<0)for(let i=0;i<part.i.length;i+=3){const t=part.i[i+1];part.i[i+1]=part.i[i+2];part.i[i+2]=t}}
  this.parts.push(part);return part}
 // 칼날: 길이 방향 +z, 폭 x, 두께 y.  wf(t)→[왼쪽,오른쪽] 폭
 blade(b,mx,len,wf,th,o={}){const n=o.n||(this.hi?14:8),pos=[],S=(j)=>{const t=j/n,[l,r]=wf(t),z=t*len,c=(r-l)/2,h=th*(1-t*.6)*(t>.97?.15:1),iw=.45;return[[-l,0,z],[c-(c+l)*iw,h,z],[c+(r-c)*iw,h,z],[r,0,z],[c+(r-c)*iw,-h,z],[c-(c+l)*iw,-h,z]]};
  for(let j=0;j<n;j++){const A=S(j),B=S(j+1);for(let i=0;i<6;i++){const k=(i+1)%6;pos.push(...A[i],...A[k],...B[i],...A[k],...B[k],...B[i])}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.computeVertexNormals();return this.add(b,g,mx,o.c||'#cfd8e6',o.mt||STEEL,{...o,paint:o.paint})}
 bake(o={}){for(const f of this.fields.slice())if(f.split==='all'){const of=g=>f.p.filter(q=>q.op||(LG[q.b]||0)===g||g===0&&LG[q.b]>2),mk=(p,sp)=>{const q=Object.assign(new Field(this),f,{p,split:sp});this.fields.push(q)};for(const g of[1,2])if(f.p.some(q=>LG[q.b]===g))mk(of(g),0);mk(of(0),'core');this.fields.splice(this.fields.indexOf(f),1)}const solid=this.fields.filter(f=>!f.noAO),all=(x,y,z)=>{let d=1e9;for(const f of solid){if(f.bb&&(x<f.bb[0]-.3||x>f.bb[3]+.3||y<f.bb[1]-.3||y>f.bb[4]+.3||z<f.bb[2]-.3||z>f.bb[5]+.3))continue;const v=f.d(x,y,z);if(v<d)d=v}return d};
  for(const f of this.fields)if(!f.ghost)this.mesh(f);
  const V=[],I=[];const top=o.top||this.off.reduce((a,q)=>Math.max(a,q[1]),0)+.35;
  // 그늘은 그물 꼭짓점에서만 재고 사이는 부드럽게 잇는다
  this.aoAt=(p,n)=>{let ao=0,w=1,s=0;for(let a=1;a<=5;a++){const h=.012*a*a*.8+.006,d=all(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h);ao+=w*clamp((h-d)/h);s+=w;w*=.8}return clamp(1-ao/s*1.3)};
  this.finish=(p,n,c,m,e,ds,ao)=>{if(ds)ao=lerp(ao,1,.35);const sk=m[3]===0;if(sk)ao=lerp(ao,1,.22);
   const em=m[2]>0,y=clamp(p[1]/top),g=em?1:lerp(.88,1.04,sm(0,.75,y)),a=sk?lerp(.4,1,ao):lerp(.12,1,ao),sh=em?[1,1,1]:sk?[lerp(.82,1,a),lerp(.58,1,a),lerp(.55,1,a)]:[lerp(.46,1,a),lerp(.44,1,a),lerp(.60,1,a)];c=C(c);
   if(e>0&&m[3]===.75&&!em)c=mix(c,mix(mul(c,1.5),'#ffffff',.12),clamp(e)*.4);return[c[0]*g*sh[0],c[1]*g*sh[1],c[2]*g*sh[2]]};
  this.parts.forEach((pt,pi)=>{const vis=new Uint8Array(pt.v.length);
   for(let i=0;i<pt.v.length;i++){const q=pt.v[i].p;let hid=0;for(const f of this.fields){if(f===pt.f||f.noAO&&!f.occ)continue;if(f.bb&&(q[0]<f.bb[0]||q[0]>f.bb[3]||q[1]<f.bb[1]||q[1]>f.bb[4]||q[2]<f.bb[2]||q[2]>f.bb[5]))continue;if(f.d(...q)<-.026){hid=1;break}}vis[i]=hid?0:1}
   const map=new Int32Array(pt.v.length).fill(-1);
   for(let i=0;i<pt.i.length;i+=3){const t=[pt.i[i],pt.i[i+1],pt.i[i+2]];if(!vis[t[0]]&&!vis[t[1]]&&!vis[t[2]])continue;{const[a,b,c]=t.map(i=>pt.v[i]),u=[0,1,2].map(i=>b.p[i]-a.p[i]),w=[0,1,2].map(i=>c.p[i]-a.p[i]),x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];let d=0;for(let i=0;i<3;i++)d+=x[i]*(a.n[i]+b.n[i]+c.n[i]);if(d<0&&!(a.ax&&a.ax.length===3))t.reverse()}for(const k of t){if(map[k]<0){map[k]=V.length;V.push({...pt.v[k],pi})}I.push(map[k])}}});
  // 텍셀 하나 칠하기
  this.shadeAt=(v,p,n,ax,sub,ao)=>{const pt=this.parts[v.pi],p0=p;if(pt.f){const f=pt.f;{const d=clamp(f.d(...p),-.012,.012);p=p.map((a,z)=>a-n[z]*d*.9)}const at=f.col(...p);let c=at.c;if(f.paint)c=f.paint(p,n,c,at.m)||c;if(sub&&(f.paint||f.p.length>1)){c=C(c).slice();const m0=at.m.slice();for(const q of sub){const r=q.p.map((a,z)=>a+p[z]-p0[z]),t=f.col(...r);let k=t.c;if(f.paint)k=f.paint(r,n,k,t.m)||k;k=C(k);for(let z=0;z<3;z++)c[z]+=k[z]}c=c.map(a=>a/(sub.length+1));at.m=m0}let e=0;if(!f.noEdge&&at.m[3]===.75)e=this.edge(f,p,at.m);return this.finish(p,n,c,at.m,e,0,ao)}const q=pt.shade(v,p,n,ax);if(sub){const s=C(q.c).slice();for(const a of sub){const k=C(pt.shade(v,a.p,n,a.ax).c);for(let z=0;z<3;z++)s[z]+=k[z]}q.c=s.map(a=>a/(sub.length+1))}return this.finish(p,n,q.c,q.m,q.e,v.ds,ao)};
  return{V,I}}
 edge(f,p,m){const r=f.er||.011;let cu=0;for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])cu+=f.d(p[0]+a*r,p[1]+b*r,p[2]+c*r);cu=cu/6/r;return m[3]===.75?clamp((cu-.14)*2.6,-.5,.8):m[3]===0?clamp(cu*1.2,-.3,.02):clamp((cu-.1)*1.8,-.45,.45)}
 mesh(f){const h=f.cell*(this.hi?(f.hk||.6):1),A=[],bb=f.box||this.box||(()=>{const D=[-1.4,-.1,-1.2,1.4,3,1.2];if(this.rig.length!==18)for(const o of this.off)for(let i=0;i<3;i++){D[i]=Math.min(D[i],o[i]-(i===1?.1:1.7));D[i+3]=Math.max(D[i+3],o[i]+(i===0?1.7:1.5))}if(D[1]<-.5)D[1]=-.5;return D})();
  // 거칠게 훑어 표면 근처 덩어리만 남긴다
  const B=4,bs=h*B;const N=[0,1,2].map(i=>Math.ceil((bb[i+3]-bb[i])/bs));const G=new Map,key=(i,j,k)=>(i*4096+j)*4096+k,val=(i,j,k)=>{const q=key(i,j,k);let v=G.get(q);if(v===undefined){v=f.d(bb[0]+i*h,bb[1]+j*h,bb[2]+k*h);G.set(q,v)}return v};
  const vid=new Map,part={v:[],i:[],o:{},f};const blocks=[],lim=bs*1.05+(f.slack||.012);for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++){const d=f.d(bb[0]+(i+.5)*bs,bb[1]+(j+.5)*bs,bb[2]+(k+.5)*bs);if(Math.abs(d)<lim)blocks.push([i,j,k])}
  const vert=(i,j,k)=>{const q=key(i,j,k);if(vid.has(q))return vid.get(q);const c=[];let sx=0,sy=0,sz=0,n=0;for(let a=0;a<8;a++)c.push(val(i+(a&1),j+(a>>1&1),k+(a>>2&1)));for(let a=0;a<8;a++)for(const e of[1,2,4])if(!(a&e)){const u=c[a],v=c[a|e];if(u<0!==v<0){const t=u/(u-v);sx+=(a&1)+(e===1?t:0);sy+=(a>>1&1)+(e===2?t:0);sz+=(a>>2&1)+(e===4?t:0);n++}}if(!n){vid.set(q,-1);return-1}
    let p=[bb[0]+(i+sx/n)*h,bb[1]+(j+sy/n)*h,bb[2]+(k+sz/n)*h],nm=f.ng(...p,h*.25);for(let s=0;s<2;s++){const d=clamp(f.d(...p),-h*.4,h*.4);p=p.map((a,z)=>a-nm[z]*d*.8)}nm=f.ng(...p,Math.max(.0015,h*.22));
    const at=f.attr(...p);let col=at.c;if(f.paint)col=f.paint(p,nm,col,at.m)||col;
    if(f.sn)nm=f.sn(p,nm);const id=part.v.length;part.v.push({p,n:nm,c:C(col),m:at.m,W:at.W});vid.set(q,id);return id};
  for(const[bi,bj,bk]of blocks)for(let a=0;a<B;a++)for(let b=0;b<B;b++)for(let c=0;c<B;c++){const i=bi*B+a,j=bj*B+b,k=bk*B+c,v0=val(i,j,k);
   const quad=(v1,q)=>{if(v0<0===v1<0)return;let V=q.map(t=>vert(...t));if(V.some(x=>x<0))return;if(v0>=0)V=[V[3],V[2],V[1],V[0]];const D=(s,t)=>{const x=part.v[V[s]].p,y=part.v[V[t]].p;return hyp(x[0]-y[0],x[1]-y[1],x[2]-y[2])};D(0,2)<=D(1,3)?part.i.push(V[0],V[1],V[2],V[0],V[2],V[3]):part.i.push(V[0],V[1],V[3],V[1],V[2],V[3])};
   quad(val(i+1,j,k),[[i,j-1,k-1],[i,j,k-1],[i,j,k],[i,j-1,k]]);quad(val(i,j+1,k),[[i-1,j,k-1],[i-1,j,k],[i,j,k],[i,j,k-1]]);quad(val(i,j,k+1),[[i-1,j-1,k],[i,j-1,k],[i,j,k],[i-1,j,k]])}
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const v of part.v)for(let i=0;i<3;i++){b[i]=Math.min(b[i],v.p[i]);b[i+3]=Math.max(b[i+3],v.p[i])}f.bb=b;this.parts.push(part)}}
export const MX=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
// 묶어 담기: 양자화한 이진 자료
export function pack(r,rig,size,hs){if(hs){const{o,k}=hs;for(const v of r.V){let w=0,s=0;for(const[b,q]of v.W){s+=q;if(b===3||b===17)w+=q}w/=s||1;if(w>0){v.p=v.p.map((a,i)=>a+(a-o[i])*(k-1)*w)}}}const n=r.V.length,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const v of r.V)for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],v.p[i]);mx[i]=Math.max(mx[i],v.p[i])}const pos=new Uint16Array(n*4),nor=new Int8Array(n*4),col=new Uint16Array(n*2),mat=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4);
 r.V.forEach((v,i)=>{for(let k=0;k<3;k++){pos[i*4+k]=Math.round((v.p[k]-mn[k])/(mx[k]-mn[k]||1)*65535);nor[i*4+k]=Math.round(clamp(v.n[k],-1,1)*127);}col[i*2]=Math.round(v.u/size*65535);col[i*2+1]=Math.round(v.v/size*65535);mat[i*4]=v.m[0]*255;mat[i*4+1]=v.m[1]*255;mat[i*4+2]=clamp(v.m[2]/8)*255;mat[i*4+3]=v.m[3]*255;const W=v.W.sort((a,b)=>b[1]-a[1]).slice(0,4).filter(w=>w[1]>.02*v.W[0][1]),s=W.reduce((a,b)=>a+b[1],0);let left=255;W.forEach(([b,w],k)=>{const q=k===W.length-1?left:Math.round(w/s*255);left-=q;si[i*4+k]=b;sw[i*4+k]=q})});
 const idx=n>65535?new Uint32Array(r.I):new Uint16Array(r.I);return{n,t:r.I.length/3,mn,mx,w:idx.BYTES_PER_ELEMENT,bufs:[pos,nor,col,mat,si,sw,idx].map(a=>Buffer.from(a.buffer))}}
