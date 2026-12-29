/* ===== 들판 영웅: 직업 4가지 · 레벨 · 스탯 · 스킬 · 같이 가는 펫 (2026-12-30) =====
 * 직업마다 평타 2개·궁극기 2개 중 하나씩 골라 조합해요. 실제 싸움은 field2.js, 숫자는 모두 이 파일.
 * 기록: S.hero={v:1, job:지금 직업, xp:경험치, st:{직업:{s,i,a,h}}, sk:{직업:{a1,a2,u1,u2}}, eq:{직업:{a,u}}, pet:'알키@시작일'(비면 지금 파트너)}
 *   찍은 스탯·스킬은 직업마다 따로 남아요 → 직업을 바꿔도 잃는 게 없어요.
 *   처음 열 때 xp = 지금까지 걸어온 들판 칸(S.adv.pos) × posXp → 먼저 놀던 학생은 그만큼 높은 레벨로 시작
 * 랭킹 점수·과목 보스·보호자 리포트와는 상관없어요. 서버도 안 바뀌어요 (친구에게는 v1sum.pet.hr=[직업,레벨]).
 * 새 캐릭터 그림: 아래 H.ART에 적으면 들판에서 그 그림을 써요. */
(function(){
'use strict';
const V=SK.VIL;if(!V||!SK.NG)return;const N=SK.NG,A=()=>V.env(),E=s=>V.esc(s);
const H=N.H={
 lvMax:40,need:lv=>60+lv*30,posXp:25,/* 레벨 lv → lv+1 에 필요한 경험치 */
 xp:{small:2,mob:5,elite:10,boss:60,node:{item:5,chest:5,mob:10,boss:20,story:20},study:10,studyMax:80},
 stPt:3,skEvery:2,skMax:5,skUp:.12,skArea:.03,resetCk:5,
 stat:{s:{n:'힘',ic:'💪',d:'평타 +2%'},i:{n:'지능',ic:'🧠',d:'궁극기 +2% · ⚡ +1%'},a:{n:'민첩',ic:'💨',d:'크리 +0.4% · 빠르기 +0.4%'},h:{n:'체력',ic:'❤️',d:'5점마다 하트 +1 (최대 5)'}},
 main:.015,/* 직업 스탯 1점마다 모든 공격에 더 */
 gather:.15,gatherMax:.9,/* 몰아 때리기: 궁극기에 같이 맞은 몬스터 1마리 늘 때마다 +15%, 최대 +90% */
 petK:{match:1.6,es:.05}};

/* ---------- 직업과 스킬 ----------
 * dm = 내 힘 × dm, big = 세 번째 공격 배수. 궁극기 kind: me(내 둘레) · pack(가장 많이 모인 곳) · line(앞으로 쭉)
 * R 범위, hit 번 연속 × t, 마무리 f, pull 끌어모으기 */
H.J={
 war:{n:'전사',ic:'🗡️',m:'s',hp:1,d:'가까이 붙어서 힘차게 베어요',ex:'하트 +1로 시작',
  a1:{n:'세 번 베기',ic:'⚔️',d:'빠르게 세 번 베고, 세 번째는 아주 크게!',dm:1,big:1.9,R:30,cd:.25},
  a2:{n:'회오리 베기',ic:'🌀',d:'빙글 돌며 둘레를 모두 때리고, 몬스터를 내 쪽으로 모아요',dm:.72,big:1.4,R:36,cd:.34},
  u1:{n:'천둥 난무',ic:'⚡',d:'둘레의 몬스터 사이를 번개처럼 오가며 베어요',kind:'me',R:88,hit:9,t:.5,f:7.5},
  u2:{n:'대지 가르기',ic:'🌋',d:'넓게 끌어모은 다음 땅을 내리쳐 한 방에!',kind:'me',R:112,hit:5,t:.25,f:10,pull:1}},
 pal:{n:'성기사',ic:'🛡️',m:'h',hp:1,d:'빛의 검과 방패로 버티며 싸워요',ex:'하트 +1로 시작',
  a1:{n:'빛의 검',ic:'✨',d:'세 번째 베기에서 앞으로 빛이 날아가 뒤까지 때려요',dm:.85,big:1.5,R:30,cd:.27},
  a2:{n:'방패 밀치기',ic:'🛡️',d:'넓게 밀쳐 내요. 세 번째가 맞으면 다음 공격을 한 번 막아 줘요',dm:.78,big:1.5,R:34,cd:.32},
  u1:{n:'심판의 빛',ic:'🌟',d:'넓은 둘레의 몬스터마다 빛기둥이 내리고 하트 1개 회복',kind:'me',R:108,hit:6,t:.45,f:7,heal:1},
  u2:{n:'수호의 성벽',ic:'🏰',d:'밀쳐 내는 빛의 벽! 방패 3개와 하트 2개를 얻어요',kind:'me',R:80,hit:4,t:.4,f:6,heal:2,guard:3,push:1}},
 arc:{n:'궁수',ic:'🏹',m:'a',hp:0,crit:.08,d:'멀리서 화살을 쏘며 피해 다녀요',ex:'크리 확률 +8%',
  a1:{n:'세 갈래 화살',ic:'🏹',d:'화살 3발이 퍼져 나가고, 세 번째는 5발!',dm:.42,big:1,R:135,cd:.36,far:1},
  a2:{n:'꿰뚫는 화살',ic:'🎯',d:'한 줄로 선 몬스터를 모두 꿰뚫어요',dm:.95,big:1.6,R:165,cd:.4,far:1},
  u1:{n:'별똥별 화살비',ic:'🌠',d:'몬스터가 가장 많이 모인 곳에 화살비가 쏟아져요',kind:'pack',R:62,hit:12,t:.5,f:6.5},
  u2:{n:'폭풍의 한 발',ic:'🌪️',d:'한 줄로 끝까지 날아가는 커다란 화살. 줄을 세워 쏴요!',kind:'line',R:34,hit:3,t:.4,f:12}},
 mag:{n:'마법사',ic:'🪄',m:'i',hp:0,g:.2,d:'마법으로 여럿을 한꺼번에 공격해요',ex:'⚡ 궁극기가 20% 빨리 차요',
  a1:{n:'불덩이',ic:'🔥',d:'부딪히면 펑! 옆에 있는 몬스터까지 맞아요',dm:.85,big:1.5,R:140,cd:.44,far:1,spl:27},
  a2:{n:'번개 사슬',ic:'⚡',d:'번개가 옆 몬스터로 옮겨 가요. 세 번째는 5마리까지!',dm:.8,big:1.3,R:95,cd:.46,far:1},
  u1:{n:'별 소용돌이',ic:'🌌',d:'소용돌이가 몬스터를 빨아들인 다음 펑!',kind:'pack',R:104,hit:10,t:.4,f:7,pull:1},
  u2:{n:'얼음 폭풍',ic:'❄️',d:'둘레를 3초 동안 꽁꽁 얼려요. 언 몬스터는 40% 더 아파요',kind:'me',R:104,hit:5,t:.4,f:6.5,frz:3}}};
H.JK=Object.keys(H.J);H.SK=['a1','a2','u1','u2'];
/* 예전에 고른 꾸밈 직업 → 어울리는 직업 추천 */
H.hint=j=>({기사:'pal',왕:'pal',왕자:'pal',힐러:'pal',수의사:'pal',마법사:'mag',연금술사:'mag',소환사:'mag',과학자:'mag',발명가:'mag',공주:'mag',여왕:'mag',닌자:'arc',탐정:'arc',여행가:'arc',모험가:'arc',우주비행사:'arc'}[j]||H.JK.find(k=>H.J[k].n===j)||'war');

/* 새 캐릭터 그림이 오면: H.ART['rabbit-war']={src:'img/hero/rabbit-war.png',sc:.5}
 * 칸 크기는 그림 가로÷4, 세로÷5로 읽고, 발바닥 높이는 첫 칸에서 스스로 찾아요
 * 한 줄 = 한 동작(rows 순서) × 4칸, 오른쪽 보는 그림만. 없으면 지금 픽셀 그림 + 무기 */
H.ART={};H.rows=['idle','walk','attack','ult','down'];const IM={};
/* 새 그림의 옷은 파랑(#2F6BFF 계열)으로 그려 와요 → 파란 점(색상 .55~.71, 채도 .5 넘고 명도 .32 넘는 것)만 아이가 고른 오라 색으로 바꿔요 */
function dye(im,col){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);if(!/^#[0-9a-f]{6}$/i.test(col||''))return c;try{const D=g.getImageData(0,0,c.width,c.height),d=D.data,n=parseInt(col.slice(1),16),T=[n>>16,n>>8&255,n&255];
  for(let i=0;i<d.length;i+=4){const r=d[i],G=d[i+1],b=d[i+2];if(!d[i+3])continue;const mx=Math.max(r,G,b),df=mx-Math.min(r,G,b);if(b!==mx||mx<=81.6||df<=mx*.5)continue;const hu=(4+(r-G)/df)/6;if(hu<.55||hu>.71)continue;const k=(.3*r+.59*G+.11*b)/106;for(let j=0;j<3;j++)d[i+j]=k<=1?T[j]*k:T[j]+(255-T[j])*Math.min(1,(k-1)*.7)}g.putImageData(D,0,0)}catch(e){}return c}
/* 첫 칸(서기)에서 가장 아래 불투명한 줄 = 발바닥 */
function feet(c,w,h){try{const d=c.getContext('2d').getImageData(0,0,w,h).data;for(let y=h-1;y>0;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40)return y+1}catch(e){}return h}
const DY={};H.art=function(animal,job,col){const d=H.ART[animal+'-'+job];if(!d)return null;const k=d.src,im=IM[k]||(IM[k]=Object.assign(new Image(),{src:k}));if(!im.complete||!im.naturalWidth)return null;const q=k+col,w=Math.floor(im.naturalWidth/4),h=Math.floor(im.naturalHeight/5);if(!DY[q]){const c=dye(im,col);DY[q]={im:c,w,h,ft:feet(c,w,h),sc:d.sc||.5}}return DY[q]};

/* ---------- 기록 ---------- */
H.st=function(S){let x=S.hero;if(!x||typeof x!=='object'){x={v:1,job:'',xp:Math.max(0,+((S.adv||{}).pos)||0)*H.posXp};const j=S.char&&H.JK.find(k=>S.char.cls===k);if(j)x.job=j;S.hero=x}
  x.st=x.st||{};x.sk=x.sk||{};x.eq=x.eq||{};x.xp=+x.xp||0;if(x.job&&!H.J[x.job])x.job='';return x};
H.lv=function(xp){let lv=1,r=Math.max(0,+xp||0);while(lv<H.lvMax&&r>=H.need(lv)){r-=H.need(lv);lv++}return {lv,cur:lv>=H.lvMax?0:Math.floor(r),need:H.need(lv),max:lv>=H.lvMax}};
H.of=function(S,job){const x=H.st(S),j=job||x.job||'war',L=H.lv(x.xp),st=Object.assign({s:0,i:0,a:0,h:0},x.st[j]),sk=Object.assign({a1:1,a2:1,u1:1,u2:1},x.sk[j]),eq=Object.assign({a:'a1',u:'u1'},x.eq[j]);
  const us=st.s+st.i+st.a+st.h,uk=H.SK.reduce((n,k)=>n+sk[k]-1,0);
  return {job:j,J:H.J[j],lv:L.lv,L,st,sk,eq,left:Math.max(0,(L.lv-1)*H.stPt-us),skLeft:Math.max(0,Math.min(H.SK.length*(H.skMax-1),Math.floor(L.lv/H.skEvery))-uk),used:us}};
/* 싸움에 쓰는 배수 */
H.calc=function(o){const s=o.st,all=1+s[o.J.m]*H.main;return {basic:all*(1+s.s*.02),ult:all*(1+s.i*.02),gauge:(1+s.i*.01)*(1+(o.J.g||0)),crit:Math.min(.2,s.a*.004)+(o.J.crit||0),spd:1+Math.min(.16,s.a*.004),hp:Math.min(5,Math.floor(s.h/5))+(o.J.hp||0)}};
H.skill=(o,k)=>Object.assign({k,lv:o.sk[k],up:1+(o.sk[k]-1)*H.skUp,ar:1+(o.sk[k]-1)*H.skArea},o.J[k]);
H.petKey=e=>e?e.id+'@'+e.start:'';
H.pet=function(){const a=A(),x=H.st(a.S),L=a.eggs?a.eggs():[];return L.find(e=>H.petKey(e)===x.pet)||(a.partner&&a.partner())||null};
H.match=(e,job)=>!!(e&&SK.EGGS[e.id]&&(SK.EGGS[e.id].str===H.J[job].m||!SK.EGGS[e.id].str));/* 능력치가 고른 무지개 용은 모든 직업과 찰떡 */
H.battle=function(S){const o=H.of(S),a=A(),P=H.pet();let es=P?P.stage:0;try{if(P&&a.P2&&a.P2())es=a.p2Of(P).es}catch(e){}const m=H.match(P,o.job);
  return {job:o.job,J:o.J,lv:o.lv,c:H.calc(o),a:H.skill(o,o.eq.a),u:H.skill(o,o.eq.u),pet:P,match:m,petDm:.6*(m?H.petK.match:1)*(1+es*H.petK.es),petT:m?2:2.6}};

H.add=function(S,n){const x=H.st(S),b=H.lv(x.xp).lv;x.xp+=Math.max(0,Math.round(n));return H.lv(x.xp).lv-b};
H.todo=S=>{const x=H.st(S);if(!x.job)return 0;const o=H.of(S);return o.left+o.skLeft};
H.sum=S=>S.hero&&S.hero.job?[S.hero.job,H.lv(S.hero.xp).lv]:null;

/* ---------- 처음 직업 고르기 (바꾸기도 같은 창) ---------- */
H.jobCards=(cur,rec)=>H.JK.map(k=>{const J=H.J[k];return `<button type="button" class="hjob${cur===k?' on':''}" data-job="${k}" aria-pressed="${cur===k}"><i>${J.ic}</i><span><b>${J.n}${rec===k?' <em>추천</em>':''}</b><small>${J.d}</small><small>${H.stat[J.m].ic} ${H.stat[J.m].n} 직업 · ${J.ex}</small><small class="k">평타 ${J.a1.n} / ${J.a2.n}<br>궁극기 ${J.u1.n} / ${J.u2.n}</small></span></button>`}).join('');
H.pick=function(done){const a=A(),S=a.S,x=H.st(S),first=!x.job;let cur=x.job||H.hint(S.char.job);const sh=document.createElement('div');sh.className='sheet hsheet';
  const draw=()=>{sh.innerHTML=`<div class="in" role="dialog" aria-label="직업 고르기"><div class="row between"><h2>${first?'어떤 영웅이 될까?':'직업 바꾸기'}</h2><button class="chip" type="button" id="x">닫기</button></div>
    <p class="small">${first?`지금 레벨은 <b>Lv.${H.lv(x.xp).lv}</b>${x.xp?' (걸어온 들판 칸만큼 받았어요)':''}. `:''}직업은 내 집에서 언제든 바꿀 수 있고, 직업마다 찍은 점수는 그대로 남아요.</p>${H.jobCards(cur,first?H.hint(S.char.job):'')}
    <button class="btn" type="button" id="ok">${H.J[cur].ic} ${H.J[cur].n}${first?'로 시작하기':'로 바꾸기'}</button></div>`;
    sh.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{cur=b.dataset.job;V.snd('click');const t=sh.querySelector('.in').scrollTop;draw();sh.querySelector('.in').scrollTop=t});sh.querySelector('#x').onclick=()=>{sh.remove();done&&done(false)};
    sh.querySelector('#ok').onclick=()=>{x.job=cur;a.save();V.snd('magic');sh.remove();a.toast(`${H.J[cur].ic} 이제 ${H.J[cur].n}예요!`);done&&done(true)}};
  a.phone.appendChild(sh);draw()};

