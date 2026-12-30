/* ===== 햇살 마을 건물 역할 (2026-12-13 시안, ?bld=1) =====
 * 🐾 펫 배틀 경기장: 내가 키운 파트너 펫 vs 반 친구 펫, 자동 대결 (하루 5판, 이기면 🍪2·져도 🍪1, 훈련 점수)
 * 🏰 망루 성: 꾸준 기사단 본부. 매달 25일~말일 혼자 도전하는 월말 레이드 장소
 * 🌀 보스 문: 주간 보스 문(금~일 열림)·월간 보스 문(1일~레이드 전날) — 지도에 나타나는 던전 문
 * 📮 깃털 우체국: 별빛 마스터 편지 + 친구에게 쪽지(정해진 응원 문장·스티커만, 하루 3통, 서버 k28 kidNotes·kidNote, 선생님도 볼 수 있어요) */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;
const A=()=>V.env(),E=s=>V.esc(s);
V.BLD=!/[?&]bld=0/.test(location.search);/* 12/13 승인: 기본으로 켬 (?bld=0 예전 건물) */
V.DEMO=/[?&]bld=1/.test(location.search);/* 시안용 예시 친구·쪽지 */
const ARENA={day:5,win:2,lose:1};V.ARENA=ARENA;
const NOTES=['오늘도 화이팅! 💪','같이 공부하자! 📚','너 정말 멋져! ✨','보스 같이 잡자! ⚔️','어제 고마웠어! 🙏','내일 도서관에서 만나! 🌙','펫 진짜 귀엽다! 🐾','우리 반 최고! 🏆'];
const STK=['⭐','🌸','🍀','🔥','🌈','🎉'];
function eggName(p){const e=SK.EGGS[p.id];if(!e)return '펫';if(SK.PS&&(p.es||0)>=5)return SK.PS.stName(p.id,p.es);return p.st>=4?'전설의 '+e.n[2]:e.n[Math.max(0,Math.min(3,p.st||1)-1)]}
const P2=()=>!!(A().P2&&A().P2());
/* 친구 펫 능력치: 새 요약(o)이 있으면 그대로, 없으면 단계·Lv로 짐작 (별 포인트는 강점에) */
function petStat(pet){if(pet.o)return pet.o;const E=SK.EGGS[pet.id]||{},st=pet.es||Math.min(4,pet.st||1),lv=pet.lv||1,sp={};sp[E.str||'s']=lv-1;return SK.PS.stats(pet.id,st,sp,{})}
/* 반 친구 펫 목록 (시안: 친구가 없으면 예시 친구) */
function rivals(){const a=A();let L=[];try{L=(a.roster?a.roster():[]).filter(p=>p.id!==a.UID&&p.id!=='me'&&p.d&&p.d.char).map(p=>({id:p.id,n:p.d.char.name,c:p.d.char,pet:p.d.v1&&p.d.v1.pet})).filter(x=>x.pet&&SK.EGGS[x.pet.id])}catch(e){}
  if(!L.length&&V.DEMO){const D=[['하늘이','sea',4,6,21],['콩이','leaf',4,4,12],['루루','drop',3,4,9],['도토리','acorn',4,5,16],['별찌','star',4,4,10],['단단이','rock',2,4,5],['번쩍이','zap',4,6,24]];
    L=D.map(([n,id,st,es,lv],i)=>({id:'demo'+i,n,c:{name:n},pet:{id,st,es,lv}}))}
  if(SK.PS)L.forEach(x=>{x.o=petStat(x.pet);x.pw=SK.PS.power(x.o)});return L}
function myPet(){const a=A(),P=a.partner&&a.partner();if(!P)return null;const s=a.mySum?a.mySum():null,sp=s&&s.pet||{};const me={id:P.id,st:P.stage,es:sp.es||P.stage,lv:sp.lv||1};
  if(SK.PS){me.o=sp.o||petStat(me);me.pw=SK.PS.power(me.o);try{const c=a.S.pet||{};me.sad=(c.mood!=null&&c.mood<SK.PET.sad.mood)||(c.full!=null&&c.full<SK.PET.sad.full)}catch(e){}}return me}
function stat(p){return {hp:40+p.lv*6+(p.st||1)*8,atk:5+p.lv*1.4+(p.st||1)*2}}
function wkKey(){const a=A(),t=a.TODAY(),d=new Date(t+'T00:00:00Z'),w=(d.getUTCDay()+6)%7;return SK.addDays(t,-w)}
function ast(){const a=A(),S=a.S,t=a.TODAY();const r=S.arena=S.arena||{pt:0,w:0,l:0,ck:0,day:{}};r.day=r.day||{};if(!r.day[t])r.day={[t]:0};
  const wk=wkKey();if(r.wk!==wk){if(r.wk&&P2())r.last={wk:r.wk,wp:r.wp||0,ww:r.ww||0};r.wk=wk;r.wp=0;r.ww=0;r.wpc=0}return r}
const TY=id=>{const t=SK.P2&&SK.P2.types[(SK.EGGS[id]||{}).ty];return t?`<i class="vaty" style="background:${t.c}22;color:${t.c}">${t.ic}${t.n}</i>`:''};
const RELTX=r=>r>0?'<em class="up">🔺 유리</em>':r<0?'<em class="dn">🔻 불리</em>':'<em>보통</em>';
/* 이번 주 순위 (친구 요약 ar.wk 가 같은 주인 것만) */
function weekBoard(me){const a=A(),wk=wkKey(),r=ast();let L=[];try{L=(a.roster?a.roster():[]).filter(p=>p.id!==a.UID&&p.id!=='me'&&p.d&&p.d.char&&p.d.v1&&p.d.v1.pet&&p.d.v1.pet.ar&&p.d.v1.pet.ar.wk===wk).map(p=>({n:p.d.char.name,wp:+p.d.v1.pet.ar.wp||0,pet:p.d.v1.pet}))}catch(e){}
  if(!L.length&&V.DEMO)L=[{n:'하늘이',wp:33,pet:{id:'sea',es:6}},{n:'도토리',wp:24,pet:{id:'acorn',es:5}},{n:'콩이',wp:18,pet:{id:'leaf',es:4}},{n:'루루',wp:9,pet:{id:'drop',es:4}}];
  L.push({n:'나',wp:r.wp||0,me:1,pet:me});L.sort((x,y)=>y.wp-x.wp||(x.me?-1:y.me?1:0));let rk=0,pv=-1;L.forEach((x,i)=>{if(x.wp!==pv){rk=i+1;pv=x.wp}x.rk=rk});return L}
