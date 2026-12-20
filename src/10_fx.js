// ===== 이펙트: 입자 · 바닥 문양 · 투사체 · 스킬 연출 =====
const FXG=new THREE.Group();scene.add(FXG);
// ---- 입자 ----
const ATL=(()=>{const N=1024,K=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');const cell=(i,f)=>{g.save();g.translate((i%4)*K+K/2,(i/4|0)*K+K/2);g.scale(4,4);g.beginPath();g.rect(-31,-31,62,62);g.clip();f();g.restore()};
  const rad=(r,st)=>{const q=g.createRadialGradient(0,0,0,0,0,r);st.forEach(([o,a])=>q.addColorStop(o,`rgba(255,255,255,${a})`));g.fillStyle=q;g.fillRect(-32,-32,64,64)};
  // 점마다 계산하는 그림: f(x,y)→[밝기,불투명도], x·y 는 -1~1
  const px=(i,f)=>{const n=128,q=document.createElement('canvas');q.width=q.height=n;const h=q.getContext('2d'),im=h.createImageData(n,n),d=im.data;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const[l,a]=f((x+.5)/n*2-1,(y+.5)/n*2-1),k=(y*n+x)*4,v=255*sat(l);d[k]=d[k+1]=d[k+2]=v;d[k+3]=255*sat(a)}h.putImageData(im,0,0);g.drawImage(q,(i%4)*K,(i/4|0)*K,K,K)};
  cell(0,()=>rad(30,[[0,1],[.18,.62],[.42,.22],[.7,.06],[1,0]]));cell(1,()=>{g.scale(1,.13);rad(30,[[0,1],[.45,.85],[.8,.3],[1,0]])});
  // 뭉게 연기: 위에서 빛을 받는다
  px(2,(x,y)=>{const r=Math.hypot(x,y),n=fbm(x*2.2+9,y*2.2+4,5),n2=fbm(x*2.2+9.25,y*2.2+3.6,5),a=smooth(.12,.62,(1-r)*1.05+(n-.5)*1.15)*smooth(1,.82,r);return[.62+(n-n2)*2.6-y*.16,a]});
  cell(3,()=>{g.strokeStyle='#fff';g.lineWidth=1.6;g.shadowColor='#fff';g.shadowBlur=14;g.beginPath();g.arc(0,0,22,0,TAU);g.stroke();g.stroke()});
  cell(4,()=>{g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=20;g.lineJoin='round';g.beginPath();starPts(20,8.4).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()});
  cell(5,()=>{let q=g.createLinearGradient(-8,0,8,0);q.addColorStop(0,'#fff');q.addColorStop(.48,'#fff');q.addColorStop(.52,'#8a8a8a');q.addColorStop(1,'#b8b8b8');g.fillStyle=q;g.beginPath();g.moveTo(0,-27);g.lineTo(8,2);g.lineTo(0,24);g.lineTo(-8,2);g.fill()});
  // 불꽃 혀: 밝기 = 뜨거움
  px(6,(x,y)=>{const t=(y+1)/2,w=.50*Math.pow(sat(t),.85)*(1-.45*smooth(.7,1,t)),n=fbm(x*3.4+3,y*1.5+7,4)-.5,X=x+(n*.9+.16*Math.sin(y*4.2))*(1-t*.8),q=1-Math.abs(X)/(w+.02),a=smooth(0,.5,q+n*.9)*smooth(.02,.2,t)*smooth(1,.7,t);return[sat(q*1.15-.1+n*.7)*(.30+.80*smooth(.15,.9,t)),a]});
  cell(7,()=>{g.rotate(.5);let q=g.createLinearGradient(-8,0,8,0);q.addColorStop(0,'#fff');q.addColorStop(.5,'#e8e8e8');q.addColorStop(.52,'#9a9a9a');q.addColorStop(1,'#c4c4c4');g.fillStyle=q;g.beginPath();g.moveTo(0,-24);g.quadraticCurveTo(13,-6,0,22);g.quadraticCurveTo(-13,-6,0,-24);g.fill()});
  cell(8,()=>{g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=16;for(const[w,h]of[[10,36],[36,10]]){g.beginPath();g.roundRect(-w/2,-h/2,w,h,4);g.fill()}});
  cell(9,()=>{g.strokeStyle='#fff';g.lineWidth=2.2;g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=10;for(let i=0;i<6;i++){g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-25);for(const[y,l]of[[-12,6],[-18,5]]){g.moveTo(-l,y-l*.8);g.lineTo(0,y);g.lineTo(l,y-l*.8)}g.stroke()}});
  // 십자 섬광
  px(10,(x,y)=>{const r=Math.hypot(x,y),X=Math.abs(x),Y=Math.abs(y);const a=.9*Math.exp(-r*r*26)+.95*Math.exp(-Y*Y*1400*(.2+X))*sat(1-X*1.05)+.95*Math.exp(-X*X*1400*(.2+Y))*sat(1-Y*1.05)+.25*Math.exp(-r*6);return[1,a*smooth(1,.8,Math.max(X,Y))]});
  // 흙덩이
  px(11,(x,y)=>{const a=Math.atan2(y,x),r=Math.hypot(x,y),R=.62+.16*vnoise(a*1.6+9,3)+.12*Math.cos(a*3+1),n=fbm(x*3+2,y*3+5,3);return[.45+n*.5-y*.35-x*.2,smooth(R,R-.07,r)]});
  // 뭉친 불덩이
  px(12,(x,y)=>{const r=Math.hypot(x,y),n=fbm(x*2.4+31,y*2.4+12,5),a=smooth(.1,.5,(1-r)*1.1+(n-.5)*1.3)*smooth(1,.84,r);return[sat((n-.28)*2.1+(1-r)*.28),a]});
  // 물방울
  px(13,(x,y)=>{const r=Math.hypot(x*1.25,y*.9),n=fbm(x*3.4+5,y*3.4+8,3);const a=smooth(.75,.45,r+(n-.5)*.5);return[.55+.9*smooth(.35,.05,Math.hypot(x+.18,y+.25))+(n-.5)*.5,a]});
  // 깃털
  cell(14,()=>{g.rotate(.35);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(12,-12,9,10,1.5,18);g.lineTo(1,27);g.lineTo(-1,27);g.lineTo(-1.5,18);g.bezierCurveTo(-9,10,-9,-14,0,-26);g.fill();g.strokeStyle='#9a9a9a';g.lineWidth=.9;g.beginPath();g.moveTo(0,-22);g.lineTo(0,26);for(let y=-14;y<14;y+=5){g.moveTo(0,y+4);g.lineTo(6,y-1);g.moveTo(0,y+4);g.lineTo(-6,y-1)}g.stroke()});
  // 흩어지는 잔가지 번개
  cell(15,()=>{const r=mulberry(4);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=12;g.lineCap='round';const z=(x,y,a,l,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(x,y);for(let i=0;i<5;i++){a+=(r()-.5)*1.3;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y);}g.stroke();if(w>1)z(x-Math.cos(a)*l,y-Math.sin(a)*l,a+.9,l*.6,w*.5)};z(-24,8,-.2,10,2.2)});
  const t=new THREE.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
