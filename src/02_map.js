// ===== 지도: 길·강·정글을 '깎아낸' 열린 땅, 나머지는 벽 =====
// 파랑(0)은 왼쪽 아래, 빨강(1)은 오른쪽 위. 빨강 편은 항상 180도 돌린 것.
const MS=120,NC=.5,NN=MS/NC;
const rot=p=>({x:MS-p[0],z:MS-p[1]});
const LANES={top:[[13,104],[13,34],[14.5,24],[19,18],[25,14.5],[34,13],[104,13]],mid:[[20,100],[100,20]],bot:[[16,107],[86,107],[95,105.5],[101,102],[105.5,95],[107,86],[107,16]]};
const LN=['top','mid','bot'];
const BASEC=[14,106],BASER=25;
// 캠프: 파랑 쪽만 적고 빨강은 돌려서 만든다
const CAMPS0=[
 {k:'blue',p:[30,57],r:4.7,name:'푸른 파수석'},{k:'gromp',p:[24,43],r:3.7,name:'늪두꺼비'},{k:'wolves',p:[30,73.5],r:4.4,name:'달그림자 늑대'},
 {k:'raptors',p:[51.5,84.5],r:4.3,name:'칼부리 무리'},{k:'red',p:[62,92],r:4.6,name:'붉은 덩굴거인'},{k:'krugs',p:[75,98],r:3.6,name:'바위 쌍둥이'}];
const PITS={dragon:{p:[78.5,85],r:5.2},baron:{p:[41.5,35],r:5.2}};
// 정글 통로 [x1,z1,x2,z2,반폭]
const PATHS0=[[30,57,24,43,2],[30,57,30,73.5,2],[24,43,33,33,2.1],[30,57,44,47,2.2],[34,66,47,71,2],[30,73.5,39,80,2],[30,73.5,14,74,1.9],[24,43,13,47,1.9],[30,73.5,26,88,2.1],[22,62,30,60,2],[22,62,22,72,1.8],
 [51.5,84.5,62,92,2],[62,92,75,98,2],[51.5,84.5,56,70,2],[51.5,84.5,36,95,2.1],[62,92,70,76,2.2],[51.5,84.5,48,104,2],[68,95,68,105,1.9],[75,98,88,95,2],[75,98,84,105,1.8],[56,93,44,98,1.8],[62,92,62,82,1.9]];
// 풀숲 [x,z,반길이,반폭,각도]
const BRUSH0=[[8.7,52,4,.9,1.57],[8.7,30,3.6,.9,1.57],[17.4,66,2.6,.9,1.57],[38,51.5,2.2,1.1,-.6],[22,66.5,2.6,1.1,1.57],[42,69.3,2.2,1.2,.4],[27.5,38.6,2,1.2,-.8],
 [60,111.3,4,.9,0],[84,111.3,3.6,.9,0],[49.2,95,2.6,1.2,1.4],[66,84,2.2,1.2,-1.1],[54,77,2.4,1.1,-1.25],[68,100.4,2.2,1.2,1.57],[82,96.2,2.4,1.2,-.2],[52,62.5,2.6,1.2,.785],[90,83,2.2,1.1,-.785],[40,90.6,2,1.1,-.5]];