/* 지난주 1·2·3등 상: 친구 요약 ar(이번 주) 또는 ar.lw(지난주)로 순위를 매겨요. 앱마다 한 번만 (S.arena.awd[주]) */
const AWT=['이번 주 펫 배틀 왕','펫 배틀 은메달','펫 배틀 동메달'],AWI=['🥇','🥈','🥉'];
function lastBoard(){const a=A(),r=ast(),lw=r.last&&r.last.wk;if(!lw)return null;let L=[];
  try{(a.roster?a.roster():[]).forEach(p=>{if(p.id===a.UID||p.id==='me'||!p.d||!p.d.char||!p.d.v1||!p.d.v1.pet||!p.d.v1.pet.ar)return;const ar=p.d.v1.pet.ar;
    const wp=ar.wk===lw?+ar.wp||0:ar.lw&&ar.lw.wk===lw?+ar.lw.wp||0:0;if(wp>0)L.push({n:p.d.char.name,wp,pet:p.d.v1.pet})})}catch(e){}
  if(V.DEMO&&!L.length)L=[{n:'하늘이',wp:30,pet:{id:'sea',es:6}},{n:'도토리',wp:21,pet:{id:'acorn',es:5}}];
  L.push({n:'나',wp:+r.last.wp||0,me:1,pet:myPet()});L.sort((x,y)=>y.wp-x.wp||(x.me?-1:y.me?1:0));let rk=0,pv=-1;L.forEach((x,i)=>{if(x.wp!==pv){rk=i+1;pv=x.wp}x.rk=rk});return {wk:lw,L}}
function arenaAward(){const a=A(),r=ast(),B=lastBoard();if(!B)return null;r.awd=r.awd||{};if(r.awd[B.wk])return null;const me=B.L.find(x=>x.me);
  if(!me||me.wp<=0||me.rk>3){r.awd[B.wk]={rk:me&&me.wp>0?me.rk:0,ck:0,d:a.TODAY()};if(!V.DEMO)a.save();return null}
  const C=SK.P2.arena,ck=C.weekTop[me.rk-1]||0;r.awd[B.wk]={rk:me.rk,ck,t:AWT[me.rk-1],d:a.TODAY()};if(!V.DEMO)a.save();return {B,me,ck}}
function podiumHTML(L,art){const top=[L.find(x=>x.rk===2&&L.indexOf(x)<3),L.find(x=>x.rk===1),L.find(x=>x.rk===3&&L.indexOf(x)<3)];
  const col=(x,k)=>x?`<div class="vapod p${x.rk} ${x.me?'me':''}"><div class="vapodpet">${x.pet&&SK.EGGS[x.pet.id]?art(x.pet,k===1?64:52):'🐾'}</div><b>${E(x.n)}</b><small>${x.wp}점</small><div class="vapodst">${AWI[x.rk-1]}<i>${x.rk}</i></div></div>`:'<div class="vapod empty"></div>';
  return `<div class="vapodium">${col(top[0],0)}${col(top[1],1)}${col(top[2],2)}</div>`}
