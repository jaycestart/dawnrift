// 장면 요소를 하나씩 꺼 보며 GPU 시간을 잰다
export default async({ev,shot,wait,cmd})=>{await cmd('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:2,mobile:false});await wait(500);
 await ev(`__dr.G.start({ch:'igna'});__dr.G.hold=true;__dr.run(200);__dr.CAM.x=__dr.CAM.tx=60;__dr.CAM.z=__dr.CAM.tz=60;__dr.ME.x=__dr.ME.px=56;__dr.ME.z=__dr.ME.pz=63`);await wait(500);
 const r=await ev(`(async()=>{const R=__dr.renderer,gl=R.getContext(),px=new Uint8Array(4),o=[];const fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);let t=100;
 const T=(n,k=9)=>{__dr.draw(.016,t+=.016);fin();const a=[];for(let i=0;i<k;i++){const q=performance.now();__dr.draw(.016,t+=.016);fin();a.push(performance.now()-q)}a.sort((x,y)=>x-y);o.push(n+' '+a[k>>1].toFixed(1))};
 T('기본');T('기본2');
 const sun=[];__dr.scene.traverse(x=>{if(x.isDirectionalLight)sun.push(x)});const su=sun.find(x=>x.castShadow);o.push('shadow '+su?.shadow.mapSize.x+' inter '+R.info.render.triangles);
 R.shadowMap.autoUpdate=false;T('그림자 갱신 끔');R.shadowMap.autoUpdate=true;
 for(const c of __dr.scene.children){if(!c.visible||!c.material||!c.material.isShaderMaterial)continue;c.visible=false;const g=c.geometry;const k=(c.name||c.type)+':'+(c.material?.type||'')+':'+(g?(g.index?g.index.count:g.attributes.position?.count)/3|0:c.children.length)+'x'+(c.count||1);T(k+c.material.fragmentShader.slice(0,90)+c.scale.x,9);T('  켬',5);c.visible=true}
 T('기본3');return o})()`);console.log(r.join('\n'))}
