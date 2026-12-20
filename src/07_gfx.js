// ===== 렌더러 · 공용 재질 · 도형 도구 =====
const V3=THREE.Vector3,M4=THREE.Matrix4,$=s=>document.querySelector(s);
const OPT=Object.assign({q:1,vol:.7,voice:1,music:.35,quick:1,shake:1,lock:0,edge:1},JSON.parse(localStorage.getItem('dawnrift-opt')||'{}'));
const saveOpt=()=>localStorage.setItem('dawnrift-opt',JSON.stringify(OPT));
const hexL=h=>new THREE.Color(h); // sRGB 16진 → 선형
const renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.autoClear=false;renderer.debug.checkShaderErrors=false;renderer.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1.6,2,120);
const sun=new THREE.DirectionalLight(0xffe6bd,4.3),hemi=new THREE.HemisphereLight(0xb4c8ff,0x6a6448,1.45);scene.add(sun,sun.target,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;{const c=sun.shadow.camera;c.left=-21;c.right=21;c.top=19;c.bottom=-19;c.near=5;c.far=80}
const SUND=new V3(-.52,.70,.34).normalize();
// ---- 공용 유니폼 ----
const fogArr=new Uint8Array(MS*MS*4),fogTex=new THREE.DataTexture(fogArr,MS,MS);fogTex.magFilter=fogTex.minFilter=THREE.LinearFilter;
const U={uFog:{value:fogTex},uTime:{value:0},uNoise:{value:null},uSplat:{value:null},uSplat2:{value:null},uSun:{value:SUND},uFogOn:{value:1},uHaze:{value:new THREE.Vector4(.36,.23,.27,0)}};
const GFOG=`uniform sampler2D uFog;uniform float uFogOn;uniform vec4 uHaze;vec3 fow(vec3 c,vec3 p){if(uHaze.a>0.){float d=max(0.,length(p-cameraPosition)-7.);c=mix(c,uHaze.rgb*(.8+.4*smoothstep(0.,9.,p.y)),(1.-exp(-d*uHaze.a))*(1.-.35*smoothstep(3.,12.,p.y)));}float v=mix(1.,smoothstep(.02,.95,texture2D(uFog,p.xz/120.).r),uFogOn);float g=dot(c,vec3(.3,.5,.2));return mix(mix(vec3(g),c,.45)*vec3(.17,.23,.38),c,v);}`;
// 모든 재질: 세계 좌표 + 전장의 안개. part: 부위별 금속/거칠기/발광, rim: 윤곽빛
function wm(m,o={}){const own=o.own||{};m.userData.u=own;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,own);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime;'+(o.part===2?'attribute vec4 aM;attribute vec2 aT;varying vec4 vM;varying vec3 vB;varying vec2 vT;':o.part?'attribute vec3 aM;varying vec3 vM;':'')+(o.vdecl||''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.part===2?'vM=vec4(aM.xy,aM.z*8.,aM.w);vB=position;vT=aT;':o.part?'vM=aM;':'')+(o.vert||''))
      .replace('#include <fog_vertex>',`{vec4 _w=vec4(transformed,1.);
#ifdef USE_INSTANCING
_w=instanceMatrix*_w;
#endif
vWP=(modelMatrix*_w).xyz;}`);
    let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime;uniform sampler2D uNoise;'+(o.part===2?'varying vec4 vM;varying vec3 vB;varying vec2 vT;uniform sampler2D uTex;':o.part?'varying vec3 vM;':'')+(o.fow===false?'':GFOG)+(o.fdecl||''));
    if(o.part)f=f.replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.x;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vM.z;');
    if(o.part===2)f=f.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=texture2D(uTex,vT).rgb;diffuseColor.rgb=q*q*1.6;}`);
    if(o.frag)f=o.frag(f);
    if(o.rim)f=f.replace('#include <opaque_fragment>',`{float _r=pow(1.-sat1(dot(normal,normalize(vViewPosition))),2.6);outgoingLight+=uRim*_r*(.35+.65*max(0.,(vec4(normal,0.)*viewMatrix).y));${o.part===2?`{vec3 vv=normalize(vViewPosition);float nv=sat1(dot(normal,vv)),k=vM.w;vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
 if(k<.1)outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.28)*(.22*pow(1.-nv,1.6)+.05);
 else if(k<.35)outgoingLight+=diffuseColor.rgb*pow(1.-nv,2.5)*.7;
 else if(k<.6){float b=dot(normal,normalize(up*.9+vv*.45));float s=texture2D(uNoise,vec2(atan(vB.x,vB.z+.05)*1.7,vB.y*.35)).g;outgoingLight+=diffuseColor.rgb*(smoothstep(.66,1.,b+(s-.5)*.55)*.55+.2*pow(1.-nv,2.));}
 else if(k<.9)outgoingLight+=mix(diffuseColor.rgb,vec3(.8,.9,1.),.35)*pow(sat1(dot(reflect(-vv,normal),normalize(up*.8+vec3(-.45,0.,.35)))),9.)*1.1;}`:''}outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);}