/* ---------- 🐾 펫 배틀 경기장 ---------- */
V.arena=function(){if(P2())return arena2();const a=A(),me=myPet(),r=ast(),t=a.TODAY(),left=ARENA.day-(r.day[t]||0),L=rivals();
  const sh=document.createElement('div');sh.className='sheet varena';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>🐾 펫 배틀 경기장</h2><button class="chip" id="x">나가기</button></div>
   <div class="vbtabs"><button type="button" class="vgonest">🐾 펫 둥지</button><button type="button" class="on">⚔️ 펫 배틀</button></div>
   <p class="small">내가 키운 파트너 펫이 반 친구 펫과 <b>자동으로</b> 겨뤄요. 하루 ${ARENA.day}판 · 이기면 🍪 +${ARENA.win}, 져도 🍪 +${ARENA.lose}. 랭킹 점수와는 상관없어요.</p>
   <div class="vastat"><span>🏆 훈련 점수 <b>${r.pt}</b></span><span>✅ ${r.w}승 ${r.l}패</span><span>🎟️ 오늘 남은 판 <b>${left}</b></span></div>
   ${me?`<div class="vame"><span data-spr="pet_${me.id}" data-sc="4"></span><b>${E(eggName(me))}</b><small>Lv${me.lv} · 체력 ${stat(me).hp} · 힘 ${Math.round(stat(me).atk)}</small></div>`:'<p class="small muted">파트너 펫이 있어야 나갈 수 있어요. 펫 둥지에서 알을 키워 봐요!</p>'}
   <h4 style="margin:10px 0 4px">누구랑 겨룰까?</h4>
   <div class="varl">${L.map((x,i)=>`<button type="button" class="varv" data-i="${i}"><span data-spr="pet_${x.pet.id}" data-st="${x.pet.es||x.pet.st}" data-sc="3"></span><b>${E(x.n)}의 ${E(eggName(x.pet))}</b><small>Lv${x.pet.lv||1}</small></button>`).join('')||'<p class="small muted">아직 펫을 키운 친구가 없어요.</p>'}</div></div>`;
  a.phone.appendChild(sh);a.hydrate(sh);sh.querySelector('#x').onclick=()=>sh.remove();{const gn=sh.querySelector('.vgonest');if(gn)gn.onclick=()=>{sh.remove();a.UI.tab='pet';a.render();window.scrollTo&&window.scrollTo(0,0)}}
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!me){a.toast('파트너 펫이 필요해요');return}if(left<=0&&!V.DEMO){a.toast('오늘 훈련은 끝! 내일 또 와요');return}sh.remove();fight(me,L[+b.dataset.i])})};
/* 펫 2.0 펫 배틀 경기장: 능력치·상성으로 계산, 추천 상대, 이번 주 점수·순위 */
function arena2(){const a=A(),me=myPet(),r=ast(),t=a.TODAY(),left=ARENA.day-(r.day[t]||0),C=SK.P2.arena;let L=rivals();
  if(me)L.forEach(x=>{x.rel=SK.PS.rel(me.id,x.pet.id);x.gap=Math.abs(x.pw-me.pw)});const rec=me?L.slice().sort((x,y)=>x.gap-y.gap).slice(0,3):[];const rest=L.filter(x=>!rec.includes(x));
  const art=(p,px)=>SK.PET_ART[p.id]?SK.petImg(p.id,p.es||p.st,px):`<span data-spr="pet_${p.id}" data-sc="3"></span>`;
  const row=(x,i)=>`<button type="button" class="varv2" data-i="${L.indexOf(x)}">${art(x.pet,48)}<span class="vanm"><b>${E(x.n)}의 ${E(eggName(x.pet))}</b><small>${TY(x.pet.id)} Lv${x.pet.lv||1}</small></span><span class="vapw">⚔️ ${x.pw}<small>${me?RELTX(x.rel)+(x.pw-me.pw>=C.upset?' · 역전승 +'+C.upsetPt:''):''}</small></span></button>`;
  const wb=weekBoard(me),ww=r.ww||0;
  const sh=document.createElement('div');sh.className='sheet varena';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>⚔️ 펫 배틀 경기장</h2><button class="chip" id="x">나가기</button></div>
   <div class="vbtabs"><button type="button" class="vgonest">🐾 펫 둥지</button><button type="button" class="on">⚔️ 펫 배틀</button></div>
   <p class="small">파트너 펫이 반 친구 펫과 <b>자동으로</b> 겨뤄요. 능력치와 속성 상성으로 정해져요. 하루 ${ARENA.day}판 · 이기면 훈련 점수 +${C.winPt}·🍪 +${ARENA.win}, 져도 +${C.losePt}·🍪 +${ARENA.lose}. 공부 랭킹과는 따로예요.</p>
   <div class="vastat"><span>🏆 이번 주 <b>${r.wp||0}</b>점</span><span>✅ ${ww}승</span><span>🎟️ 남은 판 <b>${left}</b></span></div>
   <div class="vawin"><b>🧩 이번 주 ${C.weekWin}승이면 히든 알 조각!</b> ${Math.min(ww,C.weekWin)}/${C.weekWin}<div class="vabar"><i style="width:${Math.min(100,ww/C.weekWin*100)}%"></i></div></div>
   ${me?`<div class="vame">${art(me,60)}<span class="vanm"><b>${E(eggName(me))}</b><small>${TY(me.id)} Lv${me.lv} · ⚔️ 전투력 ${me.pw}${me.sad?' · 😢 시무룩(능력치 -20%)':''}</small><small>💪${me.o.s} ❤️${me.o.h} 💨${me.o.a} 🧠${me.o.i}</small></span></div>`:'<p class="small muted">파트너 펫이 있어야 나갈 수 있어요. 펫 둥지에서 알을 키워 봐요!</p>'}
   ${rec.length?`<h4 style="margin:10px 0 4px">⭐ 추천 상대 (전투력이 비슷해요)</h4><div class="varl2">${rec.map(row).join('')}</div>`:''}
   <h4 style="margin:10px 0 4px">${rec.length?'다른 친구':'누구랑 겨룰까?'}</h4><div class="varl2">${rest.map(row).join('')||(L.length?'':'<p class="small muted">아직 펫을 키운 친구가 없어요.</p>')}</div>
   <h4 style="margin:12px 0 4px">🏅 이번 주 펫 배틀 1·2·3등</h4>${podiumHTML(wb,art)}<div class="vaboard">${wb.slice(3,8).map(x=>`<div class="${x.me?'me':''}"><span>${x.rk}등 ${E(x.n)}</span><b>${x.wp}점</b></div>`).join('')}${wb.findIndex(x=>x.me)>=8?`<div class="me"><span>${wb.find(x=>x.me).rk}등 나</span><b>${r.wp||0}점</b></div>`:''}<p class="tiny muted">월요일마다 새로 시작 · 다음 주에 경기장에 오면 상을 받아요: 🥇 칭호 [${AWT[0]}] + 🍪 ${C.weekTop[0]} · 🥈 [${AWT[1]}] + 🍪 ${C.weekTop[1]} · 🥉 [${AWT[2]}] + 🍪 ${C.weekTop[2]}</p></div>
   <details class="varule"><summary>대결은 이렇게 정해져요</summary><p class="tiny">민첩이 높은 펫이 먼저 공격해요. HP = 50 + 체력×1.5 · 한 번 공격 = 10 + 힘×0.3 (운 0.5~1.5배) · 피하기 = 민첩×1.5% · 필살기(2배) = 지능×2.5%. 상성: 🔥불 → 🌿숲 → 🪨땅 → ⚡번개 → 💧물 → 🔥불 (이기면 ×${SK.P2.up}, 지면 ×${SK.P2.down}), ✨별은 보통. 20번 주고받아도 안 끝나면 남은 HP 비율이 높은 쪽이 이겨요.</p></details></div>`;
  a.phone.appendChild(sh);a.hydrate(sh);sh.querySelector('#x').onclick=()=>sh.remove();{const gn=sh.querySelector('.vgonest');if(gn)gn.onclick=()=>{sh.remove();a.UI.tab='pet';a.render();window.scrollTo&&window.scrollTo(0,0)}}
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!me){a.toast('파트너 펫이 필요해요');return}if(left<=0&&!V.DEMO){a.toast('오늘 훈련은 끝! 내일 또 와요');return}sh.remove();fight2(me,L[+b.dataset.i])});
  const AW=arenaAward();if(AW){const m=document.createElement('div');m.className='modal';
    m.innerHTML=`<div class="card vaaward"><h2 style="text-align:center">${AWI[AW.me.rk-1]} 지난주 펫 배틀 ${AW.me.rk}등!</h2>${podiumHTML(AW.B.L,art)}<p style="text-align:center">칭호 <b>[${AWT[AW.me.rk-1]}]</b> · 🍪 +${AW.ck}</p><p class="tiny muted" style="text-align:center">칭호는 [나] 칭호 선반에 쌓여요</p><button class="btn gold" type="button">좋아!</button></div>`;
    a.phone.appendChild(m);a.hydrate(m);V.snd&&V.snd('kill');m.querySelector('button').onclick=()=>m.remove()}}
