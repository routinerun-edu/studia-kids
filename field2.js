/* ===== 새 모험 들판 (2026-12-30, 새 스터디아) =====
 * 공부 체크 → 마무리 상자까지 끝낸 날 하루 한 번. 다음 이야기 돌까지(최대 6칸) 걸어가며 싸워요.
 * 이 파일: 싸움 판(V.field2) · 규칙과 보상(SK.NG.F)
 * 조작: 왼쪽 조이스틱, 오른쪽 [공격](누르고 있으면 계속) · [스킬 1·2](톡=저절로 겨눔, 꾹=자리 보고 끌어서 겨눔) · [구르기] · [궁극기] · [포션]. PC는 방향키·스페이스·1·2·X·Z·3.
 * 기록: S.adv.pos(칸)·pg(이야기 쪽)·eq(장비)는 예전 모험 길 칸을 그대로 이어 써요. 오늘 기록은 S.adv.log[날].f={n:끝낸 칸,tr:도전 횟수,ok:1}
 * 직업·레벨·스킬·같이 가는 펫은 hero.js (N.H). 평타는 swing→doHit→land, 스킬은 cast→skStep(자리 sArea, 그림 skDraw), 궁극기는 ult→ultStep(범위 uArea).
 * 보상 🍪는 S.adv.log[날].ck → 펫 쿠키에 더해져요. 랭킹 점수에는 안 들어가요. */
(function(){
'use strict';
const V=SK.VIL;if(!V||!SK.NG)return;const N=SK.NG,A=()=>V.env(),E=s=>V.esc(s),O='#3A2418';
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;

/* ---------- 숫자 ---------- */
const F=N.F={tries:3,hearts:6,atk:100,gear:6,study:5,studyMax:40,ultStudy:10,ultStudyMax:50,
  ck:{item:1,mob:2,chest:3,boss:5,story:1,done:3,clear:10},upCk:lv=>4+lv*2,
  mend:2,killXp:.4,/* 몬스터가 많아진 만큼 한 마리 경험치는 줄여서, 하루에 받는 양은 예전과 비슷해요 */coach:2,/* 이 장까지 버튼에 불을 켜서 싸우는 순서를 알려 줘요 */
  bossHp:4600,hp1:1.15,hpUp:.35};
/* 장마다: 대장 이름·그림·색 돌리기, 땅 색 */
const PAL={sun:{a:'#74C04E',b:'#7CC856',d:'#5DA23D',r:'#E6C892',R:'#D6B27A',e:'#C49A62',t:null},
 snow:{a:'#E3EEF6',b:'#EDF5FA',d:'#C6D8E6',r:'#CDBFAF',R:'#BBAB9A',e:'#A8B8C6',t:[0,.35,1.32]},
 ash:{a:'#8E9A78',b:'#98A482',d:'#75815F',r:'#CDBB98',R:'#B9A688',e:'#9C8A70',t:[0,.45,.98]},
 deep:{a:'#4E8F5B',b:'#569A63',d:'#3B7548',r:'#C9B288',R:'#B59C72',e:'#8E7650',t:[18,1,.88]},
 bloom:{a:'#A5D07A',b:'#AFD984',d:'#EFA7C2',r:'#F0DAB4',R:'#E2C79B',e:'#CBA77A',t:[0,1.05,1.08]},
 cloud:{a:'#BFD9F2',b:'#CBE2F6',d:'#A6C6E4',r:'#F4F6FB',R:'#E2E8F2',e:'#A9BCD6',t:[60,.6,1.25]},
 heat:{a:'#E2C064',b:'#E9CA72',d:'#CFA544',r:'#F5E1B0',R:'#E8CE94',e:'#C99C54',t:[-40,1,1.05]},
 night:{a:'#57588C',b:'#5F6096',d:'#46477A',r:'#A9A3C6',R:'#958FB5',e:'#6E6897',t:[120,.6,.75]},
 fort:{a:'#5A5270',b:'#625A79',d:'#48415E',r:'#9A92A8',R:'#878096',e:'#5F5872',t:[150,.45,.7]}};
const CH=[null,
 {n:'눈보라 박쥐 대장',s:'bat',hue:0,p:'snow',w:'눈보라',pt:['charge','ring','slam']},{n:'꾸벅 나무의 그늘',s:'imp',hue:0,p:'ash',w:'꾸벅',pt:['slam','rain','ring']},
 {n:'가시덩굴 그늘',s:'mush',hue:95,p:'deep',w:'가시',pt:['ring','cross','slam']},{n:'글자먹보 버섯',s:'mush',hue:0,p:'deep',w:'먹보',pt:['spiral','slam','rain']},
 {n:'그늘 씨앗',s:'slime',hue:70,p:'bloom',w:'씨앗',pt:['slam','slam','cross']},{n:'꽃샘바람 그늘',s:'bat',hue:40,p:'bloom',w:'꽃샘',pt:['spiral','charge','rain']},
 {n:'구름봉우리 거인',s:'slime',hue:0,p:'cloud',w:'구름',pt:['slam','rain','cross']},{n:'녹아내린 왕 슬라임',s:'slime',hue:190,p:'heat',w:'끈적',pt:['slam','spiral','charge']},
 {n:'늦잠 괴물 잠보',s:'imp',hue:-60,p:'night',w:'늦잠',pt:['charge','charge','ring']},{n:'성채 문지기',s:'chief',hue:-50,p:'fort',w:'성채',pt:['cross','slam','charge']},
 {n:'자장가 박쥐',s:'bat',hue:110,p:'night',w:'자장',pt:['spiral','cross','rain']},{n:'이따 대왕',s:'chief',hue:0,p:'fort',w:'대왕',pt:['spiral','rain','slam','cross','charge']}];
/* 직업 무기 (작은 픽셀, 오른쪽 보는 모양) */
Object.assign(SK.SPR,{
 w_war:{pal:{o:'#2B1D2A',w:'#F4F8FF',s:'#B9C8DC',y:'#F7C531',b:'#7A4A2B'},rows:["......ooo",".....owwo","....owwso","...owwso.","o.owwso..","oyowso...",".oyyo....","oboyyo...","oo.oo...."]},
 w_pal:{pal:{o:'#2B1D2A',w:'#FFFBE0',s:'#FFD84A',y:'#C98A12',b:'#5B3B8C'},rows:["......ooo",".....owwo","....owwso","...owwso.","o.owwso..","oyowso...",".oyyo....","oboyyo...","oo.oo...."]},
 w_shield:{pal:{o:'#2B1D2A',w:'#F4F8FF',b:'#4F7FC0',y:'#F7C531'},rows:["ooooooo","owwywwo","owbybwo","oyyyyyo","owbybwo",".owywo.","..ooo.."]},
 w_arc:{pal:{o:'#2B1D2A',b:'#B9783F',B:'#E2A868',w:'#F4F8FF'},rows:["oooo...","oBbbo..","o.oobo.","w...obo","w....bo","w....bo","w....bo","w...obo","o.oobo.","oBbbo..","oooo..."]},
 w_mag:{pal:{o:'#2B1D2A',b:'#8A5A3A',g:'#8FE9FF',w:'#FFFFFF',y:'#F7C531'},rows:[".ooo.","ogwgo","oggwo","ogggo",".oyo.",".obo.",".obo.",".obo.",".obo.",".obo.",".obo.",".ooo."]}
});

/* ---------- 새 몬스터 그림 9종 (코드로 그린 픽셀) ---------- */
Object.assign(SK.SPR,{
 f_ghost:{pal:{o:'#4A4470',w:'#F4F2FF',W:'#CFC9F0',k:'#2B1D3A',p:'#FF9DB8'},rows:["....oooooo....","..oowwwwwwoo..",".owwwwwwwwwwo.",".owwwwwwwwwwo.","owwkkwwwwkkwwo","owwkkwwwwkkwwo","owpwwwwwwwwpwo","owwwwwkkwwwwwo","owwwwwkkwwwwwo","oWwwwwwwwwwwWo","oWwwwwwwwwwwWo","oWWwwwwwwwwWWo","oWWoWWWoWWoWWo",".oo.oooo.oo.oo"]},
 f_hog:{pal:{o:'#3A2418',s:'#8A5A3A',S:'#B98252',f:'#F2D2A2',k:'#2B1D16',r:'#E2705C'},rows:["...o..o..o....","..oso.oso.oo..",".osSsosSsoSso.","oosSSSSSSSSsoo",".osSSSSSSSSSso","osSSSSSSSffffo",".oSSSSSSffkffo","osSSSSSSffffro",".oSSSSSSfffkoo","..osSSSSSffoo.","...ooooooooo..","...oo....oo..."]},
 f_bomb:{pal:{o:'#241A2E',b:'#4B3F63',B:'#7C6D9A',y:'#FFD84A',r:'#FF6A3D',w:'#FFFFFF',g:'#6CC24A'},rows:[".........yr...","........oy....",".......oo.....","....ooggoo....","..oobbbbbboo..",".obBBbbbbbbbo.",".obBbbbbbbbbo.","obbwwbbbwwbbbo","obbwobbbowbbbo","obbbbbbbbbbbbo",".obbbwwwwbbbo.",".obbbbbbbbbbo.","..oobbbbbboo..","....oooooo...."]},
 f_knight:{pal:{o:'#2B2440',a:'#7E86A8',A:'#B4BCD8',v:'#6B4FA0',r:'#FF5A5A',y:'#F7C531',s:'#4F7FC0',S:'#9CC4F2'},rows:["....vv........","...ovvoo......","..oAAAAAo.....",".oAAAAAAAo....",".oaooooaao....",".oaroroaao....",".oaaaaaaaoooo.","..oaaaaaosSSso",".oAAyyAAosSyso","oaAAyyAAosyyyo","oaaaaaaaosSyso",".oaaaaaaosSsso",".oaao.oaaosso.",".ooo..oooo.o.."]},
 f_mage:{pal:{o:'#2B1D3A',h:'#3F6FC0',H:'#79A6EC',y:'#FFE066',k:'#1B1230',w:'#FFFFFF',b:'#8A5A3A',g:'#8FF0FF'},rows:[".....oo.......","....ohHo...gg.","...ohHHo..gwwg","...ohhyHo..gg.","..ohhHHHo..b..",".oooooooooob..","..okkkkkko.b..","..okykkyko.b..","..okkkkkkoob..","..ohHHHHhobb..",".ohhHHHHhhob..",".ohhHyyHhho...",".ohhhhhhhho...","..oooooooo...."]},
 f_twin:{pal:{o:'#2F5A2B',b:'#7CC95A',B:'#C4F29A',w:'#FFFFFF',k:'#16301A',r:'#E2453C'},rows:["...oo....oo...","..obBo..obBo..",".obBBboobBBbo.",".obBBBBBBBBbo.","obwkBBBBBBwkbo","obkkBBBBBBkkbo","obBBBBBBBBBBbo","obBBBrBBrBBBbo","obbBBBrrBBBbbo",".obbbbbbbbbbo.","..oooooooooo.."]},
 f_bee:{pal:{o:'#2B1D16',y:'#FFD23F',Y:'#FFF0A8',w:'#E8F6FF',k:'#2B1D16',r:'#E2453C'},rows:["..ww..ww....",".wwwwwwww...","..wwwwww....",".ooyooyyoo..","oyyooyyYyyo.","oyyooyyYkyo.","oyyooyyyyyok",".ooyooyyoo..","...oo.oo...."]},
 f_fairy:{pal:{o:'#5A3A6A',p:'#FFB3D1',P:'#FFE0EE',w:'#FFFFFF',k:'#3A2440',y:'#FFE066',b:'#BDEBFF'},rows:["......yy......",".....ooooo....","....oyyyyyo...",".bb.oyPPPyo.bb","bbbboPkPkPobbb","bbbboPPPPPobbb",".bbboPPkPPobbb","..bb.oPPPo.bb.","....opppppo...","...oppPpPppo..","...opppppppo..","....ooooooo...",".....o...o...."]},
 f_frog:{pal:{o:'#1F4A3A',g:'#3FA57C',G:'#8FE3B8',w:'#FFFFFF',k:'#14302A',r:'#F06A8A',y:'#FFE9A6'},rows:["..ooo....ooo..",".owwwo..owwwo.",".owkwooooowkwo",".ogggggggggggo","oggGGGGGGGGggo","ogkkkkkkkkkkgo","oggrrrrrrrrggo",".oggyyyyyyggo.","ogoyyyyyyyyogo","oggoyyyyyyoggo",".ooggoooogg oo","..ooo....ooo.."].map(x=>x.replace(' ','g'))}
});
/* 종류: 이름·크기·체력·빠르기·공격 거리·공격 이름. new=처음 나오는 장, tip=처음 만났을 때 말 */
const KIND={
 slime:{n:'슬라임',hp:520,sp:24,rng:88,pt:'leap',w:.8,from:1,tip:'폴짝 뛰어서 덮쳐! 빨간 동그라미에서 나와.'},
 bat:{n:'박쥐',hp:380,sp:44,rng:92,pt:'dive',w:.8,from:1,fly:9,tip:'빨간 줄을 따라 쌩 날아와. 옆으로 피해!'},
 mush:{n:'버섯',hp:460,sp:15,rng:150,pt:'spore',w:.8,from:1,tip:'보라색 포자를 쏴. 사이로 빠져나가!'},
 bee:{n:'꿀벌',hp:150,sp:62,rng:70,pt:'dive',w:.6,from:1,fly:10,r:6,at:20,spr:'f_bee',px:1.15,tip:'작지만 떼로 다녀. 한꺼번에 베어 버려!'},
 imp:{n:'졸개',hp:620,sp:38,rng:26,pt:'claw',w:.62,from:1,at:12,tip:'가까이 오면 할퀴어. 번쩍일 때 굴러!'},
 bomb:{n:'폭탄 씨앗',hp:420,sp:46,rng:30,pt:'boom',w:1.25,from:2,spr:'f_bomb',tip:'터지기 전에 잡거나 멀리 피해! 터지면 다른 몬스터도 다쳐.'},
 ghost:{n:'꾸벅 유령',hp:520,sp:20,rng:170,pt:'warp',w:.7,from:2,fly:5,spr:'f_ghost',tip:'사라졌다가 뒤에서 나타나! 뒤를 조심해.'},
 hog:{n:'데굴 고슴도치',hp:700,sp:20,rng:160,pt:'roll',w:.85,from:3,spr:'f_hog',tip:'벽에 튕기면서 데굴데굴 굴러와!'},
 knight:{n:'방패 졸개',hp:680,sp:24,rng:30,pt:'claw',w:.8,from:3,spr:'f_knight',tip:'방패로 막아! 세 번째 큰 공격으로 방패를 깨자.'},
 twin:{n:'쌍둥이 젤리',hp:600,sp:28,rng:84,pt:'leap',w:.8,from:4,spr:'f_twin',tip:'잡으면 둘로 나뉘어! 놀라지 마.'},
 mage:{n:'꼬마 마법사',hp:480,sp:16,rng:190,pt:'rain',w:.95,from:5,spr:'f_mage',tip:'바닥에 마법을 떨어뜨려. 계속 움직여!'},
 frog:{n:'혀쭉 개구리',hp:640,sp:26,rng:112,pt:'tongue',w:.7,from:6,spr:'f_frog',tip:'혀를 쭉 내밀어! 빨간 줄 옆으로 피해.'},
 fairy:{n:'자장가 요정',hp:420,sp:30,rng:300,pt:'heal',w:1.3,from:7,fly:8,spr:'f_fairy',tip:'다른 몬스터를 낫게 해. 요정부터 잡자!'}};
const KK=Object.keys(KIND),josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);

/* ---------- 규칙 ---------- */
F.adv=S=>{const a=S.adv=S.adv||{};a.pos=a.pos||0;a.eq=a.eq||{w:0,s:0,c:0};a.log=a.log||{};a.pg=a.pg||{};return a};
F.nCh=()=>V.story.length;
/* 선생님 화면에 보내는 걸음: [장, 칸, 이야기 끝까지 봤으면 1] (v1sum.pet 안에 넣어서 서버를 안 바꿔도 가요) */
F.sum=S=>{const p=F.at((S.adv||{}).pos||0);return [p.ch,p.i,p.lap?1:0]};
F.at=pos=>{const c=Math.floor(pos/V.chLen)+1,k=Math.min(c,F.nCh());return {ch:k,lap:c-k,i:pos%V.chLen}};
F.type=i=>{const r=i%6;return i===V.chLen-2?'boss':r===5?'story':r===1||r===4?'mob':r===3?'chest':'item'};
F.gear=S=>{const e=F.adv(S).eq;return (+e.w||0)+(+e.s||0)+(+e.c||0)};
F.checks=(S,t)=>{const L=(S.logs||{})[t];return L&&L.q?L.q.filter(q=>q.done).length:0};
F.power=(S,t)=>F.atk+F.gear(S)*F.gear1()+Math.min(F.studyMax,F.checks(S,t)*F.study);F.gear1=()=>6;
F.day=(S,t)=>((F.adv(S).log[t]||{}).f)||{n:0,tr:0};
F.demo=()=>{const a=A(),q=new URLSearchParams(location.search).get('field');return !!q&&(!a.UID||a.UID==='kidstest'||/^test/.test(a.UID))};
/* 상태: lock(공부 전) · box(마무리 상자 전) · go · again(지고 남은 칸) · done · tired(도전 끝) */
F.state=function(){const a=A(),S=a.S,t=a.TODAY(),d=F.day(S,t);if(d.ok)return 'done';if(F.demo())return 'go';
  if(!a.hasStudy((S.logs||{})[t]))return 'lock';if(!(S.emo&&S.emo[t]&&!S.emo[t].demo))return 'box';
  if((d.tr||0)>=F.tries)return 'tired';return d.tr?'again':'go'};
/* 이야기 쪽: 걸어온 칸으로 열린 쪽 + 월간 보스로 열린 장 (ng.js N.pages 가 불러요) */
F.pages=function(S,ch){const p=F.at((S.adv||{}).pos||0);if(ch.ch<p.ch||p.lap)return ch.pages.map((_,i)=>i);if(ch.ch>p.ch)return [];const r=[];for(let i=0;i<=Math.floor(p.i/6);i++)r.push(i);return r};

/* ---------- 색 돌리기 (사파리는 canvas filter가 없어서 직접) ---------- */
function tint(im,hue,sat,lum){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);let D;try{D=g.getImageData(0,0,c.width,c.height)}catch(e){return im}
  const d=D.data,a=hue*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let r=d[i],G=d[i+1],b=d[i+2];
    if(hue){const R=r*(.213+cs*.787-sn*.213)+G*(.715-cs*.715-sn*.715)+b*(.072-cs*.072+sn*.928),g2=r*(.213-cs*.213+sn*.143)+G*(.715+cs*.285+sn*.14)+b*(.072-cs*.072-sn*.283),B=r*(.213-cs*.213-sn*.787)+G*(.715-cs*.715+sn*.715)+b*(.072+cs*.928+sn*.072);r=R;G=g2;b=B}
    const y=.3*r+.59*G+.11*b;d[i]=(y+(r-y)*sat)*lum;d[i+1]=(y+(G-y)*sat)*lum;d[i+2]=(y+(b-y)*sat)*lum}
  g.putImageData(D,0,0);['ww','wh','hi'].forEach(k=>{if(im[k]!=null)c[k]=im[k]});return c}
const sil=new Map();function white(im,col){const k=col||'#fff';let m=sil.get(im);if(!m){m={};sil.set(im,m)}if(m[k])return m[k];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=k;g.fillRect(0,0,c.width,c.height);return m[k]=c}
const MC={};function mobPic(s,hue){const k=s+'|'+(hue||0);if(/^f_/.test(s)){const a=SK.artIm(s,128);if(a){const A_=k+'|a';if(MC[A_])return MC[A_];const o=SK.SPR[s].rows,n=Math.max(o.length,...o.map(r=>r.length))*1.45/Math.max(a.width,a.height);return MC[A_]={im:hue?tint(a,hue,1,1):a,w:a.width*n,h:a.height*n,smooth:1}}if(MC[k])return MC[k];const im=SK.sprCanvas(s,1),px=1.45;return MC[k]={im:hue?tint(im,hue,1,1):im,w:im.width*px,h:im.height*px}}const P=V._ff.pic(s,{slime:'v_slime',bat:'v_bat',mush:'mush',imp:'v_imp',chief:'v_imp'}[s]);if(MC[k]&&MC[k].src===P.im)return MC[k];return MC[k]={src:P.im,im:hue?tint(P.im,hue,1,1):P.im,w:P.w,h:P.h,smooth:P.smooth}}
/* 장 대장: img/mon/fb<장>.png. 아직 못 읽었으면 예전처럼 몬스터 그림에 색만 */
function bossPic(ch){const C=CH[ch]||CH[1],P=mobPic(C.s,0),a=SK.artIm('fb'+ch,320);if(!a)return mobPic(C.s,C.hue);const n=Math.max(P.w,P.h)/Math.max(a.width,a.height);return {im:a,w:a.width*n,h:a.height*n,smooth:1}}

