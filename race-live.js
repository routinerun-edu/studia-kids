/* ===== 🏁 달리기 광장 추월 레이스 + ⚡ 체크 대시 컷신 (2026-12-14, 햇살 마을 학생 먼저) =====
 * SK.liveRace(list,opt) → HTML, SK.liveGo(root,sig) → 달리기 연출
 *   list: [{n,c(캐릭터),v(지금 점수),y(어제까지 점수, 없으면 출발선부터),me}] (점수 높은 순)
 *   줄(레인)은 어제 순위로 고정하고, 앞뒤만 바뀌어요. 카메라는 내 캐릭터를 따라가요.
 *   이름표는 1~3등과 나만, 다른 친구는 누르면 보여요 (예전 레이스 지도와 같은 규칙).
 * SK.dashCut(o) → 공부 체크로 순위가 올랐을 때 3초 컷신 (o.from, o.to, o.me, o.passed, o.v, o.hint)
 */
(function(){
const SK=window.SK=window.SK||{};
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const MED=['🥇','🥈','🥉'];
const reduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const ease=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);

SK.liveRace=function(list,opt){opt=opt||{};SK.liveCSS();
  const hasY=list.some(x=>x.y!=null&&x.y>0);
  const lanes=list.slice().sort((a,b)=>hasY?((b.y||0)-(a.y||0))||(b.v-a.v):(b.v-a.v));
  const top3=new Set(list.filter(x=>x.v>0).slice(0,3));
  const H=34+lanes.length*44+18;
  return `<div class="lr" style="height:${H}px" data-hasy="${hasY?1:0}">
   <div class="lrw">${lanes.map((x,i)=>{const r=list.indexOf(x);const lab=x.me||top3.has(x);
     return `<div class="lrr${x.me?' me':''}${lab?' lab':''}" data-v="${x.v}" data-y="${hasY?(x.y||0):0}" style="top:${40+i*44}px"><span class="lrfx">🔥</span><span class="lrb">${SK.heroTag(x.c,2)}</span><span class="lrt">${top3.has(x)?MED[r]+' ':''}${x.me?'나':E(x.n)}</span></div>`}).join('')}
    ${lanes.map((x,i)=>`<i class="lrl" style="top:${62+i*44}px"></i>`).join('')}<div class="lrfin"><b>🏰</b></div></div>
   <span class="lrlive">${opt.live?'<i></i>LIVE':'📜 최종'} · ${E(opt.label||'')}</span>
   <div class="lrban" hidden></div></div>`};

SK.liveGo=function(root,sig){const box=root&&root.querySelector('.lr');if(!box)return;
  const W=box.clientWidth||340,world=box.querySelector('.lrw'),rr=[...box.querySelectorAll('.lrr')],hasY=box.dataset.hasy==='1';
  const vs=rr.map(el=>+el.dataset.v),mx=Math.max(20,...vs),sc=Math.max(3,W*1.6/mx),xOf=v=>44+v*sc,WW=Math.max(W,xOf(mx)+90);
  world.style.width=WW+'px';const fin=box.querySelector('.lrfin');fin.style.left=(xOf(mx)+46)+'px';
  rr.forEach(el=>el.onclick=()=>el.classList.toggle('show'));
  const me=rr.find(el=>el.classList.contains('me'));
  const place=(el,v)=>{el.style.left=xOf(v)+'px'};
  const cam=v=>{const c=Math.max(0,Math.min(WW-W,xOf(v)-W*.42));world.style.transform=`translateX(${-c}px)`};
  const rankAt=cur=>{const mv=cur[rr.indexOf(me)];return 1+cur.filter((v,i)=>rr[i]!==me&&v>mv).length};
  const ban=(html)=>{const b=box.querySelector('.lrban');b.innerHTML=html;b.hidden=false};
  const end=(n0,n1)=>{rr.forEach((el,i)=>{place(el,vs[i]);el.classList.remove('dash');el.classList.add('idle')});if(me)cam(+me.dataset.v);
    if(!me)return;const gain=+me.dataset.v-(+me.dataset.y);const k=rankAt(vs);
    ban(n1>0?`🔥 <b>${n1}명 추월!</b> 지금 ${k}등`:hasY&&gain>0?`🏃 오늘 <b>+${gain}점</b> · 지금 ${k}등`:`🏁 지금 <b>${k}등</b>`)};
  const now=Date.now(),same=SK._lrSig===sig&&now-(SK._lrAt||0)<90000;SK._lrSig=sig;SK._lrAt=now;
  if(same||reduce()||!window.requestAnimationFrame){end(0,0);return}
  /* 1막: 모두 출발선 → 어제 자리까지 달려요. 2막: 오늘 점수만큼 더 달리며 추월(🔥). 카메라는 앞 무리 → 내 자리 */
  rr.forEach(el=>place(el,0));cam(0);
  const t0=performance.now()+300,DA=1500,DB=hasY?1900:0;let r0=null,pass=0;
  (function f(ts){if(!box.isConnected)return;const ka=(ts-t0)/DA,kb=DB?(ts-t0-DA)/DB:1;
    const cur=rr.map((el,i)=>{const y=+el.dataset.y,v=vs[i],a=hasY?y:v;const c=ka<1?a*ease(ka):a+(v-a)*ease(kb);place(el,c);el.classList.toggle('dash',ka>=1&&kb>0&&kb<1&&v-a>0);return c});
    if(me){const lead=Math.max(...cur),mc=cur[rr.indexOf(me)],w=ka<1?0:ease(kb*1.4);cam(lead+(mc-lead)*w);
      if(ka>=1){const r=rankAt(cur);if(r0!=null&&hasY&&r<r0){pass+=r0-r;pop(box,me,pass>1?'또 추월!':'추월!')}r0=r;}}
    if(ka<1||kb<1)requestAnimationFrame(f);else end(0,pass)})(performance.now())};
function pop(box,me,txt){const p=document.createElement('div');p.className='lrpop';p.textContent=txt;p.style.left=me.style.left;p.style.top=(parseFloat(me.style.top)-34)+'px';
  box.querySelector('.lrw').appendChild(p);setTimeout(()=>p.remove(),1100);box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake');
  try{if(window.SKSound)SKSound.play('crit')}catch(e){}}

/* ⚡ 체크 대시 컷신: 순위가 오른 순간에만 (3초, 눌러서 닫기) */
SK.dashCut=function(o,host){SK.liveCSS();host=host||document.body;const el=document.createElement('div');el.className='dcut'+(reduce()?' still':'');
  const p=(o.passed||[])[0];
  el.innerHTML=`<div class="dstage"><div class="dtrees">${'<i>🌳</i>'.repeat(10)}</div><div class="droad"><i></i></div>
     ${p?`<div class="dfr">${SK.heroTag(p.c,4)}<b>앞 친구</b></div>`:''}
     <div class="dme"><span class="dgh">${SK.heroTag(o.me,4)}</span><span class="dgh g2">${SK.heroTag(o.me,4)}</span><span class="dfire">🔥</span>${SK.heroTag(o.me,4)}<b>나</b></div>
     <div class="dbars"></div><div class="dslow">SLOW</div><div class="dboom">${(o.passed||[]).length>1?(o.passed.length+'명 추월!!'):'추월!!'}</div></div>
   <div class="dres"><b>${o.from}등 → ${o.to}등 ⬆</b><span>이번 주 <em class="dnum">${o.v0}</em>점</span><small>${E(o.hint||'')}</small><i>눌러서 닫기</i></div>`;
  host.appendChild(el);if(SK.hydrate)SK.hydrate(el);
  const num=el.querySelector('.dnum');setTimeout(()=>{const a=+o.v0,b=+o.v,t0=performance.now();(function f(ts){const k=Math.min(1,(ts-t0)/600);num.textContent=Math.round(a+(b-a)*k);if(k<1&&el.isConnected)requestAnimationFrame(f)})(performance.now())},2500);
  setTimeout(()=>{try{if(window.SKSound)SKSound.play('crit')}catch(e){}},1500);
  const close=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};el.onclick=close;setTimeout(()=>{if(el.isConnected)close()},6500);return el};

