/* ===== 모험 들판 · 나가서 물리치고 돌아오기 (2026-12-13 시안) =====
 * [모험 떠나기]를 누르면 마을 문 밖 숲길로 나가요. 길 위의 몬스터·상자·반짝이·이야기 돌을 차례로 만나요.
 * 걷기: 땅을 톡(길을 따라 걸어가요) · 조이스틱 · 방향키. 몬스터 앞에 서면 [⚔️ 공격]을 톡톡!
 * 그늘 군단 몬스터는 졸음에 빠진 숲 동물이에요. 물리치면 그늘이 풀려 동물이 깨어나 숲으로 돌아가요.
 * 다 만나면 [🏘️ 마을로 돌아가기]. 보상 계산은 village.js 의 nodeEvent(…, {field:1}) 가 해요. */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;
const A=()=>V.env(),E=s=>V.esc(s);
const T=16,FC=15,FR=52,FW=FC*T,FH=FR*T,K=3,O='#3A2418';
const roadAt=f=>[FW/2+60*Math.sin(f*Math.PI*3.1+0.5),FH-30-(FH-120)*f];
const RP=[];for(let i=0;i<=420;i++)RP.push(roadAt(i/420));
function nearIdx(x,y){let b=0,bd=1e9;RP.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;b=i}});return [b,Math.sqrt(bd)]}

/* ---------- 들판 바닥 (GPT 풀밭·흙길 타일, 위쪽은 그늘 숲) ---------- */
let GROUND=null,PROPS=null;
/* GPT 들판 시트 (img/village/field.png, 3배 해상도). 못 불러오면 픽셀 그림으로 */
const FSPR={"slime":[0,0,66,69,22,23],"bat":[68,0,78,43,26,14],"mush":[148,0,66,58,22,19],"imp":[216,0,60,72,20,24],"chief":[278,0,90,101,30,34],"squirrel":[370,0,60,55,20,18],"chest":[432,0,60,48,20,16],"chestOpen":[494,0,63,51,21,17],"stone":[559,0,66,55,22,18]};
const MOBK={v_slime:'slime',v_bat:'bat',mush:'mush',v_mush:'mush',v_imp:'imp',chief:'chief'};
let FIMG=null;{const im=new Image();im.onload=()=>{FIMG=im};im.src='img/village/field.png?v='+(typeof RR_VERSION!=='undefined'?RR_VERSION:'')}
/* 새 그림(img/mon)이 있으면 그것부터. 크기는 예전 그림의 긴 쪽에 맞춰요 */
const NEW={slime:'v_slime',bat:'v_bat',mush:'v_mush',imp:'v_imp',chief:'fb12',chest:'chest',chestOpen:'chest_open',stone:'stone'};
const FC_={};function fs(k){const a=NEW[k]&&SK.artIm(NEW[k],k==='chief'?320:128);if(a){const n=Math.max(FSPR[k][4],FSPR[k][5])/Math.max(a.width,a.height);a.ww=a.width*n;a.wh=a.height*n;a.art=1;return a}if(!FIMG||!FSPR[k])return null;if(FC_[k])return FC_[k];const [x,y,w,h,ww,wh]=FSPR[k],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(FIMG,x,y,w,h,0,0,w,h);c.ww=ww;c.wh=wh;return FC_[k]=c}
/* 그림 하나: GPT가 있으면 GPT(world 크기 × m), 없으면 픽셀 스프라이트(px 배율) */
const PXC={};function pic(k,fb){const im=fs(k);if(im&&!im.art&&V.PX&&V._pxify){const w=Math.round(im.ww*1.25),h=Math.round(im.wh*1.25);const c=PXC[k]||(PXC[k]=V._pxify(im,w,h));return {im:c,w:im.ww,h:im.wh,smooth:0}}if(im)return {im,w:im.ww,h:im.wh,smooth:1};const p=V._tk.sprC(fb);return {im:p,w:p.width/2*1.5,h:p.height/2*1.5,smooth:0}}
V._ff={pic,fs,MOBK};/* 새 모험 들판(field2.js)이 같은 그림을 써요 */
let GKf=K;
let THEME='';function buildPx(){const cave=THEME==='cave',tk=V._tk,[c,g]=tk.cv(FW,FH),R=tk.rng(9031),P=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};GKf=1;
  for(let ty=0;ty<FR;ty++)for(let tx=0;tx<FC;tx++){const x=tx*T,y=ty*T,sh=cave||ty<FR*.3;g.fillStyle=cave?((tx+ty)%2?'#4A4560':'#514B69'):sh?((tx+ty)%2?'#6E8F5A':'#759761'):((tx+ty)%2?'#74C04E':'#7CC856');g.fillRect(x,y,T,T);
    for(let k=0;k<3;k++){const px=x+1+Math.floor(R()*14),py=y+2+Math.floor(R()*13);P(px,py,sh?'#56724A':'#5DA23D');P(px+1,py-1,sh?'#56724A':'#5DA23D')}
    if(cave&&R()<.08){P(x+5+Math.floor(R()*6),y+5+Math.floor(R()*6),'#9FE3FF')}if(!sh&&R()<.1){const px=x+3+Math.floor(R()*10),py=y+3+Math.floor(R()*10),fc=['#FFFFFF','#FFB3C7','#FFE066'][Math.floor(R()*3)];P(px,py,fc);P(px-1,py,fc);P(px+1,py,fc);P(px,py-1,fc);P(px,py+1,'#E9A93C')}}
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const d=nearIdx(x,y)[1];if(d>13.5&&!(y>RP[RP.length-1][1]-26&&y<RP[RP.length-1][1]+14&&Math.abs(x-RP[RP.length-1][0])<36))continue;const sh=y<FH*.3;if(cave){P(x,y,d>12.5?'#3A3550':((x*7+y*13)%11===0?'#7D7596':'#8E86A8'));continue}P(x,y,d>12.5?(sh?'#9C8A70':'#C49A62'):((x*7+y*13)%11===0?(sh?'#B9A688':'#D6B27A'):((x*3+y*5)%17===0?'#F0D7A8':(sh?'#C8B593':'#E6C892'))))}
  const pr=[];for(let ty=0;ty<FR;ty++)for(let tx=0;tx<FC;tx++){const x=tx*T+8,y=ty*T+14;const d=nearIdx(x,y-6)[1];if(d<30)continue;if(cave){if(R()<(d>40?.45:.1))pr.push({s:R()<.75?'rock':'mush',x:x+(R()*4-2),y:y-2,tree:1,cv:1});continue}if(R()<(d>46?.6:.16))pr.push({s:R()<.22?'pinePink':'pine',x:x+(R()*4-2),y,tree:1});else if(R()<.25)pr.push({s:R()<.5?'bush':'flowers',x,y:y-2})}
  pr.forEach(p=>p.z=!cave&&p.y<FH*.3);c.k=1;GROUND=c;PROPS=pr;GROUND.th=THEME}
