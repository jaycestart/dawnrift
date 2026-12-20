// ===== 전투 엔진 2: 공격 · 시전 · 명령 · 이동 · 미니언 · 포탑 · 정글 · 경기 진행 =====
const atkRange=(u,t)=>u.st.range+u.r+t.r;
function fireAttack(u,t){
  u.lastAct=S.t;if(u.kind==='champ')unbuff(u,'stealth');const s=u.st,crit=u.kind==='champ'&&!isStruct(t)&&rng()<s.crit,v=s.ad*(crit?s.critd:1);
  if(u.kind==='tower'||u.base.rgd)proj(u,{x:u.x+Math.sin(u.face)*.5,z:u.z+Math.cos(u.face)*.5,y:u.kind==='tower'?4.2:(u.hy||1.1),homing:t,sp:u.base.psp||16,vis:u.base.pv||'bolt',basic:1,crit,hitF:tt=>onHit(u,tt,v,crit)});
  else{onHit(u,t,v,crit);ev({k:'melee',u,t,crit})}}
function onHit(u,t,v,crit){
  if(!t.alive)return;
  if(u.kind==='champ'){const C=CH[u.ch],i=u.it,str=isStruct(t);let ex=0,mx=0;
    if(i.spear&&hasB(u,'sblade')){unbuff(u,'sblade');ex+=u.st.bad*1.1+20;fx('spark',{x:t.x,z:t.z,c:'#ffe9a0'})}
    if(i.king&&!str)ex+=Math.min(t.hp*.06,t.kind==='champ'?999:60);
    if(i.twin&&!str){u.twinN=(u.twinN||0)+1;if(u.twinN>=5){u.twinN=0;let p=t;const done=[t];for(let k=0;k<4;k++){dmg(u,p,60+u.lv*5.6,'m',{dot:1});const n=enemies(u,p.x,p.z,4.5,x=>!done.includes(x))[0];if(!n)break;fx('arc',{x:p.x,z:p.z,X:n.x,Z:n.z,c:'#8fe3ff'});done.push(n);p=n}}}
    if(!str&&hasB(u,'bred')){slow(u,t,u.base.rgd?.1:.18,1.5,'redsl');buff(t,{id:'redburn',dur:3,src:u,bad:1,ev:1,tick:(q,b)=>dmg(b.src,q,6+b.src.lv*2,'t',{dot:1})})}
    if(t.it&&t.it.thorn)dmg(t,u,18+t.st.ar*.08,'m',{dot:1});
    const add=q=>{if(q){if(q.add)ex+=q.add;if(q.mag)mx+=q.mag}};
    if(C.hit)add(C.hit(u,t,v,crit));for(const b of[...u.buffs])if(b.onhit)add(b.onhit(u,t,b,v));
    if(str){v=Math.max(v,u.st.bad+u.st.ap*.6);mx=0}
    dmg(u,t,v+ex,'p',{basic:1,crit});if(mx>0&&t.alive)dmg(u,t,mx,'m',{dot:1})}
  else if(u.kind==='tower'){
    if(t.kind==='champ'){u.ramp=u.rampT===t.id?Math.min(4,(u.ramp||0)+1):0;u.rampT=t.id;dmg(u,t,v*(1+u.ramp*.4),'p',{basic:1})}
    else{u.ramp=0;const pc={caster:.68,melee:.45,cannon:.16,super:.06}[t.mk];if(pc){t.hp-=t.mhp*pc;t.lastHit=S.t;ev({k:'dmg',t,c:u,v:t.mhp*pc,ty:'p',basic:1});if(t.hp<=0)kill(t,u)}else dmg(u,t,v,'p',{basic:1})}}
  else if(u.kind==='minion')dmg(u,t,isStruct(t)?v*(u.mk==='cannon'?1.5:.75):t.kind==='champ'?v*.75:v,'p',{basic:1});
  else dmg(u,t,v,u.mtype||'p',{basic:1})}
// ---- 스킬 ----
const abOf=(u,s)=>CH[u.ch].ab[s];
const lvA=(a,l)=>a[Math.min(l,a.length)-1];
const costOf=(u,s)=>{const a=abOf(u,s);return a.co&&u.al[s]?lvA(a.co,u.al[s]):0};
const valsOf=(u,s,l)=>{const a=abOf(u,s),o={};for(const k in a.v)o[k]=a.v[k](l,u);return o};
function canCast(u,s){if(!u.al[s]||!u.alive||u.cast||u.stasis>0||u.channel||cc(u,'stun','air','silence')||u.dash&&u.dash.forced)return false;const a=abOf(u,s);if(a.mob&&cc(u,'root'))return false;
  if(u.stage[s]>0)return S.t>u.stT[s];return u.cd[s]<=0&&u.mp>=costOf(u,s)}
function aimOf(u,a,A){let dx=A.x-u.x,dz=A.z-u.z,d=hyp(dx,dz);if(d<.01){dx=Math.sin(u.face);dz=Math.cos(u.face);d=.01}else{dx/=d;dz/=d}const q=Math.min(d,a.rg||0);return{dx,dz,d:q,x:u.x+dx*q,z:u.z+dz*q,t:A.t||null,dir:Math.atan2(dx,dz)}}
function cast(u,s,A){ // 성공하면 true
  const a=abOf(u,s);if(!canCast(u,s))return false;A={...A};
  if(a.ty==='unit'){if(!targetable(u,A.t)||a.champ&&A.t.kind!=='champ'||isStruct(A.t)||A.t.kind==='ward')return false;if(dist(u,A.t)>a.rg+u.r+A.t.r){u.ord={k:'cast',s,t:A.t};return false}A.x=A.t.x;A.z=A.t.z}
  if(a.ty==='ally'){if(!A.t||A.t.team!==u.team||!A.t.alive||A.t.kind!=='champ')A.t=u;if(dist(u,A.t)>a.rg+1){if(A.hard){u.ord={k:'cast',s,t:A.t};return false}A.t=u}A.x=A.t.x;A.z=A.t.z}
  const aim=aimOf(u,a,A),l=u.al[s];
  if(!(u.stage[s]>0)){u.mp-=costOf(u,s);if(a.stages){u.stage[s]=a.stages-1;u.stEnd[s]=S.t+(a.win||4)}else u.cd[s]=u.cdm[s]=cdOf(u,lvA(a.cd,l))}
  else if(--u.stage[s]===0)u.cd[s]=u.cdm[s]=cdOf(u,lvA(a.cd,l));else u.stEnd[s]=S.t+(a.win||4);
  u.stT[s]=S.t+(a.gap||.35);aim.n=a.stages?a.stages-1-u.stage[s]:0;
  u.recall=0;u.tele=null;u.lastAct=S.t;if(!a.keep)unbuff(u,'stealth');if(a.ty!=='self'&&a.ty!=='ally')u.face=aim.dir;if(!a.weave)u.wind=null;
  if(u.it.spear)buff(u,{id:'sblade',dur:6,src:u,ic:'up'});
  ev({k:'cast',u,s,a:aim,ct:a.ct||0});
  const run=()=>{if(!u.alive)return;const v=valsOf(u,s,l);if(aim.t&&a.ty==='unit'){aim.x=aim.t.x;aim.z=aim.t.z;const d=hyp(aim.x-u.x,aim.z-u.z)||1;aim.dx=(aim.x-u.x)/d;aim.dz=(aim.z-u.z)/d}a.f(u,l,aim,v);ev({k:'fire',u,s,a:aim})};
  const P=CH[u.ch].onCast;P&&P(u,s);
  if(a.ct)u.cast={t:a.ct,dur:a.ct,s,fn:run,unst:a.unst};else run();return true}
