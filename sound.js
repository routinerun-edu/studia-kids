/* 스터디아 사운드: 효과음과 보스 BGM을 Web Audio로 직접 만들어요 (외부 음원 없음, 저작권 걱정 없음)
 * SKSound.play('click'|'tab'|'confirm'|'attack'|'crit'|'kill'|'heal'|'item'|'error')
 * SKSound.bgm('b:m'(과목 보스)|'r:winter'(충전 레이드)|'x:보스 이름'(매번 바뀌는 보스)|null) · SKSound.level(0~2)  SKSound.on / SKSound.toggle()
 * 진동: SKSound.buzz(패턴) — 안드로이드 크롬만 되고 아이폰은 브라우저가 막아요. 소리를 끄면 진동도 꺼져요. */
(function(){
  const KEY='sk-sound';let on=true;try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
  const BV=[[0.55,0.5],[1.5,1.15]];let bst=0;/* [효과음, 음악] 크기: 보통 · 모험 들판 */
  let ctx=null,master=null,sfxBus=null,bgmBus=null,noiseBuf=null;
  function ac(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();
      master=ctx.createGain();master.gain.value=0.9;/* 소리가 겹쳐도 찢어지지 않게 눌러 주는 칸 */const lim=ctx.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=4;lim.ratio.value=14;lim.attack.value=0.003;lim.release.value=0.16;master.connect(lim);lim.connect(ctx.destination);
      sfxBus=ctx.createGain();sfxBus.gain.value=BV[bst][0];sfxBus.connect(master);
      bgmBus=ctx.createGain();bgmBus.gain.value=0.0;bgmBus.connect(master);
      noiseBuf=ctx.createBuffer(1,ctx.sampleRate*0.5,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(ctx.state!=='running'&&!document.hidden){const p=ctx.resume();if(p&&p.catch)p.catch(()=>{})}return ctx}
  // 첫 터치 때 오디오를 깨워요 (브라우저 규칙)
  const wake=()=>{if(!on)return;const c=ac();if(c&&!wake.done){try{const b=c.createBuffer(1,1,22050),src=c.createBufferSource();src.buffer=b;src.connect(c.destination);src.start(0);wake.done=true}catch(e){}}};['pointerdown','keydown','touchstart','touchend','click'].forEach(ev=>document.addEventListener(ev,wake,{capture:true,passive:true}));

  function tone(t,f1,f2,dur,type,vol,bus){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'square';o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(bus||sfxBus);o.start(t);o.stop(t+dur+0.02)}
  function noise(t,dur,vol,freq,q,bus){const n=ctx.createBufferSource();n.buffer=noiseBuf;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||1800;f.Q.value=q||0.8;const g=ctx.createGain();
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(f);f.connect(g);g.connect(bus||sfxBus);n.start(t);n.stop(t+dur+0.02)}
  const N=n=>440*Math.pow(2,(n-69)/12);
  const SFX={
    click(t){tone(t,1100,1600,0.05,'square',0.10);tone(t+0.03,1650,0,0.04,'triangle',0.06)},
    tab(t){tone(t,520,780,0.07,'triangle',0.16);tone(t+0.05,1040,0,0.06,'sine',0.08)},
    confirm(t){tone(t,660,0,0.08,'square',0.12);tone(t+0.08,990,0,0.14,'square',0.12)},
    attack(t){tone(t,180,45,0.18,'sine',0.5);noise(t,0.16,0.5,2200,0.7);tone(t+0.01,900,300,0.09,'sawtooth',0.10)},
    crit(t){SFX.attack(t);tone(t+0.06,1320,2640,0.18,'square',0.10);noise(t+0.06,0.25,0.25,5000,1.5)},
    kill(t){[72,76,79,84].forEach((n,i)=>tone(t+i*0.09,N(n),0,0.16,'square',0.13));[60,64,67,72].forEach(n=>tone(t+0.4,N(n),0,0.7,'triangle',0.12));noise(t+0.4,0.5,0.12,6000,0.5)},
    heal(t){[76,72,69,64].forEach((n,i)=>tone(t+i*0.07,N(n),N(n)*0.97,0.12,'triangle',0.13))},
    item(t){[84,88,91].forEach((n,i)=>tone(t+i*0.06,N(n),0,0.1,'square',0.09))},
    bell(t){[0,0.16,0.32,0.62,0.78].forEach((d,i)=>{const f=i%2?2093:2637;tone(t+d,f,0,0.3,'sine',0.14);tone(t+d,f*2.4,0,0.12,'triangle',0.04)})},/* 우편함 딸랑딸랑 */
    error(t){tone(t,220,180,0.16,'square',0.12)},
    /* 던전 보스 대표 기술 효과음 */
    warn(t){[0,0.16,0.32].forEach(d=>tone(t+d,1320,0,0.08,'square',0.09))},
    boom(t){tone(t,140,35,0.45,'sine',0.5);noise(t,0.4,0.4,700,0.6)},
    fall(t){tone(t,1800,300,0.55,'triangle',0.08)},
    wind(t){noise(t,1.2,0.25,900,0.4);noise(t+0.3,0.9,0.18,1500,0.5)},
    ice(t){[2637,3136,2349].forEach((f,i)=>tone(t+i*0.05,f,f*0.98,0.25,'triangle',0.07));noise(t,0.2,0.12,7000,2)},
    alarm(t){for(let i=0;i<6;i++)tone(t+i*0.09,i%2?1760:1568,0,0.07,'square',0.08)},
    magic(t){[72,79,84,88,91].forEach((n,i)=>tone(t+i*0.05,N(n),0,0.14,'triangle',0.08))},
    roll(t){tone(t,90,60,0.7,'sawtooth',0.06);noise(t,0.7,0.15,400,0.8)},
    /* 모험 들판: 베기 3단 · 묵직한 타격 · 구르기 · 회피 · 궁극기 */
    swing(t){noise(t,0.09,0.16,3400,1.2)},
    c_war(t){noise(t,0.12,0.24,1900,0.9);tone(t,260,120,0.10,'sawtooth',0.05)},/* 붕 */
    c_pal(t){noise(t,0.09,0.15,3000,1.2);tone(t,1319,1568,0.12,'triangle',0.06)},/* 챙 */
    c_arc(t){tone(t,520,150,0.09,'triangle',0.2);noise(t+0.02,0.10,0.13,4600,1.5)},/* 핑 */
    c_mag(t){tone(t,240,720,0.14,'sawtooth',0.05);noise(t,0.16,0.18,1200,0.8)},/* 화르륵 */
    /* 스킬: 준비 소리와 마무리 소리 */
    suck(t){tone(t,70,190,0.42,'sawtooth',0.12);tone(t,140,420,0.42,'sine',0.18);noise(t,0.42,0.18,600,1.2)},/* 우웅 */
    thud(t){tone(t,130,32,0.34,'sine',0.7);noise(t,0.2,0.5,480,0.7);noise(t+0.02,0.1,0.22,2600,0.8)},/* 쿵 */
    charge(t){tone(t,320,1900,0.2,'sawtooth',0.08);tone(t,640,3200,0.2,'sine',0.07)},/* 지잉 */
    beam(t){[0,0.07,0.14].forEach((d,i)=>{noise(t+d,0.1,0.42,2300+i*500,0.7);tone(t+d,300-i*40,60,0.12,'sine',0.42)});tone(t,1500,180,0.4,'sawtooth',0.09)},/* 파바박 */
    gust(t){noise(t,0.34,0.3,1300,1.1);noise(t+0.06,0.3,0.2,3300,1.4);tone(t,500,1100,0.22,'sine',0.05)},/* 휘익 */
    pang(t){tone(t,520,150,0.12,'triangle',0.3);noise(t,0.09,0.36,3600,0.8)},/* 팡 */
    gulp(t){[0,0.13].forEach(d=>tone(t+d,260,520,0.09,'sine',0.32));[76,79,84].forEach((n,i)=>tone(t+0.3+i*0.06,N(n),0,0.18,'triangle',0.09))},/* 꿀꺽 */
    hit1(t){tone(t,210,70,0.10,'sine',0.42);noise(t,0.07,0.4,2600,0.8)},
    hit2(t){tone(t,240,80,0.10,'sine',0.42);noise(t,0.07,0.4,3200,0.8)},
    hit3(t){tone(t,150,36,0.3,'sine',0.68);noise(t,0.18,0.52,1100,0.6);noise(t,0.05,0.4,3800,0.8);tone(t+0.01,700,180,0.12,'sawtooth',0.10)},
    dash(t){noise(t,0.16,0.2,1500,0.7);tone(t,300,620,0.12,'sine',0.07)},
    dodge(t){[1568,2093,2637].forEach((f,i)=>tone(t+i*0.04,f,0,0.12,'triangle',0.09))},
    hurt(t){tone(t,320,110,0.22,'square',0.14);noise(t,0.12,0.25,900,0.7)},
    pop(t){tone(t,420,1250,0.12,'triangle',0.14);noise(t,0.1,0.18,4200,1)},
    full(t){[784,988,1175,1568].forEach((f,i)=>tone(t+i*0.06,f,0,0.16,'square',0.08))},
    cutin(t){noise(t,0.35,0.35,2400,0.5);tone(t,110,880,0.4,'sawtooth',0.12);tone(t+0.4,1760,0,0.5,'triangle',0.10);tone(t+0.4,2217,0,0.5,'triangle',0.07)},
    blast(t){tone(t,120,26,1.1,'sine',0.75);tone(t+0.16,80,24,0.9,'sine',0.4);noise(t,0.8,0.55,500,0.5);noise(t+0.05,0.5,0.25,3000,0.6);[523,659,784,1047].forEach(f=>tone(t+0.12,f,0,0.8,'triangle',0.06))}
  };
  /* 때리는 소리는 한꺼번에 3개까지만 (여럿이 맞아도 시끄럽지 않게) */
  const HITS=/^(hit[123]|crit|pop|pang)$/;let hitT=[];
  function play(name){if(!on||!SFX[name])return;if(!ac())return;if(HITS.test(name)){const n=ctx.currentTime;hitT=hitT.filter(t=>n-t<0.12);if(hitT.length>=3)return;hitT.push(n)}try{SFX[name](ctx.currentTime+0.005)}catch(e){}}
  function buzz(p){if(!on)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

  /* ---- 보스 BGM: 보스마다 곡이 달라요 ----
   * 곡 = 템포·음계·북 패턴·베이스·화음·멜로디·악기. 정해 둔 곡(과목 보스 6, 충전 레이드 7)은 손으로 만들고,
   * 주간·월간 보스와 월말 레이드처럼 매번 바뀌는 보스는 이름으로 곡을 만들어요(같은 보스는 늘 같은 곡).
   * SKSound.level(0|1|2): 보스가 화나면 빨라지고 반짝이 아르페지오·북 연타가 붙어요. */
  const SC={minor:[0,2,3,5,7,8,10],harm:[0,2,3,5,7,8,11],phry:[0,1,3,5,7,8,10],dor:[0,2,3,5,7,9,10],penta:[0,3,5,7,10,12,15]};
  // 북: 8분음표 8칸 한 마디. k=쿵 s=착 h=칙 t=둥(탐)
  const DR={
    rock:{k:[0,5],s:[4],h:[1,3,5,7]},
    gallop:{k:[0,2,3,6],s:[4],h:[0,1,2,3,4,5,6,7]},
    march:{k:[0,4],s:[2,6,7],h:[1,3,5,7]},
    half:{k:[0,3],s:[8],h:[0,2,4,6],t:[6,7]},
    four:{k:[0,2,4,6],s:[2,6],h:[1,3,5,7]},
    tribal:{k:[0,3,6],s:[],h:[2,6],t:[1,4,5,7]},
    swing:{k:[0,3],s:[2,6],h:[0,2,3,4,6,7]}
  };
  const SONGS={
    boss:{bpm:132,root:45,dr:'rock',lead:'square',bass:[0,0,0,0,-4,-4,-4,-4,-2,-2,-2,-2,-5,-5,-7,-5],chords:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-1,2]],
      mel:[12,null,15,null,19,null,17,15,12,null,15,17,19,null,22,null, 20,null,19,17,15,null,12,null,14,null,15,null,14,null,10,null]},
    raid:{bpm:112,root:43,dr:'half',lead:'sawtooth',bass:[0,0,0,0,-2,-2,-2,-2,-4,-4,-4,-4,-5,-5,-5,-5],chords:[[0,3,7],[-2,2,5],[-4,0,3],[-5,-1,2]],
      mel:[19,null,null,17,15,null,14,null,15,null,null,12,10,null,null,null, 19,null,22,null,24,null,22,19,20,null,19,null,15,null,14,null]},
    // 과목 보스
    'b:m':{bpm:164,root:48,dr:'four',lead:'square',arp:1,  // 수학: 경쾌한 장조 (11/29 사용자 요청)
      bass:[0,12,7,12,5,17,12,17,7,19,14,19,0,12,7,12],chords:[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],
      mel:[12,null,16,19,24,null,19,16, 17,null,21,null,19,17,16,null, 12,null,16,19,24,null,26,24, 23,null,19,null,24,null,null,null]},
    'b:e':{bpm:150,root:47,dr:'four',lead:'square',arp:1,bass:[0,12,0,12,-2,10,-2,10,-4,8,-4,8,-5,7,-5,7],chords:[[0,3,7],[-2,2,5],[-4,0,3],[-5,-1,2]],
      mel:[7,7,null,10,null,12,null,10, 7,null,5,null,3,null,null,null, 7,7,null,10,null,12,null,15, 14,null,12,null,10,null,null,null]},
    'b:k':{bpm:104,root:50,dr:'swing',lead:'triangle',bass:[0,null,7,null,3,null,7,null,-2,null,5,null,-4,null,3,null],chords:[[0,3,7,10],[-2,2,5,9],[-4,0,3,7],[-5,-1,2,5]],
      mel:[15,null,14,12,null,10,12,null, 15,null,17,null,15,null,null,null, 12,null,10,8,null,7,8,null, 10,null,12,null,7,null,null,null]},
    'b:b':{bpm:124,root:48,dr:'tribal',lead:'square',bass:[0,0,3,0,5,0,3,0,0,0,3,0,7,5,3,2],chords:[[0,3,7],[0,3,7],[-2,2,5],[1,5,8]],
      mel:[12,15,17,null,15,12,null,null, 10,12,15,null,12,10,null,null, 12,15,17,19,20,19,17,15, 17,null,15,null,12,null,null,null]},
    'b:r':{bpm:96,root:41,dr:'half',lead:'sawtooth',bass:[0,0,0,0,0,0,0,0,1,1,1,1,-2,-2,-2,-2],chords:[[0,3,7],[0,3,7],[1,5,8],[-2,1,5]],
      mel:[12,null,null,null,13,null,12,null, 10,null,null,null,8,null,null,null, 12,null,13,null,15,null,17,null, 16,null,13,null,12,null,null,null]},
    'b:w':{bpm:160,root:44,dr:'gallop',lead:'sawtooth',bass:[0,0,0,0,0,0,0,0,-4,-4,-4,-4,-2,-2,-1,-1],chords:[[0,3,7],[-4,0,3],[-2,2,5],[-1,3,6]],
      mel:[12,null,12,15,null,12,11,null, 12,null,12,15,null,17,15,null, 19,null,17,15,null,14,12,null, 11,null,12,null,14,null,11,null]},
    // 충전 레이드
    'r:spring':{bpm:120,root:52,dr:'swing',lead:'triangle',bass:[0,7,12,7,-3,4,9,4,-7,0,5,0,-5,2,7,2],chords:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]],
      mel:[16,null,14,12,14,null,16,16, 16,null,14,null,14,null,null,null, 16,null,19,null,19,null,17,16, 14,null,12,null,null,null,null,null]},
    'r:summer':{bpm:144,root:46,dr:'four',lead:'square',arp:1,bass:[0,0,12,0,0,12,0,12,-2,-2,10,-2,-4,-4,8,-5],chords:[[0,4,7],[-2,2,5],[-4,0,3],[-5,-1,2]],
      mel:[12,null,16,null,19,null,16,null, 21,null,19,16,null,14,null,null, 12,null,16,19,null,21,23,null, 24,null,null,21,19,null,null,null]},
    'r:sleepy':{bpm:88,root:43,dr:'half',lead:'triangle',bass:[0,null,null,null,-5,null,null,null,-2,null,null,null,-7,null,-5,null],chords:[[0,3,7,10],[-5,-2,2,5],[-2,2,5,9],[-7,-4,0,3]],
      mel:[15,null,null,14,12,null,null,null, 10,null,12,null,null,null,null,null, 15,null,null,17,19,null,17,null, 15,null,14,null,12,null,null,null]},
    'r:autumn':{bpm:116,root:45,dr:'march',lead:'sawtooth',bass:[0,0,-5,-5,-2,-2,-7,-7,-4,-4,-9,-9,-5,-5,-1,-1],chords:[[0,3,7],[-2,2,5],[-4,0,3],[-5,-1,2]],
      mel:[12,null,10,8,7,null,8,null, 10,null,8,7,5,null,null,null, 7,null,8,10,12,null,15,null, 14,null,11,null,12,null,null,null]},
    'r:winter':{bpm:126,root:50,dr:'rock',lead:'triangle',arp:1,bass:[0,0,0,0,-4,-4,-4,-4,-7,-7,-7,-7,-5,-5,-5,-5],chords:[[0,3,7],[-4,0,3],[-7,-3,0],[-5,-1,2]],
      mel:[19,null,17,15,null,14,15,null, 12,null,null,14,15,null,null,null, 19,null,20,22,null,20,19,null, 17,null,14,null,15,null,null,null]},
    'r:icedragon':{bpm:152,root:40,dr:'gallop',lead:'sawtooth',bass:[0,0,0,0,1,1,1,1,0,0,0,0,-2,-2,-1,-1],chords:[[0,3,7],[1,5,8],[0,3,7],[-2,1,5]],
      mel:[12,null,13,null,15,null,13,12, 11,null,12,null,null,null,null,null, 19,null,20,null,19,17,16,null, 17,null,13,null,12,null,null,null]},
    'r:hidden':{bpm:100,root:42,dr:'tribal',lead:'sawtooth',bass:[0,0,0,1,0,0,0,1,-2,-2,-2,-1,-2,-2,1,1],chords:[[0,3,6],[1,4,8],[0,3,6],[-1,3,6]],
      mel:[12,null,null,15,14,null,null,12, 11,null,null,null,12,null,null,null, 18,null,null,17,15,null,null,14, 15,null,12,null,null,null,null,null]}
  };
  // 이름으로 곡 만들기 (주간·월간 보스, 월말 레이드)
  function hs(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function rnd(seed){let x=seed||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%10000)/10000}}
  const PROG=[[0,5,3,4],[0,3,4,4],[0,5,6,4],[0,6,5,4],[0,3,0,4],[0,1,0,6]];
  const BPAT=[[0,0,0,0],[0,12,0,12],[0,0,12,0],[0,null,0,7],[0,0,7,12],[0,0,0,-12]];
  function makeSong(name){if(SONGS[name])return SONGS[name];const r=rnd(hs(name)),pick=a=>a[Math.floor(r()*a.length)];
    const sk=pick(['minor','harm','phry','dor','minor','harm']),scl=SC[sk],deg=d=>{const o=Math.floor(d/7);return scl[((d%7)+7)%7]+12*o};
    const tri=d=>[deg(d),deg(d+2),deg(d+4)];const prog=pick(PROG),bp=pick(BPAT);
    const bass=[],chords=prog.map(tri);prog.forEach(d=>{const n=deg(d)-(deg(d)>7?12:0);bp.forEach(x=>bass.push(x==null?null:n+x))});
    // 멜로디: 8칸 동기 A → A' → B → A''
    const mot=()=>{const m=[];let d=7+Math.floor(r()*4);for(let i=0;i<8;i++){if(i>0&&r()<0.3){m.push(null);continue}d+=pick([-2,-1,-1,1,1,2,-3,3]);if(d>13)d-=4;if(d<5)d+=4;m.push(d)}return m};
    const A=mot(),B=mot(),A2=A.map((x,i)=>i<5?x:(x==null?null:x+pick([-1,1,2]))),A3=A.map((x,i)=>i<4?x:(i===4||i===6?(x==null?prog[3]+7:x):null));
    const mel=[...A,...A2,...B,...A3].map(d=>d==null?null:12+deg(d)-12);
    const S={bpm:104+Math.floor(r()*56),root:40+Math.floor(r()*10),dr:pick(Object.keys(DR)),lead:pick(['square','sawtooth','square','triangle']),arp:r()<0.4?1:0,bass,chords,mel};
    SONGS[name]=S;return S}
  let cur=null,timer=null,step=0,nextT=0,lv=0;
  function sched(){const S=SONGS[cur];if(!S)return;const sp=60/(S.bpm*(1+lv*0.07))/2; // 8분음표
    const D=DR[S.dr]||DR.rock;
    while(nextT<ctx.currentTime+0.25){const t=nextT,i=step%32,bar=Math.floor(step/8)%4,b8=i%8;
      if(D.k.includes(b8))tone(t,120,40,0.22,'sine',0.55,bgmBus);
      if(D.s.includes(b8)||(D.s.includes(8)&&b8===4&&bar%2===1)||(lv>=2&&bar===3&&b8>=6))noise(t,0.18,0.35,1600,0.6,bgmBus);
      if(D.h.includes(b8))noise(t,0.04,0.08,8000,1,bgmBus);
      if(D.t&&D.t.includes(b8))tone(t,200,90,0.2,'sine',0.3,bgmBus);
      const b=S.bass[step%S.bass.length];if(b!=null)tone(t,N(S.root+b),0,sp*0.9,'sawtooth',0.10,bgmBus);
      if(b8===0)S.chords[bar%S.chords.length].forEach(c=>tone(t,N(S.root+24+c),0,sp*7.5,'triangle',0.035,bgmBus));
      const m=S.mel[step%S.mel.length];if(m!=null)tone(t,N(S.root+12+m+(lv>=2?12:0)),0,sp*1.6,S.lead||'square',S.lead==='sawtooth'?0.032:S.lead==='triangle'?0.07:0.045,bgmBus);
      if(S.arp||lv>=1){const c=S.chords[bar%S.chords.length];tone(t+sp/2,N(S.root+36+c[(step)%c.length]),0,sp*0.4,'square',0.018,bgmBus)}
      nextT+=sp;step++}}
  function bgm(name){if(name===cur)return;if(!name||!on){stopBgm();return}if(!ac())return;
    makeSong(name);stopBgm(true);cur=name;lv=0;step=0;nextT=ctx.currentTime+0.1;bgmBus.gain.cancelScheduledValues(ctx.currentTime);bgmBus.gain.setValueAtTime(0.0001,ctx.currentTime);bgmBus.gain.exponentialRampToValueAtTime(BV[bst][1],ctx.currentTime+1.2);
    timer=setInterval(sched,60);sched()}
  /* 들판은 효과음과 음악을 더 크게 */
  function boost(v){bst=v?1:0;if(sfxBus)sfxBus.gain.value=BV[bst][0]}
  function level(n){lv=Math.max(0,Math.min(2,n|0))}
  function stopBgm(quick){cur=null;if(timer){clearInterval(timer);timer=null}if(ctx&&bgmBus){bgmBus.gain.cancelScheduledValues(ctx.currentTime);bgmBus.gain.setValueAtTime(bgmBus.gain.value,ctx.currentTime);bgmBus.gain.linearRampToValueAtTime(0,ctx.currentTime+(quick?0.05:0.4))}}
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else if(on)ctx.resume()});

  function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}if(!on){stopBgm()}else{ac()}}
  window.SKSound={play,buzz,bgm,level,boost,songOf:makeSong,get on(){return on},set,toggle(){set(!on);return on},get bgmName(){return cur}};
})();
