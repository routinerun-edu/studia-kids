/* ===== ⚙️ 장영실의 실험 공방 (과학실 장영실 선생님 바로 왼쪽 실험 책상) =====
   실험 한 판: ① 예상하기 → ② 조건 바꾸기 → ③ 결과 보기 → ④ 정리하기 (5분 안쪽).
   보상: 실험 노트 도장(처음 끝낼 때 경험치 15, 다시 하면 5·하루 3번), 도장 8개 = 칭호 '꼬마 장영실' + 💎2.
   특별 실험 '자격루 물시계'는 도장 4개부터. 기록: lib3d-lab {done:{k:날짜}, rd:{d,n}, title}
   2022 개정 초등 과학 기준(검정교과서라 단원명·학년은 학교마다 조금 달라요 → 화면엔 '주로 ○학년').
   index.html 큰 블록 끝에서 W4LAB({lab,SCP,add,B,label,hitBox,walkTo,me,SFX,xpAdd,qGem,questEv,jnEv}) 로 불러요. */
window.W4LAB=function(ctx){
const {lab,SCP,add,B,label,hitBox,walkTo,me,SFX,xpAdd,qGem,questEv,jnEv}=ctx; if(/dbg=1/.test(location.search)) window.__labCtx=ctx;
const LABK='lib3d-lab';
const labLoad=()=>{ let s; try{ s=JSON.parse(localStorage.getItem(LABK)||'{}'); }catch(e){ s={}; } return Object.assign({done:{},rd:{d:'',n:0},title:0},s); };
const labSave=s=>{ try{ localStorage.setItem(LABK,JSON.stringify(s)); }catch(e){} };
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

/* 실험 목록: 8개 + 특별 실험(도장 4개부터 열림) */
const EXP=[
 {k:'magnet',g:3,ic:'🧲',n:'자석에 붙는 물건'},
 {k:'shadow',g:3,ic:'🔦',n:'그림자 크기 바꾸기'},
 {k:'water', g:4,ic:'💧',n:'물의 상태 변화'},
 {k:'mix',   g:4,ic:'🧂',n:'섞인 것 나누기'},
 {k:'dissolve',g:5,ic:'🍬',n:'물 온도와 녹는 양'},
 {k:'heat',  g:5,ic:'🌡️',n:'따뜻한 물과 차가운 물'},
 {k:'circuit',g:6,ic:'💡',n:'전구 밝기와 전지'},
 {k:'moon',  g:6,ic:'🌙',n:'날짜에 따른 달 모양'},
 {k:'clock', g:0,ic:'⭐',n:'장영실의 자격루 물시계',special:1}];
const NORM=EXP.filter(e=>!e.special);

/* ---------- 3D: 나무 실험 책상 ---------- */
const DX=-3.2, DZ=-3.3, desk=new THREE.Group(); desk.position.set(DX,0,DZ); lab.add(desk);
const LM=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c,flatShading:true},o));
add(B(2.9,.86,1.3),LM('#8A5A38'),desk,0,.43,0); add(B(3.05,.1,1.42),LM('#6B4128'),desk,0,.91,0);
for(const sx of[-1.3,1.3]) add(B(.14,.1,1.3),LM('#5A3620'),desk,sx,.08,0);
/* 오른쪽: 삼발이 + 알코올램프 + 비커(물) */
const gl=new THREE.MeshLambertMaterial({color:'#CFEFFF',transparent:true,opacity:.38});
for(let i=0;i<3;i++){ const a=i*Math.PI*2/3, l=add(new THREE.CylinderGeometry(.025,.025,.62,6),LM('#4A4F5A'),desk,.85+Math.cos(a)*.22,1.25,Math.sin(a)*.22); l.rotation.z=Math.cos(a)*.18; l.rotation.x=-Math.sin(a)*.18; }
add(new THREE.CylinderGeometry(.3,.3,.04,12),LM('#4A4F5A'),desk,.85,1.56,0);
add(new THREE.CylinderGeometry(.13,.16,.22,10),gl,desk,.85,1.07,0); add(new THREE.CylinderGeometry(.03,.03,.08,6),LM('#EDE6D6'),desk,.85,1.22,0);
const flame=add(new THREE.ConeGeometry(.07,.2,8),new THREE.MeshBasicMaterial({color:'#FFB347'}),desk,.85,1.35,0);
add(new THREE.CylinderGeometry(.2,.2,.42,14,1,true),gl,desk,.85,1.79,0);
const bw=add(new THREE.CylinderGeometry(.19,.19,.22,14),LM('#7FC8F0',{transparent:true,opacity:.8}),desk,.85,1.69,0);
const steamG=new THREE.Group(); steamG.position.set(.85,2.05,0); desk.add(steamG);
const puffs=[0,1,2].map(i=>{ const p=add(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:'#FFFFFF',transparent:true,opacity:.5}),steamG,0,i*.2,0); p.castShadow=false; return p; });
/* 왼쪽: 층층 물항아리(자격루 모형) */
const jars=[[-1.05,.52,.34,.26],[-.6,.36,.26,.22],[-.2,.2,.2,.18]];
jars.forEach(([x,h,r,y0],i)=>{ add(B(.42,h,.42),LM('#B98A52'),desk,x,.96+h/2,-.25); add(new THREE.CylinderGeometry(r*.55,r*.48,.28,10),LM(i?'#3F7A6A':'#2F5A4E'),desk,x,.96+h+.14,-.25); add(new THREE.CylinderGeometry(r*.5,r*.5,.02,10),LM('#7FC8F0'),desk,x,.96+h+.28,-.25); });
add(B(.5,.05,.36),LM('#F6EAD0'),desk,-.4,.98,.33); add(new THREE.CylinderGeometry(.06,.06,.02,12),LM('#C0392B'),desk,-.28,1.01,.36); /* 실험 노트 + 도장 */
const lbl=label('⚙️ 장영실의 실험 공방',{bg:'#2F5A4E',fg:'#FFE7A8',size:36}); lbl.position.set(DX,2.45,DZ+.3); lab.add(lbl);
/* 실험 책상까지 가는 길: 앞쪽 퀴즈 실험대(x 2.9~5.9, z .55~2.05·3.65~5.15)에 걸리지 않게 통로(가운데 x=0, 줄 사이 z=-.4·2.85·6.2)로 돌아가요 */
const labRoute=()=>{ const p=me.position, T=[DX+.4,DZ+1.6]; if(p.z<-.2) return [T];
  const ax=Math.abs(p.x); if(ax<2.4) return [[Math.max(-1.2,Math.min(1.2,p.x)),-.4],T];
  let ln=-.4; if(ax<=6.2) ln=p.z<1.3?-.4:p.z<4.4?2.85:6.2;
  return ln===-.4?[[p.x,ln],T]:[[p.x,ln],[0,ln],[0,-.4],T]; };
const hb=hitBox(lab,3.2,2.9,1.7,DX,1.35,DZ,()=>walkTo(labRoute(),()=>{ me.rotation.y=Math.PI; labOpen(); }),SCP); hb.userData.lbl='⚙️ 실험 공방 들어가기';
(function anim(){ const t=performance.now()/1000; flame.scale.set(1+Math.sin(t*17)*.08,1+Math.sin(t*11)*.18,1+Math.cos(t*13)*.08);
  puffs.forEach((p,i)=>{ const u=(t*.5+i/3)%1; p.position.y=u*.7; p.material.opacity=.45*(1-u); p.scale.setScalar(.6+u); }); bw.position.y=1.69+Math.sin(t*3)*.005; requestAnimationFrame(anim); })();

/* ---------- 창 ---------- */
const css=document.createElement('style'); css.textContent=`
#labM .card{width:min(720px,100%);gap:12px;padding:20px 22px}
#labM h2{margin:0}
.lbSteps{display:flex;gap:6px;flex-wrap:wrap}.lbSteps span{flex:1;min-width:96px;text-align:center;padding:6px 4px;border-radius:999px;background:#EDE3CF;color:#8A7A60;font:700 14px "Gowun Dodum",sans-serif}
.lbSteps span.on{background:#2F5A4E;color:#FFE7A8}.lbSteps span.ok{background:#CFE8D8;color:#2F5A4E}
.lbGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.lbCard{position:relative;background:#FFFBF2;border:2px solid #D9CBB0;border-radius:16px;padding:12px 8px 10px;text-align:center;color:var(--ink);font:700 15px "Gowun Dodum",sans-serif;cursor:pointer;min-height:104px}
.lbCard b{display:block;font-size:30px;line-height:1.2}.lbCard i{display:block;font-style:normal;font-size:12px;color:#8A7A60;margin-top:4px}
.lbCard.lock{opacity:.55;cursor:default}.lbCard.go2{border-color:#2F5A4E;box-shadow:0 0 0 3px #CFE8D8}
.lbCard .stp{position:absolute;right:6px;top:6px;width:30px;height:30px;border-radius:50%;border:2px solid #C0392B;color:#C0392B;font-size:13px;line-height:26px;transform:rotate(-14deg)}
.lbCv{width:100%;aspect-ratio:16/9;border-radius:14px;background:#1f2b27;display:block}
.lbRow{display:flex;gap:8px;flex-wrap:wrap}.lbRow button{flex:1;min-width:100px;min-height:48px;font:700 16px "Gowun Dodum",sans-serif;border-radius:12px;border:2px solid #D9CBB0;background:#FFFBF2;color:var(--ink)}
.lbRow button.on{background:#2F5A4E;color:#FFE7A8;border-color:#2F5A4E}
.lbFind{display:flex;gap:6px;flex-wrap:wrap;font:700 13px "Gowun Dodum",sans-serif}.lbFind span{padding:5px 10px;border-radius:999px;background:#EDE3CF;color:#8A7A60}.lbFind span.ok{background:#2F5A4E;color:#FFE7A8}
.lbQ{font:700 18px "Gowun Dodum",sans-serif;line-height:1.6}
.lbOpt{display:block;width:100%;text-align:left;min-height:52px;margin:6px 0;padding:8px 14px;border-radius:14px;border:2px solid #D9CBB0;background:#FFFBF2;color:var(--ink);font:700 16px "Gowun Dodum",sans-serif}
.lbOpt.sel{border-color:#2F5A4E;background:#E3F2E8}
.lbTbl{width:100%;border-collapse:collapse;font:15px "Gowun Dodum",sans-serif}.lbTbl th,.lbTbl td{border-bottom:1px solid #E2D6C2;padding:7px 6px;text-align:left;vertical-align:top}.lbTbl th{color:#8A7A60;font-size:13px}
.lbSay{display:flex;gap:10px;align-items:flex-start;background:#E9F3EC;border-radius:14px;padding:10px 12px;font:15px/1.6 "Gowun Dodum",sans-serif}.lbSay>b{font-size:26px;line-height:1;flex:none}
.lbBlank{display:inline-block;min-width:76px;padding:2px 10px;margin:0 2px;border-bottom:3px solid #2F5A4E;text-align:center;color:#2F5A4E}
.lbStamp{margin:6px auto 0;width:150px;height:150px;border-radius:50%;border:6px double #C0392B;color:#C0392B;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px "Gowun Batang",serif;transform:rotate(-12deg);animation:lbSt .5s cubic-bezier(.2,1.6,.4,1)}
.lbStamp b{font-size:44px;line-height:1.1}.lbStamp.gold{border-color:#C9A45C;color:#A87A1C;background:radial-gradient(#FFF4CC,transparent 70%)}.lbCard .stp.gold{border-color:#C9A45C;color:#A87A1C}
@keyframes lbSt{from{transform:scale(2.4) rotate(-30deg);opacity:0}to{transform:scale(1) rotate(-12deg);opacity:1}}
.lbNav{display:flex;gap:10px}.lbNav .go:disabled{opacity:.4}
@media(max-width:560px){.lbGrid{grid-template-columns:repeat(2,minmax(0,1fr))}#labM .card{padding:16px 14px}#labM h2{font-size:20px}.lbSteps{flex-wrap:nowrap;gap:4px}.lbSteps span{min-width:0;font-size:11px;padding:5px 2px;white-space:nowrap}.lbRow button{min-width:0;font-size:14px;padding:0 4px}}`;
document.head.appendChild(css);
const md=document.createElement('div'); md.className='modal'; md.id='labM'; md.setAttribute('role','dialog'); md.setAttribute('aria-modal','true'); md.setAttribute('aria-labelledby','labT');
md.innerHTML='<div class="card"><h2 id="labT">⚙️ 장영실의 실험 공방</h2><div id="labB"></div><div class="row"><button class="ghost" id="labX">닫기</button></div></div>';
document.body.appendChild(md);
const $L=s=>md.querySelector(s);
$L('#labX').onclick=()=>{ md.classList.remove('on'); SIM.stop(); };

