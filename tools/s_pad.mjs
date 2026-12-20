// 노트북 조작 시험: 마우스를 한 번도 쓰지 않고 진짜 키 입력만으로
export default async({ev,shot,wait,cmd})=>{let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',n)};
 const dn=(code,key,mod=0)=>cmd('Input.dispatchKeyEvent',{type:'keyDown',code,key,modifiers:mod}),up=(code,key,mod=0)=>cmd('Input.dispatchKeyEvent',{type:'keyUp',code,key,modifiers:mod}),key=async(c,k,h=60,m=0)=>{await dn(c,k,m);await wait(h);await up(c,k,m)};
 const clk=s=>ev(`document.querySelector('${s}').click()`),pos=()=>ev(`[__dr.ME.x,__dr.ME.z]`);
 await clk('#menu [data-k=pad][data-v="1"]');ok('노트북 조작 고르기',await ev(`__dr.OPT.pad===1&&__dr.PAD.on()`));await wait(200);await shot('pad_menu');
 await clk('[data-a=how]');await wait(200);ok('조작법이 노트북용',await ev(`document.querySelector('#how').textContent.includes('스페이스바')`));await shot('pad_how');await clk('#how [data-a=close]');
 await clk('[data-a=play]');await wait(300);await clk('[data-ch=igna]');await wait(200);await clk('[data-a=go]');await wait(1500);
 await key('KeyQ','Q',60,8);await wait(150);ok('Shift+Q 로 배우기',await ev(`__dr.ME.al[0]===1`));
 await key('KeyP','p');await wait(150);await key('Space',' ');await wait(150);ok('상점 추천 구매',await ev(`__dr.ME.items.some(Boolean)`));await key('KeyP','p');
 let a=await pos();await dn('ArrowRight','ArrowRight');await wait(900);await up('ArrowRight','ArrowRight');let b=await pos();ok('→ 이동 '+(b[0]-a[0]).toFixed(1),b[0]-a[0]>1.5);await wait(200);a=await pos();await wait(500);b=await pos();ok('떼면 멈춤',Math.hypot(a[0]-b[0],a[1]-b[1])<.25);
 await dn('KeyI','i');await wait(800);await up('KeyI','i');b=await pos();ok('I 로 위쪽 이동 '+(a[1]-b[1]).toFixed(1),a[1]-b[1]>1.2);
 a=await pos();await key('KeyD','d');await wait(150);b=await pos();ok('점멸이 바라보는 쪽(위)으로',a[1]-b[1]>2.5);
 const put=(dx,dz,o='')=>ev(`(()=>{const S=__dr.S,me=__dr.ME;__dr.G.hold=true;${o}const m=S.units.find(u=>u.kind==='minion'&&u.team===1&&u.alive&&u.lane==='mid');me.x=me.px=m.x+${dx};me.z=me.pz=m.z+${dz};me.ord=me.path=me.wind=null;me.atkCd=0;me.alive=true;me.hp=me.mhp;me.mp=me.mmp;window._m=m;window._n=me.atkN||0;__dr.run(.1,1);__dr.CAM.x=__dr.CAM.tx=me.x;__dr.CAM.z=__dr.CAM.tz=me.z;__dr.G.hold=false;__dr.HUDS.q=[]})()`);
 await put(-3,3,'__dr.run(38);');await wait(150);ok('가까운 적을 자동으로 겨눔',await ev(`!!__dr.PAD.cur`));
 const n0=await ev(`__dr.ME.atkN||0`);await dn('Space',' ');await wait(2200);await up('Space',' ');const n1=await ev(`__dr.ME.atkN||0`);ok('스페이스 누르고 있으면 계속 공격 '+(n1-n0),n1-n0>=2);await shot('pad_atk');
 await put(-3,3);await dn('Space',' ');await dn('ArrowLeft','ArrowLeft');a=await pos();const k0=await ev(`window._n`);await wait(2000);await up('Space',' ');await up('ArrowLeft','ArrowLeft');b=await pos();const k1=await ev(`__dr.ME.atkN||0`);ok('움직이면서 때리기 '+(a[0]-b[0]).toFixed(1)+'칸 '+(k1-k0)+'번',a[0]-b[0]>1&&k1>k0);
 await put(-3,3);await ev(`__dr.ME.cd[0]=0`);await dn('KeyQ','q');await wait(200);await shot('pad_aim');const t=await ev(`(()=>{const A=__dr.INP.aim(null,{ty:'dir',rg:9.5,ct:.2}),u=__dr.PAD.best(9.5,'foe');return u&&Math.hypot(A.x-u.x,A.z-u.z)<2.5})()`);ok('스킬이 적을 겨눔',t);await up('KeyQ','q');await wait(250);ok('스킬 시전',await ev(`__dr.ME.cd[0]>0`));
 await put(-3,3);await wait(100);await key('KeyC','c');await wait(120);const c1=await ev(`__dr.PAD.tg&&__dr.PAD.tg.id`);await key('KeyC','c');await wait(120);const c2=await ev(`__dr.PAD.tg&&__dr.PAD.tg.id`);ok('C 로 대상 바꾸기',c1&&c2&&c1!==c2);
 const w=await ev(`__dr.ME.wards`);await key('Digit4','4');await wait(150);ok('감시 토템',await ev(`__dr.ME.wards`)<w);
 const z=await ev(`__dr.CAM.td`);await key('Equal','=');ok('확대 키',await ev(`__dr.CAM.td`)<z);
 const g=await ev(`__dr.CAM.tx`);await dn('ShiftLeft','Shift',8);await dn('ArrowRight','ArrowRight',8);await wait(700);const g2=await ev(`__dr.CAM.tx-__dr.ME.x`);await up('ArrowRight','ArrowRight',8);await up('ShiftLeft','Shift');ok('Shift+방향키로 둘러보기 '+g2.toFixed(1),g2>3);
 // 터치패드: 톡 치면 이동, 두 손가락 벌리기(ctrl+휠)로 확대
 await ev(`(()=>{const m=__dr.ME;__dr.G.hold=true;m.x=m.px=30;m.z=m.pz=90;m.ord=m.path=null;__dr.run(.1,1);__dr.G.hold=false})()`);await wait(200);a=await pos();await cmd('Input.dispatchMouseEvent',{type:'mouseMoved',x:760,y:260});await cmd('Input.dispatchMouseEvent',{type:'mousePressed',x:760,y:260,button:'left',buttons:1,clickCount:1});await cmd('Input.dispatchMouseEvent',{type:'mouseReleased',x:760,y:260,button:'left',clickCount:1});await wait(900);b=await pos();ok('터치패드 톡 → 이동',Math.hypot(a[0]-b[0],a[1]-b[1])>1.2);
 const y=await ev(`__dr.CAM.td`);await cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x:700,y:300,deltaX:0,deltaY:-20,modifiers:2});await wait(100);ok('벌려서 확대',await ev(`__dr.CAM.td`)<y);
 await key('Escape','Escape');await wait(200);await shot('pad_pause');ok('일시정지',await ev(`__dr.UI.paused`));await clk('#pause [data-k=pad][data-v="0"]');ok('마우스로 되돌리기',await ev(`__dr.OPT.pad===0&&!__dr.PAD.on()`));
 console.log('실패',bad,'프레임 오류',await ev(`__dr.G.err||0`))}
