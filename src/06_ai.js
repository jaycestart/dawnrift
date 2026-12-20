// ===== 봇: 파밍 · 교전 · 정글 · 운영 =====
const THK=[.36,.22,.14],DODGE=[.12,.42,.72],AIMERR=[1.5,.65,.2];
const LPATH={};for(const l of LN){const a=LANES[l].map(p=>({x:p[0],z:p[1]}));let s=0;a[0].s=0;for(let i=1;i<a.length;i++){s+=hyp(a[i].x-a[i-1].x,a[i].z-a[i-1].z);a[i].s=s}LPATH[l]={a,len:s}}
function laneS(l,x,z){const a=LPATH[l].a;let b=0,bd=1e9;for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i],dx=q.x-p.x,dz=q.z-p.z,t=sat(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)),d=hyp(x-p.x-dx*t,z-p.z-dz*t);if(d<bd){bd=d;b=p.s+(q.s-p.s)*t}}return[b,bd]}
function laneP(l,s){const a=LPATH[l].a;s=clamp(s,0,LPATH[l].len);for(let i=1;i<a.length;i++)if(s<=a[i].s){const t=(s-a[i-1].s)/(a[i].s-a[i-1].s);return{x:lerp(a[i-1].x,a[i].x,t),z:lerp(a[i-1].z,a[i].z,t)}}return a[a.length-1]}
// 편 기준 진행도: 자기 기지 0 → 상대 기지 len
const fwd=(team,l,x,z)=>{const[s,d]=laneS(l,x,z);return[team?LPATH[l].len-s:s,d]},fpos=(team,l,s)=>laneP(l,team?LPATH[l].len-s:s);
function initBot(u){u.ai={nt:rnd(.3),lane:{top:'top',jug:'mid',mid:'mid',adc:'bot',sup:'bot'}[u.role],shop:0,bi:0,fight:0,gank:null,camp:null,side:rnd(-1,1),dg:new Set}}
const pw=x=>(x.hp/x.mhp*.82+.18)*(10+x.lv*1.5+x.stat.gold/900);
const unitVis=(t,team)=>t.alive&&(t.team===team||t.vis[team]);
// ---- 성장 ----
function botLevel(u){const o=CH[u.ch].order;if(canLevel(u,3)){levelUp(u,3);return}for(const s of o)if(!u.al[s]&&levelUp(u,s))return;for(const s of o)if(levelUp(u,s))return;levelUp(u,3)}
function botShop(u){const C=CH[u.ch];if(!u.items.some(Boolean)&&S.t<30){for(const i of C.start)buy(u,i);return}
  for(let g=0;g<8;g++){const id=C.build.find(i=>!u.it[i]);if(!id)break;if(u.gold>=priceOf(u,id)){if(buy(u,id)){const k=u.items.findIndex(x=>x&&(ITEMS[x.id].t==='start'));if(k>=0){sell(u,k);continue}break}continue}
    const need=[];const own=u.items.filter(Boolean).map(x=>x.id);const walk=i=>{for(const f of ITEMS[i].f||[]){const k=own.indexOf(f);if(k>=0)own.splice(k,1);else{need.push(f);walk(f)}}};walk(id);
    const c=need.filter(f=>u.gold>=priceOf(u,f)).sort((a,b)=>ITEMS[b].c-ITEMS[a].c)[0];if(!c||buy(u,c)){if(c){const k=u.items.findIndex(x=>x&&ITEMS[x.id].t==='start');if(k>=0&&u.items.every(Boolean)){sell(u,k);continue}}break}}
  if(S.t<600&&u.gold>=50&&!u.it.potion&&u.items.some(x=>!x))buy(u,'potion')}
