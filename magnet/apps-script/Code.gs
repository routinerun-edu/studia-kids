/**
 * 장영실의 자석 실험실: 학생 기록 모으기
 * 구글 시트에서 [확장 프로그램] > [Apps Script]를 열고 이 코드를 붙여 넣은 뒤 웹 앱으로 배포해요.
 * '기록' 시트에는 실험을 끝낼 때마다 한 줄, '한눈에' 시트에는 학생별 완료 현황이 쌓여요.
 * 별명만 받아요. 실명이나 연락처는 받지 않아요.
 */
const EXPS = [
  ['stick', '자석에 붙는 물체 찾기'], ['gap', '공중에 뜬 클립'], ['pole', '자석의 극 찾기'],
  ['push', '밀고 당기는 자석'], ['comp', '나침반을 움직여라'], ['float', '물에 띄운 자석'],
  ['make', '자석이 된 머리핀'], ['life', '생활 속 자석'], ['spy', '극 탐정']
];

function doGet() {
  return ContentService.createTextOutput('자석 실험실 기록 서버가 켜져 있어요.');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const at = EXPS.findIndex(x => x[0] === d.exp);
    if (at < 0) return out_({ ok: false });
    const nick = clean_(d.nick) || '이름 없음';
    const ok = d.predict ? '맞음' : '다름';
    lock.waitLock(20000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    sheet_(ss, '기록', ['시각', '별명', '실험', '예상', '정리하기에서 다시 생각한 횟수', '걸린 시간(초)'])
      .appendRow([new Date(), nick, EXPS[at][1], ok, num_(d.wrong, 99), num_(d.sec, 86400)]);
    const sum = sheet_(ss, '한눈에', ['별명'].concat(EXPS.map(x => x[1])));
    const last = sum.getLastRow();
    const names = last > 1 ? sum.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    let row = names.indexOf(nick) + 2;
    if (row < 2) { sum.appendRow([nick]); row = sum.getLastRow(); }
    sum.getRange(row, at + 2).setValue('완료');
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function sheet_(ss, name, head) {
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(head); s.setFrozenRows(1); }
  return s;
}
/** 수식으로 바뀔 수 있는 글자를 앞에서 떼고 12자까지만 남겨요. */
function clean_(v) { return String(v || '').replace(/[\r\n\t]/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, 12); }
function num_(v, max) { const n = Math.floor(Number(v)); return n >= 0 ? Math.min(n, max) : 0; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
