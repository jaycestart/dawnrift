// ===== 전투 엔진 1: 유닛 · 능력치 · 버프 · 피해 · 처치 (화면과 무관, 초당 30번) =====
const DT=1/30;let S=null,UID=1;
const ev=o=>{if(S.evOn)S.ev.push(o)};
const fx=(n,p)=>{if(S.evOn)S.ev.push({k:'fx',n,...p})};
// 모든 유닛이 같은 숨은 클래스를 쓰도록 필드를 한 번에 선언한다 (엔진 속도 3배 차이)
function Unit(){this.id=0;this.kind='';this.team=0;this.x=0.1;this.z=0.1;this.r=0.1;this.alive=true;this.hp=undefined;this.mhp=undefined;this.mp=0.1;this.mmp=0;this.st=new Stat();this.base=null;this.buffs=[];this.path=null;this.ord=null;this.wind=null;this.dash=null;this.cast=null;this.channel=null;this.tele=null;this.atkCd=0.1;
  this.face=0.1;this.h=0.1;this.vh=0.1;this.ag=18;this.px=0.1;this.pz=0.1;this.ph=0.1;this.pf=0.1;this.mv=false;this.wf=undefined;this.lastHit=-99.1;this.lastAct=-99.1;this.vis=[true,true];this.dmgBy={};this.stasis=0.1;this.stasis=0;this.undying=0;this.recall=0;this.ccImm=false;
  this.tg=null;this.tgT=0.1;this.wasB=false;this.mk='';this.tier=0;this.lane='';this.wp=null;this.wi=0;this.off=0;this.bar=false;this.gv=0.1;this.xpv=0.1;this.hy=0.1;this.csv=0;this.camp=null;this.hx=0.1;this.hz=0.1;this.awake=false;this.big=0;this.el='';this.buffk='';this.mtype='p';this.epic=false;this.spT=undefined;
  this.aggro=null;this.ramp=0;this.rampT=0;this.fell=false;this.respawn=0.1;this.deadAt=0.1;this.own=null;this.ttl=0;this.it=null;this.ist=null;this.stat=null;this.human=false;this.bot=false;this.ai=null;this.ch='';this.name='';this.role='';this.lv=1;this.goal=null;this.cpT=0.1;this.stuck=0;this.atkN=0;this.al=null;this.cd=null;this.stage=null;this.skill=1;this.helpBy=null;this.view=null}