const canLevel=(u,s)=>{const l=u.al[s];return u.sp>0&&(s===3?l<3&&u.lv>=[6,11,16][l]:l<5&&l+1<=Math.ceil(u.lv/2))};
function levelUp(u,s){if(!canLevel(u,s))return false;u.al[s]++;u.sp--;return true}
// ---- 소환사 주문 ----
function castSum(u,i,A){const k=u.sum[i],q=SUMS[k];if(!u.alive||u.scd[i]>0||stunned(u)||u.channel)return false;
  if(k==='flash'){if(u.dash&&u.dash.forced)return false;const a=aimOf(u,q,A);blink(u,a.x,a.z);u.ord=null}
  else if(k==='ignite'||k==='exhaust'){const t=A.t;if(!targetable(u,t)||t.kind!=='champ'||dist(u,t)>q.rg+1)return false;
    if(k==='ignite'){const v=(60+u.lv*20)/5;buff(t,{id:'ignite',dur:5.05,src:u,bad:1,ev:1,ic:'ignite',tick:(x,b)=>dmg(b.src,x,v,'t',{dot:1})})}else{slow(u,t,.4,3,'exh');buff(t,{id:'exhd',m:{dd:.35},dur:3,src:u,bad:1})}fx(k,{u:t})}
  else if(k==='heal'){const v=70+u.lv*14,m=allies(u,u.x,u.z,8).filter(x=>x!==u).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];for(const t of[u,m])if(t){heal(u,t,v);buff(t,{id:'healms',m:{ms:.3},dur:1.2,src:u});fx('heal',{u:t})}}
  else if(k==='ghost'){buff(u,{id:'ghost',m:{ms:.35},dur:8,src:u,ic:'up'});fx('ghost',{u})}
  else if(k==='smite'){const t=A.t;if(!t||!t.alive||(t.kind!=='monster'&&t.kind!=='minion')||t.team===u.team||dist(u,t)>q.rg+t.r||!visTo(t,u.team))return false;fx('smite',{u:t});dmg(u,t,600+u.lv*34,'t',{dot:1});heal(u,u,60+u.mhp*.08)}
  else if(k==='tele'){let b=null,bd=1e9;for(const t of S.units)if(t.alive&&t.team===u.team&&(t.kind==='tower'||t.kind==='minion')){const d=hyp(t.x-A.x,t.z-A.z);if(d<bd){bd=d;b=t}}if(!b)return false;u.tele={t:3.5,tg:b};u.path=null;u.ord=null;u.recall=0;fx('tele',{u,t:b})}
  u.scd[i]=u.scdm[i]=q.cd;u.lastAct=S.t;if(k!=='tele')u.recall=0;ev({k:'sum',u,s:k});return true}
// ---- 아이템 ----
function reItems(u){const i=ZST();u.it={};for(const x of u.items)if(x){u.it[x.id]=1;const s=ITEMS[x.id].s;for(const k in s)i[k]+=s[k]}u.ist=i;calc(u)}
function priceOf(u,id,own){own=own||u.items.filter(Boolean).map(x=>x.id);const I=ITEMS[id];let c=I.c;if(I.f)for(const f of I.f){const k=own.indexOf(f);if(k>=0){own.splice(k,1);c-=ITEMS[f].c}else c-=ITEMS[f].c-priceOf(u,f,own)}return c}
function consume(u,id){const I=ITEMS[id];if(I.f)for(const f of I.f){const k=u.items.findIndex(x=>x&&x.id===f);if(k>=0)u.items[k]=null;else consume(u,f)}}
const inShop=u=>!u.alive||dist(u,FOUNT[u.team])<9;
function buy(u,id){const I=ITEMS[id];if(!inShop(u))return'상점은 기지 안에서만 이용할 수 있어요';const p=priceOf(u,id);if(u.gold<p)return'골드가 부족해요';const has=f=>u.items.some(x=>x&&f(x.id));
  if(I.use==='potion'){const h=u.items.find(x=>x&&x.id===id);if(h){if(h.q>=I.stack)return'더 들 수 없어요';h.q++;u.gold-=p;return null}}
  else if(I.t==='start'&&has(x=>ITEMS[x].t==='start'&&x!=='potion'))return'시작 아이템은 하나만 살 수 있어요';
  if(I.t==='boots'&&has(x=>ITEMS[x].t==='boots'&&!(I.f||[]).includes(x)))return'신발은 하나만 신을 수 있어요';
  if(!['comp','start','boots'].includes(I.t)&&u.it[id])return'이미 가지고 있어요';
  const bk=u.items.slice();consume(u,id);const k=u.items.findIndex(x=>!x);if(k<0){u.items=bk;return'아이템 칸이 가득 찼어요'}
  u.items[k]={id,q:1,cd:0};u.gold-=p;(u.undo=u.undo||[]).push({items:bk,g:p});reItems(u);ev({k:'buy',u,id});return null}
