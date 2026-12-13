/* ===== 햇살 마을 (1월 대규모 업데이트 시범판, 2026-12-13) =====
 * 첫 화면을 '내 왕국 마을' 픽셀 지도로 바꿔요. 건물 = 기능, 아래 탭은 마을 · 모험 · 나 3개.
 *  - 광장 게시판(가운데): 오늘 할 일. 처음 며칠·쉬다 온 학생은 [다음 ▶] 한 버튼 코스(B식)
 *  - 모험 길(왼쪽 위): 세로 꼬불길(C식). 궁극기 게이지 30%로 3칸 → 상자·몬스터·아이템·이야기
 *  - 건물: 레이드 성문 · 달빛 문(도서관) · 투기장(보스전) · 펫 둥지 · 우체국(편지) · 내 집(나) · 달리기 광장(랭킹)
 * 공개: test 계정은 바로, 나머지는 SK.VIL.open 날짜부터. 주소 뒤 ?village=1 로도 볼 수 있어요.
 * 모험 보상(🍪·🥚·장비)은 펫·알·모험에만 쓰여요. 랭킹 점수에는 안 들어가요.
 * index.html 의 전역(S, UI, render, save, TODAY …)을 그때그때 불러 써요. */
(function(){
'use strict';
let A=null;/* index.html 이 SK.VIL.bind({...})로 S·UI·render… 를 넘겨 줘요 */
const V=SK.VIL={
  open:'2026-12-27',               /* 모두에게 열리는 날 (그 전엔 test 계정만) */
  trip:{cost:30,steps:3,day:3},    /* 모험 1번 = 궁극기 게이지 30% → 3칸, 하루 3번까지 */
  chLen:30,                        /* 한 장(챕터) = 30칸, 5칸마다 이야기 돌 */
  pcsPer:4,                        /* 장비 조각 4개 → 장비 한 단계 */
  eq:{w:{n:'검',ic:'⚔️'},s:{n:'방패',ic:'🛡️'},c:{n:'부적',ic:'📿'}},
  grade:['없음','나무','강철','별빛'],
  course:{newDays:3,awayDays:3}    /* 공부한 날이 3일 미만이거나, 3일 넘게 쉬다 오면 [다음 ▶] 코스 */
};
/* 한 달에 한 장씩 이야기 (월 1장) */
V.story=[
 {ch:1,from:'2026-12-01',t:'1장 · 햇살 마을의 첫 겨울',pages:[
  '눈이 펑펑 내린 아침, 햇살 마을 광장의 등불이 하나 꺼져 있었어요. 별빛 마스터가 말했어요. "{name}, 모험 길 위쪽에서 차가운 그림자가 내려오고 있단다."',
  '길가 나무 뒤에서 작은 얼음 슬라임들이 튀어나왔어요. {pet}이(가) 꼬리를 흔들며 앞장섰어요. "공부한 힘으로 길을 비춰 보자!"',
  '첫 번째 햇살 조각을 찾았어요! 조각을 등불에 넣자 광장이 다시 환해졌어요. 마을 사람들이 창문을 열고 손을 흔들었어요.',
  '모험 길 중간 돌다리에서 박쥐 떼가 길을 막았어요. 하지만 매일 조금씩 쌓은 궁극기 게이지가 반짝이자 박쥐들이 놀라서 날아갔어요.',
  '눈 덮인 언덕 꼭대기에서 오래된 편지를 주웠어요. "그림자의 주인은 한 달의 마지막 토요일 밤에 성문으로 온다…" 레이드 성문이 떨렸어요.',
  '{name}은(는) 마지막 햇살 조각을 들고 마을로 돌아왔어요. 등불이 모두 켜진 햇살 마을! 별빛 마스터가 웃었어요. "다음 달엔 속삭이는 숲 너머로 가 보자꾸나." (1장 끝)']},
 {ch:2,from:'2027-01-01',t:'2장 · 속삭이는 숲의 문',pages:[
  '새해 첫날, 달빛 문 너머 속삭이는 숲에서 노랫소리가 들려왔어요. 숲속 도서관의 부엉이가 {name}을(를) 불렀어요.',
  '숲길에는 글자를 먹는 버섯 몬스터가 살았어요. {pet}이(가) 코를 킁킁, 맛있는 단어 냄새를 따라갔어요.',
  '반짝이는 나무 위에서 별빛 보석 하나를 찾았어요. 보석 안에는 지난달에 모은 공부 기록이 별처럼 빛났어요.',
  '깊은 숲의 갈림길. 한쪽은 꼬불꼬불, 한쪽은 곧은 길. {name}은(는) 매일 걷던 꼬불길을 골랐어요. 꾸준함이 길을 알려 줬거든요.',
  '숲의 수호자 눈사슴이 나타나 말했어요. "끝까지 오는 아이는 드물단다. 너는 왜 매일 오니?" {name}은(는) 씩 웃었어요.',
  '숲의 문이 활짝 열렸어요! 다음 이야기는 2월에 이어져요. (2장 끝)']}
];
/* 모험 길 몬스터 (그림은 아래 SPR) */
V.mobs=[{k:'v_slime',n:'얼음 슬라임',hp:8},{k:'v_bat',n:'눈보라 박쥐',hp:10},{k:'mush',n:'졸린 버섯',hp:9},{k:'v_imp',n:'그림자 졸개',hp:12}];

/* ---------- 픽셀 그림 (SK.SPR에 더해요) ---------- */
Object.assign(SK.SPR,{
 v_slime:{pal:{o:'#2B5A78',b:'#8ED8F5',B:'#C9F0FF',w:'#FFFFFF',k:'#163044'},rows:["....oooooo....","..ooBBBBBBoo..",".oBBwBBBBBBbo.",".oBwwBBBBBBbo.","oBBBBkBBkBBbbo","oBBBBkBBkBBbbo","oBBBBBBBBBbbbo","obBBBBkkBbbbbo",".obbbbbbbbbbo.","..oooooooooo.."]},
 v_bat:{pal:{o:'#2B1D3A',p:'#6B4FA0',P:'#9C82D6',y:'#FFE066',w:'#FFFFFF'},rows:["o............o","oo...o..o...oo","opo..oooo..opo","oppo.oPPo.oppo","opppoPyPyoppppo","oppppPPPPpppppo",".oppooPPoopppo.","..oo..oo..oo..."]},
 v_imp:{pal:{o:'#140A22',n:'#3A2A5C',N:'#5B3B8C',r:'#FF5A5A',w:'#FFFFFF'},rows:["..o......o..","..oo....oo..","..onnnnnnno..",".onNNNNNNno.",".onNrNNrNno.",".onNNNNNNno.",".onNwwwwNno.","..onNNNNno..",".onnnnnnnno.","on.nn..nn.no","...oo..oo..."]},
 v_gem:{pal:{o:'#7A4A12',y:'#FFE066',Y:'#F7A531',w:'#FFFFFF'},rows:["..oooo..",".oyyyyo.","oywyyyYo","oyyyyYYo",".oyYYYo.","..oYYo..","...oo..."]}
});

/* ---------- 공개 여부 ---------- */
function testId(id){id=String(id||'');return id==='kidstest'||/^test/.test(id)}
V.bind=function(a){A=a};
V.can=function(){try{if(!A||A.UI.mode!=='student'||!A.S||!A.S.char||A.READONLY)return false;if(!A.V1())return false;
  if(/[?&]village=0/.test(location.search))return false;
  return /[?&]village=1/.test(location.search)||testId(A.UID)||A.TODAY()>=V.open}catch(e){return false}};
V.on=function(){return V.can()&&!(A.S.vil&&A.S.vil.off)};
function st(){const v=A.S.vil=A.S.vil||{};v.pet=v.pet||{};v.seen=v.seen||{};return v}
function adv(){const a=A.S.adv=A.S.adv||{};a.pos=a.pos||0;a.pcs=a.pcs||0;a.eq=a.eq||{w:0,s:0,c:0};a.log=a.log||{};a.pg=a.pg||{};return a}
function dayLog(d){const a=adv();return a.log[d]=a.log[d]||{ck:0,egg:0,tr:0}}
V.cookies=function(s){const a=(s||A.S).adv;if(!a||!a.log)return 0;return Object.values(a.log).reduce((n,x)=>n+(+x.ck||0),0)};
V.eggPts=function(s,from){const a=(s||A.S).adv;if(!a||!a.log)return 0;return Object.keys(a.log).filter(d=>d>=from).reduce((n,d)=>n+(+a.log[d].egg||0),0)};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function snd(k){try{window.SKSound&&SKSound.play(k)}catch(e){}}
function chName(){const P=typeof A.partner==='function'?A.partner():null;return P?A.petName(P):'펫'}

/* ---------- 마을 지도 그리기 (192×272 픽셀, 화면에선 크게) ---------- */
const MW=192,MH=272;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const B=[
 {k:'adv', n:'모험 길',    ic:'🗺️',x:30, y:40, w:40,h:44},
 {k:'raid',n:'레이드 성문',ic:'🏰',x:96, y:36, w:60,h:44},
 {k:'moon',n:'달빛 문',    ic:'🌙',x:163,y:40, w:40,h:44},
 {k:'boss',n:'투기장',     ic:'⚔️',x:30, y:112,w:50,h:34},
 {k:'board',n:'광장 게시판',ic:'🪧',x:96,y:130,w:36,h:30},
 {k:'pet', n:'펫 둥지',    ic:'🐾',x:162,y:110,w:44,h:40},
 {k:'post',n:'우체국',     ic:'📮',x:38, y:186,w:44,h:38},
 {k:'home',n:'내 집',      ic:'🏠',x:155,y:186,w:44,h:38},
 {k:'rank',n:'달리기 광장',ic:'🏁',x:96, y:244,w:112,h:40}];
V.B=B;
let MAPKEY='',MAPURL='';
function drawMap(roof){
  const key='m3|'+roof;if(MAPKEY===key&&MAPURL)return MAPURL;
  const cv=document.createElement('canvas');cv.width=MW;cv.height=MH;const g=cv.getContext('2d');const R=rng(20261227);
  const px=(x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)},rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
  const ell=(cx,cy,rx,ry,c)=>{for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry))));rect(cx-hw,cy+yy,hw*2+1,1,c)}};
  const occ=[];const block=(x,y,w,h)=>occ.push([x,y,w,h]);const free=(x,y,w,h)=>!occ.some(([a,b,c,d])=>x<a+c&&x+w>a&&y<b+d&&y+h>b);
  /* 풀밭 */
  rect(0,0,MW,MH,'#7CC86A');
  for(let i=0;i<1400;i++){const x=R()*MW,y=R()*MH,r=R();px(x,y,r<.5?'#6BB75B':r<.85?'#8ED67B':'#5FA852')}
  /* 먼 산 (모험 길 뒤) */
  for(let x=0;x<70;x++){const h=Math.round(10+7*Math.abs(Math.sin(x/9))+4*Math.sin(x/4));rect(x,0,1,h,'#9BB7D4');if(h>14)rect(x,0,1,h-12,'#EAF4FF')}
  /* 숲 그늘 (달빛 문 뒤) */
  rect(130,0,62,30,'#3E7A55');for(let i=0;i<220;i++)px(130+R()*62,R()*30,R()<.5?'#2E5E44':'#4E8E62');
  /* 길 */
  const road=(x,y,w,h)=>{rect(x,y,w,h,'#E3C48F');for(let i=0;i<w*h/14;i++)px(x+R()*w,y+R()*h,R()<.5?'#CDAE78':'#F0D7A8');block(x,y,w,h)};
  const edge=(x,y,w,h)=>{rect(x,y,w,1,'#C7A56C');rect(x,y+h-1,w,1,'#C7A56C');rect(x,y,1,h,'#C7A56C');rect(x+w-1,y,1,h,'#C7A56C')};
  [[90,58,13,180],[12,126,170,10],[22,66,150,8],[28,202,138,9]].forEach(r=>{road(...r)});
  /* 모험 길: 꼬불꼬불 위로 */
  for(let y=0;y<68;y++){const x=Math.round(26+5*Math.sin(y/8));rect(x,y,8,1,'#E3C48F');if(R()<.4)px(x+R()*8,y,'#CDAE78');px(x-1,y,'#C7A56C');px(x+8,y,'#C7A56C');block(x-1,y,10,1)}
  /* 광장 (돌바닥) */
  ell(96,138,30,22,'#BDB4A4');ell(96,138,28,20,'#D8D0C0');for(let i=0;i<260;i++){const a=R()*6.283,r=Math.sqrt(R());const x=96+Math.cos(a)*r*27,y=138+Math.sin(a)*r*19;px(x,y,R()<.5?'#C9C0AE':'#E6DFD1')}block(66,116,60,44);
  /* 연못 */
  ell(60,166,16,9,'#3E8FC0');ell(60,165,14,7,'#5AB3E6');for(let i=0;i<14;i++)px(50+R()*20,161+R()*8,'#A6E0F8');block(43,156,34,20);
  /* 오리 */
  rect(64,163,4,2,'#FFFFFF');px(67,162,'#FFFFFF');px(68,162,'#F7A531');rect(55,167,3,2,'#FFFFFF');px(57,166,'#FFFFFF');px(58,166,'#F7A531');
  /* 그림 도우미 */
  const O='#3B2A20';
  function house(cx,by,w,h,wall,rf,o){o=o||{};const x=cx-(w>>1),rh=Math.max(7,Math.round(w/3));const y=by-h-rh;
    for(let r=0;r<rh;r++){const ins=Math.round((rh-1-r)*(w/2-3)/(rh-1));rect(x+ins-1,y+r,w-ins*2+2,1,r%3===2?shade(rf,.8):rf);px(x+ins-2,y+r,O);px(x+w-ins+1,y+r,O)}
    rect(x-2,y+rh,w+4,1,O);
    if(o.chim){rect(x+w-8,y-2,4,rh-2,'#8C5A3C');rect(x+w-8,y-3,4,1,O);px(x+w-7,y-6,'#E6E6E6');px(x+w-6,y-8,'#F2F2F2');px(x+w-8,y-10,'#E6E6E6')}
    rect(x,y+rh+1,w,h-1,wall);rect(x,by-1,w,1,shade(wall,.75));rect(x-1,y+rh+1,1,h,O);rect(x+w,y+rh+1,1,h,O);rect(x-1,by,w+2,1,O);
    const dx=cx-3;rect(dx,by-9,6,9,'#8C5A3C');rect(dx,by-9,6,1,O);px(dx+4,by-5,'#FFE066');
    [[x+3,by-h+3],[x+w-8,by-h+3]].forEach(([wx,wy])=>{rect(wx,wy,5,5,O);rect(wx+1,wy+1,3,3,'#FFE9A0');px(wx+1,wy+1,'#FFFFFF')});
    block(x-2,y-3,w+4,h+rh+4)}
  function shade(hex,k){const n=parseInt(String(hex).slice(1),16);const r=(n>>16&255)*k,gg=(n>>8&255)*k,b=(n&255)*k;return '#'+[r,gg,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
  function tree(x,y,dark){const Q=SK.SPR.tree;const pal=dark?{D:'#2F6B4A',d:'#1F4E36',t:'#4A3020'}:Q.pal;Q.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=pal[row[i]];if(c)px(x+i,y+j,c)}})}
  function spr(k,x,y){const Q=SK.SPR[k];if(!Q)return;Q.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=Q.pal[row[i]];if(c)px(x+i,y+j,c)}})}
  function flag(x,y,c){rect(x,y,1,9,O);rect(x+1,y,5,3,c);px(x+6,y+1,c)}
  function lamp(x,y){rect(x,y,1,7,'#4A4A55');rect(x-1,y-2,3,2,'#FFE066');px(x,y-3,'#4A4A55');block(x-1,y-3,3,10)}
  /* 1. 모험 길 입구 (나무 문 + 표지판) */
  {const x=16,y=26;rect(x,y,2,22,'#8C5A3C');rect(x+26,y,2,22,'#8C5A3C');rect(x-3,y-1,34,3,'#A86A3F');rect(x-3,y-1,34,1,O);rect(x-1,y+4,30,2,'#8C5A3C');
   rect(x+8,y+7,12,6,'#F0D7A8');rect(x+8,y+7,12,1,O);rect(x+8,y+12,12,1,O);px(x+13,y+9,O);px(x+14,y+9,O);px(x+12,y+10,O);px(x+15,y+10,O);
   rect(x+40,y+16,6,4,'#9C9C9C');rect(x+41,y+15,4,1,'#BDBDBD');rect(x-6,y+18,5,4,'#9C9C9C');block(x-6,y-2,50,26)}
  /* 2. 레이드 성문 */
  {const x=66,y=14,w=60;rect(x,y+10,w,26,'#CFC6B5');for(let i=0;i<w;i+=4)rect(x+i,y+7,2,3,'#CFC6B5');rect(x,y+35,w,1,O);
   for(let i=0;i<120;i++)px(x+R()*w,y+11+R()*24,R()<.5?'#B9AE9A':'#E0D8CA');
   [[x-4,0],[x+w-8,0]].forEach(([tx])=>{rect(tx,y+2,12,34,'#D9D0C0');rect(tx,y+2,12,1,O);rect(tx,y+2,1,34,O);rect(tx+11,y+2,1,34,O);for(let r=0;r<8;r++)rect(tx+6-r*0.75-0.5,y-6+r,r*1.5+1,1,'#9B4DFF');rect(tx+4,y+10,4,5,'#3B2A20');px(tx+5,y+11,'#FFE066')});
   rect(x+w/2-9,y+16,18,20,O);rect(x+w/2-8,y+17,16,19,'#4A3426');for(let i=0;i<4;i++)rect(x+w/2-7+i*4,y+17,1,19,'#7A6A5A');for(let j=0;j<4;j++)rect(x+w/2-8,y+20+j*4,16,1,'#7A6A5A');
   flag(x+w/2-1,y-2,'#F7C531');flag(x+14,y+2,'#E2453C');flag(x+w-18,y+2,'#2F7FE0');block(x-5,y-8,w+10,46)}
  /* 3. 달빛 문 (숲 + 돌 아치) */
  {const cx=163,y=20;for(let r=0;r<16;r++){const hw=Math.round(Math.sqrt(Math.max(0,256-(16-r)*(16-r))));rect(cx-hw,y+r,hw*2,1,'#A9A3B8')}
   for(let r=0;r<13;r++){const hw=Math.round(Math.sqrt(Math.max(0,169-(13-r)*(13-r))));rect(cx-hw,y+3+r,hw*2,1,r<5?'#8A6BE8':'#5B47C8')}
   rect(cx-16,y+16,4,22,'#A9A3B8');rect(cx+12,y+16,4,22,'#A9A3B8');rect(cx-13,y+16,26,22,'#3A2F8A');for(let i=0;i<30;i++)px(cx-12+R()*24,y+5+R()*32,R()<.5?'#FFFFFF':'#C9B8FF');
   rect(cx-17,y+38,34,2,'#7E7890');ell(cx+20,y-12,4,4,'#FFE9A0');ell(cx+22,y-13,3,3,'#3E7A55');block(cx-20,y-4,44,44);
   [[136,2],[178,4],[134,40],[183,38],[176,58]].forEach(([tx,ty])=>{tree(tx,ty,1);block(tx,ty,12,10)})}
  /* 4. 투기장 */
  {const cx=30,cy=112;ell(cx,cy,24,13,'#8F8270');ell(cx,cy,22,11,'#B8AA92');ell(cx,cy-1,17,7,'#EBD49B');for(let i=0;i<40;i++)px(cx-15+R()*30,cy-6+R()*11,'#D9BE82');
   rect(cx-22,cy+2,45,6,'#A89A82');for(let i=0;i<45;i+=5)rect(cx-22+i,cy+2,1,6,'#8F8270');rect(cx-22,cy+8,45,1,O);rect(cx-4,cy+2,8,6,O);
   flag(cx-20,cy-18,'#E2453C');flag(cx+18,cy-18,'#2F7FE0');px(cx-2,cy-4,'#B9C2CF');px(cx-1,cy-3,'#B9C2CF');px(cx,cy-2,'#B9C2CF');px(cx+2,cy-4,'#B9C2CF');px(cx+1,cy-3,'#B9C2CF');block(cx-26,cy-18,54,30)}
  /* 5. 광장 게시판 (가운데) + 분수 꽃 */
  {const cx=96,y=118;rect(cx-12,y+2,2,18,'#7A4A2B');rect(cx+10,y+2,2,18,'#7A4A2B');rect(cx-14,y,28,3,'#A86A3F');rect(cx-14,y,28,1,O);
   rect(cx-11,y+4,22,12,'#B07A45');rect(cx-11,y+4,22,1,O);rect(cx-11,y+15,22,1,O);
   rect(cx-9,y+6,5,6,'#FFFFFF');rect(cx-3,y+5,6,5,'#FFD1E3');rect(cx+4,y+7,5,6,'#FFF3B0');px(cx-7,y+6,'#E2453C');px(cx,y+5,'#2F7FE0');px(cx+6,y+7,'#2E7D32');
rect(cx-8,y+8,3,1,'#9C9C9C');rect(cx-8,y+10,3,1,'#9C9C9C');rect(cx+5,y+10,3,1,'#9C9C9C');
   [[72,146],[116,146],[76,126],[114,126]].forEach(([fx,fy])=>{px(fx,fy,'#F06A8A');px(fx+2,fy+1,'#FFE066');px(fx-1,fy+2,'#9B4DFF');px(fx+1,fy+3,'#F06A8A')});lamp(70,120);lamp(122,120)}
  /* 6. 펫 둥지 (큰 나무 + 둥지 + 알) */
  {const cx=162,cy=104;rect(cx-3,cy+4,6,18,'#7A4A2B');rect(cx-3,cy+4,1,18,'#5A3420');ell(cx,cy-6,20,12,'#3E8E3A');ell(cx-2,cy-8,17,10,'#6CC24A');for(let i=0;i<60;i++)px(cx-18+R()*36,cy-16+R()*18,R()<.5?'#8ED67B':'#4FA845');
   ell(cx,cy+4,10,4,'#8C5A3C');ell(cx,cy+3,8,2,'#C98A55');for(let i=-8;i<=8;i+=3)px(cx+i,cy+5,'#5A3420');ell(cx-3,cy+1,2,2,'#FFF3B0');ell(cx+2,cy+1,2,2,'#B6E3FF');ell(cx+6,cy+2,1,2,'#FFD1E3');
   rect(cx+12,cy+12,12,8,'#E9C46A');for(let r=0;r<6;r++)rect(cx+12+5-r,cy+6+r,2+r*2,1,'#D9A441');rect(cx+16,cy+15,4,5,'#7A4A2B');block(cx-21,cy-19,46,42)}
  /* 7. 우체국 */
  house(38,206,32,16,'#FFF1DE','#D9534F',{});{const x=38;rect(x-5,183,10,6,'#FFFFFF');rect(x-5,183,10,1,O);rect(x-5,188,10,1,O);px(x-3,184,'#D9534F');px(x-2,185,'#D9534F');px(x-1,186,'#D9534F');px(x,186,'#D9534F');px(x+1,185,'#D9534F');px(x+2,184,'#D9534F');
   rect(x+22,192,2,14,'#5A3420');rect(x+19,188,8,6,'#E2453C');rect(x+19,188,8,1,O);rect(x+20,190,6,1,'#7A1410');block(x+18,186,10,20)}
  /* 8. 내 집 (지붕 = 내 캐릭터 색) */
  house(155,206,32,16,'#F3E6CF',roof||'#EE7FAE',{chim:1});rect(141,206,4,2,'#F06A8A');rect(165,206,4,2,'#FFE066');
  for(let i=0;i<9;i++){rect(128+i*4,210,1,5,'#C98A55')}rect(128,211,34,1,'#C98A55');block(126,206,40,10);
  /* 9. 달리기 광장 (트랙 + 시상대) */
  {const cx=96,cy=246;ell(cx,cy,54,18,'#B5523C');ell(cx,cy,52,16,'#D46A4E');ell(cx,cy,44,11,'#FFFFFF');ell(cx,cy,43,10,'#D46A4E');ell(cx,cy,36,7,'#7CC86A');for(let i=0;i<30;i++)px(cx-30+R()*60,cy-5+R()*10,'#8ED67B');
   for(let j=0;j<6;j++)for(let i=0;i<2;i++)rect(cx-1+i*2,cy+8+j*1.6,2,1.6,(i+j)%2?'#2B1D16':'#FFFFFF');
   rect(cx-9,cy-4,6,5,'#C0C6D0');rect(cx-3,cy-7,6,8,'#F7C531');rect(cx+3,cy-2,6,3,'#D9925A');rect(cx-9,cy+1,18,1,O);flag(cx-30,cy-16,'#2F7FE0');flag(cx+28,cy-16,'#E2453C');block(cx-56,cy-20,112,40)}
  /* 등불·벤치·바위 */
  lamp(86,96);lamp(106,96);lamp(86,184);lamp(106,184);[[20,140],[170,140],[60,214],[130,226]].forEach(([x,y])=>{rect(x,y,8,2,'#A86A3F');rect(x,y+2,1,2,O);rect(x+7,y+2,1,2,O);block(x,y,8,4)});
  /* 나무: 빈 풀밭을 촘촘하게 */
  for(let y=0;y<MH-10;y+=9)for(let x=-4;x<MW-6;x+=11){const jx=x+Math.round(R()*5),jy=y+Math.round(R()*4);if(R()<.42&&free(jx,jy,12,10)){tree(jx,jy,jy<34&&jx>128);block(jx,jy,12,10)}}
  /* 꽃·풀 */
  for(let i=0;i<160;i++){const x=Math.round(R()*MW),y=Math.round(R()*MH);if(!free(x-1,y-1,3,3))continue;const c=['#F06A8A','#FFE066','#FFFFFF','#9B4DFF','#F7A531'][Math.floor(R()*5)];px(x,y,c);if(R()<.5){px(x-1,y+1,'#4FA845');px(x+1,y+1,'#4FA845')}}
  MAPKEY=key;MAPURL=cv.toDataURL();return MAPURL}