function fight2(me,rv){const a=A(),C=SK.P2.arena,R=SK.PS.fight({id:me.id,o:me.o,sad:me.sad},{id:rv.pet.id,o:rv.o});const rel=SK.PS.rel(me.id,rv.pet.id);
  const m=document.createElement('div');m.className='modal';const H=R.H;let k=0;
  const side=(p,nm,o,cls,h)=>`<div class="vaside ${cls}"><div class="vahp"><i id="h${cls}"></i></div><small class="vahpn" id="n${cls}">${Math.round(h)}</small><span class="vapet ${cls==='R'?'flip':''} es${p.es||p.st}" id="p${cls}">${SK.PET_ART[p.id]?SK.petImg(p.id,p.es||p.st,96):`<span data-spr="pet_${p.id}" data-sc="7"></span>`}</span><b>${E(nm)}</b><small class="vast">${TY(p.id)}<br>💪${o.s} ❤️${o.h} 💨${o.a} 🧠${o.i}</small></div>`;
  m.innerHTML=`<div class="card vafight"><h3>⚔️ ${E(eggName(me))} VS ${E(rv.n)}의 ${E(eggName(rv.pet))}</h3>
   <div class="vaarena">${side(me,'나',me.o,'L',H[0])}<div class="vavs">VS${rel?`<small>${rel>0?'🔺상성 유리':'🔻상성 불리'}</small>`:''}</div>${side(rv.pet,rv.n,rv.o,'R',H[1])}</div>
   <p class="small" id="vlog">💨 ${R.first?E(rv.n)+'의 펫이 더 빨라서':'내 펫이 더 빨라서'} 먼저 공격해요!</p><button class="btn" id="vok" hidden>확인</button></div>`;
  a.phone.appendChild(m);a.hydrate(m);const q=s=>m.querySelector(s);
  const pop=(sd,txt,cls)=>{const el=document.createElement('i');el.className='vadm '+(cls||'');el.textContent=txt;(/wk/.test(cls||'')?q('.vaarena'):q('.vaside.'+sd)).appendChild(el);setTimeout(()=>el.remove(),900)};
  /* 연출: 공격하는 펫은 스킬 이름을 외치고, 맞는 펫은 눈을 찡긋(>_<), 상성 유리 + 필살기 = 약점 크리티컬 */
  const SKL=id=>(SK.P2.skills||{})[(SK.EGGS[id]||{}).ty]||['몸통 박치기','꼬리 치기','필살 일격'];
  const shout=(sd,txt,big)=>{const el=document.createElement('i');el.className='vashout'+(big?' big':'');el.textContent=txt;q('.vaside.'+sd).appendChild(el);setTimeout(()=>el.remove(),1000)};
  const wink=sd=>{const el=document.createElement('i');el.className='vawink';el.textContent='>_<';q('.vaside.'+sd).appendChild(el);setTimeout(()=>el.remove(),520)};
  const spark=(sd,big)=>{const el=document.createElement('i');el.className='vaspark'+(big?' big':'');el.textContent=big?'💥':'✸';q('.vaside.'+sd).appendChild(el);setTimeout(()=>el.remove(),450);if(big){const ar=q('.vaarena');ar.classList.remove('vashake');void ar.offsetWidth;ar.classList.add('vashake')}};
  const step=()=>{const L=R.log[k++];if(!L)return end();const mine=L.who===0,att=q(mine?'#pL':'#pR'),tg=q(mine?'#pR':'#pL'),sd=mine?'R':'L',asd=mine?'L':'R';
    const S3=SKL(mine?me.id:rv.pet.id),wk=L.cr&&L.rel>0;shout(asd,(L.cr?S3[2]:S3[k%2])+'!',L.cr);
    att.classList.remove('lunge','lungeR');void att.offsetWidth;att.classList.add(mine?'lunge':'lungeR');
    setTimeout(()=>{if(L.miss){pop(sd,'휙! 피했다','miss');q('#vlog').textContent=(mine?'상대가':'내 펫이')+' 날쌔게 피했어요! (민첩)'}
      else{tg.classList.remove('hurt','kb','kbR');void tg.offsetWidth;tg.classList.add('hurt',mine?'kb':'kbR');wink(sd);spark(sd,wk||L.cr);pop(sd,(wk?'약점 크리티컬! ':L.cr?'필살기! ':L.rel>0?'약점! ':'')+'-'+L.dm,wk?'cr wk':L.cr?'cr':'');V.snd&&V.snd(wk||L.cr?'crit':'attack');
        if(wk){const ar=q('.vaarena');ar.classList.remove('vaflash');void ar.offsetWidth;ar.classList.add('vaflash');try{navigator.vibrate&&navigator.vibrate([40,30,60])}catch(e){}}
        q('#vlog').textContent=wk?'💥 약점 크리티컬! 상성 유리 + 필살기 (지능)':L.cr?(mine?'내 펫의':'상대의')+' 필살기! (지능)':L.rel>0?'상성 유리! 효과가 좋아요':L.rel<0?'상성 불리… 덜 아파요':(mine?'내 펫의 공격!':'상대의 공격!')}
      q('#hL').style.width=L.hp[0]/H[0]*100+'%';q('#hR').style.width=L.hp[1]/H[1]*100+'%';q('#nL').textContent=Math.round(L.hp[0]);q('#nR').textContent=Math.round(L.hp[1]);
      setTimeout(step,560)},240)};
  const end=()=>{const lose=q(R.win===0?'#pR':'#pL'),winP=q(R.win===0?'#pL':'#pR');lose.classList.add('vako');winP.classList.add('vajump');
    const ko=document.createElement('i');ko.className='vakotx';ko.textContent='K.O.!';q('.vaarena').appendChild(ko);V.snd&&V.snd('crit');setTimeout(end2,1000)};
  const end2=()=>{const win=R.win===0,r=ast(),t=a.TODAY(),up=win&&rv.pw-me.pw>=C.upset;r.day[t]=(r.day[t]||0)+1;const pt=win?C.winPt+(up?C.upsetPt:0):C.losePt;
    if(win){r.w++;r.ww=(r.ww||0)+1}else r.l++;r.pt+=pt;r.wp=(r.wp||0)+pt;r.ck=(+r.ck||0)+(win?ARENA.win:ARENA.lose);
    let extra='';if(r.ww>=C.weekWin&&!r.wpc){r.wpc=1;a.S.eggPiece=(a.S.eggPiece||0)+1;extra='<br>🧩 이번 주 '+C.weekWin+'승! 히든 알 조각 +1'}
    if(!V.DEMO)a.save();V.snd&&V.snd(win?'magic':'click');
    q('#vlog').innerHTML=(win?`🏆 이겼어요!${up?' 역전승!':''} 훈련 점수 +${pt} · 🍪 +${ARENA.win}`:`아쉽다! 훈련 점수 +${pt} · 🍪 +${ARENA.lose}<br><span class="tiny">훈련으로 능력치를 올리거나, 상성이 유리한 친구와 겨뤄 봐요</span>`)+extra;
    q('#vok').hidden=false;q('#vok').onclick=()=>{m.remove();V.arena()}};
  setTimeout(step,900)}
function fight(me,rv){const a=A(),m=document.createElement('div');m.className='modal';const A1=stat(me),B1=stat(rv.pet);let ha=A1.hp,hb=B1.hp,turn=0;
  m.innerHTML=`<div class="card vafight"><h3>🐾 ${E(eggName(me))} VS ${E(rv.n)}의 ${E(eggName(rv.pet))}</h3>
   <div class="vaarena"><div class="vaside L"><div class="vahp"><i id="ha"></i></div><span class="vapet" id="pa" data-spr="pet_${me.id}" data-sc="7"></span><b>나</b></div>
    <div class="vavs">VS</div><div class="vaside R"><div class="vahp"><i id="hb"></i></div><span class="vapet flip" id="pb" data-spr="pet_${rv.pet.id}" data-sc="7"></span><b>${E(rv.n)}</b></div></div>
   <p class="small" id="vlog">⚡ 자동 대결 중… 펫들이 번갈아 공격해요</p><button class="btn" id="vok" hidden>확인</button></div>`;
  a.phone.appendChild(m);a.hydrate(m);const q=s=>m.querySelector(s);
  const pop=(side,txt,cr)=>{const el=document.createElement('i');el.className='vadm'+(cr?' cr':'');el.textContent=txt;q('.vaside.'+side).appendChild(el);setTimeout(()=>el.remove(),900)};
  const step=()=>{turn++;const mine=turn%2===1,att=mine?A1:B1,cr=Math.random()<.15,dm=Math.round(att.atk*(0.8+Math.random()*.5)*(cr?2:1));
    const pe=q(mine?'#pa':'#pb'),tg=q(mine?'#pb':'#pa');pe.classList.remove('hit');void pe.offsetWidth;pe.classList.add(mine?'lunge':'lungeR');setTimeout(()=>pe.classList.remove('lunge','lungeR'),300);
    setTimeout(()=>{tg.classList.remove('hurt');void tg.offsetWidth;tg.classList.add('hurt');if(mine)hb=Math.max(0,hb-dm);else ha=Math.max(0,ha-dm);pop(mine?'R':'L',(cr?'크리! ':'')+'-'+dm,cr);V.snd&&V.snd('attack');
      q('#ha').style.width=ha/A1.hp*100+'%';q('#hb').style.width=hb/B1.hp*100+'%';
      if(ha<=0||hb<=0){const win=hb<=0,r=ast(),t=a.TODAY();r.day[t]=(r.day[t]||0)+1;if(win){r.w++;r.pt+=3}else{r.l++;r.pt+=1}r.ck=(+r.ck||0)+(win?ARENA.win:ARENA.lose);a.save();V.snd&&V.snd(win?'magic':'click');
        q('#vlog').innerHTML=win?`🏆 이겼어요! 🍪 +${ARENA.win} · 훈련 점수 +3`:`아쉽다! 🍪 +${ARENA.lose} · 훈련 점수 +1<br><span class="tiny">펫을 더 키우면 더 세져요</span>`;q('#vok').hidden=false;q('#vok').onclick=()=>{m.remove();V.arena()};return}
      setTimeout(step,420)},220)};
  setTimeout(step,700)}