function sell(u,k){const x=u.items[k];if(!x||!inShop(u))return false;u.gold+=Math.floor(ITEMS[x.id].c*.6)*(x.q||1);u.items[k]=null;u.undo=[];reItems(u);return true}
function undoBuy(u){if(!inShop(u))return false;const a=u.undo&&u.undo.pop();if(!a)return false;u.items=a.items;u.gold+=a.g;reItems(u);return true}
function useItem(u,k){const x=u.items[k];if(!x||!u.alive)return false;const I=ITEMS[x.id];
  if(I.use==='potion'){if(hasB(u,'potion')||u.hp>=u.mhp)return false;if(--x.q<=0)u.items[k]=null;buff(u,{id:'potion',m:{hpr:130/12},dur:12,src:u,ic:'potion'});ev({k:'potion',u});return true}
  if(I.use==='stasis'&&!(x.cd>0)&&!stunned(u)){x.cd=I.cd;u.stasis=2.5;u.path=u.ord=u.cast=u.dash=u.wind=null;fx('stasis',{u});return true}return false}
function ward(u,x,z){if(u.wards<1||!u.alive)return false;const d=hyp(x-u.x,z-u.z);if(d>6){x=u.x+(x-u.x)/d*6;z=u.z+(z-u.z)/d*6}const e=nearestOpen(x,z);u.wards--;u.stat.wards++;const mine=S.units.filter(w=>w.kind==='ward'&&w.alive&&w.own===u);if(mine.length>=3){mine[0].alive=false;mine[0].deadAt=S.t}
  const w=mkUnit({kind:'ward',team:u.team,x:e.x,z:e.z,r:.3,mhp:3,base:{ad:0,hp:3,rg:0},own:u,ttl:130});calc(w);w.hp=3;fx('ward',{x:e.x,z:e.z,team:u.team});return true}
// ---- 명령 ----
function cmdMove(u,x,z){if(!u.alive)return;const e=nearestOpen(x,z);u.ord={k:'move',x:e.x,z:e.z};u.rePath=1;u.recall=0;u.tele=null}
function cmdAttack(u,t){if(!u.alive||!t)return;if(u.ord&&u.ord.k==='atk'&&u.ord.t===t)return;u.ord={k:'atk',t};u.path=null;u.recall=0;u.tele=null}
function cmdAMove(u,x,z){const e=nearestOpen(x,z);u.ord={k:'amove',x:e.x,z:e.z};u.path=null;u.recall=0;u.tele=null}
function cmdStop(u){u.ord={k:'hold'};u.path=null;u.wind=null;u.recall=0}
function cmdRecall(u){if(!u.alive||stunned(u)||u.recall>0||u.channel||u.tele)return;u.ord=u.path=u.wind=null;u.recall=u.recM=hasB(u,'baron')?4:6.5;ev({k:'recall',u})}
// ---- 이동 ----
function stepMove(u,dt){
  const D=u.dash;
  if(D){const l=hyp(D.x-u.x,D.z-u.z),s=D.sp*dt;D.t-=dt;
    if(D.hitF)for(const t of enemies(u,u.x,u.z,D.w||.8))if(!D.hit.has(t)){D.hit.add(t);if(D.hitF(t)==='stop'){u.dash=null;const e=nearestOpen(u.x,u.z);u.x=e.x;u.z=e.z;D.end&&D.end(u);return}if(u.dash!==D)return}
    if(l<=s||D.t<=0){if(l<=s+.5){u.x=D.x;u.z=D.z}if(blocked(u.x,u.z)){const e=nearestOpen(u.x,u.z);u.x=e.x;u.z=e.z}u.dash=null;D.end&&D.end(u)}else{u.x+=(D.x-u.x)/l*s;u.z+=(D.z-u.z)/l*s}u.mv=false;return}
  if(!u.path||!u.path.length||u.stasis>0||cc(u,'stun','air','root')||u.channel&&!u.channel.walk||u.cast&&!abOf(u,u.cast.s).walk){u.mv=false;return}
  let s=u.st.ms*dt;u.mv=true;
  while(s>0&&u.path.length){const p=u.path[0],dx=p.x-u.x,dz=p.z-u.z,l=hyp(dx,dz);if(l<=s+.02){if(!blocked(p.x,p.z)){u.x=p.x;u.z=p.z}u.path.shift();s-=l;continue}
    const nx=u.x+dx/l*s,nz=u.z+dz/l*s;u.wf=Math.atan2(dx,dz);
    if(!blocked(nx,nz)||blocked(u.x,u.z)){u.x=nx;u.z=nz;u.stuck=0}else if(Math.abs(dx)>.05&&!blocked(nx,u.z))u.x=nx;else if(Math.abs(dz)>.05&&!blocked(u.x,nz))u.z=nz;else if(++u.stuck>4){u.stuck=0;const g=u.path[u.path.length-1];u.path=findPath(u.x,u.z,g.x,g.z)}else u.stuck=u.stuck||1;break}
  if(!u.path.length){u.path=null;u.mv=false}
  if(!u.wind&&!u.cast)u.face+=angDiff(u.face,u.wf??u.face)*Math.min(1,dt*18)}
function goTo(u,x,z,force){const g=u.goal;if(!force&&u.path&&u.path.length&&g&&hyp(g.x-x,g.z-z)<.5)return;u.goal={x,z};u.path=findPath(u.x,u.z,x,z)}
function acquire(u,r){let b=null,bs=1e9;for(const t of S.units){if(!t.alive||t.team===u.team||t.team===2&&!t.awake||t.kind==='ward'||!targetable(u,t))continue;const d=dist(u,t)-t.r-u.r;if(d>r||isStruct(t)&&!structOpen(t))continue;const s=d+(t.kind==='champ'?-2:isStruct(t)?1.5:0)+t.hp/t.mhp;if(s<bs){bs=s;b=t}}return b}
function doAttack(u,t,dt){ // 사거리 안이면 때리고, 아니면 다가간다
  const d=dist(u,t),a=Math.atan2(t.x-u.x,t.z-u.z);
  if(d<=atkRange(u,t)){u.path=null;if(u.atkCd<=0&&!u.wind&&!u.cast&&!u.channel&&!cc(u,'stun','air')&&!u.dash){const pr=1/u.st.as,w=pr*(u.base.wu||.24);u.wind={t:w,dur:w,tg:t};u.atkCd=pr;u.face=a;u.atkN=(u.atkN||0)+1;u.recall=0;ev({k:'atk',u,t,dur:pr,n:u.atkN})}else if(!u.wind&&!u.cast)u.face+=angDiff(u.face,a)*Math.min(1,dt*12);return true}
  if(!u.wind&&(!u.path||S.t>(u.cpT||0))){u.cpT=S.t+.22;u.goal={x:t.x,z:t.z};u.path=d<9&&losWide(u.x,u.z,t.x,t.z)?[{x:t.x,z:t.z}]:findPath(u.x,u.z,t.x,t.z)}return false}
