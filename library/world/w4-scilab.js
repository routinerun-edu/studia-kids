/* ===== ⚙️ 장영실의 실험 공방 (과학실 뒤쪽 왼편 실험 책상) =====
   실험 한 판: ① 예상하기 → ② 조건 바꾸기 → ③ 결과 보기 → ④ 정리하기 (5분 안쪽).
   보상: 실험 노트 도장(처음 끝낼 때 경험치 15, 다시 하면 5·하루 3번), 도장 8개 = 칭호 '꼬마 장영실' + 💎2.
   특별 실험 '자격루 물시계'는 도장 4개부터. 기록: lib3d-lab {done:{k:날짜}, rd:{d,n}, title}
   2022 개정 초등 과학 기준(검정교과서라 단원명·학년은 학교마다 조금 달라요 → 화면엔 '주로 ○학년').
   index.html 큰 블록 끝에서 W4LAB({lab,SCP,add,B,label,hitBox,walkTo,me,SFX,xpAdd,qGem}) 로 불러요. */
window.W4LAB=function(ctx){
const {lab,SCP,add,B,label,hitBox,walkTo,me,SFX,xpAdd,qGem}=ctx; if(/dbg=1/.test(location.search)) window.__labCtx=ctx;
const LABK='lib3d-lab';
const labLoad=()=>{ let s; try{ s=JSON.parse(localStorage.getItem(LABK)||'{}'); }catch(e){ s={}; } return Object.assign({done:{},rd:{d:'',n:0},title:0},s); };
const labSave=s=>{ try{ localStorage.setItem(LABK,JSON.stringify(s)); }catch(e){} };
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

/* 실험 목록: ready 인 것만 지금 할 수 있어요 (시범: 물의 상태 변화) */
const EXP=[
 {k:'magnet',g:3,ic:'🧲',n:'자석에 붙는 물건'},
 {k:'shadow',g:3,ic:'🔦',n:'그림자 크기 바꾸기'},
 {k:'water', g:4,ic:'💧',n:'물의 상태 변화',ready:1},
 {k:'mix',   g:4,ic:'🧂',n:'섞인 것 나누기'},
 {k:'dissolve',g:5,ic:'🍬',n:'물 온도와 녹는 양'},
 {k:'heat',  g:5,ic:'🌡️',n:'따뜻한 물과 차가운 물'},
 {k:'circuit',g:6,ic:'💡',n:'전구 밝기와 전지'},
 {k:'moon',  g:6,ic:'🌙',n:'날짜에 따른 달 모양'},
 {k:'clock', g:0,ic:'⭐',n:'장영실의 자격루 물시계',special:1}];
const NORM=EXP.filter(e=>!e.special);

/* ---------- 3D: 나무 실험 책상 ---------- */
const DX=-6.2, DZ=-4.4, desk=new THREE.Group(); desk.position.set(DX,0,DZ); lab.add(desk);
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
const hb=hitBox(lab,3.1,2.2,1.6,DX,1,DZ,()=>walkTo([[-1.6,-2.4],[DX+.6,-2.5]],()=>{ me.rotation.y=Math.PI; labOpen(); }),SCP); hb.userData.lbl='⚙️ 실험 공방 들어가기';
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
.lbStamp b{font-size:44px;line-height:1.1}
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
   <div class="lbGrid">${EXP.map(e=>{ const open=e.ready, done=S.done[e.k], lockTxt=e.special?(n>=4?'🛠️ 곧 열려요':'🔒 도장 4개부터'):'🛠️ 곧 열려요';
     return `<button class="lbCard ${open?'go2':'lock'}" ${open?`data-lx="${e.k}"`:'disabled'}>${done?'<span class="stp">참잘</span>':''}<b>${e.ic}</b>${e.n}<i>${e.special?'특별 실험':`주로 ${e.g}학년`}${open?(done?' · 다시 하기':' · 5분'):` · ${lockTxt}`}</i></button>`; }).join('')}</div>
   <div style="font-size:12px;color:#8A7A60">2022 개정 초등 과학 기준이에요. 교과서마다 단원 이름과 배우는 학년이 조금 다를 수 있어요.</div>`;
  md.classList.add('on'); SFX.pop&&SFX.pop(); }
md.addEventListener('click',e=>{ const b=e.target.closest('[data-lx]'); if(b){ SFX.pop&&SFX.pop(); if(b.dataset.lx==='water') WATER.start(); } });
window.labOpen=labOpen;

/* ---------- 공통 단계 틀 ---------- */
const STEPS=['🤔 예상하기','🎛️ 바꿔 보기','👀 결과 보기','📝 정리하기'];
const stepBar=i=>`<div class="lbSteps">${STEPS.map((t,j)=>`<span class="${j===i?'on':j<i?'ok':''}">${j<i?'✓ ':''}${t}</span>`).join('')}</div>`;

/* 실험을 끝냈을 때: 도장·경험치·칭호 */
function labFinish(e){ const S=labLoad(), first=!S.done[e.k], d=today(); let xp=0, msg='';
  if(first){ S.done[e.k]=d; xp=typeof xpAdd==='function'?xpAdd('learn:lab-'+e.k,15,'실험'):0; }
  else{ if(S.rd.d!==d) S.rd={d,n:0}; if(S.rd.n<3){ xp=typeof xpAdd==='function'?xpAdd('learn:labr'+S.rd.n,5,'실험'):0; S.rd.n++; } }
  const n=NORM.filter(x=>S.done[x.k]).length;
  if(n>=8&&!S.title){ S.title=1; if(typeof qGem==='function') qGem(2,'꼬마 장영실 칭호'); msg=`<div class="lbSay"><b>🏅</b><div>실험 노트 도장 8개를 모두 모았어요! 칭호 <b>'꼬마 장영실'</b>과 💎 2개를 받았어요.</div></div>`; }
  labSave(S); SFX.stamp&&SFX.stamp();
  return `<div class="lbStamp"><b>${e.ic}</b>참 잘했어요<span style="font-size:13px">${e.n}</span></div>
   <div style="text-align:center;font:700 15px 'Gowun Dodum',sans-serif;color:#2F5A4E">${first?'실험 노트에 새 도장을 찍었어요!':'다시 해 봐도 멋져요!'} ${xp?`경험치 +${xp}`:(first?'':S.rd.n>=3?'(다시 하기 경험치는 하루 3번까지)':'')} · 도장 ${n}/8</div>${msg}`; }

/* ---------- 실험 그림(캔버스) 엔진 ---------- */
const SIM={raf:0,stop(){ cancelAnimationFrame(this.raf); this.raf=0; },
  run(cv,step,draw){ this.stop(); const g=cv.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2)*1.5; const W=640,H=360; cv.width=W*dpr; cv.height=H*dpr; g.setTransform(dpr,0,0,dpr,0,0);
    let last=performance.now(); const loop=now=>{ if(!md.classList.contains('on')){ this.raf=0; return; } let dt=Math.min(.5,(now-last)/1000); last=now; while(dt>0){ const h=Math.min(.05,dt); step(h); dt-=h; } /* 느린 기기에서도 실험 시간은 같게 */ g.clearRect(0,0,W,H); draw(g,W,H); this.raf=requestAnimationFrame(loop); }; this.raf=requestAnimationFrame(loop); } };
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

/* ========== 💧 4학년 물의 상태 변화 ========== */
const WATER=(()=>{ const E=EXP.find(e=>e.k==='water');
  const PRED=[['a','얼음이 녹아 물이 되고, 더 데우면 보글보글 끓으며 물이 점점 줄어든다'],['b','얼음은 그대로 있고 점점 뜨거워지기만 한다'],['c','데울수록 물이 점점 늘어나 넘친다']];
  let pick=null, s=null, found=null;
  const FIND=[['melt','🧊→💧 녹았어요'],['boil','💧→♨️ 끓었어요'],['cond','♨️→💦 물방울이 맺혔어요'],['freeze','💧→🧊 다시 얼었어요 (보너스)']];
  function reset(){ s={h:0,T:-10,I:.6,Wt:0,lid:0,D:0,t:0,gt:0,graph:[],bub:[],stm:[],drops:[],boilT:0,frz0:null,meltSeen:0}; }
  function start(){ pick=null; found={}; reset(); s1(); }
  /* ① 예상하기 */
  function s1(){ SIM.stop(); $L('#labT').textContent=`${E.ic} ${E.n} · 주로 ${E.g}학년`;
    $L('#labB').innerHTML=`${stepBar(0)}
     <div class="lbQ">비커에 <b>얼음</b>을 넣고 알코올램프로 <b>계속 데우면</b> 어떻게 될까요?</div>
     ${PRED.map(([k,t])=>`<button class="lbOpt ${pick===k?'sel':''}" data-wp="${k}">${t}</button>`).join('')}
     <div class="lbNav"><button class="ghost" data-wb="list">실험 고르기</button><button class="go" data-wn="2" ${pick?'':'disabled'}>예상 정했어요 →</button></div>`; }
  /* ② 바꿔 보기 */
  function s2(){ $L('#labB').innerHTML=`${stepBar(1)}
     <canvas class="lbCv" id="wCv"></canvas>
     <div style="font:700 14px 'Gowun Dodum',sans-serif;color:#5A5348">🔥 불 세기와 뚜껑을 바꿔 보세요</div>
     <div class="lbRow" id="wHeat"><button data-wh="-1">❄️ 차갑게</button><button data-wh="0">⏸️ 끄기</button><button data-wh="1">🔥 약하게</button><button data-wh="2">🔥🔥 세게</button></div>
     <div class="lbRow"><button id="wLid">🫙 차가운 뚜껑 덮기</button><button id="wRe">🔄 얼음 다시 넣기</button></div>
     <div style="font:700 13px 'Gowun Dodum',sans-serif;color:#5A5348">찾은 변화 (3개 찾으면 다음으로!)</div><div class="lbFind" id="wFind"></div>
     <div class="lbNav"><button class="ghost" data-wn="1">← 예상 다시</button><button class="go" data-wn="3" id="wNext" disabled>결과 보러 가기 →</button></div>`;
    paint(); SIM.run($L('#wCv'),step,draw); }
  function paint(){ if(!$L('#wHeat')) return; md.querySelectorAll('[data-wh]').forEach(b=>b.classList.toggle('on',+b.dataset.wh===s.h)); $L('#wLid').classList.toggle('on',!!s.lid); $L('#wLid').textContent=s.lid?'🫙 뚜껑 열기':'🫙 차가운 뚜껑 덮기';
    $L('#wFind').innerHTML=FIND.map(([k,t])=>`<span class="${found[k]?'ok':''}">${found[k]?'✅ ':''}${t}</span>`).join('');
    const n=['melt','boil','cond','freeze'].filter(k=>found[k]).length; $L('#wNext').disabled=n<3; }
  function got(k){ if(found[k]) return; found[k]=1; SFX.pop&&SFX.pop(); paint(); }
  /* 물리: 아주 단순하게, 하지만 녹는 동안 0°C·끓는 동안 100°C 근처에 머무는 모습은 보이게 */
  function step(dt){ const S=s; S.t+=dt; let q=[-18,0,12,28][S.h+1];
    if(S.h===0) q=S.T<20?3:(S.T>20?-3:0);
    if(q>0){
      if(S.I>0&&S.T<0){ S.T=Math.min(0,S.T+q*dt*1.2); }
      else if(S.I>0){ const m=Math.min(S.I,q*dt*.006); S.I-=m; S.Wt+=m; S.T=0; if(S.I<=1e-4){ S.I=0; if(S.h>0) got('melt'); } }
      else if(S.Wt>0&&S.T<100){ S.T=Math.min(S.h===0?20:100,S.T+q*dt*.6); }
      else if(S.Wt>0&&S.h>0){ S.T=100; const ev=q*dt*.001; S.Wt=Math.max(0,S.Wt-ev); S.boilT+=dt; if(S.boilT>1.2) got('boil');
        if(Math.random()<q*dt*.9) S.stm.push({x:150+Math.random()*120,y:120,a:1,r:6+Math.random()*6});
        if(S.lid){ S.D+=ev*4; if(S.D>.25) got('cond'); if(S.D>.6){ S.Wt+=.12; S.D-=.3; S.drops.push({x:160+Math.random()*100,y:96}); } } }
      
    } else if(q<0){
      if(S.T>0&&S.Wt>0){ S.T=Math.max(0,S.T+q*dt*.8); }
      else if(S.Wt>0&&S.h<0){ if(S.frz0==null) S.frz0=S.I; const m=Math.min(S.Wt,-q*dt*.006); S.Wt-=m; S.I+=m; S.T=0; if(S.I-S.frz0>.15) got('freeze'); }
      else if(S.h<0) S.T=Math.max(-15,S.T+q*dt*.6);
      else S.T=Math.max(20,S.T+q*dt);
    }
    if(S.h>=0) S.frz0=null; if(S.h<=0) S.boilT=0;
    if(S.h>0&&S.T>=60&&S.T<100&&S.Wt>0&&Math.random()<dt*2) S.stm.push({x:160+Math.random()*100,y:120,a:.5,r:4+Math.random()*3}); /* 증발: 김이 살짝 */
    if(S.h>0&&S.T>=90&&S.Wt>0){ if(Math.random()<dt*(S.T>=100?40:6)) S.bub.push({x:140+Math.random()*140,y:280,r:2+Math.random()*4}); }
    S.bub=S.bub.filter(b=>{ b.y-=dt*(70+b.r*12); return b.y>surfY(); });
    S.stm=S.stm.filter(p=>{ p.y-=dt*40; p.x+=Math.sin(S.t*3+p.r)*dt*10; p.a-=dt*.5; p.r+=dt*6; if(S.lid&&p.y<104){ p.y=104; p.a-=dt*1.5; } return p.a>0; });
    S.drops=S.drops.filter(d=>{ d.y+=dt*140; return d.y<surfY(); });
    S.gt+=dt; if(S.gt>.25){ S.gt=0; S.graph.push(S.T); if(S.graph.length>240) S.graph.shift(); } }
  const BX=130,BY=90,BW=160,BH=200; /* 비커 */
  const surfY=()=>BY+BH-Math.min(.95,(s.Wt+s.I*.85))*BH*.85;
  function draw(g,W,H){ const S=s;
    g.fillStyle='#23332d'; g.fillRect(0,0,W,H); g.fillStyle='#3a2a1e'; g.fillRect(0,330,W,30);
    /* 받침·불 / 차가운 그릇 */
    if(S.h<0){ g.fillStyle='#2e5f8a'; rr(g,BX-24,BY+BH-70,BW+48,90,16); g.fill(); g.fillStyle='#d9f0ff'; for(let i=0;i<16;i++){ g.fillRect(BX-16+((i*37)%(BW+30)),BY+BH-60+((i*13)%50),12,10); } g.fillStyle='#fff'; g.font='700 14px "Gowun Dodum",sans-serif'; g.textAlign='center'; g.fillText('얼음+소금 그릇',BX+BW/2,BY+BH+38); }
    else{ g.strokeStyle='#6c717c'; g.lineWidth=5; g.beginPath(); g.moveTo(BX+10,BY+BH+2); g.lineTo(BX-4,330); g.moveTo(BX+BW-10,BY+BH+2); g.lineTo(BX+BW+4,330); g.stroke();
      g.fillStyle='rgba(200,230,255,.35)'; rr(g,BX+BW/2-26,286,52,44,10); g.fill(); g.fillStyle='#ddd'; g.fillRect(BX+BW/2-3,276,6,12);
      if(S.h>0){ const f=S.h===2?1:.6, fl=Math.sin(S.t*20)*3; const gr=g.createRadialGradient(BX+BW/2,280,2,BX+BW/2,262,40*f); gr.addColorStop(0,'#fff6c8'); gr.addColorStop(.4,'#ffb347'); gr.addColorStop(1,'rgba(255,90,40,0)');
        g.fillStyle=gr; g.beginPath(); g.moveTo(BX+BW/2-14*f,278); g.quadraticCurveTo(BX+BW/2,230-30*f+fl,BX+BW/2+14*f,278); g.fill(); } }
    /* 물 */
    const sy=surfY(); if(S.Wt>.003){ g.fillStyle='rgba(110,190,240,.75)'; g.fillRect(BX+6,sy,BW-12,BY+BH-sy-4); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(BX+6,sy,BW-12,3); }
    /* 얼음 조각 */
    const nI=Math.ceil(S.I/.1); for(let i=0;i<nI;i++){ const sz=i===nI-1?16+24*((S.I%.1)/.1||1):40, row=Math.floor(i/3), col=i%3;
      const x=BX+16+col*46+(row%2)*12, y=(S.Wt>.05?sy-sz*.35:BY+BH-8-sz)-row*(S.Wt>.05?6:36)+Math.sin(S.t*1.5+i)*(S.Wt>.05?2:0);
      g.fillStyle='rgba(235,248,255,.92)'; rr(g,x,y,sz,sz,6); g.fill(); g.strokeStyle='#a9d6f5'; g.lineWidth=2; g.stroke(); g.fillStyle='rgba(255,255,255,.9)'; g.fillRect(x+5,y+5,sz*.3,4); }
    /* 거품 */
    g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=1.5; for(const b of S.bub){ g.beginPath(); g.arc(b.x,b.y,b.r,0,7); g.stroke(); }
    /* 비커 유리 */
    g.strokeStyle='rgba(220,240,255,.9)'; g.lineWidth=4; g.beginPath(); g.moveTo(BX,BY); g.lineTo(BX,BY+BH); g.lineTo(BX+BW,BY+BH); g.lineTo(BX+BW,BY); g.stroke();
    g.fillStyle='rgba(220,240,255,.7)'; for(let i=1;i<5;i++) g.fillRect(BX+BW-22,BY+BH-i*36,14,2);
    /* 온도계 (비커 안) */
    g.fillStyle='#f2f2f2'; rr(g,BX+BW-44,BY+6,10,BH-30,5); g.fill(); const tl=Math.max(0,Math.min(1,(S.T+20)/140)); g.fillStyle='#e0473c'; g.fillRect(BX+BW-41,BY+BH-30-tl*(BH-50),4,tl*(BH-50)+20); g.beginPath(); g.arc(BX+BW-39,BY+BH-26,7,0,7); g.fill();
    /* 수증기·김 */
    for(const p of S.stm){ g.fillStyle=`rgba(255,255,255,${Math.max(0,p.a)*.55})`; g.beginPath(); g.arc(p.x,p.y,p.r,0,7); g.fill(); }
    /* 뚜껑과 물방울 */
    if(S.lid){ g.fillStyle='rgba(190,220,240,.55)'; rr(g,BX-14,BY-8,BW+28,12,5); g.fill(); g.strokeStyle='#cfe8ff'; g.lineWidth=2; g.stroke();
      const nd=Math.min(14,Math.round(S.D*40)); g.fillStyle='#bfe6ff'; for(let i=0;i<nd;i++){ const x=BX+8+(i*53)%(BW-16), r=3+(i%3); g.beginPath(); g.arc(x,BY+8+r,r,0,7); g.fill(); }
      for(const d of S.drops){ g.beginPath(); g.arc(d.x,d.y,4,0,7); g.fill(); } }
    /* 온도 숫자·상태 */
    g.textAlign='left'; g.fillStyle='#FFE7A8'; g.font='700 30px "Gowun Dodum",sans-serif'; g.fillText(`🌡️ ${Math.round(S.T)}°C`,24,44);
    g.font='700 16px "Gowun Dodum",sans-serif'; g.fillStyle='#E6F7EE'; g.fillText(stateTxt(),24,72);
    /* 오른쪽: 온도 그래프 */
    const GX=356,GY=40,GW=262,GH=230; g.fillStyle='rgba(0,0,0,.25)'; rr(g,GX-10,GY-26,GW+20,GH+62,12); g.fill();
    g.fillStyle='#CFF5E0'; g.font='700 15px "Gowun Dodum",sans-serif'; g.fillText('📈 시간에 따른 온도',GX,GY-6);
    const yv=v=>GY+GH-(v+20)/140*GH; g.strokeStyle='rgba(255,255,255,.18)'; g.lineWidth=1; g.font='12px "Gowun Dodum",sans-serif'; g.fillStyle='#9fbfb0';
    for(const v of[0,50,100]){ g.setLineDash(v%100?[]:[5,4]); g.beginPath(); g.moveTo(GX+26,yv(v)); g.lineTo(GX+GW,yv(v)); g.stroke(); g.fillText(v+'°',GX,yv(v)+4); } g.setLineDash([]);
    g.strokeStyle='#ff8a65'; g.lineWidth=3; g.beginPath(); S.graph.forEach((v,i)=>{ const x=GX+26+i/239*(GW-26); i?g.lineTo(x,yv(v)):g.moveTo(x,yv(v)); }); g.stroke();
    g.fillStyle='#9fbfb0'; g.fillText('시간 →',GX+GW-44,GY+GH+18); g.fillText('0°C 얼음이 녹는 온도 · 100°C 물이 끓는 온도',GX,GY+GH+32);
    if(!S.Wt&&!S.I){ g.fillStyle='rgba(0,0,0,.55)'; rr(g,BX-20,150,BW+40,60,12); g.fill(); g.fillStyle='#FFE7A8'; g.textAlign='center'; g.font='700 16px "Gowun Dodum",sans-serif'; g.fillText('물이 모두 수증기가 되어',BX+BW/2,176); g.fillText('날아갔어요! 🔄 다시 넣기',BX+BW/2,198); } }
  function stateTxt(){ const S=s; if(!S.Wt&&!S.I) return '비커가 비었어요';
    if(S.I>0&&S.Wt>.02) return S.h>0?'얼음이 녹고 있어요 (온도가 0°C에 머물러요)':S.h<0?'물이 얼고 있어요 (온도가 0°C에 머물러요)':'얼음과 물이 함께 있어요';
    if(S.I>0) return '단단한 얼음(고체)이에요';
    if(S.T>=100&&S.h>0) return S.lid?'끓는 중! 수증기가 뚜껑에 닿아 물방울이 돼요':'보글보글 끓는 중! 물이 수증기(기체)로 날아가요';
    if(S.T>=60&&S.h>0) return '김이 조금씩 나요 (증발)';
    return '흐르는 물(액체)이에요'; }
  /* ③ 결과 보기 */
  function s3(){ SIM.stop(); const ok=pick==='a';
    const rows=[['🧊 얼음 → 💧 물','녹음',found.melt,'데우니 얼음이 녹았어요. 다 녹을 때까지 온도가 <b>0°C</b> 근처에 머물렀어요.'],
      ['💧 물 → ♨️ 수증기','증발·끓음',found.boil,'더 데우니 <b>100°C</b> 가까이에서 보글보글 끓고, 물의 양이 줄었어요.'],
      ['♨️ 수증기 → 💦 물','응결',found.cond,'수증기가 차가운 뚜껑에 닿아 <b>물방울</b>이 맺혔어요.'],
      ['💧 물 → 🧊 얼음','얼기',found.freeze,'차갑게 하니 물이 다시 얼었어요.']];
    $L('#labB').innerHTML=`${stepBar(2)}
     <div class="lbSay"><b>${ok?'🎯':'👍'}</b><div>${ok?'<b>예상이 딱 맞았어요!</b> 정말 과학자 같아요.':'<b>예상과 달랐지만 괜찮아요.</b> 직접 확인하고 생각을 고치는 것이 진짜 과학이에요.'}<br><span style="color:#5A5348">내 예상: ${PRED.find(p=>p[0]===pick)[1]}</span></div></div>
     <table class="lbTbl"><tr><th>바뀐 모습</th><th>이름</th><th>내가 본 것</th></tr>${rows.map(r=>`<tr><td style="white-space:nowrap">${r[0]}</td><td style="white-space:nowrap"><b>${r[1]}</b></td><td>${r[2]?r[3]:'<span style="color:#8A7A60">이번엔 보지 못했어요 (다음에 ❄️ 차갑게 해 보세요)</span>'}</td></tr>`).join('')}</table>
     <div class="lbSay"><b>🔭</b><div>물은 <b>얼음(고체) · 물(액체) · 수증기(기체)</b>로 모습이 바뀌어도 <b>물이라는 것은 그대로</b>란다. 수증기는 눈에 보이지 않고, 하얀 김은 수증기가 식어 생긴 아주 작은 물방울이니라.</div></div>
     <div class="lbNav"><button class="ghost" data-wn="2">← 다시 실험</button><button class="go" data-wn="4">정리하러 가기 →</button></div>`; }
  /* ④ 정리하기 */
  const BL=[['물','수증기','모래'],['얼음','수증기','연기']], ANS=['물','수증기']; let fill=[null,null];
  function s4(){ fill=[null,null]; draw4(); }
  function draw4(msg){ const blank=i=>`<span class="lbBlank">${fill[i]||'?'}</span>`;
    $L('#labB').innerHTML=`${stepBar(3)}
     <div class="lbQ">결론 문장을 완성해요</div>
     <div style="font:17px/2 'Gowun Dodum',sans-serif">얼음이 열을 받으면 ${blank(0)}이 되고, 물이 끓으면 ${blank(1)}가 되어 공기 속으로 날아가요. 수증기가 차가운 곳에 닿으면 다시 물방울이 돼요.</div>
     ${BL.map((o,i)=>`<div class="lbRow"><span style="align-self:center;font:700 14px 'Gowun Dodum',sans-serif;min-width:54px">빈칸 ${i+1}</span>${o.map(w=>`<button class="${fill[i]===w?'on':''}" data-wf="${i}:${w}">${w}</button>`).join('')}</div>`).join('')}
     ${msg||''}
     <div class="lbNav"><button class="ghost" data-wn="3">← 결과 다시</button><button class="go" id="wDone" ${fill[0]&&fill[1]?'':'disabled'}>📒 실험 노트에 적기</button></div>`; }
  function done(){ if(fill[0]!==ANS[0]||fill[1]!==ANS[1]){ const i=fill[0]!==ANS[0]?0:1; SFX.pop&&SFX.pop();
      return draw4(`<div class="lbSay"><b>💡</b><div>빈칸 ${i+1}을 다시 생각해 볼까요? ${i?'끓을 때 보이지 않게 날아간 것은 무엇이었나요?':'얼음이 녹으면 무엇이 되었나요?'}</div></div>`); }
    $L('#labB').innerHTML=`${stepBar(4)}<div class="lbQ" style="text-align:center">📒 실험 노트</div>
     <div style="font:16px/1.8 'Gowun Dodum',sans-serif;background:#FFFBF2;border:2px dashed #D9CBB0;border-radius:14px;padding:12px 14px">얼음이 열을 받으면 <b>물</b>이 되고, 물이 끓으면 <b>수증기</b>가 되어 공기 속으로 날아가요. 수증기가 차가운 곳에 닿으면 다시 물방울이 돼요.</div>
     ${labFinish(E)}
     <div class="lbNav"><button class="go" data-wb="list">📒 다른 실험 보기</button></div>`; }
  md.addEventListener('click',e=>{ if(!md.classList.contains('on')) return; let b;
    if(b=e.target.closest('[data-wp]')){ pick=b.dataset.wp; SFX.pop&&SFX.pop(); return s1(); }
    if(b=e.target.closest('[data-wn]')){ const n=+b.dataset.wn; return n===1?s1():n===2?s2():n===3?s3():s4(); }
    if(b=e.target.closest('[data-wh]')){ s.h=+b.dataset.wh; return paint(); }
    if(e.target.closest('#wLid')){ s.lid=!s.lid; return paint(); }
    if(e.target.closest('#wRe')){ const h=s.h; reset(); s.h=h; return paint(); }
    if(b=e.target.closest('[data-wf]')){ const [i,w]=b.dataset.wf.split(':'); fill[+i]=w; return draw4(); }
    if(e.target.closest('#wDone')) return done();
    if(b=e.target.closest('[data-wb]')){ if(b.dataset.wb==='list') return labOpen(); md.classList.remove('on'); SIM.stop(); } });
  return {start}; })();
};
