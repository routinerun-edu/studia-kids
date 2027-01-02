/* ===== 새 스터디아 (2026-12-30 오픈) =====
 * "체크 한 번이 보스 한 대". 화면은 [오늘]·[마을]·[나] 3개, 화폐는 ⭐ 공부 점수와 🍪 쿠키 2가지, 마을은 5곳.
 * 이 파일: 켜지는 날짜 · 데이터 이어받기(정리 선물) · 마을 5곳 · 망루 성 · 히어로 일지 · 복귀 선물.
 * [오늘]·[나] 화면은 index.html의 ngToday·ngMe.
 *
 * 켜짐: 12월 30일 0시(한국)부터 모두. 그 전에는 test 계정과 서버 없는 화면에서만 (?ng=0 이면 옛 화면).
 * 데이터: 옛 칸은 지우지 않고 S.ng 한 칸만 더해요 → 옛 화면으로 되돌려도 그대로 보여요.
 *   S.ng={v:1, at:새 규칙 시작일, cw:[그 전에 받은 상 열쇠], gift:{gear,gck,pcs,ck}, seen:안내 본 날}
 *   S.back={날짜:쉰 날 수}  복귀 선물 (방패 1 + 🍪) */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;
const QS=new URLSearchParams(location.search);
const N=SK.NG={open:'2026-12-30',gearCk:5,pcsCk:1,itemCk:{gear:5,chest:15},libEgg:3,back:{days:3,ck:10},piece:{w:1,m:1}};
const A=()=>V.env(),E=s=>V.esc(s);
N.live=()=>SK.dayKey()>=N.open;/* 날짜만 (보호자 화면·도서관) */
N.on=function(){try{const a=A();if(!a||a.UI.mode!=='student'||a.READONLY||!a.S||!a.S.char)return false;if(N.live())return true;if(QS.get('ng')==='0')return false;
  return !a.UID||a.UID==='kidstest'||/^test/.test(a.UID)}catch(e){return false}};