/* ---------- 건물 알림 ---------- */
function badge(k){try{const t=A.TODAY(),L=A.S.logs[t];
  if(k==='board'){const c=course(),n=c.steps.filter(x=>!x.ok).length;return n?String(n):'✓'}
  if(k==='post'){const n=typeof A.mlUnread==='function'?A.mlUnread().length:0;return n?String(n):''}
  if(k==='adv'){const a=adv(),d=dayLog(t);return (A.S.gauge||0)>=V.trip.cost&&d.tr<V.trip.day?'⚡':''}
  if(k==='boss'){return A.hasStudy(L)?'':'!'}
  if(k==='pet'){return st().pet[t]?'':'♥'}
  if(k==='raid'){if(!window.MR)return '';const N=MR.next(Date.now());if(!N)return '';const dd=Math.ceil((MR.msOf(N.day,0)-MR.msOf(t,0))/864e5);return dd<=0?'오늘':dd<=7?'D-'+dd:''}
  return ''}catch(e){return ''}}

/* ---------- 오늘 할 일 + [다음 ▶] 코스 (B식) ---------- */
function course(){const t=A.TODAY(),L=A.S.logs[t],v=st();
  const days=Object.keys(A.S.logs||{}).filter(k=>/^\d{4}-/.test(k)&&k<t&&A.hasStudy(A.S.logs[k])).sort();
  const last=days[days.length-1];const away=last?Math.round((SK.parseDay(t)-SK.parseDay(last))/864e5):99;
  const on=!!(v.seen[t]&&v.seen[t].c)||days.length<V.course.newDays||away>V.course.awayDays;
  const emoOK=!!(A.S.emo&&A.S.emo[t]&&!A.S.emo[t].demo),d=dayLog(t),unread=typeof A.mlUnread==='function'?A.mlUnread().length:0;
  const steps=[
   {k:'check',ic:'📋',n:'공부 체크하기',sub:'오늘 한 공부를 톡톡 체크해요',ok:A.hasStudy(L),go:()=>{A.UI.tab='today'}},
   {k:'pet',ic:'🐾',n:chName()+'에게 인사하기',sub:'펫 둥지에 들러요',ok:!!v.pet[t],go:()=>{A.UI.tab='pet'}}];
  if(unread)steps.push({k:'post',ic:'📮',n:'편지 읽기',sub:'우체국에 편지 '+unread+'통',ok:false,go:()=>{A.mlOpen(true)}});
  steps.push({k:'adv',ic:'🗺️',n:'모험 길 한 번 가기',sub:(A.S.gauge||0)>=V.trip.cost?'궁극기 ⚡'+V.trip.cost+'%로 3칸':'궁극기 게이지가 '+V.trip.cost+'% 모이면 열려요',ok:d.tr>0,skip:(A.S.gauge||0)<V.trip.cost&&!d.tr,go:()=>{A.UI.tab='adv'}});
  steps.push({k:'emo',ic:'🎁',n:'마음 체크로 마무리',sub:'마무리 상자 ⚡+'+((SK.EMO_BOX||{}).gauge||10)+'%',ok:emoOK,go:()=>{A.UI.tab='emo'}});
  const why=days.length<V.course.newDays?'new':'back';
  return {on,why,away,steps,next:steps.find(x=>!x.ok&&!x.skip)}}
