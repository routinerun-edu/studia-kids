/**
 * 4학년 1학기 사이언스런: 학생 아이디와 실험 기록 (1단원 자석, 2단원 물)
 * 기록 시트의 [확장 프로그램] > [Apps Script]에 있고, 웹 앱으로 배포해서 써요.
 * 고친 뒤에는 [배포] > [배포 관리] > 연필 > [새 버전]으로 배포해야 주소가 그대로예요.
 *
 * 시트: '학생'(선생님이 정한 아이디) · '기록'(실험을 끝낼 때마다 한 줄) · '게임'(미니게임을 할 때마다 한 줄) · '문제'(단원 문제를 풀 때마다 한 줄) · '한눈에'(수식) · '설정'(관리자 비밀번호, 미니게임 켜고 끄기)
 * '설정' B4 칸은 정답 있는 어휘노트를 푸는 열쇠예요. 지우거나 바꾸지 않아요.
 * 관리자 비밀번호는 선생님이 '설정' 시트 B2 칸에 직접 적어요. 코드에는 적지 않아요.
 * @OnlyCurrentDoc
 */
/* 실험. 시트에는 이름으로 적고 이름으로 다시 찾으니, 단원이 달라도 열쇠와 이름이 겹치면 안 돼요. */
const EXPS = {
  stick: '자석에 붙는 물체 찾기', gap: '공중에 뜬 클립', pole: '자석의 극 찾기',
  push: '밀고 당기는 자석', comp: '나침반을 움직여라', float: '물에 띄운 자석',
  make: '자석이 된 머리핀', life: '생활 속 자석', spy: '극 탐정',
  wform: '그릇을 바꿔 봐', wmelt: '얼음의 변신', wfreeze: '물이 얼면 키가 클까', wthaw: '얼음과자의 빈자리',
  wdry: '사라지는 물 그림', wboil: '보글보글 관찰대', wdew: '차가운 컵의 비밀', wuse: '생활 속 물의 변신', wcone: '사막에서 물 구하기',
  ehill: '흙 언덕에 물 붓기', eriver: '강 따라 내려가기', erise: '마그마를 밀어 올려라', emarsh: '마시멜로 화산', erock: '마그마 식히기',
  eash: '화산 옆 마을', ebreak: '우드록이 뚝', eshake: '흔들흔들 지진판', eisle: '나만의 섬 만들기',
  bfocus: '현미경 초점 맞추기', bfungi: '버섯과 곰팡이 들여다보기', bmold: '곰팡이가 좋아하는 곳', bpond: '연못 물 한 방울', bshape: '세균 모양 탐정',
  bdouble: '세균이 두 배로', bgone: '작은 생물이 사라진 마을', bpeni: '푸른곰팡이의 비밀', blab: '생명과학 연구소'
};
/* 미니게임. 열쇠는 그 게임을 여는 실험과 같아요(나침반 게임만 빼고). */
const GAMES = {
  stick: '철을 찾아라', gap: '클립 비행', pole: '클립 낚시', push: '밀어서 골인', comp: '바늘 맞추기',
  float: '보물 나침반', make: '한쪽으로 쓱쓱', life: '캔 분리 대작전', spy: '탐정 대결',
  /* 나침반 모험(adventure/). 실험과 짝이 아니에요. */
  mfly: '북극까지 날아라', msail: '안개 바다의 보물섬', msurf: '자기장 서핑',
  /* 예전 게임 나침반 탐험대(compass/). 2027-01-02에 학생 화면에서 뺐고 기록만 남겨 둬요. */
  cnorth: '북극을 찾아라', cfield: '자기장 탐험대', csail: '나침반 항해',
  wform: '세 모습 나누기', wmelt: '변신 화살표', wfreeze: '얼음 높이 맞히기', wthaw: '늘까, 줄까, 그대로일까', wdry: '빨래 말리기 대작전',
  wboil: '불 조절 요리사', wdew: '물방울 컵 찾기', wuse: '변신 짝 맞추기', wcone: '마실 물 모으기',
  ehill: '깎일까, 쌓일까', eriver: '돌멩이 제자리', erise: '화산을 찾아라', emarsh: '분출물 받기', erock: '암석 감별사',
  eash: '피해일까, 도움일까', ebreak: '끊어지기 직전', eshake: '지진 대피 출동', eisle: '섬마을 지키기',
  bfocus: '초점을 딱!', bfungi: '균류를 찾아라', bmold: '포자 착륙 작전', bpond: '해캄일까, 짚신벌레일까', bshape: '공, 막대, 나선',
  bdouble: '두 배 세기', bgone: '이로울까, 해로울까', bpeni: '생물과 쓰임 짝짓기', blab: '의뢰 해결사'
};
const GAME_HEAD = ['시각', '아이디', '게임', '점수', '맞힌 수', '틀린 수', '틀린 것'];
/* 단원 문제 묶음: [이름, 문제 수]. 문제는 quiz.js(1단원), water/quiz.js(2단원), land/quiz.js(3단원), life/quiz.js(4단원)에 있어요. */
const QUIZ = { a: ['자석에 붙는 물체와 힘', 6], b: ['자석의 극과 밀고 당기기', 6], c: ['나침반과 자석의 방향', 6], d: ['자석 만들기와 생활 속 자석', 6],
  w2a: ['물의 세 가지 상태', 6], w2b: ['얼 때와 녹을 때', 6], w2c: ['증발과 끓음', 6], w2d: ['응결과 생활 속 물', 6],
  e3a: ['흐르는 물과 땅', 6], e3b: ['화산과 분출물', 6], e3c: ['화성암과 화산의 영향', 6], e3d: ['지진과 대피', 6],
  b4a: ['관찰 도구와 균류', 6], b4b: ['원생생물', 6], b4c: ['세균', 6], b4d: ['생물의 영향과 생명과학', 6] };