function labOpen(){ SIM.stop(); const S=labLoad(), n=NORM.filter(e=>S.done[e.k]).length;
  $L('#labT').textContent='⚙️ 장영실의 실험 공방';
  $L('#labB').innerHTML=`<div class="lbSay"><b>🔭</b><div><b style="font-size:15px">장영실 선생님</b><br>먼저 <b>어떻게 될지 예상</b>하고, <b>직접 바꿔 보며</b> 확인하는 것이 과학이니라. 실험을 끝내면 실험 노트에 도장을 찍어 주마.</div></div>
   <div style="font:700 15px 'Gowun Dodum',sans-serif;color:#2F5A4E">📒 실험 노트 도장 ${n}/8 ${S.title?'· 🏅 꼬마 장영실':`· 8개 모으면 칭호 <b>'꼬마 장영실'</b> + 💎2`}</div>
   <div class="lbGrid">${EXP.map(e=>{ const open=!e.special||n>=4, done=S.done[e.k], lockTxt='🔒 도장 4개부터';
     return `<button class="lbCard ${open?'go2':'lock'}" ${open?`data-lx="${e.k}"`:'disabled'}>${done?`<span class="stp${e.special?' gold':''}">참잘</span>`:''}<b>${e.ic}</b>${e.n}<i>${e.special?'특별 실험':`주로 ${e.g}학년`}${open?(done?' · 다시 하기':' · 5분'):` · ${lockTxt}`}</i></button>`; }).join('')}</div>
   <div style="font-size:12px;color:#8A7A60">2022 개정 초등 과학 기준이에요. 교과서마다 단원 이름과 배우는 학년이 조금 다를 수 있어요.</div>`;
  md.classList.add('on'); SFX.pop&&SFX.pop(); }
md.addEventListener('click',e=>{ const b=e.target.closest('[data-lx]'); if(b){ e.stopImmediatePropagation(); SFX.pop&&SFX.pop(); RUN[b.dataset.lx]&&RUN[b.dataset.lx].start(); } });
window.labOpen=labOpen;

/* ---------- 공통 단계 틀 ---------- */
const STEPS=['🤔 예상하기','🎛️ 바꿔 보기','👀 결과 보기','📝 정리하기'];
const stepBar=i=>`<div class="lbSteps">${STEPS.map((t,j)=>`<span class="${j===i?'on':j<i?'ok':''}">${j<i?'✓ ':''}${t}</span>`).join('')}</div>`;

/* 실험을 끝냈을 때: 도장·경험치·칭호 */
function labFinish(e){ const S=labLoad(), first=!S.done[e.k], d=today(); let xp=0, msg='';
  /* 퀘스트·모험 일지에는 '과학실에서 배움'으로 한 번 (실험마다 따로 세지 않아요) */ if(questEv) questEv('learn:sci',0); if(jnEv) jnEv('learn:sci');
  if(first){ S.done[e.k]=d; xp=xpAdd?xpAdd('lab:'+e.k,15,'실험'):0; }
  else{ if(S.rd.d!==d) S.rd={d,n:0}; if(S.rd.n<3){ xp=xpAdd?xpAdd('labr:'+S.rd.n,5,'실험'):0; S.rd.n++; } }
  const n=NORM.filter(x=>S.done[x.k]).length;
  if(n>=8&&!S.title){ S.title=1; if(typeof qGem==='function') qGem(2,'꼬마 장영실 칭호'); msg=`<div class="lbSay"><b>🏅</b><div>실험 노트 도장 8개를 모두 모았어요! 칭호 <b>'꼬마 장영실'</b>과 💎 2개를 받았어요.</div></div>`; }
  labSave(S); SFX.stamp&&SFX.stamp();
  if(e.special&&first) msg+=`<div class="lbSay"><b>🏅</b><div>특별 실험을 해냈어요! <b>금빛 자격루 도장</b>을 받았어요. 장영실 선생님도 깜짝 놀라셨대요.</div></div>`;
  return `<div class="lbStamp${e.special?' gold':''}"><b>${e.ic}</b>참 잘했어요<span style="font-size:13px">${e.n}</span></div>
   <div style="text-align:center;font:700 15px 'Gowun Dodum',sans-serif;color:#2F5A4E">${first?'실험 노트에 새 도장을 찍었어요!':'다시 해 봐도 멋져요!'} ${xp?`경험치 +${xp}`:(first?'':S.rd.n>=3?'(다시 하기 경험치는 하루 3번까지)':'')} · 도장 ${n}/8${e.special?' (+금빛 도장)':''}</div>${msg}`; }

/* ---------- 실험 그림(캔버스) 엔진 ---------- */
const SIM={raf:0,stop(){ cancelAnimationFrame(this.raf); this.raf=0; },
  run(cv,step,draw){ this.stop(); const g=cv.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2)*1.5; const W=640,H=360; cv.width=W*dpr; cv.height=H*dpr; g.setTransform(dpr,0,0,dpr,0,0);
    let last=performance.now(); const loop=now=>{ if(!md.classList.contains('on')){ this.raf=0; return; } let dt=Math.min(.5,(now-last)/1000); last=now; while(dt>0){ const h=Math.min(.05,dt); step(h); dt-=h; } /* 느린 기기에서도 실험 시간은 같게 */ g.clearRect(0,0,W,H); draw(g,W,H); this.raf=requestAnimationFrame(loop); }; this.raf=requestAnimationFrame(loop); } };
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

/* ---------- 그림 도우미 ---------- */
const FNT=(w,px)=>`${w} ${px}px "Gowun Dodum",sans-serif`;
function tx(g,t,x,y,px=16,c='#E6F7EE',al='left',w=700){ g.font=FNT(w,px); g.fillStyle=c; g.textAlign=al; g.fillText(t,x,y); }
function bg(g,W,H){ g.fillStyle='#23332d'; g.fillRect(0,0,W,H); g.fillStyle='#3a2a1e'; g.fillRect(0,330,W,30); }
function panel(g,x,y,w,h,title){ g.fillStyle='rgba(0,0,0,.25)'; rr(g,x,y,w,h,12); g.fill(); if(title) tx(g,title,x+12,y+24,15,'#CFF5E0'); }
function emo(g,e,x,y,px){ g.font=`${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(e,x,y); g.textBaseline='alphabetic'; }
const ease=(a,b,k)=>a+(b-a)*Math.min(1,k);

/* ---------- 공통 실험 틀: 예상 → 바꿔 보기 → 결과 → 정리 → 도장 ----------
   C = {k, q, pred:[[키,글]], ans, help, init(), ctrl(s), act(s,v,got), step(s,dt,got), draw(g,s,W,H),
        find:[[키,글]], need, rows:[[바뀐 모습, 이름, find키, 본 것, 못 봤을 때]], say, concl:{t,o,a,h}, note} */
let CUR=null;
function mkExp(C){ const E=EXP.find(e=>e.k===C.k); let pick=null, s=null, found={}, fill=[null,null], ctrlS='';
  const head=()=>{ $L('#labT').textContent=`${E.ic} ${E.n} · ${E.special?'특별 실험':`주로 ${E.g}학년`}`; };
  function start(){ CUR=api; pick=null; found={}; fill=[null,null]; s=C.init(); s1(); }
  function s1(){ SIM.stop(); head();
    $L('#labB').innerHTML=`${stepBar(0)}<div class="lbQ">${C.q}</div>
     ${C.pred.map(([k,t])=>`<button class="lbOpt ${pick===k?'sel':''}" data-xp="${k}">${t}</button>`).join('')}
     <div class="lbNav"><button class="ghost" data-xb="list">실험 고르기</button><button class="go" data-xn="2" ${pick?'':'disabled'}>예상 정했어요 →</button></div>`; }
  function s2(){ ctrlS='';
    $L('#labB').innerHTML=`${stepBar(1)}<canvas class="lbCv" id="xCv"></canvas>
     <div style="font:700 14px 'Gowun Dodum',sans-serif;color:#5A5348">${C.help}</div><div id="xCtrl" style="display:flex;flex-direction:column;gap:8px"></div>
     <div style="font:700 13px 'Gowun Dodum',sans-serif;color:#5A5348">찾은 것 (${C.need}개 찾으면 다음으로!)</div><div class="lbFind" id="xFind"></div>
     <div class="lbNav"><button class="ghost" data-xn="1">← 예상 다시</button><button class="go" data-xn="3" id="xNext" disabled>결과 보러 가기 →</button></div>`;
    paint(); SIM.run($L('#xCv'),dt=>C.step(s,dt,got),(g,W,H)=>C.draw(g,s,W,H)); }
  function paint(){ const c=$L('#xCtrl'); if(!c) return; const h=C.ctrl(s); if(h!==ctrlS){ ctrlS=h; c.innerHTML=h; C.after&&C.after(s); }
    $L('#xFind').innerHTML=C.find.map(([k,t])=>`<span class="${found[k]?'ok':''}">${found[k]?'✅ ':''}${t}</span>`).join('');
    $L('#xNext').disabled=C.find.filter(([k])=>found[k]).length<C.need; }
  function got(k){ if(found[k]) return; found[k]=1; SFX.pop&&SFX.pop(); paint(); }
  function s3(){ SIM.stop(); const ok=pick===C.ans;
    $L('#labB').innerHTML=`${stepBar(2)}
     <div class="lbSay"><b>${ok?'🎯':'👍'}</b><div>${ok?'<b>예상이 딱 맞았어요!</b> 정말 과학자 같아요.':'<b>예상과 달랐지만 괜찮아요.</b> 직접 확인하고 생각을 고치는 것이 진짜 과학이에요.'}<br><span style="color:#5A5348">내 예상: ${C.pred.find(p=>p[0]===pick)[1]}</span></div></div>
     <table class="lbTbl"><tr><th>해 본 것</th><th>알게 된 것</th><th>내가 본 것</th></tr>${C.rows.map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${found[r[2]]?r[3]:`<span style="color:#8A7A60">${r[4]||'이번엔 보지 못했어요. 다시 실험에서 찾아봐요.'}</span>`}</td></tr>`).join('')}</table>
     <div class="lbSay"><b>🔭</b><div>${C.say}</div></div>
     <div class="lbNav"><button class="ghost" data-xn="2">← 다시 실험</button><button class="go" data-xn="4">정리하러 가기 →</button></div>`; }
  const sent=(f,bl)=>C.concl.t.replace('{0}',f(0)).replace('{1}',f(1));
  function s4(msg){ const blank=i=>`<span class="lbBlank">${fill[i]||'?'}</span>`;
    $L('#labB').innerHTML=`${stepBar(3)}<div class="lbQ">결론 문장을 완성해요</div>
     <div style="font:17px/2 'Gowun Dodum',sans-serif">${sent(blank)}</div>
     ${C.concl.o.map((o,i)=>`<div class="lbRow"><span style="align-self:center;font:700 14px 'Gowun Dodum',sans-serif;min-width:54px">빈칸 ${i+1}</span>${o.map(w=>`<button class="${fill[i]===w?'on':''}" data-xf="${i}:${w}">${w}</button>`).join('')}</div>`).join('')}
     ${msg||''}<div class="lbNav"><button class="ghost" data-xn="3">← 결과 다시</button><button class="go" id="xDone" ${fill[0]&&fill[1]?'':'disabled'}>📒 실험 노트에 적기</button></div>`; }
  function done(){ const A=C.concl.a; if(fill[0]!==A[0]||fill[1]!==A[1]){ const i=fill[0]!==A[0]?0:1; SFX.pop&&SFX.pop();
      return s4(`<div class="lbSay"><b>💡</b><div>빈칸 ${i+1}을 다시 생각해 볼까요? ${C.concl.h[i]}</div></div>`); }
    $L('#labB').innerHTML=`${stepBar(4)}<div class="lbQ" style="text-align:center">📒 실험 노트</div>
     <div style="font:16px/1.8 'Gowun Dodum',sans-serif;background:#FFFBF2;border:2px dashed #D9CBB0;border-radius:14px;padding:12px 14px">${sent(i=>`<b>${A[i]}</b>`)}${C.note?`<br><span style="color:#5A5348;font-size:14px">${C.note}</span>`:''}</div>
     ${labFinish(E)}<div class="lbNav"><button class="go" data-xb="list">📒 다른 실험 보기</button></div>`; }
  function click(e){ let b;
    if(b=e.target.closest('[data-xp]')){ pick=b.dataset.xp; SFX.pop&&SFX.pop(); return s1(); }
    if(b=e.target.closest('[data-xn]')){ const n=+b.dataset.xn; if(n===2) fill=[null,null]; return n===1?s1():n===2?s2():n===3?s3():s4(); }
    if(b=e.target.closest('[data-xc]')){ C.act(s,b.dataset.xc,got); return paint(); }
    if(b=e.target.closest('[data-xf]')){ const [i,w]=b.dataset.xf.split(':'); fill[+i]=w; return s4(); }
    if(e.target.closest('#xDone')) return done();
    if(b=e.target.closest('[data-xb]')) return labOpen(); }
  function input(e){ const r=e.target.closest('[data-xr]'); if(r){ C.act(s,'r:'+r.value,got); paint(); } }
  const api={start,click,input}; return api; }