V.todo=course;

/* ---------- 마을 화면 ---------- */
let walking=false;
V.renderTown=function(){const v=st(),t=A.TODAY(),c=course();if(c.on&&!(v.seen[t]&&v.seen[t].c)){v.seen[t]=Object.assign(v.seen[t]||{},{c:1})}
  const ms=typeof A.monthScoreRaw==='function'?A.monthScoreRaw():0,col=(A.S.char&&A.S.char.color)||'#EE7FAE';
  const map=drawMap(col);const nx=c.next;const pos=V.heroAt||[118,170];
  const pct=(x,y)=>`left:${(x/MW*100).toFixed(2)}%;top:${(y/MH*100).toFixed(2)}%`;
  let h=`<div class="vtown"><div class="vhud"><div class="vnm">${E(A.S.char.name)}<small>햇살 마을 · ${Number(t.slice(5,7))}월 ${ms}점</small></div>
    <div class="vres"><span title="궁극기 게이지">⚡${A.S.gauge||0}%</span><span title="모험 장비">${['w','s','c'].map(k=>V.eq[k].ic+(adv().eq[k]||0)).join(' ')}</span></div></div>
   <div class="vmap" id="vmap"><img src="${map}" alt="햇살 마을 지도" draggable="false">
   ${B.map(b=>{const bd=badge(b.k);return `<button class="vb" type="button" data-vb="${b.k}" style="${pct(b.x-b.w/2,b.y-b.h/2)};width:${(b.w/MW*100).toFixed(2)}%;height:${(b.h/MH*100).toFixed(2)}%" aria-label="${E(b.n)}"><span class="vlb">${b.ic} ${E(b.n)}${bd?`<i class="${bd==='✓'?'ok':''}">${E(bd)}</i>`:''}</span></button>`}).join('')}
   <div class="vhero" id="vhero" style="${pct(pos[0],pos[1])}">${SK.heroTag(A.S.char,2)}${typeof A.partner==='function'&&A.partner()?`<span class="vpet" data-spr="pet_${A.partner().id}" data-sc="2"></span>`:''}</div>
   </div>`;
  if(c.on){h+=nx?`<button class="vnext" type="button" id="vnext"><small>${c.why==='new'?'처음 며칠은 이 버튼만 따라와요':'다시 왔구나! 버튼만 따라와요'} · ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</small><b>다음 ▶ ${nx.ic} ${E(nx.n)}</b></button>`
      :`<div class="vnext done"><b>🎉 오늘 할 일 끝! 내일 또 만나</b></div>`}
  else h+=`<button class="vnext lite" type="button" id="vboard"><b>🪧 오늘 할 일 ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</b><small>${nx?'다음: '+nx.ic+' '+E(nx.n):'다 했어요! 모험 길에서 더 놀 수 있어요'}</small></button>`;
  h+=`</div>`;
  A.scr.innerHTML=h;A.hydrate(A.scr);
  A.scr.querySelectorAll('[data-vb]').forEach(b=>b.onclick=()=>V.go(b.dataset.vb));
  const nb=A.scr.querySelector('#vnext');if(nb&&nx)nb.onclick=()=>{snd('confirm');walkTo(nx.k==='check'?'board':nx.k==='emo'?'board':nx.k,()=>{nx.go();A.render();window.scrollTo&&window.scrollTo(0,0)})};
  const bb=A.scr.querySelector('#vboard');if(bb)bb.onclick=()=>V.go('board');
  if(!v.hello){v.hello=1;setTimeout(()=>helloModal(ms),300)}};