const nextCost=u=>{const id=CH[u.ch].build.find(i=>!u.it[i]);return id?priceOf(u,id):9e9};
// ---- 스킬 사용 ----
function predict(u,t,sp,dl){const d=dist(u,t);let T=(dl||0)+(sp?d/sp:0),vx=0,vz=0;if(t.path&&t.path.length&&t.mv&&!cc(t,'stun','air','root')){const p=t.path[0],l=hyp(p.x-t.x,p.z-t.z)||1;vx=(p.x-t.x)/l*t.st.ms;vz=(p.z-t.z)/l*t.st.ms}T=Math.min(T,1)*.8;const e=AIMERR[u.skill];return{x:t.x+vx*T+rnd(-e,e),z:t.z+vz*T+rnd(-e,e),t}}
function blockedByMob(u,p,w,rg){const d=hyp(p.x-u.x,p.z-u.z)||1,dx=(p.x-u.x)/d,dz=(p.z-u.z)/d;return S.units.some(m=>m.alive&&m.team!==u.team&&(m.kind==='minion'||m.kind==='monster')&&hyp(m.x-u.x,m.z-u.z)<d&&segD(m.x,m.z,u.x,u.z,u.x+dx*d,u.z+dz*d)<w+m.r)}
function estDmg(u,t){let s=u.st.ad*u.st.as*2.2;for(let i=0;i<4;i++)if(u.al[i]&&(u.cd[i]<=0||u.stage[i]>0)&&u.mp>=costOf(u,i)){const v=valsOf(u,i,u.al[i]);s+=(v.dmg||0)*(abOf(u,i).stages||1)*(abOf(u,i).ai.exec?1.25:1)}const r=(t.st.ar+t.st.mr)/2;return s*100/(100+r)}
function botCast(u,t,E,al,mode){ // mode: all(전력) poke(견제)
  if(u.cast||u.channel||cc(u,'silence','stun','air'))return false;const d=dist(u,t),mp=u.mmp?u.mp/u.mmp:1,low=t.hp/t.mhp;
  for(const s of[3,2,0,1]){if(!canCast(u,s))continue;const a=abOf(u,s),h=a.ai,v=valsOf(u,s,u.al[s]);if(mode==='poke'&&(h.ult||h.eng||h.t==='self'||h.t==='esc'||h.t==='stealth'||mp<.45))continue;
    if(h.ult){const kill=h.kill&&low<.5&&estDmg(u,t)*1.15>t.hp,n=h.t==='self'?E.filter(e=>dist(e,u)<h.r+.3).length:h.t==='aoe'?E.filter(e=>dist(e,t)<a.r+.6).length:E.filter(e=>dist(e,u)<a.rg).length;
      if(!(kill||n>=(h.min||9)||h.hpT&&low<h.hpT&&d<a.rg&&al.length>=E.length||h.min===2&&low<.55&&d<(h.r||a.rg)&&al.length>=E.length-1))continue;if(low<.12&&E.length<2&&!h.exec)continue}
    if(h.t==='dmg'){const rg=Math.min(h.long||99,a.rg)-(h.eng?.2:.5);if(d>rg+(h.close?.6:0))continue;if(h.eng&&h.cc&&mode!=='all')continue;const sp=h.eng?16:17,p=predict(u,t,h.close?0:sp,a.ct||0);if(h.block&&blockedByMob(u,p,a.w,a.rg))continue;if(h.eng&&!h.close&&d<1&&u.ch!=='bron')continue;if(cast(u,s,p))return true}
    else if(h.t==='aoe'){if(d>a.rg+(h.eng?1:.4))continue;if(h.trap&&mode!=='all'&&rng()<.9)continue;if(cast(u,s,predict(u,t,0,h.lead||.5)))return true}
    else if(h.t==='unit'){if(d>a.rg+2)continue;if(cast(u,s,{x:t.x,z:t.z,t}))return true}
    else if(h.t==='self'){if(d>h.r+(h.buff?0:-.2))continue;if(cast(u,s,{x:t.x,z:t.z}))return true}
    else if(h.t==='stealth'){if(d<7&&d>2&&low<.8&&cast(u,s,{x:t.x,z:t.z}))return true}
    else if(h.t==='peel'){if(d<h.r&&u.base.rgd&&cast(u,s,{x:t.x,z:t.z,t}))return true}
    else if(h.t==='esc'&&h.kite&&mode==='all'&&d<u.st.range+3&&d>u.st.range+.6&&al.length>=E.length&&low<.5){if(cast(u,s,{x:t.x,z:t.z}))return true}
    else if(h.t==='esc'&&!h.kite&&mode==='all'&&d<3&&u.hp/u.mhp<.6){const q=away(u,E,5);if(cast(u,s,q))return true}}
  return false}
function botSupport(u,al,E){for(let s=0;s<3;s++){const a=abOf(u,s),h=a.ai;if((h.t!=='heal'&&h.t!=='shield')||!canCast(u,s))continue;
    const c=al.filter(x=>dist(x,u)<a.rg&&x.alive).sort((p,q)=>p.hp/p.mhp-q.hp/q.mhp);for(const x of c){if(h.t==='heal'?x.hp/x.mhp<h.th:(S.t-x.lastHit<1.2&&x.hp/x.mhp<.9&&E.length)){if(cast(u,s,{x:x.x,z:x.z,t:x}))return true}}}return false}
