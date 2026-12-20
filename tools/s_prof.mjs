export default async({ev,shot,wait,cmd})=>{const D=+(process.env.DPR||2);await cmd('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:D,mobile:false});await wait(500);
 await ev(`__dr.G.start({ch:'igna'});__dr.G.hold=true;__dr.run(200);__dr.CAM.x=__dr.CAM.tx=60;__dr.CAM.z=__dr.CAM.tz=60;__dr.ME.x=__dr.ME.px=56;__dr.ME.z=__dr.ME.pz=63`);await wait(500);
 const r=await ev(`(async()=>{const gl=__dr.renderer.getContext(),px=new Uint8Array(4),o={};const T=(n,f,k=12)=>{const a=[];for(let i=0;i<k;i++){const t=performance.now();f(i);a.push(performance.now()-t)}a.sort((x,y)=>x-y);o[n]=+a[k>>1].toFixed(1)};
 const fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);let t=100;
 T('sim',()=>{for(let i=0;i<30;i++)__dr.run(1/30)},3);o.sim/=30;
 T('draw cpu',()=>__dr.draw(.016,t+=.016));fin();T('draw+gpu',()=>{__dr.draw(.016,t+=.016);fin()});
 const i=__dr.renderer.info;o.calls=i.render.calls;o.tris=i.render.triangles;
 for(const s of[.8,.62,.4]){__dr.PP.scale=s;dispatchEvent(new Event('resize'));__dr.draw(.016,t+=.016);fin();T('gpu@'+s,()=>{__dr.draw(.016,t+=.016);fin()})}
 return o})()`);console.log(D,JSON.stringify(r));
 await cmd('Profiler.enable');await cmd('Profiler.start');await ev(`__dr.G.hold=false;new Promise(r=>setTimeout(r,5000))`);const p=(await cmd('Profiler.stop')).result.profile;const self={};const dt=p.timeDeltas;p.samples.forEach((s,i)=>self[s]=(self[s]||0)+dt[i]);const by={};for(const n of p.nodes){const k=n.callFrame.functionName+':'+n.callFrame.lineNumber;by[k]=(by[k]||0)+(self[n.id]||0)}console.log(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,22).map(([k,v])=>k+' '+(v/1000|0)).join(' | '))}
