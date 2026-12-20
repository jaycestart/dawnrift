// ===== 전체 속도와 힘 조절 (사람과 봇 모두 같은 값) =====
const r2=v=>Math.round(v*100)/100;
for(const k in CH){const b=CH[k].base;b.ms=r2(b.ms+.85);b.ad+=12;b.adg=r2(b.adg+.5);b.hp+=110;b.hpg+=5;b.as=r2(b.as*1.16);b.hpr=r2(b.hpr*2);if(b.mp){b.mp+=60;b.mpr=r2(b.mpr*1.5)}if(b.psp)b.psp=r2(b.psp*1.2);if(b.wu)b.wu=r2(b.wu*.85);
  for(const a of CH[k].ab){if(a.cd)a.cd=a.cd.map(c=>Math.round(c*(a===CH[k].ab[3]?.8:.82)*2)/2);if(a.ct)a.ct=r2(a.ct*.85)}}
{const seen=new Set;for(const k in MON)for(const m of MON[k].l)if(!seen.has(m)){seen.add(m);m.ad=Math.round(m.ad*.52);m.hp=Math.round(m.hp*.70)}}
for(const k in MIN){MIN[k].ms=3.85;MIN[k].hp=Math.round(MIN[k].hp*.92)}
// 사람에게만 주는 보정: [쉬움, 보통, 어려움]
const HUP=[1.3,1.12,1],HDN=[.7,.88,1];
