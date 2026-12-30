/* ===== 월말 보스 레이드 화면 (학생 앱) =====
 * 규칙·계산은 raid-engine.js(MR), 이 파일은 그리기와 서버 주고받기만 해요.
 * 정기 레이드: 매월 25일~말일, 혼자 하는 레이드 (MR.C.mraid, 아래 raidModal·openRaid).
 * 테스트: 선생님 화면 [테스트 레이드 열기] 또는 주소 뒤 ?raidtest=1 (기록·보상 없음). 여럿이 하는 옛 방식(openLive·sync·openBot)은 mraid.on=0 일 때만 써요 */
(function(){const ngOn=()=>!!(SK.NG&&SK.NG.on()),eggT=n=>ngOn()?`🍪 쿠키 <b>+${n}</b>`:`🥚 알 부화 가속 <b>+${n}점</b>`;/* 새 스터디아(12/30~): 알 부화 점수 상 → 🍪 */
const QS=new URLSearchParams(location.search);
const BOT_TEST=QS.has('raidtest');
const BOSS_TEST=QS.has('bosstest')||BOT_TEST;
window.MR_BRIEF=null;
let M=null;
const sNow=()=>M?(M.frz0||Date.now())+M.off:Date.now();   /* 시간 멈추기 중엔 판 시계가 서 있어요 (혼자 보스) */
const VV=()=>(M&&M.R&&M.R.V)||MR.C.v2;
const mmss=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const RD=()=>MR.C.mraid||{};const solo1=()=>!!RD().on;   /* 월말 레이드를 혼자 하는지 */
const e_=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const snd=(k)=>{try{window.SKSound&&SKSound.play(k)}catch(e){}};
const buzz=(p)=>{try{window.SKSound&&SKSound.buzz(p)}catch(e){}};
const HIT_IC=['🌫️','💣','☁️','⚡','🌀'];

/* 내 에너지(공격력): 그 달 1일~레이드 날 과목 공부 데미지 ÷ 10 */
function myEnergy(day){const A=window.SKAPP||{},st=A.S||{};if(!st.daily&&A.computeDaily)st.daily=A.computeDaily(st);return MR.energy(st.daily||{},day.slice(0,7)+'-01',day)}
window.mrEnergy=myEnergy;
const mdOf=d=>+d.slice(5,7)+'/'+ +d.slice(8,10);

/* [오늘] 탭 카드 */
function testInfo(){const b=window.MR_BRIEF,t=b&&b.test;if(!t||Date.now()>=t.close)return null;const id=(window.SKAPP&&SKAPP.UID)||'';if(!t.all&&!/^test/.test(id))return null;return t}
window.mrSoloHTML=function(){return window.MR?soloCards():''};
/* o.noSolo: 주간·월간 보스 빼기(v1은 보스전 탭에) · o.urgent: 대기실·전투·당일만 · o.always: 예고 기간 전에도 다음 레이드 카드 */
window.mrCardHTML=function(o){o=o||{};const S=window.SKAPP&&SKAPP.S;if(!window.MR||!S||!S.char)return '';let h='';const now=Date.now();
  if(BOT_TEST)h+=`<button class="card evcard mrcard" data-mr="bot" type="button"><b>🧪 테스트 레이드</b><div class="tiny">${solo1()?'월말 레이드를 바로 해 보기 (혼자 10분)':'가짜 친구 12명과 바로 시작 (20초 대기실 → 전투 10분)'} · 기록·보상 없음</div></button>`;
  const T=testInfo();if(T)h+=`<button class="card evcard mrcard" data-mr="test" type="button"><b>🧪 테스트 레이드 열림! 지금 입장하기</b><div class="tiny">${solo1()?'혼자 '+MR.C.battleMin+'분 · 아무 때나 입장':now<T.lb?'전투 시작까지 '+mmss(T.lb-now):now<T.be?'전투 중 · 남은 시간 '+mmss(T.be-now):'끝났어요 · 결과 보기'} · 보상 없음</div></button>`;
  if(!o.noSolo)h+=soloCards();
  const N=MR.next(now);if(!N)return h;if(now<N.t0-MR.C.notice*864e5&&!o.always)return h;if(o.urgent&&N.day!==SK.dayKey()&&now<N.t0)return h;
  const dd=Math.ceil((MR.msOf(N.day,0)-MR.msOf(SK.dayKey(),0))/864e5),en=myEnergy(solo1()||SK.dayKey()<N.day?SK.dayKey():N.day).en;
  const md=mdOf(N.day),when=solo1()?`${md}~${mdOf(N.end)}`:`${md}(토) ${MR.timeTxt()}`;
  if(now>=N.t0&&solo1()){const m=raidMine(N),left=raidLeft(N);
    h+=`<button class="card evcard mrcard" data-mr="live" type="button"><b>${m.win?'🏆 월말 레이드 처치 완료!':'🌑 월말 보스 레이드 열림!'}</b><div class="tiny">${e_(N.boss.n)} · 혼자 ${MR.C.battleMin}분 · ${mdOf(N.end)}까지 · 내 에너지 ⚡${en}${m.n?` · 최고 ${m.win?'처치':(m.pct||0)+'%'}`:''}</div><span class="mrgo">${left>0?`⚔️ 입장하기 (오늘 ${left}번 남음) ▶`:'오늘 도전 끝 · 기록 보기 ▶'}</span></button>`;return h}
  if(now>=N.t0){h+=`<button class="card evcard mrcard" data-mr="live" type="button"><b>${now<N.lb?'🌑 월말 레이드 대기실 열림!':now<N.be?'🌑 월말 보스 레이드 진행 중!':'🌑 월말 보스 레이드 끝!'}</b><div class="tiny">${e_(N.boss.n)} · 내 에너지 ⚡${en}</div><span class="mrgo">${now<N.be?'⚔️ 입장하기 ▶':'결과 보기 ▶'}</span></button>`;return h}
  const hint=dd>=6?'정체를 알 수 없는 그림자가 다가와요…':dd>=4?`보스 이름: ${N.boss.n}`:dd>=2?`지금까지 모은 내 에너지 ⚡${en} (공부할수록 스킬이 세져요)`:solo1()?`${when} 아무 때나 들어와서 혼자 ${MR.C.battleMin}분! 깨면 🥚 레어 펫 알을 받아요`:`오늘 ${MR.timeTxt()}! 대기실은 ${MR.timeTxt().replace('밤 ','')}, 전투는 ${MR.fightTxt().replace('밤 ','')}부터`;
  /* 아직 시간이 안 됐으면 [입장하기]는 회색: 누르면 경고음과 함께 언제 열리는지 알려 줘요 */
  h+=`<div class="card evcard mrcard mrinfo"><b>🌑 월말 보스 레이드 ${dd>0?'D-'+dd:'오늘'} · ${when}</b><div class="tiny">${e_(hint)}</div><div class="sbgo" style="display:flex;gap:6px;margin-top:8px"><button class="btn off" type="button" data-mr="soon" data-md="${md}" data-dd="${dd}">🔒 입장하기 · ${dd>0||solo1()?'D-'+dd:MR.timeTxt()}</button><button class="btn ghost" type="button" data-mr="info">📜 규칙 보기</button></div></div>`;return h};
window.mrBind=function(root){root.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{const k=b.dataset.mr;if(solo1()&&k==='bot'){const d=SK.dayKey(),I=MR.info(d,Date.now(),true);openRaid(I,true)}else if(solo1()&&k==='test'){const T=testInfo();if(T)openRaid(T,true)}else if(solo1()&&k==='live')raidModal(MR.live(Date.now()));else if(k==='bot')openBot();else if(k==='sw'||k==='sm')soloModal(k.slice(1));else if(k==='test')openLive(testInfo());else if(k==='live')openLive(MR.live(Date.now()));else if(k==='soon'){snd('warn');buzz([60,40,60]);toast2('🔒 아직 열리지 않았어요! '+b.dataset.md+(solo1()?'에 열려요':'(토) '+MR.timeTxt()+'에 대기실이 열려요')+(+b.dataset.dd>0?' (D-'+b.dataset.dd+')':''));b.animate&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:240})}else infoModal()})};
function infoModal(){const N=MR.next(Date.now());if(!N)return;if(solo1())return raidModal(N,true);const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="card" style="max-width:380px"><h3>🌑 월말 보스 레이드</h3><p class="small">${N.day.slice(5).replace('-','/')}(토) ${MR.timeTxt()} 대기실 → ${MR.fightTxt().replace('밤 ','')} 전투 10분. 반 친구들과 같이 ${e_(N.boss.n)}을(를) 쓰러뜨려요.</p>
  <ul class="small" style="padding-left:18px;margin:6px 0"><li>이번 달 공부 포인트가 <b>에너지(공격력)</b>가 돼요. 지금 내 에너지 ⚡${myEnergy(SK.dayKey()<N.day?SK.dayKey():N.day).en}</li><li>스킬 4개: ${MR.C.skills.map(s=>s.ic+' '+s.n).join(', ')}</li><li>보스가 반격해서 하트가 줄면 기절해요. 친구가 💖로 응원하면 일어나요</li><li>🌙 달빛도서관 꽃집에서 반 꽃 150송이를 모으면 <b>달빛 응원</b>으로 모두 공격 +5%</li><li>레이드는 점수·랭킹을 깎지 않아요</li></ul><button class="btn" type="button">알겠어요</button></div>`;
  (SKAPP.phone||document.body).appendChild(m);m.querySelector('button').onclick=()=>m.remove();m.onclick=ev=>{if(ev.target===m)m.remove()}}

/* ---------- 혼자 하는 월말 레이드 (12/26~) ----------
 * 매월 25일~말일 아무 때나 [입장하기]. 이 폰에서 엔진을 돌리고(botTick), 하루 MR.C.mraid.tries번까지 도전해서 그 달 가장 좋은 기록으로 상을 받아요.
 * 그 달 처음 잡으면 🧩 히든 알 조각 piece개(= 레어 펫 알 1개)를 한 번 줘요 (egg:1).
 * S.mraid[첫날] = {n:도전 횟수, days:{날:횟수}, win, pct, dm, title, egg}, 상은 S.coopWins['<날>#mr'] (알 부화 점수) */
function raidMine(I){const S=SKAPP.S||{};return (S.mraid||{})[I.id]||{}}
function raidLeft(I){return Math.max(0,(RD().tries||1)-(+((raidMine(I).days||{})[SK.dayKey()])||0))}
function raidMoonOn(){const L=((SKAPP.S||{}).libSrv)||{};return +L.goal>0&&+L.cls>=+L.goal}
function raidModal(I,info){if(!I){toast2('지금은 레이드 시간이 아니에요');return}const K=RD(),en=myEnergy(SK.dayKey()).en,open=!info&&Date.now()>=I.t0,mine=raidMine(I),left=raidLeft(I);
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="card sbmodal" style="max-width:380px"><div style="display:flex;gap:10px;align-items:center"><span data-spr="${I.boss.spr}" data-sc="5"></span><div><h3 style="margin:0">🌑 월말 보스 레이드</h3><b>${e_(I.boss.n)}</b><div class="tiny">${mdOf(I.day)}~${mdOf(I.end)} · 혼자 ${MR.C.battleMin}분</div></div></div>
  <p class="small" style="margin:8px 0 2px">내 에너지 <b>⚡${en}</b> · 공격력 ×${(Math.min(en,MR.C.enCap)/100).toFixed(1)} · 보스 체력 ${MR.mraidHp(en).toLocaleString()}</p>
  <ul class="small" style="padding-left:18px;margin:6px 0"><li>이번 달 공부 포인트가 <b>에너지(공격력)</b>예요. 공부를 많이 할수록 보스를 더 빨리 잡아요</li><li>불은 ◀ ▶로 피하고, 슬라임은 눌러서 처치!</li><li>하트가 다 없어져도 끝나지 않아요. 20초 뒤에 다시 일어나요</li><li>🥚 처음 깨면 <b>레어 펫 알 1개</b>! (한 달에 한 번${mine.egg?', 이번 달은 받았어요':''})</li><li>도전은 <b>하루 ${K.tries}번</b>, 가장 좋은 기록으로 상을 받아요</li><li>처치하면 ${ngOn()?'🍪 '+MR.C.egg+'개':'알 부화 +'+MR.C.egg+'점'}와 칭호, 못 잡아도 깎은 만큼 받아요. 기절 안 하고 처치·불 ${K.dodgeN}번 피하기·슬라임 ${K.slimeN}마리는 +${K.bonus}씩</li><li>🌙 반 꽃 150송이를 모으면 <b>달빛 응원</b>으로 공격 +5%${raidMoonOn()?' (켜졌어요!)':''}</li><li>레이드는 점수·랭킹을 깎지 않아요</li></ul>
  ${mine.n?`<p class="small">내 최고 기록 <b>${mine.win?'🏆 처치':(mine.pct||0)+'% 깎음'}</b></p>`:''}
  ${open?`<button class="btn" type="button" data-go ${left?'':'disabled'} style="width:100%">${left?`⚔️ 입장하기 (오늘 ${left}번 남음)`:'오늘 도전 끝'+(SK.dayKey()<I.end?'! 내일 또 와요':'! 다음 달에 만나요')}</button>`:''}<button class="btn ${open?'ghost':''}" type="button" data-x style="margin-top:6px;width:100%">${open?'닫기':'알겠어요'}</button></div>`;
  (SKAPP.phone||document.body).appendChild(m);SK.hydrate(m);m.onclick=ev=>{if(ev.target===m)m.remove()};m.querySelector('[data-x]').onclick=()=>m.remove();
  const g=m.querySelector('[data-go]');if(g)g.onclick=()=>{if(openRaid(I,false))m.remove()}}