function sh(hex,k){const n=parseInt(String(hex).slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}

/* 따라오는 펫: img/pets-anim의 걷기·공격 칸을 써요(각성·신화는 펫 둥지와 같은 그림) */
function petPic(e,act,now){let st=e.stage;try{const a=A();if(a.P2&&a.P2())st=a.p2Of(e).es||st}catch(x){}return SK.petFrame(e.id,st,act,now)}

/* ---------- 들판 땅 ---------- */
const T=16,FW=240,GAP=150,TOP=120,BOT=110;
function field(n,pal,cave){const tk=V._tk,H=TOP+BOT+GAP*n,P=PAL[pal]||PAL.sun,[c,g]=tk.cv(FW,H),R=tk.rng(4001+n*7+pal.length*13);
  const rx=y=>FW/2+34*Math.sin((H-y)/GAP*1.35+.6),px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
  for(let ty=0;ty<H/T;ty++)for(let tx=0;tx<15;tx++){const x=tx*T,y=ty*T;g.fillStyle=(tx+ty)%2?P.a:P.b;g.fillRect(x,y,T,T);for(let k=0;k<3;k++){const a=x+1+Math.floor(R()*14),b=y+2+Math.floor(R()*13);px(a,b,P.d);px(a+1,b-1,P.d)}
    if(R()<.09){const a=x+3+Math.floor(R()*10),b=y+3+Math.floor(R()*10),fc=pal==='night'||pal==='fort'?['#FFE9A6','#C9B8FF','#9FE3FF'][Math.floor(R()*3)]:['#FFFFFF','#FFB3C7','#FFE066'][Math.floor(R()*3)];px(a,b,fc);px(a-1,b,fc);px(a+1,b,fc);px(a,b-1,fc);px(a,b+1,'#E9A93C')}}
  return {c,g,H,rx,P,R,pal}}
function road(M,nodes){const {g,H,rx,P}=M,px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
  for(let y=0;y<H;y++)for(let x=0;x<FW;x++){let d=Math.abs(x-rx(y))-13;nodes.forEach(o=>{if(o.ar){const q=(Math.hypot((x-o.cx)/o.rx,(y-o.cy)/o.ry)-1)*o.ry;if(q<d)d=q}});
    const j=((x*7+y*13)%5-2)*.5;if(d+j>1)continue;px(x,y,d+j>-1.4?P.e:((x*7+y*13)%11===0?P.R:((x*3+y*5)%23===0?P.R:P.r)))}
  const im=V._tk.sheet(),pr=[],R=M.R,tc={};const tr=k=>{if(!P.t)return im[k];return tc[k]||(tc[k]=im[k]&&tint(im[k],P.t[0],P.t[1],P.t[2]))};
  const free=(x,y,m)=>Math.abs(x-rx(y))>13+m&&!nodes.some(o=>o.ar&&Math.hypot((x-o.cx)/(o.rx+m),(y-o.cy)/(o.ry+m))<1);
  for(let ty=0;ty<=H/T;ty++)for(let tx=0;tx<15;tx++){const x=tx*T+8+R()*4-2,y=ty*T+14;const edge=tx<1||tx>13;if(!free(x,y-6,edge?5:13))continue;const k=R();if(k<(edge?.9:.42))pr.push({im:tr(R()<.25?(M.pal==='bloom'?'pinePink':'round'):'pine'),x,y,tree:1});else if(k<.62)pr.push({im:tr(['bush','flowers','rock'][Math.floor(R()*3)]),x,y:y-2})}
  M.props=pr.filter(p=>p.im)}

V._fmap={field,road};/* 이야기 장면(story-scene.js)이 같은 땅을 써요 */

/* ---------- 싸움 판 ---------- */
/* o={ch,lap,i0,evs:[{ty,i}],pow,ult0,onNode(ev),onEnd({done,ko})} */
V.field2=function(o){return new Promise(fin=>{
  Object.keys(KIND).forEach(k=>SK.artIm(KIND[k].spr||'v_'+k,128));SK.artIm('fb'+(CH[o.ch]?o.ch:1),320);SK.artIm('stone',128);SK.artIm('chest',128);SK.artIm('chest_open',128);SK.artIm('cookie',96);
  SK.heroFace(Object.assign({},A().S.char,{cls:o.hero&&o.hero.job}));/* 미리 읽기 */
  const FXI={},fxOK=k=>FXI[k]&&FXI[k].complete&&FXI[k].naturalWidth>0;
  const a=A(),S=a.S,tk=V._tk;tk.stopTown();tk.ensure(S);const C=CH[o.ch]||CH[1],au=/^#/.test(S.char.color||'')?S.char.color:'#EE7FAE',HB=o.hero||N.H.battle(S),JB=HB.job,HC=HB.c;
  const lvl=F.hp1+(o.ch-1)*F.hpUp+(o.lap||0)*.5,sheet=tk.charSheet(S.char),Pt=HB.pet,pk=(Pt&&Pt.id)||'',HL=(SK.P2&&SK.P2.healField)||{};
  const n=o.evs.length,M=field(n,C.p),nodes=o.evs.map((e,k)=>{const y=M.H-BOT-GAP*(k+.75),gd=e.ty==='chest',ar=gd||e.ty==='mob'||e.ty==='boss',x=ar?FW/2:M.rx(y);return {ty:e.ty,i:e.i,k,x,y:gd?y-30:y,cx:FW/2,cy:y,rx:gd?92:104,ry:e.ty==='boss'?78:gd?60:68,ar,st:'wait',t:0}});road(M,nodes);
  const box=document.createElement('div');box.className='f2';
  box.innerHTML=`<div class="f2in"><canvas></canvas>
   <div class="f2top"><button type="button" class="f2x" aria-label="마을로 돌아가기">◀ 마을로</button><span class="f2h" id="f2h"></span><button type="button" class="f2snd"></button></div><span class="f2d">${nodes.map(e=>`<i>${{mob:'👾',boss:'👑',chest:'🎁',item:'🍪',story:'📜'}[e.ty]}</i>`).join('')}</span>
   <span class="f2w" hidden></span><div class="f2boss" hidden><b></b><div><i></i><em></em></div></div>
   <div class="f2combo" hidden><b></b><span>콤보</span></div><div class="f2say" hidden></div>
   <div class="f2joy"><i></i></div>
   <div class="f2btn"><button type="button" class="u" aria-label="궁극기 ${E(HB.u.n)}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="35"/><circle class="g" cx="40" cy="40" r="35"/></svg><span>${N.H.icon(JB,HB.u.k,44)}<small>궁극기</small></span><em hidden></em></button>${HB.sk.map((k,i)=>`<button type="button" class="s s${i}" data-sk="${i}" aria-label="스킬 ${E(k.n)}"><span>${N.H.icon(JB,k.k,38)}<small>${N.H.shape[k.sh][1]}</small></span><i class="cd"></i><em hidden></em></button>`).join('')}<button type="button" class="p" aria-label="HP 포션 마시기"><span>${N.H.icon('','pot',32)}<small>포션</small></span><i class="cd"></i><em></em></button><button type="button" class="r"><span>${N.H.icon('','roll',34)}<small>구르기</small></span></button><button type="button" class="a"><span>${N.H.icon(JB,'a1',58)}<small>공격</small></span></button></div>
   <button type="button" class="f2act" hidden></button></div>`;
  a.phone.appendChild(box);const $=q=>box.querySelector(q),wrap=$('.f2in'),c=$('canvas'),g=c.getContext('2d');
  let W=0,H=0,DPR=1,Z=2,SC=1,cx=0,cy=M.H;
  function size(){const r=wrap.getBoundingClientRect();W=wrap.clientWidth||r.width;H=wrap.clientHeight||r.height;SC=(r.width/W)||1;DPR=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+'px';c.style.height=H+'px';Z=clamp(Math.min(W/178,H/270),1.5,4)}
  size();const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(wrap);
  const me={x:M.rx(M.H-46),y:M.H-46,dir:3,ang:-Math.PI/2,f:0,ft:0,hp:F.hearts+(o.hp||0),mx:F.hearts+(o.hp||0),inv:0,atk:0,step:0,stepT:0,cd:0,roll:0,rcd:0,fl:0,kx:0,ky:0,ult:clamp(o.ult0||0,0,100),tr:[],used:0,em:0,guard:0,gcd:0};
  let mobs=[],shots=[],fx=[],nums=[],rings=[],beams=[],slashes=[],ghosts=[],cur=0,mode='walk',arena=null,wave=0,waves=[],combo=0,comboT=0,best=0,freeze=0,slow=0,trauma=0,punch=0,flash=0,run=true,last=performance.now(),sayT=0,hold=false,jv=null,route=null,U=null,petT=2,petP={x:me.x-12,y:me.y+4,sh:0},got=0,redT=0,wasFull=me.ult>=100,tipd=0,time=0,paused=false,holdT=0,camK=18,camA=null;
  const UID=JB+HB.u.k,UK=JB==='war'||JB==='pal'?'ult1':'ult2',UR=(JB==='pal'||JB==='mag'?2:0)+(HB.u.k==='u2'?1:0);[JB,UK].forEach(k=>{const I=FXI[k]=new Image();I.src=SK.IMG+'fx/'+k+'.png'});
  const kills={n:0,xp:0},coach=o.ch<=F.coach&&!o.lap;let rest=0,cT=0,cLit='',cSay={},cPull=-9;let ps=[],bolts=[],aim=null,aimT=0,casts=[],hs=null,bag=Math.max(0,o.bag||0);const scd=[0,0],SK2=HB.sk,PT=N.H.pot,SC2={war:['#FF9A3D','#FFE0A0'],pal:['#FFCF4A','#FFF6D0'],arc:['#6FD08A','#E4FFD9'],mag:['#9C7BFF','#D9F4FF']}[JB];let pcd=0;const snd=k=>V.snd(k),buz=p=>{try{window.SKSound?SKSound.buzz(p):0}catch(e){}};
  const say=(t,ms,who)=>{const el=$('.f2say');el.innerHTML=`<b>${E(who||SK.MASTER.name)}</b>${E(t)}`;el.hidden=false;sayT=time+(ms||2600)/1000};
  const hearts=()=>{$('#f2h').textContent='❤️'.repeat(Math.max(0,me.hp))+'🤍'.repeat(Math.max(0,me.mx-me.hp))};hearts();
  const ub=$('.u'),ugc=$('.u .g');function upaint(){const p=me.ult/100;ugc.style.strokeDashoffset=(220*(1-p)).toFixed(1);const full=me.ult>=100;ub.classList.toggle('full',full);if(full&&!wasFull){snd('full');say(HB.u.kind==='line'?'궁극기 준비 완료! 몬스터를 한 줄로 세워서 쏴!':'궁극기 준비 완료! 몬스터를 모아서 한꺼번에!',2600,pnm())}wasFull=full}
  const pnm=()=>Pt&&a.petName?a.petName(Pt):SK.MASTER.name;const addU=v=>{if(U)return;me.ult=clamp(me.ult+v*HC.gauge,0,100);upaint()};upaint();
  const shake=v=>{trauma=Math.min(1,trauma+(RM?v*.3:v))};
  const num=(x,y,t,col,s)=>nums.push({x:x+rnd(-7,7),y,t:0,txt:t,col:col||'#fff',s:s||1,vx:rnd(-9,9)});
  const dust=(x,y,k,col)=>{for(let i=0;i<k;i++){const an=rnd(0,TAU),v=rnd(12,46);fx.push({k:'d',x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.5-6,t:0,l:rnd(.3,.6),r:rnd(2,4.5),col:col||'#FFF6E4'})}};
  const spark=(x,y,an,k,col,v)=>{for(let i=0;i<k;i++){const b=an+rnd(-.9,.9),q=rnd(60,150)*(v||1);fx.push({k:'s',x,y,vx:Math.cos(b)*q,vy:Math.sin(b)*q,t:0,l:rnd(.16,.34),col})}};
  const ring=(x,y,r,col,l,w)=>rings.push({x,y,r,col,t:0,l:l||.35,w:w||4});
  const dirOf=an=>{const x=Math.cos(an),y=Math.sin(an);return Math.abs(x)>Math.abs(y)*.8?(x<0?1:2):(y<0?3:0)};
  const live=()=>mobs.filter(m=>m.hp>0&&m.st!=='spawn'&&!m.gone);
  const near=(x,y,R)=>{let b=null,bd=R;live().forEach(m=>{const d=Math.hypot(m.x-x,m.y-y)-m.r;if(d<bd){bd=d;b=m}});return b};
  setTimeout(()=>{if(run)say(o.hello||`왼쪽으로 움직이고, 오른쪽 아래 [공격]을 누르고 있어 봐!`,3600)},300);
  function inArena(e){if(!arena)return;const q=Math.hypot((e.x-arena.cx)/(arena.rx-8),(e.y-arena.cy)/(arena.ry-6));if(q>1){e.x=arena.cx+(e.x-arena.cx)/q;e.y=arena.cy+(e.y-arena.cy)/q}}
  function solid(x,y){if(x<9||x>FW-9||y<26||y>M.H-8)return true;return M.props.some(p=>p.tree&&Math.abs(p.x-x)<8&&y>p.y-7&&y<p.y+3)}

  /* --- 몬스터 --- */
  function spawn(kind,x,y,boss,opt2){const D=KIND[kind]||{},P=boss?bossPic(CH[o.ch]?o.ch:1):mobPic(D.spr||kind,!D.spr&&o.ch>4?(o.ch-1)*24%360:0),sc=boss?(C.s==='chief'?2:2.7):D.spr?1:1.2;const el=!boss&&(opt2&&opt2.el||!(opt2&&opt2.no)&&o.ch>=2&&kind!=='bee'&&Math.random()<Math.min(.35,.08+o.ch*.03));
    const hp=Math.round((boss?F.bossHp:D.hp*(opt2&&opt2.hp||1))*lvl*(1+Math.floor(o.i0%30/6)*.05)*(el?1.6:1)/10)*10;
    mobs.push({kind:boss?'boss':kind,boss:!!boss,el,n:boss?C.n:(el?'화난 ':'')+(D.spr?'':C.w+' ')+D.n,D,P,sc:sc*(el?1.25:1)*(opt2&&opt2.sc||1),shd:kind==='knight'?1:0,fly:D.fly||0,kid:opt2&&opt2.kid,x,y,hp,hp0:hp,r:boss?20:(D.r||9)*(el?1.2:1),st:'spawn',t:0,cd:rnd(.6,1.6),fl:0,kx:0,ky:0,sq:0,z:0,ph:rnd(0,6),sum:0});dust(x,y,8,'#B7A4E8')}
  /* 싸움 모양 4가지: 섞여 나오기 · 떼로 몰려오기 · 화난 정예 · 새 몬스터 소개. 날마다 칸마다 달라요 */
  function mkWaves(e){const b=Math.floor((o.ch-1)/3),k=2,kd=j=>'.'+['slime','bat','mush'][(e.i+j)%3],q0=o.ch===1&&e.i<6,
      /* 꼬마 몬스터: 몰아서 궁극기로 날려 버리는 맛 */kids=L=>L.map((w,j)=>{if(w[0]!=='BOSS'&&w.filter(x=>x==='bee').length<3)for(let q=0;q<k;q++)w.push(kd(j));return w}),
      herd=n=>[].concat(...Array(Math.min(10,n)).fill(0).map((_,j)=>[kd(j%2+1)]),['HERD']);
    const A1=mkWaves0(e),hd=herd(q0?5:7+b);
    /* 한 곳에서: 무리 2 → 꼬마 떼 → 무리 2 → 화난 몬스터 → 더 큰 꼬마 떼. 상자는 무리 2 → 꼬마 떼. 보스는 무리 → 꼬마 떼 → 보스 (하루 약 3분) */
    if(e.ty==='boss')return [...kids([A1[0]]),hd,A1[1]];if(e.ty==='chest')return [...kids(A1),herd(q0?5:6+b)];const sn=KK.filter(k=>KIND[k].from<=o.ch&&k!=='bee'),big=q0?'slime':sn[(o.ch+e.i)%sn.length];
    return [...kids(A1),herd(q0?5:6+b),...kids(mkWaves0({ty:e.ty,i:e.i+(q0?0:7)})),...kids([['*'+big].concat(b?['*'+sn[(o.ch+e.i+2)%sn.length]]:[])]),hd]}
  function mkWaves0(e){const seen=KK.filter(k=>KIND[k].from<=o.ch),nw=KK.filter(k=>KIND[k].from===o.ch&&o.ch>1),q=Math.floor(e.i/6),sd=o.ch*7+e.i*5+(o.lap||0)*3,pick=j=>seen[(sd+j*3+(j>>1))%seen.length],b=Math.floor((o.ch-1)/3);
    const w1=o.ch===1&&q===0?['slime','slime']:[pick(0),pick(1)];if(e.ty==='boss')return [w1.concat([pick(2)]),['BOSS']];
    if(o.ch===1&&e.i===1)return [['slime','slime'],['slime','bat']];
    if(e.i%6===1){const n1=nw[q%Math.max(1,nw.length)];if(n1&&q<4)return [[n1],[n1,pick(1),pick(2)]];return [w1,[pick(2),pick(3)].concat(b>1?[pick(4)]:[])]}
    const kind=(q+o.ch)%3;if(kind===0)return [['bee','bee','bee','bee'].concat(b?['bee','bee']:[]),[pick(1),pick(2)].concat(b>1?['bee','bee']:[])];
    if(kind===1)return [[pick(1),pick(2)],['*'+pick(3)].concat(b?[pick(4)]:[])];return [[pick(1),pick(2)],[pick(3),pick(4),pick(5)].concat(b>1?[pick(0)]:[])]}
  /* 꼬마 떼를 물리치거나 싸움터를 비우면 하트가 차요 */const mend=()=>{const h=Math.min(F.mend,me.mx-me.hp);if(h>0){me.hp+=h;hearts();num(me.x,me.y-44,'❤️ +'+h,'#7CE38B',1)}};
  function nextWave(){const w=waves[wave++];if(!w)return clearArena();const herd=w[w.length-1]==='HERD';if(rest){rest=0;mend()}{const el=$('.f2w');el.hidden=w[0]==='BOSS';el.textContent=`무리 ${wave}/${waves.length}`}if(herd||wave===5)rest=1;if(herd){w.pop();say('꼬마 몬스터 떼가 몰려온다! 한곳에 모아서 궁극기!',2600,pnm());addU(coach?100:25);shake(.4)}w.forEach((k,j)=>{const an=-Math.PI/2+(j-(w.length-1)/2)*Math.min(1.05,5/w.length)+rnd(-.15,.15);if(k==='BOSS')spawn('',arena.cx,arena.cy-36,1);else{const st=k[0]==='*',sm=k[0]==='.',K=st||sm?k.slice(1):k;spawn(K,arena.cx+Math.cos(an)*70,arena.cy+Math.sin(an)*44,0,st?{el:1,hp:1.6}:sm?{hp:.32,sc:.68,kid:1,no:1}:null);if(sm)mobs[mobs.length-1].r=7;const sn=F.adv(S).met=F.adv(S).met||{};if(!sn[K]){sn[K]=1;if(!tipd){tipd=1;say(KIND[K].n+(KIND[K].spr?'! ':(KIND[K].n.charCodeAt(KIND[K].n.length-1)-44032)%28?'은 ':'는 ')+KIND[K].tip,3400)}}}});tipd=0;
    if(w[0]==='BOSS'){const bb=$('.f2boss');bb.hidden=false;bb.querySelector('b').textContent='👑 '+C.n;shake(.6);snd('alarm');buz([60,40,60]);say(`${C.n} 등장! 빨간 바닥이 보이면 💨 굴러!`,3200);try{SKSound.level(1)}catch(e){}}else snd('warn')}
  function clearArena(){const e=arena;arena=null;mode='busy';rest=0;$('.f2w').hidden=true;shots=[];$('.f2boss').hidden=true;slow=0;snd('kill');ring(me.x,me.y-8,90,au,.6,6);for(let i=0;i<26;i++)fx.push({k:'c',x:me.x,y:me.y-20,vx:rnd(-80,80),vy:rnd(-120,-30),t:0,l:rnd(.8,1.3),col:['#FFD84A','#FF8FB0','#8FE3DB','#fff'][i%4]});
    mend();if(e.ty==='chest'){setTimeout(()=>{if(!run)return;e.st='open';e.t=0;snd('magic');shake(.2);spark(e.x,e.y-12,-1.57,26,'#FFD84A',1.2);ring(e.x,e.y-8,46,'#FFE27A',.5);setTimeout(()=>finish(e),650)},450);return}setTimeout(()=>finish(e),650)}
  async function finish(e){if(!run)return;const xp=kills.xp;kills.xp=0;const r=await o.onNode({ty:e.ty,i:e.i,best,xp});if(!run)return;if(r){got+=r;snd('item');num(me.x,me.y-40,'🍪 +'+r,'#FFE27A',1.25)}
    e.st='done';box.querySelectorAll('.f2d i')[e.k].classList.add('ok');cur++;mode='walk';hold=false;
    if(cur>=n)setTimeout(()=>end(false),e.ty==='story'?200:900);else say(['좋아! 노란 화살표를 따라가자.','멋져! 이 기세로 가자!','잘했어! 조금만 더!'][cur%3],1800)}
  function meet(e){route=null;if(e.ar){const ad2=F.adv(S);if(!coach&&!ad2.skt){ad2.skt=1;setTimeout(()=>{if(run&&mode==='fight')say(`스킬도 써 보자! ${SK2[0].n}, 톡 누르면 몬스터 쪽으로 나가. 꾹 누르면 자리를 고를 수 있어.`,4500)},4500)}mode='fight';arena=e;wave=0;waves=mkWaves(e);snd('roll');shake(.25);nextWave();if(e.ty==='chest')say('몬스터가 상자를 지키고 있어! 물리치면 상자가 열려.',2800,pnm());return}
    mode='busy';if(e.ty==='item'){e.st='gone';snd('item');spark(e.x,e.y-8,-1.57,14,'#FFE27A');finish(e)}
    else{e.st='glow';snd('magic');ring(e.x,e.y-12,60,'#FFE9A6',.7);setTimeout(()=>finish(e),600)}}
  function damage(m,dm,an,o2){o2=o2||{};if(m.hp<=0||m.st==='spawn')return;if(m.frz>0&&!o2.pet)dm=Math.round(dm*1.4);if(m.shd&&!o2.pet){if(o2.big||o2.cr&&o2.kb>200){m.shd=0;num(m.x,m.y-34,'방패 깨짐!','#9CC4F2',1.2);snd('ice');spark(m.x,m.y-10,an,16,'#9CC4F2',1.3);o2.stun=1.2;shake(.3)}else{dm=Math.max(1,Math.round(dm*.15));spark(m.x,m.y-10,an+Math.PI,6,'#9CC4F2')}}if(m.gone)return;m.hp=Math.max(0,m.hp-dm);m.fl=.12;m.sq=1;m.kid&&(o2.kb=(o2.kb||60)*1.2);const kb=(m.boss?.18:1)*(o2.kb||60);if(m.st==='act'&&m.pt==='roll'&&!m.boss){m.st='rest';m.t=0;m.cd=.6;m.rot=0;m.bn=0}m.kx=Math.cos(an)*kb;m.ky=Math.sin(an)*kb*.8;
    if(!m.boss&&o2.stun&&(m.st==='move'||m.st==='wind'||m.st==='rest')){m.st='rest';m.t=0;m.cd=o2.stun}
    num(m.x,m.y-m.P.h*m.sc-2,(o2.cr?'':'')+dm.toLocaleString(),o2.cr?'#FFD84A':o2.pet?'#9FE3FF':'#fff',o2.cr?1.5:o2.big?1.35:o2.pet?.8:1);
    if(m.boss)bossBar(m);
    if(m.hp<=0){kills.n++;{const Q=N.H.xp;kills.xp+=m.boss?Q.boss:(m.el?Q.elite:m.kid||m.kind==='bee'?Q.small:Q.mob)*F.killXp}m.st='die';m.t=0;snd(m.boss?'boom':'pop');dust(m.x,m.y-6,m.boss?30:12,'#CDB9FF');spark(m.x,m.y-10,an,m.boss?40:14,'#CDB9FF',1.3);ring(m.x,m.y-8,m.boss?110:34,'#CDB9FF',m.boss?.8:.35);
      if(m.boss){freeze=.2;slow=.9;shake(1);flash=RM?0:.35;mobs.forEach(q=>{if(q!==m&&q.hp>0){q.hp=0;q.st='die';q.t=0}});shots=[]}
      if(m.kind==='twin'&&!m.kid)[-1,1].forEach(q=>{spawn('twin',m.x+q*14,m.y,0,{hp:.4,sc:.68,kid:1,no:1});mobs[mobs.length-1].r=7});if(m.kind!=='bee'&&!(m.kind==='twin'&&!m.kid))ghosts.push({k:'pal',x:m.x,y:m.y,t:0,d:m.x<FW/2?-1:1})}}
  const BA=HB.a,BU=HB.u,far=!!BA.far;
  /* 평타: 직업마다 BA(hero.js)를 읽어요. 가까운 직업은 바로 때리고, 먼 직업은 ps(날아가는 것)로 */
  function swing(){if(mode==='busy'||U||me.roll>0||me.cd>0||me.stun>0)return;me.step=me.stepT>0?(me.step+1)%3:0;const big=me.step===2,rg=far?BA.R*BA.ar:60;me.cd=BA.cd*(big?1.65:1)/HC.spd;me.stepT=me.cd+.5;me.atk=.2;me.big=big;
    const t=near(me.x,me.y,rg);if(t){me.ang=Math.atan2(t.y-6-(me.y-6),t.x-me.x);const d=Math.hypot(t.x-me.x,t.y-me.y)-t.r;if(!far&&d>12){me.kx=Math.cos(me.ang)*Math.min(260,d*9);me.ky=Math.sin(me.ang)*Math.min(260,d*9)}}
    else if(!far){me.kx=Math.cos(me.ang)*60;me.ky=Math.sin(me.ang)*60}me.dir=dirOf(me.ang);snd('c_'+JB);
    if(!far){slashes.push({an:me.ang,t:0,l:big?.24:.17,s:me.step,r:(BA.R+(big?8:0))*BA.ar*.95})}me.hitAt=.06}
  /* 때리기 한 번: L=[[몬스터, 배수]] */
  function land(L,q){q=q||{};let k=0,cr1=false;const big=!!q.big;L.forEach(([m,mu])=>{if(m.hp<=0)return;k++;const cr=Math.random()<.14+(o.crit||0)+HC.crit;cr1=cr1||cr;
      const dm=Math.round(o.pow*(q.pw||HC.basic*BA.up)*mu*(cr?2:1)*(1+Math.min(50,combo)*.01)*rnd(.93,1.07));combo++;comboT=2.2;best=Math.max(best,combo);
      const ox=q.x==null?me.x:q.x,oy=q.y==null?me.y:q.y,an=q.an!=null?q.an:Math.atan2(m.y-oy,m.x-ox);damage(m,dm,an+(q.pull?Math.PI:0),{cr,big,kb:q.kb!=null?q.kb:big?190:80,stun:q.stun!=null?q.stun:big?.55:.2});
      spark(m.x-Math.cos(an)*4,m.y-10,an,cr?14:big?11:7,cr?'#FFD84A':q.col||'#fff');fx.push(big&&fxOK(JB)?{k:'h',x:m.x-Math.cos(an)*3,y:m.y-11,t:0,l:.3,r:(m.boss?66:q.lite?34:48)}:{k:'x',x:m.x-Math.cos(an)*5,y:m.y-11,t:0,l:.13,r:big||cr?17:11,an:rnd(0,3)})});
    if(k){const lite=q.lite;snd(q.snd||(cr1?'crit':big?'hit3':me.step?'hit2':'hit1'));freeze=Math.max(freeze,lite?.02:cr1?.1:big?.085:.045);shake((cr1?.4:big?.34:.14)*(lite?.5:1));punch=Math.max(punch,lite?.01:cr1||big?.05:.018);buz(cr1||big?28:10);addU((Math.min(9,k*3.2)+(big?1.5:0))*(q.g||1));cpaint()}return k}
  function doHit(){const big=me.big,mu=BA.dm*(big?BA.big:1);
    if(JB==='arc'){const n=big?5:3;for(let j=0;j<n;j++){const an=me.ang+(j-(n-1)/2)*.17,v=250;ps.push({k:'arrow',x:me.x+Math.cos(an)*8,y:me.y-9+Math.sin(an)*6,an,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t:0,l:BA.R*BA.ar/v,r:5,mu,big,hit:[],g:.55})}return}
    if(JB==='mag'){const v=190;ps.push({k:'fire',x:me.x+Math.cos(me.ang)*8,y:me.y-9+Math.sin(me.ang)*6,an:me.ang,vx:Math.cos(me.ang)*v,vy:Math.sin(me.ang)*v,t:0,l:BA.R/v,r:6,mu,big,spl:BA.spl*BA.ar*(big?1.3:1),hit:[],g:1});return}
    const R=(BA.R+(big?8:0))*BA.ar,L=[];live().forEach(m=>{const dx=m.x-me.x,dy=m.y-me.y,d=Math.hypot(dx,dy)-m.r;let da=Math.abs(((Math.atan2(dy,dx)-me.ang+Math.PI*3)%TAU)-Math.PI);if(d>R||(da>1.75&&d>4))return;L.push([m,mu])});land(L,{big});
    if(JB==='pal'&&big){const v=200;ps.push({k:'wave',x:me.x,y:me.y-8,an:me.ang,vx:Math.cos(me.ang)*v,vy:Math.sin(me.ang)*v,t:0,l:.55,r:13*BA.ar,mu:BA.dm*.9,pierce:1,hit:[],g:.6})}}
  /* --- 스킬 1·2 --- */
  /* 지금 쓰면 맞을 자리와 몬스터. dv=손가락으로 끈 방향(길이 0~1), 없으면 가장 많이 맞는 쪽 */
  function sArea(K,dv){const L=live(),dv1=dv?Math.atan2(dv[1],dv[0]):null;
    if(K.sh==='pull'){const R2=K.R*K.ar,at=(x,y)=>L.filter(m=>Math.hypot(m.x-x,m.y-y)-m.r*.7<R2);if(!K.rg)return {x:me.x,y:me.y,R:R2,ms:at(me.x,me.y),an:me.ang};if(dv){const p={x:me.x+dv[0]*K.rg,y:me.y+dv[1]*K.rg};inArena(p);return {x:p.x,y:p.y,R:R2,ms:at(p.x,p.y),an:dv1}}
      let best=null;const tryAt=(x,y)=>{const d=Math.hypot(x-me.x,y-me.y);if(d>K.rg){x=me.x+(x-me.x)*K.rg/d;y=me.y+(y-me.y)*K.rg/d}const ms=at(x,y),sc=ms.length*100-d*.1;if(ms.length&&(!best||sc>best.sc))best={x,y,R:R2,ms,sc}};L.forEach(t=>tryAt(t.x,t.y));if(best&&best.ms.length>1)tryAt(best.ms.reduce((q,m)=>q+m.x,0)/best.ms.length,best.ms.reduce((q,m)=>q+m.y,0)/best.ms.length);if(!best)best={x:me.x+Math.cos(me.ang)*K.rg*.6,y:me.y+Math.sin(me.ang)*K.rg*.6,R:R2,ms:[]};best.an=Math.atan2(best.y-me.y,best.x-me.x);return best}
    const Ln=K.L*(K.sh==='wind'?K.ar:1),w=(K.w||0)*K.ar,ms=q=>L.filter(m=>{const dx=m.x-me.x,dy=m.y-me.y;if(K.sh==='beam'){const al=dx*Math.cos(q)+dy*Math.sin(q);return al>-4&&al<Ln+m.r&&Math.abs(-dx*Math.sin(q)+dy*Math.cos(q))<w+m.r*.8}const d=Math.hypot(dx,dy);return d-m.r<Ln&&(d<m.r+6||Math.abs(((Math.atan2(dy,dx)-q+Math.PI*3)%TAU)-Math.PI)<K.an+m.r/Math.max(12,d))});
    if(dv)return {x:me.x,y:me.y,an:dv1,L:Ln,w,ms:ms(dv1)};let best=null;L.forEach(t=>{const q=Math.atan2(t.y-me.y,t.x-me.x),h=ms(q),sc=h.length*100-Math.hypot(t.x-me.x,t.y-me.y)*.1;if(h.length&&(!best||sc>best.sc))best={x:me.x,y:me.y,an:q,L:Ln,w,ms:h,sc}});return best||{x:me.x,y:me.y,an:me.ang,L:Ln,w,ms:[]}}
  const SG=n=>1+Math.min(N.H.sGatherMax,Math.max(0,n-1)*N.H.sGather);
  function cast(i,dv){const K=SK2[i];if(!K||U||me.ko||me.roll>0||mode==='busy')return;if(scd[i]>0){snd('click');return}if(mode!=='fight'){say('몬스터를 만나면 쓸 수 있어!',1600,pnm());return}
    const Q=sArea(K,dv);if(!Q.ms.length&&!dv){snd('click');say('조금 더 가까이 가서 쓰자!',1300,pnm());return}
    if(K.sh==='pull')cPull=time+.42;scd[i]=K.cd;me.ang=Q.an;me.dir=dirOf(me.ang);me.atk=.2;me.cd=Math.max(me.cd,.28);me.hitAt=null;
    const z=Object.assign({K,sh:K.sh,t:0,k:0,pw:HC.skill*K.up,l:K.sh==='pull'?.42+K.hold:K.sh==='beam'?.62:.42},Q);if(K.sh==='beam')me.lock=.2;casts.push(z);snd(K.sh==='pull'?'suck':K.sh==='beam'?'charge':'gust');buz(12)}
  const hitQ=(z,L,mu,q)=>land(L.map(m=>[m,mu*SG(z.n||1)]),Object.assign({pw:z.pw,big:1,col:SC2[1]},q));
  const more=z=>{if(z.n>1)num(z.sh==='pull'?z.x:me.x,(z.sh==='pull'?z.y:me.y)-48,`${z.n}마리! +${Math.round((SG(z.n)-1)*100)}%`,SC2[1],1)};
  function skStep(dt){casts=casts.filter(z=>{const p=z.t,K=z.K;z.t+=dt;const q=z.t,cr=v=>p<v&&q>=v;
      if(z.sh==='pull'){if(q<.42+K.hold&&arena)live().forEach(m=>{if(m.boss)return;const d=Math.hypot(m.x-z.x,m.y-z.y);if(d>z.R+(q<.42?8:0)||d<7)return;const v=Math.min(d-6,dt*(q<.42?Math.max(110,d*5):60));m.x-=(m.x-z.x)/d*v;m.y-=(m.y-z.y)/d*v;m.kx=m.ky=0;if(q<.42&&m.st==='act'&&m.pt!=='spiral'){m.st='rest';m.t=0;m.cd=.3;m.z=0;m.rot=0}});
        if(q<.4&&Math.random()<dt*40){const a1=rnd(0,TAU);fx.push({k:'s',x:z.x+Math.cos(a1)*z.R,y:z.y+Math.sin(a1)*z.R*.8,vx:-Math.cos(a1)*z.R*4,vy:-Math.sin(a1)*z.R*3.2,t:0,l:.24,col:SC2[1]})}
        if(cr(.42)){const L=live().filter(m=>Math.hypot(m.x-z.x,m.y-z.y)-m.r<(m.boss?z.R:Math.max(24,z.R*.6)));z.n=L.length;snd('thud');shake(.5);dust(z.x,z.y,16);ring(z.x,z.y,z.R,SC2[0],.45,8);if(L.length){hitQ(z,L,K.dm,{x:z.x,y:z.y,kb:0,stun:K.hold,snd:'hit3'});more(z);freeze=Math.max(freeze,.09)}}}
      else if(z.sh==='beam'){if(p<.2)me.atk=.2;[.2,.27,.34].forEach((v,j)=>{if(!cr(v))return;const L=j?live().filter(m=>{const dx=m.x-z.x,dy=m.y-z.y,al=dx*Math.cos(z.an)+dy*Math.sin(z.an);return al>-6&&al<z.L+m.r&&Math.abs(-dx*Math.sin(z.an)+dy*Math.cos(z.an))<z.w+m.r*.8+3}):null;
          if(!j){z.x=me.x;z.y=me.y;snd('beam');shake(.6);punch=Math.max(punch,.06);buz([20,20,30]);me.kx=-Math.cos(z.an)*70;me.ky=-Math.sin(z.an)*70}const T2_=L||live().filter(m=>{const dx=m.x-z.x,dy=m.y-z.y,al=dx*Math.cos(z.an)+dy*Math.sin(z.an);return al>-6&&al<z.L+m.r&&Math.abs(-dx*Math.sin(z.an)+dy*Math.cos(z.an))<z.w+m.r*.8});
          if(!j){z.n=T2_.length;more(z)}if(T2_.length)hitQ(z,T2_,K.dm/3,{an:z.an,kb:j===2?150:20,stun:.4,lite:j<2,g:.5,snd:'pang'});
          if(j===2&&K.hop){const used=T2_.slice();T2_.slice(0,5).forEach(m=>{let b=null,bd=62;live().forEach(e=>{if(used.indexOf(e)>=0)return;const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<bd){bd=d;b=e}});if(b){used.push(b);bolts.push({x:m.x,y:m.y-9,x2:b.x,y2:b.y-9,t:0});hitQ(z,[b],K.hop,{x:m.x,y:m.y,kb:40,lite:1,g:.3})}})}})}
      else if(cr(.09)){const c0=z.ms.filter(m=>m.hp>0),L=live().filter(m=>c0.indexOf(m)>=0||(()=>{const dx=m.x-z.x,dy=m.y-z.y;return Math.hypot(dx,dy)-m.r<z.L&&Math.abs(((Math.atan2(dy,dx)-z.an+Math.PI*3)%TAU)-Math.PI)<K.an})());z.n=L.length;snd('pang');shake(.28);
          shots=shots.filter(b=>{const dx=b.x-z.x,dy=b.y-z.y+8;if(Math.hypot(dx,dy)<z.L+8&&Math.abs(((Math.atan2(dy,dx)-z.an+Math.PI*3)%TAU)-Math.PI)<K.an+.2){dust(b.x,b.y,2,SC2[1]);return false}return true});
          for(let j=0;j<18;j++){const a1=z.an+rnd(-K.an,K.an),v=rnd(120,300);fx.push({k:JB==='arc'||JB==='mag'?'lf':'s',x:z.x+Math.cos(a1)*10,y:z.y-6+Math.sin(a1)*10,vx:Math.cos(a1)*v,vy:Math.sin(a1)*v,t:0,l:rnd(.3,.6),col:SC2[j%2],an:a1})}
          if(L.length){hitQ(z,L,K.dm,{x:z.x-Math.cos(z.an)*20,y:z.y-Math.sin(z.an)*20,kb:360,stun:.7,snd:'hit3'});more(z);if(K.frz)L.forEach(m=>{if(!m.boss&&m.hp>0)m.frz=K.frz});if(K.guard&&me.gcd<=0&&me.guard<1){me.guard=1;me.gcd=9;num(me.x,me.y-44,'🛡️ 방패!','#9CC4F2',1.1)}}
          if(K.back){me.kx=-Math.cos(z.an)*330;me.ky=-Math.sin(z.an)*330;me.inv=Math.max(me.inv,.25)}}
      return z.t<z.l})}
  function potion(){if(U||me.ko||me.hp<=0)return;if(!bag){snd('click');say('포션이 없어. 출발 준비 화면에서 🍪로 살 수 있어!',1900,pnm());return}if(pcd>0)return;if(me.hp>=me.mx){snd('click');say('하트가 가득해! 포션은 아껴 두자.',1500,pnm());return}
    bag--;pcd=PT.cd;const h=Math.min(PT.heal,me.mx-me.hp);me.hp+=h;hearts();if(o.onPot)o.onPot(bag);snd('gulp');buz(20);num(me.x,me.y-44,'❤️ +'+h,'#7CE38B',1.3);ring(me.x,me.y-8,42,'#7CE38B',.6,6);for(let j=0;j<14;j++)fx.push({k:'s',x:me.x+rnd(-12,12),y:me.y+rnd(-6,2),vx:0,vy:rnd(-90,-40),t:0,l:rnd(.4,.7),col:'#A8F5B0'});pbt()}
  const sbs=[...box.querySelectorAll('.f2btn .s')],pbn=$('.f2btn .p');function pbt(){pbn.querySelector('em').textContent=bag;pbn.classList.toggle('none',!bag)}pbt();
  function cdPaint(){const f=(b,v,m)=>{const k=Math.ceil(v*10);if(b._k===k)return;b._k=k;b.querySelector('.cd').style.background=v>0?`conic-gradient(rgba(20,10,35,.72) ${(v/m*100).toFixed(1)}%,transparent 0)`:'none';if(b!==pbn){const e=b.querySelector('em'),n=Math.ceil(v);e.hidden=!(v>0);e.textContent=n+'초';if(!(v>0)&&b._on){b.classList.remove('rdy');void b.offsetWidth;b.classList.add('rdy')}b._on=v>0}};sbs.forEach((b,i)=>f(b,scd[i],SK2[i].cd));f(pbn,pcd,PT.cd)}
  /* 스킬·궁극기 그림 (GPT, img/fx/<직업>.png: 1줄 모으기, 2줄 광선, 3줄 바람, 4줄 맞는 순간 / ult1·ult2.png: 줄마다 궁극기. 128점 칸 4×4, 왼쪽부터 시작·커짐·가장 큼·사라짐)
   * 그림을 아직 못 읽었으면 아래 선으로 그린 효과가 대신 나와요 */
  function fxCell(k,row,col,x,y,w,h,ax,ay){const I=FXI[k];if(!I||!I.naturalWidth)return;const c2=I.naturalWidth/4;g.drawImage(I,col*c2,row*c2,c2,c2,x-w*(ax==null?.5:ax),y-h*(ay==null?.5:ay),w,h)}
  const turn=an=>{g.rotate(an);if(Math.cos(an)<0)g.scale(1,-1)};
  function skArt(z,X,Y,s,lay){const K=z.K,t=z.t;if(!fxOK(JB))return false;g.imageSmoothingEnabled=false;
    if(z.sh==='pull'){const T0=.42,e=(t-T0)/K.hold,up=JB==='pal',col=t<T0?(up||JB==='arc'?0:t<T0*.45?0:1):up||JB==='arc'?(e<.12?1:e<.78?2:3):e<.72?2:3,S2=z.R*2.15*s;
      if(!lay){g.globalAlpha=.24*(t<T0?1:clamp(1-e,0,1));g.fillStyle=JB==='mag'?'#1B0B3A':SC2[0];g.beginPath();g.ellipse(X(z.x),Y(z.y),z.R*s,z.R*.8*s,0,0,TAU);g.fill()}
      g.globalAlpha=col===3?clamp((1-e)*4,0,1):1;
      if(up){const h=t<T0?(1-Math.pow(t/T0,2))*150:0;if(lay===(t<T0?1:0))fxCell(JB,0,col,X(z.x),Y(z.y-h),S2*.95,S2*.95,.5,.62)}
      else if(JB==='arc'){if(t<T0){if(lay){const h=(1-t/T0)*170;g.translate(X(z.x+h*.12),Y(z.y-h));g.rotate(1.7);fxCell(JB,1,0,0,0,52*s,52*s,.95)}}else if(!lay)fxCell(JB,0,col,X(z.x),Y(z.y),S2,S2,.5,.55)}
      else if(!lay){const grow=t<T0?.55+.45*t/T0:1;g.translate(X(z.x),Y(z.y-2));g.scale(1,.85);g.rotate(Math.floor(t*(JB==='war'?22:14))*.39);fxCell(JB,0,col,0,0,S2*grow,S2*grow)}
      return true}
    if(!lay)return true;
    if(z.sh==='beam'){const go=t>=.2,q=go?(t-.2)/(z.l-.2):0,col=!go?0:q<.15?1:q<.62?2:3,gr=go?Math.min(1,(t-.2)/.07):1,H2=z.w*{war:8.2,pal:8.6,arc:9,mag:8.4}[JB]*s,LL=z.L*s;
      if(!go)glow(X(me.x+Math.cos(z.an)*10),Y(me.y-10+Math.sin(z.an)*8),(6+100*t)*s,'255,250,220',.9);
      g.globalAlpha=!go?.25+t*2.2:col===3?clamp((1-q)*3.4,0,1):1;g.translate(X(go?z.x:me.x),Y((go?z.y:me.y)-8));turn(z.an);g.translate(8*s,0);
      const I=FXI[JB],c2=I.naturalWidth/4,cut=(a,b,x,w)=>g.drawImage(I,(col+a)*c2,c2,(b-a)*c2,c2,x,-H2/2,w,H2);
      if(JB==='war'||JB==='mag'){{const E2=LL*gr,u=H2/26;g.beginPath();g.moveTo(-2*s,0);for(let i=1;i<=6;i++){g.lineTo(H2*.09*i-u,-u*i*1.6);g.lineTo(H2*.09*i,-u*i*1.6)}g.lineTo(H2*.6,-H2/2);g.lineTo(E2,-H2/2);for(let i=0;i<8;i++)g.lineTo(E2-(i%2?u*4:0),-H2/2+(i+.5)*H2/8);g.lineTo(E2,H2/2);g.lineTo(H2*.6,H2/2);for(let i=6;i>=1;i--){g.lineTo(H2*.09*i,u*i*1.6);g.lineTo(H2*.09*i-u,u*i*1.6)}g.closePath();g.clip()}const n=Math.max(1,Math.round(LL/H2)),w=LL/n;for(let j=0;j<n;j++){g.save();if(j%2){g.translate((j+1)*w,0);g.scale(-1,1)}else g.translate(j*w,0);cut(0,1,0,w+1);g.restore()}
        if(go&&col<3){const r=H2*.42;fxCell(JB,3,col,LL*gr,0,r*1.5,r*1.5)}}
      else{const L3=Math.max(H2*.75,LL*gr),a=H2*.3,b=H2*.36;cut(.3,.64,a-1,L3-a-b+2);cut(0,.3,0,a);cut(.64,1,L3-b,b)}
      return true}
    const q=t/z.l,col=q<.16?0:q<.36?1:q<.78?2:3,S3=z.L*1.18*s;g.globalAlpha=col===3?clamp((1-q)*4.5,0,1):1;g.translate(X(z.x),Y(z.y-7));turn(z.an);g.translate(4*s,0);g.beginPath();g.arc(0,0,S3*.93,-1.45,1.45);g.lineTo(0,0);g.clip();fxCell(JB,2,col,0,0,S3,S3,.06);return true}
  function skDraw(X,Y,s,lay){const C1=SC2[0],C2_=SC2[1];casts.forEach(z=>{const K=z.K,t=z.t;g.save();if(skArt(z,X,Y,s,lay)){g.restore();return}
      if(z.sh==='pull'){const a0=t<.42?t/.42:1,out=t>.42?1-(t-.42)/K.hold:1;if(!lay){g.globalAlpha=.3*out;g.fillStyle=JB==='mag'?'#1B0B3A':C1;g.beginPath();g.ellipse(X(z.x),Y(z.y),z.R*s*(t<.42?1:.55),z.R*.8*s*(t<.42?1:.55),0,0,TAU);g.fill();for(let j=0;j<10;j++){const k=(t*2.2+j/10)%1,r=z.R*(1-k)*(t<.42?1:.55),a1=t*(JB==='war'?13:8)+j*1.9;g.strokeStyle=j%2?C2_:C1;g.globalAlpha=(.35+.5*k)*out;g.lineWidth=(1.4+2.2*k)*s;g.beginPath();g.ellipse(X(z.x),Y(z.y),r*s,r*.8*s,0,a1,a1+1.7);g.stroke()}}
        else if(JB==='pal'){const h=t<.42?(1-a0*a0)*150:0;g.globalAlpha=t<.42?1:Math.max(0,out*1.4-.4);g.font=`${44*s}px sans-serif`;g.textAlign='center';g.fillText('🔔',X(z.x),Y(z.y-h+4))}
        else if(JB==='mag'){const r=(6+10*a0)*s*out;glow(X(z.x),Y(z.y-10),r*2.6,'150,110,255',.8);g.globalAlpha=1;g.fillStyle='#120625';g.beginPath();g.arc(X(z.x),Y(z.y-10),r,0,TAU);g.fill();g.strokeStyle=C2_;g.lineWidth=1.4*s;g.stroke()}
        else if(JB==='arc'){if(t<.42){const h=(1-a0)*170;g.strokeStyle='#FFF6D6';g.lineWidth=3*s;g.beginPath();g.moveTo(X(z.x+h*.12),Y(z.y-h-26));g.lineTo(X(z.x),Y(z.y-h));g.stroke()}else{g.globalAlpha=out;g.strokeStyle='#3E9A55';g.lineWidth=2.6*s;for(let j=0;j<7;j++){const a1=j/7*TAU,r=z.R*.5;g.beginPath();g.moveTo(X(z.x+Math.cos(a1)*r),Y(z.y+Math.sin(a1)*r*.8));g.quadraticCurveTo(X(z.x+Math.cos(a1+.6)*r*.7),Y(z.y+Math.sin(a1+.6)*r*.5-16),X(z.x),Y(z.y-12));g.stroke()}}}
        else if(t<.5)crescent({an:t*20,t:t%.25,l:.25,s:2,r:z.R*.7,spin:1},X(me.x),Y(me.y-8),s)}
      else if(z.sh==='beam'&&lay){if(t<.2){const q=t/.2;glow(X(me.x+Math.cos(z.an)*10),Y(me.y-10+Math.sin(z.an)*8),(6+20*q)*s,'255,250,220',.95);g.globalAlpha=.35*q;g.translate(X(me.x),Y(me.y-8));g.rotate(z.an);g.fillStyle=C1;g.fillRect(0,-1.5*s,z.L*s,3*s)}
        else{const q=clamp((t-.2)/(z.l-.2),0,1),gr=Math.min(1,(t-.2)/.07),w=z.w*1.15*(1-q*q)*(1+.12*Math.sin(t*90))*s,LL=Math.max(z.L*gr*s,20*s+w);g.globalAlpha=1-q*q*q;g.translate(X(z.x),Y(z.y-8));g.rotate(z.an);[[C1,1],[C2_,.66],['#fff',.34]].forEach(([c2,u])=>{g.fillStyle=c2;g.beginPath();g.moveTo(4*s,-w*u*.55);g.lineTo(18*s,-w*u);g.lineTo(LL-w*u,-w*u);g.lineTo(LL+w*u*.9,0);g.lineTo(LL-w*u,w*u);g.lineTo(18*s,w*u);g.lineTo(4*s,w*u*.55);g.closePath();g.fill()});
          if(JB==='mag')for(let j=0;j<2;j++)zig(6*s,0,LL,rnd(-4,4)*s,s*.9,1-q)}}
      else if(z.sh==='wind'&&lay){const q=t/z.l;g.translate(X(z.x),Y(z.y-6));g.rotate(z.an);for(let j=0;j<4;j++){const k=clamp(q*1.7-j*.16,0,1);if(!k||k>=1)continue;const r=(12+(z.L-6)*(1-Math.pow(1-k,2)))*s,th=(K.guard?7:5)*(1-k*.7)*s;g.globalAlpha=(1-k)*.95;[[C1,1],['#fff',.45]].forEach(([c2,u])=>{g.strokeStyle=c2;g.lineCap='round';g.lineWidth=th*u;g.beginPath();g.arc(0,0,r,-K.an*(.55+.45*k),K.an*(.55+.45*k));g.stroke()})}}
      g.restore()});
    /* 겨누는 자리 */
    if(!lay&&hs&&hs.on&&mode==='fight'){const K=SK2[hs.i],Q=sArea(K,hs.dv);g.save();g.fillStyle='rgba(120,220,255,.2)';g.strokeStyle='#8FE3FF';g.lineWidth=2.2*s;g.beginPath();if(K.sh==='pull')g.ellipse(X(Q.x),Y(Q.y),Q.R*s,Q.R*s,0,0,TAU);else{g.translate(X(me.x),Y(me.y));g.rotate(Q.an);if(K.sh==='beam')g.rect(0,-Q.w*s,Q.L*s,Q.w*2*s);else{g.moveTo(0,0);g.arc(0,0,Q.L*s,-K.an,K.an);g.closePath()}}g.fill();g.stroke();g.restore();Q.ms.forEach(m=>{g.strokeStyle='#8FE3FF';g.lineWidth=1.6*s;g.beginPath();g.ellipse(X(m.x),Y(m.y),(m.r+3)*s,(m.r+3)*.5*s,0,0,TAU);g.stroke()})}}
  function pshot(dt){ps=ps.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;let gone=p.t>=p.l;const boom=()=>{const L=live().filter(m=>Math.hypot(m.x-p.x,m.y-8-p.y)<p.spl+m.r*.6).map(m=>[m,p.mu]);land(L,{big:p.big,x:p.x,y:p.y+8,col:'#FFB347',kb:p.big?120:50});ring(p.x,p.y+6,p.spl*1.15,'#FF8A3D',.3,6);dust(p.x,p.y+6,8,'#FFD0A0');spark(p.x,p.y,-1.57,10,'#FFB347')};
      if(!gone)for(const m of live()){if(p.hit.indexOf(m)>=0)continue;if(Math.hypot(m.x-p.x,(m.y-8-m.z*.5)-p.y)<p.r+m.r){if(p.spl){boom();return false}p.hit.push(m);land([[m,p.mu]],{big:p.big,an:p.an,kb:p.pierce?50:40,lite:p.hit.length>1||p.k==='arrow'&&!p.pierce,g:p.g,stun:.12,col:p.k==='wave'?'#FFE27A':'#fff'});if(!p.pierce)return false}}
      else if(p.spl)boom();return !gone});bolts=bolts.filter(b=>(b.t+=dt)<.2)}
  function cpaint(){const el=$('.f2combo');if(combo<3){el.hidden=true;return}el.hidden=false;el.querySelector('b').textContent=combo;el.classList.remove('p');void el.offsetWidth;el.classList.add('p');el.classList.toggle('hot',combo>=20)}
  function roll(){if(U||me.rcd>0||mode==='busy')return;let an=me.ang;if(jv)an=Math.atan2(jv[1],jv[0]);else{const k=kdir();if(k)an=Math.atan2(k[1],k[0]);else{const t=near(me.x,me.y,70);if(t)an=Math.atan2(me.y-t.y,me.x-t.x)}}me.roll=.3;me.rcd=.75;me.ra=an;me.atk=0;me.dir=dirOf(an);snd('dash');dust(me.x,me.y,5)}
  /* 몬스터 공격이 나에게 닿았는지 */
  function strike(x,y,n2){if(U||mode!=='fight')return;if(me.roll>0){if(!me.pd){me.pd=1;num(me.x,me.y-44,'회피!','#8FF0FF',1.3);snd('dodge');slow=.32;addU(15);ring(me.x,me.y-8,40,'#8FF0FF',.4)}return}
    if(me.inv>0)return;if(me.guard>0){me.guard--;me.inv=.8;num(me.x,me.y-44,'🛡️ 막았다!','#9CC4F2',1.3);snd('ice');ring(me.x,me.y-8,36,'#9CC4F2',.35,6);shake(.2);return}me.hp-=n2||1;me.inv=1.5;me.fl=.2;combo=0;cpaint();const an=Math.atan2(me.y-y,me.x-x);me.kx=Math.cos(an)*170;me.ky=Math.sin(an)*140;hearts();snd('hurt');shake(.55);freeze=.07;redT=.5;buz(60);num(me.x,me.y-42,'💔','#FF6B6B',1.2);addU(6);
    const L=HL[pk];if(me.hp>0&&L&&L.low&&me.hp<=L.low&&me.used<L.n){me.used++;me.hp=Math.min(me.mx,me.hp+2);hearts();snd('heal');say('괜찮아? 내가 하트를 채워 줄게!',2000,pnm())}
    if(me.hp<=0){if(pk==='ember'&&!me.em){me.em=1;me.hp=2;hearts();ring(me.x,me.y-8,80,'#FF8A3D',.6);say('불씨가 타올라! 다시 일어나자!',2200,pnm());return}
      mode='busy';me.ko=1;slow=1.1;say((F.adv(S).ko||0)>=1?'으윽… 집에서 더 강해져서 다시 오자!':'으윽… 여기까지! 남은 칸에서 다시 시작할 수 있어.',3000);setTimeout(()=>end(true),2000)}}
  /* 바닥 예고 모양 */
  const tele=()=>clamp(1-.035*(o.ch-1),.6,1);
  function shoot(m,an,v){shots.push({x:m.x,y:m.y-8,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t:0,l:3.2,r:5,b:m.boss})}
  function think(m,dt,busyN){m.t+=dt;m.ph+=dt;m.fl=Math.max(0,m.fl-dt);m.sq=Math.max(0,m.sq-dt*6);m.x+=m.kx*dt;m.y+=m.ky*dt;const fr=Math.exp(-9*dt);m.kx*=fr;m.ky*=fr;inArena(m);if(m.frz>0&&m.st!=='die'){m.frz-=dt;m.z=0;if(m.boss)m.frz-=dt;return 0}
    if(m.st==='spawn'){m.z=Math.max(0,1-m.t/.45)*40;if(m.t>.45){m.st='move';m.t=0;m.z=0;dust(m.x,m.y,6);if(m.boss){shake(.5);snd('boom')}}return 0}
    if(m.st==='die')return 0;const dx=me.x-m.x,dy=me.y-m.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;m.face=dx<0?-1:1;
    const rage=m.boss&&m.hp<m.hp0*.4,sp=(m.boss?26:(m.D.sp||24))*(1+o.ch*.025)*(m.el?1.25:1)*(rage?1.3:1),wt=tele()*(rage?.78:1);
    if(rage&&!m.rg){m.rg=1;snd('alarm');shake(.5);say(josa(C.n,'이','가')+' 화났어! 더 빨라져!',2200);ring(m.x,m.y-10,90,'#FF5A5A',.6);try{SKSound.level(2)}catch(e){}}
    if(m.boss&&m.sum<(m.hp<m.hp0*.35?2:m.hp<m.hp0*.7?1:0)){m.sum++;[0,1].forEach(j=>spawn(KK.filter(k=>KIND[k].from<=o.ch)[(o.ch*3+j*2+m.sum)%KK.filter(k=>KIND[k].from<=o.ch).length],arena.cx+(j?64:-64),arena.cy-10))}
    if(m.st==='rest'){if(m.t>m.cd){m.st='move';m.t=0;m.cd=rnd(.5,1.3)*(m.boss?.8:1.25)}return 0}
    if(m.st==='move'){let vx=ux,vy=uy;if(m.fly)m.z=m.fly+Math.sin(m.ph*6)*2;if(m.kind==='bat'||m.kind==='bee'||m.kind==='fairy'){const Q=m.kind==='fairy'?90:m.kind==='bee'?44:54,w=d>Q+8?1:d<Q-8?-1:0,s=m.ph%6<3?1:-1;vx=ux*w-uy*.8*s;vy=uy*w+ux*.8*s}
      if((m.kind==='mush'||m.kind==='mage')&&d<50){vx=-ux;vy=-uy}if(m.kind==='slime'||m.kind==='twin'||m.kind==='frog'){const q=m.ph%.9;m.z=Math.max(0,Math.sin(q/.9*Math.PI))*7;if(q<.15)vx=vy=0}
      const stop=m.boss?30:m.kind==='imp'||m.kind==='knight'?20:16;if(d>stop||m.fly||m.kind==='mush'||m.kind==='mage'){m.x+=vx*sp*dt;m.y+=vy*sp*dt}
      /* 서로 안 겹치게 */mobs.forEach(q=>{if(q!==m&&q.hp>0){const ex=m.x-q.x,ey=m.y-q.y,ed=Math.hypot(ex,ey)||1,mn=m.r+q.r;if(ed<mn){m.x+=ex/ed*(mn-ed)*.3;m.y+=ey/ed*(mn-ed)*.3}}});inArena(m);
      const rng=m.boss?200:m.D.rng;
      if(m.t>m.cd&&d<rng&&(m.boss||busyN<(coach?1:o.ch>=7?3:2))&&mode==='fight'){m.st='wind';m.t=0;m.wt=wt*(m.boss?.95:m.D.w);m.tx=me.x;m.ty=me.y;m.an=Math.atan2(uy,ux);
        if(m.boss){const L=C.pt;m.pt=L[(m.pi=m.pi==null?0:m.pi+1)%L.length];if(m.pt==='slam')m.wt*=1.05}
        else m.pt=m.D.pt;setup(m);return 1}return 0}
    if(m.st==='wind'){if(m.t<m.wt*.45&&!/claw|rain|cross|boom|heal/.test(m.pt)){m.tx=me.x;m.ty=me.y;m.an=Math.atan2(uy,ux)}
      if(m.t>=m.wt){m.st='act';m.t=0;m.sx=m.x;m.sy=m.y;m.hitd=0;if(m.pt==='spore'){const k=o.ch>=5?5:3;for(let j=0;j<k;j++)shoot(m,m.an+(j-(k-1)/2)*.34,64);snd('pop');m.st='rest';m.t=0;m.cd=1}
        else if(m.pt==='ring'){const k=rage?14:10;for(let j=0;j<k;j++)shoot(m,j/k*TAU+m.ph,58);snd('magic');ring(m.x,m.y-10,50,'#C9A8FF',.4);m.st='rest';m.t=0;m.cd=.9}
        else if(m.pt==='spiral'){m.spn=rage?26:18;m.spt=0}
        else if(m.pt==='rain'){m.zs.forEach(z=>{fx.push({k:'p',x:z[0],y:z[1],t:0,l:.35,col:'#B78CFF'});dust(z[0],z[1],5,'#D9C4FF');if(Math.hypot(me.x-z[0],(me.y-z[1])*1.3)<17)strike(z[0],z[1])});snd('boom');shake(.2);m.st='rest';m.t=0;m.cd=1}
        else if(m.pt==='cross'){m.zs.forEach(q=>{const dx1=me.x-m.x,dy1=me.y-m.y,al=dx1*Math.cos(q)+dy1*Math.sin(q),pe=Math.abs(-dx1*Math.sin(q)+dy1*Math.cos(q));if(pe<10&&Math.abs(al)<220)strike(m.x,m.y);beams.push({x:m.x,y:m.y,an:q,t:0})});snd('blast');shake(.4);m.st='rest';m.t=0;m.cd=1}
        else if(m.pt==='boom'){const R=40;ring(m.x,m.y,R+8,'#FF8A3D',.4,8);dust(m.x,m.y,22,'#FFD0A0');snd('boom');shake(.5);if(Math.hypot(me.x-m.x,(me.y-m.y)*1.2)<R)strike(m.x,m.y);const X0=m.x,Y0=m.y;live().forEach(q=>{if(q!==m&&Math.hypot(q.x-X0,q.y-Y0)<R+q.r)damage(q,Math.round(o.pow*3),Math.atan2(q.y-Y0,q.x-X0),{kb:200,stun:.8,pet:1})});m.hp=0;m.st='die';m.t=0}
        else if(m.pt==='heal'){live().forEach(q=>{if(q!==m){const h=Math.round(q.hp0*.18);if(q.hp<q.hp0){q.hp=Math.min(q.hp0,q.hp+h);num(q.x,q.y-32,'+'+h,'#7CE38B');if(q.boss)bossBar(q)}}});ring(m.x,m.y-8,90,'#7CE38B',.6);snd('heal');m.st='rest';m.t=0;m.cd=2.6}
        else if(m.pt==='warp'){dust(m.x,m.y,8,'#D9D2FF');m.x=m.tx=me.x-Math.cos(me.ang)*24;m.y=me.y-Math.sin(me.ang)*18+2;inArena(m);m.gone=0;m.pt='claw';m.st='wind';m.t=0;m.wt=.55*tele();dust(m.x,m.y,8,'#D9D2FF');snd('magic')}
        else if(m.pt==='tongue'){m.hitd=0;const q=Math.cos(m.an)*dx+Math.sin(m.an)*dy,pe=Math.abs(-dx*Math.sin(m.an)+dy*Math.cos(m.an));if(q>0&&q<106&&pe<9)strike(m.x,m.y);beams.push({x:m.x,y:m.y-6,an:m.an,t:0,L:104,col:'#F06A8A',m});snd('swing');m.st='rest';m.t=0;m.cd=.9}
        else if(m.pt==='claw'){if(Math.hypot(me.x-m.x,me.y-m.y)<27+4)strike(m.x,m.y);snd('swing');spark(m.x+ux*12,m.y-8,m.an,10,'#D9B8FF');m.sq=1;m.st='rest';m.t=0;m.cd=.7}else snd('dash')}return 1}
    if(m.st==='act'){if(m.pt==='leap'||m.pt==='slam'){const D=m.pt==='slam'?.42:.32,q=Math.min(1,m.t/D);m.x=m.sx+(m.tx-m.sx)*q;m.y=m.sy+(m.ty-m.sy)*q;m.z=Math.sin(q*Math.PI)*(m.pt==='slam'?52:26);
        if(q>=1){m.z=0;const R=m.pt==='slam'?36:17;dust(m.x,m.y,m.pt==='slam'?22:8);if(m.pt==='slam'){snd('boom');shake(.6);ring(m.x,m.y,56,'#FFD9A0',.4,7)}else shake(.1);if(Math.hypot(me.x-m.x,me.y-m.y)<R+3)strike(m.x,m.y);m.sq=1.4;m.st='rest';m.t=0;m.cd=m.boss?1:.8}}
      else if(m.pt==='spiral'){m.spt-=dt;if(m.spt<=0){m.spt=.09;m.spn--;const q=m.spn*.42+m.ph*.2;shoot(m,q,60);shoot(m,q+Math.PI,60);if(m.spn%4===0)snd('pop')}if(m.spn<=0){m.st='rest';m.t=0;m.cd=1.1}}
      else if(m.pt==='roll'){const v=125;m.x+=Math.cos(m.an)*v*dt;m.y+=Math.sin(m.an)*v*dt;m.rot=(m.rot||0)+dt*16;const q=Math.hypot((m.x-arena.cx)/(arena.rx-10),(m.y-arena.cy)/(arena.ry-8));if(q>1){m.bn=(m.bn||0)+1;m.an=Math.atan2(me.y-m.y,me.x-m.x)+rnd(-.35,.35);inArena(m);shake(.12);snd('hit2');dust(m.x,m.y,6);m.hitd=0}if(Math.random()<.5)dust(m.x,m.y,1);if(!m.hitd&&Math.hypot(me.x-m.x,me.y-m.y)<m.r+6){m.hitd=1;strike(m.x,m.y)}if(m.bn>2||m.t>2.6){m.bn=0;m.rot=0;m.st='rest';m.t=0;m.cd=1.4}}
      else{const L=m.pt==='charge'?150:118,D=m.pt==='charge'?.45:.34;m.x+=Math.cos(m.an)*L/D*dt;m.y+=Math.sin(m.an)*L/D*dt;m.z=m.fly?4:0;inArena(m);if(Math.random()<.6)dust(m.x,m.y,1);if(!m.hitd&&Math.hypot(me.x-m.x,me.y-m.y)<m.r+7){m.hitd=1;strike(m.x,m.y)}if(m.t>=D){m.st='rest';m.t=0;m.cd=.9}}return 1}
    return 0}
  function setup(m){m.zs=null;if(m.pt==='rain'){const k=m.boss?7:3+Math.floor(o.ch/5);m.zs=[[me.x,me.y]];for(let j=1;j<k;j++){const q=rnd(0,TAU),v=Math.sqrt(Math.random());m.zs.push([arena.cx+Math.cos(q)*v*(arena.rx-18),arena.cy+Math.sin(q)*v*(arena.ry-14)])}}
    else if(m.pt==='cross'){const q=Math.random()<.5?0:Math.PI/4;m.zs=[m.an,m.an+Math.PI/2];if(m.rg)m.zs=[m.an,m.an+Math.PI/3,m.an+Math.PI*2/3]}
    else if(m.pt==='warp')m.gone=1;else if(m.pt==='boom')snd('warn')}
  const bossBar=m=>{const q=m.hp/m.hp0*100;$('.f2boss i').style.width=q+'%';$('.f2boss em').style.width=q+'%'};
  /* --- 궁극기 --- */
  /* 지금 궁극기를 쓰면 맞을 자리와 몬스터 (노란 동그라미로 미리 보여 줘요) */
  function uArea(){const L=live(),R=BU.R*BU.ar;if(BU.kind==='line'){let best=null;const ang=q=>L.filter(m=>{const dx=m.x-me.x,dy=m.y-me.y;return dx*Math.cos(q)+dy*Math.sin(q)>-4&&Math.abs(-dx*Math.sin(q)+dy*Math.cos(q))<R*.6+m.r});L.forEach(t=>{const q=Math.atan2(t.y-me.y,t.x-me.x),h=ang(q);if(!best||h.length>best.ms.length)best={x:me.x,y:me.y,R,an:q,ms:h}});return best||{x:me.x,y:me.y,R,an:me.ang,ms:[]}}
    const at=(x,y)=>L.filter(m=>Math.hypot(m.x-x,m.y-y)-m.r*.7<R);if(BU.kind==='pack'){let best=null;L.forEach(t=>{const h=at(t.x,t.y),sc=h.length*100-Math.hypot(t.x-me.x,t.y-me.y)*.1;if(!best||sc>best.sc)best={x:t.x,y:t.y,R,ms:h,sc}});if(best&&best.ms.length>1){const mx=best.ms.reduce((q,m)=>q+m.x,0)/best.ms.length,my=best.ms.reduce((q,m)=>q+m.y,0)/best.ms.length,h=at(mx,my);if(h.length>=best.ms.length)best={x:mx,y:my,R,ms:h}}return best||{x:me.x,y:me.y,R,ms:[]}}
    return {x:me.x,y:me.y,R,ms:at(me.x,me.y)}}
  /* 싸우는 법 알려 주기 (F.coach 장까지): 흩어져 있으면 [모으기], 모이면 [궁극기]나 광역 스킬 버튼에 차례로 불이 켜져요 */
  const pI=SK2.findIndex(k=>k.sh==='pull');
  function lit(k,tip){if(cLit===k)return;cLit=k;box.querySelectorAll('.f2btn .lit').forEach(b=>{b.classList.remove('lit');b.removeAttribute('data-tip')});$('.f2btn').classList.toggle('pullon',k==='s'+pI);if(!k)return;const b=k==='u'?ub:sbs[+k[1]];b.classList.add('lit');b.dataset.tip=tip}
  const cs=(k,t)=>{cSay[k]=cSay[k]||0;if(cSay[k]>=2||sayT&&time<sayT-.4)return;cSay[k]++;say(t,2800,pnm())};
  function coachStep(dt){if(!coach||(cT-=dt)>0)return;cT=.12;if(mode!=='fight'||U||casts.some(z=>z.sh==='pull'&&z.t<.42))return lit('');
    const L=live(),n=L.length;if(n<2&&!L.some(m=>m.boss))return lit('');const full=me.ult>=100,un=full?uArea().ms.length:0,need=Math.min(n,Math.max(3,Math.ceil(n*.7)));
    let a=-1,an=0;SK2.forEach((K,i)=>{if(i===pI||scd[i]>0)return;const q=sArea(K).ms.length;if(q>an){a=i;an=q}});
    const pl=pI>=0&&!(scd[pI]>0)?sArea(SK2[pI]).ms.length:0,just=time-cPull<2.2,tight=L.length>1&&(()=>{const x=L.reduce((q,m)=>q+m.x,0)/n,y=L.reduce((q,m)=>q+m.y,0)/n;return L.filter(m=>Math.hypot(m.x-x,m.y-y)<36).length>=need})();
    /* 모으기를 쓸 수 있으면 모으기부터, 이미 모였거나 방금 모았으면 광역기 */
    if(pl>=2&&!just&&!tight&&n>2){lit('s'+pI,'① 모으기');cs('p',`몬스터가 흩어져 있어! 불 켜진 [모으기]를 눌러 봐.`);return}
    if(full&&(un>=need||un&&(just||L.some(m=>m.boss)))){lit('u',pI>=0&&n>1?'② 지금!':'지금!');cs('u',n>1?'모였다! 지금 불 켜진 [궁극기]를 눌러!':'지금이야! 불 켜진 [궁극기]를 눌러!');return}
    if(an>=2&&(just||tight||pI<0||scd[pI]>0)){lit('s'+a,'② 지금!');cs('a',`모여 있을 때 [${N.H.shape[SK2[a].sh][1]}]을 쓰면 한꺼번에 맞아!`);return}
    lit('');if(full&&n>2&&pI<0)cs('w','몬스터를 달고 빙글빙글 돌면 한곳에 모여. 그때 궁극기!')}
  const GB=n=>1+Math.min(N.H.gatherMax,Math.max(0,n-1)*N.H.gather);
  function ult(){if(U||me.ult<100||mode!=='fight'||me.hp<=0||!live().length)return;casts=[];hs=null;const Q=uArea();if(!Q.ms.length){snd('warn');say('조금 더 가까이! 노란 동그라미 안에 몬스터가 있어야 해.',1800,pnm());return}
    me.ult=0;upaint();lit('');U={t:0,k:0,sx:me.x,sy:me.y,p:0,a:Q,e:[],n:Q.ms.length};aim=null;snd('cutin');buz([30,30,80]);hold=false;shots=[];ps=[];freeze=0;slow=0;$('.f2btn').classList.add('off');$('.f2say').hidden=true}
  const T1=1.25,TS=.96/BU.hit,T2=T1+.12+.96,T3=T2+.3;
  const inU=()=>{const Q=U.a;if(BU.kind==='line')return live().filter(m=>{const dx=m.x-Q.x,dy=m.y-Q.y;return dx*Math.cos(Q.an)+dy*Math.sin(Q.an)>-6&&Math.abs(-dx*Math.sin(Q.an)+dy*Math.cos(Q.an))<Q.R*.6+m.r});return live().filter(m=>Q.ms.indexOf(m)>=0||Math.hypot(m.x-Q.x,m.y-Q.y)-m.r*.7<Q.R)};
  function ultStep(dt){const p=U.t,Q=U.a,pw=o.pow*HC.ult*BU.up*GB(U.n),uid=JB+BU.k;U.t+=dt;U.e.forEach(z=>z.t+=dt);U.e=U.e.filter(z=>z.t<z.l);const q=U.t;
    if(q>=T1&&q<T3&&BU.pull)live().forEach(m=>{if(m.boss)return;const d=Math.hypot(m.x-Q.x,m.y-Q.y);if(d<Q.R+20&&d>9){const v=Math.min(d-8,dt*Math.max(90,d*3.4));m.x-=(m.x-Q.x)/d*v;m.y-=(m.y-Q.y)/d*v}});
    if(q>=T1+.12&&q<T2){const k=Math.floor((q-T1-.12)/TS);if(k>=U.k){U.k=k+1;const L=inU();
        if(uid==='waru1'&&L.length){const m=L[k%L.length],an=rnd(0,TAU);U.e.push({k:'bolt',x:m.x,y:m.y,t:0,l:.34,w:54});me.x=clamp(m.x+Math.cos(an)*22,12,FW-12);me.y=m.y+Math.sin(an)*14;me.ang=an+Math.PI;me.dir=dirOf(me.ang);inArena(me);(U.sl=U.sl||[]).push({x:m.x,y:m.y-10,an:an+rnd(-.4,.4),t:0})}
        if(uid==='arcu1')for(let j=0;j<7;j++){const an=rnd(0,TAU),v=Math.sqrt(Math.random())*Q.R;U.e.push({k:'fall',x:Q.x+Math.cos(an)*v,y:Q.y+Math.sin(an)*v*.8,t:-j*.02,l:.3})}
        if(uid==='palu1')L.forEach(z=>U.e.push({k:'pillar',x:z.x,y:z.y,t:0,l:.32,w:9}));
        if(uid==='magu2')for(let j=0;j<8;j++){const an=rnd(0,TAU),v=Math.sqrt(Math.random())*Q.R;U.e.push({k:'ice',x:Q.x+Math.cos(an)*v,y:Q.y+Math.sin(an)*v*.8,t:0,l:.5})}
        if(uid==='palu2')U.e.push({k:'ring',x:Q.x,y:Q.y,t:0,l:.4,R:Q.R,col:'#FFE27A'});
        L.forEach(z=>{const an=Math.atan2(z.y-Q.y,z.x-Q.x);damage(z,Math.round(pw*BU.t*rnd(.9,1.1)),an,{kb:BU.pull?0:16});spark(z.x,z.y-10,rnd(0,TAU),5,au)});combo+=L.length;comboT=3;best=Math.max(best,combo);cpaint();if(L.length||k%2)snd(k%2?'hit2':'hit1');shake(.22);buz(12)}}
    if(p<T2&&q>=T2){me.x=U.sx;me.y=U.sy;me.ang=BU.kind==='line'?Q.an:Math.PI/2;me.dir=BU.kind==='line'?dirOf(Q.an):0;me.pose=1}
    if(p<T3&&q>=T3){const L=inU();snd('blast');flash=RM?.15:.38;shake(1);punch=.14;buz([80,30,140]);
      L.forEach(z=>{const an=BU.kind==='line'?Q.an:Math.atan2(z.y-Q.y,z.x-Q.x);if(BU.frz)z.frz=BU.frz;damage(z,Math.round(pw*BU.f*(BU.frz?.72:1)*rnd(.96,1.04)),an,{cr:1,kb:BU.push?420:BU.pull?120:260,stun:1.1});U.e.push({k:'pillar',x:z.x,y:z.y,t:0,l:.6,w:15});ring(z.x,z.y-8,60,au,.6,8);spark(z.x,z.y-10,-1.57,24,'#FFE9A6',1.6)});
      if(BU.kind==='line')U.e.push({k:'beam',x:Q.x,y:Q.y-9,an:Q.an,t:0,l:.55,w:Q.R*.75},{k:'shot',x:Q.x,y:Q.y-9,an:Q.an,t:0,l:.5,w:Q.R});else U.e.push({k:'ring',x:Q.x,y:Q.y,t:0,l:.6,R:Q.R*1.25,col:'#fff'});if(!fxOK(UK)&&BU.kind!=='line')U.e.push({k:'ring',x:Q.x,y:Q.y,t:-.08,l:.6,R:Q.R,col:au});
      if(U.n>1){num(Q.x,Math.max(Q.y-54,cy+120/Z),`${U.n}마리 몰아치기! +${Math.round((GB(U.n)-1)*100)}%`,U.n>=5?'#FF9A4A':'#FFE27A',.95);nums[nums.length-1].x=clamp(Q.x,70,FW-70);nums[nums.length-1].vx=0;nums[nums.length-1].l=1.5}
      if(BU.heal&&me.hp<me.mx){const h=Math.min(BU.heal,me.mx-me.hp);me.hp+=h;hearts();num(me.x,me.y-30,'❤️ +'+h,'#7CE38B',1.1);snd('heal')}if(BU.guard)me.guard=BU.guard}
    if(q>=T3+.65){U=null;me.pose=0;me.inv=1;$('.f2btn').classList.remove('off')}}
  /* --- 매 순간 --- */
  const keys={};const kdir=()=>{const x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),y=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(!x&&!y)return null;const d=Math.hypot(x,y);return [x/d,y/d]};
  function upd(dt){me.cd=Math.max(0,me.cd-dt);me.stepT=Math.max(0,me.stepT-dt);me.atk=Math.max(0,me.atk-dt);me.rcd=Math.max(0,me.rcd-dt);me.inv=Math.max(0,me.inv-dt);me.fl=Math.max(0,me.fl-dt);
    me.gcd=Math.max(0,me.gcd-dt);for(let i=0;i<2;i++)scd[i]=Math.max(0,scd[i]-dt);pcd=Math.max(0,pcd-dt);cdPaint();skStep(dt);coachStep(dt);if(me.lock>0)me.lock-=dt;pshot(dt);if(me.ult>=100&&mode==='fight'&&(aimT-=dt)<=0){aimT=.1;aim=uArea()}else if(me.ult<100||mode!=='fight')aim=null;{const el=ub.lastChild,n=aim?aim.ms.length:0;if(el._n!==n){el._n=n;el.hidden=!n;el.textContent=n+'마리';el.className=n>=4?'hot':''}}
    if(me.hitAt!=null){me.hitAt-=dt;if(me.hitAt<=0){me.hitAt=null;doHit()}}
    if(comboT>0){comboT-=dt;if(comboT<=0){combo=0;cpaint()}}
    if((hold||keys[' '])&&mode!=='busy')swing();
    let mv=null;if(mode!=='busy'&&!me.ko&&!(me.lock>0)){if(me.roll>0){me.roll-=dt;const v=235;step(Math.cos(me.ra)*v*dt,Math.sin(me.ra)*v*dt);if(Math.random()<.7)ghosts.push({k:'me',x:me.x,y:me.y,d:me.dir,t:0});if(me.roll<=0)me.pd=0}
      else{mv=jv||kdir();if(mv)route=null;else if(route){const dx=route[0]-me.x,dy=route[1]-me.y,d=Math.hypot(dx,dy);if(d<4)route=null;else mv=[dx/d,dy/d]}
        if(mv){const k=(mode==='fight'?84:104)*HC.spd*(me.atk>0?(far?.6:.35):1);step(mv[0]*k*dt,mv[1]*k*dt);if(me.atk<=0){me.ang=Math.atan2(mv[1],mv[0]);me.dir=dirOf(me.ang)}me.ft+=dt*Math.max(.55,Math.hypot(mv[0],mv[1]))*(mode==='fight'?1:1.25);if(me.ft>.11){me.ft=0;me.f=me.f===1?2:1;if(Math.random()<.4)dust(me.x,me.y,1)}}else me.f=0}}
    step(me.kx*dt,me.ky*dt);const fr=Math.exp(-13*dt);me.kx*=fr;me.ky*=fr;
    if(mode==='walk'){const e=nodes[cur];if(e&&(e.ar?Math.hypot((me.x-e.cx)/(e.rx-14),(me.y-e.cy)/(e.ry-12))<1:Math.hypot(me.x-e.x,me.y-e.y)<20))meet(e)}
    let b=0;mobs.forEach(m=>{if(m.st==='wind'||m.st==='act')b++});mobs.slice().forEach(m=>{b+=think(m,dt,b)&&0});mobs=mobs.filter(m=>!(m.st==='die'&&m.t>.45));
    shots=shots.filter(s=>{s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.hypot(s.x-me.x,s.y-(me.y-8))<s.r+6){strike(s.x,s.y+8);if(me.roll<=0)return false}return s.t<s.l&&(!arena||Math.hypot((s.x-arena.cx)/arena.rx,(s.y+8-arena.cy)/arena.ry)<1.08)});
    /* 펫: 뒤따라오다가 3초마다 한 번씩 도와줘요 */
    if(Pt){const tx=me.x-Math.cos(me.ang)*20-8,ty=me.y-Math.sin(me.ang)*12+3;petP.x+=(tx-petP.x)*Math.min(1,dt*5);petP.y+=(ty-petP.y)*Math.min(1,dt*5);petT-=dt;if(petT<=0&&mode==='fight'){const m=near(petP.x,petP.y,130);if(m){petT=HB.petT;fx.push({k:'pp',x:petP.x,y:petP.y-8,m,t:0,l:.28,sx:petP.x,sy:petP.y-8})}}}
    if(mode==='fight'&&arena&&!mobs.some(m=>m.hp>0)&&!mobs.length&&!U)nextWave()}
  function step(dx,dy){if(arena){me.x+=dx;me.y+=dy;inArena(me);return}if(!solid(me.x+dx,me.y))me.x+=dx;if(!solid(me.x,me.y+dy))me.y+=dy;else if(Math.abs(dy)>Math.abs(dx)*2){/* 나무에 막히면 길 쪽으로 비켜 가기 */const k=Math.sign(M.rx(me.y+dy*12)-me.x)*Math.abs(dy)*.9;if(!solid(me.x+k,me.y))me.x+=k}}
  function loop(now){if(!run)return;if(!document.body.contains(c)){stop();return}let dt=Math.min(.05,(now-last)/1000);last=now;if(!paused){time+=dt;let gdt=dt;if(slow>0){slow-=dt;gdt=dt*.3}
      if(U){ultStep(dt);mobs.forEach(m=>{m.fl=Math.max(0,m.fl-dt);m.sq=Math.max(0,m.sq-dt*6);if(m.st==='die')m.t+=dt});if(U&&U.sl)U.sl.forEach(s=>s.t+=dt);comboT=Math.max(comboT,.5)}
      else if(freeze>0)freeze-=dt;else upd(gdt);
      trauma=Math.max(0,trauma-dt*1.9);punch=Math.max(0,punch-dt*.45);flash=Math.max(0,flash-dt*2.2);redT=Math.max(0,redT-dt);if(sayT&&time>sayT){$('.f2say').hidden=true;sayT=0}
      const f2=freeze>0?dt*.25:gdt;fx=fx.filter(f=>{f.t+=f2;if(f.vx!=null){f.x+=f.vx*f2;f.y+=f.vy*f2;if(f.k==='c')f.vy+=190*f2;else{const q=Math.exp(-5*f2);f.vx*=q;f.vy*=q}}if(f.k==='pp'){const q=Math.min(1,f.t/f.l);f.x=f.sx+(f.m.x-f.sx)*q;f.y=f.sy+(f.m.y-10-f.sy)*q-Math.sin(q*3.14)*14;if(q>=1&&f.m.hp>0){damage(f.m,Math.round(o.pow*HB.petDm),0,{pet:1,kb:30});spark(f.m.x,f.m.y-10,-1.57,6,'#9FE3FF');snd('hit1')}}return f.t<f.l});
      nums=nums.filter(q=>(q.t+=dt)<(q.l||.85));rings=rings.filter(r=>(r.t+=dt)<r.l);beams=beams.filter(q=>(q.t+=dt)<.28);slashes=slashes.filter(s=>(s.t+=freeze>0?dt*.2:gdt)<s.l);ghosts=ghosts.filter(q=>(q.t+=dt)<(q.k==='me'?.22:2.2));nodes.forEach(e=>e.t+=dt);
      const vw=W/Z,vh=H/Z,fx_=arena?arena.cx*.35+me.x*.65:me.x,fy=arena?arena.cy*.45+me.y*.55+vh*.06:me.y-vh*.06;const tx=vw>=FW?(FW-vw)/2:clamp(fx_-vw/2,0,FW-vw),ty=clamp(fy-vh/2,0,Math.max(0,M.H-vh));/* 멈추면 화면도 바로 멈춰요(천천히 따라오면 미끄러워 보임). 싸움터에 들어가고 나올 때만 부드럽게 */if(arena!==camA){camA=arena;camK=5}camK+=(18-camK)*Math.min(1,dt*2);cx+=(tx-cx)*Math.min(1,dt*camK);cy+=(ty-cy)*Math.min(1,dt*camK)}
    draw();requestAnimationFrame(loop)}

  /* --- 그리기 --- */
  let art=null;
  function draw(){art=N.H.art(S.char.animal,JB,au);const s=Z*DPR*(1+punch),tq=trauma*trauma,ox=tq*rnd(-9,9)*DPR,oy=tq*rnd(-9,9)*DPR,vx=cx+(W/Z-W/Z/(1+punch))/2,vy=cy+(H/Z-H/Z/(1+punch))/2;
    g.setTransform(1,0,0,1,0,0);g.fillStyle=M.P.d;g.fillRect(0,0,c.width,c.height);g.setTransform(1,0,0,1,ox,oy);const X=x=>(x-vx)*s,Y=y=>(y-vy)*s;g.imageSmoothingEnabled=false;g.drawImage(M.c,X(0),Y(0),FW*s,M.H*s);
    const ell=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(X(x),Y(y),rx*s,ry*s,0,0,TAU);g.fill()};
    if(arena){g.strokeStyle='rgba(120,80,200,.55)';g.lineWidth=2.5*s;g.setLineDash([7*s,6*s]);g.lineDashOffset=-time*14*s;g.beginPath();g.ellipse(X(arena.cx),Y(arena.cy),arena.rx*s,arena.ry*s,0,0,TAU);g.stroke();g.setLineDash([])}
    if(aim&&!U){const n=aim.ms.length,pu=.5+.3*Math.sin(time*7);g.save();g.strokeStyle=`rgba(255,216,74,${pu})`;g.fillStyle=`rgba(255,216,74,${n?.13:.05})`;g.lineWidth=2.2*s;g.setLineDash([9*s,5*s]);g.lineDashOffset=time*20*s;if(BU.kind==='line'){g.translate(X(aim.x),Y(aim.y));g.rotate(aim.an);g.beginPath();g.rect(0,-aim.R*.6*s,240*s,aim.R*1.2*s)}else{g.beginPath();g.ellipse(X(aim.x),Y(aim.y),aim.R*s,aim.R*s,0,0,TAU)}g.fill();g.stroke();g.restore()}
    skDraw(X,Y,s,0);
    /* 예고 */
    mobs.forEach(m=>{if(m.st!=='wind'&&!(m.st==='act'&&(m.pt==='slam'||m.pt==='leap')))return;const q=m.st==='act'?1:Math.min(1,m.t/m.wt),al=.22+.2*Math.abs(Math.sin(m.t*12));
      if(m.pt==='leap'||m.pt==='slam'){const R=m.pt==='slam'?36:17;ell(m.tx,m.ty,R,R*.72,`rgba(255,60,50,${al})`);ell(m.tx,m.ty,R*q,R*.72*q,'rgba(255,60,50,.35)');g.strokeStyle='#FF4A3D';g.lineWidth=1.3*s;g.beginPath();g.ellipse(X(m.tx),Y(m.ty),R*s,R*.72*s,0,0,TAU);g.stroke()}
      else if(m.pt==='claw'){ell(m.x,m.y,27,21,`rgba(255,60,50,${al})`);ell(m.x,m.y,27*q,21*q,'rgba(255,60,50,.3)')}
      else if(m.pt==='dive'||m.pt==='charge'){const L=m.pt==='charge'?150:118,w=m.pt==='charge'?20:9;g.save();g.translate(X(m.x),Y(m.y));g.rotate(m.an);g.fillStyle=`rgba(255,60,50,${al})`;g.fillRect(0,-w*s,L*s,w*2*s);g.fillStyle='rgba(255,60,50,.32)';g.fillRect(0,-w*s,L*q*s,w*2*s);g.restore()}
      else if(m.pt==='rain')m.zs.forEach(z=>{ell(z[0],z[1],17,13,`rgba(255,60,50,${al})`);ell(z[0],z[1],17*q,13*q,'rgba(255,60,50,.35)')});
      else if(m.pt==='cross')m.zs.forEach(an=>{g.save();g.translate(X(m.x),Y(m.y));g.rotate(an);g.fillStyle=`rgba(255,60,50,${al})`;g.fillRect(-220*s,-10*s,440*s,20*s);g.fillStyle='rgba(255,60,50,.35)';g.fillRect(-220*s,-10*s*q,440*s,20*s*q);g.restore()});
      else if(m.pt==='boom'){ell(m.x,m.y,40,33,`rgba(255,60,50,${al})`);ell(m.x,m.y,40*q,33*q,'rgba(255,60,50,.35)')}
      else if(m.pt==='tongue'||m.pt==='roll'){const L=m.pt==='roll'?150:104;g.save();g.translate(X(m.x),Y(m.y));g.rotate(m.an);g.fillStyle=`rgba(255,60,50,${al})`;g.fillRect(0,-8*s,L*s,16*s);g.fillStyle='rgba(255,60,50,.32)';g.fillRect(0,-8*s,L*q*s,16*s);g.restore()}
      else if(m.pt==='heal')ell(m.x,m.y,20+q*50,15+q*37,`rgba(90,220,130,${al*.6})`);
      else if(m.pt!=='warp')ell(m.x,m.y,14+q*6,10+q*4,`rgba(180,90,255,${al+.15})`)});
    beams.forEach(b=>{const q=b.t/.28;g.save();g.translate(X(b.x),Y(b.y));g.rotate(b.an);g.globalAlpha=1-q*q;const L=b.L?b.L*(q<.5?1:1-(q-.5)*2):220,wd=b.L?3.2:10*(1-q*.7);g.fillStyle=b.col||'#C9A8FF';g.fillRect(b.L?0:-L*s,-wd*s,(b.L?L:L*2)*s,wd*2*s);if(!b.L){g.fillStyle='#fff';g.fillRect(-L*s,-wd*.45*s,L*2*s,wd*.9*s)}else{g.beginPath();g.arc(L*s,0,6*s,0,TAU);g.fill()}g.restore()});
    rings.forEach(r=>{const q=r.t/r.l,e=1-Math.pow(1-q,3);g.globalAlpha=1-q;pxRing(X(r.x),Y(r.y),r.r*e*s,r.r*.72*e*s,r.col,s,r.w*(1-q)*.45);g.globalAlpha=1});
    const L=[];M.props.forEach(p=>{if(p.y>vy-6&&p.y<vy+H/Z+50)L.push({y:p.y,p})});nodes.forEach(e=>{if((!e.ar||e.ty==='chest')&&e.st!=='gone')L.push({y:e.y,e})});mobs.forEach(m=>L.push({y:m.y,m}));L.push({y:me.y,me:1});if(Pt)L.push({y:petP.y,pet:1});ghosts.forEach(q=>L.push({y:q.y-(q.k==='me'?1:0),q}));L.sort((p,q)=>p.y-q.y);
    const hero=(x,y,d,f,al,sil2,rot,sx2,sy2,main)=>{if(art){const st=me.ko?'down':U&&U.t>T1||me.pose?'ult':me.atk>0?'attack':f?'walk':'idle',fr=me.ko?Math.min(3,Math.floor((time-(me.kt||(me.kt=time)))*6)):st==='attack'?Math.min(3,Math.max(0,Math.floor((1-me.atk/.2)*4))):st==='ult'?(U?Math.min(3,Math.max(0,Math.floor((U.t-T1)/.27))):3):Math.floor(time*(st==='walk'?9:3))%4,k=s*art.sc,L2=Math.cos(me.ang)<-.05;let im=art.im;g.save();g.globalAlpha=al;g.translate(Math.round(X(x)),Math.round(Y(y)));if(rot&&!me.ko){g.translate(0,-art.ft*k*.42);g.rotate(rot);g.translate(0,art.ft*k*.42)}g.scale((sx2||1)*(L2?-1:1),sy2||1);g.drawImage(sil2?white(im,sil2):im,fr*art.w,N.H.rows.indexOf(st)*art.h,art.w,art.h,-art.w*k/2,-art.ft*k,art.w*k,art.h*k);g.restore();return}
      if(main&&!me.ko&&me.roll<=0)weapon(x,y,1);hero0(x,y,d,f,al,sil2,rot,sx2,sy2);if(main&&!me.ko&&me.roll<=0)weapon(x,y,0)};
    /* 무기: 뒤를 볼 때는 몸 뒤에, 때릴 때는 휘둘러요 */
    const weapon=(x,y,back)=>{const L2=Math.cos(me.ang)<-.05?-1:1,up=me.dir===3,q=me.atk>0?1-me.atk/.2:0,W2=(k,ox,oy,rot,sc)=>{const im=tk.sprC('w_'+k),w=im.width*sc,h=im.height*sc;g.save();g.translate(X(x+ox*L2),Y(y+oy));g.scale(L2,1);g.rotate(rot);g.drawImage(im,-w*.3*s,-h*.75*s,w*s,h*s);g.restore()};if(!!back!==up)return;
      if(JB==='arc'){const a2=Math.atan2(Math.sin(me.ang),Math.abs(Math.cos(me.ang)));W2('arc',9+(me.atk>0?-2*(1-q):0),-6,me.atk>0?a2:0,1.15)}else if(JB==='mag')W2('mag',10,-3-(me.atk>0?3*Math.sin(q*3.14):0),me.atk>0?.5*Math.sin(q*3.14):.08,1.15);else{W2(JB,9,-6,me.atk>0?-1.1+q*2.4:-.1,1.15);if(JB==='pal')W2('shield',-9,-3,0,1.15)}};
    const hero0=(x,y,d,f,al,sil2,rot,sx2,sy2)=>{const k=s*2,w=sheet.w*k,h=sheet.h*k;let im=sheet.sh;if(sil2)im=white(sheet.sh,sil2);g.save();g.globalAlpha=al;g.translate(Math.round(X(x)),Math.round(Y(y)));if(rot){g.translate(0,-h*.42);g.rotate(rot);g.translate(0,h*.42)}g.scale(sx2||1,sy2||1);g.drawImage(im,f*sheet.w,d*(sheet.h+1),sheet.w,sheet.h,-w/2,-h,w,h);g.restore()};
    L.forEach(it=>{
      if(it.p){const im=it.p.im,w=(im.ww||im.width),h=(im.wh||im.height);g.imageSmoothingEnabled=!!im.hi;const hid=it.p.tree&&Math.abs(it.p.x-me.x)<16&&me.y<it.p.y&&me.y>it.p.y-h;g.globalAlpha=hid?.45:1;g.drawImage(im,X(it.p.x-w/2),Y(it.p.y-h),w*s,h*s);g.globalAlpha=1;g.imageSmoothingEnabled=false}
      else if(it.q){const q=it.q;if(q.k==='me')hero(q.x,q.y,q.d,0,.35*(1-q.t/.22),au);else{const sq=V._ff.fs('squirrel'),x=q.x+q.d*q.t*40,y=q.y-Math.abs(Math.sin(q.t*9))*7;if(sq&&q.t>.3){g.globalAlpha=Math.min(1,(2.2-q.t)/.6);g.save();g.translate(X(x),0);if(q.d<0)g.scale(-1,1);g.drawImage(sq,-sq.ww*s*.45,Y(y-sq.wh*.9),sq.ww*s*.9,sq.wh*s*.9);g.restore();g.globalAlpha=1}}}
      else if(it.pet){ell(petP.x,petP.y,5,2,'rgba(0,0,0,.2)');const pp=petPic(Pt,petT>HB.petT-.35&&mode==='fight'?'atk':Math.hypot(petP.x-(petP.px||0),petP.y-(petP.py||0))>.15?'walk':'idle',time*1000);petP.px=petP.x;petP.py=petP.y;if(pp){const pk2=s*(art?art.sc:.45),w=pp.w*pk2,h=pp.h*pk2,by=Y(petP.y+1);g.save();g.translate(X(petP.x),by);if(me.x<petP.x)g.scale(-1,1);g.drawImage(pp.im,pp.x,pp.y,pp.w,pp.h,-w/2,-pp.ft*pk2,w,h);g.restore();return}const im=tk.petSheet(Pt.id).c,k=s*.95;g.drawImage(im,X(petP.x)-im.width*k/2,Y(petP.y-1-Math.abs(Math.sin(time*7))*2.5)-im.height*k,im.width*k,im.height*k)}
      else if(it.me){ell(me.x,me.y,8,3,'rgba(0,0,0,.25)');if(mode==='fight'){g.strokeStyle=au;g.globalAlpha=.8;g.lineWidth=1.3*s;g.beginPath();g.ellipse(X(me.x),Y(me.y),11*s,4.6*s,0,0,TAU);g.stroke();g.globalAlpha=1}
        const bl=me.inv>0&&me.roll<=0&&!U&&Math.floor(time*14)%2;const rot=me.ko?1.4:me.roll>0?(Math.cos(me.ra)<0?-1:1)*(1-me.roll/.3)*TAU:0,aq=me.atk>0?me.atk/.2:0;hero(me.x+Math.cos(me.ang)*aq*4,me.y+Math.sin(me.ang)*aq*3-(me.f?.6:0),me.dir,me.f,bl?.4:1,me.fl>0?'#FF8A8A':0,rot,1+aq*.08,1-aq*.07+(mode==='walk'||me.f?0:Math.sin(time*4)*.015),1);if(me.guard>0){g.globalAlpha=.55+.2*Math.sin(time*6);g.strokeStyle='#9CC4F2';g.lineWidth=2*s;g.beginPath();g.ellipse(X(me.x),Y(me.y-12),17*s,19*s,0,0,TAU);g.stroke();g.globalAlpha=.16;g.fillStyle='#BFE0FF';g.fill();g.globalAlpha=1}
        slashes.forEach(z=>crescent(z,X(me.x),Y(me.y-10),s))}
      else if(it.m){const m=it.m;g.imageSmoothingEnabled=!!m.P.smooth;const w=m.P.w*m.sc,h=m.P.h*m.sc;let al=1,k1=1,k2=1;if(m.st==='die'){const q=m.t/.45;al=1-q;k1=1+q*.5;k2=1-q*.4}if(m.st==='spawn')al=Math.min(1,m.t/.2);
        k1*=1+m.sq*.2;k2*=1-m.sq*.18;if(m.st==='wind'){const q=Math.sin(Math.min(1,m.t/m.wt)*1.5);k1*=1+q*.16;k2*=1-q*.2}else if(m.st!=='die')k2*=1+Math.sin(m.ph*4)*.035;
        ell(m.x,m.y,m.r*(1-m.z*.008),m.r*.38,'rgba(0,0,0,.24)');const vib=m.st==='wind'?Math.sin(m.t*50)*.7:0;
        if(m.gone)al*=.18;const fl=/^(hog|knight|bee|mage|frog)$/.test(m.kind)&&m.face<0?-1:1;const dr=(im,A2)=>{g.globalAlpha=A2;if(fl<0||m.rot){g.save();g.translate(X(m.x+vib),Y(m.y-m.z-h*k2/2));if(m.rot)g.rotate(m.rot);g.scale(fl,1);g.drawImage(im,-w*k1/2*s,-h*k2/2*s,w*k1*s,h*k2*s);g.restore()}else g.drawImage(im,X(m.x+vib-w*k1/2),Y(m.y-m.z-h*k2),w*k1*s,h*k2*s)};
        if((m.el||m.rg)&&!m.gone){const e=1.6;g.globalAlpha=al*(.5+.3*Math.sin(m.ph*8));const wi=white(m.P.im,'#FF4A3D');[[e,0],[-e,0],[0,e],[0,-e]].forEach(([p,q])=>g.drawImage(wi,X(m.x+vib-w*k1/2+p),Y(m.y-m.z-h*k2+q),w*k1*s,h*k2*s))}
        dr(m.P.im,al);if(m.frz>0)dr(white(m.P.im,'#8FD8FF'),al*.6);if(m.fl>0)dr(white(m.P.im),al*.92);else if(m.st==='wind'&&Math.floor(m.t*10)%2)dr(white(m.P.im,'#FF5A4A'),.4);g.globalAlpha=1;
        if(!m.boss&&m.hp>0&&m.hp<m.hp0){const bw=22*s,bx=X(m.x)-bw/2,by=Y(m.y-m.z-h-6);g.fillStyle='#2B1D2A';g.fillRect(bx-DPR,by-DPR,bw+2*DPR,3*s+2*DPR);g.fillStyle=m.el?'#FF8A2F':'#E2453C';g.fillRect(bx,by,bw*m.hp/m.hp0,3*s)}
        if(m.st==='wind'){txt('!',X(m.x),Y(m.y-m.z-h-9),12*s,'#FF4A3D')}g.imageSmoothingEnabled=false}
      else if(it.e){const e=it.e,now=e.t;if(e.ty==='chest'){g.imageSmoothingEnabled=true;const P=V._ff.pic(e.st==='open'||e.st==='done'?'chestOpen':'chest','chest'),w=P.w*1.25,h=P.h*1.25;glow(X(e.x),Y(e.y-10),(e.st==='open'?40:24)*s,'255,215,110',.55);ell(e.x,e.y,10,3.4,'rgba(0,0,0,.22)');g.drawImage(P.im,X(e.x-w/2),Y(e.y-h-(e.st==='wait'?Math.abs(Math.sin(now*3))*2:0)),w*s,h*s);g.imageSmoothingEnabled=false}
        else if(e.ty==='item'){glow(X(e.x),Y(e.y-10),18*s,'255,235,150',.6);ell(e.x,e.y,6,2.4,'rgba(0,0,0,.2)');const ck=SK.artIm('cookie',96);if(ck){g.imageSmoothingEnabled=true;g.drawImage(ck,X(e.x-8),Y(e.y-18+Math.sin(now*3)*2),16*s,16*s*ck.height/ck.width);g.imageSmoothingEnabled=false}else{g.font=`${15*s}px sans-serif`;g.textAlign='center';g.fillText('🍪',X(e.x),Y(e.y-4+Math.sin(now*3)*2))}}
        else{const st=V._ff.fs('stone');glow(X(e.x),Y(e.y-12),(e.st==='wait'?28:42)*s,'255,225,140',.6);if(st){g.imageSmoothingEnabled=true;g.drawImage(st,X(e.x-15),Y(e.y-30*st.wh/st.ww),30*s,30*st.wh/st.ww*s);g.imageSmoothingEnabled=false}else{g.font=`${20*s}px sans-serif`;g.textAlign='center';g.fillText('📜',X(e.x),Y(e.y))}}}});
    shots.forEach(q=>{glow(X(q.x),Y(q.y),11*s,'190,110,255',.7);g.fillStyle='#F3E4FF';g.beginPath();g.arc(X(q.x),Y(q.y),3.4*s,0,TAU);g.fill();g.strokeStyle='#7A3FD0';g.lineWidth=1.4*s;g.stroke()});
    ps.forEach(p=>{g.save();g.translate(X(p.x),Y(p.y));g.rotate(p.an);if(p.k==='fire'){g.restore();glow(X(p.x),Y(p.y),(p.big?19:14)*s,'255,140,50',.95);g.fillStyle='#FFF3B8';g.beginPath();g.arc(X(p.x),Y(p.y),(p.big?5.5:4)*s,0,TAU);g.fill();return}
      if(p.k==='wave'){g.globalAlpha=1-p.t/p.l*.6;[['#FFD84A',1],['#fff',.55]].forEach(([c2,u])=>{g.fillStyle=c2;g.beginPath();g.arc(0,0,p.r*s,-1.1,1.1);g.arc(-p.r*.45*s*u,0,p.r*s,1,-1,true);g.fill()})}
      else{const L2=(p.pierce?17:12)*s,w=(p.pierce?(p.big?2.6:1.9):1.3)*s;g.fillStyle=au;g.globalAlpha=.45;g.fillRect(-L2*2,-w*.7,L2*1.6,w*1.4);g.globalAlpha=1;g.fillStyle='#2B1322';g.fillRect(-L2*.6-DPR,-w/2-DPR,L2*1.2+2*DPR,w+2*DPR);g.fillStyle='#FFF6D6';g.fillRect(-L2*.6,-w/2,L2*1.2,w);g.fillStyle='#fff';g.strokeStyle='#2B1322';g.lineWidth=DPR;g.beginPath();g.moveTo(L2,0);g.lineTo(L2*.5,-w*2);g.lineTo(L2*.5,w*2);g.closePath();g.fill();g.stroke()}g.restore()});
    skDraw(X,Y,s,1);
    bolts.forEach(b=>zig(X(b.x),Y(b.y),X(b.x2),Y(b.y2),s,1-b.t/.2));
    fx.forEach(f=>{const q=f.t/f.l;g.globalAlpha=1-q;if(f.k==='d'){g.fillStyle=f.col;g.beginPath();g.arc(X(f.x),Y(f.y),f.r*(1+q*.6)*s,0,TAU);g.globalAlpha=.75*(1-q);g.fill()}
      else if(f.k==='s'){g.strokeStyle=f.col;g.lineWidth=1.5*s*(1-q)+.5;g.beginPath();g.moveTo(X(f.x),Y(f.y));g.lineTo(X(f.x-f.vx*.05),Y(f.y-f.vy*.05));g.stroke()}
      else if(f.k==='lf'){g.save();g.translate(X(f.x),Y(f.y));g.rotate(f.an+f.t*7);g.fillStyle=f.col;g.beginPath();g.ellipse(0,0,4.2*s,1.7*s,0,0,TAU);g.fill();g.restore()}
      else if(f.k==='c'){g.fillStyle=f.col;g.fillRect(X(f.x),Y(f.y),3*s,2*s)}
      else if(f.k==='h'){g.globalAlpha=1;fxCell(JB,3,Math.min(3,Math.floor(q*4)),X(f.x),Y(f.y),f.r*s,f.r*s)}
      else if(f.k==='x'){g.save();g.translate(X(f.x),Y(f.y));g.rotate(f.an);g.globalAlpha=1;g.fillStyle='#fff';const r=f.r*(1-q*.4)*s;g.beginPath();for(let j=0;j<8;j++){const R=j%2?r*.22:r;g.lineTo(Math.cos(j*TAU/8)*R,Math.sin(j*TAU/8)*R)}g.fill();g.restore()}
      else if(f.k==='p'){const w=(1-q)*17*s,gr=g.createLinearGradient(X(f.x)-w,0,X(f.x)+w,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,f.col);gr.addColorStop(.5,'#fff');gr.addColorStop(.7,f.col);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(X(f.x)-w,-20,w*2,Y(f.y)+20)}
      else if(f.k==='pp'){g.globalAlpha=1;glow(X(f.x),Y(f.y),13*s,'140,220,255',.9);g.fillStyle='#fff';g.beginPath();g.arc(X(f.x),Y(f.y),3.2*s,0,TAU);g.fill()}g.globalAlpha=1});
    if(!U||U.t>T1)nums.forEach(numDraw);
    if(mode==='walk'&&nodes[cur]){const e=nodes[cur],ax=clamp(X(e.x),26*DPR,c.width-26*DPR),yy=Y(e.y-(e.ar?0:36)),ay=clamp(yy,96*DPR,c.height-30*DPR)+Math.sin(time*5)*4*DPR,k=11*DPR,up=yy<96*DPR;g.fillStyle='#FFD84A';g.strokeStyle=O;g.lineWidth=2.5*DPR;g.lineJoin='round';g.beginPath();if(up){g.moveTo(ax-k,ay+k*.7);g.lineTo(ax+k,ay+k*.7);g.lineTo(ax,ay-k)}else{g.moveTo(ax-k,ay-k*.7);g.lineTo(ax+k,ay-k*.7);g.lineTo(ax,ay+k)}g.closePath();g.fill();g.stroke()}
    if(U)ultDraw(X,Y,s,hero);
    g.setTransform(1,0,0,1,0,0);if(redT>0){const gr=g.createRadialGradient(c.width/2,c.height/2,c.height*.25,c.width/2,c.height/2,c.height*.62);gr.addColorStop(0,'rgba(255,30,30,0)');gr.addColorStop(1,`rgba(255,30,30,${redT})`);g.fillStyle=gr;g.fillRect(0,0,c.width,c.height)}
    if(flash>0){g.fillStyle=`rgba(255,255,255,${Math.min(.85,flash)})`;g.fillRect(0,0,c.width,c.height)}
    function numDraw(q){const p=q.t/(q.l||.85),k=q.t<.07?.6+q.t/.07*.75:q.t<.16?1.35-(q.t-.07)/.09*.35:1;g.globalAlpha=p>.65?(1-p)/.35:1;txt(q.txt,X(q.x+q.vx*q.t),Y(q.y-26*(1-Math.pow(1-p,2.4))),11.5*q.s*k*s,q.col);g.globalAlpha=1}}
  function zig(x,y,x2,y2,s,al){const n=6,P=[[x,y]];for(let i=1;i<n;i++)P.push([x+(x2-x)*i/n+rnd(-5,5)*s,y+(y2-y)*i/n+rnd(-5,5)*s]);P.push([x2,y2]);g.save();g.globalAlpha=al;g.lineJoin='round';[['#FFE04A',4],['#fff',1.7]].forEach(([c2,w])=>{g.strokeStyle=c2;g.lineWidth=w*s;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()});g.restore()}
  /* 궁극기마다 다른 그림 (어두운 화면 위) */
  /* 바닥에 깔리는 궁극기 그림(몬스터 뒤) */
  function ultGround(X,Y,s){if(!fxOK(UK)||BU.kind==='line')return;const t=U.t,Q=U.a,ph=clamp((t-T1)/(T3-T1),0,1),e=t-T3,col=e<0?(ph<.4?0:1):e<.38?2:3,S2=Q.R*{waru1:1.7,waru2:2.1,palu1:1.9,palu2:2.3,arcu1:2.2,magu1:2.35,magu2:2.3}[UID]*(e<0?.7+.3*ph:1)*s,ay={waru1:.8,waru2:.78,palu1:.8,palu2:.75,arcu1:.75,magu2:.72}[UID]||.5;
    if(UID==='arcu1'&&e<0||UID==='waru1'&&e<0)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha=e<.38?1:clamp((.65-e)*4,0,1);fxCell(UK,UR,UID==='palu1'&&col<3?0:col,X(Q.x),Y(Q.y),S2,S2,.5,UID==='palu1'&&col<3?.5:ay);if(UID==='palu1'&&e>=0&&e<.55){g.globalAlpha=clamp((.55-e)*5,0,1);lightCol(X(Q.x),Y(Q.y+4),Q.R*.8*s,e/.8,s,['#F7A62B','#FFE27A','#FFFFFF'])}g.restore()}
  function ultFx(X,Y,s){const t=U.t,Q=U.a,id=JB+BU.k,ph=clamp((t-T1)/(T3-T1),0,1),art2=fxOK(UK);g.save();g.imageSmoothingEnabled=false;
    if(t<T3&&(id==='magu1'||id==='waru2')){const col=id==='magu1'?[au,'#fff','#8FE9FF']:['#FFB347','#FFE9A6','#C98A55'];for(let j=0;j<9;j++){const r2=Q.R*(1-((t*1.5+j/9)%1)),a0=t*9+j*2.1;g.strokeStyle=col[j%3];g.globalAlpha=(art2?.35:.75)*(1-r2/Q.R*.6);if(art2)continue;g.lineWidth=(2+3*(1-r2/Q.R))*s;g.beginPath();g.ellipse(X(Q.x),Y(Q.y),r2*s,r2*.82*s,0,a0,a0+2.2);g.stroke()}g.globalAlpha=1;if(!art2)glow(X(Q.x),Y(Q.y),(14+26*ph)*s,id==='magu1'?'60,20,120':'255,180,80',.9)}
    if(t<T3&&BU.kind==='line'){const r2=(1-ph)*60+10;glow(X(me.x),Y(me.y-9),r2*s,'160,230,255',.8);{const u=Math.max(2,Math.round(1.6*s));g.save();g.translate(X(Q.x),Y(Q.y-9));g.rotate(Q.an);for(let i=0;i<11;i++){const d=((i/11+t*1.5)%1)*330,hw=Math.round((3+Q.R*.5*ph)*(1-d/420)*s/u);g.globalAlpha=(.25+.6*ph)*Math.min(1,d/40)*(1-d/330);for(let y=-hw;y<=hw;y++){g.fillStyle=i%2?'#E4FFD9':'#6FD08A';g.fillRect(d*s-Math.abs(y)*u*1.1,y*u,u*(2.5+ph*1.5),u)}}g.restore()}g.globalAlpha=1;if(art2){g.save();g.translate(X(Q.x),Y(Q.y-9));turn(Q.an);fxCell(UK,UR,ph<.5?0:1,14*s,0,(46+34*ph)*s,(46+34*ph)*s);g.restore()}}
    U.e.forEach(z=>{if(z.t<0)return;const q=z.t/z.l,x=X(z.x),y=Y(z.y);g.globalAlpha=1-q*q;
      if(z.k==='fall'&&art2){const k=Math.min(1,q*2.2),d=(1-k)*150*s;g.globalAlpha=q<.75?1:(1-q)*4;fxCell(UK,UR,k<1?0:2,x-d*.75,y-d,(k<1?46:38)*s,(k<1?46:38)*s,k<1?.62:.5,.8)}
      else if(z.k==='bolt'){g.globalAlpha=q<.7?1:(1-q)*3.3;fxCell(UK,UR,Math.min(3,Math.floor(q*4)),x,y,z.w*s,z.w*s,.5,.82)}
      else if(z.k==='ice'&&art2){g.globalAlpha=q<.7?1:(1-q)*3.3;fxCell(UK,UR,q<.25?0:q<.75?1:3,x,y,40*s,40*s,.5,.75)}
      else if(z.k==='shot'&&art2){g.save();g.translate(x,y);turn(z.an);g.globalAlpha=q<.8?1:(1-q)*5;fxCell(UK,UR,2,(16+250*q)*s,0,z.w*2.6*s,z.w*2.6*s);g.restore()}
      else if(z.k==='fall'){const y0=y-(1-Math.min(1,q*2.2))*170*s;g.strokeStyle=au;g.lineWidth=3*s;g.beginPath();g.moveTo(x+10*s,y0-34*s);g.lineTo(x,y0);g.stroke();g.strokeStyle='#fff';g.lineWidth=1.3*s;g.stroke();if(q>.45){g.strokeStyle='#FFE9A6';g.lineWidth=1.5*s;g.beginPath();g.ellipse(x,y,12*q*s,7*q*s,0,0,TAU);g.stroke()}}
      else if(z.k==='pillar'&&art2&&JB!=='pal'){const h=z.w*4.4*s;g.globalAlpha=1;fxCell(JB,3,Math.min(3,Math.floor(q*4)),x,y-9*s,h,h)}
      else if(z.k==='pillar'){g.globalAlpha=1-q*q*.6;lightCol(x,y,z.w*1.15*s,q,s,id==='palu2'||id==='palu1'?['#F7A62B','#FFE27A','#FFFFFF']:[sh(au,.8),sh(au,1.4),'#FFFFFF']);if(id==='palu1'&&art2){const h=z.w*3.4*s;g.globalAlpha=q<.7?1:(1-q)*3.3;fxCell(UK,UR,0,x,y,h,h,.5,.5)}}
      else if(z.k==='ice'){const h=20*Math.min(1,q*5)*s;g.fillStyle='#BFEFFF';g.strokeStyle='#3A8FD8';g.lineWidth=s;g.beginPath();g.moveTo(x-5*s,y);g.lineTo(x-1*s,y-h);g.lineTo(x+5*s,y);g.closePath();g.fill();g.stroke()}
      else if(z.k==='ring'){const e=1-Math.pow(1-q,3);pxRing(x,y,z.R*e*s,z.R*.85*e*s,z.col,s,3.4*(1-q))}
      else if(z.k==='beam'&&art2){g.save();g.translate(x,y);g.rotate(z.an);for(let i=0;i<9;i++){const d=24+i*36,k=q*1.9-i*.1;if(k<=0||k>=1)continue;g.globalAlpha=k<.5?1:(1-k)*2;const h=z.w*(1.1+1.3*k)*s;g.save();g.translate(d*s,Math.sin(i*2.3)*z.w*.18*s);g.rotate(i*1.1+t*7);fxCell(UK,UR,3,0,0,h,h);g.restore()}g.restore()}
      else if(z.k==='beam'){g.save();g.translate(x,y);g.rotate(z.an);const w=z.w*(1-q*.8)*s;[[au,1],['#BFEFFF',.65],['#fff',.32]].forEach(([c2,u])=>{g.fillStyle=c2;g.beginPath();g.moveTo(0,-w*u*.3);g.lineTo(420*s,-w*u);g.lineTo(420*s,w*u);g.lineTo(0,w*u*.3);g.fill()});g.restore()}});g.restore()}
  function txt(t,x,y,px,col,al){g.font=`900 ${px.toFixed(1)}px 'Paperlogy','SUIT','Apple SD Gothic Neo',sans-serif`;g.textAlign=al||'center';g.lineJoin='round';g.lineWidth=px*.3;g.strokeStyle='#2B1322';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
  function glow(x,y,r,rgb,al){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},${al})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  function crescent(z,x,y,s){const q=z.t/z.l,e=1-Math.pow(1-q,2.5),R=z.r*s,sw=z.spin?6.1:z.s===2?2.9:2.2,dr=z.s===1?-1:1,a0=z.an-dr*sw/2,a1=a0+dr*sw*Math.min(1,e*1.25),st=a0+dr*sw*Math.max(0,(q-.35)/.65);g.save();g.translate(x,y);g.scale(1,.86);g.globalAlpha=1-q*q;
    [[1,au],[.8,'#fff']].forEach(([w,col])=>{const N2=14;g.fillStyle=col;g.beginPath();for(let i=0;i<=N2;i++){const an=st+(a1-st)*i/N2;g.lineTo(Math.cos(an)*R,Math.sin(an)*R)}for(let i=N2;i>=0;i--){const p=i/N2,an=st+(a1-st)*p,r=R*(1-(z.s===2?.52:.4)*w*Math.sin(p*Math.PI*.86+.2));g.lineTo(Math.cos(an)*r,Math.sin(an)*r)}g.fill()});g.restore()}
  function ultDraw(X,Y,s,hero){const t=U.t,w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);
    const dk=t<T1?Math.min(.72,t*4):t<T3?.5:Math.max(0,.5-(t-T3)*2);g.fillStyle=`rgba(14,6,30,${dk})`;g.fillRect(0,0,w,h);
    if(t>=T1&&t<T3+.65){/* 어두운 화면 위에 몬스터와 나만 다시 */ultGround(X,Y,s);
      mobs.forEach(m=>{if(m.st==='die')return;g.imageSmoothingEnabled=!!m.P.smooth;const mw=m.P.w*m.sc,mh=m.P.h*m.sc;g.drawImage(m.fl>0?white(m.P.im):m.P.im,X(m.x-mw/2),Y(m.y-mh),mw*s,mh*s)});g.imageSmoothingEnabled=false;
      ultFx(X,Y,s);if(t<T2&&JB+BU.k!=='waru1')hero(me.x,me.y,me.dir,0,1,0,0,1,1,1);else if(t<T2){(U.sl||[]).forEach(z=>{const q=z.t/.26;if(q>1)return;g.save();g.translate(X(z.x),Y(z.y));g.rotate(z.an);const u=Math.max(2,Math.round(1.6*s)),Ln=95*s*Math.min(1,q*5+.4);[[2.6,'#2B1322'],[1.9,au],[.8,'#fff']].forEach(([m,col])=>{g.fillStyle=col;const n=Math.ceil(Ln/u);for(let j=-n;j<=n;j++){const f=1-Math.abs(j)/n,sg=((j+400)%22)/11,y=(sg<1?sg*2-1:3-sg*2)*7*s*(.4+.6*f),th=Math.round(m*3.8*Math.pow(f,.6)*(1-q*.5))*u;if(th>0)g.fillRect(j*u,Math.round((y-th/2)/u)*u,u,th)}});g.restore()});
        hero(me.x,me.y,me.dir,0,.85,au,0,1,1)}
      else{const q=clamp((t-T2)/.3,0,1);if(t<T3)glow(X(me.x),Y(me.y-14),(70-50*q)*s,'255,255,255',.7*q);hero(me.x,me.y-(t<T3?q*6:0),me.dir,0,1,0,0,1,1,1)}
      nums.forEach(q=>{const p=q.t/(q.l||.85),k=q.t<.07?.6+q.t/.07*.75:q.t<.16?1.35-(q.t-.07)/.09*.35:1;g.globalAlpha=p>.65?(1-p)/.35:1;txt(q.txt,X(q.x+q.vx*q.t),Y(q.y-26*(1-Math.pow(1-p,2.4))),11.5*q.s*k*s,q.col);g.globalAlpha=1})}
    if(t<T1+.15){/* 얼굴 나오는 장면: 네모 띠 대신 직업마다 다른 모양 (전사 베인 자국 · 성기사 햇살 · 궁수 나뭇잎 화살 · 마법사 마법 구름) */
      const inn=clamp(t/.2,0,1),out=clamp((t-T1+.08)/.2,0,1),B=Math.min(w,h*.62),k=inn<.7?inn/.7*1.14:1.14-.14*(inn-.7)/.3,cyy=h*.42,sp=cutShape(Math.floor(t*9)%3);
      g.save();g.globalAlpha=1-out;g.translate(w/2,cyy);g.imageSmoothingEnabled=false;const sw=B*1.16*k*(1+out*.5),shh=sw*sp.height/sp.width*(1-out*.75);g.drawImage(sp,-sw/2,-shh/2,sw,shh);
      if(fxOK(JB)&&t>.12){const f=Math.floor(t*10);[[-.4,-.25,.2],[.42,.2,.24],[-.3,.3,.15]].forEach(([a,b,c2],q)=>fxCell(JB,3,1+(f+q)%3,a*B,b*B,c2*B,c2*B))}
      const fa=SK.heroFace(Object.assign({},S.char,{cls:JB,color:au})),e=1-Math.pow(1-clamp((t-.06)/.26,0,1),4),fx0=w*.8*(1-e)-B*.03*t;
      if(fa){const fw=B*.86,fh=fw*fa.height/fa.width,by=Math.round(Math.sin(t*22))*B*.004;g.drawImage(fa,fx0-fw*.52,-fh*.52+by,fw,fh)}
      else if(art){/* 얼굴 그림이 없으면 들판 캐릭터를 크게 */const k2=B*.95/art.h,row=t<.55?'idle':'ult',fr=t<.55?0:Math.min(3,Math.floor((t-.55)/.16));g.drawImage(art.im,fr*art.w,N.H.rows.indexOf(row)*art.h,art.w,art.h,fx0-art.w*k2/2,B*.34-art.ft*k2,art.w*k2,art.h*k2)}
      if(t>.3){const q=clamp((t-.3)/.14,0,1),px=Math.min(B*.115,48*DPR)*(2.2-1.2*q);g.rotate(-.05);g.globalAlpha=q*(1-out);txt(BU.n,0,B*.42,px,'#FFE66B')}g.restore()}}
  /* 얼굴 뒤 모양: 124×92점으로 그려서 크게 늘려요 → 가장자리가 얼굴 그림과 같은 도트. v = 흔들리는 그림 3장 */
  const CUT={};function cutShape(v){if(CUT[v])return CUT[v];const W=124,H2=92,o=tk.cv(W,H2),R2=tk.rng(77+v*31),J=n=>(R2()-.5)*n;let P=[];
    if(JB==='war'){const up=[],dn=[];for(let i=0;i<=15;i++){const x=-58+i*116/15,k=Math.pow(Math.max(0,1-Math.pow(x/60,2)),.6)*27,sl=-x*.16,tt=i%2?8:0;up.push([x+J(3)-(i%2?5:0),sl-k-tt+J(3)]);dn.push([x+J(3)+(i%2?5:0),sl+k+tt+J(3)])}P=[[-61,11],...up.slice(1,-1),[61,-11],...dn.slice(1,-1).reverse()]}
    else if(JB==='pal'){for(let i=0;i<36;i++){const a=i/36*TAU+v*.03,k=i%2?.7:i%4?.9:1.06;P.push([Math.cos(a)*56*k,Math.sin(a)*41*k])}}
    else if(JB==='arc'){const T2_=[[60,0],[40,-13],[22,-25],[2,-32],[8,-24],[-14,-31],[-34,-33],[-24,-23],[-46,-25],[-59,-20],[-44,-12],[-54,-6]];P=[...T2_,...T2_.slice(1).reverse().map(([x,y])=>[x+2,-y])].map(([x,y])=>[x+J(2.5),y+J(2.5)])}
    else for(let i=0;i<90;i++){const a=i/90*TAU,k=.8+.17*Math.abs(Math.sin(a*4.5+v*.12))+.05*Math.sin(a*2+v);P.push([Math.cos(a)*57*k,Math.sin(a)*42*k])}
    const lay=(k,col,dx,dy)=>{const m=tk.cv(W,H2);m[1].beginPath();P.forEach(([x,y])=>m[1].lineTo(W/2+x*k+dx,H2/2+y*k+dy));m[1].fill();const d=m[1].getImageData(0,0,W,H2),n=parseInt(col.slice(1),16);for(let i=0;i<d.data.length;i+=4){const on=d.data[i+3]>120;d.data[i]=n>>16;d.data[i+1]=n>>8&255;d.data[i+2]=n&255;d.data[i+3]=on?255:0}m[1].putImageData(d,0,0);return m[0]};
    const ol=lay(1,'#1B0B24',0,0);[[-2,0],[2,0],[0,-2],[0,2],[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([x,y])=>o[1].drawImage(ol,x,y));
    o[1].drawImage(lay(1,SC2[1],0,0),0,0);o[1].drawImage(lay(.93,sh(au,.62),0,0),0,0);o[1].drawImage(lay(.8,sh(au,.92),0,0),0,0);o[1].drawImage(lay(.55,sh(au,1.35),0,0),0,0);
    /* 안쪽 무늬 */o[1].globalCompositeOperation='source-atop';for(let i=0;i<16;i++){o[1].fillStyle=i%3?sh(au,1.5):'#FFFFFF';const y=Math.round(H2/2+J(66)),x=Math.round(W/2+J(104)),L=Math.round(6+R2()*15);if(JB==='war'||JB==='arc')o[1].fillRect(x,y,L,1);else if(JB==='pal'){const a=i/16*TAU+v*.03;for(let r=26;r<40;r++)o[1].fillRect(Math.round(W/2+Math.cos(a)*r*1.3),Math.round(H2/2+Math.sin(a)*r*.95),1,1)}else{o[1].fillRect(x-1,y,3,1);o[1].fillRect(x,y-1,1,3)}}
    return CUT[v]=o[0]}
  /* 도트로 찍는 둥근 물결과 빛기둥 */
  function pxRing(x,y,rx,ry,col,s,th){const u=Math.max(2,Math.round(1.45*s)),n=Math.max(12,Math.ceil(TAU*Math.max(rx,ry)/u)),z=u*Math.max(1,Math.round(th||1));g.fillStyle=col;for(let j=0;j<n;j++){if(j%19>13)continue;const a=j/n*TAU;g.fillRect(Math.round((x+Math.cos(a)*rx-z/2)/u)*u,Math.round((y+Math.sin(a)*ry-z/2)/u)*u,z,z)}}
  /* 하늘에서 좁게 내려와 바닥에서 넓어지는 빛. q=0→1 사라짐 */
  function lightCol(x,y,w,q,s,cols){const u=Math.max(2,Math.round(1.45*s)),n=Math.ceil(Math.min(y+u,w*7)/u),al=g.globalAlpha,b=Math.ceil(w*.34/u);for(let j=-b;j<n;j++){const k=Math.max(0,j/n),wv=.9+.1*Math.sin(j*.3-U.t*26),hw=w*(1-q*.8)*(j<0?Math.sqrt(1-j*j/(b*b)):.12+.88*Math.pow(1-k,1.5))*(j<0?.9+.1*Math.sin(-U.t*26):wv);[[cols[0],1],[cols[1],.72],[cols[2],.4]].forEach(([c2,m])=>{if(j<-b*m)return;const h2=Math.round(hw*(j<0?Math.min(m,Math.sqrt(Math.max(0,m*m-j*j/(b*b)))/Math.max(.01,Math.sqrt(1-j*j/(b*b)))):m)/u)*u;if(!h2)return;g.globalAlpha=al*Math.max(0,1-k*1.05)*.95;g.fillStyle=c2;g.fillRect(Math.round(x/u)*u-h2,Math.round(y/u)*u-j*u,h2*2,u)})}g.globalAlpha=al}

  /* --- 조작 --- */
  const hit=e=>{e.preventDefault();hold=true;swing()},off=()=>{hold=false};const ab=$('.f2btn .a');ab.addEventListener('pointerdown',e=>{try{ab.setPointerCapture(e.pointerId)}catch(x){}hit(e)});['pointerup','pointercancel','lostpointercapture'].forEach(k=>ab.addEventListener(k,off));
  $('.f2btn .r').addEventListener('pointerdown',e=>{e.preventDefault();roll()});sbs.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}if(scd[i]>0||mode!=='fight'){cast(i);return}hs={i,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),dv:null,get on(){return !!this.dv||performance.now()-this.t>200}}});
    b.addEventListener('pointermove',e=>{if(!hs||hs.id!==e.pointerId)return;const dx=e.clientX-hs.x,dy=e.clientY-hs.y,d=Math.hypot(dx,dy);if(d>14){const k=Math.min(1,d/60)/d;hs.dv=[dx*k,dy*k]}else if(hs.dv&&d<8)hs.dv=null});
    const up=(e,no)=>{if(!hs||hs.id!==e.pointerId)return;const h=hs;hs=null;if(!no)cast(i,h.dv)};b.addEventListener('pointerup',e=>up(e));b.addEventListener('pointercancel',e=>up(e,1))});pbn.addEventListener('pointerdown',e=>{e.preventDefault();potion()});ub.addEventListener('pointerdown',e=>{e.preventDefault();if(me.ult<100){snd('click');say('때리거나 피하면 ⚡가 차올라!',1600,pnm())}else if(mode!=='fight')say('몬스터를 만나면 쓸 수 있어!',1600,pnm());else ult()});
  c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/SC/Z+cx,y=(e.clientY-r.top)/SC/Z+cy;if(mode==='fight'){const m=near(x,y+8,16);if(m){me.ang=Math.atan2(m.y-me.y,m.x-me.x);swing();return}}if(mode!=='busy')route=[x,y]});
  {const joy=$('.f2joy'),kn=joy.querySelector('i');let id=null,jx=0,jy=0;const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-jx,dy=e.clientY-jy;const d=Math.hypot(dx,dy),m=34;/* 손가락이 멀리 가면 가운데도 따라와서, 반대로 살짝만 당겨도 바로 돌아서요 */if(d>m){dx=dx/d*m;dy=dy/d*m;jx=e.clientX-dx;jy=e.clientY-dy}kn.style.transform=`translate(${dx}px,${dy}px)`;const q=Math.min(d,m),v=clamp(q/18,.5,1);jv=q>6?[dx/q*v,dy/q*v]:null};
    joy.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{joy.setPointerCapture(id)}catch(x){}const r=joy.getBoundingClientRect();jx=r.left+r.width/2;jy=r.top+r.height/2;mv(e)});joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==id)return;id=null;jv=null;kn.style.transform=''};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up);joy.addEventListener('lostpointercapture',up)}
  const kd=e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(/^Arrow| /.test(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==='x'||k==='Shift')roll();if(k==='z'||k==='Enter')ult();if(k==='1')cast(0);if(k==='2')cast(1);if(k==='3')potion();if(k==='m')$('.f2snd').click()},ku=e=>{delete keys[e.key.length===1?e.key.toLowerCase():e.key]},vis=()=>{hold=false;hs=null;Object.keys(keys).forEach(k=>delete keys[k]);last=performance.now()};
  addEventListener('keydown',kd);addEventListener('keyup',ku);document.addEventListener('visibilitychange',vis);
  /* 소리: 위쪽 줄 🔊 과 같은 설정(sndBtn)을 눌러서 두 버튼이 늘 같게 */
  const sb=$('.f2snd'),sPaint=()=>{const v=!!(window.SKSound&&SKSound.on);sb.innerHTML=v?'🔊<small>소리 켜짐</small>':'🔇<small>소리 꺼짐</small>';sb.classList.toggle('off',!v);sb.setAttribute('aria-pressed',v);sb.setAttribute('aria-label',v?'소리 끄기':'소리 켜기')};sPaint();
  /* 아이폰은 다른 손가락이 조이스틱을 누르고 있으면 click이 안 와서 pointerup으로 받아요 */
  const tap=(b,fn)=>{let at=0;const go=()=>{if(performance.now()-at<400)return;at=performance.now();fn()};b.addEventListener('pointerup',go);b.addEventListener('click',go)};
  tap(sb,()=>{sb.blur();if(!window.SKSound)return;const m=document.getElementById('sndBtn');if(m)m.click();else SKSound.toggle();sPaint();if(SKSound.on){try{SKSound.bgm('x:들판 '+C.n)}catch(e){}}});
  tap($('.f2x'),()=>{if(paused||me.ko)return;paused=true;const m=document.createElement('div');m.className='f2ask';m.innerHTML=`<div><b>마을로 돌아갈까요?</b><p>여기까지 온 칸과 받은 🍪는 그대로 남아요.</p><button type="button" class="y">계속 싸우기</button><button type="button" class="n">마을로</button></div>`;wrap.appendChild(m);m.querySelector('.y').onclick=()=>{m.remove();paused=false;last=performance.now()};m.querySelector('.n').onclick=()=>{m.remove();end(false,1)}});
  function stop(){run=false;if(ro)ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',vis);try{SKSound.boost(0);SKSound.bgm(null)}catch(e){}}
  function end(ko,quit){if(!run)return;stop();box.classList.add('out');setTimeout(()=>{box.remove();fin({done:cur>=n,ko:!!ko,quit:!!quit,ck:got,kills:kills.n,xp:kills.xp,best,left:n-cur})},320)}
  try{SKSound.boost(1);SKSound.bgm('x:들판 '+C.n)}catch(e){}
  /* 소리 버튼 자리 알려 주기: 꺼져 있으면 갈 때마다, 켜져 있으면 처음 한 번 */
  {const ad3=F.adv(S),off=!(window.SKSound&&SKSound.on);if(off||!ad3.snt)setTimeout(()=>{if(!run||mode==='fight')return;if(!off){ad3.snt=1;A().save()}say(off?'소리가 꺼져 있어! 오른쪽 위 🔇 버튼을 누르면 켜져.':'소리는 오른쪽 위 🔊 버튼으로 끄고 켤 수 있어!',4200)},off?600:4300)}
  requestAnimationFrame(t=>{last=t;loop(t)});
  V._f2={me,nodes,get mobs(){return mobs},get mode(){return mode},get U(){return U},get cur(){return cur},swing,roll,ult,cast,potion,sArea,scd,SK2,get bag(){return bag},addU,go:(x,y)=>{route=[x,y]},set hold(v){hold=v},set jv(v){jv=v}}})};

