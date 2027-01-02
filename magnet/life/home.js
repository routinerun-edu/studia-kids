/* 첫 화면과 화면 바꾸기. 들어가기는 대문에서 하고, 아이디가 없으면 대문으로 보내요. */
const WHY={noid:'없는 아이디예요',off:'지금은 쓸 수 없는 아이디예요'};
const leave=()=>{ write(NOW,{}); location.href='../'; };
let TAB='lab'; const pickT=()=>TAB==='game'?'게임 고르기':'실험 고르기';
function view(v){ for(const k of['home','lab']) $('#'+k).hidden=k!==v; $('#hero').hidden=v!=='home'; }
function route(){ const h=location.hash.slice(1); home(h==='game'||h==='quiz'?h:'lab'); }
addEventListener('hashchange',()=>{ route(); scrollTo(0,0); });
function home(t){ SIM.stop(); CUR=null; if(typeof t==='string') TAB=t; if(ST.gm===0&&TAB==='game') TAB='lab'; view('home'); const n=cnt(), G=TAB==='game'; if(location.hash!=='#'+TAB) history.replaceState(null,'','#'+TAB); $('#roomBtn').hidden=!MAG.roomOpen(); whoDraw(); [...$('#tabs').children].forEach(a=>{ if(a.hash==='#game') a.hidden=ST.gm===0; const on=a.hash==='#'+TAB; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); });
  $('#cnt').textContent=`도장 ${n}/8`; $('#dots').innerHTML=[...Array(8)].map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join(''); $('#ttl').textContent=ST.title?'칭호: 작은 생물 박사':'8개를 모으면 작은 생물 박사!';
  $('#grid').className=TAB==='quiz'?'grid qs':'grid'; if(TAB==='quiz'){ $('#grid').innerHTML=LIFQ.map((x,i)=>`<button class="qset" data-quiz="${i}"><b>${i+1}. ${x.n}</b><span>${x.d}</span><span class="got">${ST.qz&&x.k in ST.qz?`${x.q.length}문제 가운데 ${ST.qz[x.k]}개를 한 번에 맞혔어요`:`${x.q.length}문제`}</span></button>`).join(''); return hero(); }
  $('#grid').innerHTML=EXP.map((e,i)=>{ const d=ST.done[e.k], lock=!MAG.allGames(ST.id)&&(G?!d:e.sp&&n<8), nm=G?GAME[e.k].n:e.n, sub=G?(!lock?(ST.best&&ST.best[e.k]?`내 최고 점수 ${ST.best[e.k]}점`:'아직 점수가 없어요'):`'${e.n}' 실험을 끝내면 열려요`):lock?'도장 8개를 모으면 열려요':e.d; return `<button class="ex ${e.sp?'sp':''}" ${G?'data-game':'data-go'}="${e.k}" ${lock?'disabled':''}><canvas data-th="${i}" width="480" height="${e.sp?270:300}" aria-hidden="true"></canvas>${e.sp?'<div>':''}<b>${e.sp&&!G?'특별 실험: ':''}${nm}</b><span>${sub}</span>${e.sp?'</div>':''}${d&&!G?'<i class="st">참잘</i>':''}</button>`; }).join('');
  document.querySelectorAll('[data-th]').forEach(c=>{ const g=c.getContext('2d'); g.scale(.75,.75); EXP[+c.dataset.th].C.thumb(g); }); hero(); }
function notes(){ SIM.stop(); view('lab'); $('#T').textContent='내 실험 노트'; CUR={click:e=>{ if(e.target.closest('[data-xb]')) home(); }}; const L=EXP.filter(e=>ST.done[e.k]);
  $('#B').innerHTML=(L.length?L.map(e=>{ const c=e.C.concl; return `<div class="note"><b>${e.n}</b><br>${fillIn(c.t,i=>`<b>${c.a[i]}</b>`,c.a)}<small>${e.C.note}</small></div>`; }).join(''):'<div class="say">'+EYE+'<div>아직 노트가 비어 있구나. 실험을 하나 끝내면 알아낸 것이 여기에 적힌단다.</div></div>')+'<div class="nav"><button class="go" data-xb>실험 고르러 가기</button></div>'; scrollTo(0,0); }
