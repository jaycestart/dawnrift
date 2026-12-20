// ===== 입체 스킬 연출 도구: 휘두르기 · 충격파 벽 · 빛기둥 · 회오리 · 물결 · 번개 · 꼬리 리본 · 화면 일렁임 =====
const LATER=[];const later=(t,f)=>LATER.push({t,f});
const VMAT=()=>new THREE.ShaderMaterial({...PREM,side:THREE.DoubleSide,uniforms:{uNoise:U.uNoise,T:U.uTime,k:{value:0},p:{value:0},a:{value:1},q:{value:1},sp:{value:1},bd:{value:.3},rot:{value:0},sd:{value:0},cv:{value:.6},c:{value:new THREE.Color},h:{value:new THREE.Color},d:{value:new THREE.Color},B:{value:new V3}},
 vertexShader:`uniform float k,sp,bd,rot;uniform vec3 B;varying vec2 v;varying vec3 N,E;void main(){v=uv;vec4 W;N=normalMatrix*normal;
 if(k<.5){W=modelMatrix*vec4(position,1.);}
 else if(k<1.5){float x=v.x*2.-1.,an=x*sp,th=bd*pow(max(0.,1.-x*x),.65),R=1.-th*(1.-v.y);W=modelMatrix*vec4(sin(an)*R,(v.y-.5)*.06,cos(an)*R,1.);}
 else if(k<2.5){float x=v.x*2.-1.,an=x*sp,H=pow(max(0.,1.-x*x),.45),y=v.y;float R=1.+bd*(.35*sin(y*3.1)-.12*y);W=modelMatrix*vec4(sin(an)*R,y*H,cos(an)*R,1.);}
 else if(k<3.5){W=modelMatrix*vec4(position,1.);}
 else if(k<5.5){vec4 o=viewMatrix*vec4(modelMatrix[3].xyz,1.);vec2 w=(v*2.-1.)*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));float s=sin(rot),e=cos(rot);o.xy+=vec2(w.x*e-w.y*s,w.x*s+w.y*e);o.z+=.6;E=-o.xyz;gl_Position=projectionMatrix*o;return;}
 else{vec4 A=viewMatrix*vec4(modelMatrix[3].xyz,1.),Z=viewMatrix*vec4(B,1.),m=mix(A,Z,v.y);vec2 D=normalize(Z.xy-A.xy+vec2(1e-5));m.xy+=vec2(-D.y,D.x)*(v.x*2.-1.)*bd;E=-m.xyz;gl_Position=projectionMatrix*m;return;}
 vec4 m=viewMatrix*W;E=-m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform sampler2D uNoise;uniform float T,k,p,a,q,sd,cv;uniform vec3 c,h,d;varying vec2 v;varying vec3 N,E;
 #define TX(u) texture2D(uNoise,u)
 void main(){float A=0.,H=0.;float u=1.-p;
 if(k<.25){ // 솟는 충격파 벽
  float s=TX(vec2(v.x*q+sd,v.y*.10-p*.20+sd)).g*.62+TX(vec2(v.x*q*1.7-sd,v.y*.22-p*.35)).b*.45;float y=v.y;float e=y*.80+p*.45;A=smoothstep(e,e+.22,s*.85+.42*(1.-y))*(1.-smoothstep(.55,1.,y))*smoothstep(1.,.72,p);H=s*.62+pow(1.-y,3.)*.55-p*.35;A*=smoothstep(0.,.04,y)*.6+.4;}
 else if(k<.5){ // 빛기둥
  float f=abs(dot(normalize(N),normalize(E)));float s=TX(vec2(v.x*q+sd,v.y*.35-T*.55)).g*.6+TX(vec2(v.x*q*2.+sd,v.y*.2-T*.9)).b*.4;float y=v.y;A=pow(f,1.6)*pow(1.-y,1.25)*(.35+.9*s)*smoothstep(0.,.10,p)*smoothstep(1.,.55,p);H=pow(f,3.)*(1.-y)*(.55+.6*s)*(1.15-p*.6);}
 else if(k<1.5){ // 휘두르기: 끝이 앞서 나가고 꼬리가 흩어진다
  float hd=smoothstep(0.,.42,p)*1.08,tl=smoothstep(.12,1.,p)*1.02;float t=clamp((v.x-tl)/max(.05,hd-tl),0.,1.);float s=TX(vec2(v.x*.16+sd-p*.12,v.y*.95+sd*3.)).g*.6+TX(vec2(v.x*.22+sd,v.y*.8)).b*.4;
  float body=step(v.x,hd)*smoothstep(tl-.02,tl+.16,v.x)*smoothstep(hd+.001,hd-.05,v.x);float er=.22+p*.5;float m=smoothstep(er,er+.20,s*.75+t*.42+v.y*.16);float ed=smoothstep(1.,.95,v.y)*smoothstep(0.,.45,v.y);A=body*m*ed;H=pow(v.y,2.2)*(.35+.75*t)*(1.2-p*.55)+s*.18;A*=smoothstep(1.,.8,p);}
 else if(k<2.5){ // 물결
  float s=TX(vec2(v.x*.7+sd,v.y*.35-T*.35)).g*.6+TX(vec2(v.x*1.5,v.y*.5-T*.6)).b*.4;float y=v.y;float fo=smoothstep(.62,.95,y+(s-.5)*.6)+smoothstep(.16,.02,y)*.8;A=(.62+.3*s)*smoothstep(1.,.78,p)*smoothstep(0.,.10,v.x)*smoothstep(1.,.90,v.x)*smoothstep(1.03,.90,y+(s-.5)*.5);H=.28+.28*s+fo*.8;}
 else if(k<2.75){ // 회오리
  float s=TX(vec2(v.x*q+v.y*.55-T*(.55+.3*(1.-v.y))+sd,v.y*.22+T*.06)).g*.65+TX(vec2(v.x*q*2.+v.y*.9-T*1.1,v.y*.35)).b*.4;float y=v.y;float fl=smoothstep(0.,.12,y)*smoothstep(1.,.5,y);A=smoothstep(.50,.72,s)*fl*smoothstep(0.,.12,p)*smoothstep(1.,.72,p)*.85;H=smoothstep(.55,.85,s)*.85+.15;}
 else if(k<3.25){ // 막: 가장자리만 빛나는 구
  float f=1.-abs(dot(normalize(N),normalize(E)));float s=TX(v*vec2(2.,1.)*q+vec2(T*.05,-T*.12)).g;vec2 g=v*vec2(22.,11.);g.x+=.5*mod(floor(g.y),2.);vec2 w=abs(fract(g)-.5);float hx=smoothstep(.40,.48,max(w.x*.9+w.y*.45,w.y));float sw=smoothstep(.12,0.,abs(v.y-fract(T*.45)));A=(pow(f,2.1)*1.0+hx*.16*(.4+f)+sw*.16+s*.05)*smoothstep(0.,.07,p)*smoothstep(1.,.86,p);H=pow(f,3.2)*1.05+hx*.3+sw*.25;}
 else if(k<3.75){ // 바닥에 깔리는 공기 고리
  vec2 w=v*2.-1.;float r=length(w),an=atan(w.y,w.x)/6.2832;float s=TX(vec2(an*3.+sd,r*.25-p*.2)).g*.55+TX(vec2(an*6.,r*.5-p*.5)).b*.5;float R=.95,W=.30*(1.-p*.45);float b=smoothstep(R-W,R,r)*smoothstep(1.,.95,r);float er=.15+p*.55;A=b*smoothstep(er,er+.28,s*.75+b*.4)*smoothstep(1.,.6,p)*.55;H=pow(b,4.)*(1.05-p*.8)+s*.22;}
 else if(k<4.5){ // 터지는 빛살
  vec2 w=v*2.-1.;float r=length(w),an=atan(w.y,w.x)/6.2832;float s=TX(vec2(an*q+sd,sd*1.7+p*.03)).b,s2=TX(vec2(an*q*.5+sd*2.,sd)).g;float L=mix(.25,1.,s*.6+s2*.6)*(.45+.65*smoothstep(0.,.35,p));float ray=smoothstep(L,L*.2,r)*smoothstep(.42,.62,s*.5+s2*.6);float core=exp(-r*r*mix(46.,110.,p));A=clamp(ray*.85+core*1.1,0.,1.)*pow(u,1.3);H=core*1.25+ray*(1.-r)*.6;A*=smoothstep(1.,.85,r);}
 else if(k<5.5){ // 한 줄 베기
  vec2 w=v*2.-1.;float x=w.x,y=w.y;float op=smoothstep(0.,.22,p),W=.85*pow(max(0.,1.-x*x),1.4)*(1.-smoothstep(.18,1.,p))*mix(.25,1.,op);float ct=step(abs(x),op*1.02);float m=smoothstep(W,W*.25,abs(y));A=m*ct*step(.002,W);H=smoothstep(W*.65,0.,abs(y))*1.15;}
 else if(k<6.5){ // 번개
  float L=q,st=floor(T*22.)*.137+sd;float en=sin(v.y*3.1416);float j=(TX(vec2(v.y*L*.06+st,st)).g-.5)*1.5*sqrt(max(0.,en))+(TX(vec2(v.y*L*.22+st,st*2.)).b-.5)*.45*en;float x=v.x*2.-1.-j;float g=.020/(abs(x)+.012);float x2=v.x*2.-1.+j*.8+.12*sin(v.y*9.+st*40.);float g2=.008/(abs(x2)+.012);float f=smoothstep(1.,.5,p)*(.75+.25*sin(T*90.));A=clamp(g*1.1+g2*.8,0.,1.)*smoothstep(1.,.6,abs(v.x*2.-1.))*f;H=clamp(g*.9,0.,1.2);}
 else{ // 곧은 빛줄기
  float x=abs(v.x*2.-1.);float s=TX(vec2(v.x*.3+sd,v.y*q*.08-T*1.6)).g;float w=1.-smoothstep(0.,1.,p);A=smoothstep(w,w*.15,x)*(.5+.7*s)*smoothstep(0.,.05,v.y);H=smoothstep(w*.45,0.,x)*1.2;}
 vec3 C=mix(d,c*1.25,smoothstep(.0,.42,H));C=mix(C,h,smoothstep(.45,1.05,H));A=clamp(A*a,0.,1.);if(A<.004)discard;gl_FragColor=vec4(C*A,A*cv);}`});
