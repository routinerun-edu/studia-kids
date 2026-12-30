/* ===== 들판 영웅: 직업 4가지 · 레벨 · 스탯 · 스킬 · 같이 가는 펫 (2026-12-30) =====
 * 직업마다 평타 하나는 정해져 있고(a1), 스킬 3개(s1 모으기·s2 광선·s3 바람) 중 2개, 궁극기 2개 중 1개를 골라요. 실제 싸움은 field2.js, 숫자는 모두 이 파일.
 * 직업·펫·스킬·포션 고르기는 들판 나가기 전 [출발 준비](H.prep), 스탯·스킬 레벨·장비 강화와 설명은 내 집(H.homeCard, H.sheet).
 * 기록: S.hero={v:1, job:지금 직업, xp:경험치, bag:HP 포션 수, st:{직업:{s,i,a,h}}, sk:{직업:{a1,s1,s2,s3,u1,u2}}, eq:{직업:{s:['s1','s2'],u}}, pet:'알키@시작일'(비면 지금 파트너)}
 *   예전 두 번째 평타(sk.a2)에 쓴 점수는 세지 않아요 → 저절로 돌려받아요.
 *   찍은 스탯·스킬은 직업마다 따로 남아요 → 직업을 바꿔도 잃는 게 없어요.
 *   처음 열 때 xp = 지금까지 걸어온 들판 칸(S.adv.pos) × posXp → 먼저 놀던 학생은 그만큼 높은 레벨로 시작
 * 랭킹 점수·과목 보스·보호자 리포트와는 상관없어요. 서버도 안 바뀌어요 (친구에게는 v1sum.pet.hr=[직업,레벨]).
 * 캐릭터 그림은 img/hero/<동물>-<직업>.png, 읽는 곳은 game-data.js의 SK.heroArt */
