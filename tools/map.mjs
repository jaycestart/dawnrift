import fs from 'fs';
const src=['01_util','02_map'].map(f=>fs.readFileSync(import.meta.dirname+'/../src/'+f+'.js','utf8')).join('\n');
const M=new Function(src+';return{NN,WALL,BLK,BR,CAMPS,STRUCT0,SR,rebuildBlk,findPath,MS,rot,PITS,LANES,ci,FOUNT,nearestOpen}')();
const st=M.STRUCT0.flatMap(s=>[{kind:s.k,x:s.p[0],z:s.p[1],hp:1},{kind:s.k,...M.rot(s.p),hp:1}]);M.rebuildBlk(st);
const w=M.NN*3,buf=Buffer.alloc(w*w*3);
for(let j=0;j<w;j++)for(let i=0;i<w;i++){const c=(j/3|0)*M.NN+(i/3|0);const b=M.BR[(j/6|0)*M.MS+(i/6|0)];let col=M.WALL[c]?[20,40,25]:M.BLK[c]?[250,200,60]:b?[60,200,70]:[170,160,130];buf.set(col,(j*w+i)*3)}
const dot=(x,z,c,r=5)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x*6+i|0,Z=z*6+j|0;if(X>=0&&Z>=0&&X<w&&Z<w)buf.set(c,(Z*w+X)*3)}};
M.CAMPS.forEach(c=>dot(c.x,c.z,[230,60,200]));for(const k in M.PITS)dot(...M.PITS[k].p,[255,80,0],8);
let t0=performance.now(),n=0;const a=M.FOUNT[0];
for(const c of [...M.CAMPS,{x:78.5,z:85,k:'dragon'},{x:41.5,z:35,k:'baron'},M.FOUNT[1]]){const p=M.findPath(a.x,a.z,c.x,c.z);n++;let l=0,q=a;for(const s of p){l+=Math.hypot(s.x-q.x,s.z-q.z);for(let k=0;k<1;k+=.02)dot(q.x+(s.x-q.x)*k,q.z+(s.z-q.z)*k,[60,90,255],1);q=s}const e=p[p.length-1];console.log(c.k,c.team,'len',l.toFixed(1),'end err',Math.hypot(e.x-c.x,e.z-c.z).toFixed(1))}
console.log('ms/path',(performance.now()-t0)/n);
fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from(`P6\n${w} ${w}\n255\n`),buf]));
