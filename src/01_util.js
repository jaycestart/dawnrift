// ===== 공용 수학 =====
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sat=v=>v<0?0:v>1?1:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const hyp=(x,z)=>Math.sqrt(x*x+z*z),dist=(a,b)=>hyp(a.x-b.x,a.z-b.z),dist2=(x,z,a,b)=>hyp(x-a,z-b);
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry(Date.now()|0);
const rnd=(a=1,b)=>b===undefined?rng()*a:a+rng()*(b-a),pick=a=>a[rng()*a.length|0];
const hash2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vnoise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  return lerp(lerp(hash2(ix,iy),hash2(ix+1,iy),u),lerp(hash2(ix,iy+1),hash2(ix+1,iy+1),u),v)}
const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/n};
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=sat(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1));return hyp(px-ax-dx*t,pz-az-dz*t)};
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b)};
