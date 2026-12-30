/* 문명의 시작 튜토리얼 순서. 게임(civ.js)은 진짜 규칙 그대로 움직이고, 여기서는 무엇을 누를지 알려 주기만 해요.
   이 화면에서 지은 마을은 어디에도 저장하지 않아요. */
(function () {
  var C = window.CIV, $ = function (id) { return document.getElementById(id) }, el = $('tour');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, n = 0, key = '', busy = false, joined = 0;
  var s = function () { return C.s }, open = function (id) { return !$(id).hidden };
  var has = function (id) { return s().town.some(function (b) { return b.id === id }) };

  // 튜토리얼에 나오는 건물과 연구만 보여 줘요.
  C.PANELS.study = function () {
    var done = doneToday(s());
    return ['오늘의 공부', '진짜로 할 때는 마친 공부만 눌러요', ['math', 'english', 'korean', 'reading'].map(function (id) {
      var m = byId(MISSIONS, id), d = done.includes(id);
      return '<button type="button" class="task ' + (d ? 'done' : '') + '" data-act="' + (d ? 'none' : 'mission') + '" data-id="' + id + '" aria-pressed="' + d + '">' + C.art(m.art) + '<span>' + m.name + '</span><em>' + (d ? '완료' : '+' + m.p + 'P') + '</em></button>';
    }).join('') + '<div class="note">공부를 마치면 건설과 연구에 쓸 포인트를 받고, 성장 점수도 똑같이 올라가요. 성장 점수는 써도 줄지 않아요.</div>'];
  };
  C.PANELS.shop = function () {
    var zones = [['farm', '농사 구역'], ['life', '생활 구역'], ['study', '연구 구역']], era = eraOf(s().growth);
    return ['건설', '보유 ' + s().points + 'P', zones.map(function (z) {
      return '<h3>' + z[1] + '</h3><div class="houses">' + BUILDINGS.filter(function (b) { return b.zone === z[0] && b.era < 2 }).map(function (b) {
        var k = buildBlock(s(), b), c = countOf(s(), b.id), full = c >= b.max;
        return '<button type="button" class="house ' + (full ? 'full' : k ? 'no' : '') + '" data-act="buy" data-id="' + b.id + '">' + C.art(houseArt(b.id)) + '<span><b>' + houseName(b.id) + '</b><small>' + b.desc + '</small></span><span class="cost"><small class="count">' + c + '/' + b.max + '개</small><em>' + (k || b.cost + 'P') + '</em></span></button>';
      }).join('') + '</div>';
    }).join('')];
  };
  C.PANELS.tech = function () {
    return ['기술 연구', '보유 ' + s().points + 'P', ERAS.slice(0, 2).map(function (e, i) {
      return '<div class="era">' + C.art('hall/' + e.hall) + '<h3>' + e.name + '</h3><span class="small">' + (i <= eraOf(s().growth) ? '열렸어요' : '성장 ' + (e.at - s().growth) + 'P 더') + '</span></div><div class="tree">' +
        TECHS.filter(function (t) { return t.era === i }).map(function (t) {
          var st = techStatus(s(), t);
          return '<button type="button" class="' + st + '" data-act="techinfo" data-id="' + t.id + '">' + C.art('tech/' + t.id) + '<b>' + nameOf('tech/' + t.id) + '</b><small>' + { done: '연구 완료', open: t.cost + 'P 연구하기', short: (t.cost - s().points) + 'P 부족', locked: '잠김, ' + t.cost + 'P' }[st] + '</small></button>';
        }).join('') + '</div>';
    }).join('') + '<div class="note">중세, 산업, 현대, 미래시대의 연구는 정식 버전에서 만나요.</div>'];
  };

  // [끝났는지, 제목, 설명, 눌러 볼 곳]
  var STEPS = [
    { done: function () { return has('farm') },
      show: function () {
        if (C.placing) return ['빛나는 자리를 눌러요', '농장을 놓을 자리를 골라요. [알아서 놓기]를 눌러도 돼요.', '[data-act=autoplace]'];
        if (C.tab === 'shop') return ['농장을 골라요', '농장은 90P예요. 지으면 농부가 나와서 일해요.', '#sheet [data-act=buy][data-id=farm]'];
        return ['첫 농장을 지어 볼까요?', '난 조수 봄이야! 처음 받은 120P로 농장을 지을 수 있어. 아래 [건설]을 눌러 봐.', '#menu [data-id=shop]'];
      } },
    { done: function () { return doneToday(s()).some(isStudy) },
      show: function () {
        if (C.tab === 'study') return ['수학을 마쳤다고 해 봐요', '진짜 문제집을 풀었다고 생각하고 눌러 보세요.', '#sheet [data-act=mission]'];
        return ['포인트는 공부해서 모아요', '게임을 오래 한다고 생기지 않아요. [공부]를 열어 봐요.', '#menu [data-id=study]'];
      } },
    { done: function () { return s().techs.length > 0 && !open('modal') },
      show: function () {
        if (open('modal')) return ['채집을 연구해요', '', '#modal [data-act=learn]'];
        if (C.tab === 'tech') return ['채집부터 시작해요', '20P면 숲에서 먹을거리 찾는 법을 배워요.', '#sheet [data-act=techinfo][data-id=gather]'];
        return ['이번에는 연구예요', '지을까, 연구할까? 포인트를 어디에 쓸지는 내가 정해요. [연구]를 눌러요.', '#menu [data-id=tech]'];
      } },
    { done: function () { return joined > 1 },
      show: function () {
        return busy ? null : ['사흘 동안 꾸준히 공부하면?', '하루에 국어, 영어, 수학을 마치면 100P쯤 모여요. 마을이 얼마나 자라는지 볼까요?', '#tour [data-tour=days]', '<button type="button" class="btn" data-tour="days">사흘 뒤로 가기</button>'];
      } },
    { done: function () { return false },
      show: function () {
        return ['고대 문명에 도착했어요!', '중세부터 미래시대까지는 준비하고 있어요. 지금 마을은 저장되지 않으니 마음껏 둘러봐도 돼요.', '', '<a class="btn" href="../">소개 화면으로</a><button type="button" class="btn alt" data-tour="again">처음부터 다시</button>'];
      } }
  ];

  function draw() {
    if (!C.s) { el.hidden = true; return }
    while (STEPS[n].done()) { n++; key = ''; if (C.tab && innerWidth <= 760) C.ACT.close() }
    var v = STEPS[n].show(); document.body.classList.toggle('sheet', open('sheet'));
    el.hidden = !v; if (!v) return mark('');
    var k = n + v[0];
    if (k !== key) {
      key = k;
      el.innerHTML = C.art('buddy/hanul') + '<div><div aria-live="polite"><b>' + v[0] + '</b><p>' + v[1] + '</p></div>' + (v[3] ? '<div class="go">' + v[3] + '</div>' : '') +
        '<div class="dots">' + STEPS.map(function (_, i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>' }).join('') + '<span>' + (n + 1) + '/' + STEPS.length + '</span>' + (n < 4 ? '<a href="../">나가기</a>' : '') + '</div></div>';
      var t = v[2] && document.querySelector(v[2]); if (t && t.closest('.body')) t.scrollIntoView({ block: 'nearest' });
    }
    mark(v[2]);
  }
  function mark(sel) {
    var t = sel && document.querySelector(sel);
    document.querySelectorAll('.tour-on').forEach(function (e) { if (e !== t) e.classList.remove('tour-on') });
    if (t) t.classList.add('tour-on');
  }

  // 사흘을 빠르게 보여 줘요. 하루에 출석, 국어, 영어, 수학을 마치고 건물을 하나씩 지어요.
  function days() {
    if (busy) return; busy = true; if (C.tab) C.ACT.close(); draw();
    var plan = [['hut', '첫째 날, 오두막을 지었어요. 주민이 이사 와요.'], ['well', '둘째 날, 우물을 팠어요. 농장에 물을 대요.'], ['fire', '셋째 날, 모닥불에 모여 이야기해요.']], i = 0;
    (function day() {
      if (i === plan.length) { joined = 1; busy = false; C.eraInfo(true); C.play('era'); return wait() }
      var x = s(), p = plan[i++], spot; x.dayOffset = (x.dayOffset || 0) + 1;
      ['attend', 'math', 'english', 'korean'].forEach(function (id) { doMission(x, id) });
      spot = firstFree(x, p[0]); if (spot && build(x, p[0], spot[0], spot[1])) x.town[x.town.length - 1].born = performance.now();
      C.refresh(); C.render(); C.toast(p[1]); C.play('build');
      setTimeout(day, still ? 900 : 2600);
    })();
  }
  function wait() { var t = setInterval(function () { if (!open('modal')) { clearInterval(t); joined = 2; draw() } }, 150) }

  function title() {
    $('intro').hidden = false;
    $('intro').innerHTML = '<div class="intro-card"><h1>문명의 시작<small>2분 튜토리얼</small></h1><p>빈 마을에서 시작해 고대 문명까지 가 봐요. 공부한 만큼 마을이 자라요.</p><button type="button" class="btn wide" data-tour="start">시작하기</button><a class="link" href="../">소개 화면으로 돌아가기</a></div>';
    $('intro').querySelector('button').focus({ preventScroll: true });
  }
  function start() { n = joined = 0; key = ''; busy = false; C.ACT.zoom(1); C.play('era'); C.prefs.walk = true; C.enter(newState('hanul', '새싹왕')); draw() }
  addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tour]'); if (!b) return;
    ({ start: start, days: days, again: start })[b.dataset.tour]();
  });

  // 조수가 하는 말도 튜토리얼에 맞춰요.
  window.TOUR = { line: function () { return ['건설을 눌러 농장을 지어 보자!', '공부를 마치면 포인트가 생겨.', '연구하면 할 수 있는 일이 늘어나.', '하루하루가 모여서 마을이 돼.', '우리가 여기까지 키웠어!'][n] } };

  C.stage.view = friendView({ tribe: 'hanul', era: 1, town: ['farm', 'well', 'hut', 'fire', 'temple'] }); C.stage.view.intro = true;
  loadImages(cityArt('hanul', 0).concat('sheet/05'), function (i, all) { $('load-bar').style.width = i / all * 100 + '%' }).then(function () { title(); setInterval(draw, 150) });
})();
