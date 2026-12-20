import {THREE,PI,TAU,clamp,lerp,sm,hyp,noise,fbm,qnoise,qfbm,C,mix,mul,smin,smax,SKIN,CLOTH,HAIR,STEEL,GOLD,LEATHER,GLOW,STONE,BONE,P,Model,MX,rng} from './lib.mjs';
import {humRig,dims,LIMB,body,boots,hand,head,hairCap,cape,skirt,gem,tube,plate,cyl,cone,sph,ico,torus,gold,pad,strands,lockH,around,sleeve} from './human.mjs';
export default {
// 녹스 — 그림자 두건의 암살자
nox(hi){const m=new Model(humRig({sh:.275,ar:.33,lg:.48,to:.48}),hi),{to,ar,lg}=dims(m),K='#44346c',D='#241c38',V='#6a3fc0',I='#4c4f68',T='#3ef0c0',S='#b79aa6',W=(b,...a)=>m.w(b,...a),y0=m.off[2][1],H=m.off[3];
 const bd=body(m,{k:1.02,ak:1.05,skin:S,cloth:K,pants:D,sleeve:'#2a2140',fore:'#2a2140',shin:D,neckc:K,paint:(p,n,c)=>{const l=p[1]-m.off[5][1];if(Math.abs(p[0])>.2&&l<0){const k=((p[1]*30+p[0]*8)%1+1)%1;return mul(c,k<.22?.45:1.05)}return c}});
 boots(m,{k:1.2,c:'#211a33',trim:null,cuff:-.12});
 const lea=(p,n,c)=>mul(c,.8+.4*qfbm(p[0]*16,p[1]*16,p[2]*16));
 m.shell(bd,.022,(x,y,z)=>{const l=y-y0;return Math.max(l-.36+Math.abs(x)*.25,-(l+.04+Math.abs(x)*.35),Math.abs(x)-.178)},{name:'vest',c:'#3c2f60',mt:LEATHER,trim:I,tw:.012,bone:2,cell:.013,paint:(p,n,c)=>{const x=Math.abs(p[0]),l=p[1]-y0;if(p[2]>0&&x<.008)return mul(c,.25);const q=Math.abs(l-.12-x*1.1);if(p[2]>0&&q<.008||p[2]>0&&Math.abs(l-.02-x*1.1)<.008)return C(V);return lea(p,n,c)}});
 for(const s of[1,-1])tube(m,2,[[s*.2,.38,.0],[s*.12,.29,.125],[s*-.02,.14,.14],[s*-.13,.0,.1]],.016,'#151020',LEATHER);gem(m,2,[0,.19,.155],.034,T,{e:2.4});
 m.add(1,cyl(1,1.05,18),MX(0,.09,0,0,0,0,.158,.06,.125),'#151020',LEATHER);for(let i=0;i<5;i++){const a=-1+i*.5;m.add(1,plate([[-.012,.03],[.012,.03],[.016,-.04],[0,-.11],[-.016,-.04]],.014,.004),MX(Math.sin(a)*.165,.08,Math.cos(a)*.135,0,a,0),'#9aa4bd',STEEL)}
 // 두건
 const hd=m.field({name:'hood',cell:.0135,hk:.6,bone:3});const o1=P.ell([0,H[1]+.17,-.035],[.172,.2,.19]),o2=P.cap([0,H[1]+.31,-.07],[0,H[1]+.3,-.27],.07,.014),o3=P.ell([0,H[1]+.0,-.01],[.2,.085,.165]),inn=P.ell([0,H[1]+.125,.075],[.123,.165,.17]);hd.p.push({b:3,c:C(K),mt:CLOTH,k:0,op:0,d:(x,y,z)=>{let d=smin(smin(o1(x,y,z),o2(x,y,z),.09),o3(x,y,z),.08);if(z>0)d=smin(d,P.cap([0,H[1]+.35,.06],[0,H[1]+.33,.15],.045,.012)(x,y,z),.07);d+=.006*Math.sin(Math.atan2(x,-z)*9+y*9)*sm(.28,.0,y-H[1]);return smax(d,-inn(x,y,z),.02)}});
 hd.paint=(p,n,c,mt)=>{const i=inn(...p);if(i<.006&&n[2]*1+(-p[0]*n[0])*3>-.5&&p[2]>-.02&&i<.004)return mul(D,.5);if(i<.02&&p[2]>.02)return C(V);return mix(mul(c,.55),c,sm(-.4,.7,n[1]+.4*qnoise(p[0]*20,p[1]*20,p[2]*20)))};
 head(m,{skin:S,eye:T,glow:3.2,mask:1,brow:'#e8e4f4',angry:1.6,tilt:.3,open:.8,noear:1,shadow:'#2a1838',face:(x,y,z,c,mt)=>{const ax=Math.abs(x);if(y<.112-ax*.18+sm(.02,0,ax)*.012){if(Math.abs(y-.095+ax*.18)<.004)return C(V);const k=((y*60+ax*20)%1+1)%1;return mul(C('#251c3a'),k<.2&&y<.07?.45:1.1)}return mul(c,.8)}});
 const q=rng(4);for(let i=0;i<(hi?11:7);i++){const x=(i/(hi?10:6)-.5)*.16,sw=.05+.03*q();lockH(m,[[x*.6-.03,.295,.09],[x*.9-.02,.275,.138],[x*1.1+sw*.4,.225-.02*q(),.142],[x*1.15+sw,.175-.045*q(),.122]],.026,{c:'#c9c0e6',c2:'#8478b4',c3:'#efeaff',var:(q()-.5)*.5})}
 // 목도리와 날리는 끝자락
 const sc=m.field({name:'scarf',cell:.0145,bone:2});sc.add(2,P.tor(W(2,0,to-.035,.005),.115,.052,[.16,0,0],[1.15,1]),V,CLOTH).add(2,P.tor(W(2,.01,to-.085,.02),.135,.04,[.3,0,.1],[1.15,1]),'#57339f',CLOTH,{k:.015});sc.disp=(x,y,z)=>.006*Math.sin(Math.atan2(x,z)*7+y*60);
 for(const s of[1,-1])m.sheet(hi?8:5,hi?22:11,(u,v)=>[(u-.5)*(.1+.1*v)+s*(.04+.1*v),H[1]-.04-v*.85+.04*Math.sin(v*7+s),-.15-.05*v+.035*Math.sin(v*9+s*2+u*3)+.02*Math.sin(u*6)],{bonef:(u,v)=>[[2,1-sm(0,.3,v)],[17,sm(0,.3,v)]],c:(u,v)=>{const e=Math.min(u,1-u);if(e<.09||v>.93&&((u*9)%1)<.5)return C('#3ad0aa');return mul(mix(V,'#2a1758',v),.75+.5*Math.abs(Math.sin(u*9+v*3)))}});
 cape(m,{len:1.0,w:.34,c:'#2c2148',c2:'#0d0917',folds:6,torn:.35,wrap:1.1,back:.16});
 for(const s of[1,-1]){const L=LIMB(s);hand(m,s,{fist:1,a:1.12,c:'#1d162e',mt:LEATHER});
  pad(m,s,{n:2,r:[.115,.085,.115],c:I,trim:null,y:.035,x:.02,st:.045});for(let i=0;i<3;i++)m.add(L.A,plate([[0,-.03],[.1,.02],[.2,.14],[.08,.09],[0,.05]],.014,.005),MX(s*(.06+.01*i),.06-.05*i,-.03+.03*i,0,s>0?.2:PI-.2,0,.95-.15*i),i%2?V:'#7d84a6',STEEL);
  m.shell(bd,.018,(x,y,z)=>{const l=y-m.off[L.F][1];return Math.max(l+.06,-(l+ar-.05),-(s*x-.15))},{name:'br',c:I,trim:'#7d84a6',tw:.01,bone:L.F,cell:.0125,paint:lea});m.add(L.F,plate([[0,0],[.05,.05],[.03,-.2],[0,-.28]],.012,.005),MX(s*.055,-.07,-.02,0,s>0?0:PI,0,1),'#9aa4bd',STEEL);
  m.shell(bd,.02,(x,y,z)=>{const l=y-m.off[L.S][1];return Math.max(l-.03,-(l+lg-.16),-(z-m.off[L.S][2]+.01))},{name:'gr',c:I,trim:'#7d84a6',tw:.01,bone:L.S,cell:.013,paint:lea});
  for(const y of[-.16,-.22])m.add(L.L,torus(.16,16,5),MX(s*.004,y,.008,PI/2,0,0,.082-.01*(y<-.2),.08,.09),'#151020',LEATHER);
  skirt(m,{a0:s>0?.55:-1.75,a1:s>0?1.75:-.55,r0:.15,r1:.26,len:u=>.5+.22*(s>0?u:1-u),c:K,c2:D,trim:V,tw:.016,folds:8,amp:.014,y:.07,nu:hi?14:8,leg:.45})}
 skirt(m,{a0:-.4,a1:.4,r0:.15,r1:.21,len:u=>.46-.2*Math.abs(u-.5),c:V,c2:'#26154e',trim:I,tw:.014,folds:7,amp:.01,y:.07,nu:hi?10:6});
 for(const w of[12,13]){const s=w===12?-1:1;m.add(w,plate([[-.03,0],[.035,0],[.085,.14],[.095,.3],[.055,.52],[-.045,.72],[.0,.5],[.0,.34],[-.03,.2]],.012,.012),MX(0,0,.09,PI/2,0,0),'#aab4d0',STEEL,{paint:(p,n,c)=>p[0]>.05||p[2]>.62?mix(c,T,.7):mul(c,.7+.3*qnoise(p[0]*40,0,p[2]*20))});m.add(w,plate([[.055,.1],[.098,.16],[.108,.3],[.07,.5],[.085,.3]],.02,.004),MX(0,0,.09,PI/2,0,0),T,GLOW(2.6));
  m.add(w,plate([[0,-.03],[.07,-.02],[.12,.04],[.05,.03],[0,.03],[-.05,.03],[-.12,.04],[-.07,-.02]],.03,.01),MX(0,0,.08,PI/2,0,0),V,STEEL);m.add(w,cyl(1,.9,8),MX(0,0,-.01,PI/2,0,0,.021,.17,.021),'#120c20',LEATHER);m.add(w,torus(.2,14,6),MX(0,0,-.13,0,PI/2,0,.035),'#7d84a6',STEEL)}
 return{m,sc:1.0,atk:'dagger',rim:'#b48aff'}},
// 우르간 — 이끼 낀 바위와 나무뿌리의 거수
urgan(hi){const m=new Model(humRig({sh:.57,ar:.45,lg:.35,to:.6,hw:.215}),hi),{to,ar,lg}=dims(m),R='#8b97a0',D='#55606c',M='#6fa544',M2='#3a6a34',B='#5e4128',G='#8fe84a',W=(b,...a)=>m.w(b,...a),y0=m.off[2][1],H=m.off[3];
 const cr=(x,y,z,f)=>Math.abs(noise(x*f+3,y*f,z*f)),rk=(x,y,z,f=3.1)=>.03*(1-sm(0,.13,cr(x,y,z,f)))-.03*noise(x*f*.9,y*f*.9,z*f*.9),paint=(p,n,c,mt)=>{const g=fbm(p[0]*7,p[1]*7,p[2]*7),k0=cr(p[0],p[1],p[2],3.1);let k=mul(mix(c,'#b4c0c4',sm(-.1,.45,g)*.6),.6+.44*sm(.0,.13,k0));const up=n[1]*.85+g*1.0+(p[1]-1)*.12;if(up>.28)k=mix(k,mul(mix(M2,'#86b63a',sm(.5,1.25,up+.3*noise(p[0]*9,p[1]*9,p[2]*9))),.9),sm(.28,.42,up));return k};
 const mk=n=>{const f=m.field({name:n,cell:.024,hk:.62,wh:.05,er:.018});f.disp=(x,y,z)=>rk(x,y,z);f.paint=paint;return f};let f=mk('core');const A=(b,d,c=R,k=.06)=>f.add(b,d,c,STONE,{k});
 A(1,P.ell(W(1,0,.04,0),[.28,.22,.25]),D);A(2,P.ell(W(2,0,.2,-.0),[.42,.32,.33]));A(2,P.ell(W(2,0,.42,-.12),[.5,.27,.34]),R,.1);A(2,P.ell(W(2,0,.08,.14),[.27,.2,.22]),'#a3adb2',.05);for(const s of[1,-1])A(2,P.ell(W(2,s*.2,.33,.2),[.22,.17,.15],[0,0,s*-.2]),R,.04);
 const yb=W(0,0,0)[1]+.005;for(const s of[1,-1]){const L=LIMB(s);f=mk('arm');A(L.A,P.ell(W(L.A,s*.04,.07,-.01),[.26,.24,.27]));A(L.A,P.cap(W(L.A,s*.02,-.05,0),W(L.A,0,-ar,0),.145,.125),D,.06);
  A(L.F,P.ell(W(L.F,s*.02,-.16,0),[.19,.23,.2]),R,.04);A(L.F,P.ell(W(L.F,s*.02,-ar+.1,.0),[.19,.17,.2]),R,.05);
  A(L.F,P.box(W(L.F,s*.02,-ar-.06,.02),[.15,.13,.17],.06),D,.04);for(let i=0;i<3;i++)A(L.F,P.box(W(L.F,s*.01,-ar-.2,.125-.115*i),[.095,.085,.05],.03),R,.015);A(L.F,P.box(W(L.F,s*-.1,-ar-.1,.15),[.055,.09,.055],.03,[0,0,s*.3]),R,.02);
  f=mk('leg');A(L.L,P.ell(W(L.L,0,-.06,0),[.175,.26,.2]),D,.05);A(L.S,P.ell(W(L.S,0,-.1,0),[.165,.21,.18]),R,.04);A(L.S,P.box(W(L.S,s*.01,-lg+.02,.05),[.16,.1,.22],.06),D,.05);for(let i=-1;i<2;i++)A(L.S,P.ell(W(L.S,i*.1+s*.01,-lg-.02,.25),[.058,.055,.08]),R,.015);f.cut((x,y,z)=>yb-y,.01)}
 // 머리: 사슴뿔 달린 바위 짐승
 const h=m.field({name:'head',cell:.0165,hk:.6,bone:3,er:.014});const h0=(x,y,z)=>W(3,x,y,z),Ah=(d,c=R,k=.05)=>h.add(3,d,c,STONE,{k});h.disp=(x,y,z)=>rk(x,y,z,7)*.4;
 Ah(P.ell(h0(0,.05,.1),[.2,.2,.21]));Ah(P.cap(h0(0,.0,.2),h0(0,-.055,.36),.135,.1),'#a3adb2');Ah(P.ell(h0(0,-.02,.43),[.08,.055,.05]),D,.03);Ah(P.ell(h0(0,-.14,.28),[.11,.07,.13]),D,.03);for(const s of[1,-1]){Ah(P.cap(h0(s*.03,.1,.31),h0(s*.19,.17,.2),.05,.045),D,.03);h.sub(P.ell(h0(s*.1,.065,.3),[.052,.036,.05],[0,0,s*.35]),.02);h.sub(P.ell(h0(s*.035,-.015,.47),[.016,.014,.02]),.01);Ah(P.line([h0(s*.19,.1,.06),h0(s*.31,.14,.0),h0(s*.37,.08,-.05)],[.06,.045,.014],.01),B,.03)}h.sub(P.line([h0(-.12,-.085,.36),h0(0,-.1,.45),h0(.12,-.085,.36)],.012,.01),.015);h.paint=paint;
 for(const s of[1,-1]){m.add(3,sph(12,8),MX(s*.1,.06,.293,0,s*.4,s*.3,.04,.024,.025),'#b8f070',GLOW(1.6));tube(m,3,[[s*.075,-.12,.34],[s*.1,-.08,.4],[s*.105,.01,.42]],t=>.026*(1-t)+.004,'#e8dcc0',BONE);
  const an=(p,r,o)=>tube(m,3,p.map(q=>[s*q[0],q[1],q[2]]),t=>r*(1-.72*t),B,[0,.9,0,1],{paint:(p,n,c)=>mul(mix(c,'#b08a5a',sm(.2,.75,p[1])),.75+.5*(noise(p[0]*30,p[1]*12,p[2]*30)*.5+.5)),...o});
  an([[.13,.17,.04],[.27,.36,-.02],[.36,.62,-.02],[.5,.83,.06],[.5,1.02,.12]],.058);an([[.26,.35,-.02],[.43,.43,.05],[.56,.58,.12]],.038);an([[.34,.55,-.02],[.28,.75,.05],[.3,.92,.1]],.032);an([[.43,.74,.02],[.6,.82,-.03],[.7,.97,-.02]],.03);an([[.2,.27,.02],[.2,.4,.14],[.25,.5,.22]],.028);
  const q=rng(s+7);for(let i=0;i<(hi?9:5);i++){const t=q(),x=s*lerp(.28,.62,t),y=lerp(.4,.84,t);m.lock([[x,y,0],[x+(q()-.5)*.05,y-.07,.01],[x+(q()-.5)*.08,y-.16-.1*q(),.02]].map(a=>[a[0],a[1]+H[1],a[2]]),.022,{c:M,c2:M2,c3:'#b8e060',ctr:[0,H[1],0],b:3,n:4,mt:[0,1,0,1]})}}
 // 이끼 갈기·수염·나뭇잎
 const q=rng(31),Y='#a6cc5a';for(let i=0;i<(hi?70:36);i++){const a=q()*TAU,r=.26+.2*q(),x=Math.cos(a)*r*1.25,z=Math.sin(a)*r*.8-.12,y=.62+.06*q()-Math.abs(x)*.12;m.lock([W(2,x,y,z),W(2,x*1.15,y+.02,z*1.2),W(2,x*1.35,y-.13-.12*q(),z*1.45)],.075,{c:M,c2:M2,c3:Y,ctr:W(2,0,.3,0),b:2,n:4,flat:.35,var:(q()-.5)*.5,mt:[0,1,0,1]})}
 for(let i=0;i<(hi?16:9);i++){const x=(i/(hi?15:8)-.5)*.22;m.lock([W(3,x,-.15,.3),W(3,x*1.2,-.24,.33),W(3,x*1.1,-.34-.1*Math.cos(x*9)-.06*q(),.3)],.05,{c:M,c2:M2,c3:Y,ctr:W(3,0,-.1,.1),b:3,n:5,var:(q()-.5)*.5,mt:[0,1,0,1]})}
 // 새겨진 문양
 for(let i=0;i<3;i++)m.add(2,plate([[0,-.05],[.1-.02*i,.03],[.085-.02*i,.055],[0,-.012],[-.085+.02*i,.055],[-.1+.02*i,.03]],.02,.006),MX(0,.3-.085*i,.352-.012*i,-.1+.12*i,0,0,1),G,GLOW(1.5));
 for(const s of[1,-1]){const L=LIMB(s);m.add(L.F,torus(.07,26,6),MX(s*.02,-.27,0,PI/2,0,0,.205,.205,.22),G,GLOW(1.2));for(let i=0;i<5;i++){const a=i/5*TAU;tube(m,L.A,[[Math.cos(a)*.13,-.05,Math.sin(a)*.13],[Math.cos(a+.7)*.165,-.2,Math.sin(a+.7)*.165],[Math.cos(a+1.4)*.145,-.38,Math.sin(a+1.4)*.145]],.026,B,[0,.95,0,1])}
  // 버섯
  for(const[x,y,z,r]of[[.1,.3,.06,.06],[.17,.26,-.04,.045],[.02,.31,-.08,.04]]){m.add(L.A,cyl(.7,1,7),MX(s*x,y,z,0,0,s*-.3,r*.4,r*1.5,r*.4),'#e8dcc0',BONE);m.add(L.A,new THREE.SphereGeometry(1,12,6,0,TAU,0,PI/2),MX(s*(x+.02),y+r*.7,z,0,0,s*-.3,r,r*.75,r),'#d8662a',[0,.6,0,1],{paint:(p,n,c)=>noise(p[0]*50,p[1]*50,p[2]*50)>.3?C('#ffe9c0'):c})}}
 for(const s of[1,-1])for(let i=0;i<3;i++)m.add(2,ico(0),MX(s*(.1+.1*i),.62-.07*i,-.36,-.6,0,s*-.3,.06,.2-.03*i,.06),'#a8e070',[.1,.3,.5,1]);
 skirt(m,{a0:-PI,a1:PI,r0:.27,r1:.36,len:u=>.3+.1*Math.sin(u*40)+.05*Math.sin(u*17),c:'#4e7a2a',c2:'#26401a',folds:14,amp:.02,y:-.02,nu:hi?60:30,sz:.9,leg:.4});
 return{m,sc:1.12,atk:'fist',rim:'#b8ff8a',heavy:1,bake:{},tri:[28000,7600]}}
};
