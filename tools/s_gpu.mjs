// 그래픽 단계별로 드는 시간
export default async({ev,wait,cmd})=>{await cmd('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:2,mobile:false});await wait(500);
 await ev(`__dr.G.start({ch:'igna'});__dr.G.hold=true;__dr.run(200);__dr.CAM.x=__dr.CAM.tx=60;__dr.CAM.z=__dr.CAM.tz=60;__dr.ME.x=__dr.ME.px=56;__dr.ME.z=__dr.ME.pz=63;__dr.PP.scale=.68;dispatchEvent(new Event('resize'))`);await wait(500);
 console.log(JSON.stringify(await ev(`(async()=>{const R=__dr.renderer,gl=R.getContext(),px=new Uint8Array(4),o={};let t=100;const fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const T=n=>{const a=[];for(let i=0;i<24;i++){const s=performance.now();__dr.draw(.016,t+=.016);fin();a.push(performance.now()-s)}a.sort((x,y)=>x-y);o[n]=+a[12].toFixed(1)+'ms '+R.info.render.triangles+'면 '+R.info.render.calls+'회'};
 T('a');T('전부');R.shadowMap.autoUpdate=false;T('그림자 갱신 없음');const G=__dr.World.grp,k=G.children.slice();
 const size=k.map(c=>[c,(c.geometry?.index?.count||0)/3*(c.count||1)]).sort((x,y)=>y[1]-x[1]).slice(0,10);for(const[c,n]of size.slice(0,6)){const v=c.visible;c.visible=false;T('빼기 '+(c.name||c.type)+' '+(n|0));c.visible=v}
 G.visible=false;T('전장 없음');G.visible=true;const cv=document.querySelector('#hud');cv.style.display='none';T('HUD 없음');return o})()`),null,1))}