const both=(a,f)=>{const o=[];for(const v of a){o.push(f(v,0));o.push(f(v,1))}return o};
const PATHS=both(PATHS0,(p,t)=>t?[MS-p[0],MS-p[1],MS-p[2],MS-p[3],p[4]]:p);
const BRUSH=both(BRUSH0,(b,t)=>t?[MS-b[0],MS-b[1],b[2],b[3],b[4]]:b);
const CAMPS=both(CAMPS0,(c,t)=>({k:c.k,team:t,r:c.r,name:c.name,x:t?MS-c.p[0]:c.p[0],z:t?MS-c.p[1]:c.p[1]}));
const laneD=(x,z,l)=>{let d=99;const a=LANES[l];for(let i=1;i<a.length;i++)d=Math.min(d,segD(x,z,a[i-1][0],a[i-1][1],a[i][0],a[i][1]));return d};
const riverD=(x,z)=>segD(x,z,16,16,104,104)-4.4-.7*Math.sin((x+z)*.16);
const baseD=(x,z)=>Math.min(hyp(x-BASEC[0],z-BASEC[1]),hyp(x-(MS-BASEC[0]),z-(MS-BASEC[1])))-BASER;
function openD(x,z){ // 음수 = 열린 땅
  let d=Math.min(laneD(x,z,'top')-5.3,laneD(x,z,'bot')-5.3,laneD(x,z,'mid')-4.7,riverD(x,z),baseD(x,z));
  for(const p of PATHS)d=Math.min(d,segD(x,z,p[0],p[1],p[2],p[3])-p[4]);
  for(const c of CAMPS)d=Math.min(d,hyp(x-c.x,z-c.z)-c.r);
  d=Math.min(d,hyp(x-PITS.dragon.p[0],z-PITS.dragon.p[1])-PITS.dragon.r,hyp(x-PITS.baron.p[0],z-PITS.baron.p[1])-PITS.baron.r);
  const n=(vnoise(x*.42,z*.42)+vnoise((MS-x)*.42,(MS-z)*.42)-1)*.9;
  return Math.max(d+n,6.4-x,6.4-z,x-(MS-6.4),z-(MS-6.4));
}
const WALL=new Uint8Array(NN*NN),BLK=new Uint8Array(NN*NN),ODI=new Float32Array(NN*NN),BR=new Uint8Array(MS*MS),CLR=new Uint8Array(NN*NN);
const ci=(x,z)=>{const i=x/NC|0,j=z/NC|0;return i<0||j<0||i>=NN||j>=NN?-1:j*NN+i};
function brushAt(x,z){for(let i=0;i<BRUSH.length;i++){const b=BRUSH[i],c=Math.cos(b[4]),s=Math.sin(b[4]),dx=x-b[0],dz=z-b[1];if(Math.abs(dx*c+dz*s)<b[2]&&Math.abs(-dx*s+dz*c)<b[3])return i+1}return 0}
function buildMap(){
  for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const d=openD((i+.5)*NC,(j+.5)*NC);ODI[j*NN+i]=d;WALL[j*NN+i]=d>0?1:0}
  for(let j=0;j<MS;j++)for(let i=0;i<MS;i++)BR[j*MS+i]=brushAt(i+.5,j+.5);
}
buildMap();
// 구조물 자리 (파랑 기준)
const STRUCT0=[
 {k:'nexus',p:[20.5,99.5]},{k:'tower',tier:4,lane:'mid',p:[21.5,93.8]},{k:'tower',tier:4,lane:'mid',p:[26.2,98.5]},
 {k:'inhib',lane:'top',p:[13.5,86.5]},{k:'inhib',lane:'mid',p:[29.2,90.8]},{k:'inhib',lane:'bot',p:[33.5,106.5]},
 {k:'tower',tier:3,lane:'top',p:[12.5,79]},{k:'tower',tier:3,lane:'mid',p:[33.2,85]},{k:'tower',tier:3,lane:'bot',p:[41,107.5]},
 {k:'tower',tier:2,lane:'top',p:[14.5,60]},{k:'tower',tier:2,lane:'mid',p:[41.2,80.6]},{k:'tower',tier:2,lane:'bot',p:[60,105.5]},
 {k:'tower',tier:1,lane:'top',p:[11.6,38.5]},{k:'tower',tier:1,lane:'mid',p:[48.2,69.6]},{k:'tower',tier:1,lane:'bot',p:[81.5,108.4]}];
const FOUNT=[{x:10.5,z:109.5},{x:MS-10.5,z:MS-109.5}];
const SR={tower:1.05,inhib:1.3,nexus:1.9};
function rebuildBlk(structs){BLK.set(WALL);
  for(const s of structs){if(s.hp<=0)continue;const r=SR[s.kind]+.25;for(let z=s.z-r;z<=s.z+r;z+=NC)for(let x=s.x-r;x<=s.x+r;x+=NC)if(hyp(x-s.x,z-s.z)<r){const c=ci(x,z);if(c>=0)BLK[c]=1}}
  for(let j=1;j<NN-1;j++)for(let i=1;i<NN-1;i++){const c=j*NN+i;CLR[c]=BLK[c]?0:(BLK[c-1]||BLK[c+1]||BLK[c-NN]||BLK[c+NN]||BLK[c-NN-1]||BLK[c-NN+1]||BLK[c+NN-1]||BLK[c+NN+1])?1:2}
}
const blocked=(x,z)=>{const c=ci(x,z);return c<0||BLK[c]===1},isWall=(x,z)=>{const c=ci(x,z);return c<0||WALL[c]===1};
function losWalk(ax,az,bx,bz){const d=hyp(bx-ax,bz-az),n=Math.ceil(d/.3);for(let i=1;i<=n;i++){const t=i/n;if(blocked(ax+(bx-ax)*t,az+(bz-az)*t))return false}return true}
function losWide(ax,az,bx,bz){const d=hyp(bx-ax,bz-az)||1,px=-(bz-az)/d*.38,pz=(bx-ax)/d*.38;return losWalk(ax,az,bx,bz)&&losWalk(ax+px,az+pz,bx+px,bz+pz)&&losWalk(ax-px,az-pz,bx-px,bz-pz)}
function nearestOpen(x,z){x=clamp(x,6.6,MS-6.6);z=clamp(z,6.6,MS-6.6);if(!blocked(x,z))return{x,z};
  for(let r=.4;r<14;r+=.4)for(let a=0,n=Math.ceil(r*9);a<n;a++){const t=a/n*TAU,X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r;if(!blocked(X,Z))return{x:X,z:Z}}return{x,z}}
