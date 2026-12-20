// ===== 이펙트: 입자 · 바닥 문양 · 투사체 · 스킬 연출 =====
const FXG=new THREE.Group();scene.add(FXG);
// ---- 입자 ----
const ATL=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const cell=(i,f)=>{g.save();g.translate((i%4)*64+32,(i/4|0)*64+32);g.beginPath();g.rect(-31,-31,62,62);g.clip();f();g.restore()};
  const rad=(r,st)=>{const q=g.createRadialGradient(0,0,0,0,0,r);st.forEach(([o,a])=>q.addColorStop(o,`rgba(255,255,255,${a})`));g.fillStyle=q;g.fillRect(-32,-32,64,64)};
  cell(0,()=>rad(30,[[0,1],[.25,.55],[.6,.14],[1,0]]));cell(1,()=>{g.scale(1,.16);rad(30,[[0,1],[.4,.8],[1,0]])});
  cell(2,()=>{const r=mulberry(3);for(let i=0;i<26;i++){const a=r()*TAU,d=r()*13;g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d);rad(8+r()*9,[[0,.22],[1,0]]);g.restore()}});
  cell(3,()=>{g.strokeStyle='#fff';g.lineWidth=3;g.shadowColor='#fff';g.shadowBlur=6;g.beginPath();g.arc(0,0,22,0,TAU);g.stroke()});
  cell(4,()=>{g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=8;g.beginPath();starPts(22,7,4).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()});
  cell(5,()=>{g.fillStyle='#fff';g.beginPath();g.moveTo(0,-24);g.lineTo(8,4);g.lineTo(0,22);g.lineTo(-8,4);g.fill()});
  cell(6,()=>{const q=g.createRadialGradient(0,8,0,0,4,24);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-28);g.quadraticCurveTo(20,4,10,20);g.quadraticCurveTo(0,28,-10,20);g.quadraticCurveTo(-20,4,0,-28);g.fill()});
  cell(7,()=>{g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,7,20,.5,0,TAU);g.fill()});
  cell(8,()=>{g.fillStyle='#fff';g.fillRect(-5,-20,10,40);g.fillRect(-20,-5,40,10)});
  cell(9,()=>{g.strokeStyle='#fff';g.lineWidth=3;for(let i=0;i<6;i++){g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-24);g.moveTo(-6,-18);g.lineTo(0,-12);g.lineTo(6,-18);g.stroke()}});
  const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t})();
class Parts{constructor(n,add){this.n=n;this.i=0;this.a=Array.from({length:n},()=>({l:0}));this.live=0;const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.A=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.B=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.C=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);for(const x of[this.A,this.B,this.C])x.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',this.A);g.setAttribute('b',this.B);g.setAttribute('c',this.C);this.g=g;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:ATL}},vertexShader:`attribute vec4 a,b,c;varying vec2 vu;varying vec4 vc;void main(){vec4 m=viewMatrix*vec4(a.xyz,1.);float s=sin(c.x),k=cos(c.x);vec2 q=position.xy*vec2(a.w*c.z,a.w);m.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k);gl_Position=projectionMatrix*m;vc=b;float i=floor(c.y+.5);vec2 u=position.xy*.48+.5;vu=vec2((mod(i,4.)+u.x)/4.,1.-(floor(i/4.)+1.-u.y)/4.);}`,fragmentShader:`uniform sampler2D t;varying vec2 vu;varying vec4 vc;void main(){float k=texture2D(t,vu).a;if(k*vc.a<.004)discard;gl_FragColor=vec4(vc.rgb,k*vc.a);}`});
    this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=add?6:5;scene.add(this.m)}
  emit(o){const p=this.a[this.i=(this.i+1)%this.n];p.x=o.x;p.y=o.y??1;p.z=o.z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.l=p.L=o.l||.6;p.s=o.s??.3;p.e=o.e??0;p.g=o.g||0;p.d=o.d||0;p.t=o.t||0;p.r=o.r??rnd(TAU);p.w=o.w||0;p.k=o.k||1;p.al=o.a??1;const c=o.c;p.R=c.r*(o.i||1);p.G=c.g*(o.i||1);p.B=c.b*(o.i||1);p.st=o.st||0}
  tick(dt,view){let n=0;const A=this.A.array,B=this.B.array,C=this.C.array,e=view.elements;for(const p of this.a){if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;p.vy-=p.g*dt;if(p.d){const k=Math.exp(-p.d*dt);p.vx*=k;p.vy*=k;p.vz*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03&&p.g){p.y=.03;p.vy*=-.35;p.vx*=.7;p.vz*=.7}p.r+=p.w*dt;const u=1-p.l/p.L,i=n*4;A[i]=p.x;A[i+1]=p.y;A[i+2]=p.z;A[i+3]=lerp(p.s,p.e,u);const f=u<.12?u/.12:1-(u-.12)/.88;B[i]=p.R;B[i+1]=p.G;B[i+2]=p.B;B[i+3]=p.al*f;let r=p.r,k=p.k;if(p.st){const vx=e[0]*p.vx+e[4]*p.vy+e[8]*p.vz,vy=e[1]*p.vx+e[5]*p.vy+e[9]*p.vz;r=Math.atan2(vy,vx);k=1+Math.min(p.st*hyp(vx,vy),9)}C[i]=r;C[i+1]=p.t;C[i+2]=k;C[i+3]=0;n++}this.g.instanceCount=n;this.A.needsUpdate=this.B.needsUpdate=this.C.needsUpdate=n>0;this.m.visible=n>0}}
