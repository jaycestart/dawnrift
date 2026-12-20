// 화면 없이 봇 경기를 돌려 길이·승률·챔피언 성적을 잰다: node tools/simtest.mjs 경기수 난이도
import fs from 'fs';
const names=fs.readdirSync(import.meta.dirname+'/../src').filter(f=>/^0[1-6].*\.js$/.test(f)).sort();
const src=names.map(f=>fs.readFileSync(import.meta.dirname+'/../src/'+f,'utf8')).join('\n');
const M=new Function(src+';return{newMatch,step,CH,CHL,ROLES,ITEMS,get S(){return S},seed:s=>{rng=mulberry(s)}}')();
const N=+process.argv[2]||4,D=+(process.argv[3]??2),V=process.argv[4]==='v';
const st={};for(const c of M.CHL)st[c]={g:0,w:0,k:0,d:0,a:0,cs:0,gold:0,dmg:0,cast:[0,0,0,0],lv:0};let T=[],W=[0,0],K=0,ms=0,ticks=0;const agg={dr:0,bar:0,tow:0};
const I0=+process.argv[6]||0;for(let i=I0;i<N+I0;i++){M.seed(i*77+(+process.argv[5]||5));const picks=[];M.ROLES.forEach((r,j)=>{const c=M.CHL.filter(k=>M.CH[k].role===r);const f=(i>>j)&1^((i>>5)&1);for(let t=0;t<2;t++)picks.push({ch:c[(f+t)%2],team:t,role:r})});picks.sort((a,b)=>a.team-b.team);
  const S=M.newMatch({picks,diff:D});const t0=performance.now();let ev=[];
  while(!S.over&&S.t<3000){M.step();ticks++;for(const e of S.ev){if(e.k==='cast')st[e.u.ch].cast[e.s]++;if(V&&['kill','tower','dragon','baron','inhib','ace'].includes(e.k))ev.push(`${(S.t/60|0)}:${String(S.t%60|0).padStart(2,0)} ${e.k} ${e.k==='kill'?(e.c?.name||e.c?.kind||'처형')+'→'+e.t.name+' ('+e.ass.length+')':e.k==='tower'||e.k==='inhib'?`팀${e.team} ${e.t.lane}${e.t.tier||''}`:'팀'+e.team}`)}S.ev.length=0}
  ms+=performance.now()-t0;T.push(S.t/60);if(S.over)W[S.over.win]++;if(V)console.log(ev.join('\n'));
  K+=S.team[0].kills+S.team[1].kills;agg.dr+=S.team[0].dragons+S.team[1].dragons;agg.tow+=S.team[0].towers+S.team[1].towers;
  for(const u of S.champs){const s=st[u.ch];s.g++;s.w+=S.over&&S.over.win===u.team?1:0;for(const k of['k','d','a','cs','gold','dmg'])s[k]+=u.stat[k];s.lv+=u.lv;if(V)console.log(u.team,u.name.padEnd(4),'Lv',u.lv,`${u.stat.k}/${u.stat.d}/${u.stat.a}`,'cs',u.stat.cs,'g',u.stat.gold|0,'dmg',u.stat.dmg|0,u.items.map(x=>x?M.ITEMS[x.id].n:'-').join(','))}}
console.log('경기 시간(분)',T.map(t=>t.toFixed(1)).join(' '),'평균',(T.reduce((a,b)=>a+b)/N).toFixed(1));console.log('승',W,'킬/경기',K/N,'용',agg.dr/N,'포탑',agg.tow/N,'틱 ms',(ms/ticks).toFixed(3));
for(const c in st){const s=st[c],g=s.g||1;console.log(M.CH[c].n.padEnd(4),'승률',(s.w/g*100).toFixed(0)+'%','KDA',[s.k,s.d,s.a].map(x=>(x/g).toFixed(1)).join('/'),'cs',(s.cs/g).toFixed(0),'골드',(s.gold/g|0),'딜',(s.dmg/g|0),'Lv',(s.lv/g).toFixed(1),'QWER',s.cast.map(x=>(x/g|0)).join(' '))}
