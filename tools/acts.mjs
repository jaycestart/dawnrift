import fs from 'fs';
const names=fs.readdirSync(import.meta.dirname+'/../src').filter(f=>/^0[1-6].*\.js$/.test(f)).sort();
const src=names.map(f=>fs.readFileSync(import.meta.dirname+'/../src/'+f,'utf8')).join('\n');
const M=new Function(src+';return{newMatch,step,CH,CHL,ROLES,dist,FOUNT,hasB,get S(){return S},seed:s=>{rng=mulberry(s)}}')();
const lim=+process.argv[2]||420,R={};
for(let g=0;g<3;g++){M.seed(9+g);const picks=[];M.ROLES.forEach((r,j)=>{const c=M.CHL.filter(k=>M.CH[k].role===r);for(let t=0;t<2;t++)picks.push({ch:c[(t+g)%2],team:t,role:r})});
const S=M.newMatch({picks,diff:2});
while(!S.over&&S.t<lim){M.step();S.ev.length=0;if(S.tick%15===0&&S.t>30)for(const u of S.champs){const r=R[u.role]=R[u.role]||{};const em=S.units.filter(m=>m.kind==='minion'&&m.alive&&m.team!==u.team&&M.dist(m,u)<9).length;
 const k=!u.alive?'죽음':M.dist(u,M.FOUNT[u.team])<9?'우물':u.recall>0?'귀환중':u.ai.back?'후퇴':S.t<u.ai.fight?'교전':em?(u.ord&&u.ord.k==='atk'&&u.ord.t.kind==='minion'?'미니언공격':'미니언앞대기'):u.mv?'이동':'대기';r[k]=(r[k]||0)+1}}
for(const u of S.champs){const r=R[u.role];r.cs=(r.cs||0)+u.stat.cs/6;r.waves=S.wave}}
for(const k in R){const r=R[k];const s=Object.entries(r).filter(([a])=>a!=='cs'&&a!=='waves');const n=s.reduce((a,b)=>a+b[1],0);console.log(k,'cs',r.cs.toFixed(0),s.sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+' '+(b/n*100).toFixed(0)+'%').join('  '))}