md.addEventListener('click',e=>{ if(md.classList.contains('on')&&CUR) CUR.click(e); });
md.addEventListener('input',e=>{ if(md.classList.contains('on')&&CUR) CUR.input(e); });
const btn=(v,t,on)=>`<button data-xc="${v}" class="${on?'on':''}">${t}</button>`;
const row=(...b)=>`<div class="lbRow">${b.join('')}</div>`;
const RUN={};

/* ========== 💧 4학년 물의 상태 변화 ========== */
RUN.water=mkExp((()=>{ const BX=130,BY=90,BW=160,BH=200;
  const init=()=>({h:0,T:-10,I:.6,Wt:0,lid:0,D:0,t:0,gt:0,graph:[],bub:[],stm:[],drops:[],boilT:0,frz0:null});
  const surfY=S=>BY+BH-Math.min(.95,(S.Wt+S.I*.85))*BH*.85;
  function stateTxt(S){ if(!S.Wt&&!S.I) return '비커가 비었어요';
    if(S.I>0&&S.Wt>.02) return S.h>0?'얼음이 녹고 있어요 (온도가 0°C에 머물러요)':S.h<0?'물이 얼고 있어요 (온도가 0°C에 머물러요)':'얼음과 물이 함께 있어요';
    if(S.I>0) return '단단한 얼음(고체)이에요';
    if(S.T>=100&&S.h>0) return S.lid?'끓는 중! 수증기가 뚜껑에 닿아 물방울이 돼요':'보글보글 끓는 중! 물이 수증기(기체)로 날아가요';
    if(S.T>=60&&S.h>0) return '김이 조금씩 나요 (증발)';
    return '흐르는 물(액체)이에요'; }
  return {k:'water',
  q:'비커에 <b>얼음</b>을 넣고 알코올램프로 <b>계속 데우면</b> 어떻게 될까요?',
  pred:[['a','얼음이 녹아 물이 되고, 더 데우면 보글보글 끓으며 물이 점점 줄어든다'],['b','얼음은 그대로 있고 점점 뜨거워지기만 한다'],['c','데울수록 물이 점점 늘어나 넘친다']], ans:'a',
  help:'🔥 불 세기와 뚜껑을 바꿔 보세요', init,
  ctrl:S=>row(btn('h:-1','❄️ 차갑게',S.h===-1),btn('h:0','⏸️ 끄기',S.h===0),btn('h:1','🔥 약하게',S.h===1),btn('h:2','🔥🔥 세게',S.h===2))+row(btn('lid',S.lid?'🫙 뚜껑 열기':'🫙 차가운 뚜껑 덮기',S.lid),btn('re','🔄 얼음 다시 넣기')),
  act(S,v){ if(v.startsWith('h:')) S.h=+v.slice(2); else if(v==='lid') S.lid=!S.lid; else if(v==='re'){ const h=S.h; Object.assign(S,init()); S.h=h; } },
  step(S,dt,got){ S.t+=dt; let q=[-18,0,12,28][S.h+1]; if(S.h===0) q=S.T<20?3:(S.T>20?-3:0);
    if(q>0){
      if(S.I>0&&S.T<0) S.T=Math.min(0,S.T+q*dt*1.2);
      else if(S.I>0){ const m=Math.min(S.I,q*dt*.006); S.I-=m; S.Wt+=m; S.T=0; if(S.I<=1e-4){ S.I=0; if(S.h>0) got('melt'); } }
      else if(S.Wt>0&&S.T<100) S.T=Math.min(S.h===0?20:100,S.T+q*dt*.6);
      else if(S.Wt>0&&S.h>0){ S.T=100; const ev=q*dt*.001; S.Wt=Math.max(0,S.Wt-ev); S.boilT+=dt; if(S.boilT>1.2) got('boil');
        if(Math.random()<q*dt*.9) S.stm.push({x:150+Math.random()*120,y:120,a:1,r:6+Math.random()*6});
        if(S.lid){ S.D+=ev*4; if(S.D>.25) got('cond'); if(S.D>.6){ S.Wt+=.12; S.D-=.3; S.drops.push({x:160+Math.random()*100,y:96}); } } }
    } else if(q<0){
      if(S.T>0&&S.Wt>0) S.T=Math.max(0,S.T+q*dt*.8);
      else if(S.Wt>0&&S.h<0){ if(S.frz0==null) S.frz0=S.I; const m=Math.min(S.Wt,-q*dt*.006); S.Wt-=m; S.I+=m; S.T=0; if(S.I-S.frz0>.15) got('freeze'); }
      else if(S.h<0) S.T=Math.max(-15,S.T+q*dt*.6);
      else S.T=Math.max(20,S.T+q*dt); }
    if(S.h>=0) S.frz0=null; if(S.h<=0) S.boilT=0;
    if(S.h>0&&S.T>=60&&S.T<100&&S.Wt>0&&Math.random()<dt*2) S.stm.push({x:160+Math.random()*100,y:120,a:.5,r:4+Math.random()*3});
    if(S.h>0&&S.T>=90&&S.Wt>0&&Math.random()<dt*(S.T>=100?40:6)) S.bub.push({x:140+Math.random()*140,y:280,r:2+Math.random()*4});
    S.bub=S.bub.filter(b=>{ b.y-=dt*(70+b.r*12); return b.y>surfY(S); });
    S.stm=S.stm.filter(p=>{ p.y-=dt*40; p.x+=Math.sin(S.t*3+p.r)*dt*10; p.a-=dt*.5; p.r+=dt*6; if(S.lid&&p.y<104){ p.y=104; p.a-=dt*1.5; } return p.a>0; });
    S.drops=S.drops.filter(d=>{ d.y+=dt*140; return d.y<surfY(S); });
    S.gt+=dt; if(S.gt>.25){ S.gt=0; S.graph.push(S.T); if(S.graph.length>240) S.graph.shift(); } },
  draw(g,S,W,H){ bg(g,W,H);
    if(S.h<0){ g.fillStyle='#2e5f8a'; rr(g,BX-24,BY+BH-70,BW+48,90,16); g.fill(); g.fillStyle='#d9f0ff'; for(let i=0;i<16;i++) g.fillRect(BX-16+((i*37)%(BW+30)),BY+BH-60+((i*13)%50),12,10); tx(g,'얼음+소금 그릇',BX+BW/2,BY+BH+38,14,'#fff','center'); }
    else{ g.strokeStyle='#6c717c'; g.lineWidth=5; g.beginPath(); g.moveTo(BX+10,BY+BH+2); g.lineTo(BX-4,330); g.moveTo(BX+BW-10,BY+BH+2); g.lineTo(BX+BW+4,330); g.stroke();
      g.fillStyle='rgba(200,230,255,.35)'; rr(g,BX+BW/2-26,286,52,44,10); g.fill(); g.fillStyle='#ddd'; g.fillRect(BX+BW/2-3,276,6,12);
      if(S.h>0){ const f=S.h===2?1:.6, fl=Math.sin(S.t*20)*3; const gr=g.createRadialGradient(BX+BW/2,280,2,BX+BW/2,262,40*f); gr.addColorStop(0,'#fff6c8'); gr.addColorStop(.4,'#ffb347'); gr.addColorStop(1,'rgba(255,90,40,0)');
        g.fillStyle=gr; g.beginPath(); g.moveTo(BX+BW/2-14*f,278); g.quadraticCurveTo(BX+BW/2,230-30*f+fl,BX+BW/2+14*f,278); g.fill(); } }
    const sy=surfY(S); if(S.Wt>.003){ g.fillStyle='rgba(110,190,240,.75)'; g.fillRect(BX+6,sy,BW-12,BY+BH-sy-4); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(BX+6,sy,BW-12,3); }
    const nI=Math.ceil(S.I/.1); for(let i=0;i<nI;i++){ const sz=i===nI-1?16+24*((S.I%.1)/.1||1):40, rw=Math.floor(i/3), col=i%3;
      const x=BX+16+col*46+(rw%2)*12, y=(S.Wt>.05?sy-sz*.35:BY+BH-8-sz)-rw*(S.Wt>.05?6:36)+Math.sin(S.t*1.5+i)*(S.Wt>.05?2:0);
      g.fillStyle='rgba(235,248,255,.92)'; rr(g,x,y,sz,sz,6); g.fill(); g.strokeStyle='#a9d6f5'; g.lineWidth=2; g.stroke(); g.fillStyle='rgba(255,255,255,.9)'; g.fillRect(x+5,y+5,sz*.3,4); }
    g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=1.5; for(const b of S.bub){ g.beginPath(); g.arc(b.x,b.y,b.r,0,7); g.stroke(); }
    g.strokeStyle='rgba(220,240,255,.9)'; g.lineWidth=4; g.beginPath(); g.moveTo(BX,BY); g.lineTo(BX,BY+BH); g.lineTo(BX+BW,BY+BH); g.lineTo(BX+BW,BY); g.stroke();
    g.fillStyle='rgba(220,240,255,.7)'; for(let i=1;i<5;i++) g.fillRect(BX+BW-22,BY+BH-i*36,14,2);
    g.fillStyle='#f2f2f2'; rr(g,BX+BW-44,BY+6,10,BH-30,5); g.fill(); const tl=Math.max(0,Math.min(1,(S.T+20)/140)); g.fillStyle='#e0473c'; g.fillRect(BX+BW-41,BY+BH-30-tl*(BH-50),4,tl*(BH-50)+20); g.beginPath(); g.arc(BX+BW-39,BY+BH-26,7,0,7); g.fill();
    for(const p of S.stm){ g.fillStyle=`rgba(255,255,255,${Math.max(0,p.a)*.55})`; g.beginPath(); g.arc(p.x,p.y,p.r,0,7); g.fill(); }
    if(S.lid){ g.fillStyle='rgba(190,220,240,.55)'; rr(g,BX-14,BY-8,BW+28,12,5); g.fill(); g.strokeStyle='#cfe8ff'; g.lineWidth=2; g.stroke();
      const nd=Math.min(14,Math.round(S.D*40)); g.fillStyle='#bfe6ff'; for(let i=0;i<nd;i++){ const x=BX+8+(i*53)%(BW-16), r=3+(i%3); g.beginPath(); g.arc(x,BY+8+r,r,0,7); g.fill(); }
      for(const d of S.drops){ g.beginPath(); g.arc(d.x,d.y,4,0,7); g.fill(); } }
    tx(g,`🌡️ ${Math.round(S.T)}°C`,24,44,30,'#FFE7A8'); tx(g,stateTxt(S),24,72,16);
    const GX=356,GY=40,GW=262,GH=230; panel(g,GX-10,GY-26,GW+20,GH+62); tx(g,'📈 시간에 따른 온도',GX,GY-6,15,'#CFF5E0');
    const yv=v=>GY+GH-(v+20)/140*GH; g.strokeStyle='rgba(255,255,255,.18)'; g.lineWidth=1;
    for(const v of[0,50,100]){ g.setLineDash(v%100?[]:[5,4]); g.beginPath(); g.moveTo(GX+26,yv(v)); g.lineTo(GX+GW,yv(v)); g.stroke(); tx(g,v+'°',GX,yv(v)+4,12,'#9fbfb0','left',400); } g.setLineDash([]);
    g.strokeStyle='#ff8a65'; g.lineWidth=3; g.beginPath(); S.graph.forEach((v,i)=>{ const x=GX+26+i/239*(GW-26); i?g.lineTo(x,yv(v)):g.moveTo(x,yv(v)); }); g.stroke();
    tx(g,'시간 →',GX+GW-44,GY+GH+18,12,'#9fbfb0','left',400); tx(g,'0°C 얼음이 녹는 온도 · 100°C 물이 끓는 온도',GX,GY+GH+32,12,'#9fbfb0','left',400);
    if(!S.Wt&&!S.I){ g.fillStyle='rgba(0,0,0,.55)'; rr(g,BX-20,150,BW+40,60,12); g.fill(); tx(g,'물이 모두 수증기가 되어',BX+BW/2,176,16,'#FFE7A8','center'); tx(g,'날아갔어요! 🔄 다시 넣기',BX+BW/2,198,16,'#FFE7A8','center'); } },
  find:[['melt','🧊→💧 녹았어요'],['boil','💧→♨️ 끓었어요'],['cond','♨️→💦 물방울이 맺혔어요'],['freeze','💧→🧊 다시 얼었어요 (보너스)']], need:3,
  rows:[['🧊 얼음 → 💧 물','녹음','melt','데우니 얼음이 녹았어요. 다 녹을 때까지 온도가 <b>0°C</b> 근처에 머물렀어요.'],
    ['💧 물 → ♨️ 수증기','증발·끓음','boil','더 데우니 <b>100°C</b> 가까이에서 보글보글 끓고, 물의 양이 줄었어요.'],
    ['♨️ 수증기 → 💦 물','응결','cond','수증기가 차가운 뚜껑에 닿아 <b>물방울</b>이 맺혔어요.'],
    ['💧 물 → 🧊 얼음','얼기','freeze','차갑게 하니 물이 다시 얼었어요.','이번엔 보지 못했어요. 다음엔 ❄️ 차갑게 해 보세요.']],
  say:'물은 <b>얼음(고체) · 물(액체) · 수증기(기체)</b>로 모습이 바뀌어도 <b>물이라는 것은 그대로</b>란다. 수증기는 눈에 보이지 않고, 하얀 김은 수증기가 식어 생긴 아주 작은 물방울이니라.',
  concl:{t:'얼음이 열을 받으면 {0}이 되고, 물이 끓으면 {1}가 되어 공기 속으로 날아가요. 수증기가 차가운 곳에 닿으면 다시 물방울이 돼요.',o:[['물','수증기','모래'],['얼음','수증기','연기']],a:['물','수증기'],h:['얼음이 녹으면 무엇이 되었나요?','끓을 때 보이지 않게 날아간 것은 무엇이었나요?']} }; })());

