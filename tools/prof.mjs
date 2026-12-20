import fs from 'fs';
const names=fs.readdirSync(import.meta.dirname+'/../src').filter(f=>/^0[1-6].*\.js$/.test(f)).sort();
const src=names.map(f=>fs.readFileSync(import.meta.dirname+'/../src/'+f,'utf8')).join('\n');
const M=new Function(src+';return{newMatch,step,CH,CHL,ROLES,get S(){return S},seed:s=>{rng=mulberry(s)}}')();
M.seed(5);const picks=[];M.ROLES.forEach((r,j)=>{const c=M.CHL.filter(k=>M.CH[k].role===r);for(let t=0;t<2;t++)picks.push({ch:c[t],team:t,role:r})});
const S=M.newMatch({picks,diff:2});const T0=performance.now(),lim=+process.argv[2]||60,wall=+process.argv[3]||20;let last=T0;
while(!S.over&&S.t<lim){const a=performance.now();M.step();S.ev.length=0;const d=performance.now()-a;if(d>200)console.log('느린 틱',S.t.toFixed(2),d|0);if(S.tick%900===0){console.log('t',S.t|0,'ms',(performance.now()-last)|0,'유닛',S.units.length,'투사체',S.projs.length,'장판',S.zones.length);last=performance.now()}if(a-T0>wall*1000){console.log('시간 초과 t',S.t);break}}
