// ===== 땅 · 강 · 숲 · 구조물 =====
const TC=['#3f9bff','#ff4a4a'],TCD=['#1c4f9a','#9a1f24'];
const HG=new Float32Array((NN+1)*(NN+1));
const riverDepth=(x,z)=>smooth(.4,-2.6,riverD(x,z)+(vnoise(x*.45,z*.45)-.5)*2.6+(vnoise(x*1.4,z*1.4)-.5)*.8);
function rawH(x,z){const i=clamp(x/NC|0,0,NN-1),j=clamp(z/NC|0,0,NN-1);const d=ODI[j*NN+i];const up=smooth(-.1,1.5,d);const n=vnoise(x*.35,z*.35),n2=vnoise(x*1.3,z*1.3);let h=up*(1.1+n*.5+n2*.25)+smooth(1.6,9,d)*1.7;const ba=smooth(3,-6,baseD(x,z));h-=.62*riverDepth(x,z)*(1-up)*(1-ba);h+=(n2-.5)*.05*(1-ba);return h}
for(let j=0;j<=NN;j++)for(let i=0;i<=NN;i++)HG[j*(NN+1)+i]=rawH(i*NC,j*NC);
function groundY(x,z){const fx=clamp(x/NC,0,NN-.001),fz=clamp(z/NC,0,NN-.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*(NN+1)+i;return lerp(lerp(HG[k],HG[k+1],u),lerp(HG[k+NN+1],HG[k+NN+2],u),v)}
const unitY=(x,z)=>Math.min(groundY(x,z),.25);
const WMC={};
// 구운 배경 도형과 재질 (leaf: 잎만 물들이고 바람에 흔들린다)
const artTex=(()=>{const C={};return k=>C[k]||(C[k]=(()=>{const t=new THREE.Texture(ART.im[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true;return{value:t}})())})();
function envArt(k,o={}){const id=k+(o.leaf?'L':'');if(WMC[id])return WMC[id];const d=artGeo(k),g=d.geo;g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');if(d.lod){g.userData.lod=d.lod;g.setDrawRange(0,d.lod[0])}
  const clf=/cliff/.test(k);const m=wm(clf?new THREE.MeshLambertMaterial({}):new THREE.MeshStandardMaterial({envMapIntensity:o.leaf?.3:.42}),{part:2,key:'env'+(o.leaf?'L':clf?'C':''),own:{uTex:{value:d.tex},...(clf?{uTG:artTex('ggrass'),uTR:artTex('grock')}:{})},fdecl:clf?'uniform sampler2D uTG,uTR;':'',vert:o.leaf?`{float k=max(0.,transformed.y-.5);
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;
#else
float ph=0.;
#endif
transformed.x+=sin(uTime*1.1+ph)*.03*k;transformed.z+=cos(uTime*.9+ph)*.022*k;}`:'',frag:f=>clf?f.replace('diffuseColor.rgb=q*q*1.6;}',`vec3 a=q*q*1.6;float gk=smoothstep(.02,.10,a.g-max(a.r,a.b)*1.02);vec2 w=vWP.xz;float side=smoothstep(-7.,7.,w.x-w.y);
 vec3 t1=texture2D(uTG,w/5.2).rgb;float gv=smoothstep(.08,.9,t1.r),lg=dot(a,vec3(.3,.6,.1)),n0=texture2D(uNoise,w/17.).r;vec3 G=mix(mix(vec3(.075,.190,.050),vec3(.215,.400,.085),gv),mix(vec3(.200,.140,.040),vec3(.450,.320,.085),gv),side);G=mix(G,G*vec3(1.35,1.10,.70),smoothstep(.50,.66,n0));G*=.55+lg*1.9;
 vec2 ru=vec2((w.x+w.y)*.5+(w.x-w.y)*.35,vWP.y)/3.4;vec3 rt=texture2D(uTR,ru).rgb;float str=texture2D(uNoise,vec2(ru.x*.25,vWP.y*.34)).g;vec3 R=a*(.45+1.15*dot(rt,vec3(.4)))*mix(vec3(.80,.86,.98),vec3(1.10,1.02,.90),smoothstep(.35,.65,str));R*=mix(.58,1.,smoothstep(-.1,1.3,vWP.y));R=mix(R,vec3(.10,.17,.06)*(.6+gv),smoothstep(.60,.75,str*.6+n0*.5)*.55);
 diffuseColor.rgb=mix(R*1.2,G*1.42,gk);}`):o.leaf?f.replace('diffuseColor.rgb=q*q*1.6;',`float lf=step(.9,vM.y),lv=dot(normalize(vNormal),normalize(vViewPosition)),ln=texture2D(uNoise,vB.xy*.55+vB.z*.31).b*.5+texture2D(uNoise,vB.zy*.9+vB.x*.23).b*.5;if(lf*(.46-abs(lv))>ln*.62)discard;
diffuseColor.rgb=q*q*1.18*mix(1.,.62+.76*ln,lf);
#ifdef USE_COLOR
diffuseColor.rgb*=mix(vec3(1.),vColor,step(.9,vM.y));
#endif
`).replace('#include <opaque_fragment>','{float b=step(.9,vM.y);vec3 L=normalize((viewMatrix*vec4(uSunD,0.)).xyz);outgoingLight+=diffuseColor.rgb*b*(.30*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.)+.18*smoothstep(0.,1.,dot(normal,L)));}\n#include <opaque_fragment>').replace('#include <common>','#include <common>\nconst vec3 uSunD=vec3(-.52,.8,.34);'):f.replace('diffuseColor.rgb=q*q*1.6;',`diffuseColor.rgb=q*q*1.6;
#ifdef USE_COLOR
diffuseColor.rgb*=vColor;
#endif
`)});return WMC[id]={g,m}}
// ---- 잎: 둥근 덩어리 겉면에 잎 다발 그림을 겹겹이 세운다 (법선은 덩어리 바깥쪽이라 빛이 부드럽다)
const LEAFT=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),q=mulberry(9);const leaf=(x,y,a,l,w,b)=>{g.save();g.translate(x,y);g.rotate(a);const G=g.createLinearGradient(0,0,l,0);G.addColorStop(0,`rgb(${b*.9|0},${b*.9|0},${b*.9|0})`);G.addColorStop(1,`rgb(${b|0},${b|0},${b|0})`);g.fillStyle=G;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.restore()};
  for(let k=0;k<3;k++){const n=[26,22,15][k],R=[96,72,40][k];for(let i=0;i<n;i++){const a=i/n*TAU+q()*.4,r=R*(.35+.35*q());leaf(128+Math.cos(a)*r*.55,128+Math.sin(a)*r*.55,a+(q()-.5)*.7,R*(.5+.25*q()),13+6*q(),[188,220,250][k]-22*q())}}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
const leafMat=wm(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{key:'leaf',own:{uLf:{value:LEAFT}},vdecl:'attribute vec2 aL;varying vec2 vL;varying float vTr;',fdecl:'uniform sampler2D uLf;varying vec2 vL;varying float vTr;',vert:`vL=aL;vTr=step(1.5,aL.x);{float k=max(0.,transformed.y-.4);
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;
#else
float ph=0.;
#endif
transformed.x+=sin(uTime*1.1+ph)*.035*k+(1.-vTr)*sin(uTime*2.3+position.x*5.+position.z*4.+ph)*.018;transformed.z+=cos(uTime*.9+ph)*.025*k;}`,
  frag:f=>f.replace('#include <color_fragment>',`vec4 lq=vTr>.5?vec4(1.):texture2D(uLf,vL);if(lq.a<.45)discard;diffuseColor.rgb=vTr>.5?vec3(.30,.19,.115)*dot(vColor,vec3(.33))*2.6:vColor*pow(lq.r/lq.a,1.3);`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>','{vec3 L=normalize((viewMatrix*vec4(-.52,.8,.34,0.)).xyz);float nl=dot(normal,L),k=smoothstep(-.6,.9,nl);vec3 A=diffuseColor.rgb;outgoingLight=A*mix(vec3(.50,.60,.78),vec3(1.50,1.36,1.02),k);outgoingLight+=A*vec3(.5,.55,.1)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.)*k;}\n#include <opaque_fragment>')});
function foliage(lobes,o){const q=mulberry(o.seed),Pp=[],Nn=[],Cc=[],Uu=[],id=[];const top=Math.max(...lobes.map(l=>l[1]+l[4])),bot=Math.min(...lobes.map(l=>l[1]-l[4])),cx=0,cz=0;
  const card=(x,y,z,n,s)=>{const a=q()*TAU,U=new V3(n.z,.001,-n.x).normalize(),W=new V3().crossVectors(n,U);const u=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W,Math.sin(a)),w=new V3().crossVectors(n,u);const b=Pp.length/3;const t=sat((y-bot)/(top-bot)),sh=lerp(.56,1.10,Math.pow(t,.8))*(.95+.1*q())*lerp(.86,1.06,sat(n.y*.5+.5)),yl=1+.16*t;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const e=.16*s;Pp.push(x+(u.x*i+w.x*j)*s-n.x*e,y+(u.y*i+w.y*j)*s-n.y*e,z+(u.z*i+w.z*j)*s-n.z*e);Nn.push(n.x,n.y,n.z);Cc.push(sh*yl,sh,sh*.94);Uu.push((i+1)/2,(j+1)/2)}id.push(b,b+1,b+2,b,b+2,b+3)};
  // 속을 채운 덩어리: 잎 사이로 뒤쪽 어둠이 비치지 않게
  const core=(()=>{const g=new THREE.IcosahedronGeometry(1,0);return g.attributes.position})();for(const[x,y,z,r,h]of lobes)for(let i=0;i<core.count;i++){const a=core.getX(i),b=core.getY(i),c=core.getZ(i),Y=y+b*h*.8,t=sat((Y-bot)/(top-bot)),v=lerp(.46,.86,Math.pow(t,.8)),m=new V3(a,b,c).lerp(new V3(x+a*r,Y-(bot+top)/2,z+c*r).normalize(),.5).normalize();id.push(Pp.length/3);Pp.push(x+a*r*.8,Y,z+c*r*.8);Nn.push(m.x,m.y,m.z);Cc.push(v*1.05,v,v*.94);Uu.push(.5,.5)}
  for(const t of o.trunk||[]){const c=new THREE.CatmullRomCurve3(t.p.map(a=>new V3(...a))),g=new THREE.TubeGeometry(c,t.n||5,1,6,false),P=g.attributes.position,N=g.attributes.normal,b=Pp.length/3,ns=(t.n||5)+1;for(let i=0;i<P.count;i++){const k=(i/7|0)/(ns-1),ctr=c.getPointAt(Math.min(1,k)),r=lerp(t.r[0],t.r[1],Math.pow(k,.6));Pp.push(ctr.x+N.getX(i)*r,ctr.y+N.getY(i)*r,ctr.z+N.getZ(i)*r);Nn.push(N.getX(i),N.getY(i),N.getZ(i));const s=.75+.35*k;Cc.push(s,s,s);Uu.push(2,0)}for(const k of g.index.array)id.push(b+k)}
  const solid=id.length;
  for(const[x,y,z,r,h]of lobes){const n=Math.round(o.n*r*r);for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.62,a=i*2.39996+q()*.5,s=Math.sqrt(Math.max(0,1-v*v)),d=new V3(Math.cos(a)*s,v,Math.sin(a)*s);const px=x+d.x*r*.86,py=y+d.y*h*.86,pz=z+d.z*r*.86;if(lobes.some(l=>l[0]!==x&&((px-l[0])/l[3])**2+((py-l[1])/l[4])**2+((pz-l[2])/l[3])**2<.42))continue;const m=new V3(px-cx,(py-(bot+top)/2)*1.1,pz-cz).normalize().lerp(d,.55).normalize();card(px,py,pz,m,o.s*(.8+.4*q()))}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Pp),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(Nn),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(Cc),3));g.setAttribute('aL',new THREE.BufferAttribute(new Float32Array(Uu),2));g.setIndex(id);g.userData.solid=solid;return g}