/* ---------- 내 집 카드와 성장 창 ---------- */
H.homeCard=function(){const a=A(),S=a.S,x=H.st(S),o=H.of(S);if(!x.job)return `<div class="card hcard"><h3>⚔️ 들판 영웅</h3><p class="small">궁수, 전사, 성기사, 마법사 중에서 내 직업을 골라요. 레벨을 올리고 스탯과 스킬을 찍을 수 있어요!</p><button class="btn" type="button" data-hero="pick">직업 고르기</button></div>`;
  const P=H.pet();return `<div class="card hcard"><div class="row" style="gap:12px;align-items:center"><span class="hic">${o.J.ic}</span><div style="flex:1;min-width:0"><b style="font-size:18px">Lv.${o.lv} ${o.J.n}</b><div class="bar gauge"><i style="width:${o.L.max?100:o.L.cur/o.L.need*100}%"></i></div><small>${o.L.max?'최고 레벨!':`경험치 ${o.L.cur} / ${o.L.need}`}</small></div></div>
   <p class="small" style="margin:0">${o.J[o.eq.a].ic} ${o.J[o.eq.a].n} + ${o.J[o.eq.u].ic} ${o.J[o.eq.u].n}${P?` · 🐾 ${E(a.petName(P))}${H.match(P,o.job)?' (찰떡!)':''}`:''}</p>
   <div class="hbtns">${[['st','💪','스탯',o.left],['sk','✨','스킬',o.skLeft],['pet','🐾','펫',0],['eq','🗡️','장비',0]].map(([k,ic,n,c])=>`<button type="button" data-hero="${k}"><i>${ic}</i>${n}${c?`<em>${c}</em>`:''}</button>`).join('')}</div></div>`};