function build(){if(V.PX)return buildPx();const tk=V._tk,[c,g]=tk.cv(FW*K,FH*K);g.imageSmoothingEnabled=true;g.scale(K,K);const R=tk.rng(9031);
  const P=n=>{const p=g.createPattern(tk.gptTile(n),'repeat');p.setTransform(new DOMMatrix().scale(48/144));return p};
  g.fillStyle=P('grass');g.fillRect(0,0,FW,FH);
  /* 위쪽 1/3: 그늘이 번진 숲 (아래로 갈수록 옅어져요) */
  {const [lc,lg]=tk.cv(FW*K,FH*K);lg.scale(K,K);const gr=lg.createLinearGradient(0,0,0,FH*.42);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.fillRect(0,0,FW,FH);
   lg.globalCompositeOperation='source-in';const p=lg.createPattern(tk.gptTile('shade'),'repeat');p.setTransform(new DOMMatrix().scale(48/144));lg.fillStyle=p;lg.fillRect(0,0,FW,FH);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(lc,0,0);g.restore()}
  /* 흙길 */
  const road=new Path2D();road.moveTo(RP[0][0],FH+10);RP.forEach(p=>road.lineTo(p[0],p[1]));
  g.lineCap=g.lineJoin='round';g.save();g.translate(0,3);g.strokeStyle='rgba(50,35,20,.16)';g.lineWidth=31;g.stroke(road);g.restore();
  g.strokeStyle='#B98A57';g.lineWidth=29;g.stroke(road);g.strokeStyle=P('dirt');g.lineWidth=25;g.stroke(road);
  /* 위 끝 빈터 */
  {const [x,y]=RP[RP.length-1];g.beginPath();g.ellipse(x,y-4,34,20,0,0,7);g.fillStyle='#B98A57';g.fill();g.beginPath();g.ellipse(x,y-4,31,17.5,0,0,7);g.fillStyle=P('dirt');g.fill()}
  for(let i=0;i<220;i++){const x=R()*FW,y=R()*FH;if(nearIdx(x,y)[1]<17)continue;g.fillStyle=y<FH*.3?(R()<.5?'#6E6A8E':'#837FA3'):(R()<.5?'#6FA34F':'#86BB5C');g.fillRect(x,y-1.5,1,2);g.fillRect(x+1,y-1,1,1.5)}
  /* 나무·풀 (길에서 떨어진 곳, 위쪽 그늘 숲은 잿빛) */
  const pr=[];const ok=(x,y,m)=>nearIdx(x,y-4)[1]>m&&!pr.some(q=>Math.hypot(q.x-x,q.y-y)<15);
  for(let y=14;y<FH+14;y+=13){[[6+R()*6],[FW-6-R()*6]].forEach(([x])=>{if(ok(x,y,26))pr.push({s:R()<.55?'pine':'round',x,y:y+R()*4,tree:1})})}
  for(let t=0;t<500&&pr.length<120;t++){const x=10+R()*(FW-20),y=20+R()*(FH-10),k=R();if(!ok(x,y,30))continue;pr.push({s:k<.36?'round':k<.62?'pine':k<.76?'bush':k<.88?'flowers':k<.95?'rock':'mush',x,y,tree:k<.62})}
  pr.forEach(p=>p.z=p.y<FH*.3);GROUND=c;PROPS=pr}

/* ---------- 들판 화면 ---------- */
/* 던전 입구: 그늘 동굴 길을 걸어 보스 방 문까지 → 그다음 원래 던전 판(규칙 그대로) */
V.dgWalk=function(name){if(!V.PX||!V._tk||!V._tk.gv()||!V.can||!V.can())return Promise.resolve();const S=A().S;
  return V.fieldRun([{ty:'door',i:0}],async()=>null,{theme:'cave',title:'🏰 '+E(name)+' 던전 입구',hello:'그늘 동굴이야. 길 끝 보라빛 문이 보스 방이야! 땅을 톡 누르면 걸어가.'})};
