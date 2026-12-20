// ===== 유닛 그리기 · 체력바 · 피해 숫자 · 카메라 =====
let ME=null,MYT=0,HOV=null; // 내 챔피언, 내 편
const CAM={x:60,z:60,tx:60,tz:60,d:24,td:24,kx:0,kz:0,shake:0,sx:0,sz:0,lock:true};
const CAMS={add(v,p){if(!OPT.shake)return;const d=p?hyp((p.x??CAM.x)-CAM.x,(p.z??CAM.z)-CAM.z):0;CAM.shake=Math.min(1,Math.max(CAM.shake,v*sat(1.4-d/14)))}};
const PITCH=.975;
function tickCam(dt,t){const k=1-Math.exp(-dt*14);CAM.x+=(CAM.tx-CAM.x)*k;CAM.z+=(CAM.tz-CAM.z)*k;CAM.d+=(CAM.td-CAM.d)*(1-Math.exp(-dt*9));CAM.shake=Math.max(0,CAM.shake-dt*1.9);{const q=Math.exp(-dt*11);CAM.kx*=q;CAM.kz*=q}const s=CAM.shake*CAM.shake*.9,ox=Math.sin(t*61)*s,oy=Math.sin(t*53+1)*s;
  const X=CAM.x+CAM.kx,Z=CAM.z+CAM.kz;cam.position.set(X+ox,Math.sin(PITCH)*CAM.d+oy,Z+Math.cos(PITCH)*CAM.d);cam.lookAt(X+ox*.6,0,Z+oy*.5);cam.updateMatrixWorld();
  const sx=Math.round(CAM.x*2)/2,sz=Math.round((CAM.z-2)*2)/2;sun.target.position.set(sx,0,sz);sun.position.set(sx+SUND.x*40,SUND.y*40,sz+SUND.z*40)}