/* ---------- 데이터 이어받기 ---------- */
/* 앱이 열릴 때 한 번. before = 바꾸기 전 🍪 (index.html petCookies) */
N.convert=function(S,today,hasLogs){if(S.ng)return false;const ad=S.adv||{},eq=ad.eq||{};
  const gear=(+eq.w||0)+(+eq.s||0)+(+eq.c||0),pcs=Math.max(0,+ad.pcs||0);
  S.ng={v:1,at:today>=N.open?N.open:today,cw:Object.keys(S.coopWins||{}),gift:{gear,pcs,ck:gear*N.gearCk+pcs*N.pcsCk},on:today};
  /* 이번 달 월간 보스를 이미 잡았으면 알 조각 1개도 챙겨 줘요 */
  /* 이미 상을 받은 월말 레이드에 다시 도전해 기록이 오르면, 오른 만큼만 🍪로 줘요 (cv = 바꿀 때까지 받은 값) */
  S.ng.cv={};Object.keys(S.coopWins||{}).forEach(k=>{if(/#mr$/.test(k))S.ng.cv[k]=+S.coopWins[k]||0});
  try{const P=window.MR&&MR.soloPeriod('m',today);if(P&&(S.badges||{})[P.pid]){S.eggPiece=(S.eggPiece||0)+N.piece.m;S.ng.gift.pc=N.piece.m}}catch(e){}
  if(!hasLogs)S.ng.seen='';return true};
N.itemsCk=S=>(S.items||[]).reduce((n,x)=>n+(N.itemCk[x.kind]||0),0);/* 과목 보스 장비 카드·시즌 상자 → 🍪 */
/* 새 규칙이 시작된 뒤 🥚 알 부화 점수로 주던 선물은 모두 🍪로 (알은 공부한 날로만 자라요) */
N.oldEgg=(S,d)=>!S.ng||d<S.ng.at;
N.oldWin=(S,k)=>!S.ng||S.ng.cw.indexOf(k)>=0;
N.oldVal=(S,k,v)=>S.ng&&S.ng.cv&&S.ng.cv[k]!=null?Math.min(v,S.ng.cv[k]):v;
N.cookies=function(S,x){if(!S.ng)return 0;let n=(+S.ng.gift.ck||0)+N.itemsCk(S);
  Object.keys(S.coopWins||{}).forEach(k=>{const v=+S.coopWins[k]||0;n+=N.oldWin(S,k)?v-N.oldVal(S,k,v):v});/* 주간 도장·주간/월간 보스·레이드 상 */
  Object.keys(S.back||{}).forEach(()=>{n+=N.back.ck});
  Object.keys(S.loot||{}).forEach(d=>{if(d>=S.ng.at)n+=3*(S.loot[d]||[]).filter(t=>t==='e').length});
  const lib=((S.libSrv&&S.libSrv.egg)||[]).filter(y=>y&&y.d>=S.ng.at).reduce((a,y)=>a+(+y.p||0),0);n+=Math.floor(lib*N.libEgg/10);
  return n+(x||0)};

/* ---------- 히어로 일지: 월간 보스를 잡을 때마다 한 장 ---------- */
N.kills=S=>Object.values((S||A().S).badges||{}).filter(x=>x&&x.k==='m').length;
N.pages=function(ch){const S=A().S,old=((S.adv||{}).pg||{})[ch.ch]||[];if(ch.ch<=N.kills(S))return ch.pages.map((_,i)=>i);const p=[...new Set(old.concat(N.F&&N.F.pages?N.F.pages(S,ch):[]))].filter(i=>i<ch.pages.length);if(ch.ch===1&&p.indexOf(0)<0)p.push(0);return p.sort((a,b)=>a-b)};
N.storyBook=function(openCh){const a=A(),K=N.kills(a.S),sh=document.createElement('div');sh.className='sheet ngbook';
  const draw=c=>{const L=V.story;
    if(c){const pg=N.pages(c);sh.innerHTML=`<div class="in"><div class="row between"><h2>📖 ${E(c.t)}</h2><button class="chip" id="bk">◀ 목차</button></div>
      ${c.pages.map((p,i)=>pg.indexOf(i)>=0?`<button type="button" class="card vnpick" data-p="${i}"><b>${i+1}쪽 <span>▶ 보기</span></b><p class="small vtale">${E(V.fill(((V.vn[c.ch]||[])[i]||[['n',p]])[0][1]))}</p></button>`:`<div class="card" style="opacity:.55"><b>${i+1}쪽</b><p class="small">🔒 모험 들판을 더 걸으면 열려요</p></div>`).join('')}${N.fieldCard()}</div>`;
      sh.querySelector('#bk').onclick=()=>draw();N.fieldBind(sh);
      sh.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{V.snd('click');const p=+b.dataset.p,end=N.lastPage(c,p)&&!!N.fieldCard();await V.vnScene(c,p,end?{btn:'다 읽었어요 ▶'}:{});if(p===0){const g=N.F.adv(A().S).pg,r=g[c.ch]=g[c.ch]||[];if(r.indexOf(0)<0){r.push(0);A().save()}}/* 들판에서 첫 쪽이 또 나오지 않게 */if(end)N.toField()});return}
    sh.innerHTML=`<div class="in"><div class="row between"><h2>📖 히어로 일지</h2><button class="chip" id="x">닫기</button></div>
     <p class="small">🗺️ <b>모험 들판</b>에서 이야기 돌까지 가면 <b>한 쪽씩</b>, 👑 <b>월간 보스</b>를 잡으면 <b>한 장씩</b> 열려요. (월간 보스 ${K}번 잡음)</p>
     ${N.fieldCard()}
     ${L.map(c=>{const n=N.pages(c).length;return n?`<button type="button" class="card evcard ngch" data-c="${c.ch}"><b>${c.ch}장 · ${E(c.t.replace(/^\d+장[ .·:]*/,''))}</b><span class="tiny">${n>=c.pages.length?'모두 열림':n+'/'+c.pages.length+'쪽'} ▶</span></button>`:`<div class="card ngch off"><b>${c.ch}장 · ???</b><span class="tiny">🔒 모험 들판 ${c.ch}장 또는 월간 보스 ${c.ch}번째 처치</span></div>`}).join('')}</div>`;
    sh.querySelector('#x').onclick=()=>sh.remove();N.fieldBind(sh);sh.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{V.snd('click');draw(L.find(c=>c.ch===+b.dataset.c))})};
  a.phone.appendChild(sh);draw(openCh)};
/* 지금 열린 이야기의 맨 끝 쪽인지 (바로 다음 쪽·다음 장이 아직 잠김) */
N.lastPage=function(c,p){if(p+1<c.pages.length)return N.pages(c).indexOf(p+1)<0;const n=V.story.find(x=>x.ch===c.ch+1);return !n||!N.pages(n).length};
/* 들판이 잠겼을 때: 창을 닫고 [오늘]의 [했어요] 버튼(또는 마무리 상자 버튼)을 보여 주고 짚어 줘요 */
N.toTodo=function(){const a=A(),st=N.F.state();a.phone.querySelectorAll('.sheet').forEach(x=>x.remove());a.UI.tab='today';a.render();
  const el=document.getElementById(st==='box'?'finish':'studyCard');if(!el)return;const t=document.createElement('div');t.className='ngpt';
  t.innerHTML=st==='box'?'👇 공부를 다 했으면 이 버튼을 눌러요. 상자를 열면 <b>모험 들판</b>이 열려요!':'👇 공부한 과목의 <b>[했어요]</b>를 눌러요. 그다음 🎁 마무리 상자를 열면 <b>모험 들판</b>이 열려요!';
  if(st==='box')el.before(t);else{const h=el.firstElementChild;h?h.after(t):el.prepend(t)}el.classList.add('ngptd');setTimeout(()=>(st==='box'?t:el).scrollIntoView({block:st==='box'?'center':'start',behavior:'smooth'}),60)};
/* 열린 데까지 다 읽으면: 일지 → 모험 들판. 아직 못 나가면 먼저 할 일(공부 체크·마무리 상자)로 데려다줘요 */
N.toField=function(){const a=A(),st=N.F.state(),fin=N.F.at(N.F.adv(a.S).pos).lap>0,m=document.createElement('div');m.className='modal';
  const shut=()=>{m.remove();a.phone.querySelectorAll('.sheet').forEach(x=>x.remove())},todo=()=>{shut();N.toTodo()};
  const go={go:['⚔️ 모험하러 가기',()=>{shut();N.H.prep()}],lock:['📋 공부 체크하러 가기',todo],box:['🎁 마무리 상자 열러 가기',todo]};go.again=go.go;const g=go[st];
  const msg={go:fin?'이야기는 끝까지 봤지만 들판은 계속 달릴 수 있어요!':'다음 이야기는 <b>모험 들판</b>에 있어요. 이야기 돌까지 가면 한 쪽이 열려요!',lock:'다음 이야기는 <b>모험 들판</b>에 있어요. 오늘 공부를 체크하고 🎁 마무리 상자를 열면 모험할 수 있어요.',box:'공부 체크 완료! 🎁 마무리 상자만 열면 <b>모험 들판</b>에서 모험할 수 있어요.',done:'오늘 모험은 벌써 끝냈어요. 내일 공부하고 다음 이야기를 열러 가요!',tired:'오늘 도전은 끝! 내일 남은 칸부터 이어서 가요.'};msg.again=msg.go;
  m.innerHTML=`<div class="card" role="dialog" aria-label="모험 들판으로" style="max-width:340px;text-align:center;align-items:center"><div class="ngbig">🗺️</div><h3>여기까지 읽었어요!</h3><p class="small">${msg[st]}</p>${g?`<button class="btn" type="button" data-go>${g[0]}</button>`:''}<button class="btn ghost" type="button" data-x>${g?'일지 더 보기':'좋아요'}</button></div>`;
  a.phone.appendChild(m);m.querySelector('[data-x]').onclick=()=>{V.snd('click');m.remove()};if(g)m.querySelector('[data-go]').onclick=()=>{V.snd('click');g[1]()}};

/* ---------- 🏰 망루 성: 주간 보스 · 월간 보스 · 월말 레이드 · 히어로 일지 · 명예의 전당 ---------- */
N.castle=function(){const a=A(),sh=document.createElement('div');sh.className='sheet vcastle ngcastle';
  const raid=window.mrCardHTML?mrCardHTML({noSolo:true,always:true}):'',solo=window.mrSoloHTML?mrSoloHTML():'';
  sh.innerHTML=`<div class="in"><div class="vcbg"><b>🏰 망루 성</b><button class="chip" id="x">나가기</button></div>
   <p class="small">공부한 만큼 <b>공격력</b>이 세져요. 혼자 가거나 🤝 친구 1명을 데려가서 큰 보스와 겨뤄요.</p>
   ${N.fieldCard()}
   <div class="row" style="gap:8px"><button class="btn ghost" id="bk" type="button" style="flex:1">📖 히어로 일지</button><button class="btn ghost" id="hf" type="button" style="flex:1">🏛 명예의 전당</button></div>
   <div id="hof" hidden></div>
   ${solo||'<div class="card"><p class="small">지금 열린 주간·월간 보스가 없어요.</p></div>'}
   ${raid}
   <div class="card" style="gap:4px"><b>🧩 알 조각 모으기</b><p class="small" style="margin:0">주간 보스 처치 1개 · 월간 보스 처치 1개 · 기본 알 4종 모으기 1개. <b>3개</b>면 히든 알! 월말 레이드를 깨면 🥚 레어 펫 알을 바로 받아요.</p></div>
   <details class="card fold"><summary><b>⚔️ 주간 보스 달력 ▾</b></summary>${a.weekBossList?a.weekBossList():''}</details></div>`;
  a.phone.appendChild(sh);a.hydrate(sh);N.fieldBind(sh);if(window.mrBind)mrBind(sh);
  /* 도전 창이 이 창 위에 뜨도록 먼저 닫아요 */
  sh.addEventListener('click',e=>{const t=e.target.closest('[data-mr]');if(t&&t.dataset.mr!=='soon')setTimeout(()=>sh.remove(),0)});
  sh.querySelector('#x').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
  sh.querySelector('#bk').onclick=()=>{V.snd('click');N.storyBook()};
  sh.querySelector('#hf').onclick=()=>{const h=sh.querySelector('#hof');V.snd('click');if(!h.innerHTML){h.innerHTML=a.hofHTML();a.hydrate(h)}h.hidden=!h.hidden;if(!h.hidden)h.scrollIntoView({block:'nearest',behavior:'smooth'})}};

/* ---------- 오늘 할 일 (3단계: 공부 체크 → 마무리 상자 → 모험 들판) ---------- */
N.course=function(old){const a=A(),t=a.TODAY(),emoOK=!!(a.S.emo&&a.S.emo[t]&&!a.S.emo[t].demo);
  const steps=[{k:'check',ic:'📋',n:'공부 체크하기',sub:'한 번 체크하면 보스 한 대!',ok:a.hasStudy(a.S.logs[t]),go:()=>{a.UI.tab='today'}},
   {k:'emo',ic:'🎁',n:'마무리 상자 열기',sub:'마음 체크하고 🍪 받기',ok:emoOK,go:()=>{a.UI.tab='emo'}}].concat(N.F&&N.F.state?[{k:'field',ic:'⚔️',n:'모험 들판에서 모험하기',sub:'몬스터를 물리치고 🍪 받기',ok:/^(done|tired)$/.test(N.F.state()),go:()=>{a.UI.tab='today'}}]:[]);
  return {on:false,why:old.why,away:old.away,steps,next:steps.find(x=>!x.ok)}};

/* ---------- 모험 들판 (field2.js): 공부 체크 + 마무리 상자 뒤에 나가요 ---------- */
N.fieldCard=book=>N.F&&N.F.card&&A().S?N.F.card(book):'';/* book = 아래에 📖 히어로 일지 버튼도 ([오늘]) */
N.fieldBind=root=>{if(N.F&&N.F.bind)N.F.bind(root);root.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{V.snd('click');N.storyBook()})};