/* 던전 판 바닥: 픽셀 동굴 타일 */
V.caveBg=(()=>{let u='';return ()=>{if(u)return u;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?'#4A4560':'#514B69';g.fillRect(x*16,y*16,16,16)}g.fillStyle='#3E3956';[[3,5],[20,9],[9,22],[26,27],[14,13]].forEach(([x,y])=>{g.fillRect(x,y,2,1);g.fillRect(x+1,y-1,1,1)});g.fillStyle='#9FE3FF';g.fillRect(24,4,1,1);g.fillRect(6,27,1,1);return u=c.toDataURL()}})();
V.fieldRun=function(evs,onNode,opt){opt=opt||{};return new Promise(done=>{
  const a=A(),S=a.S,tk=V._tk;tk.stopTown();tk.ensure(S);if(!GROUND||(GROUND.th||'')!==(opt.theme||'')){THEME=opt.theme||'';build()}const SH=tk.sheet();
  const box=document.createElement('div');box.className='vfield';
  box.innerHTML=`<div class="vfin"><canvas></canvas>
   <div class="vfhud"><b>${opt.title||'🗺️ 숲 가장자리 길'}</b><em id="vfhrt" hidden></em><span id="vfdots">${evs.map(e=>`<i data-ty="${e.ty}">${{mob:'👾',chest:'🎁',item:'✨',story:'📜',door:'🚪'}[e.ty]}</i>`).join('')}</span></div>
   <div class="vtalk" id="vftalk" hidden></div>
   <div class="vjoy" id="vfjoy"><i></i></div>
   <div class="vfbat" id="vfbat" hidden><div class="vfnm"><b id="vfname"></b><span id="vfhpn"></span></div><div class="vfhp"><i id="vfhp"></i></div><button type="button" id="vfhit">⚔️ 공격!</button></div>
   <button type="button" class="vfact" id="vfact" hidden></button>${V.PX?'<button type="button" class="vfatk dim" id="vfatk">공격</button><canvas class="vfmini" id="vfmini" width="152" height="152"></canvas>':''}</div>`;
  if(V.PX)box.classList.add('px');
  A().phone.appendChild(box);
  const wrap=box.querySelector('.vfin'),c=box.querySelector('canvas'),g=c.getContext('2d'),talk=box.querySelector('#vftalk'),bat=box.querySelector('#vfbat'),act=box.querySelector('#vfact');
  const sheet=tk.charSheet(S.char),Pt=a.partner&&a.partner();
  const me={x:RP[4][0],y:RP[4][1]+18,dir:3,f:0,ft:0,route:null,lunge:0,trail:[]};
  /* 만날 것들: 길 위 1/5 ~ 4/5 사이에 고르게 */
  const n=evs.length,ents=evs.map((e,k)=>{const f=e.ty==='door'?.93:.2+.6*(n>1?k/(n-1):.5),[x,y]=roadAt(f);const o={ty:e.ty,i:e.i,x,y,k,st:'wait',t:0,fl:0,kb:0};
    if(e.ty==='mob'){const M=e.mob;o.spr=M.k;o.name=M.n;o.hp=o.hp0=M.hp;o.pow=e.pow||1;o.crit=e.crit||.15;o.el=!!e.el;o.cnt=e.counter||0}return o});
  /* 펫 2.0: 하트 5개 · 몬스터 반격 30% · 힐 펫 (12/14 모두) */
  const HF=(a.P2&&a.P2()&&SK.P2)?SK.P2:null,HL=HF?SK.P2.healField:{},pk=(Pt&&Pt.id)||'',hrt={on:!!HF&&!opt.noHearts,h:HF?HF.field.hearts:5,mx:HF?HF.field.hearts:5,used:0,em:0};
  const hrtEl=box.querySelector('#vfhrt');function hpaint(){if(!hrt.on)return;hrtEl.hidden=false;hrtEl.textContent='❤️'.repeat(Math.max(0,hrt.h))+'🤍'.repeat(Math.max(0,hrt.mx-hrt.h))}hpaint();
  const pnm=()=>{const E_=SK.EGGS[pk];return E_&&E_.n?E_.n[0]:'파트너'};
  function heal(n,why){const b=hrt.h;hrt.h=Math.min(hrt.mx,hrt.h+n);if(hrt.h>b){pop(me.x,me.y-40,'💚 ❤️+'+(hrt.h-b),'#7CE38B',1);hpaint();if(why)say(why,2200,pnm())}}
  function hurt(en){hrt.h--;shake=.3;me.fl=.2;pop(me.x,me.y-36,'💥 ❤️-1','#FF6B6B',1);try{V.snd('error')}catch(e){}hpaint();
    const L=HL[pk];if(L&&L.low&&hrt.h>0&&hrt.h<=L.low&&hrt.used<L.n){hrt.used++;heal(L.heal,'괜찮아? 내가 하트를 채워 줄게!');return}
    if(hrt.h>0)return;
    if(pk==='ember'&&!hrt.em){hrt.em=1;hrt.h=2;hpaint();burst(me.x,me.y-12,'#FF8A3D',22);say('불씨가 타올라! 다시 일어나자!',2400,pnm());return}
    mode='busy';bat.hidden=true;say(en.name+'에게 졌어… 마을로 돌아가서 쉬자. 이 칸은 다음 모험에서 다시 만나!',3200);
    if(opt.onFail)try{opt.onFail(cur)}catch(e){}setTimeout(()=>end(),2600)}
  let cur=0,mode='walk',W=0,H=0,Z=2,DPR=1,camX=0,camY=FH,run=true,last=performance.now(),jv=null,talkT=0,fx=[],free=[],shake=0,finished=false;
  let SC=1;function size(){const r=wrap.getBoundingClientRect();W=wrap.clientWidth||r.width;H=wrap.clientHeight||r.height;SC=(r.width/W)||1;DPR=Math.min(2,window.devicePixelRatio||1)*Math.max(1,SC);c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+'px';c.style.height=H+'px';Z=Math.max(1.6,Math.min(H/13,W/11)/T)}
  size();const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(wrap);
  function say(txt,ms,who){talk.innerHTML=`<b>${E(who||SK.MASTER.name)}</b>${E(txt)}`;talk.hidden=false;talkT=performance.now()+(ms||3800)}
  say(opt.hello||`${S.char.name}, 숲 가장자리에 그늘 군단이 나타났대! 길을 따라 가 보자. 땅을 톡 누르면 걸어가.`,4500);
  const pop=(x,y,txt,col,big)=>fx.push({x,y,txt,col:col||'#fff',big,t:0,life:1.1});
  const burst=(x,y,col,nn)=>{for(let i=0;i<(nn||10);i++){const an=Math.random()*7,sp=20+Math.random()*40;fx.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-20,col,dot:1,t:0,life:.6+Math.random()*.4})}};
  /* 길 따라 걷기 */
  function routeTo(x,y){const [i0,d0]=nearIdx(me.x,me.y),[i1,d1]=nearIdx(x,y);const r=[];if(d0>20)r.push(RP[i0].slice());const st=i1>=i0?3:-3;for(let i=i0;st>0?i<i1:i>i1;i+=st)r.push(RP[i].slice());r.push(d1<20?RP[i1].slice():[x,y]);me.route=r}
  function blocked(x,y){if(x<6||x>FW-6||y<14||y>FH-4)return true;return PROPS.some(p=>p.tree&&Math.abs(p.x-x)<7&&y>p.y-6&&y<p.y+3)}
  function move(dx,dy,dt,sp){const nx=me.x+dx*sp*dt,ny=me.y+dy*sp*dt;if(!blocked(nx,me.y))me.x=nx;if(!blocked(me.x,ny))me.y=ny;if(Math.abs(dx)>Math.abs(dy))me.dir=dx<0?1:2;else me.dir=dy<0?3:0;me.ft+=dt;if(me.ft>.14){me.ft=0;me.f=me.f===1?2:1}}
  c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),wx=(e.clientX-r.left)/SC/Z+camX,wy=(e.clientY-r.top)/SC/Z+camY;
    const en=ents[cur];if(mode==='fight'&&en&&Math.hypot(wx-en.x,wy-(en.y-10))<22){hit();return}
    if(mode!=='walk')return;routeTo(wx,wy)});
  {const joy=box.querySelector('#vfjoy'),knob=joy.querySelector('i');let id=null,cx=0,cy=0;joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e)});
    const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),m=30;if(d>m){dx=dx/d*m;dy=dy/d*m}knob.style.transform=`translate(${dx}px,${dy}px)`;jv=d>6?[dx/m,dy/m]:null;if(jv)me.route=null};
    joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==id)return;id=null;jv=null;knob.style.transform=''};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up)}
  const keys={};const kd=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys[e.key]=1;e.preventDefault()}if((e.key===' '||e.key==='Enter')&&mode==='fight')hit()},ku=e=>{delete keys[e.key]};addEventListener('keydown',kd);addEventListener('keyup',ku);
  const dot=k=>box.querySelectorAll('#vfdots i')[k];
  async function reward(en){const r=await onNode(en.ty,en.i,{field:1,name:en.name,el:en.el});if(r){(r.fl||[]).forEach((t,j)=>setTimeout(()=>pop(me.x,me.y-34-j*2,t,'#FFE27A'),j*280))}
    en.st='done';dot(en.k).classList.add('ok');cur++;mode='walk';
    if(cur>=ents.length){finished=true;setTimeout(()=>{say('그늘 군단이 물러갔어! 이제 마을로 돌아가자.',6000);act.textContent='🏘️ 마을로 돌아가기';act.hidden=false;act.onclick=()=>end()},700)}
    else say(['좋아! 다음 길로 가 보자.','잘했어! 노란 화살표를 따라가.','멋져! 조금만 더 가면 돼.'][cur%3],2500)}
  /* 만나기 */
  async function meet(en){mode='busy';me.route=null;V.snd('click');
    if(en.ty==='mob'){mode='fight';me.dir=en.x<me.x-4?1:en.x>me.x+4?2:3;say(en.el?`${en.name}이(가) 나타났어! 더 단단하고 반격도 세. 조심해!`:`${en.name}이(가) 길을 막았어! ⚔️ 공격을 톡톡!`,3000);
      bat.hidden=false;box.querySelector('#vfname').textContent='👾 '+en.name;upd(en);return}
    if(en.ty==='item'){V.snd('item');burst(en.x,en.y-6,'#FFE27A',14);en.st='gone';await reward(en);return}
    if(en.ty==='chest'){act.textContent='🎁 상자 열기';act.hidden=false;act.onclick=async()=>{act.hidden=true;en.st='open';en.t=0;V.snd('magic');burst(en.x,en.y-10,'#FFD84A',18);await new Promise(r=>setTimeout(r,500));await reward(en)};return}
    if(en.ty==='door'){V.snd('magic');burst(en.x,en.y-14,'#C9A8FF',24);say('보스 방이다! 들어가자!',1500);setTimeout(()=>end(),900);return}
    if(en.ty==='story'){en.st='glow';burst(en.x,en.y-14,'#FFE9A6',16);V.snd('magic');await new Promise(r=>setTimeout(r,500));await reward(en)}}
  function upd(en){box.querySelector('#vfhp').style.width=(en.hp/en.hp0*100)+'%';box.querySelector('#vfhpn').textContent=en.hp+' / '+en.hp0}
  function hit(){const en=ents[cur];if(mode!=='fight'||!en||en.hp<=0)return;const cr=Math.random()<(en.crit||.15),dm=en.pow*(cr?2:1);en.hp=Math.max(0,en.hp-dm);
    me.lunge=1;en.fl=.14;en.kb=1;shake=cr?.25:.1;V.snd('attack');pop(en.x+(Math.random()*10-5),en.y-30,cr?`크리! -${dm}`:`-${dm}`,cr?'#FFD84A':'#fff',cr);burst(en.x,en.y-12,cr?'#FFD84A':'#fff',cr?12:6);upd(en);
    if(navigator.vibrate)try{navigator.vibrate(cr?30:12)}catch(e){}
    if(hrt.on&&en.hp>0&&Math.random()*100<(en.cnt||HF.field.counter)){setTimeout(()=>{if(mode==='fight')hurt(en)},180)}
    if(en.hp<=0&&hrt.on&&HL[pk]&&HL[pk].kill)setTimeout(()=>heal(HL[pk].kill,''),500);
    if(en.hp<=0){mode='busy';bat.hidden=true;setTimeout(()=>{en.st='poof';en.t=0;V.snd('magic');burst(en.x,en.y-10,'#9B7FD4',26);
      free.push({x:en.x,y:en.y,t:0,dir:en.x<FW/2?-1:1});say(`그늘이 풀렸어! 잠들어 있던 숲 친구가 깨어났어.`,2600);setTimeout(()=>reward(en),700)},350)}}
  function end(){if(!run)return;stop();box.classList.add('out');setTimeout(()=>{box.remove();done()},350)}
  function stop(){run=false;if(ro)ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku)}
  function step(now){if(!run)return;if(!document.body.contains(c)){stop();return}const dt=Math.min(.05,(now-last)/1000);last=now;
    let moving=false;const kx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
    if(mode==='walk'){if(jv){move(jv[0],jv[1],dt,80);moving=true}else if(kx||ky){const d=Math.hypot(kx,ky);move(kx/d,ky/d,dt,80);moving=true;me.route=null}
      else if(me.route&&me.route.length){const [tx,ty]=me.route[0],dx=tx-me.x,dy=ty-me.y,d=Math.hypot(dx,dy);if(d<3)me.route.shift();else{move(dx/d,dy/d,dt,88);moving=true}}}
    if(!moving)me.f=0;me.trail.push([me.x,me.y]);if(me.trail.length>14)me.trail.shift();
    const en=ents[cur];if(mode==='walk'&&en&&Math.hypot(me.x-en.x,me.y-(en.y+(en.ty==='mob'?16:8)))<(en.ty==='mob'?24:16)){meet(en)}
    if(finished&&mode==='walk'&&me.y>FH-60&&act.hidden===false&&!me._bye){me._bye=1;end()}
    me.lunge=Math.max(0,me.lunge-dt*6);ents.forEach(o=>{o.t+=dt;o.fl=Math.max(0,o.fl-dt);o.kb=Math.max(0,o.kb-dt*5)});shake=Math.max(0,shake-dt);
    fx=fx.filter(f=>(f.t+=dt)<f.life);fx.forEach(f=>{if(f.dot){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=60*dt}});free.forEach(f=>f.t+=dt);
    if(talkT&&now>talkT){talk.hidden=true;talkT=0}
    const tx=Math.max(0,Math.min(FW-W/Z,me.x-W/Z/2)),ty=Math.max(0,Math.min(FH-H/Z,me.y-H/Z*.58));camX=W/Z>FW?(FW-W/Z)/2:tx;camY+=(ty-camY)*Math.min(1,dt*6);
    draw(now);requestAnimationFrame(step)}
  const WI=im=>im.ww||im.width,HI=im=>im.wh||im.height;
  function draw(now){const s=Z*DPR,sx=shake?(Math.random()-.5)*6*DPR:0,sy=shake?(Math.random()-.5)*6*DPR:0;g.setTransform(1,0,0,1,sx,sy);
    g.fillStyle='#93D174';g.fillRect(-10,-10,c.width+20,c.height+20);g.imageSmoothingEnabled=true;
    g.imageSmoothingEnabled=GKf>1;g.drawImage(GROUND,camX*GKf,camY*GKf,(W/Z)*GKf,(H/Z)*GKf,0,0,W*DPR,H*DPR);
    const X=x=>(x-camX)*s,Y=y=>(y-camY)*s;
    const list=PROPS.filter(p=>p.y>camY-10&&p.y<camY+H/Z+60).map(p=>({y:p.y,p}));list.push({y:me.y,me:1});
    if(Pt){const tr=me.trail[0]||[me.x,me.y];list.push({y:tr[1]-1,pet:[tr[0]+(me.dir===1?10:-10),tr[1]-1]})}
    ents.forEach(o=>{if(o.st!=='gone'&&!(o.st==='poof'&&o.t>.6))list.push({y:o.y,en:o})});free.forEach(f=>list.push({y:f.y,fr:f}));list.sort((p,q)=>p.y-q.y);
    list.forEach(it=>{
      if(it.p){const im=it.p.z?tk.sleepy(it.p.s):SH[it.p.s];if(!im)return;g.imageSmoothingEnabled=!!im.hi;g.drawImage(im,X(it.p.x-WI(im)/2),Y(it.p.y-HI(im)),WI(im)*s,HI(im)*s)}
      else if(it.me){const sh=sheet,fr=me.f||0,k=s*2,ld=me.lunge>0?Math.sin(me.lunge*Math.PI)*6:0,ddx=me.dir===1?-ld:me.dir===2?ld:0,ddy=me.dir===3?-ld:me.dir===0?ld:0;
        g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(X(me.x),Y(me.y),6*s,2.2*s,0,0,7);g.fill();g.imageSmoothingEnabled=false;
        g.drawImage(sh.sh,fr*sh.w,me.dir*(sh.h+1),sh.w,sh.h,Math.round(X(me.x+ddx)-sh.w*k/2),Math.round(Y(me.y+ddy)-sh.h*k+(fr?-DPR:0)),sh.w*k,sh.h*k);
        if(me.lunge>.4){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3*DPR;g.beginPath();const ex=ents[cur]||me;g.arc(X(ex.x),Y(ex.y-12),14*s*(1.2-me.lunge*.3),-2.4,-.6);g.stroke()}g.imageSmoothingEnabled=true}
      else if(it.pet){const im=tk.petSheet(Pt.id).c,k=s*.9;g.imageSmoothingEnabled=false;g.drawImage(im,X(it.pet[0])-im.width*k/2,Y(it.pet[1])-im.height*k+Math.abs(Math.sin(now/180))*-2*DPR,im.width*k,im.height*k);g.imageSmoothingEnabled=true}
      else if(it.fr){const f=it.fr,x=f.x+f.dir*f.t*34,y=f.y-Math.abs(Math.sin(f.t*9))*6;if(f.t<2.6){g.globalAlpha=Math.min(1,(2.6-f.t)/.8);const sq=fs('squirrel');
        if(sq){g.save();g.translate(X(x),0);if(f.dir<0)g.scale(-1,1);g.drawImage(sq,-sq.ww*s/2,Y(y-sq.wh),sq.ww*s,sq.wh*s);g.restore()}else{g.font=`${18*s/2}px sans-serif`;g.textAlign='center';g.fillText('🐿️',X(x),Y(y))}g.globalAlpha=1;
        if(f.t<1.4){g.font=`900 ${8*s/2}px sans-serif`;g.textAlign='center';g.lineWidth=3*DPR;g.strokeStyle=O;g.strokeText('고마워!',X(x),Y(y-22));g.fillStyle='#fff';g.fillText('고마워!',X(x),Y(y-22))}}}
      else if(it.en){const o=it.en;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(X(o.x),Y(o.y),8*s,2.6*s,0,0,7);g.fill();g.imageSmoothingEnabled=false;
        if(o.ty==='mob'){const P_=pic(MOBK[o.spr]||'imp',o.spr),im=P_.im,bs=o.spr==='chief'?1.9:1.25,mw=P_.w*bs,mh=P_.h*bs,bob=Math.sin(o.t*4)*1.5,kb=o.kb*5*(o.x<me.x?-1:1);let al=1,sc=1;if(o.st==='poof'){al=1-o.t/.6;sc=1+o.t*.6}
          g.imageSmoothingEnabled=!!P_.smooth;const sq=1+Math.sin(o.t*4)*.04;g.globalAlpha=al;g.drawImage(im,X(o.x+kb-mw*sc/2),Y(o.y+bob-mh*sc*sq),mw*sc*s,mh*sc*sq*s);
          if(o.fl>0){g.globalCompositeOperation='lighter';g.globalAlpha=.7;g.drawImage(im,X(o.x+kb-mw/2),Y(o.y+bob-mh*sq),mw*s,mh*sq*s);g.globalCompositeOperation='source-over'}g.globalAlpha=1;
          if(o.st==='wait'&&o.k===cur&&mode!=='fight'){g.fillStyle='rgba(80,60,140,.9)';g.font=`800 ${6*s/2}px sans-serif`;g.textAlign='center';g.fillText('z z',X(o.x+mw/2),Y(o.y-mh-2+Math.sin(o.t*2)*2))}
          if(mode==='fight'&&o.k===cur){const bw=26*s,bx=X(o.x)-bw/2,by=Y(o.y-mh-8);g.fillStyle=O;g.fillRect(bx-DPR,by-DPR,bw+2*DPR,4*s/2+2*DPR);g.fillStyle='#E2453C';g.fillRect(bx,by,bw*o.hp/o.hp0,4*s/2)}}
        else if(o.ty==='chest'){const P_=pic(o.st==='open'?'chestOpen':'chest','chest'),w=P_.w*1.2,h=P_.h*1.2;if(o.st==='open'){g.save();g.globalCompositeOperation='lighter';const r=26*s,gr=g.createRadialGradient(X(o.x),Y(o.y-10),0,X(o.x),Y(o.y-10),r);gr.addColorStop(0,'rgba(255,220,120,.7)');gr.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=gr;g.fillRect(X(o.x)-r,Y(o.y-10)-r,r*2,r*2);g.restore()}
          g.imageSmoothingEnabled=!!P_.smooth;g.drawImage(P_.im,X(o.x-w/2),Y(o.y-h)-(o.st==='open'?0:Math.abs(Math.sin(o.t*3))*2*DPR),w*s,h*s)}
        else if(o.ty==='item'){const im=tk.sprC('v_gem'),k=s*1.1,bo=Math.sin(o.t*3)*2;g.drawImage(im,X(o.x)-im.width*k/2,Y(o.y-4+bo)-im.height*k,im.width*k,im.height*k);g.fillStyle='rgba(255,240,160,.95)';for(let j=0;j<3;j++){const an=o.t*2+j*2.1;g.fillRect(X(o.x+Math.cos(an)*9)-DPR,Y(o.y-10+Math.sin(an)*6)-DPR,2.5*DPR,2.5*DPR)}}
        else if(o.ty==='door'){const r=(22+Math.sin(o.t*3)*2)*s,cx=X(o.x),cy=Y(o.y-14);g.fillStyle='#2A2140';g.beginPath();g.ellipse(cx,cy+4*s,16*s,20*s,0,Math.PI,0);g.lineTo(cx+16*s,cy+16*s);g.lineTo(cx-16*s,cy+16*s);g.fill();const gr=g.createRadialGradient(cx,cy+6*s,0,cx,cy+6*s,r);gr.addColorStop(0,'rgba(200,150,255,.95)');gr.addColorStop(1,'rgba(120,70,220,0)');g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy+6*s,13*s,16*s,0,0,7);g.fill();g.fillStyle='#fff';g.font=`900 ${9*s/2}px sans-serif`;g.textAlign='center';g.lineWidth=3*DPR;g.strokeStyle=O;g.strokeText('보스 방',cx,cy-20*s);g.fillText('보스 방',cx,cy-20*s)}
        else if(o.ty==='story'){const st_=fs('stone'),im=st_||SH.rock,w=st_?26:26,h=w*HI(im)/WI(im);if(o.st==='glow'||o.k===cur){g.save();g.globalCompositeOperation='lighter';const r=(20+Math.sin(o.t*3)*3)*s,gr=g.createRadialGradient(X(o.x),Y(o.y-8),0,X(o.x),Y(o.y-8),r);gr.addColorStop(0,'rgba(255,225,140,.55)');gr.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=gr;g.fillRect(X(o.x)-r,Y(o.y-8)-r,r*2,r*2);g.restore()}
          g.imageSmoothingEnabled=true;g.drawImage(im,X(o.x-w/2),Y(o.y-h),w*s,h*s);g.font=`${10*s/2}px sans-serif`;g.textAlign='center';if(!st_)g.fillText('📜',X(o.x),Y(o.y-h-2+Math.sin(o.t*2)*1.5))}
        g.imageSmoothingEnabled=true}});
    if(THEME==='cave'){const hx=X(me.x),hy=Y(me.y-10),gr=g.createRadialGradient(hx,hy,40*DPR,hx,hy,Math.max(c.width,c.height)*.7);gr.addColorStop(0,'rgba(15,10,30,0)');gr.addColorStop(1,'rgba(15,10,30,.62)');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height)}
    /* 그늘 숲 안개 (위쪽) */
    if(THEME!=='cave'){const y0=Y(0),y1=Y(FH*.34),gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'rgba(80,66,120,.45)');gr.addColorStop(1,'rgba(80,66,120,0)');g.fillStyle=gr;g.fillRect(0,y0,c.width,y1-y0)}
    /* 효과 */
    fx.forEach(f=>{const al=1-f.t/f.life;if(f.dot){g.globalAlpha=al;g.fillStyle=f.col;g.fillRect(X(f.x)-1.5*DPR,Y(f.y)-1.5*DPR,3*DPR,3*DPR);g.globalAlpha=1;return}
      g.globalAlpha=Math.min(1,al*1.6);g.font=`900 ${(f.big?17:13)*s/2}px sans-serif`;g.textAlign='center';g.lineWidth=3*DPR;g.strokeStyle=O;const yy=Y(f.y-f.t*18);g.strokeText(f.txt,X(f.x),yy);g.fillStyle=f.col;g.fillText(f.txt,X(f.x),yy);g.globalAlpha=1});
    /* 노란 화살표: 다음 만날 곳 (다 끝나면 마을 쪽) */
    if(mode==='walk'){const en=ents[cur];let tx,ty;if(en){tx=X(en.x);ty=Y(en.y-34+Math.sin(now/250)*3)}else{tx=X(RP[6][0]);ty=Y(RP[6][1]-24+Math.sin(now/250)*3)}
      const off=tx<0||ty<0||tx>c.width||ty>c.height;tx=Math.max(24*DPR,Math.min(c.width-24*DPR,tx));ty=Math.max(60*DPR,Math.min(c.height-24*DPR,ty));
      g.fillStyle='#FFD84A';g.strokeStyle=O;g.lineWidth=2*DPR;g.beginPath();const kk=9*DPR;if(off&&ty>=c.height-25*DPR){g.moveTo(tx-kk,ty-kk*.6);g.lineTo(tx+kk,ty-kk*.6);g.lineTo(tx,ty+kk)}else{g.moveTo(tx-kk,ty-kk);g.lineTo(tx+kk,ty-kk);g.lineTo(tx,ty+kk*.6)}g.closePath();g.fill();g.stroke()}
    /* 이름표 */
    g.font=`700 ${11*DPR}px sans-serif`;g.textAlign='center';const nm=S.char.name,tw=g.measureText(nm).width+10*DPR;g.fillStyle='rgba(240,122,140,.95)';g.fillRect(X(me.x)-tw/2,Y(me.y-38),tw,15*DPR);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(nm,X(me.x),Y(me.y-38)+8*DPR);g.textBaseline='alphabetic';
    g.setTransform(1,0,0,1,0,0);
    if(atk)atk.classList.toggle('dim',mode!=='fight');
    if(mg){const R2=76,sc=.55;mg.save();mg.clearRect(0,0,152,152);mg.beginPath();mg.arc(R2,R2,R2-3,0,7);mg.clip();mg.imageSmoothingEnabled=false;mg.drawImage(GROUND,me.x-R2/sc,me.y-R2/sc,152/sc,152/sc,0,0,152,152);
      mg.fillStyle='rgba(20,40,20,.35)';PROPS.forEach(p=>{if(!p.tree)return;const x=(p.x-me.x)*sc+R2,y=(p.y-me.y)*sc+R2;if(x>-6&&y>-6&&x<158&&y<158)mg.fillRect(x-3,y-6,6,7)});
      ents.forEach((o,k)=>{if(o.st==='done'||o.st==='gone')return;const x=(o.x-me.x)*sc+R2,y=(o.y-me.y)*sc+R2;mg.fillStyle=o.ty==='mob'?'#E2453C':o.ty==='chest'?'#F7A531':'#FFE27A';mg.beginPath();mg.arc(Math.max(8,Math.min(144,x)),Math.max(8,Math.min(144,y)),6,0,7);mg.fill()});
      mg.fillStyle='#fff';mg.strokeStyle='#1B6EF3';mg.lineWidth=3;mg.beginPath();mg.arc(R2,R2,6,0,7);mg.fill();mg.stroke();mg.restore();
      mg.strokeStyle='#2B3A2B';mg.lineWidth=5;mg.beginPath();mg.arc(R2,R2,R2-3,0,7);mg.stroke()}}
  box.querySelector('#vfhit').onclick=hit;const atk=box.querySelector('#vfatk');if(atk)atk.onclick=()=>{if(mode==='fight')hit();else{V.snd('click');say('몬스터 앞에 가야 공격할 수 있어!',1800)}};
  const mini=box.querySelector('#vfmini'),mg=mini&&mini.getContext('2d');
  requestAnimationFrame(step);
  V._field={me,ents,routeTo,hit,get mode(){return mode},end}})};