/* ========== 🧲 3학년 자석에 붙는 물건 ========== */
RUN.magnet=mkExp((()=>{ const OB=[['clip','📎','철 클립',1],['nail','🔩','쇠못·나사',1],['scis','✂️','가위(쇠 날)',1],['can','🥫','알루미늄 캔',0],['coin','🪙','10원 동전',0],['ruler','📏','플라스틱 자',0],['eras','🧽','지우개',0],['chop','🥢','나무젓가락',0]];
  return {k:'magnet', q:'자석을 여러 물건에 가까이 가져가 봐요. <b>자석에 붙는 물건</b>은 어떤 것일까요?',
  pred:[['a','철로 만든 물건만 붙는다'],['b','쇠·알루미늄·구리 같은 금속은 모두 붙는다'],['c','단단한 물건은 모두 붙는다']], ans:'a',
  help:'🧲 물건을 하나씩 골라 자석을 대 보고, 자석끼리도 대 보세요',
  init:()=>({mode:'obj',o:null,t:0,res:{},pole:null,pt:0}),
  ctrl:S=>`<div class="lbRow" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr))">${OB.map(o=>btn('o:'+o[0],`${o[1]} ${o[2]}`,S.mode==='obj'&&S.o===o[0])).join('')}</div>`+row(btn('p:same','🧲 같은 극끼리 대기',S.mode==='pole'&&S.pole==='same'),btn('p:diff','🧲 다른 극끼리 대기',S.mode==='pole'&&S.pole==='diff')),
  act(S,v){ if(v.startsWith('o:')){ S.mode='obj'; S.o=v.slice(2); S.t=0; } else { S.mode='pole'; S.pole=v.slice(2); S.pt=0; } },
  step(S,dt,got){ if(S.mode==='obj'&&S.o){ S.t+=dt; const o=OB.find(x=>x[0]===S.o); if(S.t>1.4&&S.res[o[0]]==null){ S.res[o[0]]=o[3]; if(o[3]) got('iron'); if(Object.keys(S.res).filter(k=>!S.res[k]).length>=2) got('non'); } }
    if(S.mode==='pole'&&S.pole){ S.pt+=dt; if(S.pt>1.2){ S['seen_'+S.pole]=1; if(S.seen_same&&S.seen_diff) got('pole'); } } },
  draw(g,S,W,H){ bg(g,W,H); g.fillStyle='#5a4532'; g.fillRect(40,300,320,30);
    if(S.mode==='obj'){ const o=S.o&&OB.find(x=>x[0]===S.o), k=Math.min(1,S.t/1.1), my=60+k*150;
      /* 말굽자석 */ g.save(); g.translate(200,my); g.lineWidth=26; g.strokeStyle='#d64541'; g.beginPath(); g.arc(0,0,38,Math.PI,0); g.stroke(); g.fillStyle='#d64541'; g.fillRect(-51,0,26,40); g.fillStyle='#3d6fd6'; g.fillRect(25,0,26,40); g.fillStyle='#eee'; g.fillRect(-51,34,26,6); g.fillRect(25,34,26,6); tx(g,'N',-38,30,16,'#fff','center'); tx(g,'S',38,30,16,'#fff','center'); g.restore();
      if(o){ const stick=o[3]&&S.t>1.1, oy=stick?my+62:282+(o[3]?-Math.max(0,(S.t-.9))*30:0); emo(g,o[1],200,Math.min(282,oy),54);
        if(S.t>1.4) tx(g,o[3]?'착! 자석에 붙었어요':'꿈쩍도 안 해요',200,40,18,o[3]?'#FFE7A8':'#CFE8D8','center'); }
      else tx(g,'아래에서 물건을 골라 보세요',200,40,17,'#CFE8D8','center'); }
    else{ const k=Math.min(1,S.pt/1), same=S.pole==='same', gap=same?40+k*90:Math.max(0,90-k*90);
      const bar=(x,flip)=>{ g.fillStyle=flip?'#3d6fd6':'#d64541'; g.fillRect(x,180,70,40); g.fillStyle=flip?'#d64541':'#3d6fd6'; g.fillRect(x+70,180,70,40); tx(g,flip?'S':'N',x+35,207,18,'#fff','center'); tx(g,flip?'N':'S',x+105,207,18,'#fff','center'); };
      bar(200-gap/2-140,0); bar(200+gap/2,same?1:0); /* 왼쪽 자석 N|S, 오른쪽은 같은 극이면 S|N */
      tx(g,same?'같은 극(S↔S)끼리: 서로 밀어내요 ↔':'다른 극(S↔N)끼리: 서로 끌어당겨 착!',200,120,17,'#FFE7A8','center'); }
    panel(g,400,20,220,300,'📋 관찰 기록'); let y=72; for(const o of OB){ if(S.res[o[0]]==null) continue; tx(g,`${o[1]} ${o[2]}`,414,y,14,'#E6F7EE','left',400); tx(g,S.res[o[0]]?'붙음 ✅':'안 붙음',606,y,14,S.res[o[0]]?'#FFE7A8':'#9fbfb0','right'); y+=30; }
    if(y===72) tx(g,'아직 기록이 없어요',414,y,14,'#9fbfb0','left',400); },
  find:[['iron','🧲 철로 된 물건이 붙었어요'],['non','🚫 안 붙는 물건 2개 찾기'],['pole','↔️ 같은 극·다른 극 모두 대 보기']], need:3,
  rows:[['철 클립·쇠못·가위 날','철은 붙어요','iron','자석을 가까이 하자 <b>철</b>로 된 물건이 착 달라붙었어요.'],
    ['알루미늄 캔·동전·자·지우개','철이 아니면 안 붙어요','non','금속이어도 <b>알루미늄·구리</b>는 붙지 않았어요.'],
    ['자석끼리 대 보기','극의 성질','pole','<b>같은 극</b>끼리는 밀어내고, <b>다른 극</b>끼리는 끌어당겼어요.']],
  say:'자석은 <b>철</b>로 된 물체만 끌어당긴단다. 금속이라고 다 붙는 게 아니지. 자석에는 N극과 S극이 있어서 같은 극끼리는 밀어내고 다른 극끼리는 끌어당기느니라.',
  concl:{t:'자석은 {0}로 된 물체를 끌어당기고, 자석의 같은 극끼리는 서로 {1}.',o:[['철','알루미늄','플라스틱'],['밀어내요','끌어당겨요','그대로예요']],a:['철','밀어내요'],h:['클립·쇠못·가위 날은 무엇으로 만들었나요?','N극과 N극을 대니 어떻게 되었나요?']} }; })());