/* ---------- 나가기: 이야기 여는 장면 → 들판 → 돌아온 창 ---------- */
F.start=async function(){const a=A(),S=a.S,st=F.state();if(V.busy)return;if(st!=='go'&&st!=='again'){V.snd('warn');a.toast(F.why(st));return}
  const H=N.H;if(!H.st(S).job){H.pick(ok=>{if(ok)F.start();else a.render()});return}
  if(!(V._tk&&V._tk.gv())){a.toast('들판 그림을 불러오는 중이에요. 잠깐 뒤에 다시 눌러 주세요');return}
  V.busy=1;try{const t=a.TODAY(),ad=F.adv(S),P=F.at(ad.pos),ch=V.story[P.ch-1],evs=[];for(let i=P.i;i<V.chLen;i++){evs.push({ty:F.type(i),i});if(F.type(i)==='story')break}
    const d=ad.log[t]=ad.log[t]||{ck:0,egg:0,tr:0},f=d.f=d.f||{n:0,tr:0};f.tr++;const lv0=H.lv(H.st(S).xp).lv,HB=H.battle(S);let xpGot=0;const gx=n=>{xpGot+=n;H.add(S,n)};if(!f.sx){f.sx=1;gx(Math.min(H.xp.studyMax,F.checks(S,t)*H.xp.study))}const pg=ad.pg[ch.ch]=ad.pg[ch.ch]||[];
    if(pg.indexOf(0)<0){pg.push(0);a.save();await V.vnScene(ch,0,{btn:'⚔️ 모험 시작!'})}a.save();
    const b=Math.floor((P.ch-1)/3),give=n=>{d.ck=(+d.ck||0)+n;return n};
    const r=await V.field2({hero:HB,bag:H.st(S).bag,onPot:n=>{H.st(S).bag=n;f.pt=(f.pt||0)+1;a.save()},hp:Math.min(3,ad.ko||0)+HB.c.hp,ch:P.ch,lap:P.lap,i0:P.i,evs,pow:F.power(S,t),crit:.01*(+ad.eq.c||0),ult0:Math.min(F.ultStudyMax,F.checks(S,t)*F.ultStudy),
      onNode:async e=>{let ck=give(F.ck[e.ty]+(e.ty==='item'||e.ty==='story'?0:b));gx((H.xp.node[e.ty]||0)+(e.xp||0));f.n++;f.best=Math.max(f.best||0,e.best||0);
        if(e.ty==='story'){const k=Math.floor(e.i/6)+1;if(pg.indexOf(k)<0)pg.push(k);f.ok=1;ck+=give(F.ck.done);if(e.i===V.chLen-1){ad.clr=ad.clr||{};if(!ad.clr[ch.ch]){ad.clr[ch.ch]=t;ck+=give(F.ck.clear);f.clr=1}}ad.pos++;a.save();if(!P.lap)await V.vnScene(ch,Math.min(k,ch.pages.length-1),{rew:'🍪 +'+ck,btn:'계속 가기 ▶'});return ck}
        ad.pos++;a.save();return ck}});
    gx(r.xp||0);if(r.ko)ad.ko=(ad.ko||0)+1;else if(r.done)ad.ko=0;a.save();const m=document.createElement('div');m.className='modal';const left=Math.max(0,F.tries-f.tr),L1=H.lv(H.st(S).xp),up=L1.lv-lv0,td=H.todo(S),often=r.ko&&ad.ko>=2,gt=H.grow(S);if(up)setTimeout(()=>V.snd('full'),500);
    m.innerHTML=`<div class="card f2end"><div class="f2e">${r.done?(f.clr?'👑':'🏆'):r.ko?'💪':'🏘️'}</div><h3>${r.done?(f.clr?E(ch.t.split(' · ')[0])+' 완료!':'오늘 모험 완료!'):r.ko?'아깝다! 거의 다 왔어요':'마을로 돌아왔어요'}</h3>
      <div class="f2s"><span>🍪<b>+${r.ck}</b></span><span>👾<b>${r.kills}</b>마리</span><span>🔥<b>${r.best}</b>콤보</span></div>
      <div class="f2lv${up?' up':''}"><b>${up?`🎉 레벨 업! Lv.${L1.lv}`:`${HB.J.ic} Lv.${L1.lv}`}</b><i class="bar"><i style="width:${L1.max?100:L1.cur/L1.need*100}%"></i></i><small>경험치 +${Math.round(xpGot)}${L1.max?'':` (${L1.cur}/${L1.need})`}</small></div>
      <p class="small">${r.done?(f.clr?'칭호 <b>🏇 먼저 간 기사</b>를 받았어요. 내일은 다음 장이 시작돼요!':'이야기가 한 쪽 열렸어요. 내일 공부하고 또 만나요!'):left?`${r.ko?'다음엔 ❤️를 더 가지고 시작해요. ':''}남은 ${r.left}칸부터 다시 할 수 있어요. (오늘 ${left}번 남음)`:`오늘 도전은 끝! 내일 남은 칸부터 이어서 가요.${r.ko?' ❤️도 더 가지고 시작해요.':''}`}</p>
      ${often?`<div class="f2grow"><b>🏠 집에서 강해지고 오면 훨씬 쉬워요!</b><small>${gt.t}</small></div>`:''}${r.ko&&!H.st(S).bag&&left?'<p class="small">🧪 HP 포션을 챙겨 가면 한결 쉬워요.</p>':''}${often||td?`<button class="btn gold" type="button" data-grow>${td?`🏠 내 집에서 점수 ${td}점 찍기`:'🏠 집에 가서 강해지기'}</button>`:''}${!r.done&&left?'<button class="btn'+(often?' ghost':'')+'" type="button" data-again>🎒 준비하고 다시 도전</button>':''}<button class="btn ${!r.done&&left?'ghost':''}" type="button" data-x>좋아요</button></div>`;
    a.phone.appendChild(m);V.busy=0;m.querySelector('[data-x]').onclick=()=>{m.remove();a.render()};{const q=m.querySelector('[data-grow]');if(q)q.onclick=()=>{V.snd('click');m.remove();H.goHome();H.sheet(H.grow(S).tab)}}const g=m.querySelector('[data-again]');if(g)g.onclick=()=>{m.remove();H.prep()}
  }catch(e){console.error(e);const b=document.querySelector('.f2');if(b)b.remove();a.toast('앗, 들판에서 문제가 생겼어요. 다시 눌러 주세요');a.render()}finally{V.busy=0}};