const PA=new Parts(2200,true),PN=new Parts(900,false);
const CC={};const col=h=>CC[h]||(CC[h]=hexL(h));
// 사방으로 튀는 불티
function burst(x,y,z,h,n,o={}){const c=col(h);for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(o.up??-.2,1),s=rnd(.35,1)*(o.v||5),k=Math.sqrt(1-Math.min(1,e*e));(o.norm?PN:PA).emit({x:x+Math.cos(a)*(o.r||0)*rnd(),y,z:z+Math.sin(a)*(o.r||0)*rnd(),vx:Math.cos(a)*k*s,vy:e*s,vz:Math.sin(a)*k*s,l:rnd(.5,1)*(o.l||.6),s:(o.s||.16)*rnd(.6,1.3),e:o.e??0,c,i:o.i??2,g:o.g??7,d:o.d??2,t:o.t??0,st:o.st||0,a:o.a??1,w:o.w||0})}}
const glow=(x,y,z,h,s,l=.35,i=1.6)=>PA.emit({x,y,z,l,s,e:s*.6,c:col(h),i});
const smoke=(x,y,z,h,n,s,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(.3,1)*(o.v||1.6);PN.emit({x:x+Math.cos(a)*(o.r||.3)*rnd(),y:y+rnd(.3),z:z+Math.sin(a)*(o.r||.3)*rnd(),vx:Math.cos(a)*v,vy:rnd(.3,1.1)*(o.up||1),vz:Math.sin(a)*v,l:rnd(.6,1.2)*(o.l||1),s:s*rnd(.6,1),e:s*rnd(1.3,2),c:col(h),a:o.a??.5,d:2,t:2,w:rnd(-1,1)})}};
// ---- 번쩍이는 빛 두 개 ----
const LT=[0,1].map(()=>{const l=new THREE.PointLight(0xffffff,0,14,1.6);scene.add(l);l.userData={t:0,d:1,p:0};return l});let lti=0;
const flash=(x,y,z,h,p=60,d=.35)=>{const l=LT[lti^=1];l.color.copy(col(h));l.position.set(x,y+1,z);l.userData={t:d,d,p}};
// ---- 바닥 문양 ----
const gPl=new THREE.PlaneGeometry(2,2).rotateX(-PI/2),gPd=new THREE.PlaneGeometry(2,2,26,26).rotateX(-PI/2);
const hgTex=(()=>{const n=NN+1,t=new THREE.DataTexture(HG,n,n,THREE.RedFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const DFS=`varying vec2 v;uniform vec3 c;uniform float p,a,k,T,q;uniform sampler2D uNoise;
#define PI 3.14159265
float rg(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
void main(){float r=length(v),an=atan(v.x,v.y),o=0.;vec3 C=c;float nz=texture2D(uNoise,v*.4+T*.05).g;
 if(k<.5){float R=mix(.15,.95,1.-pow(1.-p,2.5));o=rg(r,R,.10*(1.1-p))*(1.-p)+smoothstep(R,R-.5,r)*step(r,R)*0.+smoothstep(R-.45,R,r)*step(r,R)*(1.-p)*.35;}
 else if(k<1.5){float e=rg(r,.96,.045);o=e+step(r,.97)*(.13+.10*smoothstep(p+.02,p-.04,r)+.5*rg(r,p,.03))*(.75+.5*nz);}
 else if(k<2.5){float t1=an+T*.6,t2=an-T*.9;o=rg(r,.95,.03)+rg(r,.80,.015)+rg(r,.45,.018);float tk=step(.86,cos(t1*12.))*step(.80,r)*step(r,.95);float pl=cos(PI/6.)/cos(mod(t2+PI/6.,PI/3.)-PI/6.);o+=tk*.7+rg(r,pl*.78,.018)+rg(r,pl*.52,.012);float p3=cos(PI/3.)/cos(mod(t1+PI/3.,PI*2./3.)-PI/3.);o+=rg(r,p3*.78,.014);o+=step(r,.95)*.10;}
 else if(k<3.5){float n=nz*.5+texture2D(uNoise,v*1.1).g*.5;o=smoothstep(1.,.25,r+(n-.5)*.9);C=mix(vec3(.015),c,smoothstep(.55,.8,n)*q);o*=.85;}
 else if(k<4.5){float w=q;float s=smoothstep(w,w-.25,abs(an));float sw=(an+w)/(2.*w);float R=.82;float th=.30*(1.-abs(sw*2.-1.))+.03;float hd=smoothstep(p*1.5-.55,p*1.5-.05,sw)*step(sw,p*1.5);o=smoothstep(th,0.,abs(r-R+.1))*s*hd*1.6;o+=smoothstep(.06,0.,abs(r-R-.02))*s*hd*1.5;}
 else if(k<5.5){float y=v.y*.5+.5;o=(smoothstep(.0,.08,1.-abs(v.x))*.16+rg(abs(v.x),.94,.07)*.8)*smoothstep(0.,.1,y);o+=smoothstep(.12,0.,abs(fract(y*q-T*1.4)-.5+abs(v.x)*.35))*.16;o*=smoothstep(1.,.97,y)*.9+.1;}
 else if(k<6.5){float in1=step(abs(an),q);o=in1*step(r,1.)*(.15+.6*rg(r,.97,.03)+.5*smoothstep(.035,0.,(q-abs(an))*r));}
 else if(k<7.5){float s=sin(an*3.+r*9.+T*9.)*.5+.5;o=step(r,1.)*(s*smoothstep(1.,.2,r)*.75+rg(r,.95,.05)*.8+.12);o*=.6+.6*nz;}
 else if(k<8.5){float cr=abs(texture2D(uNoise,v*.55).g-texture2D(uNoise,v*.55+.31).b);o=smoothstep(1.,.8,r)*(.28+.7*smoothstep(.06,0.,cr)+.3*nz)+rg(r,.95,.05)*.6;}
 else if(k>9.5&&k<10.5){float e=1.-pow(1.-p,3.),R=mix(.80,.16,e),a4=mod(an+q*PI*.25,PI*.5)-PI*.25;vec2 m=r*vec2(sin(a4),cos(a4));float x=abs(m.x),y=m.y-R,aa=.035;float s=smoothstep(-aa,aa,y-x*1.05)*smoothstep(aa,-aa,y-.26-x*.15)*smoothstep(-aa,aa,.30-(y-x*1.05));o=s*1.3+rg(r,mix(.5,.1,e),.05)*.5*(1.-e);C=mix(c,vec3(1.),.25*s);}
 else if(k>11.5&&k<12.5){float y=v.y*.5+.5,X=abs(v.x)*1.6,hy=1.-p,aa=fwidth(X)*1.5+.01;if(y<hy){o=step(X,1.)*(.10+.16*y)+smoothstep(.10+aa,0.,abs(X-.95))*.95*smoothstep(0.,.12,y);float ch=fract(y*q-X*.16-T*1.5);o+=step(X,.8)*smoothstep(.2,0.,abs(ch-.5))*.20*smoothstep(0.,.3,y);}else{float l=1.6*(1.-y)/p;o=smoothstep(aa,-aa,X-l)*(.34+.5*smoothstep(.26+aa,0.,l-X))+smoothstep(.02,0.,abs(y-hy)*p*4.)*step(1.,X)*step(X,1.6)*.6;}}
 else if(k>12.5&&k<13.5){float w=q>=1.?.03:q;o=smoothstep(w,0.,abs(r-1.+w))+smoothstep(w*.5,0.,abs(r-1.+w*3.2))*.45+smoothstep(.45,1.,r)*step(r,1.-w)*.10;float s=abs(fract(an/(2.*PI)*24.+T*.06)-.5);o+=step(s,.06)*step(1.-w*5.5,r)*step(r,1.-w*3.2)*.8;}
 else if(k>13.5&&k<14.5){float t1=an+T*.5;o=rg(r,.95,.045)+rg(r,.84,.018)*.7+step(r,.95)*(.10+.14*r*r)+rg(r,.07,.03);float s=abs(fract(t1/(2.*PI)*8.)-.5);o+=step(s,.16)*rg(r,.90,.035)*.7;float cr=min(abs(v.x),abs(v.y));o+=smoothstep(.022,0.,cr)*step(.07,r)*step(r,.24)*.8;}
 else if(k>14.5){float a4=mod(an+T*.5,PI*.5)-PI*.25;o=smoothstep(.07,0.,abs(r-.86))*smoothstep(.40,.34,abs(a4))+smoothstep(.34,.0,abs(a4))*smoothstep(.0,.03,r-.70-abs(a4)*.3)*smoothstep(.03,0.,r-.80)*.9;}
 else{float w=q>=1.?.04:q;o=rg(r,1.-w,w)+step(r,1.)*.06;}
 gl_FragColor=vec4(C*1.6,clamp(o*a,0.,1.));}`;
const DM=[];
function decal(x,z,r,k,h,l,o={}){let m=DM.find(q=>!q.visible);if(!m){m=new THREE.Mesh(gPd,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{c:{value:new THREE.Color},p:{value:0},a:{value:1},k:{value:0},T:U.uTime,q:{value:1},uNoise:U.uNoise,hg:{value:hgTex},flt:{value:0}},vertexShader:'varying vec2 v;uniform sampler2D hg;uniform float flt;float H(ivec2 i){return texelFetch(hg,clamp(i,ivec2(0),ivec2(240)),0).r;}void main(){v=vec2(position.x,-position.z);vec4 w=modelMatrix*vec4(position,1.);if(flt<.5){vec2 p=w.xz*2.;ivec2 i=ivec2(floor(p));vec2 f=fract(p);float h=mix(mix(H(i),H(i+ivec2(1,0)),f.x),mix(H(i+ivec2(0,1)),H(i+ivec2(1,1)),f.x),f.y);w.y+=max(h,-.17)+.05;}gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:DFS}));m.renderOrder=3;FXG.add(m);DM.push(m)}
  const u=m.material.uniforms;m.visible=true;m.material.blending=k===3||o.norm?THREE.NormalBlending:THREE.AdditiveBlending;u.flt.value=o.y===undefined?0:1;m.frustumCulled=false;m.position.set(x,(o.y??0)+.07+DM.indexOf(m)*.0008,z);m.rotation.y=o.dir===undefined?0:o.dir+PI;m.scale.set(o.w??r,1,r);u.c.value.copy(col(h));u.k.value=k;u.p.value=0;u.a.value=o.a??1;u.q.value=o.q??1;m.D={t:0,l,a:o.a??1,fi:o.fi??.06,fo:o.fo??.25,prog:o.prog,follow:o.follow,hold:o.hold,spin:o.spin};return m}
const killDecal=m=>{if(m&&m.D)m.D.l=Math.min(m.D.l,m.D.t+.2)};
function tickDecals(dt){for(const m of DM){if(!m.visible)continue;const D=m.D;D.t+=dt;if(D.t>=D.l){m.visible=false;m.D={};continue}const u=m.material.uniforms,q=D.t/D.l;u.p.value=D.prog?sat(D.t/D.prog):q;u.a.value=D.a*Math.min(1,D.t/D.fi)*sat((D.l-D.t)/D.fo);if(D.follow){const w=D.follow.view;if(w){m.position.x=w.x;m.position.z=w.z}}}}
// ---- 잠깐 사는 메시 (검, 운석, 얼음 조각 …) ----
const TM=[];const addTM=(m,l,f)=>{FXG.add(m);TM.push({m,t:0,l,f});return m};
function tickTM(dt){for(let i=TM.length-1;i>=0;i--){const o=TM[i];o.t+=dt;if(o.t>=o.l){FXG.remove(o.m);o.f&&o.f(o.m,1,o.l,true);TM.splice(i,1)}else o.f&&o.f(o.m,o.t/o.l,o.t)}}
const GMAT=partMat({ds:1,fow:false}),gmesh=g=>{const m=new THREE.Mesh(g,GMAT);m.castShadow=true;return m};
const FG={};const fgeo=(k,f)=>FG[k]||(FG[k]=(()=>{const b=new GB();f(b);return b.geo()})());
const G_BLADE=()=>fgeo('gsw',b=>{b.add(gExt('bigbl',blade(4.2,.42,.22),.16,.06),TX(0,0,0,PI,0,0),'#cfe0ff',{e:.9,m:.7,r:.25,c2:'#fff2c0'});b.add(gExt('bigin',blade(3.4,.13,.2),.24,.02),TX(0,-.2,0,PI,0,0),'#ffd86a',{e:2.6});b.add(gBox(.2),TX(0,.1,0,0,0,0,1.7,.26,.34),'#e0b65c',{m:.9,r:.3,e:.3});b.add(gCyl(.1,.1,8),TX(0,.65,0,0,0,0,1,1,1),'#3a4a7a',{});b.add(gSph(),TX(0,1.2,0,0,0,0,.2),'#8fd0ff',{e:3})});
const G_METEOR=()=>fgeo('met',b=>{b.add(blob(1.25,2,.7,3),TX(),'#3a1a12',{r:1,c2:'#ff6a1a'});b.add(blob(1.16,2,.9,8),TX(),'#ff8a2a',{e:3})});
const G_ICE=s=>fgeo('ice'+s,b=>{const r=mulberry(s);for(let i=0;i<7;i++){const a=r()*TAU,d=r()*.35;b.add(gCone(5),TX(Math.cos(a)*d,.45,Math.sin(a)*d,Math.sin(a)*d*1.2,r()*3,-Math.cos(a)*d*1.2,.14+r()*.1,.8+r()*.8,.14+r()*.1),'#dff6ff',{e:.55,r:.1,m:.2,c2:'#5ab4e8'})}});
const G_ROCKS=s=>fgeo('rk'+s,b=>{const r=mulberry(s);for(let i=0;i<5;i++)b.add(gCone(5),TX((r()-.5)*.6,.2,(r()-.5)*.6,(r()-.5)*.8,r()*3,(r()-.5)*.8,.2+r()*.14,.6+r()*.7,.2+r()*.14),'#9a8468',{r:1,c2:'#4a3a2a'})});
function spikes(x,z,geoF,n,r0,r1,l=.9,sc=1){for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.4),r=lerp(r0,r1,Math.sqrt(rnd())),m=gmesh(geoF(1+(i%4)));const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,s=sc*rnd(.7,1.2);m.position.set(X,unitY(X,Z),Z);m.rotation.y=rnd(TAU);addTM(m,l+rnd(.3),(q,u,t)=>{const k=Math.min(1,t*12)*(1-smooth(.7,1,u));q.scale.set(s*k,s*k,s*k)})}}
// ---- 투사체 모양 ----
const PV={
 arrow:{g:()=>fgeo('arr',b=>{b.add(gCyl(.018,.018,5),TX(0,0,0,PI/2,0,0,1,.9,1),'#e8d8b0',{e:.6});b.add(gCone(4),TX(0,0,.5,PI/2,0,0,.05,.18,.05),'#ffffff',{e:1.5});for(const s of[0,1.57])b.add(gBox(.05),TX(0,0,-.4,0,0,s,.14,.01,.16),'#8fffc0',{e:1.2})}),tr:['#a6ffd0',.1,1]},
 arrow2:{g:()=>PV.arrow.g(),tr:['#ffe9a0',.16,2]},
 storm:{g:()=>fgeo('stm',b=>{b.add(gCone(6),TX(0,0,.5,PI/2,0,0,.22,1.4,.22),'#e6fff2',{e:3});for(let i=0;i<3;i++)b.add(gTor(.12,18,5),TX(0,0,-.1-i*.4,0,0,0,.35+i*.14),'#7dffd0',{e:2})}),tr:['#8fffd8',.5,5],sc:1.3,light:'#8fffd8',spin:1},
 bullet:{g:()=>fgeo('bul',b=>b.add(gSph(),TX(0,0,0,0,0,0,.05,.05,.3),'#ffd88a',{e:5})),tr:['#ffb04a',.09,1]},
 slug:{g:()=>fgeo('slg',b=>{b.add(gSph(),TX(0,0,0,0,0,0,.13,.13,.8),'#ffe9b0',{e:6})}),tr:['#ff9a3a',.3,3],light:'#ffb04a'},
 fire:{g:()=>fgeo('fr',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.13),'#ffc04a',{e:5})),tr:['#ff7a2a',.2,1]},
 fireball:{g:()=>fgeo('fb',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.3),'#ffd86a',{e:5})),tr:['#ff6a1a',.55,4],light:'#ff8a3a'},
 chain:{g:()=>fgeo('chn',b=>{for(let i=0;i<7;i++)b.add(gTor(.3,10,5),TX(0,0,-i*.22,i%2?PI/2:0,0,i%2?0:PI/2,.13,.17,.13),'#ff9a4a',{e:3});b.add(gCone(4),TX(0,0,.28,PI/2,0,0,.16,.42,.16),'#ffd06a',{e:4})}),tr:['#ff5a2a',.3,2]},
 ice:{g:()=>fgeo('ic',b=>b.add(gIco(0),TX(0,0,0,0,0,0,.09,.09,.22),'#d0f4ff',{e:3})),tr:['#8fdcff',.14,1]},
 icelance:{g:()=>fgeo('il',b=>{b.add(gCone(5),TX(0,0,.5,PI/2,0,0,.2,1.5,.2),'#f0fcff',{e:1.8});b.add(gCone(5),TX(0,0,-.45,-PI/2,0,0,.2,.5,.2),'#8fdcff',{e:1.4});for(let i=0;i<4;i++){const a=i*PI/2;b.add(gCone(4),TX(Math.cos(a)*.16,Math.sin(a)*.16,-.25,-PI/2-Math.sin(a)*.5,0,0,.06,.45,.06),'#bff0ff',{e:1.5})}}),tr:['#9fe8ff',.32,3],light:'#8fdcff',spin:1},
 star:{g:()=>fgeo('st',b=>b.add(gExt('ps',starPts(.2,.09),.05,.02),TX(0,0,0,0,PI/2,0),'#ffe9a0',{e:3.5})),tr:['#ffc8ff',.14,1],spin:1},
 bigstar:{g:()=>fgeo('bst',b=>{b.add(gExt('ps2',starPts(.5,.22),.14,.05),TX(0,0,0,0,PI/2,0),'#ffe27a',{e:3});b.add(gTor(.06,24,5),TX(0,0,0,0,PI/2,0,.6),'#ffb8ff',{e:2.5})}),tr:['#ffd9ff',.4,4],light:'#ffc8ff',spin:1},
 galaxy:{g:()=>fgeo('gal',b=>{for(let i=-5;i<=5;i++)b.add(gIco(0),TX(i*.28,Math.cos(i*.3)*.5,-Math.abs(i)*.14,0,0,i,.14+.06*(i%2?0:1),.3,.14),i%2?'#ffc8ff':'#9fb8ff',{e:3})}),tr:['#d0a8ff',.5,7],wide:1.4,light:'#d0a8ff'},
 axe:{g:()=>fgeo('axp',b=>{b.add(gCyl(.04,.05,6),TX(0,0,0,0,0,0,1,1.1,1),'#53341f',{});b.add(gExt('axpb',axeHead,.07,.03),TX(0,.4,0,0,0,0,1.3),'#e0e6f0',{m:.8,r:.3,e:.3});b.add(gExt('axpb2',axeHead,.07,.03),TX(0,.4,0,0,PI,0,1.3),'#ff8a6a',{m:.6,r:.3,e:.6})}),tr:['#ff6a4a',.3,2],tum:1},
 knife:{g:()=>fgeo('knf',b=>b.add(gExt('knb',blade(.7,.07),.03,.012),TX(0,0,-.3,PI/2,0,0),'#c8fff0',{e:1.4,m:.6,r:.3})),tr:['#8a5aff',.14,1]},
 anchor:{g:()=>fgeo('anp',b=>{b.add(gCyl(.07,.07,8),TX(0,0,0,PI/2,0,0,1,1.2,1),'#8a98a6',{m:.8,r:.4,e:.1});b.add(gTor(.12,20,6,PI),TX(0,0,.2,PI/2,0,0,.5,.42,.6),'#8a98a6',{m:.8,r:.4,e:.1});b.add(gSph(),TX(0,0,.4,0,0,0,.13),'#5ae6f0',{e:4})}),tr:['#5ae6f0',.26,2],light:'#5ae6f0'},
 tbolt:{g:t=>fgeo('tb'+t,b=>b.add(gIco(1),TX(0,0,0,0,0,0,.22),TC[t]||'#fff',{e:6})),tr:[null,.4,3],light:1},
 mbolt:{g:t=>fgeo('mb'+t,b=>b.add(gIco(0),TX(0,0,0,0,0,0,.09),t?'#ff8a4a':'#6ad0ff',{e:5})),tr:[null,.1,.5]},
 mball:{g:()=>fgeo('mbl',b=>b.add(gSph(),TX(0,0,0,0,0,0,.15),'#3a3a44',{r:.4,m:.6})),tr:['#888888',.16,1],norm:1},
 spit:{g:()=>fgeo('spt',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.2),'#b86aff',{e:2.5})),tr:['#a05aff',.25,2]},
 feather:{g:()=>fgeo('fth',b=>b.add(gCone(4),TX(0,0,0,PI/2,0,0,.05,.5,.05),'#ffc07a',{e:1.4})),tr:['#ff7a4a',.08,.5]},
 acid:{g:()=>fgeo('acd',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.36),'#c07aff',{e:3})),tr:['#8affc0',.5,4],light:'#b06aff'},
 dfire:{g:()=>fgeo('dfr',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.3),'#ffd08a',{e:4})),tr:['#ff8a3a',.5,4],light:'#ff8a3a'},
 bolt:{g:()=>PV.fire.g(),tr:['#ffffff',.1,1]}};
