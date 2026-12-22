/**
 * 장영실의 자석 실험실: 학생 기록 모으기 (자석 실험실 전용)
 * 기록 시트의 [확장 프로그램] > [Apps Script]에 붙여 넣고 웹 앱으로 배포해요.
 * 실험을 끝낼 때마다 '기록' 시트에 한 줄씩 쌓이고, '한눈에' 시트는 수식으로 채워져요.
 * 별명만 받아요. 실명이나 연락처는 받지 않아요.
 * @OnlyCurrentDoc
 */
const EXPS = {
  stick: '자석에 붙는 물체 찾기', gap: '공중에 뜬 클립', pole: '자석의 극 찾기',
  push: '밀고 당기는 자석', comp: '나침반을 움직여라', float: '물에 띄운 자석',
  make: '자석이 된 머리핀', life: '생활 속 자석', spy: '극 탐정'
};
const HEAD = ['시각', '별명', '실험', '예상', '정리하기에서 다시 생각한 횟수', '걸린 시간(초)'];
const MAX_ROWS = 50000;

function doGet() {
  return ContentService.createTextOutput('자석 실험실 기록 서버가 켜져 있어요.');
}

/** ok: 적었어요. bad: 잘못된 기록이라 다시 보내지 않아도 돼요. 둘 다 아니면 학생 화면이 나중에 다시 보내요. */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, bad: 1 }); }
  const nick = clean_(d && d.nick);
  if (!nick || !Object.prototype.hasOwnProperty.call(EXPS, d.exp)) return out_({ ok: false, bad: 1 });
  const id = String(d.id || '').replace(/[^a-z0-9]/g, '').slice(0, 24);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const cache = CacheService.getScriptCache();
    if (id && cache.get(id)) return out_({ ok: true });
    const s = log_();
    if (s.getLastRow() >= MAX_ROWS) return out_({ ok: false });
    s.appendRow([when_(d.at), nick, EXPS[d.exp], d.predict ? '맞음' : '다름', num_(d.wrong, 99), num_(d.sec, 86400)]);
    if (id) cache.put(id, '1', 21600);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function log_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('기록');
  if (!s) { s = ss.insertSheet('기록'); s.appendRow(HEAD); s.setFrozenRows(1); }
  return s;
}
/** 인터넷이 끊겨 늦게 온 기록도 실험한 시각으로 적어요. 30일보다 오래됐거나 앞선 시각이면 지금으로 적어요. */
function when_(at) { const n = Number(at), now = Date.now(); return new Date(n > now - 30 * 864e5 && n <= now ? n : now); }
/** 시트가 수식이나 검색 기호로 읽을 수 있는 글자를 빼고 12자까지만 남겨요. */
function clean_(v) { return String(v || '').replace(/[\s*?~<>=+@'"]+/g, ' ').replace(/^[\s-]+/, '').trim().slice(0, 12); }
function num_(v, max) { const n = Math.floor(Number(v)); return n >= 0 ? Math.min(n, max) : 0; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