const QUIZ_HEAD = ['시각', '아이디', '묶음', '한 번에 맞힌 수', '문제 수', '틀린 문제', '걸린 시간(초)'];
const LOG_HEAD = ['시각', '아이디', '실험', '예상', '정리하기에서 다시 생각한 횟수', '걸린 시간(초)'];
const STU_HEAD = ['아이디', '이름 또는 메모', '사용', '만든 날', '마지막 접속'];
const MAX_ROWS = 50000, MAX_STUDENTS = 500, PW_MIN = 6;

function doGet() {
  return ContentService.createTextOutput('자석 실험실 기록 서버가 켜져 있어요.');
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, code: 'bad' }); }
  if (!d || typeof d !== 'object') return out_({ ok: false, code: 'bad' });
  try {
    if (d.action === 'login') return out_(login_(d));
    if (d.action === 'record') return out_(locked_(function () { return record_(d); }));
    if (d.action === 'game') return out_(locked_(function () { return game_(d); }));
    if (d.action === 'quiz') return out_(locked_(function () { return quiz_(d); }));
    if (d.action === 'rank') return out_(rank_(d));
    if (d.action === 'test') return out_(test_(d));
    if (d.action === 'adminLogin') return out_(locked_(function () { return adminLogin_(d); }));
    if (/^admin(Data|Add|Set|Del|Out|Game|Book)$/.test(d.action)) {
      if (!d.token || !CacheService.getScriptCache().get('adm:' + d.token)) return out_({ ok: false, code: 'auth' });
      if (d.action === 'adminData') return out_(adminData_());
      if (d.action === 'adminBook') return out_(adminBook_());
      return out_(locked_(function () { return { adminAdd: adminAdd_, adminSet: adminSet_, adminDel: adminDel_, adminOut: adminOut_, adminGame: adminGame_ }[d.action](d); }));
    }
    return out_({ ok: false, code: 'bad' });
  } catch (err) {
    return out_({ ok: false, code: 'busy' });
  }
}

/* ===== 학생 ===== */
function login_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (!s.on) return { ok: false, code: 'off' };
  s.sheet.getRange(s.row, 5).setValue(new Date());
  const done = {}, keys = Object.keys(EXPS);
  logRows_().forEach(function (r) {
    if (id_(r[1]) !== s.id) return;
    const k = keys.find(function (x) { return EXPS[x] === r[2]; });
    if (k) done[k] = { ok: r[3] === '맞음' ? 1 : 0 };
  });
  const quiz = {};
  quizSum_().forEach(function (q) { if (q[0] === s.id) quiz[q[1]] = q[2]; });
  return { ok: true, id: s.id, done: done, game: gameOn_(), quiz: quiz };
}