function respawn(u){const F=FOUNT[u.team];u.alive=true;u.x=u.px=F.x+rnd(-2,2);u.z=u.pz=F.z+rnd(-2,2);calc(u);u.hp=u.mhp;u.mp=u.mmp||0;u.cast=u.wind=u.dash=u.channel=u.ord=u.path=null;u.h=0;u.vh=0;u.face=u.pf=u.team?-PI/4:PI*.75;u.stage=[0,0,0,0];u.stasis=0;u.undying=0;ev({k:'spawn',u})}
function tickChamp(u,dt){
  if(!u.alive){u.respawn-=dt;if(u.respawn<=0)respawn(u);return}
  calc(u);const F=FOUNT[u.team],s=u.st,df=dist(u,F);if(S.t-u.lastHit<1)unbuff(u,'home');if(u.stasis>0)u.stasis-=dt;if(u.undying>0)u.undying-=dt;
  if(df<8){buff(u,{id:'home',m:{ms:.55},dur:9,src:u});u.hp=Math.min(u.mhp,u.hp+u.mhp*.11*dt);if(u.mmp)u.mp=Math.min(u.mmp,u.mp+u.mmp*.14*dt)}else if(u.undo&&u.undo.length)u.undo=[];
  if(dist(u,FOUNT[1-u.team])<8.5&&S.tick%6===0){dmg(null,u,220,'t',{dot:1});fx('zap',{u});if(!u.alive)return}
  u.hp=Math.min(u.mhp,u.hp+(s.hpr+(u.it.heart&&S.t-u.lastHit>5?u.mhp*.02:0))*dt);if(u.mmp)u.mp=Math.min(u.mmp,u.mp+s.mpr*dt);
  for(let i=0;i<4;i++){if(u.cd[i]>0)u.cd[i]-=dt;if(u.stage[i]>0&&S.t>u.stEnd[i]){u.stage[i]=0;u.cd[i]=u.cdm[i]=cdOf(u,lvA(abOf(u,i).cd,u.al[i]))}}
  for(let i=0;i<2;i++)if(u.scd[i]>0)u.scd[i]-=dt;for(const x of u.items)if(x&&x.cd>0)x.cd-=dt;
  if(u.wards<2){u.wardT-=dt;if(u.wardT<=0){u.wards++;u.wardT=75}}
  if(S.t>20){u.gold+=2.5*dt;u.stat.gold+=2.5*dt}
  if(u.it.lamp){u.lampT=(u.lampT||0)+dt;if(u.lampT>10){u.lampT=0;gold(u,16)}}
  if(u.it.sun&&S.tick%15===0)aoe(u,u.x,u.z,3.2,t=>dmg(u,t,(14+u.lv*1.6+u.mhp*.004)*.5*(t.kind==='champ'?1:1.5),'m',{dot:1}));
  if(S.tick%8===0){if(u.it.ice)for(const t of enemies(u,u.x,u.z,6,t=>t.kind==='champ'))buff(t,{id:'iceh',m:{as:-.2},dur:.5,src:u,bad:1});
    if(u.it.horn)for(const t of allies(u,u.x,u.z,8))buff(t,{id:'horn',m:{adp:.08,app:.08,ms:.04},dur:.6,src:u})}
  const C=CH[u.ch];C.tick&&C.tick(u,dt);if(!u.alive)return;
  if(u.recall>0){u.recall-=dt;if(u.recall<=0){u.recall=0;fx('recallDone',{x:u.x,z:u.z});u.x=u.px=F.x+rnd(-2,2);u.z=u.pz=F.z+rnd(-2,2);u.path=u.ord=null;ev({k:'home',u})}}
  if(u.tele){u.tele.t-=dt;const tg=u.tele.tg;if(!tg.alive)u.tele=null;else if(u.tele.t<=0){u.tele=null;fx('recallDone',{x:u.x,z:u.z});const a=Math.atan2(F.x-tg.x,F.z-tg.z),e=nearestOpen(tg.x+Math.sin(a)*(tg.r+1),tg.z+Math.cos(a)*(tg.r+1));u.x=u.px=e.x;u.z=u.pz=e.z;fx('recallDone',{x:e.x,z:e.z})}}
  if(u.atkCd>0)u.atkCd-=dt;
  if(u.cast){u.cast.t-=dt;if(u.cast.t<=0){const c=u.cast;u.cast=null;c.fn();if(!u.alive)return}}
  if(u.channel){const c=u.channel;c.t-=dt;c.acc=(c.acc||0)+dt;while(c.acc>=c.ev&&u.channel===c){c.acc-=c.ev;c.tick(u,c)}if(c.t<=0&&u.channel===c)endChannel(u,false)}
  if(u.wind){const w=u.wind;w.t-=dt;if(!w.tg.alive||w.tg.stasis>0||!visTo(w.tg,u.team)){u.wind=null;u.atkCd=0}else if(w.t<=0){u.wind=null;if(dist(u,w.tg)<atkRange(u,w.tg)+2.2)fireAttack(u,w.tg)}}
  const o=u.ord;
  if(!stunned(u)&&!u.dash&&!u.tele&&!(u.recall>0)){
    if(o){
      if(o.k==='move'){if(u.rePath){if(u.wind){u.wind=null;u.atkCd=Math.min(u.atkCd,.05)}u.rePath=0;goTo(u,o.x,o.z,1)}if(!u.path)u.ord=null}
      else if(o.k==='atk'){if(!targetable(u,o.t)){u.ord=u.human&&!o.t.alive?{k:'guard'}:null;u.path=null}else doAttack(u,o.t,dt)}
      else if(o.k==='cast'){const t=o.t;if(!t.alive||t.team!==u.team&&!targetable(u,t)){u.ord=u.path=null}else if(dist(u,t)<=abOf(u,o.s).rg+u.r+t.r-.1){u.ord=u.path=null;cast(u,o.s,{x:t.x,z:t.z,t})}else if(S.t>(u.cpT||0)){u.cpT=S.t+.2;u.path=findPath(u.x,u.z,t.x,t.z)}}
      else if(o.k==='amove'){if(!o.t||!targetable(u,o.t)||S.t>(o.re||0)){o.re=S.t+.4;o.t=acquire(u,Math.max(u.st.range+2,5))}if(o.t)doAttack(u,o.t,dt);else{goTo(u,o.x,o.z);if(hyp(u.x-o.x,u.z-o.z)<.6)u.ord=u.path=null}}
      else if(o.k==='guard'){const t=acquire(u,u.st.range+.6);if(t)doAttack(u,t,dt)}}
    else if(u.human&&S.t-u.lastAct<4){const t=acquire(u,u.st.range);if(t&&t.kind==='champ')doAttack(u,t,dt)}}
  stepMove(u,dt)}
