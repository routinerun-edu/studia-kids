/* ===== 햇살 마을 건물 역할 (2026-12-13 시안, ?bld=1) =====
 * 🐾 꼬마 기사 훈련장: 내가 키운 파트너 펫 vs 반 친구 펫, 자동 대결 (하루 5판, 이기면 🍪2·져도 🍪1, 훈련 점수)
 * 🏰 망루 성: 꾸준 기사단 본부. 매달 마지막 토요일 밤 반 전체가 모이는 월말 레이드 장소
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
function eggName(p){const e=SK.EGGS[p.id];if(!e)return '펫';return p.st>=4?'전설의 '+e.n[2]:e.n[Math.max(0,Math.min(3,p.st||1)-1)]}
/* 반 친구 펫 목록 (시안: 친구가 없으면 예시 친구) */
function rivals(){const a=A();let L=[];try{L=(a.roster?a.roster():[]).filter(p=>p.id!==a.UID&&p.id!=='me'&&p.d&&p.d.char).map(p=>({id:p.id,n:p.d.char.name,c:p.d.char,pet:p.d.v1&&p.d.v1.pet})).filter(x=>x.pet)}catch(e){}
  if(!L.length&&V.DEMO){const ids=Object.keys(SK.EGGS);const ns=['하늘이','콩이','루루','도토리','별찌'];L=ns.map((n,i)=>({n,c:{name:n,animal:['cat','dog','bear','fox','rabbit'][i]||'cat',color:['#F59E0B','#22C55E','#3B82F6','#EC4899','#8B5CF6'][i],job:'기사'},pet:{id:ids[(i*3+1)%ids.length],st:1+i%3,lv:2+i*2}}))}return L}
