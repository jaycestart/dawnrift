// 챔피언 근접 사진 + 정글/건물
export default async({ev,shot,wait})=>{await ev('__dr.G.hold=true');await ev('for(let i=0;i<40;i++)__dr.draw(.05,2+i*.05)');await shot('menu');
 await ev(`document.querySelector('[data-a=play]').click()`);
 for(const c of ['bron','ragna','nox','urgan','igna','serena','erin','garrett','lumi','dorgan']){await ev(`document.querySelector('[data-ch=${c}]').click();for(let i=0;i<50;i++)__dr.draw(.05,5+i*.05)`);await shot('c_'+c)}}