/* ========== 🔦 3학년 그림자 크기 바꾸기 ========== */
RUN.shadow=mkExp((()=>{ const LX=[0,150,100,40], OX=220, SX=380, OH=56, BASE=300;
  return {k:'shadow', q:'손전등을 물체에 <b>더 가까이</b> 가져가면 스크린의 그림자는 어떻게 될까요?',
  pred:[['a','그림자가 커진다'],['b','그림자가 작아진다'],['c','그림자 크기는 그대로다']], ans:'a',
  help:'🔦 손전등 위치와 물체를 바꿔 보세요',
  init:()=>({d:2,x:100,mat:'bear',seen:{}}),
  ctrl:S=>row(btn('d:1','🔦 가깝게',S.d===1),btn('d:2','🔦 중간',S.d===2),btn('d:3','🔦 멀리',S.d===3))+row(btn('m:bear','🧸 곰 인형(불투명)',S.mat==='bear'),btn('m:glass','🥛 유리컵(투명)',S.mat==='glass')),
  act(S,v){ if(v.startsWith('d:')) S.d=+v.slice(2); else S.mat=v.slice(2); },
  step(S,dt,got){ S.x=ease(S.x,LX[S.d],dt*4); if(Math.abs(S.x-LX[S.d])<3){ if(S.d===1) got('near'); if(S.d===3) got('far'); if(S.mat==='glass') got('clear'); } },
  draw(g,S,W,H){ bg(g,W,H); g.fillStyle='#5a4532'; g.fillRect(14,BASE,396,30);
    const ly=BASE-OH/2, sc=(SX-S.x)/(OX-S.x), sh=OH*sc, top=ly-sh/2;
    g.save(); g.beginPath(); g.rect(0,0,W,BASE); g.clip();
    /* 빛 */ const gr=g.createLinearGradient(S.x,0,SX,0); gr.addColorStop(0,'rgba(255,236,160,.55)'); gr.addColorStop(1,'rgba(255,236,160,.12)'); g.fillStyle=gr; g.beginPath(); g.moveTo(S.x+14,ly); g.lineTo(SX,ly-150); g.lineTo(SX,ly+150); g.closePath(); g.fill();
    /* 스크린 */ g.fillStyle='#EDE6D6'; g.fillRect(SX,60,22,BASE-60); g.fillStyle='rgba(255,236,160,.35)'; g.fillRect(SX,Math.max(60,ly-150),8,Math.min(BASE,ly+150)-Math.max(60,ly-150));
    g.fillStyle=S.mat==='glass'?'rgba(40,50,60,.28)':'rgba(20,24,30,.85)'; rr(g,SX,Math.max(60,top),8,Math.min(sh,BASE-Math.max(60,top)),3); g.fill();
    g.restore();
    /* 스크린 앞모습 */ const IX=420,IY=96,IW=196,IH=150; g.fillStyle='#EDE6D6'; rr(g,IX,IY,IW,IH,8); g.fill(); g.fillStyle='rgba(255,236,160,.55)'; g.beginPath(); g.arc(IX+IW/2,IY+IH/2,70,0,7); g.fill();
    { const k=sh/OH*.32, cx=IX+IW/2, cy=IY+IH/2; g.fillStyle=S.mat==='glass'?'rgba(60,70,80,.36)':'rgba(25,28,34,.88)';
      if(S.mat==='bear'){ g.beginPath(); g.arc(cx,cy-30*k,22*k,0,7); g.arc(cx-17*k,cy-48*k,9*k,0,7); g.arc(cx+17*k,cy-48*k,9*k,0,7); g.fill(); g.beginPath(); g.ellipse(cx,cy+12*k,28*k,30*k,0,0,7); g.fill(); }
      else { rr(g,cx-20*k,cy-32*k,40*k,64*k,6*k); g.fill(); } }
    tx(g,'스크린에 비친 그림자',IX+IW/2,IY+IH+18,13,'#fff','center');
    /* 물체 */ if(S.mat==='bear') emo(g,'🧸',OX,ly,OH); else{ g.fillStyle='rgba(200,235,255,.45)'; rr(g,OX-20,ly-OH/2,40,OH,6); g.fill(); g.strokeStyle='#cfefff'; g.lineWidth=2; g.stroke(); }
    /* 손전등 */ g.save(); g.translate(S.x,ly); g.fillStyle='#4a4f5a'; rr(g,-46,-10,40,20,5); g.fill(); g.fillStyle='#FFE08A'; g.beginPath(); g.moveTo(-6,-14); g.lineTo(14,-18); g.lineTo(14,18); g.lineTo(-6,14); g.fill(); g.restore();
    tx(g,'손전등',S.x-10,BASE+22,13,'#fff','center'); tx(g,'물체',OX,BASE+22,13,'#fff','center'); tx(g,'스크린',SX+10,BASE+22,13,'#fff','center');
    const sz=sh>180?'아주 커요':sh>135?'중간이에요':'작아요';
    tx(g,`그림자 크기: ${sz}`,24,40,22,'#FFE7A8'); tx(g,S.mat==='glass'?'투명한 유리컵은 빛이 많이 통과해 그림자가 연해요':'불투명한 곰 인형은 빛을 막아 그림자가 진해요',24,66,15); },
  find:[['near','🔦 가까이: 그림자가 커져요'],['far','🔦 멀리: 그림자가 작아져요'],['clear','🥛 투명한 물체의 그림자']], need:3,
  rows:[['손전등을 가깝게','그림자가 커져요','near','손전등이 물체에 가까울수록 그림자가 <b>커졌어요</b>.'],
    ['손전등을 멀리','그림자가 작아져요','far','손전등이 물체에서 멀어질수록 그림자가 <b>작아졌어요</b>.'],
    ['유리컵 vs 곰 인형','투명한 물체','clear','빛이 잘 통과하는 <b>투명한</b> 유리컵은 그림자가 연했어요.']],
  say:'그림자는 빛이 곧게 나아가다가 물체에 막혀서 생긴단다. 손전등이 물체에 가까우면 빛이 더 넓게 가려져 그림자가 커지느니라.',
  concl:{t:'손전등을 물체에 가까이 하면 그림자가 {0}, 빛이 잘 통과하는 {1} 물체는 그림자가 연해요.',o:[['커지고','작아지고','사라지고'],['투명한','불투명한','무거운']],a:['커지고','투명한'],h:['손전등을 가깝게 했을 때 그림자는 어땠나요?','유리컵은 빛이 잘 통과하는 물체였어요.']} }; })());

/* ========== 🧂 4학년 섞인 것 나누기 ========== */
RUN.mix=mkExp((()=>{ const TY={bean:['#8B5A2B',9,'콩'],iron:['#5b6068',3,'철 가루'],sand:['#C9A66B',3,'모래'],salt:['#FFFFFF',3,'소금']};
  const SPOT={bean:[90,300],iron:[240,300],sand:[390,300],salt:[540,300]};
  const init=()=>{ const P=[]; let r=7; const rnd=()=>{ r=(r*9301+49297)%233280; return r/233280; }; for(const k of['bean','iron','sand','salt']) for(let i=0;i<(k==='bean'?14:40);i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*62; P.push({k,x:320+Math.cos(a)*d*1.6,y:150+Math.sin(a)*d*.55,tx:null,ty:null,gone:0}); } return {P,act:null,at:0,did:{},msg:'섞여 있는 가루예요. 도구를 골라 나눠 보세요'}; };
  return {k:'mix', q:'콩·철 가루·모래·소금이 섞여 있어요. <b>소금과 모래</b>는 어떻게 나눌 수 있을까요?',
  pred:[['a','물에 넣어 소금을 녹인 뒤 거름종이로 거른다'],['b','자석을 대서 소금만 붙인다'],['c','체로 쳐서 나눈다']], ans:'a',
  help:'🧺 도구를 하나씩 써서 섞인 것을 나눠 보세요 (순서는 마음대로)', init,
  ctrl:S=>row(btn('sieve','🧺 체로 치기',S.did.sieve),btn('magnet','🧲 자석 대기',S.did.magnet))+row(btn('water','💧 물에 녹여 거르기',S.did.water),btn('evap','🔥 소금물 증발시키기',S.did.evap),btn('re','🔄 다시 섞기')),
  act(S,v){ if(v==='re'){ Object.assign(S,init()); return; }
    if(v==='evap'&&!S.did.water){ S.msg='먼저 💧 물에 녹여 걸러서 소금물을 만들어요'; return; }
    S.act=v; S.at=0; S.did[v]=1; const left=p=>!p.tx&&!p.gone;
    for(const p of S.P){ if(v==='sieve'&&p.k==='bean'&&left(p)){ p.tx=SPOT.bean[0]+(Math.random()-.5)*80; p.ty=SPOT.bean[1]-10-Math.random()*16; }
      if(v==='magnet'&&p.k==='iron'&&left(p)){ p.tx=SPOT.iron[0]+(Math.random()-.5)*50; p.ty=SPOT.iron[1]-40-Math.random()*20; }
      if(v==='water'&&left(p)){ if(p.k==='salt'){ p.gone=1; } else { p.tx=SPOT.sand[0]+(Math.random()-.5)*70; p.ty=SPOT.sand[1]-8-Math.random()*16; } }
      if(v==='evap'&&p.k==='salt'&&p.gone===1){ p.gone=2; p.tx=SPOT.salt[0]+(Math.random()-.5)*70; p.ty=SPOT.salt[1]-8-Math.random()*14; p.x=SPOT.salt[0]; p.y=SPOT.salt[1]-60; } }
    S.msg={sieve:'알갱이가 큰 콩은 체 위에 남고, 작은 가루는 빠져나가요',magnet:'철 가루만 자석에 달라붙어요',water:'소금은 물에 녹아 거름종이를 빠져나가고, 모래는 남아요',evap:'물이 증발하니 하얀 소금 알갱이가 다시 나타났어요'}[v]; },
  step(S,dt,got){ S.at+=dt; for(const p of S.P) if(p.tx!=null){ p.x=ease(p.x,p.tx,dt*3); p.y=ease(p.y,p.ty,dt*3); }
    if(S.at>1&&S.act){ got({sieve:'sieve',magnet:'magnet',water:'dissolve',evap:'evap'}[S.act]); S.act=null; } },
  draw(g,S,W,H){ bg(g,W,H); /* 쟁반 */ g.fillStyle='#6b5038'; g.beginPath(); g.ellipse(320,155,128,50,0,0,7); g.fill(); g.fillStyle='#8a6a4a'; g.beginPath(); g.ellipse(320,150,120,44,0,0,7); g.fill();
    const lbs=[['bean','🧺 체 위'],['iron','🧲 자석'],['sand','📄 거름종이'],['salt','🍽️ 증발 접시']];
    for(const [k,t] of lbs){ const [x,y]=SPOT[k]; g.fillStyle='rgba(255,255,255,.12)'; rr(g,x-58,y-58,116,62,10); g.fill(); tx(g,t,x,y+24,13,'#E6F7EE','center'); }
    if(S.did.magnet){ const [x,y]=SPOT.iron; g.fillStyle='#d64541'; g.fillRect(x-30,y-82,30,22); g.fillStyle='#3d6fd6'; g.fillRect(x,y-82,30,22); }
    if(S.did.water){ const [x,y]=SPOT.salt; if(!S.did.evap){ g.fillStyle='rgba(120,190,240,.55)'; rr(g,x-40,y-46,80,36,8); g.fill(); tx(g,'소금물',x,y-22,13,'#fff','center'); } }
    for(const p of S.P){ if(p.gone===1) continue; const [c,r]=TY[p.k]; g.fillStyle=c; if(p.k==='bean'){ g.beginPath(); g.ellipse(p.x,p.y,r*.8,r*.6,0,0,7); g.fill(); } else g.fillRect(p.x-r/2,p.y-r/2,r,r); }
    tx(g,S.msg,320,40,17,'#FFE7A8','center');
    const legend=[['bean','콩'],['iron','철 가루'],['sand','모래'],['salt','소금']]; legend.forEach(([k,t],i)=>{ g.fillStyle=TY[k][0]; g.fillRect(30+i*90,70,12,12); tx(g,t,48+i*90,81,13,'#CFE8D8','left',400); }); },
  find:[['sieve','🧺 체로 콩 나누기'],['magnet','🧲 자석으로 철 가루 나누기'],['dissolve','💧 물에 녹여 모래 거르기'],['evap','🔥 증발시켜 소금 얻기 (보너스)']], need:3,
  rows:[['🧺 체로 치기','알갱이 크기','sieve','크기가 큰 <b>콩</b>은 체 위에 남았어요.'],['🧲 자석 대기','자석에 붙는 성질','magnet','<b>철 가루</b>만 자석에 붙어 나뉘었어요.'],
    ['💧 물에 녹여 거르기','물에 녹는 성질','dissolve','<b>소금</b>은 물에 녹아 빠져나가고 <b>모래</b>는 거름종이에 남았어요.'],['🔥 증발시키기','다시 얻기','evap','물을 증발시키니 <b>소금</b>이 다시 나왔어요.','이번엔 못 했어요. 다음엔 🔥 증발까지 해 보세요.']],
  say:'섞인 것은 <b>알갱이 크기·자석에 붙는 성질·물에 녹는 성질</b>처럼 서로 다른 성질을 이용하면 나눌 수 있단다. 염전에서 바닷물을 증발시켜 소금을 얻는 것도 같은 원리니라.',
  concl:{t:'알갱이 크기가 다르면 {0}로 나누고, 철이 섞여 있으면 {1}으로 나눠요. 소금은 물에 녹여 거른 뒤 물을 증발시켜 얻어요.',o:[['체','자석','물'],['자석','체','불']],a:['체','자석'],h:['콩처럼 큰 알갱이를 걸러 낸 도구는?','철 가루를 끌어당긴 것은 무엇이었나요?']} }; })());

