// ===== 아이템 · 소환사 주문 · 공통 수치 =====
// s: 능력치  f: 하위 아이템  t: 분류  p: 고유 효과 설명
const ITEMS={
 potion:{n:'회복 물약',c:50,s:{},t:'start',use:'potion',p:'사용 시 12초 동안 체력 130 회복',stack:5,ic:['flask','#ff5a5a','#5a0f18']},
 dblade:{n:'견습생의 검',c:450,s:{ad:9,hp:80,ls:.03},t:'start',ic:['sword','#dfe8f5','#3b4a66']},
 dring:{n:'견습생의 반지',c:450,s:{ap:20,hp:90,mpr:1.2},t:'start',ic:['ring','#7fb4ff','#1d2a66']},
 dshield:{n:'견습생의 방패',c:450,s:{hp:120,hpr:1.4,ar:4},t:'start',ic:['shield','#d9b46a','#4a3316']},
 jung:{n:'사냥꾼의 부적',c:350,s:{hp:40},t:'start',p:'정글 몬스터에게 주는 피해 +30%, 공격 시 체력 회복. 정글러에게 필수',ic:['claw','#8be06a','#1c3d1a']},
 lamp:{n:'여행자의 등불',c:400,s:{hp:70,ap:8,hpr:.8,mpr:.6},t:'start',p:'미니언을 직접 처치하지 않아도 10초마다 골드 16 획득. 서포터용',ic:['lamp','#ffe08a','#4b3a12']},
 ls:{n:'장검',c:350,s:{ad:10},t:'comp',ic:['sword','#cfd8e6','#2d3648']},
 pick:{n:'전투 곡괭이',c:875,s:{ad:25},t:'comp',ic:['axe','#c9d3e0','#3a3f52']},
 bf:{n:'거대한 검',c:1300,s:{ad:40},t:'comp',ic:['gsword','#e7eef9','#39445e']},
 dag:{n:'단도',c:300,s:{as:.12},t:'comp',ic:['dagger','#e3d9a8','#4b421f']},
 clk:{n:'민첩의 장갑',c:600,s:{crit:.15},t:'comp',ic:['fist','#ffb35a','#4e2a10']},
 vamp:{n:'흡혈의 낫',c:900,s:{ad:15,ls:.07},t:'comp',ic:['scythe','#ff6a6a','#3d0d18']},
 serr:{n:'톱니 단검',c:1000,s:{ad:20,leth:9},t:'comp',ic:['dagger','#b58bff','#2a1648']},
 ham:{n:'성전사 망치',c:1100,s:{ad:22,hp:200},t:'comp',ic:['hammer','#e0b27a','#43281a']},
 amp:{n:'증폭의 고서',c:400,s:{ap:20},t:'comp',ic:['book','#6fa8ff','#16284f']},
 wand:{n:'마력의 지팡이',c:850,s:{ap:42},t:'comp',ic:['wand','#8f7bff','#1e1650']},
 rod:{n:'현자의 홀',c:1250,s:{ap:65},t:'comp',ic:['staff','#c58bff','#2f1457']},
 ruby:{n:'루비 수정',c:400,s:{hp:150},t:'comp',ic:['gem','#ff5f6d','#4d0f1c']},
 belt:{n:'거인의 허리띠',c:900,s:{hp:360},t:'comp',ic:['belt','#ff9a5a','#4d2112']},
 cloth:{n:'천 갑옷',c:300,s:{ar:15},t:'comp',ic:['armor','#d7c08a','#453718']},
 chain:{n:'사슬 조끼',c:800,s:{ar:40},t:'comp',ic:['armor','#aeb9cb','#2b3344']},
 nmc:{n:'마법 저항 망토',c:450,s:{mr:25},t:'comp',ic:['cloak','#7d8cff','#1b2055']},
 sap:{n:'사파이어 수정',c:350,s:{mp:260,mpr:.5},t:'comp',ic:['gem','#5f9bff','#102355']},
 kind:{n:'점화석',c:800,s:{hp:200,ah:10},t:'comp',ic:['fire','#ffa45c','#4b1f10']},
 boots:{n:'여행자의 신발',c:300,s:{msf:.25},t:'boots',ic:['boot','#c79a66','#3f2916']},
 b_as:{n:'질주의 장화',c:1100,s:{msf:.45,as:.35},f:['boots','dag','dag'],t:'boots',ic:['boot','#ffd25a','#553c0c']},
 b_mp:{n:'마도사의 장화',c:1100,s:{msf:.45,mpf:16},f:['boots'],t:'boots',ic:['boot','#b68bff','#2c1759']},
 b_ar:{n:'강철 군화',c:1100,s:{msf:.45,ar:25},f:['boots','cloth'],t:'boots',p:'기본 공격으로 받는 피해 10% 감소',ic:['boot','#b9c4d6','#2c3547']},
 b_mr:{n:'의지의 발걸음',c:1100,s:{msf:.45,mr:25,ten:.3},f:['boots','nmc'],t:'boots',ic:['boot','#7fd0ff','#123c57']},
 b_ah:{n:'명상가의 장화',c:950,s:{msf:.45,ah:20},f:['boots'],t:'boots',ic:['boot','#8affc4','#0f4a35']},
 // 치명타 · 공격 속도
 end:{n:'종언의 대검',c:3400,s:{ad:70,crit:.25,critd:.4},f:['bf','pick','clk'],t:'crit',p:'치명타 피해 +40%',ic:['gsword','#ffd76a','#6a3a08']},
 twin:{n:'폭풍 쌍궁',c:2800,s:{as:.4,crit:.25,msp:.07,ad:15},f:['dag','clk','dag','ls'],t:'crit',p:'5번째 공격마다 번개가 적 4명에게 튀어 마법 피해 60~160',ic:['bow','#8fe3ff','#11435c']},
 king:{n:'망령왕의 검',c:3100,s:{ad:40,as:.25,ls:.08},f:['vamp','pick','dag'],t:'crit',p:'기본 공격이 대상 현재 체력의 6%만큼 추가 물리 피해',ic:['gsword','#79ffd0','#0d3f3b']},
 oath:{n:'피의 맹세',c:3300,s:{ad:65,crit:.2,ls:.16},f:['bf','vamp','clk'],t:'crit',ic:['sword','#ff5a6f','#4d0914']},
 star:{n:'유성 파쇄궁',c:3000,s:{ad:40,crit:.2,apen:.35},f:['pick','clk','ls'],t:'crit',p:'방어력 관통 35%',ic:['bow','#ff9d5a','#57220a']},
 // 전사
 giant:{n:'거인 분쇄자',c:3100,s:{ad:42,hp:400,ah:20},f:['ham','kind','ls'],t:'fight',p:'물리 피해를 입힌 적의 방어력을 6초간 최대 25% 깎음',ic:['axe','#ff8a5a','#4d1a0c']},
 undy:{n:'불굴의 도끼',c:3000,s:{ad:48,hp:420,ah:10},f:['ham','pick','ruby'],t:'fight',p:'체력이 30% 아래로 떨어지면 큰 보호막 (90초)',ic:['axe','#ffcf6a','#54300a']},
 spear:{n:'전쟁의 창',c:3000,s:{ad:36,hp:300,ah:20,as:.2},f:['ham','dag','kind'],t:'fight',p:'스킬 사용 후 다음 기본 공격에 추가 물리 피해 (1.5초)',ic:['spear','#ffe9a0','#4a3a14']},
 // 암살
 fang:{n:'그림자 송곳니',c:2900,s:{ad:60,leth:18,ah:15},f:['serr','pick','ls'],t:'assa',ic:['dagger','#b07bff','#240d4a']},
 reap:{n:'처형자의 낫',c:2900,s:{ad:55,leth:15,msp:.04},f:['serr','pick'],t:'assa',p:'체력 5% 아래의 적 챔피언을 즉시 처형',ic:['scythe','#ff5a8f','#40081f']},
 // 마법
 hat:{n:'대현자의 왕관',c:3500,s:{ap:115},f:['rod','rod'],t:'mage',p:'주문력 +30%',ic:['crown','#d08bff','#36105f']},
 echo:{n:'메아리의 보주',c:2900,s:{ap:85,mp:600,ah:20},f:['wand','sap','amp'],t:'mage',p:'스킬 적중 시 폭발해 추가 마법 피해 (8초)',ic:['orb','#6ad0ff','#0b3563']},
 void:{n:'공허의 홀',c:2900,s:{ap:90,mpp:.38},f:['rod','amp'],t:'mage',p:'마법 관통 38%',ic:['staff','#a45aff','#1d0840']},
 sand:{n:'시간의 모래시계',c:3100,s:{ap:100,ar:50},f:['rod','chain'],t:'mage',use:'stasis',cd:100,p:'사용: 2.5초 동안 무적이 되지만 움직일 수 없음 (100초)',ic:['hour','#ffd86a','#51390a']},
 mask:{n:'잿불 가면',c:3000,s:{ap:75,hp:300},f:['wand','belt','amp'],t:'mage',p:'스킬이 3초 동안 초당 최대 체력의 1.6% 화상을 남김',ic:['mask','#ff7a4a','#471007']},
 rime:{n:'서리의 홀',c:2700,s:{ap:65,hp:350},f:['wand','belt'],t:'mage',p:'스킬이 적을 1.2초 동안 25% 느리게 함',ic:['staff','#9fe8ff','#104559']},
 // 방어
 thorn:{n:'가시 요새',c:2700,s:{hp:350,ar:70},f:['chain','belt'],t:'tank',p:'기본 공격을 받으면 공격자에게 마법 피해 반사',ic:['armor','#8fdc6a','#1b3f16']},
 sun:{n:'태양의 갑주',c:2800,s:{hp:450,ar:45,ah:10},f:['chain','kind','ruby'],t:'tank',p:'주변 적에게 초당 마법 피해',ic:['armor','#ffb84a','#57290a']},
 spir:{n:'정령의 망토',c:2800,s:{hp:450,mr:60,ah:10,hpr:3},f:['nmc','belt','kind'],t:'tank',p:'받는 회복과 보호막 +25%',ic:['cloak','#6affc0','#0b4a39']},
 heart:{n:'거인의 심장',c:3000,s:{hp:950,hpr:4},f:['belt','belt','ruby'],t:'tank',p:'5초간 피해를 받지 않으면 빠르게 회복',ic:['heart','#ff6a5a','#4d0d0d']},
 ice:{n:'얼어붙은 심장',c:2600,s:{ar:75,mp:400,ah:20},f:['chain','sap','chain'],t:'tank',p:'주변 적의 공격 속도 20% 감소',ic:['heart','#8fdcff','#0c3c5a']},
 // 지원
 grail:{n:'구원의 성배',c:2300,s:{ap:45,hp:200,ah:20,hsp:.18,mpr:2},f:['amp','kind','sap'],t:'supp',p:'회복과 보호막 +18%',ic:['cup','#ffe68a','#4f3d0d']},
 censer:{n:'축복의 향로',c:2300,s:{ap:50,hp:150,hsp:.1,msp:.05,mpr:1.5},f:['wand','ruby','amp'],t:'supp',p:'회복·보호막을 준 아군의 공격 속도 +25% (5초)',ic:['lamp','#8affd8','#0d4a42']},
 vow:{n:'수호자의 맹세',c:2300,s:{hp:300,ar:30,mr:30,ah:15},f:['kind','cloth','nmc'],t:'supp',p:'주변 아군이 받는 피해 8% 감소',ic:['shield','#8ac4ff','#123763']},
 horn:{n:'여명의 뿔피리',c:2300,s:{hp:350,ah:15,ar:25},f:['belt','kind'],t:'supp',p:'주변 아군의 공격력·주문력 +8%, 이동 속도 +4%',ic:['horn','#ffc46a','#513010']}};
