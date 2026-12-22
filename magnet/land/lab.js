/* 땅 실험실의 틀: 저장, 소리, 그림 도우미, 실험과 게임 진행. 2단원 물 실험실(../water/lab.js)을 본떴어요. */
/* ===== 저장 · 소리 ===== */
const $=s=>document.querySelector(s), KEY='landlab-4-1', NOW='magnetlab-4-1-now', read=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null')||{}; }catch(e){ return {}; } }, write=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
/* 들어온 아이디는 대문(1단원 화면)과 함께 쓰고, 도장과 아직 보내지 못한 기록 q는 단원마다 따로 둬요. */
const slot=id=>KEY+':'+id, load=id=>Object.assign({done:{},title:0,snd:1,q:[]},read(slot(id)),{id});
let ST=load(read(NOW).id||'');
const save=()=>{ if(ST.id) write(slot(ST.id),ST); };
let AC=null, OUT=null, NOISE=null;
function audio(){ if(!AC){ AC=new (window.AudioContext||webkitAudioContext)(); const c=AC.createDynamicsCompressor(); OUT=AC.createGain(); OUT.connect(c).connect(AC.destination); NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate); const d=NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } if(AC.state==='suspended') AC.resume(); OUT.gain.value=ST.snd?1:0; return AC; }
const play=f=>{ if(!ST.snd) return; try{ audio(); f(AC.currentTime+.003); }catch(e){} };
const ping=(n,f,t,v,ty='sine',f2=0)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type=ty; o.frequency.setValueAtTime(f,n); if(f2) o.frequency.exponentialRampToValueAtTime(f2,n+t); g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.0001,n+t); o.connect(g).connect(OUT); o.start(n); o.stop(n+t+.01); };
const tick=(n,f,q,t,v)=>{ const b=AC.createBufferSource(), p=AC.createBiquadFilter(), g=AC.createGain(); b.buffer=NOISE; p.type='bandpass'; p.frequency.value=f; p.Q.value=q; g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.0001,n+t); b.connect(p).connect(g).connect(OUT); b.start(n,Math.random()*.8,t+.02); };
const tone=(f,t=.1,v=.08,ty='sine',w=0)=>play(n=>ping(n+w,f,t,v,ty));
/* 물방울 소리: 짧게 높아지는 소리. f가 낮을수록 큰 방울 */
const blub=(n,f,v)=>ping(n,f,.07,v,'sine',f*2.1);
const SFX={pop:()=>tone(620,.08),find:()=>{tone(660,.12);tone(990,.2,.08,'sine',.1);},no:()=>tone(200,.16,.08,'triangle'),stamp:()=>{tone(120,.2,.2,'triangle');[523,659,784].forEach((f,i)=>tone(f,.3,.07,'sine',.15+i*.1));},
  /* 물 쪼르륵 */
  pour:(t=.7)=>play(n=>{ for(let i=0;i<t*26;i++) blub(n+i/26+Math.random()*.03,420+Math.random()*500+i*16,.05+Math.random()*.05); tick(n,1600,.6,t,.06); }),
  drip:()=>play(n=>{ blub(n,760,.2); blub(n+.09,1150,.06); }), hiss:()=>play(n=>tick(n,4300,.5,.8,.16)),
  /* 흙과 모래 사르륵 */
  sand:()=>play(n=>[0,.08,.17].forEach(d=>tick(n+d,5200,.8,.16,.12))),
  /* 돌 데굴데굴 */
  roll:()=>play(n=>[0,.09,.17,.24].forEach((d,i)=>{ tick(n+d,700+i*120,3,.05,.34/(i*.5+1)); ping(n+d,190+i*24,.07,.16/(i*.5+1),'triangle'); })),
  /* 우드록이 뚝 */
  crack:()=>play(n=>{ tick(n,1900,.8,.07,.6); ping(n,210,.12,.3,'triangle',90); [.03,.07,.12].forEach(d=>tick(n+d,3600,2,.03,.24)); }),
  /* 화산이 펑 */
  boom:()=>play(n=>{ ping(n,120,.7,.42,'sine',38); tick(n,240,.6,.8,.5); tick(n+.05,900,.6,.4,.18); }),
  /* 블록 와르르 */
  fall:()=>play(n=>{ for(let i=0;i<11;i++){ const d=i*.055+Math.random()*.03; tick(n+d,900+Math.random()*1500,3,.05,.26); ping(n+d,240+Math.random()*260,.06,.1,'triangle'); } })};