function botSums(u,t,E,al,flee){for(let i=0;i<2;i++){if(u.scd[i]>0)continue;const k=u.sum[i],hp=u.hp/u.mhp;
    if(k==='ignite'&&t&&t.hp/t.mhp<.4&&dist(u,t)<6&&E.length)castSum(u,i,{t});
    else if(k==='exhaust'&&t&&dist(u,t)<6&&(hp<.6||al.some(a=>a.hp/a.mhp<.45)))castSum(u,i,{t});
    else if(k==='heal'&&E.length&&(hp<.3||al.some(a=>a.hp/a.mhp<.25&&dist(a,u)<7&&S.t-a.lastHit<1.5)))castSum(u,i,{x:u.x,z:u.z});
    else if(k==='ghost'&&(flee&&hp<.4))castSum(u,i,{x:u.x,z:u.z});
    else if(k==='flash'&&flee&&hp<.25&&hp>.02&&E.some(e=>dist(e,u)<e.st.range+2)&&S.t-u.lastHit<1.2){const p=away(u,E,5);if(castSum(u,i,p))return true}
    else if(k==='flash'&&!flee&&t&&u.skill>0&&hp>.45&&t.hp<estDmg(u,t)*.55&&t.hp/t.mhp<.25&&dist(u,t)>u.st.range+1.5&&dist(u,t)<u.st.range+5&&!nearTower(t,1-u.team)&&castSum(u,i,{x:t.x,z:t.z}))return true}
  if(u.it.sand&&u.hp/u.mhp<.25&&E.length&&S.t-u.lastHit<1){const k=u.items.findIndex(x=>x&&x.id==='sand');if(k>=0&&useItem(u,k))return true}
  if(u.hp/u.mhp<.6&&u.it.potion&&S.t-u.lastHit<8)useItem(u,u.items.findIndex(x=>x&&x.id==='potion'));return false}
// ---- 위치 ----
const nearTower=(p,team,pad=0)=>S.structs.find(s=>s.kind==='tower'&&s.team===team&&s.alive&&dist(s,p)<s.st.range+pad);
function away(u,E,d){const F=FOUNT[u.team];let x=0,z=0;for(const e of E){const l=dist(u,e)||1;x+=(u.x-e.x)/l/l;z+=(u.z-e.z)/l/l}const l=hyp(x,z)||1,f=dist(u,F)||1;x=x/l+(F.x-u.x)/f*.9;z=z/l+(F.z-u.z)/f*.9;const q=hyp(x,z)||1;return{x:u.x+x/q*d,z:u.z+z/q*d}}
function retreat(u){const F=FOUNT[u.team];if(!u.ord||u.ord.k!=='move'||hyp(u.ord.x-F.x,u.ord.z-F.z)>4)cmdMove(u,F.x,F.z)}
function moveTo(u,x,z,tol=1.2){if(hyp(u.x-x,u.z-z)<tol){if(u.ord&&u.ord.k!=='move'){u.ord=null;u.path=null}return true}const o=u.ord;if(o&&o.k==='move'&&hyp(o.x-x,o.z-z)<1.6&&u.path)return false;cmdMove(u,x,z);return false}
function dodge(u){const A=u.ai;if(u.cast||cc(u,'root','stun','air'))return false;
  for(const p of S.projs){if(p.team===u.team||p.homing||p.ghost||A.dg.has(p.id))continue;const rx=u.x-p.x,rz=u.z-p.z,al=rx*p.dx+rz*p.dz;if(al<0||al>p.sp*.75||al>p.left+1)continue;const sd=rx*-p.dz+rz*p.dx;if(Math.abs(sd)>p.w+u.r+.35)continue;A.dg.add(p.id);if(A.dg.size>60)A.dg.clear();if(!unitVis({alive:true,team:p.team,vis:[seen(0,p.x,p.z),seen(1,p.x,p.z)]},u.team)||rng()>DODGE[u.skill])continue;
    const s=sd>=0?1:-1,q=p.w+u.r+1;let X=u.x-p.dz*s*q,Z=u.z+p.dx*s*q;if(blocked(X,Z)){X=u.x+p.dz*s*q*1.5;Z=u.z-p.dx*s*q*1.5}cmdMove(u,X,Z);A.hold=S.t+.35;return true}
  for(const z of S.zones){if(z.team===u.team||!z.bad||z.on&&!z.dur||hyp(z.x-u.x,z.z-u.z)>z.r+u.r)continue;if(!z.on){if(A.dg.has(z.id))continue;A.dg.add(z.id);if(rng()>DODGE[u.skill]+.1)continue}const l=hyp(u.x-z.x,u.z-z.z)||1,k=z.r+u.r+.8;cmdMove(u,z.x+(u.x-z.x)/l*k,z.z+(u.z-z.z)/l*k);A.hold=S.t+.3;return true}return false}