function Stat(){for(const k of['ad','ap','ar','mr','as','ms','msp','crit','critd','ls','sv','ah','leth','apen','mpf','mpp','hpr','mpr','ten','hsp','range','dr','dd','bad'])this[k]=0.1}
function mkUnit(o){const u=new Unit();u.id=UID++;u.atkCd=0;u.h=u.vh=0;u.mp=0;Object.assign(u,o);u.hp=u.hp??u.mhp;u.px=u.x;u.pz=u.z;u.ph=0;u.pf=u.face;S.units.push(u);S.byId[u.id]=u;return u}
// ---- 능력치 ----
const ZST=()=>({ad:0,ap:0,hp:0,mp:0,ar:0,mr:0,as:0,crit:0,critd:0,ls:0,ah:0,leth:0,apen:0,mpf:0,mpp:0,hpr:0,mpr:0,msf:0,msp:0,ten:0,hsp:0});
const gr=(b,g,l)=>b+g*(l-1)*(.7025+.0175*(l-1));
function calc(u){
  const s=u.st,b=u.base;let ad,ap=0,hp,mp=0,ar,mr,as,ms,crit=0;
  if(u.kind==='champ'){
    const l=u.lv,i=u.ist,T=S.team[u.team];
    ad=gr(b.ad,b.adg,l)+i.ad;ap=i.ap;hp=gr(b.hp,b.hpg,l)+i.hp;mp=b.mp?gr(b.mp,b.mpg,l)+i.mp:0;ar=gr(b.ar,b.arg,l)+i.ar;mr=gr(b.mr,b.mrg,l)+i.mr;
    as=1+i.as+gr(0,b.asg,l);ms=b.ms+i.msf;crit=i.crit;
    s.critd=1.75+i.critd;s.ls=i.ls;s.ah=i.ah;s.leth=i.leth;s.apen=i.apen;s.mpf=i.mpf;s.mpp=i.mpp;s.ten=i.ten;s.hsp=i.hsp;
    s.hpr=gr(b.hpr,.12,l)+i.hpr+T.dr.sea*2.2;s.mpr=b.mp?gr(b.mpr,.09,l)+i.mpr+T.dr.sea:0;
    ad*=1+T.dr.fire*.06;ap*=1+T.dr.fire*.06;ar*=1+T.dr.earth*.08;mr*=1+T.dr.earth*.08;if(u.it.hat)ap*=1.3;
    s.msp=i.msp+T.dr.wind*.04}
  else{ad=b.ad;hp=b.hp;ar=b.ar||0;mr=b.mr||0;as=1;ms=b.ms||0;s.critd=1.75;s.ls=s.ah=s.leth=s.apen=s.mpf=s.mpp=s.ten=s.hsp=s.mpr=s.msp=0;s.hpr=b.hpr||0}
  let adp=0,app=0,arp=0,mrp=0,msp=s.msp,slw=0,dr=1,dd=1;s.range=b.rg;s.sv=0;
  for(const f of u.buffs){const m=f.m;if(!m)continue;const k=f.n||1;
    if(m.ad)ad+=m.ad*k;if(m.ap)ap+=m.ap*k;if(m.adp)adp+=m.adp*k;if(m.app)app+=m.app*k;if(m.ar)ar+=m.ar*k;if(m.mr)mr+=m.mr*k;if(m.arp)arp+=m.arp*k;if(m.mrp)mrp+=m.mrp*k;
    if(m.as)as+=m.as*k;if(m.ms)msp+=m.ms*k;if(m.slow)slw=Math.max(slw,m.slow);if(m.ls)s.ls+=m.ls*k;if(m.sv)s.sv+=m.sv*k;if(m.dr)dr*=1-m.dr;if(m.dd)dd*=1-m.dd;
    if(m.crit)crit+=m.crit;if(m.ah)s.ah+=m.ah;if(m.rg)s.range+=m.rg;if(m.ten)s.ten=1-(1-s.ten)*(1-m.ten);if(m.hpr)s.hpr+=m.hpr*k;if(m.mpr)s.mpr+=m.mpr*k;if(m.hp)hp+=m.hp*k}
  s.ad=ad*(1+adp);s.ap=ap*(1+app);s.ar=ar*(1+arp);s.mr=mr*(1+mrp);s.as=Math.min(2.6,(b.as||.65)*Math.max(.3,as));s.ms=ms*(1+msp)*(1-slw);s.crit=Math.min(1,crit);s.dr=dr;s.dd=dd;
  s.bad=u.kind==='champ'?gr(b.ad,b.adg,u.lv):b.ad;
  if(u.mhp!==hp){if(u.kind==='champ'&&u.mhp&&u.alive)u.hp=Math.max(1,u.hp+Math.max(0,hp-u.mhp));u.mhp=hp;if(u.hp>hp)u.hp=hp}
  if(mp){if(u.mmp&&mp>u.mmp)u.mp+=mp-u.mmp;u.mmp=mp;if(u.mp>mp)u.mp=mp}}