/* 계속 나는 소리: [졸졸 물, 바람, 우르릉]. 0에서 1 사이 세기 */
const HUM={n:null,at:0,
  make(){ const ch=(ty,f,q)=>{ const b=AC.createBufferSource(), p=AC.createBiquadFilter(), g=AC.createGain(); b.buffer=NOISE; b.loop=true; p.type=ty; p.frequency.value=f; p.Q.value=q; g.gain.value=0; b.connect(p).connect(g).connect(OUT); b.start(); return g; }; this.n=[ch('bandpass',1500,.5),ch('bandpass',620,.7),ch('lowpass',120,.5)]; },
  set(v){ if(!ST.snd||!AC||AC.state!=='running') return; v=[0,1,2].map(i=>clamp((v||[])[i]||0,0,1)); if(!this.n){ if(!v.some(x=>x>.01)) return; this.make(); } const T=AC.currentTime; [.05,.12,.55].forEach((k,i)=>this.n[i].gain.setTargetAtTime(v[i]*k*(i===1?.7+.3*Math.sin(T*1.3):i===2?.75+.25*Math.sin(T*23):1),T,.12));
    if(v[0]>.02&&T>this.at){ blub(T+.005,480+Math.random()*700,.05+.13*v[0]*Math.random()); this.at=T+(.04+Math.random()*.16)/(.25+v[0]); } },
  off(){ if(this.n) this.n.forEach(g=>g.gain.setTargetAtTime(0,AC.currentTime,.03)); } };
document.addEventListener('visibilitychange',()=>document.hidden&&HUM.off());