// 빛나는 효과도 바탕을 조금 가려야 밝은 돌바닥 위에서 색이 산다 → 전부 미리 곱한 알파로 섞는다
const PREM={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
// ---- 바닥 문양 그림: 빨강 = 빛나는 선, 초록 = 어두운 바탕·그을음, 파랑 = 옅은 빛 ----
const SIG={sun:20,fire:21,ice:22,wood:23,star:24,sea:25,shade:26,wind:27,crack:28,frost:29,crater:30,gear:31,blood:32,claw:33,slab:34,rift:35};
const SIGT=(()=>{const N=2048,K=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);
  const R='#f00',G='#0f0',B='#00f';let col0=R;
  const cell=(i,f)=>{g.save();g.beginPath();g.rect((i%4)*K+2,(i/4|0)*K+2,K-4,K-4);g.clip();g.translate((i%4)*K+K/2,(i/4|0)*K+K/2);g.scale(K/2,K/2);g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';f();g.restore()};
  const pen=(c,w,b=0)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.shadowColor=c;g.shadowBlur=b*K/2};
  const ring=(r,w,a0=0,a1=TAU)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke()};
  const poly=(n,r,a=0,k=1)=>{g.beginPath();for(let i=0;i<=n;i++){const t=a+i*k/n*TAU;g[i?'lineTo':'moveTo'](Math.sin(t)*r,-Math.cos(t)*r)}g.closePath();g.stroke()};
  const each=(n,f,o=0)=>{for(let i=0;i<n;i++){g.save();g.rotate((i+o)/n*TAU);f(i);g.restore()}};
  const fillRad=(c,st,r=1)=>{const q=g.createRadialGradient(0,0,0,0,0,r);for(const[o,a]of st)q.addColorStop(o,c.replace('A',a));g.shadowBlur=0;g.fillStyle=q;g.fillRect(-1,-1,2,2)};
  const GA='rgba(0,255,0,A)',BA='rgba(0,0,255,A)',RA='rgba(255,0,0,A)';
  // 새긴 글자처럼 보이는 획
  const glyph=(r,y,s)=>{g.beginPath();const p=[];for(let k=0;k<3+r()*2;k++)p.push([(r()*3|0)-1,(r()*4|0)-1.5]);p.forEach((q,k)=>g[k?'lineTo':'moveTo'](q[0]*s*.5,y+q[1]*s*.45));g.stroke();if(r()<.5){g.beginPath();g.arc((r()-.5)*s,y+(r()-.5)*s,s*.14,0,TAU);g.stroke()}};
  const runes=(n,y,s,seed)=>{const r=mulberry(seed);each(n,()=>glyph(r,-y,s))};
  const base=(seed,n)=>{fillRad(GA,[[0,.10],[.6,.35],[.93,.75],[.97,0]]);fillRad(BA,[[0,.05],[.7,.14],[.94,.5],[.96,0]]);pen(R,.02,.03);ring(.93,.022);ring(.765,.010);ring(.735,.005);pen(R,.011,.02);runes(n,.848,.085,seed)};
  const both=(w,f)=>{pen(B,w*4,.05);f();pen(R,w,.02);f()};
  cell(0,()=>{base(11,28);both(.012,()=>{each(8,()=>{g.beginPath();g.moveTo(-.07,-.42);g.lineTo(0,-.71);g.lineTo(.07,-.42);g.stroke()});each(8,()=>{g.beginPath();g.moveTo(0,-.46);g.lineTo(0,-.58);g.stroke()},.5)});both(.014,()=>ring(.42,.014));both(.012,()=>{g.beginPath();g.moveTo(0,-.31);g.quadraticCurveTo(.25,-.27,.25,-.05);g.quadraticCurveTo(.22,.2,0,.33);g.quadraticCurveTo(-.22,.2,-.25,-.05);g.quadraticCurveTo(-.25,-.27,0,-.31);g.stroke();g.beginPath();g.moveTo(0,-.2);g.lineTo(0,.2);g.moveTo(-.13,-.07);g.lineTo(.13,-.07);g.stroke()})});
  cell(1,()=>{base(21,24);both(.012,()=>{poly(3,.72);poly(3,.72,PI)});both(.012,()=>ring(.36,.012));both(.014,()=>each(3,()=>{g.beginPath();g.moveTo(0,-.30);g.bezierCurveTo(.15,-.14,.10,-.02,0,0);g.bezierCurveTo(-.12,-.06,-.07,-.16,0,-.30);g.stroke()}));both(.008,()=>each(6,()=>{g.beginPath();g.arc(0,-.555,.055,0,TAU);g.stroke()},.5))});
  cell(2,()=>{base(31,30);both(.013,()=>each(6,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,-.70);for(const[y,l]of[[.22,.10],[.38,.16],[.54,.12]]){g.moveTo(-l,-y-l*.75);g.lineTo(0,-y);g.lineTo(l,-y-l*.75)}g.stroke()}));both(.009,()=>poly(6,.30,PI/6))});
  cell(3,()=>{base(41,20);both(.012,()=>each(6,()=>{g.beginPath();g.moveTo(0,-.18);g.bezierCurveTo(.2,-.32,.16,-.55,0,-.70);g.bezierCurveTo(-.16,-.55,-.2,-.32,0,-.18);g.moveTo(0,-.2);g.lineTo(0,-.62);for(const y of[.3,.42]){g.moveTo(0,-y);g.lineTo(.07,-y-.08);g.moveTo(0,-y);g.lineTo(-.07,-y-.08)}g.stroke()}));both(.01,()=>{ring(.17,.01);ring(.08,.01)})});
  cell(4,()=>{base(51,24);both(.012,()=>{poly(5,.72,0,2)});both(.009,()=>{poly(5,.30,PI,1)});const r=mulberry(8);pen(R,.01,.05);each(10,i=>{const y=i%2?.60:.46;g.beginPath();starPts(i%2?.045:.06,i%2?.018:.024).forEach((p,k)=>g[k?'lineTo':'moveTo'](p[0],p[1]-y));g.fill()},.5)});
  cell(5,()=>{base(61,24);both(.012,()=>each(8,()=>{g.beginPath();g.arc(.0,-.52,.19,PI*.95,PI*1.75);g.stroke();g.beginPath();g.arc(.03,-.50,.10,PI*.9,PI*1.9);g.stroke()}));both(.012,()=>{ring(.32,.012);each(4,()=>{g.beginPath();g.moveTo(-.04,-.05);g.lineTo(0,-.30);g.lineTo(.04,-.05);g.stroke()})})});
  cell(6,()=>{base(71,26);both(.012,()=>each(4,()=>{g.beginPath();g.arc(.22,-.22,.50,PI*1.05,PI*1.62);g.stroke();g.beginPath();g.arc(.10,-.16,.42,PI*1.08,PI*1.6);g.stroke()}));both(.012,()=>{g.beginPath();g.ellipse(0,0,.24,.11,0,0,TAU);g.stroke();g.beginPath();g.ellipse(0,0,.03,.10,0,0,TAU);g.stroke()})});
  cell(7,()=>{pen(B,.03,.05);for(const[R0,w]of[[.9,.03],[.68,.022],[.46,.016]])each(3,()=>{for(let k=0;k<14;k++){const a=k/14*1.7,x=1-k/14;g.globalAlpha=x;pen(B,w*2.2*x,.04);g.beginPath();g.arc(0,0,R0-k*.008,a,a+.14);g.stroke();pen(R,w*x,.02);g.beginPath();g.arc(0,0,R0-k*.008,a,a+.14);g.stroke()}g.globalAlpha=1},R0*2);fillRad(GA,[[0,.1],[.8,.35],[1,0]])});
  // 갈라진 땅
  const crack=(seed,n,w0,len)=>{const r=mulberry(seed),L=[];const go=(x,y,a,l,w,d)=>{const s=[[x,y]];const st=5+(r()*4|0);for(let i=0;i<st;i++){a+=(r()-.5)*.95;x+=Math.cos(a)*l/st;y+=Math.sin(a)*l/st;s.push([x,y]);if(d&&r()<.42)go(x,y,a+(r()<.5?1:-1)*(.5+r()*.7),l*(.3+r()*.3),w*.6,d-1)}L.push([s,w])};for(let i=0;i<n;i++)go(0,0,(i+r()*.7)/n*TAU,len*(.7+r()*.3),w0,2);
    const dr=(c,k,b)=>{for(const[s,w]of L)for(let i=0;i<s.length-1;i++){const t=1-i/s.length*.85;pen(c,w*t*k,b);g.beginPath();g.moveTo(...s[i]);g.lineTo(...s[i+1]);g.stroke()}};return dr};
  const blot=(seed,c,r0,n,s,a)=>{const r=mulberry(seed);for(let i=0;i<n;i++){const t=r()*TAU,d=Math.sqrt(r())*r0,q=s*(.5+r());const x=Math.cos(t)*d,y=Math.sin(t)*d,G2=g.createRadialGradient(x,y,0,x,y,q);G2.addColorStop(0,c.replace('A',a));G2.addColorStop(1,c.replace('A',0));g.fillStyle=G2;g.shadowBlur=0;g.fillRect(x-q,y-q,q*2,q*2)}};
  cell(8,()=>{const d=crack(5,9,.030,.92);fillRad(GA,[[0,.55],[.45,.32],[.85,0]]);blot(3,GA,.62,60,.2,.10);d(G,2.2,.03);d(B,3,.08);d(R,.75,.02);fillRad(BA,[[0,.8],[.35,.25],[.7,0]])});
  cell(9,()=>{const r=mulberry(9);blot(6,GA,.75,90,.22,.10);blot(8,BA,.78,120,.16,.12);pen(R,.006,.015);each(13,()=>{const l=.6+r()*.33;pen(R,.009,.015);g.beginPath();g.moveTo(0,-.05);g.lineTo(0,-l);g.stroke();for(let y=.16;y<l-.04;y+=.055){const q=(l-y)*.30+.02;pen(R,.005,.012);g.beginPath();g.moveTo(-q,-y-q*.9);g.lineTo(0,-y);g.lineTo(q,-y-q*.9);g.stroke()}},r());pen(B,.03,.05);ring(.9,.02)});
  cell(10,()=>{const d=crack(17,13,.024,.97);fillRad(GA,[[0,.95],[.35,.8],[.62,.45],[.95,0]]);blot(13,GA,.8,90,.16,.16);d(G,2,.02);d(R,.8,.015);d(B,3,.06);const r=mulberry(2);for(let i=0;i<90;i++){const t=r()*TAU,q=Math.pow(r(),.8)*.6;pen(R,.004+r()*.012,.02);g.beginPath();g.arc(Math.cos(t)*q,Math.sin(t)*q,.003+r()*.01,0,TAU);g.fill()}fillRad(RA,[[0,.75],[.16,.28],[.4,0]])});
  cell(11,()=>{fillRad(GA,[[0,.15],[.9,.4],[.95,0]]);both(.016,()=>{ring(.88,.016);ring(.40,.012)});pen(R,.02,.02);each(24,i=>{g.fillRect(-.018,-.86,.036,i%6?.05:.14)});both(.012,()=>each(4,()=>{g.beginPath();g.moveTo(0,-.12);g.lineTo(0,-.66);g.moveTo(-.07,-.56);g.lineTo(0,-.48);g.lineTo(.07,-.56);g.stroke()}));both(.012,()=>each(4,()=>{g.beginPath();g.arc(0,0,.64,-.42,.42);g.stroke()},.5))});
  cell(12,()=>{base(91,22);both(.013,()=>each(2,()=>{g.save();g.rotate(.62);g.beginPath();g.moveTo(0,.62);g.lineTo(0,-.62);g.moveTo(0,-.58);g.quadraticCurveTo(.2,-.66,.32,-.52);g.quadraticCurveTo(.24,-.36,.30,-.20);g.quadraticCurveTo(.14,-.28,0,-.24);g.stroke();g.restore();g.scale(-1,1)},0));both(.01,()=>each(12,()=>{g.beginPath();g.moveTo(-.04,-.72);g.lineTo(0,-.64);g.lineTo(.04,-.72);g.stroke()},.5))});
  cell(13,()=>{for(let i=-1;i<2;i++){g.save();g.translate(i*.3,0);g.rotate(i*.12);const s=(c,w)=>{pen(c,.01,.03);g.beginPath();g.moveTo(0,-.85+Math.abs(i)*.12);g.quadraticCurveTo(w,0,0,.85-Math.abs(i)*.12);g.quadraticCurveTo(-w,0,0,-.85+Math.abs(i)*.12);g.fill()};s(G,.16);s(B,.12);s(R,.06);g.restore()}});
  cell(14,()=>{const d=crack(27,7,.034,.9);blot(23,GA,.7,90,.2,.11);d(G,2.4,.02);d(R,.5,.012)});
  // 길게 갈라진 틈 (앞으로 뻗는 스킬)
  cell(15,()=>{const r=mulberry(44);let x=0;const P=[];for(let i=0;i<=26;i++){P.push([x,1-i/13]);x=clamp(x+(r()-.5)*.28,-.22,.22)}const dr=(c,k,b)=>{for(let i=0;i<26;i++){const t=Math.sin((i+.5)/26*PI);pen(c,.12*k*(.35+.65*t),b);g.beginPath();g.moveTo(...P[i]);g.lineTo(...P[i+1]);g.stroke()}};const br=[];for(let i=2;i<25;i++)if(r()<.8){let[a,b]=P[i];const s=r()<.5?1:-1,l=[[a,b]];for(let k=0;k<4;k++){a+=s*(.08+r()*.10);b+=(r()-.65)*.12;l.push([a,b])}br.push(l)}const db=(c,w,b)=>{for(const l of br)for(let i=0;i<l.length-1;i++){pen(c,w*(1-i/4.5),b);g.beginPath();g.moveTo(...l[i]);g.lineTo(...l[i+1]);g.stroke()}};dr(G,3.4,.06);dr(G,1.7,.02);db(G,.05,.02);dr(B,1.6,.08);dr(R,.5,.03);db(R,.014,.015)});
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;return t})();
class Parts{constructor(n,add){this.n=n;this.i=0;this.a=Array.from({length:n},()=>({l:0}));this.live=0;const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.A=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.B=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.C=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);for(const x of[this.A,this.B,this.C])x.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',this.A);g.setAttribute('b',this.B);g.setAttribute('c',this.C);this.g=g;
    const m=new THREE.ShaderMaterial({...PREM,uniforms:{t:{value:ATL},cov:{value:add?.5:1}},vertexShader:`attribute vec4 a,b,c;varying vec2 vu,ve;varying vec4 vc;void main(){vec4 m=viewMatrix*vec4(a.xyz,1.);float s=sin(c.x),k=cos(c.x);vec2 q=position.xy*vec2(a.w*c.z,a.w);m.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k);gl_Position=projectionMatrix*m;vc=b;float i=floor(c.y+.5);vec2 u=position.xy*.48+.5;vu=vec2((mod(i,4.)+u.x)/4.,1.-(floor(i/4.)+1.-u.y)/4.);ve=vec2(c.w,i);}`,fragmentShader:`uniform sampler2D t;uniform float cov;varying vec2 vu,ve;varying vec4 vc;void main(){vec4 q=texture2D(t,vu);float k=q.a;vec3 C=vc.rgb;float e=ve.x;bool fire=ve.y==6.||ve.y==12.;
 if(fire||ve.y==2.){k=smoothstep(e*.8,e*.8+.42,k*(.72+.5*q.r));}
 if(fire){float h=q.r*(1.15-e*.75);C=C*(.35+1.25*h)+(C*.7+vec3(.55,.42,.22)*max(C.r,max(C.g,C.b)))*pow(h,3.)*1.1;}else C*=ve.y==2.?.50+.85*q.r:q.r;
 k*=vc.a;if(k<.004)discard;gl_FragColor=vec4(C*k,k*(fire?max(cov,.62):cov));}`});
    this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=add?6:5;scene.add(this.m)}
  emit(o){const p=this.a[this.i=(this.i+1)%this.n];p.x=o.x;p.y=o.y??1;p.z=o.z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.l=p.L=o.l||.6;p.s=o.s??.3;p.e=o.e??0;p.g=o.g||0;p.d=o.d||0;p.t=o.t||0;p.r=o.r??rnd(TAU);p.w=o.w||0;p.k=o.k||1;p.al=o.a??1;const c=o.c;p.R=c.r*(o.i||1);p.G=c.g*(o.i||1);p.B=c.b*(o.i||1);p.st=o.st||0}
  tick(dt,view){let n=0;const A=this.A.array,B=this.B.array,C=this.C.array,e=view.elements;for(const p of this.a){if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;p.vy-=p.g*dt;if(p.d){const k=Math.exp(-p.d*dt);p.vx*=k;p.vy*=k;p.vz*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03&&p.g){p.y=.03;p.vy*=-.35;p.vx*=.7;p.vz*=.7}p.r+=p.w*dt;const u=1-p.l/p.L,i=n*4;A[i]=p.x;A[i+1]=p.y;A[i+2]=p.z;A[i+3]=lerp(p.s,p.e,u);const f=u<.12?u/.12:1-(u-.12)/.88;B[i]=p.R;B[i+1]=p.G;B[i+2]=p.B;B[i+3]=p.al*f;let r=p.r,k=p.k;if(p.st){const vx=e[0]*p.vx+e[4]*p.vy+e[8]*p.vz,vy=e[1]*p.vx+e[5]*p.vy+e[9]*p.vz;r=Math.atan2(vy,vx);k=1+Math.min(p.st*hyp(vx,vy),9)}C[i]=r;C[i+1]=p.t;C[i+2]=k;C[i+3]=u;n++}this.g.instanceCount=n;this.A.needsUpdate=this.B.needsUpdate=this.C.needsUpdate=n>0;this.m.visible=n>0}}
