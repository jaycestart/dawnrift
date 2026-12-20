export default async({ev,shot,wait})=>{await ev('__dr.G.hold=true');await wait(300);await ev('for(let i=0;i<40;i++)__dr.draw(.05,2+i*.05)');await shot('menu');
 await ev(`document.querySelector('[data-a=play]').click();for(let i=0;i<60;i++)__dr.draw(.05,5+i*.05)`);await shot('select');for(const c of ['bron','nox','serena','ragna']){await ev(`document.querySelector('[data-ch=${c}]').click();for(let i=0;i<60;i++)__dr.draw(.05,9+i*.05)`);await shot('sel_'+c)}
 await ev(`document.querySelector('[data-a=go]').click();__dr.run(3,1);__dr.shot()`);await shot('start');
 await ev(`__dr.SHOP.show(true)`);await wait(300);await shot('shop');await ev(`__dr.SHOP.quick();__dr.SHOP.show(false)`);}