$('#grid').onclick=e=>{ const z=e.target.closest('[data-quiz]'); if(z){ SFX.pop(); quiz(+z.dataset.quiz); return; } const m=e.target.closest('[data-game]'); if(m){ SFX.pop(); GAME[m.dataset.game].open(); return; } const b=e.target.closest('[data-go]'); if(b){ SFX.pop(); RUN[b.dataset.go].start(); } };
$('#lab').addEventListener('click',e=>CUR&&CUR.click(e)); $('#X').onclick=e=>{ e.stopPropagation(); home(); }; $('#noteBtn').onclick=notes;
const sndT=()=>document.querySelectorAll('[data-snd]').forEach(b=>{ b.textContent=ST.snd?'소리 켜짐':'소리 꺼짐'; b.setAttribute('aria-pressed',!!ST.snd); });
document.querySelectorAll('[data-snd]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); ST.snd=ST.snd?0:1; save(); sndT(); if(ST.snd) SFX.pop(); else { HUM.off(); if(AC) OUT.gain.value=0; } }); sndT();
addEventListener('online',flush);
/* 서버에 있는 기록으로 도장을 채워요 */
function enter(j){ for(const k in j.done) if(RUN[k]) ST.done[k]=ST.done[k]||{ok:j.done[k].ok,at:0}; if(cnt()>=8) ST.title=1; ST.qz=ST.qz||{}; for(const x of LIFQ) if(x.k in(j.quiz||{})) ST.qz[x.k]=Math.max(ST.qz[x.k]||0,j.quiz[x.k]); ST.gm=j.game===0?0:1; save(); if(!CUR) route(); flush(); }
async function boot(){ if(!ST.id) return leave(); route(); try{ const j=await MAG.call({action:'login',id:ST.id}); if(j.ok) enter(j); else if(WHY[j.code]) leave(); }catch(e){ off=1; whoDraw(); } }
/* 현미경 속 연못 그림: 손을 댄 곳으로 짚신벌레가 헤엄쳐 와요 */
let RP=[], hr=0; const HP=[0,1,2].map(i=>({x:-1,y:0,a:i*2+.4})); function hero(){ const c=$('#heroCv'), w=c.clientWidth, h=c.clientHeight; if(!w) return; const k=Math.min(2,devicePixelRatio||1); if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){ c.width=Math.round(w*k); c.height=Math.round(h*k); } const g=c.getContext('2d'); g.setTransform(k,0,0,k,0,0); g.fillStyle='#2B3465'; g.fillRect(0,0,w,h);
  const now=performance.now()/1000, z=Math.min(1.25,Math.max(.8,w/900)), cx=w*(w<700?.72:.76), cy=h*.5, l=RP.at(-1); for(let i=0;i<26;i++) disc(g,rnd(i)*w,rnd(i+40)*h,1.5+rnd(i+80)*4,'#4A558F');
  spiro(g,w*.52,h*1.06,w*1.02,h*.56,26*z); spiro(g,w*.6,-8,w*1.04,h*.36,20*z);
  HP.forEach((p,i)=>{ if(p.x<0){ p.x=cx+(i-1)*118*z; p.y=cy+[-18,40,-52][i]*z; } if(l){ const tx0=l[0]+(i-1)*62*z, ty=l[1]+[0,34,-34][i]*z, d=hyp(tx0-p.x,ty-p.y); if(d>4){ p.a=Math.atan2(ty-p.y,tx0-p.x); p.x+=(tx0-p.x)*.05; p.y+=(ty-p.y)*.05; } } para(g,p.x,p.y,z*(1.15-i*.14),p.a,now); });
  RP=RP.filter(p=>now-p[2]<2.6); if(RP.length&&!$('#hero').hidden&&!hr) hr=requestAnimationFrame(()=>{ hr=0; hero(); }); }
const hv=$('.hero'), spark=e=>{ if(matchMedia('(prefers-reduced-motion:reduce)').matches) return; const r=hv.getBoundingClientRect(), l=RP.at(-1), x=e.clientX-r.left, y=e.clientY-r.top; if(l&&hyp(l[0]-x,l[1]-y)<46) return; RP.push([x,y,performance.now()/1000]); RP=RP.slice(-8); hero(); }; hv.addEventListener('pointermove',spark); hv.addEventListener('pointerdown',spark); addEventListener('resize',()=>{ if(!$('#hero').hidden) hero(); });
document.fonts&&document.fonts.ready.then(()=>{ if(!CUR&&ST.id) route(); }); PEOPLE.then(()=>{ if(!CUR&&ST.id) route(); }); boot();
if(/[?&]dbg=1/.test(location.search)) window.__lab={rival,RUN,GAME,EXP,get ST(){return ST;},home};