const PA=new Parts(2200,true),PN=new Parts(900,false);
const CC={};const col=h=>CC[h]||(CC[h]=hexL(h));
// 사방으로 튀는 불티
function burst(x,y,z,h,n,o={}){const c=col(h);for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(o.up??-.2,1),s=rnd(.35,1)*(o.v||5),k=Math.sqrt(1-Math.min(1,e*e));(o.norm?PN:PA).emit({x:x+Math.cos(a)*(o.r||0)*rnd(),y,z:z+Math.sin(a)*(o.r||0)*rnd(),vx:Math.cos(a)*k*s,vy:e*s,vz:Math.sin(a)*k*s,l:rnd(.5,1)*(o.l||.6),s:(o.s||.16)*rnd(.6,1.3),e:o.e??0,c,i:o.i??2,g:o.g??7,d:o.d??2,t:o.t??0,st:o.st||0,a:o.a??1,w:o.w||0})}}
const glow=(x,y,z,h,s,l=.35,i=1.6)=>PA.emit({x,y,z,l,s,e:s*.6,c:col(h),i});
const smoke=(x,y,z,h,n,s,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(.3,1)*(o.v||1.6);PN.emit({x:x+Math.cos(a)*(o.r||.3)*rnd(),y:y+rnd(.3),z:z+Math.sin(a)*(o.r||.3)*rnd(),vx:Math.cos(a)*v,vy:rnd(.3,1.1)*(o.up||1),vz:Math.sin(a)*v,l:rnd(.6,1.2)*(o.l||1),s:s*rnd(.6,1),e:s*rnd(1.3,2),c:col(h),a:o.a??.5,d:2,t:2,w:rnd(-1,1)})}};
// ---- 번쩍이는 빛 두 개 ----
const LT=[0,1].map(()=>{const l=new THREE.PointLight(0xffffff,0,14,1.6);scene.add(l);l.userData={t:0,d:1,p:0};return l});let lti=0;
const flash=(x,y,z,h,p=60,d=.35)=>{const l=LT[lti^=1];l.color.copy(col(h));l.position.set(x,y+1,z);l.userData={t:d,d,p:p*.5}};
// ---- 바닥 문양 ----
const gPl=new THREE.PlaneGeometry(2,2).rotateX(-PI/2),gPd=new THREE.PlaneGeometry(2,2,26,26).rotateX(-PI/2);
const hgTex=(()=>{const n=NN+1,t=new THREE.DataTexture(HG,n,n,THREE.RedFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const DFS=`varying vec2 v;uniform vec3 c;uniform float p,a,k,T,q,cv;uniform sampler2D uNoise,uSig;
#define PI 3.14159265
float rg(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
void main(){float r=length(v),an=atan(v.x,v.y),o=0.;vec3 C=c;float nz=texture2D(uNoise,v*.4+T*.05).g;
 if(k>19.5){float i=k-20.;vec2 w=v;if(q<.5){float s=sin(T*.35),e=cos(T*.35);w=mat2(e,-s,s,e)*v*mix(1.25,1.,smoothstep(0.,.25,p));}if(max(abs(w.x),abs(w.y))>.985)discard;
  vec3 s=texture2D(uSig,(vec2(mod(i,4.),floor(i/4.))+w*.5+.5)/4.).rgb;
  if(q<.5){float rv=smoothstep(0.,.12,p*5.-abs(an)/PI);float g=(s.r*1.15+s.b*(.16+.22*nz))*rv;float A=clamp(s.r*.95+s.g*.50+s.b*.28,0.,1.)*rv;gl_FragColor=vec4((c*c*g*1.5+c*g*.35+mix(c,vec3(1.),.6)*pow(s.r,4.)*.5*rv)*a,A*a*.9);}
  else{float ex=smoothstep(r-.25,r,p*14.);float hot=pow(max(0.,1.-p*1.15),q>1.5?.55:1.6)*(.75+.5*nz);vec3 g=c*(.4+.6*c)*s.r*2.2*hot+c*c*s.b*.55*hot*hot+mix(c,vec3(1.),.5)*pow(s.r,3.)*hot*hot*1.1;gl_FragColor=vec4(g*ex*a,clamp(s.g*.86+s.r*.5,0.,1.)*ex*a);}return;}
 if(k<.5){float R=mix(.15,.95,1.-pow(1.-p,2.5));o=rg(r,R,.10*(1.1-p))*(1.-p)+smoothstep(R,R-.5,r)*step(r,R)*0.+smoothstep(R-.45,R,r)*step(r,R)*(1.-p)*.35;}
 else if(k<1.5){float e=rg(r,.96,.045);o=e+step(r,.97)*(.13+.10*smoothstep(p+.02,p-.04,r)+.5*rg(r,p,.03))*(.75+.5*nz);}
 else if(k<2.5){float t1=an+T*.6,t2=an-T*.9;o=rg(r,.95,.03)+rg(r,.80,.015)+rg(r,.45,.018);float tk=step(.86,cos(t1*12.))*step(.80,r)*step(r,.95);float pl=cos(PI/6.)/cos(mod(t2+PI/6.,PI/3.)-PI/6.);o+=tk*.7+rg(r,pl*.78,.018)+rg(r,pl*.52,.012);float p3=cos(PI/3.)/cos(mod(t1+PI/3.,PI*2./3.)-PI/3.);o+=rg(r,p3*.78,.014);o+=step(r,.95)*.10;}
 else if(k<3.5){float n=nz*.5+texture2D(uNoise,v*1.1).g*.5;o=smoothstep(1.,.25,r+(n-.5)*.9);C=mix(vec3(.015),c,smoothstep(.55,.8,n)*q);o*=.85;}
 else if(k<4.5){float w=q;float s=smoothstep(w,w-.25,abs(an));float sw=(an+w)/(2.*w);float R=.82;float th=.30*(1.-abs(sw*2.-1.))+.03;float hd=smoothstep(p*1.5-.55,p*1.5-.05,sw)*step(sw,p*1.5);o=smoothstep(th,0.,abs(r-R+.1))*s*hd*1.6;o+=smoothstep(.06,0.,abs(r-R-.02))*s*hd*1.5;}
 else if(k<5.5){float y=v.y*.5+.5;o=(smoothstep(.0,.08,1.-abs(v.x))*.16+rg(abs(v.x),.94,.07)*.8)*smoothstep(0.,.1,y);o+=smoothstep(.12,0.,abs(fract(y*q-T*1.4)-.5+abs(v.x)*.35))*.16;o*=smoothstep(1.,.97,y)*.9+.1;}
 else if(k<6.5){float in1=step(abs(an),q);o=in1*step(r,1.)*(.15+.6*rg(r,.97,.03)+.5*smoothstep(.035,0.,(q-abs(an))*r));}
 else if(k<7.5){float s=sin(an*3.+r*9.+T*9.)*.5+.5;o=step(r,1.)*(s*smoothstep(1.,.2,r)*.75+rg(r,.95,.05)*.8+.12);o*=.6+.6*nz;}
 else if(k<8.5){float cr=abs(texture2D(uNoise,v*.55).g-texture2D(uNoise,v*.55+.31).b);o=smoothstep(1.,.8,r)*(.28+.7*smoothstep(.06,0.,cr)+.3*nz)+rg(r,.95,.05)*.6;}
 else if(k>9.5&&k<10.5){float e=1.-pow(1.-p,3.),R=mix(.80,.16,e),a4=mod(an+q*PI*.25,PI*.5)-PI*.25;vec2 m=r*vec2(sin(a4),cos(a4));float x=abs(m.x),y=m.y-R,aa=.035;float s=smoothstep(-aa,aa,y-x*1.05)*smoothstep(aa,-aa,y-.26-x*.15)*smoothstep(-aa,aa,.30-(y-x*1.05));o=s*1.3+rg(r,mix(.5,.1,e),.05)*.5*(1.-e);C=mix(c,vec3(1.),.25*s);}
 else if(k>11.5&&k<12.5){float y=v.y*.5+.5,X=abs(v.x)*1.6,hy=1.-p,aa=fwidth(X)*1.5+.01;if(y<hy){o=step(X,1.)*(.10+.16*y)+smoothstep(.10+aa,0.,abs(X-.95))*.95*smoothstep(0.,.12,y);float ch=fract(y*q-X*.16-T*1.5);o+=step(X,.8)*smoothstep(.2,0.,abs(ch-.5))*.20*smoothstep(0.,.3,y);}else{float l=1.6*(1.-y)/p;o=smoothstep(aa,-aa,X-l)*(.34+.5*smoothstep(.26+aa,0.,l-X))+smoothstep(.02,0.,abs(y-hy)*p*4.)*step(1.,X)*step(X,1.6)*.6;}}
 else if(k>12.5&&k<13.5){float w=q>=1.?.03:q;o=smoothstep(w,0.,abs(r-1.+w))+smoothstep(w*.5,0.,abs(r-1.+w*3.2))*.45+smoothstep(.45,1.,r)*step(r,1.-w)*.10;float s=abs(fract(an/(2.*PI)*24.+T*.06)-.5);o+=step(s,.06)*step(1.-w*5.5,r)*step(r,1.-w*3.2)*.8;}
 else if(k>13.5&&k<14.5){float t1=an+T*.5;o=rg(r,.95,.045)+rg(r,.84,.018)*.7+step(r,.95)*(.10+.14*r*r)+rg(r,.07,.03);float s=abs(fract(t1/(2.*PI)*8.)-.5);o+=step(s,.16)*rg(r,.90,.035)*.7;float cr=min(abs(v.x),abs(v.y));o+=smoothstep(.022,0.,cr)*step(.07,r)*step(r,.24)*.8;}
 else if(k>14.5){float a4=mod(an+T*.5,PI*.5)-PI*.25;o=smoothstep(.07,0.,abs(r-.86))*smoothstep(.40,.34,abs(a4))+smoothstep(.34,.0,abs(a4))*smoothstep(.0,.03,r-.70-abs(a4)*.3)*smoothstep(.03,0.,r-.80)*.9;}
 else{float w=q>=1.?.04:q;o=rg(r,1.-w,w)+step(r,1.)*.06;}
 float A=clamp(o*a,0.,1.);gl_FragColor=vec4(C*1.6*A,A*cv);}`;
const DM=[];
function decal(x,z,r,k,h,l,o={}){let m=DM.find(q=>!q.visible);if(!m){m=new THREE.Mesh(gPd,new THREE.ShaderMaterial({...PREM,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{uSig:{value:SIGT},cv:{value:1},c:{value:new THREE.Color},p:{value:0},a:{value:1},k:{value:0},T:U.uTime,q:{value:1},uNoise:U.uNoise,hg:{value:hgTex},flt:{value:0}},vertexShader:'varying vec2 v;uniform sampler2D hg;uniform float flt;float H(ivec2 i){return texelFetch(hg,clamp(i,ivec2(0),ivec2(240)),0).r;}void main(){v=vec2(position.x,-position.z);vec4 w=modelMatrix*vec4(position,1.);if(flt<.5){vec2 p=w.xz*2.;ivec2 i=ivec2(floor(p));vec2 f=fract(p);float h=mix(mix(H(i),H(i+ivec2(1,0)),f.x),mix(H(i+ivec2(0,1)),H(i+ivec2(1,1)),f.x),f.y);w.y+=max(h,-.17)+.05;}gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:DFS}));m.renderOrder=3;FXG.add(m);DM.push(m)}
  const u=m.material.uniforms;m.visible=true;u.cv.value=k===3||o.norm?1:.45;u.flt.value=o.y===undefined?0:1;m.frustumCulled=false;m.position.set(x,(o.y??0)+.07+DM.indexOf(m)*.0008,z);m.rotation.y=o.dir===undefined?0:o.dir+PI;m.scale.set(o.w??r,1,r);u.c.value.copy(col(h));u.k.value=k;u.p.value=0;u.a.value=o.a??1;u.q.value=o.q??1;m.D={t:0,l,a:o.a??1,fi:o.fi??.06,fo:o.fo??.25,prog:o.prog,follow:o.follow,hold:o.hold,spin:o.spin};return m}
const killDecal=m=>{if(m&&m.D)m.D.l=Math.min(m.D.l,m.D.t+.2)};
function tickDecals(dt){for(const m of DM){if(!m.visible)continue;const D=m.D;D.t+=dt;if(D.t>=D.l){m.visible=false;m.D={};continue}const u=m.material.uniforms,q=D.t/D.l;u.p.value=D.prog?sat(D.t/D.prog):q;u.a.value=D.a*Math.min(1,D.t/D.fi)*sat((D.l-D.t)/D.fo);if(D.follow){const w=D.follow.view;if(w){m.position.x=w.x;m.position.z=w.z}}}}
// ---- 잠깐 사는 메시 (검, 운석, 얼음 조각 …) ----
const TM=[];const addTM=(m,l,f)=>{FXG.add(m);TM.push({m,t:0,l,f});return m};
function tickTM(dt){for(let i=TM.length-1;i>=0;i--){const o=TM[i];o.t+=dt;if(o.t>=o.l){FXG.remove(o.m);o.f&&o.f(o.m,1,o.l,true);TM.splice(i,1)}else o.f&&o.f(o.m,o.t/o.l,o.t)}}
const GMAT=partMat({ds:1,fow:false}),gmesh=g=>{const m=new THREE.Mesh(g,GMAT);m.castShadow=true;return m};
const FG={};const fgeo=(k,f)=>FG[k]||(FG[k]=(()=>{const b=new GB();f(b);return b.geo()})());
const G_BLADE=()=>fgeo('gsw',b=>{b.add(gExt('bigbl',blade(4.2,.42,.22),.16,.06),TX(0,0,0,PI,0,0),'#cfe0ff',{e:.9,m:.7,r:.25,c2:'#fff2c0'});b.add(gExt('bigin',blade(3.4,.13,.2),.24,.02),TX(0,-.2,0,PI,0,0),'#ffd86a',{e:2.6});b.add(gBox(.2),TX(0,.1,0,0,0,0,1.7,.26,.34),'#e0b65c',{m:.9,r:.3,e:.3});b.add(gCyl(.1,.1,8),TX(0,.65,0,0,0,0,1,1,1),'#3a4a7a',{});b.add(gSph(),TX(0,1.2,0,0,0,0,.2),'#8fd0ff',{e:3})});
const G_METEOR=()=>fgeo('met',b=>{b.add(blob(1.25,2,.7,3),TX(),'#3a1a12',{r:1,c2:'#ff6a1a'});b.add(blob(1.16,2,.9,8),TX(),'#ff8a2a',{e:3})});
const G_ICE=s=>fgeo('ice'+s,b=>{const r=mulberry(s);for(let i=0;i<7;i++){const a=r()*TAU,d=r()*.35;b.add(gCone(5),TX(Math.cos(a)*d,.45,Math.sin(a)*d,Math.sin(a)*d*1.2,r()*3,-Math.cos(a)*d*1.2,.14+r()*.1,.8+r()*.8,.14+r()*.1),'#dff6ff',{e:.55,r:.1,m:.2,c2:'#5ab4e8'})}});
const G_ROCKS=s=>fgeo('rk'+s,b=>{const r=mulberry(s);for(let i=0;i<5;i++)b.add(gCone(5),TX((r()-.5)*.6,.2,(r()-.5)*.6,(r()-.5)*.8,r()*3,(r()-.5)*.8,.2+r()*.14,.6+r()*.7,.2+r()*.14),'#9a8468',{r:1,c2:'#4a3a2a'})});
function spikes(x,z,geoF,n,r0,r1,l=.9,sc=1){for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.4),r=lerp(r0,r1,Math.sqrt(rnd())),m=gmesh(geoF(1+(i%4)));const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,s=sc*rnd(.7,1.2);m.position.set(X,unitY(X,Z),Z);m.rotation.y=rnd(TAU);addTM(m,l+rnd(.3),(q,u,t)=>{const k=Math.min(1,t*12)*(1-smooth(.7,1,u));q.scale.set(s*k,s*k,s*k)})}}
// ---- 투사체 모양 ----
const PV={
 arrow:{g:()=>fgeo('arr',b=>{b.add(gCyl(.018,.018,5),TX(0,0,0,PI/2,0,0,1,.9,1),'#e8d8b0',{e:.6});b.add(gCone(4),TX(0,0,.5,PI/2,0,0,.05,.18,.05),'#ffffff',{e:1.5});for(const s of[0,1.57])b.add(gBox(.05),TX(0,0,-.4,0,0,s,.14,.01,.16),'#8fffc0',{e:1.2})}),tr:['#a6ffd0',.1,1]},
 arrow2:{g:()=>PV.arrow.g(),tr:['#ffe9a0',.16,2]},
 storm:{g:()=>fgeo('stm',b=>{b.add(gCone(6),TX(0,0,.5,PI/2,0,0,.22,1.4,.22),'#e6fff2',{e:3});for(let i=0;i<3;i++)b.add(gTor(.12,18,5),TX(0,0,-.1-i*.4,0,0,0,.35+i*.14),'#7dffd0',{e:2})}),tr:['#8fffd8',.5,5],sc:1.3,light:'#8fffd8',spin:1},
 bullet:{g:()=>fgeo('bul',b=>b.add(gSph(),TX(0,0,0,0,0,0,.05,.05,.3),'#ffd88a',{e:5})),tr:['#ffb04a',.09,1]},
 slug:{g:()=>fgeo('slg',b=>{b.add(gSph(),TX(0,0,0,0,0,0,.13,.13,.8),'#ffe9b0',{e:6})}),tr:['#ff9a3a',.3,3],light:'#ffb04a'},
 fire:{g:()=>fgeo('fr',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.13),'#ffc04a',{e:5})),tr:['#ff7a2a',.2,1]},
 fireball:{g:()=>fgeo('fb',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.3),'#ffd86a',{e:5})),tr:['#ff6a1a',.55,4],light:'#ff8a3a'},
 chain:{g:()=>fgeo('chn',b=>{for(let i=0;i<7;i++)b.add(gTor(.3,10,5),TX(0,0,-i*.22,i%2?PI/2:0,0,i%2?0:PI/2,.13,.17,.13),'#ff9a4a',{e:3});b.add(gCone(4),TX(0,0,.28,PI/2,0,0,.16,.42,.16),'#ffd06a',{e:4})}),tr:['#ff5a2a',.3,2]},
 ice:{g:()=>fgeo('ic',b=>b.add(gIco(0),TX(0,0,0,0,0,0,.09,.09,.22),'#d0f4ff',{e:3})),tr:['#8fdcff',.14,1]},
 icelance:{g:()=>fgeo('il',b=>{b.add(gCone(5),TX(0,0,.5,PI/2,0,0,.2,1.5,.2),'#f0fcff',{e:1.8});b.add(gCone(5),TX(0,0,-.45,-PI/2,0,0,.2,.5,.2),'#8fdcff',{e:1.4});for(let i=0;i<4;i++){const a=i*PI/2;b.add(gCone(4),TX(Math.cos(a)*.16,Math.sin(a)*.16,-.25,-PI/2-Math.sin(a)*.5,0,0,.06,.45,.06),'#bff0ff',{e:1.5})}}),tr:['#9fe8ff',.32,3],light:'#8fdcff',spin:1},
 star:{g:()=>fgeo('st',b=>b.add(gExt('ps',starPts(.2,.09),.05,.02),TX(0,0,0,0,PI/2,0),'#ffe9a0',{e:3.5})),tr:['#ffc8ff',.14,1],spin:1},
 bigstar:{g:()=>fgeo('bst',b=>{b.add(gExt('ps2',starPts(.5,.22),.14,.05),TX(0,0,0,0,PI/2,0),'#ffe27a',{e:3});b.add(gTor(.06,24,5),TX(0,0,0,0,PI/2,0,.6),'#ffb8ff',{e:2.5})}),tr:['#ffd9ff',.4,4],light:'#ffc8ff',spin:1},
 galaxy:{g:()=>fgeo('gal',b=>{for(let i=-5;i<=5;i++)b.add(gIco(0),TX(i*.28,Math.cos(i*.3)*.5,-Math.abs(i)*.14,0,0,i,.14+.06*(i%2?0:1),.3,.14),i%2?'#ffc8ff':'#9fb8ff',{e:3})}),tr:['#d0a8ff',.5,7],wide:1.4,light:'#d0a8ff'},
 axe:{g:()=>fgeo('axp',b=>{b.add(gCyl(.04,.05,6),TX(0,0,0,0,0,0,1,1.1,1),'#53341f',{});b.add(gExt('axpb',axeHead,.07,.03),TX(0,.4,0,0,0,0,1.3),'#e0e6f0',{m:.8,r:.3,e:.3});b.add(gExt('axpb2',axeHead,.07,.03),TX(0,.4,0,0,PI,0,1.3),'#ff8a6a',{m:.6,r:.3,e:.6})}),tr:['#ff6a4a',.3,2],tum:1},
 knife:{g:()=>fgeo('knf',b=>b.add(gExt('knb',blade(.7,.07),.03,.012),TX(0,0,-.3,PI/2,0,0),'#c8fff0',{e:1.4,m:.6,r:.3})),tr:['#8a5aff',.14,1]},
 anchor:{g:()=>fgeo('anp',b=>{b.add(gCyl(.07,.07,8),TX(0,0,0,PI/2,0,0,1,1.2,1),'#8a98a6',{m:.8,r:.4,e:.1});b.add(gTor(.12,20,6,PI),TX(0,0,.2,PI/2,0,0,.5,.42,.6),'#8a98a6',{m:.8,r:.4,e:.1});b.add(gSph(),TX(0,0,.4,0,0,0,.13),'#5ae6f0',{e:4})}),tr:['#5ae6f0',.26,2],light:'#5ae6f0'},
 tbolt:{g:t=>fgeo('tb'+t,b=>b.add(gIco(1),TX(0,0,0,0,0,0,.22),TC[t]||'#fff',{e:6})),tr:[null,.4,3],light:1},
 mbolt:{g:t=>fgeo('mb'+t,b=>b.add(gIco(0),TX(0,0,0,0,0,0,.09),t?'#ff8a4a':'#6ad0ff',{e:5})),tr:[null,.1,.5]},
 mball:{g:()=>fgeo('mbl',b=>b.add(gSph(),TX(0,0,0,0,0,0,.15),'#3a3a44',{r:.4,m:.6})),tr:['#888888',.16,1],norm:1},
 spit:{g:()=>fgeo('spt',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.2),'#b86aff',{e:2.5})),tr:['#a05aff',.25,2]},
 feather:{g:()=>fgeo('fth',b=>b.add(gCone(4),TX(0,0,0,PI/2,0,0,.05,.5,.05),'#ffc07a',{e:1.4})),tr:['#ff7a4a',.08,.5]},
 acid:{g:()=>fgeo('acd',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.36),'#c07aff',{e:3})),tr:['#8affc0',.5,4],light:'#b06aff'},
 dfire:{g:()=>fgeo('dfr',b=>b.add(gIco(1),TX(0,0,0,0,0,0,.3),'#ffd08a',{e:4})),tr:['#ff8a3a',.5,4],light:'#ff8a3a'},
 bolt:{g:()=>PV.fire.g(),tr:['#ffffff',.1,1]}};