function walkTo(k,then){const b=B.find(x=>x.k===k),hr=document.getElementById('vhero');if(!b||!hr||walking){then();return}
  walking=true;const to=[b.x,Math.min(MH-14,b.y+b.h/2-4)];hr.classList.add('walk');hr.style.left=(to[0]/MW*100)+'%';hr.style.top=(to[1]/MH*100)+'%';V.heroAt=to;
  setTimeout(()=>{walking=false;then()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:560)}
V.go=function(k){const map={board:null,adv:'adv',raid:'raid',boss:'boss',pet:'pet',home:'me',rank:'rank'};
  walkTo(k,()=>{if(k==='board')return boardSheet();if(k==='post'){if(typeof A.mlAll==='function'&&A.mlAll().length)A.mlOpen(true);else A.toast('📮 아직 편지가 없어요. 별빛 마스터의 편지를 기다려 봐요!');return}
    if(k==='moon'){location.href='library/?v='+encodeURIComponent(window.RR_VERSION||'');return}
    A.UI.tab=map[k];if(k==='boss')A.UI.bv=A.UI.bv||'subj';A.render();window.scrollTo&&window.scrollTo(0,0)})};
function boardSheet(){const c=course(),sh=document.createElement('div');sh.className='sheet';
  sh.innerHTML=`<div class="in" role="dialog" aria-label="광장 게시판"><div class="row between"><h2>🪧 광장 게시판</h2><button class="chip" id="x">닫기</button></div>
   <button class="btn" id="vcheck">📋 오늘의 퀘스트 (공부 체크) 열기</button>
   <div class="vsteps">${c.steps.map((s,i)=>`<button class="vstep${s.ok?' ok':''}" type="button" data-i="${i}"><span class="ic">${s.ok?'✅':s.ic}</span><span><b>${E(s.n)}</b><small>${E(s.sub)}</small></span></button>`).join('')}</div>
   <p class="tiny muted">공부 체크·점수·랭킹 규칙은 그대로예요. 모험 길 보상(🍪·🥚·장비)은 랭킹 점수에 안 들어가요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
  sh.querySelector('#vcheck').onclick=()=>{sh.remove();A.UI.tab='today';A.render()};
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const s=c.steps[+b.dataset.i];sh.remove();s.go();if(s.k!=='post')A.render()})}
function helloModal(ms){const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="card" style="max-width:360px;text-align:center"><div data-spr="master" data-sc="4"></div><h3>햇살 마을에 온 걸 환영해!</h3>
   <p class="small">${E(SK.MASTER.name)}: "${E(A.S.char.name)}, 이번 달에 모은 <b>${ms}점</b>은 그대로 가지고 왔단다. 이제 마을의 건물을 눌러서 움직여 보렴."</p>
   <ul class="small" style="text-align:left;padding-left:18px;margin:6px 0"><li>🪧 가운데 <b>광장 게시판</b>에 오늘 할 일이 있어요</li><li>🗺️ 왼쪽 위 <b>모험 길</b>: 궁극기 게이지로 상자·몬스터·이야기</li><li>아래 탭은 <b>마을 · 모험 · 나</b> 3개뿐!</li></ul>
   <button class="btn" type="button">마을 둘러보기</button></div>`;A.phone.appendChild(m);A.hydrate(m);m.querySelector('button').onclick=()=>{m.remove();A.save()}}

/* ---------- 모험 길 (C식 세로 꼬불길) ---------- */
function nodeType(i){const r=i%5;return r===4?'story':r===1?'mob':r===3?'chest':'item'}
function chapter(){const t=A.TODAY();let ch=V.story[0];V.story.forEach(s=>{if(t>=s.from)ch=s});return ch}
function nodeXY(i){const P=SK.ROAD,n=V.chLen,j=Math.round(2+(i%n)*(P.length-3)/(n-1));return P[Math.min(P.length-1,j)]}
V.renderAdv=function(){const a=adv(),t=A.TODAY(),d=dayLog(t),ch=chapter(),n=V.chLen,lap=Math.floor(a.pos/n),cur=a.pos%n;
  const pg=a.pg[ch.ch]||[],can=(A.S.gauge||0)>=V.trip.cost&&d.tr<V.trip.day;
  const lv=1+Math.floor(a.pos/5),eqp=1+a.eq.w+a.eq.s+a.eq.c;
  const road=SK.ROAD.map(p=>p.join(',')).join(' ');
  const ico={story:'📜',mob:'👾',chest:'🎁',item:'✨'};
  let nodes='';for(let i=0;i<n;i++){const[x,y]=nodeXY(i),ty=nodeType(i),done=i<cur;nodes+=`<g class="vn${done?' done':''}${i===cur?' cur':''}"><circle cx="${x}" cy="${y}" r="${ty==='story'?30:24}"/><text x="${x}" y="${y+11}" text-anchor="middle" font-size="${ty==='story'?34:28}">${done?(ty==='story'?'📖':'·'):ico[ty]}</text></g>`}
  const[hx,hy]=nodeXY(cur);
  let h=`<div class="vadv"><div class="vhud"><div class="vnm">🗺️ 모험 길 Lv.${lv}<small>${E(ch.t)} · ${cur}/${n}칸${lap?` · ${lap+1}바퀴`:''}</small></div><div class="vres"><span>⚡${A.S.gauge||0}%</span></div></div>
   <div class="vgear">${['w','s','c'].map(k=>`<span>${V.eq[k].ic} ${V.grade[a.eq[k]||0]}</span>`).join('')}<span>🧩 ${a.pcs}/${V.pcsPer}</span><span>💪 ${eqp}</span></div>
   <div class="vroad" id="vroad"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><rect width="1000" height="1000" fill="#CDEBC0"/><polyline points="${road}" fill="none" stroke="#C7A56C" stroke-width="70" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${road}" fill="none" stroke="#E9CF9C" stroke-width="54" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${road}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-dasharray="18 22"/>${nodes}<text x="500" y="70" text-anchor="middle" font-size="60">🏯</text></svg>
    <div class="vhero adv" id="ahero" style="left:${hx/10}%;top:${hy/10}%">${SK.heroTag(A.S.char,2)}</div></div>
   <button class="vnext${can?'':' off'}" type="button" id="vgo"><b>⚔️ 모험 떠나기 · ⚡${V.trip.cost}% → ${V.trip.steps}칸</b><small>${can?`오늘 ${d.tr}/${V.trip.day}번 · 게이지가 100%면 보스전 MEGA ×3에 아껴 둘 수도 있어요`:d.tr>=V.trip.day?'오늘 모험은 끝! 내일 또 가요':`궁극기 게이지 ${V.trip.cost}%가 필요해요 (출석 상자·마음 체크·집중 타이머·달빛 도서관)`}</small></button>
   <div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost" type="button" id="vstory" style="flex:1">📖 이야기 ${pg.length}/${ch.pages.length}</button><button class="btn ghost" type="button" id="vtown" style="flex:1">🏘️ 마을로</button></div>
   <p class="tiny muted" style="margin-top:6px">✨ 아이템 · 👾 몬스터(톡톡 눌러 물리치기) · 🎁 상자 · 📜 이야기 돌. 받은 🍪는 펫, 🥚는 알 부화, 🧩 ${V.pcsPer}개는 장비 한 단계. 랭킹 점수엔 안 들어가요.</p></div>`;
  A.scr.innerHTML=h;A.hydrate(A.scr);
  A.scr.querySelector('#vgo').onclick=()=>{if(!can){snd('warn');A.toast(d.tr>=V.trip.day?'오늘 모험은 3번까지예요':'궁극기 게이지 '+V.trip.cost+'%가 필요해요');return}trip()};
  A.scr.querySelector('#vstory').onclick=()=>storySheet(ch);
  A.scr.querySelector('#vtown').onclick=()=>{A.UI.tab='town';A.render()};
  const r=document.getElementById('ahero');if(r&&r.scrollIntoView)setTimeout(()=>r.scrollIntoView({block:'center',behavior:'smooth'}),80)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function trip(){const a=adv(),t=A.TODAY(),d=dayLog(t);if(V.busy)return;V.busy=1;
  A.S.gauge=Math.max(0,(A.S.gauge||0)-V.trip.cost);d.tr++;A.save();snd('confirm');
  const btn=document.getElementById('vgo');if(btn){btn.classList.add('off');btn.querySelector('b').textContent='🚶 모험 중…'}
  const got=[];
  for(let s=0;s<V.trip.steps;s++){const i=a.pos%V.chLen,ty=nodeType(i);a.pos++;
    const[x,y]=nodeXY(a.pos%V.chLen===0?V.chLen-1:a.pos%V.chLen);const hr=document.getElementById('ahero');if(hr){hr.classList.add('walk');hr.style.left=x/10+'%';hr.style.top=y/10+'%';hr.scrollIntoView&&hr.scrollIntoView({block:'center',behavior:'smooth'})}
    await sleep(650);const r=await nodeEvent(ty,i);if(r)got.push(r);A.save()}
  V.busy=0;A.save();
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card" style="max-width:340px;text-align:center"><h3>🏘️ 마을로 돌아왔어요!</h3><p class="small">${got.length?got.map(E).join('<br>'):'다음엔 더 멀리 가 보자!'}</p><button class="btn" type="button">좋아요</button></div>`;
  A.phone.appendChild(m);m.querySelector('button').onclick=()=>{m.remove();A.render()}}
function give(kind,n){const d=dayLog(A.TODAY()),a=adv();if(kind==='ck')d.ck+=n;else if(kind==='egg')d.egg+=n;else if(kind==='pc'){a.pcs+=n;while(a.pcs>=V.pcsPer){const k=['w','s','c'].sort((p,q)=>(a.eq[p]||0)-(a.eq[q]||0))[0];if((a.eq[k]||0)>=3){a.pcs=Math.min(a.pcs,V.pcsPer-1);break}a.pcs-=V.pcsPer;a.eq[k]=(a.eq[k]||0)+1;setTimeout(()=>{snd('magic');A.toast(`🎉 ${V.eq[k].ic} ${V.eq[k].n}이 ${V.grade[a.eq[k]]} 등급이 됐어요!`)},900)}}}
function modal(html){return new Promise(res=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center">${html}</div>`;A.phone.appendChild(m);A.hydrate(m);
  const done=v=>{m.remove();res(v)};m._done=done;const ok=m.querySelector('[data-ok]');if(ok)ok.onclick=()=>done(ok.dataset.ok||true);m._res=res;setTimeout(()=>m.dispatchEvent(new Event('ready')),0);V._m=m})}
async function nodeEvent(ty,i){const a=adv();
  if(ty==='item'){const r=Math.random();if(r<.5){give('ck',1);snd('item');await modal(`<div style="font-size:44px">🍪</div><h3>길에서 쿠키를 주웠어요</h3><p class="small">🍪 +1 (펫 먹이)</p><button class="btn" data-ok="1">계속 가기</button>`);return '🍪 쿠키 +1'}
    give('pc',1);snd('item');await modal(`<div data-spr="v_gem" data-sc="6"></div><h3>장비 조각 발견!</h3><p class="small">🧩 +1 (${V.pcsPer}개 모으면 장비 한 단계)</p><button class="btn" data-ok="1">계속 가기</button>`);return '🧩 장비 조각 +1'}
  if(ty==='chest'){await modal(`<div data-spr="chest" data-sc="6" id="vchest" style="cursor:pointer"></div><h3>보물 상자!</h3><p class="small">상자를 눌러서 열어요</p><button class="btn" data-ok="1">열기</button>`);
    snd('magic');const egg=Math.random()<.5;give('ck',3);if(egg)give('egg',3);else give('pc',1);
    await modal(`<div style="font-size:44px">✨🎁✨</div><h3>상자 속에서…</h3><p class="small">🍪 +3 · ${egg?'🥚 알 부화 +3':'🧩 장비 조각 +1'}</p><button class="btn" data-ok="1">챙기기</button>`);return `🎁 상자: 🍪+3 · ${egg?'🥚+3':'🧩+1'}`}
  if(ty==='mob'){const lap=Math.floor(a.pos/V.chLen),M=V.mobs[(Math.floor(i/5)+lap)%V.mobs.length],hp0=M.hp+lap*3,pow=1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0);
    const win=await new Promise(res=>{const m=document.createElement('div');m.className='modal';let hp=hp0;
      m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center"><h3>👾 ${E(M.n)}이(가) 나타났다!</h3><div class="vmob" id="vmob"><span data-spr="${M.k}" data-sc="6"></span></div><div class="bar" style="height:12px;margin:6px 0"><i id="vhp" style="width:100%;background:#E2453C"></i></div><p class="small" id="vmt">톡톡 눌러서 물리쳐요! (한 번에 💪${pow})</p><button class="btn gold" type="button" id="vhit">⚔️ 공격!</button></div>`;
      A.phone.appendChild(m);A.hydrate(m);const hit=()=>{hp=Math.max(0,hp-pow);snd('attack');const mb=m.querySelector('#vmob');mb.classList.remove('hurt');void mb.offsetWidth;mb.classList.add('hurt');m.querySelector('#vhp').style.width=(hp/hp0*100)+'%';
        if(hp<=0){m.querySelector('#vhit').disabled=true;m.querySelector('#vmt').textContent='물리쳤다!';setTimeout(()=>{m.remove();res(true)},500)}};
      m.querySelector('#vhit').onclick=hit;m.querySelector('#vmob').onclick=hit});
    give('pc',1);give('ck',1);snd('magic');await modal(`<div style="font-size:40px">🏆</div><h3>${E(M.n)}을(를) 물리쳤어요!</h3><p class="small">🧩 장비 조각 +1 · 🍪 +1</p><button class="btn" data-ok="1">계속 가기</button>`);return `👾 ${M.n} 처치: 🧩+1 · 🍪+1`}
  if(ty==='story'){const ch=chapter(),k=Math.floor(i/5),pg=a.pg[ch.ch]=a.pg[ch.ch]||[];const fresh=pg.indexOf(k)<0&&k<ch.pages.length;
    if(fresh){pg.push(k);give('egg',5)}else give('ck',2);
    await modal(`<div style="font-size:40px">📜</div><h3>${E(ch.t)} · ${k+1}쪽</h3><p class="small vtale">${E(fill(ch.pages[Math.min(k,ch.pages.length-1)]))}</p><p class="tiny muted">${fresh?'새 이야기! 🥚 알 부화 +5':'다시 읽은 이야기 · 🍪 +2'}</p><button class="btn" data-ok="1">계속 가기</button>`);return fresh?`📜 이야기 ${k+1}쪽 · 🥚+5`:'📜 이야기 · 🍪+2'}}