#include <opaque_fragment>`).replace('#include <common>','#include <common>\nuniform vec3 uRim;uniform vec4 uTint;float sat1(float x){return clamp(x,0.,1.);}');
    f=f.replace('#include <fog_fragment>',o.fow===false?'':'gl_FragColor.rgb=fow(gl_FragColor.rgb,vWP);');s.fragmentShader=f};
  m.customProgramCacheKey=()=>o.key||'';return m}
// ---- 잡음 텍스처 (이어짐) ----
function tnoise(x,y,p,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=a=>((a%p)+p)%p,h=(a,b)=>hash2(m(a)+s*131,m(b)+s*57);return lerp(lerp(h(ix,iy),h(ix+1,iy),u),lerp(h(ix,iy+1),h(ix+1,iy+1),u),v)}
function mkTex(a,n,o={}){const t=new THREE.DataTexture(a,n,n);t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=o.mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=!!o.mip;t.anisotropy=o.mip?4:1;t.needsUpdate=true;return t}
(()=>{const n=256,a=new Uint8Array(n*n*4);const f=(x,y,p,o,s)=>{let v=0,k=.5,w=0;for(let i=0;i<o;i++){v+=k*tnoise(x*p,y*p,p,s+i);w+=k;k*=.5;p*=2}return v/w};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4,x=i/n,y=j/n;a[k]=255*f(x,y,4,4,1);a[k+1]=255*f(x,y,16,3,9);a[k+2]=255*f(x,y,48,2,17);a[k+3]=255*hash2(i,j+999)}U.uNoise.value=mkTex(a,n,{mip:1})})();
// ---- 환경광 (금속 반사용) ----
(()=>{const s=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,16),c=new Float32Array(g.attributes.position.count*3),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/10,x=p.getX(i)/10,t=sat(y*.5+.5);const k=Math.pow(sat(x*-.5+y*.75+.25),6)*4;c[i*3]=lerp(.12,.55,t)+k;c[i*3+1]=lerp(.13,.7,t)+k*.9;c[i*3+2]=lerp(.1,1.05,t)+k*.7}g.setAttribute('color',new THREE.BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(s,.04).texture;pm.dispose()})();
// ---- 도형 조립기: 여러 조각을 한 메시로 ----
const _m=new M4,_q=new THREE.Quaternion,_e=new THREE.Euler,_v=new V3,_n3=new THREE.Matrix3,_c=new THREE.Color,_c2=new THREE.Color;
const TX=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new M4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
class GB{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.bones=null}
  // o: m 금속 r 거칠기 e 발광 c2 아래쪽 색 b 뼈 번호 off 뼈 위치 w(y)→[뼈,가중치] 부드러운 연결
  add(g,mx,col,o={}){if(g.index)g=g.toNonIndexed();const P=g.attributes.position,N=g.attributes.normal,ct=P.count;_n3.getNormalMatrix(mx);const flip=mx.determinant()<0;let lo=1e9,hi=-1e9;const b=this.p.length/3;_c.set(col);_c2.set(o.c2??col);
    for(let k=0;k<ct;k++){const i=flip?(k%3===1?k+1:k%3===2?k-1:k):k;_v.fromBufferAttribute(P,i).applyMatrix4(mx);if(o.off)_v.add(o.off);this.p.push(_v.x,_v.y,_v.z);if(_v.y<lo)lo=_v.y;if(_v.y>hi)hi=_v.y;_v.fromBufferAttribute(N,i).applyMatrix3(_n3).normalize();this.n.push(_v.x,_v.y,_v.z);this.m.push(o.m??0,o.r??.75,o.e??0)}
    for(let k=0;k<ct;k++){const j=b+k,t=hi>lo?(this.p[j*3+1]-lo)/(hi-lo):1,ao=o.e?1:.72+.28*(this.n[j*3+1]*.5+.5);const q=o.c2?t:1;this.c.push(lerp(_c2.r,_c.r,q)*ao,lerp(_c2.g,_c.g,q)*ao,lerp(_c2.b,_c.b,q)*ao);
      if(o.b!==undefined){if(o.w){const[b2,w]=o.w(this.p[j*3]-(o.off?o.off.x:0),this.p[j*3+1]-(o.off?o.off.y:0),this.p[j*3+2]-(o.off?o.off.z:0));this.si.push(o.b,b2,0,0);this.sw.push(1-w,w,0,0)}else{this.si.push(o.b,0,0,0);this.sw.push(1,0,0,0)}}}
    return this}
  geo(){const g=new THREE.BufferGeometry;const f=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('aM',this.m,3);if(this.si.length){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(this.si),4));f('skinWeight',this.sw,4)}g.computeBoundingSphere();return g}}
