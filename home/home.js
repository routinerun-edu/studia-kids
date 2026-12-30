/* 스터디아 통합 홈페이지: 공통 머리·신청 칸·바닥, 바로 입장 창, 세 가지 미리보기.
   미리보기는 이 화면 안에서만 움직이고 서버나 기기에 아무것도 저장하지 않아요. */
(function(){
  var H=document.currentScript.src.replace(/home\.js.*$/,''), R=window.STUDIA_ROOT||H.replace(/home\/$/,''), IX=window.STUDIA_IX||'';
  var L={game:R,lib:R+'library/',sup:R+'support/',kids:R+'support/apply.html?k=kids',trial:R+'support/apply.html?k=lib',priv:R+'support/privacy.html',tour:H+'civilization/play/'+IX};
  var page=document.body.dataset.page, $=function(s,e){return (e||document).querySelector(s)}, $$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
  var to=function(p){return H+(p?p+'/':'')+IX||'./'}, slow=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var M=[['story','이야기'],['heroes','히어로즈'],['library','달빛도서관'],['civilization','문명의 시작'],['together','스터디아의 하루'],['parents','보호자']];

  document.body.insertAdjacentHTML('afterbegin','<header class="top"><div><a class="logo" href="'+to('')+'"><img src="'+H+'img/logo.png" alt="">스터디아</a>'+
    '<nav id="nav" aria-label="주 메뉴">'+M.map(function(m){return '<a href="'+to(m[0])+'"'+(m[0]===page?' aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'<a href="'+L.sup+'">고객지원</a></nav>'+
    '<button class="btn" id="enter" type="button">바로 입장</button>'+
    '<button class="burger" id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div></header>');
  document.body.insertAdjacentHTML('beforeend','<section class="band join" id="join"><div class="in"><h2>처음 오셨나요?</h2><p class="lead">아이디는 보호자가 신청해요. 선생님이 확인한 뒤, 적어 주신 휴대폰 번호로 보내 드려요.</p>'+
    '<div class="two"><div><h3>보호자 아이디 신청</h3><p>아이디 하나로 히어로즈와 달빛도서관을 함께 쓰고 기록을 이어 가요.</p><a class="btn" href="'+L.kids+'">아이디 신청하기</a></div>'+
    '<div><h3>도서관만 먼저 체험</h3><p>체험 기록은 도서관에서 나가면 처음으로 돌아가요.</p><a class="btn line" href="'+L.trial+'">도서관 체험 신청하기</a></div></div></div></section>'+
    '<footer><div class="in"><div class="links">'+M.map(function(m){return '<a href="'+to(m[0])+'">'+m[1]+(m[0]==='civilization'?' 미리보기':'')+'</a>'}).join('')+'<a href="'+L.sup+'">고객지원</a><a href="'+L.priv+'">개인정보 처리방침</a></div><span>루틴런에듀 · 스터디아</span></div></footer>'+
    '<dialog id="gate" aria-labelledby="gateT"><h2 id="gateT" style="font-size:27px">어디로 들어갈까요?</h2><a class="pick h" href="'+L.game+'"><span>스터디아 히어로즈<small>오늘 한 공부 체크하기</small></span></a><a class="pick l" href="'+L.lib+'"><span>달빛도서관<small>자리에 앉아 집중하기</small></span></a><a class="pick c" href="'+L.tour+'"><span>문명의 시작 튜토리얼<small>2분 체험하기 · 게임은 출시 준비 중</small></span></a><form method="dialog"><button>닫기</button></form></dialog>');
  var d=(document.body.dataset.dock||'').split('|');
  if(d[1])document.body.insertAdjacentHTML('beforeend','<div class="dock"><a class="btn" href="'+(d[1]==='kids'?L.kids:d[1])+'">'+d[0]+'</a></div>');
  var gate=$('#gate'),nav=$('#nav'),bg=$('#burger');
  $('#enter').onclick=function(){gate.showModal?gate.showModal():location.assign(L.game)};
  gate.onclick=function(e){if(e.target===gate)gate.close()};
  bg.onclick=function(){bg.setAttribute('aria-expanded',nav.classList.toggle('on'))};

  /* ---------- 이야기: 화면에 들어온 장면에 불이 켜져요 ---------- */
  var sc=$$('.lamp');
  if(sc.length&&!slow&&window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('off');io.unobserve(e.target)}})},{threshold:.45});sc.forEach(function(s){s.classList.add('off');io.observe(s)})}

  /* ---------- 히어로즈: 첫 공격 ---------- */
  var fp=$('#fight');
  if(fp)(function(){
    var hero=$('.hero'),boss=$('.boss'),bar=$('.hp i'),num=$('#hpn'),dmg=$('.dmg'),t=[];
    var wait=function(f,ms){t.push(setTimeout(f,slow?0:ms))};
    function show(h,focus){fp.innerHTML=h;if(focus){var b=$('button,a',fp);b&&b.focus({preventScroll:true})}
      $$('[data-go]',fp).forEach(function(b){b.onclick=function(){S[b.dataset.go](true)}})}
    function reset(){t.forEach(clearTimeout);t=[];hero.className='hero idle';boss.classList.remove('ouch');dmg.classList.remove('on');bar.style.width='100%';num.textContent='980'}
    var S={
      start:function(f){reset();show('<h3>오늘 할 공부를 골라요</h3><p>실제 문제집을 풀었다고 생각하고 눌러 보세요.</p><div class="row"><button class="btn" data-go="pick">예시 미션 · 수학 두 쪽</button></div>',f)},
      pick:function(f){show('<h3>수학 두 쪽, 다 풀었나요?</h3><p>정말 한 공부만 체크하는 게 스터디아의 약속이에요.</p><div class="row"><button class="btn" data-go="hit">했어요</button></div>',f)},
      hit:function(){show('<h3>공격!</h3><p>수학 체크 5점이 데미지 50이 됐어요.</p>');hero.className='hero hit';boss.classList.add('ouch');dmg.classList.add('on');bar.style.width=(930/980*100)+'%';num.textContent='930';
        wait(function(){hero.className='hero idle'},560);
        wait(function(){show('<h3>분수 골렘 체력이 930이 됐어요</h3><p>공부를 마치면 마무리 상자를 열 수 있어요.</p><div class="row"><button class="btn" data-go="box">상자 열기</button></div>',true)},1700)},
      box:function(f){show('<h3>내일은 어떤 친구가 나올까?</h3><div class="loot"><img class="px" src="'+(window.STUDIA_ART||R+'img/')+'mon/chest_open.png" alt="열린 상자"><i class="egg" role="img" aria-label="펫 알"></i><p>쿠키 6개를 받고, 품고 있던 알이 하루만큼 자랐어요.</p></div><div class="row"><a class="btn" href="'+to('parents')+'">보호자에게 보여주기</a><button class="btn line" data-go="start">다시 하기</button></div>',f)}
    };S.start();
    $('#try').onclick=function(){S.start(true)};
  })();

  /* ---------- 달빛도서관: 15초 집중 ---------- */
  var rp=$('#roomp');
  if(rp)(function(){
    var im=$$('.room .view>img'),seats=$$('.seat'),raf=0,job='';
    var pic=function(i){im.forEach(function(e,k){e.classList.toggle('on',k===i)})};
    function start(f){cancelAnimationFrame(raf);pic(0);seats.forEach(function(s){s.hidden=false});rp.innerHTML='<h3>빈자리를 눌러 앉아 보세요</h3><p>집중하는 친구들은 예시 캐릭터예요.</p>';if(f)seats[0].focus({preventScroll:true})}
    function sit(i){pic(i+1);seats.forEach(function(s){s.hidden=true});
      rp.innerHTML='<h3>오늘은 무엇을 할까요?</h3><div class="opts">'+['문제집','책 읽기','틀린 거 고치기','인강'].map(function(x){return '<button type="button">'+x+'</button>'}).join('')+'</div>';
      $$('button',rp).forEach(function(b){b.onclick=function(){job=b.textContent;focus()}});$('button',rp).focus({preventScroll:true})}
    function focus(){rp.innerHTML='<h3>'+job+' · 집중하는 중</h3><div class="clock" role="timer">25:00</div><div class="bar"><i></i></div><p>15초 시연이에요. 실제 집중은 25분이에요.</p>';
      var c=$('.clock',rp),b=$('.bar i',rp),t0=performance.now(),D=slow?0:15000;
      (function f(now){var k=D?Math.min(1,Math.max(0,(now-t0)/D)):1,s=Math.ceil(1500*(1-k));c.textContent=('0'+Math.floor(s/60)).slice(-2)+':'+('0'+s%60).slice(-2);b.style.width=k*100+'%';k<1?raf=requestAnimationFrame(f):done()})(t0)}
    function done(){rp.innerHTML='<div class="loot"><svg class="bloom" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 40V76" stroke="#2f8f5b" stroke-width="5" stroke-linecap="round"/><path d="M40 62q14-2 17-14q-15 0-17 14" fill="#2f8f5b"/><g>'+[0,72,144,216,288].map(function(a){return '<ellipse cx="40" cy="19" rx="10" ry="14" fill="#f79ac0" transform="rotate('+a+' 40 34)"/>'}).join('')+'<circle cx="40" cy="34" r="8" fill="#ffd45e"/></g></svg><div><h3>꽃 한 송이가 피었어요</h3><p>25분을 채울 때마다 한 송이씩 모여요.</p></div></div><div class="row"><a class="btn" href="'+L.kids+'">기록을 이어 갈 아이디 신청</a><a class="btn line" href="'+L.trial+'">도서관 체험 신청</a><button class="btn line" type="button">다시 하기</button></div>';
      $('button',rp).onclick=function(){start(true)};$('a',rp).focus({preventScroll:true})}
    seats.forEach(function(s,i){s.onclick=function(){sit(i)}});start();
  })();

  /* ---------- 문명: 같은 점수, 다른 두 마을 ---------- */
  var ip=$('#islep');
  if(ip)(function(){
    var v=$('.isle .view'),clear=function(){$$('.new,.tree',v).forEach(function(e){e.remove()})};
    function start(f){clear();ip.innerHTML='<h3>모은 예시 점수를 어디에 쓸까요?</h3><p>하나만 고를 수 있어요.</p><div class="row"><button class="btn" type="button">우물 짓기</button><button class="btn" type="button">바퀴 연구하기</button></div>';
      var b=$$('button',ip);b[0].onclick=function(){go(0)};b[1].onclick=function(){go(1)};if(f)b[0].focus({preventScroll:true})}
    function go(k){clear();
      if(k)v.insertAdjacentHTML('beforeend','<div class="tree"><div><img src="'+H+'img/c-wheel.png" alt="">바퀴<br>연구함</div><svg width="34" height="24" viewBox="0 0 34 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M2 12h28M21 3l9 9-9 9"/></svg><div class="lock"><img src="'+H+'img/c-metal.png" alt="">금속 가공<br>다음 목표</div></div>');
      else v.insertAdjacentHTML('beforeend','<img class="new" src="'+H+'img/c-well.png" alt="새로 지은 우물">');
      ip.innerHTML='<h3>'+(k?'다음 기술로 가는 길이 열렸어요':'마을에 우물이 생겼어요')+'</h3><p>'+(k?'마을 모습은 그대로지만, 더 멀리 갈 준비를 했어요.':'마을 살림에 보탬이 돼요. 연구는 다음 차례로 미뤘어요.')+' 다음에는 무엇을 준비할까요?</p><div class="row"><button class="btn" type="button">다른 선택 해보기</button></div>';
      var b=$('button',ip);b.onclick=function(){start(true)};b.focus({preventScroll:true})}
    start();
    var a=$('#ageimg'),bs=$$('[data-age]');bs.forEach(function(b){b.onclick=function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b);x.classList.toggle('line',x!==b)});a.src=H+'img/'+b.dataset.age+'.jpg';a.alt=b.dataset.alt}});
  })();

  /* ---------- 궁금한 것 찾기 ---------- */
  var ask=$('.ask');
  if(ask&&ask.dataset.go)ask.onsubmit=function(e){e.preventDefault();location.href=$('#fall').href+'?q='+encodeURIComponent(ask.q.value.trim())};
  if(ask&&ask.id==='find')(function(){
    var li=$$('.fs li'),fn=$('.fn'),fs=$$('.fs');
    li.forEach(function(l){l.q=$('b',l).textContent.replace(/\s/g,'');l.t=(l.dataset.k+$('span',l).textContent).replace(/\s/g,'')});
    function rate(l,x){var y=x.length>2?x.slice(0,-1):x,z=x.length>3?x.slice(0,2):x;
      if(l.q.indexOf(x)>=0)return 6;if(l.q.indexOf(y)>=0)return 5;if(l.q.indexOf(z)>=0)return 3;return l.t.indexOf(y)>=0?2:0}
    function run(){
      var v=ask.q.value.replace(/[?!.,]/g,' ').trim(),w=v.split(/\s+/).filter(Boolean),hit=0;
      li.forEach(function(l){l.s=w.reduce(function(a,x){return a+rate(l,x)},0)});
      var top=Math.max.apply(0,li.map(function(l){return l.s})),cut=w.length?Math.max(1,top*.6):0;
      fs.forEach(function(f){
        var a=$$('li',f).filter(function(l){l.hidden=l.s<cut;return !l.hidden});
        hit+=a.length;f.hidden=!a.length;f.style.order=-Math.max.apply(0,a.map(function(l){return l.s}).concat(0));
        if(w.length)a.sort(function(p,q){return q.s-p.s}).forEach(function(l){l.parentNode.appendChild(l)})});
      fn.textContent=!w.length?'':hit?'“'+v+'” 답을 '+hit+'개 찾았어요.':'“'+v+'” 답을 못 찾았어요. 짧은 낱말로 다시 적어 보세요.'}
    ask.oninput=run;ask.onsubmit=function(e){e.preventDefault();run()};
    var q=new URLSearchParams(location.search).get('q');if(q){ask.q.value=q;run()}})();
})();
