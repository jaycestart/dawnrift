// ===== 사람 몸 · 얼굴 · 손 · 옷 부품 =====
import {THREE,PI,TAU,clamp,lerp,sm,hyp,noise,fbm,C,mix,mul,smin,smax,SKIN,CLOTH,HAIR,STEEL,GOLD,LEATHER,GLOW,P,Model,MX,rng} from './lib.mjs';
export function humRig(p={}){const sh=p.sh??.3,hw=p.hw??.14,ar=p.ar??.32,lg=p.lg??.42,to=p.to??.5,hy=lg*2+.08;
 return[[-1,0,0,0],[0,0,hy,0],[1,0,.2,0],[2,0,to,0],[2,sh,to-.1,0],[4,0,-ar,0],[2,-sh,to-.1,0],[6,0,-ar,0],[1,hw,-.02,0],[8,0,-lg,0],[1,-hw,-.02,0],[10,0,-lg,0],[7,0,-ar,0],[5,0,-ar,0],[2,0,to-.1,-.15],[14,0,-.48,-.06],[1,0,0,0],[3,0,.1,-.08]]}
export const dims=m=>{const R=m.rig;return{sh:R[4][1],to:R[3][2],ar:-R[5][2],lg:-R[9][2],hw:R[8][1]}};
export const LIMB=s=>s>0?{A:4,F:5,L:8,S:9,W:13}:{A:6,F:7,L:10,S:11,W:12};
// 몸통·팔다리: 마디 없는 매끈한 윤곽으로 빚는다
export function body(m,p){const{sh,to,ar,lg,hw}=dims(m),k=p.k||1,a=p.ak||1,f=m.field({name:'body',cell:.019,hk:.62,wh:.026}),sk=p.skin,cl=p.cloth||sk,pa=p.pants||cl,sl=p.sleeve||cl,fo=p.fore||sk,bo=p.shin||pa,nc=p.neckc||cl,cm=c=>c===sk?SKIN:p.clothMt||CLOTH,w=(b,x,y,z)=>m.w(b,x,y,z),fem=p.fem;
 const A=(b,d,c,kk,bw)=>f.add(b,d,c,typeof c==='function'?CLOTH:cm(c),{k:kk,bw}),h0=m.off[1][1],c0=m.off[2][1],T=to/.465,n0=m.off[3][1];
 const tw=(x,y)=>{const u=sm(.06,.24,y-h0),v=sm(to-.075,to-.005,y-c0);return[[1,1-u],[2,u*(1-v)],[3,v]]},tc=(x,y,z)=>{const l=y-c0,q=y-h0;return l>to*.955?[sk,SKIN]:l>to*.8-(p.neckc===sk?Math.max(0,z)*.6:0)?[nc,cm(nc)]:q>.05?[cl,cm(cl)]:[pa,cm(pa)]};
 const F=fem?[[-.125,.085,.075,-.012],[-.06,.146,.108,-.014],[.0,.153,.11,-.012],[.07,.133,.097,-.004],[.14,.107,.081,.004],[.2,.096,.074,.007],[.2+.1*T,.108,.082,.006],[.2+.2*T,.127,.092,.0],[.2+.3*T,.137,.089,-.008],[.2+.38*T,.122,.07,-.016],[.2+.435*T,.07,.052,-.018],[.2+.475*T,.043,.044,-.014],[.2+.53*T,.04,.042,-.004],[.2+.6*T,.041,.043,.004]]
  :[[-.125,.09,.08,-.01],[-.06,.143,.108,-.012],[.0,.148,.108,-.01],[.08,.138,.1,-.002],[.16,.132,.096,.004],[.2+.06*T,.142,.1,.005],[.2+.16*T,.166,.112,.002],[.2+.26*T,.186,.12,-.006],[.2+.34*T,.18,.104,-.014],[.2+.4*T,.13,.078,-.018],[.2+.44*T,.083,.064,-.016],[.2+.48*T,.06,.058,-.01],[.2+.54*T,.055,.056,-.002],[.2+.6*T,.055,.056,.004]];
 A(2,P.prof([0,h0,0],F.map(([y,x,z,c],i)=>{const q=i>F.length-4?lerp(1,k,.4):k;return[y,x*q,z*q,c*k]})),tc,.05,tw);
 for(const s of[1,-1]){const L=LIMB(s),sx=s*sh;
  if(fem)A(2,P.ell(w(2,s*.06*k,to*.555,.056*k),[.058*k,.056,.05*k],[.12,s*.12,0]),cl,.05);else{A(2,P.ell(w(2,s*.084*k,to*.6,.07*k),[.092*k,.07,.052*k],[0,s*.2,s*-.12]),cl,.05)}
  // 어깨 선
  A(2,P.cap(w(2,s*.05*k,to*.915,-.018),w(2,sx*.9,to*.825,-.01),fem?.03*k:.05*k,fem?.04*a:.056*a),nc,.055);
  if(!p.noarms){const M=fem?1:1.06,J=m.off[L.A],E=m.off[L.F];
   A(L.A,P.prof(J,(fem?[[-ar-.02,.034,.034],[-ar,.0355,.0355],[-ar*.8,.0385,.0385],[-ar*.5,.0435,.0445,.002],[-ar*.2,.049,.051],[.0,.0515,.054,-.002,-s*.002],[.03,.044,.047,-.002,-s*.006],[.055,.022,.024,0,-s*.01]]:[[-ar-.02,.042,.042],[-ar,.0435,.0435],[-ar*.8,.048,.049],[-ar*.5,.0585,.061,.006],[-ar*.22,.061,.064,.002],[.0,.067,.069,-.002,s*.002],[.035,.056,.059,-.002,-s*.004],[.065,.028,.03,0,-s*.01]]).map(q=>[q[0],q[1]*a,q[2]*a,q[3]||0,q[4]||0])),sl,.045,(x,y)=>{const t=sm(.035,-.04,y-E[1]);return[[L.A,1-t],[L.F,t]]});
   A(L.F,P.prof(E,(fem?[[-ar+.005,.0225,.0205],[-ar*.82,.025,.0225],[-ar*.55,.0325,.0305,.002],[-ar*.25,.039,.038,.003],[-ar*.06,.037,.0375],[.02,.034,.035]]:[[-ar+.005,.031,.027],[-ar*.82,.034,.031],[-ar*.55,.045,.042,.003],[-ar*.25,.0545,.052,.004],[-ar*.06,.047,.047],[.02,.042,.043]]).map(q=>[q[0],q[1]*a,q[2]*a,q[3]||0,0])),fo,.02,(x,y)=>{const t=sm(.035,-.04,y-E[1]);return[[L.A,1-t],[L.F,t]]})}
  const K=m.off[L.S],Hp=m.off[L.L],kw=(x,y)=>{const t=sm(.05,-.06,y-K[1]);return[[L.L,1-t],[L.S,t]]};
  A(L.L,P.prof(Hp,(fem?[[-lg-.02,.046,.049,.004],[-lg,.048,.052,.006],[-lg*.85,.053,.057,.006],[-lg*.6,.066,.07,.006],[-lg*.3,.081,.085,.002],[-.02,.088,.095,-.006,-s*.002],[.06,.07,.08,-.008,-s*.012],[.1,.04,.05,-.008,-s*.02]]:[[-lg-.02,.053,.056,.004],[-lg,.056,.06,.006],[-lg*.85,.062,.066,.007],[-lg*.6,.077,.082,.008],[-lg*.3,.089,.095,.004],[-.02,.092,.1,-.004],[.06,.074,.084,-.006,-s*.01],[.1,.04,.05,-.006,-s*.02]]).map(q=>[q[0],q[1]*k,q[2]*k,q[3],q[4]||0])),pa,.045,(x,y)=>{const t=sm(.05,-.06,y-K[1]),u=sm(-.02,.1,y-Hp[1]);return[[1,u],[L.L,(1-t)*(1-u)],[L.S,t]]});
  A(L.S,P.prof(K,(fem?[[-lg+.0,.028,.031,-.006],[-lg*.88,.029,.032,-.007],[-lg*.65,.037,.041,-.011],[-lg*.35,.0485,.054,-.016,s*.003],[-lg*.12,.046,.051,-.006],[.0,.0475,.0515,.005],[.025,.045,.05,.006]]:[[-lg+.0,.036,.04,-.006],[-lg*.88,.037,.041,-.007],[-lg*.65,.048,.053,-.012],[-lg*.35,.062,.068,-.018,s*.004],[-lg*.12,.055,.06,-.006],[.0,.0555,.06,.006],[.025,.052,.057,.006]]).map(q=>[q[0],q[1]*k,q[2]*k,q[3],q[4]||0])),bo,.03,kw);
  A(1,P.ell(w(1,s*.062*k,-.055,-.05*k),[.078*k,.085,.066*k]),pa,.05)}
 if(p.paint)f.paint=p.paint;m.body=f;return f}