function fill(s){return String(s).replace(/\{name\}/g,(A.S.char&&A.S.char.name)||'용사').replace(/\{pet\}/g,chName())}
function storySheet(ch){const a=adv(),pg=(a.pg[ch.ch]||[]).slice().sort((x,y)=>x-y),sh=document.createElement('div');sh.className='sheet';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>📖 ${E(ch.t)}</h2><button class="chip" id="x">닫기</button></div>
   ${ch.pages.map((p,i)=>pg.indexOf(i)>=0?`<div class="card"><b>${i+1}쪽</b><p class="small vtale">${E(fill(p))}</p></div>`:`<div class="card" style="opacity:.55"><b>${i+1}쪽</b><p class="small">🔒 모험 길 ${i*5+5}번째 칸 이야기 돌에서 열려요</p></div>`).join('')}
   <p class="tiny muted">이야기는 한 달에 한 장씩 새로 열려요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove()}

/* ---------- 나 화면: 옛 화면 / 마을 바꾸기 ---------- */
V.meCard=function(){if(!V.can())return '';const off=!!(A.S.vil&&A.S.vil.off);
  return `<div class="card"><h3>🏘️ 햇살 마을 ${testId(A.UID)&&A.TODAY()<V.open?'<span class="pill">시범</span>':''}</h3><p class="small muted">${off?'지금은 옛 화면이에요.':'첫 화면이 햇살 마을 지도예요.'} 언제든 바꿀 수 있어요.</p><button class="btn ghost" type="button" id="vtoggle">${off?'🏘️ 햇살 마을로 보기':'📋 옛 화면으로 보기'}</button></div>`};