// ---- 미니언 ----
const MIN={melee:{ad:12,hp:470,rg:1.1,ms:3.35,as:.95},caster:{ad:23,hp:290,rg:5.4,ms:3.35,as:.67,rgd:1,psp:11,pv:'mbolt'},cannon:{ad:42,hp:880,rg:3.2,ms:3.35,as:1,ar:15,rgd:1,psp:11,pv:'mball',wu:.3},super:{ad:170,hp:1650,rg:1.6,ms:3.35,as:.85,ar:60}};
const MGRO={melee:[19,1.5],caster:[12,2.6],cannon:[46,2.6],super:[95,6]};
function spawnMinion(team,lane,mk,k){const b=MIN[mk],g=MGRO[mk],lv=Math.min(26,S.t/55),w=LANES[lane].map(p=>({x:p[0],z:p[1]}));if(team)w.reverse();const a=w[0],bar=S.team[team].baron>S.t,F=FOUNT[team],off=((k%3)-1);
  const u=mkUnit({kind:'minion',mk,team,lane,wp:w,wi:1,x:a.x+off*.8+(F.x-a.x)*.1,z:a.z+off*.8+(F.z-a.z)*.1,r:mk==='cannon'||mk==='super'?.65:.42,base:{...b,hp:(b.hp+lv*g[0])*(bar?1.35:1),ad:(b.ad+lv*g[1])*(bar?1.5:1)},off,bar,gv:{melee:25,caster:19,cannon:66,super:75}[mk]+lv*.5,xpv:{melee:64,caster:34,cannon:98,super:110}[mk],hy:.9,face:team?-PI/4:PI*.75});calc(u);u.hp=u.mhp}
function steer(u,x,z,dt){const dx=x-u.x,dz=z-u.z,l=hyp(dx,dz);if(l<.05)return;let sx=dx/l,sz=dz/l;
  for(const s of S.structs)if(s.alive){const ex=u.x-s.x,ez=u.z-s.z,d=hyp(ex,ez),r=s.r+u.r+.6;if(d<r&&d>.01){const sd=ez*sx-ex*sz>0?1:-1;sx+=ez/d*sd*1.4+ex/d*.5;sz+=-ex/d*sd*1.4+ez/d*.5}}
  const q=hyp(sx,sz)||1,s=u.st.ms*dt;let nx=u.x+sx/q*s,nz=u.z+sz/q*s;
  if(isWall(nx,nz)&&!isWall(u.x,u.z)){if(!isWall(nx,u.z))nz=u.z;else if(!isWall(u.x,nz))nx=u.x;else{const w=u.wp&&u.wp[Math.min(u.wi,u.wp.length-1)];if(w){nx=u.x+(w.x-u.x)*.02;nz=u.z+(w.z-u.z)*.02}}}
  u.x=nx;u.z=nz;u.mv=true;u.face+=angDiff(u.face,Math.atan2(sx,sz))*Math.min(1,dt*9)}
function tickMob(u,dt){ // 미니언·몬스터 공통: true 면 이번 틱 끝
  if(u.buffs.length||u.wasB){calc(u);u.wasB=u.buffs.length>0}u.mv=false;if(u.atkCd>0)u.atkCd-=dt;if(u.dash){stepMove(u,dt);return true}if(cc(u,'stun','air')){u.wind=null;return true}
  if(u.wind){const w=u.wind;w.t-=dt;if(!canHit(u,w.tg))u.wind=null;else if(w.t<=0){u.wind=null;fireAttack(u,w.tg)}return true}return false}
function mobSwing(u,t,dt){u.face+=angDiff(u.face,Math.atan2(t.x-u.x,t.z-u.z))*Math.min(1,dt*10);if(u.atkCd<=0){const p=1/u.st.as;u.atkCd=p;u.wind={t:p*.3,dur:p*.3,tg:t};ev({k:'atk',u,t,dur:p,n:1})}}
function tickMinion(u,dt){
  if(tickMob(u,dt))return;
  if(((S.tick+u.id)&7)===0||!u.tg||!u.tg.alive){if(!(u.tg&&u.tg.alive&&S.t<(u.tgT||0)&&dist(u,u.tg)<8)){let b=null,bs=1e9;for(const t of S.units){if(!t.alive||t.team===u.team||t.team===2||t.kind==='ward'||t.stasis>0)continue;const d=dist(u,t);if(d>6+t.r||t.kind==='champ'&&!t.vis[u.team]||isStruct(t)&&!structOpen(t))continue;const s=d+(t.kind==='champ'?5:isStruct(t)?1.5:0)-(t===u.tg?1:0);if(s<bs){bs=s;b=t}}u.tg=b}}
  const t=u.tg,rt=cc(u,'root');if(t&&canHit(u,t)){if(dist(u,t)<=atkRange(u,t))mobSwing(u,t,dt);else if(!rt)steer(u,t.x,t.z,dt);return}
  if(rt)return;const L=u.wp.length;if(u.wi<L&&hyp(u.wp[u.wi].x-u.x,u.wp[u.wi].z-u.z)<2.4)u.wi++;
  if(u.wi>=L){const n=S.structs.find(x=>x.kind==='nexus'&&x.team!==u.team);steer(u,n.x,n.z,dt);return}
  const p=u.wp[u.wi],q=u.wp[u.wi-1],l=hyp(p.x-q.x,p.z-q.z)||1;steer(u,p.x-(p.z-q.z)/l*u.off,p.z+(p.x-q.x)/l*u.off,dt)}