function myPet(){const a=A(),P=a.partner&&a.partner();if(!P)return null;const s=a.mySum?a.mySum():null;return {id:P.id,st:P.stage,lv:(s&&s.pet&&s.pet.lv)||1}}
function stat(p){return {hp:40+p.lv*6+(p.st||1)*8,atk:5+p.lv*1.4+(p.st||1)*2}}
function ast(){const a=A(),S=a.S,t=a.TODAY();const r=S.arena=S.arena||{pt:0,w:0,l:0,ck:0,day:{}};r.day=r.day||{};if(!r.day[t])r.day={[t]:0};return r}
/* ---------- 🐾 꼬마 기사 훈련장 ---------- */
V.arena=function(){const a=A(),me=myPet(),r=ast(),t=a.TODAY(),left=ARENA.day-(r.day[t]||0),L=rivals();
  const sh=document.createElement('div');sh.className='sheet varena';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>🐾 꼬마 기사 훈련장</h2><button class="chip" id="x">나가기</button></div>
   <p class="small">내가 키운 파트너 펫이 반 친구 펫과 <b>자동으로</b> 겨뤄요. 하루 ${ARENA.day}판 · 이기면 🍪 +${ARENA.win}, 져도 🍪 +${ARENA.lose}. 랭킹 점수와는 상관없어요.</p>
   <div class="vastat"><span>🏆 훈련 점수 <b>${r.pt}</b></span><span>✅ ${r.w}승 ${r.l}패</span><span>🎟️ 오늘 남은 판 <b>${left}</b></span></div>
   ${me?`<div class="vame"><span data-spr="pet_${me.id}" data-sc="4"></span><b>${E(eggName(me))}</b><small>Lv${me.lv} · 체력 ${stat(me).hp} · 힘 ${Math.round(stat(me).atk)}</small></div>`:'<p class="small muted">파트너 펫이 있어야 나갈 수 있어요. 펫 둥지에서 알을 키워 봐요!</p>'}
   <h4 style="margin:10px 0 4px">누구랑 겨룰까?</h4>
   <div class="varl">${L.map((x,i)=>`<button type="button" class="varv" data-i="${i}"><span data-spr="pet_${x.pet.id}" data-sc="3"></span><b>${E(x.n)}의 ${E(eggName(x.pet))}</b><small>Lv${x.pet.lv||1}</small></button>`).join('')||'<p class="small muted">아직 펫을 키운 친구가 없어요.</p>'}</div></div>`;
  a.phone.appendChild(sh);a.hydrate(sh);sh.querySelector('#x').onclick=()=>sh.remove();
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!me){a.toast('파트너 펫이 필요해요');return}if(left<=0&&!V.DEMO){a.toast('오늘 훈련은 끝! 내일 또 와요');return}sh.remove();fight(me,L[+b.dataset.i])})};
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
V.castle=function(){const a=A(),t=a.TODAY();let nx='';try{const R=window.MR&&MR.next?MR.next(Date.now()):null;nx=R&&R.at?new Date(R.at).toLocaleString('ko-KR',{month:'long',day:'numeric',weekday:'short',hour:'numeric',minute:'2-digit'}):''}catch(e){}
  const sh=document.createElement('div');sh.className='sheet vcastle';
  sh.innerHTML=`<div class="in"><div class="vcbg"><b>🏰 망루 성</b><button class="chip" id="x">나가기</button></div>
   <p class="small"><b>꾸준 기사단의 본부</b>예요. 이따 대왕의 그늘 군단이 몰려오면, 망루의 큰 종이 울리고 반 친구 모두가 성벽에 모여요.</p>
   <div class="vcbox"><div>⚔️ <b>월말 레이드</b> · 매달 마지막 토요일 밤 (1월부터 9시 30분)</div><div>🔔 다음 종: <b>${E(nx||'곧 알려 줄게요')}</b></div><div>🛡️ 반 친구 모두 함께 · 내가 이번 달 공부한 만큼 공격력</div></div>
   <p class="tiny muted">레이드 날이 아니면 성 안에서 지난 레이드 기록과 우리 반 기사단 명예의 전당(레이드 MVP)을 볼 수 있어요.</p>
   <button class="btn" id="go">🏰 레이드 화면 보기</button></div>`;
  a.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.querySelector('#go').onclick=()=>{sh.remove();a.UI.tab='raid';a.render()}};
/* ---------- 📮 깃털 우체국 ---------- */
/* 서버(k28) kidNotes로 받은 쪽지를 불러오고, kidNote로 보내요. 서버가 아직 옛 버전이면 받은 쪽지 없음 + 보내기 안내만 */
V.post2=function(tab){const a=A(),S=a.S,t=a.TODAY();tab=tab||'in';const L=rivals();
  let srv=null,busy=false;const on=!!(a.api&&a.online&&a.online());
  const local=()=>(S.notes&&S.notes.out||[]).filter(x=>x.d===t).length;
  const sh=document.createElement('div');sh.className='sheet vpost';let pick=null,msg=null,stk=0;
  const inbox=()=>srv&&srv.list?srv.list:(V.DEMO?[{f:'하늘이',m:NOTES[0],s:'⭐'},{f:'콩이',m:NOTES[3],s:'🔥'}]:[]);
  const leftN=()=>srv&&srv.left!=null?srv.left:Math.max(0,3-local());
  const when=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('ko-KR',{month:'numeric',day:'numeric',weekday:'short'})};
  const draw=()=>{const IN=inbox();sh.innerHTML=`<div class="in"><div class="row between"><h2>📮 깃털 우체국</h2><button class="chip" id="x">나가기</button></div>
   <div class="vhtabs">${[['in','📬 받은 편지'+(IN.length?' '+IN.length:'')],['out','✉️ 쪽지 보내기']].map(([k,n])=>`<button type="button" data-tab="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>
   ${tab==='in'?`<button class="vpl master" id="ml">📜 <b>별빛 마스터의 편지</b><small>${a.mlAll&&a.mlAll().length?a.mlAll().length+'통':'아직 없어요'}</small></button>
     ${on&&!srv?'<p class="small muted">🕊️ 깃털 쪽지를 가져오는 중…</p>':''}
     ${IN.map(x=>`<div class="vpl"><span class="stk">${E(x.s)}</span><b>${E(x.f)}</b><span>${E(x.m)}</span>${x.at?`<small>${when(x.at)}</small>`:''}</div>`).join('')||(on&&!srv?'':'<p class="small muted">친구 쪽지가 오면 여기 보여요. (최근 2주)</p>')}`
   :`<p class="small">친구를 고르고, 응원 문장과 스티커를 골라 보내요. 하루 3통 · 정해진 문장만 보낼 수 있어요(선생님도 볼 수 있어요).</p>
     <h4>1. 누구에게?</h4><div class="vpf">${L.map((x,i)=>`<button type="button" data-f="${i}" class="${pick===i?'on':''}">${SK.heroTag(x.c,2)}<b>${E(x.n)}</b></button>`).join('')||'<p class="small muted">아직 친구 목록이 없어요.</p>'}</div>
     <h4>2. 뭐라고?</h4><div class="vpm">${NOTES.map((n,i)=>`<button type="button" data-m="${i}" class="${msg===i?'on':''}">${E(n)}</button>`).join('')}</div>
     <h4>3. 스티커</h4><div class="vps">${STK.map((s,i)=>`<button type="button" data-s="${i}" class="${stk===i?'on':''}">${s}</button>`).join('')}</div>
     <button class="btn" id="send" ${pick==null||msg==null||busy?'disabled':''}>${busy?'날아가는 중…':`🕊️ 깃털 쪽지 보내기 (오늘 남은 ${leftN()}통)`}</button>`}</div>`;
    a.hydrate(sh);sh.querySelector('#x').onclick=()=>sh.remove();
    sh.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
    const ml=sh.querySelector('#ml');if(ml)ml.onclick=()=>{if(a.mlAll().length){sh.remove();a.mlOpen(true)}else a.toast('아직 마스터 편지가 없어요')};
    sh.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{pick=+b.dataset.f;draw()});sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{msg=+b.dataset.m;draw()});sh.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{stk=+b.dataset.s;draw()});
    const sd=sh.querySelector('#send');if(sd)sd.onclick=async()=>{if(leftN()<=0){a.toast('오늘 쪽지는 3통까지예요. 내일 또 보내요!');return}const f=L[pick];
      const keep=()=>{S.notes=S.notes||{};(S.notes.out=S.notes.out||[]).push({to:f.n,m:NOTES[msg],s:STK[stk],d:t});a.save()};
      if(on&&f.id&&f.id!=='me'){busy=true;draw();try{const j=await a.api('kidNote',{to:f.id,m:msg,s:stk});keep();if(srv)srv.left=j.left;V.snd&&V.snd('magic');a.toast(`🕊️ ${f.n}에게 쪽지를 보냈어요!`);pick=null;msg=null}
        catch(e){a.toast(e.code==='bad_action'?'우체국 문을 여는 중이에요. 곧 보낼 수 있어요!':(e.message||'못 보냈어요'))}busy=false;draw();return}
      keep();V.snd&&V.snd('magic');a.toast(`🕊️ ${f.n}에게 쪽지를 보냈어요!`);pick=null;msg=null;draw()}};
  a.phone.appendChild(sh);draw();
  if(on)a.api('kidNotes').then(j=>{srv={list:j.list||[],left:j.left};const seen=(S.notes=S.notes||{}).seen||'';if(srv.list[0]&&srv.list[0].at>seen){S.notes.seen=srv.list[0].at;a.save()}if(sh.isConnected)draw()}).catch(()=>{srv={list:[],left:null};if(sh.isConnected)draw()})};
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
.vapet.hurt{animation:vaH .3s}@keyframes vaH{30%{filter:brightness(2.2)}}.vadm{position:absolute;top:30px;font-style:normal;font-weight:900;color:#fff;-webkit-text-stroke:1px #3A2418;font-size:18px;animation:vaD .9s forwards}.vadm.cr{color:#FFD84A;font-size:22px}@keyframes vaD{to{transform:translateY(-30px);opacity:0}}
.vcbg{height:120px;margin:0 -14px 8px;border-bottom:4px solid #3A2418;background:linear-gradient(#5B6FB8,#9CB3E8);display:flex;justify-content:space-between;align-items:flex-start;padding:10px 12px;color:#fff;font-size:18px}
.vcbox{flex-direction:column;background:#F2F0FF;border:2px solid #C9C0F2;border-radius:14px;padding:10px;font-size:13px}
.vpl{display:flex;align-items:center;gap:8px;width:100%;border:2px solid #E7D2A4;border-radius:12px;background:#fff;padding:10px;margin-bottom:6px;font:inherit;text-align:left}.vpl.master{background:#FFF7E0;cursor:pointer}.vpl small{margin-left:auto;color:#7A5A44}.vpl .stk{font-size:22px}.vpl span:last-child{color:#4A3A30;font-size:13px}
.vpf,.vpm,.vps{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.vpf button,.vpm button,.vps button{border:2px solid #E7D2A4;border-radius:12px;background:#fff;font:inherit;cursor:pointer;padding:6px 8px}.vpf button{display:flex;flex-direction:column;align-items:center;font-size:11.5px}.vpm button{font-size:13px}.vps button{font-size:20px}
.vpf button.on,.vpm button.on,.vps button.on{border-color:#F7A531;background:#FFF2C6;box-shadow:0 0 0 2px #FFD84A inset}.vpost h4{margin:6px 0 4px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