/** code가 'bad', 'noid', 'off'이면 학생 화면이 그 기록을 다시 보내지 않아요. 나머지 실패는 나중에 다시 보내요. */
function record_(d) {
  if (!Object.prototype.hasOwnProperty.call(EXPS, d.exp)) return { ok: false, code: 'bad' };
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (!s.on) return { ok: false, code: 'off' };
  const rid = String(d.rid || '').replace(/[^a-z0-9]/g, '').slice(0, 24), cache = CacheService.getScriptCache();
  if (rid && cache.get('r:' + rid)) return { ok: true };
  const log = sheet_('기록', LOG_HEAD), row = log.getLastRow() + 1;
  if (row > MAX_ROWS) return { ok: false, code: 'full' };
  if (row > log.getMaxRows()) log.insertRowsAfter(log.getMaxRows(), 200);
  log.getRange(row, 2).setNumberFormat('@');
  log.getRange(row, 1, 1, 6).setValues([[when_(d.at), s.id, EXPS[d.exp], d.predict ? '맞음' : '다름', num_(d.wrong, 99), num_(d.sec, 86400)]]);
  if (rid) cache.put('r:' + rid, '1', 21600);
  return { ok: true };
}

/* ===== 미니게임 ===== */
function gameOn_() { return String(sheet_('설정', ['항목', '값']).getRange(3, 2).getDisplayValue()).trim() === '꺼짐' ? 0 : 1; }
/** 한 판의 점수를 적어요. 게임을 꺼도 이미 끝낸 판은 받아요. */
function game_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (!s.on) return { ok: false, code: 'off' };
  if (!Object.prototype.hasOwnProperty.call(GAMES, d.game)) return { ok: false, code: 'bad' };
  const rid = String(d.rid || '').replace(/[^a-z0-9]/g, '').slice(0, 24), cache = CacheService.getScriptCache();
  if (rid && cache.get('g:' + rid)) return { ok: true };
  const sh = sheet_('게임', GAME_HEAD), row = sh.getLastRow() + 1;
  if (row > MAX_ROWS) return { ok: false, code: 'full' };
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  const miss = (Array.isArray(d.miss) ? d.miss : []).slice(0, 12).map(function (x) { return memo_(x).replace(/,/g, ' '); }).filter(String).join(', ');
  sh.getRange(row, 2).setNumberFormat('@');
  sh.getRange(row, 1, 1, 7).setValues([[when_(d.at), s.id, GAMES[d.game], num_(d.score, /^m(fly|sail|surf)$/.test(d.game) ? 9999 : 200), num_(d.hit, 200), num_(d.bad, 200), miss]]);
  if (rid) cache.put('g:' + rid, '1', 21600);
  return { ok: true };
}
/** 순위: 아이디마다 지금까지 가장 높은 점수. 상위 5명과 내 순위만 보내요. */
function rank_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (!s.on) return { ok: false, code: 'off' };
  if (!Object.prototype.hasOwnProperty.call(GAMES, d.game)) return { ok: false, code: 'bad' };
  const on = {}, best = {};
  students_().forEach(function (r) { if (r[2] !== '중지') on[id_(r[0])] = 1; });
  rows_('게임', GAME_HEAD).forEach(function (r) {
    const id = id_(r[1]);
    if (r[2] === GAMES[d.game] && on[id]) best[id] = Math.max(best[id] || 0, Number(r[3]) || 0);
  });
  const all = Object.keys(best).map(function (id) { return { id: id, score: best[id] }; }).sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
  all.forEach(function (x, i) { x.at = i && all[i - 1].score === x.score ? all[i - 1].at : i + 1; });
  return { ok: true, top: all.slice(0, 5), me: all.filter(function (x) { return x.id === s.id; })[0] || null };
}
function adminGame_(d) {
  sheet_('설정', ['항목', '값']).getRange(3, 1, 1, 2).setValues([['미니게임', d.on ? '켜짐' : '꺼짐']]);
  return { ok: true };
}
/** 학생과 게임마다 한 줄: [아이디, 게임, 최고 점수, 한 횟수, {틀린 것: 횟수}] */
function gameSum_() {
  const by = {}, key = {};
  Object.keys(GAMES).forEach(function (k) { key[GAMES[k]] = k; });
  rows_('게임', GAME_HEAD).forEach(function (r) {
    const id = id_(r[1]), g = key[r[2]];
    if (!id || !g) return;
    const o = by[id + '|' + g] = by[id + '|' + g] || [id, g, 0, 0, {}], n = Number(r[3]) || 0;
    o[2] = Math.max(o[2], n); o[3]++;
    String(r[6]).split(', ').filter(String).forEach(function (x) { o[4][x] = (o[4][x] || 0) + 1; });
  });
  return Object.keys(by).map(function (k) { return by[k]; });
}