const PM=new Map;
function projMesh(p){const d=PV[p.vis]||PV.bolt,m=gmesh(d.g(p.team));m.castShadow=false;const c=d.tr[0]||(p.team?'#ff6a4a':'#5ab4ff');const o={p,m,d,c,x:p.x,z:p.z,acc:0};if(d.sc)m.scale.setScalar(d.sc);if(p.rope){const g=new THREE.CylinderGeometry(.045,.045,1,5).rotateX(PI/2).translate(0,0,.5);o.rope=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x7fd8e0}));FXG.add(o.rope)}FXG.add(m);projStart(o,p,m,c);PM.set(p.id,o)}
function tickProjMeshes(dt,al,t,me){for(const[id,o]of PM){const p=o.p;if(p.dead){if(o.rib){if(o.lx!==undefined){const h=p.homing&&p.homing.view?p.homing:p;RIB.push(o.rib,h.x,o.ly,h.z)}o.rib.on=false;o.rib=null}if(o.end===undefined){o.end=0;if(p.homing&&p.homing.view){p.x=p.homing.x;p.z=p.homing.z}}FXG.remove(o.m);if(o.rope){const h=[...p.hit][0];if(h&&h.alive&&h.dash&&o.end<.7){o.end+=dt;ropeTo(o.rope,p.c,h.view||h,.8);continue}FXG.remove(o.rope)}PM.delete(id);continue}
    const x=lerp(p.ox,p.x,al),z=lerp(p.oz,p.z,al);let y=p.y;if(p.homing){const D=hyp(p.homing.x-x,p.homing.z-z);if(o.D===undefined)o.D=Math.max(D,1);const th=p.homing.hy||1.1;y=lerp(th,p.y,sat(D/o.D))}y+=unitY(x,z);const v=p.team===me||!!S&&seen(me,x,z);o.m.visible=v;o.m.position.set(x,y,z);o.m.rotation.set(0,Math.atan2(p.dx,p.dz),0);if(o.d.tum)o.m.rotation.set(t*-18,Math.atan2(p.dx,p.dz),0,'YXZ');else if(o.d.spin)o.m.rotateZ(t*9);
    if(o.rope){o.rope.visible=v;ropeTo(o.rope,p.c,{x,z},.9)}
    if(o.rib&&v){o.lx=x;o.ly=y;RIB.push(o.rib,x,y,z)}{const hs=v&&HALO[p.vis];if(hs)PA.emit({x,y,z,l:.05,s:hs,e:hs,c:col(o.c),i:.5,a:.5})}
    if(v){o.acc+=dt*(o.d.tr[2]||1)*(o.rib?20:34);while(o.acc>1){o.acc--;const w=(o.d.wide||0)*rnd(-1,1),s=o.d.tr[1]*rnd(.5,.9);(o.d.norm?PN:PA).emit({x:x+p.dz*w+rnd(-.06,.06),y:y+rnd(-.06,.06),z:z-p.dx*w+rnd(-.06,.06),vx:rnd(-.5,.5),vy:rnd(-.2,.6),vz:rnd(-.5,.5),l:rnd(.16,.38),s,e:0,c:col(o.c),i:1.6,a:o.d.norm?.4:.8,t:o.d.norm?2:0})}
      if(o.d.light&&(o.lt=(o.lt||0)-dt)<=0){o.lt=.12;flash(x,y,z,o.c,14,.2)}}}}