/* ---------- 마을 5곳 ---------- */
N.TOWN=['board','raid','moon','pet','home'];
N.quick=[['board','🪧','게시판'],['raid','🏰','망루 성'],['moon','🌙','도서관'],['pet','🐾','펫 둥지'],['home','🏠','내 집']];
N.names={board:'햇살 게시판',raid:'망루 성',moon:'달빛도서관',pet:'펫 둥지',home:'내 집'};
N.tour=[['board','🪧 햇살 게시판이야. 새 소식과 이벤트가 붙고, 내 편지와 친구 쪽지도 여기서 봐.'],
 ['raid','🏰 망루 성이야. 주간 보스와 월간 보스, 월말 레이드에 도전해. 공부한 만큼 공격력이 세져! 월간 보스를 잡으면 히어로 일지가 한 장 열려.'],
 ['moon','🌙 달빛도서관이야. 문제를 풀고 책을 읽고 25분 집중도 할 수 있어. 꽃을 모아 🍪로 바꿔 봐.'],
 ['pet','🐾 펫 둥지야. 공부한 날만큼 알이 자라고, 🍪로 먹이를 주고 방을 꾸며. 🧩 조각 3개면 히든 알!'],
 ['home','🏠 너의 집이야. 스탯과 스킬, 장비를 키워서 더 강해지고, 내 카드, 칭호, 기록 달력, 랭킹을 볼 수 있어.']];