/* ===== 단원 문제 ===== */
function quiz_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (!s.on) return { ok: false, code: 'off' };
  if (!Object.prototype.hasOwnProperty.call(QUIZ, d.set)) return { ok: false, code: 'bad' };
  const rid = String(d.rid || '').replace(/[^a-z0-9]/g, '').slice(0, 24), cache = CacheService.getScriptCache(), z = QUIZ[d.set];
  if (rid && cache.get('q:' + rid)) return { ok: true };
  const sh = sheet_('문제', QUIZ_HEAD), row = sh.getLastRow() + 1;
  if (row > MAX_ROWS) return { ok: false, code: 'full' };
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  const miss = (Array.isArray(d.miss) ? d.miss : []).map(Number).filter(function (n, i, a) { return n >= 1 && n <= z[1] && n % 1 === 0 && a.indexOf(n) === i; });
  sh.getRange(row, 2).setNumberFormat('@');
  sh.getRange(row, 6).setNumberFormat('@');
  sh.getRange(row, 1, 1, 7).setValues([[when_(d.at), s.id, z[0], num_(d.right, z[1]), z[1], miss.join(', '), num_(d.sec, 86400)]]);
  if (rid) cache.put('q:' + rid, '1', 21600);
  return { ok: true };
}
/** 학생과 묶음마다 한 줄: [아이디, 묶음, 가장 많이 맞힌 수, 푼 횟수, {문제 번호: 틀린 횟수}] */
function quizSum_() {
  const by = {}, key = {};
  Object.keys(QUIZ).forEach(function (k) { key[QUIZ[k][0]] = k; });
  rows_('문제', QUIZ_HEAD).forEach(function (r) {
    const id = id_(r[1]), q = key[r[2]];
    if (!id || !q) return;
    const o = by[id + '|' + q] = by[id + '|' + q] || [id, q, 0, 0, {}];
    o[2] = Math.max(o[2], Number(r[3]) || 0); o[3]++;
    String(r[5]).split(', ').filter(String).forEach(function (x) { o[4][x] = (o[4][x] || 0) + 1; });
  });
  return Object.keys(by).map(function (k) { return by[k]; });
}

/* ===== 어휘 단원평가 ===== */
/** 단원마다 시험지가 열리는 때(문제풀이 수업이 끝나는 시각, 한국 시각). site.js의 TESTS와 같게 둬요. */
const TESTS = ['2027-01-02T16:00:00+09:00', '2027-01-23T16:00:00+09:00', '2027-02-13T16:00:00+09:00', '2027-02-27T16:00:00+09:00'];
/** 때가 되면 그 단원 시험지만 푸는 열쇠를 줘요. 답지를 푸는 B4 열쇠는 알려 주지 않아요. */
function test_(d) {
  const n = Number(d.unit);
  if (!(n >= 1 && n <= TESTS.length && n % 1 === 0)) return { ok: false, code: 'bad' };
  if (Date.now() < Date.parse(TESTS[n - 1])) return { ok: false, code: 'soon' };
  const b = adminBook_();
  if (!b.ok) return b;
  return { ok: true, key: Utilities.computeHmacSha256Signature('test:4-1-' + n, b.key).map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('') };
}

/* ===== 관리자 ===== */
function adminLogin_(d) {
  const cache = CacheService.getScriptCache(), pw = String(sheet_('설정', ['항목', '값']).getRange(2, 2).getDisplayValue()).trim();
  if (pw.length < PW_MIN) return { ok: false, code: 'nopw' };
  const miss = Number(cache.get('miss') || 0);
  if (miss >= 10) return { ok: false, code: 'wait' };
  if (String(d.pw || '').trim() !== pw) { cache.put('miss', String(miss + 1), 600); return { ok: false, code: 'pw' }; }
  cache.remove('miss');
  const token = Utilities.getUuid();
  cache.put('adm:' + token, '1', 21600);
  return { ok: true, token: token };
}
/** 정답 있는 어휘노트를 푸는 열쇠. '설정' 시트 B4 칸에 있어요. 바꾸면 이미 잠근 파일이 열리지 않아요. */
function adminBook_() {
  const key = String(sheet_('설정', ['항목', '값']).getRange(4, 2).getDisplayValue()).trim();
  return /^[0-9a-f]{64}$/.test(key) ? { ok: true, key: key } : { ok: false, code: 'nokey' };
}
function adminOut_(d) { CacheService.getScriptCache().remove('adm:' + d.token); return { ok: true }; }