function ropeTo(m,a,b,y){const A=a.view||a,dx=b.x-A.x,dz=b.z-A.z;m.position.set(A.x,unitY(A.x,A.z)+y,A.z);m.rotation.y=Math.atan2(dx,dz);m.scale.z=hyp(dx,dz);m.visible=true}
// ---- 장판 ----
const ZM=new Map;const ELC={fire:'#ff6a1a',earth:'#d8a03a',wind:'#9fffe8',sea:'#4ac8ff',baron:'#b06aff'};
function zoneStart(z,me){const foe=z.team!==me,o={z,d:[],m:[],acc:0};ZM.set(z.id,o);const warn=(h)=>o.d.push(decal(z.x,z.z,z.r,1,foe?'#ff3a2a':h,z.delay+.08,{prog:z.delay,fo:.08}));
  ZV[z.vis]&&ZV[z.vis](o,z,foe?'#ff4a32':ZC[z.vis]||'#ffffff');
  switch(z.vis){
    case'judge':{warn('#ffd86a');const m=gmesh(G_BLADE());m.position.set(z.x,16,z.z);addTM(m,z.delay+1.1,(q,u,t)=>{const k=t/z.delay;q.position.y=k<1?lerp(18,4,ease(sat((k-.45)/.55))):4-Math.max(0,t-z.delay-.6)*8;q.rotation.y=t<z.delay?t*3:q.rotation.y});break}
    case'pillar':warn('#ff8a2a');o.em=()=>PA.emit({x:z.x+rnd(-1,1)*z.r*.8,y:.1,z:z.z+rnd(-1,1)*z.r*.8,vy:rnd(1,3),l:.4,s:.16,c:col('#ff9a3a'),i:2,t:6,r:0});break;
    case'meteor':{warn('#ffb04a');const m=gmesh(G_METEOR());addTM(m,z.delay,(q,u)=>{const k=u*u;q.position.set(z.x+(1-k)*9,lerp(24,.6,k),z.z-(1-k)*9);if(o.rib){RIB.push(o.rib,q.position.x,q.position.y,q.position.z);if(u>=.97)o.rib.on=false}q.rotation.x+=.1;q.rotation.z+=.07;for(let i=0;i<3;i++)PA.emit({x:q.position.x+rnd(-.6,.6),y:q.position.y+rnd(-.6,.6),z:q.position.z+rnd(-.6,.6),vx:rnd(1,3),vy:rnd(2,4),vz:rnd(-3,-1),l:.5,s:1.2,e:.5,c:col(rnd()<.5?'#ff6a1a':'#ffb03a'),i:1.3,t:12,w:rnd(-2,2)})});o.after=1;break}
    case'statue':{const M=champModel('serena');M.mat.userData.u.uTint.value.set(.55,.86,1,.75);M.g.position.set(z.x,unitY(z.x,z.z),z.z);M.g.rotation.y=z.face;poseHum(M,{sp:0},1,0);addTM(M.g,z.delay);break}
    case'blizzard':o.em=()=>{for(let i=0;i<3;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*z.r;PA.emit({x:z.x+Math.cos(a)*r+1,y:rnd(3,5),z:z.z+Math.sin(a)*r,vx:-4,vy:-8,vz:2,l:.5,s:rnd(.1,.2),e:.06,c:col('#dff6ff'),i:1.5,t:rnd()<.4?9:1,st:rnd()<.5?.25:0})}if(rnd()<.3)PN.emit({x:z.x+rnd(-1,1)*z.r*.7,y:.5,z:z.z+rnd(-1,1)*z.r*.7,vx:rnd(-2,2),l:.9,s:.8,e:1.8,c:col('#cfeeff'),a:.18,t:2})};break;
    case'vortex':o.d.push(decal(z.x,z.z,z.r,7,'#3ad8e8',z.dur+.3,{follow:z.c}),decal(z.x,z.z,z.r*.6,7,'#bff8ff',z.dur+.2,{follow:z.c}));o.em=()=>{for(let i=0;i<3;i++){const a=rnd(TAU),r=z.r*rnd(.5,1);PA.emit({x:z.x+Math.cos(a)*r,y:rnd(.1,1.4),z:z.z+Math.sin(a)*r,vx:-Math.cos(a)*5-Math.sin(a)*7,vz:-Math.sin(a)*5+Math.cos(a)*7,l:.45,s:.2,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.6,st:.1})}};break;
    case'wild':o.em=()=>{if(rnd()<.6){const a=rnd(TAU);PN.emit({x:z.x+Math.cos(a)*z.r*.8,y:.2,z:z.z+Math.sin(a)*z.r*.8,vx:-Math.sin(a)*3,vy:rnd(1,2.4),vz:Math.cos(a)*3,l:.8,s:.13,e:.08,c:col(rnd()<.5?'#8ae05a':'#c8f07a'),t:7,w:5})}PA.emit({x:z.x+rnd(-1,1)*2,y:.1,z:z.z+rnd(-1,1)*2,vy:2,l:.5,s:.12,c:col('#a6ff7a'),i:1.5})};break;
    case'trap':{if(foe)o.hide=1;const m=gmesh(fgeo('trp',b=>{b.add(gCyl(.5,.55,10),TX(0,.04,0,0,0,0,1,.08,1),'#59606c',{m:.8,r:.4});b.add(gSph(),TX(0,.1,0,0,0,0,.16,.08,.16),'#ffb04a',{e:2.5});for(let i=0;i<10;i++){const a=i/10*TAU;b.add(gCone(4),TX(Math.cos(a)*.48,.2,Math.sin(a)*.48,Math.sin(a)*.5,0,-Math.cos(a)*.5,.06,.3,.06),'#c9d3e0',{m:.9,r:.3})}}));m.position.set(z.x,unitY(z.x,z.z),z.z);FXG.add(m);o.m.push(m);break}
    case'shell':warn('#ffb04a');{const m=gmesh(fgeo('shl',b=>{b.add(gSph(),TX(0,0,0,0,0,0,.2,.5,.2),'#59606c',{m:.8,r:.4});b.add(gCone(6),TX(0,.5,0,0,0,0,.2,.4,.2),'#ff8a2a',{e:3})}));addTM(m,z.delay,(q,u)=>{q.position.set(z.x,lerp(20,.3,u*u),z.z);if(o.rib){RIB.push(o.rib,z.x,q.position.y,z.z);if(u>=.95)o.rib.on=false}})}break;
    case'dfirez':warn('#ff8a3a');break;case'acidz':warn('#b06aff');o.em=()=>PA.emit({x:z.x+rnd(-1,1)*1.2,y:.1,z:z.z+rnd(-1,1)*1.2,vy:rnd(1,2.5),l:.4,s:.16,c:col('#8affc0'),i:1.6});break;
    default:warn('#ffffff')}}
