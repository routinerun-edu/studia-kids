/* ===== 🎵 집중 음악 5곡 (12-29 사용자: 열람실 음악 5곡 정도를 랜덤으로) =====
   모두 이 도서관용으로 새로 쓴 곡이에요(첫 곡 '비 오는 창가'는 원래 있던 집중 음악). 녹음 파일 없이 브라우저가 직접 연주해요.
   - 순서: 5곡을 섞어 한 번씩 다 들려준 뒤 다시 섞어요. 같은 곡이 바로 이어지지 않아요.
   - 끊김 막기: 음을 오디오 시계(ctx.currentTime) 기준으로 미리 예약해요. 화면이 보일 때 8초, 가려졌을 때 75초 앞까지.
   - 메아리(딜레이)와 살짝 어긋난 겹음은 쓰지 않아요: 웅웅 울리는 하울링처럼 들려요.
   가락 = [음 높이(MIDI, 60 = 가운데 도), 박자], 0 = 쉼표 · 화음 = 마디마다 [베이스, 화음 음들] · b = 한 박 초 · bar = 한 마디 박 수 */
(function(){
const SONGS=[
 {k:'rain',n:'비 오는 창가',amb:'rain',b:1,bar:6,style:'rain',inst:'bell',vol:1,
  ch:{F:[41,53,57,60,64],E:[40,52,55,59,62],D:[38,50,53,57,60],C:[36,48,52,55,59]},
  parts:{A:{c:'F E D C',m:null}},form:'A A A A A A A'},
 {k:'waltz',n:'달빛 왈츠',amb:'wind',b:.8,bar:3,style:'waltz',inst:'piano',vol:1.25,
  ch:{G:[43,59,62,67],D:[42,57,62,66],E:[40,59,64,67],C:[36,60,64,67],B:[47,59,62,66],A:[45,60,64,69]},
  parts:{I:{c:'G C G D',m:[]},
   A:{c:'G D E C G D C D',m:[[71,2],[74,1],[69,3],[67,2],[71,1],[64,3],[62,1],[67,1],[71,1],[69,2],[66,1],[64,1],[67,1],[72,1],[69,3]]},
   Z:{c:'G D E C G D G G',m:[[71,2],[74,1],[69,3],[67,2],[71,1],[64,3],[62,1],[67,1],[71,1],[69,2],[72,1],[71,3],[67,3]]},
   B:{c:'E B C G A E C D',m:[[71,2],[76,1],[74,3],[72,2],[76,1],[74,3],[72,1],[71,1],[69,1],[71,2],[67,1],[64,1],[67,1],[69,1],[69,3]]},
   O:{c:'C G',m:[[64,3],[67,3]]}},form:'I A Z B Z B Z O'},
 {k:'fire',n:'모닥불 곁에서',amb:'fire',b:.8,bar:4,style:'lofi',inst:'ep',vol:1.25,
  ch:{G:[43,58,62,65],C:[48,58,62,64],F:[41,57,60,64],D:[38,57,60,65],B:[46,57,62,65],A:[45,55,60,64]},
  parts:{I:{c:'G C F D',m:[]},
   A:{c:'G C F D G C F F',m:[[0,1],[70,.5],[72,.5],[74,2],[72,1.5],[70,.5],[67,2],[69,1.5],[72,.5],[69,1],[67,1],[65,3],[0,1],[0,1],[62,.5],[65,.5],[67,2],[70,1],[69,.5],[67,.5],[64,2],[65,4],[0,4]]},
   B:{c:'B A G C B A G C',m:[[74,1.5],[72,.5],[69,2],[72,1],[67,1],[64,2],[70,1.5],[69,.5],[67,1],[65,1],[67,3],[0,1],[74,1],[77,1],[74,1],[72,1],[72,2],[69,2],[70,1],[69,1],[67,1],[62,1],[64,2],[67,2]]},
   O:{c:'G F',m:[[62,4],[60,4]]}},form:'I A B A B A O'},
 {k:'lake',n:'새벽 호수',amb:'wave',b:1,bar:4,style:'pad',inst:'bell',vol:1,
  ch:{D:[38,57,62,66],B:[47,57,62,66],G:[43,59,62,66],A:[45,57,61,64],F:[42,57,62,69],E:[40,55,59,62]},
  parts:{I:{c:'D G',m:[]},
   A:{c:'D B G A D B G A',m:[[78,3],[76,1],[74,4],[71,2],[74,2],[76,4],[78,2],[81,2],[78,3],[74,1],[74,2],[71,2],[69,4]]},
   B:{c:'G D E A G F E A',m:[[71,2],[74,2],[69,4],[67,2],[71,2],[73,4],[74,2],[79,2],[78,4],[76,2],[74,2],[76,4]]},
   O:{c:'G D',m:[[74,4],[74,4]]}},form:'I A B A B A O'},
 {k:'star',n:'별빛 기타',amb:'night',b:.38,bar:6,style:'arp',inst:'bell',vol:1.25,
  ch:{A:[45,57,60,64],F:[41,57,60,65],C:[48,55,60,64],G:[43,55,59,62],D:[50,57,62,65]},
  parts:{I:{c:'A F C G',m:[]},
   A:{c:'A F C G A F G C',m:[[76,3],[72,3],[69,4],[72,2],[67,3],[72,3],[71,6],[72,3],[76,3],[77,3],[76,1],[72,2],[74,4],[71,2],[72,6]]},
   B:{c:'F C D A F C D G',m:[[69,2],[72,2],[77,2],[76,4],[72,2],[74,3],[77,3],[76,6],[72,2],[69,2],[72,2],[67,3],[64,3],[65,2],[69,2],[74,2],[71,6]]},
   O:{c:'F C',m:[[69,6],[72,6]]}},form:'I A A B A B A O'}
];
const hz=n=>440*Math.pow(2,(n-69)/12), GAP=3; // 곡 사이 쉬는 초
/* 악기 = [배음 세기(정확히 1·2·3…배), 올라오는 초, 끝에 남는 비율] */
const INST={piano:[[1,.42,.16,.09,.04],.008],ep:[[1,.12,.2,.03],.014],bell:[[1,.08,0,.1],.012],gtr:[[1,.5,.3,.16,.1,.05],.006],bass:[[1,.25,.06],.03],pad:[[1,.3,.12,.05],0]};
/* 악보 → 소리 목록 [{t,d,n,v,i}] (t = 곡 시작부터 초) */
function build(s,rnd){ const ev=[], b=s.b, L=s.bar*b, put=(t,d,n,v,i)=>ev.push({t:Math.max(0,t+(i==='kick'||i==='brush'||i==='pad'?0:(rnd()-.5)*.012)),d,n,v:v*(.9+rnd()*.2),i}); let t=0;
  s.form.split(' ').forEach((p,pi)=>{ const P=s.parts[p], bars=P.c.split(' ');
    bars.forEach((c,bi)=>{ const [ba,...h]=s.ch[c], T=t+bi*L;
      if(s.style==='rain'){ h.forEach(n=>put(T,L+2,n,.036,'pad')); put(T,L+.6,ba,.06,'bass');
        for(let q=.4+rnd();q<L;q+=.75+rnd()*1.3) if(rnd()>.28) put(T+q,2.4,[72,74,76,79,81,84][Math.floor(rnd()*6)],.05,'bell'); }
      if(s.style==='waltz'){ put(T,L*1.15,ba,.075,'bass'); [1,2].forEach(q=>h.forEach((n,k)=>put(T+q*b+k*.018,b*1.9,n,.02,'piano'))); }
      if(s.style==='lofi'){ put(T,b*2.3,ba,.085,'bass'); put(T+2.5*b,b*1.4,ba,.05,'bass'); h.forEach((n,k)=>{ put(T+k*.03,L*1.05,n,.03,'ep'); put(T+2.5*b+k*.03,b*1.6,n,.016,'ep'); });
        if(p!=='I'&&p!=='O'){ put(T,.3,0,.09,'kick'); put(T+2.5*b,.3,0,.06,'kick'); [1,3].forEach(q=>put(T+q*b,.16,0,.05,'brush')); for(let q=.5;q<4;q++) put(T+(q+.06)*b,.06,0,.014,'brush'); } }
      if(s.style==='pad'){ h.forEach(n=>put(T,L+2,n,.032,'pad')); put(T,L*1.2,ba,.065,'bass'); [0,1,2,1].forEach((k,q)=>put(T+(q+.5)*b,b*2.2,h[k]+12,.014,'bell')); }
      if(s.style==='arp'){ put(T,L*1.1,ba,.06,'bass'); [ba+12,h[0],h[1],h[2],h[1],h[0]].forEach((n,q)=>put(T+q*b,b*4.2,n,q?.034:.042,'gtr')); }
    });
    let at=0; (P.m||[]).forEach(([n,d])=>{ if(n) put(t+at*b,Math.max(1.3,d*b*1.5),n,.07,s.inst); at+=d; });
    t+=bars.length*L; });
  ev.sort((x,y)=>x.t-y.t); return {ev,len:t+2.5}; }
/* 배경 소리: 12초짜리를 한 번 만들어 이음매 없이 되풀이 */
function ambBuf(c,kind){ const R=c.sampleRate, N=R*12, X=R, b=c.createBuffer(1,N,R), o=b.getChannelData(0), d=new Float32Array(N+X); let l=0,m=0;
  for(let i=0;i<N+X;i++){ const w=Math.random()*2-1; l=(l+.02*w)/1.02; m+=(w-m)*.12; const s=i/R*Math.PI*2/12;
    d[i]= kind==='rain'? l*.9+m*.1 : kind==='wind'? l*.55*(1+.5*Math.sin(s*2)) : kind==='wave'? (l*1.1+m*.07)*(.55-.45*Math.cos(s*2)) : kind==='fire'? l*.6 : l*.3; }
  for(let i=0;i<N;i++) o[i]=i<X? d[i]*(i/X)+d[N+i]*(1-i/X) : d[i];
  const add=(at,len,f)=>{ for(let i=0;i<len*R;i++) o[(Math.floor(at*R)+i)%N]+=f(i/R); };
  if(kind==='fire') for(let k=0;k<34;k++){ const v=.02+Math.random()*.07, q=.002+Math.random()*.006; add(Math.random()*12,.04,t=>(Math.random()*2-1)*v*Math.exp(-t/q)); }
  if(kind==='rain') for(let k=0;k<60;k++){ const f=900+Math.random()*1400, v=.004+Math.random()*.01; add(Math.random()*12,.05,t=>Math.sin(t*f*6.283)*v*Math.exp(-t/.012)*Math.min(1,t/.002)); }
  if(kind==='night') [1.2,4.9,8.3].forEach(a=>{ for(let j=0;j<4;j++) add(a+j*.09,.06,t=>Math.sin(t*3900*6.283)*.006*Math.sin(Math.PI*t/.06)); });
  return b; }
/* 연주기: dest에 이어 붙여요. start() · stop() · pump(앞으로 몇 초까지) */
function player(c,dest,opt){ opt=opt||{}; const rnd=opt.rnd||Math.random, W={}, A=opt.amb||{}; let on=false, tm=0, bag=[], last=opt.last||'', cur=null, live=new Set(), out=null, lp=null, nz=null;
  const wave=i=>W[i]||(W[i]=c.createPeriodicWave(new Float32Array(INST[i][0].length+1),new Float32Array([0,...INST[i][0]]),{disableNormalization:true}));
  const keep=(n,...rest)=>{ live.add(n); n.onended=()=>{ live.delete(n); [n,...rest].forEach(x=>{ try{ x.disconnect(); }catch(e){} }); }; return n; };
  function note(e,T,vol){ const t=T+e.t, g=c.createGain(), v=e.v*vol; g.connect(lp);
    if(e.i==='brush'){ if(!nz){ nz=c.createBuffer(1,c.sampleRate*.3,c.sampleRate); const d=nz.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
      const s=keep(c.createBufferSource(),g); s.buffer=nz; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+e.d); s.connect(g); s.start(t); s.stop(t+e.d+.02); return; }
    const o=keep(c.createOscillator(),g); o.connect(g);
    if(e.i==='kick'){ o.frequency.setValueAtTime(95,t); o.frequency.exponentialRampToValueAtTime(48,t+.12); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+e.d); o.start(t); o.stop(t+e.d+.02); return; }
    o.setPeriodicWave(wave(e.i)); o.frequency.value=hz(e.n); g.gain.setValueAtTime(0,t);
    if(e.i==='pad'){ g.gain.linearRampToValueAtTime(v,t+2); g.gain.setValueAtTime(v,t+e.d-2); g.gain.linearRampToValueAtTime(0,t+e.d); } /* 2초 겹쳐 이어서 화음 사이가 비지 않아요 */
    else { const a=INST[e.i][1]; g.gain.linearRampToValueAtTime(v,t+a); g.gain.setTargetAtTime(0,t+a,e.d*.32); g.gain.setValueAtTime(v*Math.exp(-(e.d*.85-a)/(e.d*.32)),t+e.d*.85); g.gain.linearRampToValueAtTime(0,t+e.d); }
    o.start(t); o.stop(t+e.d+.02); }
  function next(T){ if(!bag.length){ bag=SONGS.map(s=>s.k); for(let i=bag.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [bag[i],bag[j]]=[bag[j],bag[i]]; } if(bag[0]===last) bag.push(bag.shift()); }
    const id=opt.only||bag.shift(), s=SONGS.find(x=>x.k===id); last=s.k; const B=build(s,rnd); cur={s,T,i:0,ev:B.ev,end:T+B.len};
    const n=keep(c.createBufferSource()), g=c.createGain(); n.buffer=A[s.amb]||(A[s.amb]=ambBuf(c,s.amb)); n.loop=true; g.gain.setValueAtTime(0,T); g.gain.linearRampToValueAtTime(.3,T+3); g.gain.setValueAtTime(.3,cur.end-1); g.gain.linearRampToValueAtTime(0,cur.end+GAP); n.connect(g); g.connect(out); n.start(T); n.stop(cur.end+GAP+.1);
    if(opt.onSong) opt.onSong(s,T); }
  function pump(h){ if(!on) return; const now=c.currentTime, to=now+h; for(let guard=0;guard<9;guard++){ if(!cur) next(now+.15);
      while(cur.i<cur.ev.length&&cur.T+cur.ev[cur.i].t<to){ const e=cur.ev[cur.i++]; if(cur.T+e.t>=now) note(e,cur.T,cur.s.vol); }
      if(cur.i<cur.ev.length||cur.end>to) return; next(Math.max(now+.1,cur.end+GAP-.5)); } }
  const hor=()=>typeof document!=='undefined'&&document.hidden?75:8;
  return { start(){ if(on) return; on=true; out=c.createGain(); out.connect(dest); lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2600; lp.Q.value=.5; lp.connect(out); out.gain.setValueAtTime(0,c.currentTime); out.gain.linearRampToValueAtTime(opt.vol||.6,c.currentTime+2); cur=null; pump(opt.all||hor()); if(!opt.all) tm=setInterval(()=>pump(hor()),1000); },
    stop(){ if(!on) return; on=false; clearInterval(tm); const o=out, L=[...live], t=c.currentTime; live=new Set(); cur=null; o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value,t); o.gain.linearRampToValueAtTime(0,t+.8); L.forEach(n=>{ try{ n.stop(t+.9); }catch(e){} }); setTimeout(()=>{ try{ o.disconnect(); }catch(e){} },1200); },
    wake(){ pump(hor()); }, get song(){ return cur&&cur.s; }, get live(){ return live.size; } }; }
window.W4FOCUS={SONGS,build,player};
})();