function separate(){const a=S.units.filter(u=>u.alive&&!u.dash&&(u.kind==='minion'||u.kind==='champ'||u.kind==='monster'&&!u.epic));
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x;if(dx>1.6||dx<-1.6)continue;const dz=q.z-p.z;if(dz>1.6||dz<-1.6)continue;const pc=p.kind==='champ',qc=q.kind==='champ',m=(p.r+q.r)*(pc&&qc?.9:pc||qc?.7:.95),d=hyp(dx,dz);if(d>=m)continue;
    const k=(m-d)*.3,ux=d>.01?dx/d:rnd(-1,1),uz=d>.01?dz/d:rnd(-1,1),wp=pc&&!qc?.15:1,wq=qc&&!pc?.15:1;const X=p.x-ux*k*wp,Z=p.z-uz*k*wp,X2=q.x+ux*k*wq,Z2=q.z+uz*k*wq;if(!blocked(X,Z)){p.x=X;p.z=Z}if(!blocked(X2,Z2)){q.x=X2;q.z=Z2}}}
// ---- 구조물 ----
function tickStruct(u,dt){
  if(u.kind!=='tower'){if(u.kind==='inhib'&&!u.alive){u.respawn-=dt;if(u.respawn<=0){u.alive=true;u.hp=u.mhp;rebuildBlk(S.structs);ev({k:'inhibUp',u})}}else if(u.alive&&S.t-u.lastHit>8)u.hp=Math.min(u.mhp,u.hp+15*dt);return}
  if(!u.alive)return;if(u.atkCd>0)u.atkCd-=dt;u.st.ad=u.base.ad+Math.min(200,S.t*.16);
  const ok=t=>t&&t.alive&&t.team!==u.team&&t.team!==2&&!(t.stasis>0)&&!isStruct(t)&&t.kind!=='ward'&&t.kind!=='trap'&&dist(u,t)<u.st.range+t.r&&!hasB(t,'stealth');
  if(ok(u.aggro))u.tg=u.aggro;u.aggro=null;
  if(!ok(u.tg)){let b=null,bs=1e9;for(const t of S.units)if(ok(t)){const s=dist(u,t)+(t.kind==='champ'?50:0);if(s<bs){bs=s;b=t}}u.tg=b;if(!b)u.ramp=0}
  if(u.tg&&u.atkCd<=0){u.atkCd=1.2;u.face=Math.atan2(u.tg.x-u.x,u.tg.z-u.z);fireAttack(u,u.tg);ev({k:'tshot',u,t:u.tg})}}
// ---- 정글 ----
const MON={
 blue:{resp:130,first:22,l:[{mk:'golem',el:'blue',ad:58,hp:1750,rg:1.6,r:1,as:.5,g:95,xp:150,bf:'blue'}]},
 red:{resp:130,first:22,l:[{mk:'golem',el:'red',ad:60,hp:1750,rg:1.6,r:1,as:.5,g:95,xp:150,bf:'red'}]},
 gromp:{resp:85,first:26,l:[{mk:'toad',ad:62,hp:1500,rg:2.6,r:.85,as:.5,g:80,xp:130,m:'m'}]},
 wolves:{resp:85,first:26,l:[{mk:'wolf',big:1,ad:34,hp:1150,rg:1.4,r:.7,as:.68,g:52,xp:85},{mk:'wolf',ad:13,hp:420,rg:1.3,r:.45,as:.68,g:14,xp:24},{mk:'wolf',ad:13,hp:420,rg:1.3,r:.45,as:.68,g:14,xp:24}]},
 raptors:{resp:85,first:26,l:[{mk:'bird',big:1,ad:20,hp:950,rg:3,r:.65,as:.68,g:40,xp:60},...Array(4).fill({mk:'bird',ad:8,hp:360,rg:2.4,r:.38,as:.7,g:10,xp:16})]},
 krugs:{resp:95,first:26,l:[{mk:'rock',big:1,ad:52,hp:1250,rg:1.5,r:.85,as:.6,g:66,xp:100},{mk:'rock',ad:22,hp:620,rg:1.4,r:.55,as:.6,g:26,xp:42}]}};
const MONN={golem:'파수석',toad:'늪두꺼비',wolf:'달그림자 늑대',bird:'칼부리',rock:'바위 쌍둥이',dragon:'용',baron:'심연의 군주'};
function spawnCamp(C){
  if(C.k==='dragon'||C.k==='baron'){const b=C.k==='baron',m=S.t/60,u=mkUnit({kind:'monster',mk:C.k,epic:true,el:b?'baron':S.nextEl,team:2,x:C.x,z:C.z,r:b?1.9:1.6,camp:C,hx:C.x,hz:C.z,face:C.face,csv:4,gv:b?200:100,xpv:b?500:250,mtype:'m',hy:2.2,
      base:b?{ad:230+m*6,hp:8200+m*130,rg:6.5,as:.5,ar:95,mr:60,ms:0,rgd:1,psp:12,pv:'acid'}:{ad:92+m*5,hp:3000+m*190,rg:4.8,as:.5,ar:25,mr:25,ms:0,rgd:1,psp:13,pv:'dfire'}});calc(u);u.hp=u.mhp;C.alive=[u];ev({k:'epicUp',u});return}
  const D=MON[C.k],lv=1+Math.min(15,S.t/75);C.alive=D.l.map((m,i)=>{const a=i?(i/(D.l.length-1)-.5)*TAU*.6+C.face:0,r=i?1.6:0,u=mkUnit({kind:'monster',mk:m.mk,big:m.big,el:m.el,buffk:m.bf,team:2,x:C.x+Math.sin(a)*r,z:C.z+Math.cos(a)*r,r:m.r,camp:C,face:C.face,gv:m.g*(1+lv*.02),xpv:m.xp*(1+lv*.07),csv:i?1:2,mtype:m.m||'p',hy:.8,
    base:{ad:m.ad*(1+lv*.075),hp:m.hp*(1+lv*.085),rg:m.rg,as:m.as,ar:20,mr:20,ms:3.6,rgd:m.rg>2?1:0,psp:12,pv:m.mk==='toad'?'spit':'feather'}});u.hx=u.x;u.hz=u.z;calc(u);u.hp=u.mhp;return u})}