const treeRoot=(r,l)=>[0,1,2,3].map(i=>{const a=i*1.57+.5;return{p:[[0,.5,0],[Math.cos(a)*l*.5,.1,Math.sin(a)*l*.5],[Math.cos(a)*l,-.15,Math.sin(a)*l]],r:[r*.7,r*.25],n:3}});
const PLANT={ntree0:()=>foliage([[0,2.3,0,.86,.72],[.66,1.82,.22,.62,.52],[-.62,1.9,-.2,.64,.54],[.06,1.72,.7,.6,.5],[-.12,1.85,-.68,.56,.5],[-.1,2.85,.05,.52,.42]],{seed:3,n:19,s:.52,trunk:[{p:[[0,-.15,0],[.06,.6,0],[-.04,1.3,.04],[0,2,0]],r:[.2,.08]},...treeRoot(.16,.42)]}),
  ntree1:()=>foliage([[0,1.25,0,.86,.34],[.05,1.75,0,.74,.34],[-.03,2.2,.03,.58,.32],[.02,2.62,0,.42,.3],[0,3.02,0,.25,.3]],{seed:5,n:25,s:.46,trunk:[{p:[[0,-.15,0],[0,1,0],[0,2.6,0]],r:[.17,.05]},...treeRoot(.13,.34)]}),
  ntree2:()=>foliage([[0,3.1,0,1.0,.66],[1.0,2.6,.2,.76,.54],[.2,2.75,1.0,.76,.54],[-.95,2.65,.45,.78,.54],[-.75,2.6,-.8,.74,.52],[.4,2.7,-.95,.76,.54]],{seed:8,n:16,s:.64,trunk:[{p:[[0,-.2,0],[.15,.8,.05],[-.05,1.7,0],[.05,2.6,0]],r:[.34,.14],n:6},...treeRoot(.28,.8),...[0,1,2,3].map(i=>({p:[[0,1.5,0],[Math.cos(i*1.6)*.5,2.05,Math.sin(i*1.6)*.5],[Math.cos(i*1.6)*.95,2.5,Math.sin(i*1.6)*.95]],r:[.12,.05],n:3}))]}),
  nbush0:()=>foliage([[0,.3,0,.42,.36],[.32,.2,.12,.3,.26],[-.3,.22,-.1,.32,.28],[.02,.2,.34,.28,.24]],{seed:12,n:46,s:.32}),nbush1:()=>foliage([[0,.26,0,.38,.3],[.3,.22,-.16,.32,.28],[-.26,.18,.2,.3,.24]],{seed:15,n:50,s:.32})};