/* ===== 그림 도우미 ===== */
const PI=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=(a,b,k)=>a+(b-a)*Math.min(1,k), hyp=Math.hypot, mix=(a,b,k)=>a+(b-a)*clamp(k,0,1);
/* 늘 같은 자리가 나오는 난수: 돌과 알갱이 자리에 써요 */
const rnd=i=>{ const x=Math.sin(i*127.1+11.7)*43758.5453; return x-Math.floor(x); };
const WAT='#5DB4DC', WATD='#3E93BF', SOIL='#8A5B3A', SOILD='#6B4328', LAVA='#F2683C', LAVAL='#FFC24A', WALL='#2B3465', INK='#2B2F55';
function rr(g,x,y,w,h,r){ r=Math.min(r,w/2,h/2); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
const box=(g,x,y,w,h,r,c)=>{ if(w<=0||h<=0) return; g.fillStyle=c; rr(g,x,y,w,h,r); g.fill(); };
const line=(g,P,c,w=3)=>{ g.strokeStyle=c; g.lineWidth=w; g.lineCap=g.lineJoin='round'; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)); g.stroke(); };
const disc=(g,x,y,r,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(x,y,Math.max(0,r),0,7); g.fill(); };
const FONT='"Gowun Dodum","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
function tx(g,t,x,y,px=20,c='#EEF2FF',al='center'){ g.font=`700 ${px}px ${FONT}`; g.fillStyle=c; g.textAlign=al; g.fillText(t,x,y); }
function tag(g,t,x,y,bgc='#FFE7A8',c='#2B2A33',px=18){ g.font=`700 ${px}px ${FONT}`; const w=g.measureText(t).width+18; box(g,x-w/2,y-px*.95,w,px*1.5,px*.75,bgc); tx(g,t,x,y+px*.16,px,c); }
function room(g,top=330){ g.fillStyle=WALL; g.fillRect(0,0,W,top); g.fillStyle='#A9743F'; g.fillRect(0,top,W,H-top); g.fillStyle='#C58C50'; g.fillRect(0,top,W,8); }
function bead(g,x,y,r,c=WAT){ g.fillStyle=c; g.beginPath(); g.moveTo(x,y-r*1.7); g.quadraticCurveTo(x+r*1.15,y-r*.2,x+r*.95,y+r*.25); g.arc(x,y+r*.25,r*.95,0,PI); g.quadraticCurveTo(x-r*1.15,y-r*.2,x,y-r*1.7); g.fill(); disc(g,x-r*.32,y+r*.1,r*.22,'#ffffffcc'); }
/* 다각형 */
const poly=(g,P,c)=>{ g.fillStyle=c; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)); g.closePath(); g.fill(); };
/* 울퉁불퉁한 돌: k가 1이면 모나고 0이면 둥글어요 */
function stone(g,x,y,r,k,i=0,c='#8D8A92'){ const n=k>.5?7:14, P=[...Array(n)].map((_,j)=>{ const a=j/n*2*PI+i, q=r*(1-(k*.34+.05)*rnd(i*9+j)); return [x+Math.cos(a)*q*1.12,y+Math.sin(a)*q*.86]; }); poly(g,P,c); g.save(); g.beginPath(); P.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p)); g.clip(); g.fillStyle='#ffffff2e'; g.beginPath(); g.ellipse(x-r*.3,y-r*.42,r*.7,r*.36,-.3,0,7); g.fill(); g.fillStyle='#00000026'; g.beginPath(); g.ellipse(x+r*.2,y+r*.72,r*1.1,r*.4,0,0,7); g.fill(); g.restore(); }
const tree=(g,x,y,z=1,c='#4F8A4B')=>{ box(g,x-3*z,y-16*z,6*z,16*z,1,'#7a4d24'); poly(g,[[x-15*z,y-12*z],[x,y-40*z],[x+15*z,y-12*z]],c); poly(g,[[x-11*z,y-26*z],[x,y-50*z],[x+11*z,y-26*z]],c); };
const house=(g,x,y,z=1,c='#C65A3C',w='#FBF1DC')=>{ box(g,x-18*z,y-24*z,36*z,24*z,1,w); poly(g,[[x-24*z,y-23*z],[x,y-44*z],[x+24*z,y-23*z]],c); box(g,x-5*z,y-15*z,10*z,15*z,1,'#7a4d24'); box(g,x+8*z,y-19*z,7*z,7*z,1,'#7CC3E2'); };
/* 화산재 구름: 돌가루가 섞여 어두워요 */
function ash(g,t,x,y,dx,dy,n,r=26,a=1){ for(let i=0;i<n;i++){ const u=(t*(.16+.1*rnd(i))+rnd(i+5))%1; g.globalAlpha=a*.7*Math.min(1,u*5,(1-u)*3); disc(g,x+dx*u+(rnd(i+20)-.5)*70*u,y+dy*u+(rnd(i+3)-.5)*30*u,r*(.35+u),['#6B6470','#8A838D','#575160'][i%3]); } g.globalAlpha=1; }
/* 날아가는 돌: 분화구 (x,y)에서 튀어 올라요 */
function bombs(g,t,x,y,n,v=190,a=1){ g.globalAlpha=a; for(let i=0;i<n;i++){ const u=(t*.55+rnd(i))%1, s=(rnd(i+7)-.5)*2; stone(g,x+s*v*.9*u,y-v*2.4*u*(1-u)*(.6+.5*rnd(i+3))+u*u*70,5+4*rnd(i+2),1,i,'#4A3B42'); } g.globalAlpha=1; }
/* 사람: 화난 표정이나 다친 모습은 그리지 않아요. duck은 웅크린 모습 */
function kid(g,x,y,z=1,duck=0,c='#D8433B',bag=0){ g.save(); g.translate(x,y); g.scale(z,z); const h=duck?-26:-46; if(duck){ box(g,-16,-26,32,26,10,c); box(g,-18,-8,36,9,4,'#2F6F8C'); } else { line(g,[[-5,-22],[-6,-2]],'#2F6F8C',8); line(g,[[5,-22],[7,-2]],'#2F6F8C',8); box(g,-12,-46,24,28,8,c); } disc(g,0,h-10,12,'#F6D7B8'); g.fillStyle='#2B2A33'; g.beginPath(); g.arc(0,h-13,12,PI,0); g.fill(); disc(g,-4,h-9,1.5,'#2B2A33'); disc(g,4,h-9,1.5,'#2B2A33'); if(bag){ box(g,-17,h-32,34,14,6,'#8A6BB0'); line(g,[[-12,h+4],[-16,h-18]],'#F6D7B8',6); line(g,[[12,h+4],[16,h-18]],'#F6D7B8',6); } else if(duck){ line(g,[[-12,h+6],[-11,h-14]],'#F6D7B8',6); line(g,[[12,h+6],[11,h-14]],'#F6D7B8',6); } g.restore(); }
/* 하얀 김: 아주 작은 물방울이 모인 것 */
function mist(g,t,x,y,dx,dy,n,a=1){ for(let i=0;i<n;i++){ const u=(t*(.35+.2*rnd(i))+rnd(i+5))%1; g.globalAlpha=a*.42*Math.sin(u*PI); disc(g,x+dx*u+(rnd(i+20)-.5)*46*u+Math.sin(t*2+i)*5,y+dy*u+(rnd(i+3)-.5)*14,7+20*u,'#fff'); } g.globalAlpha=1; }
const water=(g,x,y,w,h,t=0,c=WAT)=>{ if(h<=0) return; g.fillStyle=c; g.beginPath(); g.moveTo(x,y+h); for(let i=0;i<=12;i++) g.lineTo(x+w*i/12,y+Math.sin(i*.9+t*3)*1.3); g.lineTo(x+w,y+h); g.fill(); g.fillStyle='#ffffff55'; g.fillRect(x,y,w,2.5); };
const arrow=(g,x,y,dx,dy,c='#FFE7A8')=>{ const L=hyp(dx,dy), a=Math.atan2(dy,dx); g.save(); g.translate(x,y); g.rotate(a); line(g,[[0,0],[L-10,0]],c,6); g.fillStyle=c; g.beginPath(); g.moveTo(L,0); g.lineTo(L-16,-11); g.lineTo(L-16,11); g.fill(); g.restore(); };
/* 돋보기 */
function lens(g,x,y,r,f){ line(g,[[x+r*.7,y+r*.7],[x+r*1.35,y+r*1.35]],'#7a4d24',13); g.save(); g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle='#1D2450'; g.fill(); g.clip(); f(); g.restore(); g.strokeStyle='#F2D27A'; g.lineWidth=7; g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); }