F.why=st=>({lock:'오늘 공부를 체크하면 열려요',box:'🎁 마무리 상자까지 열면 들어갈 수 있어요',done:'오늘 모험은 끝! 내일 또 만나요',tired:'오늘 도전은 끝! 내일 남은 칸부터 이어서 가요'}[st]||'');

/* ---------- [오늘]·망루 성에 나오는 들판 카드, 장비 강화 ---------- */
F.card=function(book){const a=A(),S=a.S,st=F.state(),P=F.at(F.adv(S).pos),ch=V.story[P.ch-1],C=CH[P.ch],on=st==='go'||st==='again',left=6-P.i%6,boss=P.i>=24;
  return `<div class="card f2card ${on?'on':''}"><button type="button" class="f2go" ${/^(lock|box)$/.test(st)?'data-todo':'data-f2="go"'}><span class="ic">${st==='done'?'✅':on?'⚔️':'🔒'}</span><span class="tx"><b>모험 들판 <small>${E(ch.t.split(' · ')[0])} ${P.i}/${V.chLen}칸</small></b><i class="bar"><i style="width:${P.i/V.chLen*100}%"></i></i>
     <small>${st==='go'?(boss?`👑 오늘은 ${E(josa(C.n,'이','가'))} 기다려요!`:`${P.lap?'이야기를 끝까지 봤어요! 새 이야기를 준비하고 있어요. ':''}이야기 돌까지 ${left}칸! 몬스터를 물리치고 🍪를 받아요`):st==='again'?`남은 ${left}칸 다시 도전! (${F.tries-F.day(S,a.TODAY()).tr}번 남음)`:F.why(st)}</small></span>${on?'<span class="pill">모험하기</span>':st==='lock'?'<span class="pill f2todo">📋 체크하러 가기</span>':st==='box'?'<span class="pill f2todo">🎁 열러 가기</span>':''}</button>
     <button type="button" class="f2eq" data-f2="go">${(()=>{const H=N.H,x=H.st(S),o=H.of(S),n=H.todo(S);return x.job?`🎒 출발 준비 · ${o.J.ic} <b>Lv.${o.lv} ${o.J.n}</b> · 🧪 ${x.bag}${n?` · 찍을 점수 <b>${n}점</b>`:''} ›`:'⚔️ <b>내 직업 고르기</b> (궁수·전사·성기사·마법사) ›'})()}</button>${book?'<button type="button" class="f2eq" data-book>📖 <b>히어로 일지</b> 읽기 ›</button>':''}</div>`};