/* ---------- 🏰 망루 성 ---------- */
V.castle=function(){if((SK.NG&&SK.NG.on()))return SK.NG.castle();const a=A(),t=a.TODAY();let nx='',R0=null;try{const R=R0=window.MR&&MR.next?MR.next(Date.now()):null;const f=d=>+d.slice(5,7)+'월 '+ +d.slice(8,10)+'일';nx=R?f(R.day)+' ~ '+f(R.end):''}catch(e){}
  const sh=document.createElement('div');sh.className='sheet vcastle';
  sh.innerHTML=`<div class="in"><div class="vcbg"><b>🏰 망루 성</b><button class="chip" id="x">나가기</button></div>
   <p class="small"><b>꾸준 기사단의 본부</b>예요. 이따 대왕의 그늘 군단이 몰려오면, 망루의 큰 종이 울리고 기사들이 한 명씩 성벽에 올라 보스와 겨뤄요.</p>
   <div class="vcbox"><div>⚔️ <b>월말 레이드</b> · 매달 25일부터 말일까지 아무 때나</div><div>🔔 ${R0&&Date.now()>=R0.t0?'지금 열렸어요':'다음 종'}: <b>${E(nx||'곧 알려 줄게요')}</b></div><div>🛡️ 혼자 10분, 하루 2번 · 깨면 🥚 레어 펫 알 · 내가 이번 달 공부한 만큼 공격력</div></div>
   ${(()=>{const ev=typeof a.castleEvHTML==='function'?a.castleEvHTML():'';return ev?`<h4 style="margin:8px 0 4px">🎉 성에서 열린 이벤트</h4>${ev}`:''})()}
   <p class="tiny muted">25일에 종이 울리면 아래 버튼으로 들어가 [입장하기]를 눌러요.</p>
   <button class="btn" id="go">🏰 레이드 화면 보기</button></div>`;
  a.phone.appendChild(sh);if(a.hydrate)a.hydrate(sh);if(a.evBind)a.evBind(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.querySelector('#go').onclick=()=>{sh.remove();a.UI.tab='raid';a.render()}};
/* ---------- 📬 마을 우편함 (12/30): 마을 오른쪽 위. 안 읽은 친구 쪽지·마스터 편지가 있으면 딸랑거리며 빛나고, 누르면 바로 읽어요 ----------
 * 읽음 기준은 게시판 [편지·쪽지]와 같은 S.notes.seen(마지막으로 본 쪽지 시각). 서버에는 마을에 들어올 때·앱으로 돌아올 때만, 1분에 한 번까지 물어봐요 */
const MB={uid:null,list:[],at:0,rang:''};
const mailNew=()=>{const S=A().S,seen=S.notes&&S.notes.seen||'';return MB.uid===A().UID?MB.list.filter(x=>x.at>seen):[]};
const mailSeen=L=>{const a=A(),S=a.S,N=S.notes=S.notes||{},top=L.reduce((m,x)=>x.at>m?x.at:m,'');if(top>(N.seen||'')){N.seen=top;a.save()}};
function mailDraw(){const b=document.getElementById('vmail');if(!b)return;const a=A(),n=mailNew().length,m=a.mlUnread?a.mlUnread().length:0,all=n+m,L=mailNew();
  b.classList.toggle('on',all>0);b.setAttribute('aria-label',all?`우편함, 새 편지 ${all}통`:'우편함');
  b.innerHTML=`<i>${all?'📬':'📪'}</i>${all?`<em>${all>9?'9+':all}</em>`:''}<small>${n?'친구 쪽지!':m?'편지 왔어!':'우편함'}</small>`;
  const key=(n?L[0].at:'')+'|'+m;if(all&&MB.rang!==key){MB.rang=key;V.snd&&V.snd('bell')}}
function mailLoad(){const a=A();if(MB.uid!==a.UID){MB.uid=a.UID;MB.list=[];MB.at=0;MB.rang=''}
  if(V.DEMO&&!(a.online&&a.online())){if(!MB.at){MB.at=1;const T=h=>new Date(Date.now()-h*36e5).toISOString();MB.list=[{f:'하늘이',m:NOTES[0],s:'⭐',at:T(2)},{f:'콩이',m:NOTES[3],s:'🔥',at:T(26)}]}return}
  if(a.READONLY||!(a.api&&a.online&&a.online())||Date.now()-MB.at<6e4)return;const uid=a.UID;MB.at=Date.now();
  a.api('kidNotes').then(j=>{if(MB.uid!==uid||A().UID!==uid)return;MB.list=j.list||[];mailDraw()}).catch(()=>{})}
V.mail=function(){const b=document.getElementById('vmail');if(!b)return;mailLoad();mailDraw();b.onclick=()=>{V.snd&&V.snd('click');mailOpen()}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('vmail')){mailLoad();mailDraw()}});
function mailOpen(){const a=A(),L=mailNew(),m=a.mlUnread?a.mlUnread().length:0;
  if(!L.length)return m?a.mlOpen():V.post2('in');
  const d=document.createElement('div');d.className='modal vmailm';
  d.innerHTML=`<div class="card" role="dialog" aria-label="친구 쪽지"><h2>📬 친구 쪽지 ${L.length}통이 왔어요!</h2>
   <div class="vmls">${L.map((x,i)=>`<div class="vml" style="animation-delay:${Math.min(i,6)*.09}s"><span class="stk">${E(x.s)}</span><div><b>${E(x.f)}</b><p>${E(x.m)}</p><small>${noteDay(x.at)}</small></div><button type="button" class="chip" data-re="${i}">답장</button></div>`).join('')}</div>
   ${m?`<button class="btn ghost" type="button" data-ml>📜 별빛 마스터의 편지 ${m}통도 열기</button>`:''}<button class="btn" type="button" data-x>다 읽었어요!</button></div>`;
  a.phone.appendChild(d);mailSeen(L);mailDraw();V.snd&&V.snd('item');
  d.querySelector('[data-x]').onclick=()=>{V.snd&&V.snd('click');d.remove()};d.onclick=e=>{if(e.target===d)d.remove()};
  const ml=d.querySelector('[data-ml]');if(ml)ml.onclick=()=>{d.remove();a.mlOpen()};
  d.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>{V.snd&&V.snd('click');d.remove();V.post2('out',L[+b.dataset.re].f)})}