function tickZoneVis(dt,me){for(const[id,o]of ZM){const z=o.z,v=z.team===me||z.team===2||seen(me,z.x,z.z);for(const m of o.m){m.visible=!o.hide&&v;if(o.hide&&S.champs.some(c=>c.team===me&&c.alive&&hyp(c.x-z.x,c.z-z.z)<3.5))m.visible=true}
    if(z.dead){for(const m of o.m)FXG.remove(m);if(z.vis==='dfirez')FX.explode({x:z.x,z:z.z,r:z.r,c:ELC[z.el]||'#ff8a3a'});if(z.vis==='acidz')FX.explode({x:z.x,z:z.z,r:z.r,c:'#a05aff'});if(z.vis==='vortex'||z.vis==='wild')o.d.forEach(killDecal);ZM.delete(id);continue}
    if(o.em&&v){o.acc+=dt*30;while(o.acc>1){o.acc--;o.em()}}if(o.after&&z.on&&v){for(let i=0;i<2;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*z.r;PA.emit({x:z.x+Math.cos(a)*r,y:.1,z:z.z+Math.sin(a)*r,vy:rnd(1,3),l:rnd(.3,.7),s:rnd(.2,.45),e:.05,c:col(rnd()<.5?'#ff6a1a':'#ffb03a'),i:1.4,t:6,r:0})}}}}