export function boots(m,p){const{lg}=dims(m),f=m.field({name:'boots',cell:.016,hk:.6,noEdge:1}),k=p.k||1,fem=p.fem??k<1.2,y=-lg,top=p.cuff??-lg*.5,tp=p.cuff===0?-lg*.42:top;for(const s of[1,-1]){const b=LIMB(s).S,J=m.off[b],w=(x,y,z)=>m.w(b,x,y,z),c=p.c,mt=p.mt||LEATHER,q=fem?k*.92:k,up=fem?.018:0;
 // 목: 종아리를 따라 흐른다
 const leg=h=>{const t=clamp(-h/lg);return fem?lerp(.052,.0345,sm(.3,.95,t)):lerp(.064,.046,sm(.3,.95,t))},N=[];for(let i=0;i<=6;i++){const h=lerp(y-.005,tp,i/6);N.push([h,leg(h)*k*(i===6?1.05:1),(leg(h)+.004)*k*(i===6?1.05:1),-.006-.008*Math.sin(i/6*PI)])}
 f.add(b,P.prof(J,N),c,mt,{k:.02});
 f.add(b,P.cap(w(0,y-.018+up,-.022*q),w(s*.004,y-.034+up*.3,.06*q),.035*q,.034*q),c,mt,{k:.035});f.add(b,P.ell(w(s*.005,y-.046,.098*q),[.037*q,.027*q,.056*q]),c,mt,{k:.04});f.add(b,P.ell(w(0,y-.03+up,-.03*q),[.033*q,.036*q,.033*q]),c,mt,{k:.02});
 const so=p.sole||mul(c,.45);f.add(b,P.box(w(s*.005,y-.07,.07*q),[.034*q,.008,.075*q],.008),so,LEATHER,{k:.006});if(fem)f.add(b,P.cap(w(0,y-.04,-.04*q),w(0,y-.072,-.044*q),.019*q,.0135*q),so,LEATHER,{k:.01});else f.add(b,P.box(w(0,y-.066,-.032*q),[.032*q,.013,.032*q],.008),so,LEATHER,{k:.006});
 if(p.cuff!==0)f.add(b,P.tor(w(0,tp,-.007),leg(tp)*k*1.04,.0105,null,[1,1.06]),p.trim||mul(c,1.25),p.trim?GOLD:mt,{k:.006})}
 const y0=m.w(0,0,0)[1]+.002;f.cut((x,y,z)=>y0-y,.003);f.paint=p.paint;return f}