const GC={};const cg=(k,f)=>GC[k]||(GC[k]=f());
const gSph=(d=0)=>cg('s'+d,()=>new THREE.SphereGeometry(1,d?18:12,d?12:8));
const gIco=d=>cg('i'+d,()=>new THREE.IcosahedronGeometry(1,d));
const gCyl=(a,b,n=10,open)=>cg('c'+a+'_'+b+'_'+n+open,()=>new THREE.CylinderGeometry(a,b,1,n,1,!!open));
const gCone=(n=8)=>cg('k'+n,()=>new THREE.ConeGeometry(1,1,n,1));
const gTor=(r,n=24,m=8,arc=TAU)=>cg('t'+r+'_'+n+'_'+m+'_'+arc,()=>new THREE.TorusGeometry(1,r,m,n,arc));
// 캡슐: y=0 에서 y=-1 로 가는 팔다리 (위 반지름 a, 아래 b)
const gCap=(a,b,n=9)=>cg('p'+a+'_'+b+'_'+n,()=>{const pt=[];for(let i=0;i<=4;i++){const t=i/4*PI/2;pt.push(new THREE.Vector2(Math.max(.0001,Math.sin(t)*a),Math.cos(t)*a))}for(let i=0;i<=4;i++){const t=i/4*PI/2;pt.push(new THREE.Vector2(Math.max(.0001,Math.cos(t)*b),-1-Math.sin(t)*b))}pt.reverse();return new THREE.LatheGeometry(pt,n)});
const gLat=(k,pts,n=14)=>cg('l'+k+n,()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n));
// 모서리 둥근 상자
const gBox=(r=.12)=>cg('b'+r,()=>{const g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,h=.5-r;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const s=Math.abs(_v.x)>.4||Math.abs(_v.y)>.4||Math.abs(_v.z)>.4;const x=clamp(_v.x*1.4,-h,h),y=clamp(_v.y*1.4,-h,h),z=clamp(_v.z*1.4,-h,h);const dx=_v.x-x,dy=_v.y-y,dz=_v.z-z,l=Math.hypot(dx,dy,dz)||1;p.setXYZ(i,x+dx/l*r,y+dy/l*r,z+dz/l*r);n.setXYZ(i,dx/l,dy/l,dz/l)}return g});
// 평면 윤곽 → 날붙이
const gExt=(k,pts,d=.06,bv=.03)=>cg('e'+k,()=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:1,curveSegments:6});g.translate(0,0,-d/2);return g});
const partMat=(o={})=>wm(new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:.75,side:o.ds?THREE.DoubleSide:THREE.FrontSide}),{part:1,key:'part'+(o.ds?1:0)+(o.fow===false?'n':''),fow:o.fow});
const unitMat=(rim='#9fc0ff',k=.55)=>wm(new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:.8,side:THREE.DoubleSide}),{part:1,rim:1,fow:false,key:'unit',own:{uRim:{value:hexL(rim).multiplyScalar(k)},uTint:{value:new THREE.Vector4(1,1,1,0)}}});
// 캐릭터 재질: 얼룩 없는 부드러운 명암 (피부·머리카락·금속·천을 따로 다룬다)
const artMat=(tex,rim='#9fc0ff',k=.55)=>{const own={uTex:{value:tex},uRim:{value:hexL(rim).multiplyScalar(k)},uTint:{value:new THREE.Vector4(1,1,1,0)}},m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});m.userData.u=own;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,own);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;attribute vec2 aT;varying vec2 vT;varying vec4 vK;varying vec3 vB;varying float vE;').replace('#include <begin_vertex>',`#include <begin_vertex>
vT=aT;vB=position;vE=aM.z*8.;vK=vec4(1.-step(.1,aM.w),step(.4,aM.w)*(1.-step(.6,aM.w)),step(.65,aM.w)*(1.-step(.85,aM.w)),step(.1,aM.w)*(1.-step(.4,aM.w)));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vT;varying vec4 vK;varying vec3 vB;varying float vE;uniform sampler2D uTex,uNoise;uniform vec3 uRim;uniform vec4 uTint;vec3 gFl=vec3(0.);`)
     .replace('#include <color_fragment>','#include <color_fragment>\n{vec3 q=texture2D(uTex,vT).rgb;diffuseColor.rgb=q*q*1.6;}')
     .replace('#include <lights_lambert_pars_fragment>',`#include <lights_lambert_pars_fragment>