// ---- 편 전체 계획 ----
const PLAN=[{},{}];
function teamPlan(team){const P=PLAN[team];if(S.t<(P.next||0)&&P.s===S)return P;const ob=P.s===S?P.obj:null;P.s=S;P.next=S.t+2.5;P.obj=null;P.def=null;
  const my=S.champs.filter(u=>u.team===team),en=S.champs.filter(u=>u.team!==team),ma=my.filter(u=>u.alive),ea=en.filter(u=>u.alive);
  const mp=ma.reduce((s,u)=>s+pw(u),0),ep=ea.reduce((s,u)=>s+pw(u),0),adv=mp/(ep||1);P.adv=adv;P.alive=ma.length;P.ealive=ea.length;
  // 막기
  for(const s of S.structs)if(s.alive&&s.team===team&&S.t-s.lastHit<3&&structOpen(s)){const n=ea.filter(e=>dist(e,s)<11&&e.vis[team]);if(n.length&&(!P.def||s.tier>P.def.s.tier||s.kind!=='tower'))P.def={s,n:n.length,x:s.x,z:s.z}}
  // 용 · 군주
  for(const k of['baron','dragon']){const C=S.camps.find(c=>c.k===k),up=C.alive.length>0;if(!up)continue;if(k==='baron'&&S.t<690)continue;const dm=ea.length,lvl=Math.max(...my.map(u=>u.lv));if(k==='dragon'&&lvl<6)continue;
    const go=k==='baron'?(dm<=2&&ma.length>=4||adv>1.6&&ma.length>=4):(adv>1.12&&ma.length>=3||dm<=3&&ma.length>=3);const cont=ob&&ob.k===k&&adv>.8&&ma.length>=3||C.alive[0].hp<C.alive[0].mhp*.5&&C.alive[0].tg&&C.alive[0].tg.team===team;if(go||cont){P.obj={k,x:C.x,z:C.z,m:C.alive[0]};break}}
  // 밀 길 고르기
  const score=l=>{const t=S.structs.filter(s=>s.team!==team&&s.lane===l&&s.alive&&(s.kind==='tower'&&s.tier<4||s.kind==='inhib'));let m=0;for(const u of S.units)if(u.kind==='minion'&&u.alive&&u.team===team&&u.lane===l)m=Math.max(m,fwd(team,l,u.x,u.z)[0]/LPATH[l].len);return(t.length?(4-t.length)*.35:.4)+m*1.2+(l==='mid'?.35:0)+(l===P.lane?.3:0)};
  P.lane=LN.slice().sort((a,b)=>score(b)-score(a))[0];P.side=LN.filter(l=>l!==P.lane).sort((a,b)=>score(b)-score(a));
  P.group=S.t>840||S.t>540&&S.structs.filter(s=>s.tier===1&&!s.alive).length>=3;P.end=ea.length<=2&&ma.length>=3&&S.t>600;return P}