// 주먹(무기 쥔 손) / 편 손
export function hand(m,s,p){const b=LIMB(s).W,a=p.a||1,w=(x,y,z)=>m.w(b,x*s*a,y*a,z*a),f=m.field({name:'hand',cell:.0125,hk:.46,noEdge:1}),c=p.c,mt=p.mt||SKIN;f.bone=b;
 if(p.fist){f.add(b,P.cap(w(0,.052,0),w(.005,.012,0),.0235*a,.03*a),c,mt,{k:.02});f.add(b,P.ell(w(.014,.004,0),[.027*a,.037*a,.043*a]),c,mt,{k:.03});
  for(let i=0;i<4;i++){const z=.0315-.021*i,r=(.0118-.0011*Math.abs(i-1))*a;f.add(b,P.line([w(.026,-.014,z),w(.016,-.04,z),w(-.014,-.041,z*.97),w(-.028,-.018,z*.95)],r,.008),c,mt,{k:.006})}
  f.add(b,P.line([w(.004,.02,.034),w(-.02,.002,.044),w(-.03,-.02,.03)],[.0125*a,.0115*a,.0095*a],.008),c,mt,{k:.014})}
 else{f.add(b,P.cap(w(0,.052,0),w(0,.005,0),.0225*a,.024*a),c,mt,{k:.02});f.add(b,P.ell(w(.002,-.022,.002),[.0165*a,.042*a,.034*a]),c,mt,{k:.025});
  for(let i=0;i<4;i++){const z=.0265-.0172*i,L=[.86,1,.94,.74][i],r=.0088*a;f.add(b,P.line([w(.001,-.05,z),w(-.001-.003*i,-.056-.032*L,z*1.12),w(-.008-.006*i,-.056-.072*L,z*1.2)],[r*1.06,r*.95,r*.68],.006),c,mt,{k:.007})}
  f.add(b,P.line([w(0,.0,.024),w(-.008,-.026,.044),w(-.012,-.056,.05)],[.0122*a,.0102*a,.0078*a],.008),c,mt,{k:.014})}
 if(p.paint)f.paint=p.paint;return f}
