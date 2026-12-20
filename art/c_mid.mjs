import {THREE,PI,TAU,clamp,lerp,sm,hyp,qnoise as noise,qfbm as fbm,C,mix,mul,smin,smax,SKIN,CLOTH,HAIR,STEEL,GOLD,LEATHER,GLOW,STONE,BONE,P,Model,MX,rng} from './lib.mjs';
import {humRig,dims,LIMB,body,boots,hand,head,hairCap,cape,skirt,gem,tube,plate,cyl,cone,sph,ico,torus,gold,pad,strands,lockH,around,sleeve,bangs,flow,braid} from './human.mjs';
export default {
// 이그나 — 불꽃 머리의 마도사
igna(hi){const m=new Model(humRig({sh:.245,ar:.31,lg:.48,to:.465}),hi),{to,ar,lg}=dims(m),S='#f0bb98',R='#a8201c',K='#34101a',O='#ff8a2a',G='#e0a848',W=(b,...a)=>m.w(b,...a),y0=m.off[2][1],H=m.off[3];
 const bd=body(m,{fem:1,k:1.04,ak:.98,skin:S,cloth:S,pants:K,sleeve:S,fore:S,shin:K,neckc:S});boots(m,{k:1.12,c:'#5a1418',trim:G,cuff:-.1,paint:(p,n,c,mt)=>c});
 const filig=(p,c,mt)=>{const x=Math.abs(p[0]),l=p[1]-y0;const q=Math.sin(x*70+Math.sin(l*40)*2)*Math.cos(l*55);return q>.72?gold(mt,G):c};
 m.shell(bd,.015,(x,y,z)=>{const l=y-y0,ax=Math.abs(x);return Math.max(l-.335-(z>0?.045*sm(.0,.1,ax)-.0:-.05)+sm(.1,.2,ax)*.05,-(l+.16+(z>0?sm(.1,0,ax)*.05:0)),ax-.168)},{name:'cor',c:R,mt:CLOTH,trim:G,tw:.012,bone:(x,y)=>{const t=sm(-.1,.06,y-y0);return[[1,1-t],[2,t]]},cell:.0125,paint:(p,n,c,mt)=>{const x=Math.abs(p[0]),l=p[1]-y0;if(p[2]>0){if(x<.034-l*.02&&l<.22){if(Math.abs(x-.032+l*.02)<.005)return gold(mt,G);const k=((l*26)%1+1)%1;return mul('#4a1018',k<.16?2:1)}if(l<.2&&Math.abs(x-.075-l*.12)<.004)return gold(mt,G)}return mul(filig(p,c,mt),.9)}});
 gem(m,2,[0,.262,.142],.03,O,{e:3});m.add(1,torus(.12,30,6),MX(0,.085,0,PI/2,0,0,.142,.118,.12),G,GOLD);gem(m,1,[0,.085,.125],.034,O,{e:2.4});
 // 깃: 불꽃 모양 날개 옷깃
 for(const s of[1,-1])for(let i=0;i<3;i++)m.add(2,plate([[0,0],[.06,.02],[.11,.12],[.13,.27],[.06,.2],[.0,.12]],.012,.006),MX(s*(.075+.035*i),.37-.02*i,-.07-.01*i,-.25,s>0?.5+.35*i:PI-.5-.35*i,0,1.15-.2*i),i%2?G:R,i%2?GOLD:CLOTH,{paint:(p,n,c)=>i%2?c:mix(c,O,sm(.5,.66,p[1]))});
 // 치마: 앞이 갈라진 겹치마
 skirt(m,{a0:.42,a1:TAU-.42,r0:.14,r1:.5,len:u=>.98-.3*Math.pow(Math.abs(u-.5)*2,3),c:R,c2:'#4a0d14',trim:G,tw:.03,folds:13,amp:.04,y:.07,nu:hi?60:30,pw:1.15,sz:.95,leg:.35,pat:(u,v,c)=>{const t=v+.05*Math.sin(u*80);return t>.72?mix(c,O,sm(.72,1,t)*.85):c}});
 skirt(m,{a0:.5,a1:TAU-.5,r0:.145,r1:.34,len:u=>.5-.12*Math.abs(Math.sin(u*22)),c:'#c8361e',c2:'#6a1216',trim:G,tw:.018,folds:11,amp:.022,y:.09,nu:hi?44:22,sz:.95,leg:.3});
 skirt(m,{a0:-.3,a1:.3,r0:.145,r1:.2,len:u=>.78-.3*Math.abs(u-.5),c:'#4a1018',c2:'#200810',trim:G,tw:.016,folds:5,amp:.006,y:.07,nu:hi?10:6,sz:1,leg:.5,pat:(u,v,c)=>{const x=Math.abs(u-.5)*2,f=v*3.2%1;return x<.55*(1-f)*Math.sin(f*PI)+.04?mix(O,'#ffd060',f):c}});
 for(const s of[1,-1]){const L=LIMB(s);hand(m,s,{fist:s<0,free:s>0,a:1.0,c:S});sleeve(m,s,{y:-.1,len:.2,r0:.042,r1:.09,droop:.8,c:'#d8481e',c2:'#6a1016',trim:G,tw:.02});
  m.shell(bd,.012,(x,y,z)=>{const l=y-m.off[L.A][1];return Math.max(l+.12,-(l+ar+.04),-(s*x-.16))},{name:'up',c:R,mt:CLOTH,trim:G,tw:.011,bone:(x,y)=>{const t=sm(-.04,.04,y-m.off[L.F][1]);return[[L.F,1-t],[L.A,t]]},cell:.012});
  pad(m,s,{n:2,r:[.098,.07,.1],c:G,mt:GOLD,trim:'#ffdf90',y:.03,x:.015,st:.035});gem(m,L.A,[s*.1,.06,.03],.022,O,{e:2.6,rot:[0,s*1.1,0]});
  m.shell(bd,.011,(x,y,z)=>{const l=y-m.off[L.L][1];return Math.max(Math.abs(l+.3)-.012)},{name:'gar',c:G,mt:GOLD,bone:L.L,cell:.011})}
 head(m,{skin:S,fem:1,eye:'#ff9a20',brow:'#8a2410',lip:'#c23a30',shadow:'#8a2a1c',tilt:.2,angry:.5,browt:.016,smile:.007,face:(x,y,z,c)=>{const ax=Math.abs(x);if(z>.05&&ax<.012&&Math.abs(y-.225)<.018*(1-ax/.012))return C('#ff9a30');return c}});
 hairCap(m,'#d8431a',{c2:'#7a1a0c',off:.02,line:(x,y,z)=>-(y-.175-sm(.0,.1,z)*.052+sm(.02,-.06,z)*.16)});
 // 타오르는 머리
 const q=rng(21),fh=(pts,w,v=0,e=.35)=>lockH(m,pts,w,{c:'#ee5a1c',c2:'#b02a10',c3:'#ffb63a',var:v,mt:[0,.6,e*.2,.5],bonef:(p,t)=>[[3,1-sm(.3,.9,t)*.8],[17,sm(.3,.9,t)*.8]]});
 for(let i=0;i<(hi?44:26);i++){const a=lerp(-1,1,q()),u=Math.abs(a),s=Math.sign(a)||1,h=q(),L=.2+.28*h;fh([[a*.06,.318-.02*u,.085-.1*u],[a*.13,.34-.05*u,.02-.1*u],[a*.18,.33-.1*u,-.1-.06*h],[a*.22+.03*Math.sin(h*9),.33+L*.35-.2*u,-.2-.08*h],[a*.2+.05*Math.sin(h*9+2),.36+L-.35*u,-.25-.1*h]],.05+.014*q(),(q()-.5)*.3,.3+.5*h)}
 for(let i=0;i<(hi?20:12);i++){const a=lerp(-1,1,(i+.5)/(hi?20:12)),h=q();fh([[a*.12,.28,-.06],[a*.16,.16,-.13],[a*.19,.02,-.16],[a*.24,-.1-.1*h,-.19],[a*.27,-.14-.12*h,-.27]],.044,(q()-.5)*.4,.25)}
 bangs(m,{hc:{c:'#ee5c1e',c2:'#a82a12',c3:'#ffc24a',mt:[0,.6,.22,.5]},n:9,part:.18,span:1.25,sweep:.26,w:.04,out:.016,y:a=>.222-.12*sm(.3,1.1,Math.abs(a)),seed:3});for(const s of[1,-1])fh([...flow(s*.45,s*1.2,.325,.1,.028,.012),[s*.145,.0,.075],[s*.175,-.07,.1]],.036,.1,.22);
 m.add(3,torus(.05,40,6),MX(0,.243,-.012,PI/2-.2,0,0,.143,.163,.12),G,GOLD);for(let i=-2;i<3;i++)m.add(3,plate([[-.012,0],[.012,0],[0,.09-.022*Math.abs(i)]],.008,.004),MX(Math.sin(i*.36)*.143,.272-.004*i*i,-.012+Math.cos(i*.36)*.158,-.15,i*.36,0),G,GOLD);gem(m,3,[0,.276,.148],.017,O,{e:3});
 // 지팡이: 불꽃 화로
 m.add(12,cyl(1,1.15,10),MX(0,0,.05,PI/2,0,0,.02,1.75,.02),'#4a1c14',LEATHER,{paint:(p,n,c)=>((p[2]*9+Math.atan2(p[1],p[0])/TAU)%1+1)%1<.16?C(G):c});for(const z of[-.8,-.1,.16,.72])m.add(12,cyl(1,1,12),MX(0,0,z,PI/2,0,0,.03,.035,.03),G,GOLD);
 for(let i=0;i<5;i++){const a=i/5*TAU;tube(m,12,[[0,0,.74],[Math.cos(a)*.09,Math.sin(a)*.09,.82],[Math.cos(a)*.14,Math.sin(a)*.14,.97],[Math.cos(a)*.1,Math.sin(a)*.1,1.12],[Math.cos(a)*.15,Math.sin(a)*.15,1.2]],t=>.02*(1-t*.75),G,GOLD)}
 m.add(12,ico(2),MX(0,0,.98,0,0,0,.085,.085,.1),'#ffb040',GLOW(2));for(let i=0;i<(hi?10:7);i++){const a=i*2.4,r=.05;m.lock([W(12,Math.cos(a)*r,Math.sin(a)*r,.96),W(12,Math.cos(a)*r*1.5,Math.sin(a)*r*1.5,1.08),W(12,Math.cos(a+.6)*r*.9,Math.sin(a+.6)*r*.9,1.2+.1*q())],.04,{c:'#ff7a1a',c2:'#ffd060',c3:'#ff4a10',ctr:W(12,0,0,1),b:12,n:5,mt:[0,.5,2.6,1]})}
 return{m,sc:1,atk:'staff',rim:'#ffb070'}},
// 세레나 — 서리 왕관의 여왕
serena(hi){const m=new Model(humRig({sh:.24,ar:.32,lg:.51,to:.475}),hi),{to,ar,lg}=dims(m),S='#f2dcd6',B='#3f78c0',D='#17305f',I='#c4d6ee',C1='#8fe4ff',G='#d8e6f6',W=(b,...a)=>m.w(b,...a),y0=m.off[2][1],H=m.off[3];const ICE=[.1,.12,.35,1],SIL=[.8,.26,0,.75];
 const bd=body(m,{fem:1,k:.98,ak:.9,skin:S,cloth:S,pants:D,sleeve:S,fore:S,shin:D,neckc:S});boots(m,{k:1.05,c:I,mt:STEEL,trim:null,cuff:0});const sil=(mt,c=G)=>{mt.splice(0,4,...SIL);return C(c)};
 // 얼음 흉갑
 m.shell(bd,.02,(x,y,z)=>{const l=y-y0,ax=Math.abs(x);return Math.max(l-.34+sm(0,.1,ax)*-.035+sm(.1,.2,ax)*.07-(z>0?0:.05),-(l+.0-ax*.35+(z>0?.04*sm(.08,0,ax):0)),ax-.163)},{name:'cui',c:'#7fa6da',mt:STEEL,trim:'#eaf4ff',tw:.013,bone:2,cell:.0125,paint:(p,n,c,mt)=>{const x=Math.abs(p[0]),l=p[1]-y0;if(p[2]>0){const q=Math.abs(x-.02-Math.max(0,l-.06)*.42);if(q<.005)return sil(mt,'#ffffff');if(x<.02+Math.max(0,l-.06)*.42)return mul(B,.9)}return mix(c,'#c8e0ff',.4*sm(0,.3,l))}});
 m.shell(bd,.012,(x,y,z)=>{const l=y-y0;return Math.max(l-.02,-(l+.17),Math.abs(x)-.155)},{name:'wst',c:D,mt:CLOTH,bone:(x,y)=>{const t=sm(-.12,.03,y-y0);return[[1,1-t],[2,t]]},cell:.0135,paint:(p,n,c,mt)=>{const k=((p[1]*28+Math.abs(p[0])*6)%1+1)%1;return k<.14?sil(mt,'#9fb8dc'):c}});
 gem(m,2,[0,.268,.15],.032,C1,{e:3,ring:'#eaf4ff',sy:1.35});m.add(1,torus(.12,30,6),MX(0,.075,0,PI/2,0,0,.142,.118,.14),G,SIL);gem(m,1,[0,.07,.125],.036,C1,{e:2.4,ring:'#eaf4ff'});
 // 목깃 얼음 결정
 for(let i=0;i<9;i++){const a=(i-4)*.36,L=.46-.045*Math.abs(i-4)+(i%2?-.1:0);m.add(2,new THREE.ConeGeometry(1,1,5),MX(Math.sin(a)*.2,.37+Math.cos(a)*.1,-.12,-.5,0,-a*.95,.034,L,.022),C1,ICE,{paint:(p,n,c)=>mix(mul(B,.9),'#eaffff',sm(.4,.8,p[1]+.2*Math.abs(p[0])))})}
 for(const s of[1,-1]){const L=LIMB(s);hand(m,s,{fist:s<0,free:s>0,a:.98,c:'#5f86c8',mt:CLOTH});pad(m,s,{n:3,r:[.112,.085,.11],c:'#9ab8e2',trim:'#eef6ff',y:.035,x:.02,st:.04});for(let i=0;i<3;i++)m.add(L.A,new THREE.ConeGeometry(1,1,5),MX(s*(.07+.045*i),.14-.035*i,-.01,0,0,s*(-.35-.35*i),.024,.17-.035*i,.02),C1,ICE,{paint:(p,n,c)=>mix(B,'#eaffff',sm(.08,.22,p[1]))});
  m.shell(bd,.011,(x,y,z)=>{const l=y-m.off[L.A][1];return Math.max(l+.15,-(l+ar*2-.03),-(s*x-.14))},{name:'glv',c:B,mt:CLOTH,trim:'#eaf4ff',tw:.012,bone:(x,y)=>{const t=sm(-.04,.04,y-m.off[L.F][1]);return[[L.F,1-t],[L.A,t]]},cell:.012});sleeve(m,s,{y:-.1,len:.2,r0:.042,r1:.092,droop:.8,c:'#9fd0f4',c2:B,trim:'#f4fbff',tw:.018})}
 // 겹드레스
 skirt(m,{a0:.34,a1:TAU-.34,r0:.135,r1:.6,len:u=>1.1-.12*Math.pow(Math.abs(u-.5)*2,4),c:'#86bcea',c2:D,trim:'#f2f9ff',tw:.034,folds:15,amp:.045,y:.06,nu:hi?66:32,pw:1.25,sz:.95,leg:.25,pat:(u,v,c)=>{const a=u*60,f=Math.abs(((a)%1)-.5);const g=v>.6&&Math.abs(v-.8-.1*Math.cos(a*TAU))<.012;return g?C('#eafaff'):mix(c,'#e2f4ff',sm(.65,1,v)*.75)}});
 skirt(m,{a0:.4,a1:TAU-.4,r0:.14,r1:.36,len:u=>.52-.16*Math.abs(Math.sin(u*19)),c:B,c2:D,trim:'#eaf4ff',tw:.018,folds:12,amp:.02,y:.08,nu:hi?44:22,sz:.95,leg:.25});
 skirt(m,{a0:-.36,a1:.36,r0:.14,r1:.27,len:u=>1.02-.22*Math.abs(u-.5),c:D,c2:'#0c1a38',trim:'#eaf4ff',tw:.018,folds:6,amp:.01,y:.065,nu:hi?12:7,sz:1,leg:.4,pat:(u,v,c,mt)=>{const x=Math.abs(u-.5)*2,y=Math.abs((v*3)%1-.5)*2;return Math.abs(x*1.4+y-.8)<.09||x<.05&&y<.5?C('#a8dcff'):c}});
 cape(m,{len:1.22,w:.36,c:'#5f97d6',c2:'#14264e',trim:'#eef6ff',tw:.03,folds:9,wrap:.8,back:.28,flare:1.1});
 head(m,{skin:S,fem:1,eye:'#4ac0ff',brow:'#a9c4dc',lip:'#c06a86',shadow:'#5a86c8',lash:'#23304f',tilt:.17,browt:.014,angry:.2,smile:.004,face:(x,y,z,c)=>{const ax=Math.abs(x);if(z>.05&&hyp(ax-.083,(y-.112)*.8)<.005||z>.05&&hyp(ax-.078,(y-.1)*.8)<.0035)return C('#8fe0ff');return c}});
 hairCap(m,'#d4e4f6',{c2:'#86a8d4',off:.022,line:(x,y,z)=>-(y-.175-sm(.0,.1,z)*.055+sm(.02,-.06,z)*.16)});strands(m,{n:40,len:.74,w:.05,wave:.028,out:.28,back:.06,seed:9,c:'#d4e4f6',c2:'#7f9fcc',c3:'#eef6ff'});
 {const hc={c:'#d4e4f6',c2:'#86a8d4',c3:'#f0f7ff'};bangs(m,{hc,n:9,part:.0,span:1.2,sweep:.22,w:.04,y:a=>.232-.10*sm(.25,.95,Math.abs(a)),seed:6});for(const s of[1,-1]){lockH(m,[...flow(s*.3,s*1.0,.325,.1,.026,.004),[s*.118,-.04,.07],[s*.105,-.2,.095],[s*.088,-.33,.1]],.04,{...hc,n:hi?16:9,flat:.36});lockH(m,[...flow(s*.5,s*1.35,.32,.06,.03,.008),[s*.15,-.12,.03],[s*.15,-.3,.055],[s*.125,-.44,.06]],.044,{...hc,n:hi?16:9,var:-.2,flat:.36})}}
 // 얼음 왕관
 m.add(3,torus(.05,40,6),MX(0,.25,-.012,PI/2-.18,0,0,.146,.164,.16),'#eef6ff',SIL);for(let i=-4;i<5;i++){const a=i*.34,L=[.25,.13,.19,.11,.13][Math.abs(i)];m.add(3,new THREE.ConeGeometry(1,1,5),MX(Math.sin(a)*.146,.278+L/2-.01*Math.abs(i),-.012+Math.cos(a)*.16,.0+.12*Math.cos(a),0,-Math.sin(a)*.25,.017,L,.013),C1,ICE,{paint:(p,n,c)=>mix('#9fd8f8','#f4ffff',sm(.26,.42,p[1]))})}gem(m,3,[0,.284,.152],.018,C1,{e:3,ring:'#fff',sy:1.4});
 // 지팡이
 m.add(12,cyl(1,1.1,10),MX(0,0,.05,PI/2,0,0,.017,1.7,.017),'#c4d6ee',SIL);for(const z of[-.78,-.12,.14,.7])m.add(12,cyl(1,1,10),MX(0,0,z,PI/2,0,0,.027,.03,.027),'#f2f8ff',SIL);m.add(12,new THREE.OctahedronGeometry(1),MX(0,0,1.0,0,0,.4,.075,.075,.19),C1,[.1,.1,1.7,1],{paint:(p,n,c)=>mix('#3f9aee','#f0ffff',sm(-.5,.8,n[1]+n[2]*.4))});for(let i=0;i<6;i++){const a=i/6*TAU;tube(m,12,[[0,0,.72],[Math.cos(a)*.1,Math.sin(a)*.1,.8],[Math.cos(a)*.15,Math.sin(a)*.15,.94],[Math.cos(a)*.11,Math.sin(a)*.11,1.12]],t=>.015*(1-t*.8),'#eaf4ff',SIL);m.add(12,new THREE.ConeGeometry(1,1,5),MX(Math.cos(a+.5)*.12,Math.sin(a+.5)*.12,.84,PI/2-Math.sin(a+.5)*.7,0,-Math.cos(a+.5)*.7,.02,.17,.02),C1,ICE)}
 return{m,sc:1.02,atk:'staff',rim:'#b8ecff'}}
};