const _sp=new V3;function toScreen(x,y,z){_sp.set(x,y,z).project(cam);return[(_sp.x*.5+.5)*innerWidth,(.5-_sp.y*.5)*innerHeight,_sp.z]}
const _ray=new THREE.Raycaster,_gp=new THREE.Plane(new V3(0,1,0),0);
function groundAt(mx,my){_ray.setFromCamera({x:mx/innerWidth*2-1,y:1-my/innerHeight*2},cam);const o=new V3;_ray.ray.intersectPlane(_gp,o);return o?{x:clamp(o.x,1,MS-1),z:clamp(o.z,1,MS-1)}:{x:CAM.x,z:CAM.z}}
const inView=(x,z,p=3)=>{const a=innerWidth/innerHeight,h=CAM.d*.36;return Math.abs(x-CAM.x)<h*a*1.25+p&&z-CAM.z<h*1.25+p&&z-CAM.z>-h*1.9-p};
// ---- 유닛 ----
const VW=new Set;
const wardG=t=>fgeo('wd'+t,b=>{b.add(gCyl(.05,.09,6),TX(0,.3,0,0,0,0,1,.6,1),'#6a4a2e',{});b.add(gIco(0),TX(0,.78,0,0,0,0,.13,.19,.13),TC[t],{e:3});b.add(gTor(.12,12,5),TX(0,.78,0,PI/2,0,0,.2),'#d9b25a',{m:.9,r:.3})});
function mkView(u){const v={u,x:u.x,z:u.z,y:0,hpD:u.hp/u.mhp,hit:0,dead:-1,fade:1};u.view=v;VW.add(v);
  if(u.kind==='ward'){v.g=gmesh(wardG(u.team));v.simple=1}else{v.M=unitModel(u);v.g=v.M.g;
    if(u.kind==='champ'){v.sc=1.02;v.ring=new THREE.Mesh(gPl,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;void main(){float r=length(v);float a=smoothstep(.1,0.,abs(r-.86))*.9+smoothstep(1.,.3,r)*.16;gl_FragColor=vec4(c,a*.75);}'}));v.ring.scale.setScalar(u.r*1.5);v.ring.renderOrder=2;scene.add(v.ring)}
    else if(u.kind==='monster')v.sc=u.mk==='wolf'||u.mk==='bird'?(u.big?1.45:.95):u.mk==='rock'?(u.big?1.3:.85):u.mk==='golem'?1.12:1;else v.sc=1;
    if(v.sc)v.M.mesh.scale.multiplyScalar(v.sc)}
  scene.add(v.g);return v}
function dropView(v){scene.remove(v.g);v.ring&&scene.remove(v.ring);v.sh&&scene.remove(v.sh);VW.delete(v);if(v.M){v.M.mat.dispose();v.M.mesh.skeleton.dispose()}if(v.u.view===v)v.u.view=null}
const clearViews=()=>{for(const v of[...VW])dropView(v)};
const SHM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime,c:{value:col('#9fc4ff')}},vertexShader:'varying vec3 n,p;varying vec3 w;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;w=position;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,p,w;uniform float uTime;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(-p))),2.2);float h=.5+.5*sin(w.y*14.-uTime*5.);gl_FragColor=vec4(c*1.4,f*(.65+.25*h)+.04);}'});
const GOLD4=new THREE.Vector4(1.1,.75,.2,.82),FRZ=new THREE.Vector4(.55,.85,1,.5);
function tickViews(dt,al,t){
  for(const u of S.units)if(!u.view&&!isStruct(u)&&(u.alive||u.kind==='champ'))mkView(u);
  for(const v of VW){const u=v.u;if(!S.byId[u.id]&&u.kind!=='champ'){dropView(v);continue}
    const see=u.vis[MYT],tp=hyp(u.x-u.px,u.z-u.pz)>3;const nx=tp?u.x:lerp(u.px,u.x,al),nz=tp?u.z:lerp(u.pz,u.z,al);v.mvs=hyp(nx-v.x,nz-v.z)/(dt||1);v.x=nx;v.z=nz;const gy=unitY(v.x,v.z);v.y+=(gy-v.y)*Math.min(1,dt*12);if(tp)v.y=gy;const h=lerp(u.ph||0,u.h||0,al);v.h=h;
    if(!u.alive)v.dead=v.dead<0?0:v.dead+dt;else v.dead=-1;
    const st=hasB(u,'stealth');let show=(u.alive?see:see||v.wasV)&&!(v.dead>2.8)&&inView(v.x,v.z);if(u.alive)v.wasV=see;v.show=show;v.g.visible=v.g.matrixWorldAutoUpdate=show;if(v.ring){v.ring.visible=show&&u.alive;v.ring.position.set(v.x,v.y+.06,v.z);v.ring.material.uniforms.c.value.copy(col(u===ME?'#ffd86a':u.team===MYT?'#4aa8ff':'#ff4a3a'))}
    const hp=u.hp/u.mhp;v.hpD=v.hpD<hp?hp:Math.max(hp,v.hpD-dt*.55);v.hit=Math.max(0,v.hit-dt*6);
    if(v.sh)v.sh.visible=false;if(!show){if(v.M&&v.M.act)v.M.act=null;continue}
    {const q=Math.exp(-dt*13);v.kx=(v.kx||0)*q;v.kz=(v.kz||0)*q}v.g.position.set(v.x+v.kx*.16,v.y+h,v.z+v.kz*.16);if(v.simple){v.g.rotation.y=t;v.g.visible=u.alive;continue}
    let f=u.pf+angDiff(u.pf,u.face)*al;const of=v.f;v.f=of===undefined?f:of+angDiff(of,f)*(1-Math.exp(-dt*20));v.g.rotation.y=v.f;{const ts=of===undefined||!dt?0:clamp(angDiff(of,v.f)/dt*.018,-.2,.2),k=1-Math.exp(-dt*9),c=Math.cos(v.f),s=Math.sin(v.f);v.ln=(v.ln||0)+((u.mv?-ts:0)-(v.ln||0))*k;v.g.rotation.order='YXZ';v.g.rotation.z=v.ln+(v.kx*c-v.kz*s)*-.16;v.g.rotation.x=(v.kx*s+v.kz*c)*.16}if(u.kind==='champ'&&u.mv&&u.alive&&!u.h&&(v.du=(v.du||0)-dt)<0){v.du=.16;const wt=riverDepth(v.x,v.z)>.3;if(wt)decal(v.x,v.z,.55,0,'#bfeaf0',.5,{a:.35});else PN.emit({x:v.x+rnd(-.15,.15),y:v.y+.08,z:v.z+rnd(-.15,.15),vy:.35,vx:rnd(-.2,.2),l:.55,s:.28,e:.8,c:col('#b8a888'),a:.16,t:2})}
    const M=v.M,stun=u.buffs.some(b=>b.cc==='stun');poseModel(M,{mv:u.mv&&u.alive,sp:Math.max(1.5,v.mvs),stun,air:h>.12&&!u.dash,fly:!!u.dash,recall:u.recall>0||!!u.tele,dead:v.dead},dt,t);
    const T=M.mat.userData.u.uTint.value;if(u.stasis>0)T.copy(GOLD4);else if(hasB(u,'root')&&u.buffs.find(b=>b.id==='root').src?.ch==='serena')T.copy(FRZ);else if(st)T.set(.35,.2,.7,.6);else if(v.aim>0&&v.hit<.15)T.set(1.5,.75,.2,.26);else if(u===HOV&&v.hit<.15)T.set(u.team===MYT?.3:1.3,u.team===MYT?.8:.35,u.team===MYT?1.3:.2,.1);else T.set(1.2,1.1,1,v.hit*.45);
    M.mat.transparent=!!st;M.mat.opacity=st?.4:1;const big=hasB(u,'rage')?1.14:1;v.g.scale.setScalar(lerp(v.g.scale.x,big,.1));
    if(u.kind==='champ'&&shOf(u)>0){if(!v.sh){v.sh=new THREE.Mesh(gSph(1),SHM);v.sh.renderOrder=4;scene.add(v.sh)}v.sh.visible=true;v.sh.position.set(v.x,v.y+h+1.05,v.z);v.sh.scale.set(.95,1.25,.95)}
    // 지속 효과
    if(u.alive&&rnd()<dt*30){const r=()=>rnd(-.4,.4);for(const b of u.buffs){if(b.id==='brand'||b.id==='ignite'||b.id==='redburn')PA.emit({x:v.x+r(),y:v.y+rnd(.3,1.6),z:v.z+r(),vy:1.6,l:.4,s:.26,c:col('#ff7a2a'),i:1.4,t:6,r:0});else if(b.cc==='slow'&&rnd()<.5)PA.emit({x:v.x+r(),y:v.y+.1,z:v.z+r(),vy:.5,l:.5,s:.11,c:col('#8fdcff'),i:1.4,t:9});else if(b.id==='rage')PA.emit({x:v.x+r(),y:v.y+rnd(.2,1.6),z:v.z+r(),vy:2.2,l:.4,s:.2,c:col('#ff3a2a'),i:1.6});else if(b.id==='bred'||b.id==='bblue'){const a=t*3+(b.id==='bred'?0:PI);PA.emit({x:v.x+Math.cos(a)*.8,y:v.y+.15,z:v.z+Math.sin(a)*.8,vy:.6,l:.5,s:.16,c:col(b.id==='bred'?'#ff5a2a':'#4aa8ff'),i:1.5})}else if(b.id==='baron')PA.emit({x:v.x+r(),y:v.y+.1,z:v.z+r(),vy:1.8,l:.6,s:.18,c:col('#c07aff'),i:1.5});else if(b.id==='mark')PA.emit({x:v.x,y:v.y+2.3,z:v.z,l:.2,s:.22,c:col('#b07bff'),i:1.6,t:4,r:t*3});else if(b.cc==='stun')PA.emit({x:v.x+Math.cos(t*7)*.4,y:v.y+h+2.2,z:v.z+Math.sin(t*7)*.4,l:.3,s:.17,c:col('#ffe06a'),i:1.8,t:4})}
      if(u.recall>0&&u.kind==='champ')for(let i=0;i<3;i++){const a=t*4+i*2.1;PA.emit({x:v.x+Math.cos(a)*.9,y:v.y+rnd(.1,.4),z:v.z+Math.sin(a)*.9,vy:2.6,l:.8,s:.16,c:col('#8fd0ff'),i:1.6})}}}}