const W=640,H=440; const EXP=[], RUN={}; let CUR=null, API=null;
const btn=(v,t,on,dis)=>`<button data-xc="${v}" class="${on?'on':''}" aria-pressed="${!!on}" ${dis?'disabled':''}>${t}</button>`;
const row=(...b)=>`<div class="row">${b.join('')}</div>`;
const STEPS=['예상하기','해 보기','결과 보기','정리하기'];
const stepBar=i=>`<div class="steps">${STEPS.map((t,j)=>`<span class="${j===i?'on':j<i?'ok':''}">${j<i?'✓ ':''}${t}</span>`).join('')}</div>`;
const SIM={raf:0,stop(){ cancelAnimationFrame(this.raf); this.raf=0; HUM.off(); },
  run(cv,step,draw){ this.stop(); const g=cv.getContext('2d'), k=Math.max(1.5,Math.min(3,(devicePixelRatio||1)*cv.clientWidth/W)); cv.width=W*k; cv.height=H*k; g.setTransform(k,0,0,k,0,0); let last=performance.now();
    const loop=now=>{ let dt=clamp((now-last)/1000,0,.5); last=now; while(dt>0){ const h=Math.min(.03,dt); step(h); dt-=h; } g.clearRect(0,0,W,H); draw(g); this.raf=requestAnimationFrame(loop); }; this.raf=requestAnimationFrame(loop); } };
const GAME={};
/* 빈칸 채우기: '(이)라고'는 앞말의 받침에 맞춰요 */
const fillIn=(t,f,v)=>t.replace(/\{(\d)\}(\(이\))?/g,(m,i,j)=>f(+i)+(j?(v[i]?((v[i].charCodeAt(v[i].length-1)-44032)%28?'이':''):'(이)'):''));
const EYE='<svg viewBox="0 0 58 66" aria-hidden="true">'+$('.say svg').innerHTML+'</svg>';

