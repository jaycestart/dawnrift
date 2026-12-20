// 봇 경기 중 큰 교전 순간을 찾아 찍는다
export default async({ev,shot,wait})=>{await ev(`__dr.G.hold=true;__dr.G.start({ch:'igna',bots:1,diff:2});__dr.G.all=false;0`);
 await ev(`__dr.run(60);__dr.CAM.td=20;__dr.CAM.d=20`);
 let n=0;for(let k=0;k<400&&n<8;k++){const r=await ev(`(()=>{const S=__dr.S;for(let i=0;i<60;i++){__dr.run(1/30,1);const c=S.champs.filter(u=>u.alive&&u.cast&&(u.cast.s===3||S.tick%7===0)&&S.champs.filter(e=>e.alive&&e!==u&&Math.hypot(e.x-u.x,e.z-u.z)<9).length>=2)[0];if(c&&S.t>(window._nx||0)){const me=__dr.ME;window._nx=S.t+25;__dr.CAM.tx=__dr.CAM.x=c.x;__dr.CAM.tz=__dr.CAM.z=c.z+1;__dr.G.all=true;window._c=c;return c.ch+' '+c.cast.s+' t'+S.t.toFixed(0)}if(S.over)return'over'}return''})()`);
  if(r==='over')break;if(!r)continue;console.log(r);await ev(`(()=>{const c=window._c;for(let i=0;i<14;i++)__dr.run(1/30,1);__dr.shot()})()`);await shot('f'+n);n++}
 console.log('err',await ev(`__dr.G.err||0`))}