const PM=new Map;
function projMesh(p){const d=PV[p.vis]||PV.bolt,m=gmesh(d.g(p.team));m.castShadow=false;const c=d.tr[0]||(p.team?'#ff6a4a':'#5ab4ff');const o={p,m,d,c,x:p.x,z:p.z,acc:0};if(d.sc)m.scale.setScalar(d.sc);if(p.rope){const g=new THREE.CylinderGeometry(.045,.045,1,5).rotateX(PI/2).translate(0,0,.5);o.rope=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x7fd8e0}));FXG.add(o.rope)}FXG.add(m);PM.set(p.id,o)}
function tickProjMeshes(dt,al,t,me){for(const[id,o]of PM){const p=o.p;if(p.dead){if(o.end===undefined){o.end=0;if(p.homing&&p.homing.view){p.x=p.homing.x;p.z=p.homing.z}}FXG.remove(o.m);if(o.rope){const h=[...p.hit][0];if(h&&h.alive&&h.dash&&o.end<.7){o.end+=dt;ropeTo(o.rope,p.c,h.view||h,.8);continue}FXG.remove(o.rope)}PM.delete(id);continue}
    const x=lerp(p.ox,p.x,al),z=lerp(p.oz,p.z,al);let y=p.y;if(p.homing){const D=hyp(p.homing.x-x,p.homing.z-z);if(o.D===undefined)o.D=Math.max(D,1);const th=p.homing.hy||1.1;y=lerp(th,p.y,sat(D/o.D))}y+=unitY(x,z);const v=p.team===me||!!S&&seen(me,x,z);o.m.visible=v;o.m.position.set(x,y,z);o.m.rotation.set(0,Math.atan2(p.dx,p.dz),0);if(o.d.tum)o.m.rotation.set(t*-18,Math.atan2(p.dx,p.dz),0,'YXZ');else if(o.d.spin)o.m.rotateZ(t*9);
    if(o.rope){o.rope.visible=v;ropeTo(o.rope,p.c,{x,z},.9)}
    if(v){o.acc+=dt*(o.d.tr[2]||1)*34;while(o.acc>1){o.acc--;const w=(o.d.wide||0)*rnd(-1,1),s=o.d.tr[1]*rnd(.6,1.1);(o.d.norm?PN:PA).emit({x:x+p.dz*w+rnd(-.06,.06),y:y+rnd(-.06,.06),z:z-p.dx*w+rnd(-.06,.06),vx:rnd(-.5,.5),vy:rnd(-.2,.6),vz:rnd(-.5,.5),l:rnd(.16,.38),s,e:0,c:col(o.c),i:1.6,a:o.d.norm?.4:.8,t:o.d.norm?2:0})}
      if(o.d.light&&(o.lt=(o.lt||0)-dt)<=0){o.lt=.12;flash(x,y,z,o.c,14,.2)}}}}