// ---- 사건 → 동작 · 연출 ----
const visEv=u=>u&&(u.team===MYT||u.vis[MYT])&&inView(u.x,u.z,2);
function playAct(u,k,d,hit){const v=u.view;if(v&&v.M)v.M.act={k,t:0,d,hit}}
function onEvents(){for(const e of S.ev){const u=e.u;switch(e.k){
    case'atk':if(visEv(u)){let k='swing';const d=u.view&&u.view.M?u.view.M.d:null;if(d){if(!d.rig){k=d.atk;if(['sword','dual','dagger','fist'].includes(k)&&(e.n||1)%2===0)k+='2'}const w=u.wind?u.wind.dur:.3;playAct(u,k,Math.max(w*2.2,Math.min(e.dur*.9,.75)),clamp(w/Math.max(w*2.2,Math.min(e.dur*.9,.75)),.2,.6))}}break;
    case'melee':if(visEv(u)){const t=e.t,c=u.kind==='champ'?CH[u.ch].col[0]:u.kind==='minion'?TC[u.team]:'#ffd0a0';if(u.kind==='champ'&&u.ch!=='urgan')slashArc(u.x,u.z,u.face+rnd(-.2,.2),1.9,e.crit?'#ffe06a':c,{l:.2,q:1.2,y:.95});{const q=e.crit?'#ffe06a':c,y=gy(t.x,t.z)+1;if(u.kind==='minion')glow(t.x,y,t.z,c,.45,.12,1.3);else{flare(t.x,y,t.z,e.crit?1.7:1,q,{l:.16});cut(t.x,y,t.z,e.crit?1.9:1.2,e.crit?.2:.1,rnd(TAU),q,{l:.18})}burst(t.x,y,t.z,q,u.kind==='minion'?2:8,{v:6,s:.08,st:.16,l:.25})}if(u===ME||t===ME)CAMS.add(e.crit?.14:.06,t)}break;
    case'phit':if(visEv(e.t)){const d=PV[e.p.vis],c=d&&d.tr[0]||'#ffd0a0';{const y=gy(e.t.x,e.t.z)+1.1;if(e.p.c&&e.p.c.kind==='minion')glow(e.t.x,y,e.t.z,c,.4,.12,1.2);else flare(e.t.x,y,e.t.z,e.p.basic?.9:1.9,c,{l:e.p.basic?.16:.24})}burst(e.t.x,1.1,e.t.z,c,e.p.basic?5:14,{v:e.p.basic?4:7,s:.1,st:.12,l:.3})}break;
    case'proj':{const p=e.p;if(p.vis)projMesh(p);if(p.vis==='bullet'&&visEv(p.c))FX.muzzle({u:p.c,dir:p.c.face})}break;
    case'zone':zoneStart(e.z,MYT);break;
    case'cast':if(u.kind==='champ'&&visEv(u)){const k=CASTA[u.ch][e.s];playAct(u,k,Math.max(.5,e.ct*2+.15),clamp((e.ct||.08)/Math.max(.5,e.ct*2+.15),.12,.6));CAST.ready(u,e.s,e.ct||0)}break;
    case'mcast':playAct(u,'swing',1.1,.45);break;
    case'fx':if(e.u?visEv(e.u):e.x===undefined||seen(MYT,e.x,e.z)||e.r)if(inView(e.x??e.u?.x??CAM.x,e.z??e.u?.z??CAM.z,6))FX[e.n]&&FX[e.n](e);break;
    case'dmg':{const t=e.t;if(t.view){t.view.hit=e.dot?.25:1;if(!e.dot)FEEL.hit(t,e.c,e.v,e.crit)}if(e.c===ME&&!e.dot&&e.v>ME.st.ad*2.2&&t.kind==='champ'&&OPT.shake){const a=Math.atan2(t.x-ME.x,t.z-ME.z),k=clamp(e.v/t.mhp,.06,.35);CAM.kx+=Math.sin(a)*k*.9;CAM.kz+=Math.cos(a)*k*.9}if(isStruct(t)&&inView(t.x,t.z)&&e.c&&!e.c.base.rgd)burst(t.x,1.2,t.z,'#c8c0b0',4,{v:4,s:.09,i:1});if(visEv(t)&&(e.c===ME||t===ME)&&e.v>=1)dmgNum(t,e);if(t===ME&&ME)HUDS.hurt=Math.min(1,HUDS.hurt+e.v/ME.mhp*3)}break;
    case'heal':if(visEv(u)&&(u===ME||u.kind==='champ')&&e.v>8)num(u.x,1.9,u.z,'+'+Math.round(e.v),'#7dff9a',.85);break;
    case'gold':if(u===ME&&e.v>=5){const t=ME.ord&&ME.ord.t||ME;num(t.x+rnd(-.3,.3),1.6,t.z,'+'+Math.round(e.v),'#ffd24a',.8,1)}break;
    case'lv':if(visEv(u)&&u.kind==='champ')CAST.level(u,u===ME);break;
    case'die':if(u||e.t){const t=e.t;if(t.kind==='tower'||t.kind==='inhib'||t.kind==='nexus'){const n=t.kind==='nexus'?3:1;for(let i=0;i<n*3;i++)later(i*.17,()=>{const x=t.x+rnd(-1.5,1.5),z=t.z+rnd(-1.5,1.5);FX.explode({x,z,r:2.4,c:TC[t.team],big:1});smoke(x,rnd(.5,2.5),z,'#6a6258',6,1.5,{r:1,v:2.5});rubble(x,z,10,8,{s:1.6});dust(x,z,1.6,8,{v:6,s:1.5})});{const c=TC[t.team],q=n**.5;wall(t.x,t.z,4.5*q,c,{h:4,l:1});airRing(t.x,t.z,7*q,c,{l:.8});shaft(t.x,t.z,2*q,16,c,1.2);flare(t.x,2.5,t.z,8,c,{l:.6});warp(t.x,t.z,9,.9,.05);ground(t.x,t.z,3.4*q,'crater',c,6);flash(t.x,3,t.z,c,300,.9)}CAMS.add(.7,t)}else if(visEv(t)&&t.kind!=='ward'){if(t.kind==='champ'){burst(t.x,1,t.z,'#ff5a4a',22,{v:6,s:.16});smoke(t.x,.4,t.z,'#4a3a3a',5,.8)}else if(t.epic){FX.roar({x:t.x,z:t.z,r:6,c:ELC[t.el]||'#b06aff'})}}}break;
    case'spawn':if(u.view){u.view.x=u.x;u.view.z=u.z}break;
    case'inhibUp':FX.nova({x:u.x,z:u.z,r:3,c:TC[u.team]});break}
    SND.ev(e);HUDS.ev(e)}
  S.ev.length=0}