const cdOf=(u,c)=>c*100/(100+u.st.ah);
// ---- 버프 · 군중 제어 ----
const isStruct=u=>u.kind==='tower'||u.kind==='inhib'||u.kind==='nexus';
const hasB=(u,id)=>u.buffs.find(b=>b.id===id);
function cc(u,a,b,c,d){for(const f of u.buffs)if(f.cc&&(f.cc===a||f.cc===b||f.cc===c||f.cc===d))return true;return false}
const stunned=u=>cc(u,'stun','air')||u.stasis>0;
function buff(u,o){
  if(!u||!u.alive||isStruct(u)||u.kind==='ward')return null;
  if(o.cc&&(u.stasis>0||u.epic&&o.cc!=='slow'||u.ccImm&&o.cc!=='slow'))return null;
  if(o.cc&&o.cc!=='air'&&o.bad&&u.st.ten)o.dur*=1-u.st.ten;
  if(o.cc==='stun'||o.cc==='air'||o.cc==='silence'){if(u.cast&&!u.cast.unst)u.cast=null;u.recall=0;u.tele=null;if(u.channel)endChannel(u,true);if(o.cc!=='silence'){u.wind=null;if(u.dash&&!u.dash.forced&&!u.dash.unst)u.dash=null}}
  if(o.cc==='root'&&u.dash&&!u.dash.forced&&!u.dash.unst)u.dash=null;
  let f=hasB(u,o.id);
  if(f){f.t=Math.max(o.keep?f.t:0,o.dur);f.dur=o.dur;if(o.max)f.n=Math.min(o.max,(f.n||1)+(o.n||1));if(o.m)f.m=o.m;if(o.sh)f.sh=o.sh;f.src=o.src;if(o.tick)f.tick=o.tick;if(o.onhit)f.onhit=o.onhit}
  else{f=Object.assign({t:o.dur,n:1,acc:0},o);u.buffs.push(f)}
  if(o.cc)ev({k:'cc',u,cc:o.cc,dur:o.dur});return f}
function unbuff(u,id){const i=u.buffs.findIndex(b=>b.id===id);if(i<0)return false;const b=u.buffs[i];u.buffs.splice(i,1);b.end&&b.end(u,b);return true}
const ccHit=(c,t,d)=>{if(c&&t.kind==='champ'){t.dmgBy[c.id]=S.t;if(c.stat)c.stat.cc+=d}};
const slow=(c,t,v,d,id)=>buff(t,{id:id||'slow'+c.id,m:{slow:v},cc:'slow',dur:d,src:c,bad:1});
const stun=(c,t,d)=>{const r=buff(t,{id:'stun',cc:'stun',dur:d,src:c,bad:1,keep:1});if(r)ccHit(c,t,d);return r};
const root=(c,t,d)=>{const r=buff(t,{id:'root',cc:'root',dur:d,src:c,bad:1,keep:1});if(r)ccHit(c,t,d);return r};
const silence=(c,t,d)=>buff(t,{id:'sil',cc:'silence',dur:d,src:c,bad:1});
function up(c,t,d){const r=buff(t,{id:'air',cc:'air',dur:d,src:c,bad:1,keep:1});if(r){t.vh=d*9;t.ag=18;ccHit(c,t,d)}return r}
function push(c,t,dx,dz,dd,tm,hgt=1){ // 밀치기·끌어오기
  if(t.epic||!t.alive||t.stasis>0||!t.base.ms)return;const l=hyp(dx,dz)||1;let X=t.x,Z=t.z;
  for(let d=.3;d<=dd;d+=.3){const nx=t.x+dx/l*d,nz=t.z+dz/l*d;if(blocked(nx,nz))break;X=nx;Z=nz}
  const r=buff(t,{id:'air',cc:'air',dur:tm,src:c,bad:1,keep:1});if(!r)return;t.path=null;t.dash={x:X,z:Z,sp:Math.max(1,hyp(X-t.x,Z-t.z)/tm),forced:1,t:tm+.05,hit:new Set};t.vh=tm*9*hgt;t.ag=18;ccHit(c,t,tm)}
