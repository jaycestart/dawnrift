// 소스(src/*.js)와 three.js 를 한 장짜리 index.html 로 합친다. node build.mjs
import fs from 'fs';import zlib from 'zlib';
let t=fs.readFileSync('vendor/three.module.min.js','utf8');
const i=t.lastIndexOf('export{');const ex=t.slice(i+7,t.lastIndexOf('}'));
const obj=ex.split(',').map(s=>{const [a,b]=s.trim().split(/\s+as\s+/);return `${b||a}:${a}`}).join(',');
t=`const THREE=(()=>{${t.slice(0,i)};return{${obj}}})();`;
const src=fs.readdirSync('src').filter(f=>f.endsWith('.js')).sort().map(f=>`// ---- ${f}\n`+fs.readFileSync('src/'+f,'utf8')).join('\n');
// 조각한 모델(art/out/*.bin)을 한 덩어리로 묶는다
const AD='art/out/';const ix={},bf=[];let of=0;for(const f of fs.existsSync(AD)?fs.readdirSync(AD).filter(f=>/\.(bin|webp)$/.test(f)).sort():[]){const b=fs.readFileSync(AD+f),p=Buffer.alloc((4-b.length%4)%4);ix[f.replace('.bin','')]=[of,b.length];bf.push(b,p);of+=b.length+p.length}
const gz=zlib.gzipSync(Buffer.concat(bf),{level:9}).toString('base64');console.log('모델',Object.keys(ix).length,(gz.length/1048576).toFixed(1)+'MB');
const pre=`const ART=await(async()=>{const s=document.getElementById('art').textContent,b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));document.getElementById('art').remove();const ix=${JSON.stringify(ix)},d=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),im={};await Promise.all(Object.keys(ix).filter(k=>k.endsWith('.webp')).map(async k=>{im[k.slice(0,-5)]=await createImageBitmap(new Blob([new Uint8Array(d,...ix[k])],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'})}));return{ix,b:d,im}})();`;
const html=fs.readFileSync('src/template.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*ART*/',()=>gz)
 .replace('/*GAME*/',()=>(t+'\n(async()=>{"use strict";'+pre+'\n'+src+'\n})().catch(e=>{console.error(e);window.onerror(e.message)});').replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('index.html',html);console.log('index.html',(html.length/1024|0)+'KB');