// 얼굴: 매끈한 바탕 위에 눈·눈썹·입을 그려 넣는다
export function head(m,p){m.hs=p.size??1.13;const b=3,w=(x,y,z)=>m.w(b,x,y+.01,z),S=p.skin,F=p.fem,O=m.off[3],f=m.field({name:'head',faceO:O,cell:.0125,hk:.5,bone:3,noEdge:1,box:[-.24,O[1]-.12,-.22,.24,O[1]+.42,.24]}),A=(d,k,c)=>f.add(b,d,c||S,SKIN,{k});
 A(P.ell(w(0,.198,-.022),[.11,.125,.132]),0);A(P.ell(w(0,.128,.022),F?[.092,.108,.094]:[.094,.108,.095]),.06);
 for(const s of[1,-1]){A(P.cap(w(s*(F?.044:.058),.086,.014),w(s*(F?.007:.019),F?.02:.018,.072),F?.0305:.036,F?.0145:.0235),.05);A(P.ell(w(s*.048,.088,.06),F?[.031,.032,.03]:[.032,.034,.03]),.045)}
 A(P.ell(w(0,F?.016:.014,.083),F?[.017,.0145,.015]:[.027,.018,.018]),.03);
 for(const s of[1,-1])f.sub(P.ell(w(s*.05,.134,.148),[.036,.024,.034]),.03);if(!F)A(P.cap(w(-.03,.172,.1),w(.03,.172,.1),.012),.04);
 A(P.cap(w(0,.15,.104),w(0,.1,F?.121:.126),.005,F?.0065:.0095),F?.022:.026);A(P.ell(w(0,.097,F?.1235:.1285),F?[.0075,.006,.0075]:[.0115,.0085,.01]),.014);
 A(P.ell(w(0,.056,.104),[.024,.015,.013]),.03);
 if(!p.noear)for(const s of[1,-1]){const e=w(s*.108,.128,-.014);A(P.ell(e,[.011,.032,.02],[0,s*.35,s*-.12]),.012);if(p.elf)A(P.line([w(s*.112,.142,-.02),w(s*.16,.172,-.05),w(s*.205,.196,-.085)],[.019,.012,.002],.01),.014)}
 // 얼굴 앞면은 둥근 공처럼 빛을 받게 해서 얼룩이 생기지 않는다
 f.sn=(q,n)=>{const x=q[0],y=q[1]-O[1]-.01,z=q[2];const k=.82*sm(.0,.07,z)*sm(-.03,.02,y);if(k<=0)return n;let a=[x/.011,(y-.13)/.02,(z+.02)/.0135];const l=hyp(...a)||1,nose=Math.exp(-((x/.013)**2)-(((y-.098)/.014)**2))*.45,t=k*(1-nose);a=n.map((v,i)=>lerp(v,a[i]/l,t));const r=hyp(...a)||1;return a.map(v=>v/r)};
 const brow=C(p.brow||'#3a2418'),eye=C(p.eye||'#3a6ab0'),lash=C(p.lash||mix(brow,'#140a0c',F?.72:.6)),tilt=p.tilt??.1,op=p.open??1,HX=F?.0305:.028,HY=(F?.0225:.0145)*op,EX=F?.0475:.046,EY=F?.126:.132,lip=p.lip||mix(S,'#b8564e',F?.55:.3),mw=F?.0205:.026,smile=p.smile??.004;
 const ov=(c,d,a)=>a<=0?c:mix(c,d,a),bd=(x,w,s)=>1-sm(w-s,w+s,Math.abs(x));
 f.paint=(q,n,c,mt)=>{const x=q[0],y=q[1]-O[1]-.01,z=q[2]-O[2],ax=Math.abs(x),s=Math.sign(x)||1;if(z<.02)return c;const e1=.0006;
  // 혈색
  c=ov(c,mix(S,'#ff6a5c',.42),(p.blush??(F?.5:.16))*Math.exp(-((ax-.062)**2/.00042+(y-.088)**2/.00016)));c=ov(c,mix(S,'#e0604e',.4),(F?.3:.22)*Math.exp(-(ax*ax/.00012+(y-.094)**2/.00009)));c=ov(c,mix(S,'#b85a4c',.5),.35*Math.exp(-(ax*ax/.0005+(y+.004)**2/.00022)));
  if(F)c=ov(c,'#ffffff',.2*Math.exp(-(((x+.0015)/.0026)**2+((y-.1035)/.004)**2)));c=ov(c,mix(S,'#a04a40',.55),.5*Math.exp(-(((ax-.0062)/.0026)**2+((y-(F?.0895:.0885))/.0018)**2)));
  if(p.face)c=p.face(x,y,z,c,mt)||c;
  if(!p.glow){const ex=(ax-EX)/HX,ey=(y-EY)/HY-tilt*ex*(.0225/HY),ux=ex+.12,U=Math.abs(ux)<1.13?.98*Math.pow(Math.max(0,1-Math.pow(Math.abs(ux)/1.13,2.6)),.62):0,L=Math.abs(ex)<1.04?-.74*Math.pow(Math.max(0,1-Math.pow(Math.abs(ex-.06)/1.04,2.4)),.8):0,pxy=e1/HY;
   // 눈두덩 그늘
   c=ov(c,p.shadow||mix(S,'#a8584c',.6),(p.shadow?.5:.34)*sm(1.9,.95,ey)*sm(U-.1,U+.1,ey)*sm(1.35,.9,Math.abs(ex)));
   const ins=sm(L-pxy,L+pxy,ey)*sm(U+pxy,U-pxy,ey)*(Math.abs(ex)<1.06?1:0);
   if(ins>0){let w0=mix('#b9aec4','#fbf7f5',sm(U,U-.75,ey));const rx=F?.0182:.0128,ry=(F?.0232:.0152)*Math.max(op,.85),ix=(ax-EX)+.001,iy=y-EY-(F?.0012:.0008),r=hyp(ix/rx,iy/ry);
    if(r<1.06){const v=iy/ry;let i=mix(mul(eye,1.55),mul(eye,.32),sm(-.55,.75,v));i=ov(i,mix(mul(eye,2.2),'#ffffff',.25),.75*Math.exp(-((ix/rx/.55)**2+((v+.62)/.26)**2)));i=ov(i,mul(eye,.14),sm(.78,.96,r)*.85);i=ov(i,mix(mul(eye,.1),'#08060c',.6),sm(.5,.4,hyp(ix/rx,iy/ry*1.02)));i=ov(i,mul(eye,.16),.7*sm(U-.55,U-.05,ey));w0=ov(w0,i,sm(1.03,.95,r))}
    // 반짝임은 두 눈 모두 같은 쪽
    const gx=ix*s;w0=ov(w0,'#ffffff',sm(1.15,.85,hyp((gx+.0052*(rx/.0168))/(.0046*(rx/.0168)),(iy-.0085*(ry/.0212))/(.0052*(ry/.0212)))));w0=ov(w0,'#ffffff',.85*sm(1.2,.8,hyp((gx-.0056*(rx/.0168))/.0021,(iy+.0088*(ry/.0212))/.0023)));c=ov(c,w0,ins)}
   // 윗속눈썹: 바깥으로 갈수록 두껍고 끝이 치켜 올라간다
   const th=(F?.17+.2*sm(-.8,1.0,ex):.2+.06*sm(-.6,.9,ex))*(F?1:1.25);if(Math.abs(ux)<1.16)c=ov(c,lash,sm(U-.07-pxy,U-.07+pxy,ey)*sm(U+th+pxy,U+th-pxy,ey)*sm(1.16,1.06,Math.abs(ux)));
   if(F&&ex>.78&&ex<1.48){const t=(ex-.78)/.7,yy=.18+.62*t*t,hh=.2*(1-t)+.02;c=ov(c,lash,sm(hh+pxy,hh-pxy,Math.abs(ey-yy)))}
   if(F&&ex>.3&&ex<1.12)c=ov(c,lash,.7*sm(.075+pxy,.045-pxy*.5,Math.abs(ey-L+.03))*sm(.3,.75,ex));else if(Math.abs(ex)<.95)c=ov(c,mix(S,'#8a3c34',.6),.45*sm(.09,.03,Math.abs(ey-L+.03)));
   // 쌍꺼풀
   c=ov(c,mix(S,'#8a4038',.6),.55*sm(.07,.02,Math.abs(ey-(U*1.02+th+.2)))*sm(1.05,.7,Math.abs(ex-.05)));
  }
  // 눈썹
  {const bt=(ax-.017)/(F?.058:.064),b1=(p.browt??.012)+(F?.002:0),by=(F?.1655:.163)+b1*Math.sin(clamp(bt)*PI*.68)-(p.angry||0)*(1-bt)*.011,bw=(p.browW||(F?.0030:.0055))*Math.pow(clamp(1-bt*.92),.55)*sm(-.02,.12,bt);if(bt>0&&bt<1)c=ov(c,brow,.92*sm(bw+e1,bw-e1,Math.abs(y-by)))}
  // 입
  if(!p.mask&&z>.06&&ax<mw+.005){const t=ax/mw,my=.0565+smile*t*t-.0011*Math.exp(-((ax/.005)**2)),q=Math.max(0,1-t*t),u=(F?.0054:.0036)*q*(1-.35*Math.exp(-((ax/.0042)**2))),l=(F?.0078:.0052)*Math.sqrt(q)*q**.15;c=ov(c,mul(lip,.86),(F?.85:.4)*sm(my+u+e1,my+u-e1,y)*sm(my-e1,my+e1,y)*(t<1));c=ov(c,lip,(F?.85:.4)*sm(my-l-e1,my-l+e1,y)*sm(my+e1,my-e1,y)*(t<1));if(F)c=ov(c,'#fff0ec',.5*Math.exp(-(((x+.002)/.0055)**2+((y-my+l*.5)/.0013)**2)));c=ov(c,mix(mul(lip,.3),'#3a1014',.4),.9*sm(.0011+e1*.6,.0011-e1*.6,Math.abs(y-my))*sm(1.1,.9,t))}
  if(p.beard){const l=sm(.07,.04,y+Math.abs(ax-.04)*.12)+sm(.066,.1,ax)*sm(.135,.075,y)*.8;c=ov(c,p.beard,.62*clamp(l)*(y>.05&&y<.063&&ax<.024?0:1))}
  return c};m.head=f;
 if(p.glow)for(const s of[1,-1])m.add(3,new THREE.SphereGeometry(1,14,8),MX(s*.046,.142,.102,0,s*.42,s*(tilt+.22),.027,.0085*op,.009),p.eye,GLOW(p.glow));
 return f}