/* ========== 🍬 5학년 물 온도와 녹는 양 ========== */
RUN.dissolve=mkExp((()=>{ const TEMP=[10,30,60], MAX={alum:[2,4,9],salt:[7,7,8]}, NM={alum:'백반',salt:'소금'};
  const init=()=>({tp:0,sub:'alum',n:0,stir:0,t:0,rec:{},msg:'숟가락으로 한 번씩 넣고 저어 보세요'});
  return {k:'dissolve', q:'물의 양이 같을 때, <b>따뜻한 물</b>에 백반을 녹이면 차가운 물보다 어떻게 될까요?',
  pred:[['a','더 많이 녹는다'],['b','더 적게 녹는다'],['c','똑같이 녹는다']], ans:'a',
  help:'🥄 물 온도와 녹일 것을 고르고, 한 숟가락씩 넣어 저어 보세요 (온도나 물질을 바꾸면 새 물로 바뀌어요)', init,
  ctrl:S=>row(...TEMP.map((t,i)=>btn('t:'+i,['🧊','💧','♨️'][i]+` ${t}°C 물`,S.tp===i)))+row(btn('s:alum','⚪ 백반',S.sub==='alum'),btn('s:salt','🧂 소금',S.sub==='salt'),btn('add','🥄 넣고 젓기'),btn('re','🔄 새 물')),
  act(S,v){ if(v.startsWith('t:')){ S.tp=+v.slice(2); S.n=0; } else if(v.startsWith('s:')){ S.sub=v.slice(2); S.n=0; } else if(v==='re') S.n=0;
    else if(v==='add'&&S.stir<=0){ S.n++; S.stir=1; } },
  step(S,dt,got){ S.t+=dt; if(S.stir>0){ S.stir-=dt; if(S.stir<=0){ const m=MAX[S.sub][S.tp];
      if(S.n>m){ const key=S.sub+S.tp; if(S.rec[key]==null) S.rec[key]=m; got('limit'); S.msg=`${S.n}숟가락째는 다 녹지 않고 바닥에 남아요! 이 물에는 ${m}숟가락까지 녹아요`;
        if([0,1,2].filter(i=>S.rec['alum'+i]!=null).length>=2) got('temp'); if([0,1,2].some(i=>S.rec['salt'+i]!=null)&&[0,1,2].some(i=>S.rec['alum'+i]!=null)) got('salt'); }
      else S.msg=`${S.n}숟가락 모두 녹았어요. 더 넣어 볼까요?`; } } },
  draw(g,S,W,H){ bg(g,W,H); const BX=90,BY=100,BW=170,BH=200, m=MAX[S.sub][S.tp], und=Math.max(0,S.n-m)-(S.stir>0&&S.n>m?1:0);
    const tc=['rgba(110,170,240,.7)','rgba(125,190,232,.7)','rgba(150,205,230,.7)'][S.tp]; g.fillStyle=tc; g.fillRect(BX+6,BY+50,BW-12,BH-54);
    if(S.tp===2) for(let i=0;i<4;i++){ const u=(S.t*.4+i/4)%1; g.fillStyle=`rgba(255,255,255,${.35*(1-u)})`; g.beginPath(); g.arc(BX+40+i*30+Math.sin(S.t*2+i)*6,BY+40-u*60,8+u*8,0,7); g.fill(); }
    if(S.stir>0){ g.strokeStyle='rgba(255,255,255,.5)'; g.lineWidth=2; for(let i=0;i<3;i++){ g.beginPath(); g.ellipse(BX+BW/2,BY+120+i*30,50-i*10,10,0,S.t*6+i,S.t*6+i+4); g.stroke(); }
      for(let i=0;i<14;i++){ g.fillStyle=`rgba(255,255,255,${S.stir})`; g.fillRect(BX+30+((i*29+S.t*80)%110),BY+60+((i*23)%120)+(1-S.stir)*30,4,4); } }
    g.fillStyle='#F4F4F4'; for(let i=0;i<und*8;i++) g.fillRect(BX+14+((i*17)%(BW-34)),BY+BH-10-Math.floor(i/8)*5-((i*7)%4),6,5);
    g.strokeStyle='rgba(220,240,255,.9)'; g.lineWidth=4; g.beginPath(); g.moveTo(BX,BY); g.lineTo(BX,BY+BH); g.lineTo(BX+BW,BY+BH); g.lineTo(BX+BW,BY); g.stroke();
    if(S.stir>0){ g.strokeStyle='#C9B793'; g.lineWidth=6; g.beginPath(); g.moveTo(BX+BW/2+Math.sin(S.t*8)*30,BY-20); g.lineTo(BX+BW/2+Math.sin(S.t*8)*40,BY+150); g.stroke(); }
    tx(g,`🌡️ ${TEMP[S.tp]}°C 물 · ${NM[S.sub]} ${S.n}숟가락`,24,40,22,'#FFE7A8'); tx(g,S.msg,24,68,15);
    panel(g,330,90,290,230,'📊 다 녹은 최대 숟가락 수'); ['alum','salt'].forEach((k,j)=>{ tx(g,NM[k],346,140+j*95,15,'#E6F7EE');
      TEMP.forEach((t,i)=>{ const v=S.rec[k+i], y=152+j*95+i*22; tx(g,`${t}°C`,346,y+12,12,'#9fbfb0','left',400); if(v!=null){ g.fillStyle=k==='alum'?'#F2B544':'#8FCB9B'; g.fillRect(392,y,v*22,14); tx(g,v+'',398+v*22,y+12,12,'#fff','left'); } else tx(g,'?',392,y+12,12,'#6f8f80','left',400); }); }); },
  find:[['limit','🥄 더 녹지 않고 남는 양 찾기'],['temp','🌡️ 백반을 두 가지 온도에서 비교'],['salt','🧂 소금도 재 보기 (보너스)']], need:2,
  rows:[['계속 넣고 젓기','녹는 양에는 한계가 있어요','limit','어느 만큼 넣으면 더 녹지 않고 <b>바닥에 남았어요</b>.'],
    ['백반: 차가운 물 vs 따뜻한 물','온도가 높을수록 많이 녹아요','temp','물의 온도가 <b>높을수록</b> 백반이 더 많이 녹았어요.'],
    ['소금도 재 보기','물질마다 달라요','salt','소금은 온도가 바뀌어도 녹는 양이 <b>별로 달라지지 않았어요</b>.','이번엔 못 했어요. 다음엔 🧂 소금도 재 보세요.']],
  say:'물에 녹는 양은 <b>물질마다 다르고</b>, 같은 물질도 <b>물의 온도</b>에 따라 달라진단다. 그래서 실험할 때는 물의 양처럼 다른 조건은 똑같이 맞추어야 하느니라.',
  concl:{t:'물의 양이 같을 때, 물의 온도가 {0} 백반이 더 많이 녹아요. 더 넣어도 녹지 않고 남는 것은 녹을 수 있는 양이 {1} 있기 때문이에요.',o:[['높을수록','낮을수록','같을수록'],['정해져','많이','없어']],a:['높을수록','정해져'],h:['60°C 물에서 더 많이 녹았나요, 10°C 물에서 더 많이 녹았나요?','계속 넣었더니 바닥에 남았지요?']} }; })());

