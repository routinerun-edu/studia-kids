/* 물 실험 8개와 특별 실험. 교재의 문제와 그림은 옮기지 않고 문장과 그림을 새로 만들었어요. */
const GLB=on=>btn('gl',on?'수증기 안경 벗기':'수증기 안경 쓰기',on);

/* ========== 09. 그릇을 바꿔 봐 ========== */
mkExp((()=>{ const FL=372, V=[{n:'네모 통',x:120},{n:'둥근 병',x:320},{n:'긴 컵',x:520}], HOME=[320,92], NM={ice:'얼음',wat:'물',gas:'수증기'};
  const inV=(i,x,y)=>i===0?Math.abs(x-120)<68&&y>FL-96&&y<FL-8:i===1?hyp(x-320,y-(FL-62))<52||(Math.abs(x-320)<20&&y>FL-142&&y<FL-100):Math.abs(x-520)<28&&y>FL-160&&y<FL-8;
  /* 어느 그릇에서나 넓이(부피)가 같게 물 높이를 정했어요 */
  const wtop=[FL-35,FL-67,FL-79];
  const vessel=(g,i,lid)=>{ const x=V[i].x, c='#DDF1F9'; if(i===0) line(g,[[x-74,FL-104],[x-74,FL-3],[x+74,FL-3],[x+74,FL-104]],c,6); if(i===2) line(g,[[x-34,FL-168],[x-34,FL-3],[x+34,FL-3],[x+34,FL-168]],c,6);
    if(i===1){ g.strokeStyle=c; g.lineWidth=6; g.lineCap='round'; g.beginPath(); g.moveTo(x-34,FL-148); g.lineTo(x-34,FL-109); g.arc(x,FL-62,58,-2.2,-.94,true); g.lineTo(x+34,FL-148); g.stroke(); }
    if(lid) box(g,x-[84,42,42][i],FL-[118,160,180][i],[168,84,84][i],14,6,'#E7A84B'); };
  const fillW=(g,i,k)=>{ const x=V[i].x; g.save(); g.beginPath(); if(i===0) g.rect(x-71,FL-104,142,101); else if(i===1) g.arc(x,FL-62,55,0,7); else g.rect(x-31,FL-168,62,165); g.clip(); const y=FL-3-(FL-3-wtop[i])*k; g.fillStyle=WAT; g.fillRect(x-80,y,160,200); g.fillStyle='#ffffff66'; g.fillRect(x-80,y,160,3); g.restore(); };
  const say={ice:i=>`${V[i].n}에 넣어도 얼음은 모양도 크기도 그대로예요`,wat:i=>`${V[i].n} 모양대로 물의 모양이 변했어요. 양은 그대로예요`,gas:i=>`${V[i].n}에 수증기를 넣고 뚜껑을 덮었어요. 그릇 안을 가득 채워요`};
  const put=(S,i,got)=>{ S.at=i; S.k=0; S.seen[S.m+i]=1; S.x=V[i].x; S.y=FL-60; S.msg=say[S.m](i); S.m==='ice'?SFX.ice():S.m==='wat'?SFX.pour(.6):SFX.hiss(); if([0,1,2].every(j=>S.seen[S.m+j])) got(S.m); };
  const back=S=>{ S.at=-1; S.hx=HOME[0]; S.hy=HOME[1]; };
  return {k:'wform',n:'그릇을 바꿔 봐',d:'얼음, 물, 수증기를 여러 그릇에 담아요',
  q:'얼음과 물, 수증기를 모양이 다른 그릇에 옮겨 담으면 <b>모양이 어떻게 될까요?</b>',
  pred:[['a','셋 다 그릇에 따라 모양이 변한다'],['b','얼음은 그대로이고, 물과 수증기는 그릇에 따라 모양이 변한다'],['c','얼음과 물은 그대로이고, 수증기만 모양이 변한다']],ans:'b',
  help:'담을 것을 고르고, 끌어서 세 그릇에 차례로 옮겨 담아요. 아래 그릇 이름을 눌러도 돼요.',
  init:()=>({m:'ice',at:-1,k:0,t:0,x:320,y:92,hx:320,hy:92,gl:0,seen:{},msg:'얼음을 끌어서 그릇에 넣어 보세요'}),
  ctrl:S=>row(...Object.keys(NM).map(k=>btn('m:'+k,NM[k],S.m===k)))+row(...V.map((v,i)=>btn('v:'+i,v.n,S.at===i)))+row(GLB(S.gl)),
  act(S,a,got){ const[c,v]=a.split(':'); if(c==='m'){ S.m=v; back(S); S.x=320; S.y=92; S.msg=v==='gas'?'수증기가 든 봉지예요. 눈에는 아무것도 보이지 않아요':`${josa(NM[v],'을','를')} 끌어서 그릇에 넣어 보세요`; } if(c==='v') put(S,+v,got); if(c==='gl'){ S.gl^=1; if(S.gl&&S.m==='gas') got('see'); S.msg=S.gl?'안경을 쓰면 눈에 보이지 않는 수증기를 점선 동그라미로 보여 줘요':'안경을 벗었어요. 수증기는 원래 눈에 보이지 않아요'; } },
  down(S,x,y){ if(hyp(x-S.x,y-S.y)<90||S.at>=0&&Math.abs(x-V[S.at].x)<90&&y>FL-190){ if(S.at>=0){ S.at=-1; S.x=x; S.y=y; } S.dg=[x-S.x,y-S.y]; } },
  move(S,x,y){ if(S.dg){ S.x=clamp(x-S.dg[0],50,590); S.y=clamp(y-S.dg[1],50,330); } },
  up(S,got){ if(!S.dg) return; S.dg=null; const i=V.findIndex(v=>Math.abs(v.x-S.x)<84); if(i>=0&&S.y>130) put(S,i,got); else back(S); },
  step(S,dt,got){ S.t+=dt; S.k=Math.min(1,S.k+dt*1.5); if(S.at<0&&!S.dg){ S.x=ease(S.x,S.hx,dt*9); S.y=ease(S.y,S.hy,dt*9); } if(S.gl&&S.m==='gas') got('see'); },
  live:S=>S.msg,
  draw(g,S){ room(g,FL); const lid=S.m==='gas'&&S.at>=0;
    V.forEach((v,i)=>{ const on=S.at===i; if(on){ if(S.m==='ice') cube(g,v.x,ease(FL-150,FL-32,S.k*S.k),54); if(S.m==='wat') fillW(g,i,S.k); if(lid&&S.gl) gas(g,S.t,v.x-70,FL-160,140,155,26,(x,y)=>inV(i,x,y),S.k); } vessel(g,i,lid&&on); tag(g,v.n,v.x,FL+36,on?'#FFE7A8':'#EAD3B0'); });
    if(S.at<0){ const{x,y}=S; if(S.m==='ice') cube(g,x,y,54); if(S.m==='wat'){ g.save(); g.translate(x,y); if(y>150) g.rotate(-.35); g.fillStyle=WAT; g.fillRect(-32,-2,64,34); beaker(g,0,34,66,74); g.restore(); } if(S.m==='gas'){ box(g,x-46,y-44,92,92,16,'#ffffff26'); g.strokeStyle='#DDF1F9'; g.lineWidth=4; rr(g,x-46,y-44,92,92,16); g.stroke(); box(g,x-46,y-50,92,12,5,'#E7A84B'); if(S.gl) gas(g,S.t,x-34,y-28,68,64,12); } tag(g,NM[S.m],x,y+72); }
    if(S.at>=0) tag(g,S.m==='gas'?'그릇을 가득 채워요':'부피는 그대로예요',320,44); },
  thumb(g){ room(g,FL); fillW(g,0,1); fillW(g,1,1); cube(g,520,FL-32,54); [0,1,2].forEach(i=>vessel(g,i)); },
  find:[['ice','얼음을 세 그릇에 모두 담아 보기'],['wat','물을 세 그릇에 모두 담아 보기'],['gas','수증기를 세 그릇에 모두 담아 보기'],['see','수증기 안경으로 수증기 보기']],need:4,
  rows:[['얼음 (고체)','ice','그릇이 바뀌어도 <b>모양과 부피가 그대로</b>였어요.'],['물 (액체)','wat','그릇에 따라 <b>모양은 변하고 부피는 그대로</b>였어요.'],['수증기 (기체)','gas','모양이 변하고, 담긴 그릇을 <b>가득 채웠어요</b>.'],['안경을 벗으면','see','수증기는 있어도 <b>눈에 보이지 않아요</b>.']],
  say:'물은 하나인데 모습이 셋이로다. 얼음은 <b>고체</b>, 물은 <b>액체</b>, 수증기는 <b>기체</b>라 하느니라. 부피란 물체가 차지하는 크기를 말한단다.',
  concl:{t:'그릇이 바뀌어도 모양이 그대로인 얼음은 {0}이고, 그릇에 따라 모양은 변하지만 부피가 그대로인 물은 {1}예요.',o:[['고체','액체','기체'],['고체','액체','기체']],a:['고체','액체'],h:['얼음처럼 단단하고 모양이 그대로인 상태를 떠올려 봐요.','물처럼 흘러내리는 상태를 떠올려 봐요.']},note:'수증기는 눈에 보이지 않지만 공기 중에 있는 기체예요.'}; })());