// ---- 생각 ----
function botThink(u){
  if(!u.bot)return;const A=u.ai;if(u.sp>0)botLevel(u);
  if(!u.alive){if(S.t>A.shop){A.shop=S.t+2;botShop(u)}return}
  if(S.t>A.shop&&inShop(u)){A.shop=S.t+1.2;A.sht=S.t;botShop(u)}
  if(S.t<A.nt)return;A.nt=S.t+THK[u.skill]*rnd(.8,1.2);if(stunned(u)||u.channel||u.dash||u.cast)return;
  const E=S.champs.filter(e=>e.alive&&e.team!==u.team&&e.vis[u.team]&&!(e.stasis>0)&&dist(e,u)<14),al=S.champs.filter(a=>a.alive&&a.team===u.team&&dist(a,u)<11),hp=u.hp/u.mhp,F=FOUNT[u.team],P=teamPlan(u.team);
  if(u.recall>0||u.tele){if(!E.some(e=>dist(e,u)<9.5)&&S.t-u.lastHit>1)return;u.recall=0;if(u.tele)return}
  if(dodge(u))return;if(S.t<(A.hold||0))return;
  if(dist(u,F)<8&&(hp<.95||u.mmp&&u.mp<u.mmp*.9)){moveTo(u,F.x,F.z,3);return}
  if(S.t<9&&dist(u,F)<9&&S.t<rnd(3,9))return;
  const near=E.filter(e=>dist(e,u)<9.5),myT=nearTower(u,u.team,1),enT=nearTower(u,1-u.team,.6);
  let mine=al.reduce((s,a)=>s+pw(a)*(a===u?1:dist(a,u)<8?1:.6),0),thr=near.reduce((s,e)=>s+pw(e),0);if(myT)mine+=9;if(enT&&!u.undying)thr+=14-Math.min(8,u.lv*.5);const ratio=mine/(thr||.01);
  // 포탑이 나를 노리면 나간다
  if(enT&&enT.tg===u&&!(near.length&&near.some(e=>e.hp<estDmg(u,e)*.6)&&hp>.45)){botSums(u,near[0],near,al,hp<.3);const l=dist(u,enT)||1;cmdMove(u,enT.x+(u.x-enT.x)/l*10+(F.x-u.x)*.02,enT.z+(u.z-enT.z)/l*10+(F.z-u.z)*.02);A.hold=S.t+.5;return}
  if(u.base&&abOf(u,1).ai.t==='heal'||abOf(u,2).ai.t==='shield')if(botSupport(u,al,E))return;
  // 도망
  const fl=near.length&&(hp<(u.skill===0?.2:.3)&&!near.every(e=>e.hp/e.mhp<hp*.7)||ratio<.62);
  if(fl||hp<.2&&E.length){A.fight=0;A.gank=null;if(near.length){botSums(u,near[0],near,al,true);
      for(let s=0;s<4;s++){const a=abOf(u,s),h=a.ai;if(!canCast(u,s))continue;const c=near[0],d=dist(c,u);if(h.esc==='back'&&d<6){if(cast(u,s,{x:c.x,z:c.z}))return}else if(h.esc===1&&d<7){if(cast(u,s,away(u,near,6)))return}else if((h.peel||h.cc&&h.t==='self'&&!h.ult)&&d<(h.r||3.4)){if(cast(u,s,{x:c.x,z:c.z}))return}else if(h.self&&d<6&&!blockedByMob(u,c,.5,9)){if(cast(u,s,predict(u,c,15,.2)))return}else if(h.t==='stealth'&&hp<.45&&cast(u,s,{x:F.x,z:F.z}))return}}
    const p=away(u,near.length?near:E,7);if(near.some(e=>dist(e,u)<6))cmdMove(u,p.x,p.z);else retreat(u);A.hold=S.t+.18;return}
  // 교전
  let tg=null,bs=-1e9;for(const e of near){const d=dist(e,u),kill=e.hp<estDmg(u,e)*1.05;const s=(kill?4:0)+(1-e.hp/e.mhp)*3-d*.35+(CH[e.ch].cls==='탱커'?-1:1)+(S.t-(e.dmgBy[u.id]||-99)<3?1:0)-(nearTower(e,1-u.team)&&!kill?3:0);if(s>bs){bs=s;tg=e}}
  if(tg){const d=dist(u,tg),reach=u.st.range+u.r+tg.r,dive=nearTower(tg,1-u.team),kill=tg.hp<estDmg(u,tg)*(al.length>1?1.4:1);
    const hot=S.t-u.lastHit<2&&u.dmgBy[tg.id]&&S.t-u.dmgBy[tg.id]<2.5,help=al.some(a=>a!==u&&S.t-a.lastHit<1.5&&near.some(e=>a.dmgBy[e.id]&&S.t-a.dmgBy[e.id]<2));
    let all=ratio>1.18&&(d<reach+3.5||al.length>near.length)||kill&&ratio>.8||(hot||help)&&ratio>.85||A.gank===tg||S.t<A.fight&&ratio>.78;if(S.t<75&&!hot&&!help&&!kill)all=false;
    if(dive&&!(kill&&hp>.5&&u.lv>=5)&&!(S.units.filter(m=>m.kind==='minion'&&m.alive&&m.team===u.team&&dist(m,dive)<7).length>=2&&ratio>1.3))all=false;
    if(u.skill===0&&S.t<A.calm)all=false;
    if(all){if(S.t>A.fight&&u.skill===0)A.calm=S.t+rnd(5,9);A.fight=S.t+2.2;if(botSums(u,tg,near,al,false))return;if(botCast(u,tg,near,al,'all'))return;
      if(u.base.rgd){if(u.atkCd>.12&&!u.wind){const c=near.slice().sort((a,b)=>dist(a,u)-dist(b,u))[0],cd=dist(c,u),want=c.base.rgd?reach-.7:reach-.2;if(cd<want&&u.skill>0){const p=away(u,[c],Math.min(2,want-cd+.4));if(!blocked(p.x,p.z)){cmdMove(u,p.x,p.z);return}}if(cd<want)return}cmdAttack(u,tg);return}
      cmdAttack(u,tg);return}
    // 견제
    if(!dive&&ratio>.75&&u.role!=='jug'&&botCast(u,tg,near,al,'poke'))return;
    if(d<reach+.2&&ratio>.8&&!dive&&u.base.rgd&&u.atkCd<=0&&rng()<[.15,.4,.6][u.skill]){cmdAttack(u,tg);A.hold=S.t+.25;return}
    if(d<(tg.base.rgd?3.5:4.2)&&ratio<1.05&&!(u.ord&&u.ord.k==='atk'&&u.ord.t.kind!=='champ'&&u.wind)){const p=away(u,[tg],3);cmdMove(u,p.x,p.z);return}}
  // 신호에 답하기
  const pg=S.ping;if(pg&&pg.team===u.team&&S.t-pg.t<9&&pg.k==='go'&&hyp(pg.x-u.x,pg.z-u.z)<48&&hp>.45){if(!moveTo(u,pg.x,pg.z,4))return}
  // 귀환
  const safe=!E.some(e=>dist(e,u)<12)&&S.t-u.lastHit>2.5&&!S.units.some(m=>m.alive&&m.team!==u.team&&m.team!==2&&m.kind!=='ward'&&dist(m,u)<8);
  const nc=nextCost(u),rich=nc<9e8&&S.t-(A.sht||0)>110&&u.gold>=Math.min(nc,S.t<360?1500:2900);
  if((hp<.34||u.mmp&&u.mp<u.mmp*.12&&hp<.7||rich&&!P.end&&!P.obj&&!P.def&&rng()<.12||A.back)&&!(P.end&&hp>.4)){A.back=hp<.9||rich;if(dist(u,F)<8){A.back=false}else{if(safe){cmdRecall(u);return}const T=S.structs.filter(s=>s.kind==='tower'&&s.team===u.team&&s.alive).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(T&&dist(T,u)>3&&dist(T,u)<20&&!near.length&&dist(T,F)<dist(u,F)+6)moveTo(u,T.x+(F.x-T.x)*.06,T.z+(F.z-T.z)*.06,1.5);else retreat(u);return}}
  // 계획
  if(P.def&&hyp(P.def.x-u.x,P.def.z-u.z)<(S.t>600?70:34)&&(P.def.n>=2||u.role==='jug'||hyp(P.def.x-u.x,P.def.z-u.z)<22)){const s=P.def.s;if(S.t>240){const i=u.sum.indexOf('tele');if(i>=0&&dist(s,u)>45&&s.alive&&castSum(u,i,{x:s.x,z:s.z}))return}const q={x:s.x+(F.x-s.x)*.1,z:s.z+(F.z-s.z)*.1};if(dist(u,s)>6){moveTo(u,q.x,q.z,2);return}return farm(u,A.lane,near,ratio,hp)}
  if(P.obj&&(u.role!=='top'||P.obj.k==='baron')&&hp>.45)return objective(u,P.obj,near);
  if(u.role==='jug'&&!P.group&&!P.end)return jungle(u,near,ratio,hp,P);
  let l=A.lane;if(P.group||P.end)l=u.role==='top'&&S.t<1100&&!P.end?P.side[0]:P.lane;
  else if(S.t>300&&!S.structs.some(s=>s.tier===1&&s.lane===A.lane&&s.team!==u.team&&s.alive)&&u.role!=='top')l=P.lane;
  if(u.role==='jug'&&S.t<1100&&!P.end&&rng()<.5&&!near.length){const c=nextCamp(u,28);if(c){A.camp=c;return doCamp(u,c)}}
  if(S.t>45&&u.wards>0&&rng()<.04&&!near.length){const b=BRUSH.filter(b=>hyp(b[0]-u.x,b[1]-u.z)<9&&!S.units.some(w=>w.kind==='ward'&&w.alive&&w.team===u.team&&hyp(w.x-b[0],w.z-b[1])<7))[0];if(b)ward(u,b[0],b[1])}
  farm(u,l,near,ratio,hp,P)}