function ally(c,t){if(c===t||t.kind!=='champ'||!c.it)return;if(c.it.censer)buff(t,{id:'censer',m:{as:.25},dur:5,src:c,ic:'up'});(t.helpBy=t.helpBy||{})[c.id]=S.t}
function shield(c,t,v,d,id){v*=1+(c.st.hsp||0);if(t.it&&t.it.spir)v*=1.25;buff(t,{id:id||'sh'+c.id,sh:v,dur:d,src:c,ic:'shield'});if(c.stat&&c!==t)c.stat.heal+=v;fx('shield',{u:t,dur:d});ally(c,t)}
function heal(c,t,v,quiet){if(!t.alive||v<=0)return 0;if(c&&c.st.hsp)v*=1+c.st.hsp;if(t.it&&t.it.spir)v*=1.25;if(hasB(t,'ignite'))v*=.6;const h=Math.min(v,t.mhp-t.hp);t.hp+=h;if(h>1&&!quiet)ev({k:'heal',u:t,v:h});if(c&&c.stat&&c!==t){c.stat.heal+=h;ally(c,t)}return h}
const shOf=u=>{let s=0;for(const b of u.buffs)if(b.sh)s+=b.sh;return s};
// ---- 조회 ----
const canHit=(c,t)=>t.alive&&t.team!==c.team&&!(t.stasis>0);
const visTo=(u,team)=>u.team===team||u.vis[team];
const targetable=(c,t)=>t&&canHit(c,t)&&visTo(t,c.team);
function enemies(c,x,z,r,f){const o=[];for(const u of S.units)if(u.alive&&u.team!==c.team&&!isStruct(u)&&u.kind!=='ward'&&hyp(u.x-x,u.z-z)<=r+u.r&&(!f||f(u)))o.push(u);return o}
const allies=(c,x,z,r)=>S.champs.filter(u=>u.alive&&u.team===c.team&&hyp(u.x-x,u.z-z)<=r);
function aoe(c,x,z,r,fn){for(const u of enemies(c,x,z,r))fn(u)}
function cone(c,dir,rg,half,fn){for(const u of enemies(c,c.x,c.z,rg)){const d=dist(c,u);if(d<.9||Math.abs(angDiff(dir,Math.atan2(u.x-c.x,u.z-c.z)))<half+Math.atan2(u.r,d))fn(u)}}
function lineHit(c,x,z,dx,dz,len,w,fn){for(const u of enemies(c,x+dx*len/2,z+dz*len/2,len/2+w))if(segD(u.x,u.z,x,z,x+dx*len,z+dz*len)<=w+u.r)fn(u)}
const structOpen=t=>{
  if(t.kind==='nexus')return!S.structs.some(u=>u.tier===4&&u.team===t.team&&u.alive);
  if(t.kind==='inhib')return!S.structs.some(u=>u.tier===3&&u.lane===t.lane&&u.team===t.team&&u.alive);
  if(t.tier===4)return S.structs.some(u=>u.kind==='inhib'&&u.team===t.team&&(!u.alive||u.fell));
  return t.tier===1||!S.structs.some(u=>u.tier===t.tier-1&&u.lane===t.lane&&u.team===t.team&&u.alive)};