const VG={strip:new THREE.PlaneGeometry(2,2,40,5),quad:new THREE.PlaneGeometry(2,2),floor:new THREE.PlaneGeometry(2,2).rotateX(-PI/2),sph:new THREE.SphereGeometry(1,36,20),dome:new THREE.SphereGeometry(1,40,14,0,TAU,0,PI/2),
 cyl:new THREE.CylinderGeometry(1,1,1,48,1,true).translate(0,.5,0),flare:new THREE.CylinderGeometry(1.14,1,1,48,1,true).translate(0,.5,0),fun:(()=>{const p=[];for(let i=0;i<=12;i++){const t=i/12;p.push(new THREE.Vector2(.34+.66*Math.pow(t,1.25),t))}return new THREE.LatheGeometry(p,36)})()};
// 이름 → [모양, 종류 번호]
const VK={wall:['flare',0],pillar:['cyl',.3],swoosh:['strip',1],wave:['strip',2],fun:['fun',2.6],orb:['sph',3],dome:['dome',3],ring:['floor',3.4],flare:['quad',4],cut:['quad',5],bolt:['quad',6],beam:['quad',7]};
const VP=[],hotOf={},darkOf={};
const hot=c=>hotOf[c]||(hotOf[c]=(()=>{const q=col(c).clone(),m=Math.max(q.r,q.g,q.b,.01);return q.multiplyScalar(1/m).lerp(new THREE.Color(1,1,1),.44).multiplyScalar(2.2)})());
const dark=c=>darkOf[c]||(darkOf[c]=col(c).clone().multiply(col(c)).multiplyScalar(.38));
const eOut=t=>1-Math.pow(1-t,3);
// s:[처음,끝] 크기, hy 세로 배율, l 수명, pf 진행값 바꾸기, fol 따라갈 유닛, fn 매 프레임, dead 일찍 끝내기
function vfx(n,x,y,z,c,l,o={}){const[gk,k]=VK[n];let m=VP.find(q=>!q.visible);if(!m){m=new THREE.Mesh(VG[gk],VMAT());m.frustumCulled=false;FXG.add(m);VP.push(m)}
  m.geometry=VG[gk];m.visible=true;m.renderOrder=o.ro??(n==='ring'?3:6);const u=m.material.uniforms;u.k.value=k;u.p.value=0;u.a.value=o.a??1;u.q.value=o.q??(n==='flare'?5:n==='wall'?3:1);u.sp.value=o.sp??1;u.bd.value=o.bd??.3;u.rot.value=o.rot??0;u.sd.value=o.sd??rnd(1);u.cv.value=o.cv??.76;
  u.c.value.copy(col(c)).multiply(col(c)).lerp(col(c),.65).multiplyScalar(1.15);u.h.value.copy(o.h?col(o.h):hot(c));if(o.h)u.h.value.multiplyScalar(o.hi??2);u.d.value.copy(o.d?col(o.d):dark(c));if(o.B)u.B.value.set(...o.B);
  m.rotation.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');m.position.set(x,y,z);m.F={t:0,l,s:o.s||[1,1],hy:o.hy??1,hy0:o.hy0,fol:o.fol,fn:o.fn,oy:y,pf:o.pf,spin:o.spin||0,dead:o.dead};stepV(m,0);return m}
function stepV(m,dt){const F=m.F;F.t+=dt;if(F.t>=F.l||F.dead&&F.dead()){m.visible=false;m.F=null;return}const q=F.t/F.l,e=eOut(q),u=m.material.uniforms;u.p.value=F.pf?F.pf(q):q;const s=lerp(F.s[0],F.s[1],e),hy=F.hy0!==undefined?lerp(F.hy0,F.hy,e):F.hy;m.scale.set(s,s*hy,s);
  if(F.fol){const w=F.fol.view||F.fol;m.position.set(w.x,F.oy+(w.y||0)+(w.h||0),w.z)}if(F.spin)m.rotation.y+=F.spin*dt;F.fn&&F.fn(m,q)}
// ---- 꼬리 리본 ----
const RIB=(()=>{const MX=72,SG=18,V=MX*SG*2,P=new Float32Array(V*3),A=new Float32Array(V*4),C=new Float32Array(V*4),I=[];for(let r=0;r<MX;r++)for(let i=0;i<SG-1;i++){const a=(r*SG+i)*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry,bp=new THREE.BufferAttribute(P,3),ba=new THREE.BufferAttribute(A,4),bc=new THREE.BufferAttribute(C,4);for(const b of[bp,ba,bc])b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',bp);g.setAttribute('e',ba);g.setAttribute('c',bc);g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({...PREM,side:THREE.DoubleSide,uniforms:{uNoise:U.uNoise,T:U.uTime},vertexShader:'attribute vec4 e,c;varying vec4 E,C;void main(){E=e;C=c;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec4 E,C;uniform sampler2D uNoise;uniform float T;void main(){float u=E.x,s=abs(E.y);float n=texture2D(uNoise,vec2(E.w*.10-T*.5+E.z,E.y*.16+E.z)).g*.6+texture2D(uNoise,vec2(E.w*.16+E.z,E.y*.2-T*.3)).b*.4;float e=u*.62+s*.30;float k=smoothstep(e,e+.30,n*.8+.28*(1.-u))*(1.-s*s)*C.a;if(k<.004)discard;float H=(1.-s)*(1.-u*.9)+n*.15;vec3 c=mix(C.rgb*.55,C.rgb*1.2,smoothstep(0.,.5,H));float m=max(C.r,max(C.g,C.b));c=mix(c,(C.rgb/max(m,.01)*.5+.55)*2.1,smoothstep(.55,1.05,H));gl_FragColor=vec4(c*k,k*.6);}`}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);
  const L=[];return{L,add(o){const r={p:[],w:o.w,l:o.l||.25,c:col(o.c),a:o.a??1,sd:rnd(1),on:true,d:0};if(L.length<MX)L.push(r);return r},
    push(r,x,y,z){const q=r.p[0];if(q){const d=Math.hypot(x-q.x,y-q.y,z-q.z);if(d<.02)return;r.d+=d}r.p.unshift({x,y,z,t:0,d:r.d});if(r.p.length>SG)r.p.pop()},
    tick(dt){let n=0;for(let i=L.length-1;i>=0;i--){const r=L[i];for(const p of r.p)p.t+=dt;while(r.p.length&&r.p[r.p.length-1].t>r.l)r.p.pop();if(!r.on&&r.p.length<2)L.splice(i,1)}
      for(const r of L){const k=r.p.length;if(k<2)continue;const b=n*SG*2;for(let i=0;i<SG;i++){const c=Math.min(i,k-1),p=r.p[c],a=r.p[Math.max(0,c-1)],z=r.p[Math.min(k-1,c+1)],dx=a.x-z.x,dy=a.y-z.y,dz=a.z-z.z,cx=cam.position.x-p.x,cy=cam.position.y-p.y,cz=cam.position.z-p.z;let sx=dy*cz-dz*cy,sy=dz*cx-dx*cz,sz=dx*cy-dy*cx;const q=Math.hypot(sx,sy,sz)||1,u=sat(p.t/r.l),w=r.w*(i===0?.7:1)*(1-u*.55)/q;sx*=w;sy*=w;sz*=w;
          const j=(b+i*2)*3,e=(b+i*2)*4;P[j]=p.x+sx;P[j+1]=p.y+sy;P[j+2]=p.z+sz;P[j+3]=p.x-sx;P[j+4]=p.y-sy;P[j+5]=p.z-sz;for(let s=0;s<2;s++){const f=e+s*4;A[f]=u;A[f+1]=s?-1:1;A[f+2]=r.sd;A[f+3]=r.d-p.d;C[f]=r.c.r;C[f+1]=r.c.g;C[f+2]=r.c.b;C[f+3]=r.a}}n++}
      g.setDrawRange(0,n*(SG-1)*6);m.visible=n>0;if(n)bp.needsUpdate=ba.needsUpdate=bc.needsUpdate=true},clear(){L.length=0}}})();
// ---- 화면 일렁임 (큰 충격에만) ----
const WARP=[];const warp=(x,z,r,l=.45,s=.02)=>{if(WARP.length>2)WARP.shift();WARP.push({x,y:unitY(x,z)+.4,z,r,l,s,t:0})};
function tickWarp(dt){const a=mFinal.uniforms.sw.value;for(let i=WARP.length-1;i>=0;i--){WARP[i].t+=dt;if(WARP[i].t>WARP[i].l)WARP.splice(i,1)}for(let i=0;i<3;i++){const w=WARP[i],v=a[i];if(!w){v.w=0;continue}const[sx,sy]=toScreen(w.x,w.y,w.z),u=w.t/w.l;v.set(sx/innerWidth,1-sy/innerHeight,w.r*eOut(u)/(CAM.d*.65),w.s*(1-u)*(1-u))}}
// ---- 자주 쓰는 묶음 ----
const gy=(x,z)=>Math.max(unitY(x,z),-.18);
const sig=(x,z,r,n,c,l,o={})=>decal(x,z,r,SIG[n],c,l,{q:0,...o});
const ground=(x,z,r,n,c,l,o={})=>decal(x,z,r,SIG[n],c,l,{q:1,fo:l*.35,fi:.01,dir:rnd(TAU),...o});
const wall=(x,z,r,c,o={})=>vfx('wall',x,gy(x,z)+.02,z,c,o.l||.55,{s:[r*.25,r],q:Math.max(2,Math.round(r)),...o,hy:(o.h||1.6)/r,h:undefined});
const airRing=(x,z,r,c,o={})=>vfx('ring',x,gy(x,z)+(o.y??.35),z,c,o.l||.45,{s:[r*.2,r],...o});
const flare=(x,y,z,s,c,o={})=>vfx('flare',x,y,z,c,o.l||.28,{s:[s*.5,s],rot:rnd(TAU),...o});
const cut=(x,y,z,len,w,rot,c,o={})=>vfx('cut',x,y,z,c,o.l||.3,{s:[len*.8,len],hy:w/len,rot,...o});
const shaft=(x,z,r,h,c,l,o={})=>vfx('pillar',x,gy(x,z),z,c,l,{s:[r*.6,r],hy:h/r,hy0:h*.5/r,q:2,...o});
const bolt=(x,y,z,X,Y,Z,w,c,l=.2)=>vfx('bolt',x,y,z,c,l,{B:[X,Y,Z],bd:w,q:Math.max(3,Math.hypot(X-x,Y-y,Z-z)),cv:.4});
const beam=(x,y,z,X,Y,Z,w,c,l=.25)=>vfx('beam',x,y,z,c,l,{B:[X,Y,Z],bd:w,q:Math.hypot(X-x,Y-y,Z-z)});
const swoosh=(x,z,dir,r,c,o={})=>vfx('swoosh',x,gy(x,z)+(o.y??.95),z,c,o.l||.34,{s:[r*.86,r],ry:dir,sp:1.5,bd:.42,rx:rnd(-.22,.22),rz:rnd(-.28,.28),...o});
const embers=(x,z,r,c,n,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),q=Math.sqrt(rnd())*r;PA.emit({x:x+Math.cos(a)*q,y:gy(x,z)+rnd(.1,.6),z:z+Math.sin(a)*q,vx:rnd(-.6,.6),vy:rnd(1,3.2)*(o.up||1),vz:rnd(-.6,.6),l:rnd(.6,1.4)*(o.l||1),s:rnd(.05,.12)*(o.s||1),e:.01,c:col(rnd()<.6?c:o.c2||'#ffffff'),i:2,d:.8,t:o.t||0,w:o.w||0})}};
const rubble=(x,z,n,v,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(.4,1)*v;PN.emit({x:x+Math.cos(a)*(o.r||.4),y:gy(x,z)+.2,z:z+Math.sin(a)*(o.r||.4),vx:Math.cos(a)*s*.75,vy:rnd(.6,1.3)*v*(o.up||.8),vz:Math.sin(a)*s*.75,l:rnd(.6,1.1),s:rnd(.10,.28)*(o.s||1),e:rnd(.06,.16),c:col(o.c||pick(['#8d8272','#6f675c','#a59a86'])),g:17,t:11,w:rnd(-9,9)})}};
const dust=(x,z,r,n,o={})=>{for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.3),v=(o.v||4)*rnd(.6,1);PN.emit({x:x+Math.cos(a)*r*.4,y:gy(x,z)+rnd(.1,.4),z:z+Math.sin(a)*r*.4,vx:Math.cos(a)*v,vy:rnd(.2,1)*(o.up||1),vz:Math.sin(a)*v,l:rnd(.6,1.1)*(o.l||1),s:rnd(.5,.9)*(o.s||1),e:rnd(1.3,2.1)*(o.s||1),c:col(o.c||'#b5a68c'),a:o.a??.5,d:3.2,t:2,w:rnd(-1.4,1.4)})}};
const fireball=(x,y,z,r,c,n,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(-.15,1),k=Math.sqrt(1-e*e),v=r*rnd(1,2.4);PA.emit({x:x+Math.cos(a)*k*r*.2,y:y+e*r*.2,z:z+Math.sin(a)*k*r*.2,vx:Math.cos(a)*k*v,vy:e*v+(o.up||.6),vz:Math.sin(a)*k*v,l:rnd(.35,.7)*(o.l||1),s:r*rnd(.35,.6),e:r*rnd(.6,.95),c:col(rnd()<.65?c:o.c2||c),i:1.35,d:4,t:12,w:rnd(-2,2)})}};
const flames=(x,z,r,c,n,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),q=Math.sqrt(rnd())*r;PA.emit({x:x+Math.cos(a)*q,y:gy(x,z)+rnd(.1,.4),z:z+Math.sin(a)*q,vy:rnd(1.5,4)*(o.v||1),vx:rnd(-.4,.4),vz:rnd(-.4,.4),l:rnd(.35,.8)*(o.l||1),s:rnd(.35,.95)*(o.s||1),e:rnd(.3,.6)*(o.s||1),c:col(rnd()<.6?c:o.c2||c),a:.85,i:1.5,t:6,r:rnd(-.25,.25),k:.7})}};
const drops=(x,z,n,v,o={})=>{for(let i=0;i<n;i++){const a=o.dir!==undefined?o.dir+rnd(-(o.w||.7),o.w||.7):rnd(TAU),s=rnd(.3,1)*v;PN.emit({x:x+Math.sin(a)*(o.r||.3),y:gy(x,z)+rnd(.2,.7),z:z+Math.cos(a)*(o.r||.3),vx:Math.sin(a)*s,vy:rnd(.5,1.2)*v*(o.up||.8),vz:Math.cos(a)*s,l:rnd(.4,.85),s:rnd(.12,.34),e:.05,c:col(rnd()<.45?'#e9fdff':o.c||'#7fdcec'),a:.9,g:15,t:13,st:.02})}};
const gather=(u,c,n,tm,y=1.2)=>{const v=u.view||u;for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(-.5,1),r=rnd(1.2,2.2),k=Math.sqrt(1-Math.min(1,e*e)),X=Math.cos(a)*k*r,Y=e*r*.7,Z=Math.sin(a)*k*r,t=tm*rnd(.6,1);PA.emit({x:v.x+X,y:y+Y,z:v.z+Z,vx:-X/t,vy:-Y/t,vz:-Z/t,l:t,s:rnd(.06,.14),e:.04,c:col(c),i:2,st:.1})}};
const shake=(v,p)=>CAMS.add(v,p);
// ---- 솟아오르는 수정·바위 모양을 새로 ----
const facet=g=>{const q=g.index?g.toNonIndexed():g.clone();q.computeVertexNormals();return q};
{const CRY=facet(new THREE.LatheGeometry([[.001,-1],[.62,-1],[.78,-.2],[.72,.35],[.001,1]].map(p=>new THREE.Vector2(p[0],p[1])),6)),ROK=[1,2,3].map(s=>facet(blob(1,1,.75,s*9,1.25)));
for(let s=1;s<14;s++){const r=mulberry(s*7),q=s%4+1;
  if(s<5){const b=new GB();for(let i=0;i<6;i++){const a=r()*TAU,d=i?.16+r()*.34:0,h=i?.4+r()*.6:1.15;b.add(CRY,TX(Math.cos(a)*d,h*.62,Math.sin(a)*d,Math.sin(a)*d*1.3,r()*3,-Math.cos(a)*d*1.3,.14+h*.09,h*.85,.14+h*.09),'#f2fcff',{e:.42,r:.06,m:.15,c2:'#4aa6e2'})}FG['ice'+s]=b.geo();
    const k=new GB();for(let i=0;i<4;i++){const a=r()*TAU,d=i?.2+r()*.25:0,h=i?.35+r()*.35:.85;k.add(ROK[i%3],TX(Math.cos(a)*d,h*.45,Math.sin(a)*d,Math.sin(a)*d*1.1,r()*3,-Math.cos(a)*d*1.1,.2+r()*.1,h*.75,.2+r()*.1),'#a89c88',{r:1,c2:'#544a3e'})}FG['rk'+s]=k.geo()}}}