// 머리 씌움 + 가닥
export function hairCap(m,c,o={}){const O=m.off[3],b=m.head,f=m.field({name:'cap',cell:.0145,hk:.6,bone:3,noEdge:1});const ln=o.line||((x,y,z)=>Math.max(-(y-.205-(z>0?.02:0)+sm(.06,-.06,z)*.16+sm(.05,.1,Math.abs(x))*.0),-(.118-z)));
 f.add(3,(x,y,z)=>smax(b.p[0].d(x,y,z)-(o.off||.02),ln(x-O[0],y-O[1]-.01,z-O[2]),.012),c,HAIR);f.sn=(q,n)=>{const a=[q[0],(q[1]-O[1]-.17),q[2]+.02],l=hyp(...a)||1,r=n.map((v,i)=>lerp(v,a[i]/l,.7)),k=hyp(...r)||1;return r.map(v=>v/k)};f.paint=(p,n)=>{const a=Math.atan2(p[0],p[2]-O[2]+.03),q=noise(a*7,p[1]*2,3)*.5+.5;return mul(mix(o.c2||mul(c,.5),c,sm(-.45,.55,n[1]+.25)),.92+.12*q)};return f}
export const cape=(m,o)=>{const b=14,O=m.off[14],n=m.hi?22:12,L=o.len,W=o.w;return m.sheet(n,m.hi?22:11,(u,v)=>{const x=(u-.5),ww=W*(1+v*(o.flare??.75)),fold=Math.sin(u*PI*(o.folds||7))*.022*sm(.05,.6,v)*(1-.3*v);const torn=o.torn?o.torn*Math.abs(Math.sin(u*23)+.6*Math.sin(u*41))*sm(.85,1,v)*.5:0;return[O[0]+x*ww*2,O[1]-v*(L-torn)+(o.up||0)*(1-v)*Math.abs(x)*2*.1,O[2]-.03-v*(o.back??.14)+x*x*(o.wrap??.75)*(1-v*.55)+fold]},{bonef:(u,v)=>[[14,1-sm(.25,.75,v)],[15,sm(.25,.75,v)]],...(o.trim?(t=>({eu:[t,t+.004,1-t-.004,1-t],ev:[1-t*W*1.6/L-.004,1-t*W*1.6/L]}))(o.tw||.035):{}),...o,c:(u,v,mt)=>{const e=Math.min(u,1-u,(1-v)*L/W/1.6);if(o.trim&&e<(o.tw||.035)+1e-6){mt.splice(0,4,...GOLD);return o.trim}const f=.5+.5*Math.sin(u*PI*(o.folds||7));let c=mix(o.c2||mul(o.c,.35),o.c,sm(1.05,.1,v));c=mul(c,.86+.2*f);if(o.pat)c=o.pat(u,v,c,mt)||c;return c}})};
// 치마: 골반 둘레를 도는 천.  a0..a1 각도(앞=0), 다리뼈에 함께 실려 걸을 때 갈라진다
export const skirt=(m,o)=>{const O=m.off[1],a0=o.a0??-PI,a1=o.a1??PI,hi=m.hi;return m.sheet(o.nu||(hi?44:22),hi?16:8,(u,v)=>{const a=lerp(a0,a1,u),L=typeof o.len==='function'?o.len(u,a):o.len,r=lerp(o.r0,o.r1,Math.pow(v,o.pw||.8))+(o.amp??.03)*v*Math.sin(a*(o.folds||9)+(o.ph||0)),sx=o.sx||1,sz=o.sz||.82;return[O[0]+Math.sin(a)*r*sx,O[1]+(o.y??.05)-L*v,O[2]+Math.cos(a)*r*sz+(o.oz||0)]},{...(o.trim?(t=>{const L=typeof o.len==='function'?o.len(.5,0):o.len,q=t/((a1-a0)*lerp(o.r0,o.r1,.6));return{ev:[1-t/L-.005,1-t/L],eu:o.a0===undefined?[]:[q,q+.006,1-q-.006,1-q]}})(o.tw||.022):{}),flip:o.flip,bonef:(u,v,p)=>{const k=sm(.1,.9,v)*(o.leg??.55),s=clamp((p[0]+.05)/.1),q=sm(0,.3,v);return[[1,1-q],[16,q*(1-k)],[8,q*k*s],[10,q*k*(1-s)]]},mt:o.mt,c:(u,v,mt)=>{const L=typeof o.len==='function'?o.len(u,0):o.len;const e=Math.min((1-v)*L,o.a0===undefined?9:Math.min(u,1-u)*(a1-a0)*lerp(o.r0,o.r1,.6));if(o.trim&&e<(o.tw||.022)+1e-6){mt.splice(0,4,...GOLD);return o.trim}const f=.5+.5*Math.sin(lerp(a0,a1,u)*(o.folds||9)+(o.ph||0));let c=mix(o.c2||mul(o.c,.4),o.c,sm(1.1,0,v));c=mul(c,.84+.24*f);if(o.pat)c=o.pat(u,v,c,mt)||c;return c}})};
// 보석 · 띠 · 관
export const gem=(m,b,p,r,c,o={})=>{m.add(b,new THREE.TorusGeometry(1.08,.24,6,m.hi?18:10),MX(...p,...(o.rot||[0,0,0]),r,r*(o.sy||1),r),o.ring||'#e2b45a',GOLD);m.add(b,new THREE.SphereGeometry(1,m.hi?14:8,m.hi?9:6),MX(...p,...(o.rot||[0,0,0]),r*.95,r*.95*(o.sy||1),r*.6),c,[0,.12,o.e??.7,1],{paint:(q,n,cc)=>mix(mul(cc,.35),mul(cc,1.6),sm(-.5,.9,n[1]))})};
export const tube=(m,b,pts,r,c,mt,o={})=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),o.closed),n=o.n||(m.hi?pts.length*5:pts.length*3),k=o.k||(m.hi?8:5),g=new THREE.TubeGeometry(cv,n,1,k,!!o.closed),q=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<=n;i++){const t=i/n,R=typeof r==='function'?r(t):r,c0=cv.getPointAt(t);for(let j=0;j<=k;j++){const id=i*(k+1)+j;q.setXYZ(id,c0.x+nn.getX(id)*R,c0.y+nn.getY(id)*R,c0.z+nn.getZ(id)*R)}}return m.add(b,g,MX(),c,mt,o)};
export const plate=(pts,d=.03,bv=.012)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:1,curveSegments:8}).translate(0,0,-d/2);
export const cyl=(a,b,n=10)=>new THREE.CylinderGeometry(a,b,1,n),cone=(n=8)=>new THREE.ConeGeometry(1,1,n),sph=(a=12,b=8)=>new THREE.SphereGeometry(1,a,b),ico=(d=0)=>new THREE.IcosahedronGeometry(1,d),torus=(r,n=20,k=6,arc=TAU)=>new THREE.TorusGeometry(1,r,k,n,arc);
// ---- 공용 꾸밈 ----
export const gold=(mt,c='#d9a64a')=>{mt.splice(0,4,...GOLD);return C(c)};
// 겹친 어깨판
export function pad(m,s,o){const b=LIMB(s).A,N=o.n||3,G=o.trim;for(let i=0;i<N;i++){const f=m.field({name:'pad'+i,cell:.013,bone:b}),R=o.r||[.16,.125,.155],q=1-i*.1,c=m.w(b,s*((o.x??.04)+i*.013),(o.y??.05)-i*(o.st||.056),0),r=R.map(a=>a*q),e=P.ell(c,r,[0,0,s*-.3]),cy=c[1]-r[1]*.25;f.p.push({b,c:C(i?mul(o.c,.84):o.c),mt:o.mt||STEEL,k:0,op:0,d:(x,y,z)=>smax(e(x,y,z),-(y-cy-s*(x-c[0])*-.28),.008)});f.paint=(p,n,cc,mt)=>{const t=p[1]-cy+s*(p[0]-c[0])*.28;if(n[1]<-.55&&t<.012)return mul(cc,.42);if(G&&t<.0135)return gold(mt,G);return o.paint?o.paint(p,n,cc,mt):cc}}}
export function strands(m,o){const H=m.off[3],q=rng(o.seed||11),hi=m.hi,N=hi?o.n:Math.ceil(o.n*.6);for(let i=0;i<N;i++){const a=lerp(-2.5,2.5,(i+q())/N),b0=q(),x=Math.sin(a*.72),u=Math.abs(a)/2.5,L=o.len*(.75+.35*q()),w=o.wave||0,ph=q()*6,out=o.out||0;const bx=x*.135;const pts=[[x*.05,.325-.03*u,.085-.1*u],[x*.112,.338-.045*u,.03-.1*u],[x*.15,.24-.07*u,-.08-.05*u],[bx+w*.5*Math.sin(ph),.1,-.145-.03*b0],[bx*(1+out*.5)+w*Math.sin(ph+1.6),.1-L*.5,-.15-.05*b0-(o.back||0)*.5],[bx*(.75+out)+w*Math.sin(ph+3.4),.1-L,-.13-.05*b0-(o.back||0)]];
 m.lock(pts.map(p=>[p[0],p[1]+H[1],p[2]]),(o.w||.036)*(.85+.4*q()),{c:o.c,c2:o.c2,c3:o.c3,ctr:[0,H[1]+.12,0],b:3,n:hi?12:7,var:(q()-.5)*.35,mt:o.mt,bonef:(p,t)=>[[3,1-sm(.35,.95,t)],[17,sm(.35,.95,t)]]})}}
