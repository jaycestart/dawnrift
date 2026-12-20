// ===== 대표 화면용 영웅 자세 · 빛줄기 · 무대 조명 =====
// b: 뼈마다 [x,y,z] 더하기, a: [동작, 멈출 시점], y: 높이
const HERO=(()=>{const H=HB;const st=(l,r,tw=0)=>({[H.lL]:[-l,.22,.12],[H.sL]:[l*1.05],[H.lR]:[r,-.34,-.14],[H.sR]:[r*.75],[H.hip]:[0,tw,0]});return{
  bron:{y:-.05,b:{...st(.5,.34,.18),[H.chest]:[.06,-.42,0],[H.head]:[-.02,.26,0],[H.aR]:[-.55,0,-.55],[H.fR]:[-.35,0,0],[H.wR]:[-.35,.1,0],[H.aL]:[-.85,.2,.12],[H.fL]:[-.55,0,0],[H.c1]:[.35,0,.06],[H.c2]:[.35,0,0]}},
  ragna:{y:-.1,b:{...st(.72,.48,-.2),[H.chest]:[.26,.34,0],[H.head]:[-.22,-.28,.05],[H.aR]:[.25,0,-.62],[H.fR]:[-.55,0,0],[H.aL]:[-1.15,0,.42],[H.fL]:[-.75,0,0],[H.wL]:[-.2,0,0],[H.ex]:[.5,0,.35]}},
  nox:{y:-.13,b:{...st(.8,.55,.24),[H.chest]:[.36,-.42,0],[H.head]:[-.32,.4,0],[H.aR]:[.45,0,-.55],[H.fR]:[-.55,0,0],[H.aL]:[-1.35,0,.2],[H.fL]:[-.85,0,0],[H.wL]:[0,.9,0],[H.c1]:[.8,0,.18],[H.c2]:[.4,0,0]}},
  urgan:{a:['roar',.6],b:{...st(.32,.24,0)}},
  igna:{b:{...st(.3,.2,.14),[H.chest]:[-.08,-.28,0],[H.head]:[.04,.24,.04],[H.aR]:[-.35,0,-.34],[H.fR]:[.1,0,0],[H.aL]:[-.55,0,.62],[H.fL]:[-1.05,0,0],[H.wL]:[-.5,0,0],[H.ex]:[.35,0,-.3],[H.sk]:[.1,0,.08]}},
  serena:{b:{...st(.24,.18,-.16),[H.chest]:[-.08,.26,0],[H.head]:[.06,-.2,-.05],[H.aR]:[-.12,0,-.2],[H.aL]:[-.95,0,.5],[H.fL]:[-.55,0,0],[H.wL]:[-.6,0,0],[H.c1]:[.4,0,.1],[H.c2]:[.3,0,0]}},
  erin:{a:['bow',.455],b:{...st(.42,.34,0),[H.head]:[0,0,0],[H.c1]:[.5,0,.15],[H.c2]:[.3,0,0],[H.ex]:[.3,0,.2]}},
  garrett:{y:-.05,b:{...st(.46,.4,-.26),[H.chest]:[.04,.2,0],[H.head]:[0,-.2,.06],[H.aR]:[.12,0,-.14],[H.aL]:[.05,0,.05]}},
  lumi:{b:{[H.chest]:[-.12,-.2,0],[H.head]:[0,.18,.1],[H.aR]:[-1.1,0,-.5],[H.fR]:[.3,0,0],[H.aL]:[-.5,0,.9],[H.fL]:[-.6,0,0],[H.lL]:[-.35,0,0],[H.sL]:[.5,0,0]}},
  dorgan:{y:-.04,b:{...st(.42,.32,.16),[H.chest]:[.05,-.32,0],[H.head]:[0,.24,0],[H.aR]:[-.35,0,-.42],[H.fR]:[-.15,0,0],[H.aL]:[-.4,0,.55],[H.fL]:[-.9,0,0]}}}})();
// 빛줄기
const RAYS=(()=>{const g=new THREE.Group,m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime,uNoise:U.uNoise},vertexShader:'varying vec2 v;varying float s;void main(){v=uv;s=modelMatrix[3].x*1.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float s;uniform float uTime;uniform sampler2D uNoise;void main(){float n=texture2D(uNoise,vec2(v.x*.35+s,uTime*.006+s)).g;float a=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*smoothstep(0.,.3,v.y)*smoothstep(1.,.5,v.y);a*=smoothstep(.35,.75,n)*(.75+.25*sin(uTime*.5+s*3.));gl_FragColor=vec4(vec3(1.,.70,.38)*a*.15,1.);}'});
  for(let i=0;i<5;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(3.4+i%3*1.6,17),m);q.renderOrder=6;g.add(q)}g.visible=false;scene.add(g);return g})();