function wake(t,c){for(const m of t.camp.alive){m.awake=true;if(c&&c.kind==='champ'&&(!m.tg||m===t&&rng()<.2))m.tg=c}}
const aoe2=(x,z,r,fn)=>{for(const u of S.champs)if(u.alive&&hyp(u.x-x,u.z-z)<r+u.r)fn(u)};
function tickMonster(u,dt){if(tickMob(u,dt))return;
  const C=u.camp,dh=hyp(u.x-u.hx,u.z-u.hz),lim=u.epic?10:7.5,rt=cc(u,'root');
  if(u.awake){const bad=t=>!t||!t.alive||hasB(t,'stealth')||t.stasis>0||hyp(t.x-C.x,t.z-C.z)>lim;if(bad(u.tg)){u.tg=null;let bs=1e9;for(const c of S.champs)if(!bad(c)){const d=dist(c,u);if(d<bs){bs=d;u.tg=c}}if(!u.tg)for(const m of C.alive){m.awake=false;m.tg=null}}}
  if(!u.awake){u.hp=Math.min(u.mhp,u.hp+u.mhp*.12*dt);if(dh>.3&&u.base.ms&&!rt){const s=Math.min(dh,u.base.ms*1.5*dt);u.x+=(u.hx-u.x)/dh*s;u.z+=(u.hz-u.z)/dh*s;u.mv=true;u.face=Math.atan2(u.hx-u.x,u.hz-u.z)}else u.face+=angDiff(u.face,C.face)*dt*3;return}
  const t=u.tg;
  if(u.epic){u.spT=(u.spT??5)-dt;if(u.spT<=0){if(u.mk==='baron'){u.spT=7;for(const x of S.champs)if(x.alive&&dist(x,u)<10)zone(u,{x:x.x,z:x.z,r:1.8,delay:1,vis:'acidz',bad:1,end:z=>aoe2(z.x,z.z,1.8,t=>{dmg(u,t,180+S.t*.1,'m');up(u,t,.8)})})}
    else{u.spT=6;zone(u,{x:t.x,z:t.z,r:2.4,delay:.8,vis:'dfirez',el:u.el,bad:1,end:z=>aoe2(z.x,z.z,2.4,t=>dmg(u,t,110+S.t*.12,'m'))})}ev({k:'mcast',u});if(!u.alive)return}}
  const d=dist(u,t);u.face+=angDiff(u.face,Math.atan2(t.x-u.x,t.z-u.z))*Math.min(1,dt*7);
  if(d<=atkRange(u,t)+(u.base.ms?0:3))mobSwing(u,t,dt);
  else if(u.base.ms&&!rt){const s=u.st.ms*dt,nx=u.x+(t.x-u.x)/d*s,nz=u.z+(t.z-u.z)/d*s;if(!blocked(nx,nz)){u.x=nx;u.z=nz}u.mv=true}}
// ---- 투사체 · 장판 · 버프 ----
function tickProjs(dt){for(let i=S.projs.length-1;i>=0;i--){const p=S.projs[i];p.t+=dt;p.ox=p.x;p.oz=p.z;let done=false;if(p.acc)p.sp=Math.max(p.minSp||3,p.sp+p.acc*dt);
  if(p.homing){const h=p.homing;if(!h.alive||h.stasis>0)done=true;else{const dx=h.x-p.x,dz=h.z-p.z,l=hyp(dx,dz),s=p.sp*dt;p.dx=dx/(l||1);p.dz=dz/(l||1);if(l<=s+h.r*.5){done=true;p.x=h.x;p.z=h.z;p.hitF&&p.hitF(h,p);ev({k:'phit',p,t:h})}else{p.x+=p.dx*s;p.z+=p.dz*s}}}
  else{const s=Math.min(p.sp*dt,p.left);p.left-=s;p.x+=p.dx*s;p.z+=p.dz*s;
    if(!p.ghost)for(const u of S.units){if(!u.alive||u.team===p.team||isStruct(u)||u.kind==='ward'||u.stasis>0||p.hit.has(u)||p.only&&u.kind!==p.only||segD(u.x,u.z,p.ox,p.oz,p.x,p.z)>p.w+u.r)continue;p.hit.add(u);p.hitF&&p.hitF(u,p);ev({k:'phit',p,t:u});if(!p.pierce){done=true;break}}
    if(done)p.endHit&&p.end&&p.end(p);else if(p.left<=0){done=true;p.end&&p.end(p)}else p.step&&p.step(p,dt)}
  if(done){p.dead=true;S.projs.splice(S.projs.indexOf(p),1)}}}
function tickZones(dt){for(const z of S.zones.slice()){z.t+=dt;if(z.follow){if(!z.follow.alive)z.stop=1;else{z.x=z.follow.x;z.z=z.follow.z}}
  if(!z.stop&&z.t>=z.delay){if(!z.on){z.on=true;z.start&&z.start(z);ev({k:'zon',z})}if(z.tick){z.acc+=dt;if(z.acc>=z.ev){z.acc=0;z.tick(z)}}if(z.t>=z.delay+z.dur){z.end&&z.end(z);z.stop=1}}
  if(z.stop){z.dead=true;ev({k:'zend',z});S.zones.splice(S.zones.indexOf(z),1)}}}
function tickBuffs(u,dt){for(const b of u.buffs.slice()){b.t-=dt;if(b.tick){b.acc+=dt;if(b.acc>=(b.ev||1)){b.acc-=b.ev||1;b.tick(u,b);if(!u.alive)return}}if(b.t<=0){const k=u.buffs.indexOf(b);if(k>=0){u.buffs.splice(k,1);b.end&&b.end(u,b)}}}
  if(u.vh!==0||u.h>0){u.h+=u.vh*dt;u.vh-=(u.ag||18)*dt;if(u.h<=0){u.h=0;u.vh=0}}}