F.bind=function(root){root.querySelectorAll('[data-f2]').forEach(b=>b.onclick=()=>{V.snd('click');A().phone.querySelectorAll('.sheet').forEach(x=>x.remove());N.H.prep()});root.querySelectorAll('[data-todo]').forEach(b=>b.onclick=()=>{V.snd('click');N.toTodo()})};/* 공부 전에도 열려요. [출발]만 잠겨요 */
F.gearSheet=()=>N.H.sheet('eq');

const css=`.f2{position:fixed;inset:0;z-index:60;background:#1B1230;display:flex;justify-content:center;animation:vfin .3s}.f2.out{opacity:0;transition:opacity .3s}.f2~.modal{z-index:70}.f2lv{width:100%;background:#F3EEFF;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:4px;color:#2B1D16}.f2lv.up{background:#FFE9A6;animation:f2p2 .5s}@keyframes f2p2{0%{transform:scale(.8)}60%{transform:scale(1.06)}}.f2lv .bar{display:block;height:9px;border-radius:5px;background:rgba(0,0,0,.13);overflow:hidden}.f2lv .bar>i{display:block;height:100%;background:linear-gradient(90deg,#9B7BFF,#6B4FD8)}.f2btn .u em{position:absolute;top:-8px;left:-14px;font-style:normal;font-size:14px;background:#2B1322;color:#fff;border-radius:999px;padding:3px 8px;white-space:nowrap}.f2btn .u em.hot{background:#E2453C;font-size:17px}.f2btn .u em[hidden]{display:none}
.f2in{position:relative;width:100%;max-width:560px;height:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.f2in canvas{display:block}
.f2top{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:8px}.f2x,.f2snd{flex:none;height:46px;border:2px solid rgba(255,255,255,.75);border-radius:16px;background:rgba(27,18,48,.82);color:#fff;font:inherit;font-weight:900;font-size:15px;cursor:pointer;touch-action:manipulation;white-space:nowrap}.f2x{padding:0 13px}.f2snd{width:58px;padding:0;font-size:18px;line-height:1.1;margin-left:auto}.f2snd small{display:block;font-size:11px;font-weight:800;margin-top:2px}.f2snd.off{background:#C8372D;border-color:#FFE27A}
.f2h{font-size:15px;letter-spacing:-2px;min-width:0;word-break:break-all;line-height:1.15;background:rgba(27,18,48,.72);border-radius:999px;padding:7px 11px}.f2d{position:absolute;right:8px;top:calc(60px + env(safe-area-inset-top,0px));display:flex;gap:3px;pointer-events:none}.f2d i{font-style:normal;width:23px;height:23px;border-radius:50%;display:grid;place-items:center;font-size:12px;background:rgba(27,18,48,.72)}.f2d i.ok{background:#4CAF50}
.f2w{position:absolute;right:8px;top:calc(88px + env(safe-area-inset-top,0px));background:rgba(27,18,48,.72);color:#fff;border-radius:999px;padding:3px 10px;font-size:13.5px;font-weight:800;pointer-events:none}.f2w[hidden]{display:none}
.f2boss{position:absolute;left:14px;right:14px;top:calc(84px + env(safe-area-inset-top,0px));color:#fff;text-shadow:0 2px 0 #2B1322,0 0 6px #2B1322}.f2boss b{font-size:16px}.f2boss div{position:relative;height:16px;border:3px solid #2B1322;border-radius:9px;background:#4A2B44;overflow:hidden}.f2boss i,.f2boss em{position:absolute;left:0;top:0;bottom:0;width:100%}.f2boss em{background:#FFE9A6;transition:width .6s .15s;z-index:0}.f2boss i{background:linear-gradient(#FF8A6E,#D92F3C);z-index:1}
.f2boss[hidden],.f2combo[hidden],.f2say[hidden],.f2act[hidden]{display:none}
.f2combo{position:absolute;right:16px;top:26%;text-align:center;color:#fff;font-weight:900;transform:rotate(-6deg);text-shadow:0 3px 0 #2B1322,2px 0 0 #2B1322,-2px 0 0 #2B1322,0 -2px 0 #2B1322}.f2combo b{display:block;font-size:46px;line-height:1;color:#FFE27A}.f2combo.hot b{color:#FF7A4A;font-size:58px}.f2combo span{font-size:16px}.f2combo.p{animation:f2p .16s}@keyframes f2p{0%{transform:rotate(-6deg) scale(1.5)}}
.f2say{position:absolute;left:50%;transform:translateX(-50%);top:calc(130px + env(safe-area-inset-top,0px));width:max-content;max-width:88%;background:rgba(255,250,240,.95);border:2px solid #3A2418;border-radius:14px;padding:7px 12px;font-size:14.5px;line-height:1.35;pointer-events:none;color:#2B1D16}.f2say b{color:#6B4FD8;margin-right:6px}
.f2joy{position:absolute;left:18px;bottom:calc(30px + env(safe-area-inset-bottom,0px));width:122px;height:122px;border-radius:50%;background:rgba(255,255,255,.2);border:3px solid rgba(255,255,255,.5);display:grid;place-items:center;touch-action:none}.f2joy i{width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.88);box-shadow:0 3px 0 rgba(0,0,0,.25)}
.f2btn{position:absolute;right:12px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:166px;height:262px;pointer-events:none;transition:opacity .2s}.f2btn.off{opacity:.15}.f2btn.off button{pointer-events:none}.f2btn button{position:absolute;border:0;border-radius:50%;color:#fff;font:inherit;font-weight:900;cursor:pointer;touch-action:none;display:grid;place-items:center;padding:0;pointer-events:auto;-webkit-tap-highlight-color:transparent}.f2btn button:active{transform:scale(.92)}.f2btn span{display:flex;flex-direction:column;align-items:center;font-size:27px;line-height:1}.f2btn small{font-size:12.5px;margin-top:3px;text-shadow:0 1px 2px #000}
.f2btn .a{right:0;bottom:0;width:94px;height:94px;background:radial-gradient(circle at 38% 30%,#FF9A8C,#E23F3F);box-shadow:0 5px 0 #8E1F2A}.f2btn .a span{font-size:36px}.f2btn .r{right:104px;bottom:0;width:58px;height:58px;background:radial-gradient(circle at 38% 30%,#8FD3FF,#2F7FD0);box-shadow:0 4px 0 #1A4C86}.f2btn .r span{font-size:22px}.f2btn .u{right:2px;bottom:174px;width:76px;height:76px;background:#4A3A6A;box-shadow:0 4px 0 #241A3A;filter:saturate(.6)}
.f2btn .s{width:64px;height:64px;background:radial-gradient(circle at 38% 30%,#C9B4FF,#7A55E0);box-shadow:0 4px 0 #43298C}.f2btn .s0{right:92px;bottom:67px}.f2btn .s1{right:22px;bottom:103px;background:radial-gradient(circle at 38% 30%,#FFD98A,#E08A1F);box-shadow:0 4px 0 #8A4A0A}.f2btn .p{right:98px;bottom:140px;width:54px;height:54px;background:radial-gradient(circle at 38% 30%,#A9F0B4,#2FA35A);box-shadow:0 4px 0 #17663A}.f2btn .p span{font-size:21px}.f2btn .p.none{filter:grayscale(.8);opacity:.7}
.f2btn .cd{position:absolute;inset:0;border-radius:50%;pointer-events:none}.f2btn .s em,.f2btn .p em{position:absolute;top:-7px;right:-5px;font-style:normal;font-size:13px;background:#2B1322;color:#fff;border-radius:999px;padding:2px 7px}.f2btn em[hidden]{display:none}.f2btn .s.rdy{animation:f2r .45s}@keyframes f2r{40%{transform:scale(1.16);box-shadow:0 0 20px 6px #fff}}
.f2btn .lit{z-index:3;animation:f2l .55s infinite alternate!important;filter:none!important}.f2btn .lit::after{content:attr(data-tip);position:absolute;right:50%;transform:translateX(50%);top:-29px;background:#FFE27A;color:#2B1322;border:2px solid #2B1322;border-radius:999px;padding:3px 9px;font-size:14px;white-space:nowrap;pointer-events:none}.f2btn .s0.lit::after{right:calc(100% + 9px);top:18px;transform:none}.f2btn .lit em{display:none}.f2btn.pullon .u.full{animation:none;filter:saturate(.55) brightness(.85)}@media(prefers-reduced-motion:reduce){.f2btn .lit{animation:none!important;box-shadow:0 0 0 5px #fff,0 0 24px 10px #FFD84A!important}}@keyframes f2l{from{box-shadow:0 0 0 3px #fff,0 0 12px 4px #FFE27A}to{box-shadow:0 0 0 6px #fff,0 0 30px 13px #FFD84A;transform:scale(1.1)}}
.f2btn svg{position:absolute;inset:0;transform:rotate(-90deg)}.f2btn circle{fill:none;stroke:rgba(0,0,0,.35);stroke-width:7}.f2btn .g{stroke:#FFD84A;stroke-dasharray:220;stroke-dashoffset:220;transition:stroke-dashoffset .2s}.f2btn .u.full{background:radial-gradient(circle at 38% 30%,#FFF0A0,#F79A1F);filter:none;animation:f2u .7s infinite alternate}@keyframes f2u{to{box-shadow:0 4px 0 #8A4A0A,0 0 26px 8px #FFD84A;transform:scale(1.08)}}
.f2ask{position:absolute;inset:0;background:rgba(20,10,35,.6);display:grid;place-items:center}.f2ask div{background:#FFFAF0;border:3px solid #3A2418;border-radius:18px;padding:18px;width:min(300px,86%);text-align:center;color:#2B1D16}.f2ask p{font-size:14px;margin:6px 0 12px}.f2ask button{width:100%;min-height:48px;border-radius:14px;border:2px solid #3A2418;font:inherit;font-weight:900;margin-top:6px;cursor:pointer;background:#fff;color:#2B1D16}.f2ask .y{background:linear-gradient(#FFE27A,#F7A531)}
.f2end{max-width:340px;text-align:center;align-items:center}.f2end .btn{width:100%}.f2grow{width:100%;background:#FFF1C9;border:2px solid #E9A93C;border-radius:12px;padding:9px 11px;color:#2B1D16}.f2grow>b,.f2grow small{display:block}.f2grow small{font-size:13.5px;line-height:1.45;margin-top:3px}.f2e{font-size:54px;line-height:1}.f2s{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%}.f2s span{background:#FFF7E0;border:2px solid #E7D2A4;border-radius:12px;padding:8px 2px;font-size:13px}.f2s b{display:block;font-size:20px}
.f2card{padding:0!important;gap:0!important;overflow:hidden}.f2go{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;font:inherit;text-align:left;padding:12px;cursor:pointer;color:inherit}.f2go .ic{font-size:30px}.f2go .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.f2go small{font-size:12.5px;font-weight:500;opacity:.85}.f2go .bar{display:block;height:9px;border-radius:5px;background:rgba(0,0,0,.13);overflow:hidden}.f2go .bar>i{display:block;height:100%;background:linear-gradient(90deg,#FFD84A,#F7A531)}
.f2todo{background:#FF7A2F!important;color:#fff!important;white-space:nowrap;flex:none}.f2card.on{background:linear-gradient(135deg,#5B3B8C,#2F2A6B)!important;color:#fff}.f2card.on .bar{background:rgba(255,255,255,.22)}.f2eq{border:0;border-top:1px dashed rgba(120,90,60,.4);background:rgba(255,255,255,.06);font:inherit;font-size:13px;min-height:44px;color:inherit;cursor:pointer;width:100%}`;
const el=document.createElement('style');el.textContent=css;document.head.appendChild(el);
})();