V.bindMe=function(root){const b=root.querySelector('#vtoggle');if(b)b.onclick=()=>{const v=st();v.off=!v.off;A.save();A.UI.tab=v.off?'today':'town';A.render()}};

/* ---------- 모양 ---------- */
const css=`.vtown,.vadv{display:flex;flex-direction:column;gap:8px}
.vhud{display:flex;justify-content:space-between;align-items:center;background:#2B1D16;color:#fff;border-radius:14px;padding:8px 12px;font-family:inherit}
.vnm{font-weight:800;font-size:16px}.vnm small{display:block;font-weight:500;font-size:11px;opacity:.85}
.vres{display:flex;gap:8px;font-size:13px;font-weight:700}
.vmap{position:relative;width:100%;aspect-ratio:${MW}/${MH};border-radius:16px;overflow:hidden;border:3px solid #2B1D16;box-shadow:0 4px 0 #2B1D16;background:#7CC86A}
.vmap img{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;user-select:none;-webkit-user-drag:none}
.vb{position:absolute;background:transparent;border:0;padding:0;cursor:pointer;border-radius:10px}
.vb:active,.vb:focus-visible{background:rgba(255,255,255,.25);outline:2px solid #FFE066}
.vlb{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);white-space:nowrap;background:rgba(43,29,22,.86);color:#fff;font-size:10.5px;font-weight:700;padding:2px 6px;border-radius:8px;pointer-events:none}
.vlb i{font-style:normal;margin-left:4px;background:#E2453C;border-radius:8px;padding:0 5px;font-size:10px}.vlb i.ok{background:#2E7D32}
.vhero{position:absolute;transform:translate(-50%,-90%);transition:left .55s ease,top .55s ease;pointer-events:none;display:flex;align-items:flex-end;gap:1px;z-index:2}
.vhero canvas{image-rendering:pixelated}.vhero>span:first-child{animation:vbob 1.2s ease-in-out infinite}
.vhero.walk>span:first-child{animation:vstep .28s steps(2) infinite}.vpet{transform:translateY(2px)}
@keyframes vbob{50%{transform:translateY(-2px)}}@keyframes vstep{50%{transform:translateY(-3px) rotate(-3deg)}}
.vnext{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;border-radius:16px;padding:12px;background:linear-gradient(180deg,#FFD84A,#F7A531);color:#2B1D16;box-shadow:0 4px 0 #B0741A;font-family:inherit;cursor:pointer}
.vnext b{font-size:17px}.vnext small{font-size:11px;opacity:.85}.vnext.lite{background:#FFF7E0;box-shadow:0 3px 0 #E0C98A}.vnext.done{background:#DFF5D8;box-shadow:0 3px 0 #9CCB8E}
.vnext.off{filter:grayscale(.7);opacity:.75}
.vsteps{display:flex;flex-direction:column;gap:6px}.vstep{display:flex;gap:10px;align-items:center;text-align:left;border:2px solid #E8DCC8;background:#fff;border-radius:12px;padding:8px 10px;font-family:inherit;cursor:pointer}
.vstep .ic{font-size:22px}.vstep small{display:block;color:#7A6A5A;font-size:11px}.vstep.ok{opacity:.6}
.vgear{display:flex;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700}.vgear span{background:#FFF7E0;border-radius:10px;padding:3px 8px}
.vroad{position:relative;width:100%;aspect-ratio:1/1.5;border-radius:16px;overflow:hidden;border:3px solid #2B1D16}
.vroad svg{position:absolute;inset:0;width:100%;height:100%}
.vn circle{fill:#fff;stroke:#7A4A2B;stroke-width:5}.vn.done circle{fill:#E9E2D2;stroke:#B9A893}.vn.cur circle{stroke:#F7A531;stroke-width:9}
.vhero.adv{transform:translate(-50%,-80%)}
.vmob{display:inline-block;cursor:pointer;margin:6px auto}.vmob.hurt{animation:vhurt .25s}
@keyframes vhurt{30%{transform:translateX(-6px);filter:brightness(2)}60%{transform:translateX(6px)}}
.vtale{line-height:1.6;text-align:left}.vback{border:0;background:#2B1D16;color:#fff;border-radius:12px;padding:6px 12px;font-weight:700;font-family:inherit;margin-bottom:6px;cursor:pointer}
@media (prefers-reduced-motion: reduce){.vhero,.vhero>span{transition:none;animation:none}}`;
const tag=document.createElement('style');tag.textContent=css;document.head.appendChild(tag);
})();