const STATN={ad:['공격력'],ap:['주문력'],hp:['체력'],mp:['마나'],ar:['방어력'],mr:['마법 저항력'],as:['공격 속도',1],crit:['치명타 확률',1],critd:['치명타 피해',1],ls:['생명력 흡수',1],ah:['스킬 가속'],leth:['방어구 관통력'],apen:['방어력 관통',1],mpf:['마법 관통력'],mpp:['마법 관통',1],hpr:['초당 체력 재생'],mpr:['초당 마나 재생'],msf:['이동 속도',2],msp:['이동 속도',1],ten:['강인함',1],hsp:['회복·보호막 강화',1]};
const statText=s=>Object.entries(s).map(([k,v])=>`+${STATN[k][1]===1?Math.round(v*100)+'%':STATN[k][1]===2?Math.round(v*100):v} ${STATN[k][0]}`);
// 소환사 주문
const SUMS={
 flash:{n:'점멸',cd:210,ty:'point',rg:4.2,d:'가리킨 곳으로 짧은 거리를 순간이동합니다.',ic:['flash','#ffe46a','#5c4205']},
 ignite:{n:'점화',cd:150,ty:'unit',rg:6,d:'적 챔피언을 불태워 5초 동안 고정 피해를 주고 회복을 40% 줄입니다.',ic:['fire','#ff7a3a','#551206']},
 heal:{n:'회복',cd:180,ty:'self',rg:8,d:'자신과 가장 다친 아군의 체력을 회복하고 1초 동안 빨라집니다.',ic:['cross','#7dff9a','#0d4a22']},
 smite:{n:'강타',cd:50,ty:'mon',rg:6,d:'몬스터나 미니언에게 큰 고정 피해(600~1200)를 주고 체력을 회복합니다.',ic:['bolt','#ffb84a','#4f2a06']},
 exhaust:{n:'탈진',cd:160,ty:'unit',rg:6.5,d:'적 챔피언을 3초 동안 40% 느리게 하고 주는 피해를 35% 줄입니다.',ic:['spiral','#d6c27a','#3f3512']},
 ghost:{n:'유체화',cd:170,ty:'self',d:'8초 동안 이동 속도가 35% 빨라집니다.',ic:['boot','#8fd8ff','#0f3c5c']},
 tele:{n:'순간이동',cd:200,ty:'ally',d:'3.5초 정신을 집중한 뒤 가리킨 곳에서 가장 가까운 아군 포탑이나 미니언으로 이동합니다.',ic:['portal','#b58bff','#2b0f5c']}};
const XPT=[0,260,600,1020,1520,2100,2760,3500,4320,5220,6200,7260,8400,9620,10920,12300,13760,15300];
const TEAMN=['푸른 여명','붉은 황혼'];