// ---- 피해 ----  o: basic 기본공격, skill 스킬, dot 지속/부가, aoe
function dmg(c,t,v,ty,o={}){
  if(!t.alive||t.stasis>0||v<=0)return 0;const cs=c&&c.st||{},cch=c&&c.kind==='champ',tch=t.kind==='champ',str=isStruct(t);
  if(t.kind==='ward'||t.kind==='trap'){if(o.basic){t.hp--;ev({k:'dmg',t,c,v:1,ty:'p'});if(t.hp<=0)kill(t,c)}return 1}
  if(str){if(!o.basic||!structOpen(t))return 0;if(cch&&!S.units.some(m=>m.alive&&m.kind==='minion'&&m.team===c.team&&dist(m,t)<9))v*=.34}
  if(ty==='p'){let a=t.st.ar;if(a>0)a=Math.max(0,a*(1-(cs.apen||0))-(cs.leth||0));v*=a>=0?100/(100+a):2-100/(100-a)}
  else if(ty==='m'){let m=t.st.mr;if(m>0)m=Math.max(0,m*(1-(cs.mpp||0))-(cs.mpf||0));v*=m>=0?100/(100+m):2-100/(100-m)}
  if(c)v*=cs.dd??1;if(ty!=='t'||tch)v*=t.st.dr??1;if(o.basic&&t.it&&t.it.b_ar)v*=.9;
  if(c&&c.human)v*=HUP[S.diff]??1;if(t.human)v*=HDN[S.diff]??1;
  if(tch)for(const a of S.champs)if(a!==t&&a.alive&&a.team===t.team&&a.it.vow&&dist(a,t)<8){v*=.92;break}
  if(cch){
    if(t.kind==='monster'&&c.it.jung){v*=1.3;heal(c,c,Math.min(v*.12,14),1)}
    if(tch){c.lastAct=S.t;if(c.vis[t.team]){for(const k of S.structs)if(k.kind==='tower'&&k.alive&&k.team===t.team&&dist(k,c)<k.st.range+1&&dist(k,t)<k.st.range+4)k.aggro=c;callHelp(c,t)}}}
  if(t.kind==='monster'){if(t.epic&&c&&!cch)v*=.5;wake(t,c)}
  let left=v;for(const b of t.buffs)if(b.sh>0&&left>0){const a=Math.min(b.sh,left);b.sh-=a;left-=a;if(b.sh<=.5){b.sh=0;b.t=0}}
  if(t.undying>0&&t.hp-left<1)left=Math.max(0,t.hp-1);
  t.hp-=left;t.lastHit=S.t;if(t.recall)t.recall=0;
  if(cch){t.dmgBy[c.id]=S.t;if(tch)c.stat.dmg+=v;
    if(o.basic&&cs.ls)heal(c,c,v*cs.ls*(str?.5:1),1);if(!o.basic&&cs.sv)heal(c,c,v*cs.sv*(o.aoe?.4:1),1);
    if(c.it.giant&&ty==='p'&&tch)buff(t,{id:'sunder',m:{arp:-.05},dur:6,max:5,src:c,bad:1});
    if(!o.basic&&!o.dot){
      if(c.it.mask)buff(t,{id:'mask'+c.id,dur:3,src:c,bad:1,ev:.5,tick:(u,b)=>dmg(b.src,u,Math.min(u.mhp*.008,tch?99:20),'m',{dot:1})});
      if(c.it.rime)slow(c,t,.25,1.2,'rime');
      if(c.it.echo&&!(c.echoCd>S.t)){c.echoCd=S.t+8;fx('echo',{x:t.x,z:t.z});aoe(c,t.x,t.z,2.2,u=>dmg(c,u,100+c.st.ap*.12,'m',{dot:1}))}}}
  if(t.stat)t.stat.taken+=v;
  ev({k:'dmg',t,c,v,ty,crit:o.crit,basic:o.basic,dot:o.dot});
  if(cch&&tch&&c.it.reap&&t.hp>0&&t.hp<t.mhp*.05&&!t.undying){t.hp=0;fx('reap',{u:t})}
  if(tch&&t.hp>0&&t.hp<t.mhp*.3&&t.it.undy&&!(t.undyCd>S.t)){t.undyCd=S.t+90;shield(t,t,180+t.mhp*.16,5,'undy')}
  if(t.hp<=0)kill(t,c);return v}