const World={grp:new THREE.Group(),structs:{}};scene.add(World.grp);
const pathD=(x,z)=>{let d=99;for(const p of PATHS)d=Math.min(d,segD(x,z,p[0],p[1],p[2],p[3])-p[4]*.5);for(const c of CAMPS)d=Math.min(d,hyp(x-c.x,z-c.z)-c.r*.62);for(const k in PITS)d=Math.min(d,hyp(x-PITS[k].p[0],z-PITS[k].p[1])-3.6);return d};
(()=>{ // 땅
  const n=NN,pos=new Float32Array((n+1)*(n+1)*3),nor=new Float32Array(pos.length),idx=new Uint32Array(n*n*6);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const k=j*(n+1)+i;pos[k*3]=i*NC;pos[k*3+1]=HG[k];pos[k*3+2]=j*NC;const l=HG[k-(i?1:0)],r=HG[k+(i<n?1:0)],u=HG[k-(j?n+1:0)],d=HG[k+(j<n?n+1:0)];const L=Math.hypot(l-r,NC*2,u-d);nor[k*3]=(l-r)/L;nor[k*3+1]=NC*2/L;nor[k*3+2]=(u-d)/L}
  let q=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx[q++]=a;idx[q++]=c;idx[q++]=b;idx[q++]=b;idx[q++]=c;idx[q++]=d}
  const N=360,s=new Uint8Array(N*N*4),s2=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*MS,z=(j+.5)/N*MS,k=(j*N+i)*4;const ld=Math.min(laneD(x,z,'top'),laneD(x,z,'mid'),laneD(x,z,'bot'));
    s[k]=255*smooth(5,1.6,ld);s[k+1]=255*smooth(1.5,-4,baseD(x,z));s[k+2]=255*riverDepth(x,z);s[k+3]=255*sat(.5+ODI[(z/NC|0)*NN+(x/NC|0)]*.12);
    s2[k]=255*smooth(1.6,-.6,pathD(x,z));s2[k+1]=BR[(z|0)*MS+(x|0)]?255:0;s2[k+2]=255*smooth(9.5,7.5,Math.min(dist({x,z},FOUNT[0]),dist({x,z},FOUNT[1])));s2[k+3]=255}
  U.uSplat.value=mkTex(s,N,{clamp:1});U.uSplat2.value=mkTex(s2,N,{clamp:1});
  // 벽마다 덩어리로 나눠 화면 밖은 그리지 않는다
  const gt=k=>{const t=new THREE.Texture(ART.im[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true;return{value:t}};
  const C=8,cs=n/C;const mat=wm(new THREE.MeshLambertMaterial({}),{key:'ground',own:{uTP:gt('gpave'),uTG:gt('ggrass'),uTR:gt('grock')},fdecl:'uniform sampler2D uSplat,uSplat2,uTP,uTG,uTR;vec3 gN;float gR;',
    frag:f=>f.replace('#include <color_fragment>',`
    {vec2 w=vWP.xz;vec4 sp=texture2D(uSplat,w/120.),sq=texture2D(uSplat2,w/120.);vec4 n1=texture2D(uNoise,w/31.),n2=texture2D(uNoise,w/7.3),n3=texture2D(uNoise,w/2.9);
     float side=smoothstep(-9.,9.,w.x-w.y+(n1.r-.5)*16.);
     vec3 tg=texture2D(uTG,w/8.5).rgb,tg2=texture2D(uTG,mat2(.8,-.6,.6,.8)*w/19.).rgb;float gv=mix(tg.r,tg2.r,.35)*1.12,gh=clamp(mix(tg.g,tg2.g,.5)+(n1.r-.5)*.9,0.,1.);
     // 풀: 그늘은 푸르게, 볕은 노랗게
     float gs=smoothstep(.05,.95,gv);vec3 gA=mix(vec3(.060,.150,.052),vec3(.150,.285,.072),gs);gA=mix(gA,gA*vec3(.74,1.0,1.18),smoothstep(.6,.2,gh)*.8);gA=mix(gA,gA*vec3(1.45,1.12,.75),smoothstep(.5,.95,gh)*.8);
     vec3 gB=mix(vec3(.150,.120,.042),vec3(.330,.250,.078),gs);gB=mix(gB,gB*vec3(.70,1.02,.85),smoothstep(.55,.15,gh)*.8);gB=mix(gB,gB*vec3(1.2,.82,.66),smoothstep(.55,.95,gh)*.8);
     vec3 c=mix(gA,gB,side);c*=.90+.2*n1.r;
     // 흙
     float dv=texture2D(uTG,w/6.5+.37).b;vec3 dirt=mix(vec3(.150,.112,.072),vec3(.330,.262,.180),smoothstep(.1,.9,dv));dirt*=.88+.24*smoothstep(.25,.75,n1.g);dirt=mix(dirt,dirt*vec3(.80,1.,.84),smoothstep(.5,.75,n2.r));dirt=mix(dirt,dirt*vec3(1.10,.90,.76),side)*(.8+.4*n2.g);
     // 돌길
     vec3 pv=texture2D(uTP,w/7.2).rgb;vec3 pb=texture2D(uTP,mat2(.7071,-.7071,.7071,.7071)*w/6.6+.31).rgb;float ph=dot(pv,vec3(.4));
     float h=n2.g*.55+n3.b*.45;float ln=sp.r+(h-.5)*.55;
     float path=smoothstep(.30,.66,sq.r+(h-.5)*.75+(gv-.45)*-.5);c=mix(c,dirt,path*.9);
     float lane=smoothstep(.16,.42,ln+(dv-.4)*.3);c=mix(c,dirt*.92,lane);
     vec3 st=pv*pv;st=mix(st,st*vec3(1.10,.95,.84),side)*(.74+.16*n1.g);float stone=smoothstep(.40,.62,ln+(ph-.45)*.5-.34*smoothstep(.56,.74,n1.g*.5+n2.r*.5));c=mix(c,st,stone);
     
     // 기지 바닥: 둥근 문양
     vec2 bc=w.x<w.y?vec2(14.,106.):vec2(106.,14.),nx=w.x<w.y?vec2(20.5,99.5):vec2(99.5,20.5);float bs=smoothstep(.25,.75,sp.g+(h-.5)*.5);bs=max(bs,lane*smoothstep(.2,.5,sp.g));float wl=(sp.a-.5)/.12,inn=1.-smoothstep(.15,.7,wl);bs*=inn;c=mix(gA*.9,c,max(inn,side));
     vec3 bt=w.x<w.y?vec3(.80,.94,1.18):vec3(1.20,.92,.80),sb=mix(vec3(dot(pb*pb,vec3(.33))),pb*pb,.45)*bt*(.74+.14*n1.g);float rn=length(w-nx),an=atan(w.y-nx.y,w.x-nx.x);
     float band=0.,aw=fwidth(rn)+.012;for(int i=0;i<3;i++){float R=i==0?4.2:i==1?7.4:11.8;band=max(band,1.-smoothstep(.05,.05+aw,abs(abs(rn-R)-.26)));}
     float seg=abs(fract(an/6.2832*16.)-.5)*2.;float star=abs(seg*1.5+abs(rn-5.8)*.9-1.2);band=max(band,(1.-smoothstep(.05,.05+aw*1.6,star))*step(4.5,rn)*step(rn,7.1));
     float spoke=abs(fract(an/6.2832*8.)-.5)*rn*.785;band=max(band,(1.-smoothstep(.04,.04+aw,abs(spoke-.22)))*step(7.7,rn)*step(rn,11.5));
     vec3 inl=vec3(.40,.29,.12);sb*=mix(1.,.72,step(3.94,rn)*step(rn,4.46)+step(7.14,rn)*step(rn,7.66)+step(11.54,rn)*step(rn,12.06));sb=mix(sb,inl,band*smoothstep(.25,.45,n3.b+.1));
     float worn=smoothstep(.60,.78,n2.r*.6+n1.g*.45)*(1.-sq.b);c=mix(c,mix(sb,c,worn*.7),bs);
     // 강바닥과 물가
     float rv2=sp.b;vec3 rk=texture2D(uTR,w/5.).rgb;vec3 bed=mix(vec3(.30,.27,.19),vec3(.52,.47,.34),dv);c=mix(c,bed,smoothstep(.06,.4,rv2+(h-.5)*.16)*(1.-bs));c*=1.-.14*smoothstep(.02,.2,rv2)*(1.-smoothstep(.2,.5,rv2));
     // 벼랑
     vec3 fn=normalize(cross(dFdx(vWP),dFdy(vWP)));float sl=1.-smoothstep(.55,.82,abs(fn.y)+(n3.g-.5)*.2);vec3 rx=texture2D(uTR,vec2(w.y,vWP.y)/5.).rgb,rz=texture2D(uTR,vec2(w.x,vWP.y)/5.).rgb;rk=mix(rz,rx,step(abs(fn.z),abs(fn.x)));rk=rk*rk*1.35*mix(vec3(1.0,1.04,1.1),vec3(1.14,.95,.82),side);
     float up=smoothstep(-.2,.9,wl);c=mix(c,rk,up*sl);c=mix(c,c*.9,up*(1.-sl));c*=1.-.40*smoothstep(-1.9,.1,wl)*(1.-up);c*=mix(vec3(.83,.88,.98),vec3(1.06,1.04,1.),smoothstep(.40,.56,texture2D(uNoise,w/88.+uTime*vec2(.0026,.0015)).r));
     c=mix(c,c*vec3(.62,.74,.55),sq.g*.7);
     diffuseColor.rgb=c*1.42;gR=mix(.95,.62,max(bs,stone)*smoothstep(.3,.6,ph));
     vec2 e=vec2(.05,0.);float s0=texture2D(uNoise,w/2.9).g,sx=texture2D(uNoise,(w+e.xy)/2.9).g,sz=texture2D(uNoise,(w+e.yx)/2.9).g;gN=vec3(s0-sx,0.,s0-sz)*(.5+up*1.2)*(1.-.7*max(bs,stone));}`)
     .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')});
  for(let cj=0;cj<C;cj++)for(let ci2=0;ci2<C;ci2++){const id=[];for(let j=cj*cs;j<(cj+1)*cs;j++)for(let i=ci2*cs;i<(ci2+1)*cs;i++){const k=(j*n+i)*6;for(let a=0;a<6;a++)id.push(idx[k+a])}
    const map=new Map,p2=[],n2=[],i2=[];for(const v of id){let m=map.get(v);if(m===undefined){m=p2.length/3;map.set(v,m);p2.push(pos[v*3],pos[v*3+1],pos[v*3+2]);n2.push(nor[v*3],nor[v*3+1],nor[v*3+2])}i2.push(m)}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p2),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n2),3));g.setIndex(i2);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=false;World.grp.add(m)}
  // 강물
  const wg=new THREE.PlaneGeometry(MS,MS);wg.rotateX(-PI/2);wg.translate(60,-.2,60);
  const wmw=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vWP;uniform float uTime;uniform sampler2D uNoise,uSplat;uniform vec3 uSun;${GFOG}
    void main(){vec2 w=vWP.xz;vec4 sp=texture2D(uSplat,w/120.);float d=sp.b*(1.-sp.g);if(d<.05)discard;float T=uTime;
     // 강은 대각선으로 흐른다: l=흐르는 방향, a=가로 방향
     vec2 W=vec2(w.x+w.y,w.y-w.x)*.7071;float bend=texture2D(uNoise,w/46.).r-.5;W.y+=bend*5.;
     float sl=1.-.45*smoothstep(.75,.2,d);vec2 q1=vec2(W.x/19.-T*.030*sl,W.y/8.),q2=vec2(W.x/10.-T*.052*sl,W.y/5.2+.37),q3=w/3.1+vec2(T*.03,-T*.022);float e=.012;
     #define HT(o) (texture2D(uNoise,q1+o).r*.9+texture2D(uNoise,q2+o*1.6).g*.55)
     float h0=HT(vec2(0.));vec2 gr=vec2(HT(vec2(e,0.))-h0,HT(vec2(0.,e))-h0);vec2 fine=vec2(texture2D(uNoise,q3+vec2(.02,0.)).b-texture2D(uNoise,q3).b,texture2D(uNoise,q3+vec2(0.,.02)).b-texture2D(uNoise,q3).b);
     vec2 gw=vec2(gr.x-gr.y,gr.x+gr.y)*.7071;vec3 n=normalize(vec3(-gw.x*2.6-fine.x*1.1,1.,-gw.y*2.6-fine.y*1.1)),v=normalize(cameraPosition-vWP);
     // 깊이에 따른 물빛
     vec3 sh=vec3(.16,.56,.50),md=vec3(.035,.30,.36),dp=vec3(.012,.125,.215);vec3 col=mix(sh,md,smoothstep(.10,.55,d));col=mix(col,dp,smoothstep(.50,1.,d+(h0-.72)*.35));col*=.86+.45*smoothstep(.45,1.05,h0);
     // 얕은 곳의 빛그물
     vec2 k=w*.17+gw*1.2;float c1=abs(texture2D(uNoise,k+T*.012).g-.5),c2=abs(texture2D(uNoise,k*1.13-T*.015+.4).g-.5);col+=vec3(.30,.46,.34)*smoothstep(.07,.0,c1+c2*.65)*(1.-smoothstep(.25,.85,d))*.9;
     // 하늘이 비친다
     vec3 r=reflect(-v,n);float fr=.05+.95*pow(1.-max(dot(n,v),0.),4.);vec2 cq=r.xz/(r.y+.35)*.9+w*.012;float cl=smoothstep(.42,.70,texture2D(uNoise,cq*.35+T*.003).r);vec3 sky=mix(vec3(.17,.36,.62),vec3(.95,.93,.90),cl*.8);col=mix(col,sky,clamp(fr*1.35+cl*.10,0.,.62));
     // 물살 결: 흐르는 쪽으로 길게 늘어진 흰 줄
     float s1=texture2D(uNoise,vec2(W.x/24.-T*.034*sl,W.y/2.7)).g,s2=texture2D(uNoise,vec2(W.x/13.-T*.06*sl,W.y/1.6+.3)).b;float st=smoothstep(.62,.86,s1*.62+s2*.46);col=mix(col,vec3(.50,.80,.86),st*.40*smoothstep(.2,.6,d));
     // 햇살 반짝임
     float sp2=pow(max(dot(reflect(-uSun,n),v),0.),70.);float tw=texture2D(uNoise,w/1.3+vec2(T*.05,-T*.04)).b*texture2D(uNoise,w/1.9-vec2(T*.04,T*.05)).b;col+=vec3(1.,.95,.80)*(sp2*.55+smoothstep(.47,.60,tw)*1.2*(.12+sp2*2.));
     // 물가 거품: 안쪽 띠 하나, 밀려오는 띠 하나, 사이사이 끊김
     float fn=texture2D(uNoise,w/2.3+vec2(T*.02)).g,fb=texture2D(uNoise,w/.9-vec2(T*.03)).b;float wv=d+(fn-.5)*.16;float fo=smoothstep(.20,.13,wv);float pz=fract(T*.16+bend);float bd=.16+.20*(1.-pz);fo=max(fo,smoothstep(.030,.0,abs(wv-bd))*smoothstep(0.,.25,pz)*smoothstep(1.,.6,pz)*.8);fo*=smoothstep(.22,.55,fb+.25*smoothstep(.3,.1,wv));col=mix(col,vec3(.93,.99,.98),clamp(fo,0.,1.)*.85);
     float al=smoothstep(.05,.16,d)*mix(.42,.95,smoothstep(.12,.62,d));gl_FragColor=vec4(fow(col,vWP),max(al,smoothstep(.05,.11,d)*clamp(fo,0.,1.)*.85));}`});
  const wm2=new THREE.Mesh(wg,wmw);wm2.renderOrder=1;World.grp.add(wm2)})();
// ---- 식물·바위 (덩어리별 인스턴스) ----
const CK=10;
function scatter(list,geos,mat,shadow=true){ // list: {v,x,y,z,s,ry,sy,c}
  const B={};for(const o of list){const k=(o.x/(MS/CK)|0)+'_'+(o.z/(MS/CK)|0)+'_'+o.v;(B[k]=B[k]||[]).push(o)}
  for(const k in B){const a=B[k],g=geos[a[0].v],m=new THREE.InstancedMesh(g,mat,a.length);a.forEach((o,i)=>{m.setMatrixAt(i,TX(o.x,o.y,o.z,o.rx||0,o.ry||0,0,o.s*(o.sx||1),o.s*(o.sy||1),o.s));if(o.c)m.setColorAt(i,o.c)});m.computeBoundingSphere();m.castShadow=shadow;m.receiveShadow=mat!==leafMat;const L=g.userData.lod,Q=g.userData.solid;if(Q){m.onBeforeShadow=()=>g.setDrawRange(0,Q);m.onAfterShadow=()=>g.setDrawRange(0,1/0)}if(L){m.onBeforeShadow=()=>g.setDrawRange(L[0],L[1]);m.onAfterShadow=()=>g.setDrawRange(0,L[0])}World.grp.add(m);(World.last=World.last||[]).push(m)}}
function blob(r,d,amp,seed,sq=1){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i).normalize();const n=vnoise(_v.x*2.2+seed,_v.y*2.2+_v.z*2.2+seed*3)-.5,n2=vnoise(_v.x*5+seed,_v.z*5+_v.y*5)-.5;_v.multiplyScalar(r*(1+n*amp+n2*amp*.5));p.setXYZ(i,_v.x,_v.y*sq,_v.z)}g.computeVertexNormals();
  // 부드러운 법선(구 방향 섞기)
  const N=g.attributes.normal;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i).normalize();N.setXYZ(i,lerp(N.getX(i),_v.x,.6),lerp(N.getY(i),_v.y,.6),lerp(N.getZ(i),_v.z,.6))}return g}
// 열린 땅의 가장자리 선 뽑기
const ODs=(x,z)=>{const fx=clamp(x/NC-.5,0,NN-1.001),fz=clamp(z/NC-.5,0,NN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*NN+i;return lerp(lerp(ODI[k],ODI[k+1],u),lerp(ODI[k+NN],ODI[k+NN+1],u),v)};
const EDGE=(()=>{const nx=new Map,key=(a,h)=>a*2+h,pt=new Map;const ip=(a,b,h)=>{const k=key(a,h);if(!pt.has(k)){const t=ODI[a]/(ODI[a]-ODI[b]),i=a%NN,j=a/NN|0;pt.set(k,h?{x:(i+.5)*NC,z:(j+.5+t)*NC}:{x:(i+.5+t)*NC,z:(j+.5)*NC})}return k};
  for(let j=0;j<NN-1;j++)for(let i=0;i<NN-1;i++){const a=j*NN+i,b=a+1,c=a+NN,d=c+1,q=(ODI[a]>0?1:0)|(ODI[b]>0?2:0)|(ODI[c]>0?4:0)|(ODI[d]>0?8:0);if(!q||q===15)continue;const T=()=>ip(a,b,0),B=()=>ip(c,d,0),L=()=>ip(a,c,1),R=()=>ip(b,d,1),s=(p,q)=>nx.set(p,q);
    // 벽을 왼쪽에 두고 걷는다
    ({1:()=>s(T(),L()),2:()=>s(R(),T()),3:()=>s(R(),L()),4:()=>s(L(),B()),5:()=>s(T(),B()),6:()=>{s(R(),T());s(L(),B())},7:()=>s(R(),B()),8:()=>s(B(),R()),9:()=>{s(T(),L());s(B(),R())},10:()=>s(B(),T()),11:()=>s(B(),L()),12:()=>s(L(),R()),13:()=>s(T(),R()),14:()=>s(L(),T())})[q]()}
  const out=[];while(nx.size){const k0=nx.keys().next().value;let k=k0;const l=[];while(nx.has(k)){const n=nx.get(k);nx.delete(k);l.push(pt.get(k));k=n}if(l.length<12)continue;let P=l;for(let it=0;it<3;it++)P=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return{x:(a.x+p.x*2+b.x)/4,z:(a.z+p.z*2+b.z)/4}});out.push(P)}return out})();
const gA=['#8cc05a','#74b25a','#5fa35f','#a3c65c','#5a9c74'].map(hexL),gB=['#e0a04a','#d67c44','#e8c05a','#b8a850','#d06a50'].map(hexL);
const laneAll=(x,z)=>Math.min(laneD(x,z,'top'),laneD(x,z,'mid'),laneD(x,z,'bot'));
(()=>{
  const r=mulberry(77);function pick2(a,r){return a[r()*a.length|0]}
  const put=(L,k,o,x,z,ry,s=1,c,y,sy)=>L.push({k,o,x,z,ry,s,c,y:y??groundY(x,z),sy});const L=[];const hx=h=>hexL(h);
  // 성벽과 절벽
  for(const P of EDGE){const n=P.length,cum=[0];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];cum.push(cum[i]+hyp(b.x-a.x,b.z-a.z))}const len=cum[n],at=s=>{s=((s%len)+len)%len;let i=0,j=n;while(j-i>1){const m=i+j>>1;if(cum[m]<=s)i=m;else j=m}const t=(s-cum[i])/(cum[i+1]-cum[i]||1),a=P[i],b=P[(i+1)%n];return{x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)}};
    const N=Math.max(4,Math.round(len/2.15)),st=len/N;const J=[];for(let i=0;i<N;i++)J.push(at(i*st));const T=J.map((a,i)=>{const b=J[(i+1)%N],x=(a.x+b.x)/2,z=(a.z+b.z)/2;return riverDepth(x,z)<.05&&(laneAll(x,z)<7.2||baseD(x,z)<1.5)});
    for(let i=0;i<N;i++){const a=J[i],b=J[(i+1)%N],dx=b.x-a.x,dz=b.z-a.z,l=hyp(dx,dz)||1;let ox=-dz/l,oz=dx/l;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(ODs(mx+ox*.6,mz+oz*.6)>ODs(mx-ox*.6,mz-oz*.6)){ox=-ox;oz=-oz}const t=mx>mz?1:0,ry=Math.atan2(ox,oz),W=T[i];
      if(W){const q=r(),v=q<.48?0:q<.62?1:2;L.push({k:'nwall'+t+v,x:mx-ox*.38,z:mz-oz*.38,ry,s:1,sx:l/2.28,y:-.06,c:hx('#ffffff').multiplyScalar(.86+r()*.22)});const pv=(i+N-1)%N,a0=J[pv],d0x=a.x-a0.x,d0z=a.z-a0.z,bend=Math.abs(Math.atan2(dx*d0z-dz*d0x,dx*d0x+dz*d0z));if(!T[pv]||bend>.45||i%4===0)L.push({k:'npost'+t,x:a.x-ox*.3,z:a.z-oz*.3,ry,s:.86,y:-.05})}
      else{const g=riverDepth(mx,mz)>.05;L.push({k:'ncliff'+(r()*4|0),x:mx-ox*.5,z:mz-oz*.5,ry:ry+(r()-.5)*.3,s:1.02+r()*.28,sy:1.05+r()*.5,y:g?-.45:-.1,c:(t?new THREE.Color(1.22,.92,.68):new THREE.Color(.96,1,1.04)).multiplyScalar(.9+r()*.16)})}
      // 벽 위 덤불
      if(r()<.62){const d=.95+r()*.5,x=mx-ox*d+(r()-.5),z=mz-oz*d+(r()-.5);L.push({k:'nbush'+(r()*2|0),o:1,x,z,ry:r()*TAU,s:.8+r()*.6,y:groundY(x,z)-.12,c:pick2(t?gB:gA,r).clone().multiplyScalar(.9+r()*.4)})}
      if(r()<.1&&!W){const x=mx+ox*.5,z=mz+oz*.5;L.push({k:'nbush1',o:1,x,z,ry:r()*TAU,s:.5+r()*.25,y:groundY(x,z)-.05,c:pick2(t?gB:gA,r).clone()})}}}
  // 숲
  for(let z=-14;z<MS+14;z+=1.72)for(let x=-14;x<MS+14;x+=1.72){const X=x+r()*1.5,Z=z+r()*1.5,out=X<0||Z<0||X>MS||Z>MS,d=openD(X,Z);if(d<1.35||r()<(out?.4:.1))continue;const side=smooth(-7,7,X-Z+(r()-.5)*12),big=sat((d-1.2)/3);let v=r()<.3?1:big>.45&&r()<.36?2:0;const red=r()<side,c=pick2(red?gB:gA,r).clone().multiplyScalar(.85+r()*.3);L.push({k:'ntree'+v,o:1,x:X,z:Z,y:groundY(X,Z)-.15,s:(.6+r()*.34)*(.84+big*.4)*(v===2?.95:1),sy:.9+r()*.28,ry:r()*TAU,c});if(d<3&&r()<.35)L.push({k:'nbush'+(r()*2|0),o:1,x:X+r()-.5,z:Z+.9,y:groundY(X,Z)-.1,s:.8+r()*.5,ry:r()*TAU,c:c.clone().multiplyScalar(.95)})}
  // 유적: 벽 위와 정글 모퉁이
  let np=0;for(let i=0;i<4000&&np<46;i++){const X=8+r()*104,Z=8+r()*104,d=openD(X,Z);if(d<.75||d>1.5||laneAll(X,Z)<7)continue;if(L.some(o=>/pillar|statue/.test(o.k)&&hyp(o.x-X,o.z-Z)<7))continue;for(let q=L.length-1;q>=0;q--)if(/tree|bush/.test(L[q].k)&&hyp(L[q].x-X,L[q].z-Z)<1.5)L.splice(q,1);L.push({k:'npillar'+(r()<.45?0:1),x:X,z:Z,ry:r()*TAU,s:.92+r()*.2,y:groundY(X,Z)-.25,c:hx(X>Z?'#f0dccb':'#e0e8ee')});np++}
  // 문지기 석상: 길이 기지로 들어서는 곳
  const gate=[[8.6,74.5],[17.9,74.5],[45.5,111.4],[45.5,102.1],[31.6,80.4],[39.6,88.4]];for(const g of gate)for(let t=0;t<2;t++){let x=t?MS-g[0]:g[0],z=t?MS-g[1]:g[1];let b=null,bd=9;for(let a=0;a<48;a++)for(let q=0;q<3;q+=.25){const X=x+Math.cos(a*.131)*q,Z=z+Math.sin(a*.131)*q,d=ODs(X,Z);if(d>.5&&d<1&&q<bd){bd=q;b=[X,Z]}}if(!b)continue;[x,z]=b;for(let q=L.length-1;q>=0;q--)if(!/cliff/.test(L[q].k)&&hyp(L[q].x-x,L[q].z-z)<(/tree|bush/.test(L[q].k)?1.9:/post/.test(L[q].k)?1:0))L.splice(q,1);const n=t?[106,14]:[14,106],s=3;const gx=ODs(x-.5,z)-ODs(x+.5,z),gz=ODs(x,z-.5)-ODs(x,z+.5);L.push({k:'nstatue'+t,x,z,ry:Math.atan2(gx,gz),s:1.12,y:.25})}
  const by={};for(const o of L)(by[o.k]=by[o.k]||[]).push(o);for(const k in by){if(PLANT[k]){scatter(by[k].map(o=>({...o,v:0})),[PLANT[k]()],leafMat);continue}const A=envArt(k);scatter(by[k].map(o=>({...o,v:0})),[A.g],A.m)}
  // 풀 · 수풀 · 꽃
  const blade=(n,h,w,sp,seed)=>{const q=mulberry(seed),P=[],N=[],C=[];for(let i=0;i<n;i++){const a=q()*TAU,d=Math.sqrt(q())*sp,x=Math.cos(a)*d,z=Math.sin(a)*d,H=h*(.65+q()*.6),b=q()*TAU,lx=Math.cos(b)*H*.34,lz=Math.sin(b)*H*.34,wx=Math.cos(b+1.57)*w,wz=Math.sin(b+1.57)*w;const v=[[x-wx,0,z-wz],[x+wx,0,z+wz],[x+lx*.45-wx*.75,H*.6,z+lz*.45-wz*.75],[x+lx*.45+wx*.75,H*.6,z+lz*.45+wz*.75],[x+lx,H,z+lz]];for(const t of[[0,1,2],[2,1,3],[2,3,4]])for(const k of t){P.push(...v[k]);N.push(0,1,0);const s=k<2?.62:k<4?.92:1.25;C.push(s,s,s)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));return g};
  const gm=wm(new THREE.MeshLambertMaterial({color:new THREE.Color(1.35,1.35,1.35),vertexColors:true,side:THREE.DoubleSide}),{key:'grass',vert:`{float k=transformed.y*transformed.y;
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4;
#else
float ph=0.;
#endif
transformed.x+=sin(uTime*1.7+ph)*.16*k;transformed.z+=cos(uTime*1.3+ph)*.1*k;}`,frag:f=>f.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')});
  const sh=[],gr=[],cA=hexL('#7fb352'),cB=hexL('#c8a452');for(let z=6;z<MS-6;z+=.8)for(let x=6;x<MS-6;x+=.8){const X=x+r()*.8,Z=z+r()*.8,d=openD(X,Z);if(d>.25||r()<.16)continue;const ld=Math.min(laneD(X,Z,'top'),laneD(X,Z,'mid'),laneD(X,Z,'bot'));if(ld<3.4||baseD(X,Z)<1||riverDepth(X,Z)>.05||pathD(X,Z)<.1&&r()<.8)continue;gr.push({v:0,x:X,y:groundY(X,Z),z:Z,s:.75+r()*.6,ry:r()*TAU,c:cA.clone().lerp(cB,sat(smooth(-8,8,X-Z)+(r()-.5)*.3)).multiplyScalar(.85+r()*.3)})}
  scatter(gr,[blade(13,.27,.034,.56,3)],gm,false);
  {const tf=[],tfl=[],M=new THREE.Matrix4,V=new V3;for(const k in by){if(!/cliff|nwall/.test(k))continue;const cl=/cliff/.test(k),d=artGeo(k),P=d.geo.attributes.position,N=d.geo.attributes.normal,top=[];d.geo.computeBoundingBox();const H=d.geo.boundingBox.max.y;for(let i=0;i<P.count;i++)if(N.getY(i)>.80&&P.getY(i)>H*(cl?.62:.8))top.push(i);if(!top.length)continue;
    for(const o of by[k]){M.copy(TX(o.x,o.y,o.z,0,o.ry||0,0,o.s*(o.sx||1),o.s*(o.sy||1),o.s));const n=cl?9:2;for(let i=0;i<n;i++){V.fromBufferAttribute(P,top[r()*top.length|0]).applyMatrix4(M);const side=smooth(-6,6,V.x-V.z+(r()-.5)*4);tf.push({v:0,x:V.x,y:V.y-.03,z:V.z,s:(cl?.8:.55)+r()*.55,sy:.8+r()*.5,ry:r()*TAU,c:hexL('#86b94e').lerp(hexL('#cda648'),side).multiplyScalar(.78+r()*.42)});if(cl&&r()<.05)tfl.push({v:0,x:V.x,y:V.y-.02,z:V.z,s:.8+r()*.5,ry:r()*TAU,c:hexL(pick2(side>.5?['#ffb04a','#ff7a5a','#ffe08a']:['#ffffff','#ffd0ec','#fff0a0','#a8d4ff'],r))})}}}
   scatter(tf,[blade(9,.34,.036,.42,5)],gm,false);World.tfl=tfl}
  for(const b of BRUSH)for(let i=0;i<b[2]*b[3]*15;i++){const u=(r()*2-1)*b[2],v=(r()*2-1)*b[3],c=Math.cos(b[4]),s=Math.sin(b[4]),X=b[0]+u*c-v*s,Z=b[1]+u*s+v*c;if(isWall(X,Z))continue;sh.push({v:0,x:X,y:groundY(X,Z),z:Z,s:.9+r()*.4,ry:r()*TAU,c:hexL(X-Z>0?'#c9a24e':'#69a052').multiplyScalar(.58+r()*.24)})}
  World.last=[];scatter(sh,[blade(9,1.2,.075,.4,8)],gm,false);World.brush=World.last;
  const fl=[],fg=(()=>{const b=new GB();for(let i=0;i<5;i++){const a=i*1.3,x=Math.cos(a)*.16*(i?1:0),z=Math.sin(a)*.16*(i?1:0);b.add(gSph(),TX(x,.2+i*.02,z,0,0,0,.05,.035,.05),'#ffffff',{e:.12,r:.8});b.add(gCyl(.01,.01,4),TX(x,.1,z,0,0,0,1,.2,1),'#5a8a3a',{})}return b.geo()})();
  for(let i=0;i<620;i++){const X=r()*MS,Z=r()*MS,d=openD(X,Z);if(d>.1||d<-2.2||baseD(X,Z)<1||riverDepth(X,Z)>.02)continue;fl.push({v:0,x:X,y:groundY(X,Z),z:Z,s:.8+r()*.7,ry:r()*TAU,c:hexL(X>Z?pick2(['#ffb04a','#ff6a5a','#ffe08a'],r):pick2(['#9fd0ff','#e6b0ff','#fff0b0'],r))})}scatter(fl.concat(World.tfl),[fg],partMat(),false);
  // 물가: 조약돌, 갈대, 수련 잎
  const st=[],rd=[],ly=[];for(let i=0;i<9000;i++){const X=r()*MS,Z=r()*MS,d=riverDepth(X,Z);if(d<.02||baseD(X,Z)<1||isWall(X,Z))continue;const ln=laneAll(X,Z);if(d<.34&&r()<.34)st.push({v:r()*3|0,x:X,y:groundY(X,Z)-.02,z:Z,s:.10+r()*r()*.34,sy:.6+r()*.3,ry:r()*TAU,c:hexL(pick2(['#b4aa98','#8f948f','#9c8f7c','#c8bfae'],r))});
    else if(d>.05&&d<.28&&ln>6&&r()<.5)for(let q=0;q<3;q++)rd.push({v:0,x:X+(r()-.5)*.7,y:groundY(X,Z)-.05,z:Z+(r()-.5)*.7,s:.65+r()*.5,sy:1+r()*.4,ry:r()*TAU,c:hexL(X-Z>6?'#b89a52':'#7da85a').multiplyScalar(.6+r()*.3)});
    else if(d>.45&&ln>7&&vnoise(X*.22,Z*.22)>.60&&r()<.75)ly.push({v:r()<.22?1:0,x:X,y:-.17,z:Z,s:.22+r()*.26,ry:r()*TAU,c:hexL(pick2(['#3f7a3c','#4f8a3e','#356b44'],r)).multiplyScalar(.8+r()*.35)})}
  const pb=[3,7,12].map(q=>{const b=new GB();b.add(blob(1,1,.5,q,.8),TX(0,.25,0),'#ffffff',{r:.75});return b.geo()});scatter(st,pb,partMat(),false);scatter(rd,[blade(7,1.05,.05,.26,11)],gm,false);
  const pad=fl=>{const b=new GB(),sh=new THREE.Shape;sh.moveTo(0,0);sh.absarc(0,0,1,.25,TAU-.1,false);const G=new THREE.ShapeGeometry(sh,14).rotateX(-PI/2);b.add(G,TX(0,0,0),'#8a9a70',{r:.6});b.add(G,TX(.02,.012,0,0,0,0,.88,1,.88),'#e4f0c8',{r:.5});b.add(G,TX(.03,.022,0,0,0,0,.55,1,.55),'#b4cc94',{r:.5});for(let i=1;i<9;i++){const a=.25+i*.66;b.add(gSph(),TX(Math.cos(a)*.46,.02,Math.sin(a)*-.46,0,a,0,.42,.015,.018),'#f4ffd8',{r:.5})}if(fl)for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=i/7*TAU+k*.4;b.add(gSph(),TX(Math.cos(a)*(.24-k*.1),.16+k*.12,Math.sin(a)*(.24-k*.1),Math.sin(a)*.6,0,-Math.cos(a)*.6,.12,.24,.12),'#ffd0e6',{e:.25,r:.6})}return b.geo()};scatter(ly,[pad(0),pad(1)],partMat(),false)})();
// ---- 구조물 ----
const gCrys=(()=>{const b=new GB();const g=new THREE.CylinderGeometry(0,.5,1,6,1);b.add(g,TX(0,.5,0),'#ffffff',{e:1});b.add(g,TX(0,-.32,0,PI,0,0,1,.65,1),'#ffffff',{e:1});return b.geo()})();
const crysMat=t=>wm(new THREE.MeshStandardMaterial({color:hexL(TC[t]),emissive:hexL(TC[t]),emissiveIntensity:1.5,roughness:.15,metalness:.1,flatShading:true}),{key:'crys'});
const CRM=[crysMat(0),crysMat(1)],STM=partMat();
const SART=(k,t,tier)=>envArt(k==='tower'?(tier>=3?'ntowerb':'ntower')+t:'n'+k+t);
function buildStructs(){for(const k in World.structs)scene.remove(World.structs[k].g);World.structs={};
  for(const s of S.structs){const g=new THREE.Group,A=SART(s.kind,s.team,s.tier);const m=new THREE.Mesh(A.g,A.m);m.castShadow=m.receiveShadow=true;g.add(m);const y=groundY(s.x,s.z);g.position.set(s.x,y,s.z);g.rotation.y=s.kind==='tower'?.4:0;
    const c=new THREE.Mesh(gCrys,CRM[s.team]);c.castShadow=true;const sc=s.kind==='tower'?.62:s.kind==='inhib'?1.15:2;c.scale.set(sc*.8,sc*1.25,sc*.8);c.position.y=s.kind==='tower'?3.55:s.kind==='inhib'?1.7:3;g.add(c);const sh=[];if(s.kind==='nexus')for(let i=0;i<5;i++){const q=new THREE.Mesh(gCrys,CRM[s.team]);q.scale.setScalar(.3);g.add(q);sh.push(q)}
    const RA=envArt('nrub'+s.team),ru=new THREE.Mesh(RA.g,RA.m);ru.receiveShadow=ru.castShadow=true;ru.visible=false;if(s.kind!=='tower')ru.scale.setScalar(s.kind==='inhib'?1.1:1.9);g.add(ru);scene.add(g);World.structs[s.id]={g,m,c,ru,sh,u:s,y0:c.position.y,fall:0}}}
function tickStructs(t,dt){for(const k in World.structs){const o=World.structs[k],a=o.u.alive;if(!a&&o.fall<1)o.fall=Math.min(1,o.fall+dt*.9);else if(a)o.fall=0;const f=o.fall;o.ru.visible=f>.35;o.m.visible=o.c.visible=f<1;o.m.position.y=-f*f*3.4;o.m.rotation.z=f*f*.35;o.c.position.y=o.y0+Math.sin(t*1.4+o.u.id)*.1-f*f*4;o.c.rotation.y=t*(o.u.kind==='tower'?.7:.5);o.sh.forEach((q,i)=>{const r=t*.8+i*TAU/5;q.visible=f<.3;q.position.set(Math.cos(r)*1.5,3+Math.sin(t*1.7+i*2)*.4,Math.sin(r)*1.5);q.rotation.y=t*2})}}
// 우물 · 깃발 · 길가 등불
(()=>{for(let t=0;t<2;t++){const F=FOUNT[t],A=envArt('nfount'+t),m=new THREE.Mesh(A.g,A.m);m.position.set(F.x,groundY(F.x,F.z)+.02,F.z);m.castShadow=m.receiveShadow=true;World.grp.add(m);
    const L=[],P0=[[18.6,82],[8,83],[34,87],[29,84],[38,102.3],[39,112],[26.5,104.5],[15,95.6],[42.6,101.8],[18.9,78]];for(const p of P0){const q=t?rot(p):{x:p[0],z:p[1]};L.push({v:0,x:q.x,y:groundY(q.x,q.z)-.05,z:q.z,s:.95,ry:t?PI/4:PI/4})}const B=envArt('nflag'+t);B.m.side=THREE.DoubleSide;scatter(L,[B.g],B.m)}
  const L=[];for(const n of LN)for(let s=24;s<LPATH[n].len-20;s+=13){const p=laneP(n,s),q=laneP(n,s+.5),dx=q.x-p.x,dz=q.z-p.z,k=hyp(dx,dz)||1,w=n==='mid'?4.5:4.9,sd=(s/13|0)%2?1:-1;const x=p.x-dz/k*w*sd,z=p.z+dx/k*w*sd;if(isWall(x,z)||riverDepth(x,z)>.1||BR[(z|0)*MS+(x|0)])continue;L.push({v:0,x,y:groundY(x,z),z,s:1,ry:s})}const A=envArt('nlamp');scatter(L,[A.g],A.m)})();
// ---- 지도 바깥 땅과 하늘 ----
(()=>{const m=wm(new THREE.MeshStandardMaterial({color:0x4a7040,roughness:1,envMapIntensity:.2}),{key:'outer'});for(const[x,z,w,h]of[[60,-60,400,120],[60,180,400,120],[-60,60,120,120],[180,60,120,120]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-PI/2),m);q.position.set(x,1.1,z);World.grp.add(q)}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(100,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uNoise:U.uNoise,uTime:U.uTime,uK:U.uHaze},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D uNoise;uniform float uTime;uniform vec4 uK;void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(vec3(1.05,.50,.24),vec3(.42,.30,.42),smoothstep(-.02,.22,y));c=mix(c,vec3(.07,.12,.30),smoothstep(.15,.62,y));float s=max(0.,dot(n,normalize(vec3(-.55,.10,.83))));c+=vec3(1.5,.75,.28)*pow(s,14.)+vec3(2.,1.4,.8)*pow(s,220.);vec2 q=n.xz/(max(y,.02)+.28);float k=texture2D(uNoise,q*.16+uTime*.0012).r*.65+texture2D(uNoise,q*.42-uTime*.0016).r*.35;k=smoothstep(.5,.74,k)*smoothstep(.0,.16,y);c=mix(c,mix(vec3(.95,.55,.38),vec3(.28,.27,.42),smoothstep(.06,.5,y))+vec3(.5,.28,.1)*pow(s,5.),k*.75);gl_FragColor=vec4(c*(uK.a>0.?.50:.8),1.);}`}));sky.renderOrder=-5;sky.frustumCulled=false;World.sky=sky;scene.add(sky)})();
// ---- 전장의 안개 텍스처 ----
const fogCur=new Float32Array(MS*MS).fill(0);
function tickFog(team,dt,all){const v=VIS[team],k=1-Math.exp(-dt*7);for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){const c=j*MS+i;let t=all?1:v[c];if(!t&&!all&&i&&j&&i<MS-1&&j<MS-1&&(v[c-1]||v[c+1]||v[c-MS]||v[c+MS]))t=.5;fogCur[c]+=(t-fogCur[c])*k;fogArr[c*4]=fogCur[c]*255}fogTex.needsUpdate=true}
