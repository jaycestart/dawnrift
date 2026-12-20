// ===== 노트북 조작: 마우스 없이 키보드(+터치패드)만으로 =====
// 방향키·IJKL 이동, Space·A 공격, 스킬은 자동 조준. 터치패드를 방금 움직였다면 커서 쪽을 우선한다.
const PAD={lu:-9,tg:null,cur:null,sw:null,nt:0,ld:'',pk:{x:0,z:0},
  on:()=>OPT.pad===1,
  touch(){this.lu=performance.now()/1000},
  cursor(){return performance.now()/1000-this.lu<1.5&&INP.over!==false},
  reset(){this.tg=this.cur=this.sw=null;this.ld='';this.lu=-9;this.pk.x=this.pk.z=0},
  // 누르고 있는 방향 (화면 위쪽이 -z)
  dir(){const K=INP.keys;let x=0,z=0;if(K.ArrowLeft||K.KeyJ)x--;if(K.ArrowRight||K.KeyL)x++;if(K.ArrowUp||K.KeyI)z--;if(K.ArrowDown||K.KeyK)z++;if(!x&&!z)return null;const l=hyp(x,z);return{x:x/l,z:z/l}},
  ok(u){return u&&u.alive&&u.team!==MYT&&visTo(u,MYT)&&!(u.stasis>0)&&u.kind!=='ward'&&u.kind!=='trap'&&(!isStruct(u)||structOpen(u))},
  // 손 닿는 적 가운데 가장 때릴 만한 하나: 고른 대상 → 챔피언 → 막타 미니언 → 가까운 순
  best(rg,k){const near=u=>dist(u,ME)-u.r-ME.r;const fit=u=>this.ok(u)&&near(u)<=rg&&(k==='champ'?u.kind==='champ':k==='mon'?u.kind==='monster'||u.kind==='minion':k==='foe'?!isStruct(u):true);if(fit(this.tg))return this.tg;let b=null,bs=1e9;
    for(const u of S.units){if(!fit(u))continue;let s=near(u);if(k==='mon')s-=u.kind==='monster'?u.mhp/900:0;else{if(u.kind==='champ')s-=4+(1-u.hp/u.mhp)*3;else if(isStruct(u))s+=2.5;else if(u.kind==='monster'&&!(u.hp<u.mhp))s+=1.5;else if(FEEL.lastHit(u))s-=3}if(u===this.cur)s-=.8;if(s<bs){bs=s;b=u}}return b},
  face(){const d=this.dir();return d||{x:Math.sin(ME.face),z:Math.cos(ME.face)}},
  // 움직이는 적은 조금 앞을 겨눈다
  lead(u,a){const v=ME,t=a&&a.ty!=='unit'?(a.ct||0)+dist(u,v)/(a.ty==='dir'?20:60):0,k=t*.65/DT;return{x:u.x+clamp((u.x-u.px)*k,-2.2,2.2),z:u.z+clamp((u.z-u.pz)*k,-2.2,2.2)}},
  // 스킬 조준: k 대상 종류, a 스킬, R 궁극기 여부
  aim(k,a,R){const me=ME,F=this.face();
    if(this.cursor()){const g=INP.g,t=k?pickFor(k,g):null,s=HOV&&HOV!==me&&HOV.team!==MYT?HOV:null;return{x:s?s.x:g.x,z:s?s.z:g.z,t,hard:HOV&&HOV.team===MYT}}
    if(k==='ally'){let b=me,bs=me.hp/me.mhp;for(const u of S.champs)if(u.team===MYT&&u.alive&&dist(u,me)<=(a.rg||8)+1){const s=u.hp/u.mhp;if(s<bs-.02){bs=s;b=u}}return{x:b.x,z:b.z,t:b,hard:b!==me}}
    const rg=Math.min(a&&a.rg||6,16)+(a&&a.ty==='point'?(a.r||0)*.5:0);
    if(a&&a.mob&&this.dir())return{x:me.x+F.x*rg,z:me.z+F.z*rg,t:k?this.best(rg+2,k):null};
    const t=this.best(k?rg+2:rg,k||(R?'champ':'foe'))||(R&&!k?this.best(rg,'foe'):null);
    if(t){const p=this.lead(t,a);return{x:p.x,z:p.z,t:k?t:null}}
    return{x:me.x+F.x*rg*.8,z:me.z+F.z*rg*.8,t:null}},
  // 주문: 점멸은 누르는 방향(없으면 바라보는 쪽)
  aimSum(q,k){const F=this.face();if(this.cursor()&&!this.dir())return INP.aim0(k);if(k){const t=this.best((q.rg||6)+.5,k);return{x:t?t.x:ME.x,z:t?t.z:ME.z,t}}if(q.ty==='ally'){const g=this.best(1e3,'champ');return{x:g?g.x:60,z:g?g.z:60,t:null}}return{x:ME.x+F.x*(q.rg||5),z:ME.z+F.z*(q.rg||5),t:null}},
  next(){const L=S.units.filter(u=>this.ok(u)&&dist(u,ME)<14).sort((a,b)=>(a.kind==='champ'?0:20)+dist(a,ME)-(b.kind==='champ'?0:20)-dist(b,ME));if(!L.length){HUDS.err('가까이에 보이는 적이 없어요');return}this.tg=L[(L.indexOf(this.tg||this.cur)+1)%L.length];this.lu=-9;FEEL.attack(this.tg);SND.P.ui()},
  hit(first){const t=this.best(ME.st.range+.05)||this.best(Math.max(ME.st.range+3.5,6.5));if(!t){if(first)HUDS.err('가까이에 적이 없어요');return null}if(first)FEEL.attack(t);this.sw={t,on:false};return t},
  go(d){const u=ME,key=d.x.toFixed(1)+d.z.toFixed(1);if(key===this.ld&&S.t<this.nt)return;this.ld=key;this.nt=S.t+.1;CAM.look=null;
    const c=Math.cos,s=Math.sin;for(const a of[0,.4,-.4,.8,-.8,1.25,-1.25]){const x=d.x*c(a)-d.z*s(a),z=d.x*s(a)+d.z*c(a);for(const L of a?[1.5,.8]:[2.6,1.5,.8]){const X=u.x+x*L,Z=u.z+z*L;if(!blocked(X,Z)&&losWalk(u.x,u.z,X,Z)){cmdMove(u,X,Z);return}}}u.face=Math.atan2(d.x,d.z)},
  tick(){const u=ME,K=INP.keys;if(!u.alive){this.sw=null;this.cur=null;return}
    if(this.tg&&(!this.ok(this.tg)||dist(this.tg,u)>18))this.tg=null;this.cur=this.sw&&this.ok(this.sw.t)?this.sw.t:this.best(Math.max(u.st.range+3.5,9));
    const pk=K.ShiftLeft||K.ShiftRight,d0=this.dir(),d=pk?null:d0,held=K.Space||K.KeyA;{const k=pk&&d0?CAM.d*.55:0;this.pk.x+=((d0?d0.x:0)*k-this.pk.x)*.12;this.pk.z+=((d0?d0.z:0)*k-this.pk.z)*.12}
    if(held&&!this.sw&&u.atkCd<=.06&&!u.wind)this.hit(false);
    const w=this.sw;if(w){if(!this.ok(w.t))this.sw=null;else{const inR=dist(w.t,u)<=atkRange(u,w.t)+.05;if(u.wind)w.on=true;
      if(w.on&&!u.wind)this.sw=null;                       // 한 대 쳤다: 다시 움직여도 된다
      else if(d&&!w.on&&(u.atkCd>.1||!inR)){const n=u.atkCd<=.1&&this.best(u.st.range+.05);if(n){w.t=n;cmdAttack(u,n);return}if(!held)this.sw=null}     // 다음 공격을 기다리는 동안은 걷는다
      else if(inR||w.on||!d){if(u.cast==null)cmdAttack(u,w.t);if(w.on||inR)return}
      else if(!held)this.sw=null}}
    if(d){if(!u.cast&&!u.dash&&!u.channel)this.go(d);this.mv=true}else if(this.mv){this.mv=false;this.ld='';if(u.ord&&u.ord.k==='move'){u.ord=u.path=null}if(held)this.hit(false)}}};