/* ========== 🌡️ 5학년 따뜻한 물과 차가운 물 (열의 이동) ========== */
RUN.heat=mkExp((()=>{ const init=()=>({mode:'water',run:0,Th:70,Tc:15,t:0,gt:0,G:[],rod:0,cu:0,wd:0});
  return {k:'heat', q:'뜨거운 물이 든 컵을 <b>차가운 물</b>이 담긴 그릇에 넣으면 어떻게 될까요?',
  pred:[['a','뜨거운 물은 식고 차가운 물은 데워져 두 온도가 비슷해진다'],['b','두 물의 온도는 그대로다'],['c','차가운 물이 더 차가워진다']], ans:'a',
  help:'🌡️ 두 물을 맞대 보고, 막대 끝을 데워 열이 전해지는 모습도 봐요', init,
  ctrl:S=>row(btn('w','💧 뜨거운 컵 넣기',S.mode==='water'&&S.run),btn('r','🔥 구리·나무 막대 끝 데우기',S.mode==='rod'&&S.rod),btn('re','🔄 처음부터')),
  act(S,v){ if(v==='re'){ Object.assign(S,init()); return; } if(v==='w'){ Object.assign(S,init(),{mode:'water',run:1}); } if(v==='r'){ S.mode='rod'; S.rod=1; S.cu=0; S.wd=0; } },
  step(S,dt,got){ S.t+=dt; if(S.mode==='water'&&S.run){ const d=(S.Th-S.Tc)*.14*dt; S.Th-=d; S.Tc+=d; if(70-S.Th>8) got('move'); if(S.Th-S.Tc<2) got('meet');
      S.gt+=dt; if(S.gt>.25){ S.gt=0; S.G.push([S.Th,S.Tc]); if(S.G.length>200) S.G.shift(); } }
    if(S.mode==='rod'&&S.rod){ S.cu=Math.min(1,S.cu+dt*.12); S.wd=Math.min(.18,S.wd+dt*.012); if(S.cu>.85){ got('cond'); got('wood'); } } },
  draw(g,S,W,H){ bg(g,W,H);
    if(S.mode==='water'){ g.fillStyle='rgba(110,170,240,.65)'; rr(g,60,150,260,150,14); g.fill(); g.strokeStyle='#cfe8ff'; g.lineWidth=3; g.stroke();
      const hc=S.Th>45?'rgba(240,120,90,.8)':'rgba(230,170,120,.8)'; if(S.run){ g.fillStyle=hc; rr(g,140,120,100,170,10); g.fill(); g.strokeStyle='#ffe0cc'; g.stroke();
        for(let i=0;i<5;i++){ const a=(S.t*.8+i/5)%1, x=240+a*60; g.fillStyle=`rgba(255,180,120,${1-a})`; g.beginPath(); g.moveTo(x,200+i*14); g.lineTo(x-10,195+i*14); g.lineTo(x-10,205+i*14); g.fill(); } }
      else { tx(g,'💧 뜨거운 컵 넣기를 눌러요',190,230,16,'#fff','center'); }
      tx(g,`♨️ 컵 속 뜨거운 물 ${Math.round(S.Th)}°C`,24,40,19,'#FFB38A'); tx(g,`🧊 바깥 차가운 물 ${Math.round(S.Tc)}°C`,24,66,19,'#9FD0FF');
      const GX=350,GY=50,GW=260,GH=230; panel(g,GX-10,GY-30,GW+20,GH+66,'📈 두 물의 온도'); const yv=v=>GY+GH-v/80*GH;
      g.strokeStyle='rgba(255,255,255,.15)'; g.lineWidth=1; for(const v of[20,40,60]){ g.beginPath(); g.moveTo(GX+24,yv(v)); g.lineTo(GX+GW,yv(v)); g.stroke(); tx(g,v+'°',GX,yv(v)+4,12,'#9fbfb0','left',400); }
      [[0,'#FF8A65'],[1,'#64B5F6']].forEach(([j,c])=>{ g.strokeStyle=c; g.lineWidth=3; g.beginPath(); S.G.forEach((p,i)=>{ const x=GX+24+i/199*(GW-24); i?g.lineTo(x,yv(p[j])):g.moveTo(x,yv(p[j])); }); g.stroke(); });
      tx(g,'시간 →',GX+GW-44,GY+GH+20,12,'#9fbfb0','left',400); }
    else{ const rod=(y,name,k,col)=>{ for(let i=0;i<10;i++){ const h=Math.max(0,Math.min(1,k*12-i*1.1)); g.fillStyle=h>.5?'#E84C6A':'#4A90D9'; g.fillRect(150+i*42,y,38,26); }
        g.strokeStyle=col; g.lineWidth=3; g.strokeRect(148,y-2,422,30); tx(g,name,24,y+20,16,'#E6F7EE'); };
      rod(140,'구리 막대',S.cu,'#C87533'); rod(230,'나무 막대',S.wd,'#8A5A38');
      if(S.rod){ for(const y of[140,230]){ const f=Math.sin(S.t*20)*3; const gr=g.createRadialGradient(150,y+44,2,150,y+30,30); gr.addColorStop(0,'#fff6c8'); gr.addColorStop(.5,'#ffb347'); gr.addColorStop(1,'rgba(255,90,40,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(136,y+56); g.quadraticCurveTo(150,y+10+f,164,y+56); g.fill(); } }
      tx(g,'막대에 붙인 색 스티커는 따뜻해지면 파랑 → 분홍으로 바뀌어요',24,40,16,'#FFE7A8'); tx(g,S.rod?'열이 뜨거운 끝에서 차가운 쪽으로 이동해요':'🔥 막대 끝 데우기를 눌러요',24,66,15); } },
  find:[['move','♨️ 뜨거운 물은 식고 차가운 물은 데워져요'],['meet','🤝 두 온도가 같아져요'],['cond','🥄 구리 막대에 열이 전해져요'],['wood','🪵 나무는 잘 안 전해져요 (보너스)']], need:3,
  rows:[['뜨거운 컵을 차가운 물에','열의 이동','move','뜨거운 물의 온도는 <b>내려가고</b> 차가운 물의 온도는 <b>올라갔어요</b>.'],
    ['계속 두기','온도가 같아져요','meet','시간이 지나자 두 물의 온도가 <b>같아졌어요</b>.'],
    ['구리 막대 끝 데우기','고체에서 열의 이동(전도)','cond','데운 끝에서 먼 쪽으로 열이 <b>차례로</b> 전해졌어요.'],
    ['구리 vs 나무','물질마다 달라요','wood','<b>나무</b>는 구리보다 열이 훨씬 느리게 전해졌어요.','이번엔 못 봤어요.']],
  say:'열은 언제나 <b>온도가 높은 곳에서 낮은 곳으로</b> 이동한단다. 그래서 냄비는 열이 잘 전해지는 금속으로, 손잡이는 열이 잘 안 전해지는 나무나 플라스틱으로 만드느니라.',
  concl:{t:'열은 온도가 {0} 곳에서 낮은 곳으로 이동해요. 구리 막대는 나무 막대보다 열이 {1} 전해져요.',o:[['높은','낮은','같은'],['빨리','느리게','전혀 안']],a:['높은','빨리'],h:['뜨거운 물에서 차가운 물로 열이 갔지요?','구리 막대 스티커가 더 빨리 분홍으로 바뀌었어요.']} }; })());

/* ========== 💡 6학년 전구 밝기와 전지 ========== */
RUN.circuit=mkExp((()=>({k:'circuit', q:'전지 두 개를 <b>한 줄로 이어(직렬)</b> 연결하면 전구는 어떻게 될까요?',
  pred:[['a','전지 한 개일 때보다 더 밝아진다'],['b','더 어두워진다'],['c','불이 꺼진다']], ans:'a',
  help:'💡 스위치를 켜고, 전지 개수와 연결 방법을 바꿔 보세요',
  init:()=>({n:1,c:'s',sw:0,t:0,b:0}),
  ctrl:S=>row(btn('sw',S.sw?'🔌 스위치 끄기':'🔌 스위치 켜기',S.sw),btn('n:1','🔋 전지 1개',S.n===1),btn('n:2','🔋🔋 전지 2개',S.n===2))+(S.n===2?row(btn('c:s','➖ 한 줄로 (직렬)',S.c==='s'),btn('c:p','🟰 나란히 (병렬)',S.c==='p')):''),
  act(S,v){ if(v==='sw') S.sw=!S.sw; else if(v.startsWith('n:')) S.n=+v.slice(2); else S.c=v.slice(2); },
  step(S,dt,got){ S.t+=dt; const B=S.sw?(S.n===2&&S.c==='s'?2:1):0; S.b=ease(S.b,B,dt*6); if(Math.abs(S.b-B)<.05&&S.sw){ got('on'); if(B===2) got('series'); if(S.n===2&&S.c==='p') got('parallel'); } },
  draw(g,S,W,H){ bg(g,W,H); const L=110,R=470,T=110,Bt=290; g.strokeStyle=S.sw?'#F2B544':'#9aa3ad'; g.lineWidth=6;
    g.beginPath(); g.moveTo(L,T); g.lineTo(250,T); g.moveTo(330,T); g.lineTo(R,T); g.lineTo(R,176); g.moveTo(R,224); g.lineTo(R,Bt); g.lineTo(L,Bt); g.lineTo(L,T); g.stroke();
    /* 전구 */ const bx=290,by=T; if(S.b>.02){ const gr=g.createRadialGradient(bx,by-10,4,bx,by-10,40+S.b*50); gr.addColorStop(0,`rgba(255,240,170,${.5+S.b*.25})`); gr.addColorStop(1,'rgba(255,220,120,0)'); g.fillStyle=gr; g.beginPath(); g.arc(bx,by-10,40+S.b*50,0,7); g.fill(); }
    g.fillStyle=S.b>.02?`rgb(255,${230+S.b*12},${130+S.b*50})`:'#cfd6dd'; g.beginPath(); g.arc(bx,by-14,26,0,7); g.fill(); g.fillStyle='#8a8f98'; g.fillRect(bx-14,by+8,28,16); tx(g,'전구',bx,by+46,13,'#fff','center');
    /* 스위치 */ const sx=R,sy=200; g.fillStyle='#23332d'; g.fillRect(sx-8,sy-26,16,52); g.strokeStyle='#e6e6e6'; g.lineWidth=6; g.beginPath(); g.moveTo(sx,sy+24); g.lineTo(S.sw?sx:sx+28,S.sw?sy-24:sy-16); g.stroke(); g.fillStyle='#e6e6e6'; g.beginPath(); g.arc(sx,sy+24,6,0,7); g.arc(sx,sy-24,5,0,7); g.fill(); tx(g,'스위치',sx+20,sy+48,13,'#fff','left');
    /* 전지 */ const bat=(x,y)=>{ g.fillStyle='#2C3140'; rr(g,x,y-16,70,32,6); g.fill(); g.fillStyle='#F2B544'; g.fillRect(x+50,y-16,20,32); g.fillStyle='#aaa'; g.fillRect(x+70,y-6,6,12); tx(g,'+',x+60,y+6,16,'#2C3140','center'); tx(g,'−',x+14,y+6,16,'#fff','center'); };
    g.fillStyle='#23332d'; if(S.n===1){ g.fillRect(250,Bt-20,90,40); bat(255,Bt); }
    else if(S.c==='s'){ g.fillRect(210,Bt-20,170,40); bat(215,Bt); bat(295,Bt); }
    else { g.fillRect(250,Bt-60,90,80); g.strokeStyle=S.sw?'#F2B544':'#9aa3ad'; g.lineWidth=4; g.beginPath(); g.moveTo(240,Bt); g.lineTo(240,Bt-40); g.lineTo(252,Bt-40); g.moveTo(330,Bt-40); g.lineTo(345,Bt-40); g.lineTo(345,Bt); g.stroke(); bat(255,Bt); bat(255,Bt-40); }
    tx(g,S.n===1?'전지 1개':S.c==='s'?'전지 2개 · 한 줄로(직렬)':'전지 2개 · 나란히(병렬)',290,Bt+46,14,'#fff','center');
    if(S.sw) for(let i=0;i<8;i++){ const u=((S.t*(.25+S.b*.2))+i/8)%1, per=2*(R-L)+2*(Bt-T); let d=u*per, x,y; if(d<R-L){ x=L+d; y=T; } else if((d-=R-L)<Bt-T){ x=R; y=T+d; } else if((d-=Bt-T)<R-L){ x=R-d; y=Bt; } else { d-=R-L; x=L; y=Bt-d; } g.fillStyle='#FFE08A'; g.beginPath(); g.arc(x,y,4,0,7); g.fill(); }
    tx(g,`💡 밝기 ${'★'.repeat(Math.round(S.b*2))||'꺼짐'}`,24,40,22,'#FFE7A8'); tx(g,!S.sw?'스위치가 열려 있어 전기가 흐르지 않아요':S.n===2&&S.c==='s'?'전지를 한 줄로 이으니 더 밝아요!':S.n===2?'나란히 이으니 밝기는 1개일 때와 비슷해요 (대신 더 오래가요)':'전기가 회로를 따라 흘러 불이 켜졌어요',24,66,15);
    panel(g,530,20,96,120); tx(g,'밝기',578,46,13,'#CFF5E0','center'); g.fillStyle='#555'; g.fillRect(560,56,36,74); g.fillStyle='#F2B544'; g.fillRect(560,130-S.b*37,36,S.b*37); },
  find:[['on','🔌 회로가 이어지면 불이 켜져요'],['series','➖ 직렬로 이으면 더 밝아요'],['parallel','🟰 병렬로 이으면 밝기가 비슷해요']], need:3,
  rows:[['스위치 켜기','전기 회로','on','끊어진 곳 없이 <b>이어지니</b> 불이 켜졌어요.'],['전지 2개 한 줄로(직렬)','더 밝아요','series','전지 1개일 때보다 전구가 <b>더 밝았어요</b>.'],['전지 2개 나란히(병렬)','밝기 비슷, 더 오래','parallel','밝기는 1개일 때와 <b>비슷했어요</b>. 대신 전지를 더 오래 쓸 수 있어요.']],
  say:'전기는 전지·전선·전구·스위치가 <b>끊어진 곳 없이 이어진 길(전기 회로)</b>을 따라 흐른단다. 전지를 직렬로 이으면 전구가 더 밝지만 전지가 빨리 닳고, 병렬로 이으면 오래 쓸 수 있느니라.',
  concl:{t:'전기 회로는 끊어진 곳 없이 {0} 전구에 불이 켜져요. 전지 두 개를 {1}로 연결하면 전구가 더 밝아요.',o:[['이어져야','끊어져야','젖어야'],['직렬','병렬','거꾸로']],a:['이어져야','직렬'],h:['스위치를 켜서 길이 이어졌을 때 불이 켜졌지요?','한 줄로 이었을 때 더 밝았어요.']} }))());

/* ========== 🌙 6학년 날짜에 따른 달 모양 ========== */
RUN.moon=mkExp((()=>{ const nm=a=>a<1.5||a>28.8?['삭','달이 해와 같은 쪽에 있어 보이지 않아요']:a>=1.5&&a<5?['초승달','저녁에 서쪽 하늘에 잠깐 보여요']:a>=6.5&&a<9.5?['상현달','오른쪽 반이 밝은 반달이에요']:a>=14&&a<17?['보름달','둥근 달이 밤새 보여요']:a>=21&&a<24?['하현달','왼쪽 반이 밝은 반달이에요']:a>=25.5&&a<=28.8?['그믐달','새벽에 동쪽 하늘에 보여요']:[a<15?'점점 차오르는 달':'점점 기우는 달',a<15?'밝은 부분이 점점 커져요':'밝은 부분이 점점 작아져요'];
  return {k:'moon', q:'달의 모양은 날마다 조금씩 바뀌어요. 같은 모양의 달은 <b>약 며칠마다</b> 다시 보일까요?',
  pred:[['a','약 30일(한 달)마다'],['b','약 7일(일주일)마다'],['c','약 1년마다']], ans:'a',
  help:'🌙 날짜를 바꿔 가며 달의 위치와 모양을 살펴보세요',
  init:()=>({a:3,ta:3,seen:{}}), after(S){ const r=$L('[data-xr]'); if(r) r.value=Math.round(S.ta); },
  ctrl:S=>`<div class="lbRow"><input type="range" min="1" max="29" step="1" value="3" data-xr style="flex:1;accent-color:#2F5A4E;min-height:40px"></div>`+row(btn('d:-1','◀ 하루 전'),btn('d:1','하루 뒤 ▶'),btn('d:4','⏩ 4일 뒤')),
  act(S,v){ if(v.startsWith('r:')) S.ta=+v.slice(2); else { S.ta=((S.ta-1+(+v.slice(2)))%29+29)%29+1; const r=$L('[data-xr]'); if(r) r.value=S.ta; } },
  step(S,dt,got){ let d=S.ta-S.a; S.a+=d*Math.min(1,dt*5); const n=nm(S.a)[0]; if(Math.abs(d)<.2){ if(n==='초승달') got('cres'); if(n==='상현달') got('half'); if(n==='보름달') got('full'); if(n==='하현달'||n==='그믐달') got('wane'); } },
  draw(g,S,W,H){ g.fillStyle='#101a2e'; g.fillRect(0,0,W,H); for(let i=0;i<60;i++){ g.fillStyle=`rgba(255,255,255,${.3+(i%3)*.2})`; g.fillRect((i*97)%W,(i*53)%H,2,2); }
    const th=S.a/29.5*Math.PI*2, CX=170,CY=200,R=105;
    panel(g,20,70,300,270,'위에서 본 모습 (해는 오른쪽)'); for(let i=0;i<4;i++){ tx(g,'→',300,130+i*50,18,'#FFD28A','center'); }
    g.strokeStyle='rgba(255,255,255,.25)'; g.setLineDash([4,5]); g.beginPath(); g.arc(CX,CY,R,0,7); g.stroke(); g.setLineDash([]);
    g.fillStyle='#4F86C6'; g.beginPath(); g.arc(CX,CY,20,0,7); g.fill(); g.fillStyle='#1d2f50'; g.beginPath(); g.arc(CX,CY,20,Math.PI/2,Math.PI*1.5); g.fill(); tx(g,'지구',CX,CY+38,12,'#fff','center');
    const mx=CX+Math.cos(th)*R, my=CY-Math.sin(th)*R; g.fillStyle='#555'; g.beginPath(); g.arc(mx,my,12,0,7); g.fill(); g.fillStyle='#F3EFD8'; g.beginPath(); g.arc(mx,my,12,-Math.PI/2,Math.PI/2); g.fill();
    /* 지구에서 본 달 */ const ox=480,oy=200,r=88; g.fillStyle='#2a3348'; g.beginPath(); g.arc(ox,oy,r,0,7); g.fill();
    const wax=S.a<14.75, c=Math.cos(th), lit='#F6F0D2'; g.save(); g.translate(ox,oy); if(!wax) g.scale(-1,1);
    g.fillStyle=lit; g.beginPath(); g.arc(0,0,r,-Math.PI/2,Math.PI/2); g.fill(); g.fillStyle=c>0?'#2a3348':lit; g.beginPath(); g.ellipse(0,0,Math.abs(c)*r+.5,r+.5,0,0,7); g.fill(); g.restore();
    const [n,d]=nm(S.a); tx(g,`🗓️ 음력 ${Math.round(S.a)}일`,350,46,20,'#FFE7A8'); tx(g,n,ox,oy+r+34,22,'#FFE7A8','center'); tx(g,d,ox,oy+r+56,13,'#CFE8D8','center'); },
  find:[['cres','🌒 초승달'],['half','🌓 상현달'],['full','🌕 보름달'],['wane','🌗 하현달이나 그믐달']], need:3,
  rows:[['음력 2~3일','초승달','cres','오른쪽이 가늘게 빛나는 <b>초승달</b>이었어요.'],['음력 7~8일','상현달','half','오른쪽 반이 밝은 <b>상현달</b>이었어요.'],['음력 15일','보름달','full','달이 해의 반대쪽에 있어 둥근 <b>보름달</b>이었어요.'],['음력 22~28일','하현달·그믐달','wane','이번엔 <b>왼쪽</b>이 밝아지며 점점 작아졌어요.']],
  say:'달은 스스로 빛을 내지 않고 <b>햇빛을 받아</b> 빛난단다. 달이 지구 둘레를 도는 동안 우리가 보는 밝은 부분이 바뀌어서, 초승달 → 상현달 → 보름달 → 하현달 → 그믐달 순서로 <b>약 30일마다</b> 되풀이되느니라.',
  concl:{t:'달의 모양은 초승달 → {0} → 보름달 → 하현달 → 그믐달 순서로 바뀌고, 약 {1}일마다 되풀이돼요.',o:[['상현달','그믐달','하현달'],['30','7','365']],a:['상현달','30'],h:['초승달 다음, 오른쪽 반이 밝은 반달의 이름은?','음력 1일부터 다시 1일까지 며칠쯤 걸렸나요?']} }; })());

/* ========== ⭐ 특별: 장영실의 자격루 물시계 ========== */
RUN.clock=mkExp((()=>{ const ZI='자축인묘진사오미신유술해';
  return {k:'clock', q:'장영실이 만든 <b>자격루</b>는 무엇을 이용해 시간을 알았을까요?',
  pred:[['a','일정하게 흘러내린 물이 통에 차오르는 높이'],['b','해가 만드는 그림자의 방향'],['c','모래가 떨어지는 소리']], ans:'a',
  help:'💧 물을 흘려보내고, 구멍 크기를 바꿔 보세요',
  init:()=>({f:0,H:0,mk:0,ball:-1,strike:0,t:0,hr:0,flows:{}}),
  ctrl:S=>row(btn('f:0','⏸️ 멈춤',S.f===0),btn('f:1','💧 구멍 작게',S.f===1),btn('f:2','💧💧 구멍 크게',S.f===2),btn('re','🔄 처음부터')),
  act(S,v){ if(v==='re'){ Object.assign(S,{f:0,H:0,mk:0,ball:-1,strike:0,hr:0,flows:{}}); return; } S.f=+v.slice(2); },
  step(S,dt,got){ S.t+=dt; const rate=[0,.035,.08][S.f]; S.H+=rate*dt; if(S.H>.08) got('rise');
    const nextMk=(S.mk+1)*.25; if(S.H>=nextMk){ S.mk++; S.ball=0; S.hr=(S.hr+1)%12; S.flows[S.f]=1; if(S.flows[1]&&S.flows[2]) got('speed'); }
    if(S.ball>=0){ S.ball+=dt*.8; if(S.ball>=1){ S.ball=-1; S.strike=1; SFX.pop&&SFX.pop(); got('ball'); } }
    if(S.strike>0) S.strike-=dt*1.5; if(S.H>=1){ S.H=0; S.mk=0; } },
  draw(g,S,W,H){ bg(g,W,H); g.fillStyle='#8A5A38'; g.fillRect(20,152,90,178); g.fillRect(120,190,80,140); g.fillRect(210,222,70,108);
    const jar=(x,y,w,h,lv)=>{ g.fillStyle='#3F7A6A'; rr(g,x,y,w,h,10); g.fill(); g.fillStyle='rgba(110,190,240,.85)'; g.fillRect(x+6,y+h*(1-lv)+4,w-12,h*lv-8); };
    jar(28,96,74,56,.9); jar(126,140,68,50,.8); jar(214,178,62,44,.7);
    if(S.f){ g.strokeStyle='rgba(120,200,250,.9)'; g.lineWidth=S.f*2; g.beginPath(); g.moveTo(102,134); g.quadraticCurveTo(118,136,132,150); g.moveTo(194,176); g.quadraticCurveTo(208,178,220,188); g.moveTo(276,206); g.quadraticCurveTo(300,196,322,226); g.stroke(); }
    /* 받는 통(수수호)과 잣대 */ const RX=300,RY=200,RW=60,RH=120; g.fillStyle='#3F7A6A'; rr(g,RX,RY,RW,RH,8); g.fill(); g.fillStyle='rgba(110,190,240,.85)'; const wl=RY+RH-6-S.H*(RH-20); g.fillRect(RX+6,wl,RW-12,RY+RH-6-wl);
    g.fillStyle='#E8D9A8'; g.fillRect(RX+RW/2-5,wl-96,10,96); for(let i=1;i<=4;i++){ const y=RY+RH-6-i*.25*(RH-20); g.fillStyle='#FFD28A'; g.fillRect(RX+RW,y-2,14,4); }
    tx(g,'받는 통',RX+RW/2,RY+RH+18,12,'#fff','center'); tx(g,'잣대',RX+RW/2,wl-102,12,'#FFE7A8','center');
    /* 구슬 길과 인형 */ g.strokeStyle='#C9A45C'; g.lineWidth=5; g.beginPath(); g.moveTo(376,180); g.lineTo(520,226); g.stroke();
    if(S.ball>=0){ g.fillStyle='#d9d9d9'; g.beginPath(); g.arc(376+S.ball*144,171+S.ball*46,9,0,7); g.fill(); }
    g.fillStyle='#7A2A20'; rr(g,525,170,60,110,12); g.fill(); g.fillStyle='#F6D7B8'; g.beginPath(); g.arc(555,160,20,0,7); g.fill(); g.fillStyle='#2B2A33'; g.fillRect(538,138,34,10);
    const arm=S.strike>0?-.9*S.strike:0; g.save(); g.translate(575,190); g.rotate(arm); g.strokeStyle='#F6D7B8'; g.lineWidth=8; g.beginPath(); g.moveTo(0,0); g.lineTo(28,-10); g.stroke(); g.restore();
    g.fillStyle='#C9A45C'; g.beginPath(); g.moveTo(600,170); g.lineTo(630,170); g.lineTo(625,205); g.lineTo(605,205); g.fill(); if(S.strike>0){ tx(g,'댕~',615,150,20,'#FFE7A8','center'); }
    tx(g,'인형',555,300,12,'#fff','center'); tx(g,'종',615,222,12,'#fff','center');
    tx(g,`🕰️ 지금은 ${ZI[S.hr]}시`,24,40,22,'#FFE7A8'); tx(g,S.f?'위 항아리에서 물이 일정하게 흘러 받는 통이 차올라요':'💧 물을 흘려보내 보세요',24,66,15); },
  find:[['rise','💧 받는 통이 차오르며 잣대가 떠올라요'],['ball','🔔 구슬이 굴러 인형이 종을 쳐요'],['speed','⏱️ 구멍 크기를 바꾸면 빠르기가 달라져요']], need:3,
  rows:[['물 흘려보내기','일정한 흐름','rise','물이 일정하게 흘러 받는 통이 <b>차오르고</b> 잣대가 떠올랐어요.'],['잣대가 눈금에 닿으면','저절로 알림','ball','구슬이 굴러가 <b>인형</b>이 종을 쳐서 시각을 알렸어요.'],['구멍 크기 바꾸기','정확한 시계의 비밀','speed','구멍이 크면 빨리 차서 시계가 빨라져요. 그래서 물이 <b>늘 일정하게</b> 흘러야 해요.']],
  say:'자격루는 <b>1434년</b> 세종대왕의 명으로 내가 만든 물시계란다. 물이 일정하게 흐르도록 항아리를 여러 단으로 놓았고, 때가 되면 구슬이 굴러 <b>인형이 종·북·징을 쳐서</b> 사람이 지키지 않아도 시각을 알려 주었느니라.',
  concl:{t:'자격루는 물이 {0} 흘러 통에 차오르는 높이로 시간을 재고, 때가 되면 {1}이 종을 쳐서 시각을 알려 줘요.',o:[['일정하게','멈췄다가','거꾸로'],['인형','사람','새']],a:['일정하게','인형'],h:['구멍 크기가 바뀌면 시계가 어떻게 되었나요?','종을 친 것은 무엇이었나요?']},
  note:'자격루(自擊漏): 스스로(自) 쳐서(擊) 알리는 물시계(漏)라는 뜻이에요.' }; })());
};
