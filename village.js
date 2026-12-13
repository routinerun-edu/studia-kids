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
 {ch:1,from:'2026-12-01',zone:1,t:'1장 · 꺼진 등불',pages:[
  '눈이 펑펑 내린 아침, 햇살 마을 광장의 등불 하나가 꺼져 있었어요. 별빛 마스터가 말했어요. "{name}, 꾸준 기사단에 온 걸 환영해. 오늘부터 너는 등불지기란다."',
  '길가 나무 뒤에서 얼음 슬라임들이 튀어나왔어요. 몸에서 잿빛 김이 났어요. {pet}이(가) 꼬리를 흔들며 앞장섰어요. "공부한 빛으로 길을 비춰 보자!"',
  '첫 번째 햇살 조각을 찾았어요! 조각을 등불에 넣자 광장이 다시 환해졌어요. 마을 사람들이 창문을 열고 손을 흔들었어요.',
  '돌다리에서 눈보라 박쥐 떼가 속삭였어요. "이따 해… 내일 해…" 하지만 매일 조금씩 쌓은 궁극기가 반짝이자 박쥐들이 놀라 날아갔어요.',
  '언덕 꼭대기에서 오래된 쪽지를 주웠어요. "그늘 군단의 겨울 장군이 달의 마지막 토요일 밤, 망루 성문으로 온다." 쪽지 끝에 커다란 왕관 그림자가 그려져 있었어요.',
  '{name}은(는) 마지막 햇살 조각으로 등불을 모두 켰어요. 별빛 마스터가 북쪽 숲을 바라보며 말했어요. "숲 끝 나무들이 요즘 자꾸 졸고 있구나. 다음 달엔 거기로 가 보자." (1장 끝)']},
 {ch:2,from:'2027-01-01',zone:1,t:'2장 · 숲 끝의 꾸벅 나무',pages:[
  '새해 아침, 마을 끝 숲의 나무 몇 그루가 잿빛이 되어 꾸벅꾸벅 졸고 있었어요. 가까이 가니 "내일… 내일…" 하는 잠꼬대가 들렸어요.',
  '달빛 문 너머에서 부엉 사서 보리가 날아왔어요. "부엉. 그늘이 숲 끝부터 번지고 있단다. 등불 빛을 쬐어 주면 나무가 깨어나."',
  '{name}이(가) 공부한 빛을 꾸벅 나무에 비추자 잎이 초록으로 돌아왔어요. {pet}이(가) 신이 나서 나무 둘레를 뛰었어요.',
  '밤이 되자 나무 사이로 작은 그림자가 보였어요. 후드를 쓴 아이가 잿빛 씨앗을 뿌리며 흥얼거렸어요. "나중에, 나중에, 다 나중에~"',
  '아이가 떨어뜨린 씨앗 주머니에 이름이 적혀 있었어요. "미루." 주머니 안 쪽지에는 "가시덩굴 문이 닫히면 아무도 숲에 못 들어와"라고 쓰여 있었어요.',
  '숲 끝 나무가 모두 깨어났어요. 보리가 말했어요. "숲으로 들어가려면 가시덩굴 수호자를 만나야 해. 다음 달, 숲의 문 앞에서 보자." (2장 끝)']}
];
/* 이야기 속 건물 이름 (화면 이름은 그대로, 들어가기 버튼에 작은 글씨로) */
V.storyName={board:'등불 게시판',adv:'등불 꼬불길',raid:'망루 성문',boss:'기사단 훈련장',pet:'습관 알 둥지',post:'깃털 우체국',home:'등불지기의 집',rank:'새벽 달리기 광장'};
/* 그늘 번짐 · 오늘의 빛: 별빛 마스터 한마디 */
V.shadeTalk={stage:['','어라, 숲 끝 나무가 하품을 하네.','그늘이 조금 들어왔어. 등불 하나면 깨울 수 있단다.','{pet}이(가) 네 빛을 기다리고 있어.','언제 와도 괜찮아. 문은 늘 열려 있어.'],
  light:['','좋아, 한 번 더 켜면 숲 끝까지 깨어날 거야.','숲이 다 깨어났어!','오늘 {name}이(가) 마을을 지켰어.'],back:'돌아온 게 제일 용감한 거야.',rest:'지금은 포근이 지키는 쉼 시간이야. 푹 자렴.'};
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

const MW=192,MH=272;/* (옛 지도 크기, css에만 씀) 새 마을은 village-town.js */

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

/* ---------- 마을 화면은 village-town.js (아카데미아식 걷는 마을) ---------- */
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

/* village-town.js 가 쓰는 도우미 */
V.fill=fill;V.badge=badge;V.board=()=>boardSheet();V.hello=ms=>helloModal(ms);V.st=st;V.env=()=>A;V.snd=snd;V.esc=E;V.chName=chName;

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