function mkExp(C){ const E={k:C.k,n:C.n,d:C.d,sp:C.special,C}; EXP.push(E); let pick=null,s=null,found={},fill=[null,null],ctrlS='',liveS='',t0=0,wrong=0;
  const B=()=>$('#B');
  function start(){ CUR=api; pick=null; found={}; fill=[null,null]; wrong=0; t0=Date.now(); s=C.init(); view('lab'); $('#T').textContent=C.n; s1(); scrollTo(0,0); }
  function s1(){ SIM.stop(); B().innerHTML=`${stepBar(0)}<div class="q">${C.q}</div><div>${C.pred.map(([k,t])=>`<button class="opt ${pick===k?'sel':''}" data-xp="${k}" aria-pressed="${pick===k}">${t}</button>`).join('')}</div>
    <div class="nav"><button class="gh" data-xb>실험 고르기</button><button class="go" data-xn="2" ${pick?'':'disabled'}>예상 정했어요</button></div>`; }
  function s2(){ ctrlS=liveS=''; B().innerHTML=`${stepBar(1)}<div class="play"><div><canvas class="cv" id="xCv" tabindex="0" aria-label="${C.n} 실험 화면. 끌거나 방향키로 움직여요."></canvas><div class="live" id="xLive" aria-live="polite"></div></div>
    <div class="side"><div class="lbl">${C.help}</div><div class="ctl" id="xCtrl"></div><div class="lbl" id="xNeed"></div><ul class="find" id="xFind"></ul>
    <div class="nav"><button class="gh" data-xn="1">예상 다시</button><button class="go" data-xn="3" id="xNext" disabled>결과 보기</button></div></div></div>`;
    const cv=$('#xCv'), xy=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]; };
    cv.onpointerdown=e=>{ try{cv.setPointerCapture(e.pointerId);}catch(_){} C.down&&C.down(s,...xy(e),got); paint(); };
    cv.onpointermove=e=>{ if(e.buttons||e.pointerType==='touch') C.move&&C.move(s,...xy(e),got); };
    cv.onpointerup=cv.onpointercancel=()=>{ C.up&&C.up(s,got); paint(); };
    cv.onkeydown=e=>{ const d={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key]; if(!d||!C.pos) return; e.preventDefault(); const[x,y]=C.pos(s); C.down(s,x,y,got); C.move(s,x+d[0],y+d[1],got); C.up(s,got); paint(); };
    paint(); SIM.run(cv,dt=>C.step(s,dt,got),g=>{ C.draw(g,s); HUM.set(C.hum?C.hum(s):[]); const l=C.live(s); if(l!==liveS){ liveS=l; $('#xLive').textContent=l; paint(); } }); }
  function paint(){ const c=$('#xCtrl'); if(!c) return; const h=C.ctrl(s); if(h!==ctrlS){ const f=document.activeElement&&document.activeElement.dataset.xc; ctrlS=h; c.innerHTML=h; if(f){ const b=c.querySelector(`[data-xc="${f}"]`); b&&b.focus(); } }
    const n=C.find.filter(([k])=>found[k]).length; $('#xFind').innerHTML=C.find.map(([k,t])=>`<li class="${found[k]?'ok':''}">${found[k]?'✓ ':''}${t}</li>`).join(''); $('#xNeed').textContent=n>=C.need?'다 찾았어요! 결과를 보러 가요':`찾아낼 것 ${n}/${C.need}`; $('#xNext').disabled=n<C.need; }
  function got(k){ if(found[k]) return; found[k]=1; SFX.find(); paint(); }
  function s3(){ SIM.stop(); const ok=pick===C.ans; B().innerHTML=`${stepBar(2)}<div class="say"><span class="em">${ok?'🎯':'👍'}</span><div>${ok?'<b>예상이 딱 맞았어요!</b> 정말 과학자 같아요.':'<b>예상과 달랐지만 괜찮아요.</b> 직접 확인하고 생각을 고치는 것이 진짜 과학이에요.'}<br>내 예상: ${C.pred.find(p=>p[0]===pick)[1]}</div></div>
    <div class="res">${C.rows.map(r=>`<div class="${found[r[1]]?'':'no'}"><b>${r[0]}</b>${found[r[1]]?r[2]:'이번에는 보지 못했어요. 다시 실험에서 찾아봐요.'}</div>`).join('')}</div>
    <div class="say">${EYE}<div>${C.say}</div></div><div class="nav"><button class="gh" data-xn="2">다시 실험</button><button class="go" data-xn="4">정리하러 가기</button></div>`; scrollTo(0,0); }
  const sent=(f,v=fill)=>fillIn(C.concl.t,f,v);
  function s4(m=''){ B().innerHTML=`${stepBar(3)}<div class="q">빈칸을 채워 결론을 완성해요</div><div class="sen">${sent(i=>`<span class="bl">${fill[i]||'?'}</span>`)}</div>
    ${C.concl.o.map((o,i)=>`<div><div class="lbl">${i+1}번째 빈칸</div>${row(...o.map(w=>`<button data-xf="${i}:${w}" class="${fill[i]===w?'on':''}" aria-pressed="${fill[i]===w}">${w}</button>`))}</div>`).join('')}${m}
    <div class="nav"><button class="gh" data-xn="3">결과 다시</button><button class="go" id="xDone" ${fill[0]&&fill[1]?'':'disabled'}>실험 노트에 적기</button></div>`; }
  function done(){ const A=C.concl.a, i=fill[0]!==A[0]?0:fill[1]!==A[1]?1:-1; if(i>=0){ wrong++; SFX.no(); return s4(`<div class="say"><span class="em">💡</span><div>${i+1}번째 빈칸을 다시 생각해 볼까요? ${C.concl.h[i]}</div></div>${wrong>1?`<div class="say">${EYE}<div><b>함께 다시 살펴볼까?</b><br>${C.say}</div></div>`:''}`); }
    const first=!ST.done[C.k]; ST.done[C.k]={ok:pick===C.ans?1:0,at:Date.now()}; const n=cnt(); let extra=''; if(n>=8&&!ST.title){ ST.title=1; extra='<div class="say"><span class="em">🏅</span><div>도장 8개를 모두 모았어요! 칭호 <b>땅 박사</b>를 받았어요.</div></div>'; } save(); SFX.stamp();
    send({exp:C.k,predict:pick===C.ans?1:0,wrong,sec:Math.round((Date.now()-t0)/1000)});
    B().innerHTML=`${stepBar(4)}<div class="note"><b>실험 노트</b><br>${sent(i=>`<b>${A[i]}</b>`)}<small>${C.note}</small></div><div class="stamp${C.special?' gold':''}"><b>${C.special?'🏝️':'🌋'}</b>참 잘했어요<span>${C.n}</span></div>
    <div class="c"><b>${first?'새 도장을 찍었어요!':'다시 해 봐도 멋져요!'} 도장 ${n}/8${C.special?' + 황금 도장':''}</b></div>${extra}${first&&n===8&&!C.special?'<div class="say"><span class="em">🔓</span><div>특별 실험 <b>나만의 섬 만들기</b>가 열렸어요!</div></div>':''}${ST.gm!==0&&GAME[C.k]?`<div class="say"><span class="em">⚡</span><div style="flex:1">AI 로봇과 겨루는 30초 게임 <b>${GAME[C.k].n}</b>${first?'가 열렸어요!':'에 다시 도전해 봐요!'}</div><button class="gm" data-game="${C.k}">게임 하기</button></div>`:''}<div class="nav">${MAG.roomOpen()?`<a class="gh" href="../room/#${C.k}">영상 보기</a>`:''}<button class="go" data-xb>다른 실험 보기</button></div>`; scrollTo(0,0); }
  function click(e){ let b; const q=a=>b=e.target.closest(a);
    if(q('[data-xp]')){ pick=b.dataset.xp; SFX.pop(); s1(); }
    else if(q('[data-xn]')){ const n=+b.dataset.xn; SFX.pop(); if(n===2) fill=[null,null]; [,s1,s2,s3,s4][n](); }
    else if(q('[data-xc]')){ SFX.pop(); C.act(s,b.dataset.xc,got); paint(); }
    else if(q('[data-xf]')){ const[i,w]=b.dataset.xf.split(':'); fill[+i]=w; SFX.pop(); s4(); }
    else if(q('[data-game]')){ SFX.pop(); GAME[C.k].open(); }
    else if(q('#xDone')) done(); else if(q('[data-xb]')) home(); }
  const api={start,click,get s(){return s;},get found(){return found;}}; RUN[C.k]=api; }