// ---- 라인 ----
function farm(u,l,near,ratio,hp,P){
  const A=u.ai,L=LPATH[l].len,[me,md]=fwd(u.team,l,u.x,u.z);let fr=-1,ef=L+9,nm=0;
  for(const m of S.units)if(m.kind==='minion'&&m.alive&&m.lane===l){const[s,d]=fwd(u.team,l,m.x,m.z);if(d>7)continue;if(m.team===u.team){nm++;if(s>fr)fr=s}else if(m.vis[u.team]&&s<ef)ef=s}
  const tw=S.structs.filter(s=>s.alive&&s.team===u.team&&s.lane===l&&s.kind==='tower').map(s=>fwd(u.team,l,s.x,s.z)[0]),home=tw.length?Math.max(...tw):14;
  const sup=u.role==='sup',rg=!!u.base.rgd,E2=1-u.team;
  let want;if(fr<0||fr<home-6)want=home+(ef<home+9?-1.5:1);else want=Math.min(fr+(rg?-2.6:-.6),ef+(rg?-u.st.range+.6:.4));
  if(S.t<32&&fr<0)want=Math.min(home-1,L*.36);
  const carry=sup&&S.champs.find(c=>c.team===u.team&&c.role==='adc'&&c.alive&&dist(c,u)<26&&!inShop(c));
  // 포탑 치기
  const st=S.structs.filter(s=>s.team===E2&&s.alive&&structOpen(s)&&dist(s,u)<13).sort((a,b)=>dist(a,u)-dist(b,u))[0];
  if(st){const tank=S.units.filter(m=>m.kind==='minion'&&m.alive&&m.team===u.team&&dist(m,st)<7.5).length,T=nearTower(st,E2,3),inT=T&&T.tg===u;if((!T||tank>=(st.kind==='tower'?2:1)||P&&P.end&&hp>.6)&&!inT&&(!near.length||ratio>1.25)){const foe=S.units.find(m=>m.kind==='minion'&&m.alive&&m.team===E2&&dist(m,u)<u.st.range+1&&dist(m,st)<8);if(!foe||rng()<.6||st.kind!=='tower'){if(abOf(u,0).ai.tower&&canCast(u,0)&&dist(u,st)<atkRange(u,st)+1)cast(u,0,{x:st.x,z:st.z});cmdAttack(u,st);return}}}
  // 미니언
  const ms=S.units.filter(m=>m.kind==='minion'&&m.alive&&m.team===E2&&m.vis[u.team]&&dist(m,u)<u.st.range+(rg?3.5:6));
  const okPos=m=>{const T=nearTower(m,E2,rg?-u.st.range+1.5:0);return!T||S.units.filter(x=>x.kind==='minion'&&x.alive&&x.team===u.team&&dist(x,T)<6.5).length>=2};
  if(ms.length&&!(sup&&carry)){let b=null,bs=-1e9,soon=null;const push=!near.length||S.t>420||ratio>1.4||nm<3||A.side>.4;
    for(const m of ms){if(!okPos(m))continue;const dm=u.st.ad*100/(100+m.st.ar),tr=rg?dist(u,m)/u.base.psp:0,inc=S.units.reduce((s,x)=>s+(x.alive&&x.tg===m&&x.team===u.team?x.st.ad*x.st.as:0),0)*(tr+.25);const hpn=m.hp-inc;let s=-dist(u,m)*.2;if(inc>0&&hpn>dm*1.02&&hpn<dm*(1.5+inc/60)&&S.t<900)soon=m;if(hpn<=dm*1.02)s+=10+(m.mk==='cannon'?3:0);else if(hpn<dm*1.9&&!push)s-=3;else if(!push)continue;else s+=(1-m.hp/m.mhp)*2;if(s>bs){bs=s;b=m}}
    if(b&&bs<5&&S.t>60)for(let s=0;s<4;s++){const a=abOf(u,s),h=a.ai;if(!h.farm||!canCast(u,s)||u.mmp&&u.mp<u.mmp*(S.t>700?.35:.55))continue;const r=h.t==='self'?a.r:h.t==='aoe'?a.r:1.2;const n=h.t==='self'?ms.filter(m=>dist(m,u)<a.r).length:ms.filter(m=>dist(m,b)<(h.t==='aoe'?a.r:2.4)&&dist(m,u)<a.rg).length;if(n>=3&&!(h.eng&&near.length)){if(cast(u,s,{x:b.x,z:b.z}))return}}
    if(b&&bs<5&&soon&&u.skill>0){if(dist(u,soon)>atkRange(u,soon)-.2)moveTo(u,soon.x+(u.x-soon.x)*.2,soon.z+(u.z-soon.z)*.2,.4);else if(u.ord&&!u.wind){u.ord=null;u.path=null}return}
    if(b){if(u.ord&&u.ord.k==='atk'&&u.wind)return;cmdAttack(u,b);return}}
  if(carry){const c=carry,f=fpos(u.team,l,fwd(u.team,l,c.x,c.z)[0]+(rg?-.4:1.6));const s=u.id&1?1:-1;moveTo(u,f.x+(c.x-f.x)*.4+s*1.1,f.z+(c.z-f.z)*.4-s*1.1,1.6);return}
  // 자리 잡기
  for(const s of S.structs)if(s.alive&&s.team===E2&&s.kind==='tower'&&s.lane===l){const ts=fwd(u.team,l,s.x,s.z)[0];if(want>ts-9.2&&S.units.filter(m=>m.kind==='minion'&&m.alive&&m.team===u.team&&dist(m,s)<7).length<2)want=Math.min(want,ts-9.6)}
  if(near.length&&ratio<.95)want=Math.min(want,me-1.5);
  const p=fpos(u.team,l,clamp(want,4,L-4)),q=fpos(u.team,l,clamp(want+1,4,L-4)),nx=-(q.z-p.z),nz=q.x-p.x;moveTo(u,p.x+nx*A.side*1.8,p.z+nz*A.side*1.8,1.3)}