// ---- 화면 위 오버레이: 체력바 + 글자 ----
const ovS=new THREE.Scene,ovC=new THREE.OrthographicCamera(0,1,0,1,-1,1);
function inst(n,at,vs,fs,un){const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));g.setIndex([0,2,1,0,3,2]);const A={};for(const k of at){A[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k])}const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,vertexShader:vs,fragmentShader:fs,uniforms:un||{}}));m.frustumCulled=false;ovS.add(m);return{g,A,m,n:0,max:n,push(...v){if(this.n>=n)return;let i=0;for(const k of at){A[k].array.set(v[i++],this.n*4)}this.n++},flush(){g.instanceCount=this.n;for(const k of at)A[k].needsUpdate=true;this.n=0}}}
const BARS=inst(170,['a','b','c'],'attribute vec4 a,b,c;varying vec2 v,sz;varying vec4 B,C;void main(){v=position.xy;sz=a.zw;B=b;C=c;gl_Position=projectionMatrix*vec4(floor(a.xy)+position.xy*a.zw,0.,1.);}',`
 varying vec2 v,sz;varying vec4 B,C;
 void main(){vec2 p=v*sz;float ch=step(.5,C.x)*step(C.x,1.5);float lw=ch*sz.y;vec3 col=vec3(.03,.035,.05);float al=.92;
  vec3 base=C.y<.5?vec3(.16,.50,.95):C.y<1.5?vec3(.86,.17,.13):C.y<2.5?vec3(.25,.80,.28):C.y<3.5?vec3(.88,.55,.16):vec3(1.,.93,.62);if(C.y>3.5&&(p.x<1.||p.y<1.||p.x>sz.x-1.||p.y>sz.y-1.))col=vec3(1.,.78,.2);
  float bw=sz.x-lw-2.;vec2 q=vec2(p.x-lw-1.,p.y-1.);float hh=ch>.5?(sz.y-3.)*.70:sz.y-2.;
  if(p.x<lw){if(p.x<1.||p.y<1.||p.y>sz.y-1.||p.x>lw-1.)col=vec3(.35,.31,.2);else col=vec3(.05,.06,.1);}
  else if(q.x>=0.&&q.x<=bw&&q.y>=0.&&q.y<=sz.y-2.){float x=q.x/bw;if(q.y<hh){float tot=max(1.,B.x+B.z);float hp=B.x/tot,sh=(B.x+B.z)/tot;float g=1.22-.5*(q.y/hh);if(x<hp)col=base*g;else if(x<sh)col=vec3(.86,.89,.95)*g;else if(x<B.y)col=vec3(.95,.82,.65);else col=vec3(.07,.08,.1);
     if(ch>.5&&x<sh){float u=x*C.z*tot;float px=C.z*tot/bw;float m=mod(u,100.);if(m<px&&u>50.&&q.y<hh*.55)col*=.35;if(mod(u,1000.)<px*1.6&&u>500.)col*=.12;}}
   else if(ch>.5&&q.y>hh+1.)col=x<B.w?vec3(.22,.46,.95)*1.1:vec3(.05,.06,.09);}
  gl_FragColor=vec4(pow(col,vec3(.8)),al*C.w);}`);