const cnt=()=>EXP.filter(e=>!e.sp&&ST.done[e.k]).length;
/* 기록 보내기: 인터넷이 끊기면 q에 모아 두었다가 나중에 보내요. rid가 같으면 서버가 한 번만 적어요. */
let busy=false, off=0; const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function send(o){ ST.q.push(Object.assign({rid:uid(),at:Date.now()},o)); ST.q=ST.q.slice(-60); save(); flush(); }
async function flush(){ if(busy||!ST.id) return; const me=ST; busy=true; off=0; whoDraw();
  try{ while(me.q.length){ const o=me.q[0], j=await MAG.call(Object.assign({action:'record',id:me.id},o)); if(!j.ok&&!['bad','noid','off'].includes(j.code)) throw 0; me.q=me.q.filter(x=>x.rid!==o.rid); write(slot(me.id),me); if(j.code==='noid'||j.code==='off'){ if(ST===me) leave(WHY[j.code]); break; } } }catch(e){ off=1; }
  busy=false; whoDraw(); if(ST!==me) flush(); }
function whoDraw(){ const t=!ST.id?'':`${ST.id}의 땅 실험실. `+(!ST.q.length?'실험 기록이 모두 저장됐어요':off&&!busy?'인터넷이 연결되면 기록을 다시 보내요':'실험 기록을 보내고 있어요'); document.querySelectorAll('[data-who]').forEach(e=>e.textContent=t); }