export const lockH=(m,pts,w,o)=>{const H=m.off[3];return m.lock(pts.map(p=>[p[0],p[1]+H[1],p[2]]),w,{ctr:[0,H[1]+.12,0],b:3,n:m.hi?10:6,...o})};
export const around=(n,f)=>{for(let i=0;i<n;i++)f(i/n*TAU,i)};
// 벌어진 소매
export const sleeve=(m,s,o)=>{const b=LIMB(s).F,O=m.off[b],n=m.hi?20:12;return m.sheet(n,m.hi?10:6,(u,v)=>{const a=u*TAU,r=lerp(o.r0||.055,o.r1,Math.pow(v,o.pw||1.6))*(1+.06*Math.sin(a*6)*v);const L=o.len*(1+(o.droop??.35)*.3*v*Math.max(0,-Math.cos(a)));return[O[0]+Math.sin(a)*r,O[1]+(o.y??0)-L*v,O[2]+Math.cos(a)*r]},{b,bonef:()=>[[b,1]],ev:o.trim?[1-(o.tw||.02)/o.len-.005,1-(o.tw||.02)/o.len]:[],c:(u,v,mt)=>{if(o.trim&&(1-v)*o.len<(o.tw||.02)+1e-6)return gold(mt,o.trim);return mul(mix(o.c2||mul(o.c,.6),o.c,sm(-.3,.6,v)),.9+.14*(.5+.5*Math.sin(u*TAU*6)))}})};