function adminData_() {
  const keys = Object.keys(EXPS), byName = {};
  keys.forEach(function (k) { byName[EXPS[k]] = k; });
  return {
    ok: true,
    gameOn: gameOn_(), games: gameSum_(), quiz: quizSum_(),
    sheet: SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    students: students_().map(function (r) { return { id: id_(r[0]), name: String(r[1]), on: r[2] !== '중지' ? 1 : 0, made: ms_(r[3]), last: ms_(r[4]) }; }).filter(function (s) { return s.id; }),
    log: logRows_().filter(function (r) { return byName[r[2]]; }).map(function (r) { return [ms_(r[0]), id_(r[1]), byName[r[2]], r[3] === '맞음' ? 1 : 0, Number(r[4]) || 0, Number(r[5]) || 0]; })
  };
}
/** list: [[아이디, 이름 또는 메모], ...] */
function adminAdd_(d) {
  const sh = sheet_('학생', STU_HEAD), have = {}, add = [], skip = [];
  students_().forEach(function (r) { have[id_(r[0])] = 1; });
  (Array.isArray(d.list) ? d.list : []).slice(0, 200).forEach(function (x) {
    const raw = String((x && x[0]) || '').trim(), id = id_(raw);
    if (!id || id !== raw.toLowerCase() || have[id]) { skip.push([raw.slice(0, 30), have[id] ? 'dup' : 'bad']); return; }
    have[id] = 1; add.push([id, memo_(x[1]), '사용', new Date(), '']);
  });
  if (Object.keys(have).length > MAX_STUDENTS) return { ok: false, code: 'full' };
  if (add.length) {
    const row = sh.getLastRow() + 1;
    if (row + add.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), add.length + 50);
    sh.getRange(row, 1, add.length, 2).setNumberFormat('@');
    sh.getRange(row, 1, add.length, 5).setValues(add);
  }
  return { ok: true, added: add.length, skip: skip };
}
function adminSet_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  if (d.name !== undefined) s.sheet.getRange(s.row, 2).setNumberFormat('@').setValue(memo_(d.name));
  if (d.on !== undefined) s.sheet.getRange(s.row, 3).setValue(d.on ? '사용' : '중지');
  return { ok: true };
}
/** 아이디만 지우고 실험 기록은 '기록' 시트에 남겨요. */
function adminDel_(d) {
  const s = findStudent_(d.id);
  if (!s) return { ok: false, code: 'noid' };
  s.sheet.deleteRow(s.row);
  return { ok: true };
}

/* ===== 도우미 ===== */
function locked_(f) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { const r = f(); SpreadsheetApp.flush(); return r; } finally { lock.releaseLock(); }
}
function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(head); s.setFrozenRows(1); }
  return s;
}
function rows_(name, head) {
  const s = sheet_(name, head), n = s.getLastRow() - 1;
  return n > 0 ? s.getRange(2, 1, n, head.length).getValues() : [];
}
function students_() { return rows_('학생', STU_HEAD); }
function logRows_() { return rows_('기록', LOG_HEAD); }
function findStudent_(v) {
  const id = id_(v);
  if (!id) return null;
  const all = students_(), i = all.findIndex(function (r) { return id_(r[0]) === id; });
  return i < 0 ? null : { id: id, row: i + 2, on: all[i][2] !== '중지', sheet: sheet_('학생', STU_HEAD) };
}
/** 아이디: 한글, 영어, 숫자, -, _ 로 2자에서 20자까지. 대문자와 소문자는 같게 봐요. */
function id_(v) { const t = String(v === undefined || v === null ? '' : v).trim().toLowerCase(); return /^[a-z0-9가-힣_][a-z0-9가-힣_-]{1,19}$/.test(t) ? t : ''; }
/** 시트가 수식으로 읽을 수 있는 앞 글자를 빼고 20자까지만 남겨요. */
function memo_(v) { return String(v || '').replace(/[\r\n\t]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, 20); }
/** 인터넷이 끊겨 늦게 온 기록도 실험한 시각으로 적어요. 30일보다 오래됐거나 앞선 시각이면 지금으로 적어요. */
function when_(at) { const n = Number(at), now = Date.now(); return new Date(n > now - 30 * 864e5 && n <= now ? n : now); }
function ms_(v) { const n = v ? new Date(v).getTime() : 0; return n > 0 ? n : 0; }
function num_(v, max) { const n = Math.floor(Number(v)); return n >= 0 ? Math.min(n, max) : 0; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