// ---- 정글 ----
function nextCamp(u,max=99){let b=null,bs=1e9;for(const C of S.camps){if(C.k==='dragon'||C.k==='baron')continue;const up=C.alive.length>0,wait=up?0:C.next-S.t;if(wait>9)continue;if(C.team!==u.team&&(S.t<420||S.champs.some(e=>e.team!==u.team&&e.alive&&e.vis[u.team]&&hyp(e.x-C.x,e.z-C.z)<14)))continue;if(S.champs.some(a=>a!==u&&a.team===u.team&&a.human&&a.role==='jug'&&hyp(a.x-C.x,a.z-C.z)<8))continue;const d=hyp(C.x-u.x,C.z-u.z);if(d>max)continue;const s=d+wait*3.4-(C.k==='blue'||C.k==='red'?10:0)+(C.team!==u.team?14:0);if(s<bs){bs=s;b=C}}return b}
function doCamp(u,C){const m=C.alive.filter(x=>x.alive).sort((a,b)=>b.mhp-a.mhp)[0];
  if(!m||!visTo(m,u.team)){moveTo(u,C.x,C.z,1.6);return}
  const d=dist(u,m);if(d<6){const i=u.sum.indexOf('smite');if(i>=0&&u.scd[i]<=0&&(m.buffk||m.epic)&&m.hp<600+u.lv*34)castSum(u,i,{t:m})}
  if(d<5.5&&m.awake)for(let s=0;s<4;s++){const a=abOf(u,s),h=a.ai;if(!h.farm||!canCast(u,s)||u.mmp&&u.mp<u.mmp*.22)continue;if(h.t==='self'?d<a.r:d<(h.eng?3.5:a.rg)){if(cast(u,s,{x:m.x,z:m.z}))return}}
  if(u.it.potion&&u.hp<u.mhp*.6)useItem(u,u.items.findIndex(x=>x&&x.id==='potion'));
  if(u.base.rgd&&u.wind)return;cmdAttack(u,m)}