// A*: 반 칸 격자, 벽에 붙은 칸은 값을 비싸게
const _g=new Float32Array(NN*NN),_f=new Int32Array(NN*NN),_st=new Uint32Array(NN*NN),_cl=new Uint32Array(NN*NN);let _run=0;
const _heap=[],_hk=[];
function hpush(c,k){let i=_heap.length;_heap.push(c);_hk.push(k);while(i){const p=i-1>>1;if(_hk[p]<=k)break;_heap[i]=_heap[p];_hk[i]=_hk[p];i=p}_heap[i]=c;_hk[i]=k}
function hpop(){const r=_heap[0],c=_heap.pop(),k=_hk.pop(),n=_heap.length;if(n){let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&_hk[j+1]<_hk[j])j++;if(_hk[j]>=k)break;_heap[i]=_heap[j];_hk[i]=_hk[j];i=j}_heap[i]=c;_hk[i]=k}return r}
const D8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function findPath(ax,az,bx,bz){
  const e=nearestOpen(bx,bz);if(losWide(ax,az,e.x,e.z))return[e];
  const s0=nearestOpen(ax,az),s=ci(s0.x,s0.z),t=ci(e.x,e.z);if(s<0||t<0)return[e];if(s===t)return[e];
  const ti=t%NN,tj=t/NN|0;_run++;_heap.length=_hk.length=0;_g[s]=0;_st[s]=_run;_f[s]=-1;hpush(s,0);let it=0,best=s,bh=1e9;
  while(_heap.length&&it++<30000){const c=hpop();if(c===t){best=t;break}if(_cl[c]===_run)continue;_cl[c]=_run;const i=c%NN,j=c/NN|0,g=_g[c];
    for(const d of D8){const n=(j+d[1])*NN+i+d[0];if(BLK[n]||_cl[n]===_run)continue;if(d[0]&&d[1]&&(BLK[j*NN+i+d[0]]||BLK[(j+d[1])*NN+i]))continue;
      const ng=g+d[2]*(CLR[n]===1?1.8:1);if(_st[n]===_run&&_g[n]<=ng)continue;_st[n]=_run;_g[n]=ng;_f[n]=c;
      const dx=Math.abs(i+d[0]-ti),dz=Math.abs(j+d[1]-tj),h=Math.max(dx,dz)+.414*Math.min(dx,dz);if(h<bh){bh=h;best=n}hpush(n,ng+h*1.15)}}
  const raw=[];for(let c=best;c!==-1&&raw.length<3000;c=_f[c])raw.push({x:(c%NN+.5)*NC,z:((c/NN|0)+.5)*NC});raw.reverse();if(best===t)raw[raw.length-1]=e;
  const out=[];let cur={x:ax,z:az},i=0;while(i<raw.length-1){let j=Math.min(raw.length-1,i+60);while(j>i+1&&!losWide(cur.x,cur.z,raw[j].x,raw[j].z))j-=j-i>12?6:1;cur=raw[j];out.push(cur);i=j}
  if(!out.length)out.push(e);return out}
// 시야
const VIS=[new Uint8Array(MS*MS),new Uint8Array(MS*MS)];
const RAYN=72,RDX=new Float32Array(RAYN),RDZ=new Float32Array(RAYN);for(let i=0;i<RAYN;i++){RDX[i]=Math.cos(i/RAYN*TAU)*.85;RDZ[i]=Math.sin(i/RAYN*TAU)*.85}
const WC=new Uint8Array(MS*MS);for(let j=0;j<MS;j++)for(let i=0;i<MS;i++)WC[j*MS+i]=WALL[(j*2+1)*NN+i*2+1]&WALL[j*2*NN+i*2];
function castVis(v,x,z,r){const sb=BR[(z|0)*MS+(x|0)]|0,n=Math.ceil(r/.85);
  for(let a=0;a<RAYN;a++){const dx=RDX[a],dz=RDZ[a];let X=x,Z=z;for(let d=0;d<n;d++){const c=(Z|0)*MS+(X|0),b=BR[c];if(b!==0&&b!==sb)break;v[c]=1;if(WC[c]===1&&d>0)break;X+=dx;Z+=dz;if(X<0||Z<0||X>=MS||Z>=MS)break}}
  }
const seen=(team,x,z)=>{const i=x|0,j=z|0;return i>=0&&j>=0&&i<MS&&j<MS&&VIS[team][j*MS+i]===1};