/* ========== 10. 얼음의 변신 ========== */
mkExp((()=>{ const FL=330, ML=['처음','5분','10분','1시간','3시간','6시간'], X0=70, X1=570;
  /* p: 시간 막대의 자리(0에서 5). 얼음은 2에서 다 녹고, 물은 5에서 다 말라요 */
  const ice=p=>clamp(1-p/2,0,1), wat=p=>p<2?1-ice(p):clamp(1-(p-2)/2.9,0,1);
  const set=(S,x,got)=>{ const o=S.p; S.p=clamp((x-X0)/(X1-X0)*5,0,5); if(Math.floor(o*3)!==Math.floor(S.p*3)) S.p<2?SFX.drip():tone(500+S.p*60,.04,.04); see(S,got); };
  const see=(S,got)=>{ const p=S.p; if(p>.5) got('melt'); if(p>=2) got('wat'); if(S.gl&&p>2.2&&p<4.8) got('vap'); if(p>4.92) got('gone'); };
  return {k:'wmelt',n:'얼음의 변신',d:'손난로 위 얼음의 시간을 돌려 봐요',
  q:'얼음 접시를 따뜻한 손난로 위에 올려 두고 <b>아주 오래 기다리면</b> 접시에 무엇이 남을까요?',
  pred:[['a','물이 그대로 남아 있다'],['b','다시 얼음이 된다'],['c','물도 사라져서 아무것도 보이지 않는다']],ans:'c',
  help:'아래 시간 막대의 단추를 오른쪽으로 끌어 시간을 앞으로 돌려요.',
  init:()=>({p:0,t:0,gl:0}), pos:S=>[X0+(X1-X0)*S.p/5,400],
  ctrl:S=>row(GLB(S.gl))+row(btn('re','처음으로 되돌리기')), act(S,a,got){ if(a==='re') S.p=0; else S.gl^=1; see(S,got); },
  down(S,x,y,got){ S.dg=1; set(S,x,got); }, move(S,x,y,got){ if(S.dg) set(S,x,got); }, up(S){ S.dg=null; },
  step(S,dt){ S.t+=dt; },
  live:S=>{ const p=S.p; return p<.15?'얼음이 접시에 담겨 있어요. 시간을 앞으로 돌려 보세요':p<1.98?'얼음이 점점 작아지고 물이 생겨요':p<2.2?'얼음이 모두 녹아 물이 되었어요':p<4.92?'물이 점점 줄어들어요. 물은 어디로 갔을까요?':'물이 모두 사라졌어요. 수증기가 되어 공기 중으로 흩어졌어요'; },
  draw(g,S){ room(g,FL); const p=S.p, i=ice(p), w=wat(p); box(g,170,FL-34,300,40,14,'#C65A3C'); box(g,170,FL-34,300,12,10,'#E07A55'); tag(g,'손난로',320,FL-4,'#7e3322','#FFE9DC',17); for(const x of[205,435]) for(let k=0;k<2;k++) line(g,[0,1,2,3,4].map(j=>[x+k*22-10+Math.sin(j*1.6+S.t*3+k)*4,FL-42-j*7]),'#F6B79A88',3);
    if(w>0){ g.fillStyle=WAT; g.beginPath(); g.ellipse(320,FL-50,20+106*Math.sqrt(w),3+13*w,0,0,7); g.fill(); g.fillStyle='#ffffff55'; g.beginPath(); g.ellipse(296,FL-53,(20+106*Math.sqrt(w))*.35,1+3*w,0,0,7); g.fill(); }
    [[262,0],[322,.12],[380,-.1]].forEach(([x,a],j)=>cube(g,x,FL-48-34*i,68*Math.cbrt(i)*(i>0?1:0),a));
    line(g,[[176,FL-96],[182,FL-40],[458,FL-40],[464,FL-96]],'#DDF1F9',6);
    if(S.gl&&p>1.2&&p<4.95) vap(g,S.t,210,430,60,FL-60,22,p<2?.5:1); if(p>4.92) tag(g,'접시가 말랐어요',320,FL-76);
    tag(g,'얼음',90,60,i>.02?'#DDF2FA':'#5865A8',i>.02?INK:'#C3CCF0'); arrow(g,124,57,50,0,i<.98&&i>0?'#FFE7A8':'#7F8CC6'); tag(g,'물',206,60,w>.02?'#8CD0EE':'#5865A8',w>.02?INK:'#C3CCF0'); arrow(g,232,57,50,0,p>2?'#FFE7A8':'#7F8CC6'); tag(g,'수증기',328,60,p>2?'#FFE7A8':'#5865A8',p>2?INK:'#C3CCF0');
    box(g,X0,396,X1-X0,10,5,'#6d4522'); box(g,X0,396,(X1-X0)*p/5,10,5,'#FFE7A8'); ML.forEach((m,j)=>{ const x=X0+(X1-X0)*j/5; disc(g,x,401,5,'#FFF3D6'); tx(g,m,x,431,17,'#FFF3D6'); }); const kx=X0+(X1-X0)*p/5; disc(g,kx,401,18,'#2C3140'); disc(g,kx,401,13,'#FFE7A8'); tx(g,'시간 막대',320,376,17,'#FFF3D6'); },
  thumb(g){ this.draw(g,{p:.9,t:0,gl:0}); },
  find:[['melt','얼음이 작아지며 물이 생기는 모습'],['wat','얼음이 모두 녹은 모습'],['vap','물이 줄어들 때 수증기 안경으로 보기'],['gone','물이 모두 사라진 접시']],need:4,
  rows:[['5분 뒤','melt','얼음이 <b>작아지고</b> 접시에 물이 생겼어요.'],['10분 뒤','wat','고체인 얼음이 모두 액체인 <b>물</b>이 되었어요.'],['몇 시간 뒤','vap','물이 눈에 보이지 않는 <b>수증기</b>가 되어 떠올랐어요.'],['6시간 뒤','gone','물이 모두 수증기가 되어 <b>공기 중으로 흩어졌어요</b>.']],
  say:'물은 없어진 것이 아니라 <b>모습을 바꾼 것</b>이니라. 고체, 액체, 기체가 서로 다른 상태로 변하는 것을 <b>물의 상태 변화</b>라 한단다.',
  concl:{t:'얼음은 녹아서 {0}이 되고, 이것이 다시 {1}가 되어 공기 중으로 흩어졌어요.',o:[['물','돌','소금'],['얼음','수증기','먼지']],a:['물','수증기'],h:['얼음이 작아질 때 접시에 무엇이 생겼나요?','눈에 보이지 않는 기체의 이름을 떠올려 봐요.']},note:'얼음, 물, 수증기는 서로 다른 상태로 변할 수 있어요.'}; })());

/* ===== 11, 12가 함께 쓰는 시험관 ===== */
/* 시험관: (x,y)는 바닥 가운데, h는 내용물 높이, f는 언 정도, m은 표시선 [[높이, 색]] */
function tube(g,x,y,h,f,m=[],c=WAT){ const w=40, H=176; g.save(); g.beginPath(); g.moveTo(x-w/2,y-H); g.lineTo(x-w/2,y-w/2); g.arc(x,y-w/2,w/2,PI,0,true); g.lineTo(x+w/2,y-H); g.closePath(); g.fillStyle='#ffffff1f'; g.fill(); g.clip(); g.fillStyle=c; g.fillRect(x-w/2,y-h,w,h);
  if(f>0){ const e=1-f; g.fillStyle=ICE; g.fillRect(x-w/2,y-h,w,h); if(e>.02){ g.fillStyle=c; g.beginPath(); g.ellipse(x,y-h*.52,w*.46*Math.sqrt(e),h*.5*e,0,0,7); g.fill(); if(e>.8){ g.globalAlpha=(e-.8)*5; g.fillRect(x-w/2,y-h,w,h); g.globalAlpha=1; } } g.globalAlpha=f; for(let i=0;i<5;i++) line(g,[[x-12+rnd(i)*20,y-14-i*h*.17],[x-6+rnd(i+7)*18,y-26-i*h*.17]],'#ffffff',2.5); g.globalAlpha=1; } else { g.fillStyle='#ffffff66'; g.fillRect(x-w/2,y-h,w,3); } g.restore();
  g.strokeStyle='#DDF1F9'; g.lineWidth=4; g.beginPath(); g.moveTo(x-w/2,y-H); g.lineTo(x-w/2,y-w/2); g.arc(x,y-w/2,w/2,PI,0,true); g.lineTo(x+w/2,y-H); g.stroke(); box(g,x-25,y-H-16,50,22,5,'#E7A84B'); m.forEach(([v,k])=>{ const L=[[x-w/2-6,y-v],[x+w/2+6,y-v]]; line(g,L,'#fff',7); line(g,L,k,4); }); }
/* 튜브 얼음과자: h는 내용물 높이(최대 150) */
function tubePop(g,x,y,h,f,m=[]){ g.save(); const P=()=>{ g.beginPath(); g.moveTo(x-26,y); g.quadraticCurveTo(x-32,y-60,x-22,y-104); g.quadraticCurveTo(x-13,y-122,x-13,y-168); g.lineTo(x+13,y-168); g.quadraticCurveTo(x+13,y-122,x+22,y-104); g.quadraticCurveTo(x+32,y-60,x+26,y); g.closePath(); }; P(); g.fillStyle='#ffffff30'; g.fill(); g.save(); g.clip(); g.fillStyle=f>.5?'#FFC46B':'#F39A2D'; g.fillRect(x-40,y-h,80,h); if(f>0){ g.globalAlpha=f; for(let i=0;i<9;i++) line(g,[[x-18+rnd(i)*34,y-10-i*16],[x-14+rnd(i+3)*30,y-20-i*16]],'#FFF1D0',3); g.globalAlpha=1; } g.restore(); P(); g.strokeStyle='#F4F1E6'; g.lineWidth=4; g.stroke(); g.restore(); m.forEach(([v,k])=>{ const L=[[x-22,y-v],[x+22,y-v]]; line(g,L,'#fff',7); line(g,L,k,4); }); }
/* 표시선 둘레를 크게 보여 주는 돋보기 */
const zoom=(g,x,y,h,f,m,c)=>lens(g,x,y,54,()=>{ const k=2.6, y0=y+(m[0]?m[0][0]:h)*k; g.fillStyle='#ffffff18'; g.fillRect(x-34,y-60,68,120); g.fillStyle=f>.5?(c?'#FFC46B':ICE):(c||WAT); g.fillRect(x-34,y0-h*k,68,200); line(g,[[x-36,y-60],[x-36,y+60]],'#DDF1F9',6); line(g,[[x+36,y-60],[x+36,y+60]],'#DDF1F9',6); m.forEach(([v,q])=>line(g,[[x-44,y0-v*k],[x+44,y0-v*k]],q,6)); });
const MK0='#2F62D9', MK1='#D8433B';
/* 자리: 받침대, 저울, 비커. 물체를 끌거나 단추로 옮겨요 */
const ST3={x:[118,318,524],n:['받침대','전자저울','비커']};
const near3=x=>ST3.x.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(ST3.x[b]-x)?i:b,0);
const drag3=(go,y0=300)=>({down(S,x,y){ if(Math.abs(x-S.x)<62&&y>90&&y<350) S.dg=[x-S.x,y-S.y]; },move(S,x,y){ if(S.dg){ S.x=clamp(x-S.dg[0],60,580); S.y=clamp(y-S.dg[1],190,320); } },up(S,got){ if(S.dg){ S.dg=null; go(S,near3(S.x),got); } }});