// ---- 이름 붙은 연출 ----
let slashArc=(x,z,dir,r,h,o={})=>decal(x,z,r,4,h,o.l||.26,{dir,q:o.q||1.5,y:unitY(x,z)+(o.y??.75),fo:.1,fi:.01});
const FX={
 impact(p){glow(p.x,1,p.z,p.c,1.5,.2,2);burst(p.x,1,p.z,p.c,12,{v:7,s:.12,st:.12,l:.35});decal(p.x,p.z,1.5,0,p.c,.35)},
 nova(p){decal(p.x,p.z,p.r*1.1,0,p.c,.5);decal(p.x,p.z,p.r,2,p.c,.5);burst(p.x,.4,p.z,p.c,26,{v:8,s:.2,r:p.r*.6,up:.1});flash(p.x,1,p.z,p.c,50);CAMS.add(.18,p)},
 guard(p){decal(p.u.x,p.u.z,1.7,2,'#ffd27a',p.dur,{follow:p.u});glow(p.u.x,1.2,p.u.z,'#ffd27a',2.2,.4)},
 fissure(p){for(let i=1;i<9;i++){const d=p.len*i/8.5,X=p.x+p.dx*d,Z=p.z+p.dz*d;setTimeout(()=>{spikes(X,Z,G_ROCKS,2,0,.5,.7,.95);burst(X,.2,Z,p.c,5,{v:5,s:.16,up:.4});smoke(X,.1,Z,'#8a7458',1,.5)},i*18)}decal(p.x+p.dx*p.len/2,p.z+p.dz*p.len/2,p.len/2,5,p.c,.45,{dir:Math.atan2(p.dx,p.dz),w:1.1,q:4});CAMS.add(.2,p)},
 judge(p){decal(p.x,p.z,4.4,0,'#ffe9a6',.7);decal(p.x,p.z,3,3,'#ffcf5a',4,{q:1,fo:1.2});burst(p.x,.5,p.z,'#ffe08a',50,{v:13,s:.22,st:.1,up:.05,l:.8});spikes(p.x,p.z,G_ROCKS,12,1.4,2.8,1.2,1.2);smoke(p.x,.2,p.z,'#8a7a60',10,1.1,{r:2,v:4});flash(p.x,2,p.z,'#ffe08a',160,.5);glow(p.x,1.5,p.z,'#fff0c0',5,.3,2);CAMS.add(.55,p)},
 slash(p){const v=p.u.view||p.u;slashArc(v.x,v.z,p.dir,p.r*1.25,p.c,{q:p.n===2?2.6:1.5});if(p.n===2){decal(v.x,v.z,p.r,0,p.c,.4);CAMS.add(.14,v)}burst(v.x+Math.sin(p.dir)*1.5,.9,v.z+Math.cos(p.dir)*1.5,p.c,8,{v:6,s:.11,st:.12,l:.3})},
 shout(p){const v=p.u;for(let i=0;i<3;i++)setTimeout(()=>decal(v.x,v.z,p.r,0,p.c,.45),i*90);burst(v.x,1.2,v.z,p.c,18,{v:6,s:.2});CAMS.add(.12,v)},
 crash(p){decal(p.x,p.z,p.r*1.5,0,p.c,.6);decal(p.x,p.z,p.r,3,p.c,3.5,{q:1,fo:1});burst(p.x,.4,p.z,p.c,36,{v:11,s:.2,st:.1,up:.1,l:.7});spikes(p.x,p.z,G_ROCKS,9,.9,p.r,.9,1.1);smoke(p.x,.2,p.z,'#8a6a58',8,1,{r:1.5,v:4});flash(p.x,1,p.z,p.c,120,.4);CAMS.add(.42,p)},
 mark(p){glow(p.x,1.2,p.z,'#b07bff',1.6,.25,2);burst(p.x,1.1,p.z,'#3ef0c0',10,{v:6,s:.1,st:.15,l:.3})},
 smoke(p){smoke(p.x,.3,p.z,'#3a2a5a',16,1,{r:1,v:2.6,a:.65});burst(p.x,1,p.z,'#8f6aff',14,{v:4,s:.14})},
 cut(p){slashArc(p.x,p.z,p.dir+rnd(-.6,.6),1.7,p.c,{y:1,l:.2});burst(p.x,1,p.z,p.c,9,{v:7,s:.1,st:.15,l:.3})},
 execute(p){for(const a of[.7,-.7])slashArc(p.x,p.z,p.dir+a,2.7,'#d08bff',{y:1,l:.32});glow(p.x,1.2,p.z,'#e6c0ff',3,.25,2.4);burst(p.x,1.2,p.z,'#b07bff',34,{v:10,s:.13,st:.14,l:.5});smoke(p.x,.4,p.z,'#2a1648',8,1);flash(p.x,1,p.z,'#b07bff',90);CAMS.add(.3,p)},
 stomp(p){decal(p.x,p.z,p.r*1.1,0,p.c,.5);decal(p.x,p.z,p.r,3,p.c,2,{q:.6,fo:.8});spikes(p.x,p.z,G_ROCKS,8,p.r*.5,p.r*.95,.7,.85);smoke(p.x,.1,p.z,'#8a7a58',8,.9,{r:2,v:3});burst(p.x,.2,p.z,p.c,16,{v:7,s:.16,up:.3});CAMS.add(.22,p)},
 roar(p){for(let i=0;i<4;i++)setTimeout(()=>decal(p.x,p.z,p.r*1.05,0,i%2?'#fff0a0':p.c,.6),i*80);spikes(p.x,p.z,G_ROCKS,18,1.8,p.r*.95,1.2,1.35);burst(p.x,.5,p.z,p.c,55,{v:13,s:.22,up:.05,l:.9,t:7,w:4});smoke(p.x,.2,p.z,'#7a8a58',12,1.2,{r:3.5,v:4});flash(p.x,1.5,p.z,p.c,130,.5);CAMS.add(.5,p)},
 explode(p){const b=p.r/2;decal(p.x,p.z,p.r*1.15,0,p.c,.4);decal(p.x,p.z,p.r*.8,3,p.c,1.6,{q:1,fo:.8,a:.7});glow(p.x,.9,p.z,p.c,p.r*1.35,.28,1.8);glow(p.x,.9,p.z,'#fff4d8',p.r*.7,.16,2);burst(p.x,.6,p.z,p.c,p.big?26:16,{v:6+b*3,s:.2*Math.max(1,b),up:0,l:.55,t:6});smoke(p.x,.5,p.z,'#4a4038',p.big?5:3,.8*b);flash(p.x,1,p.z,p.c,40*b);if(p.big)CAMS.add(.2,p)},
 pillar(p){decal(p.x,p.z,p.r,3,p.c,2.2,{q:1,fo:.9});decal(p.x,p.z,p.r*1.2,0,p.c,.5);const c1=col('#ff7a1a'),c2=col('#ffd04a');for(let i=0;i<46;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*p.r*.75;PA.emit({x:p.x+Math.cos(a)*r,y:rnd(.2),z:p.z+Math.sin(a)*r,vy:rnd(5,12),l:rnd(.3,.7),s:rnd(.35,.8),e:.08,c:rnd()<.6?c1:c2,i:1.5,t:6,r:0,d:1.5})}flash(p.x,2,p.z,p.c,100,.45);CAMS.add(.2,p)},
 meteor(p){decal(p.x,p.z,p.r*1.5,0,'#ffb04a',.8);decal(p.x,p.z,p.r*1.1,0,'#fff0c0',.5);decal(p.x,p.z,p.r,3,'#ff6a1a',4.2,{q:2.4,fo:1.2});glow(p.x,1.2,p.z,'#ffe0a0',7,.35,2);burst(p.x,.6,p.z,'#ff8a2a',70,{v:15,s:.3,up:.05,l:1,t:6});burst(p.x,.6,p.z,'#3a2218',22,{v:11,s:.28,up:.3,l:1,norm:1,i:1,t:5,w:6});spikes(p.x,p.z,G_ROCKS,14,1.2,p.r,1.5,1.3);smoke(p.x,.4,p.z,'#3a2c26',14,1.6,{r:2.2,v:4,up:2});flash(p.x,2,p.z,'#ff9a3a',260,.7);CAMS.add(.75,p)},
 spark(p){glow(p.x,1.1,p.z,p.c,.9,.2,1.8);burst(p.x,1.1,p.z,p.c,7,{v:6,s:.1,st:.12,l:.3})},
 frostnova(p){decal(p.x,p.z,p.r,8,'#9fe0ff',1.5,{fo:.8});decal(p.x,p.z,p.r*1.1,0,'#dff6ff',.45);spikes(p.x,p.z,G_ICE,Math.round(p.r*5),p.r*.35,p.r*.95,1,.95);burst(p.x,.5,p.z,'#cfeeff',30,{v:8,s:.16,r:p.r*.5,t:9,up:.1});flash(p.x,1,p.z,'#8fdcff',90,.4);CAMS.add(.2,p)},
 wind(p){decal(p.u.x,p.u.z,1.4,7,'#7dffb4',.6,{follow:p.u});for(let i=0;i<16;i++){const a=i/16*TAU;PA.emit({x:p.u.x+Math.cos(a),y:rnd(.2,1.6),z:p.u.z+Math.sin(a),vx:-Math.sin(a)*5,vy:1.5,vz:Math.cos(a)*5,l:.5,s:.14,c:col('#a6ffd0'),i:1.6,st:.12})}},
 windstep(p){for(let i=0;i<22;i++){const d=i/22*4;PA.emit({x:p.x+p.dx*d+rnd(-.4,.4),y:rnd(.2,1.5),z:p.z+p.dz*d+rnd(-.4,.4),vx:p.dx*5,vy:.5,vz:p.dz*5,l:rnd(.3,.6),s:.12,c:col('#b4ffe0'),i:1.6,st:.16})}decal(p.x,p.z,1.2,0,'#b4ffe0',.4)},
 muzzle(p){const v=p.u.view||p.u,x=v.x+Math.sin(p.dir)*1.2,z=v.z+Math.cos(p.dir)*1.2;glow(x,1.15,z,'#ffcf6a',p.big?1.8:.8,.12,2.4);burst(x,1.15,z,'#ffb04a',p.big?14:4,{v:p.big?8:4,s:.1,st:.14,l:.25});if(p.big){smoke(x,1,z,'#8a8078',4,.5);flash(x,1,z,'#ffb04a',60,.18);CAMS.add(.12,v)}},
 shotgun(p){for(let i=0;i<34;i++){const a=p.dir+rnd(-.6,.6),s=rnd(10,20);PA.emit({x:p.x+Math.sin(p.dir)*.8,y:1.1,z:p.z+Math.cos(p.dir)*.8,vx:Math.sin(a)*s,vz:Math.cos(a)*s,vy:rnd(-.5,1),l:rnd(.18,.3),s:.12,c:col(rnd()<.5?'#ffcf6a':'#ff7a2a'),i:2.5,st:.14})}decal(p.x,p.z,p.r,6,'#ff9a4a',.3,{dir:p.dir,q:.62});smoke(p.x+Math.sin(p.dir),1,p.z+Math.cos(p.dir),'#8a8078',6,.8);flash(p.x,1,p.z,'#ffb04a',90,.2);CAMS.add(.28,p)},
 snap(p){decal(p.x,p.z,1.5,0,'#ffd27a',.4);burst(p.x,.3,p.z,'#ffd27a',18,{v:7,s:.12,st:.14})},
 heal(p){const v=p.u;decal(v.x,v.z,1.4,2,'#8affa0',.9,{follow:v});for(let i=0;i<14;i++)PA.emit({x:v.x+rnd(-.8,.8),y:rnd(.1,.8),z:v.z+rnd(-.8,.8),vy:rnd(1,2.4),l:rnd(.6,1),s:.16,e:.05,c:col('#a6ffb4'),i:1.6,t:i%2?8:0,r:0});glow(v.x,1,v.z,'#8affa0',1.8,.4)},
 shield(p){const v=p.u;glow(v.x,1,v.z,'#bcd4ff',1.8,.35,1.2);decal(v.x,v.z,1.3,0,'#bcd4ff',.4)},
 tide(p){for(let i=0;i<40;i++){const a=p.dir+rnd(-.7,.7),s=rnd(7,13);PA.emit({x:p.x+Math.sin(a)*.6,y:rnd(.2,1),z:p.z+Math.cos(a)*.6,vx:Math.sin(a)*s,vy:rnd(1,4),vz:Math.cos(a)*s,l:rnd(.25,.5),s:rnd(.18,.4),e:.05,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.2,g:9})}slashArc(p.x,p.z,p.dir,p.r*1.1,'#8ff4ff',{q:1.2,l:.35,y:.4});CAMS.add(.2,p)},
 splash(p){const n=p.big?46:16;for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(2,p.big?8:4);PA.emit({x:p.x,y:.4,z:p.z,vx:Math.cos(a)*s,vy:rnd(3,p.big?9:5),vz:Math.sin(a)*s,l:.7,s:rnd(.14,.3),e:.04,c:col(rnd()<.5?'#5ae6f0':'#d8fbff'),i:1.2,g:12})}decal(p.x,p.z,p.big?5.2:1.6,0,'#8ff4ff',.5);if(p.big){flash(p.x,1,p.z,'#5ae6f0',110,.4);CAMS.add(.4,p)}},
 echo(p){decal(p.x,p.z,2.2,0,'#6ad0ff',.4);burst(p.x,1,p.z,'#8fdcff',14,{v:6,s:.14})},
 arc(p){const n=8;for(let i=0;i<=n;i++){const t=i/n;PA.emit({x:lerp(p.x,p.X,t)+rnd(-.15,.15),y:1.1+rnd(-.2,.2),z:lerp(p.z,p.Z,t)+rnd(-.15,.15),l:.18,s:.22,c:col(p.c),i:2.6})}},
 reap(p){FX.execute({x:p.u.x,z:p.u.z,dir:0})},
 blink(p){for(const[x,z]of[[p.x,p.z],[p.X,p.Z]]){glow(x,1,z,'#ffe89a',2,.25,1.8);burst(x,1,z,'#ffe89a',18,{v:5,s:.14});decal(x,z,1.3,0,'#ffe89a',.4)}for(let i=0;i<14;i++){const t=i/14;PA.emit({x:lerp(p.x,p.X,t),y:1,z:lerp(p.z,p.Z,t),l:.3,s:.25,c:col('#ffe89a'),i:1.2})}},
 ignite(p){burst(p.u.x,1,p.u.z,'#ff7a2a',22,{v:4,s:.3,t:6,g:-2})},exhaust(p){decal(p.u.x,p.u.z,1.5,7,'#d6c27a',1,{follow:p.u})},
 ghost(p){burst(p.u.x,1,p.u.z,'#8fd8ff',20,{v:5,s:.16})},
 smite(p){const x=p.u.x,z=p.u.z;for(let i=0;i<24;i++)PA.emit({x:x+rnd(-.2,.2),y:i*.5,z:z+rnd(-.2,.2),l:.25,s:.5,c:col('#ffe0a0'),i:2.4});FX.impact({x,z,c:'#ffb84a'});flash(x,2,z,'#ffd07a',140,.3);CAMS.add(.25,p.u)},
 tele(p){for(const u of[p.u,p.t]){decal(u.x,u.z,1.9,2,'#b58bff',3.5);glow(u.x,1,u.z,'#b58bff',2,.6)}},
 recallDone(p){for(let i=0;i<30;i++)PA.emit({x:p.x+rnd(-.5,.5),y:rnd(6),z:p.z+rnd(-.5,.5),vy:7,l:rnd(.3,.7),s:.25,c:col('#8fd0ff'),i:2});decal(p.x,p.z,2,0,'#8fd0ff',.5)},
 stasis(p){const v=p.u;decal(v.x,v.z,1.4,2,'#ffd86a',2.5);glow(v.x,1,v.z,'#ffd86a',2.6,.5)},
 zap(p){const v=p.u;for(let i=0;i<10;i++)PA.emit({x:v.x+rnd(-.2,.2),y:i*.45,z:v.z+rnd(-.2,.2),l:.16,s:.35,c:col(TC[1-v.team]),i:2.6})},
 ward(p){decal(p.x,p.z,1,0,TC[p.team],.5);glow(p.x,.6,p.z,'#ffe08a',1,.3)}};
function tickFx(dt,al,t,me){tickVfx(dt);tickDecals(dt);tickTM(dt);tickProjMeshes(dt,al,t,me);tickZoneVis(dt,me);for(const l of LT){const d=l.userData;if(d.t>0){d.t-=dt;l.intensity=Math.max(0,d.t/d.d)*d.p}else l.intensity=0}PA.tick(dt,cam.matrixWorldInverse);PN.tick(dt,cam.matrixWorldInverse)}
function clearFx(){clearVfx();for(const[,o]of PM){FXG.remove(o.m);o.rope&&FXG.remove(o.rope)}PM.clear();for(const[,o]of ZM)for(const m of o.m)FXG.remove(m);ZM.clear();for(const o of TM)FXG.remove(o.m);TM.length=0;for(const m of DM){m.visible=false;m.D={}}for(const P of[PA,PN])for(const p of P.a)p.l=0}