(function(){
'use strict';
const V=SK.VIL;if(!V||!SK.NG)return;const N=SK.NG,A=()=>V.env(),E=s=>V.esc(s);
const H=N.H={
 lvMax:40,need:lv=>60+lv*30,posXp:25,/* 레벨 lv → lv+1 에 필요한 경험치 */
 xp:{small:2,mob:5,elite:10,boss:60,node:{item:5,chest:5,mob:10,boss:20,story:20},study:10,studyMax:80},
 stPt:3,skEvery:2,skMax:5,skUp:.12,skArea:.03,resetCk:5,
 stat:{s:{n:'힘',ic:'💪',d:'평타 +2% · 스킬 +1%'},i:{n:'지능',ic:'🧠',d:'궁극기 +2% · 스킬 +1% · ⚡ +1%'},a:{n:'민첩',ic:'💨',d:'크리 +0.4% · 빠르기 +0.4%'},h:{n:'체력',ic:'❤️',d:'5점이 모이면 하트 +1'}},
 main:.015,/* 직업 스탯 1점마다 모든 공격에 더 */
 gather:.15,gatherMax:.9,/* 몰아 때리기: 궁극기에 같이 맞은 몬스터 1마리 늘 때마다 +15%, 최대 +90% */
 sGather:.05,sGatherMax:.3,/* 스킬은 1마리 늘 때마다 +5%, 최대 +30% */
 pot:{max:5,ck:2,heal:2,cd:3},/* HP 포션: 가방 칸 · 쿠키 · 채우는 하트 · 다시 마시기(초) */
 petK:{match:1.6,es:.05}};

/* ---------- 직업과 스킬 ----------
 * dm = 내 힘 × dm, big = 세 번째 공격 배수. 궁극기 kind: me(내 둘레) · pack(가장 많이 모인 곳) · line(앞으로 쭉)
 * 스킬 sh: pull(R 안을 끌어모아 hold초 묶기, rg=던지는 거리, 0이면 내 둘레) · beam(길이 L, 굵기 반 w, 3번 나눠 맞음) · wind(길이 L, 반 각도 an 부채꼴로 밀치기)
 *   cd 다시 쓰기(초). hop 옆 몬스터로 번개, guard 방패, back 뒤로 물러나기, frz 얼리기
 * R 범위, hit 번 연속 × t, 마무리 f, pull 끌어모으기 */
H.J={
 war:{n:'전사',ic:'🗡️',m:'s',hp:1,d:'가까이 붙어서 힘차게 베어요',ex:'하트 +1로 시작',
  a1:{n:'세 번 베기',ic:'⚔️',d:'빠르게 세 번 베고, 세 번째는 아주 크게!',dm:1,big:1.9,R:30,cd:.25},
  s1:{n:'회오리 베기',ic:'🌀',sh:'pull',d:'빙글 돌며 둘레의 몬스터를 내 앞으로 끌어모아요',dm:1.5,cd:8,R:66,rg:0,hold:1},
  s2:{n:'대검 기운',ic:'🗡️',sh:'beam',d:'대검에서 나온 굵은 기운이 앞에 선 몬스터를 모두 지나가요',dm:2.7,cd:6,L:130,w:15},
  s3:{n:'칼바람',ic:'🌬️',sh:'wind',d:'부채꼴로 칼바람을 날려 넓게 베고 밀쳐 내요',dm:1.9,cd:5,L:78,an:.8},
  u1:{n:'천둥 난무',ic:'⚡',d:'둘레의 몬스터 사이를 번개처럼 오가며 베어요',kind:'me',R:88,hit:9,t:.5,f:7.5},
  u2:{n:'대지 가르기',ic:'🌋',d:'넓게 끌어모은 다음 땅을 내리쳐 한 방에!',kind:'me',R:112,hit:5,t:.25,f:10,pull:1}},
 pal:{n:'성기사',ic:'🛡️',m:'h',hp:1,d:'빛의 검과 방패로 버티며 싸워요',ex:'하트 +1로 시작',
  a1:{n:'빛의 검',ic:'✨',d:'세 번째 베기에서 앞으로 빛이 날아가 뒤까지 때려요',dm:.85,big:1.5,R:30,cd:.27},
  s1:{n:'부르는 종',ic:'🔔',sh:'pull',d:'커다란 종이 떨어지면 몬스터들이 종 아래로 모여요',dm:1.3,cd:8,R:62,rg:70,hold:1.2},
  s2:{n:'빛의 창',ic:'🔱',sh:'beam',d:'빛으로 된 긴 창이 한 줄로 쭉 뻗어 모두 꿰뚫어요',dm:2.6,cd:6,L:145,w:12},
  s3:{n:'방패 밀치기',ic:'🛡️',sh:'wind',d:'방패로 밀쳐 내요. 맞으면 다음 공격을 한 번 막아 줘요',dm:1.6,cd:5,L:64,an:.95,guard:1},
  u1:{n:'심판의 빛',ic:'🌟',d:'넓은 둘레의 몬스터마다 빛기둥이 내리고 하트 1개 회복',kind:'me',R:108,hit:6,t:.45,f:7,heal:1},
  u2:{n:'수호의 성벽',ic:'🏰',d:'밀쳐 내는 빛의 벽! 방패 3개와 하트 2개를 얻어요',kind:'me',R:80,hit:4,t:.4,f:6,heal:2,guard:3,push:1}},
 arc:{n:'궁수',ic:'🏹',m:'a',hp:0,crit:.08,d:'멀리서 화살을 쏘며 피해 다녀요',ex:'크리 확률 +8%',
  a1:{n:'세 갈래 화살',ic:'🏹',d:'화살 3발이 퍼져 나가고, 세 번째는 5발!',dm:.42,big:1,R:135,cd:.36,far:1},
  s1:{n:'덫 화살',ic:'🪢',sh:'pull',d:'화살이 떨어진 곳에 덩굴 덫이 펼쳐져 몬스터를 꽁꽁 묶어요',dm:1.1,cd:8,R:56,rg:125,hold:1.4},
  s2:{n:'꿰뚫는 화살',ic:'🎯',sh:'beam',d:'커다란 화살이 끝까지 날아가며 한 줄을 모두 꿰뚫어요',dm:2.5,cd:6,L:205,w:10},
  s3:{n:'깃털 바람',ic:'🪶',sh:'wind',d:'깃털 바람으로 밀치면서 나는 뒤로 폴짝 물러나요',dm:1.5,cd:5,L:84,an:.65,back:1},
  u1:{n:'별똥별 화살비',ic:'🌠',d:'몬스터가 가장 많이 모인 곳에 화살비가 쏟아져요',kind:'pack',R:62,hit:12,t:.5,f:6.5},
  u2:{n:'폭풍의 한 발',ic:'🌪️',d:'한 줄로 끝까지 날아가는 커다란 화살. 줄을 세워 쏴요!',kind:'line',R:34,hit:3,t:.4,f:12}},
 mag:{n:'마법사',ic:'🪄',m:'i',hp:0,g:.2,d:'마법으로 여럿을 한꺼번에 공격해요',ex:'⚡ 궁극기가 20% 빨리 차요',
  a1:{n:'불덩이',ic:'🔥',d:'부딪히면 펑! 옆에 있는 몬스터까지 맞아요',dm:.95,big:1.5,R:140,cd:.44,far:1,spl:27},
  s1:{n:'작은 블랙홀',ic:'🌑',sh:'pull',d:'까만 구멍이 넓은 곳의 몬스터를 한 점으로 빨아들여요',dm:1.1,cd:8,R:68,rg:115,hold:1},
  s2:{n:'번개 광선',ic:'⚡',sh:'beam',d:'굵은 번개를 쏴요. 맞은 몬스터 옆으로 번개가 한 번 더 튀어요',dm:2.2,cd:6,L:165,w:11,hop:.8},
  s3:{n:'서리 바람',ic:'❄️',sh:'wind',d:'차가운 바람으로 밀치고 잠깐 얼려요. 언 몬스터는 40% 더 아파요',dm:1.3,cd:5,L:80,an:.7,frz:.9},
  u1:{n:'별 소용돌이',ic:'🌌',d:'소용돌이가 몬스터를 빨아들인 다음 펑!',kind:'pack',R:104,hit:10,t:.4,f:7,pull:1},
  u2:{n:'얼음 폭풍',ic:'❄️',d:'둘레를 3초 동안 꽁꽁 얼려요. 언 몬스터는 40% 더 아파요',kind:'me',R:104,hit:5,t:.4,f:6.5,frz:3}}};
H.JK=Object.keys(H.J);H.SK=['a1','s1','s2','s3','u1','u2'];H.SS=['s1','s2','s3'];
/* 스킬·궁극기 아이콘 (GPT 그림 img/fx/icon1·icon2.png, 4×4칸). k = a1 s1 s2 s3 u1 u2, 또는 job 없이 pot none roll lock */
H.icon=(job,k,px)=>{const j=['war','pal','arc','mag'].indexOf(job),u=k[0]==='u',r=!job?2:u?j>>1:j,c=!job?['pot','none','roll','lock'].indexOf(k):u?(j%2)*2+(k==='u2'?1:0):['a1','s1','s2','s3'].indexOf(k);px=px||36;
 return `<span class="hic" aria-hidden="true" style="width:${px}px;height:${px}px;background:url(${SK.IMG}fx/icon${!job||u?2:1}.png) -${c*px}px -${r*px}px/${px*4}px ${px*4}px no-repeat"></span>`};
H.shape={pull:['🧲','모으기'],beam:['➖','광선'],wind:['📐','바람']};
/* 예전에 고른 꾸밈 직업 → 어울리는 직업 추천 */
H.hint=j=>SK.clsOf({job:j});

/* 캐릭터 그림(img/hero)은 game-data.js의 SK.heroArt가 읽어요. 줄 순서 */
H.rows=SK.HERO_ROWS;H.art=(animal,job,col)=>SK.heroArt({animal,cls:job,color:col});

/* ---------- 기록 ---------- */
H.st=function(S){let x=S.hero;if(!x||typeof x!=='object'){x={v:1,job:'',xp:Math.max(0,+((S.adv||{}).pos)||0)*H.posXp};const j=S.char&&H.JK.find(k=>S.char.cls===k);if(j)x.job=j;S.hero=x}
  x.st=x.st||{};x.sk=x.sk||{};x.eq=x.eq||{};x.xp=+x.xp||0;x.bag=Math.max(0,Math.min(H.pot.max,Math.floor(+x.bag||0)));if(x.job&&!H.J[x.job])x.job='';if(x.job&&S.char&&S.char.cls!==x.job)S.char.cls=x.job;return x};
H.lv=function(xp){let lv=1,r=Math.max(0,+xp||0);while(lv<H.lvMax&&r>=H.need(lv)){r-=H.need(lv);lv++}return {lv,cur:lv>=H.lvMax?0:Math.floor(r),need:H.need(lv),max:lv>=H.lvMax}};
H.of=function(S,job){const x=H.st(S),j=job||x.job||'war',L=H.lv(x.xp),st=Object.assign({s:0,i:0,a:0,h:0},x.st[j]),sk=Object.assign({a1:1,s1:1,s2:1,s3:1,u1:1,u2:1},x.sk[j]),e0=x.eq[j]||{},s0=Array.isArray(e0.s)?e0.s.filter((k,i,L)=>H.SS.indexOf(k)>=0&&L.indexOf(k)===i):[],eq={s:s0.length===2?s0:['s1','s2'],u:e0.u==='u2'?'u2':'u1'};
  const us=st.s+st.i+st.a+st.h,uk=H.SK.reduce((n,k)=>n+sk[k]-1,0);
  return {job:j,J:H.J[j],lv:L.lv,L,st,sk,eq,left:Math.max(0,(L.lv-1)*H.stPt-us),skLeft:Math.max(0,Math.min(H.SK.length*(H.skMax-1),Math.floor(L.lv/H.skEvery))-uk),used:us}};
/* 싸움에 쓰는 배수 */
H.calc=function(o){const s=o.st,all=1+s[o.J.m]*H.main;return {basic:all*(1+s.s*.02),skill:all*(1+(s.s+s.i)*.01),ult:all*(1+s.i*.02),gauge:(1+s.i*.01)*(1+(o.J.g||0)),crit:Math.min(.2,s.a*.004)+(o.J.crit||0),spd:1+Math.min(.16,s.a*.004),hp:Math.min(5,Math.floor(s.h/5))+(o.J.hp||0)}};
H.skill=(o,k)=>Object.assign({k,lv:o.sk[k],up:1+(o.sk[k]-1)*H.skUp,ar:1+(o.sk[k]-1)*H.skArea},o.J[k]);
H.petKey=e=>e?e.id+'@'+e.start:'';
H.pet=function(){const a=A(),x=H.st(a.S),L=a.eggs?a.eggs():[];return L.find(e=>H.petKey(e)===x.pet)||(a.partner&&a.partner())||null};
H.match=(e,job)=>!!(e&&SK.EGGS[e.id]&&(SK.EGGS[e.id].str===H.J[job].m||!SK.EGGS[e.id].str));/* 능력치가 고른 무지개 용은 모든 직업과 찰떡 */
H.battle=function(S){const o=H.of(S),a=A(),P=H.pet();let es=P?P.stage:0;try{if(P&&a.P2&&a.P2())es=a.p2Of(P).es}catch(e){}const m=H.match(P,o.job);
  return {job:o.job,J:o.J,lv:o.lv,c:H.calc(o),a:H.skill(o,'a1'),sk:o.eq.s.map(k=>H.skill(o,k)),u:H.skill(o,o.eq.u),pet:P,match:m,petDm:.6*(m?H.petK.match:1)*(1+es*H.petK.es),petT:m?2:2.6}};

H.add=function(S,n){const x=H.st(S),b=H.lv(x.xp).lv;x.xp+=Math.max(0,Math.round(n));return H.lv(x.xp).lv-b};
H.todo=S=>{const x=H.st(S);if(!x.job)return 0;const o=H.of(S);return o.left+o.skLeft};
/* 들판에서 자주 쓰러질 때 집에서 할 일 하나: 남은 점수 → 장비 강화 → 공부로 힘 모으기 */
H.grow=S=>{const a=A(),o=H.of(S),F=N.F,ck=a.cookies(),e=F.adv(S).eq,up=['w','s','c'].map(k=>[k,+e[k]||0]).filter(q=>q[1]<V.eqMax).sort((p,q)=>p[1]-q[1])[0],co=up?F.upCk(up[1]):0;
  if(o.left)return {tab:'st',t:`아직 안 찍은 스탯 점수가 <b>${o.left}점</b> 있어요. [추천대로 찍기]만 눌러도 세져요.`};if(o.skLeft)return {tab:'sk',t:`아직 안 찍은 스킬 점수가 <b>${o.skLeft}점</b> 있어요. 자주 쓰는 스킬을 올려 봐요.`};
  if(up&&ck>=co)return {tab:'eq',t:`🍪 ${co}개로 <b>${V.eq[up[0]].n}</b>를 강화할 수 있어요. 지금 쿠키는 ${ck}개예요.`.replace(/(<b>[^<]*)<\/b>를/,(m,w)=>w+'</b>'+((w.charCodeAt(w.length-1)-44032)%28?'을':'를'))};
  return {tab:'eq',t:`쿠키를 모아 장비를 강화해 봐요. 오늘 공부를 하나 더 체크하면 힘도 ${F.study} 세져요.`}};
H.sum=S=>S.hero&&S.hero.job?[S.hero.job,H.lv(S.hero.xp).lv]:null;

/* ---------- 처음 직업 고르기 (바꾸기도 같은 창) ---------- */
H.jobCards=(cur,rec,ch)=>H.JK.map(k=>{const J=H.J[k];return `<button type="button" class="hjob${cur===k?' on':''}" data-job="${k}" aria-pressed="${cur===k}"><i>${SK.heroTag(Object.assign({},ch,{cls:k}),4)}</i><span><b>${J.ic} ${J.n}${rec===k?' <em>추천</em>':''}</b><small>${J.d}</small><small>${H.stat[J.m].ic} ${H.stat[J.m].n} 직업 · ${J.ex}</small><small class="k">평타 ${J.a1.n}<br>스킬 ${H.SS.map(q=>J[q].n).join(' · ')}<br>궁극기 ${J.u1.n} · ${J.u2.n}</small></span></button>`}).join('');
H.pick=function(done){const a=A(),S=a.S,x=H.st(S),first=!x.job;let cur=x.job||H.hint(S.char.job);const sh=document.createElement('div');sh.className='sheet hsheet';
  const draw=()=>{sh.innerHTML=`<div class="in" role="dialog" aria-label="직업 고르기"><div class="row between"><h2>${first?'어떤 영웅이 될까?':'직업 바꾸기'}</h2><button class="chip" type="button" id="x">닫기</button></div>
    <p class="small">${first?`지금 레벨은 <b>Lv.${H.lv(x.xp).lv}</b>${x.xp?' (걸어온 들판 칸만큼 받았어요)':''}. `:''}직업은 [출발 준비]에서 언제든 바꿀 수 있고, 직업마다 찍은 점수는 그대로 남아요.</p>${H.jobCards(cur,first?H.hint(S.char.job):'',S.char)}
    <button class="btn" type="button" id="ok">${H.J[cur].ic} ${H.J[cur].n}${first?'로 시작하기':'로 바꾸기'}</button></div>`;
    SK.hydrate(sh);sh.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{cur=b.dataset.job;V.snd('click');const t=sh.querySelector('.in').scrollTop;draw();sh.querySelector('.in').scrollTop=t});sh.querySelector('#x').onclick=()=>{sh.remove();done&&done(false)};
    sh.querySelector('#ok').onclick=()=>{x.job=S.char.cls=cur;a.save();V.snd('magic');sh.remove();a.toast(`${H.J[cur].ic} 이제 ${H.J[cur].n}예요!`);done&&done(true)}};
  a.phone.appendChild(sh);draw()};

/* ---------- 내 집 카드: 스탯·스킬 레벨·장비 강화와 설명은 모두 여기 (출발 준비에서는 고르기만) ---------- */
H.why={s:'평타와 스킬이 세져요',i:'궁극기와 스킬이 세지고 ⚡가 빨리 차요',a:'더 빨리 움직이고 크리가 잘 터져요',h:'5점마다 ❤️ 하트가 1개 늘어요 (최대 5개)'};H.whoOf=k=>H.J[H.JK.find(j=>H.J[j].m===k)];
H.homeCard=function(){const a=A(),S=a.S,x=H.st(S),o=H.of(S);if(!x.job)return `<div class="card hcard"><h3>⚔️ 들판 영웅</h3><p class="small">궁수, 전사, 성기사, 마법사 중에서 내 직업을 골라요. 레벨을 올리고 스탯과 스킬을 찍을 수 있어요!</p><button class="btn" type="button" data-hero="pick">직업 고르기</button></div>`;
  const c=H.calc(o),F=N.F,sh=(k,ic,n,q)=>`<button type="button" data-hero="${k}"><i>${ic}</i>${n}${q?`<em>${q}</em>`:''}</button>`;
  return `<div class="card hcard" id="hcard"><h3>⚔️ 영웅 키우기</h3><div class="row" style="gap:12px;align-items:center"><span class="hic">${SK.heroTag(S.char,4)}</span><div style="flex:1;min-width:0"><b style="font-size:18px">Lv.${o.lv} ${o.J.n}</b><div class="bar gauge"><i style="width:${o.L.max?100:o.L.cur/o.L.need*100}%"></i></div><small>${o.L.max?'최고 레벨!':`경험치 ${o.L.cur} / ${o.L.need}`} · ❤️ ${F.hearts+c.hp} · 내 힘 ${F.power(S,a.TODAY())}</small></div></div>
   <div class="hbtns three">${sh('st','💪','스탯',o.left)+sh('sk','✨','스킬 레벨',o.skLeft)+sh('eq','🗡️','장비 강화',0)}</div>
   <div class="hwhy">${['s','i','a','h'].map(k=>`<div class="${o.J.m===k?'on':''}"><i>${H.stat[k].ic}</i><span><b>${H.stat[k].n} ${o.st[k]}</b><small>${H.why[k]}</small></span><em>${H.whoOf(k).ic} ${H.whoOf(k).n}</em></div>`).join('')}</div>
   <p class="small" style="margin:0">오른쪽은 그 스탯으로 가장 강해지는 직업이에요. <b>${o.J.n}</b>는 ${H.stat[o.J.m].ic} <b>${H.stat[o.J.m].n}</b>을 찍으면 모든 공격이 1점마다 1.5%씩 더 세져요. 레벨이 오를 때마다 스탯 ${H.stPt}점, 두 번 오를 때마다 스킬 1점!</p>
   <button class="btn ghost" type="button" data-hero="prep">🎒 출발 준비하러 가기</button></div>`};
H.bind=function(root){root.querySelectorAll('button[data-hero]').forEach(b=>b.onclick=()=>{V.snd('click');const k=b.dataset.hero;if(k==='pick')H.pick(()=>A().render());else if(k==='prep')H.prep();else H.sheet(k)})};
/* 내 집으로 데려가기 */
H.goHome=function(){const a=A();a.UI.tab='me';a.render();const c=document.getElementById('hcard');if(c)c.scrollIntoView({block:'start'})};

/* ---------- 출발 준비: 직업 → 펫 → 스킬 → 포션 → 출발 (지난번에 고른 그대로 열려요) ---------- */
H.prep=function(){const a=A(),S=a.S,x=H.st(S);if(!x.job)return H.pick(ok=>{if(ok)H.prep();a.render()});const F=N.F,sh=document.createElement('div');sh.className='sheet hsheet hprep';let gone=false,pick=0;
  const close=()=>{gone=true;sh.remove();a.render()};
  const draw=()=>{if(gone)return;const o=H.of(S),P=H.pet(),pk=H.petKey(P),st=F.state(),on=st==='go'||st==='again',ck=a.cookies(),t=a.TODAY(),B=H.pot,L=(a.eggs?a.eggs():[]).slice().sort((p,q)=>H.match(q,o.job)-H.match(p,o.job));
   const sc=(k,sel,ds)=>{const s=o.J[k],sp=s.sh&&H.shape[s.sh];return `<button type="button" class="pcard${sel?' on':''}" ${ds}="${k}" aria-pressed="${sel}"><i>${H.icon(o.job,k,46)}</i><b>${s.n}</b><small>${sp?`${sp[1]} · ${s.cd}초`:s.kind==='line'?'한 줄':s.kind==='pack'?'모인 곳':'내 둘레'} · Lv.${o.sk[k]}</small></button>`};
   sh.innerHTML=`<div class="in" role="dialog" aria-label="출발 준비"><div class="row between"><h2 style="margin-right:auto">🎒 출발 준비</h2><button class="chip" type="button" id="psnd" aria-pressed="false">${window.SKSound&&SKSound.on?'🔊 소리 켜짐':'🔇 소리 꺼짐'}</button><button class="chip" type="button" id="x">닫기</button></div>
    <div class="psec"><div class="pjobs">${H.JK.map(k=>`<button type="button" data-job="${k}" aria-pressed="${k===o.job}" class="${k===o.job?'on':''}"><i>${SK.heroTag(Object.assign({},S.char,{cls:k}),3)}</i>${H.J[k].n}</button>`).join('')}</div>
     <div class="pstat"><b>Lv.${o.lv}</b><span>내 힘 <b>${F.power(S,t)}</b></span><span>❤️ <b>${F.hearts+H.calc(o).hp+Math.min(3,F.adv(S).ko||0)}</b></span></div>
     <button type="button" class="phome${(F.adv(S).ko||0)>=2?' hot':''}" id="home"><i>🏠</i><span>${(F.adv(S).ko||0)>=2?`<b>자꾸 쓰러지면 집에서 강해지자!</b><small>${H.grow(S).t}</small>`:'<b>강해지고 싶으면 집으로 와!</b><small>스탯·스킬·장비 강화는 내 집에서</small>'}</span>${o.left+o.skLeft?`<em>점수 ${o.left+o.skLeft}</em>`:''}›</button></div>
    <div class="psec"><h3>🐾 같이 갈 펫 <small>${o.J.n}에게는 ${H.stat[o.J.m].ic} ${H.stat[o.J.m].n}이 강한 펫이 찰떡</small></h3>
     ${L.length?`<div class="ppets">${L.map(e=>{const s=H.petKey(e)===pk,m=H.match(e,o.job);return `<button type="button" data-pet="${E(H.petKey(e))}" class="${s?'on':''}" aria-pressed="${s}" aria-label="${E(a.petName(e))}${m?' 찰떡':''}"><span class="pi" data-spr="pet_${e.id}" data-st="${e.stage}" data-sc="3"></span><small>${E(a.petName(e))}</small>${m?'<em>찰떡</em>':''}</button>`}).join('')}</div>`:'<p class="small">아직 깨어난 펫이 없어요. 🐾 펫 둥지에서 알을 키워 봐요!</p>'}</div>
    <div class="psec"><h3>✨ 스킬 <small>3개 중 2개 · 평타는 ${H.icon(o.job,'a1',22)} ${o.J.a1.n}</small></h3><div class="pgrid t3">${H.SS.map(k=>sc(k,o.eq.s.indexOf(k)>=0,'data-s')).join('')}</div>
     <h3>⚡ 궁극기 <small>2개 중 1개</small></h3><div class="pgrid t2">${['u1','u2'].map(k=>sc(k,o.eq.u===k,'data-u')).join('')}</div>
     <p class="pdesc">${(k=>`${H.icon(o.job,k,22)} <b>${o.J[k].n}</b> ${o.J[k].d}`)(pick||o.eq.s[0])}</p></div>
    <div class="psec"><h3>${H.icon('','pot',26)} HP 포션 <small>하나에 ❤️ ${B.heal}개 · 남으면 다음에 써요</small></h3><div class="pbag">${Array(B.max).fill(0).map((_,i)=>`<i class="${i<x.bag?'on':''}">${H.icon('',i<x.bag?'pot':'none',30)}</i>`).join('')}<button type="button" id="buy" class="vhup${x.bag>=B.max||ck<B.ck?' off':''}">${x.bag>=B.max?'가득!':`+1<br><small>🍪 ${B.ck}</small>`}</button></div><small class="muted">내 쿠키 🍪 ${ck} · 포션 없이도 이길 수 있어요</small></div>
    <div class="pgo"><button class="btn ${on?'gold':/^(lock|box)$/.test(st)?'':'ghost'}" type="button" id="go">${on?(st==='again'?'⚔️ 다시 도전':'⚔️ 출발!'):st==='lock'?'📋 공부 체크하러 가기':st==='box'?'🎁 마무리 상자 열러 가기':'🔒 '+F.why(st)}</button>${/^(lock|box)$/.test(st)?`<small style="display:block;text-align:center;margin-top:4px">🔒 ${st==='lock'?'공부를 체크하고 마무리 상자를 열면 출발할 수 있어요':'마무리 상자만 열면 출발할 수 있어요'}</small>`:''}</div></div>`;
   a.hydrate(sh);const re=()=>{const q=sh.querySelector('.in'),y=q.scrollTop,z=sh.querySelector('.ppets'),w=z?z.scrollLeft:0;draw();sh.querySelector('.in').scrollTop=y;const z2=sh.querySelector('.ppets');if(z2)z2.scrollLeft=w},$=q=>sh.querySelector(q),each=(q,f)=>sh.querySelectorAll(q).forEach(f);
   const setEq=v=>{x.eq[o.job]=Object.assign({},o.eq,v);a.save();V.snd('confirm');re()};
   $('#psnd').onclick=()=>{const m=document.getElementById('sndBtn');if(m)m.click();re()};$('#x').onclick=close;each('[data-job]',b=>b.onclick=()=>{x.job=S.char.cls=b.dataset.job;pick=0;a.save();V.snd('magic');re()});
   $('#home').onclick=()=>{V.snd('click');gone=true;sh.remove();H.goHome()};
   each('[data-pet]',b=>b.onclick=()=>{x.pet=b.dataset.pet;a.save();V.snd('confirm');re()});
   each('[data-s]',b=>b.onclick=()=>{const k=pick=b.dataset.s;if(o.eq.s.indexOf(k)>=0){V.snd('click');re()}else setEq({s:[o.eq.s[1],k].sort()})});/* 하나를 더 고르면 앞의 것이 빠져요 */
   each('[data-u]',b=>b.onclick=()=>{pick=b.dataset.u;setEq({u:pick})});
   $('#buy').onclick=()=>{if(x.bag>=B.max){V.snd('warn');a.toast(`가방에는 ${B.max}개까지 넣을 수 있어요`);return}if(a.cookies()<B.ck){V.snd('warn');a.toast(`🍪 쿠키가 ${B.ck-a.cookies()}개 더 필요해요`);return}a.spend(B.ck);x.bag++;a.save();V.snd('gulp');re()};
   $('#go').onclick=()=>{const s2=F.state();if(s2==='lock'||s2==='box'){V.snd('click');close();N.toTodo();return}if(s2!=='go'&&s2!=='again'){V.snd('warn');a.toast(F.why(s2));return}V.snd('confirm');close();F.start()}};
  a.phone.appendChild(sh);draw()};

/* ---------- 점수 찍기·장비 창 (내 집에서 열어요) ---------- */
H.sheet=function(tab){const a=A(),S=a.S,x=H.st(S);if(!x.job)return H.pick(ok=>{if(ok)H.sheet(tab);else a.render()});const F=N.F,sh=document.createElement('div');sh.className='sheet hsheet';const t=a.TODAY();
  const draw=()=>{const o=H.of(S),c=H.calc(o);let b='';
   if(tab==='st')b=`<div class="hleft">남은 스탯 점수 <b>${o.left}</b></div>${['s','i','a','h'].map(k=>`<div class="hrow"><i>${H.stat[k].ic}</i><span><b>${H.stat[k].n} ${o.st[k]}${o.J.m===k?' <em>직업 스탯</em>':''}</b><small>${H.why[k]}<br>${k==='h'?'':'1점마다: '+H.stat[k].d+' · '}${o.J.m===k?(k==='h'?'1점마다: ':'')+'모든 공격 +1.5%':`${H.whoOf(k).ic} ${H.whoOf(k).n}에게 가장 좋아요`}</small></span><button type="button" class="vhup${o.left?'':' off'}" data-st="${k}" aria-label="${H.stat[k].n} 올리기">+1</button></div>`).join('')}
     <button class="btn ${o.left?'':'ghost'}" type="button" id="auto" ${o.left?'':'disabled'}>🌟 추천대로 찍기</button>
     <div class="ngsum"><span>평타<b>+${Math.round((c.basic-1)*100)}%</b></span><span>스킬<b>+${Math.round((c.skill-1)*100)}%</b></span><span>궁극기<b>+${Math.round((c.ult-1)*100)}%</b></span><span>크리<b>${Math.round((.14+c.crit+.01*(+F.adv(S).eq.c||0))*100)}%</b></span><span>빠르기<b>+${Math.round((c.spd-1)*100)}%</b></span><span>하트<b>${F.hearts+c.hp}</b></span></div>
     <p class="small muted">레벨이 하나 오를 때마다 ${H.stPt}점을 받아요. ${o.used?`<button type="button" class="chip" id="reset">다시 찍기 (🍪 ${H.resetCk})</button>`:''}</p>`;
   if(tab==='sk')b=`<div class="hleft">남은 스킬 점수 <b>${o.skLeft}</b></div>${[['⚔️ 평타',['a1']],['✨ 스킬',H.SS],['⚡ 궁극기',['u1','u2']]].map(([h,G])=>`<h3>${h}</h3>${G.map(k=>{const s=o.J[k],lv=o.sk[k],on=k==='a1'||o.eq.s.indexOf(k)>=0||o.eq.u===k,mx=lv>=H.skMax;return `<div class="hrow hsk${on?' on':''}"><i>${H.icon(o.job,k,40)}</i><span><b>${s.n} <small>Lv.${lv}</small>${on?' <em>쓰는 중</em>':''}</b><small>${s.d}</small></span><button type="button" class="vhup${mx||!o.skLeft?' off':''}" data-sk="${k}" aria-label="${s.n} 레벨 올리기">${mx?'최고!':'Lv +1'}</button></div>`}).join('')}`).join('')}
     <p class="small muted">스킬 점수는 레벨이 ${H.skEvery} 오를 때마다 1점이에요. 스킬 레벨마다 데미지 +${H.skUp*100}%, 범위 +${H.skArea*100}%. <b>몬스터를 모아서 쓰면 더 세요</b>: 같이 맞은 몬스터가 1마리 늘 때마다 스킬 +${H.sGather*100}%(최대 +${H.sGatherMax*100}%), 궁극기 +${H.gather*100}%(최대 +${H.gatherMax*100}%).</p>`;
   if(tab==='eq'){const ck=a.cookies(),ad=F.adv(S);b=`<div class="ngsum"><span>내 힘<b>${F.power(S,t)}</b></span><span>오늘 공부 힘<b>+${Math.min(F.studyMax,F.checks(S,t)*F.study)}</b></span><span>쿠키<b>🍪 ${ck}</b></span></div>
     ${['w','s','c'].map(k=>{const lv=+ad.eq[k]||0,mx=lv>=V.eqMax,co=F.upCk(lv),tier=lv>=10?3:lv>=7?2:lv>=4?1:0;return `<div class="vheq"><span class="gic${lv?'':' none'}" style="background-position:-${tier*48}px -${{w:0,s:1,c:2}[k]*48}px"></span><span class="tx"><b>${V.eq[k].n} · ${V.gname(lv)}</b><small>힘 +${F.gear1()}${k==='c'?' · 크리 +1%':''} (Lv마다)</small><i class="bar"><i style="width:${lv/V.eqMax*100}%"></i></i></span><button type="button" class="vhup${mx||ck<co?' off':''}" data-up="${k}">${mx?'최고!':`강화<br><small>🍪 ${co}</small>`}</button></div>`}).join('')}
     <p class="small muted">장비는 모든 직업이 같이 써요. 오늘 공부를 하나 체크할 때마다 힘이 ${F.study}씩 세지고(최대 ${F.studyMax}), ⚡ 궁극기도 ${F.ultStudy}%씩 찬 채로 시작해요. 랭킹 점수와는 상관없어요.</p>`}
   sh.innerHTML=`<div class="in" role="dialog" aria-label="영웅 키우기"><div class="row between"><h2>${o.J.ic} Lv.${o.lv} ${o.J.n}</h2><button class="chip" type="button" id="x">닫기</button></div>
     <div class="htabs three">${[['st','스탯',o.left],['sk','스킬',o.skLeft],['eq','장비',0]].map(([k,n,c])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${n}${c?`<em>${c}</em>`:''}</button>`).join('')}</div>${b}</div>`;
   a.hydrate(sh);const re=()=>{const y=sh.querySelector('.in').scrollTop;draw();sh.querySelector('.in').scrollTop=y},$=q=>sh.querySelector(q),set=(g,k,v)=>{x[g][o.job]=Object.assign({},g==='st'?o.st:o.sk,{[k]:v});a.save()};
   $('#x').onclick=()=>{sh.remove();a.render()};
   sh.querySelectorAll('[data-tab]').forEach(q=>q.onclick=()=>{V.snd('click');tab=q.dataset.tab;draw()});
   sh.querySelectorAll('[data-st]').forEach(q=>q.onclick=()=>{if(!o.left){V.snd('warn');a.toast('레벨이 오르면 점수를 받아요');return}set('st',q.dataset.st,o.st[q.dataset.st]+1);V.snd('item');re()});
   sh.querySelectorAll('[data-sk]').forEach(q=>q.onclick=()=>{const k=q.dataset.sk;if(o.sk[k]>=H.skMax)return;if(!o.skLeft){V.snd('warn');a.toast(`레벨이 ${H.skEvery} 오를 때마다 스킬 점수 1점을 받아요`);return}set('sk',k,o.sk[k]+1);V.snd('magic');re()});
   if($('#auto'))$('#auto').onclick=()=>{const m=o.J.m,st=Object.assign({},o.st);const ord=m==='h'?['h','s','i']:[m,m,'h'];let i=o.used;for(let n=o.left;n>0;n--)st[ord[i++%3]]++;x.st[o.job]=st;a.save();V.snd('magic');re()};
   if($('#reset'))$('#reset').onclick=()=>{if(a.cookies()<H.resetCk){V.snd('warn');a.toast(`🍪 쿠키가 ${H.resetCk-a.cookies()}개 더 필요해요`);return}a.spend(H.resetCk);x.st[o.job]={s:0,i:0,a:0,h:0};a.save();V.snd('magic');a.toast('스탯을 처음부터 다시 찍어요');re()};
   sh.querySelectorAll('[data-up]').forEach(q=>q.onclick=()=>{const k=q.dataset.up,ad=F.adv(S),lv=+ad.eq[k]||0,co=F.upCk(lv);if(lv>=V.eqMax)return;if(a.cookies()<co){V.snd('warn');a.toast(`🍪 쿠키가 ${co-a.cookies()}개 더 필요해요`);return}a.spend(co);ad.eq[k]=lv+1;a.save();V.snd('magic');re();a.toast(`🎉 ${V.eq[k].n} ${V.gname(lv+1)}!`)})};
  a.phone.appendChild(sh);draw()};

/* ---------- 모양 ---------- */
const css=`.hsheet{z-index:75!important}.hsheet .in{display:flex;flex-direction:column;gap:8px}.hsheet h3{margin:6px 0 0}.hsheet em,.hcard em,.obhero em{font-style:normal;font-size:11.5px;background:#FFE08A;color:#3A2418;border-radius:8px;padding:1px 6px;font-weight:800}
.hjob{display:flex;gap:12px;align-items:center;text-align:left;width:100%;border:2px solid #E7D2A4;border-radius:14px;background:#fff;padding:10px 12px;font:inherit;color:#2B1D16;cursor:pointer}.hjob>i{font-style:normal;width:72px;display:grid;place-items:center}.hjob b{display:block;font-size:17px}.hjob small{display:block;font-size:13px;line-height:1.4;color:#5D4636}.hjob .k{color:#6B4FD8}.hjob.on{border-color:#6B4FD8;background:#F3EEFF;box-shadow:0 0 0 2px #6B4FD8}
.hcard .hic{font-size:42px;line-height:1}.hbtns{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.hbtns button{position:relative;min-height:56px;border:2px solid #3A2418;border-radius:14px;background:linear-gradient(#FFF7E0,#FFE3A3);font:inherit;font-size:13px;font-weight:800;color:#3A2418;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}.hbtns i{font-style:normal;font-size:20px;line-height:1.2}
.hbtns em{position:absolute;top:-7px;right:-4px;background:#E2453C!important;color:#fff!important;min-width:20px;text-align:center}.htabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.htabs button{min-height:44px;border:2px solid #E7D2A4;border-radius:12px;background:#fff;font:inherit;font-weight:800;color:#3A2418;cursor:pointer}.htabs button[aria-pressed=true]{background:#6B4FD8;border-color:#6B4FD8;color:#fff}.htabs em{margin-left:4px;background:#E2453C!important;color:#fff!important}
.hleft{text-align:center;font-weight:800;background:#FFF7E0;border-radius:12px;padding:8px}.hleft b{font-size:22px;color:#D9480F;margin-left:4px}
.hic{display:inline-block;vertical-align:middle;flex:none;image-rendering:auto}.hrow{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:2px solid #E7D2A4;border-radius:14px;padding:9px 10px;text-align:left;font:inherit;color:#2B1D16}.hrow>span,.hpick>span:last-child{flex:1;min-width:0}.hrow i{font-style:normal;font-size:28px;width:36px;text-align:center}.hrow b{display:block}.hrow small{font-size:13px;line-height:1.4;color:#5D4636}.hrow b small{font-weight:700}.hrow .vhup{min-height:46px;min-width:60px}.hrow.on{border-color:#6B4FD8;background:#F3EEFF}
.three{grid-template-columns:repeat(3,1fr)!important}.hprep .in{gap:10px;padding-bottom:0}.psec{background:#FFFDF6;border:2px solid #E7D2A4;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}.psec h3{margin:0;font-size:16px}.psec h3 small{font-weight:500;font-size:12.5px;color:#5D4636}
.pjobs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.pjobs button,.pcard,.ppets button{position:relative;border:2px solid #E7D2A4;border-radius:12px;background:#fff;font:inherit;font-size:14px;font-weight:800;color:#2B1D16;cursor:pointer;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}.pjobs i,.pcard i{font-style:normal;font-size:26px;line-height:1.15;display:grid;place-items:center}.hprep .on:is(button){border-color:#6B4FD8;background:#F3EEFF;box-shadow:0 0 0 2px #6B4FD8}
.phome{display:flex;align-items:center;gap:9px;width:100%;border:2px solid #3A2418;border-radius:14px;background:linear-gradient(#FFF7E0,#FFE3A3);font:inherit;color:#2B1D16;text-align:left;padding:8px 11px;cursor:pointer;min-height:52px}.phome.hot{border-color:#E2453C;box-shadow:0 0 0 3px #FFD84A}.phome small b{display:inline}.phome i{font-style:normal;font-size:26px}.phome span{flex:1}.phome b,.phome small{display:block}.phome small{font-size:12.5px}.phome em{background:#E2453C!important;color:#fff!important}
.hwhy{display:flex;flex-direction:column;gap:5px}.hwhy>div{display:flex;align-items:center;gap:9px;background:#FFF7E0;border-radius:11px;padding:6px 9px;color:#2B1D16}.hwhy .on{background:#F3EEFF;box-shadow:inset 0 0 0 2px #6B4FD8}.hwhy i{font-style:normal;font-size:22px}.hwhy span{flex:1;min-width:0}.hwhy b,.hwhy small{display:block}.hwhy small{font-size:13px;color:#5D4636}
.pstat{display:flex;justify-content:center;gap:16px;font-size:14px}.ppets{display:flex;gap:8px;overflow-x:auto;padding:4px 3px 6px}.ppets button{flex:0 0 78px}.ppets .pi{min-height:44px;display:grid;place-items:center}.ppets small{max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.ppets em{position:absolute;top:-4px;right:-3px}
.pgrid{display:grid;gap:7px}.t3{grid-template-columns:repeat(3,1fr)}.t2{grid-template-columns:repeat(2,1fr)}.pcard small{font-size:12px;font-weight:500;color:#5D4636}.pcard.on::after{content:'✓';position:absolute;top:3px;right:6px;color:#6B4FD8;font-weight:900}.pdesc{margin:0;font-size:13.5px;line-height:1.45;background:#FFF7E0;border-radius:10px;padding:7px 9px;color:#2B1D16}
.pbag{display:flex;gap:6px;align-items:center}.pbag>i{font-style:normal;flex:1;aspect-ratio:1;max-width:50px;border:2px dashed #C9AE78;border-radius:12px;display:grid;place-items:center;font-size:24px}.pbag>i.on{border-style:solid;background:#FFE3E8;border-color:#E2687E}.pbag .vhup{min-width:60px;min-height:48px}.pgo{position:sticky;bottom:-17px;background:linear-gradient(transparent,#FFF4D6 22%);box-shadow:0 14px 0 #FFF4D6;padding:14px 0 calc(27px + env(safe-area-inset-bottom,0px))}.pgo .btn{width:100%;min-height:54px;font-size:18px}`;
const el=document.createElement('style');el.textContent=css;document.head.appendChild(el);
})();