function callHelp(c,t){for(const m of S.units)if(m.kind==='minion'&&m.alive&&m.team===t.team&&m.tg!==c&&dist(m,c)<5.5&&dist(m,t)<9&&rng()<.5){m.tg=c;m.tgT=S.t+1.6}}
// ---- 처치 보상 ----
const gold=(u,g,show)=>{u.gold+=g;u.stat.gold+=g;if(show)ev({k:'gold',u,v:g})};
function xp(u,v){if(u.lv>=18)return;u.xp+=v;while(u.lv<18&&u.xp>=XPT[u.lv]){u.lv++;u.sp++;calc(u);ev({k:'lv',u})}}
function shareXp(t,v){const a=S.champs.filter(u=>u.alive&&u.team!==t.team&&dist(u,t)<14);const k=a.length===1?1:1.25/a.length;for(const u of a)xp(u,v*k)}
function kill(t,c){
  if(!t.alive)return;t.hp=0;t.alive=false;t.deadAt=S.t;t.path=t.ord=t.dash=t.cast=t.wind=t.tele=null;t.recall=0;if(t.channel)endChannel(t,true);
  const last=c&&c.kind==='champ'?c:null;
  if(t.kind==='champ'){t.buffs=[];
    const hel=Object.keys(t.dmgBy).filter(i=>S.t-t.dmgBy[i]<10).map(i=>S.byId[i]).filter(u=>u&&u.kind==='champ'&&u.team!==t.team);
    let k=last&&last.team!==t.team?last:null;if(!k&&hel.length)k=hel.sort((a,b)=>t.dmgBy[b.id]-t.dmgBy[a.id])[0];
    t.stat.d++;const bounty=t.streak>=3?Math.min(700,150*(t.streak-2)):0,base=Math.max(100,300-Math.max(0,(t.dstreak||0)-1)*60);
    if(k){const ass=new Set(hel.filter(u=>u!==k));for(const h of[k,...hel])if(h.helpBy)for(const i in h.helpBy)if(S.t-h.helpBy[i]<8&&S.byId[i]&&S.byId[i]!==k)ass.add(S.byId[i]);
      k.stat.k++;S.team[k.team].kills++;const fb=!S.first;S.first=true;gold(k,base+bounty+(fb?100:0),1);k.streak=(k.streak||0)+1;k.dstreak=0;
      k.multi=S.t-(k.lastKill??-99)<10?(k.multi||1)+1:1;k.lastKill=S.t;const all=[k,...ass],xv=90+t.lv*42;
      for(const a of all)xp(a,xv*(a===k?1:.6)/(all.length>2?1.3:1)*(1+Math.max(0,t.lv-a.lv)*.18));
      for(const a of ass){a.stat.a++;gold(a,Math.min(150,base*.5)+(a.role==='sup'?15:0),1)}
      ev({k:'kill',t,c:k,ass:[...ass],fb,multi:k.multi,streak:k.streak,shut:t.streak>=3});
      for(const a of all){const f=CH[a.ch].onKill;f&&a.alive&&f(a,t,a===k)}}
    else ev({k:'kill',t,c:c||null,ass:[]});
    t.dstreak=(t.dstreak||0)+1;t.streak=0;t.dmgBy={};t.respawn=t.respT=4+t.lv*1.55+Math.min(18,Math.max(0,S.t-480)/40);
    if(k&&!S.champs.some(u=>u.team===t.team&&u.alive))ev({k:'ace',team:k.team})}
  else if(t.kind==='minion'){shareXp(t,t.xpv);if(last){last.stat.cs++;gold(last,t.gv,1)}}
  else if(t.kind==='monster'){const C=t.camp;
    if(last){last.stat.cs+=t.csv;gold(last,t.gv,1);xp(last,t.xpv);if(t.buffk)giveBuff(last,t.buffk)}
    if(t.epic&&c)epic(t,c.team,last);
    C.alive=C.alive.filter(x=>x!==t);if(!C.alive.length){C.next=S.t+C.resp;C.lastClear=S.t}}
  else if(t.kind==='tower'){const tm=1-t.team;S.team[tm].towers++;const near=S.champs.filter(u=>u.team===tm&&u.alive&&dist(u,t)<14);
    for(const u of S.champs)if(u.team===tm)gold(u,[0,90,110,130,50][t.tier]);for(const u of near)gold(u,[0,260,320,280,60][t.tier]/near.length,1);
    if(!S.ft){S.ft=true;for(const u of near)gold(u,150/near.length)}rebuildBlk(S.structs);ev({k:'tower',t,team:tm,c})}
  else if(t.kind==='inhib'){t.respawn=150;t.fell=true;for(const u of S.champs)if(u.team!==t.team)gold(u,50);rebuildBlk(S.structs);ev({k:'inhib',t,team:1-t.team,c})}
  else if(t.kind==='nexus'){S.over={win:1-t.team,t:S.t};ev({k:'end',win:1-t.team,t})}
  else if(t.kind==='ward'&&last)gold(last,25,1);
  ev({k:'die',t,c})}