function ropeTo(m,a,b,y){const A=a.view||a,dx=b.x-A.x,dz=b.z-A.z;m.position.set(A.x,unitY(A.x,A.z)+y,A.z);m.rotation.y=Math.atan2(dx,dz);m.scale.z=hyp(dx,dz);m.visible=true}
// ---- 장판 ----
const ZM=new Map;const ELC={fire:'#ff6a1a',earth:'#d8a03a',wind:'#9fffe8',sea:'#4ac8ff',baron:'#b06aff'};
function zoneStart(z,me){const foe=z.team!==me,o={z,d:[],m:[],acc:0};ZM.set(z.id,o);const warn=(h)=>o.d.push(decal(z.x,z.z,z.r,1,foe?'#ff3a2a':h,z.delay+.08,{prog:z.delay,fo:.08}));
  switch(z.vis){
    case'judge':{warn('#ffd86a');o.d.push(decal(z.x,z.z,z.r*1.05,2,'#ffe08a',z.delay+.5));const m=gmesh(G_BLADE());m.position.set(z.x,16,z.z);addTM(m,z.delay+1.1,(q,u,t)=>{const k=t/z.delay;q.position.y=k<1?lerp(18,4,ease(sat((k-.45)/.55))):4-Math.max(0,t-z.delay-.6)*8;q.rotation.y=t<z.delay?t*3:q.rotation.y});break}
    case'pillar':warn('#ff8a2a');o.em=()=>PA.emit({x:z.x+rnd(-1,1)*z.r*.8,y:.1,z:z.z+rnd(-1,1)*z.r*.8,vy:rnd(1,3),l:.4,s:.16,c:col('#ff9a3a'),i:2,t:6,r:0});break;
    case'meteor':{warn('#ffb04a');o.d.push(decal(z.x,z.z,z.r,2,'#ff8a2a',z.delay+.1));const m=gmesh(G_METEOR());addTM(m,z.delay,(q,u)=>{const k=u*u;q.position.set(z.x+(1-k)*9,lerp(24,.6,k),z.z-(1-k)*9);q.rotation.x+=.1;q.rotation.z+=.07;for(let i=0;i<3;i++)PA.emit({x:q.position.x+rnd(-.6,.6),y:q.position.y+rnd(-.6,.6),z:q.position.z+rnd(-.6,.6),vx:rnd(1,3),vy:rnd(2,4),vz:rnd(-3,-1),l:.5,s:.9,e:.1,c:col(rnd()<.5?'#ff6a1a':'#ffc04a'),i:1.6})});o.after=1;break}
    case'statue':{const M=champModel('serena');M.mat.userData.u.uTint.value.set(.55,.86,1,.75);M.g.position.set(z.x,unitY(z.x,z.z),z.z);M.g.rotation.y=z.face;poseHum(M,{sp:0},1,0);addTM(M.g,z.delay);o.d.push(decal(z.x,z.z,z.r,8,'#8fdcff',z.delay+.3));break}
    case'blizzard':o.d.push(decal(z.x,z.z,z.r,8,'#9fdcff',z.delay+z.dur+.4),decal(z.x,z.z,z.r,2,foe?'#ff8a9a':'#bff0ff',z.delay+z.dur+.2,{a:.6}));o.em=()=>{for(let i=0;i<3;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*z.r;PA.emit({x:z.x+Math.cos(a)*r+1,y:rnd(3,5),z:z.z+Math.sin(a)*r,vx:-4,vy:-8,vz:2,l:.5,s:rnd(.1,.2),e:.06,c:col('#dff6ff'),i:1.5,t:rnd()<.4?9:1,st:rnd()<.5?.25:0})}if(rnd()<.3)PN.emit({x:z.x+rnd(-1,1)*z.r*.7,y:.5,z:z.z+rnd(-1,1)*z.r*.7,vx:rnd(-2,2),l:.9,s:.8,e:1.8,c:col('#cfeeff'),a:.18,t:2})};break;
    case'vortex':o.d.push(decal(z.x,z.z,z.r,7,'#3ad8e8',z.dur+.3,{follow:z.c}),decal(z.x,z.z,z.r*.6,7,'#bff8ff',z.dur+.2,{follow:z.c}));o.em=()=>{for(let i=0;i<3;i++){const a=rnd(TAU),r=z.r*rnd(.5,1);PA.emit({x:z.x+Math.cos(a)*r,y:rnd(.1,1.4),z:z.z+Math.sin(a)*r,vx:-Math.cos(a)*5-Math.sin(a)*7,vz:-Math.sin(a)*5+Math.cos(a)*7,l:.45,s:.2,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.6,st:.1})}};break;
    case'wild':o.d.push(decal(z.x,z.z,z.r,2,'#8aff7a',z.dur+.2,{follow:z.c,a:.55}));o.em=()=>{if(rnd()<.6){const a=rnd(TAU);PN.emit({x:z.x+Math.cos(a)*z.r*.8,y:.2,z:z.z+Math.sin(a)*z.r*.8,vx:-Math.sin(a)*3,vy:rnd(1,2.4),vz:Math.cos(a)*3,l:.8,s:.13,e:.08,c:col(rnd()<.5?'#8ae05a':'#c8f07a'),t:7,w:5})}PA.emit({x:z.x+rnd(-1,1)*2,y:.1,z:z.z+rnd(-1,1)*2,vy:2,l:.5,s:.12,c:col('#a6ff7a'),i:1.5})};break;
    case'trap':{if(foe)o.hide=1;const m=gmesh(fgeo('trp',b=>{b.add(gCyl(.5,.55,10),TX(0,.04,0,0,0,0,1,.08,1),'#59606c',{m:.8,r:.4});b.add(gSph(),TX(0,.1,0,0,0,0,.16,.08,.16),'#ffb04a',{e:2.5});for(let i=0;i<10;i++){const a=i/10*TAU;b.add(gCone(4),TX(Math.cos(a)*.48,.2,Math.sin(a)*.48,Math.sin(a)*.5,0,-Math.cos(a)*.5,.06,.3,.06),'#c9d3e0',{m:.9,r:.3})}}));m.position.set(z.x,unitY(z.x,z.z),z.z);FXG.add(m);o.m.push(m);break}
    case'shell':warn('#ffb04a');{const m=gmesh(fgeo('shl',b=>{b.add(gSph(),TX(0,0,0,0,0,0,.2,.5,.2),'#59606c',{m:.8,r:.4});b.add(gCone(6),TX(0,.5,0,0,0,0,.2,.4,.2),'#ff8a2a',{e:3})}));addTM(m,z.delay,(q,u)=>{q.position.set(z.x,lerp(20,.3,u*u),z.z)})}break;
    case'dfirez':warn('#ff8a3a');break;case'acidz':warn('#b06aff');o.em=()=>PA.emit({x:z.x+rnd(-1,1)*1.2,y:.1,z:z.z+rnd(-1,1)*1.2,vy:rnd(1,2.5),l:.4,s:.16,c:col('#8affc0'),i:1.6});break;
    default:warn('#ffffff')}}