function openRaid(I,test){const S=SKAPP.S,c=S.char||{},now=Date.now(),me=SKAPP.UID||'me',E=myEnergy(SK.dayKey());let en=E.en;
  if(test)en=Math.max(en,150);
  else{if(!MR.live(now)){toast2('레이드가 닫혔어요');return false}
    if(en<=0){snd('error');toast2('이번 달 공부 에너지가 없어요. 오늘 공부 체크를 하면 바로 생겨요!');return false}
    if(!raidLeft(I)){toast2('오늘 도전 '+RD().tries+'번을 다 했어요');return false}
    S.mraid=S.mraid||{};const o=S.mraid[I.id]=S.mraid[I.id]||{win:0,pct:0,dm:0,title:''};o.n=(+o.n||0)+1;o.days=o.days||{};o.days[SK.dayKey()]=(+o.days[SK.dayKey()]||0)+1;try{SKAPP.save()}catch(e){}}
  const R=MR.mraidCreate(I,{id:me,n:c.name||'나',c:c.color,a:c.animal,j:SK.CLS[c.cls]||c.job,en,fav:E.fav},now);if(raidMoonOn())MR.moon(R);
  base('bot',{id:R.id,lb:R.lb,be:R.be,boss:R.boss},true,{kind:'r',practice:!!test,pid:I.id});M.R=R;M.me=me;M.mr={I,test:!!test,saved:false};
  toast2(test&&E.en<150?`테스트: 내 에너지 ⚡${E.en} → 테스트용으로 150`:'월말 레이드! 3초 뒤 시작');
  M.bot=setInterval(botTick,250);botTick();return true}
/* 이번 판을 기록에 합치기: 처치·깎은 %·데미지·상은 두 도전 중 좋은 쪽 */
function raidSave(res,dm){if(!M||!M.mr||M.mr.test||M.mr.saved)return null;M.mr.saved=true;const S=SKAPP.S,I=M.mr.I,key=I.id+'#mr';S.mraid=S.mraid||{};S.coopWins=S.coopWins||{};
  const o=S.mraid[I.id]=S.mraid[I.id]||{n:1},W=MR.mraidReward(res);let g=dm>0?W.g:0;if(g===1)g=2;/* coopWins 값 1은 옛 '참가' 표시라 다르게 세요 */
  const was=+S.coopWins[key]||0;let egg=0;if(res.win){o.win=1;o.title=I.boss.title;if(!o.egg){o.egg=1;egg=1;S.eggPiece=(S.eggPiece||0)+(RD().piece||3)}}o.pct=Math.max(+o.pct||0,res.pct||0);o.dm=Math.max(+o.dm||0,dm||0);if(g>was)S.coopWins[key]=g;
  try{SKAPP.save()}catch(e){}const old=ngOn()&&S.ng&&S.ng.cv&&S.ng.cv[key]||0;/* 새 스터디아 전에 🥚로 받은 몫 */return {W,g,was,egg,old,best:Math.max(g,was)}}
function raidResult(v){const r=v.res||{},s=r.solo||{},I=M.mr.I,test=M.mr.test,box=$m('#mrres'),W=MR.mraidReward(r),sv=raidSave(r,s.dm||0),left=test?0:raidLeft(I),live=!!MR.live(Date.now());
  box.innerHTML=`<div class="card"><h2>${r.win?'🏆 보스 처치!':'💨 보스가 도망갔어요'}</h2><p>${r.win?`${e_(I.boss.n)}을(를) <b>${mmss(s.ms||0)}</b> 만에 쓰러뜨렸어요!`:'보스 체력을 <b>'+r.pct+'%</b> 깎았어요. '+(left&&live?'오늘 한 번 더 도전할 수 있어요!':SK.dayKey()<I.end?'내일 또 도전해요! 공부를 더 하면 더 세져요.':'다음 달에 다시!')}</p>
   <ul class="mrmvp"><li>🗡 내 데미지 ${(s.dm||0).toLocaleString()}</li><li>🏃 피한 불 ${s.dg||0}번</li><li>🟢 슬라임 ${s.sp||0}마리</li><li>💤 기절 ${s.kn||0}번</li></ul>
   <p>${W.l.map(x=>`${x[0]} <b>+${x[1]}</b>`).join(' · ')}</p>
   ${sv&&sv.egg?`<p class="sbbadge"><b>🥚 레어 펫 알을 얻었어요!</b><br><span class="tiny">🧩 히든 알 조각 +${RD().piece} = 레어 펫 알 1개. 🐾 펫에서 알을 만나요</span></p>`:''}
   ${test?'<p class="tiny">테스트라서 실제로 받지는 않아요</p>':sv?`<p>${eggT(sv.best-sv.old)}${sv.was?(sv.g>sv.was?` (지난 도전 ${sv.was}보다 올랐어요!)`:' (지난 도전 기록이 더 좋아요)'):''}${r.win?`<br>칭호 <b>[${e_(I.boss.title)}]</b>`:''}</p>`:''}
   ${left&&live?`<button class="btn" type="button" data-again>⚔️ 다시 도전 (오늘 ${left}번 남음)</button>`:''}<button class="btn ${left&&live?'ghost':''}" type="button" data-x>닫기</button></div>`;
  box.hidden=false;const done=()=>{closeMR();try{SKAPP.rerender&&SKAPP.rerender()}catch(e){}};box.querySelector('[data-x]').onclick=done;const a=box.querySelector('[data-again]');if(a)a.onclick=()=>{done();openRaid(I,false)}}

/* ---------- 화면 열기 ---------- */
function shell(v2,solo){const o=document.createElement('div');o.className='mr';o.id='mr';
  o.innerHTML=`<div class="mrwrap"><div class="mrtop"><button class="mrx" type="button" aria-label="닫기">✕</button><div class="mrbn"><b id="mrbn"></b><span class="tiny" id="mrtag"></span></div><span class="mrtime" id="mrtime"></span></div>
  <div class="mrhp"><i id="mrhpi"></i><span id="mrhpt"></span></div>
  <div class="mrarena" id="mra">${v2?'<div class="mrfloor"><i></i><b class="l">왼쪽</b><b class="r">오른쪽</b></div>':''}<div class="mrz L" id="mrzL"></div><div class="mrz R" id="mrzR"></div><div class="mrboss" id="mrb"><span class="mrclone l"></span><span class="mrclone r"></span><span id="mrbs"></span><div class="mrsay" id="mrsay"></div></div><div id="mrcs"></div><div class="mrfx" id="mrfx"></div><div class="mrban" id="mrban"></div>${solo?`<button type="button" class="mrfrz" id="mrfrz" aria-label="시간 멈추기">⏸ 시간 멈추기 <b>${(MR.C.solo.frz||{n:2}).n}</b></button>`:''}</div>
  <div class="mrfeed" id="mrf"></div>
  <div class="mrme"><span id="mrhearts"></span><span id="mrpow"></span><span id="mrdm"></span></div>
  <div class="mrsk" id="mrsk">${MR.C.skills.map((s,i)=>`<button type="button" data-sk="${i}"><span class="ic">${s.ic}</span><span class="nm">${s.n}</span><span class="dm" id="mrsd${i}">-${s.d}</span><i class="cdv"></i></button>`).join('')}</div>
  ${v2&&!solo?'<div class="mrpos"><span class="L"></span><span class="R"></span><i id="mrposd">나</i></div>':''}
  <div class="mremo${solo?' solo':''}">${solo?'<button type="button" class="mrmv" data-mv="l" aria-label="왼쪽으로">◀</button><div class="mrud"><button type="button" class="mrmv up" data-mv="u" aria-label="위로">▲</button><div class="mrpos"><span class="L"></span><span class="R"></span><i id="mrposd">나</i></div><button type="button" class="mrmv dn" data-mv="d" aria-label="아래로">▼</button></div><button type="button" class="mrmv" data-mv="r" aria-label="오른쪽으로">▶</button>':(v2?'<button type="button" class="mrmv" data-mv="l" aria-label="왼쪽으로">◀</button><button type="button" class="mrmv up" data-mv="u" aria-label="위로">▲</button>':'')+MR.C.emos.map((x,i)=>`<button type="button" data-emo="${i}">${x}</button>`).join('')+(v2?'<button type="button" class="mrmv dn" data-mv="d" aria-label="아래로">▼</button><button type="button" class="mrmv" data-mv="r" aria-label="오른쪽으로">▶</button>':'')}</div>
  <div class="mrres" id="mrres" hidden></div></div>`;
  document.body.appendChild(o);
  o.querySelector('.mrx').onclick=closeMR;
  {const f=o.querySelector('#mrf');f.innerHTML='<span class="mrhint">눌러서 크게 · 밀어서 지난 소식</span>';f.onclick=()=>{f.classList.toggle('big');setTimeout(()=>{f.scrollTop=f.scrollHeight},260)};f.onscroll=()=>{if(f.scrollHeight-f.scrollTop-f.clientHeight<24){const b=f.querySelector('.mrnew');if(b)b.remove();if(M)M.unread=0}}}
  o.querySelectorAll('[data-mv]').forEach(b=>{const k=b.dataset.mv,ax=k==='u'||k==='d'?'vd':'dir',d=k==='l'||k==='u'?-1:1;const on=ev=>{ev.preventDefault();if(M)M[ax]=d},off=()=>{if(M&&M[ax]===d)M[ax]=0};
    b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,off));b.oncontextmenu=e=>e.preventDefault()});
  o.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>useSkill(+b.dataset.sk));{const f=o.querySelector('#mrfrz');if(f)f.onclick=useFreeze}
  o.querySelectorAll('[data-emo]').forEach(b=>b.onclick=()=>useEmo(+b.dataset.emo));
  o.querySelector('#mrcs').onclick=ev=>{const c=ev.target.closest('.mrc');if(!c||!M||c.dataset.id===M.me)return;M.sel=M.sel===c.dataset.id?null:c.dataset.id;paintSel();if(M.sel){const p=(M.v.P||[]).find(x=>x.id===M.sel);toast2(`💖를 누르면 ${p?p.n:'친구'}을(를) 응원해요`)}};
  return o}
