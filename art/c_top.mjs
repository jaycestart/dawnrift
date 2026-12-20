import {THREE,PI,TAU,clamp,lerp,sm,hyp,qnoise as noise,qfbm as fbm,C,mix,mul,smin,smax,SKIN,CLOTH,HAIR,STEEL,GOLD,LEATHER,GLOW,STONE,BONE,P,Model,MX,rng} from './lib.mjs';
import {humRig,dims,LIMB,body,boots,hand,head,hairCap,cape,skirt,gem,tube,plate,cyl,cone,sph,ico,torus,bangs,flow,braid} from './human.mjs';
export default {
// 브론 — 새벽 성채의 문지기: 푸른 강철 판금, 금테, 큰 방패
bron(hi){const m=new Model(humRig({sh:.36,ar:.34,lg:.44,to:.54,hw:.155}),hi),{to,ar,lg}=dims(m),A='#6f86ad',D='#2b3550',G='#d9a64a',B='#2456c8',W=(b,...a)=>m.w(b,...a);
 const bd=body(m,{k:1.16,ak:1.25,skin:'#e0a884',cloth:D,pants:'#262c40',sleeve:D,fore:D,neckc:D});boots(m,{k:1.4,c:A,mt:STEEL,trim:G,cuff:-.12});
 const plateP=(p,n,c)=>mul(c,.9+.16*noise(p[0]*14,p[1]*14,p[2]*14));
 const y0=m.off[2][1];
 // 흉갑: 가운데 용골이 선 판
 const cu=m.field({name:'cu',cell:.0145,bone:2});const brl=P.ell([0,y0+.27,.004],[.262,.315,.188]),sh2=P.ell([0,y0+.4,-.01],[.27,.15,.16]);cu.p.push({b:2,c:C(A),mt:STEEL,k:0,op:0,d:(x,y,z)=>{const ly=y-y0,ax=Math.abs(x);let d=smin(brl(x,y,z),sh2(x,y,z),.06);if(z>0)d-=.03*sm(.14,0,ax)*sm(-.05,.2,ly)*sm(.5,.3,ly);const neck=hyp(x/.135,(ly-to*1.0)/.13,(z-.03)/.15)-1;return Math.max(d,-(ly-.0-ax*.2),-neck*.13)}});
 cu.paint=(p,n,c,mt)=>{const ly=p[1]-y0,x=Math.abs(p[0]),z=p[2];const neck=(hyp(p[0]/.135,(ly-to*1.0)/.13,(z-.03)/.15)-1)*.13,e=ly-x*.2;const g=()=>{mt.splice(0,4,...GOLD);return C(G)};if(neck<.024||e<.028)return g();
  if(z>0){const v=ly-.12-x*.95;if(Math.abs(v)<.011&&x<.22)return g();const w=ly-.2-x*.95;if(Math.abs(w)<.006&&x<.17)return g();if(v<0&&e>.028&&x<.2&&Math.abs(((ly*24)%1+1)%1-.5)<.06)return mul(c,.4);if(v>.011&&w<-.006)return mul(B,.95)}return plateP(p,n,c)};
 gem(m,2,[0,.345,.215],.04,'#7fc4ff',{e:1.2,rot:[-.15,0,0]});
 m.shell(bd,.026,(x,y,z)=>Math.max(y-y0-.05+Math.abs(x)*.1,-(y-y0+.14)),{name:'belly',c:'#51648a',b:2,bone:2,cell:.016,paint:(p,n,c)=>{const l=((p[1]-y0+.2)*22)%1;return mul(c,l<.2?.35:1)}});
 m.add(1,cyl(1,1.04,20),MX(0,.07,0,0,0,0,.195,.06,.155),'#4a2f1c',LEATHER);gem(m,1,[0,.07,.165],.042,'#7fc4ff',{e:1.1});
 // 어깨: 겹겹이 쌓은 판
 for(const s of[1,-1]){const L=LIMB(s);for(let i=0;i<3;i++){const f=m.field({name:'pd'+i,cell:.0135,bone:L.A});const c=W(L.A,s*(.045+i*.012),.05-i*.062,0),r=[.172-i*.018,.135-i*.012,.168-i*.016];const o=P.ell(c,r,[0,0,s*-.3]),q=P.ell([c[0]-s*.012,c[1]-.055,c[2]],[r[0]*1.0,r[1]*.98,r[2]*1.0],[0,0,s*-.3]);const cutY=c[1]-.035;f.p.push({b:L.A,c:C(i?mul(A,.86):A),mt:STEEL,k:0,op:0,d:(x,y,z)=>Math.max(o(x,y,z),-(y-cutY-s*(x-c[0])*-.28))});f.paint=(p,n,cc,mt)=>{const e=p[1]-cutY+s*(p[0]-c[0])*.28;if(e<.02){mt.splice(0,4,...GOLD);return C(G)}return plateP(p,n,cc)}}
  // 어깨 날개 장식
  m.add(L.A,plate([[0,0],[.1,.02],[.17,.12],[.19,.26],[.1,.17],[.02,.12]],.03,.01),MX(s*.1,.06,0,0,s>0?0:PI,0,1),G,GOLD);
  gem(m,L.A,[s*.155,.075,.09],.026,'#7fc4ff',{e:1,rot:[0,s*.9,0]});
  // 팔 보호대 · 팔꿈치
  const v=m.shell(bd,.024,(x,y,z)=>{const l=y-m.off[L.F][1];return Math.max(l+.06,-(l+ar-.045),-(s*x-.18))},{name:'va',c:A,trim:G,tw:.014,bone:L.F,cell:.0125,paint:plateP});
  const el=m.field({name:'el',cell:.0125,bone:L.F});el.add(L.F,P.ell(W(L.F,s*.012,.005,-.012),[.068,.06,.07]),A,STEEL);
  hand(m,s,{fist:1,a:1.3,c:'#3b465f',mt:STEEL});
  // 허벅지·정강이 판
  m.shell(bd,.024,(x,y,z)=>{const l=y-m.off[L.L][1];return Math.max(l+.1,-(l+lg-.1),-(z-m.off[L.L][2]+.02),-(s*x-.03))},{name:'th',c:A,trim:G,tw:.014,bone:L.L,paint:plateP});
  m.shell(bd,.027,(x,y,z)=>{const l=y-m.off[L.S][1];return Math.max(l+.05,-(l+lg-.06),-(z-m.off[L.S][2]+.045),-(s*x))},{name:'gr',c:A,trim:G,tw:.014,bone:L.S,paint:plateP});
  const kn=m.field({name:'kn',cell:.0125,bone:L.S});kn.add(L.S,P.ell(W(L.S,0,.0,.035),[.072,.078,.055]),A,STEEL).add(L.S,P.cap(W(L.S,0,.05,.08),W(L.S,0,-.05,.08),.016),G,GOLD,{k:.02});
  for(let i=0;i<2;i++)m.shell(bd,.034-i*.01,(x,y,z)=>{const l=y-m.off[1][1];return Math.max(l-.04+i*.09,-(l+.07+i*.09),-(s*x-.055-.02*i),-(z+.1))},{name:'ta'+i,c:A,trim:G,tw:.013,bone:i?L.L:1,cell:.0135,paint:plateP})}
 skirt(m,{a0:-.62,a1:.62,r0:.17,r1:.25,len:(u)=>.6-.16*Math.abs(u-.5)*2,c:B,c2:'#10255c',trim:G,tw:.026,folds:10,amp:.012,y:.06,sz:1,nu:hi?20:10,pat:(u,v,c)=>{const x=(u-.5)*2,y=(v-.5)*2.4;const r=Math.abs(x)*1.3+Math.abs(y);return r<.55&&r>.36||Math.abs(x)<.04&&Math.abs(y)<.9?C('#e9c56a'):c}});
 skirt(m,{a0:PI-.75,a1:PI+.75,r0:.17,r1:.3,len:.62,c:B,c2:'#10255c',trim:G,tw:.026,folds:10,amp:.014,y:.06,sz:1,nu:hi?20:10});
 cape(m,{len:1.18,w:.5,c:B,c2:'#0c1c4a',trim:G,folds:8,wrap:.9,back:.2});
 // 투구
 const H=m.off[3],he=m.field({name:'helm',cell:.0125,hk:.55,bone:3});const sk=P.ell([0,H[1]+.17,-.005],[.15,.19,.168]),jw=P.ell([0,H[1]+.09,.05],[.118,.145,.128]);
 he.p.push({b:3,c:C(A),mt:STEEL,k:0,op:0,d:(x,y,z)=>{const ly=y-H[1];let d=smin(sk(x,y,z),jw(x,y,z),.05);if(z>0)d-=.02*sm(.09,0,Math.abs(x));d=Math.max(d,-(ly+.03+.35*Math.max(0,-z)));const ax=Math.abs(x);const slit=Math.max(Math.abs(ly-.165-ax*.16)-.0135,ax-.11,-(z-.06)),vs=Math.max(ax-.0085,ly-.15,-(ly+.0),-(z-.05));return Math.max(d,-Math.max(Math.min(slit,vs),-(d+.035)))}});
 he.paint=(p,n,c,mt)=>{const x=Math.abs(p[0]),y=p[1]-H[1],z=p[2];const sl=Math.abs(y-.165-x*.16);if(z>.04&&x<.115&&sl<.012&&n[2]>-.2&&he.d(p[0],p[1],p[2]+.02)<.02&&z<.145)return C('#0a0e18');if(z>.02&&x<.13&&sl<.034&&sl>.013||x<.028&&z>.05&&y<.16||Math.abs(y+.03+.35*Math.max(0,-z))<.02||x<.02&&y>.2){mt.splice(0,4,...GOLD);return C(G)}if(z>.05&&y<.13&&x>.035){const k=((y*55+x*18)%2+2)%2;if(k<.45&&x<.085)return mul(c,.28)}return plateP(p,n,c)};
 for(const s of[1,-1]){m.add(3,sph(10,6),MX(s*.052,.176,.128,0,0,s*.16,.034,.0085,.012),'#8fd6ff',GLOW(5));m.add(3,plate([[0,-.02],[.06,.03],[.15,.2],[.2,.36],[.11,.26],[.03,.14],[-.02,.05]],.022,.009),MX(s*.135,.17,-.02,0,s>0?.5:PI-.5,0,.82),G,GOLD)}
 // 깃장식
 for(let i=0;i<(hi?22:12);i++){const t=i/(hi?21:11),a=lerp(1.0,-1.25,t),y=.17+Math.cos(a-.1)*.18,z=Math.sin(a)*.17;const r=rng(i+3);m.lock([[0,.17+Math.cos(a)*.17,Math.sin(a)*.155],[(r()-.5)*.03,.17+Math.cos(a)*.29,Math.sin(a)*.25-.05],[(r()-.5)*.06,.17+Math.cos(a)*.34-.05*t,Math.sin(a)*.3-.17-.1*t],[(r()-.5)*.08,.17+Math.cos(a)*.26-.22*t-.05,Math.sin(a)*.3-.3-.16*t]].map(q=>[q[0],q[1]+H[1],q[2]]),.034,{c:'#3f78ee',c2:'#2450b8',c3:'#6f9ff6',flat:.5,ctr:[0,H[1]+.1,0],b:3,n:hi?9:5,var:(r()-.5)*.3})}
 // 검: 날 가운데 빛줄기
 sword(m,12,{len:1.2,w:.072,c:'#c6d3ea',gd:G,core:'#8fd0ff'});
 // 방패
 const so=[[0,-.78],[.2,-.6],[.38,-.3],[.45,.1],[.43,.38],[.24,.47],[0,.58],[-.24,.47],[-.43,.38],[-.45,.1],[-.38,-.3],[-.2,-.6]],sc=k=>so.map(q=>[q[0]*k,q[1]*k]);const cur=(g)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+.09*(1-(p.getX(i)/.45)**2));g.computeVertexNormals();return g};const S=MX(.085,.02,0,0,PI/2,0);
 m.add(13,cur(plate(so,.05,.025)),S,G,GOLD);m.add(13,cur(plate(sc(.86),.085,.012)),S,A,STEEL,{paint:plateP});m.add(13,cur(plate(sc(.74),.105,.01)),S,B,[.35,.4,0,.75],{paint:(p,n,c)=>mix('#12286a',B,sm(-.55,.45,p[1]))});
 m.add(13,cur(plate([[0,-.46],[.055,-.12],[.1,-.03],[.3,.04],[.11,.1],[.07,.2],[0,.46],[-.07,.2],[-.11,.1],[-.3,.04],[-.1,-.03],[-.055,-.12]],.13,.012)),S,'#f0cf7a',GOLD);gem(m,13,[.25,.06,0],.07,'#8fd6ff',{e:1.6,rot:[0,PI/2,0]});
 for(const[x,y]of[[0,.5],[.36,.33],[-.36,.33],[.36,-.16],[-.36,-.16],[0,-.66]])m.add(13,sph(8,6),MX(.16+.07*(1-(x/.45)**2),.02+y,-x,0,0,0,.024),'#ffe2a0',GOLD);
 return{m,sc:1.04,atk:'sword',rim:'#8fb8ff'}},