// 두상을 따라 흐르는 길: 방위 a(앞=0), 높이 y
const onHead=(a,y,off)=>{const u=(y-.2)/(.126+off),k=u>0?Math.sqrt(Math.max(.015,1-u*u)):1-.10*sm(0,-1.3,u);return[Math.sin(a)*(.111+off)*k,y,-.022+Math.cos(a)*(.133+off)*k]};
export const flow=(a0,a1,y0,y1,off=.02,out=0)=>{const P=[];for(let i=0;i<=6;i++){const t=i/6;P.push(onHead(lerp(a0,a1,Math.pow(t,.8)),lerp(y0,y1,t*(.55+.45*t)),off*(.35+.65*sm(0,.4,t))+out*t*t))}return P};
// 앞머리: part 가르마 방위, y(a) 끝 높이, n 다발 수
export function bangs(m,o){const q=rng(o.seed||4),n=m.hi?o.n||11:Math.ceil((o.n||11)*.75),A=o.span||1.25;for(let L=0;L<2;L++)for(let i=0;i<n-L;i++){const a=lerp(-A,A,(i+.5+L*.5)/n),pt=o.part||0,d=a-pt,s=Math.sign(d)||1,y=o.y(a)+(q()-.5)*.02+L*.018;lockH(m,flow(pt+d*.3,a+s*(o.sweep??.12)*(1-.3*q()),.327,y,.018+.009*L,o.out||.004),(o.w||.04)*(.9+.25*q())*(1-.12*L),{...o.hc,n:m.hi?11:7,flat:.34,tp:2.0,var:(q()-.5)*.35})}}
export function braid(m,b,pts,r,hc){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),L=cv.getLength(),n=Math.round(L/(r*.82)),f=m.field({name:'braid',cell:.014,hk:.6,bone:b,noEdge:1});for(let i=0;i<=n;i++){const t=i/n,p=cv.getPointAt(t),R=r*(1-.38*t),s=i%2?1:-1;f.add(b,P.ell(m.w(b,p.x+s*R*.42,p.y,p.z),[R*.82,R*1.0,R*.8],[0,0,s*.62]),s>0?hc.c:mix(hc.c,hc.c2,.22),HAIR,{k:.004})}f.paint=(p,n,c)=>mix(c,hc.c2,.45*sm(.2,-.8,n[1]));return f}
