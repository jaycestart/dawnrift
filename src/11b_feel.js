// ===== 손맛: 윤곽선 강조 · 클릭 표시 · 반동 · 발먼지 · 막타 계산 =====
const FEEL=(()=>{
  // 가리킨 대상 테두리: 같은 뼈대를 쓰는 한 겹 부풀린 그림자 껍질 (화면에서 늘 같은 두께)
  const mk=()=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color},w:{value:3},res:{value:new THREE.Vector2(1,1)}},vertexShader:`#include <common>
#include <skinning_pars_vertex>
uniform float w;uniform vec2 res;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vec3 n=normalMatrix*objectNormal;vec2 d=n.xy/max(length(n.xy),.001);gl_Position.xy+=d*w*2./res*gl_Position.w;gl_Position.z+=.0012*gl_Position.w;}`,fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
  const ms=mk(),mp=mk();let sk=null,pl=null,cur=null;
  const colOf=u=>u.team===MYT?'#59c8ff':u.team===2?'#ffb84a':'#ff4a38';
  function set(u){if(cur&&cur!==u||!u){if(sk)sk.visible=false;if(pl)pl.visible=false;cur=null}if(!u)return;
    const st=isStruct(u),src=st?World.structs[u.id]&&World.structs[u.id].m:u.view&&u.view.M&&u.view.M.mesh;if(!src)return;const par=src.parent;if(!par)return;
    if(st){if(!pl){pl=new THREE.Mesh(src.geometry,mp);pl.frustumCulled=false}pl.geometry=src.geometry;if(pl.parent!==par)par.add(pl);pl.position.copy(src.position);pl.rotation.copy(src.rotation);pl.visible=src.visible}
    else{if(!sk){sk=new THREE.SkinnedMesh(src.geometry,ms);sk.frustumCulled=false}sk.geometry=src.geometry;sk.skeleton=src.skeleton;sk.bindMatrix.copy(src.bindMatrix);sk.bindMatrixInverse.copy(src.bindMatrixInverse);if(sk.parent!==par)par.add(sk);sk.scale.copy(src.scale);sk.position.copy(src.position);sk.visible=true}
    cur=u;const m=st?mp:ms;m.uniforms.c.value.copy(col(colOf(u))).multiplyScalar(1.5);m.uniforms.res.value.set(PP.w,PP.h);m.uniforms.w.value=Math.max(1.6,PP.h/520)}
  // 내가 노리는 대상 아래의 조준 고리
  let aimD=null,aimU=null;
  function target(){const o=ME&&ME.alive&&ME.ord,t=o&&(o.k==='atk')&&o.t&&o.t.alive&&!S.over?o.t:null;if(t===aimU&&(!t||aimD&&aimD.visible))return;if(aimD){killDecal(aimD);aimD=null}aimU=t;if(t)aimD=decal(t.x,t.z,(t.r||.5)+.5,15,'#ff5a3a',1e6,{follow:t,a:.75,fi:.1})}
  return{
    tick(dt){set(HOV&&HOV.alive&&HOV!==ME&&HOV.kind!=='ward'&&HOV.kind!=='trap'?HOV:null);target()},
    off(){set(null);if(aimD){killDecal(aimD);aimD=null}aimU=null},
    move(x,z){decal(x,z,.95,10,'#4dff9a',.46,{norm:1,q:0,fi:.01,fo:.2});glow(x,.15,z,'#7dffb0',.55,.16,1)},
    attack(t){decal(t.x,t.z,(t.r||.5)+1.1,10,'#ff4a2a',.42,{norm:1,q:1,fi:.01,fo:.2,follow:t.view?t:undefined})},
    amove(x,z){decal(x,z,1.05,10,'#ff8a3a',.5,{norm:1,q:1,fi:.01,fo:.2});decal(x,z,.5,0,'#ff8a4a',.35)},
    // 맞은 쪽으로 밀렸다 돌아오는 반동
    hit(t,c,v,crit){const w=t.view;if(!w||!w.M||t.epic)return;const a=c&&c!==t?Math.atan2(t.x-c.x,t.z-c.z):0,p=clamp(.35+v/t.mhp*3,.35,1)*(crit?1.35:1)*(t.kind==='minion'?1.2:t.kind==='champ'?.8:.6);w.kx=(w.kx||0)*.4+Math.sin(a)*p;w.kz=(w.kz||0)*.4+Math.cos(a)*p},
    // 내 기본 공격 한 번에 쓰러질 미니언
    lastHit(u){if(!ME||!ME.alive||u.kind!=='minion'||u.team===MYT)return false;return u.hp<=ME.st.ad*100/(100+Math.max(0,u.st?u.st.ar:0))*.99}}})();