// 라그나 — 붉은 갈기의 쌍도끼 투사
ragna(hi){const m=new Model(humRig({sh:.285,ar:.33,lg:.47,to:.49}),hi),{to,ar,lg}=dims(m),S='#e2a27c',R='#c8341f',L='#7a4a2c',F='#b9a88f',I='#79828f',G='#c9953f',W=(b,...a)=>m.w(b,...a),y0=m.off[2][1],H=m.off[3];
 const bd=body(m,{fem:1,k:1.1,ak:1.16,skin:S,cloth:S,pants:'#33231c',sleeve:S,fore:S,shin:'#33231c',neckc:S,paint:(p,n,c,mt)=>{ // 전쟁 문신
  const x=p[0],y=p[1]-y0;if(x<-.2&&y>.05&&y<.42){const q=Math.sin(y*62+Math.atan2(p[2],x+.285)*2.2);if(q>.72)return mix(c,'#8d1a14',.85)}return c}});
 boots(m,{k:1.22,c:'#4b2d1b',trim:null,cuff:-.1});
 // 가죽 흉갑 + 쇠 판
 m.shell(bd,.018,(x,y,z)=>{const l=y-y0;return Math.max(l-.345-(z>0?.02*Math.cos(x*16):.05)-Math.abs(x)*.05,-(l-.06+Math.abs(x)*.5-(z>0?.02:0)),Math.abs(x)-.205)},{name:'bra',c:L,mt:LEATHER,trim:G,tw:.013,bone:2,cell:.0125,paint:(p,n,c)=>{const x=p[0],z=p[2];if(z>.05&&Math.abs(x)<.02){const k=((p[1]*38)%1+1)%1;return k<.35?C('#d8b98a'):mul(c,.45)}return mul(c,.85+.3*fbm(p[0]*18,p[1]*18,p[2]*18))}});
 tube(m,2,[[.2,.36,.02],[.12,.3,.125],[-.02,.16,.135],[-.14,.0,.09],[-.16,-.06,0]],.018,'#3a2114',LEATHER);gem(m,2,[.06,.24,.15],.028,'#ff5a3a',{e:1.2});
 m.add(1,cyl(1,1.05,18),MX(0,.085,0,0,0,0,.165,.065,.13),'#3a2114',LEATHER);m.add(1,torus(.13,16,6),MX(0,.085,.135,0,0,0,.048),G,GOLD);m.add(1,sph(10,6),MX(0,.085,.135,0,0,0,.034,.034,.02),'#8c1f16',[0,.2,.5,1]);
 // 털 어깨망토
 const r=rng(5);for(let i=0;i<(hi?132:60);i++){const a=i/(hi?132:60)*TAU*3,k=(i%3)/2,ca=Math.cos(a),sa=Math.sin(a),y=.415-.03*k,rx=.19+.045*k,rz=.12+.03*k;m.lock([W(2,ca*rx*.75,y+.02,sa*rz*.75-.01),W(2,ca*rx*1.15,y+.018,sa*rz*1.2-.01),W(2,ca*rx*1.45,y-.06-.04*r(),sa*rz*1.6-.01)],.027,{c:'#a5754a',c2:'#6d4628',c3:'#dcb88a',flat:.6,ctr:W(2,0,.3,0),b:2,n:4,var:(r()-.5)*.3,mt:[0,1,0,.5]})}
 // 왼 어깨: 늑대 이빨 판
 for(let i=0;i<3;i++){const f=m.field({name:'rp'+i,cell:.013,bone:4}),c=W(4,.035+i*.018,.045-i*.052,0),q=P.ell(c,[.135-i*.014,.1-i*.01,.135-i*.012],[0,0,-.35]);f.p.push({b:4,c:C(i?mul(I,.8):I),mt:STEEL,k:0,op:0,d:(x,y,z)=>Math.max(q(x,y,z),-(y-c[1]+.025+(x-c[0])*.35))});f.paint=(p,n,cc,mt)=>{if(p[1]-c[1]+.025+(p[0]-c[0])*.35<.015){mt.splice(0,4,...GOLD);return C(G)}return mul(cc,.85+.25*noise(p[0]*25,p[1]*25,p[2]*25))}}
 for(let i=0;i<3;i++)m.add(4,cone(7),MX(.1+.03*i,.13-.055*i,(i-1)*.03,0,0,-.55-.3*i,.024,.13-.02*i,.024),'#e8dcc0',BONE);
 for(const s of[1,-1]){const Q=LIMB(s);hand(m,s,{fist:1,a:1.12,c:S});
  m.shell(bd,.017,(x,y,z)=>{const l=y-m.off[Q.F][1];return Math.max(l+.07,-(l+ar-.04),-(s*x-.15))},{name:'br',c:'#5a3826',mt:LEATHER,trim:I,tw:.012,bone:Q.F,cell:.012,paint:(p,n,c)=>{const k=((p[1]*26)%1+1)%1;return mul(c,k<.18?.4:1)}});
  for(let i=0;i<(hi?14:8);i++){const a=i/(hi?14:8)*TAU,b=Q.S;m.lock([W(b,Math.cos(a)*.05,-.1,Math.sin(a)*.05-.01),W(b,Math.cos(a)*.085,-.1,Math.sin(a)*.085-.01),W(b,Math.cos(a)*.1,-.17,Math.sin(a)*.1-.01)],.032,{c:F,c2:'#8a765c',c3:'#e9dcc4',ctr:W(b,0,-.2,0),b,n:4,mt:[0,1,0,.5]})}
  m.shell(bd,.016,(x,y,z)=>{const l=y-m.off[Q.L][1];return Math.max(l+.2,-(l+.3),-(s*x-.02))},{name:'ts',c:L,mt:LEATHER,bone:Q.L,cell:.013})}
 for(let i=0;i<7;i++){const a=(i/7+.5/7)*TAU-PI;skirt(m,{a0:a-.43,a1:a+.43,r0:.152,r1:.245,len:.34+.05*(i%2),c:i%2?'#7d1c14':'#4b2d1c',c2:'#1e100a',trim:i%2?G:null,tw:.016,folds:6,amp:.008,y:.06,nu:hi?9:5,leg:.5,mt:i%2?CLOTH:LEATHER})}
 // 얼굴과 붉은 머리
 head(m,{skin:S,fem:1,eye:'#4fae6a',brow:'#7a1c10',angry:1,lip:'#b2503f',shadow:'#7a2c20',face:(x,y,z,c)=>{const ax=Math.abs(x);if(z>.04&&Math.abs(y-.108+ (ax-.055)*.35)<.0065&&ax>.026&&ax<.088||z>.04&&Math.abs(y-.092+(ax-.055)*.35)<.005&&ax>.034&&ax<.08)return mix(c,'#b3261a',.9);return c}});
 hairCap(m,R,{c2:'#7a1710',off:.022,line:(x,y,z)=>-(y-.175-sm(.0,.1,z)*.052-sm(.08,.0,Math.abs(x))*.006+sm(.02,-.06,z)*.16)});
 const h=(pts,w,o={})=>m.lock(pts.map(q=>[q[0]+0,q[1]+H[1],q[2]]),w,{c:R,c2:'#7a1710',c3:'#f5794a',ctr:[0,H[1]+.12,0],b:3,n:hi?10:6,...o});const q=rng(11);
 for(let i=0;i<(hi?40:24);i++){const a=lerp(-2.5,2.5,q()),b0=.3-.06*q(),x=Math.sin(a),z=-Math.cos(a)*.0;const s=Math.sign(x)||1,u=Math.abs(a)/2.5;h([[x*.05,.325-.03*u,.085-.1*u],[x*.11,.335-.04*u,.04-.1*u],[x*.145,.24-.08*u,-.07-.05*u],[x*.12,.1-.1*q(),-.14-.04*q()],[x*.08,-.04-.12*q(),-.15-.05*q()]],.034+.01*q(),{var:(q()-.5)*.4,bonef:(p,t)=>[[3,1-t*.6],[17,t*.6]]})}
 {const hc={c:'#c8341f',c2:'#7a1710',c3:'#f5794a'};bangs(m,{hc,n:9,part:.25,span:1.2,sweep:.24,w:.042,out:.012,y:a=>.222-.1*sm(.3,1.05,Math.abs(a)),seed:12});for(const s of[1,-1]){m.lock([...flow(s*.45,s*1.2,.325,.09,.028,.008),[s*.132,-.02,.065],[s*.12,-.11,.085]].map(q=>[q[0],q[1]+H[1]+.01,q[2]]),.038,{...hc,ctr:[0,H[1]+.12,0],b:3,n:hi?13:8,flat:.36});
  braid(m,3,[[s*.125,.1,.03],[s*.128,-.02,.05],[s*.115,-.14,.07]],.021,hc);m.add(3,cyl(1,1,8),MX(s*.113,-.15,.071,0,0,0,.018,.03,.018),G,GOLD)}
 braid(m,17,[[0,.06,-.09],[0,-.12,-.135],[.01,-.34,-.15],[0,-.55,-.12]],.06,hc);m.add(17,cyl(1,1,10),MX(0,-.56,-.12,0,0,0,.036,.05,.036),G,GOLD)}
 // 이마띠
 m.add(3,torus(.06,40,6),MX(0,.243,-.012,PI/2-.2,0,0,.143,.164,.14),G,GOLD);gem(m,3,[0,.276,.15],.016,'#ff4a2a',{e:2});
 for(const w of[12,13])axe(m,w,{c:'#aeb8c6',gd:G,core:'#ff5a2a'});
 return{m,sc:1,atk:'dual',rim:'#ff9a6a'}}
};
export function sword(m,b,o){const{len,w,c,gd,core}=o;m.blade(b,MX(0,0,.12),len,t=>{const k=w*(t<.08?.75+t*3:1-.12*Math.sin(t*PI)*-.6)*(t>.84?Math.max(.02,(1-t)/.16):1);return[k,k]},.02,{c,paint:(p,n,cc)=>{const x=Math.abs(p[0]);return x<w*.48?mul(cc,.55):mul(cc,1.25)}});
 if(core)m.add(b,new THREE.BoxGeometry(1,1,1),MX(0,0,.12+len*.4,0,0,0,w*.26,.034,len*.62),core,GLOW(2.2));
 m.add(b,plate([[0,-.04],[.1,-.05],[.2,.0],[.25,.09],[.16,.06],[.06,.05],[0,.09],[-.06,.05],[-.16,.06],[-.25,.09],[-.2,0],[-.1,-.05]],.045,.012),MX(0,0,.1,PI/2,0,0),gd,GOLD);m.add(b,cyl(1,.9,8),MX(0,0,-.02,PI/2,0,0,.026,.2,.026),'#3a2114',LEATHER);m.add(b,ico(1),MX(0,0,-.15,0,0,0,.048),gd,GOLD);gem(m,b,[0,.045,.1],.03,core||'#8fd0ff',{rot:[-PI/2,0,0],e:1.5})}