/* 물이 얼 때 부피가 늘어나는 까닭: 알갱이가 육각형으로 늘어서며 사이가 비어요 */
const HEX=(()=>{ const d=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`, A=[[22,30],[37,24],[52,31],[29,44],[45,42],[60,45],[24,58],[39,57],[54,59],[34,71],[49,72],[63,64]], hex=(x,y)=>[...Array(6)].map((_,i)=>[x+22*Math.sin(i*PI/3),y-22*Math.cos(i*PI/3)]), B=[[150,38],[188.1,38],[169,71]].flatMap(p=>hex(...p)), L=[[150,38],[188.1,38],[169,71]].map(p=>`<polygon points="${hex(...p).map(q=>q.map(v=>v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#8F9BD0" stroke-width="3"/>`).join('');
  return `<br><svg viewBox="0 0 230 124" style="display:block;width:230px;height:124px;margin:8px 0 2px;max-width:100%" role="img" aria-label="물 알갱이는 가까이 모여 있고, 얼음 알갱이는 육각형으로 늘어서서 사이가 비어 있는 그림">${A.map(p=>d(...p,'#3E93BF')).join('')}${L}${B.map(p=>d(...p,'#6CB6D6')).join('')}<text x="42" y="116" text-anchor="middle" font-size="16" fill="currentColor">물</text><text x="169" y="116" text-anchor="middle" font-size="16" fill="currentColor">얼음</text></svg>얼 때 물 알갱이들이 육각형으로 늘어서면서 사이에 빈 곳이 생기기 때문이란다.`; })();
/* ========== 11. 물이 얼면 키가 클까 ========== */
mkExp((()=>{ const FL=340, WG=24.6, SY=[FL-20,FL-56,FL-24], H0=100, hh=S=>H0*(1+.09*S.f);
  const go=(S,i,got)=>{ const need=!S.m0?'먼저 물의 높이를 파란 선으로 표시해요':S.w0==null?'얼리기 전에 무게도 재 둬요':''; if(i===2&&need){ SFX.no(); S.msg=need; S.at=S.at===2?0:S.at; return; } S.at=i;
    if(i===1){ SFX.pop(); const v=WG; if(S.f===0){ S.w0=v; S.msg=`얼기 전의 무게는 ${v} g이에요`; got('w0'); } else if(S.f>=1){ S.w1=v; S.msg=`겉에 묻은 물을 닦고 쟀어요. 언 뒤에도 ${v} g이에요!`; got('w1'); } else S.msg='아직 덜 얼었어요. 얼음 비커에 다시 넣어요'; }
    if(i===2){ SFX.ice(); S.msg=S.salt?'시험관이 아주 차가워지고 있어요':'얼음만으로는 물이 얼지 않아요. 소금을 뿌려 더 차갑게 해 봐요'; } if(i===0) S.msg=S.f>=1?'꽁꽁 얼었어요. 높이와 무게를 살펴봐요':'시험관을 받침대에 놓았어요'; };
  return {k:'wfreeze',n:'물이 얼면 키가 클까',d:'물을 얼려 높이와 무게를 재요',
  q:'시험관에 든 물을 꽁꽁 얼리면 <b>높이와 무게</b>는 어떻게 될까요?',
  pred:[['a','높이도 높아지고 무게도 무거워진다'],['b','높이는 높아지고 무게는 그대로이다'],['c','높이도 무게도 그대로이다']],ans:'b',
  help:'물의 높이를 표시하고 무게를 잰 뒤, 얼음 비커에 넣어 얼려요. 시험관은 끌거나 단추로 옮겨요.',
  init:()=>({x:118,y:SY[0],at:0,f:0,t:0,salt:0,tp:0,m0:0,m1:0,w0:null,w1:null,sp:[],msg:'먼저 물의 높이를 표시해 볼까요?'}),
  ctrl:S=>row(btn('mark',S.f>=1?'언 뒤 높이 표시하기':'물 높이 표시하기',0,S.f>=1?S.m1:S.m0||S.f>0),btn('salt','소금 뿌리기',S.salt,S.salt))+row(btn('g:1','저울에 올리기',S.at===1),btn('g:2','얼음 비커에 넣기',S.at===2))+row(btn('re','새 시험관으로 다시')),
  act(S,a,got){ if(a==='mark'){ if(S.f>=1){ S.m1=1; S.msg='빨간 선이 파란 선보다 높아요. 물이 얼면서 부피가 늘어났어요'; got('up'); } else { S.m0=1; S.msg='파란 선으로 표시했어요. 이제 저울에 올려 무게를 재요'; got('m0'); } } if(a==='salt'){ S.salt=1; SFX.ice(); S.sp=[...Array(26)].map((_,i)=>({x:470+rnd(i)*108,y:60-rnd(i+9)*90,t:0})); S.msg='얼음에 소금을 섞으면 훨씬 차가워져요'; } if(a[0]==='g') go(S,+a[2],got); if(a==='re') Object.assign(S,this.init()); },
  ...drag3(go),
  step(S,dt){ S.t+=dt; if(!S.dg){ S.x=ease(S.x,ST3.x[S.at],dt*9); S.y=ease(S.y,SY[S.at],dt*9); } S.sp.forEach(p=>p.y+=230*dt); S.sp=S.sp.filter(p=>p.y<FL-90); S.tp=ease(S.tp,S.salt?-15:0,dt*1.2);
    if(S.at===2&&!S.dg&&S.salt&&S.f<1){ S.f=Math.min(1,S.f+dt/5.5); S.msg='바깥쪽부터 하얗게 얼고 있어요'; if(S.f>=1){ SFX.crack(); S.msg='꽁꽁 얼었어요! 언 뒤의 높이를 표시해 봐요'; } } },
  live:S=>S.msg,
  draw(g,S){ room(g,FL); box(g,60,FL-26,116,26,6,'#8a5c30'); scale(g,318,FL-56,S.at===1&&!S.dg?WG:null); const m=[]; if(S.m0) m.push([H0,MK0]); if(S.m1) m.push([H0*1.09,MK1]);
    const inB=S.at===2||S.dg&&S.x>460; if(inB) tube(g,S.x,S.y,hh(S),S.f,m); for(let i=0;i<15;i++) cube(g,466+(i%5)*29,FL-24-Math.floor(i/5)*29,29,(rnd(i)-.5)*.7); if(S.salt) for(let i=0;i<24;i++) disc(g,462+rnd(i)*124,FL-22-rnd(i+40)*72,2.4,'#fff'); beaker(g,524,FL-4,146,112); S.sp.forEach(p=>disc(g,p.x,p.y,3,'#fff')); tag(g,`${Math.round(S.tp)||0} ℃`,594,FL-152,S.salt?'#A9D6E8':'#5865A8',S.salt?INK:'#EEF2FF'); if(!inB) tube(g,S.x,S.y,hh(S),S.f,m);
    zoom(g,212,80,hh(S),S.f,m); tag(g,S.m1?'빨강: 언 뒤':S.m0?'파랑: 처음':'물의 높이',318,40,'#FBF6EA'); [['받침대',118],['전자저울',318],[S.salt?'얼음과 소금':'얼음',524]].forEach(([n,x])=>tag(g,n,x,FL+38,'#EAD3B0')); if(S.w0!=null) tx(g,`얼기 전 ${S.w0} g`,16,FL+88,19,'#FFF3D6','left'); if(S.w1!=null) tx(g,`언 뒤 ${S.w1} g`,300,FL+88,19,'#FFF3D6','left'); },
  thumb(g){ room(g,360); tube(g,230,350,100,0,[[100,MK0]]); arrow(g,284,260,70,0); tube(g,410,350,113,1,[[100,MK0],[113,MK1]]); },
  find:[['m0','얼기 전 물의 높이 표시하기'],['w0','얼기 전 무게 재기'],['up','언 뒤의 높이 표시하기'],['w1','언 뒤의 무게 재기']],need:4,
  rows:[['얼기 전 높이','m0','파란 선으로 표시했어요.'],['언 뒤 높이','up','파란 선보다 <b>높아졌어요</b>. 부피가 늘어난 거예요.'],['얼기 전 무게','w0','24.6 g이었어요.'],['언 뒤 무게','w1','24.6 g으로 <b>그대로</b>였어요.']],
  say:'물이 얼면 <b>부피는 늘어나지만 무게는 그대로</b>이니라. 겨울에 물을 가득 담은 병이 부풀고, 수도 계량기가 터지는 까닭이 여기에 있단다.'+HEX,
  concl:{t:'물이 얼어 얼음이 되면 부피는 {0}, 무게는 {1}.',o:[['늘어나고','줄어들고','변하지 않고'],['무거워져요','가벼워져요','변하지 않아요']],a:['늘어나고','변하지 않아요'],h:['빨간 선과 파란 선 가운데 어느 것이 더 높았나요?','저울의 숫자가 바뀌었나요?']},note:'얼음에 소금을 섞으면 온도가 0 ℃보다 훨씬 낮아져서 물을 얼릴 수 있어요.'}; })());

/* ========== 12. 얼음과자의 빈자리 ========== */
mkExp((()=>{ const FL=340, SY=[FL-20,FL-56,FL-14], OB={tube:{n:'시험관',w:24.6,h:109},pop:{n:'얼음과자',w:83.0,h:160}}, hh=S=>{ const b=OB[S.o].h; return b/1.09*(1+.09*S.d.f); };
  const D=()=>({f:1,m0:0,m1:0,w0:null,w1:null}), pic=(g,o,x,y,h,f,m)=>o==='pop'?tubePop(g,x,y,h,f,m):tube(g,x,y,h,f,m);
  const go=(S,i,got)=>{ const d=S.d, O=OB[S.o]; if(i===2&&(!d.m0||d.w0==null)){ SFX.no(); S.msg=!d.m0?'녹이기 전에 높이를 먼저 표시해요':'녹이기 전에 무게도 재 둬요'; S.at=S.at===2?0:S.at; return; } S.at=i;
    if(i===1){ SFX.pop(); if(d.f>=1){ d.w0=O.w; S.msg=`녹기 전의 무게는 ${O.w.toFixed(1)} g이에요`; } else if(d.f<=0){ d.w1=O.w; S.msg=`겉의 물을 닦고 쟀어요. 녹은 뒤에도 ${O.w.toFixed(1)} g이에요!`; got(S.o+'W'); } else S.msg='아직 덜 녹았어요. 따뜻한 물에 다시 넣어요'; } if(i===2) SFX.pour(.3); };
  return {k:'wthaw',n:'얼음과자의 빈자리',d:'언 것을 녹여 높이와 무게를 재요',
  q:'꽁꽁 언 얼음과자가 튜브에 가득 차 있어요. 뚜껑을 열지 않고 <b>녹이면</b> 어떻게 될까요?',
  pred:[['a','위쪽에 빈자리가 생기고 무게는 그대로이다'],['b','위쪽에 빈자리가 생기고 무게는 가벼워진다'],['c','빈자리가 생기지 않고 그대로 가득 차 있다']],ans:'a',
  help:'시험관과 얼음과자를 하나씩 따뜻한 물에 녹여요. 녹이기 전과 녹인 뒤에 높이와 무게를 재요.',
  init(){ const a={tube:D(),pop:D()}; return {x:118,y:SY[0],at:0,o:'tube',a,d:a.tube,t:0,msg:'얼어 있는 높이를 먼저 표시해 볼까요?'}; },
  ctrl:S=>row(...Object.keys(OB).map(k=>btn('o:'+k,OB[k].n,S.o===k)))+row(btn('mark',S.d.f<=0?'녹은 뒤 높이 표시하기':'언 높이 표시하기',0,S.d.f<=0?S.d.m1:S.d.m0||S.d.f<1))+row(btn('g:1','저울에 올리기',S.at===1),btn('g:2','따뜻한 물에 넣기',S.at===2)),
  act(S,a,got){ const[c,v]=a.split(':'); if(c==='o'){ S.o=v; S.d=S.a[v]; S.at=0; S.x=118; S.y=SY[0]; S.msg=`${josa(OB[v].n,'을','를')} 가져왔어요. ${S.d.m0?'':'언 높이를 먼저 표시해요'}`; } if(c==='mark'){ const d=S.d; if(d.f<=0){ d.m1=1; S.msg=S.o==='pop'?'위쪽에 빈자리가 생겼어요. 부피가 줄어든 거예요':'파란 선이 빨간 선보다 낮아요. 부피가 줄어들었어요'; got(S.o); } else { d.m0=1; S.msg='빨간 선으로 표시했어요. 이제 무게를 재요'; } SFX.pop(); } if(c==='g') go(S,+v,got); },
  ...drag3(go),
  step(S,dt){ S.t+=dt; if(!S.dg){ S.x=ease(S.x,ST3.x[S.at],dt*9); S.y=ease(S.y,SY[S.at],dt*9); } const d=S.d; if(S.at===2&&!S.dg&&d.f>0){ const o=d.f; d.f=Math.max(0,d.f-dt/4.5); S.msg='얼음이 바깥쪽부터 녹고 있어요'; if(Math.floor(o*5)!==Math.floor(d.f*5)) SFX.drip(); if(d.f<=0) S.msg='다 녹았어요! 녹은 뒤의 높이를 표시해 봐요'; } },
  live:S=>S.msg,
  draw(g,S){ room(g,FL); const d=S.d, H=OB[S.o].h, m=[]; if(d.m0) m.push([H,MK1]); if(d.m1) m.push([H/1.09,MK0]); box(g,60,FL-26,116,26,6,'#8a5c30'); scale(g,318,FL-56,S.at===1&&!S.dg?OB[S.o].w:null); const inB=S.at===2||S.dg&&S.x>460; if(inB) pic(g,S.o,S.x,S.y,hh(S),d.f,m); g.globalAlpha=.55; water(g,454,FL-94,140,90,S.t,WAT); g.globalAlpha=1; beaker(g,524,FL-4,146,112); tag(g,'45 ℃',594,FL-152,'#F2B08A'); if(!inB) pic(g,S.o,S.x,S.y,hh(S),d.f,m);
    zoom(g,212,80,hh(S),d.f,m,S.o==='pop'?'#F39A2D':0); tag(g,d.m1?'파랑: 녹은 뒤':d.m0?'빨강: 녹기 전':'언 높이',322,40,'#FBF6EA'); [['받침대',118],['전자저울',318],['따뜻한 물',524]].forEach(([n,x])=>tag(g,n,x,FL+38,'#EAD3B0')); if(d.w0!=null) tx(g,`녹기 전 ${d.w0.toFixed(1)} g`,16,FL+88,19,'#FFF3D6','left'); if(d.w1!=null) tx(g,`녹은 뒤 ${d.w1.toFixed(1)} g`,300,FL+88,19,'#FFF3D6','left'); },
  thumb(g){ room(g,360); g.save(); g.translate(-60,-20); g.scale(1.1,1.1); tubePop(g,250,340,160,1); arrow(g,300,250,60,0); tubePop(g,420,340,143,0); g.restore(); },
  find:[['tube','시험관이 녹은 뒤 높이 표시하기'],['tubeW','시험관이 녹은 뒤 무게 재기'],['pop','얼음과자가 녹은 뒤 높이 표시하기'],['popW','얼음과자가 녹은 뒤 무게 재기']],need:4,
  rows:[['시험관의 높이','tube','언 높이보다 <b>낮아졌어요</b>. 부피가 줄어든 거예요.'],['시험관의 무게','tubeW','24.6 g으로 <b>그대로</b>였어요.'],['얼음과자의 높이','pop','튜브 위쪽에 <b>빈자리</b>가 생겼어요.'],['얼음과자의 무게','popW','83.0 g으로 <b>그대로</b>였어요.']],
  say:'얼음이 녹으면 <b>부피는 줄어들고 무게는 그대로</b>이니라. 얼 때 늘어난 만큼 다시 줄어드니, 처음 물의 높이로 돌아가는 셈이로다.',
  concl:{t:'얼음이 녹아 물이 되면 부피는 {0}, 무게는 {1}.',o:[['늘어나고','줄어들고','변하지 않고'],['무거워져요','가벼워져요','변하지 않아요']],a:['줄어들고','변하지 않아요'],h:['튜브 위쪽에 무엇이 생겼나요?','저울의 숫자가 바뀌었나요?']},note:'얼 때 늘어난 부피와 녹을 때 줄어든 부피는 같아요.'}; })());

/* ========== 13. 사라지는 물 그림 ========== */
mkExp((()=>{ const FL=330, A={x:60,y:92,w:220,h:200}, B={x:360,y:92,w:220,h:200}, PAP='#7A6BC4', WET='#43368A';
  const spd=S=>1/(S.sun&&S.wind?8:S.sun?16:S.wind?20:40), nm=S=>S.sun&&S.wind?'해와 바람':S.sun?'햇볕':S.wind?'바람':'그냥 두기';
  const paint=(S,x,y)=>{ const u=clamp(x-A.x,12,A.w-12), v=clamp(y-A.y,12,A.h-12), l=S.P.at(-1); if(!l||l[2]||hyp(l[0]-u,l[1]-v)>4){ S.P.push([u,v,0,S.nw]); S.nw=0; } if(S.P.length>400) S.P.shift(); };
  const pic=(g,R,S,w)=>{ if(w<=0||!S.P.length) return; g.save(); g.beginPath(); g.rect(R.x,R.y,R.w,R.h); g.clip(); g.globalAlpha=w; g.strokeStyle=WET; g.lineWidth=20; g.lineCap=g.lineJoin='round'; g.beginPath(); S.P.forEach((p,i)=>{ if(p[3]||!i){ g.moveTo(R.x+p[0],R.y+p[1]); g.lineTo(R.x+p[0]+.1,R.y+p[1]); } else g.lineTo(R.x+p[0],R.y+p[1]); }); g.stroke(); g.restore(); };
  const HEART=[...Array(30)].map((_,i)=>{ const a=i/29*2*PI; return [110+66*Math.sin(a)**3,96-4.4*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),0,i===0]; });
  const run=(S,got)=>{ if(S.P.length<8){ SFX.no(); S.msg='먼저 왼쪽 도화지에 물로 그림을 그려요'; return; } S.go=1; S.min=0; S.w=1; S.dr=0; SFX.wipe(); S.msg=`${nm(S)}: 두 그림을 지켜봐요`; };
  return {k:'wdry',n:'사라지는 물 그림',d:'물로 그림을 그리고 말려 봐요',
  q:'물로 똑같이 그린 그림 두 장 가운데 <b>한 장만 지퍼 백에 넣어</b> 잠갔어요. 시간이 지나면 어떻게 될까요?',
  pred:[['a','두 그림이 모두 사라진다'],['b','밖에 둔 그림만 사라진다'],['c','지퍼 백에 넣은 그림만 사라진다']],ans:'b',
  help:'왼쪽 도화지를 문질러 물로 그림을 그려요. 오른쪽에는 똑같은 그림이 그려져 지퍼 백에 들어가요.',
  init:()=>({P:[],nw:1,w:1,go:0,min:0,dr:0,t:0,sun:0,wind:0,gl:0,log:[],msg:'붓에 물을 묻혔어요. 왼쪽 도화지에 그려 보세요'}),
  ctrl:S=>row(btn('sun','햇볕 쬐기',S.sun,S.go),btn('wind','바람 불기',S.wind,S.go))+row(btn('go','시간 보내기',S.go,S.go),btn('heart','하트 그려 주기',0,S.go),btn('re','새로 그리기'))+row(GLB(S.gl)),
  act(S,a,got){ if(a==='sun'||a==='wind') S[a]^=1; if(a==='gl') S.gl^=1; if(a==='go') run(S,got); if(a==='heart'){ S.P=HEART.map(p=>[...p]); S.w=1; S.min=0; S.dr=0; SFX.wipe(); got('pic'); } if(a==='re'){ S.P=[]; S.nw=1; S.go=0; S.w=1; S.min=0; S.dr=0; S.msg='새 도화지예요. 물로 그려 보세요'; } },
  down(S,x,y){ if(S.go) return; if(S.w<1){ S.P=[]; S.w=1; S.dr=0; S.min=0; } S.dg=1; S.nw=1; paint(S,x,y); SFX.wipe(); }, move(S,x,y,got){ if(S.dg&&!S.go){ paint(S,x,y); S.bx=x; S.by=y; if(S.P.length>20) got('pic'); } }, up(S){ S.dg=null; },
  step(S,dt,got){ S.t+=dt; if(!S.go) return; S.min+=dt*4.5; S.w=Math.max(0,1-S.min*spd(S)); S.dr=Math.min(1,S.dr+dt*.16); if(S.dr>.5) got('bag'); if(S.w<=0){ S.go=0; const m=Math.round(1/spd(S)), n=nm(S); S.log=[...S.log.filter(l=>l[0]!==n),[n,m]].slice(-4); got('dry'); got('bag'); if(new Set(S.log.map(l=>l[0])).size>1) got('fast'); S.msg=S.log.length>1?`${n}: ${m}분 만에 말랐어요. 다른 방법과 비교해 봐요`:`${n}: ${m}분 만에 말랐어요. 햇볕이나 바람을 바꿔 다시 해 봐요`; S.dr=1; } },
  hum:S=>[0,S.wind&&S.go?.9:0], live:S=>S.msg,
  draw(g,S){ room(g,FL); if(S.sun){ g.fillStyle='#FFE7A81f'; g.beginPath(); g.moveTo(320,0); g.lineTo(0,FL); g.lineTo(W,FL); g.fill(); disc(g,320,34,24,'#FFD25E'); for(let i=0;i<8;i++) line(g,[[320+Math.cos(i*PI/4+S.t*.3)*32,34+Math.sin(i*PI/4+S.t*.3)*32],[320+Math.cos(i*PI/4+S.t*.3)*42,34+Math.sin(i*PI/4+S.t*.3)*42]],'#FFD25E',4); }
    for(const R of[A,B]){ box(g,R.x+5,R.y+7,R.w,R.h,4,'#00000033'); box(g,R.x,R.y,R.w,R.h,4,PAP); } pic(g,A,S,S.w); pic(g,B,S,1-S.dr*.12);
    if(S.wind) for(let i=0;i<5;i++){ const u=(S.t*.5+i*.21)%1; line(g,[0,1,2,3].map(j=>[-60+u*760+j*22,80+i*48+Math.sin(j+S.t*4)*5]),`rgba(232,245,251,${.5*Math.sin(u*PI)})`,3); }
    g.fillStyle='#EEF2FF2e'; g.fillRect(B.x-16,B.y-16,B.w+32,B.h+30); g.strokeStyle='#DDF1F9'; g.lineWidth=4; rr(g,B.x-16,B.y-16,B.w+32,B.h+30,10); g.stroke(); box(g,B.x-16,B.y-24,B.w+32,13,5,'#4FA7D0'); for(let i=0;i<34;i++) if(rnd(i)<S.dr) dewy(g,B.x+rnd(i+8)*B.w,B.y+rnd(i+60)*B.h,2.5+5*rnd(i+17)*S.dr);
    if(S.gl&&S.go){ vap(g,S.t,A.x+20,A.x+A.w-20,10,A.y+A.h-30,18); gas(g,S.t,B.x,B.y,B.w,B.h,9); } if(S.dg&&S.bx){ line(g,[[S.bx+4,S.by-6],[S.bx+44,S.by-62]],'#C98B4A',8); disc(g,S.bx+2,S.by-3,8,'#3c2f63'); }
    tag(g,'그대로 둔 것',A.x+110,FL+34,'#EAD3B0'); tag(g,'지퍼 백에 넣은 것',B.x+110,FL+34,'#EAD3B0'); tag(g,`${Math.floor(S.min)}분`,320,190,S.go?'#FFE7A8':'#5865A8',S.go?INK:'#EEF2FF'); S.log.forEach((l,i)=>tx(g,`${l[0]} ${l[1]}분`,20+i*155,FL+88,18,'#FFF3D6','left')); if(!S.P.length) tx(g,'여기에 그려요',A.x+110,A.y+106,22,'#E4DEFA'); },
  thumb(g){ this.draw(g,{P:HEART,w:.45,dr:.8,t:0,min:0,log:[],sun:0}); },
  find:[['pic','물로 그림 그리기'],['dry','그대로 둔 그림이 마르는 모습'],['bag','지퍼 백 안쪽에 맺힌 물방울'],['fast','두 가지 방법으로 말려 걸린 시간 비교하기']],need:4,
  rows:[['그대로 둔 그림','dry','물이 수증기가 되어 날아가 <b>그림이 사라졌어요</b>.'],['지퍼 백에 넣은 그림','bag','물이 날아가지 못해 그대로 있고, 안쪽에 <b>물방울</b>이 맺혔어요.'],['햇볕과 바람','fast','햇볕을 쬐거나 바람이 불면 <b>더 빨리</b> 말랐어요.']],
  say:'물이 <b>표면에서</b> 수증기로 변해 공기 중으로 날아가는 것을 <b>증발</b>이라 하느니라. 빨래가 마르고, 바닷물에서 소금을 얻는 것도 증발 덕분이란다.',
  concl:{t:'물이 {0}에서 수증기로 변해 공기 중으로 날아가는 현상을 {1}이라고 해요.',o:[['표면','바닥','가운데'],['증발','끓음','얼음']],a:['표면','증발'],h:['도화지 위의 물은 공기와 맞닿은 곳에서 날아갔어요.','젖은 빨래가 마를 때 일어나는 일이에요.']},note:'햇볕이 잘 들고 바람이 부는 곳에서는 물이 더 빨리 증발해요.'}; })());

/* ========== 14. 보글보글 관찰대 ========== */
/* 유리 주전자: 바닥 y, 물 높이 lv(0에서 1), 끓는 정도 b, 작은 기포 a */
function kettle(g,t,y,lv,a,b,mark){ const X=250, top=y-190, wy=y-14-150*lv; g.save(); g.beginPath(); g.moveTo(X-96,y-8); g.quadraticCurveTo(X-112,y-90,X-66,top+14); g.lineTo(X+66,top+14); g.quadraticCurveTo(X+112,y-90,X+96,y-8); g.closePath(); g.fillStyle='#ffffff17'; g.fill(); g.clip(); g.fillStyle=WAT; g.beginPath(); g.moveTo(X-120,y); for(let i=0;i<=20;i++) g.lineTo(X-120+i*12,wy+Math.sin(i*1.1+t*(b?9:2))*(1+b*6)); g.lineTo(X+120,y); g.fill(); if(a>0) bubbles(g,t,X-86,X+86,wy,y-10,Math.round(14*a),6,.5); if(b>0) bubbles(g,t,X-86,X+86,wy,y-8,Math.round(30*b),20,1.5); g.restore();
  line(g,[[X+94,y-104],[X+128,y-128],[X+146,y-166]],'#DDF1F9',24); line(g,[[X+94,y-104],[X+128,y-128],[X+146,y-168]],'#3A4680',15); g.strokeStyle='#DDF1F9'; g.lineWidth=5; g.beginPath(); g.moveTo(X-96,y-8); g.quadraticCurveTo(X-112,y-90,X-66,top+14); g.moveTo(X+66,top+14); g.quadraticCurveTo(X+112,y-90,X+96,y-8); g.lineTo(X-96,y-8); g.stroke(); box(g,X-76,top,152,15,6,'#E7A84B'); disc(g,X,top-5,9,'#E7A84B'); g.strokeStyle='#E7A84B'; g.lineWidth=12; g.beginPath(); g.arc(X-98,y-104,44,PI*.62,PI*1.4); g.stroke(); if(mark) line(g,[[X-100,y-14-150*mark],[X-58,y-14-150*mark]],MK1,5); }
mkExp((()=>{ const Y=300, L0=.72, SP=[396,Y-178];
  const spot=(S)=>{ const{x,y}=S, wy=Y-14-150*S.lv; if(S.fire<1&&S.b<.05&&S.a<.05) return S.T>30?'식고 있는 물이에요':'아직 거의 변화가 없어요'; if(x>150&&x<350&&y>wy+4&&y<Y){ return S.b>.3?'boil':S.a>.2?'air':'still'; } if(S.b>.3&&x>366&&x<440&&y<Y-160&&y>Y-212) return 'gap'; if(S.b>.3&&x>366&&y<=Y-212) return 'mist'; return ''; };
  const T={boil:'물속에서도 물이 수증기로 변해 큰 기포가 생겨요',air:'작은 기포예요. 물에 녹아 있던 공기가 빠져나오는 거예요',still:'아직 기포가 없어요. 표면에서만 천천히 증발해요',gap:'주둥이 바로 앞은 수증기(기체)라서 아무것도 보이지 않아요',mist:'하얀 김은 작은 물방울(액체)이에요. 수증기가 식어서 생겼어요'};
  return {k:'wboil',n:'보글보글 관찰대',d:'물을 끓이며 돋보기로 살펴봐요',
  q:'주전자의 물이 끓을 때 나오는 <b>하얀 김</b>은 무엇일까요?',
  pred:[['a','눈에 보이는 수증기이다'],['b','뜨거운 연기이다'],['c','수증기가 식어서 생긴 작은 물방울이다']],ans:'c',
  help:'물 높이를 표시하고 불을 켜요. 돋보기를 끌어서 물속과 주둥이 앞, 하얀 김을 살펴봐요.',
  init:()=>({x:500,y:260,T:20,a:0,b:0,lv:L0,fire:0,mk:0,t:0,msg:'먼저 물의 높이를 표시해 보세요',sp:''}), pos:S=>[S.x,S.y],
  ctrl:S=>row(btn('mark','물 높이 표시하기',S.mk,S.mk))+row(...['불 끄기','약한 불','센 불'].map((n,i)=>btn('f:'+i,n,S.fire===i)))+row(btn('re','물 다시 채우기')),
  act(S,a,got){ if(a==='mark'){ S.mk=S.lv; S.msg='빨간 선으로 표시했어요. 이제 불을 켜요'; got('mark'); } else if(a==='re'){ Object.assign(S,{T:20,a:0,b:0,lv:L0,fire:0}); SFX.pour(.6); S.msg='찬물을 다시 채웠어요'; } else if(!S.mk){ SFX.no(); S.msg='불을 켜기 전에 물의 높이부터 표시해요'; } else { S.fire=+a[2]; S.msg=S.fire?'물이 점점 뜨거워져요':'불을 껐어요. 처음 높이와 비교해 봐요'; if(S.fire) SFX.hiss(); } },
  down(S,x,y){ S.dg=hyp(x-S.x,y-S.y)<80?[x-S.x,y-S.y]:[0,0]; S.x=x-S.dg[0]; S.y=y-S.dg[1]; }, move(S,x,y){ if(S.dg){ S.x=clamp(x-S.dg[0],40,600); S.y=clamp(y-S.dg[1],40,380); } }, up(S){ S.dg=null; },
  step(S,dt,got){ S.t+=dt; const to=[20,100,100][S.fire], v=[3,7,15][S.fire]; S.T+=clamp(to-S.T,-v*dt,v*dt); S.a=ease(S.a,S.fire&&S.T>55&&S.T<99?1:0,dt*2); S.b=ease(S.b,S.fire&&S.T>=99?(S.fire===2?1:.5):0,dt*2.5); if(S.b>.2) S.lv-=S.b*dt*.022; if(S.lv<.2&&S.fire){ S.fire=0; S.lv=.2; S.msg='물이 많이 줄어서 불을 껐어요. 물이 다 없어질 때까지 끓이면 위험해요'; }
    if(S.lv<L0-.1){ got('low'); } const p=spot(S); S.sp=T[p]?p:''; if(p==='air') got('air'); if(p==='boil') got('boil'); if(p==='gap') S.g1=1; if(p==='mist') S.g2=1; if(S.g1&&S.g2) got('mist'); S.look=T[p]||''; },
  hum:S=>[S.b+S.a*.12,0,S.fire*.3], live:S=>S.look||S.msg,
  draw(g,S){ room(g,340); box(g,120,Y+4,260,36,8,'#56657A'); box(g,140,Y-6,220,12,5,S.fire?'#E8603C':'#6b7a82'); [0,1].forEach(i=>disc(g,170+i*28,Y+24,6,i<S.fire?'#FF8A5C':'#5d6b73')); if(S.b>.05){ mist(g,S.t,SP[0]+22,SP[1]-46,70,-90,20,S.b*1.5); } kettle(g,S.t,Y,S.lv,S.a,S.b,S.mk);
    tag(g,`${Math.round(S.T)} ℃`,74,60,S.T>=99?'#F2836B':'#FBF6EA'); if(S.b>.3&&S.sp!=='gap'){ tag(g,'주둥이 앞',470,Y-186,'#5865A8','#EEF2FF',16); } tag(g,'물 높이 표시',120,390,'#EAD3B0'); tx(g,S.mk?(S.lv<S.mk-.02?'처음보다 낮아졌어요':'처음 그대로예요'):'아직 표시하지 않았어요',190,396,19,'#FFF3D6','left');
    lens(g,S.x,S.y,58,()=>{ const{x,y}=S, p=S.sp; if(p==='boil'||p==='air'||p==='still'){ g.fillStyle=WAT; g.fillRect(x-60,y-60,120,120); if(p==='boil') bubbles(g,S.t,x-56,x+56,y-56,y+56,9,26,1.4); if(p==='air') bubbles(g,S.t,x-50,x+50,y-50,y+50,12,7,.5); } else if(p==='gap') vap(g,S.t*2,x-46,x+46,y-60,y+60,16); else if(p==='mist') for(let i=0;i<24;i++) dewy(g,x-54+rnd(i)*108,y-54+((rnd(i+7)*108-S.t*16*(1+rnd(i)))%108+108)%108,4+4*rnd(i+3)); else tx(g,'?',x,y+14,44,'#8F9BD0'); });
    const c={boil:'수증기 기포',air:'공기 기포',still:'물',gap:'수증기',mist:'작은 물방울'}[S.sp]; if(c) tag(g,c,clamp(S.x,80,560),S.y+82>420?S.y-72:S.y+82); },
  thumb(g){ room(g,370); g.save(); g.translate(20,20); mist(g,1.2,418,76,60,-70,16,1.5); kettle(g,1.2,340,.7,0,1); g.restore(); },
  find:[['mark','끓기 전 물의 높이 표시하기'],['air','끓기 전 작은 기포 보기'],['boil','끓을 때 물속의 큰 기포 보기'],['mist','주둥이 바로 앞과 하얀 김을 비교해 보기'],['low','끓인 뒤 낮아진 물의 높이 보기']],need:5,
  rows:[['끓기 전 작은 기포','air','물에 녹아 있던 <b>공기</b>가 빠져나온 거예요.'],['끓을 때 큰 기포','boil','물속에서 물이 <b>수증기</b>로 변한 거예요.'],['주둥이 앞과 하얀 김','mist','바로 앞은 보이지 않는 <b>수증기</b>, 하얀 김은 작은 <b>물방울</b>이에요.'],['물의 높이','low','물이 수증기가 되어 날아가 <b>낮아졌어요</b>.']],
  say:'물의 표면뿐 아니라 <b>물속에서도</b> 물이 수증기로 변하는 것을 <b>끓음</b>이라 하느니라. 증발보다 물이 훨씬 빨리 줄어든단다. 하얀 김은 기체가 아니라 <b>액체인 물방울</b>이니 헷갈리지 말거라.',
  concl:{t:'물이 끓을 때는 표면뿐만 아니라 {0}에서도 물이 수증기로 변해요. 하얀 김은 수증기가 식어서 생긴 {1}이에요.',o:[['물속','불 속','뚜껑'],['연기','물방울','먼지']],a:['물속','물방울'],h:['큰 기포가 어디에서 생겼나요?','돋보기로 본 하얀 김은 무엇이었나요?']},note:'증발은 표면에서만 천천히, 끓음은 표면과 물속에서 빠르게 일어나요. 진짜 끓는 물과 김은 뜨거우니 가까이 가지 않아요.'}; })());

/* ========== 15. 차가운 컵의 비밀 ========== */
mkExp((()=>{ const FL=350, CX=[170,440], BY=FL-62, J='#F0933A', W0=[386.0,386.0];
  /* 컵: 얼음이 든 컵과 안 든 컵. d는 맺힌 물의 양(g) */
  const cup=(g,x,y,ice,d,t)=>{ box(g,x-74,y-7,148,9,4,'#DDF1F9'); if(d>1.1){ g.fillStyle='#7CC3E2'; g.beginPath(); g.ellipse(x,y-8,72*Math.min(1,(d-1.1)*1.3+.5),4,0,0,7); g.fill(); } g.save(); g.beginPath(); g.moveTo(x-60,y-150); g.lineTo(x+60,y-150); g.lineTo(x+46,y-10); g.lineTo(x-46,y-10); g.closePath(); g.fillStyle='#ffffff22'; g.fill(); g.clip(); g.fillStyle=J; g.fillRect(x-70,y-(ice?132:118),140,140); if(ice) [[-28,-118,.2],[6,-124,-.15],[34,-112,.3],[-8,-94,.5]].forEach(([a,b,r])=>cube(g,x+a,y+b+Math.sin(t*1.5+a)*1.5,30,r)); for(let i=0;i<46;i++){ const k=clamp(d*1.1-rnd(i)*1.1,0,1); if(k<=0) continue; const run=rnd(i+90)<.25&&d>1?((t*.09+rnd(i))%1)*90:0; dewy(g,x-56+rnd(i+20)*112,y-142+rnd(i+44)*120+run,1.5+5.5*k*(.5+.5*rnd(i+2))); } g.restore(); line(g,[[x-60,y-150],[x-46,y-10],[x+46,y-10],[x+60,y-150]],'#DDF1F9',4); };
  const lid=(g,x,y)=>{ box(g,x-68,y-160,136,14,6,'#FBF6EA'); };
  return {k:'wdew',n:'차가운 컵의 비밀',d:'얼음 넣은 주스 컵의 겉면을 살펴봐요',
  q:'얼음을 넣은 주스 컵을 뚜껑으로 닫아 두면 <b>겉면에 물방울</b>이 맺혀요. 이 물방울은 어디에서 왔을까요?',
  pred:[['a','컵 속의 주스가 새어 나왔다'],['b','얼음이 녹아서 컵을 뚫고 나왔다'],['c','공기 중의 수증기가 차가운 컵에 닿아 물로 변했다']],ans:'c',
  help:'왼쪽 컵에 얼음을 넣고 뚜껑을 닫아요. 기다렸다가 휴지를 끌어 두 컵의 겉면을 닦아 봐요.',
  init:()=>({ice:0,lid:0,d:0,t:0,x:305,y:396,wet:0,dry:0,min:0,gl:0,msg:'왼쪽 컵에 얼음을 넣어 보세요'}), pos:S=>[S.x,S.y],
  ctrl:S=>row(btn('ice','왼쪽 컵에 얼음 넣기',S.ice,S.ice),btn('lid','뚜껑 닫고 무게 재기',S.lid,!S.ice||S.lid))+row(GLB(S.gl),btn('new','새 휴지로 바꾸기')),
  act(S,a,got){ if(a==='ice'){ S.ice=1; SFX.ice(); S.msg='얼음을 넣었어요. 뚜껑을 닫고 처음 무게를 재요'; } if(a==='lid'){ S.lid=1; SFX.pop(); S.msg='주스 양을 맞춰 두 컵 모두 386.0 g이에요. 시간이 지나는 동안 지켜봐요'; } if(a==='gl') S.gl^=1; if(a==='new'){ S.wet=S.dry=0; S.x=305; S.y=396; S.msg='새 휴지예요. 컵의 겉면을 닦아 보세요'; } },
  down(S,x,y){ if(hyp(x-S.x,y-S.y)<70) S.dg=[x-S.x,y-S.y]; },
  move(S,x,y,got){ if(!S.dg) return; S.x=clamp(x-S.dg[0],40,600); S.y=clamp(y-S.dg[1],60,400); if(!S.lid) return; const i=CX.findIndex(c=>Math.abs(c-S.x)<84); if(i<0||S.y<BY-170||S.y>BY+10) return; if(i===0&&S.d>.45){ S.wet=Math.min(1,S.wet+S.d); S.d=0; SFX.wipe(); S.msg='휴지가 젖었지만 주스 색이 묻지 않았어요. 주스가 새어 나온 것이 아니에요!'; got('tis'); } if(i===1&&!S.dry){ S.dry=1; SFX.wipe(); S.msg='얼음을 넣지 않은 컵은 닦아도 휴지가 젖지 않아요'; got('no'); } },
  up(S){ S.dg=null; },
  step(S,dt,got){ S.t+=dt; if(S.lid){ S.min+=dt*2; S.d=Math.min(2.2,S.d+dt*.17); if(S.d>.8) got('dew'); if(S.d>=1.5&&!S.hv){ S.hv=1; got('kg'); S.msg=`왼쪽 컵이 ${(386+S.d).toFixed(1)} g으로 무거워졌어요. 공기 중에서 물이 더해진 거예요`; } } },
  live:S=>S.msg,
  draw(g,S){ room(g,FL); CX.forEach((x,i)=>{ scale(g,x,BY,S.lid?386+(i?0:S.d):null,170); cup(g,x,BY,i?0:S.ice,i?0:S.d,S.t); if(S.lid) lid(g,x,BY); });
    if(S.gl) gas(g,S.t,20,20,600,240,34,(x,y)=>!CX.some(c=>Math.abs(x-c)<66&&y>BY-165)); tag(g,S.ice?'얼음 넣은 컵':'컵 1',CX[0],36,'#A9D6E8'); tag(g,'얼음 안 넣은 컵',CX[1],36,'#EAD3B0'); if(S.lid) tag(g,`${Math.floor(S.min)}분 지남`,305,92);
    g.save(); g.translate(S.x,S.y); g.rotate(-.06); box(g,-42,-26,84,54,6,'#00000033'); box(g,-44,-30,84,54,6,'#FFFDF6'); if(S.wet>0){ g.globalAlpha=S.wet*.9; g.fillStyle='#C3DCE8'; g.beginPath(); g.ellipse(-4,-4,30,18,.2,0,7); g.fill(); g.globalAlpha=1; } line(g,[[-30,-18],[22,-20]],'#E6E0D0',2); line(g,[[-28,14],[26,12]],'#E6E0D0',2); g.restore(); tx(g,S.wet?'젖은 휴지':'휴지',S.x,S.y+(S.y>380?-38:46),18,'#FFF3D6'); },
  thumb(g){ room(g,370); g.save(); g.translate(-190,-85); g.scale(1.45,1.45); cup(g,350,314,1,2,1); g.restore(); },
  find:[['dew','얼음 넣은 컵에 물방울이 맺히는 모습'],['tis','얼음 넣은 컵을 휴지로 닦아 색 살펴보기'],['no','얼음을 넣지 않은 컵도 닦아 보기'],['kg','시간이 지난 뒤 컵의 무게 비교하기']],need:4,
  rows:[['얼음 넣은 컵','dew','겉면에 물방울이 맺히고 점점 커져 <b>흘러내렸어요</b>.'],['휴지로 닦기','tis','젖었지만 <b>주스 색이 아니었어요</b>.'],['얼음 안 넣은 컵','no','차갑지 않아서 물방울이 <b>맺히지 않았어요</b>.'],['컵의 무게','kg','공기 중의 수증기가 물이 되어 붙은 만큼 <b>무거워졌어요</b>.']],
  say:'기체인 수증기가 차가운 것에 닿아 액체인 물로 변하는 것을 <b>응결</b>이라 하느니라. 풀잎의 이슬도, 겨울 유리창 안쪽의 물방울도 모두 응결이란다.',
  concl:{t:'공기 중의 {0}가 차가운 컵에 닿아 물로 변하는 현상을 {1}이라고 해요.',o:[['수증기','주스','먼지'],['증발','응결','끓음']],a:['수증기','응결'],h:['공기 중에 있지만 눈에 보이지 않는 것이에요.','증발과 반대로 기체가 액체로 변해요.']},note:'물방울은 컵 속에서 새어 나온 것이 아니라 공기 중에서 온 거예요.'}; })());

/* ========== 16. 생활 속 물의 변신 ========== */
const USE=[['snow','인공 눈 기계','i','물을 뿌려 눈으로 얼려요'],['pops','얼음과자 틀','i','냉동실에서 물을 얼려요'],['art','얼음 조각','i','얼음 사이에 물을 뿌려 얼려 붙여요'],['iron','스팀다리미','v','뜨거운 수증기로 주름을 펴요'],['steam','찜기','v','수증기로 음식을 쪄요'],['humi','가열식 가습기','v','물을 데워 수증기로 내보내요']];
/* 장치 그림: (x,y) 가운데, on은 켜진 정도 */
function dev(g,k,x,y,on,t){ g.save(); g.translate(x,y);
  if(k==='snow'){ line(g,[[-22,40],[-8,6]],'#7d8a92',7); line(g,[[14,40],[-2,6]],'#7d8a92',7); g.save(); g.rotate(-.3); box(g,-40,-18,56,36,10,'#F2B630'); box(g,10,-22,12,44,5,'#C98B1E'); g.restore(); if(on) for(let i=0;i<16;i++){ const u=(t*.6+rnd(i))%1; g.globalAlpha=on*(1-u*.6); disc(g,24+u*46,-14-34*u+70*u*u+(rnd(i+5)-.5)*46*u,3,'#fff'); } }
  if(k==='pops'){ box(g,-46,0,92,38,8,'#4E8FB5'); [-28,0,28].forEach((a,i)=>{ box(g,a-10,-20,20,46,8,on>.5?['#F48A9C','#FFC46B','#9AD6A8'][i]:'#7CC3E2'); box(g,a-3,-42,6,26,3,'#E3B778'); if(on>.5) line(g,[[a-4,-12],[a-4,2]],'#ffffffcc',3); }); box(g,-46,18,92,20,8,'#4E6FB5'); }
  if(k==='art'){ box(g,-44,30,88,10,4,'#8FA6B2'); [[-20,14],[18,14],[-1,-22]].forEach(([a,b],i)=>cube(g,a,b,36,i===2?.05*(1-on):0)); if(on) for(let i=0;i<7;i++) disc(g,-38+rnd(i)*76,-2+rnd(i+4)*8,2.5,'#fff'); }
  if(k==='iron'){ box(g,-54,32,108,8,3,'#D9C7E8'); g.fillStyle='#B9C6CD'; g.beginPath(); g.moveTo(-46,30); g.lineTo(44,30); g.quadraticCurveTo(26,2,-2,0); g.lineTo(-42,0); g.fill(); g.fillStyle='#D8587A'; g.beginPath(); g.moveTo(-44,20); g.lineTo(36,20); g.quadraticCurveTo(22,0,-2,-2); g.lineTo(-40,-2); g.fill(); g.strokeStyle='#D8587A'; g.lineWidth=9; g.beginPath(); g.moveTo(-34,0); g.quadraticCurveTo(-34,-24,-8,-22); g.quadraticCurveTo(10,-20,10,-2); g.stroke(); if(on) mist(g,t,0,26,56,-34,9,on*1.3); }
  if(k==='steam'){ box(g,-46,14,92,26,8,'#7d8a92'); box(g,-42,-14,84,28,5,'#D9A766'); for(let i=0;i<6;i++) line(g,[[-36+i*14,-12],[-36+i*14,12]],'#B58243',2.5); disc(g,-18,-20,11,'#F6EFE0'); disc(g,8,-22,12,'#F6EFE0'); disc(g,28,-18,9,'#8BC07A'); if(on) mist(g,t,0,-28,8,-26,10,on*1.1); }
  if(k==='humi'){ box(g,-32,-10,64,50,16,'#EAF1F4'); box(g,-24,14,48,18,8,'#7CC3E2'); box(g,-10,-24,20,18,6,'#C5D3DA'); if(on) mist(g,t,0,-28,18,-26,10,on*1.1); } g.restore(); }
mkExp((()=>{ const P=USE.map((u,i)=>[116+(i%3)*204,92+Math.floor(i/3)*128]), BIN={i:[165,392,'물 → 얼음'],v:[475,392,'물 → 수증기']};
  const put=(S,i,b,got)=>{ const u=USE[i]; if(u[2]===b){ S.bin[i]=b; SFX.find(); S.msg=`맞아요! ${u[1]}: ${u[3]}`; const n=q=>USE.filter((v,j)=>v[2]===q&&S.bin[j]).length; if(n('i')===3) got('ice'); if(n('v')===3) got('vap'); } else { SFX.no(); S.msg=`${josa(u[1],'이','가')} 켜졌을 때 물이 무엇으로 변했는지 다시 살펴봐요`; } };
  const turn=(S,i,got)=>{ if(S.on[i]) return; S.on[i]=.01; const v=USE[i][2]; v==='i'?SFX.crack():SFX.hiss(); S.sel=i; S.msg=`${USE[i][1]}: ${USE[i][3]}`; if(S.on.filter(Boolean).length===6) got('run'); };
  return {k:'wuse',n:'생활 속 물의 변신',d:'물을 넣어 장치를 켜고 둘로 나눠요',
  q:'인공 눈 기계, 스팀다리미, 찜기는 모두 물의 상태 변화를 이용해요. 이 가운데 <b>물이 얼음으로 변하는 것</b>을 이용한 장치는 무엇일까요?',
  pred:[['a','인공 눈 기계'],['b','스팀다리미'],['c','찜기']],ans:'a',
  help:'물방울을 끌어 장치에 넣으면 켜져요. 켜진 장치는 끌어서 아래 두 상자에 나눠 담아요. 장치를 누르고 상자 단추를 눌러도 돼요.',
  init:()=>({x:320,y:392,on:[0,0,0,0,0,0],bin:{},sel:-1,t:0,msg:'물방울을 끌어 장치에 넣어 보세요'}),
  ctrl:S=>{ const i=S.sel, on=i>=0&&S.on[i]&&!S.bin[i]; return `<div class="lbl">${i<0?'장치를 눌러 골라요':'고른 장치: '+USE[i][1]}</div>`+row(btn('nx','다음 장치 고르기'),btn('w','물 넣기',0,i<0||S.on[i]))+row(btn('i','물 → 얼음',0,!on),btn('v','물 → 수증기',0,!on)); },
  act(S,a,got){ if(a==='nx'){ for(let k=1;k<=6;k++){ const j=(S.sel+k+6)%6; if(!S.bin[j]){ S.sel=j; S.msg=S.on[j]?`${USE[j][1]}: ${USE[j][3]}`:`${USE[j][1]}에 물을 넣어 보세요`; break; } } } else if(a==='w') turn(S,S.sel,got); else put(S,S.sel,a,got); },
  down(S,x,y){ if(hyp(x-S.x,y-S.y)<44){ S.dg='w'; return; } const i=P.findIndex((p,j)=>!S.bin[j]&&Math.abs(p[0]-x)<92&&Math.abs(p[1]-y)<60); if(i>=0){ S.sel=i; if(S.on[i]){ S.dg=i; S.gx=x; S.gy=y; } S.msg=S.on[i]?`${USE[i][1]}: ${USE[i][3]}`:'물방울을 끌어 넣으면 켜져요'; } },
  move(S,x,y){ if(S.dg==='w'){ S.x=x; S.y=y; } else if(S.dg!=null){ S.gx=x; S.gy=y; } },
  up(S,got){ const d=S.dg; S.dg=null; if(d==='w'){ const i=P.findIndex((p,j)=>!S.bin[j]&&Math.abs(p[0]-S.x)<92&&Math.abs(p[1]-S.y)<62); if(i>=0) turn(S,i,got); S.x=320; S.y=392; } else if(d!=null&&S.gy>330) put(S,d,S.gx<320?'i':'v',got); },
  step(S,dt){ S.t+=dt; S.on=S.on.map(v=>v?Math.min(1,v+dt*.9):0); }, live:S=>S.msg,
  draw(g,S){ g.fillStyle=WALL; g.fillRect(0,0,W,H); P.forEach(([x,y],i)=>{ const u=USE[i], b=S.bin[i]; box(g,x-94,y-58,188,118,14,S.sel===i&&!b?'#4A58A3':'#343E78'); if(b){ g.globalAlpha=.35; } if(S.dg!==i) dev(g,u[0],x,y-8,b==='v'?0:S.on[i],S.t); g.globalAlpha=1; tx(g,u[1],x,y+54,18); if(b) tag(g,'✓ 나눴어요',x,y); });
    for(const k of['i','v']){ const[x,y,n]=BIN[k]; box(g,x-118,y-42,236,80,14,k==='i'?'#A9D6E8':'#F2CFA0'); tx(g,n,x,y-12,20,INK); USE.forEach((u,i)=>{ if(S.bin[i]===k){ const j=USE.filter((v,q)=>q<i&&v[2]===k).length; g.save(); g.translate(x-68+j*68,y+16); g.scale(.4,.4); dev(g,u[0],0,0,0,0); g.restore(); } }); }
    if(typeof S.dg==='number') dev(g,USE[S.dg][0],S.gx,S.gy,1,S.t); else if(S.on.some(v=>!v)){ disc(g,S.x,S.y,32,'#1D2450'); bead(g,S.x,S.y+4,17); } },
  thumb(g){ g.fillStyle=WALL; g.fillRect(0,0,W,H); g.save(); g.translate(180,190); g.scale(2.3,2.3); dev(g,'snow',-10,0,1,1); g.restore(); g.save(); g.translate(460,210); g.scale(2.3,2.3); dev(g,'iron',0,0,1,1); g.restore(); },
  find:[['run','장치 6개에 모두 물 넣어 켜기'],['ice','물이 얼음으로 변하는 장치 3개 담기'],['vap','물이 수증기로 변하는 장치 3개 담기']],need:3,
  rows:[['물이 얼음으로','ice','<b>인공 눈 기계, 얼음과자 틀, 얼음 조각</b>은 물이 어는 것을 이용해요.'],['물이 수증기로','vap','<b>스팀다리미, 찜기, 가열식 가습기</b>는 물이 수증기로 변하는 것을 이용해요.']],
  say:'물의 상태 변화는 이렇게 쓸모가 많으니라. 얼음집 이글루도 <b>녹았던 물이 다시 얼면서</b> 벽이 단단해진단다. 귀한 물이니 아껴 쓰거라.',
  concl:{t:'얼음과자를 만들 때는 물이 {0}으로 변하는 것을 이용하고, 스팀다리미는 물이 {1}로 변하는 것을 이용해요.',o:[['얼음','수증기','소금'],['얼음','수증기','연기']],a:['얼음','수증기'],h:['냉동실에 넣은 물은 무엇이 되나요?','다리미에서 뜨겁게 나오는 기체를 떠올려 봐요.']},note:'같은 물이라도 어떤 상태로 변하느냐에 따라 쓰임이 달라요.'}; })());

/* ========== 특별. 사막에서 물 구하기 ========== */
mkExp((()=>{ const FL=350, X=300, AP=[X,150], RB=168;
  const cone=(g,y=0,a=1)=>{ g.globalAlpha=a; g.fillStyle='#EEF2FF22'; g.beginPath(); g.moveTo(X,AP[1]+y); g.lineTo(X-RB,FL-16+y); g.lineTo(X+RB,FL-16+y); g.fill(); line(g,[[X-RB,FL-16+y],[X,AP[1]+y],[X+RB,FL-16+y]],'#DDF1F9',5); box(g,X-9,AP[1]-12+y,18,16,4,'#E7A84B'); g.globalAlpha=1; };
  const pow=S=>S.sx<70||S.sx>570?0:Math.sin((S.sx-70)/500*PI);
  return {k:'wcone',n:'사막에서 물 구하기',d:'바닷물로 마실 물을 만들어요',special:true,
  q:'사막 바닷가에 바닷물만 있어요. 바닷물 그릇에 <b>투명한 고깔 뚜껑</b>을 덮어 햇볕에 두면, 뚜껑 안쪽을 타고 모인 물은 어떤 맛일까요?',
  pred:[['a','바닷물과 똑같이 짜다'],['b','짜지 않다'],['c','바닷물보다 더 짜다']],ans:'b',
  help:'바닷물을 붓고 뚜껑을 덮은 뒤, 해를 끌어 하늘 높이 옮겨 봐요. 해가 높을수록 햇볕이 강해요.',
  init:()=>({sx:110,sw:0,lid:0,ly:-150,vp:0,dw:0,cup:0,t:0,gl:0,end:0,msg:'검은 그릇에 바닷물을 부어 보세요'}), pos:S=>[S.sx,80],
  ctrl:S=>row(btn('sea','바닷물 붓기',S.sw,S.sw),btn('lid','고깔 뚜껑 덮기',S.lid,!S.sw||S.lid))+row(GLB(S.gl),btn('cup','모인 물 병에 담기',S.end,S.cup<1||S.end)),
  act(S,a,got){ if(a==='sea'){ S.sw=1; SFX.pour(.8); S.msg='바닷물을 부었어요. 이제 고깔 뚜껑을 덮어요'; } if(a==='lid'){ S.lid=1; SFX.pop(); S.msg='해를 끌어 하늘 높이 옮겨 보세요'; } if(a==='gl') S.gl^=1; if(a==='cup'){ S.end=1; SFX.pour(1); S.msg='마실 물이 생겼어요! 소금은 수증기가 되지 않고 그릇에 남아서 짜지 않아요'; got('cup'); } },
  down(S,x,y){ if(y<190) S.dg=1; if(S.dg) S.sx=clamp(x,50,590); }, move(S,x){ if(S.dg) S.sx=clamp(x,50,590); }, up(S){ S.dg=null; },
  step(S,dt,got){ S.t+=dt; if(S.lid) S.ly=ease(S.ly,0,dt*5); const p=pow(S); if(S.lid&&S.ly>-4&&!S.end){ S.vp=ease(S.vp,p,dt*.9); if(S.cup<1){ S.sw=Math.max(.25,S.sw-S.vp*dt*.055); S.dw=Math.min(1,S.dw+S.vp*dt*.22); if(S.dw>.45) S.cup=Math.min(1,S.cup+S.vp*dt*.085); }
      if(S.vp>.4){ if(S.gl) got('evap'); if(S.dw<.35) S.msg='햇볕에 물이 증발해 수증기가 되고 있어요. 수증기 안경으로 살펴봐요'; } if(S.dw>.45){ got('dew'); if(S.cup<1) S.msg='수증기가 뚜껑 안쪽에 닿아 물방울로 응결해 흘러내려요'; } if(S.cup>=1&&S.dw>=.45&&!S.fl){ S.fl=1; SFX.drip(); S.msg='가장자리 홈에 물이 가득 모였어요. 병에 담아 봐요'; } if(p<.25&&S.cup<1) S.msg='해가 낮아서 햇볕이 약해요. 해를 하늘 높이 옮겨 보세요'; } },
  live:S=>S.msg,
  draw(g,S){ const p=pow(S), gr=g.createLinearGradient(0,0,0,FL); gr.addColorStop(0,p>.4?'#8CCBE6':'#E9A56B'); gr.addColorStop(1,'#FBE3B8'); g.fillStyle=gr; g.fillRect(0,0,W,FL); g.fillStyle='#E9C07E'; g.beginPath(); g.moveTo(0,FL-60); g.quadraticCurveTo(170,FL-120,340,FL-56); g.quadraticCurveTo(500,FL-100,W,FL-70); g.lineTo(W,H); g.lineTo(0,H); g.fill(); g.fillStyle='#DDAE66'; g.fillRect(0,FL,W,H-FL);
    const sy=150-100*Math.sin(clamp((S.sx-50)/540,0,1)*PI); if(p>.2&&S.lid) for(let i=-1;i<2;i++) line(g,[[mix(S.sx,X+i*70,.22),mix(sy,FL-60,.22)],[mix(S.sx,X+i*70,.55),mix(sy,FL-60,.55)]],`rgba(255,231,120,${p*.8})`,6); disc(g,S.sx,sy,34,'#FFB52E'); disc(g,S.sx,sy,27,'#FFD25E');
    box(g,X-RB-26,FL-18,RB*2+52,26,10,'#2B2A33'); if(S.sw>0){ box(g,X-118,FL-14-14*S.sw,236,14+14*S.sw-2,5,'#3E8FA8'); } if(S.sw<.8&&S.sw>0) for(let i=0;i<14;i++) disc(g,X-108+rnd(i)*216,FL-5,2.5,'#fff'); if(S.cup>0&&!S.end) for(const s of[-1,1]) box(g,X+s*(RB+4)-15,FL-12-10*S.cup,30,10*S.cup+6,4,'#8CD0EE');
    if(S.gl&&S.vp>.05) vap(g,S.t,X-90,X+90,AP[1]+50,FL-34,Math.round(26*S.vp)); if(S.lid||S.sw) cone(g,S.lid?S.ly:-120,S.lid?1:.35); if(S.lid&&S.ly>-10) for(let i=0;i<30;i++){ if(rnd(i)>S.dw) continue; const s=i%2?1:-1, r=S.dw>.5&&!S.end&&rnd(i+3)<.6?(S.t*.12*(.3+S.vp)+rnd(i+9))%1:rnd(i+9), u=.12+.86*r; dewy(g,X+s*(RB*u-11),AP[1]+(FL-16-AP[1])*u-1,3+4*r); }
    /* 물병 */ box(g,540,FL-88,54,96,10,'#ffffff55'); box(g,554,FL-104,26,18,4,'#4FA7D0'); if(S.end) box(g,544,FL-62,46,66,8,'#8CD0EE'); tag(g,'마실 물',567,FL+34,'#FBF6EA'); tag(g,'바닷물',X,FL+34,'#FBF6EA'); if(S.lid) tag(g,`모인 물 ${Math.round(S.cup*200)} mL`,110,FL+34,'#FBF6EA'); if(S.end) tag(g,'그릇에는 소금이 남았어요',X,FL-70); },
  thumb(g){ this.draw(g,{sx:420,sw:.9,lid:1,ly:0,vp:0,dw:.9,cup:.6,t:1,gl:0}); },
  find:[['evap','수증기 안경으로 증발하는 물 보기'],['dew','뚜껑 안쪽에 맺힌 물방울 보기'],['cup','모인 물을 병에 담기']],need:3,
  rows:[['그릇의 바닷물','evap','햇볕을 받아 물만 수증기로 <b>증발</b>했어요.'],['뚜껑 안쪽','dew','수증기가 닿아 물방울로 <b>응결</b>해 흘러내렸어요.'],['모인 물','cup','소금은 그릇에 남아서 <b>짜지 않은 물</b>을 얻었어요.']],
  say:'증발과 응결을 차례로 쓰니 바닷물이 마실 물이 되었구나. 이런 장치를 <b>워터콘</b>이라 하며, 마실 물이 모자란 곳에 도움을 준단다.',
  concl:{t:'바닷물이 햇볕에 {0}하여 수증기가 되고, 수증기가 뚜껑 안쪽에서 {1}하여 마실 물이 모여요.',o:[['증발','응결'],['증발','응결']],a:['증발','응결'],h:['물이 수증기로 변하는 현상이에요.','수증기가 물로 변하는 현상이에요.']},note:'물의 상태 변화를 이용하면 마실 물이 부족한 곳에서도 물을 얻을 수 있어요.'}; })());