#if NUM_POINT_LIGHTS>0
void RE_Fl(const in IncidentLight dl,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in LambertMaterial mt,inout ReflectedLight r){gFl+=dl.color*(.35+.65*max(0.,dot(n,dl.direction)));}
#undef RE_Direct
#define RE_Direct RE_Fl
#endif`)
     .replace('#include <opaque_fragment>',`{vec3 A=diffuseColor.rgb*.9/(1.+.22*dot(diffuseColor.rgb,vec3(.3,.5,.2))),n=vK.y>.5?normalize(vNormal):normalize(normal),v=normalize(vViewPosition),L=normalize((viewMatrix*vec4(uSunD,0.)).xyz),up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
 float nl=dot(n,L),nv=clamp(dot(n,v),0.,1.),uy=dot(n,up),sk=vK.x,hr=vK.y,mt=vK.z,cl=vK.w;
 // 빛과 그늘의 경계를 부드럽게
 float k=smoothstep(-.55,.75,nl);float k2=smoothstep(-.1,.38,nl);k=mix(k,k2,.45);
 vec3 sh=mix(vec3(.50,.49,.66),vec3(.88,.66,.68),sk),li=mix(vec3(1.12,1.06,.98),vec3(1.08,1.04,1.02),sk);
 vec3 c=A*mix(sh,li,k);c*=.93+.1*uy;
 c+=A*vec3(.22,.05,.03)*sk*(k*(1.-k)*4.)*.55;                 // 피부 속으로 비치는 붉은 기
 c+=A*cl*.28*pow(1.-nv,3.);                                     // 천의 보드라운 가장자리
 {vec3 h=normalize(up*.62+v*.78);float s=texture2D(uNoise,vec2(atan(vB.x,vB.z+.06)*1.1,.37)).r-.5,b=dot(n,h)+s*.10;float w=smoothstep(.80,.93,b)*(1.-smoothstep(.955,1.02,b));c+=hr*(A*.75+.10)*w*(.35+.65*k);c+=hr*A*.22*pow(1.-nv,2.5);}
 {vec3 r=reflect(-v,n);float ry=dot(r,up),e=smoothstep(-.25,.1,ry)*.55+smoothstep(.25,.95,ry)*.75+.28;float sp=pow(max(0.,dot(r,L)),18.);c=mix(c,A*(e*vec3(1.02,1.02,1.06)+.12)*mix(.75,1.06,k)+mix(A,vec3(1.),.45)*sp*.85,mt);}
 float rm=smoothstep(.45,1.,1.-nv);rm*=rm;c+=(uRim*.75+A*.25)*rm*(.25+.75*smoothstep(-.4,.7,uy))*(1.-sk*.45);
 c+=A*vE;c+=A*gFl*.32;outgoingLight=mix(c,uTint.rgb,uTint.a);}
#include <opaque_fragment>`).replace('void main() {','const vec3 uSunD=vec3(-.556,.748,.363);\nvoid main() {').replace('#include <fog_fragment>','')};
  m.customProgramCacheKey=()=>'toon';return m};