function tickZoneVis(dt,me){for(const[id,o]of ZM){const z=o.z,v=z.team===me||z.team===2||seen(me,z.x,z.z);for(const m of o.m){m.visible=!o.hide&&v;if(o.hide&&S.champs.some(c=>c.team===me&&c.alive&&hyp(c.x-z.x,c.z-z.z)<3.5))m.visible=true}
    if(z.dead){for(const m of o.m)FXG.remove(m);if(z.vis==='dfirez')FX.explode({x:z.x,z:z.z,r:z.r,c:ELC[z.el]||'#ff8a3a'});if(z.vis==='acidz')FX.explode({x:z.x,z:z.z,r:z.r,c:'#a05aff'});if(z.vis==='vortex'||z.vis==='wild')o.d.forEach(killDecal);ZM.delete(id);continue}
    if(o.em&&v){o.acc+=dt*30;while(o.acc>1){o.acc--;o.em()}}if(o.after&&z.on&&v){for(let i=0;i<2;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*z.r;PA.emit({x:z.x+Math.cos(a)*r,y:.1,z:z.z+Math.sin(a)*r,vy:rnd(1,3),l:rnd(.3,.7),s:rnd(.2,.45),e:.05,c:col(rnd()<.5?'#ff6a1a':'#ffb03a'),i:1.4,t:6,r:0})}}}}