const TA=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d',{willReadFrequently:false}),t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.flipY=false;return{c,g,t,ch:{},nm:{}}})();
const FONT='"Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
function buildText(names){const g=TA.g;g.clearRect(0,0,1024,640);g.textBaseline='middle';g.lineJoin='round';g.textAlign='left';g.font='900 46px '+FONT;let x=6;for(const ch of'0123456789+-!'){const w=g.measureText(ch).width;g.lineWidth=9;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(ch,x+5,34);g.fillStyle='#fff';g.fillText(ch,x+5,34);TA.ch[ch]=[x/1024,4/640,(w+10)/1024,60/640,w+10,w];x+=w+18}
  g.font='700 30px '+FONT;names.forEach((n,i)=>{const X=(i%2)*512+4,Y=72+(i/2|0)*46;const w=Math.min(500,g.measureText(n).width+14);g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(n,X+7,Y+22,486);g.fillStyle='#fff';g.fillText(n,X+7,Y+22,486);TA.nm[n]=[X/1024,Y/640,w/1024,44/640,w]});TA.t.needsUpdate=true}
const TXT=inst(420,['a','b','c'],'attribute vec4 a,b,c;varying vec2 u;varying vec4 C;void main(){u=b.xy+position.xy*b.zw;C=c;gl_Position=projectionMatrix*vec4(a.xy+position.xy*a.zw,0.,1.);}','uniform sampler2D t;varying vec2 u;varying vec4 C;void main(){vec4 k=texture2D(t,u);gl_FragColor=vec4(k.rgb*C.rgb,k.a*C.a);}',{t:{value:TA.t}});
const hexN={};const hx=h=>hexN[h]||(hexN[h]=[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]);
function drawStr(s,x,y,h,c,a){const k=h/46;let w=0;for(const q of s){const g=TA.ch[q];if(g)w+=g[5]*k}x-=w/2;for(const q of s){const g=TA.ch[q];if(!g)continue;TXT.push([x-5*k,y-30*k,g[4]*k,60*k],[g[0],g[1],g[2],g[3]],[c[0],c[1],c[2],a]);x+=g[5]*k}}
const NUMS=[];
function num(x,y,z,s,c,k=1,up=0){NUMS.push({x,y,z,s,c:hx(c),k,t:0,vx:up?0:rnd(-26,26),up});if(NUMS.length>70)NUMS.shift()}
function dmgNum(t,e){for(let i=NUMS.length-1;i>=0&&i>NUMS.length-12;i--){const n=NUMS[i];if(n.id===t.id&&!n.dot&&!e.dot&&!e.crit&&n.ty===e.ty&&n.t<.07){n.v+=e.v;n.s=''+Math.round(n.v);return}}if(e.dot){for(let i=NUMS.length-1;i>=0&&i>NUMS.length-12;i--){const n=NUMS[i];if(n.id===t.id&&n.dot&&n.t<.35){n.v+=e.v;n.s=''+Math.round(n.v);return}}}
  num(t.x,t.kind==='champ'?1.9:1.4,t.z,Math.round(e.v)+(e.crit?'!':''),t===ME?'#ff5a4a':e.crit?'#ffb42a':e.ty==='m'?'#8fb4ff':e.ty==='t'?'#ffffff':'#ffe2b8',(e.crit?1.35:1)*clamp(.72+e.v/900,.72,1.5)*(e.dot?.8:1));const n=NUMS[NUMS.length-1];n.id=t.id;n.dot=e.dot;n.v=e.v;n.ty=e.ty;{let k=0;for(const q of NUMS)if(q!==n&&q.id===t.id&&!q.up&&q.t<.5)k++;k%=6;n.ox=[0,30,-30,18,-18,0][k]+(t.kind==='champ'?24:0);n.oy=[0,-9,-13,-27,-29,-40][k];n.vx=n.ox*.5}}