// 조각해 둔 모델 풀기
const artHas=k=>!!ART.ix[k+'.0'],ARTC={};
function artGeo(k,hi){const id=k+(hi&&ART.ix[k+'.1']?'.1':'.0');if(ARTC[id])return ARTC[id];const[o]=ART.ix[id],hl=new DataView(ART.b).getUint32(o,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(ART.b,o+4,hl))),n=d.n;let p=o+4+hl;const P=new Uint16Array(ART.b,p,n*4);p+=n*8;const N=new Int8Array(ART.b,p,n*4);p+=n*4;const C=new Uint16Array(ART.b,p,n*2);p+=n*4;const M=new Uint8Array(ART.b,p,n*4);p+=n*4;const si=new Uint8Array(ART.b,p,n*4);p+=n*4;const sw=new Uint8Array(ART.b,p,n*4);p+=n*4;const I=d.w===4?new Uint32Array(ART.b,p,d.t*3):new Uint16Array(ART.b,p,d.t*3);
  const pos=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++){pos[i*3+j]=d.mn[j]+P[i*4+j]/65535*(d.mx[j]-d.mn[j]);}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('aT',new THREE.BufferAttribute(C,2,true));g.setAttribute('aM',new THREE.BufferAttribute(M,4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();d.geo=g;const x=d.tex=new THREE.Texture(ART.im[id]);x.flipY=false;x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.anisotropy=4;x.needsUpdate=true;return ARTC[id]=d}
// ---- 후처리 ----
const PP={w:0,h:0,scale:1};
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fscene=new THREE.Scene(),fcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fsq.frustumCulled=false;fscene.add(fsq);
const fsm=(f,u)=>new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
const mBright=fsm(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*px;vec3 s=min(texture2D(t,v+o).rgb,vec3(12.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.5,3.2,l),1.);}`,{t:{value:null},px:{value:new THREE.Vector2}});
const mBlur=fsm(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new THREE.Vector2}});
const mFinal=fsm(`varying vec2 v;uniform sampler2D t,b1,b2;uniform float bloom,dead,hurt,asp,menu;uniform vec2 px;uniform vec4 sw[3];
vec3 tn(vec3 x){vec3 y=max(x-.55,0.);return min(x,.55)+.45*(1.-exp(-y/.45));}
vec3 aces(vec3 x){float m=max(x.r,max(x.g,x.b));vec3 h=x*(tn(vec3(m)).r/max(m,1e-4));return mix(tn(x),h,.55*smoothstep(.5,1.2,m)*(1.-.6*smoothstep(2.2,6.,m)));}
void main(){vec2 V=v;for(int i=0;i<3;i++)if(sw[i].w>0.){vec2 d=(v-sw[i].xy)*vec2(asp,1.);float r=length(d),w=.045+sw[i].z*.18;float k=1.-smoothstep(0.,w,abs(r-sw[i].z));V-=d/max(r,.001)/vec2(asp,1.)*k*k*sw[i].w;}vec3 c0=texture2D(t,V).rgb;vec3 c=c0+(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.75)*bloom;c=aces(c);
 vec2 q=(v-.5)*vec2(asp,1.);float vg=1.-smoothstep(.45,1.15,length(q))*.42;c*=vg;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.14-dead*.99);c=mix(c,c*vec3(1.04,1.,.95),.5);if(menu>.01){float l=dot(c,vec3(.3,.59,.11));vec3 q2=mix(c*vec3(.92,.96,1.10),c*vec3(1.03,1.0,.97),smoothstep(.12,.6,l));c=mix(c,q2,menu);c*=1.-menu*.35*smoothstep(.35,1.,length(q*vec2(.8,1.1)));}
 c=mix(c,vec3(.55,.02,.02),hurt*smoothstep(.55,1.05,length(q))*.5);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.20);gl_FragColor=vec4(c,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},bloom:{value:1},dead:{value:0},hurt:{value:0},asp:{value:1.6},menu:{value:0},px:{value:new THREE.Vector2},sw:{value:[0,1,2].map(()=>new THREE.Vector4)}});