function base(kind,I,v2,solo){closeMR();M={kind,I,v2:!!v2,solo:solo||null,x:solo?30:50,y:84,dir:0,vd:0,fx:{},slId:0,sls:[],bs:{},v:null,off:0,lastQ:0,acts:[],uses:0,cd:{},emoT:0,sel:null,chars:{},el:shell(v2,solo),busy:false,fails:0,pend:0,done:false,said:''};
  M.tick=setInterval(tick,200);if(v2){M.mv=setInterval(moveTick,50);M.kd=e=>{if(!M)return;const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')M.dir=-1;else if(k==='ArrowRight'||k==='d'||k==='D')M.dir=1;else if(k==='ArrowUp'||k==='w'||k==='W')M.vd=-1;else if(k==='ArrowDown'||k==='s'||k==='S')M.vd=1;else return;e.preventDefault()};M.ku=e=>{if(!M)return;if(/^(ArrowLeft|ArrowRight|a|A|d|D)$/.test(e.key))M.dir=0;if(/^(ArrowUp|ArrowDown|w|W|s|S)$/.test(e.key))M.vd=0};addEventListener('keydown',M.kd);addEventListener('keyup',M.ku)}M.wander=setInterval(wander,1700);try{if(window.SKSound){SKSound.bgm('x:'+((I.boss&&I.boss.n)||'boss'));SKSound.level(0)}}catch(e){}}
window.mrActive=()=>!!M;
function closeMR(){if(!M)return;
  /* 레이드 도중에 나가도 그때까지 깎은 만큼은 기록해요 */
  if(M.mr&&!M.mr.saved&&M.R&&M.R.ph==='battle'){const R=M.R,p=R.P[M.me]||{};raidSave({win:0,pct:Math.max(0,Math.min(99,Math.round((R.max-R.hp)/R.max*100))),solo:{dg:p.dg||0,sp:p.sp||0,kn:p.kn||0}},p.dm||0)}
  clearTimeout(M.frzT);clearInterval(M.tick);clearInterval(M.mv);if(M.kd){removeEventListener('keydown',M.kd);removeEventListener('keyup',M.ku)}clearInterval(M.wander);clearInterval(M.bot);clearTimeout(M.syncT);M.el.remove();M=null;try{SKAPP.syncBgm()}catch(e){}}
window.mrClose=closeMR;
if(BOT_TEST)window.MR_DEBUG=()=>M;   /* ?raidtest=1 에서만: 소개 영상·테스트용으로 판 상태 보기 */

/* ---------- 🤝 친구 데려가기 (12/30~, 주간·월간 보스) ----------
 * 친구가 접속해 있지 않아도 친구 캐릭터가 도우미로 같이 싸워요. 판은 그대로 이 폰에서 돌고, 친구는 R.P['f:아이디']로 들어가요.
 * 힘은 누구를 데려가도 같아요(내 공격력 × HP.pw) → 공부를 쉰 친구도 똑같이 도움이 돼요. 보스는 친구를 다치게 하지 못해요(sh를 늘 채움).
 * 🍪: 정식 도전을 시작할 때 S.helpOut에 '날짜|w·m|친구아이디'를 남기고(같은 날 같은 보스 같은 친구는 한 번), v1sum.pet.hp로 랭킹 명단에 실려 가요(서버 변경 없음).
 * 친구 앱이 명단을 받을 때 mrHelpTake가 S.helpGot에 넣고, 쿠키 합계(petCookies)에 더해져요. 점수는 내 데미지만 세요 */
const HP={pw:.3,ck:3,keep:40,max:40};
const isT=id=>/^test/.test(id||'')||id==='kidstest';
const iga=n=>{const c=String(n).charCodeAt(String(n).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'이':c>=0xAC00&&c<=0xD7A3?'가':'이(가)'};
const gwa=n=>{const c=String(n).charCodeAt(String(n).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'과':c>=0xAC00&&c<=0xD7A3?'와':'와(과)'};
function helpOut(){const S=SKAPP.S;return Array.isArray(S.helpOut)?S.helpOut:[]}
/* 데려갈 수 있는 친구: 덜 데려간 친구가 앞에 (늘 같은 친구만 고르지 않게) */
function helpFriends(){const all=SKAPP.roster?SKAPP.roster():{},me=SKAPP.UID,n={};helpOut().forEach(x=>{const f=x.slice(13);n[f]=(n[f]||0)+1});
  return Object.keys(all).filter(id=>id!==me&&all[id]&&all[id].char&&all[id].char.name&&(isT(me)||!isT(id))).map(id=>({id,c:all[id].char,k:n[id]||0})).sort((a,b)=>a.k-b.k||String(a.c.name).localeCompare(b.c.name,'ko'))}
function helpKey(kind,id){return SK.dayKey()+'|'+kind+'|'+id}
function helpGive(kind,id){const S=SKAPP.S,key=helpKey(kind,id),L=helpOut();if(L.includes(key))return 0;const lim=MR.addDay(SK.dayKey(),-HP.keep);
  S.helpOut=L.filter(x=>x.slice(0,10)>=lim).concat(key).slice(-HP.max);return HP.ck}
/* 친구가 나를 데려갔으면 쿠키 받기 (명단을 새로 받을 때마다) */
window.mrHelpTake=function(){const A=window.SKAPP,S=A&&A.S,me=A&&A.UID;if(!S||!S.char||!me||!A.MODE_DB||!A.roster)return 0;const all=A.roster(),got=S.helpGot=S.helpGot||{},t=SK.dayKey(),lim=MR.addDay(t,-HP.keep-2),by=[];
  Object.keys(all).forEach(id=>{if(id===me||(isT(id)&&!isT(me)))return;const L=((all[id].v1||{}).pet||{}).hp;if(!Array.isArray(L))return;
    L.slice(-HP.max).forEach(x=>{const m=/^(\d{4}-\d{2}-\d{2})\|([wm])\|(.+)$/.exec(x);if(!m||m[3]!==me||m[1]<lim||m[1]>t)return;const k=m[1]+'|'+m[2]+'|'+id;if(got[k])return;got[k]=HP.ck;by.push([(all[id].char||{}).name||'친구',m[2]])})});
  if(!by.length)return 0;
  /* 오래된 기록은 합계만 남겨요 */
  Object.keys(got).forEach(k=>{if(k!=='sum'&&k.slice(0,10)<MR.addDay(t,-HP.keep-20)){got.sum=(+got.sum||0)+(+got[k]||0);got.n0=(+got.n0||0)+1;delete got[k]}});
  try{A.save()}catch(e){}const nm=[...new Set(by.map(x=>x[0]))];
  /* 첫 화면(모험 시작!)이나 창이 떠 있으면 닫힐 때까지 기다렸다 알려요 */
  const say=n=>{if(n<300&&(M||document.querySelector('.splash:not(.out),.modal,.sheet')))return setTimeout(()=>say(n+1),1000);toast2(`🤝 ${nm.length>1?nm[0]+' 외 '+(nm.length-1)+'명이':nm[0]+iga(nm[0])} 나를 ${by.length>1?'보스전':by[0][1]==='m'?'월간 보스':'주간 보스'}에 데려갔어요! 🍪 쿠키 +${by.length*HP.ck}`)};setTimeout(()=>say(0),900);return by.length};
function helpGotN(){const g=(SKAPP.S||{}).helpGot||{};return Object.keys(g).filter(k=>k!=='sum'&&k!=='n0').length+(+g.n0||0)}
function helpPickHTML(kind){const F=helpFriends(),n=helpGotN(),L=helpOut();
  return `<div class="mrhelp"><b>🤝 친구 데려가기</b><div class="tiny">친구가 접속해 있지 않아도 같이 싸워 줘요. 정식 도전에 데려가면 <b>친구에게 🍪 ${HP.ck}개</b>!</div>
  ${F.length?`<div class="mrhl"><button type="button" data-fr="" aria-pressed="true"><span class="solo">🙋</span><i>혼자</i></button>${F.map(f=>`<button type="button" data-fr="${e_(f.id)}" aria-pressed="false">${SK.heroTag(f.c,2)}<i>${e_(f.c.name)}</i>${L.includes(helpKey(kind,f.id))?'<small>오늘 🍪 줬어요</small>':''}</button>`).join('')}</div>`:'<p class="tiny muted" style="margin:4px 0 0">친구 명단을 아직 못 받았어요. 인터넷을 확인하고 잠시 뒤 다시 열어 주세요.</p>'}
  ${n?`<div class="tiny">친구들이 나를 데려간 횟수 <b>${n}번</b></div>`:''}</div>`}
function helpJoin(R,f,en,now){const id='f:'+f.id;MR.join(R,{id,n:f.c.name,c:f.c.color,a:f.c.animal,j:SK.CLS[f.c.cls]||f.c.job,en:Math.max(1,Math.round(en*HP.pw)),fav:'',bot:1},now);R.P[id].sh=99;M.fr={id,uid:f.id,n:f.c.name,ck:0}}
/* 도우미 행동: 화살·회오리·필살기를 준비되는 대로. 내 하트가 1개가 되면 한 판에 한 번 💖 응원으로 하트 +1 */
function helpTick(R,t){const F=M&&M.fr,p=F&&R.P[F.id];if(!p)return;p.sh=99;if(R.ph!=='battle'||M.frz0)return;const me=R.P[M.me];
  if(!F.heal&&me&&me.h===1&&!me.ko&&MR.act(R,F.id,{k:'emo',e:5,to:M.me,t},t)){if(me.h>1)F.heal=1;return}
  if(Math.random()<.2)for(const k of['s4','s3','s2'])if(MR.act(R,F.id,{k,t},t))break;
  if(R.ph==='battle'&&Math.random()<.008)MR.act(R,F.id,{k:'emo',e:Math.floor(Math.random()*5),t},t);p.sh=99}

/* 혼자 테스트: 엔진을 이 폰에서 돌려요 */
const BOTN=['토리','모모','하늘','콩이','루루','별이','다온','시우','하린','도담','유나','지호'];
function openBot(){const now=Date.now(),day=SK.dayKey();const I=MR.info(day,now,true);I.id='bot-'+now;I.lb=now+20000;I.be=I.lb+MR.C.battleMin*60000;I.close=I.be+600000;
  base('bot',I,true);const R=M.R=MR.create(I);R.v2=1;const S=SKAPP.S;const me=M.me=SKAPP.UID||'me';const c=S.char||{},E=myEnergy(day);
  MR.join(R,{id:me,n:c.name||'나',c:c.color,a:c.animal,j:SK.CLS[c.cls]||c.job,en:Math.max(E.en,150),fav:E.fav},now);
  const an=Object.keys(SK.ANIMALS);BOTN.forEach((n,i)=>MR.join(R,{id:'bot'+i,n,c:SK.COLORS[i%SK.COLORS.length][1],a:an[i%an.length],j:'',en:60+Math.floor(Math.random()*320),fav:['m','e','k','r','w','b'][i%6],bot:1},now));
  toast2(E.en<150?`혼자 테스트: 내 에너지 ⚡${E.en} → 테스트용으로 150`:'혼자 테스트 레이드! 20초 뒤 시작');
  M.bot=setInterval(botTick,250);botTick()}
function botTick(){if(!M||!M.R)return;const R=M.R,t=sNow();petPerkTick(R,t);if(M.fr)R.P[M.fr.id].sh=99;MR.step(R,t);
  if(M.fr)helpTick(R,t);
  else if(R.ph==='battle')Object.keys(R.P).forEach(id=>{const p=R.P[id];if(!p.bot)return;
    if(R.ph==='battle'&&Math.random()<0.1){for(const k of['s4','s3','s2','s1'])if(MR.act(R,id,{k,t},t))break}
    if(Math.random()<0.012)MR.act(R,id,{k:'emo',e:Math.floor(Math.random()*5),t},t);
    if(Math.random()<0.04){const ko=Object.values(R.P).find(q=>q.ko>t&&q.id!==id);if(ko)MR.act(R,id,{k:'emo',e:5,to:ko.id,t},t)}});
  if(!M.fr&&R.ph==='battle'&&R.sl&&t>R.sl.t+1500&&t<R.sl.t+VV().slimeLife)Object.keys(R.P).forEach(id=>{const p=R.P[id];if(p.bot&&Math.random()<0.012)MR.act(R,id,{k:'slime',g:0,t},t)});
  if(!M.solo&&R.ph==='lobby'&&Math.random()<0.08){const ids=Object.keys(R.P).filter(x=>R.P[x].bot);MR.act(R,ids[Math.floor(Math.random()*ids.length)],{k:'emo',e:Math.floor(Math.random()*5),t},t)}
  apply(MR.view(R,M.me,M.lastQ,t))}

/* 진짜 레이드(정기·테스트): 서버와 2초마다 주고받아요 */
async function openLive(I){if(!I){toast2('지금은 레이드 시간이 아니에요');return}
  if(!SKAPP.MODE_DB){toast2('로그인한 계정으로 들어가요');return}
  base('live',I);M.me=SKAPP.UID;setBan('입장 중…');
  try{const j=await SKAPP.api('raidJoin',{});if(!M)return;M.off=j.v.now-Date.now();apply(j.v);setBan('');sync()}
  catch(e){if(!M)return;setBan('');toast2(e.message||'들어가지 못했어요');setTimeout(closeMR,1800)}}
async function sync(){if(!M||M.kind!=='live')return;clearTimeout(M.syncT);if(M.busy)return;M.busy=true;
  const acts=M.acts.splice(0,40);let rc=0;try{const en=myEnergy(M.I.test?SK.dayKey():(M.I.day||SK.dayKey())).en;if(M.v&&M.v.me&&en>M.v.me.en0)rc=1}catch(e){}
  try{const j=await SKAPP.api('raidSync',{id:M.I.id,since:M.lastQ,now:Date.now(),acts,recheck:rc});if(!M)return;M.fails=0;M.off=j.v.now-Date.now();apply(j.v)}
  catch(e){if(!M)return;if(e.code==='mr_join'){try{const j=await SKAPP.api('raidJoin',{});if(M)apply(j.v)}catch(x){}}
    else if(e.code==='mr_closed'){M.busy=false;setBan('레이드가 닫혔어요');return}
    else{M.acts=acts.concat(M.acts).slice(-60);M.fails++}}
  M.busy=false;if(!M)return;const ph=M.v&&M.v.ph;if(ph==='end'&&M.done)return;
  M.syncT=setTimeout(sync,ph==='battle'?2000:3000)}

/* ---------- 행동 ---------- */
function useSkill(i){if(!M||!M.v)return;frzDrain();const v=M.v,me=v.me,s=MR.C.skills[i],t=sNow();
  if(v.ph==='lobby'){toast2('전투가 시작되면 쓸 수 있어요');return}if(v.ph!=='battle')return;
  if(!me)return;if(me.ko>t){toast2(M.solo?'기절했어요! 잠깐 뒤에 다시 일어나요':'기절했어요! 친구의 💖 응원을 기다려요');snd('error');return}
  if(M.dg&&M.dg.stun>t){toast2(M.dg.stunT||'움직일 수 없어요!');snd('error');return}
  if(me.en0<=0){toast2('이번 달 공부 에너지가 없어요. 오늘 공부 체크를 하면 바로 생겨요!');snd('error');return}
  if(Math.max(M.cd[s.k]||0,(me.cd||{})[s.k]||0)>t){snd('error');return}
  let r;if(M.kind==='bot'){r=MR.act(M.R,M.me,{k:s.k,t:sNow()},sNow());if(!r)return}
  else{r=MR.dmgOf({ph:'battle',buff:v.buff,be:v.be,moon:v.moon},{id:M.me,uses:(me.uses||0)+M.pend,fav:me.fav,en0:me.en0},i,t);M.acts.push({k:s.k,t:Date.now()});M.pend++}
  M.cd[s.k]=t+s.cd;fxAtk(M.me,i,r.d,r.c,true);if(M.kind==='bot')botTick()}
function useEmo(e){if(!M||!M.v)return;const t=sNow();if(t<M.emoT){return}M.emoT=t+MR.C.emoMs;let to='';
  if(e===5){const P=M.v.P||[];const s=M.sel&&P.find(p=>p.id===M.sel);const ko=P.filter(p=>p.ko&&p.id!==M.me);const low=P.filter(p=>p.id!==M.me&&!p.away).sort((a,b)=>a.h-b.h)[0];to=(s||ko[0]||low||{}).id||''}
  bubble(M.me,MR.C.emos[e]);
  if(M.kind==='bot'){MR.act(M.R,M.me,{k:'emo',e,to,t:sNow()},sNow());botTick()}else M.acts.push({k:'emo',e,to,t:Date.now()});
  const b=M.el.querySelector(`[data-emo="${e}"]`);if(b){b.classList.add('cool');setTimeout(()=>b&&b.classList.remove('cool'),MR.C.emoMs)}}

/* 시간 멈추기 (혼자 보스·던전): 한 판에 MR.C.solo.frz.n번, ms 동안 판 시계(sNow)를 세워요 → 보스 공격·불·슬라임·타이머가 멈춰요.
 * 내 스킬 쿨타임은 진짜 시간으로 흘러서(frzDrain) 멈춘 동안 마음껏 공격할 수 있어요. 점수의 '남은 시간'은 판 시계라서 멈춘 시간만큼 덤으로 생기지 않아요 */
/* ---------- 펫 2.0: 히든 알 파트너의 보스전 도움 (주간·월간·던전, 월말 레이드 제외) ---------- */
function frzN(){const F=MR.C.solo.frz||{n:2};return F.n+((M&&M.pk==='moon')?1:0)}
function petPerk(R){const k=SKAPP.petKey?SKAPP.petKey():'',B=(SK.P2||{}).boss||{},p=R.P[M.me];M.pk='';M.pkS={};if(!k||!B[k]||!p)return;
  M.pk=k;const E=SK.EGGS[k]||{},msg=E.boss||'';
  if(k==='gold')p.h+=B.gold.heart;
  if(k==='pearl')p.sh=B.pearl.shield;
  if(k==='crystal'){p.en0=Math.round(p.en0*(1+B.crystal.dmg/100));if(R.V)R.V.warn=(R.V.warn||3000)+B.crystal.warn*1000}
  setTimeout(()=>{if(M&&msg)toast2('🐾 '+(E.n?E.n[0]:'파트너')+' 도움: '+msg.replace(/^\S+\s/,''))},600)}
function petPerkTick(R,t){if(!M||!M.pk||R.ph!=='battle')return;const k=M.pk,B=SK.P2.boss,p=R.P[M.me],Z=M.pkS;if(!p)return;
  const mx=MR.C.hearts+(k==='gold'?B.gold.heart:0);
  if(k==='dew'){Z.dw=Z.dw||t;if(t-Z.dw>=B.dew.regen*1000){Z.dw=t;if(!p.ko&&p.h>0&&p.h<mx){p.h++;setBan('💚 이슬 나비가 하트를 1개 채워 줬어요','good')}}}
  if(k==='ember'&&!Z.em&&p.h===1&&!p.ko){Z.em=1;p.h+=B.ember.revive;setBan('🔥 불씨가 타올라요! 하트 +'+B.ember.revive,'good')}
  if(k==='bolt'&&!Z.bo&&p.cd&&p.cd.s4>t+1000){Z.bo=1;const s=MR.C.skills[3];p.cd.s4-=Math.round(s.cd*B.bolt.gauge/100);if(M.cd&&M.cd.s4)M.cd.s4-=Math.round(s.cd*B.bolt.gauge/100);setBan('⚡ 번개가 필살기를 절반 채워 줬어요','good')}}
function frzDrain(){if(!M||!M.frz0)return;const el=Date.now()-M.frz0,d=el-(M.frzA||0);if(d<=0)return;M.frzA=el;const p=M.R&&M.R.P&&M.R.P[M.me];
  if(p&&p.cd)Object.keys(p.cd).forEach(k=>{p.cd[k]-=d});Object.keys(M.cd).forEach(k=>{M.cd[k]-=d})}
function frzPaint(){const b=$m('#mrfrz');if(!b)return;const F=MR.C.solo.frz||{n:2},left=Math.max(0,frzN()-(M.frzU||0));b.querySelector('b').textContent=left;b.disabled=left<=0&&!M.frz0;b.classList.toggle('on',!!M.frz0)}
function useFreeze(){if(!M||M.kind!=='bot'||!M.solo||!M.v)return;const F=MR.C.solo.frz||{n:2,ms:3000};
  if(M.v.ph==='lobby'){toast2('전투가 시작되면 쓸 수 있어요');return}if(M.v.ph!=='battle'||M.frz0)return;
  if((M.frzU||0)>=frzN()){snd('error');toast2('시간 멈추기는 한 판에 '+frzN()+'번까지예요');return}
  M.frzU=(M.frzU||0)+1;M.frz0=Date.now();M.frzA=0;M.el.classList.add('frz');setBan('⏸ 시간 멈춤! '+Math.round(F.ms/1000)+'초 동안 보스가 못 움직여요','good');snd('magic');buzz([30,40,30]);frzPaint();
  M.frzT=setTimeout(frzEnd,F.ms)}
function frzEnd(){if(!M||!M.frz0)return;frzDrain();M.off-=Date.now()-M.frz0;M.frz0=0;M.el.classList.remove('frz');setBan('▶ 시간이 다시 흘러요!','');setTimeout(()=>{if(M&&!M.frz0)setBan('')},1000);frzPaint()}

/* ---------- 그리기 ---------- */
function $m(s){return M&&M.el.querySelector(s)}
function setBan(t,cls){const b=$m('#mrban');if(!b)return;b.textContent=t;b.className='mrban'+(t?' on':'')+(cls?' '+cls:'')}
function toast2(t){try{SKAPP.toast(t)}catch(e){}}
function apply(v){if(!M)return;const first=!M.v;const prevPh=M.v&&M.v.ph;M.v=v;
  if(first){$m('#mrbn').textContent=v.boss.n;$m('#mrtag').textContent=MR.isRaid(v)?'🌑 월말 레이드 · 혼자'+(M.mr&&M.mr.test?' 테스트':''):v.solo?(v.solo.kind==='m'?'👑 월간 보스':'⚔️ 주간 보스')+(M.fr?' · 🤝 '+M.fr.n+gwa(M.fr.n)+' 함께':' · 혼자')+(M.solo&&M.solo.practice?' 연습':' 정식 도전')+(v.weak>=0?' · 약점 '+MR.C.skills[v.weak].ic:''):v.test?'🧪 테스트 · 보상 없음':'월말 보스 레이드';if(v.solo&&v.solo.big)$m('#mrb').classList.add('big');M.el.querySelectorAll('.mrclone').forEach(x=>{x.setAttribute('data-spr',v.boss.spr);x.setAttribute('data-sc','4')});const bs=$m('#mrbs');bs.setAttribute('data-spr',v.boss.spr);bs.setAttribute('data-sc','6');SK.hydrate(M.el)}
  if(v.moon&&(!v.solo||MR.isRaid(v))&&!M.moonOn){M.moonOn=1;$m('#mrtag').textContent+=' · 🌙 달빛 응원 +5%';$m('#mra').classList.add('moon')}
  $m('#mrb').classList.toggle('sil',v.ph==='lobby');$m('#mra').classList.toggle('rage',!!v.rage);
  const pct=v.max?Math.max(0,v.hp/v.max*100):100;$m('#mrhpi').style.width=pct+'%';$m('#mrhpt').textContent=v.ph==='lobby'?(v.solo?'곧 시작해요!':'체력은 입장한 친구들 에너지로 정해져요'):`HP ${v.hp.toLocaleString()} / ${v.max.toLocaleString()}`;
  /* 캐릭터 */
  const seen={};(v.P||[]).forEach(p=>{seen[p.id]=1;let c=M.chars[p.id];
    if(!c){c=document.createElement('div');c.className='mrc'+(p.id===M.me?' me':'')+(M.fr&&p.id===M.fr.id?' fr':'');c.dataset.id=p.id;
      const isMe=p.id===M.me;c.innerHTML=`<div class="mreb"></div>${isMe?'<b class="metag">▼ 나</b><b class="dz"></b><i class="hb"></i>':''}${SK.heroTag({animal:p.a,color:p.c,job:p.j},2)}<i class="nm">${e_(p.n)}</i>${isMe?'':'<i class="hb"></i>'}`;
      const me=isMe&&M.v2;const x=isMe?(M.v2?M.x:20+Math.random()*60):6+Math.random()*80,y=isMe?(M.v2?M.y:84):YMIN+Math.random()*(YMAX-YMIN-4);c.style.left=x+'%';c.style.top=y+'%';c.style.zIndex=10+Math.round(y);if(me)c.classList.add('ctl');
      $m('#mrcs').appendChild(c);M.chars[p.id]=c;SK.hydrate(c);if(!first&&v.ph!=='end')c.classList.add('pop')}
    c.classList.toggle('ko',!!p.ko);c.classList.toggle('away',!!p.away);c.classList.toggle('sh',p.sh>0);
    c.querySelector('.hb').textContent=p.ko?'💤':p.id===M.me?'❤️'.repeat(Math.max(0,Math.min(8,p.h)))+'🤍'.repeat(Math.max(0,MR.C.hearts-p.h)):'';
    if(p.emo>=0&&p.id!==M.me&&c.dataset.emo!==String(p.emo)){bubble(p.id,MR.C.emos[p.emo])}c.dataset.emo=String(p.emo)});
  Object.keys(M.chars).forEach(id=>{if(!seen[id]){M.chars[id].remove();delete M.chars[id]}});
  /* 새 소식 */
  (v.F||[]).forEach(f=>{if(f.q<=M.lastQ)return;M.lastQ=f.q;onFeed(f,first)});
  /* 나 */
  const me=v.me;if(me){$m('#mrhearts').textContent=me.ko?'💤 기절 '+Math.ceil((me.ko-sNow())/1000)+'초':'❤️'.repeat(Math.max(0,me.h))+'🤍'.repeat(Math.max(0,MR.C.hearts-me.h))+(me.sh?' 🛡':'');
    $m('#mrpow').textContent='⚡'+me.en0+' (공격력 ×'+(Math.min(me.en0,MR.C.enCap)/100).toFixed(1)+')';$m('#mrdm').textContent='내 데미지 '+me.dm.toLocaleString();
    if(M.kind==='live'&&(me.uses||0)>=M.uses){M.pend=0;M.uses=me.uses}
    MR.C.skills.forEach((s,i)=>{const el=$m('#mrsd'+i);if(el)el.textContent='-'+Math.max(1,Math.round(s.d*Math.min(me.en0,MR.C.enCap)/100*(MR.C.favSkill[me.fav]===i?MR.C.favX:1)*(v.weak===i?MR.C.solo.weakX:1)*(v.moon?MR.C.moonX:1)))+(v.weak===i?' 약점':MR.C.favSkill[me.fav]===i?' 주력':'')})}
  if(v.ph==='end'&&prevPh!=='end')setTimeout(()=>result(v),first?0:1200);
  if(v.ph==='battle'&&prevPh==='lobby'){setBan('전투 시작!','big');snd('confirm');setTimeout(()=>setBan(''),1600)}}
function onFeed(f,quiet){const box=$m('#mrf');const near=box.scrollHeight-box.scrollTop-box.clientHeight<24;const d=document.createElement('div');d.className='mrl k-'+f.k+(f.w===M.me||f.x===M.me?' mine':'');d.textContent=MR.line(f);const nb=box.querySelector('.mrnew');box.insertBefore(d,nb);while(box.querySelectorAll('.mrl').length>40)box.querySelector('.mrl').remove();
  if(near||quiet){box.scrollTop=box.scrollHeight;M.unread=0}else{M.unread=(M.unread||0)+1;let b=nb;if(!b){b=document.createElement('button');b.type='button';b.className='mrnew';b.onclick=ev=>{ev.stopPropagation();box.scrollTop=box.scrollHeight};box.appendChild(b)}b.textContent='▼ 새 소식 '+M.unread}
  if(quiet)return;
  if(f.k==='moon'){setBan('🌙 달빛 응원! 공격 +5%','good');setTimeout(()=>setBan(''),2200)}
  if(f.k==='atk'&&f.w!==M.me)fxAtk(f.w,f.s,f.d,f.c,false);
  if(f.k==='hit'||f.k==='block')fxHit(f.w,f.h,f.k==='block');
  if(f.k==='say'){const s=$m('#mrsay');s.textContent=f.x;s.classList.add('on');SK.pose($m('#mrbs'),1,900);clearTimeout(M.sayT);M.sayT=setTimeout(()=>s&&s.classList.remove('on'),3500)}
  if(f.k==='ko'&&f.w===M.me){setBan(M.solo?'기절! 20초 뒤에 다시 일어나요':'기절! 친구가 💖로 일으켜 줄 거예요','bad');setTimeout(()=>setBan(''),2200)}
  if((f.k==='save'||f.k==='heal')){bubble(f.x,'💖');if(f.x===M.me){snd('heal');setBan(f.n+'의 응원! 힘이 나요','good');setTimeout(()=>setBan(''),1600)}}
  if(f.k==='atk'&&f.b){starFx(f.n)}
  if(f.k==='charge'&&f.w===M.me){setBan('공부 에너지 충전! ⚡+'+f.d,'good');setTimeout(()=>setBan(''),1600)}
  if(f.k==='end'){if(f.d)SK.pose($m('#mrbs'),3);snd(f.d?'kill':'error');if(f.d)buzz([60,40,140])}
  if(f.k==='phase'&&M.dg){dgFloor(f.d);return}
  if(f.k==='phase'){try{window.SKSound&&SKSound.level(f.d>=4?2:f.d>=2?1:0)}catch(e){}setBan('⚠️ '+f.d+'단계: '+MR.C.v2.names[f.d-1]+'!','big');snd('crit');buzz([40,30,40]);setTimeout(()=>setBan(''),2600);const b=$m('#mrb');b.classList.add('morph');setTimeout(()=>b&&b.classList.remove('morph'),MR.C.v2.morph)}
  if((f.k==='burn'||f.k==='goo')&&f.w!==M.me){const c=M.chars[f.w];if(c){c.classList.remove('hurt');void c.offsetWidth;c.classList.add('hurt')}}}
/* v0.2: 좌우 이동, 불 피하기, 슬라임 */
const side=x=>x<50?'L':'R';
/* 상하좌우 이동: 바닥(아레나 아래쪽) 안에서 위아래로도 움직여요. 친구들과 겹치지 않게 자리를 잡을 수 있어요 */
const YMIN=56,YMAX=92;
function setY(c,y){M.y=Math.max(YMIN,Math.min(YMAX,y));c.style.top=M.y+'%'}
function doAct(a){if(M.kind==='bot'){const r=MR.act(M.R,M.me,Object.assign({t:sNow()},a),sNow());botTick();return r}M.acts.push(Object.assign({t:Date.now()},a));return {}}
function pop(txt,x,y,cls){const n=document.createElement('div');n.className='mrn '+(cls||'');n.textContent=txt;n.style.left=x+'px';n.style.top=y+'px';$m('#mrfx').appendChild(n);setTimeout(()=>n.remove(),1000)}
function moveTick(){if(!M||!M.v)return;const v=M.v,t=sNow(),me=v.me;const c=M.chars[M.me];
  if(M.dg&&v.ph==='battle'&&c&&!(me&&me.ko>t))dgMove(t,c);
  else if((M.dir||M.vd)&&c&&!(me&&me.ko>t)&&v.ph!=='end'){if(M.dir){M.x=Math.max(10,Math.min(90,M.x+M.dir*1.7));c.style.left=M.x+'%';c.classList.toggle('flip',M.dir<0)}if(M.vd)setY(c,M.y+M.vd*1.3)}
  if(M.dg&&v.ph==='battle')dgTick(t);
  if(!v.v2)return;
  const zL=$m('#mrzL'),zR=$m('#mrzR');let wL=0,wR=0,bL=0,bR=0;
  (v.fires||[]).forEach(f=>{if(t>=f.w&&t<f.b){if(f.s==='L')wL=1;else wR=1}
    if(t>=f.b&&t<f.b+VV().burn){if(f.s==='L')bL=1;else bR=1}
    if(t>=f.w&&!M.fx['w'+f.id]){M.fx['w'+f.id]=1;const b=$m('#mrb');b.classList.remove('gL','gR');void b.offsetWidth;b.classList.add(f.s==='L'?'gL':'gR');SK.pose($m('#mrbs'),1,700);snd('error');
      if(M.kind==='bot')Object.keys(M.chars).forEach(id=>{if(id===M.me)return;const cc=M.chars[id];if(Math.random()<.75){const nx=f.s==='L'?55+Math.random()*35:8+Math.random()*35;cc.style.left=nx+'%';M.bs[id]=f.b+800}})}
    if(t>=f.b&&!M.fx['b'+f.id]){M.fx['b'+f.id]=1;const cc=M.chars[M.me];
      if(me&&!(me.ko>t)&&cc){const [x,y]=center(cc);if(side(M.x)===f.s){const r=doAct({k:'burn',d:f.d});pop(r&&r.block?'🛡 막음!':'🔥❤️-'+f.d,x,y-34,'bad');if(!(r&&r.block)){M.el.classList.remove('shk');void M.el.offsetWidth;M.el.classList.add('shk');buzz([90]);snd('error')}}
        else{doAct({k:'dodge'});pop('회피!',x,y-34,'good');snd('heal')}}
      if(M.kind==='bot'){const R=M.R;Object.keys(M.chars).forEach(id=>{if(id===M.me||!R.P[id])return;const bx=parseFloat(M.chars[id].style.left);MR.act(R,id,{k:side(bx)===f.s?'burn':'dodge',d:f.d,t:sNow()},sNow())});botTick()}}});
  {const mySide=side(M.x),dz=(mySide==='L'?wL:wR)&&me&&!(me.ko>t);M.el.classList.toggle('danger',!!dz);const cc=M.chars[M.me];if(cc){const d=cc.querySelector('.dz');if(d)d.textContent=dz?(mySide==='L'?'피해요! ▶':'◀ 피해요!'):''}
   const pd=$m('#mrposd');if(pd){pd.style.left=M.x+'%';const pb=pd.parentNode;pb.querySelector('.L').classList.toggle('warn',!!wL);pb.querySelector('.R').classList.toggle('warn',!!wR)}}
  zL.classList.toggle('warn',!!wL);zL.classList.toggle('burn',!!bL);zR.classList.toggle('warn',!!wR);zR.classList.toggle('burn',!!bR);
  let nL='',nR='';(v.fires||[]).forEach(f=>{if(t>=f.w&&t<f.b){const n=String(Math.ceil((f.b-t)/1000));if(f.s==='L')nL=n;else nR=n}if(t>=f.b&&t<f.b+VV().burn){if(f.s==='L')nL='🔥';else nR='🔥'}});
  [[zL,nL],[zR,nR]].forEach(([z,n])=>{if(z.dataset.n!==n){z.dataset.n=n;z.textContent=n;if(n&&n!=='🔥'){snd('click');z.classList.remove('cnt');void z.offsetWidth;z.classList.add('cnt')}}});
  /* 슬라임: 통통 뛰어다니고, 눌러서 처치! 한 번 누를 때 데미지 = 내 공격력 × 10, 체력 = 그 20배(약 5초). 못 잡으면 남아서 쌓이고 10초마다 덤벼요 */
  const V2=VV(),pwr=me?Math.min(me.en0,MR.C.enCap)/100:1,td=Math.max(1,Math.round(pwr*10));
  const sl=v.sl;if(sl&&sl.id!==M.slId&&t>=sl.t){M.slId=sl.id;const room=Math.max(0,V2.slimeMax-M.sls.length);
    for(let i=0;i<Math.min(sl.n,room);i++){const g=sl.gold&&i===0;const e=document.createElement('button');e.type='button';e.className='mrsl'+(g?' gold':'');
      const mx=td*V2.slimeTaps*(g?1.5:1);e._hp=mx;e._mx=mx;e._g=g;e._side=sl.side;
      const x=(sl.side==='L'?12:58)+Math.random()*30,y=58+Math.random()*24;e.style.left=x+'%';e.style.top=y+'%';
      e.innerHTML='<b class="tag">눌러서 처치!</b><i></i><s><u></u></s>';
      e.onpointerdown=ev=>{ev.preventDefault();if(!M||e._dead)return;e._hp-=td;e.querySelector('u').style.width=Math.max(0,e._hp/e._mx*100)+'%';e.classList.remove('sq');void e.offsetWidth;e.classList.add('sq');clearTimeout(e._sqT);e._sqT=setTimeout(()=>e.classList.remove('sq'),200);snd('attack');
        const [px,py]=center(e);pop('-'+td,px+(Math.random()*30-15),py-26,'mine');
        if(e._hp<=0){e._dead=1;const r=doAct({k:'slime',g:g?1:0});pop(r&&r.d?'처치! 보스 -'+r.d:'처치!',px,py-44,'crit');e.classList.add('pop');setTimeout(()=>e.remove(),350);M.sls=M.sls.filter(x=>x!==e)}};
      $m('#mra').appendChild(e);M.sls.push(e)}
    if(!M.slT)M.slT=t+V2.slimeHit}
  if(M.sls.length&&!(M.slHop>t)){M.slHop=t+1100;M.sls.forEach(e=>{const L=e._side==='L';const x=Math.max(L?8:54,Math.min(L?44:92,parseFloat(e.style.left)+(Math.random()*24-12))),y=Math.max(56,Math.min(84,parseFloat(e.style.top)+(Math.random()*10-5)));e.style.left=x+'%';e.style.top=y+'%'})}
  if(M.sls.length&&M.slT&&t>=M.slT){M.slT=t+V2.slimeHit;if(me&&!(me.ko>t)){const d=M.sls.length>=4?2:1;const r=doAct({k:'goo',d});const cc=M.chars[M.me];if(cc){const [x,y]=center(cc);pop(r&&r.block?'🛡 막음!':'🟢❤️-'+d,x,y-34,'bad');M.sls.forEach(e=>{e.classList.remove('lunge');void e.offsetWidth;e.classList.add('lunge');setTimeout(()=>e.classList.remove('lunge'),650)})}}}
  if(!M.sls.length)M.slT=0;
  /* 단계 모습 */
  const b=$m('#mrb');b.classList.toggle('pz2',v.pz>=2);b.classList.toggle('pz3',v.pz===3);b.classList.toggle('pz4',v.pz>=4)}
function center(el){const a=$m('#mra').getBoundingClientRect(),r=el.getBoundingClientRect();return [r.left-a.left+r.width/2,r.top-a.top+r.height/2]}
function fxAtk(id,i,dmg,crit,mine){const c=M.chars[id],b=$m('#mrbs');if(!c||!b)return;const s=MR.C.skills[i];
  c.classList.remove('jump');void c.offsetWidth;c.classList.add('jump');
  const [x0,y0]=center(c),[x1,y1]=center(b);const p=document.createElement('div');p.className='mrp s'+i;p.textContent=s.fx;p.style.left=x0+'px';p.style.top=y0+'px';$m('#mrfx').appendChild(p);
  const dur=i===3?650:420;p.animate([{transform:'translate(-50%,-50%) scale(.7)'},{transform:`translate(calc(-50% + ${x1-x0}px),calc(-50% + ${y1-y0}px)) scale(${i===3?2.2:1.3})`}],{duration:dur,easing:'ease-in'}).onfinish=()=>{p.remove();
    if(!M)return;const n=document.createElement('div');n.className='mrn'+(crit?' crit':'')+(mine?' mine':'');n.textContent='-'+dmg+(crit?'!':'');n.style.left=(x1+(Math.random()*80-40))+'px';n.style.top=(y1-20+(Math.random()*30-15))+'px';$m('#mrfx').appendChild(n);setTimeout(()=>n.remove(),1000);
    const bb=$m('#mrb');bb.classList.remove('hit');void bb.offsetWidth;bb.classList.add('hit')};
  if(mine){snd(crit?'crit':'attack')}}
function fxHit(id,h,blocked){const c=M.chars[id],b=$m('#mrbs');if(!c||!b)return;const [x0,y0]=center(b),[x1,y1]=center(c);const p=document.createElement('div');p.className='mrp boss';SK.pose(b,2,650);p.textContent=HIT_IC[h]||'💣';p.style.left=x0+'px';p.style.top=y0+'px';$m('#mrfx').appendChild(p);
  p.animate([{transform:'translate(-50%,-50%) scale(1.4)'},{transform:`translate(calc(-50% + ${x1-x0}px),calc(-50% + ${y1-y0}px)) scale(.9)`}],{duration:520,easing:'ease-in'}).onfinish=()=>{p.remove();if(!M)return;
    c.classList.remove('hurt','block');void c.offsetWidth;c.classList.add(blocked?'block':'hurt');
    const n=document.createElement('div');n.className='mrn bad';n.textContent=blocked?'🛡 막음!':'❤️-1';n.style.left=x1+'px';n.style.top=(y1-30)+'px';$m('#mrfx').appendChild(n);setTimeout(()=>n.remove(),1000);
    if(id===M.me&&!blocked){M.el.classList.remove('shk');void M.el.offsetWidth;M.el.classList.add('shk');buzz([80]);snd('error')}}}
function starFx(n){const s=document.createElement('div');s.className='mrstar';s.innerHTML=`<b>⭐ ${e_(n)}의 별빛 필살기!</b><span>10초 동안 ${M.solo?'':'모두 '}데미지 +20%</span>`;$m('#mra').appendChild(s);setTimeout(()=>s.remove(),1800)}
function bubble(id,t){const c=M&&M.chars[id];if(!c)return;const b=c.querySelector('.mreb');b.textContent=t;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function paintSel(){Object.values(M.chars).forEach(c=>c.classList.toggle('sel',c.dataset.id===M.sel))}
function wander(){if(!M)return;Object.values(M.chars).forEach(c=>{if(c.classList.contains('me')||c.classList.contains('ctl')||(M.bs[c.dataset.id]&&sNow()<M.bs[c.dataset.id]))return;if(Math.random()<.55&&!c.classList.contains('ko')){const x=Math.max(3,Math.min(88,parseFloat(c.style.left)+(Math.random()*24-12))),y=Math.max(YMIN,Math.min(YMAX-4,parseFloat(c.style.top)+(Math.random()*14-7)));c.style.left=x+'%';c.style.top=y+'%';c.style.zIndex=10+Math.round(y)}})}
function tick(){if(!M||!M.v)return;frzDrain();const v=M.v,t=sNow();const tm=$m('#mrtime');
  tm.textContent=v.ph==='lobby'?'시작까지 '+mmss(v.lb-t):v.ph==='battle'?(M.frz0?'⏸ ':'⏱ ')+mmss(v.be-t):'끝';tm.classList.toggle('hot',v.ph==='battle'&&v.be-t<(v.rageMs||MR.C.rageMs));
  const me=v.me;M.el.querySelectorAll('[data-sk]').forEach(b=>{const i=+b.dataset.sk,s=MR.C.skills[i];const until=Math.max(M.cd[s.k]||0,(me&&me.cd||{})[s.k]||0);const left=until-t;
    b.style.setProperty('--cd',left>0?(left/s.cd*100)+'%':'0%');b.disabled=v.ph!=='battle'||!me||me.ko>t;b.classList.toggle('wait',left>0)});
  if(me&&me.ko){$m('#mrhearts').textContent=me.ko>t?'💤 기절 '+Math.ceil((me.ko-t)/1000)+'초':'❤️❤️'}
  if(v.buff>t)$m('#mra').classList.add('buff');else $m('#mra').classList.remove('buff')}
function result(v){if(!M)return;M.done=true;if(M.mr)return raidResult(v);if(v.solo)return soloResult(v);const r=v.res||{};const me=v.me||{dm:0};const box=$m('#mrres');
  const S=SKAPP.S;let reward='';if(!v.test&&M.kind==='live'&&S&&me.dm>0){const g=MR.reward(r,M.me),key=v.id+'#mr';S.coopWins=S.coopWins||{};S.mraid=S.mraid||{};
    if(!S.coopWins[key]){S.coopWins[key]=g;S.mraid[v.id]={win:r.win,pct:r.pct,dm:me.dm,title:r.win?v.boss.title:''};try{SKAPP.save()}catch(e){}}
    reward=`<p>${eggT(S.coopWins[key])}${r.win?` · 칭호 <b>[${e_(v.boss.title)}]</b>`:''}</p>`}
  else if(v.test||M.kind==='bot')reward=`<p class="tiny">테스트라서 실제로 받지는 않아요 (정식 레이드였다면 알 부화 +${MR.reward(r,M.me)}점)</p>`;
  const mv=(k,l)=>r[k]?`<li>${l} <b>${e_(r[k].n)}</b>${r[k].d?' ('+r[k].d.toLocaleString()+(k==='slime'?'마리':k==='dodge'?'번':'')+')':''} +${MR.C.mvpEgg}${r[k].id===M.me?' 🎉':''}</li>`:'';
  box.innerHTML=`<div class="card"><h2>${r.win?'🏆 우리 반 대승리!':'💨 보스가 도망갔어요'}</h2><p>${r.win?'모두 힘을 합쳐 쓰러뜨렸어요!':'보스 체력을 <b>'+r.pct+'%</b> 깎았어요. 다음 달에 다시!'}</p>
   <ul class="mrmvp">${r.rank?r.rank.map((x,i)=>`<li>${['🥇','🥈','🥉'][i]} 데미지 ${i+1}등 <b>${e_(x.n)}</b> (${x.d.toLocaleString()}) +${MR.C.rankEgg[i]}${x.id===M.me?' 🎉':''}</li>`).join(''):mv('top','🗡 최다 딜러')}${mv('slime','🟢 슬라임왕')}${mv('dodge','🏃 회피왕')}${mv('last','🎯 결정적 막타')}${mv('cheer','💖 응원왕')}</ul><p>참가 ${r.n}명 · 내 데미지 <b>${me.dm.toLocaleString()}</b></p>${reward}<button class="btn" type="button">닫기</button></div>`;
  box.hidden=false;box.querySelector('button').onclick=closeMR}

/* ===== v0.3 혼자 보스: 주간·월간 (반 랭킹) =====
 * 판은 이 폰에서 엔진(MR)을 돌려요. 정식 도전(하루 1번)이 끝나면 점수를 서버에 보내고, 서버가 그 주·그 달 최고 기록으로 반 랭킹을 만들어요. */
/* 지난주·지난달 상: 1·2·3등, 슬라임왕(한 판 최다 슬라임), 회피왕(한 판 최다 회피), 참가. 기간이 끝난 뒤 앱이 열릴 때 한 번 */
window.mrSoloAward=function(){const sb=window.MR_BRIEF&&MR_BRIEF.sb,A=window.SKAPP,S=A&&A.S;if(!sb||!S||!A.MODE_DB)return;const me=A.UID,E=MR.C.solo.egg;let msg=[];
  ['w','m'].forEach(k=>{const B=sb['p'+k];if(!B||!B.list||!B.list.length)return;const key=MR.soloPeriod(k,k==='w'?B.pid.slice(2):B.pid.slice(2)+'-01').to+'#sb'+k;S.coopWins=S.coopWins||{};if(S.coopWins[key]!=null)return;
    const L=B.list,i=L.findIndex(x=>x.id===me);if(i<0)return;let g=E[k+'j'],why=[];if(i<3){g+=E[k][i];why.push((i+1)+'등')}
    const king=f=>L.slice().sort((a,b)=>(b[f]||0)-(a[f]||0))[0];const s=king('sp'),d=king('dg');
    if(s&&s.sp>0&&s.id===me){g+=E[k+'k'];why.push('슬라임왕')}if(d&&d.dg>0&&d.id===me){g+=E[k+'k'];why.push('회피왕')}
    S.coopWins[key]=g;if(k==='m'&&i<3){S.mraid=S.mraid||{};const b=MR.soloBoss('m',B.pid);S.mraid[B.pid]={win:1,title:(+B.pid.slice(7,9))+'월 '+b.sub+' 정복자'}}
    msg.push(`${k==='m'?'지난달 월간':'지난주 주간'} 보스 ${why.length?why.join('·'):'참가'}! ${ngOn()?'🍪 쿠키 +'+g:'알 부화 +'+g+'점'}`)});
  if(msg.length){try{A.save()}catch(e){}toast2('🎉 '+msg.join(' / '))}};
function soloOn(){const id=(window.SKAPP&&SKAPP.UID)||'';return BOSS_TEST||/^test/.test(id)||SK.dayKey()>=MR.C.solo.from}
/* 주간 보스 정식 도전은 그 주 금요일(P.go)부터. 연습은 월요일부터 (12/11~) */
function soloWait(P,day){return P.kind==='w'&&!!P.go&&day<P.go}
function wkGoTxt(P){const d=P.go||P.from;return SK.fmt?SK.fmt(d):d}
function soloStore(){const S=SKAPP.S;S.solo=S.solo||{};return S.solo}
function soloList(kind,pid){const b=window.MR_BRIEF&&MR_BRIEF.sb;const L=b&&b[kind]&&b[kind].pid===pid?b[kind].list:null;return L||[]}
function soloMine(pid){return soloStore()[pid]||{best:null,days:{}}}
/* 다시 도전 기회: 이 기간 정식 도전을 tries번 넘게 했는데 아직 못 잡았으면 정식 again.tries번·연습 again.prac번 더 (MR.C.solo.again.pids 기간만).
 * 돌려주는 값 {t:남은 보너스 정식, p:남은 보너스 연습} 또는 null. 보너스 정식은 days에 안 세고 bx, 연습은 bp에 세요 */
function soloAgain(P,mine){const A=MR.C.solo.again;if(!A||(A.pids||[]).indexOf(P.pid)<0)return null;
  const n=Object.values(mine.days||{}).reduce((a,b)=>a+(+b||0),0),won=!!(((SKAPP.S||{}).badges||{})[P.pid]);if(won||n<MR.C.solo.tries)return null;
  return {t:Math.max(0,(A.tries||1)-(+mine.bx||0)),p:Math.max(0,(A.prac||2)-(+mine.bp||0))}}
function soloRankOf(list,id){const i=list.findIndex(x=>x.id===id);return i<0?0:i+1}
function soloCards(){if(!soloOn())return '';const S=SKAPP.S,day=SK.dayKey(),me=(SKAPP.UID)||'me';let h='';
  ['w','m'].forEach(k=>{const P=MR.soloPeriod(k,day);if(!P.open)return;const b=MR.soloBoss(k,P.pid),mine=soloMine(P.pid),L=soloList(k,P.pid),rk=soloRankOf(L,me);
    const left=Math.round((MR.msOf(P.to,24)-Date.now())/864e5);let ag=null;
    h+=`<button class="card evcard mrcard sbcard" data-mr="s${k}" type="button"><span class="sbspr" data-spr="${b.spr}" data-sc="3"></span><span><b>${k==='m'?'👑 이번 달 월간 보스':'⚔️ 이번 주 주간 보스'}: ${e_(b.n)}</b><div class="tiny">${MR.C.solo[k].min}분 · 🤝 친구 1명과 함께 · ${soloWait(P,day)?'정식 도전은 '+wkGoTxt(P)+'부터 · 연습은 지금도':(+mine.days[day]||0)>=MR.C.solo.tries?((ag=soloAgain(P,mine))&&ag.t>0?'🎁 다시 도전 기회 정식 '+ag.t+'번':'오늘 정식 도전 완료'):'오늘 정식 도전 '+(MR.C.solo.tries-(+mine.days[day]||0))+'번 남음'} · ${mine.best?'내 최고 '+mine.best.score.toLocaleString()+'점'+(rk?' · 반 '+rk+'등':''):'아직 기록 없음'} · ${left>0?left+'일 남음':'오늘 마감'}</div></span></button>`});
  return h}
function soloModal(kind){const day=SK.dayKey(),P=MR.soloPeriod(kind,day),b=MR.soloBoss(kind,P.pid),K=MR.C.solo[kind],me=SKAPP.UID||'me',mine=soloMine(P.pid);
  const E=MR.soloEnergy((SKAPP.S||{}).daily||(SKAPP.computeDaily?SKAPP.computeDaily(SKAPP.S):{}),P,day);const L=soloList(kind,P.pid),rk=soloRankOf(L,me);
  const T=MR.C.solo.tries,usedN=+mine.days[day]||0,AG=soloAgain(P,mine),canRec=!!SKAPP.MODE_DB;const bp=Math.min(150,E.pct);
  const GATE=MR.C.solo.gate||70,PT=MR.C.solo.pracTries||2,pracN=+((mine.prac||{})[day])||0,bonusP=pracN>=PT&&!!AG&&AG.p>0,wait=soloWait(P,day),bonusT=!!AG&&AG.t>0&&(usedN>=T||wait||E.pct<GATE),used=usedN>=T&&!bonusT,lock=!bonusT&&(wait||E.pct<GATE);
  const rows=L.slice(0,10).map((x,i)=>`<li class="${x.id===me?'me':''}"><b>${i<3?['🥇','🥈','🥉'][i]:(i+1)+'.'}</b> ${e_(x.n)}${x.w?(kind==='m'?' 🏆':' 🏅'):''} <span>${x.s.toLocaleString()}점</span></li>`).join('')||'<li class="muted">아직 아무도 도전하지 않았어요. 첫 1등이 되어 봐요!</li>';
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="card sbmodal" style="max-width:380px"><div style="display:flex;gap:10px;align-items:center"><span data-spr="${b.spr}" data-sc="5"></span><div><h3 style="margin:0">${kind==='m'?'👑 월간 보스':'⚔️ 주간 보스'}</h3><b>${e_(b.n)}</b><div class="tiny">${P.from.slice(5).replace('-','/')}~${P.to.slice(5).replace('-','/')} · ${K.min}분 · 약점 ${MR.C.skills[b.weak].ic} ${MR.C.skills[b.weak].n} (데미지 ×${MR.C.solo.weakX})</div></div></div>
  <p class="small" style="margin:8px 0 2px">공격력 = ${kind==='m'?'이번 달':'이번 주'} <b>공부 달성률 ${E.pct}%</b> (지금까지 목표 ${E.tgt}점 중 ${E.raw}점)</p>
  <div class="sbmeter"><i style="width:${bp/1.5}%"></i><span style="left:${(GATE/1.5).toFixed(1)}%">${GATE}%</span><span style="left:66.7%">100%</span></div>
  ${AG?`<p class="small sbagain" style="margin:6px 0 2px;padding:6px 8px;border-radius:10px;background:#FFF3D6;color:#2B1D16">🎁 <b>다시 도전 기회!</b> 정식 도전을 다 했는데 아직 못 잡았어요. ${kind==='m'?'이번 달':'이번 주'}만 <b>정식 도전 ${MR.C.solo.again.tries||1}번</b>과 <b>연습 ${MR.C.solo.again.prac||2}번</b>을 더 줄게요. (남은 기회: 정식 ${AG.t}번 · 연습 ${AG.p}번${AG.t?' · 보너스 정식은 달성률과 상관없이 열려요':''})</p>`:''}
  <p class="tiny" style="margin:2px 0 4px">${wait?'📅 주간 보스 정식 도전은 <b>'+wkGoTxt(P)+'부터</b> 열려요. 그때까지 공부로 공격력을 모으고, 연습은 지금도 할 수 있어요! ':''}${E.pct>=100?'💪 100% 달성! 내가 <b>버프</b>를 받아서 공격력이 세져요. 보스를 더 쉽게 이길 수 있어요!':E.pct>=GATE?'⚠️ '+GATE+'% 넘어서 정식 도전할 수 있어요. 하지만 아직 <b>보스가 강해요</b>. 100%가 되면 내가 버프를 받아 더 쉽게 이겨요!':'🔒 공부 달성률 '+GATE+'%부터 정식 도전할 수 있어요. 공부를 더 해서 공격력을 올려요!'} 불은 ◀ ▶로 피하고, 슬라임은 눌러서 처치!</p>
  <p class="tiny muted" style="margin:0 0 6px">점수 = 데미지 + 슬라임 ${MR.C.solo.pts.sp} + 피한 불 ${MR.C.solo.pts.dg} + 남은 하트 ${MR.C.solo.pts.h} + 잡으면 남은 1초 ${MR.C.solo.pts.sec}</p>
  ${helpPickHTML(kind)}
  <h4 style="margin:6px 0 2px">반 랭킹 ${rk?'· 나 '+rk+'등':''}</h4><ol class="sbrank">${rows}</ol>
  ${mine.best?`<p class="tiny">내 최고 기록 <b>${mine.best.score.toLocaleString()}점</b></p>`:''}
  <div class="sbgo" style="display:flex;gap:6px;margin-top:8px"><button class="btn" type="button" data-go="1" ${used?'disabled':''} style="${lock&&!used?'filter:grayscale(.8)':''}">${used?'오늘 정식 도전 끝':bonusT?'🎁 다시 도전 (정식 '+AG.t+'번)':lock?(wait?'🔒 정식 도전 ('+wkGoTxt(P)+'부터)':'🔒 정식 도전 ('+GATE+'%부터)'):'정식 도전 ('+(T-usedN)+'번)'}</button><button class="btn ghost" type="button" data-go="0" ${pracN>=PT&&!bonusP?'disabled':''}>${bonusP?'🎁 보너스 연습 ('+AG.p+'번)':pracN>=PT?'오늘 연습 끝':'연습하기 ('+(PT-pracN)+'번)'}</button></div>
  <p class="tiny muted" style="margin:6px 0 0">${canRec?'정식 도전은 시작하면 오늘 기회를 써요. 그 주(달) 최고 기록만 랭킹에 올라가요.':'로그인하지 않은 화면이라 기록은 이 기기에만 남아요.'}</p><button class="btn ghost" type="button" data-x style="margin-top:6px;width:100%">닫기</button></div>`;
  (SKAPP.phone||document.body).appendChild(m);SK.hydrate(m);m.onclick=ev=>{if(ev.target===m)m.remove()};m.querySelector('[data-x]').onclick=()=>m.remove();
  let fr='';m.querySelectorAll('[data-fr]').forEach(x=>x.onclick=()=>{fr=x.dataset.fr;snd('click');m.querySelectorAll('[data-fr]').forEach(y=>y.setAttribute('aria-pressed',y===x))});
  m.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{if(x.dataset.go==='1'&&lock){if(window.SKSound){try{SKSound.play('warn');SKSound.buzz&&SKSound.buzz([60,40,60])}catch(e){}}toast2(wait?'📅 주간 보스 정식 도전은 '+wkGoTxt(P)+'부터 열려요! 지금은 연습만 할 수 있어요':'⚠️ 아직은 정식 도전할 수 없어요! 공부 달성률 '+E.pct+'% → '+GATE+'%부터 열려요');x.animate&&x.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:240});return}m.remove();openSolo(kind,x.dataset.go!=='1',fr)})}
function openSolo(kind,practice,frId){const now=Date.now(),day=SK.dayKey(),P=MR.soloPeriod(kind,day);if(!P.open){toast2('지금은 열려 있지 않아요');return}
  const S=SKAPP.S,c=S.char||{},E=MR.soloEnergy(S.daily||(SKAPP.computeDaily?SKAPP.computeDaily(S):{}),P,day),me=SKAPP.UID||'me';
  const st=soloStore();st[P.pid]=st[P.pid]||{best:null,days:{}};const ms=st[P.pid];
  const AG=soloAgain(P,ms);let bonus=0;
  if(!practice){if((+ms.days[day]||0)>=MR.C.solo.tries||(AG&&AG.t>0&&(soloWait(P,day)||E.pct<(MR.C.solo.gate||70)))){if(!(AG&&AG.t>0)){toast2('오늘 정식 도전 '+MR.C.solo.tries+'번을 다 했어요');return}bonus=1;ms.bx=(+ms.bx||0)+1;try{SKAPP.save()}catch(e){}}
    else{if(soloWait(P,day)){toast2('📅 주간 보스 정식 도전은 '+wkGoTxt(P)+'부터 열려요');return}
    if(E.pct<(MR.C.solo.gate||70)){if(window.SKSound){try{SKSound.play('warn')}catch(e){}}toast2('⚠️ 아직은 정식 도전할 수 없어요! 공부 달성률 '+(MR.C.solo.gate||70)+'%부터');return}
    ms.days[day]=(+ms.days[day]||0)+1;try{SKAPP.save()}catch(e){}}}
  else{const PT=MR.C.solo.pracTries||2;ms.prac=ms.prac||{};if((+ms.prac[day]||0)>=PT){if(!(AG&&AG.p>0)){toast2('오늘 연습 '+PT+'번을 다 했어요. 내일 또 해요!');return}bonus=1;ms.bp=(+ms.bp||0)+1}else ms.prac[day]=(+ms.prac[day]||0)+1;try{SKAPP.save()}catch(e){}}
  const R=MR.soloCreate(kind,P,{id:me,n:c.name||'나',c:c.color,a:c.animal,j:SK.CLS[c.cls]||c.job,en:E.en,fav:E.fav},now);
  base('bot',{id:R.id,lb:R.lb,be:R.be,boss:R.boss},true,{kind,practice,pid:P.pid,en:E.en,raw:E.raw});M.R=R;M.me=me;
  const F=frId?helpFriends().find(x=>x.id===frId):null;if(F){helpJoin(R,F,E.en,now);if(!practice){M.fr.ck=helpGive(kind,F.id);try{SKAPP.save()}catch(e){}}}
  toast2((bonus?'🎁 다시 도전 기회! ':'')+(practice?'연습 모드! 기록은 남지 않아요':'정식 도전! 3초 뒤 시작')+(F?' · 🤝 '+F.c.name+gwa(F.c.name)+' 함께':''));
  petPerk(R);M.bot=setInterval(botTick,250);botTick()}
async function soloResult(v){if(M.dg)return dgResult(v);const r=v.res||{},s=r.solo||{score:0,dm:0,sp:0,dg:0,h:0,sec:0},box=$m('#mrres'),Z=M.solo,pts=MR.C.solo.pts,me=M.me;
  let rec='';
  let badge='';if(!Z.practice&&r.win){const S=SKAPP.S,B=S.badges=S.badges||{};if(!B[Z.pid]){B[Z.pid]={k:Z.kind,d:SK.dayKey()};badge=Z.kind==='m'?'🏆 월간 보스 트로피를 받았어요!':'🏅 주간 보스 뱃지를 받았어요!';if(ngOn()){const n=SK.NG.piece[Z.kind]||0;S.eggPiece=(S.eggPiece||0)+n;badge+=`<br>🧩 알 조각 +${n}`;if(Z.kind==='m')badge+='<br>📖 히어로 일지 '+SK.NG.kills(S)+'장이 열렸어요! (🏰 망루 성)'}}}
  if(!Z.practice&&r.win&&M.pk==='gem'){const S=SKAPP.S,G=S.bossCk=S.bossCk||{};if(!G[Z.pid]){G[Z.pid]=SK.P2.boss.gem.cookie;badge=(badge?badge+'<br>':'')+'💰 보물 두더지가 🍪 +'+G[Z.pid]+' 를 찾아 줬어요!'}}
  if(!Z.practice){const st=soloStore(),o=st[Z.pid]=st[Z.pid]||{best:null,days:{}};const nb=!o.best||s.score>o.best.score;if(nb)o.best=Object.assign({at:SK.dayKey()},s);try{SKAPP.save()}catch(e){}
    rec=`${badge?`<p class="sbbadge"><b>${badge}</b><br><span class="tiny">뱃지는 [나] 칭호 선반과 랭킹에 쌓여요${ngOn()?' · 🧩 3개면 히든 알!':''}</span></p>`:''}<p>${nb?'🎉 내 최고 기록!':'내 최고 기록 '+o.best.score.toLocaleString()+'점'}</p><p class="tiny" id="sbsend">${SKAPP.MODE_DB?'랭킹에 올리는 중…':'이 기기에만 저장했어요'}</p>`}
  else rec='<p class="tiny">연습이라 기록은 남지 않아요</p>';
  box.innerHTML=`<div class="card"><h2>${r.win?'🏆 보스 처치!':'⏱ 도전 끝!'}</h2><p class="sbscore"><b>${s.score.toLocaleString()}</b>점</p>
   <ul class="mrmvp"><li>🗡 데미지 ${s.dm.toLocaleString()}</li><li>🟢 슬라임 ${s.sp}마리 × ${pts.sp}</li><li>🏃 피한 불 ${s.dg}번 × ${pts.dg}</li><li>❤️ 남은 하트 ${s.h}개 × ${pts.h}</li>${s.sec?`<li>⏱ 남은 시간 ${s.sec}초 × ${pts.sec}</li>`:''}</ul>${M.fr?`<p class="mrhelpr">🤝 <b>${e_(M.fr.n)}</b>${iga(M.fr.n)} 같이 싸워서 <b>${((M.R.P[M.fr.id]||{}).dm||0).toLocaleString()}</b> 데미지를 도왔어요${Z.practice?'':M.fr.ck?`<br>🍪 ${e_(M.fr.n)}에게 쿠키 <b>${M.fr.ck}개</b>를 보냈어요!`:'<br><span class="tiny">오늘은 이 친구에게 이미 쿠키를 보냈어요</span>'}</p>`:''}${rec}<button class="btn" type="button">닫기</button></div>`;
  box.hidden=false;box.querySelector('button').onclick=closeMR;
  if(!Z.practice&&SKAPP.MODE_DB){const el=()=>$m('#sbsend');try{const j=await SKAPP.api('bossSubmit',{kind:Z.kind,pid:Z.pid,score:s.score,dm:s.dm,sp:s.sp,dg:s.dg,h:s.h,sec:s.sec,win:r.win?1:0});
      if(j.sb){window.MR_BRIEF=window.MR_BRIEF||{};MR_BRIEF.sb=j.sb}const L=soloList(Z.kind,Z.pid),rk=soloRankOf(L,me);if(el())el().textContent=rk?`반 랭킹 ${rk}등 (${L.length}명 중)`:'랭킹에 올렸어요'}
    catch(e){if(el())el().textContent='랭킹에 못 올렸어요: '+(e.message||'인터넷을 확인해 주세요')}}}

/* ---------- v1 충전 레이드 던전 (혼자, 하루 1번, 3층) ----------
 * 층: 1층 졸개(체력 100~70%) → 2층 중간 보스(70~40%) → 3층 계절 보스. 2층부터 보스 대표 기술이 나와요.
 * 대표 기술: zone(바닥 경고 칸) · rain(떨어지는 그림자 3개) · center(가운데 브레스) · push(회오리가 밀기) · slip(얼음 바닥) · tap(눌러서 막기) */
const DG_SP={
  spring:{n:'꽃가루 장판 · 진짜 마녀 찾기',seq:['zone','tap'],tap:{ic:'🧙‍♀️',t:'흔들리는 진짜 마녀를 눌러!',need:3,ms:4000,fail:'',good:'진짜 마녀 발견!'},zl:'🌸 독 꽃'},
  summer:{n:'아이스크림 폭격',seq:['rain','rain'],zl:'🍦'},
  sleepy:{n:'하품 공격',seq:['tap','zone'],tap:{ic:'⏰',t:'하품 공격! 알람을 눌러 깨워!',need:6,ms:4000,fail:'sleep',good:'번쩍! 잠이 깼다!'},zl:'💤 졸음 구름'},
  autumn:{n:'낙엽 회오리',seq:['push','zone'],zl:'🍂 낙엽 더미'},
  winter:{n:'얼음 바닥 · 눈덩이',seq:['slip','tap'],tap:{ic:'☃️',t:'눈덩이가 굴러와! 눌러서 깨!',need:4,ms:3500,fail:'hurt',good:'눈덩이 부쉈다!'},zl:'❄'},
  icedragon:{n:'얼음 브레스 · 얼음 감옥',seq:['center','tap'],tap:{ic:'🧊',t:'얼음 감옥! 10번 눌러 탈출!',need:10,ms:5000,fail:'freeze',good:'탈출 성공!'},zl:'🐉 브레스'}
};
function dgMove(t,c){const D=M.dg;if(D.stun>t&&D.stunK==='freeze')return;
  let dx=0,dy=0;if(D.slip>t){D.vx=(D.vx||0)*0.94+M.dir*0.22;D.vy=(D.vy||0)*0.94+M.vd*0.17;dx=D.vx;dy=D.vy}else{D.vx=0;D.vy=0;dx=(D.stun>t?0:M.dir*1.7);dy=(D.stun>t?0:M.vd*1.3)}
  if(D.push>t){if(D.pushAx==='y')dy+=D.pushDir*0.55;else dx+=D.pushDir*0.75}
  if(dx){M.x=Math.max(10,Math.min(90,M.x+dx));c.style.left=M.x+'%';if(M.dir)c.classList.toggle('flip',M.dir<0)}
  if(dy)setY(c,M.y+dy);
  if(D.slip>t&&(M.y<=YMIN||M.y>=YMAX))D.vy=0
  c.classList.toggle('dgstun',D.stun>t)}
function dgZone(x0,w,warn,lab,y0,h){if(y0==null){y0=YMIN-4;h=YMAX-YMIN+8}const D=M.dg,t=sNow(),z={x0,w,y0,h,b:t+warn,id:++D.zq};D.zones.push(z);
  const e=document.createElement('div');e.className='dgz';e.style.left=x0+'%';e.style.width=w+'%';e.style.top=y0+'%';e.style.height=h+'%';e.innerHTML=`<b>${lab}</b><i></i>`;$m('#mra').appendChild(e);z.el=e;snd(M.dg.rid==='summer'?'fall':'warn')}
function dgTap(T){const D=M.dg,t=sNow();if(D.tap)return;const e=document.createElement('button');e.type='button';e.className='dgtap';
  e.style.left=(22+Math.random()*50)+'%';e.style.top=(30+Math.random()*25)+'%';e.innerHTML=`<span>${T.ic}</span><b>${T.t}</b><i>0/${T.need}</i><s><u></u></s>`;
  const o={T,n:0,until:t+T.ms,el:e};D.tap=o;
  e.onpointerdown=ev=>{ev.preventDefault();if(!M||D.tap!==o)return;o.n++;e.querySelector('i').textContent=o.n+'/'+T.need;e.classList.remove('sq');void e.offsetWidth;e.classList.add('sq');snd('click');
    if(o.n>=T.need){D.tap=null;e.remove();const r=doAct({k:'bonus'});const [x,y]=dgMe();pop(T.good+(r&&r.d?' 보스 -'+r.d:''),x,y-50,'crit');snd('kill');D.ok++}};
  $m('#mra').appendChild(e);snd({sleepy:'alarm',winter:'roll',icedragon:'ice',spring:'magic'}[M.dg.rid]||'warn');buzz([30,30,30])}
function dgMe(){const c=M.chars[M.me];return c?center(c):[100,100]}
function dgTick(t){const D=M.dg,v=M.v,me=v.me,SP=DG_SP[D.rid]||DG_SP.winter;
  /* 대표 기술 시작 */
  if(D.floor>=2&&t>=D.next&&!(me&&me.ko>t)){const k=SP.seq[D.floor===2?0:(D.k++%2)];D.next=t+MR.C.dg.every*(D.floor===3?0.8:1);
    if(k==='zone'){/* 3칸 × 앞뒤 2줄 중 2칸: 위아래로도 피할 수 있어요 */const cells=[];[8,38,66].forEach(x=>[0,1].forEach(r=>cells.push([x,r])));cells.sort(()=>Math.random()-.5);
      const mid=(YMIN+YMAX)/2;cells.slice(0,2).forEach(([x,r])=>dgZone(x,26,2600,SP.zl,r?mid:YMIN-4,r?YMAX-mid+4:mid-YMIN+4))}
    else if(k==='rain'){[0,1,2].forEach(i=>dgZone(6+Math.random()*76,15,2000+i*500,SP.zl,YMIN-4+Math.random()*(YMAX-YMIN-10),18))}
    else if(k==='center'){if(D.k%2){dgZone(36,28,2600,SP.zl)}else{const mid=(YMIN+YMAX)/2;dgZone(4,92,2600,SP.zl,mid-7,14)}}
    else if(k==='push'){D.push=t+4500;D.pushAx=Math.random()<.5?'x':'y';D.pushDir=D.pushAx==='x'?(M.x<50?-1:1):(M.y<(YMIN+YMAX)/2?-1:1);const arr=D.pushAx==='x'?(D.pushDir<0?'▶':'◀'):(D.pushDir<0?'▼':'▲');setBan(`🍂 낙엽 회오리! ${arr} 쪽으로 버텨요`,'');setTimeout(()=>setBan(''),2500);snd('wind')}
    else if(k==='slip'){D.slip=t+9000;setBan('❄ 얼음 바닥! 미끄러져요. 미리 멈춰요','');setTimeout(()=>setBan(''),2500);snd('ice')}
    else if(k==='tap')dgTap(SP.tap)}
  /* 바닥 칸 터짐 */
  D.zones=D.zones.filter(z=>{const l=z.b-t;if(l>0){const n=Math.ceil(l/1000)+'';const i=z.el.querySelector('i');if(i.textContent!==n)i.textContent=n;return true}
    z.el.classList.add('boom');setTimeout(()=>z.el.remove(),500);snd('boom');
    if(me&&!(me.ko>t)){const [x,y]=dgMe();if(M.x>=z.x0-2&&M.x<=z.x0+z.w+2&&M.y>=z.y0-2&&M.y<=z.y0+z.h+2){const r=doAct({k:'burn',d:1});pop(r&&r.block?'🛡 막음!':SP.zl+' ❤️-1',x,y-34,'bad');if(!(r&&r.block)){M.el.classList.remove('shk');void M.el.offsetWidth;M.el.classList.add('shk');buzz([80])}}
      else{doAct({k:'dodge'});pop('회피!',x,y-34,'good');snd('heal')}}
    return false});
  /* 누르기 기술 시간 끝 */
  if(D.tap&&t>=D.tap.until){const o=D.tap;D.tap=null;o.el.remove();const [x,y]=dgMe();
    if(o.T.fail==='sleep'){D.stun=t+3000;D.stunK='sleep';D.stunT='💤 잠들었어요! 3초 뒤 깨요';pop('💤 쿨쿨…',x,y-40,'bad')}
    else if(o.T.fail==='freeze'){D.stun=t+3000;D.stunK='freeze';D.stunT='🧊 얼어서 움직일 수 없어요!';pop('🧊 꽁꽁!',x,y-40,'bad')}
    else if(o.T.fail==='hurt'){const r=doAct({k:'burn',d:1});pop(r&&r.block?'🛡 막음!':'☃️ ❤️-1',x,y-40,'bad')}
    else pop('놓쳤다!',x,y-40,'bad');snd('error')}}
function dgFloor(d){const D=M.dg,f=d>=3?3:d;if(f===D.floor){if(d>=4){setBan('⚠️ 마지막 발악!','big');setTimeout(()=>setBan(''),2200);try{SKSound.level(2)}catch(e){}}return}
  D.floor=f;D.next=sNow()+4200;const nm=D.names[f-1];$m('#mrbn').textContent=nm;
  setBan(`🏰 ${f}층 · ${nm}`,'big');snd('crit');buzz([40,30,40]);setTimeout(()=>{if(!M)return;setBan(f>=2?'조심! '+(DG_SP[D.rid]||{}).n:'','');setTimeout(()=>setBan(''),1800)},2000);
  try{SKSound.level(f-1)}catch(e){}
  const b=$m('#mrb');b.classList.remove('dgf1','dgf2','dgf3');b.classList.add('dgf'+f);b.classList.add('morph');setTimeout(()=>b&&b.classList.remove('morph'),1500)}
/* o = {rid, inst, name, spr, title, practice} */
window.dgOpen=function(o){const S=SKAPP.S,c=S.char||{},day=SK.dayKey(),me=SKAPP.UID||'me';
  const used=(S.dgn||[]).some(x=>x.inst===o.inst&&x.day===day);let practice=!!o.practice||used;if(used&&!o.practice)toast2('오늘 던전은 이미 다녀왔어요. 연습으로 들어가요');
  const P=MR.soloPeriod('w',day),E=MR.soloEnergy(S.daily||(SKAPP.computeDaily?SKAPP.computeDaily(S):{}),P,day);
  const names=[o.name+'의 졸개들',o.name+'의 부하 대장',o.name];const now=Date.now();
  const R=MR.dgCreate(o.rid,names[0],o.spr,{id:me,n:c.name||'나',c:c.color,a:c.animal,j:SK.CLS[c.cls]||c.job,en:E.en,fav:E.fav},now);
  base('bot',{id:R.id,lb:R.lb,be:R.be,boss:R.boss},true,{kind:'d',practice,pid:'dg-'+o.rid,en:E.en,raw:E.raw});M.R=R;M.me=me;
  try{const A_=$m('#mra'),bg=SK.VIL&&SK.VIL.caveBg&&SK.VIL.PX?SK.VIL.caveBg():'';if(A_&&bg){A_.style.background=`linear-gradient(180deg,rgba(20,14,40,.15),rgba(20,14,40,.55)),url(${bg}) 0 0/64px 64px`;A_.style.imageRendering='pixelated'}}catch(e){}
  M.dg={rid:o.rid,inst:o.inst,o,names,floor:1,next:0,k:0,zones:[],zq:0,tap:null,stun:0,slip:0,push:0,ok:0,pct:E.pct};
  try{SKSound.bgm('r:'+o.rid);SKSound.level(0)}catch(e){}
  petPerk(R);M.bot=setInterval(botTick,250);botTick();
  setTimeout(()=>{if(M&&M.dg){$m('#mrtag').textContent='🏰 던전 · 혼자'+(practice?' 연습':' 오늘 1번')+' · 공부 달성률 '+E.pct+'%';setBan('🏰 1층: '+names[0]+'!','big');setTimeout(()=>setBan(''),2400)}},400)};
function dgResult(v){const r=v.res||{},s=r.solo||{score:0,dm:0,sp:0,dg:0,h:0,sec:0},box=$m('#mrres'),D=M.dg,Z=M.solo,S=SKAPP.S,day=SK.dayKey(),K=MR.C.dg;
  const floor=r.win?3:D.floor,toRaid=Math.round(s.dm*K.toRaid);let rec='';
  if(!Z.practice){(S.dgn=S.dgn||[]).push({inst:D.inst,rid:D.rid,day,dmg:toRaid,floor,win:r.win?1:0});
    if(r.win){S.dgWin=S.dgWin||{};S.dgWin[D.rid]=(S.dgWin[D.rid]||0)+1;S.eggPiece=(S.eggPiece||0)+1;S.dgT=S.dgT||{};if(!S.dgT[D.rid])S.dgT[D.rid]={t:D.o.name+' 던전 정복자',d:day}}
    try{SKAPP.save()}catch(e){}
    rec=`<p>⚡ ${e_(D.o.name)} 체력 <b>-${toRaid.toLocaleString()}</b> (던전 데미지의 ${Math.round(K.toRaid*100)}%)</p>${r.win?`<p class="sbbadge"><b>🧩 히든 알 조각 +1 (${S.eggPiece%K.piece||K.piece}/${K.piece})</b>${S.dgT[D.rid].d===day?`<br><span class="tiny">칭호 [${e_(S.dgT[D.rid].t)}] 획득!</span>`:''}</p>`:''}`}
  else rec='<p class="tiny">연습이라 보스 체력은 그대로예요</p>';
  box.innerHTML=`<div class="card"><h2>${r.win?'🏆 던전 클리어!':'🏰 '+floor+'층까지 갔어요!'}</h2>
   <ul class="mrmvp"><li>🗡 던전 데미지 ${s.dm.toLocaleString()}</li><li>🏃 피한 공격 ${s.dg}번</li><li>✨ 대표 기술 막기 ${D.ok}번</li><li>❤️ 남은 하트 ${s.h}개</li></ul>${rec}
   <p class="tiny muted">공부 달성률 ${D.pct}%로 싸웠어요. 공부를 더 하면 더 세져요. 정식 입장은 하루 1번(${MR.C.solo.gate||70}%부터), 연습은 일주일에 ${(SK.DG&&SK.DG.prac)||2}번!</p><button class="btn" type="button">닫기</button></div>`;
  box.hidden=false;box.querySelector('button').onclick=()=>{closeMR();try{SKAPP.rerender&&SKAPP.rerender()}catch(e){}}}
})();