N.badge=function(k,old){const a=A();if(k==='board'){const n=(+old('news')||0)+(a.mlUnread?a.mlUnread().length:0);return n?String(n):''}
  if(k==='raid'){try{const t=a.TODAY(),R=old('raid');if(R)return R;const P=MR.soloPeriod('w',t),B=a.S.badges||{};if(P.open&&t>=(P.go||P.from)&&!B[P.pid])return '⚔️'}catch(e){}return ''}
  if(k==='pet')return old('pet');return ''};

/* ---------- 새 스터디아 안내 카드 3장 + 정리 선물 (처음 한 번) ---------- */
N.guide=function(done){const a=A(),S=a.S,G=S.ng&&S.ng.gift||{},it=N.itemsCk(S),tot=(+G.ck||0)+it;
  const c=[`<div class="ngbig">⚔️</div><h2>새 스터디아가 열렸어요!</h2><p>앱을 열면 바로 <b>🌟 오늘</b>이에요.<br>공부를 체크하면 그 자리에서 <b>과목 보스를 한 대</b> 때려요. 다 했으면 🎁 마무리 상자!</p>`,
   `<div class="ngbig">🏘️</div><h2>마을은 딱 5곳</h2><p class="ng5">${N.quick.map(q=>`<span>${q[1]}<small>${q[2]}</small></span>`).join('')}</p><p>모으는 것도 2가지뿐!<br><b>⭐ 공부 점수</b>는 체크로만 쌓이고, <b>🍪 쿠키</b>는 펫에게 써요.</p>`];
  if(tot||G.pc)c.push(`<div class="ngbig">🎁</div><h2>정리 선물이 도착했어요</h2><p class="small">펫과 알, 점수, 칭호는 그대로 가져왔어요. 이제 안 쓰는 것은 🍪로 바꿨어요.</p>
    <div class="ngift">${G.gear?`<span>⚔️ 장비 강화 ${G.gear}단계</span><b>🍪 ${G.gear*N.gearCk}</b>`:''}${G.pcs?`<span>🔩 장비 조각 ${G.pcs}개</span><b>🍪 ${G.pcs*N.pcsCk}</b>`:''}${it?`<span>🎴 모아 둔 아이템</span><b>🍪 ${it}</b>`:''}${G.pc?`<span>👑 이번 달 월간 보스 처치</span><b>🧩 ${G.pc}</b>`:''}</div>${tot?`<p>모두 합쳐 <b>🍪 ${tot}</b></p>`:''}`);
  let i=0;const m=document.createElement('div');m.className='modal ngg';
  const draw=()=>{const last=i===c.length-1;m.innerHTML=`<div class="card" role="dialog" aria-label="새 스터디아 안내">${c[i]}<div class="vidots">${c.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><button class="btn" type="button">${last?'시작하기!':'다음 ▶'}</button></div>`;
    m.querySelector('.btn').onclick=()=>{V.snd(last?'item':'click');if(last){S.ng.seen=a.TODAY();a.save();m.remove();done&&done()}else{i++;draw()}}};
  a.phone.appendChild(m);draw()};

