/* ===== 월말 보스 레이드 엔진 (MR) =====
 * 학생 앱(index.html)과 서버(apps-script/Code.gs)가 똑같은 코드를 써요.
 * 이 파일을 고치면 ./sync-raid.sh 를 실행해서 Code.gs 안의 사본도 같이 바꿔요.
 * 옛 문법(ES5)으로 써요: 구글 Apps Script에서도 그대로 돌아가야 해서요.
 *
 * 2026년 12월 첫 회부터 '혼자 하는 레이드'예요(C.mraid.on). 매월 25일(C.mraid.day)~말일 내내 열려 있고, 판은 학생 기기에서 돌아요(mraidCreate).
 *   아래의 여럿이 하는 방식(대기실·join·서버 raidSync)은 C.mraid.on = 0 으로 되돌리면 다시 켜져요.
 * (여럿이 할 때) 일정: 매월 마지막 토요일 밤 10시(서울). 2027년 1월부터 밤 9시 30분(C.hourFrom).
 * 에너지: 그 달 1일~레이드 날 과목 공부 데미지 ÷ 10 (= 공부 포인트, 크리 포함). 에너지가 곧 공격력이에요:
 *   스킬 데미지 = 기본 데미지 × 에너지 ÷ 100 (최대 500까지 셈). 스킬은 다시 쓰기 시간만 지나면 계속 쓸 수 있어요.
 * 보스 체력: 혼자 레이드 = 5,000 + 공격력(에너지 ÷ 100)이 1을 넘는 만큼 × 2,500 (공부를 많이 할수록 더 빨리 잡아요).
 *   여럿이 할 때 = 입장한 친구들 공격력 합 × 5,000 (최소 1명분). */
