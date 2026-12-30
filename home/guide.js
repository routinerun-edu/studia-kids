/* 학생 안내: 짧은 장면 재생, 지금 열려 있나요, 펫 성장 계산, 직업 찾기. 아무것도 저장하지 않아요. */
(function(){
  var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
  var slow=matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* 폰: 지금 보는 쪽이 메뉴에서 바로 보이게 */
  var cur=$('.gn [aria-current]');if(cur&&cur.parentNode.scrollWidth>cur.parentNode.clientWidth)cur.parentNode.scrollLeft=cur.offsetLeft-cur.parentNode.clientWidth/2+cur.offsetWidth/2;

  /* 짧은 장면: 보일 때만 움직이고, 누르면 멈춰요 */
  var cl=$$('.clip');
  cl.forEach(function(v){v.closest('button').onclick=function(){if(v.paused){v.dataset.stop='';v.play()}else{v.dataset.stop='1';v.pause()}}});
  if(cl.length&&!slow&&window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){if(!v.dataset.stop){var p=v.play();p&&p.catch(function(){})}}else v.pause()})},{threshold:.35});cl.forEach(function(v){io.observe(v)})}

  /* 지금 열려 있나요 (한국 시간) */
  var N=$('#now');
  if(N)(function(){
    var W='일월화수목금토';
    function kst(){var d=new Date(Date.now()+9*36e5);return {y:d.getUTCFullYear(),m:d.getUTCMonth(),d:d.getUTCDate(),w:d.getUTCDay(),h:d.getUTCHours(),i:d.getUTCMinutes(),last:new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()}}
    function left(min){var h=Math.floor(min/60),m=min%60;return (h?h+'시간 ':'')+(m||!h?m+'분 ':'')}
    function draw(){var t=kst(),M=t.h*60+t.i,wd=(t.w+6)%7/* 월0 */;
      $('#clock').textContent='지금은 '+(t.m+1)+'월 '+t.d+'일 '+W[t.w]+'요일 '+(t.h<12?'오전 ':'오후 ')+(t.h%12||12)+'시 '+t.i+'분이에요.';
      var R={
        check:[1,'열려 있어요',left(1440-M)+'남았어요'],
        gold:M>=1140&&M<1260?[1,'지금이에요',left(1260-M)+'남았어요']:M<1140?[0,'저녁 7시에',left(1140-M)+'뒤']:[0,'내일 또',''],
        field:[2,'공부하면 열려요','체크 1개와 마무리 상자'],
        week:wd>=4?[1,'정식 도전',wd===6?'오늘까지':'일요일까지']:[2,'연습만 돼요','정식은 '+(4-wd)+'일 뒤 금요일'],
        month:t.d<=24?[1,'열려 있어요','24일까지']:[0,'다음 달 1일에',(t.last-t.d+1)+'일 뒤'],
        raid:t.d>=25?[1,'열려 있어요','말일까지 '+(t.last-t.d+1)+'일']:[0,'25일에',(25-t.d)+'일 뒤'],
        pet:t.h>=22||t.h<7?[0,'자고 있어요','아침 7시에 깨요']:[1,'깨어 있어요','밤 10시까지'],
        moon:t.h<23?[1,'게이지 쌓여요',left(1380-M)+'남았어요']:[0,'내일부터','꽃과 기록은 남아요']};
      $$('[data-k]',N).forEach(function(li){var r=R[li.dataset.k];var s=$('.st',li);s.textContent=r[1];s.className='st '+(['','on','half'][r[0]]);$('.cd',li).textContent=r[2]})}
    draw();setInterval(draw,20000)})();

  /* 펫 성장 계산 */
  var G=$('#growc');
  if(G)(function(){
    var A=JSON.parse(G.dataset.pets),art=G.dataset.art,k=A[0],r=$('input',G),B=$('.pk',G);
    B.innerHTML=A.map(function(p,i){return '<button type="button" aria-pressed="'+(!i)+'">'+p.egg+'</button>'}).join('');
    $$('button',B).forEach(function(b,i){b.onclick=function(){k=A[i];$$('button',B).forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()}});
    function draw(){var d=+r.value,s=0;k.d.forEach(function(x,i){if(d>=x)s=i+1});
      var nm=s===0?k.egg:s<4?k.n[s-1]:s===4?'전설의 '+k.n[2]:(s===5?'각성 ':'신화 ')+k.n[2],nx=k.d[s];
      var p=$('.pet',G);p.style.backgroundImage='url('+art+k.id+'.png)';p.style.backgroundPositionX=[0,1,2,3,3,4,5][s]*20+'%';
      $('.gday',G).textContent='공부한 날 '+d+'일';$('.gnm',G).textContent=nm;
      $('.gnx',G).textContent=nx?'다음 단계까지 공부한 날이 '+(nx-d)+'일 더 필요해요.'+(s===4?' 각성은 펫 레벨 10도 필요해요.':s===5?' 신화는 펫 레벨 20도 필요해요.':''):'가장 높은 단계예요! 펫 레벨도 20이 되어야 해요.'}
    r.oninput=draw;draw()})();

  /* 직업 찾기 */
  var Q=$('#jobq');
  if(Q)(function(){
    var D=JSON.parse($('script',Q).textContent),p=$('div',Q),n,sc;
    function start(){n=0;sc={};ask()}
    function ask(){var q=D.q[n];p.innerHTML='<h3>'+q[0]+'</h3><p class="note">'+(n+1)+' / '+D.q.length+'</p><div class="pk col">'+q[1].map(function(a){return '<button type="button">'+a[0]+'</button>'}).join('')+'</div>';
      $$('button',p).forEach(function(b,i){b.onclick=function(){var j=q[1][i][1];sc[j]=(sc[j]||0)+1+n*.1;++n<D.q.length?ask():done()}})}
    function done(){var j=Object.keys(sc).sort(function(a,b){return sc[b]-sc[a]})[0],r=D.r[j];
      p.innerHTML='<div class="quizr">'+(D.k?'<img src="'+r[3]+'" alt="">':'<i class="hr" style="background-image:url('+Q.dataset.art+r[3]+'.png)"></i>')+'<div><h3>'+r[0]+(D.k?D.k:' 어때?')+'</h3><p>'+r[1]+'</p><p>'+(D.k?r[2]:'<b>먼저 써 볼 조합</b> '+r[2])+'</p></div></div><div class="pk"><button type="button">다시 해 보기</button></div>';
      $('.pk button',p).onclick=start}
    start()})();

  /* 도서관 지도: 이름을 누르면 사진과 하는 일 */
  var L=$('#lmap');
  if(L)(function(){var D=JSON.parse($('#lmapd').textContent),c=$('#lmapc'),b=$$('button',L),im=$('img',c),base=im.getAttribute('src').replace('room.webp','');
    b.forEach(function(x){x.onclick=function(){var d=D[+x.dataset.m];b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});im.src=base+d.i+'.webp';$('h3',c).textContent=d.n;$('p',c).textContent=d.d;$('a',c).setAttribute('href',d.u)}})})();

  /* 꽃 계산: 25분 횟수와 건물 미션으로 며칠 걸리나 */
  var F=$('#flowc');
  if(F)(function(){var r=$('input[type=range]',F),k=$('.ck input',F),o=$('.out',F),b=$$('.pk button',F),t=b.filter(function(x){return x.getAttribute('aria-pressed')==='true'})[0];
    function draw(){var n=+r.value,d=n+(k.checked?5:0),nm=t.textContent.replace(/ \d+$/,''),f=+t.dataset.f;
      o.textContent=d?'하루에 '+d+'송이, '+nm+' '+f+'송이는 '+(Math.ceil(f/d)===1?'하루면':Math.ceil(f/d)+'일이면')+' 모여요.':'25분을 한 번만 해도 꽃이 피기 시작해요.'}
    r.oninput=k.onchange=draw;b.forEach(function(x){x.onclick=function(){t=x;b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()}});draw()})();

  /* 문명: 하루 몇 과목이면 며칠 만에 다음 시대 */
  var E=$('#erac');
  if(E)(function(){var r=$('input',E),o=$('.out',E),A=E.dataset.at.split('|').map(function(x){x=x.split(',');return [x[0],+x[1]]});
    function draw(){var n=+r.value*30,mx=Math.ceil(A[4][1]/30);o.textContent='하루 '+r.value+'과목이면 '+n+'P씩 자라요.';
      $('.days',E).innerHTML=A.map(function(a){var d=Math.ceil(a[1]/n);return '<li><b>'+a[0]+'</b><i style="width:'+Math.max(4,d/mx*100)+'%"></i><span>'+d+'일째</span></li>'}).join('')}
    r.oninput=draw;draw()})();

  /* 문명: 시대로 건물 골라 보기 */
  var K=$('#erapick');
  if(K)$$('button',K).forEach(function(b,i,all){b.onclick=function(){var e=b.dataset.e;all.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    $$('.zone').forEach(function(z){var n=0;$$('li[data-e]',z).forEach(function(l){var on=e==='-1'||l.dataset.e===e;l.hidden=!on;n+=on});z.hidden=!n})}});

  /* 문명: 연구 길 그림 */
  var X=$('#techt');
  if(X)(function(){var D=JSON.parse($('#techd').textContent),c=$('.card',X),b=$$('[data-t]',X);
    function chain(id,out){D[id].p.forEach(function(p){chain(p,out)});if(out.indexOf(id)<0)out.push(id);return out}
    function show(id){var t=D[id],w=chain(id,[]),sum=w.reduce(function(a,x){return a+D[x].c},0);
      b.forEach(function(x){x.classList.toggle('way',w.indexOf(x.dataset.t)>=0);x.setAttribute('aria-pressed',x.dataset.t===id)});
      c.innerHTML='<h3>'+t.n+'</h3><p>'+t.d+'</p><p><b>'+t.e+', '+t.c+'P</b>'+(t.o.length?'<br>열리는 건물: '+t.o.join(', '):'')+'</p>'+(w.length>1?'<ol class="seq">'+w.map(function(x){return '<li>'+D[x].n+'</li>'}).join('')+'</ol><p>처음부터 모두 합쳐 <b>'+sum.toLocaleString()+'P</b></p>':'<p>먼저 할 연구 없이 바로 할 수 있어요.</p>')}
    b.forEach(function(x){x.onclick=function(){show(x.dataset.t)}});show('writing')})();

  /* 문명: 오늘의 미니게임 (한국 시간) */
  var Y=$('#todaymg');
  if(Y){var w=new Date(Date.now()+9*36e5).getUTCDay();Y.innerHTML='오늘은 '+'일월화수목금토'[w]+'요일, <b>'+Y.dataset.m.split('|')[w]+'</b> 날이에요.';var li=$('.week7 [data-w="'+w+'"]');if(li)li.classList.add('on')}
})();