// ---- 시야 ----
const SIGHT={champ:11.5,minion:8,tower:10.5,inhib:8,nexus:10,ward:8.5,trap:2};
function castTeam(t){const v=VIS[t],done=[];v.fill(0);
  for(const u of S.units){if(!u.alive||u.team!==t)continue;if(u.kind==='minion'){let sk=false;for(const d of done)if(Math.abs(d.x-u.x)<2.2&&Math.abs(d.z-u.z)<2.2){sk=true;break}if(sk)continue;done.push(u)}castVis(v,u.x,u.z,SIGHT[u.kind])}
  for(const z of S.zones)if(z.sight&&z.team===t)castVis(v,z.x,z.z,z.sight);
  for(const u of S.units){if(isStruct(u))continue;if(u.team===t){u.vis[t]=true;continue}let s=seen(t,u.x,u.z);if(s&&u.buffs.length&&hasB(u,'stealth'))s=S.champs.some(k=>k.alive&&k.team===t&&dist(k,u)<1.6);if(s&&(u.kind==='ward'||u.kind==='trap'))s=S.champs.some(k=>k.alive&&k.team===t&&dist(k,u)<4.5);u.vis[t]=s||u.buffs.length>0&&!!hasB(u,'reveal')}}
const tickVision=()=>{castTeam(0);castTeam(1)};
// ---- 경기 ----
function newMatch(cfg){UID=1;S={t:0,tick:0,units:[],byId:{},champs:[],projs:[],zones:[],ev:[],evOn:cfg.ev!==false,camps:[],structs:[],sq:[],over:null,wave:0,nextWave:18,diff:cfg.diff??1,nextEl:pick(Object.keys(DRN)),team:[0,1].map(()=>({kills:0,towers:0,dragons:0,baron:0,dr:{fire:0,earth:0,wind:0,sea:0}}))};
  for(const s of STRUCT0)for(let t=0;t<2;t++){const p=t?rot(s.p):{x:s.p[0],z:s.p[1]},b=s.k==='tower'?{ad:[0,115,130,145,140][s.tier],hp:[0,2900,2700,2700,2300][s.tier],rg:7.2,as:.83,ar:45,mr:45,psp:18,pv:'tbolt',rgd:1}:{ad:0,hp:s.k==='inhib'?2600:4200,rg:0,ar:20,mr:20},u=mkUnit({kind:s.k,tier:s.tier,lane:s.lane,team:t,...p,r:SR[s.k],base:b});calc(u);u.hp=u.mhp;S.structs.push(u)}
  rebuildBlk(S.structs);for(const c of CAMPS)S.camps.push({...c,alive:[],next:MON[c.k].first,resp:MON[c.k].resp,face:c.team?PI*.25:-PI*.75});
  S.camps.push({k:'dragon',team:2,x:PITS.dragon.p[0],z:PITS.dragon.p[1],r:PITS.dragon.r,alive:[],next:210,resp:210,face:PI*.75,name:'용'},{k:'baron',team:2,x:PITS.baron.p[0],z:PITS.baron.p[1],r:PITS.baron.r,alive:[],next:600,resp:270,face:-PI*.25,name:'심연의 군주'});
  cfg.picks.forEach((p,i)=>{const C=CH[p.ch],F=FOUNT[p.team],u=mkUnit({kind:'champ',ch:p.ch,name:p.name||C.n,team:p.team,role:p.role,human:!!p.human,bot:!p.human,x:F.x+Math.cos(i*1.256)*2,z:F.z+Math.sin(i*1.256)*2,r:C.base.r||.6,base:C.base,lv:1,xp:0,sp:1,al:[0,0,0,0],cd:[0,0,0,0],cdm:[1,1,1,1],stage:[0,0,0,0],stT:[0,0,0,0],stEnd:[0,0,0,0],sum:(p.sum||C.sum).slice(),scd:[0,0],scdm:[1,1],gold:550,items:Array(6).fill(null),it:{},ist:ZST(),wards:1,wardT:60,streak:0,stuck:0,hy:1.2,stat:{k:0,d:0,a:0,cs:0,gold:550,dmg:0,taken:0,heal:0,cc:0,wards:0},face:p.team?-PI/4:PI*.75,recall:0,stasis:0,mmp:0,mp:0,skill:p.skill??cfg.diff??1});
    reItems(u);u.hp=u.mhp;u.mp=u.mmp||0;S.champs.push(u);C.init&&C.init(u);initBot(u)});
  tickVision();return S}
function spawnWave(){S.wave++;for(let t=0;t<2;t++)for(const l of LN){const dn=S.structs.filter(s=>s.kind==='inhib'&&s.team!==t&&!s.alive),sl=dn.some(s=>s.lane===l),q=[];if(sl)q.push('super');if(sl&&dn.length===3)q.push('super');q.push('melee','melee','melee');if(S.wave%3===0||S.t>900&&S.wave%2===0)q.push('cannon');q.push('caster','caster','caster');q.forEach((m,i)=>S.sq.push({t:S.t+i*.55,team:t,l,m,i}))}}
function step(){
  const dt=DT;S.tick++;for(const u of S.units){u.px=u.x;u.pz=u.z;u.ph=u.h;u.pf=u.face}
  if(S.over){S.over.e=(S.over.e||0)+dt;for(const u of S.units)u.mv=false;return}S.t+=dt;
  if(S.t>=S.nextWave){S.nextWave+=25;spawnWave()}S.sq=S.sq.filter(q=>q.t>S.t||(spawnMinion(q.team,q.l,q.m,q.i),false));
  for(const C of S.camps)if(!C.alive.length&&S.t>=C.next)spawnCamp(C);
  if(S.tick%3===0)castTeam(S.tick/3&1);for(const u of S.champs)botThink(u,dt);
  for(const u of S.units){if(u.alive&&(u.buffs.length||u.h>0||u.vh))tickBuffs(u,dt);
    if(u.kind==='champ')tickChamp(u,dt);else if(isStruct(u))tickStruct(u,dt);else if(u.alive){if(u.kind==='minion')tickMinion(u,dt);else if(u.kind==='monster')tickMonster(u,dt);else if(u.ttl){u.ttl-=dt;if(u.ttl<=0){u.alive=false;u.deadAt=S.t}}}if(S.over)return}
  tickProjs(dt);tickZones(dt);separate();
  if(S.tick%30===0)S.units=S.units.filter(u=>{if(u.alive||u.kind==='champ'||isStruct(u)||S.t-u.deadAt<3)return true;delete S.byId[u.id];return false})}