// ---- 이름 붙은 연출 ----
const slashArc=(x,z,dir,r,h,o={})=>decal(x,z,r,4,h,o.l||.26,{dir,q:o.q||1.5,y:unitY(x,z)+(o.y??.75),fo:.1,fi:.01});
const FX={
 impact(p){glow(p.x,1,p.z,p.c,1.5,.2,2);burst(p.x,1,p.z,p.c,12,{v:7,s:.12,st:.12,l:.35});decal(p.x,p.z,1.5,0,p.c,.35)},
 nova(p){decal(p.x,p.z,p.r*1.1,0,p.c,.5);decal(p.x,p.z,p.r,2,p.c,.5);burst(p.x,.4,p.z,p.c,26,{v:8,s:.2,r:p.r*.6,up:.1});flash(p.x,1,p.z,p.c,50);CAMS.add(.18,p)},
 guard(p){decal(p.u.x,p.u.z,1.7,2,'#ffd27a',p.dur,{follow:p.u});glow(p.u.x,1.2,p.u.z,'#ffd27a',2.2,.4)},
 fissure(p){for(let i=1;i<9;i++){const d=p.len*i/8.5,X=p.x+p.dx*d,Z=p.z+p.dz*d;setTimeout(()=>{spikes(X,Z,G_ROCKS,2,0,.5,.7,.95);burst(X,.2,Z,p.c,5,{v:5,s:.16,up:.4});smoke(X,.1,Z,'#8a7458',1,.5)},i*18)}decal(p.x+p.dx*p.len/2,p.z+p.dz*p.len/2,p.len/2,5,p.c,.45,{dir:Math.atan2(p.dx,p.dz),w:1.1,q:4});CAMS.add(.2,p)},
 judge(p){decal(p.x,p.z,4.4,0,'#ffe9a6',.7);decal(p.x,p.z,3,3,'#ffcf5a',4,{q:1,fo:1.2});burst(p.x,.5,p.z,'#ffe08a',50,{v:13,s:.22,st:.1,up:.05,l:.8});spikes(p.x,p.z,G_ROCKS,12,1.4,2.8,1.2,1.2);smoke(p.x,.2,p.z,'#8a7a60',10,1.1,{r:2,v:4});flash(p.x,2,p.z,'#ffe08a',160,.5);glow(p.x,1.5,p.z,'#fff0c0',5,.3,2);CAMS.add(.55,p)},
 slash(p){const v=p.u.view||p.u;slashArc(v.x,v.z,p.dir,p.r*1.25,p.c,{q:p.n===2?2.6:1.5});if(p.n===2){decal(v.x,v.z,p.r,0,p.c,.4);CAMS.add(.14,v)}burst(v.x+Math.sin(p.dir)*1.5,.9,v.z+Math.cos(p.dir)*1.5,p.c,8,{v:6,s:.11,st:.12,l:.3})},
 shout(p){const v=p.u;for(let i=0;i<3;i++)setTimeout(()=>decal(v.x,v.z,p.r,0,p.c,.45),i*90);burst(v.x,1.2,v.z,p.c,18,{v:6,s:.2});CAMS.add(.12,v)},
 crash(p){decal(p.x,p.z,p.r*1.5,0,p.c,.6);decal(p.x,p.z,p.r,3,p.c,3.5,{q:1,fo:1});burst(p.x,.4,p.z,p.c,36,{v:11,s:.2,st:.1,up:.1,l:.7});spikes(p.x,p.z,G_ROCKS,9,.9,p.r,.9,1.1);smoke(p.x,.2,p.z,'#8a6a58',8,1,{r:1.5,v:4});flash(p.x,1,p.z,p.c,120,.4);CAMS.add(.42,p)},
 mark(p){glow(p.x,1.2,p.z,'#b07bff',1.6,.25,2);burst(p.x,1.1,p.z,'#3ef0c0',10,{v:6,s:.1,st:.15,l:.3})},
 smoke(p){smoke(p.x,.3,p.z,'#3a2a5a',16,1,{r:1,v:2.6,a:.65});burst(p.x,1,p.z,'#8f6aff',14,{v:4,s:.14})},
 cut(p){slashArc(p.x,p.z,p.dir+rnd(-.6,.6),1.7,p.c,{y:1,l:.2});burst(p.x,1,p.z,p.c,9,{v:7,s:.1,st:.15,l:.3})},
 execute(p){for(const a of[.7,-.7])slashArc(p.x,p.z,p.dir+a,2.7,'#d08bff',{y:1,l:.32});glow(p.x,1.2,p.z,'#e6c0ff',3,.25,2.4);burst(p.x,1.2,p.z,'#b07bff',34,{v:10,s:.13,st:.14,l:.5});smoke(p.x,.4,p.z,'#2a1648',8,1);flash(p.x,1,p.z,'#b07bff',90);CAMS.add(.3,p)},
 stomp(p){decal(p.x,p.z,p.r*1.1,0,p.c,.5);decal(p.x,p.z,p.r,3,p.c,2,{q:.6,fo:.8});spikes(p.x,p.z,G_ROCKS,8,p.r*.5,p.r*.95,.7,.85);smoke(p.x,.1,p.z,'#8a7a58',8,.9,{r:2,v:3});burst(p.x,.2,p.z,p.c,16,{v:7,s:.16,up:.3});CAMS.add(.22,p)},
 roar(p){for(let i=0;i<4;i++)setTimeout(()=>decal(p.x,p.z,p.r*1.05,0,i%2?'#fff0a0':p.c,.6),i*80);spikes(p.x,p.z,G_ROCKS,18,1.8,p.r*.95,1.2,1.35);burst(p.x,.5,p.z,p.c,55,{v:13,s:.22,up:.05,l:.9,t:7,w:4});smoke(p.x,.2,p.z,'#7a8a58',12,1.2,{r:3.5,v:4});flash(p.x,1.5,p.z,p.c,130,.5);CAMS.add(.5,p)},
 explode(p){const b=p.r/2;decal(p.x,p.z,p.r*1.15,0,p.c,.4);decal(p.x,p.z,p.r*.8,3,p.c,1.6,{q:1,fo:.8,a:.7});glow(p.x,.9,p.z,p.c,p.r*1.35,.28,1.8);glow(p.x,.9,p.z,'#fff4d8',p.r*.7,.16,2);burst(p.x,.6,p.z,p.c,p.big?26:16,{v:6+b*3,s:.2*Math.max(1,b),up:0,l:.55,t:6});smoke(p.x,.5,p.z,'#4a4038',p.big?5:3,.8*b);flash(p.x,1,p.z,p.c,40*b);if(p.big)CAMS.add(.2,p)},
 pillar(p){decal(p.x,p.z,p.r,3,p.c,2.2,{q:1,fo:.9});decal(p.x,p.z,p.r*1.2,0,p.c,.5);const c1=col('#ff7a1a'),c2=col('#ffd04a');for(let i=0;i<46;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*p.r*.75;PA.emit({x:p.x+Math.cos(a)*r,y:rnd(.2),z:p.z+Math.sin(a)*r,vy:rnd(5,12),l:rnd(.3,.7),s:rnd(.35,.8),e:.08,c:rnd()<.6?c1:c2,i:1.5,t:6,r:0,d:1.5})}flash(p.x,2,p.z,p.c,100,.45);CAMS.add(.2,p)},
 meteor(p){decal(p.x,p.z,p.r*1.5,0,'#ffb04a',.8);decal(p.x,p.z,p.r*1.1,0,'#fff0c0',.5);decal(p.x,p.z,p.r,3,'#ff6a1a',4.2,{q:2.4,fo:1.2});glow(p.x,1.2,p.z,'#ffe0a0',7,.35,2);burst(p.x,.6,p.z,'#ff8a2a',70,{v:15,s:.3,up:.05,l:1,t:6});burst(p.x,.6,p.z,'#3a2218',22,{v:11,s:.28,up:.3,l:1,norm:1,i:1,t:5,w:6});spikes(p.x,p.z,G_ROCKS,14,1.2,p.r,1.5,1.3);smoke(p.x,.4,p.z,'#3a2c26',14,1.6,{r:2.2,v:4,up:2});flash(p.x,2,p.z,'#ff9a3a',260,.7);CAMS.add(.75,p)},
 spark(p){glow(p.x,1.1,p.z,p.c,.9,.2,1.8);burst(p.x,1.1,p.z,p.c,7,{v:6,s:.1,st:.12,l:.3})},
 frostnova(p){decal(p.x,p.z,p.r,8,'#9fe0ff',1.5,{fo:.8});decal(p.x,p.z,p.r*1.1,0,'#dff6ff',.45);spikes(p.x,p.z,G_ICE,Math.round(p.r*5),p.r*.35,p.r*.95,1,.95);burst(p.x,.5,p.z,'#cfeeff',30,{v:8,s:.16,r:p.r*.5,t:9,up:.1});flash(p.x,1,p.z,'#8fdcff',90,.4);CAMS.add(.2,p)},
 wind(p){decal(p.u.x,p.u.z,1.4,7,'#7dffb4',.6,{follow:p.u});for(let i=0;i<16;i++){const a=i/16*TAU;PA.emit({x:p.u.x+Math.cos(a),y:rnd(.2,1.6),z:p.u.z+Math.sin(a),vx:-Math.sin(a)*5,vy:1.5,vz:Math.cos(a)*5,l:.5,s:.14,c:col('#a6ffd0'),i:1.6,st:.12})}},
 windstep(p){for(let i=0;i<22;i++){const d=i/22*4;PA.emit({x:p.x+p.dx*d+rnd(-.4,.4),y:rnd(.2,1.5),z:p.z+p.dz*d+rnd(-.4,.4),vx:p.dx*5,vy:.5,vz:p.dz*5,l:rnd(.3,.6),s:.12,c:col('#b4ffe0'),i:1.6,st:.16})}decal(p.x,p.z,1.2,0,'#b4ffe0',.4)},
 muzzle(p){const v=p.u.view||p.u,x=v.x+Math.sin(p.dir)*1.2,z=v.z+Math.cos(p.dir)*1.2;glow(x,1.15,z,'#ffcf6a',p.big?1.8:.8,.12,2.4);burst(x,1.15,z,'#ffb04a',p.big?14:4,{v:p.big?8:4,s:.1,st:.14,l:.25});if(p.big){smoke(x,1,z,'#8a8078',4,.5);flash(x,1,z,'#ffb04a',60,.18);CAMS.add(.12,v)}},
 shotgun(p){for(let i=0;i<34;i++){const a=p.dir+rnd(-.6,.6),s=rnd(10,20);PA.emit({x:p.x+Math.sin(p.dir)*.8,y:1.1,z:p.z+Math.cos(p.dir)*.8,vx:Math.sin(a)*s,vz:Math.cos(a)*s,vy:rnd(-.5,1),l:rnd(.18,.3),s:.12,c:col(rnd()<.5?'#ffcf6a':'#ff7a2a'),i:2.5,st:.14})}decal(p.x,p.z,p.r,6,'#ff9a4a',.3,{dir:p.dir,q:.62});smoke(p.x+Math.sin(p.dir),1,p.z+Math.cos(p.dir),'#8a8078',6,.8);flash(p.x,1,p.z,'#ffb04a',90,.2);CAMS.add(.28,p)},
 snap(p){decal(p.x,p.z,1.5,0,'#ffd27a',.4);burst(p.x,.3,p.z,'#ffd27a',18,{v:7,s:.12,st:.14})},
 heal(p){const v=p.u;decal(v.x,v.z,1.4,2,'#8affa0',.9,{follow:v});for(let i=0;i<14;i++)PA.emit({x:v.x+rnd(-.8,.8),y:rnd(.1,.8),z:v.z+rnd(-.8,.8),vy:rnd(1,2.4),l:rnd(.6,1),s:.16,e:.05,c:col('#a6ffb4'),i:1.6,t:i%2?8:0,r:0});glow(v.x,1,v.z,'#8affa0',1.8,.4)},
 shield(p){const v=p.u;glow(v.x,1,v.z,'#bcd4ff',1.8,.35,1.2);decal(v.x,v.z,1.3,0,'#bcd4ff',.4)},
 tide(p){for(let i=0;i<40;i++){const a=p.dir+rnd(-.7,.7),s=rnd(7,13);PA.emit({x:p.x+Math.sin(a)*.6,y:rnd(.2,1),z:p.z+Math.cos(a)*.6,vx:Math.sin(a)*s,vy:rnd(1,4),vz:Math.cos(a)*s,l:rnd(.25,.5),s:rnd(.18,.4),e:.05,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.2,g:9})}slashArc(p.x,p.z,p.dir,p.r*1.1,'#8ff4ff',{q:1.2,l:.35,y:.4});CAMS.add(.2,p)},
 splash(p){const n=p.big?46:16;for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(2,p.big?8:4);PA.emit({x:p.x,y:.4,z:p.z,vx:Math.cos(a)*s,vy:rnd(3,p.big?9:5),vz:Math.sin(a)*s,l:.7,s:rnd(.14,.3),e:.04,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.2,g:12})}decal(p.x,p.z,p.big?5.2:1.6,0,'#8ff4ff',.5);if(p.big){flash(p.x,1,p.z,'#5ae6f0',110,.4);CAMS.add(.4,p)}},
 echo(p){decal(p.x,p.z,2.2,0,'#6ad0ff',.4);burst(p.x,1,p.z,'#8fdcff',14,{v:6,s:.14})},
 arc(p){const n=8;for(let i=0;i<=n;i++){const t=i/n;PA.emit({x:lerp(p.x,p.X,t)+rnd(-.15,.15),y:1.1+rnd(-.2,.2),z:lerp(p.z,p.Z,t)+rnd(-.15,.15),l:.18,s:.22,c:col(p.c),i:2.6})}},
 reap(p){FX.execute({x:p.u.x,z:p.u.z,dir:0})},
 blink(p){for(const[x,z]of[[p.x,p.z],[p.X,p.Z]]){glow(x,1,z,'#ffe89a',2,.25,1.8);burst(x,1,z,'#ffe89a',18,{v:5,s:.14});decal(x,z,1.3,0,'#ffe89a',.4)}for(let i=0;i<14;i++){const t=i/14;PA.emit({x:lerp(p.x,p.X,t),y:1,z:lerp(p.z,p.Z,t),l:.3,s:.25,c:col('#ffe89a'),i:1.2})}},
 ignite(p){burst(p.u.x,1,p.u.z,'#ff7a2a',22,{v:4,s:.3,t:6,g:-2})},exhaust(p){decal(p.u.x,p.u.z,1.5,7,'#d6c27a',1,{follow:p.u})},
 ghost(p){burst(p.u.x,1,p.u.z,'#8fd8ff',20,{v:5,s:.16})},
 smite(p){const x=p.u.x,z=p.u.z;for(let i=0;i<24;i++)PA.emit({x:x+rnd(-.2,.2),y:i*.5,z:z+rnd(-.2,.2),l:.25,s:.5,c:col('#ffe0a0'),i:2.4});FX.impact({x,z,c:'#ffb84a'});flash(x,2,z,'#ffd07a',140,.3);CAMS.add(.25,p.u)},
 tele(p){for(const u of[p.u,p.t]){decal(u.x,u.z,1.9,2,'#b58bff',3.5);glow(u.x,1,u.z,'#b58bff',2,.6)}},
 recallDone(p){for(let i=0;i<30;i++)PA.emit({x:p.x+rnd(-.5,.5),y:rnd(6),z:p.z+rnd(-.5,.5),vy:7,l:rnd(.3,.7),s:.25,c:col('#8fd0ff'),i:2});decal(p.x,p.z,2,0,'#8fd0ff',.5)},
 stasis(p){const v=p.u;decal(v.x,v.z,1.4,2,'#ffd86a',2.5);glow(v.x,1,v.z,'#ffd86a',2.6,.5)},
 zap(p){const v=p.u;for(let i=0;i<10;i++)PA.emit({x:v.x+rnd(-.2,.2),y:i*.45,z:v.z+rnd(-.2,.2),l:.16,s:.35,c:col(TC[1-v.team]),i:2.6})},
 ward(p){decal(p.x,p.z,1,0,TC[p.team],.5);glow(p.x,.6,p.z,'#ffe08a',1,.3)}};
function tickFx(dt,al,t,me){tickDecals(dt);tickTM(dt);tickProjMeshes(dt,al,t,me);tickZoneVis(dt,me);for(const l of LT){const d=l.userData;if(d.t>0){d.t-=dt;l.intensity=Math.max(0,d.t/d.d)*d.p}else l.intensity=0}PA.tick(dt,cam.matrixWorldInverse);PN.tick(dt,cam.matrixWorldInverse)}
function clearFx(){for(const[,o]of PM){FXG.remove(o.m);o.rope&&FXG.remove(o.rope)}PM.clear();for(const[,o]of ZM)for(const m of o.m)FXG.remove(m);ZM.clear();for(const o of TM)FXG.remove(o.m);TM.length=0;for(const m of DM){m.visible=false;m.D={}}for(const P of[PA,PN])for(const p of P.a)p.l=0}