SK.liveCSS=function(){if(document.getElementById('lrcss'))return;document.head.insertAdjacentHTML('beforeend',`<style id="lrcss">
.lr{position:relative;overflow:hidden;border-radius:16px;box-shadow:0 0 0 3px #2B1D16;background:linear-gradient(#8BD15A 0 30px,#D9A066 30px calc(100% - 12px),#8BD15A calc(100% - 12px));isolation:isolate}
.lrw{position:absolute;left:0;top:0;bottom:0;will-change:transform;background:repeating-linear-gradient(90deg,transparent 0 118px,rgba(255,255,255,.08) 118px 120px)}
.lrl{position:absolute;left:0;right:0;border-top:2px dashed rgba(255,255,255,.65);pointer-events:none}
.lrfin{position:absolute;top:30px;bottom:12px;width:12px;background:repeating-linear-gradient(#fff 0 10px,#222 10px 20px);box-shadow:0 0 0 1px #222}.lrfin b{position:absolute;top:-30px;left:-10px;font-size:22px}
.lrr{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;z-index:2}
.lrr.me{z-index:5}.lrr.me .lrb{filter:drop-shadow(0 0 0 #FF8A00) drop-shadow(0 0 4px #FF8A00)}
.lrr .lrb{display:block;animation:lrRun .3s steps(2) infinite}.lrr.idle .lrb{animation:lrIdle 1.4s ease-in-out infinite}
.lrr .lrt{font-size:11px;line-height:1.25;background:#FFFBF2;box-shadow:0 0 0 2px #2B1D16;border-radius:6px;padding:0 5px;margin-top:1px;white-space:nowrap;font-weight:700}
.lrr.me .lrt{background:#FF8A00;color:#2A1606}.lrr:not(.lab):not(.show) .lrt{display:none}
.lrr .lrfx{position:absolute;left:-20px;top:30%;font-size:16px;opacity:0}.lrr.dash .lrfx{opacity:1;animation:lrFire .2s steps(2) infinite}
.lrr.dash.me::before{content:"";position:absolute;right:100%;top:18%;width:56px;height:60%;background:repeating-linear-gradient(transparent 0 4px,rgba(255,255,255,.95) 4px 6px);mask:linear-gradient(90deg,transparent,#000);-webkit-mask:linear-gradient(90deg,transparent,#000)}
.lrlive{position:absolute;left:8px;top:5px;z-index:9;font-size:12px;font-weight:800;color:#fff;background:#E2453C;border-radius:10px;padding:1px 8px;box-shadow:0 0 0 2px #2B1D16}
.lrlive i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#fff;margin-right:4px;vertical-align:1px;animation:lrBlink 1s steps(2) infinite}
.lrban{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:9;background:#2B1D16;color:#FFE3A6;border-radius:14px;padding:7px 14px;font-size:14px;white-space:nowrap;animation:lrIn .45s cubic-bezier(.2,1.6,.4,1)}.lrban b{color:#FFC64A}
.lrpop{position:absolute;transform:translate(-50%,-50%) rotate(-6deg);z-index:8;font-weight:900;font-size:22px;color:#E2453C;-webkit-text-stroke:5px #fff;paint-order:stroke fill;padding:10px 14px;background:radial-gradient(#FFD84A 55%,transparent 56%);animation:lrPop 1.1s ease-out forwards;pointer-events:none}
.lr.shake{animation:lrShake .3s}
@keyframes lrRun{50%{transform:translateY(-3px)}}@keyframes lrIdle{50%{transform:translateY(-2px)}}@keyframes lrFire{50%{transform:scale(1.25)}}@keyframes lrBlink{50%{opacity:.2}}
@keyframes lrIn{from{transform:translateX(-50%) scale(.3);opacity:0}}@keyframes lrPop{0%{transform:translate(-50%,-50%) scale(.2) rotate(-6deg)}25%{transform:translate(-50%,-50%) scale(1.15) rotate(-6deg)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%) scale(1) rotate(-6deg)}}
@keyframes lrShake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.dcut{position:fixed;inset:0;z-index:9999;background:#FFE3A6;display:flex;flex-direction:column;cursor:pointer;animation:dIn .25s;overflow:hidden;font-family:inherit}
.dcut.out{opacity:0;transition:opacity .3s}
.dstage{position:relative;flex:1;background:linear-gradient(#FFB86B,#FFE3A6 55%);overflow:hidden}
.dtrees{position:absolute;left:0;top:34%;display:flex;gap:40px;font-size:46px;animation:dScroll 1.2s linear infinite;width:200%}.dtrees i{font-style:normal}
.droad{position:absolute;left:0;right:0;top:46%;height:30%;background:#D9A066;box-shadow:0 10px 0 #C88E55}.droad i{position:absolute;left:0;top:48%;width:200%;height:6px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.8) 0 30px,transparent 30px 70px);animation:dScroll .5s linear infinite}
.dfr,.dme{position:absolute;display:flex;flex-direction:column;align-items:center}.dfr b,.dme b{font-size:13px;background:#2B1D16;color:#FFE3A6;border-radius:6px;padding:0 6px}.dme b{background:#FF8A00;color:#2A1606}
.dfr{top:47%;left:62%;animation:dFr 3s linear forwards}
.dme{top:56%;left:4%;animation:dMe 3s cubic-bezier(.3,.1,.3,1) forwards}.dme>[data-hero]{filter:drop-shadow(0 0 5px #FF8A00)}
.dme .dgh{position:absolute;left:-26px;top:0;opacity:.3}.dme .dgh.g2{left:-52px;opacity:.15}.dme .dfire{position:absolute;left:-30px;top:40%;font-size:28px;animation:lrFire .2s steps(2) infinite}
.dbars{position:absolute;inset:0;pointer-events:none;border-top:0 solid #000;border-bottom:0 solid #000;animation:dBars 3s forwards}
.dslow{position:absolute;right:14px;top:14px;color:#FFC64A;font-weight:900;opacity:0;animation:dSlow 3s forwards}
.dboom{position:absolute;left:50%;top:22%;white-space:nowrap;transform:translate(-50%,-50%) rotate(-6deg) scale(0);font-weight:900;font-size:34px;color:#E2453C;-webkit-text-stroke:7px #fff;paint-order:stroke fill;padding:24px 30px;background:radial-gradient(#FFD84A 55%,transparent 56%);animation:dBoom 3s forwards}
.dres{background:#2B1D16;color:#FFE3A6;padding:18px 16px 26px;display:flex;flex-direction:column;align-items:center;gap:4px;transform:translateY(100%);animation:dRes .45s 2.4s cubic-bezier(.2,1.4,.4,1) forwards}
.dres b{font-size:30px;color:#FFC64A}.dres span{font-size:18px}.dres em{font-style:normal;color:#fff}.dres small{font-size:14px}.dres i{font-size:11px;opacity:.6;font-style:normal;margin-top:4px}
.dcut.still *{animation-duration:.01s!important;animation-delay:0s!important}
@keyframes dIn{from{opacity:0}}@keyframes dScroll{to{transform:translateX(-50%)}}
@keyframes dFr{to{left:44%}}
@keyframes dMe{0%{left:4%}40%{left:52%}70%{left:58%}100%{left:74%}}
@keyframes dBars{0%,40%{border-width:0}45%,68%{border-top-width:48px;border-bottom-width:48px;background:rgba(255,255,255,.18)}75%,100%{border-width:0;background:none}}
@keyframes dSlow{0%,42%{opacity:0}45%,68%{opacity:1}72%,100%{opacity:0}}
@keyframes dBoom{0%,48%{transform:translate(-50%,-50%) rotate(-6deg) scale(0)}56%{transform:translate(-50%,-50%) rotate(-6deg) scale(1.2)}62%,90%{transform:translate(-50%,-50%) rotate(-6deg) scale(1)}100%{transform:translate(-50%,-50%) rotate(-6deg) scale(1);opacity:.0}}
@keyframes dRes{to{transform:none}}
@media (prefers-reduced-motion:reduce){.lrr .lrb,.lrlive i{animation:none}}
</style>`)};
})();