H.bind=function(root){root.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{V.snd('click');if(b.dataset.hero==='pick')H.pick(ok=>{if(ok)H.sheet('sk');A().render()});else H.sheet(b.dataset.hero)})};
H.sheet=function(tab){const a=A(),S=a.S,x=H.st(S);if(!x.job)return H.pick(ok=>{if(ok)H.sheet(tab);else a.render()});const F=N.F,sh=document.createElement('div');sh.className='sheet hsheet';const t=a.TODAY();
  const draw=()=>{const o=H.of(S),c=H.calc(o),P=H.pet();let b='';
   if(tab==='st')b=`<div class="hleft">남은 스탯 점수 <b>${o.left}</b></div>${['s','i','a','h'].map(k=>`<div class="hrow"><i>${H.stat[k].ic}</i><span><b>${H.stat[k].n} ${o.st[k]}${o.J.m===k?' <em>직업 스탯</em>':''}</b><small>${H.stat[k].d}${o.J.m===k?' · 모든 공격 +1.5%':''}</small></span><button type="button" class="vhup${o.left?'':' off'}" data-st="${k}" aria-label="${H.stat[k].n} 올리기">+1</button></div>`).join('')}
     <button class="btn ${o.left?'':'ghost'}" type="button" id="auto" ${o.left?'':'disabled'}>🌟 추천대로 찍기</button>
     <div class="ngsum"><span>평타<b>+${Math.round((c.basic-1)*100)}%</b></span><span>궁극기<b>+${Math.round((c.ult-1)*100)}%</b></span><span>크리<b>${Math.round((.14+c.crit+.01*(+F.adv(S).eq.c||0))*100)}%</b></span><span>빠르기<b>+${Math.round((c.spd-1)*100)}%</b></span><span>하트<b>${F.hearts+c.hp}</b></span><span>내 힘<b>${F.power(S,t)}</b></span></div>
     <p class="small muted">레벨이 하나 오를 때마다 ${H.stPt}점을 받아요. ${o.used?`<button type="button" class="chip" id="reset">다시 찍기 (🍪 ${H.resetCk})</button>`:''}</p>`;
   if(tab==='sk')b=`<div class="hleft">남은 스킬 점수 <b>${o.skLeft}</b></div>${[['a','⚔️ 평타 · 하나를 골라요'],['u','⚡ 궁극기 · 하나를 골라요']].map(([g,h])=>`<h3>${h}</h3>${[1,2].map(n=>{const k=g+n,s=o.J[k],lv=o.sk[k],on=o.eq[g]===k,mx=lv>=H.skMax;return `<div class="hrow hsk${on?' on':''}"><button type="button" class="hpick" data-eq="${k}" aria-pressed="${on}"><i>${s.ic}</i><span><b>${s.n} <small>Lv.${lv}</small>${on?' <em>쓰는 중</em>':''}</b><small>${s.d}</small></span></button><button type="button" class="vhup${mx||!o.skLeft?' off':''}" data-sk="${k}" aria-label="${s.n} 레벨 올리기">${mx?'최고!':'Lv +1'}</button></div>`}).join('')}`).join('')}
     <p class="small muted">스킬 점수는 레벨이 ${H.skEvery} 오를 때마다 1점이에요. 스킬 레벨마다 데미지 +${H.skUp*100}%, 범위 +${H.skArea*100}%. <b>궁극기는 몬스터를 모아서 쓰면 더 세요</b>: 같이 맞은 몬스터가 1마리 늘 때마다 +${H.gather*100}% (최대 +${H.gatherMax*100}%).</p>`;
   if(tab==='pet'){const L=(a.eggs?a.eggs():[]),pk=H.petKey(P);b=`<p class="small">${o.J.ic} ${o.J.n}에게는 <b>${H.stat[o.J.m].ic} ${H.stat[o.J.m].n}</b>이 강한 펫이 찰떡이에요. 찰떡 펫은 더 세게, 더 자주 도와줘요. 공부할 때 데리고 다니는 파트너는 바뀌지 않아요.</p>
     ${L.length?L.slice().sort((p,q)=>H.match(q,o.job)-H.match(p,o.job)).map(e=>{const on=H.petKey(e)===pk,G=SK.EGGS[e.id];return `<button type="button" class="hrow hpet${on?' on':''}" data-pet="${E(H.petKey(e))}" aria-pressed="${on}"><span class="pi" data-spr="pet_${e.id}" data-sc="3"></span><span><b>${E(a.petName(e))}${H.match(e,o.job)?' <em>찰떡</em>':''}${on?' <em>같이 가요</em>':''}</b><small>${G.str?`${H.stat[G.str].ic} ${H.stat[G.str].n}이 강해요`:'모든 능력치가 고르게 강해요'}</small></span></button>`}).join(''):'<div class="card"><p class="small">아직 깨어난 펫이 없어요. 🐾 펫 둥지에서 알을 키워 봐요!</p></div>'}`}
   if(tab==='eq'){const ck=a.cookies(),ad=F.adv(S);b=`<div class="ngsum"><span>내 힘<b>${F.power(S,t)}</b></span><span>오늘 공부 힘<b>+${Math.min(F.studyMax,F.checks(S,t)*F.study)}</b></span><span>쿠키<b>🍪 ${ck}</b></span></div>
     ${['w','s','c'].map(k=>{const lv=+ad.eq[k]||0,mx=lv>=V.eqMax,co=F.upCk(lv),tier=lv>=10?3:lv>=7?2:lv>=4?1:0;return `<div class="vheq"><span class="gic${lv?'':' none'}" style="background-position:-${tier*48}px -${{w:0,s:1,c:2}[k]*48}px"></span><span class="tx"><b>${V.eq[k].n} · ${V.gname(lv)}</b><small>힘 +${F.gear1()}${k==='c'?' · 크리 +1%':''} (Lv마다)</small><i class="bar"><i style="width:${lv/V.eqMax*100}%"></i></i></span><button type="button" class="vhup${mx||ck<co?' off':''}" data-up="${k}">${mx?'최고!':`강화<br><small>🍪 ${co}</small>`}</button></div>`}).join('')}
     <p class="small muted">장비는 모든 직업이 같이 써요. 오늘 공부를 하나 체크할 때마다 힘이 ${F.study}씩 세지고(최대 ${F.studyMax}), ⚡ 궁극기도 ${F.ultStudy}%씩 찬 채로 시작해요. 랭킹 점수와는 상관없어요.</p>`}
   sh.innerHTML=`<div class="in" role="dialog" aria-label="영웅 키우기"><div class="row between"><h2>${o.J.ic} Lv.${o.lv} ${o.J.n}</h2><span><button class="chip" type="button" id="jb">직업 바꾸기</button> <button class="chip" type="button" id="x">닫기</button></span></div>
     <div class="htabs">${[['st','스탯',o.left],['sk','스킬',o.skLeft],['pet','펫',0],['eq','장비',0]].map(([k,n,c])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${n}${c?`<em>${c}</em>`:''}</button>`).join('')}</div>${b}</div>`;
   a.hydrate(sh);const re=()=>{const y=sh.querySelector('.in').scrollTop;draw();sh.querySelector('.in').scrollTop=y},$=q=>sh.querySelector(q),set=(g,k,v)=>{x[g][o.job]=Object.assign({},g==='st'?o.st:g==='sk'?o.sk:o.eq,{[k]:v});a.save()};
   $('#x').onclick=()=>{sh.remove();a.render()};$('#jb').onclick=()=>{V.snd('click');sh.remove();H.pick(()=>H.sheet(tab))};
   sh.querySelectorAll('[data-tab]').forEach(q=>q.onclick=()=>{V.snd('click');tab=q.dataset.tab;draw()});
   sh.querySelectorAll('[data-st]').forEach(q=>q.onclick=()=>{if(!o.left){V.snd('warn');a.toast('레벨이 오르면 점수를 받아요');return}set('st',q.dataset.st,o.st[q.dataset.st]+1);V.snd('item');re()});
   sh.querySelectorAll('[data-sk]').forEach(q=>q.onclick=()=>{const k=q.dataset.sk;if(o.sk[k]>=H.skMax)return;if(!o.skLeft){V.snd('warn');a.toast(`레벨이 ${H.skEvery} 오를 때마다 스킬 점수 1점을 받아요`);return}set('sk',k,o.sk[k]+1);V.snd('magic');re()});
   sh.querySelectorAll('[data-eq]').forEach(q=>q.onclick=()=>{set('eq',q.dataset.eq[0],q.dataset.eq);V.snd('confirm');re()});
   sh.querySelectorAll('[data-pet]').forEach(q=>q.onclick=()=>{x.pet=q.dataset.pet;a.save();V.snd('confirm');re()});
   if($('#auto'))$('#auto').onclick=()=>{const m=o.J.m,st=Object.assign({},o.st);const ord=m==='h'?['h','s','i']:[m,m,'h'];let i=o.used;for(let n=o.left;n>0;n--)st[ord[i++%3]]++;x.st[o.job]=st;a.save();V.snd('magic');re()};
   if($('#reset'))$('#reset').onclick=()=>{if(a.cookies()<H.resetCk){V.snd('warn');a.toast(`🍪 쿠키가 ${H.resetCk-a.cookies()}개 더 필요해요`);return}a.spend(H.resetCk);x.st[o.job]={s:0,i:0,a:0,h:0};a.save();V.snd('magic');a.toast('스탯을 처음부터 다시 찍어요');re()};
   sh.querySelectorAll('[data-up]').forEach(q=>q.onclick=()=>{const k=q.dataset.up,ad=F.adv(S),lv=+ad.eq[k]||0,co=F.upCk(lv);if(lv>=V.eqMax)return;if(a.cookies()<co){V.snd('warn');a.toast(`🍪 쿠키가 ${co-a.cookies()}개 더 필요해요`);return}a.spend(co);ad.eq[k]=lv+1;a.save();V.snd('magic');re();a.toast(`🎉 ${V.eq[k].n} ${V.gname(lv+1)}!`)})};
  a.phone.appendChild(sh);draw()};

/* ---------- 모양 ---------- */
const css=`.hsheet{z-index:75!important}.hsheet .in{display:flex;flex-direction:column;gap:8px}.hsheet h3{margin:6px 0 0}.hsheet em,.hcard em,.obhero em{font-style:normal;font-size:11.5px;background:#FFE08A;color:#3A2418;border-radius:8px;padding:1px 6px;font-weight:800}
.hjob{display:flex;gap:12px;align-items:center;text-align:left;width:100%;border:2px solid #E7D2A4;border-radius:14px;background:#fff;padding:10px 12px;font:inherit;color:#2B1D16;cursor:pointer}.hjob>i{font-style:normal;font-size:36px;width:44px;text-align:center}.hjob b{display:block;font-size:17px}.hjob small{display:block;font-size:13px;line-height:1.4;color:#5D4636}.hjob .k{color:#6B4FD8}.hjob.on{border-color:#6B4FD8;background:#F3EEFF;box-shadow:0 0 0 2px #6B4FD8}
.hcard .hic{font-size:42px;line-height:1}.hbtns{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.hbtns button{position:relative;min-height:56px;border:2px solid #3A2418;border-radius:14px;background:linear-gradient(#FFF7E0,#FFE3A3);font:inherit;font-size:13px;font-weight:800;color:#3A2418;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}.hbtns i{font-style:normal;font-size:20px;line-height:1.2}
.hbtns em{position:absolute;top:-7px;right:-4px;background:#E2453C!important;color:#fff!important;min-width:20px;text-align:center}.htabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.htabs button{min-height:44px;border:2px solid #E7D2A4;border-radius:12px;background:#fff;font:inherit;font-weight:800;color:#3A2418;cursor:pointer}.htabs button[aria-pressed=true]{background:#6B4FD8;border-color:#6B4FD8;color:#fff}.htabs em{margin-left:4px;background:#E2453C!important;color:#fff!important}
.hleft{text-align:center;font-weight:800;background:#FFF7E0;border-radius:12px;padding:8px}.hleft b{font-size:22px;color:#D9480F;margin-left:4px}
.hrow{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:2px solid #E7D2A4;border-radius:14px;padding:9px 10px;text-align:left;font:inherit;color:#2B1D16}.hrow>span,.hpick>span:last-child{flex:1;min-width:0}.hrow i{font-style:normal;font-size:28px;width:36px;text-align:center}.hrow b{display:block}.hrow small{font-size:13px;line-height:1.4;color:#5D4636}.hrow b small{font-weight:700}.hrow .vhup{min-height:46px;min-width:60px}.hrow.on{border-color:#6B4FD8;background:#F3EEFF}.hpick{flex:1;display:flex;align-items:center;gap:8px;border:0;background:none;font:inherit;text-align:left;color:inherit;cursor:pointer;padding:0;min-height:48px}.hpet{cursor:pointer}.hpet .pi{flex:none!important;width:44px}`;
const el=document.createElement('style');el.textContent=css;document.head.appendChild(el);
})();