function objective(u,O,near){if(!O.m.alive)return;const d=hyp(u.x-O.x,u.z-O.z),al=S.champs.filter(a=>a.alive&&a.team===u.team&&hyp(a.x-O.x,a.z-O.z)<12).length;
  if(d>11){moveTo(u,O.x,O.z,3);return}if(al<(O.k==='baron'?4:2)&&!O.m.awake){moveTo(u,O.x+(FOUNT[u.team].x-O.x)*.11,O.z+(FOUNT[u.team].z-O.z)*.11,2);return}
  const i=u.sum.indexOf('smite');if(i>=0&&u.scd[i]<=0&&O.m.hp<600+u.lv*34&&dist(u,O.m)<7)castSum(u,i,{t:O.m});
  if(visTo(O.m,u.team)){for(let s=0;s<4;s++){const a=abOf(u,s),h=a.ai;if(h.ult||h.t==='esc'||h.t==='stealth'||h.t==='peel'||h.t==='heal'||h.t==='shield'||h.trap||!canCast(u,s)||u.mmp&&u.mp<u.mmp*.4)continue;const q=dist(u,O.m);if(q<(h.r||a.rg)+O.m.r-.3&&cast(u,s,{x:O.m.x,z:O.m.z,t:O.m}))return}cmdAttack(u,O.m)}else moveTo(u,O.x,O.z,2)}
function jungle(u,near,ratio,hp,P){const A=u.ai;
  if(A.gank){const g=A.gank;if(!g.alive||S.t>A.gankT||hp<.4||!g.vis[u.team]&&S.t-A.gSeen>4||nearTower(g,1-u.team)&&g.hp/g.mhp>.35)A.gank=null;else{if(g.vis[u.team]){A.gSeen=S.t;A.gp={x:g.x,z:g.z}}const p=A.gp=A.gp||{x:g.x,z:g.z},b=FOUNT[1-u.team],l=hyp(b.x-p.x,b.z-p.z)||1;if(dist(u,g)<8)cmdAttack(u,g);else moveTo(u,p.x+(b.x-p.x)/l*3,p.z+(b.z-p.z)/l*3,2);return}}
  if(u.lv>=3&&hp>.6&&S.t>(A.gk||0)){A.gk=S.t+3;let b=null,bs=0;for(const e of S.champs){if(e.team===u.team||!e.alive||!e.vis[u.team]||e.role==='jug')continue;const d=dist(e,u);if(d>42||nearTower(e,1-u.team,2))continue;const l=e.ai?e.ai.lane:'mid',ad=1-fwd(e.team,l,e.x,e.z)[0]/LPATH[l].len;const mate=S.champs.some(a=>a!==u&&a.team===u.team&&a.alive&&dist(a,e)<12&&a.hp/a.mhp>.35);const s=(.55-ad)*3+(1-e.hp/e.mhp)*2+(mate?.7:-.6)-d*.03;if(s>bs+.45){bs=s;b=e}}if(b&&rng()<[.35,.6,.8][u.skill]){A.gank=b;A.gp={x:b.x,z:b.z};A.gankT=S.t+16;A.gSeen=S.t;A.gk=S.t+26;return}}
  let C=A.camp;if(!C||!C.alive.length&&C.next-S.t>9||S.t>(A.campT||0)&&!C.alive.length){C=A.camp=nextCamp(u);A.campT=S.t+12}
  if(C)return doCamp(u,C);farm(u,P.lane||'mid',near,ratio,hp,P)}
