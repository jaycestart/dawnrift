// 열 명의 선택 화면 자세
export default async({ev,shot})=>{await ev(`document.querySelector('[data-a=play]').click()`);for(const c of ['bron','ragna','nox','urgan','igna','serena','erin','garrett','lumi','dorgan']){await ev(`document.querySelector('[data-ch=${c}]').click();for(let i=0;i<60;i++)__dr.draw(.05,9+i*.05)`);await shot('h_'+c)}}
