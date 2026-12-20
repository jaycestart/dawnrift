// 사람 자리도 봇이 맡아 한 판을 끝까지: 오류·메모리·멈칫거림
export default async({ev,shot,wait})=>{const st=n=>ev(`(()=>{const i=__dr.renderer.info;return '${n} 시각 '+(__dr.S?.t|0)+' 프로그램 '+i.programs.length+' 도형 '+i.memory.geometries+' 텍스처 '+i.memory.textures+' 장면 '+__dr.scene.children.length+' 힙 '+(performance.memory.usedJSHeapSize/1e6|0)+'MB 오류 '+(__dr.G.err||0)})()`).then(console.log);
 await st('메뉴');await ev(`window._h=[];(()=>{let p=performance.now();(function f(){const t=performance.now();if(t-p>90)_h.push([+(__dr.S?.t||0).toFixed(1),t-p|0]);p=t;requestAnimationFrame(f)})()})();__dr.G.start({ch:'erin',auto:1})`);await wait(800);
 await ev(`(()=>{const me=__dr.ME;me.human=false;if(!me.ai){const o=__dr.S.champs.find(c=>c.ai);me.ai={...o.ai,lane:'bot',camp:null,gank:null};me.skill=1}__dr.G.speed=1})()`);
 await wait(15000);await st('15초');console.log('멈칫',JSON.stringify(await ev(`_h.splice(0)`)));
 await ev(`__dr.G.speed=6`);for(let i=0;i<40;i++){await wait(6000);if(i%4===0){await st('진행');console.log('멈칫',JSON.stringify((await ev(`_h.splice(0)`)).slice(0,12)))}if(i===12||i===22)await shot('full'+i);if(await ev(`__dr.UI.mode==='end'`))break}
 await wait(2500);await st('끝');await shot('full_end');
 await ev(`document.querySelector('[data-a=menu]').click()`);await wait(1500);await ev(`__dr.G.start({ch:'nox'})`);await wait(2500);await st('두 번째 판')}
