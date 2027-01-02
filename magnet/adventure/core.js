// 세 게임이 함께 쓰는 것: 나침반, 좌우 조작, 말소리, 이야기 카드, 저장
import{VOICE}from'./voice.js';
import{KEY,post,board,rankBox}from'./class.js';
export{post,rankBox};
export const PI=Math.PI, TAU=PI*2;
export const wrap=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};

export const load=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v===null?d:JSON.parse(v)}catch(e){return d}};
export const save=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}};

/* 소리 */
const clips={};let vs=null,vn=0,next=null,vg=null;
// 목소리는 크게, 다만 찢어지지 않게 눌러 줌
const vo=()=>{if(!vg){vg=AC.createGain();vg.gain.value=1.7;const c=AC.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=8;vg.connect(c).connect(AC.destination)}return vg};
const packs={},pack=g=>packs[g]??=fetch(`voice/${g}.mp3`).then(r=>r.arrayBuffer()).catch(()=>{delete packs[g]});
const clip=([g,a,n])=>clips[g+a]??=pack(g).then(b=>AC.decodeAudioData(b.slice(a,a+n))).catch(()=>{delete clips[g+a]});
const quiet=()=>{vn++;next=null;try{vs?.stop()}catch(e){}vs=null;try{speechSynthesis.cancel()}catch(e){}};
let AC=null,wind=null,on=load('snd',true);
export const sound={
  get on(){return on},
  set on(v){on=v;save('snd',v);if(!v)quiet();if(wind)wind.gain.value=v?wind.v:0},
  unlock(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}},
  tone(f,t=.15,type='sine',v=.14,to){if(!AC||!on)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+t)},
  seq(fs,gap=.1,...r){fs.forEach((f,i)=>setTimeout(()=>this.tone(f,.22,...r),i*gap*1000))},
  good(){this.seq([660,880,1175],.09)},
  pick(){this.seq([988,1319],.07,'triangle')},
  bad(){this.tone(220,.35,'triangle',.16,120)},
  boom(v=.3){if(!AC||!on)return;const n=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*.9,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*5);const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;q.type='lowpass';q.frequency.setValueAtTime(1400,n);q.frequency.exponentialRampToValueAtTime(90,n+.7);g.gain.value=v;s.connect(q).connect(g).connect(AC.destination);s.start();this.tone(95,.5,'sine',v,38)},
  honk(){this.tone(330,.13,'sawtooth',.05,470);setTimeout(()=>this.tone(440,.18,'sawtooth',.05,300),140)},
  wind(v,f=500){if(!AC)return;this.still();const b=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*4}const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;q.type='lowpass';q.frequency.value=f;g.gain.value=on?v:0;s.connect(q).connect(g).connect(AC.destination);s.start();wind={gain:g.gain,v,s}},
  still(){if(wind){try{wind.s.stop()}catch(e){}wind=null}},
  quiet,
  // 말하는 중이면 끝까지 듣고 이어서 말함. now 는 바로 끊고 말할 급한 말과 이야기 카드
  speak(t,now=false){if(!on)return 0;const f=VOICE[t];if(!now&&vs){next=[t,Date.now()];return 0}quiet();
    if(f){this.unlock();if(!AC)return 0;const n=vn,hold=vs={stop(){}};clip(f).then(b=>{if(n!==vn)return;if(!b||!on){vs=null;return}const s=AC.createBufferSource();s.buffer=b;s.connect(vo());s.onended=()=>{if(vs===s){vs=null;if(wind)wind.gain.value=wind.v;const q=next;next=null;if(q&&Date.now()-q[1]<6000)this.speak(q[0])}};s.start();vs=s;if(wind)wind.gain.value=wind.v*.35});return 1}
    if(!window.speechSynthesis)return 0;try{const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';speechSynthesis.speak(u)}catch(e){}}
};

/* 나침반: 위쪽이 '내가 가는 쪽'. set(각도)는 바늘의 빨간 끝이 위에서 오른쪽으로 돈 각도 */
export function Compass(front='앞'){
  const ticks=Array.from({length:24},(_,i)=>`<path d="M0 -70V${i%6?-64:-58}" stroke="#7d89ad" stroke-width="${i%6?2:4}" transform="rotate(${i*15})"/>`).join('');
  const e=el(`<div class="cmp" role="img" aria-label="나침반"><svg viewBox="-100 -100 200 200">
   <circle r="88" fill="#c98d2e"/><circle r="82" fill="#f2c766"/><circle r="76" fill="#fffdf5"/>${ticks}
   <path d="M0 -84L13 -106H-13Z" fill="#ffcf3b" stroke="#22305a" stroke-width="3" stroke-linejoin="round"/><g class="hd"><rect x="-62" y="-140" width="124" height="33" rx="16" fill="#22305a"/><text y="-116" font-family="Jua,sans-serif" font-size="21" fill="#fff" text-anchor="middle">가는 쪽</text></g>
   <g class="dirs" hidden font-family="Jua,sans-serif" font-size="27" text-anchor="middle" fill="#22305a">${[['북','#c62828'],['동'],['남'],['서']].map(([d,c])=>`<g class="d"><rect x="-18" y="-18" width="36" height="36" rx="10" fill="${c||'#22305a'}"/><text y="10" fill="#fff">${d}</text></g>`).join('')}</g>
   <g class="nd"><path class="red" d="M0 -60L16 0H-16Z" fill="#e0352b" stroke="#22305a" stroke-width="2.500" stroke-linejoin="round"/><path d="M0 60L16 0H-16Z" fill="#2f66dd" stroke="#22305a" stroke-width="2.500" stroke-linejoin="round"/><g font-family="Jua,sans-serif" font-size="17" fill="#fff" text-anchor="middle"><text y="-13">N</text><text y="25">S</text></g><circle r="6" fill="#fff" stroke="#22305a" stroke-width="2.500"/></g></svg></div>`);
  const nd=e.querySelector('.nd'),red=e.querySelector('.red'),D=e.querySelector('.dirs'),ds=[...e.querySelectorAll('.d')],hd=e.querySelector('.hd text');let gi=-1,ht='';
  let a=0,v=0,first=true;
  return{el:e,
    set(t,dt){if(first){a=t;first=false}v+=wrap(t-a)*90*dt;v*=Math.exp(-7*dt);a+=v*dt;nd.setAttribute('transform',`rotate(${a*180/PI}) scale(${D.hasAttribute('hidden')?1:.7})`);
      if(!D.hasAttribute('hidden'))ds.forEach((g,i)=>{const b=a+i*PI/2;g.setAttribute('transform',`translate(${Math.sin(b)*56},${-Math.cos(b)*56}) scale(${i===gi?1.15:1})`)});
      const q=D.hasAttribute('hidden')?'가는 쪽':`지금 ${['북','동','남','서'][((Math.round(-a/(PI/2))%4)+4)%4]}쪽`;if(q!==ht)hd.textContent=ht=q},
    get angle(){return a},
    jump(t){a=t;v=0;first=false},
    blink(b){red.classList.toggle('bl',b)},
    // g: 찾아가야 할 쪽(0 북 1 동 2 남 3 서)은 노랗게
    dirs(b,g=-1){D.toggleAttribute('hidden',!b);gi=g;ds.forEach((d,i)=>{const y=i===g;d.firstChild.setAttribute('fill',y?'#ffcf3b':i?'#22305a':'#c62828');d.lastChild.setAttribute('fill',y?'#22305a':'#fff')})}};
}
const AR=d=>`<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="${d<0?'M30 8L14 24L30 40':'M18 8L34 24L18 40'}"/></svg>`;
const I={home:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7M6 10v10h12V10"/></svg>',
 snd:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path class="w" d="M16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg>'};

/* 게임 틀: 캔버스, 위쪽 줄, 조작 단추, 말 상자 */
export function Shell(app,{exit,front,lift}){
  const root=el('<div class="game"></div>');app.replaceChildren(root);
  const cv=el('<canvas></canvas>'),top=el('<div class="top"></div>'),home=el(`<button class="ib" aria-label="게임 고르기">${I.home}</button>`),snd=el(`<button class="ib" aria-label="소리 켜고 끄기">${I.snd}</button>`),
    mid=el('<div class="route"></div>'),cnt=el('<div class="cnt"></div>'),mission=el('<div class="mission"></div>'),cap=el('<div class="cap" role="status"></div>'),
    ctl=el('<div class="ctl"></div>'),L=el(`<button class="turn" aria-label="왼쪽으로 돌기">${AR(-1)}</button>`),R=el(`<button class="turn" aria-label="오른쪽으로 돌기">${AR(1)}</button>`),cmp=Compass(front);
  top.append(home,mid,cnt,snd);ctl.append(L,cmp.el,R);root.append(cv,top,mission,cap,ctl);
  const ud=d=>`<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="${d>0?'M8 30L24 14L40 30':'M8 18L24 34L40 18'}"/></svg>`,lft=el('<div class="lift"></div>'),U=el(`<button class="turn" aria-label="위로">${ud(1)}<i>스페이스바</i></button>`),N=el(`<button class="turn" aria-label="아래로">${ud(-1)}</button>`);if(lift){lft.append(U,N);root.append(lft)}
  const mark=()=>{snd.querySelector('.w').style.display=sound.on?'':'none';snd.querySelector('.x').style.display=sound.on?'none':''};mark();
  snd.onclick=()=>{sound.unlock();sound.on=!sound.on;mark()};
  const st={l:0,r:0,u:0,n:0},pt=new Map();let dead=false,capT=0;
  const sync=()=>{st.l=st.r=st.u=st.n=0;for(const d of pt.values())d===2?st.u=1:d===-2?st.n=1:d<0?st.l=1:st.r=1;U.classList.toggle('dn',!!st.u);N.classList.toggle('dn',!!st.n);L.classList.toggle('dn',!!st.l);R.classList.toggle('dn',!!st.r)};
  const down=d=>e=>{e.preventDefault();sound.unlock();try{e.target.setPointerCapture?.(e.pointerId)}catch(x){}pt.set(e.pointerId,d(e));sync()},upf=e=>{pt.delete(e.pointerId);sync()};
  L.onpointerdown=down(()=>-1);R.onpointerdown=down(()=>1);U.onpointerdown=down(()=>2);N.onpointerdown=down(()=>-2);cv.onpointerdown=down(e=>e.clientX<innerWidth/2?-1:1);
  addEventListener('pointerup',upf);addEventListener('pointercancel',upf);
  const K={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1,...(lift?{ArrowUp:2,w:2,W:2,' ':2,ArrowDown:-2,s:-2,S:-2}:{})},card=()=>root.querySelector('.veil');
  const kd=e=>{if(e.key===' '){if(card()){if(e.repeat)e.preventDefault();return}e.preventDefault()}if(K[e.key]&&!card()){if(Math.abs(K[e.key])===2)e.preventDefault();pt.set('k'+K[e.key],K[e.key]);sync()}},ku=e=>{if(e.key===' '&&!card())e.preventDefault();if(K[e.key]){pt.delete('k'+K[e.key]);sync()}},bl=()=>{pt.clear();sync()};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',bl);
  const S={root,cv,ctl,cmp,mid,cnt,mission,
    get turn(){return st.r-st.l},
    get lift(){return st.u-st.n},
    say(t,{voice=true,warn=false,sec=4.5}={}){cap.textContent=t;cap.classList.toggle('warn',warn);cap.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>cap.classList.remove('on'),Math.max(sec,voice?t.length*.16+1:0)*1000);if(voice)sound.speak(t,warn)},
    // 점수가 오를 때 가운데에 크게 튀어나오는 글자
    pop(t,c='#ffd23e'){const e=el(`<div class="pop" style="color:${c}">${t}</div>`);root.append(e);e.onanimationend=()=>e.remove();cnt.classList.remove('bump');void cnt.offsetWidth;cnt.classList.add('bump')},
    hush(){cap.classList.remove('on')},
    hint(d){L.classList.toggle('hint',d<0);R.classList.toggle('hint',d>0)},
    hud(b){for(const e of[ctl,mission,mid,cnt,lft])e.hidden=!b},
    // 카드. btns: [[이름, 값, 종류]]
    card({pic='',title,text='',extra='',btns=[['계속',1]],mid=false,voice,rank}){bl();S.hush();return new Promise(ok=>{const v=el(`<div class="veil${mid?' mid':''}"><div class="card">${pic}<h2>${title}</h2>${[].concat(text).filter(Boolean).map(p=>`<p>${p}</p>`).join('')}${extra}${rank?rankBox:''}<div class="row"></div></div></div>`),row=v.querySelector('.row');
      btns.forEach(([n,val,k])=>{const b=el(`<button class="${k||''}">${n}</button>`);b.onclick=()=>{sound.unlock();v.remove();ok(val)};row.append(b)});root.append(v);if(rank)board(v,rank);row.firstChild.focus({preventScroll:true});sound.speak(voice||[title].concat(text).join(' ').replace(/<[^>]+>/g,''),true)})},
    end(){dead=true;clearTimeout(capT);sound.still();quiet();removeEventListener('pointerup',upf);removeEventListener('pointercancel',upf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',bl);S.onend?.()},
    get dead(){return dead}};
  home.onclick=()=>{S.end();exit()};
  return S;
}
// 화면 돌리기: 탭이 가려지면 멈춤
export function loop(S,f){let p=performance.now();const g=n=>{if(S.dead)return;const dt=Math.min(.05,(n-p)/1000);p=n;if(!document.hidden)f(dt,n/1000);requestAnimationFrame(g)};requestAnimationFrame(g)}