/* ---------- 모양 ---------- */
const css=`.ngpt{background:#FFE27A;border:3px solid #3A2418;border-radius:12px;padding:9px 12px;font-size:14.5px;line-height:1.45;color:#2B1D16;animation:ngpt .7s 4 alternate}@keyframes ngpt{to{transform:translateY(-4px)}}.ngptd .check:not(:disabled):not([aria-disabled]),#finish.ngptd{animation:ngptd .7s 8 alternate}#studyCard.ngptd{scroll-margin-top:10px}.ngptd .done .check{animation:none}@keyframes ngptd{to{box-shadow:0 0 0 5px #FFD84A,0 0 18px 6px rgba(255,190,40,.8)}}@media (prefers-reduced-motion:reduce){.ngpt,.ngptd .check,#finish.ngptd{animation:none!important}}
.ngbig{font-size:54px;text-align:center;line-height:1.1}.ngg .card{max-width:360px;text-align:center;align-items:center}.ngg h2,.ngg p{text-align:center;margin:4px 0}.ngg .btn{width:100%}
.ng5{display:flex;justify-content:center;gap:8px;font-size:28px}.ng5 span{display:flex;flex-direction:column;align-items:center}.ng5 small{font-size:12px}
.ngift{display:grid;grid-template-columns:1fr auto;gap:6px 14px;width:100%;background:#FFF7E0;border:2px solid #E7D2A4;border-radius:12px;padding:10px 14px;text-align:left}
.ngquick{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 10px}.ngquick button{border:2px solid #3A2418;border-radius:14px;background:linear-gradient(#FFF7E0,#FFE3A3);padding:6px 2px;font:inherit;font-size:12px;font-weight:800;color:#3A2418;cursor:pointer;display:flex;flex-direction:column;align-items:center;box-shadow:0 3px 0 #3A2418}
.ngquick i{font-style:normal;font-size:22px;line-height:1.2}.ngch{display:flex!important;flex-direction:row!important;justify-content:space-between;align-items:center;gap:8px;text-align:left;width:100%}.ngch.off{opacity:.5}.ngcastle .in{display:flex;flex-direction:column;gap:8px}.ngcastle .in>.vcbg{margin-bottom:0;height:62px}.ngcastle .vcbg .chip{color:#3A2418}
.scene.ng{height:210px}.scene.ng .speech{top:auto;bottom:6px;left:8px;right:8px;max-width:none;width:auto;text-align:center;padding:5px 8px;font-size:13.5px}.scene.ng .speech:after,.scene.ng .speech:before{display:none}
.nghp{gap:6px!important;padding:10px 14px!important}.nghp .bar{height:16px}.ngult{display:flex;align-items:center;gap:8px;font-size:13px}.ngult .bar{flex:1;height:10px}.ngult.full{color:#B0412E;font-weight:800}
.quest .qhp{display:block;height:7px;border-radius:5px;background:#E9DCC4;overflow:hidden;margin-top:5px;max-width:170px}.quest .qhp i{display:block;height:100%;background:linear-gradient(#FF8A80,#E2453C)}
.ngwb{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;width:100%;text-align:left}.ngwb .bar{height:12px}
.ngcal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px}.ngcal div{border-radius:9px;background:#F4EDDF;padding:4px 0;min-height:36px;color:#7A6A58}.ngcal .ok{background:#FFE08A;color:#3A2418;font-weight:800}.ngcal .td{outline:2px solid #E2453C}.ngcal .no{background:none}.ngcal b{display:block;font-size:12px}
.ngsum{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center}.ngsum span{background:#FFF7E0;border:2px solid #E7D2A4;border-radius:12px;padding:8px 2px;font-size:12.5px}.ngsum b{display:block;font-size:18px}`;
const el=document.createElement('style');el.textContent=css;document.head.appendChild(el);
})();