const css=`.vfield{position:fixed;inset:0;z-index:60;background:#2B1D16;display:flex;justify-content:center;animation:vfin .35s}
.vfield.out{opacity:0;transition:opacity .35s}@keyframes vfin{from{opacity:0}}
.vfin{position:relative;width:100%;max-width:520px;height:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.vfin canvas{display:block}
.vfhud{position:absolute;left:10px;right:10px;top:10px;display:flex;justify-content:space-between;align-items:center;background:rgba(43,29,22,.86);color:#fff;border-radius:14px;padding:8px 12px;font-size:14px}
.vfhud span{display:flex;gap:6px}#vfhrt{font-style:normal;font-size:12px;letter-spacing:-2px;margin:0 6px;white-space:nowrap}.vfhud i{font-style:normal;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.14);font-size:15px}
.vfhud i.ok{background:#4CAF50;box-shadow:0 0 0 2px #C8F5C0 inset}
.vfield .vtalk{top:62px}
.vfbat{position:absolute;left:12px;right:12px;bottom:18px;display:grid;grid-template-columns:1fr 120px;grid-template-rows:auto auto;gap:6px 10px;align-items:center;background:rgba(255,250,240,.96);border:3px solid #3A2418;border-radius:16px;padding:10px 12px;box-shadow:0 4px 0 #3A2418;animation:vpop .2s}
.vfnm{display:flex;justify-content:space-between;font-size:14px}.vfnm span{font-size:12px;color:#7A5A44}
.vfhp{grid-column:1;height:12px;border-radius:6px;background:#E9DCCB;overflow:hidden;border:2px solid #3A2418}.vfhp i{display:block;height:100%;background:linear-gradient(#FF7A6E,#E2453C);transition:width .15s}
.vfbat button{grid-column:2;grid-row:1/3;height:64px;border:3px solid #3A2418;border-radius:14px;background:linear-gradient(#FFE27A,#F7A531);box-shadow:0 4px 0 #3A2418;font:inherit;font-size:19px;font-weight:900;color:#2B1D16;cursor:pointer;touch-action:manipulation}
.vfbat button:active{transform:translateY(3px);box-shadow:0 1px 0 #3A2418}
.vfact{position:absolute;right:14px;bottom:24px;white-space:nowrap;padding:14px 26px;border:3px solid #3A2418;border-radius:18px;background:linear-gradient(#FFE27A,#F7A531);box-shadow:0 4px 0 #3A2418;font:inherit;font-size:18px;font-weight:900;color:#2B1D16;cursor:pointer;animation:vpop .25s}
.vfield .vjoy{bottom:18px}
.vfield.px .vfin canvas:first-child{image-rendering:pixelated}
.vfatk{position:absolute;right:16px;bottom:22px;width:104px;height:104px;border-radius:50%;border:0;background:radial-gradient(circle at 40% 35%,#FF8A80,#EF4B45);color:#fff;font:inherit;font-size:22px;font-weight:900;box-shadow:0 5px 0 rgba(120,20,20,.5);cursor:pointer;touch-action:manipulation}.vfatk:active{transform:translateY(3px)}.vfatk.dim{opacity:.55}
.vfmini{position:absolute;right:10px;top:64px;width:76px;height:76px;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.35)}
.vfield.px .vfbat{left:50%;right:auto;top:64px;bottom:auto;transform:translateX(-50%);width:min(60%,260px);display:block;padding:6px 10px;border-width:2px;box-shadow:0 2px 0 #3A2418}.vfield.px .vfbat button{display:none}.vfield.px .vfnm{font-size:12.5px}
.vfield.px .vfact{right:auto;left:50%;transform:translateX(-50%);bottom:140px}
.vfield.px .vtalk{top:auto;bottom:140px}
.vfield~.modal{z-index:70}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