export function axe(m,b,o){const{c,gd,core}=o;m.add(b,cyl(1,1.1,8),MX(0,0,.22,PI/2,0,0,.023,.95,.023),'#4b2d1a',LEATHER,{paint:(p,n,cc)=>mul(cc,.7+.5*(((p[2]*14)%1+1)%1))});for(const z of[-.24,.02,.4])m.add(b,cyl(1,1,10),MX(0,0,z,PI/2,0,0,.032,.035,.032),gd,GOLD);
 // 넓은 반달 날
 const hd=s=>{const pts=[],N=m.hi?14:8;for(let i=0;i<=N;i++){const a=lerp(-1.15,1.15,i/N);pts.push([.1+Math.cos(a)*.3,Math.sin(a)*.33])}pts.push([.2,.13],[.05,.07],[.05,-.07],[.2,-.13]);return pts};const g=plate(hd(),.02,.02);m.add(b,g,MX(0,0,.56,PI/2,0,-PI/2,1),c,STEEL,{paint:(p,n,cc)=>{const r=hyp(p[1]+.1,p[2]-.56);return r>.33?mul(cc,1.45):r>.3?mul(cc,.4):mul(mix(cc,'#7a3a2a',.25),.8)}});m.add(b,plate([[.03,-.06],[.2,0],[.03,.06]],.03,.012),MX(0,0,.56,PI/2,0,PI/2,1),c,STEEL);m.add(b,cyl(1,1,10),MX(0,0,.56,PI/2,0,0,.05,.17,.05),gd,GOLD);m.add(b,ico(1),MX(0,0,.68,0,0,0,.035,.035,.06),gd,GOLD);for(const s of[1,-1])m.add(b,ico(1),MX(s*.045,-.0,.56,0,0,0,.024,.04,.04),core,GLOW(3));}