/* ===== 미니게임 틀: 방법 보기 → 셋 세기 → 30초 → 점수와 순위 ===== */
const GT=30, kday=()=>Math.floor((Date.now()+9*36e5)/864e5), josa=(t,a,b)=>t+((t.charCodeAt(t.length-1)-44032)%28?a:b);
/* 같은 날에는 모두에게 같은 순서가 나오게 하는 난수 */
const dice=n=>()=>{ n=n+0x6D2B79F5|0; let t=Math.imul(n^n>>>15,1|n); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
/* 점수가 떠오르는 글자 */
const fxStep=(S,dt)=>{ S.fx.forEach(f=>f.t+=dt); S.fx=S.fx.filter(f=>f.t<.7); }, fxDraw=(g,S)=>{ for(const f of S.fx){ g.globalAlpha=1-f.t/.7; tx(g,f.m,f.x,f.y-f.t*46,30,f.c); g.globalAlpha=1; } };
/* AI 로봇: 평소 점수와 지금 빠르기에 맞춰 점수를 내요. 앞서면 조금 느려지고 뒤지면 조금 빨라져서 끝까지 비슷해요.
   판마다 한두 점 앞서거나 뒤지려고 하고(lead), 두 번 내리 진 학생에게는 뒤지는 쪽, 두 번 내리 이긴 학생에게는 앞서는 쪽으로 해서 이기고 지는 일이 번갈아 나와요. */
function rival(par,v){ const h=v.h||[], r=(v.r||[]).slice(-2), E=h.length?h.reduce((a,b)=>a+b,0)/h.length:par, lead=(r.length===2&&r[0]===r[1]&&r[0]?r[0]:Math.random()<.5?-1:1)*1.5; let a=0,t=0;
  return {score:0,step(dt,my){ t+=dt; const q=Math.min(1,t/10), rate=E/GT*(1-q)+my/t*q, gap=Math.max(1.6,my*.12); a+=Math.max(.05,rate)*clamp(1-(this.score-my-lead)/gap*.6,.1,2.4)*dt*(.4+Math.random()*1.2); while(a>=1){ a--; this.score++; } }}; }
function mkGame(G){ let s=null, P=null, ai=null; const box=h=>{ $('#B').innerHTML=h; }, vs=()=>{ ST.vs=ST.vs||{}; return ST.vs[G.k]=ST.vs[G.k]||{w:0,d:0,l:0,r:[],h:[]}; }, tally=v=>`AI 로봇과 지금까지 ${v.w}번 이기고 ${v.l}번 졌어요${v.d?` (비김 ${v.d}번)`:''}`;
  function open(){ SIM.stop(); CUR=api; P=null; const v=vs(); view('lab'); $('#T').textContent=`게임: ${G.n}`;
    box(`<div class="q">${G.q}</div><ul class="how">${G.how.map(x=>`<li>${x}</li>`).join('')}</ul><div class="say"><span class="em">🤖</span><div><b>30초 동안 AI 로봇과 겨뤄요.</b> 로봇은 내 실력에 맞춰 힘을 내요.${v.w+v.l+v.d?`<br>${tally(v)}`:''}</div></div><div class="nav"><button class="gh" data-xb>${pickT()}</button><button class="go" data-g="play">시작하기</button></div><div class="duo"><div><h3>우리 반 순위</h3><div id="gRank"></div></div></div>`); scrollTo(0,0); rank(); }
  function play(){ const me=P={left:GT,cd:3,on:0}; s=G.init(dice(kday()*31+G.seed)); ai=rival(G.par,vs()); let said='', shown='';
    box(`<div class="vs"><span>나 <b id="gMe">0</b>점</span><em id="gT">${GT}초</em><span>AI 로봇 <b id="gAi">0</b>점</span></div><canvas class="cv tap${G.btns?' low':''}" id="gCv" tabindex="0" aria-label="${G.keys}"></canvas>${G.btns?`<div class="pad">${G.btns.map(b=>`<button data-b="${b[0]}" class="${b[2]||''}">${b[1]}</button>`).join('')}</div>`:''}<div class="live" id="gLive" aria-live="polite"></div><div class="nav"><button class="gh" data-g="open">그만하기</button></div>`);
    const cv=$('#gCv'), xy=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]; }, up=()=>{ if(s.msg!==said){ said=s.msg; $('#gLive').textContent=said; } const n=`${s.score}/${ai.score}/${Math.ceil(me.left)}`; if(n!==shown){ shown=n; $('#gMe').textContent=s.score; $('#gAi').textContent=ai.score; $('#gT').textContent=Math.ceil(me.left)+'초'; $('#gT').className=me.left<6?'hot':''; } }; cv.focus({preventScroll:true}); s.msg='셋을 세면 시작해요';
    cv.onpointerdown=e=>{ e.preventDefault(); if(me.on!==1) return; try{ cv.setPointerCapture(e.pointerId); }catch(_){} me.pid=e.pointerId; G.down(s,...xy(e),me); }; cv.onpointermove=e=>{ if(me.on===1&&G.move&&e.pointerId===me.pid) G.move(s,...xy(e),me); }; cv.onpointerup=cv.onpointercancel=e=>{ if(e.pointerId===me.pid){ me.pid=null; G.up&&G.up(s,me); } };
    /* 버튼은 누르는 순간 바로 움직여요. 키보드로 누른 것은 click으로 와요. */
    const pad=$('#B .pad'); if(pad){ const hit=e=>{ const b=e.target.closest('[data-b]'); if(b&&me.on===1) G.act(s,b.dataset.b,me); }; pad.onpointerdown=e=>{ e.preventDefault(); hit(e); }; pad.onclick=e=>{ if(e.detail===0) hit(e); }; }
    cv.onkeydown=e=>{ if(me.on===1&&G.key&&G.key(s,e.key,me)) e.preventDefault(); };
    SFX.pop(); SIM.run(cv,dt=>{ if(me.on===0){ const a=Math.ceil(me.cd); me.cd-=dt; if(me.cd<=0){ me.on=1; s.msg=G.start; SFX.find(); } else if(Math.ceil(me.cd)<a) SFX.pop(); return; } if(me.on===2) return;
      G.step(s,dt,me); ai.step(dt,s.score); const a=Math.ceil(me.left); me.left-=dt; if(me.left<=5&&me.left>0&&Math.ceil(me.left)<a) tone(880,.06,.05); if(me.left<=0){ me.left=0; me.on=2; s.msg='끝!'; SFX.stamp(); setTimeout(()=>{ if(P===me&&CUR===api) end(); },1100); } },
      g=>{ G.draw(g,s); HUM.set(me.on===1&&G.hum?G.hum(s):[]); g.fillStyle='#2B2F55'; g.fillRect(0,0,W,12); g.fillStyle=me.left<6?'#F2836B':'#FFE7A8'; g.fillRect(0,0,W*Math.min(1,me.left/GT),12);
        if(me.on!==1){ g.fillStyle='rgba(43,47,85,.62)'; g.fillRect(0,0,W,H); tx(g,me.on?'끝!':String(Math.max(1,Math.ceil(me.cd))),W/2,H/2+40,120,'#FFE7A8'); } up(); }); scrollTo(0,0); }
  function end(){ SIM.stop(); P=null; ST.best=ST.best||{}; const old=ST.best[G.k]||0, top=s.score>old, d=Math.sign(s.score-ai.score), v=vs(); if(top) ST.best[G.k]=s.score; v[d>0?'w':d<0?'l':'d']++; v.r=[...v.r,d].slice(-2); v.h=[...v.h,s.score].slice(-3); save(); send({action:'game',game:G.k,score:s.score,hit:s.hit,bad:s.bad,miss:s.miss}); if(d>0) SFX.find();
    box(`<div class="score"><h2>${d>0?'AI 로봇을 이겼어요!':d<0?'아쉽게 졌어요. 다시 겨뤄 봐요!':'AI 로봇과 비겼어요!'}</h2><b>${s.score} 대 ${ai.score}</b>${top?(old?`내 최고 점수를 ${s.score-old}점 넘었어요!`:'첫 점수를 남겼어요!'):`내 최고 점수는 ${ST.best[G.k]||0}점이에요`}<br>${tally(v)}</div><div class="nav"><button class="gh" data-g="lab">실험 다시 보기</button><button class="go" data-g="play">한 번 더</button></div><div class="duo"><div><h3>돌아보기</h3>${G.review(s)}</div><div><h3>우리 반 순위</h3><div id="gRank"></div></div></div><div class="nav"><button class="gh" data-xb>${pickT()}</button></div>`); scrollTo(0,0); rank(); }
  async function rank(){ const el=$('#gRank'), id=ST.id; el.innerHTML='<p>순위를 불러오고 있어요</p>'; let h='<p>인터넷이 연결되면 순위가 보여요.</p>';
    try{ for(let i=0;i<40&&ST.q.length&&(busy||!off);i++) await new Promise(r=>setTimeout(r,300)); const j=await MAG.call({action:'rank',id,game:G.k}); if(j.ok){ const li=x=>`<li class="${x.id===id?'me':''}"><span>${x.at}등</span><span>${x.id}${x.id===id?' (나)':''}</span><span>${x.score}점</span></li>`; h=j.top.length?`<ol class="rk">${j.top.map(li).join('')}${j.me&&!j.top.some(x=>x.id===id)?'<li class="gap">⋮</li>'+li(j.me):''}</ol><p style="color:var(--mut);font-size:15px">저마다 가장 높은 점수가 계속 남아요.</p>`:'<p>아직 점수가 없어요. 첫 번째로 도전해 봐요!</p>'; } }catch(e){}
    if(el.isConnected&&ST.id===id) el.innerHTML=h; }
  function click(e){ const b=e.target.closest('[data-g],[data-xb]'); if(!b) return; SFX.pop(); if(b.dataset.g==='play') play(); else if(b.dataset.g==='open') open(); else if(b.dataset.g==='lab'){ TAB='lab'; RUN[G.k].start(); } else home(); }
  const api={G,n:G.n,open,click,get s(){return s;},get P(){return P;},get ai(){return ai;}}; GAME[G.k]=api; }