const noteDay=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('ko-KR',{month:'numeric',day:'numeric',weekday:'short'})};
/* ---------- 📮 깃털 우체국 ---------- */
/* 서버(k28) kidNotes로 받은 쪽지를 불러오고, kidNote로 보내요. 서버가 아직 옛 버전이면 받은 쪽지 없음 + 보내기 안내만 */
/* to = 답장할 친구 이름 (같은 이름이 둘이면 직접 고르게 비워 둬요) */
V.post2=function(tab,to){const NG_=!!(SK.NG&&SK.NG.on()),a=A(),S=a.S,t=a.TODAY();tab=tab||'in';const L=rivals();
  let srv=null,busy=false;const on=!!(a.api&&a.online&&a.online());
  const local=()=>(S.notes&&S.notes.out||[]).filter(x=>x.d===t).length;
  const PT=typeof a.partyHTML==='function'&&a.partyHTML()?()=>a.partyHTML():null;/* 와글와글 왕국 파티 친구 (12/14 [나]에서 옮김) */
  const sh=document.createElement('div');sh.className='sheet vpost';let pick=null,msg=null,stk=0;if(to){const f=L.map((x,i)=>i).filter(i=>L[i].n===to);if(f.length===1)pick=f[0]}
  const inbox=()=>srv&&srv.list?srv.list:(V.DEMO?[{f:'하늘이',m:NOTES[0],s:'⭐'},{f:'콩이',m:NOTES[3],s:'🔥'}]:[]);
  const leftN=()=>srv&&srv.left!=null?srv.left:Math.max(0,3-local());
  const draw=()=>{const IN=inbox();sh.innerHTML=`<div class="in"><div class="row between"><h2>${NG_?'🪧 햇살 게시판':'📮 깃털 우체국'}</h2><button class="chip" id="x">나가기</button></div>${NG_?'<div class="vbtabs"><button type="button" id="ngnews">📜 소식</button><button type="button" class="on">💌 편지·쪽지</button></div>':''}
   <div class="vhtabs">${[['in','📬 받은 편지'+(IN.length?' '+IN.length:'')],['out','✉️ 쪽지 보내기']].concat(PT?[['party','👫 파티 친구']]:[]).map(([k,n])=>`<button type="button" data-tab="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>
   ${tab==='party'?PT()+'<p class="tiny muted">와글와글 왕국은 파티 친구를 한 명 고를 수 있어요. 다시 누르면 풀려요.</p>':tab==='in'?`<button class="vpl master" id="ml">📜 <b>별빛 마스터의 편지</b><small>${a.mlAll&&a.mlAll().length?a.mlAll().length+'통':'아직 없어요'}</small></button>
     ${on&&!srv?'<p class="small muted">🕊️ 깃털 쪽지를 가져오는 중…</p>':''}
     ${IN.map(x=>`<div class="vpl"><span class="stk">${E(x.s)}</span><b>${E(x.f)}</b><span>${E(x.m)}</span>${x.at?`<small>${noteDay(x.at)}</small>`:''}</div>`).join('')||(on&&!srv?'':'<p class="small muted">친구 쪽지가 오면 여기 보여요. (최근 2주)</p>')}`
   :`<p class="small">친구를 고르고, 응원 문장과 스티커를 골라 보내요. 하루 3통 · 정해진 문장만 보낼 수 있어요(선생님도 볼 수 있어요).</p>
     <h4>1. 누구에게?</h4><div class="vpf">${L.map((x,i)=>`<button type="button" data-f="${i}" class="${pick===i?'on':''}">${SK.heroTag(x.c,2)}<b>${E(x.n)}</b></button>`).join('')||'<p class="small muted">아직 친구 목록이 없어요.</p>'}</div>
     <h4>2. 뭐라고?</h4><div class="vpm">${NOTES.map((n,i)=>`<button type="button" data-m="${i}" class="${msg===i?'on':''}">${E(n)}</button>`).join('')}</div>
     <h4>3. 스티커</h4><div class="vps">${STK.map((s,i)=>`<button type="button" data-s="${i}" class="${stk===i?'on':''}">${s}</button>`).join('')}</div>
     <button class="btn" id="send" ${pick==null||msg==null||busy?'disabled':''}>${busy?'날아가는 중…':`🕊️ 깃털 쪽지 보내기 (오늘 남은 ${leftN()}통)`}</button>`}</div>`;
    a.hydrate(sh);sh.querySelector('#x').onclick=()=>sh.remove();{const nn=sh.querySelector('#ngnews');if(nn)nn.onclick=()=>{sh.remove();V.news()}}
    sh.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(tab==='in'&&srv){mailSeen(srv.list);mailDraw()}draw()});
    sh.querySelectorAll('[data-party]').forEach(b=>b.onclick=()=>{a.setParty(b.dataset.party);draw()});
    const ml=sh.querySelector('#ml');if(ml)ml.onclick=()=>{if(a.mlAll().length){sh.remove();a.mlOpen(true)}else a.toast('아직 마스터 편지가 없어요')};
    sh.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{pick=+b.dataset.f;draw()});sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{msg=+b.dataset.m;draw()});sh.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{stk=+b.dataset.s;draw()});
    const sd=sh.querySelector('#send');if(sd)sd.onclick=async()=>{if(leftN()<=0){a.toast('오늘 쪽지는 3통까지예요. 내일 또 보내요!');return}const f=L[pick];
      const keep=()=>{S.notes=S.notes||{};(S.notes.out=S.notes.out||[]).push({to:f.n,m:NOTES[msg],s:STK[stk],d:t});a.save()};
      if(on&&f.id&&f.id!=='me'){busy=true;draw();try{const j=await a.api('kidNote',{to:f.id,m:msg,s:stk});keep();if(srv)srv.left=j.left;V.snd&&V.snd('magic');a.toast(`🕊️ ${f.n}에게 쪽지를 보냈어요!`);pick=null;msg=null}
        catch(e){a.toast(e.code==='bad_action'?'쪽지함을 여는 중이에요. 곧 보낼 수 있어요!':(e.message||'못 보냈어요'))}busy=false;draw();return}
      keep();V.snd&&V.snd('magic');a.toast(`🕊️ ${f.n}에게 쪽지를 보냈어요!`);pick=null;msg=null;draw()}};
  a.phone.appendChild(sh);draw();
  if(on)a.api('kidNotes').then(j=>{srv={list:j.list||[],left:j.left};if(tab==='in'){mailSeen(srv.list);mailDraw()}if(sh.isConnected)draw()}).catch(()=>{srv={list:[],left:null};if(sh.isConnected)draw()})};
/* ---------- 🌀 보스 문 (지도) ---------- */
V.gates=function(){const a=A(),t=a.TODAY();let wOpen=false,mOpen=false,wTxt='금요일에 열려요',mTxt='다음 달 1일에 열려요';
  try{if(window.MR&&MR.soloPeriod){const W=MR.soloPeriod('w',t);wOpen=t>=W.go&&t<=W.to;const M=MR.soloPeriod('m',t);mOpen=!!M.open;if(!mOpen&&t.slice(0,7)>=MR.C.solo.mFrom.slice(0,7))mTxt='월말 레이드가 끝나면 다음 달 1일에 열려요'}
   else{const d=new Date(t+'T12:00:00+09:00').getUTCDay();wOpen=d===5||d===6||d===0}}catch(e){}
  if(V.DEMO)wOpen=mOpen=true;return {w:{open:wOpen,txt:wTxt},m:{open:mOpen,txt:mTxt}}};

const css=`.varena .vastat,.vcbox{display:flex;gap:6px;margin:6px 0}.vastat span{flex:1;text-align:center;background:#FFF7E0;border:2px solid #E7D2A4;border-radius:12px;padding:6px 2px;font-size:12px}
.vame{display:flex;align-items:center;gap:10px;background:#EEF7FF;border:2px solid #B7D7F2;border-radius:14px;padding:8px 12px}.vame small{color:#55708a;font-size:11.5px}
.varl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.varv{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #E7D2A4;border-radius:14px;background:#fff;padding:8px 4px;font:inherit;cursor:pointer}.varv b{font-size:12.5px}.varv small{font-size:11px;color:#7A5A44}
.vafight{max-width:360px;text-align:center}.vaarena{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:6px;height:190px;margin:6px 0;border-radius:14px;border:3px solid #3A2418;background:linear-gradient(#FBE2B0 0 55%,#D9A066 55%);padding:8px 10px;overflow:hidden}
.vaside{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:40%}.vahp{width:100%;height:10px;border:2px solid #3A2418;border-radius:6px;background:#EFE4D2;overflow:hidden}.vahp i{display:block;height:100%;width:100%;background:linear-gradient(#7BE07E,#3FA845);transition:width .25s}
.vaside.R .vahp i{background:linear-gradient(#FF8A80,#E2453C)}.vapet{display:inline-block}.vapet.flip{transform:scaleX(-1)}.vavs{font-weight:900;font-size:20px;color:#B0412E;align-self:center}
.vapet.lunge{animation:vaL .3s}.vapet.lungeR{animation:vaR .3s}@keyframes vaL{50%{transform:translateX(40px)}}@keyframes vaR{50%{transform:scaleX(-1) translateX(40px)}}
.vapet.hurt{animation:vaH .3s}@keyframes vaH{30%{filter:brightness(2.2)}}.vadm{position:absolute;top:48px;font-style:normal;font-weight:900;color:#fff;-webkit-text-stroke:1px #3A2418;font-size:18px;animation:vaD .9s forwards}.vadm.cr{color:#FFD84A;font-size:22px}@keyframes vaD{to{transform:translateY(-30px);opacity:0}}
.vcbg{height:120px;margin:0 -14px 8px;border-bottom:4px solid #3A2418;background:linear-gradient(#5B6FB8,#9CB3E8);display:flex;justify-content:space-between;align-items:flex-start;padding:10px 12px;color:#fff;font-size:18px}
.vcbox{flex-direction:column;background:#F2F0FF;border:2px solid #C9C0F2;border-radius:14px;padding:10px;font-size:13px}
.vpl{display:flex;align-items:center;gap:8px;width:100%;border:2px solid #E7D2A4;border-radius:12px;background:#fff;padding:10px;margin-bottom:6px;font:inherit;text-align:left}.vpl.master{background:#FFF7E0;cursor:pointer}.vpl small{margin-left:auto;color:#7A5A44}.vpl .stk{font-size:22px}.vpl span:last-child{color:#4A3A30;font-size:13px}
.vpf,.vpm,.vps{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.vpf button,.vpm button,.vps button{border:2px solid #E7D2A4;border-radius:12px;background:#fff;font:inherit;cursor:pointer;padding:6px 8px}.vpf button{display:flex;flex-direction:column;align-items:center;font-size:11.5px}.vpm button{font-size:13px}.vps button{font-size:20px}
.vpf button.on,.vpm button.on,.vps button.on{border-color:#F7A531;background:#FFF2C6;box-shadow:0 0 0 2px #FFD84A inset}.vpost h4{margin:6px 0 4px}`;
const css2=`.vaty{display:inline-block;font-style:normal;font-weight:800;font-size:10.5px;border-radius:99px;padding:0 6px;margin-right:3px}
.varl2{display:flex;flex-direction:column;gap:6px}.varv2{display:flex;align-items:center;gap:8px;border:2px solid #E7D2A4;border-radius:14px;background:#fff;padding:6px 10px;font:inherit;cursor:pointer;text-align:left}
.vanm{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}.vanm b{font-size:12.5px}.vanm small{font-size:11px;color:#6b5a48}.vapw{text-align:right;font-weight:900;font-size:13px;white-space:nowrap}.vapw small{display:block;font-weight:700;font-size:10.5px}
.vapw em,.vavs small{font-style:normal}.vapw em.up{color:#DC2626}.vapw em.dn{color:#2563EB}
.vawin{background:#F3EEFF;border:2px solid #CDBEF5;border-radius:12px;padding:6px 10px;font-size:12px}.vabar{height:8px;background:#E5E1F5;border-radius:6px;overflow:hidden;margin-top:4px}.vabar i{display:block;height:100%;background:#8B5CF6}
.vaboard{background:#fff;border:2px solid #E7D2A4;border-radius:12px;padding:6px 10px;font-size:13px}.vaboard div{display:flex;justify-content:space-between;padding:2px 0}.vaboard div.me{color:#B0412E;font-weight:900}
.varule{margin-top:8px;font-size:12px}.varule summary{cursor:pointer;font-weight:800}
.vashout{position:absolute;top:16px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-weight:900;font-size:12px;color:#3A2418;background:#fff;border:2px solid #3A2418;border-radius:12px;padding:2px 8px;z-index:3;animation:vaS 1s forwards}.vashout:after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-5px;border:5px solid transparent;border-top-color:#3A2418}
.vashout.big{font-size:14px;background:#FFE27A;color:#B4232A}@keyframes vaS{0%{transform:translateX(-50%) scale(.4);opacity:0}15%{transform:translateX(-50%) scale(1.15);opacity:1}25%{transform:translateX(-50%) scale(1)}85%{opacity:1}to{opacity:0;transform:translateX(-50%) translateY(-8px)}}
.vawink{position:absolute;top:62px;left:50%;transform:translateX(-50%);font-style:normal;font-weight:900;font-size:20px;letter-spacing:1px;color:#3A2418;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 6px #fff;z-index:2;animation:vaW .52s forwards}@keyframes vaW{0%{transform:translateX(-50%) scaleY(.2)}30%{transform:translateX(-50%) scaleY(1)}80%{opacity:1}to{opacity:0}}
.vaarena>.vadm.wk{left:0;right:0;top:36px;text-align:center;z-index:4}.vadm.wk{font-size:24px;color:#FF5A4A;-webkit-text-stroke:1.5px #3A2418;white-space:nowrap}.vaarena.vaflash{animation:vaF .45s}@keyframes vaF{0%{background:#FFF3B0;transform:translate(4px,0)}25%{transform:translate(-4px,2px)}50%{background:#FFD0C0;transform:translate(3px,-2px)}to{transform:none}}
.vapet.kb{animation:vaH .3s,vaKB .35s}.vapet.kbR{animation:vaH .3s,vaKBR .35s}@keyframes vaKB{40%{transform:translateX(14px) rotate(8deg)}}@keyframes vaKBR{40%{transform:translateX(-14px) rotate(-8deg)}}
.vaspark{position:absolute;top:70px;left:50%;transform:translateX(-50%);font-style:normal;font-size:28px;color:#FFE27A;-webkit-text-stroke:1px #B4232A;z-index:3;animation:vaSp .45s forwards}.vaspark.big{font-size:44px}@keyframes vaSp{0%{transform:translateX(-50%) scale(.3) rotate(0)}40%{transform:translateX(-50%) scale(1.2) rotate(20deg)}to{opacity:0;transform:translateX(-50%) scale(1.4) rotate(40deg)}}
.vaarena.vashake{animation:vaSh .35s}@keyframes vaSh{20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(3px,-1px)}}
.vapet.vako{animation:vaKO .9s forwards}@keyframes vaKO{30%{transform:translateY(-18px) rotate(-30deg)}to{transform:translateY(16px) rotate(-90deg);opacity:.55;filter:grayscale(1)}}
.vapet.vajump{animation:vaJ .5s 3}@keyframes vaJ{50%{transform:translateY(-16px)}}
.vakotx{position:absolute;left:0;right:0;top:56px;text-align:center;font-style:normal;font-weight:900;font-size:40px;color:#FF5A4A;-webkit-text-stroke:2px #3A2418;z-index:5;animation:vaKOt 1.2s forwards}@keyframes vaKOt{0%{transform:scale(2.5);opacity:0}25%{transform:scale(1);opacity:1}80%{opacity:1}to{opacity:0}}
.vapodium{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin:6px 0 8px;padding:8px 6px 0;border-radius:14px;background:linear-gradient(#FFF5D6,#FBE2B0)}
.vapod{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0}.vapod b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vapod small{font-size:11px;color:#6b5a48}
.vapod.me b{color:#B0412E}.vapodst{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;border:2px solid #3A2418;border-bottom:0;border-radius:8px 8px 0 0;font-size:20px;padding-top:2px}.vapodst i{font-style:normal;font-weight:900;font-size:18px;color:#3A2418}
.vapod.p1 .vapodst{height:72px;background:#FFD84A}.vapod.p2 .vapodst{height:58px;background:#D9DEE8}.vapod.p3 .vapodst{height:48px;background:#E9B48A}.vapod.empty{visibility:hidden}
.vapod.p1 .vapodpet{animation:vaJ 1.4s infinite}.vaaward .vapodium{margin:10px 0}
.vahpn{font-size:11px;font-weight:900;color:#3A2418}.vast{font-size:10px;line-height:1.3;color:#5b4a3a}.vadm.miss{color:#BFE3FF;font-size:15px}
.vavs small{display:block;font-size:10px;color:#7A2E20;white-space:nowrap}
.vapet .gpet{display:block}`;
const css3=`.vmail{position:absolute;right:8px;top:calc(66px + env(safe-area-inset-top,0px));min-width:62px;border:2px solid #3A2418;border-radius:14px;background:rgba(255,247,224,.86);box-shadow:0 3px 0 rgba(58,36,24,.5);padding:4px 7px 5px;font:inherit;color:#3A2418;cursor:pointer;display:flex;flex-direction:column;align-items:center}
.vmail i{font-style:normal;font-size:27px;line-height:1.15;transform-origin:50% 90%}.vmail small{font-size:12px;font-weight:800;line-height:1.2;white-space:nowrap}
.vmail em{position:absolute;right:-5px;top:-8px;min-width:21px;height:21px;line-height:17px;border:2px solid #fff;border-radius:99px;background:#E2453C;color:#fff;font-style:normal;font-size:12px;font-weight:900;text-align:center;padding:0 3px;box-sizing:border-box}
.vmail.on{background:linear-gradient(#FFF6C9,#FFD84A);animation:vmGlow 1.5s ease-in-out infinite}.vmail.on i{animation:vmRing 2.2s ease-in-out infinite}
@keyframes vmGlow{0%,100%{box-shadow:0 3px 0 #3A2418,0 0 6px 2px rgba(255,226,122,.7)}50%{box-shadow:0 3px 0 #3A2418,0 0 20px 9px rgba(255,236,150,.95)}}
@keyframes vmRing{0%,45%,100%{transform:rotate(0)}6%,18%,30%{transform:rotate(-16deg)}12%,24%,36%{transform:rotate(16deg)}}
.vmailm .card{max-width:420px;display:flex;flex-direction:column;gap:10px}.vmailm h2{text-align:center;font-size:19px}.vmls{display:flex;flex-direction:column;gap:8px;max-height:50vh;overflow:auto}
.vml{display:flex;align-items:center;gap:10px;background:#FFFDF4;border:2px solid #E7D2A4;border-radius:14px;padding:10px 12px;animation:vmIn .35s backwards}.vml .stk{font-size:30px}.vml div{flex:1;min-width:0}.vml p{margin:2px 0;font-size:15px;color:#3A2418}.vml small{color:#7A5A44;font-size:12px}.vml .chip{flex:none}
@keyframes vmIn{from{transform:translateY(14px) scale(.94);opacity:0}}@media (prefers-reduced-motion:reduce){.vmail.on i,.vml{animation:none}}`;
const st=document.createElement('style');st.textContent=css+css2+css3;document.head.appendChild(st);
})();