function pass(m,rt){fsq.material=m;renderer.setRenderTarget(rt);renderer.render(fscene,fcam)}
function resizeGfx(){const W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio||1,2);renderer.setPixelRatio(Math.min(dpr,OPT.q===2?2:OPT.q===1?1.5:1.25));renderer.setSize(W,H,false);const k=Math.min(dpr,OPT.q===2?1.6:OPT.q===1?1.25:.9)*PP.scale;const w=Math.max(320,W*k|0),h=Math.max(200,H*k|0);cam.aspect=W/H;cam.updateProjectionMatrix();
  if(PP.w===w&&PP.h===h&&PP.q===OPT.q)return;for(const r of['rt','a','b','c','d'])PP[r]&&PP[r].dispose();PP.w=w;PP.h=h;PP.q=OPT.q;const T={type:THREE.HalfFloatType,depthBuffer:false};PP.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:OPT.q?4:0});
  const w4=w>>2,h4=h>>2;PP.a=new THREE.WebGLRenderTarget(w4,h4,T);PP.b=new THREE.WebGLRenderTarget(w4,h4,T);PP.c=new THREE.WebGLRenderTarget(w4>>1,h4>>1,T);PP.d=new THREE.WebGLRenderTarget(w4>>1,h4>>1,T);
  const sm=OPT.q===2?2048:OPT.q===1?1536:1024;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
function renderFrame(sc,cm){renderer.info.reset();renderer.setRenderTarget(PP.rt);renderer.clear();renderer.render(sc,cm);
  const px=1/PP.w,py=1/PP.h;mBright.uniforms.t.value=PP.rt.texture;mBright.uniforms.px.value.set(px,py);pass(mBright,PP.a);const B=mBlur.uniforms;
  B.t.value=PP.a.texture;B.d.value.set(px*4,0);pass(mBlur,PP.b);B.t.value=PP.b.texture;B.d.value.set(0,py*4);pass(mBlur,PP.a);
  B.t.value=PP.a.texture;B.d.value.set(px*9,0);pass(mBlur,PP.c);B.t.value=PP.c.texture;B.d.value.set(0,py*9);pass(mBlur,PP.d);B.t.value=PP.d.texture;B.d.value.set(px*16,0);pass(mBlur,PP.c);B.t.value=PP.c.texture;B.d.value.set(0,py*16);pass(mBlur,PP.d);
  const F=mFinal.uniforms;F.t.value=PP.rt.texture;F.b1.value=PP.a.texture;F.b2.value=PP.d.texture;F.asp.value=innerWidth/innerHeight;F.px.value.set(px,py);pass(mFinal,null)}