var MR = (function () {
  var C = {
    from: '2026-12',            /* 첫 회가 있는 달 */
    hour: 22, lobbyMin: 3, battleMin: 10,
    hourFrom: { '2027-01': 21.5 }, /* 이 달부터 시작 시각 바꿈 (21.5 = 밤 9시 30분, 선생님 결정 12/13: 12/26은 밤 10시, 1월부터 9시 30분) */
    skip: {},                   /* 예: {'2027-02':1} 이 달은 쉬어요 */
    move: {},                   /* 예: {'2027-01':'2027-01-23'} 이 달은 이 날로 옮겨요 */
    hpK: 5000, enCap: 500, hearts: 5,
    hitMs: 15000, rageHitMs: 8000, hitN: 3, koMs: 20000, wake: 2,
    rageMs: 120000, rageX: 1.5, buffMs: 10000, buffX: 1.2, favX: 1.2, critX: 1.5,
    moonX: 1.05,                /* 🌙 달빛 응원: 도서관 반 꽃 목표를 채우면 공격 +5% (월말 레이드에만, 앱이 도서관 요약 cls를 보고 켜요) */
    emoMs: 3000, emoShow: 3500, cheerMs: 30000, seenMs: 15000,
    egg: 20, mvpEgg: 5, rankEgg: [10, 7, 5], notice: 7,   /* 데미지 1·2·3등 알 부화 점수, 슬라임왕·회피왕·막타·응원왕 각 mvpEgg */
    skills: [
      { k: 's1', ic: '➕', n: '수학 덧셈 펀치', sub: 'm', d: 4, cd: 1500, fx: '+1' },
      { k: 's2', ic: '🏹', n: '영어 단어 화살', sub: 'e', d: 18, cd: 5000, crit: 1, fx: 'ABC' },
      { k: 's3', ic: '🌪️', n: '국어 받아쓰기 회오리', sub: 'k', d: 50, cd: 15000, shield: 1, fx: '가나다' },
      { k: 's4', ic: '⭐', n: '독서 별빛 필살기', sub: 'r', d: 160, cd: 60000, buff: 1, fx: '★' }
    ],
    favSkill: { m: 0, e: 1, k: 2, b: 2, r: 3, w: 1 },   /* 주력 과목 → 스킬 번호 (EBS는 회오리, 숙제는 화살) */
    emos: ['👍', '💪', '😆', '😱', '🔥', '💖'],
    hits: ['미루기 안개', '숙제 폭탄', '졸음 구름', '딴짓 번개', '핑계 회오리'],
    bosses: {
      '12': { n: '연말 눈보라 그림자 군주', spr: 'icedragon' }, '01': { n: '새해 게으름 눈사자', spr: 'winter' },
      '02': { n: '꿈 도둑 그림자 대왕', spr: 'hidden' }, '03': { n: '새 학기 핑계 꽃마녀', spr: 'spring' },
      '04': { n: '봄날 졸음 구름 거인', spr: 'sleepy' }, '05': { n: '딴짓 유령 왕', spr: 'autumn' },
      '06': { n: '여름 미루기 대왕', spr: 'summer' }, '07': { n: '방학 블랙홀 드래곤', spr: 'icedragon' },
      '08': { n: '늦잠 아이스크림 왕', spr: 'summer' }, '09': { n: '가을 핑계 허수아비', spr: 'autumn' },
      '10': { n: '단풍 딴짓 유령 군주', spr: 'autumn' }, '11': { n: '그림자 졸개 대장', spr: 'hidden' }
    },
    /* v0.2 (지금은 테스트 레이드에만, R.v2): 좌우 피하기·불뿜기·슬라임·4단계 패턴 */
    v2: {
      hitMs: 20000,                                   /* 무작위 3명 반격은 20초마다로 늦춰요 */
      pz: [1, 0.7, 0.4, 0.1],                         /* 단계가 시작되는 남은 체력 비율 (30%·60%·90% 깎였을 때) */
      fireEvery: [30000, 25000, 20000, 15000],        /* 단계별 불뿜기 간격 */
      fireN: [1, 2, 3, 1], fireN2: 0.5,               /* 한 번에 불 개수(2단계는 50%만 2연속), 번갈아 왼·오 */
      fireDmg: [1, 1, 1, 2], warn: 3000, gap: 3500, burn: 700,   /* 3·2·1 예고 뒤 불 */
      slimeEvery: 50000, slimeN: [2, 3, 3, 0], slimeLife: 8000, slimeTaps: 40, slimeX: 200, goldX: 2, clear: 2000,
      slimeHit: 10000, slimeMax: 8,                   /* 못 잡은 슬라임은 남아서 쌓이고 10초마다 덤벼요(4마리 이상이면 ❤️-2), 최대 8마리 */
      morph: 3000, dodgeEgg: 5,
      names: ['', '분노', '그림자 분신', '마지막 발악'],
      lines: ['', '눈이 빨개졌다! 불을 두 번 뿜는다!', '그림자 분신이 나타났다! 불이 3번 연속!', '마지막 발악! 불에 맞으면 하트 2개!']
    },
    /* 혼자 하는 월말 레이드: 매월 day일~말일, 10분, 하루 tries번, 가장 좋은 기록으로 상. 하트가 0이면 끝나지 않고 20초 기절 뒤 하트 2개로 일어나요.
       체력 = hp + (공격력-1)×hpUp. egg: 처치·깎은 % 상(C.egg)에 더하는 상 (기절 안 하고 처치·불 dodgeN번 피하기·슬라임 slimeN마리).
       piece: 그 달 처음 잡으면 받는 🧩 히든 알 조각 (3개 = 레어 펫 알 1개) */
    mraid: { on: 1, day: 25, tries: 2, piece: 3, hp: 5000, hpUp: 2500, fireEvery: [18000, 15000, 12000, 9000], slimeEvery: 45000, hitMs: 22000, slimeX: 6, dodgeN: 10, slimeN: 3, bonus: 5 },
    /* v1 충전 레이드 던전 (혼자, 앱에서만): 게이지가 차면 열쇠 → 하루 1번 3층. 1층 졸개(체력 100~70%) → 2층 중간 보스(70~40%) → 3층 계절 보스.
       공격력은 이번 주 공부 달성률(주간 보스와 같음). 던전에서 준 데미지의 toRaid 비율이 그 계절 보스 체력을 깎아요 */
    dg: { min: 4, hp: 3200, fireEvery: [22000, 18000, 15000, 11000], slimeEvery: 45000, hitMs: 26000, rageMs: 60000, slimeX: 6, toRaid: 0.1, every: 13000, bonus: 60, egg: 5, piece: 3 },
    /* v0.3 혼자 보스: 주간(매주 월~일, 3분)·월간(1일~레이드 전날, 5분). 체력은 고정, 시간 안에 낸 점수로 반 랭킹 */
    solo: {
      from: '2026-11-30', mFrom: '2026-12',   /* 주간은 11/30(월)부터, 월간은 12월부터 모두에게 (그 전엔 ?bosstest=1 이나 test 계정만) */
      w: { n: '주간 보스', min: 3, hp: 2300, fireEvery: [20000, 17000, 14000, 10000], slimeEvery: 40000, hitMs: 25000, rageMs: 60000, slimeX: 6 },
      m: { n: '월간 보스', min: 5, hp: 3450, fireEvery: [18000, 15000, 12000, 9000], slimeEvery: 45000, hitMs: 22000, rageMs: 60000, slimeX: 6 },
      floor: 30,                /* (옛 규칙) */
      /* v1: 공격력 = 공부 목표 달성률. 목표는 주간 150점·월간 600점을 지난 날 수만큼 나눠 셈(오늘까지).
         달성률 r(0.3~1.5)이 곧 pw. 체력은 '잘하는 아이'가 75% 공부로 겨우(시간 88%쯤), 100%면 넉넉히 잡게 맞춤 */
      tgt: { w: 150, m: 600 }, rMin: 0.3, rMax: 1.5, tries: 2, gate: 70, pracTries: 2, wGo: 4,
      /* 다시 도전 기회(12/13~): 그 주(달) 정식 도전을 2번 넘게 하고도 아직 못 잡은 아이에게 정식 1번·연습 2번을 더 줘요. 보너스 정식은 공부 달성률 문턱 없이. pids에 기간을 넣으면 그 기간에만 */
      again: { pids: ['w-2026-12-07', 'm-2026-12'], tries: 1, prac: 2 },
      /* 시간 멈추기(12/13~): 혼자 싸우는 보스(주간·월간·던전)에서 한 판에 n번, ms 동안 보스 공격·타이머가 멈춰요. 내 스킬 쿨타임은 계속 흘러요 */
      frz: { n: 2, ms: 3000 },  /* gate: 정식 도전은 공부 달성률 70%부터(12/11 75→70) · pracTries: 연습은 하루 2번 · wGo: 주간 보스 정식 도전은 월요일+4일 = 금요일부터(12/11~, 연습은 월요일부터) */
      pts: { sp: 30, dg: 200, h: 500, sec: 100 },   /* 점수 = 데미지 + 슬라임 탭×30 + 피한 불×200 + 남은 하트×500 + (잡으면) 남은 초×100 → 공부를 많이 해서 빨리 잡을수록 높아요 */
      egg: { w: [10, 7, 5], m: [20, 14, 10], wk: 3, mk: 5, wj: 2, mj: 3 },   /* 1·2·3등, 슬라임왕·회피왕, 참가 */
      subj: [
        { s: '수학', sk: 0, mon: [['분수 골렘', 'wb_frac'], ['구구단 거미', 'wb_spider'], ['도형 로봇', 'wb_shape']] },
        { s: '영어', sk: 1, mon: [['스펠링 박쥐', 'wb_bat'], ['알파벳 뱀', 'wb_snake'], ['단어 도둑 여우', 'wb_fox']] },
        { s: '국어', sk: 2, mon: [['맞춤법 유령', 'wb_ghost'], ['받침 도깨비', 'wb_dokk'], ['띄어쓰기 거북', 'wb_turtle']] },
        { s: '과학', sk: 1, mon: [['실험실 슬라임킹', 'wb_slime'], ['번개 로봇', 'wb_volt'], ['화산 공룡', 'wb_dino']] },
        { s: '한국사', sk: 2, mon: [['시간 도깨비', 'wb_time'], ['고분 수호 해태', 'wb_haetae']] },
        { s: '사회', sk: 2, mon: [['지도 거북이', 'wb_map'], ['나침반 해적', 'wb_pirate']] },
        { s: '음악', sk: 3, mon: [['음표 요정', 'wb_note'], ['박자 북 거인', 'wb_drum']] },
        { s: '미술', sk: 3, mon: [['물감 카멜레온', 'wb_chame'], ['크레파스 용', 'wb_crayon']] }
      ],
      weakX: 1.5
    },
    lines: { start: '내 그림자 군단을 이길 수 있을까?', p70: '제법인데? 하지만 아직이야!', p40: '으윽… 공부한 힘이 이렇게 세다니!', p10: '안 돼… 조금만 더 버텨야 해!', rage: '화났다! 마지막 2분, 폭주한다!' }
  };
  var H = 3600000, D = 86400000;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function kst(ms) { var t = new Date(ms + 9 * H); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), key: t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()) }; }
  function msOf(day, hour) { var p = day.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2], 0, Math.round((hour - 9) * 60), 0); }
  /* 시각 글자: 21.5 → '밤 9시 30분', 22 → '밤 10시' (lobby: 대기실 뒤 전투 시작) */
  function hm(hour, addMin) { var m = Math.round(hour * 60) + (addMin || 0), h = Math.floor(m / 60) % 24, mi = m % 60; return (h >= 18 ? '밤 ' : h >= 12 ? '오후 ' : '') + (h > 12 ? h - 12 : h) + '시' + (mi ? ' ' + mi + '분' : ''); }
  function hourOf(day) { if (C.mraid.on) return 0; var h = C.hour, mk = String(day || '').slice(0, 7); Object.keys(C.hourFrom || {}).sort().forEach(function (m) { if (mk >= m) h = C.hourFrom[m]; }); return h; }
  function nd(day) { if (day) return day; var N = next(Date.now()); return N ? N.day : ''; }
  function timeTxt(day) { return hm(hourOf(nd(day))); }
  function fightTxt(day) { return hm(hourOf(nd(day)), C.lobbyMin); }
  function lastSat(y, m) { var t = new Date(Date.UTC(y, m, 0)); while (t.getUTCDay() !== 6) t = new Date(t.getTime() - D); return y + '-' + pad(m) + '-' + pad(t.getUTCDate()); }
  function monthEnd(mk) { return mk + '-' + pad(new Date(Date.UTC(+mk.slice(0, 4), +mk.slice(5, 7), 0)).getUTCDate()); }
  /* 레이드 마지막 날: 혼자 레이드는 그 달 말일, 여럿이 할 때는 그날 */
  function endOf(day) { return C.mraid.on ? monthEnd(day.slice(0, 7)) : day; }
  /* 그 달(YYYY-MM)의 레이드 (첫) 날. 선생님이 옮긴 날이 먼저예요. 쉬는 달이나 첫 회 전이면 null */
  function dayOf(mk) { if (mk < C.from || C.skip[mk]) return null; if (C.move[mk]) return C.move[mk]; if (C.mraid.on) return mk + '-' + pad(C.mraid.day); return lastSat(+mk.slice(0, 4), +mk.slice(5, 7)); }
  function boss(mk) { var b = C.bosses[mk.slice(5, 7)] || C.bosses['12']; return { n: b.n, spr: b.spr, title: (+mk.slice(5, 7)) + '월 그림자 사냥꾼' }; }
  function info(day, t0, test) { var lb = t0 + C.lobbyMin * 60000; return { id: (test ? 'test-' : '') + day, day: day, mk: day.slice(0, 7), t0: t0, lb: lb, be: lb + C.battleMin * 60000, close: msOf(endOf(day), 24), end: endOf(day), test: !!test, boss: boss(day.slice(0, 7)) }; }
  /* 지금 열려 있거나(혼자 레이드는 말일 밤 12시까지) 다음에 열릴 정기 레이드 */
  function next(now) {
    var k = kst(now), y = k.y, m = k.m;
    for (var i = 0; i < 14; i++) {
      var mk = y + '-' + pad(m), day = dayOf(mk);
      if (day && msOf(endOf(day), 24) > now) return info(day, msOf(day, hourOf(day)), false);
      m++; if (m > 12) { m = 1; y++; }
    }
    return null;
  }
  function live(now) { var n = next(now); return n && now >= n.t0 && now < n.close ? n : null; }
  /* 에너지: daily = {날짜:{bd:{과목:데미지}}} */
  function energy(daily, from, to) {
    var by = {}, t = 0, fav = '', best = 0;
    Object.keys(daily || {}).forEach(function (k) { if (k < from || k > to) return; var bd = (daily[k] && daily[k].bd) || {}; Object.keys(bd).forEach(function (s) { var v = Math.max(0, +bd[s] || 0); by[s] = (by[s] || 0) + v; t += v; }); });
    Object.keys(by).forEach(function (s) { if (by[s] > best) { best = by[s]; fav = s; } });
    return { en: Math.floor(t / 10), fav: fav };
  }
  function hs(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
  function create(I) { return { id: I.id, day: I.day, t0: I.t0, lb: I.lb, be: I.be, close: I.close, test: !!I.test, all: !!I.all, boss: I.boss, ph: 'lobby', hp: 0, max: 0, P: {}, F: [], q: 0, nh: 0, buff: 0, buffBy: '', said: {}, res: null }; }
  function feed(R, f) { R.q++; f.q = R.q; R.F.push(f); if (R.F.length > 60) R.F.splice(0, R.F.length - 60); }
  function join(R, u, now) {
    var p = R.P[u.id];
    if (!p) {
      p = R.P[u.id] = { id: u.id, n: u.n, c: u.c || '', a: u.a || '', j: u.j || '', en0: u.en, sp: 0, fav: u.fav || '', h: C.hearts, ko: 0, sh: 0, cd: {}, dm: 0, ch: 0, uses: 0, emo: null, emoT: 0, cht: {}, seen: now, bot: u.bot ? 1 : 0 };
      if (R.ph === 'battle') { var add = Math.round(pw(p) * C.hpK * Math.max(0, R.be - now) / (R.be - R.lb) / 10) * 10; R.max += add; R.hp += add; feed(R, { k: 'join', w: u.id, n: u.n, d: add }); }
      else if (R.ph === 'lobby') feed(R, { k: 'join', w: u.id, n: u.n });
    } else { p.n = u.n; if (u.en > p.en0) p.en0 = u.en; if (u.fav) p.fav = u.fav; p.seen = now; }
    return p;
  }
  function recharge(R, id, en) { var p = R.P[id]; if (p && en > p.en0) { feed(R, { k: 'charge', w: id, n: p.n, d: en - p.en0 }); p.en0 = en; } }
  /* 혼자 하는 월말 레이드 판인지 (주간·월간 보스·던전과 달리 기절해도 끝나지 않아요) */
  function isRaid(R) { return !!R.solo && R.solo.kind === 'r'; }
  /* 🌙 달빛 응원 켜기 (서버가 반 꽃 목표를 확인하고 불러요, 한 판에 한 번) */
  function moon(R) { if (R.moon || (R.solo && !isRaid(R)) || R.ph === 'end') return; R.moon = 1; feed(R, { k: 'moon' }); }
  function enOf(p) { return Math.max(0, p.en0); }
  function pw(p) { return Math.min(p.en0, C.enCap) / 100; }
  function rms(R) { return R.rageMs || C.rageMs; }
  function rage(R, t) { return R.ph === 'battle' && (t >= R.be - rms(R) || R.pz === 4); }
  /* v0.2: 단계 바꾸기 → 불뿜기 예약 → 슬라임 예약 (불 앞뒤로는 슬라임이 안 나와요) */
  function v2step(R, now, rnd) {
    var V = R.V || C.v2, left = R.hp / R.max, z = 1;
    for (var i = 1; i < V.pz.length; i++) if (left <= V.pz[i]) z = i + 1;
    if (now >= R.be - rms(R)) z = 4;
    if (z > R.pz) {
      R.pz = z; R.morph = now + V.morph; feed(R, V.names !== C.v2.names ? { k: 'phase', d: z, nm: V.names[z - 1] } : { k: 'phase', d: z });
      if (R.nf < R.morph + 1000) R.nf = R.morph + 1000;
      R.fires = R.fires.filter(function (f) { return f.b < now; });
    }
    var guard = 0;
    while (now >= R.nf && guard++ < 20) {
      var zi = R.pz - 1, n = V.fireN[zi], side = R.nfs;
      if (R.pz === 2 && rnd() >= V.fireN2) n = 1;
      for (var k = 0; k < n; k++) { var b = R.nf + V.warn + k * V.gap; R.fires.push({ id: ++R.sq, w: b - V.warn, b: b, s: side, d: V.fireDmg[zi] }); side = side === 'L' ? 'R' : 'L'; }
      feed(R, { k: 'fire', s: R.nfs, d: n });
      R.nf += V.fireEvery[zi]; R.nfs = rnd() < 0.5 ? 'L' : 'R';
    }
    R.fires = R.fires.filter(function (f) { return f.b > now - 3000; });
    if (!R.sl || now > R.sl.t + V.slimeLife + 1000) {
      if (now >= R.ns) {
        var cnt = V.slimeN[R.pz - 1], st = Math.max(now, R.ns);
        var busy = function (t) { var lastB = R.fires.length ? R.fires[R.fires.length - 1].b : 0;
          return (t < lastB + V.clear) || (t + V.slimeLife + V.clear > R.nf) || (R.morph && t < R.morph); };
        if (!cnt) R.ns = now + 5000;
        else if (busy(st)) R.ns = now + 1000;
        else { R.sl = { id: ++R.sq, t: st, side: R.nfs === 'L' ? 'R' : 'L', n: cnt, gold: R.pz >= 3 ? 1 : 0 }; feed(R, { k: 'slime', d: cnt }); R.ns = st + V.slimeEvery; }
      }
    }
  }
  function say(R, key) { if (!R.said[key]) { R.said[key] = 1; feed(R, { k: 'say', x: C.lines[key] }); } }
  function finish(R, win, t, killer) {
    R.ph = 'end'; R.endAt = t;
    var L = Object.keys(R.P).map(function (k) { return R.P[k]; });
    var top = L.slice().sort(function (a, b) { return b.dm - a.dm; })[0], ch = L.slice().sort(function (a, b) { return b.ch - a.ch; })[0], last = killer ? R.P[killer] : null;
    R.res = { win: win ? 1 : 0, pct: R.max ? Math.min(100, Math.round((R.max - Math.max(0, R.hp)) / R.max * 100)) : 0, n: L.length,
      top: top && top.dm > 0 ? { id: top.id, n: top.n, d: top.dm } : null, last: last ? { id: last.id, n: last.n } : null, cheer: ch && ch.ch > 0 ? { id: ch.id, n: ch.n, d: ch.ch } : null };
    R.res.rank = L.slice().sort(function (a, b) { return b.dm - a.dm; }).filter(function (p) { return p.dm > 0; }).slice(0, 3).map(function (p) { return { id: p.id, n: p.n, d: p.dm }; });
    if (R.v2) { var dg = L.slice().sort(function (a, b) { return (b.dg || 0) - (a.dg || 0); })[0]; R.res.dodge = dg && dg.dg > 0 ? { id: dg.id, n: dg.n, d: dg.dg } : null;
      var sk = L.slice().sort(function (a, b) { return (b.sp || 0) - (a.sp || 0); })[0]; R.res.slime = sk && sk.sp > 0 ? { id: sk.id, n: sk.n, d: sk.sp } : null; }
    if (R.solo) { var me = L[0] || {}; R.res.solo = score(R, me, win ? Math.max(0, R.be - t) : 0); R.res.solo.kn = me.kn || 0; R.res.solo.ms = t - R.lb; }
    feed(R, { k: 'end', d: R.res.win, x: R.res.pct, s: isRaid(R) ? 2 : R.solo ? 1 : 0 });
  }
  /* 혼자 보스 점수 */
  function score(R, p, leftMs) {
    var P = C.solo.pts, h = p.ko || p.h <= 0 ? 0 : p.h, sec = Math.floor((leftMs || 0) / 1000);
    var s = { dm: p.dm || 0, sp: p.sp || 0, dg: p.dg || 0, h: h, sec: sec };
    s.score = s.dm + s.sp * P.sp + s.dg * P.dg + s.h * P.h + s.sec * P.sec; return s;
  }
  /* 시간이 흐르며 생기는 일: 전투 시작, 보스 반격, 기절에서 깨기, 시간 끝 */
  function step(R, now, rnd) {
    rnd = rnd || Math.random;
    if (R.ph === 'lobby' && now >= R.lb) {
      var tot = 0; Object.keys(R.P).forEach(function (k) { tot += pw(R.P[k]); });
      R.max = R.hp = R.fixHp || Math.round(Math.max(tot, 1) * C.hpK / 10) * 10; R.ph = 'battle'; R.nh = R.lb + C.hitMs;
      feed(R, { k: 'start', d: R.max }); say(R, 'start');
      if (R.v2) { var V0 = R.V || C.v2; R.nh = R.lb + V0.hitMs; R.pz = 1; R.fires = []; R.nf = R.lb + (R.solo ? 8000 : V0.fireEvery[0]); R.nfs = rnd() < 0.5 ? 'L' : 'R'; R.ns = R.lb + V0.slimeEvery - (R.solo ? 20000 : 5000); R.sl = null; R.sq = 0; }
    }
    if (R.ph === 'battle' && R.v2) v2step(R, now, rnd);
    if (R.ph !== 'battle') return;
    Object.keys(R.P).forEach(function (k) { var p = R.P[k]; if (p.ko && now >= p.ko) { p.ko = 0; p.h = C.wake; feed(R, { k: 'up', w: p.id, n: p.n }); } });
    var guard = 0;
    while (R.ph === 'battle' && now >= R.nh && guard++ < 50) {
      var t = R.nh;
      if (t >= R.be) break;
      var alive = Object.keys(R.P).map(function (k) { return R.P[k]; }).filter(function (p) { return !p.ko && (p.bot || t - p.seen < C.seenMs); });
      for (var i = 0; i < C.hitN && alive.length; i++) {
        var p = alive.splice(Math.floor(rnd() * alive.length), 1)[0], hk = Math.floor(rnd() * C.hits.length);
        if (p.sh > 0) { p.sh--; feed(R, { k: 'block', w: p.id, n: p.n, h: hk }); continue; }
        p.h--; feed(R, { k: 'hit', w: p.id, n: p.n, h: hk });
        if (p.h <= 0) { p.h = 0; p.ko = t + C.koMs; p.kn = (p.kn || 0) + 1; feed(R, { k: 'ko', w: p.id, n: p.n, s: isRaid(R) ? 1 : 0 }); if (R.solo && !isRaid(R)) { finish(R, false, t); return; } }
      }
      R.nh += rage(R, t) ? C.rageHitMs : (R.v2 ? (R.V || C.v2).hitMs : C.hitMs);
    }
    if (rage(R, now)) say(R, 'rage');
    if (R.ph === 'battle' && now >= R.be) finish(R, false, now);
  }
  function dmgOf(R, p, i, t) {
    var s = C.skills[i], x = pw(p), crit = s.crit && (hs(p.id) + p.uses) % 4 === 0;
    if (C.favSkill[p.fav] === i) x *= C.favX;
    if (R.weak === i) x *= C.solo.weakX;
    if (t < R.buff) x *= C.buffX;
    if (rage(R, t)) x *= C.rageX;
    if (crit) x *= C.critX;
    /* 달빛 응원은 작은 스킬(덧셈 펀치 4)에서 +5%가 반올림으로 사라지지 않게, 소수점을 쓴 횟수에 따라 돌아가며 올려요 (평균이 딱 +5%) */
    if (R.moon) return { d: Math.floor(s.d * x * C.moonX + (p.uses * 0.618034 + 0.5) % 1), c: crit ? 1 : 0 };
    return { d: Math.round(s.d * x), c: crit ? 1 : 0 };
  }
  /* 한 사람의 행동. a = {k:'s1'~'s4'|'emo', e:이모티콘 번호, to:응원할 친구, t:시각}. 돌려주는 값: 결과 또는 null(못 함) */
  function act(R, id, a, now) {
    var p = R.P[id]; if (!p) return null; var t = Math.min(now, a.t || now);
    p.seen = Math.max(p.seen, now);
    if (a.k === 'emo') {
      var e = +a.e; if (!(e >= 0 && e < C.emos.length) || t < p.emoT - 200) return null;
      p.emoT = t + C.emoMs; p.emo = { e: e, u: t + C.emoShow };
      if (e === 5 && a.to && a.to !== id && R.P[a.to] && R.ph === 'battle') {
        var q = R.P[a.to];
        if ((p.cht[a.to] || 0) > t) return { emo: e };
        if (q.ko > t) { q.ko = 0; q.h = C.wake; p.ch++; p.cht[a.to] = t + C.cheerMs; feed(R, { k: 'save', w: id, n: p.n, x: q.id, xn: q.n }); }
        else if (q.h < C.hearts) { q.h++; p.ch++; p.cht[a.to] = t + C.cheerMs; feed(R, { k: 'heal', w: id, n: p.n, x: q.id, xn: q.n }); }
      }
      return { emo: e };
    }
    if (R.ph !== 'battle') return null;
    if (R.v2 && (a.k === 'burn' || a.k === 'goo' || a.k === 'dodge')) {
      if (a.k === 'dodge') { p.dg = (p.dg || 0) + 1; return { ok: 1 }; }
      if (p.ko > t) return null;
      var hurt = Math.max(1, Math.min(2, +a.d || 1));
      if (p.sh > 0) { p.sh--; feed(R, { k: 'fblock', w: id, n: p.n, x: a.k }); return { block: 1 }; }
      p.h -= hurt; feed(R, { k: a.k, w: id, n: p.n, d: hurt });
      if (p.h <= 0) { p.h = 0; p.ko = t + C.koMs; p.kn = (p.kn || 0) + 1; feed(R, { k: 'ko', w: id, n: p.n, s: isRaid(R) ? 1 : 0 }); if (R.solo && !isRaid(R)) finish(R, false, t); }
      return { hurt: hurt };
    }
    if (R.v2 && a.k === 'bonus' && R.solo && R.solo.kind === 'd') {   /* 던전 대표 기술을 잘 막으면 보너스 한 방 (판마다 12번까지) */
      if (p.ko > t || (p.bn = (p.bn || 0) + 1) > 12) return null;
      var bd = Math.max(1, Math.round(pw(p) * (C.dg.bonus || 60))); p.dm += bd; R.hp -= bd;
      if (R.hp <= 0) { R.hp = 0; finish(R, true, t, id); }
      return { d: bd };
    }
    if (R.v2 && a.k === 'slime') {
      if (!R.sl || p.ko > t) return null;
      p.sp = (p.sp || 0) + 1; if (p.sp > 80) return null;
      var sd = Math.max(1, Math.round(pw(p) * (R.V || C.v2).slimeX * (a.g ? C.v2.goldX : 1) * (R.moon ? C.moonX : 1)));
      p.dm += sd; R.hp -= sd;
      if (R.hp <= 0) { R.hp = 0; finish(R, true, t, id); }
      return { d: sd };
    }
    var i = +String(a.k).slice(1) - 1, s = C.skills[i];
    if (!s || p.ko > t || p.en0 <= 0 || (p.cd[s.k] || 0) > t + 300) return null;
    var r = dmgOf(R, p, i, t); if (r.d < 1) r.d = 1;
    p.cd[s.k] = t + s.cd; p.uses++; p.dm += r.d; R.hp -= r.d;
    if (s.shield) p.sh = 1;
    if (s.buff) { R.buff = t + C.buffMs; R.buffBy = p.n; }
    feed(R, { k: 'atk', w: id, n: p.n, s: i, d: r.d, c: r.c, b: s.buff ? 1 : 0 });
    var pct = R.hp / R.max;
    if (pct <= 0.7) say(R, 'p70'); if (pct <= 0.4) say(R, 'p40'); if (pct <= 0.1 && R.hp > 0) say(R, 'p10');
    if (R.hp <= 0) { R.hp = 0; finish(R, true, t, id); }
    return r;
  }
  /* 화면에 보낼 모습 (since 뒤 소식만) */
  function view(R, id, since, now) {
    var me = R.P[id] || null;
    return { id: R.id, test: R.test, ph: R.ph, solo: R.solo || null, weak: R.weak == null ? -1 : R.weak, rageMs: rms(R), t0: R.t0, lb: R.lb, be: R.be, close: R.close, now: now, boss: R.boss, hp: R.hp, max: R.max, buff: R.buff, buffBy: R.buffBy, moon: R.moon ? 1 : 0, rage: rage(R, now) ? 1 : 0, res: R.res, v2: R.v2 ? 1 : 0, pz: R.pz || 1, morph: R.morph || 0, fires: R.fires || [], sl: R.sl || null,
      me: me ? { en: enOf(me), en0: me.en0, h: me.h, ko: me.ko > now ? me.ko : 0, sh: me.sh, cd: me.cd, dm: me.dm, uses: me.uses, fav: me.fav, emoT: me.emoT } : null,
      P: Object.keys(R.P).map(function (k) { var p = R.P[k]; return { id: p.id, n: p.n, c: p.c, a: p.a, j: p.j, h: p.h, ko: p.ko > now ? 1 : 0, sh: p.sh, dm: p.dm, emo: p.emo && p.emo.u > now ? p.emo.e : -1, away: !p.bot && now - p.seen > C.seenMs ? 1 : 0 }; }),
      F: R.F.filter(function (f) { return f.q > (since || 0); }).slice(-30), q: R.q };
  }
  function z(n) { return n; }
  function line(f) {
    var S = C.skills, H2 = C.hits;
    switch (f.k) {
      case 'atk': return f.n + '의 ' + S[f.s].n + '! -' + f.d + (f.c ? ' 크리!' : '') + (f.b ? ' (10초 동안 데미지 +20%)' : '');
      case 'hit': return '보스의 ' + H2[f.h] + '! ' + f.n + ' ❤️-1';
      case 'block': return f.n + '이(가) ' + H2[f.h] + '을(를) 방패로 막았어요!';
      case 'ko': return f.s ? f.n + '이(가) 기절했어요! 20초 뒤에 다시 일어나요' : f.n + '이(가) 기절했어요! 💖로 응원해 주세요';
      case 'up': return f.n + '이(가) 다시 일어났어요';
      case 'save': return f.n + '이(가) ' + f.xn + '을(를) 응원해서 다시 일으켰어요! 💖';
      case 'heal': return f.n + '이(가) ' + f.xn + '을(를) 응원했어요 ❤️+1';
      case 'join': return f.n + ' 입장!' + (f.d ? ' (보스 체력 +' + f.d + ')' : '');
      case 'charge': return f.n + '이(가) 지금 공부해서 에너지 +' + f.d + ' 충전!';
      case 'moon': return '🌙 달빛 응원! 도서관에 모은 반 꽃 덕분에 공격 +5%';
      case 'start': return '보스 등장! 체력 ' + f.d;
      case 'say': return '보스: "' + f.x + '"';
      case 'phase': return f.nm ? '🏰 ' + f.nm + ' 등장!' : '⚠️ 보스 ' + z(f.d) + '단계: ' + C.v2.names[f.d - 1] + '! ' + C.v2.lines[f.d - 1];
      case 'fire': return '🔥 보스가 불을 뿜으려 해요! ' + (f.d > 1 ? f.d + '연속! ' : '') + '◀ ▶로 피해요';
      case 'burn': return f.n + '이(가) 불에 맞았어요 ❤️-' + f.d;
      case 'goo': return f.n + '이(가) 남은 슬라임에게 붙잡혔어요 ❤️-' + (f.d || 1);
      case 'fblock': return f.n + '이(가) 방패로 ' + (f.x === 'goo' ? '슬라임을' : '불을') + ' 막았어요!';
      case 'slime': return '🟢 그림자 슬라임 ' + f.d + '마리 등장! 눌러서 처치! (안 잡으면 남아서 계속 덤벼요)';
      case 'end': if (f.s === 2) return f.d ? '보스를 쓰러뜨렸어요! 대승리!' : '시간 끝! 보스 체력을 ' + f.x + '% 깎았어요';
        if (f.s) return f.d ? '보스를 쓰러뜨렸어요! 남은 시간도 점수가 돼요' : (f.x >= 100 ? '끝!' : '끝! 보스 체력을 ' + f.x + '% 깎았어요');
        return f.d ? '보스를 쓰러뜨렸어요! 우리 반 대승리!' : '시간 끝! 보스가 도망갔어요 (' + f.x + '% 깎음)';
    }
    return '';
  }
  /* ---------- v0.3 혼자 보스 ---------- */
  function addDay(day, n) { return kst(msOf(day, 12) + n * D).key; }
  function weekFrom(day) { var w = new Date(msOf(day, 12) + 9 * H).getUTCDay(); return addDay(day, -((w + 6) % 7)); }   /* 그 주 월요일 */
  /* kind 'w'|'m' 의 지금 기간. 월간은 1일~레이드 전날 (레이드 날·그 뒤는 다음 달 몫이 열리기 전까지 닫혀요) */
  function soloPeriod(kind, day) {
    if (kind === 'w') { var f = weekFrom(day); return { kind: 'w', pid: 'w-' + f, from: f, to: addDay(f, 6), open: true, go: addDay(f, C.solo.wGo || 0) }; }
    var mk = day.slice(0, 7), rd = dayOf(mk), y = +mk.slice(0, 4), m = +mk.slice(5, 7);
    var end = rd ? addDay(rd, -1) : kst(Date.UTC(y, m, 0, 3)).key;
    return { kind: 'm', pid: 'm-' + mk, from: mk + '-01', to: end, open: day <= end && mk >= C.solo.mFrom };
  }
  function soloBoss(kind, pid) {
    var L = C.solo.subj, h = hs(pid + 'sb'), sb = L[h % L.length], mo = sb.mon[Math.floor(h / L.length) % sb.mon.length];
    var mm = +pid.slice(7, 9);
    return { n: kind === 'm' ? mm + '월 ' + sb.s + ' ' + mo[0] + ' 대왕' : sb.s + ' ' + mo[0], spr: mo[1], sub: sb.s, weak: sb.sk, big: kind === 'm' ? 1 : 0 };
  }
  function dayN(a, b) { var n = 0; while (a < b && n < 40) { a = addDay(a, 1); n++; } return n; }
  /* 공격력: 공부 포인트 ÷ (지금까지 목표). e.en = 달성률×100 (30~150), e.raw = 공부 포인트, e.tgt = 지금까지 목표, e.pct = 달성률 % */
  function soloEnergy(daily, P, day) {
    var S = C.solo, to = day < P.to ? day : P.to, e = energy(daily, P.from, to), len = dayN(P.from, P.to) + 1, el = dayN(P.from, to) + 1;
    e.raw = e.en; e.tgt = Math.max(10, Math.round(S.tgt[P.kind] * el / len)); e.pct = Math.round(e.raw / e.tgt * 100);
    e.en = Math.round(Math.max(S.rMin, Math.min(S.rMax, e.raw / e.tgt)) * 100); return e;
  }
  /* 한 판 만들기 (앱에서 돌려요). me = {id,n,c,a,j,en,fav} */
  function soloCreate(kind, P, me, now) {
    var K = C.solo[kind], b = soloBoss(kind, P.pid), lb = now + 3500, be = lb + K.min * 60000;
    var R = create({ id: 'solo-' + P.pid + '-' + now, day: P.from, t0: now, lb: lb, be: be, close: be + 600000, test: false, boss: { n: b.n, spr: b.spr, title: '' } });
    R.v2 = 1; R.solo = { kind: kind, pid: P.pid, sub: b.sub, big: b.big }; R.weak = b.weak; R.fixHp = K.hp; R.rageMs = K.rageMs;
    var V = {}; Object.keys(C.v2).forEach(function (k) { V[k] = C.v2[k]; }); V.fireEvery = K.fireEvery; V.slimeEvery = K.slimeEvery; V.hitMs = K.hitMs; if (K.slimeX) V.slimeX = K.slimeX; R.V = V;
    join(R, me, now); return R;
  }
  /* 혼자 하는 월말 레이드 한 판 (앱에서만). I = 레이드 정보(next·live), me = {id,n,c,a,j,en,fav} */
  function mraidHp(en) { var K = C.mraid; return Math.round((K.hp + Math.max(0, Math.min(en, C.enCap) / 100 - 1) * K.hpUp) / 10) * 10; }
  function mraidCreate(I, me, now) {
    var K = C.mraid, lb = now + 3500, be = lb + C.battleMin * 60000;
    var R = create({ id: 'mraid-' + I.id + '-' + now, day: I.day, t0: now, lb: lb, be: be, close: be + 600000, test: !!I.test, boss: I.boss });
    R.v2 = 1; R.solo = { kind: 'r', pid: I.id, sub: '', big: 1 }; R.weak = -1; R.fixHp = mraidHp(me.en);
    var V = {}; Object.keys(C.v2).forEach(function (k) { V[k] = C.v2[k]; }); V.fireEvery = K.fireEvery; V.slimeEvery = K.slimeEvery; V.hitMs = K.hitMs; V.slimeX = K.slimeX; R.V = V;
    join(R, me, now); return R;
  }
  /* 혼자 레이드 상(알 부화 점수): {g: 합계, l: [[이름, 점수]...]} */
  function mraidReward(res) {
    var K = C.mraid, s = res.solo || {}, l = [[res.win ? '보스 처치' : '깎은 체력 ' + res.pct + '%', res.win ? C.egg : Math.round(res.pct / 100 * C.egg)]];
    if (res.win && !s.kn) l.push(['🛡 기절 안 함', K.bonus]);
    if ((s.dg || 0) >= K.dodgeN) l.push(['🏃 불 ' + K.dodgeN + '번 피함', K.bonus]);
    if ((s.sp || 0) >= K.slimeN) l.push(['🟢 슬라임 ' + K.slimeN + '마리', K.bonus]);
    return { l: l, g: l.reduce(function (a, x) { return a + x[1]; }, 0) };
  }
  /* 던전 한 판 (앱에서만). rid = 레이드 id */
  function dgCreate(rid, name, spr, me, now) {
    var K = C.dg, lb = now + 3500, be = lb + K.min * 60000;
    var R = create({ id: 'dg-' + rid + '-' + now, day: '', t0: now, lb: lb, be: be, close: be + 600000, test: false, boss: { n: name, spr: spr, title: '' } });
    R.v2 = 1; R.solo = { kind: 'd', pid: 'dg-' + rid, sub: '', big: 1 }; R.weak = -1; R.fixHp = K.hp; R.rageMs = K.rageMs;
    var V = {}; Object.keys(C.v2).forEach(function (k) { V[k] = C.v2[k]; }); V.fireEvery = K.fireEvery; V.slimeEvery = K.slimeEvery; V.hitMs = K.hitMs; V.slimeX = K.slimeX;
    V.names = ['', '2층 중간 보스', '3층 계절 보스', '마지막 발악']; R.V = V;
    join(R, me, now); return R;
  }
  /* 서버가 받아 줄 수 있는 점수 한도 (공격력으로 낼 수 있는 넉넉한 최대치) */
  function soloCap(kind, en) { var K = C.solo[kind], P = C.solo.pts; return Math.round(K.hp + 600 + 80 * P.sp + 40 * P.dg + C.hearts * P.h + K.min * 60 * P.sec); }

  /* 보상(알 부화 가속 점수) */
  function reward(res, id) { if (!res) return 0; var g = res.win ? C.egg : Math.round(res.pct / 100 * C.egg);
    if (res.rank) res.rank.forEach(function (r, i) { if (r.id === id) g += C.rankEgg[i]; }); else if (res.top && res.top.id === id) g += C.mvpEgg;
    ['last', 'cheer', 'dodge', 'slime'].forEach(function (k) { if (res[k] && res[k].id === id) g += C.mvpEgg; }); return g; }
  return { C: C, moon: moon, kst: kst, msOf: msOf, hourOf: hourOf, hm: hm, timeTxt: timeTxt, fightTxt: fightTxt, lastSat: lastSat, dayOf: dayOf, boss: boss, info: info, next: next, live: live, energy: energy, create: create, join: join, recharge: recharge, step: step, act: act, view: view, line: line, dmgOf: dmgOf, enOf: enOf, pw: pw, reward: reward, score: score, weekFrom: weekFrom, addDay: addDay, soloPeriod: soloPeriod, soloBoss: soloBoss, soloEnergy: soloEnergy, soloCreate: soloCreate, soloCap: soloCap, dgCreate: dgCreate, isRaid: isRaid, mraidHp: mraidHp, mraidCreate: mraidCreate, mraidReward: mraidReward, monthEnd: monthEnd };
})();
if (typeof window !== 'undefined') window.MR = MR;
