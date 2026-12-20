// 전장 곳곳을 게임 시점으로 찍는다 (P=이름,이름 으로 고를 수 있음)
export default async({ev,shot,wait})=>{await ev(`__dr.G.hold=true;__dr.G.start({ch:'erin',bots:1,diff:1});__dr.G.all=true;__dr.run(42);document.querySelector('#ann').style.display='none'`);
 const L={mid:[57,64,20],lane:[38,82,22],base:[22,99,24],riv:[72,79,22],top:[14,52,20],jung:[31,66,20],red:[84,38,22],redb:[98,20,24],wide:[60,62,40],close:[49,71,13]};
 for(const k of (process.env.P||Object.keys(L).join()).split(',')){const[x,z,d]=L[k];await ev(`(()=>{const C=__dr.CAM;__dr.OPT.lock=0;C.tx=C.x=${x};C.tz=C.z=${z};C.td=C.d=${d};__dr.shot();C.tx=C.x=${x};C.tz=C.z=${z};__dr.draw(.001,__dr.S.t)})()`);await shot('w_'+k)}
 console.log('err',await ev('__dr.G.err||0'),JSON.stringify(await ev('({c:__dr.renderer.info.render.calls,t:__dr.renderer.info.render.triangles})')))}
