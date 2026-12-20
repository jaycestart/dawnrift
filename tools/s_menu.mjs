// 실제 해상도에서 메뉴·선택 화면 속도
export default async({ev,shot,wait,cmd})=>{await cmd('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:2,mobile:false});await wait(400);await ev('dispatchEvent(new Event("resize"))');await wait(6000);
 const m=async n=>console.log(n,await ev(`new Promise(r=>{const a=[];let p=performance.now(),s=p;(function f(){const t=performance.now();a.push(t-p);p=t;if(t-s<4000)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);r(JSON.stringify({fps:Math.round(a.length/4),p50:+a[a.length>>1].toFixed(1),p95:+a[a.length*.95|0].toFixed(1),scale:__dr.PP.scale,cv:document.querySelector('canvas').width}))}})()})`));
 await m('메뉴');await ev(`document.querySelector('[data-a=play]').click()`);await wait(2500);await m('선택');await shot('menu2x');}