function giveBuff(u,k){if(k==='blue')buff(u,{id:'bblue',m:{ah:15,mpr:u.base.mp?4+u.lv*.5:0},dur:110,src:u,ic:'blue'});else buff(u,{id:'bred',m:{hpr:2+u.lv*.4},dur:110,src:u,ic:'red'})}
const DRN={fire:['화염의 용','공격력·주문력 +6%'],earth:['대지의 용','방어력·마법 저항력 +8%'],wind:['바람의 용','이동 속도 +4%'],sea:['바다의 용','체력·마나 재생 증가']};
function epic(t,team,c){const T=S.team[team];
  if(t.mk==='dragon'){T.dragons++;T.dr[t.el]++;ev({k:'dragon',team,el:t.el,c,n:T.dragons});if(T.dragons===4){for(const k in T.dr)T.dr[k]++;ev({k:'soul',team})}S.nextEl=pick(Object.keys(DRN))}
  else{T.baron=S.t+150;for(const u of S.champs)if(u.team===team&&u.alive)buff(u,{id:'baron',m:{adp:.12,app:.15,hpr:4},dur:150,src:u,ic:'baron'});ev({k:'baron',team,c})}
  for(const u of S.champs)if(u.team===team){gold(u,t.mk==='baron'?300:80,u===c);xp(u,t.mk==='baron'?400:150)}}
// ---- 투사체 · 장판 · 돌진 ----
function proj(c,o){const l=hyp(o.dx||0,o.dz||0)||1;const p=Object.assign({id:UID++,c,team:c.team,x:c.x,z:c.z,y:1,w:.4,sp:14,left:o.range||99,hit:new Set,t:0},o);p.dx=(o.dx||0)/l;p.dz=(o.dz||0)/l;p.ox=p.x;p.oz=p.z;S.projs.push(p);ev({k:'proj',p});return p}
function zone(c,o){const z=Object.assign({id:UID++,c,team:c.team,t:0,delay:0,dur:0,ev:.5,acc:99,r:2},o);S.zones.push(z);ev({k:'zone',z});return z}
function dashTo(u,x,z,sp,o={}){if(!u.alive)return;const e=nearestOpen(x,z),d=hyp(e.x-u.x,e.z-u.z);u.path=null;u.wind=null;u.dash=Object.assign({x:e.x,z:e.z,sp,t:d/sp+.03,hit:new Set},o);if(o.arc){u.vh=d/sp*9*o.arc;u.ag=18*o.arc}if(d>.2&&!o.back)u.face=Math.atan2(e.x-u.x,e.z-u.z);ev({k:'dash',u,x:e.x,z:e.z})}
function blink(u,x,z){const e=nearestOpen(x,z);fx('blink',{x:u.x,z:u.z,X:e.x,Z:e.z,u});u.x=u.px=e.x;u.z=u.pz=e.z;u.path=null;u.dash=null}
function endChannel(u,br){const c=u.channel;u.channel=null;c&&c.end&&c.end(u,br);c&&ev({k:'chend',u})}
