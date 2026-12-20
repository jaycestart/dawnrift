// 챔피언 한 명이 평범하게(제자리 평타+스킬 난사) 정글 캠프와 싸우면 이기는지: node tools/duel.mjs [레벨들]
import fs from 'fs';
const names=fs.readdirSync(import.meta.dirname+'/../src').filter(f=>/^0[1-6].*\.js$/.test(f)).sort();
const src=names.map(f=>fs.readFileSync(import.meta.dirname+'/../src/'+f,'utf8')).join('\n');
const M=new Function(src+';return{newMatch,step,CH,CHL,ROLES,ITEMS,cast,cmdAttack,levelUp,xp,calc,spawnCamp,get S(){return S},seed:s=>{rng=mulberry(s)}}')();
for(const L of(process.argv[2]||'1,3,6').split(',').map(Number)){console.log(`\n== 레벨 ${L} (칸: 남은 체력% / 걸린 초, X=죽음)`);
 for(const ch of M.CHL){const row=[];for(const k of['wolves','raptors','krugs','gromp','blue','red']){M.seed(5);const C0=M.CH[ch],picks=[];for(let t=0;t<2;t++)for(const r of M.ROLES){const c=M.CHL.filter(x=>M.CH[x].role===r);picks.push({ch:r===C0.role?(t?c.find(x=>x!==ch):ch):c[t],team:t,role:r})}
   const S=M.newMatch({picks,diff:1}),u=S.champs.find(x=>x.ch===ch);for(const c of S.champs){c.bot=false;c.human=false}
   const T=L===1?0:L===3?110:300;S.t=T;S.nextWave=1e9;while(u.lv<L)M.xp(u,60);for(let i=0;i<L;i++)M.levelUp(u,i===5?3:[0,1,2,0,0,3][i]);
   for(let i=0;i<32*30&&!S.camps.find(c=>c.k===k&&c.team===0).alive.length;i++)M.step();
   const C=S.camps.find(c=>c.k===k&&c.team===0);u.x=u.px=C.x+2.5;u.z=u.pz=C.z;u.hp=u.mhp;u.mp=u.mmp;const t0=S.t;
   while(u.alive&&C.alive.length&&S.t-t0<90){S.units=S.units.filter(q=>q.kind!=='minion');const m=C.alive.slice().sort((a,b)=>b.mhp-a.mhp)[0];if(!u.ord||u.ord.t!==m)M.cmdAttack(u,m);if(S.tick%6===0)for(let s=0;s<4;s++)if(u.al[s]&&!u.cast&&!u.dash&&u.cd[s]<=0){const a=M.CH[ch].ab[s];if(a.mob&&a.ty==='point')continue;if(M.cast(u,s,{x:m.x,z:m.z,t:a.ty==='ally'?u:m}))break}S.ev.length=0;M.step()}
   row.push((u.alive?C.alive.length?'시간':Math.round(u.hp/u.mhp*100)+'%':'X').padStart(4)+'/'+(S.t-t0).toFixed(0).padStart(2))}
  console.log(M.CH[ch].n.padEnd(4,'　'),row.join('  '))}}
console.log('(늑대 칼부리 바위 두꺼비 파랑 빨강)');