function drawOverlay(dt){const W=innerWidth,H=innerHeight,ui=clamp(H/900,.75,1.4);ovC.right=W;ovC.bottom=H;ovC.top=0;ovC.left=0;ovC.updateProjectionMatrix();
  const bar=(u,x,y,z,w,h,ty,cc)=>{const[sx,sy]=toScreen(x,y,z);if(sx<-80||sx>W+80||sy<-30||sy>H+30)return null;const c=cc??(u===ME?2:u.team===2?3:u.team===MYT?0:1),v=u.view;const bx=sx-w/2,by=sy-h;BARS.push([bx,by,w,h],[sat(u.hp/u.mhp),v?v.hpD:0,shOf(u)/u.mhp,u.mmp?u.mp/u.mmp:0],[ty,c,u.mhp,1]);return[bx,by]};
  const ch=[];for(const v of VW){const u=v.u;if(!v.show||!u.alive||v.simple)continue;if(u.kind==='champ'){ch.push(v);continue}const ep=u.epic;const lh=OPT.last&&FEEL.lastHit(u);if(u.kind==='minion'&&u.hp>=u.mhp&&!CFG.allBars&&!lh)continue;const big=u.big||u.mk==='golem'||u.mk==='toad';bar(u,v.x,v.y+v.h+(ep?4.6:u.kind==='minion'?1.6:big?2.3:1.35),v.z,(ep?150:big?74:50)*ui,(ep?11:big?7:6)*ui,0,lh?4:undefined)}
  for(const k in World.structs){const s=World.structs[k].u;if(s.alive&&inView(s.x,s.z)&&(s.hp<s.mhp||hyp(s.x-(ME?ME.x:0),s.z-(ME?ME.z:0))<13))bar(s,s.x,s.kind==='tower'?5.3:s.kind==='inhib'?3.2:5.8,s.z,(s.kind==='nexus'?150:112)*ui,9*ui,0)}
  ch.sort((a,b)=>a.z-b.z);for(const v of ch){const u=v.u,w=112*ui,h=15*ui,p=bar(u,v.x,v.y+v.h+2.75,v.z,w,h,1);if(!p)continue;drawStr(''+u.lv,p[0]+h/2,p[1]+h/2,h*.82,[1,.92,.7],1);const n=TA.nm[u.name];if(n){const k=12.5*ui/30,nw=n[4]*k,nh=44*k;TXT.push([p[0]+w/2-nw/2,p[1]-nh*.86,nw,nh],[n[0],n[1],n[2],n[3]],u===ME?[1,.92,.6,1]:u.team===MYT?[.82,.92,1,1]:[1,.76,.72,1])}}
  for(let i=NUMS.length-1;i>=0;i--){const n=NUMS[i];n.t+=dt;if(n.t>.95){NUMS.splice(i,1);continue}const[sx,sy,sz]=toScreen(n.x,n.y,n.z);if(sz>1)continue;const u=n.t/.95,pop=n.t<.08?lerp(2,.92,n.t/.08):n.t<.16?lerp(.92,1,(n.t-.08)/.08):1;drawStr(n.s,sx+(n.vx*u+(n.ox||0))*ui,sy+(n.oy||0)*ui-(n.up?34*u:46*(1-Math.pow(1-u,2.2)))*ui,21*n.k*pop*ui,n.c,u>.65?1-(u-.65)/.35:1)}
  BARS.flush();TXT.flush();renderer.setRenderTarget(null);renderer.render(ovS,ovC)}
const CFG={allBars:false};
