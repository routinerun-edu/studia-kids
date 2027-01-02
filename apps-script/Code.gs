/**
 * 스터디아 왕국 초등 · 서버 (Google Apps Script + 구글 시트)
 *
 * 이 파일은 구글 시트의 [확장 프로그램 > Apps Script]에 붙여 넣어 씁니다.
 * 시트 메뉴 [스터디아 > 1. 처음 설정]을 한 번 실행하면 필요한 탭과 관리자 계정이 만들어져요.
 * 그다음 [배포 > 새 배포 > 웹 앱]으로 배포하고, 나온 주소를 깃허브의 config.js 에 넣으면 끝.
 *
 * 탭 구성
 *   계정  : 학생·관리자 계정 (비밀번호는 솔트 + SHA-256 반복 해시로만 저장, 원문 없음)
 *   기록  : 학생마다 한 줄. 앱 전체 상태(JSON)를 여러 칸에 나눠 저장
 *   승인  : 미션1 숙제검사 확인 내역
 *   조정  : 선생님이 넣은 늦은 체크·추가 포인트·감점
 *   오류  : 학생 폰에서 난 오류가 실시간으로 쌓이는 곳
 *   레이드: 월말 보스 레이드 결과 (한 회 한 줄, 테스트 레이드 포함)
 *   의뢰  : 마스터(선생님)가 코칭 때 주는 의뢰서 (학생·기간마다 한 줄, 내용은 JSON)
 *   편지  : 마스터가 [오늘의 순찰]에서 찍어 준 도장·한마디 (학생·날짜마다 한 줄)
 */

var SERVER_VERSION = '2027.01.02-k49';  // k49: ⛄ 눈싸움 협동 '눈사람 지키기' 친구와 함께(libSnow mode 'coop': 도우미 눈요정 4-친구 수, 장난꾸러기 4, 눈사람 크기 sn·거인 맞힌 수 bd를 서버가 더해요, 이벤트 b·g, 거인 자리 99) · k48: 🏡 나의 집 가구 10종 더(hv 3) · k47: 🏡 나의 집 새 가구 14종(LIB.item·LIB.home, hv 2 = 화면 꽃집에 새 가구 켜기) · k46: 🛋️ 가구 선물 꽃(LIB.furn, 집 가구에만) · k45: ⚫ 오목 33 금지(친구 대국, 검은 돌·흰 돌 모두) + 새로고침과 겹치면 둔 돌이 사라지던 것 고침 · k44: 🌑 월말 레이드를 혼자 하는 레이드로, 매월 25일~말일 (판은 앱에서 돌아요. 요약 board.mr에 학생별 레이드 결과 → 선생님 화면 [현황]) · k43: 🌙 달빛 응원 (도서관 반 꽃 150송이를 채우면 월말 레이드에서 반 전체 공격 +5%, raidMoon_) · k42: ❄️ 눈꽃 골짜기 '친구와 함께' (libSnow: 모이는 판 방 1개·최대 6명, 판장이 시작, 눈요정 AI는 판장 기기가 움직여요, 맞음은 맞는 친구 기기가 정하고 점수는 서버가 더해요 — 캐시만 써요) · k41: ❄️ 눈꽃 골짜기 눈싸움 충전(도서관 기록 sn:{날짜:송이} — 꽃 1송이 = 3판, 하루 2송이까지, 꽃에서 빼요) · k40: 선생님 화면 '📋 도서관 오늘·주간' — adminOverview students[].lib.dd 날마다 도서관 기록(최근 14일: 공부 시간·오늘의 배움·퀴즈·오답 복습·과목별 정답·25분 완주·단원 도장) · k39: 친구 보기(libPres)에 공부 중인 미션 m{i,d,g}을 함께 보내서 열람실 친구 머리 위에 과목·진행이 보여요 · k38: 도서관 '오늘의 건물 미션' 꽃(도서관 기록 bm:{날짜:꽃} — 날마다 배움터 한 곳의 오늘의 배움 퀴즈 4문제 이상이면 하루 한 번 5송이, 열람실 25분 꽃 하루 8송이와 따로) · k37: 선생님 화면에 아이들 도서관 이름(adminOverview students[].lib.nm — 도서관 성장 기록 _nm, 도서관을 한 번 열면 채워져요) + 도서관에서 진짜 이름이 안 보이게(libPubName_: 친구 보기·오목·열람실 랭킹·방명록·libLoad 이름 = 캐릭터 이름 → 도서관에 적은 이름 → '친구', 예전 기록도 아이디로 바꿔 보여요) · k36: 학생 전용 도서관 링크 (계정 19번째 칸 '도서관링크' 열쇠 — libLinkLogin: 링크만 누르면 그 학생으로 들어가요, 비밀번호는 링크에 안 들어가요 / adminLibLinks: 선생님 화면 '🔗 전용 링크' 탭, 없는 학생은 열쇠를 새로 만들어요 / adminLibLinkReset: 링크 바꾸기 — 옛 링크는 바로 막히고, 그 학생이 들어와 있던 기기도 모두 로그아웃) · k35: 도서관 무료 체험 아이디(계정 '체험' 칸 Y) — 랭킹(스터디아 roster·열람실 집중·오목 빨리 이기기)에 안 올라가고, 도서관 기록(꽃·성장)은 서버에 남기지 않아요(나가면 처음으로). '도서관 무료 체험' 신청서로 발급하면 자동 Y, 선생님 화면 학생 계정에서 켜고 끄기(adminSetTrial). login·load에 trial · k34: 신청서 → 아이디·비번 발급 ('신청' 탭, applySubmit: 로그인 없이 보호자가 신청서 보냄 — 보호자 동의 체크 필수, 같은 연락처 하루 1번·전체 1시간 30건까지 / adminApplies·adminApplyIssue·adminApplySet: 선생님 화면 '📝 신청자' 탭에서 보고 버튼 하나로 계정 발급, 보호자 동의일 = 신청한 날, 메모에 '신청#번호') · k33: 숲속 책알 키즈 쪽(새 함수만: bookEggTake — 도서관이 만든 책알을 받아 '도서관' 탭 bk.sent +1, '책알' 탭에 번호 기록 / bookEggHatch — 부화할 때 서버가 펫을 뽑아 '책알' 탭에 적음(반딧불 사슴·나무 정령 = 힐 펫) / adminBookEggs — 선생님 화면 학생별 조각·책알·펫). lib 함수는 그대로 · k32: 숲속 책알 조각(libBook_: '도서관' 탭 기록 bk — 한 주 25분 완주 10번마다 조각 1, 지난주 집중 순위 1~3등 +1, 한 주 최대 2, 조각 3 = 책알; libLoad·libSave가 계산, load의 lib 요약에 bkPc·bkReady. 부화·펫은 키즈) · k31: 오목 정자 — 오늘의 '빨리 이기기' 랭킹(libOmRec·libOmRank, 초보·중수·고수·친구 대국, 날마다 새로, 학생마다 가장 빠른 기록 하나, 스크립트 속성 'omr:날짜'), 친구 대국은 서버가 첫 수부터 이긴 수까지 시간을 재서 기록, 연습 친구와 두는 판도 다른 친구에게 '대국 중'으로 보이게(libOmJoin bot), 오늘 1등 표시(친구 보기 look.o는 서버가 1등 명단으로 확인) · k29: 열람실 이번 주 집중 랭킹(libRoomRank: '도서관' 탭 25분 완주 g를 월~일로 더해요, 하루 4번까지, 연습 친구 1명 가운데쯤, 1~3등과 내 앞뒤 한 명만, 반 함께 목표 학생 수×5, 60초 캐시) · k28: 햇살 마을 깃털 우체국 친구 쪽지('쪽지' 탭, kidNotes·kidNote: 정해진 응원 문장 8개·스티커 6개만, 하루 3통, 캐릭터 이름만 / adminKidNotes·adminKidNoteHide: 선생님 화면 '🕊️ 친구 쪽지') · k27: 도서관 친구 서로 보기(libPres, 같은 장소 친구 위치·모습·스티커, 서버 전체 동시 15명) · 오목 정자 사람끼리 대전(libOmList·libOmJoin·libOmGet·libOmMove·libOmLeave, 4판) · 꽃집 '내 꾸미기'·'집 가구'(LIB.item, own) — 모두 캐시만 쓰고 시트·설정은 안 읽어요(토큰은 10분 캐시) · k26: 선생님이 도서관 한마디·방명록에 하트 같은 스티커 반응(adminNoteReact, '도서관한마디' 탭 '반응'·'반응시각' 칸) → 학생 '내가 남긴 한마디'·방명록에 보여요 · k25: 도서관 '마스터에게 한마디'(학생 → 선생님, 스티커+글, 선생님 답장)·열람실 방명록(날짜·시간 자동, 같이 보는 게시판) — '도서관한마디' 탭, libNotes·libNote·libNoteDel, adminNotes·adminNoteReply·adminNoteHide, 고운 말 거르기(서버·화면 둘 다), 하루 한마디 5번·방명록 5번 · k24: 주간·월간 보스 다시 도전 기회 — 정식 도전을 다 쓰고도 못 잡은 아이는 그 기간(raid-engine C.solo.again.pids) 정식 1번 더 ('보스기록' 탭 '추가' 칸 B), 시간 멈추기 설정(C.solo.frz, 앱에서만) · k23: 도서관 오류 기록 — '도서관오류' 탭, libErr(로그인 없이도 받음: 자동 기록·학생 신고), adminLibErr·adminLibErrDone(선생님 화면 '🛠️ 도서관 오류' 탭, 확인 표시), 보호자 링크(parent)에 그 아이 기록(libErr, 최근 30일) · k22: 월말 보스 레이드 2027년 1월부터 밤 9시 30분(raid-engine C.hourFrom, 분 단위 지원, 12/26은 밤 10시) · k21: 스터디아 ↔ 도서관 연계 — libLoad에 오늘 공부 계획(plan: 과목·체크 여부·학생이 고른 큰 묶음) → 도서관 '🌙 스터디아 퀘스트', 도서관 기록에 퀘스트 완료(sq, 하루 3번)·단원 도장(us, 하루 2번) → 궁극기 게이지, 보호자 링크(parent)에 도서관 공부 기록(lib: 25분 집중·단원 도장·과목별 정답률·다시 볼 문제·스터디아 퀘스트, 게임 기록은 빼요) · k20: 선생님 화면 '🌙 도서관' 칸용 요약(adminOverview students[].lib: 레벨·이번 주 공부 시간·오늘의 배움·완료 단원·첫 시도 정답률·오답 복습) · k19: 도서관 성장 기록 저장('도서관' 탭 '성장' 칸, libGrLoad·libGrSave: 경험치·퀘스트·별빛 보석·정원·도장·지식의 조각, 게임 안에서만 씀) · k18: 도서관 요약에 오늘 25분 완주 수(day·td) 추가 (안내만, 자동 체크 없음) · k17: 밤의 공부 마을(3D 도서관) 연결 — '도서관' 탭, libLoad·libSave, load에 lib 요약(쿠키·알 부화 점수·게이지 충전 횟수) · k16: 선생님이 캐릭터 이름 바꾸기(계정 '캐릭터명' 칸, adminSetName, 저장할 때마다 그 이름으로 맞춤, load·roster에 cname) · k15: 시트가 날짜 칸을 날짜로 바꿔 둔 줄도 읽게 고침(가호 승인·조정·보스 기록), 학생이 그날 아직 안 열었어도 가호가 들어감, 선생님 화면 조정 내역에 가호 포함·최신순(ts) · k14: 선생님 설정 CFG(새 기능 공개 범위·깜짝 협동 이벤트 날짜·월말 레이드 날짜 옮기기/쉬기, adminCfg), 조정 종류 🥚 알 부화(egg)·🍪 쿠키(cookie), 선생님 화면에 펫·던전·주간/월간 보스 기록 · k13: 마스터의 편지('편지' 탭, adminStamp·adminStampDelete, load·roster에 ml) · k12: 마스터의 의뢰서('의뢰' 탭, 계정 '코칭' 요일 칸, adminQuest·adminSetCoach, 착용 장식 wear) · k11: 왕국 4구역 해금(계정 '구역' 칸, adminSetZone)·과목별/펫 랭킹 데이터(roster sp·v1)·보호자 링크 id·던전 요약 · k10: 주간·월간 보스 공부 달성률 공격력·하루 정식 2번 · k9: 혼자 하는 주간·월간 보스 반 랭킹 (bossSubmit, roster.sb) · k8: 월말 보스 레이드
var TZ = 'Asia/Seoul';
var CHUNK = 45000;            // 시트 한 칸 최대 50,000자라 45,000자씩 나눠 저장
var MAX_CHUNKS = 40;          // 학생 한 명 최대 약 1.8MB
var HASH_ROUNDS = 500;
var TOKEN_DAYS = 60;
var ERROR_ROWS_MAX = 5000;

var SHEETS = {
  acc:  { name: '계정', head: ['아이디', '이름', '역할', 'salt', 'hash', '보호자코드', '사용', '만든날', '마지막접속', '토큰버전', '메모', '보호자동의일', 'EBS', 'M1', '구역', '코칭', '캐릭터명', '체험', '도서관링크'] },
  st:   { name: '기록', head: ['아이디', 'rev', '저장시각', '요약', '비공개', '상태1'] },
  ap:   { name: '승인', head: ['아이디', '날짜', '승인시각', '승인자'] },
  adj:  { name: '조정', head: ['아이디', '날짜', '종류', '체크', '과목', '점수', '사유', '시각', '선생님', '번호'] },
  err:  { name: '오류', head: ['시각', '아이디', '버전', '화면', '탭', '내용', '스택', '기기'] },
  raid: { name: '레이드', head: ['레이드', '끝난시각', '테스트', '결과', '깎은%', '참가', '최다딜러', '막타', '응원왕', '보스체력', '친구별(아이디:데미지:응원)'] },
  ml:   { name: '편지', head: ['아이디', '날짜', '도장', '한마디', '시각', '선생님', '번호'] },
  mq:   { name: '의뢰', head: ['아이디', '시작', '마감', '내용', '만든시각', '선생님', '번호'] },
  lib:  { name: '도서관', head: ['아이디', '저장시각', '기록', '성장'] },
  note: { name: '도서관한마디', head: ['시각', '종류', '아이디', '이름', '닉네임', '스티커', '내용', '답장', '답장시각', '숨김', '반응', '반응시각'] },
  lerr: { name: '도서관오류', head: ['시각', '아이디', '이름', '기기', '구분', '종류', '장소', '근처', 'x', 'z', '내용', '버전', '브라우저', '닉네임', '확인'] },
  kn:   { name: '쪽지', head: ['시각', '보낸아이디', '보낸캐릭터', '받는아이디', '받는캐릭터', '문장', '스티커', '숨김'] },
  bke:  { name: '책알', head: ['시각', '아이디', '번호', '받은시각', '부화시각', '펫'] },
  apl:  { name: '신청', head: ['시각', '번호', '종류', '아이이름', '학년', '보호자이름', '연락처', '하고싶은말', '보호자동의', '상태', '아이디', '발급시각', '선생님', '메모'] },
  boss: { name: '보스기록', head: ['시각', '아이디', '이름', '종류', '기간', '날짜', '점수', '데미지', '슬라임', '회피', '하트', '남은초', '처치', '에너지', '추가'] }
};
var A = { id: 0, name: 1, role: 2, salt: 3, hash: 4, code: 5, active: 6, created: 7, last: 8, tv: 9, memo: 10, consent: 11, ebs: 12, m1: 13, zone: 14, coach: 15, cname: 16, trial: 17, lk: 18 };  // lk(k36): 학생 전용 도서관 링크 열쇠  // cname: 선생님이 바꿔 준 캐릭터 이름 (빈칸 = 아이가 만든 이름 그대로)
  // coach: 코칭 요일 숫자 (0=일 1=월 … 6=토, 예: '14' = 월·목)  // zone: 왕국 구역 1~4 (빈칸 = 1구역, 선생님이 [해금]으로 올림)
  // m1: 히든미션(미션1) '주 횟수x점수' 예: 2x3, 1x6 (빈칸 = 2x3, 예전 숫자 5·10 = 주 2회)  // ebs: on 매일 / wd 평일만 / off 안 보임 / 빈칸 = 앱 기본값
/* 초등판 점수표 (game-data.js 와 같게 유지) */
var ACT = { math: { pt: 5, s: 'm' }, eng: { pt: 5, s: 'e' }, kor: { pt: 3, s: 'k' }, ebs: { pt: 3, s: 'b' }, m1: { pt: 3, s: 'w' }, m2: { pt: 1, s: 'w' }, school: { pt: 1, s: 'w' }, book: { pt: 1, s: 'r' }, clean: { pt: 1, s: '' }, bag: { pt: 1, s: '' },
  z2a: { pt: 3, s: 'm' }, z2b: { pt: 3, s: 'e' }, z3a: { pt: 4, s: 'm' }, z3b: { pt: 4, s: 'b' }, z3c: { pt: 4, s: 'k' }, z4a: { pt: 5, s: 'm' }, z4b: { pt: 5, s: 'k' }, z4c: { pt: 5, s: 'b' }, z4d: { pt: 5, s: 'e' } };  // z*: 구역 퀘스트
var SUBJ_KEYS = ['m', 'e', 'k', 'b', 'r', 'w'];

/* ===================== 시트 메뉴 ===================== */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('스터디아')
    .addItem('1. 처음 설정 (탭 + 관리자 계정)', 'setupMenu')
    .addItem('관리자 비밀번호 다시 정하기', 'resetAdminMenu')
    .addItem('오류 탭 비우기', 'clearErrorsMenu')
    .addToUi();
}

function setupMenu() {
  var ui = SpreadsheetApp.getUi();
  ensureSheets_();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  var r1 = ui.prompt('관리자 아이디', '선생님이 쓸 로그인 아이디 (영문·숫자, 예: teacher)', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var id = normId_(r1.getResponseText());
  if (!id) { ui.alert('아이디는 영문 소문자·숫자·_ 3~20자로 해 주세요.'); return; }
  var r2 = ui.prompt('관리자 비밀번호', '8자 이상. 이 창을 닫으면 어디에도 원문이 남지 않아요.', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var pw = r2.getResponseText();
  if (pw.length < 8) { ui.alert('비밀번호는 8자 이상으로 해 주세요.'); return; }
  var found = findAccount_(id);
  if (found) { ui.alert('이미 있는 아이디예요. [관리자 비밀번호 다시 정하기]를 쓰세요.'); return; }
  addAccount_(id, '선생님', 'admin', pw, '');
  ui.alert('준비 완료!\n\n이제 [배포 > 새 배포 > 웹 앱]을 눌러\n- 다음 사용자로 실행: 나\n- 액세스 권한: 모든 사용자\n로 배포하고, 나온 웹 앱 주소를 config.js 에 넣어 주세요.');
}

function resetAdminMenu() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('관리자 아이디', '비밀번호를 바꿀 관리자 아이디', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var f = findAccount_(normId_(r1.getResponseText()));
  if (!f || f.row[A.role] !== 'admin') { ui.alert('관리자 계정을 찾지 못했어요.'); return; }
  var r2 = ui.prompt('새 비밀번호', '8자 이상', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  if (r2.getResponseText().length < 8) { ui.alert('8자 이상으로 해 주세요.'); return; }
  setPassword_(f, r2.getResponseText());
  ui.alert('바꿨어요. 다른 기기의 로그인은 모두 풀립니다.');
}

function clearErrorsMenu() {
  var sh = sheet_('err');
  if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
}

/* ===================== 웹 앱 입구 ===================== */
function doGet() {
  return json_({ ok: true, app: 'studia-kids', version: SERVER_VERSION, time: new Date().toISOString() });
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var fn = ROUTES[body.action];
    if (!LIBMP_LIGHT[body.action]) applyCfgMR_();  // k27: 친구 보기·오목 주고받기는 설정(Properties)을 읽지 않아요 (하루 읽기 한도 아끼기)
    if (!fn) return json_({ ok: false, error: '알 수 없는 요청이에요', code: 'bad_action' });
    var out = fn(body) || {};
    out.ok = true;
    return json_(out);
  } catch (err) {
    var code = err && err.rrCode ? err.rrCode : 'server';
    if (code === 'server') {
      try { appendError_({ id: 'server', ver: SERVER_VERSION, page: 'Code.gs', tab: body.action || '', msg: String(err && err.message || err), stack: String(err && err.stack || '') }); } catch (x) {}
    }
    return json_({ ok: false, error: err && err.rrCode ? err.message : '서버 오류가 났어요. 잠시 후 다시 해 주세요', code: code });
  }
}

var ROUTES = {
  ping: function () { return { version: SERVER_VERSION }; },
  login: login_,
  libLinkLogin: libLinkLogin_,
  adminLibLinks: adminLibLinks_,
  adminLibLinkReset: adminLibLinkReset_,
  libLoad: libLoad_,
  libRoomRank: libRoomRank_,
  libPres: libPres_,
  libOmList: libOmList_,
  libOmJoin: libOmJoin_,
  libOmGet: libOmGet_,
  libOmMove: libOmMove_,
  libOmLeave: libOmLeave_,
  libSnow: libSnow_,
  libOmRec: libOmRec_,
  libOmRank: libOmRank_,
  libSave: libSave_,
  libGrLoad: libGrLoad_,
  libGrSave: libGrSave_,
  libErr: libErr_,
  adminLibErr: adminLibErr_,
  adminLibErrDone: adminLibErrDone_,
  libNotes: libNotes_,
  libNote: libNote_,
  libNoteDel: libNoteDel_,
  adminNotes: adminNotes_,
  adminNoteReply: adminNoteReply_,
  adminNoteHide: adminNoteHide_,
  adminNoteReact: adminNoteReact_,
  kidNotes: kidNotes_,
  bookEggTake: bookEggTake_,
  bookEggHatch: bookEggHatch_,
  adminBookEggs: adminBookEggs_,
  applySubmit: applySubmit_,
  adminSetTrial: adminSetTrial_,
  adminApplies: adminApplies_,
  adminApplyIssue: adminApplyIssue_,
  adminApplySet: adminApplySet_,
  kidNote: kidNote_,
  adminKidNotes: adminKidNotes_,
  adminKidNoteHide: adminKidNoteHide_,
  load: load_,
  save: save_,
  savePrivate: savePrivate_,
  roster: roster_,
  parent: parent_,
  changePassword: changePassword_,
  logError: logError_,
  adminOverview: adminOverview_,
  adminCreate: adminCreate_,
  adminReset: adminReset_,
  adminSetActive: adminSetActive_,
  adminDelete: adminDelete_,
  adminRename: adminRename_,
  adminApprove: adminApprove_,
  adminStudent: adminStudent_,
  adminAdjust: adminAdjust_,
  adminAdjustDelete: adminAdjustDelete_,
  adminConsent: adminConsent_,
  adminSetEbs: adminSetEbs_,
  adminSetM1: adminSetM1_,
  adminSetZone: adminSetZone_,
  adminSetName: adminSetName_,
  adminSetCoach: adminSetCoach_,
  adminQuest: adminQuest_,
  adminQuestDelete: adminQuestDelete_,
  adminCfg: adminCfg_,
  adminStamp: adminStamp_,
  adminStampDelete: adminStampDelete_,
  raidJoin: raidJoin_,
  raidSync: raidSync_,
  adminRaid: adminRaid_,
  bossSubmit: bossSubmit_,
  adminClearErrors: function (b) { auth_(b, 'admin'); clearErrorsMenu(); return {}; }
};

/* ===================== 학생 ===================== */
function login_(b) {
  var id = normId_(b.id);
  var cache = CacheService.getScriptCache();
  var failKey = 'fail:' + id;
  var fails = Number(cache.get(failKey) || 0);
  if (fails >= 8) fail_('비밀번호를 여러 번 틀렸어요. 10분 뒤에 다시 해 주세요', 'locked');
  var f = id && findAccount_(id);
  if (!f || !checkPassword_(f.row, String(b.pw || ''))) {
    cache.put(failKey, String(fails + 1), 600);
    fail_('아이디나 비밀번호가 맞지 않아요', 'login');
  }
  if (!isActive_(f.row)) fail_('사용이 멈춘 계정이에요. 선생님께 물어봐 주세요', 'inactive');
  cache.remove(failKey);
  sheet_('acc').getRange(f.rowNo, A.last + 1).setValue(new Date());
  return { token: makeToken_(f.row), id: id, name: f.row[A.name], role: f.row[A.role], parentCode: f.row[A.code], trial: isTrial_(f.row) ? 1 : 0 };
}

function load_(b) {
  var u = auth_(b);
  var rec = readState_(u.id);
  return {
    id: u.id, name: u.row[A.name], parentCode: u.row[A.code],
    state: rec ? rec.state : null, rev: rec ? rec.rev : 0,
    priv: rec ? rec.priv : null, approved: approvedDates_(u.id), adj: adjList_(u.id), ebs: String(u.row[A.ebs] || ''), m1: m1Plan_(u.row[A.m1]).p, m1w: m1Plan_(u.row[A.m1]).n, zone: zoneOf_(u.row), mq: mqList_(u.id), ml: mlList_(u.id), coach: coachOf_(u.row), cname: cnameOf_(u.row), cfg: cfg_(), lib: libSummary_(u.id), trial: isTrial_(u.row) ? 1 : 0
  };
}

function save_(b) {
  var u = auth_(b, 'student');
  if (typeof b.state !== 'string' || b.state.length > CHUNK * MAX_CHUNKS) fail_('저장할 기록이 너무 커요. 선생님께 알려 주세요', 'too_big');
  var st = JSON.parse(b.state);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var prev = readState_(u.id, true);
    var approved = approvedDates_(u.id);
    var adj = adjList_(u.id);
    applyApprovals_(st, approved, m1Plan_(u.row[A.m1]).p);
    applyAdj_(st, adj);
    var cn = cnameOf_(u.row);
    if (cn && st.char) st.char.name = cn;  // 선생님이 바꿔 준 이름: 옛 이름이 남은 기기에서 저장해도 새 이름으로
    var rev = Math.max(Number(b.rev) || 0, prev ? prev.rev + 1 : 1);
    st.rev = rev;
    writeState_(u.id, st, rev, prev ? prev.rowNo : 0, prev ? prev.privRaw : '');
    return { rev: rev, approved: approved, adj: adj, savedAt: new Date().toISOString() };
  } finally { lock.releaseLock(); }
}

function savePrivate_(b) {
  var u = auth_(b, 'student');
  var raw = JSON.stringify(b.priv || {});
  if (raw.length > CHUNK) fail_('남긴 말이 너무 많아요', 'too_big');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var prev = readState_(u.id, true);
    if (prev) sheet_('st').getRange(prev.rowNo, 5).setValue(raw);
    else writeState_(u.id, { logs: {} }, 0, 0, raw);
  } finally { lock.releaseLock(); }
  return {};
}

function changePassword_(b) {
  var u = auth_(b);
  if (!checkPassword_(u.row, String(b.oldPw || ''))) fail_('지금 비밀번호가 맞지 않아요', 'login');
  var pw = String(b.newPw || '');
  if (pw.length < 6) fail_('새 비밀번호는 6자 이상으로 해 주세요', 'weak');
  var row = setPassword_(u, pw);
  return { token: makeToken_(row) };
}

/** 랭킹용: 모든 학생의 이름·색·왕국·하루 점수만 (감정·기록 내용은 안 보냄) */
function roster_(b) {
  var u = auth_(b);
  var cache = CacheService.getScriptCache();
  var mine = u.role === 'student' ? approvedDates_(u.id) : [];
  var myAdj = u.role === 'student' ? adjList_(u.id) : [];
  var myEbs = String(u.row[A.ebs] || ''), myM1 = m1Plan_(u.row[A.m1]);
  var myMq = u.role === 'student' ? mqList_(u.id) : [], myMl = u.role === 'student' ? mlList_(u.id) : [];
  var hit = cache.get('roster');
  if (hit) return { students: JSON.parse(hit), approved: mine, adj: myAdj, ebs: myEbs, m1: myM1.p, m1w: myM1.n, zone: zoneOf_(u.row), mq: myMq, ml: myMl, coach: coachOf_(u.row), cname: cnameOf_(u.row), mr: raidBrief_(), sb: soloBrief_(), cfg: cfg_(), cached: true };
  var since = dayKey_(-62);
  var out = {}, trial = trialIds_();  // k35: 체험 아이디는 랭킹에 안 올라가요
  eachState_(function (id, sum) {
    if (!sum || !sum.char || trial[id]) return;
    var daily = {};
    Object.keys(sum.daily || {}).forEach(function (k) { if (k >= since) { daily[k] = { r: sum.daily[k].r || 0, dm: sum.daily[k].dm || 0 }; if (sum.daily[k].sp) daily[k].sp = sum.daily[k].sp; } });  // dm: 반 협동 레이드 합산용, sp: 과목별 점수(과목 랭킹)
    out[id] = { char: { name: sum.char.name, color: sum.char.color, kingdom: sum.char.kingdom, job: sum.char.job, animal: sum.char.animal || '', wear: sum.char.wear || null }, daily: daily, board: sum.board || null, lobby: sum.lobby || null, v1: sum.v1 || null };  // v1: 구역·펫 랭킹, lobby: 깜짝 협동 이벤트 대기실에 들어온 날
  });
  try { cache.put('roster', JSON.stringify(out), 30); } catch (x) {}
  return { students: out, approved: mine, adj: myAdj, ebs: myEbs, m1: myM1.p, m1w: myM1.n, zone: zoneOf_(u.row), mq: myMq, ml: myMl, coach: coachOf_(u.row), cname: cnameOf_(u.row), mr: raidBrief_(), sb: soloBrief_(), cfg: cfg_() };
}

/* ===================== 월말 보스 레이드 =====================
 * 엔진(MR)은 이 파일 맨 아래 사본 (raid-engine.js 와 같음). 전투 상태는 시트가 아니라 서버 캐시에 둬서 빨라요.
 * 12/26 첫 회부터 '혼자 하는 레이드'(MR.C.mraid.on)라 판은 앱에서 돌고, 아래 raidJoin·raidSync는 여럿이 하는 방식으로 되돌릴 때만 써요.
 * (여럿이 할 때) 앱은 raidJoin 한 번, 그다음 2초마다 raidSync(내가 쓴 스킬·이모티콘을 보내고 보스·친구·소식을 받음).
 * 끝나면 결과 한 줄을 '레이드' 탭에 남겨요. 테스트 레이드는 선생님 화면에서 열고(아이디가 test로 시작하는 계정만, 또는 모두) 보상이 없어요. */
function raidTest_() {
  var raw = PropertiesService.getScriptProperties().getProperty('MR_TEST');
  if (!raw) return null;
  var t = JSON.parse(raw);
  return Date.now() < t.close ? t : null;
}
/** 지금 열린 레이드(테스트 먼저) */
function raidCur_() { return raidTest_() || MR.live(Date.now()); }
/** 앱·랭킹용 짧은 안내: 다음 정기 레이드 + 열린 테스트 레이드 */
function raidBrief_() {
  var n = MR.next(Date.now()), t = raidTest_();
  return { next: n, test: t ? { id: t.id, t0: t.t0, lb: t.lb, be: t.be, close: t.close, all: !!t.all, boss: t.boss } : null };
}
function raidGet_(I) {
  var hit = CacheService.getScriptCache().get('mr:' + I.id);
  return hit ? JSON.parse(hit) : MR.create(I);
}
function raidPut_(R) { CacheService.getScriptCache().put('mr:' + R.id, JSON.stringify(R), 21600); }
/** 학생 한 명의 요약 칸만 읽어서 에너지 계산 */
function raidEnergy_(id, I) {
  var sh = sheet_('st'), last = sh.getLastRow();
  if (last < 2) return { en: 0, fav: '', sum: null };
  var rs = sh.getRange(2, 1, last - 1, 4).getValues();
  for (var i = 0; i < rs.length; i++) if (String(rs[i][0]) === id) {
    var sum = null; try { sum = rs[i][3] ? JSON.parse(rs[i][3]) : null; } catch (x) {}
    var day = I.test ? dayKey_(0) : I.day;
    var e = MR.energy(sum && sum.daily, day.slice(0, 7) + '-01', day);
    e.sum = sum; return e;
  }
  return { en: 0, fav: '', sum: null };
}
/** 🌙 달빛 응원: 도서관 '반 꽃 목표'를 채웠으면 true. 레이드 중에 채워도 1분 안에 켜져요 (libClass_가 1분 캐시) */
function raidMoon_() { try { return libClass_() >= LIB.classGoal; } catch (x) { return false; } }
function raidLock_() { var l = LockService.getDocumentLock() || LockService.getScriptLock(); l.waitLock(8000); return l; }
function raidJoin_(b) {
  var u = auth_(b, 'student');
  var I = raidCur_();
  if (!I) fail_('지금은 레이드 시간이 아니에요', 'mr_closed');
  if (I.test && !I.all && !/^test/.test(u.id)) fail_('테스트 레이드는 아이디가 test로 시작하는 계정만 들어갈 수 있어요', 'mr_test');
  var e = raidEnergy_(u.id, I), c = (e.sum && e.sum.char) || {};
  if (!c.name) fail_('캐릭터를 먼저 만들어요', 'mr_char');
  var moon = raidMoon_();
  var lock = raidLock_();
  try {
    var now = Date.now(), R = raidGet_(I);
    MR.step(R, now);
    MR.join(R, { id: u.id, n: c.name, c: c.color, a: c.animal, j: c.job, en: e.en, fav: e.fav }, now);
    if (moon) MR.moon(R);
    raidPut_(R);
    CacheService.getScriptCache().put('mrok:' + I.id + ':' + u.id, '1', 21600);
    return { v: MR.view(R, u.id, 0, now) };
  } finally { lock.releaseLock(); }
}
function raidSync_(b) {
  var t = verifyToken_(b.token), I = raidCur_();
  if (!I || String(b.id || '') !== I.id) {
    var hit = b.id && CacheService.getScriptCache().get('mr:' + b.id);  // 끝난 레이드 결과는 밤 12시 뒤에도 잠깐 볼 수 있게
    if (hit) { var old = JSON.parse(hit); return { v: MR.view(old, t.id, Number(b.since) || 0, Date.now()) }; }
    fail_('레이드가 닫혔어요', 'mr_closed');
  }
  var cache = CacheService.getScriptCache();
  if (!cache.get('mrok:' + I.id + ':' + t.id)) fail_('레이드에 다시 들어와 주세요', 'mr_join');
  var en = null;  // 레이드 중에 공부 체크를 하면 30초 안에 에너지(공격력)가 올라가요
  if (b.recheck && !cache.get('mrrc:' + t.id)) { cache.put('mrrc:' + t.id, '1', 30); en = raidEnergy_(t.id, I).en; }
  var moon = raidMoon_();
  var lock = raidLock_();
  try {
    var now = Date.now(), R = raidGet_(I), off = now - (Number(b.now) || now);
    if (Math.abs(off) > 600000) off = 0;
    MR.step(R, now);
    if (!R.P[t.id]) fail_('레이드에 다시 들어와 주세요', 'mr_join');
    if (moon) MR.moon(R);
    if (en != null) MR.recharge(R, t.id, en);
    var out = [];
    (b.acts || []).slice(0, 40).forEach(function (a) {
      var at = Math.min(now, (Number(a.t) || now) + off);
      out.push(MR.act(R, t.id, { k: String(a.k || ''), e: a.e, to: a.to ? String(a.to) : '', t: at }, now) ? 1 : 0);
    });
    if (!out.length) R.P[t.id].seen = now;
    MR.step(R, now);
    var save = R.ph === 'end' && !R.saved;
    if (save) R.saved = 1;
    raidPut_(R);
    if (save) raidRecord_(R);
    return { v: MR.view(R, t.id, Number(b.since) || 0, now), ok: out };
  } finally { lock.releaseLock(); }
}
function raidRecord_(R) {
  try {
    var r = R.res || {}, L = Object.keys(R.P).map(function (k) { var p = R.P[k]; return p.id + ':' + p.dm + ':' + p.ch; }).join(' ');
    sheet_('raid').appendRow([R.id, new Date(), R.test ? 'Y' : '', r.win ? '처치' : '도망', r.pct || 0, r.n || 0, r.top ? r.top.n + ' (' + r.top.d + ')' : '', r.last ? r.last.n : '', r.cheer ? r.cheer.n + ' (' + r.cheer.d + ')' : '', R.max, L]);
  } catch (x) {}
}
/* ===================== 혼자 하는 주간·월간 보스 (v0.3) =====================
 * 판은 앱에서 돌고, 정식 도전(하루 1번)이 끝나면 점수만 여기로 보내요. '보스기록' 탭에 한 줄씩 쌓이고,
 * 그 주(월~일)·그 달(1일~레이드 전날) 아이별 최고 점수로 반 랭킹을 만들어요. 점수가 그 아이 공부 에너지로 낼 수 있는 한도를 넘으면 받지 않아요. */
function soloSum_(id) {
  var sh = sheet_('st'), last = sh.getLastRow();
  if (last < 2) return null;
  var rs = sh.getRange(2, 1, last - 1, 4).getValues();
  for (var i = 0; i < rs.length; i++) if (String(rs[i][0]) === id) { try { return rs[i][3] ? JSON.parse(rs[i][3]) : null; } catch (x) { return null; } }
  return null;
}
function soloRows_() {
  var sh = sheet_('boss'), last = sh.getLastRow();
  return last < 2 ? [] : sh.getRange(2, 1, last - 1, Math.min(SHEETS.boss.head.length, sh.getMaxColumns())).getValues();   /* 옛 시트는 '추가' 칸이 없을 수 있어요 (k24) */
}
function soloBrief_() {
  var cache = CacheService.getScriptCache(), hit = cache.get('sb');
  if (hit) return JSON.parse(hit);
  var day = dayKey_(0), out = {}, rows = soloRows_();
  var prevDay = { w: MR.addDay(day, -7), m: MR.addDay(day.slice(0, 7) + '-01', -1) };  // 지난주·지난달 (상 주기용)
  ['w', 'm', 'pw', 'pm'].forEach(function (key) {
    var k = key.slice(-1), P = MR.soloPeriod(k, key.length > 1 ? prevDay[k] : day), best = {};
    rows.forEach(function (r) {
      if (String(r[3]) !== k || String(r[4]) !== P.pid) return;
      var id = String(r[1]), sc = Number(r[6]) || 0, b = best[id];
      if (!b) b = best[id] = { id: id, n: String(r[2]), s: 0, sp: 0, dg: 0, w: 0 };
      b.s = Math.max(b.s, sc); b.sp = Math.max(b.sp, Number(r[8]) || 0); b.dg = Math.max(b.dg, Number(r[9]) || 0); if (String(r[12]) === 'Y') b.w = 1;
    });
    out[key] = { pid: P.pid, open: P.open, list: Object.keys(best).map(function (id) { return best[id]; }).sort(function (a, b) { return b.s - a.s; }) };
  });
  /* 이번 달 뱃지: 정식 도전으로 잡은 주간 보스 🏅·월간 보스 🏆 (기간마다 1개) */
  var bg = {}, seen = {}, mk = day.slice(0, 7);
  rows.forEach(function (r) {
    if (String(r[12]) !== 'Y' || dstr_(r[5]).slice(0, 7) !== mk) return;
    var id = String(r[1]), k = String(r[3]), key = id + '|' + r[4]; if (seen[key]) return; seen[key] = 1;
    var g = bg[id] = bg[id] || { n: String(r[2]), w: 0, m: 0 }; g[k === 'm' ? 'm' : 'w']++;
  });
  out.bg = { mk: mk, by: bg };
  try { cache.put('sb', JSON.stringify(out), 60); } catch (x) {}
  return out;
}
function bossSubmit_(b) {
  var u = auth_(b, 'student');
  var kind = b.kind === 'm' ? 'm' : 'w', day = dayKey_(0), P = MR.soloPeriod(kind, day);
  if (String(b.pid || '') !== P.pid || !P.open) fail_('보스 기간이 바뀌어서 이번 기록은 올리지 못했어요', 'sb_period');
  var sum = soloSum_(u.id), c = (sum && sum.char) || {};
  var E = MR.soloEnergy(sum && sum.daily, P, day);
  var n = function (k, mx) { return Math.max(0, Math.min(mx, Math.floor(Number(b[k]) || 0))); };
  var cap = MR.soloCap(kind, E.en), K = MR.C.solo[kind];
  if (Number(b.dm) > cap) fail_('점수가 이상해서 받지 않았어요', 'sb_cap');
  var s = MR.score({ ko: 0 }, { dm: n('dm', cap), sp: n('sp', 80), dg: n('dg', 30), h: n('h', MR.C.hearts) }, n('sec', K.min * 60) * 1000);
  if (s.score > cap) fail_('점수가 이상해서 받지 않았어요', 'sb_cap');
  var lock = raidLock_();
  try {
    var mine = soloRows_().filter(function (r) { return String(r[1]) === u.id && String(r[3]) === kind && String(r[4]) === P.pid; });
    var dup = mine.filter(function (r) { return dstr_(r[5]) === day; }).length, T = MR.C.solo.tries || 1, A = MR.C.solo.again, extra = '';
    if (dup >= T) {   /* k24 다시 도전 기회: 그 기간 아직 못 잡았으면 again.tries번 더 ('추가' 칸 B) */
      var okA = A && (A.pids || []).indexOf(P.pid) >= 0 && !mine.some(function (r) { return String(r[12]) === 'Y'; }) &&
        mine.filter(function (r) { return String(r[14]) === 'B'; }).length < (A.tries || 1);
      if (!okA) fail_('오늘 정식 도전 ' + T + '번을 이미 올렸어요', 'sb_done');
      extra = 'B';
    }
    var bsh = sheet_('boss');
    bsh.appendRow([new Date(), u.id, c.name || u.id, kind, P.pid, day, s.score, s.dm, s.sp, s.dg, s.h, s.sec, b.win ? 'Y' : '', E.raw, extra]);
    if (extra && !bsh.getRange(1, 15).getValue()) bsh.getRange(1, 15).setValue('추가');
    CacheService.getScriptCache().remove('sb');
  } finally { lock.releaseLock(); }
  return { score: s.score, sb: soloBrief_() };
}
/** 선생님: 테스트 레이드 열기·닫기, 지금 상황 보기 */
function adminRaid_(b) {
  auth_(b, 'admin');
  var props = PropertiesService.getScriptProperties(), now = Date.now();
  if (b.op === 'open') {
    var lobby = Math.max(1, Math.min(5, Number(b.lobby) || 2)), battle = Math.max(2, Math.min(10, Number(b.battle) || 10));
    var day = dayKey_(0), lb = now + lobby * 60000, be = lb + battle * 60000;
    var I = { id: 'test-' + Utilities.formatDate(new Date(), TZ, 'MMdd-HHmm'), day: day, mk: day.slice(0, 7), t0: now, lb: lb, be: be, close: be + 30 * 60000, test: true, all: !!b.all, boss: MR.boss(day.slice(0, 7)) };
    props.setProperty('MR_TEST', JSON.stringify(I));
  } else if (b.op === 'close') {
    props.deleteProperty('MR_TEST');
  }
  var cur = raidCur_(), live = null;
  if (cur) {
    var hit = CacheService.getScriptCache().get('mr:' + cur.id);
    if (hit) { var R = JSON.parse(hit); live = { ph: R.ph, hp: R.hp, max: R.max, n: Object.keys(R.P).length, names: Object.keys(R.P).map(function (k) { return R.P[k].n; }), res: R.res }; }
  }
  var hist = rows_('raid').slice(-8).reverse().map(function (r) { return { id: r[0], at: iso_(r[1]), test: r[2] === 'Y', res: r[3], pct: r[4], n: r[5], top: r[6], last: r[7], cheer: r[8] }; });
  return { brief: raidBrief_(), cur: cur, live: live, hist: hist, now: now };
}

/** 보호자 링크: 보호자코드로 그 학생 기록만 읽기 전용 */
function parent_(b) {
  var code = String(b.code || '').toLowerCase();
  if (!/^[a-z0-9]{6,16}$/.test(code)) fail_('링크가 올바르지 않아요', 'bad_code');
  var accs = rows_('acc');
  for (var i = 0; i < accs.length; i++) {
    if (String(accs[i][A.code]) === code && accs[i][A.role] === 'student' && isActive_(accs[i])) {
      var rec = readState_(accs[i][A.id]);
      var lib = null; try { lib = libParent_(String(accs[i][A.id])); } catch (e) {}
      var lerr = null; try { lerr = libErrParent_(String(accs[i][A.id])); } catch (e) {}
      return { state: rec ? rec.state : null, name: accs[i][A.name], id: String(accs[i][A.id]), zone: zoneOf_(accs[i]), cfg: cfg_(), lib: lib, libErr: lerr };
    }
  }
  fail_('이 링크에 연결된 학생을 찾지 못했어요', 'no_student');
}

/** 학생 폰에서 난 오류 기록 (로그인 안 해도 받음) */
function logError_(b) {
  var id = '';
  try { if (b.token) id = verifyToken_(b.token).id; } catch (x) { id = '(토큰 오류)'; }
  var cache = CacheService.getScriptCache();
  var key = 'err:' + (id || 'anon');
  var n = Number(cache.get(key) || 0);
  if (n >= 30) return { dropped: true };
  cache.put(key, String(n + 1), 600);
  appendError_({ id: id || '(로그인 전)', ver: b.ver, page: b.page, tab: b.tab, msg: b.msg, stack: b.stack, ua: b.ua });
  return {};
}

/* ===================== 관리자 ===================== */
function adminOverview_(b) {
  auth_(b, 'admin');
  var today = dayKey_(0), since = dayKey_(-62);  // 선생님 화면 기간 보기(월간·지난달)용
  var states = {};
  eachState_(function (id, sum, rev, savedAt, rowNo) { states[id] = { sum: sum, rev: rev, savedAt: savedAt }; });
  var approved = {};
  rows_('ap').forEach(function (r) { approved[r[0] + '|' + dstr_(r[1])] = true; });
  var students = [], pending = [];
  var libB = {}; try { libB = libGrBriefAll_(); } catch (e) {}
  rows_('acc').forEach(function (r) {
    if (!r[A.id]) return;
    var s = states[r[A.id]] || {};
    var sum = s.sum || {};
    var daily = {};
    var alerts = [];
    Object.keys(sum.daily || {}).forEach(function (k) { if (k >= since) daily[k] = sum.daily[k]; });
    // 위기 신호: 컨디션 '너무 힘들어' 3일 연속, 또는 한마디에 위험 단어 (내용은 보내지 않음)
    var d0 = dayKey_(0), d1 = dayKey_(-1), d2 = dayKey_(-2);
    if ([d0, d1, d2].every(function (k) { return daily[k] && daily[k].cond === 1; })) alerts.push('너무 힘들어 3일 연속');
    Object.keys(daily).forEach(function (k) { if (daily[k].al && k >= dayKey_(-6)) alerts.push(k.slice(5) + ' 한마디 확인 필요'); });
    (sum.hiddenReq || []).forEach(function (d) {
      if (!approved[r[A.id] + '|' + d] && d >= dayKey_(-14)) pending.push({ kind: 'm1', id: r[A.id], name: r[A.name], char: sum.char ? sum.char.name : '', date: d, pts: m1Plan_(r[A.m1]).p });
    });
    (sum.miniReq || []).forEach(function (d) {
      if (d >= dayKey_(-1)) pending.push({ kind: 'mini', id: r[A.id], name: r[A.name], char: sum.char ? sum.char.name : '', date: d });
    });
    students.push({
      id: r[A.id], name: r[A.name], role: r[A.role], active: isActive_(r), parentCode: r[A.code],
      created: iso_(r[A.created]), lastLogin: iso_(r[A.last]), savedAt: s.savedAt || '', memo: r[A.memo] || '',
      char: sum.char || null, daily: daily, bless: sum.bless || null, monthPts: sum.monthPts || 0, lobby: sum.lobby || null,
      consent: iso_(r[A.consent]), ebs: String(r[A.ebs] || ''), m1: m1Plan_(r[A.m1]).p, m1w: m1Plan_(r[A.m1]).n, alerts: alerts,
      coach: coachOf_(r), mq: sum.mq || null,
      v1: sum.v1 || null, board: sum.board || null,
      cname: cnameOf_(r), lib: libB[r[A.id]] || null, trial: isTrial_(r) ? 1 : 0,
      zone: zoneOf_(r), zr: sum.v1 && sum.v1.ready && Number(sum.v1.area || 1) >= zoneOf_(r) && zoneOf_(r) < 4 ? 1 : 0
    });
  });
  var errSh = sheet_('err');
  var last = errSh.getLastRow(), errors = [];
  if (last > 1) {
    var from = Math.max(2, last - 99);
    errors = errSh.getRange(from, 1, last - from + 1, 8).getValues().reverse().map(function (r) {
      return { time: iso_(r[0]), id: r[1], ver: r[2], page: r[3], tab: r[4], msg: r[5], stack: r[6], ua: r[7] };
    });
  }
  var since14 = dayKey_(-14);
  var adj = rows_('adj').map(function (r, i) { var a = adjRow_(r); a.ts = ts_(r[7]) || i; return a; }).filter(function (a) { return a.id && a.date >= since14; });
  rows_('ap').forEach(function (r, i) { var d = dstr_(r[1]); if (r[0] && d >= since14) adj.push({ id: String(r[0]), date: d, t: 'bless', a: '', s: '', pts: 0, why: '히든미션 가호 (숙제검사)', time: iso_(r[2]), by: String(r[3] || ''), uid: '', ts: ts_(r[2]) || i }); });
  adj.sort(function (a, b) { return b.ts - a.ts; });
  var quests = rows_('mq').filter(function (r) { return r[0] && dstr_(r[2]) >= dayKey_(-30); }).map(mqRow_).reverse();
  var letters = rows_('ml').filter(function (r) { return r[0] && dstr_(r[1]) >= dayKey_(-14); }).map(mlRow_);
  return { today: today, students: students, pending: pending, adj: adj, quests: quests, letters: letters, errors: errors, errorCount: Math.max(0, last - 1), serverVersion: SERVER_VERSION, cfg: cfg_(), sb: soloBrief_(), aplN: aplWaitN_() };
}

function adminCreate_(b) {
  auth_(b, 'admin');
  var id = normId_(b.id);
  if (!id) fail_('아이디는 영문 소문자·숫자·_ 3~20자로 해 주세요', 'bad_id');
  var name = String(b.name || '').trim().slice(0, 20);
  if (!name) fail_('학생 이름(관리용)을 넣어 주세요', 'bad_name');
  var consent = String(b.consent || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(consent)) fail_('보호자 동의를 받은 날짜를 넣어 주세요. 동의 전에는 계정을 만들 수 없어요', 'no_consent');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (findAccount_(id)) fail_('이미 있는 아이디예요', 'dup');
    var pw = String(b.pw || '') || randomPw_();
    if (pw.length < 6) fail_('비밀번호는 6자 이상으로 해 주세요', 'weak');
    var code = addAccount_(id, name, 'student', pw, String(b.memo || '').slice(0, 100), consent);
    return { id: id, name: name, pw: pw, parentCode: code };
  } finally { lock.releaseLock(); }
}

function adminReset_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var pw = String(b.pw || '') || randomPw_();
  if (pw.length < 6) fail_('비밀번호는 6자 이상으로 해 주세요', 'weak');
  setPassword_(f, pw);
  return { id: f.row[A.id], pw: pw };
}

function adminSetActive_(b) {
  var me = auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  if (f.row[A.id] === me.id) fail_('내 관리자 계정은 멈출 수 없어요', 'self');
  sheet_('acc').getRange(f.rowNo, A.active + 1).setValue(b.active ? 'Y' : 'N');
  sheet_('acc').getRange(f.rowNo, A.tv + 1).setValue(Number(f.row[A.tv] || 0) + 1);
  CacheService.getScriptCache().remove('roster');
  return {};
}

/** 학생 계정 완전 삭제: 계정·기록·승인·조정 탭에서 그 아이디 줄을 모두 지워요 (되돌릴 수 없음) */
function adminDelete_(b) {
  auth_(b, 'admin');
  var id = normId_(b.id);
  if (!id || normId_(b.confirm) !== id) fail_('지울 아이디를 똑같이 입력해 주세요', 'confirm');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var f = findAccount_(id);
    if (!f) fail_('계정을 찾지 못했어요', 'no_account');
    if (f.row[A.role] !== 'student') fail_('학생 계정만 지울 수 있어요', 'not_student');
    var removed = {};
    ['adj', 'ap', 'mq', 'ml', 'st', 'acc'].forEach(function (k) {
      var sh = sheet_(k), rs = rows_(k), n = 0;
      for (var i = rs.length - 1; i >= 0; i--) {
        if (String(rs[i][0]) === id) { sh.deleteRow(i + 2); n++; }
      }
      removed[k] = n;
    });
    CacheService.getScriptCache().remove('roster');
    return { id: id, removed: removed };
  } finally { lock.releaseLock(); }
}

function adminRename_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var sh = sheet_('acc');
  if (b.name != null) sh.getRange(f.rowNo, A.name + 1).setValue(String(b.name).trim().slice(0, 20));
  if (b.memo != null) sh.getRange(f.rowNo, A.memo + 1).setValue(String(b.memo).slice(0, 100));
  if (b.newCode) sh.getRange(f.rowNo, A.code + 1).setValue(randomCode_());
  return {};
}

function adminApprove_(b) {
  var me = auth_(b, 'admin');
  var id = normId_(b.id), d = String(b.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) fail_('날짜가 올바르지 않아요', 'bad_date');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (approvedDates_(id).indexOf(d) < 0) sheet_('ap').appendRow([id, d, new Date(), me.id]);
    // 학생 기록에도 바로 반영 (학생이 다음에 저장할 때도 서버가 다시 합쳐 줌)
    var rec = readState_(id, true);
    if (rec && rec.state) {
      var st = JSON.parse(rec.state);
      var fa = findAccount_(id);
      applyApprovals_(st, [d], fa ? m1Plan_(fa.row[A.m1]).p : 0);
      st.rev = rec.rev + 1;
      writeState_(id, st, st.rev, rec.rowNo, rec.privRaw);
    }
  } finally { lock.releaseLock(); }
  return {};
}

function adminStudent_(b) {
  auth_(b, 'admin');
  var rec = readState_(normId_(b.id));
  return { state: rec ? rec.state : null, rev: rec ? rec.rev : 0 };
}

/** 선생님 조정: 늦게 알린 체크(check), 추가 포인트(bonus), 거짓 체크 감점(penalty) */
function adminAdjust_(b) {
  var me = auth_(b, 'admin');
  var id = normId_(b.id), d = String(b.date || ''), t = String(b.t || '');
  if (!findAccount_(id)) fail_('계정을 찾지 못했어요', 'no_account');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) fail_('날짜가 올바르지 않아요', 'bad_date');
  if (d > dayKey_(0)) fail_('앞으로의 날짜에는 넣을 수 없어요', 'bad_date');
  var a = '', s = '', pts = 0, why = String(b.why || '').slice(0, 60);
  if (t === 'check') {
    a = String(b.a || '');
    if (!ACT[a]) fail_('체크 항목을 골라 주세요', 'bad_act');
    if (d < dayKey_(-1)) fail_('늦은 체크는 다음 날까지만 넣을 수 있어요', 'too_late');
    pts = ACT[a].pt; s = ACT[a].s;
    if (a === 'm1' && [3, 5, 6, 10].indexOf(Number(b.pts)) >= 0) pts = Number(b.pts);
  } else if (t === 'bonus') {
    pts = Math.round(Number(b.pts) || 0);
    if (pts < 1 || pts > 30) fail_('추가 포인트는 1~30점으로 넣어 주세요', 'bad_pts');
    s = SUBJ_KEYS.indexOf(String(b.s || '')) >= 0 ? String(b.s) : '';
  } else if (t === 'penalty') {
    pts = Math.round(Number(b.pts) || 0);
    if (pts < 1 || pts > 5) fail_('감점은 1~5점으로 넣어 주세요', 'bad_pts');
  } else if (t === 'egg' || t === 'cookie') {
    // 🥚 알 부화 점수(1~30, 랭킹·점수엔 안 들어감) · 🍪 펫 쿠키 선물(1~100)
    pts = Math.round(Number(b.pts) || 0);
    var mx = t === 'egg' ? 30 : 100;
    if (pts < 1 || pts > mx) fail_((t === 'egg' ? '알 부화 점수는 1~30' : '쿠키는 1~100') + '으로 넣어 주세요', 'bad_pts');
  } else if (t === 'mini') {
    // 스트릭 방패 '문제 1개만' 허가: 점수 0, 그날 출석 인정 + 최소 시동 데미지
    if (d < dayKey_(-1)) fail_('문제 1개만 허가는 다음 날까지만 할 수 있어요', 'too_late');
    if (adjList_(id).some(function (x) { return x.date === d && x.t === 'mini'; })) return { uid: '' };
    a = 'mini'; why = why || '문제 1개만 허가';
  } else fail_('종류가 올바르지 않아요', 'bad_type');
  var uid = Utilities.getUuid().slice(0, 8);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_('adj').appendRow([id, d, t, a, s, pts, why, new Date(), me.id, uid]);
    syncAdj_(id);
  } finally { lock.releaseLock(); }
  CacheService.getScriptCache().remove('roster');
  return { uid: uid };
}

function adminAdjustDelete_(b) {
  auth_(b, 'admin');
  var uid = String(b.uid || '');
  var sh = sheet_('adj');
  var rs = rows_('adj');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    for (var i = rs.length - 1; i >= 0; i--) {
      if (String(rs[i][9]) === uid) { var id = String(rs[i][0]); sh.deleteRow(i + 2); syncAdj_(id); return {}; }
    }
  } finally { lock.releaseLock(); }
  fail_('그 기록을 찾지 못했어요', 'no_adj');
}

/** EBS 권한: on 매일 / wd 평일만 / off 안 보임 */
function adminSetEbs_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var v = String(b.ebs || '');
  if (['on', 'wd', 'off'].indexOf(v) < 0) fail_('EBS 설정이 올바르지 않아요', 'bad_ebs');
  sheet_('acc').getRange(f.rowNo, A.ebs + 1).setValue(v);
  return {};
}

/** 히든미션 설정 읽기: '1x6' → 주 1회 6점. 빈칸 = 주 2회 3점. 예전 숫자(5·10) = 주 2회 */
var M1_PLANS = ['2x3', '1x6', '1x3', '2x5', '1x10', '2x10'];
function m1Plan_(v) {
  var s = String(v == null ? '' : v).trim(), m = /^([12])x(\d+)$/.exec(s);
  if (m) return { n: Number(m[1]), p: Number(m[2]) };
  var p = Number(s);
  return p > 0 ? { n: 2, p: p } : { n: 2, p: ACT.m1.pt };
}

/** 히든미션(미션1): 학생마다 주 횟수 x 1회 점수 (예: 주 2회 3점, 주 1회 6점) */
/** 왕국 구역: 계정 '구역' 칸 (1~4). 선생님이 [학생 계정]에서 골라 열어 줌 */
function zoneOf_(row) { var z = Number(row && row[A.zone]); return z >= 1 && z <= 4 ? Math.floor(z) : 1; }
function adminSetZone_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var z = Number(b.zone);
  if (!(z >= 1 && z <= 4)) fail_('구역은 1~4 중에서 골라 주세요', 'bad_zone');
  var sh = sheet_('acc');
  if (sh.getMaxColumns() < A.zone + 1) sh.insertColumnsAfter(sh.getMaxColumns(), A.zone + 1 - sh.getMaxColumns());
  if (!sh.getRange(1, A.zone + 1).getValue()) sh.getRange(1, A.zone + 1).setValue(SHEETS.acc.head[A.zone]).setFontWeight('bold');
  sh.getRange(f.rowNo, A.zone + 1).setValue(Math.floor(z));
  try { CacheService.getScriptCache().remove('roster'); } catch (x) {}
  return { zone: Math.floor(z) };
}
/** 캐릭터 이름 바꾸기: 아이는 앱에서 못 바꾸고 마스터(선생님)에게 말해요. 계정 '캐릭터명' 칸에 남겨서 저장할 때마다 그 이름으로 맞춰요 */
function cnameOf_(row) { return String((row && row[A.cname]) || '').trim().slice(0, 8); }
function adminSetName_(b) {
  auth_(b, 'admin');
  var id = normId_(b.id);
  var f = findAccount_(id);
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var nm = String(b.name || '').replace(/\s+/g, ' ').trim();
  if (!nm || nm.length > 8) fail_('캐릭터 이름은 1~8자로 넣어 주세요', 'bad_name');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('acc');
    if (sh.getMaxColumns() < A.cname + 1) sh.insertColumnsAfter(sh.getMaxColumns(), A.cname + 1 - sh.getMaxColumns());
    if (!sh.getRange(1, A.cname + 1).getValue()) sh.getRange(1, A.cname + 1).setValue(SHEETS.acc.head[A.cname]).setFontWeight('bold');
    sh.getRange(f.rowNo, A.cname + 1).setNumberFormat('@').setValue(nm);
    var rec = readState_(id, true);
    var had = false;
    if (rec && rec.state) {
      var st = JSON.parse(rec.state);
      if (st.char) { had = true; st.char.name = nm; st.rev = rec.rev + 1; writeState_(id, st, st.rev, rec.rowNo, rec.privRaw); }
    }
  } finally { lock.releaseLock(); }
  try { CacheService.getScriptCache().remove('roster'); } catch (x) {}
  return { name: nm, had: had };
}
/** 혼자 하는 월말 레이드의 가장 최근 결과 (k44, 선생님 화면용) */
function mrSum_(st) {
  var M = st.mraid || {}, day = Object.keys(M).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort().pop(), x = day && M[day];
  return x ? { day: day, n: Number(x.n) || 0, win: x.win ? 1 : 0, pct: Number(x.pct) || 0, dm: Number(x.dm) || 0 } : null;
}
/** 충전 레이드 던전 이번 달 요약 (선생님 화면·랭킹용) */
function dgSum_(st, mk) {
  var n = 0, win = 0, dmg = 0;
  (st.dgn || []).forEach(function (x) { if (x && String(x.day || '').slice(0, 7) === mk) { n++; if (x.win) win++; dmg += Number(x.dmg || 0); } });
  return n ? { n: n, win: win, dmg: Math.round(dmg) } : null;
}

function adminSetM1_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var v = (Number(b.m1w) || 2) + 'x' + Number(b.m1);
  if (M1_PLANS.indexOf(v) < 0) fail_('히든미션 설정이 올바르지 않아요', 'bad_m1');
  sheet_('acc').getRange(f.rowNo, A.m1 + 1).setValue(v);
  return {};
}

function adminConsent_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var d = String(b.consent || '');
  if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) fail_('날짜가 올바르지 않아요', 'bad_date');
  sheet_('acc').getRange(f.rowNo, A.consent + 1).setValue(d);
  return {};
}

function adjRow_(r) {
  return { id: String(r[0]), date: dstr_(r[1]), t: String(r[2]), a: String(r[3] || ''), s: String(r[4] || ''), pts: Number(r[5]) || 0, why: String(r[6] || ''), time: iso_(r[7]), by: String(r[8] || ''), uid: String(r[9] || '') };
}

function adjList_(id) {
  return rows_('adj').filter(function (r) { return String(r[0]) === id; }).map(adjRow_);
}

/** 조정 내역을 학생 기록에 바로 반영 (보호자 화면에서도 보이게) */
function syncAdj_(id) {
  var rec = readState_(id, true);
  if (!rec || !rec.state) return;
  var st = JSON.parse(rec.state);
  applyAdj_(st, adjList_(id));
  st.rev = rec.rev + 1;
  writeState_(id, st, st.rev, rec.rowNo, rec.privRaw);
}

function applyAdj_(st, list) {
  st.logs = st.logs || {};
  var by = {};
  list.forEach(function (a) { (by[a.date] = by[a.date] || []).push({ t: a.t, a: a.a, s: a.s, pts: a.pts, why: a.why, uid: a.uid, crit: a.t === 'bonus' && st.char && st.char.kingdom === 'hc' ? 2 : 1 }); });
  Object.keys(st.logs).forEach(function (d) { if (st.logs[d].adj && !by[d]) st.logs[d].adj = []; });
  Object.keys(by).forEach(function (d) {
    if (!st.logs[d]) st.logs[d] = { q: [], life: {}, hidden: 0 };
    st.logs[d].adj = by[d];
  });
}

/* ===================== 선생님 설정 (k14) =====================
 * 스크립트 속성 'CFG'에 JSON 한 덩어리로 저장해요. 앱·랭킹·보호자 화면이 load·roster·parent 응답의 cfg로 받아요.
 * { v1: { mode: 'test'|'pick'|'all', ids: [] }, coop: { day, from, lobby, off }, mr: { move: { 'YYYY-MM': 'YYYY-MM-DD' }, skip: { 'YYYY-MM': 1 } } } */
function cfg_() {
  try { var c = JSON.parse(PropertiesService.getScriptProperties().getProperty('CFG') || '{}'); return c && typeof c === 'object' ? c : {}; } catch (x) { return {}; }
}
function applyCfgMR_() {
  try { var m = cfg_().mr || {}; MR.C.move = m.move || {}; MR.C.skip = m.skip || {}; } catch (x) {}
}
function adminCfg_(b) {
  auth_(b, 'admin');
  var c = cfg_(), n = b.cfg || {}, D = /^\d{4}-\d{2}-\d{2}$/, M = /^\d{4}-\d{2}$/;
  if (n.v1) {
    var mode = ['test', 'pick', 'all'].indexOf(n.v1.mode) >= 0 ? n.v1.mode : 'test';
    var ids = (n.v1.ids || []).map(function (x) { return normId_(x); }).filter(function (x) { return x && findAccount_(x); }).slice(0, 200);
    c.v1 = { mode: mode, ids: ids };
  }
  if (n.coop !== undefined) {
    if (!n.coop) delete c.coop;
    else if (n.coop.off) c.coop = { off: 1 };
    else {
      if (!D.test(String(n.coop.day || ''))) fail_('협동 이벤트 날짜가 올바르지 않아요', 'bad_date');
      var from = Math.floor(Number(n.coop.from)), lobby = Math.floor(Number(n.coop.lobby));
      if (!(from >= 18 && from <= 23)) fail_('협동 이벤트 시작은 저녁 6시~밤 11시로 골라 주세요', 'bad_time');
      c.coop = { day: String(n.coop.day), from: from, lobby: lobby >= 0 && lobby <= 10 ? lobby : 5 };
    }
  }
  if (n.mr) {
    var move = {}, skip = {};
    Object.keys(n.mr.move || {}).forEach(function (k) { var v = String(n.mr.move[k] || ''); if (M.test(k) && D.test(v) && v.slice(0, 7) === k) move[k] = v; });
    Object.keys(n.mr.skip || {}).forEach(function (k) { if (M.test(k) && n.mr.skip[k]) { skip[k] = 1; delete move[k]; } });
    c.mr = { move: move, skip: skip };
  }
  PropertiesService.getScriptProperties().setProperty('CFG', JSON.stringify(c));
  try { CacheService.getScriptCache().remove('roster'); } catch (x) {}
  applyCfgMR_();
  return { cfg: c, mr: raidBrief_() };
}

/* ===================== 마스터의 의뢰 (k12) =====================
 * 선생님(마스터)이 코칭 때 학생마다 의뢰서를 써요. 한 줄 = 한 학생의 한 기간(시작~마감).
 * 내용 JSON: { it: [{ a: 'math', n: 4, t: '원리셈 4장' }, …최대 3개], memo: '마스터 한마디' }
 * 진행(몇 칸 찼는지)·선물 받기는 학생 앱이 공부 체크로 계산하고, 요약(mqSum)으로 선생님 화면에 보여요. */
var MQ_ACTS = ['math', 'eng', 'kor', 'ebs', 'book', 'school', 'm2', 'any'];
function dstr_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v || ''); }
function mqRow_(r) {
  var c = {}; try { c = JSON.parse(String(r[3] || '{}')); } catch (x) {}
  return { id: String(r[0]), from: dstr_(r[1]), to: dstr_(r[2]), it: c.it || [], memo: c.memo || '', time: iso_(r[4]), uid: String(r[6] || '') };
}
function mqList_(id) {
  var since = dayKey_(-30);
  return rows_('mq').filter(function (r) { return String(r[0]) === id && dstr_(r[2]) >= since; }).map(mqRow_);
}
function coachOf_(row) { return String(row && row[A.coach] != null ? row[A.coach] : '').replace(/[^0-6]/g, ''); }
function wearOf_(w) {
  if (!w || typeof w !== 'object') return null;
  var o = {}; ['hat', 'arm'].forEach(function (k) { if (/^[a-z0-9]{1,8}$/.test(String(w[k] || ''))) o[k] = String(w[k]); });
  return Object.keys(o).length ? o : null;
}
function adminSetCoach_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  var v = String(b.coach || '').replace(/[^0-6]/g, '').split('').filter(function (x, i, a) { return a.indexOf(x) === i; }).sort().join('');
  var sh = sheet_('acc');
  if (sh.getMaxColumns() < A.coach + 1) sh.insertColumnsAfter(sh.getMaxColumns(), A.coach + 1 - sh.getMaxColumns());
  if (!sh.getRange(1, A.coach + 1).getValue()) sh.getRange(1, A.coach + 1).setValue(SHEETS.acc.head[A.coach]).setFontWeight('bold');
  sh.getRange(f.rowNo, A.coach + 1).setNumberFormat('@').setValue(v);
  return { coach: v };
}
function adminQuest_(b) {
  var me = auth_(b, 'admin');
  var id = normId_(b.id), from = String(b.from || ''), to = String(b.to || '');
  if (!findAccount_(id)) fail_('계정을 찾지 못했어요', 'no_account');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) fail_('기간이 올바르지 않아요', 'bad_date');
  if (to > dayKey_(31)) fail_('마감은 한 달 안으로 정해 주세요', 'bad_date');
  var it = (b.it || []).slice(0, 3).map(function (x) {
    var a = String(x && x.a || ''), n = Math.round(Number(x && x.n) || 0);
    if (MQ_ACTS.indexOf(a) < 0) fail_('의뢰 과목을 골라 주세요', 'bad_act');
    if (n < 1 || n > 14) fail_('횟수는 1~14번으로 해 주세요', 'bad_n');
    return { a: a, n: n, t: cut_(x.t, 30) };
  });
  if (!it.length) fail_('의뢰를 1개 이상 넣어 주세요', 'no_item');
  var body = JSON.stringify({ it: it, memo: cut_(b.memo, 80) });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('mq'), rs = rows_('mq'), uid = String(b.uid || '');
    for (var i = 0; uid && i < rs.length; i++) if (String(rs[i][6]) === uid && String(rs[i][0]) === id) {
      sh.getRange(i + 2, 2, 1, 4).setValues([[from, to, body, new Date()]]);
      return { uid: uid };
    }
    uid = Utilities.getUuid().slice(0, 8);
    sh.appendRow([id, from, to, body, new Date(), me.id, uid]);
    return { uid: uid };
  } finally { lock.releaseLock(); }
}
function adminQuestDelete_(b) {
  auth_(b, 'admin');
  var uid = String(b.uid || ''), sh = sheet_('mq'), rs = rows_('mq');
  for (var i = rs.length - 1; i >= 0; i--) if (String(rs[i][6]) === uid) { sh.deleteRow(i + 2); return {}; }
  fail_('그 의뢰를 찾지 못했어요', 'no_mq');
}

/* ===================== 마스터의 편지 (k13) =====================
 * 선생님이 [오늘의 순찰]에서 학생이 공부한 날(오늘·어제)에 도장 + 한마디를 남겨요. 학생·날짜마다 한 줄(다시 찍으면 바뀜).
 * 학생 앱은 다음에 열 때 편지봉투로 받아요. 도장: good 👍 · fire 🔥 · star 🌟 · hug 🤗 */
var ML_STAMPS = ['good', 'fire', 'star', 'hug'];
function mlRow_(r) { return { id: String(r[0]), date: dstr_(r[1]), st: String(r[2] || ''), msg: String(r[3] || ''), time: iso_(r[4]), uid: String(r[6] || '') }; }
function mlList_(id) {
  var since = dayKey_(-14);
  return rows_('ml').filter(function (r) { return String(r[0]) === id && dstr_(r[1]) >= since; }).map(mlRow_);
}
function adminStamp_(b) {
  var me = auth_(b, 'admin');
  var id = normId_(b.id), d = String(b.date || ''), st = String(b.st || '');
  if (!findAccount_(id)) fail_('계정을 찾지 못했어요', 'no_account');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > dayKey_(0) || d < dayKey_(-6)) fail_('날짜가 올바르지 않아요', 'bad_date');
  if (ML_STAMPS.indexOf(st) < 0) fail_('도장을 골라 주세요', 'bad_stamp');
  var msg = cut_(b.msg, 80);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('ml'), rs = rows_('ml');
    for (var i = 0; i < rs.length; i++) if (String(rs[i][0]) === id && dstr_(rs[i][1]) === d) {
      sh.getRange(i + 2, 3, 1, 4).setValues([[st, msg, new Date(), me.id]]);
      return { uid: String(rs[i][6]) };
    }
    var uid = Utilities.getUuid().slice(0, 8);
    sh.appendRow([id, d, st, msg, new Date(), me.id, uid]);
    return { uid: uid };
  } finally { lock.releaseLock(); }
}
function adminStampDelete_(b) {
  auth_(b, 'admin');
  var uid = String(b.uid || ''), sh = sheet_('ml'), rs = rows_('ml');
  for (var i = rs.length - 1; i >= 0; i--) if (String(rs[i][6]) === uid) { sh.deleteRow(i + 2); return {}; }
  fail_('그 편지를 찾지 못했어요', 'no_ml');
}

/* ===================== 기록 저장 ===================== */
function readState_(id, withRow) {
  var sh = sheet_('st');
  var last = sh.getLastRow();
  if (last < 2) return null;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) {
      var rowNo = i + 2;
      var width = Math.max(6, sh.getLastColumn());
      var r = sh.getRange(rowNo, 1, 1, width).getValues()[0];
      var state = r.slice(5).map(function (x) { return String(x).replace(/^~/, ''); }).join('');
      return { rowNo: rowNo, rev: Number(r[1]) || 0, state: state || null, privRaw: r[4] || '', priv: r[4] ? JSON.parse(r[4]) : null };
    }
  }
  return null;
}

function writeState_(id, st, rev, rowNo, privRaw) {
  var sh = sheet_('st');
  var raw = JSON.stringify(st);
  var parts = [];
  // 칸마다 앞에 ~ 를 붙여서 = + - 로 시작하는 조각이 수식으로 바뀌지 않게 함
  for (var i = 0; i < raw.length; i += CHUNK) parts.push('~' + raw.slice(i, i + CHUNK));
  if (!parts.length) parts.push('~');
  if (parts.length > MAX_CHUNKS) fail_('저장할 기록이 너무 커요', 'too_big');
  if (!rowNo) rowNo = sh.getLastRow() + 1;
  var oldWidth = sh.getLastColumn();
  var row = [id, rev, new Date(), JSON.stringify(summary_(st)), privRaw || ''].concat(parts);
  var width = Math.max(row.length, oldWidth);
  while (row.length < width) row.push('');
  if (sh.getMaxColumns() < width) sh.insertColumnsAfter(sh.getMaxColumns(), width - sh.getMaxColumns());
  sh.getRange(rowNo, 1, 1, width).setValues([row]);
}

function eachState_(fn) {
  var sh = sheet_('st');
  var last = sh.getLastRow();
  if (last < 2) return;
  sh.getRange(2, 1, last - 1, 4).getValues().forEach(function (r, i) {
    var sum = null;
    try { sum = r[3] ? JSON.parse(r[3]) : null; } catch (x) {}
    fn(String(r[0]), sum, Number(r[1]) || 0, iso_(r[2]), i + 2);
  });
}

/** 랭킹·관리자 화면에서 쓰는 작은 요약 (요약 칸에 저장) */
function summary_(st) {
  var c = st.char || null;
  var daily = st.daily || {};
  var mk = dayKey_(0).slice(0, 7), pts = 0;
  Object.keys(daily).forEach(function (k) { if (k.slice(0, 7) === mk) pts += Number(daily[k].raw || 0); });
  var hiddenReq = [];
  var miniReq = [];
  Object.keys(st.logs || {}).forEach(function (k) { var L = st.logs[k]; if (L && L.hiddenReq && !L.hidden) hiddenReq.push(k);
    if (L && L.miniReq && !(L.adj || []).some(function (x) { return x.t === 'mini'; })) miniReq.push(k); });
  // 랭킹 사이트용 보스 현황: 이번 달 과목별 데미지, 1년(3월~) 누적 데미지
  var y = Number(mk.slice(0, 4)), m = Number(mk.slice(5, 7));
  var seasonStart = (m >= 3 ? y : y - 1) + '-03-01';
  // 하루 데미지(dm)와 과목별 데미지(bd)는 학생 앱이 계산해서 daily 에 넣어 줌
  var boss = { m: 0, e: 0, k: 0, b: 0, r: 0, w: 0 }, season = 0, memOk = 0;
  Object.keys(daily).forEach(function (k) {
    var e = daily[k] || {};
    if (k >= seasonStart) season += Number(e.dm || 0);
    if (k.slice(0, 7) === mk) Object.keys(e.bd || {}).forEach(function (s) { if (boss[s] != null) boss[s] += Number(e.bd[s] || 0); });
  });
  Object.keys(st.logs || {}).forEach(function (k) { var L = st.logs[k]; if (L && k.slice(0, 7) === mk && L.hidden) memOk++; });
  return {
    char: c ? { name: c.name, color: c.color, kingdom: c.kingdom, job: c.job, animal: c.animal || '', wear: wearOf_(c.wear) } : null,
    daily: daily, mq: st.mqSum && typeof st.mqSum === 'object' ? st.mqSum : null, bless: st.bless || null, monthPts: pts, hiddenReq: hiddenReq, miniReq: miniReq, lobby: st.lobby || null,
    board: { mk: mk, boss: boss, season: season, items: (st.items || []).length, memOk: memOk, dg: dgSum_(st, mk), mr: mrSum_(st) },
    v1: st.v1sum && typeof st.v1sum === 'object' ? { area: Number(st.v1sum.area) || 1, pet: st.v1sum.pet || null, full: Number(st.v1sum.full) || 0, ready: st.v1sum.ready ? 1 : 0 } : null
  };
}

/** 미션1 숙제검사 확인: 그날 미션1을 완료로 바꾸고 기본 데미지(5점 x 10)를 넣음 */
var M1_FROM = '2026-11-28', M1_OLD = 5;  // 이 날짜 전 숙제검사는 예전 점수(5점) 그대로
function applyApprovals_(st, dates, m1pts) {
  st.logs = st.logs || {};
  dates.forEach(function (d) {
    var L = st.logs[d];
    if (!L) L = st.logs[d] = { q: [{ a: 'm1', done: false }], life: {}, hidden: 0 };  // 그날 아직 앱을 안 열었어도 가호·히든미션이 들어가요
    L.hidden = 1;
    (L.q || []).forEach(function (q) { if (q.a === 'm1' && !q.done) { var p = d < M1_FROM ? M1_OLD : (m1pts || ACT.m1.pt); q.done = true; q.at = Date.now(); q.dmg = p * 10; if (d < M1_FROM) q.pts = p; } });
    (L.q || []).forEach(function (q) { if (q.a === 'm1' && q.done && !q.pts && d < M1_FROM) q.pts = M1_OLD; });
    if (!st.bless || st.bless.from < d) st.bless = { from: d, until: addDayKey_(d, 6) };
  });
}

function addDayKey_(k, n) {
  var p = k.split('-');
  var t = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n);
  return Utilities.formatDate(t, TZ, 'yyyy-MM-dd');
}

function approvedDates_(id) {
  var seen = {};
  return rows_('ap').filter(function (r) { return String(r[0]) === id; }).map(function (r) { return dstr_(r[1]); }).filter(function (d) { if (seen[d]) return false; seen[d] = 1; return /^\d{4}-\d{2}-\d{2}$/.test(d); });
}

/* ===================== 계정·비밀번호·토큰 ===================== */
function addAccount_(id, name, role, pw, memo, consent) {
  var salt = Utilities.getUuid();
  var code = role === 'student' ? randomCode_() : '';
  sheet_('acc').appendRow([id, name, role, salt, hash_(pw, salt), code, 'Y', new Date(), '', 0, memo || '', consent || '']);
  return code;
}

function setPassword_(f, pw) {
  var salt = Utilities.getUuid();
  var tv = Number(f.row[A.tv] || 0) + 1;
  var sh = sheet_('acc');
  sh.getRange(f.rowNo, A.salt + 1, 1, 2).setValues([[salt, hash_(pw, salt)]]);
  sh.getRange(f.rowNo, A.tv + 1).setValue(tv);
  var row = f.row.slice();
  row[A.salt] = salt; row[A.tv] = tv;
  return row;
}

function hash_(pw, salt) {
  var h = salt + ':' + pw;
  for (var i = 0; i < HASH_ROUNDS; i++) {
    h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + salt, Utilities.Charset.UTF_8));
  }
  return h;
}

function checkPassword_(row, pw) {
  if (!row[A.salt] || !row[A.hash]) return false;
  var a = hash_(pw, String(row[A.salt])), b = String(row[A.hash]);
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function makeToken_(row) {
  var exp = Date.now() + TOKEN_DAYS * 864e5;
  var payload = [row[A.id], row[A.role], exp, Number(row[A.tv] || 0)].join('|');
  var p64 = Utilities.base64EncodeWebSafe(payload, Utilities.Charset.UTF_8);
  return p64 + '.' + sign_(p64);
}

function verifyToken_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 2 || sign_(parts[0]) !== parts[1]) fail_('다시 로그인해 주세요', 'auth');
  var f = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString().split('|');
  if (Number(f[2]) < Date.now()) fail_('로그인이 만료됐어요. 다시 로그인해 주세요', 'auth');
  return { id: f[0], role: f[1], tv: Number(f[3]) };
}

function auth_(b, role) {
  var t = verifyToken_(b.token);
  var acc = findAccount_(t.id);
  if (!acc || !isActive_(acc.row) || Number(acc.row[A.tv] || 0) !== t.tv) fail_('다시 로그인해 주세요', 'auth');
  if (role && acc.row[A.role] !== role) fail_('권한이 없어요', 'forbidden');
  return { id: t.id, role: acc.row[A.role], row: acc.row, rowNo: acc.rowNo };
}

function sign_(s) {
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret) fail_('서버 처음 설정을 아직 안 했어요', 'setup');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, secret)).replace(/=+$/, '');
}

function findAccount_(id) {
  if (!id) return null;
  var rs = rows_('acc');
  for (var i = 0; i < rs.length; i++) if (String(rs[i][A.id]) === id) return { row: rs[i], rowNo: i + 2 };
  return null;
}

/* ===================== k36: 학생 전용 도서관 링크 =====================
 * 주소: library/?k=열쇠 (열쇠 = 영문 소문자·숫자 20자, 아무렇게나 만든 값 — 아이디·비밀번호와 상관없어요)
 * 링크를 누르면 서버가 열쇠로 학생을 찾아 로그인과 똑같은 통행증(토큰)을 줘요. 비밀번호는 링크·화면 어디에도 안 들어가요.
 * 링크가 새어 나가면 선생님 화면에서 [링크 바꾸기] → 옛 링크는 바로 막히고, 그 학생이 들어와 있던 기기도 모두 로그아웃(tv +1).
 * 멈춘 계정·관리자 계정은 링크로 못 들어가요. 틀린 열쇠가 10분에 30번 넘게 오면 잠깐 막아요(아무 열쇠나 넣어 보기 방지). */
function lkCol_() { var sh = sheet_('acc'), n = A.lk + 1; if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns()); if (!sh.getRange(1, n).getValue()) sh.getRange(1, n).setValue('도서관링크').setFontWeight('bold'); return sh; }
function newLinkKey_() {
  var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '', u = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  for (var i = 0; i < 20; i++) s += a.charAt((parseInt(u.substr(i * 2, 2), 16) + Math.floor(Math.random() * 256)) % a.length);
  return s;
}
function libLinkLogin_(b) {
  var k = String(b.k || '').toLowerCase(), cache = CacheService.getScriptCache(), bad = Number(cache.get('lkfail') || 0);
  if (bad >= 30) fail_('잠깐 뒤에 다시 눌러 주세요', 'locked');
  var rs = rows_('acc'), f = null;
  if (/^[a-z0-9]{20}$/.test(k)) for (var i = 0; i < rs.length; i++) if (String(rs[i][A.lk] || '') === k) { f = { row: rs[i], rowNo: i + 2 }; break; }
  if (!f || f.row[A.role] !== 'student') { cache.put('lkfail', String(bad + 1), 600); fail_('이 링크는 이제 쓸 수 없어요. 선생님께 새 링크를 받아 주세요', 'bad_link'); }
  if (!isActive_(f.row)) fail_('사용이 멈춘 계정이에요. 선생님께 물어봐 주세요', 'inactive');
  sheet_('acc').getRange(f.rowNo, A.last + 1).setValue(new Date());
  return { token: makeToken_(f.row), id: String(f.row[A.id]), name: f.row[A.name], role: 'student', trial: isTrial_(f.row) ? 1 : 0 };
}
function adminLibLinks_(b) {
  auth_(b, 'admin');
  var sh = lkCol_(), rs = rows_('acc'), out = [], used = {};
  rs.forEach(function (r) { if (r[A.lk]) used[String(r[A.lk])] = 1; });
  rs.forEach(function (r, i) {
    if (!r[A.id] || r[A.role] !== 'student') return;
    var k = String(r[A.lk] || '');
    if (!k && b.make) { do { k = newLinkKey_(); } while (used[k]); used[k] = 1; sh.getRange(i + 2, A.lk + 1).setValue(k); }
    out.push({ id: String(r[A.id]), name: r[A.name], cname: cnameOf_(r), k: k, on: isActive_(r) ? 1 : 0, trial: isTrial_(r) ? 1 : 0 });
  });
  return { list: out };
}
function adminLibLinkReset_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f || f.row[A.role] !== 'student') fail_('학생 계정을 찾지 못했어요', 'no_account');
  var sh = lkCol_(), used = {}, k;
  rows_('acc').forEach(function (r) { if (r[A.lk]) used[String(r[A.lk])] = 1; });
  do { k = newLinkKey_(); } while (used[k]);
  sh.getRange(f.rowNo, A.lk + 1).setValue(k);
  sh.getRange(f.rowNo, A.tv + 1).setValue(Number(f.row[A.tv] || 0) + 1);  // 그 학생이 들어와 있던 기기 모두 로그아웃
  return { id: String(f.row[A.id]), k: k };
}

function isActive_(row) { return String(row[A.active]) !== 'N'; }
function isTrial_(row) { return String(row[A.trial] || '').toUpperCase() === 'Y'; }  // k35: 도서관 무료 체험 아이디
function trialCol_() { var sh = sheet_('acc'), n = A.trial + 1; if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns()); if (!sh.getRange(1, n).getValue()) sh.getRange(1, n).setValue('체험').setFontWeight('bold'); return sh; }
function trialIds_() { var o = {}; rows_('acc').forEach(function (r) { if (r[A.id] && isTrial_(r)) o[String(r[A.id])] = 1; }); return o; }


/* ===================== 밤의 공부 마을 (3D 도서관) =====================
 * 도서관에서 모은 꽃 🌸 은 게임 안에서만 써요: 🍪 쿠키, 🥚 알 부화 점수, 펫 꾸미기, 반 꽃 목표(달빛 응원).
 * 랭킹 점수·보호자 리포트·하루 점수에는 절대 들어가지 않아요.
 * 기록 칸(JSON): { earn:{날짜:꽃}, bm:{날짜:오늘의 건물 미션 꽃(k38, 하루 한 번 5송이)}, ck:쿠키로 바꾼 개수, egg:[{d:날짜,p:10}], acc:펫장식, g:{날짜:25분 완주 횟수}, given:반 목표에 보탠 꽃 }
 */
var LIB = { hv: 3, start: 3, furn: 15,  // k46: furn = 🛋️ 가구 선물 꽃 (집 가구에만 쓰여요, 학생마다 한 번)
  earnDay: 8, bmDay: 5, snDay: 2, gDay: 4, sqDay: 3, usDay: 2, ckCost: 3, eggCost: 10, gaugePer: 20, classGoal: 150, acc: { none: 0, flower: 5, ribbon: 5, crown: 8 },
  /* k25: 꽃집 '내 꾸미기'·'집 가구' (도서관 index.html ITEMS와 같은 값) */
  item: { headphone: 6, moonband: 6, strawhat: 8, leaf: 4, starpin: 5, scarf: 7, bed: 8, shelf: 6, plant: 3, rug: 4, lamp: 5, sofa: 8, desk: 6, scope: 10, bowl: 7, piano: 12,
    canopy: 12, hammock: 9, bean: 5, tent: 9, fire: 10, teddy: 6, tea: 5, cush: 2, bench: 5, globe: 7, flowers: 4, snowman: 6, lamppost: 6, robot: 12,
    bunkbed: 14, moonbed: 13, rocking: 6, swing: 9, vanity: 7, kitchen: 10, cattower: 7, aquarium: 11, train: 8, wardrobe: 7 },  // k47: 새 가구
  home: { bed: 1, shelf: 1, plant: 1, rug: 1, lamp: 1, sofa: 1, desk: 1, scope: 1, bowl: 1, piano: 1,
    canopy: 1, hammock: 1, bean: 1, tent: 1, fire: 1, teddy: 1, tea: 1, cush: 1, bench: 1, globe: 1, flowers: 1, snowman: 1, lamppost: 1, robot: 1,
    bunkbed: 1, moonbed: 1, rocking: 1, swing: 1, vanity: 1, kitchen: 1, cattower: 1, aquarium: 1, train: 1, wardrobe: 1 } };
function libRead_(id) {
  var rs = rows_('lib');
  for (var i = 0; i < rs.length; i++) if (String(rs[i][0]) === id) { var L = {}, G = null; try { L = JSON.parse(rs[i][2] || '{}'); } catch (e) {} try { G = rs[i][3] ? JSON.parse(rs[i][3]) : null; } catch (e) {} return { lib: L, gr: G, rowNo: i + 2 }; }
  return { lib: {}, gr: null, rowNo: 0 };
}
function libClean_(L) {
  L = L || {};
  var out = { earn: {}, bm: {}, ck: 0, egg: [], acc: 'none', accOwn: {}, own: {}, g: {}, given: 0, sq: {}, us: {}, sn: {} };
  var re = /^\d{4}-\d{2}-\d{2}$/;
  Object.keys(L.earn || {}).forEach(function (d) { if (re.test(d)) out.earn[d] = Math.max(0, Math.min(LIB.earnDay, Math.floor(Number(L.earn[d]) || 0))); });
  Object.keys(L.bm || {}).forEach(function (d) { if (re.test(d)) out.bm[d] = Math.max(0, Math.min(LIB.bmDay, Math.floor(Number(L.bm[d]) || 0))); });
  Object.keys(L.g || {}).forEach(function (d) { if (re.test(d)) out.g[d] = Math.max(0, Math.min(LIB.gDay, Math.floor(Number(L.g[d]) || 0))); });
  Object.keys(L.sq || {}).forEach(function (d) { if (re.test(d)) out.sq[d] = Math.max(0, Math.min(LIB.sqDay, Math.floor(Number(L.sq[d]) || 0))); });
  Object.keys(L.us || {}).forEach(function (d) { if (re.test(d)) out.us[d] = Math.max(0, Math.min(LIB.usDay, Math.floor(Number(L.us[d]) || 0))); });
  Object.keys(L.sn || {}).forEach(function (d) { if (re.test(d)) out.sn[d] = Math.max(0, Math.min(LIB.snDay, Math.floor(Number(L.sn[d]) || 0))); });  // k41: ❄️ 눈싸움 충전 (꽃 1송이 = 3판, 하루 2송이)
  (Array.isArray(L.egg) ? L.egg : []).forEach(function (x) { if (x && re.test(String(x.d))) out.egg.push({ d: String(x.d), p: LIB.eggCost }); });
  out.ck = Math.max(0, Math.floor(Number(L.ck) || 0));
  out.given = Math.max(0, Math.floor(Number(L.given) || 0));
  Object.keys(L.accOwn || {}).forEach(function (k) { if (LIB.acc[k] != null) out.accOwn[k] = 1; });
  Object.keys(L.own || {}).forEach(function (k) { if (LIB.item[k] != null) out.own[k] = 1; });
  out.acc = LIB.acc[L.acc] != null && (L.acc === 'none' || out.accOwn[L.acc]) ? L.acc : 'none';
  out.bk = libBkClean_(L.bk);
  return out;
}
function libSum_(L) {
  var earned = LIB.start; Object.keys(L.earn).forEach(function (d) { earned += L.earn[d]; }); Object.keys(L.bm || {}).forEach(function (d) { earned += L.bm[d]; });
  var spent = L.ck * LIB.ckCost + L.egg.length * LIB.eggCost + L.given;
  Object.keys(L.accOwn).forEach(function (k) { spent += LIB.acc[k]; });
  var hs = 0; Object.keys(L.own || {}).forEach(function (k) { if (LIB.home[k]) hs += LIB.item[k] || 0; else spent += LIB.item[k] || 0; });
  spent += Math.max(0, hs - LIB.furn);  // k46: 가구 값은 선물 꽃부터 써요
  Object.keys(L.sn || {}).forEach(function (d) { spent += L.sn[d]; });
  var g = 0; Object.keys(L.g).forEach(function (d) { g += L.g[d]; });
  var sq = 0; Object.keys(L.sq || {}).forEach(function (d) { sq += L.sq[d]; });
  var us = 0; Object.keys(L.us || {}).forEach(function (d) { us += L.us[d]; });
  return { earned: earned, spent: spent, fl: earned - spent, g: g, sq: sq, us: us };
}
function libClass_() {
  var c = CacheService.getScriptCache(), hit = c.get('libClass');
  if (hit) return Number(hit) || 0;
  var n = 0; rows_('lib').forEach(function (r) { try { n += Math.max(0, Number(JSON.parse(r[2] || '{}').given) || 0); } catch (e) {} });
  c.put('libClass', String(n), 60);
  return n;
}
/* 스터디아 앱이 load 때 받는 요약: 쿠키·알 부화 점수·게이지 충전 횟수(25분 g·스터디아 퀘스트 sq·단원 도장 us), 오늘 스터디아 퀘스트 현황(qd/qn) */
function libSummary_(id) {
  try {
    var R = libRead_(id), L = libClean_(R.lib), S = libSum_(L); var day = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    var Q = libSkq_(R.gr, day);
    return { ck: L.ck, egg: L.egg, g: S.g, sq: S.sq, us: S.us, fl: S.fl, cls: libClass_(), goal: LIB.classGoal, day: day, td: L.g[day] || 0, qn: Q.n, qd: Q.d, ql: Q.list, bkPc: L.bk.pc, bkReady: Math.max(0, L.bk.made - L.bk.sent) };
  } catch (e) { return null; }
}
/* 도서관 성장 기록 속 오늘의 스터디아 퀘스트: 몇 개 중 몇 개 끝냈는지 */
function libSkq_(G, day) {
  var q = (G || {})['lib3d-skq'] || {}, n = 0, d = 0;
  if (q.d === day && Array.isArray(q.list)) q.list.forEach(function (x) { n++; if (x && (q.done || {})[x.id]) d++; });
  return { n: n, d: d, list: q.d === day && Array.isArray(q.list) ? q.list.map(function (x) { return { t: String(x.t || '').slice(0, 60), done: (q.done || {})[x.id] ? 1 : 0 }; }) : [] };
}
/* 스터디아 오늘 공부 계획 → 도서관 '스터디아 퀘스트' 재료. 과목은 앱의 ACT 표와 같아요 (m 수학 e 영어 k 국어 b EBS w 숙제 r 책) */
var LIB_ACT_S = { math: 'm', eng: 'e', kor: 'k', ebs: 'b', m1: 'w', m2: 'w', school: 'w', book: 'r', z2a: 'm', z2b: 'e', z3a: 'm', z3b: 'b', z3c: 'k', z4a: 'm', z4b: 'k', z4c: 'b', z4d: 'e' };
function libPlan_(id) {
  try {
    var day = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), rec = readState_(id), S = rec && rec.state ? JSON.parse(rec.state) : {};
    var L = (S.logs || {})[day] || {}, acts = [], seen = {};
    (L.q || []).forEach(function (q) { var s = q && LIB_ACT_S[q.a]; if (!s) return; if (seen[s]) { if (!q.done) seen[s].done = 0; return; } seen[s] = { s: s, done: q.done ? 1 : 0 }; acts.push(seen[s]); });
    if (!acts.length) ['m', 'e', 'k', 'b', 'w'].forEach(function (s) { acts.push({ s: s, done: 0 }); });
    var P = S.libPick && S.libPick.d === day ? S.libPick : {}, pick = {};
    ['m', 'e', 'k', 'b'].forEach(function (s) { if (P[s] && /^[a-z0-9]{1,8}$/.test(String(P[s]))) pick[s] = String(P[s]); });
    return { day: day, acts: acts, pick: pick };
  } catch (e) { return null; }
}
function libLoad_(b) {
  var u = auth_(b, 'student');
  if (isTrial_(u.row)) { var L0 = libClean_({}); return { bkEv: [], bkRule: LIB_BK, lib: L0, sum: libSum_(L0), cls: libClass_(), rule: LIB, name: libPubName_(u.id), plan: libPlan_(u.id), trial: 1 }; }  // k35: 체험은 늘 처음부터
  var R0 = libRead_(u.id), L = libClean_(R0.lib), ev = [];
  if (R0.rowNo) {
    var before = JSON.stringify(L.bk); ev = libBook_(L, u.id);
    if (JSON.stringify(L.bk) !== before) {
      var lock = LockService.getScriptLock(); lock.waitLock(20000);
      try { var R1 = libRead_(u.id); L = libClean_(R1.lib); ev = libBook_(L, u.id); sheet_('lib').getRange(R1.rowNo, 2, 1, 2).setValues([[new Date(), JSON.stringify(L)]]); } finally { lock.releaseLock(); }
    }
  }
  return { bkEv: ev, bkRule: LIB_BK, lib: L, sum: libSum_(L), cls: libClass_(), rule: LIB, name: libPubName_(u.id), plan: libPlan_(u.id) };
}
function libSave_(b) {
  var u = auth_(b, 'student');
  if (isTrial_(u.row)) { var T = libClean_(b.lib); T.bk = libBkClean_({}); var TS = libSum_(T); if (TS.fl < 0) fail_('꽃이 모자라요', 'lib_short'); return { lib: T, sum: TS, cls: libClass_(), bkEv: [], trial: 1 }; }  // k35: 체험 기록은 서버에 안 남겨요
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var prev = libRead_(u.id), P = libClean_(prev.lib), N = libClean_(b.lib);
    var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    // 지난 날짜 기록은 서버 값을 지켜요 (오늘 것만 바뀔 수 있음). 쓴 기록(쿠키·알·장식·보탠 꽃)은 줄어들지 않아요.
    Object.keys(N.earn).forEach(function (d) { if (d !== today) N.earn[d] = P.earn[d] || 0; });
    Object.keys(P.earn).forEach(function (d) { if (N.earn[d] == null) N.earn[d] = P.earn[d]; });
    Object.keys(N.g).forEach(function (d) { if (d !== today) N.g[d] = P.g[d] || 0; });
    Object.keys(P.g).forEach(function (d) { if (N.g[d] == null) N.g[d] = P.g[d]; });
    ['sq', 'us', 'bm'].forEach(function (f) {
      Object.keys(N[f]).forEach(function (d) { if (d !== today) N[f][d] = P[f][d] || 0; });
      Object.keys(P[f]).forEach(function (d) { if (N[f][d] == null) N[f][d] = P[f][d]; });
    });
    // k40: 눈싸움 충전은 지난 날짜는 서버 값, 오늘은 줄어들지 않게 (쓴 꽃은 돌아오지 않아요)
    Object.keys(N.sn).forEach(function (d) { if (d !== today) N.sn[d] = P.sn[d] || 0; else if (N.sn[d] < (P.sn[d] || 0)) N.sn[d] = P.sn[d]; });
    Object.keys(P.sn).forEach(function (d) { if (N.sn[d] == null) N.sn[d] = P.sn[d]; });
    if (N.ck < P.ck) N.ck = P.ck;
    if (N.given < P.given) N.given = P.given;
    if (N.egg.length < P.egg.length) N.egg = P.egg;
    Object.keys(P.accOwn).forEach(function (k) { N.accOwn[k] = 1; });
    Object.keys(P.own || {}).forEach(function (k) { N.own[k] = 1; });
    N.bk = P.bk; var ev = libBook_(N, u.id); // 책알 장부는 서버만 바꿔요 (앱이 보낸 bk는 안 씀)
    var S = libSum_(N);
    if (S.fl < 0) fail_('꽃이 모자라요', 'lib_short');
    var raw = JSON.stringify(N), sh = sheet_('lib');
    if (prev.rowNo) sh.getRange(prev.rowNo, 2, 1, 2).setValues([[new Date(), raw]]);
    else sh.appendRow([u.id, new Date(), raw]);
    if (N.given !== P.given) CacheService.getScriptCache().remove('libClass');
    return { lib: N, sum: S, cls: libClass_(), bkEv: ev };
  } finally { lock.releaseLock(); }
}

/* 도서관 성장 기록 (경험치·레벨·퀘스트·💎 별빛 보석·나만의 정원·단원/학자 도장·지식의 조각·물고기 도감·지식 주머니)
 * 게임 안에서만 쓰고 랭킹·보호자 리포트에는 넣지 않아요. '도서관' 탭 4번째 칸 '성장'에 JSON으로 저장.
 * 다른 기기의 옛 기록이 새 기록을 덮지 않도록, 경험치가 줄어드는 저장은 받지 않고 서버 기록을 돌려줘요. */
var LIBGR_MAX = 45000;
function libGrRead_(id) {
  var rs = rows_('lib');
  for (var i = 0; i < rs.length; i++) if (String(rs[i][0]) === id) { var G = null; try { G = rs[i][3] ? JSON.parse(rs[i][3]) : null; } catch (e) {} return { gr: G, rowNo: i + 2 }; }
  return { gr: null, rowNo: 0 };
}
function libGrXp_(G) { try { return Math.max(0, Number(G['lib3d-xp'].xp) || 0); } catch (e) { return -1; } }
function libGrLoad_(b) {
  var u = auth_(b, 'student');
  if (isTrial_(u.row)) return { gr: null, trial: 1 };
  return { gr: libGrRead_(u.id).gr };
}
function libGrSave_(b) {
  var u = auth_(b, 'student');
  var G = b.gr;
  if (!G || typeof G !== 'object' || Array.isArray(G)) fail_('기록 형식이 맞지 않아요', 'bad_gr');
  var raw = JSON.stringify(G);
  if (raw.length > LIBGR_MAX) fail_('성장 기록이 너무 커요', 'gr_big');
  if (isTrial_(u.row)) return { gr: G, trial: 1 };  // k35: 체험 기록은 서버에 안 남겨요
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var prev = libGrRead_(u.id);
    if (prev.gr && libGrXp_(G) < libGrXp_(prev.gr)) {
      var nm0 = libNm_(G);  // k37: 기록은 서버 것을 두더라도 도서관 이름은 새 이름으로
      if (nm0 && nm0 !== libNm_(prev.gr)) { prev.gr._nm = nm0; var raw0 = JSON.stringify(prev.gr); if (raw0.length <= LIBGR_MAX) sheet_('lib').getRange(prev.rowNo, 4).setValue(raw0); }
      return { gr: prev.gr, kept: 1 };
    }
    var sh = sheet_('lib');
    if (!sh.getRange(1, 4).getValue()) sh.getRange(1, 4).setValue('성장').setFontWeight('bold');
    if (prev.rowNo) { sh.getRange(prev.rowNo, 2).setValue(new Date()); sh.getRange(prev.rowNo, 4).setValue(raw); }
    else sh.appendRow([u.id, new Date(), '{}', raw]);
    return { gr: G };
  } finally { lock.releaseLock(); }
}

/* 선생님 화면용 도서관 요약 (성장 칸에서 계산): 레벨 경험치, 최근 7일 공부 시간·오늘의 배움·퀴즈·오답 복습, 완료 단원, 첫 시도 정답률, 학자 도장·조각 */
/* k37: 도서관 첫 화면에 적은 이름(스터디아 학생은 캐릭터 이름) — 성장 기록의 _nm */
function libNm_(G) { return String((G && G._nm) || '').replace(/[<>]/g, '').trim().slice(0, 10); }
/* k37: 도서관에서 다른 친구에게 보이는 이름 — 진짜 이름(계정 관리용)은 절대 안 써요.
 * 선생님이 바꿔 준 캐릭터 이름 → 스터디아 캐릭터 이름 → 도서관 첫 화면에 적은 이름(성장 기록 _nm) → '친구' */
function libPubNames_() {
  var c = CacheService.getScriptCache(), hit = c.get('libPN');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var nm = {}, ch = {}, ln = {}, real = {};
  try { eachState_(function (id, sum) { if (sum && sum.char && sum.char.name) ch[String(id)] = String(sum.char.name).trim().slice(0, 8); }); } catch (e) {}
  try { rows_('lib').forEach(function (r) { if (!r[0] || !r[3]) return; try { var n = libNm_(JSON.parse(r[3])); if (n) ln[String(r[0])] = n; } catch (e) {} }); } catch (e) {}
  rows_('acc').forEach(function (r) { var id = String(r[A.id] || ''); if (!id) return; nm[id] = cnameOf_(r) || ch[id] || ln[id] || '친구'; real[id] = String(r[A.name] || '').trim(); });
  var out = { n: nm, r: real };
  try { c.put('libPN', JSON.stringify(out), 300); } catch (e) {}
  return out;
}
function libPubName_(id) { var m = libPubNames_().n; return m[String(id)] || '친구'; }
function libGrBriefAll_() {
  var out = {}, d7 = dayKey_(-6), d14 = dayKey_(-13);
  rows_('lib').forEach(function (r) {
    if (!r[0] || !r[3]) return;
    try {
      var G = JSON.parse(r[3]), lg = G['lib3d-log'] || {}, days = lg.days || {}, w = { m: 0, l: 0, q: 0, ok: 0, n: 0, rv: 0 }, rvAll = 0, last = '';
      Object.keys(days).forEach(function (k) { var D = days[k] || {}; rvAll += Number(D.rv) || 0; if ((D.m || D.l || D.q || D.rv) && k > last) last = k; if (k >= d7) ['m', 'l', 'q', 'ok', 'n', 'rv'].forEach(function (f) { w[f] += Number(D[f]) || 0; }); });
      // k40: 날마다 기록(최근 14일) — 선생님 화면 '📋 도서관 오늘·주간' (오늘·이번 주·지난주 정리)
      var dd = {}, dz = function (k) { return dd[k] || (dd[k] = {}); };
      Object.keys(days).forEach(function (k) { if (k < d14) return; var D = days[k] || {}, o = dz(k); ['m', 'l', 'q', 'ok', 'n', 'rv'].forEach(function (f) { var v = Number(D[f]) || 0; if (v) o[f] = v; });
        if (D.s && typeof D.s === 'object') { var s = {}; Object.keys(D.s).forEach(function (h) { var a = D.s[h]; if (Array.isArray(a) && /^[a-z]{1,10}$/.test(h)) s[h] = [Number(a[0]) || 0, Number(a[1]) || 0]; }); if (Object.keys(s).length) o.s = s; } });
      try { var LB = JSON.parse(r[2] || '{}'); ['g', 'us', 'sq'].forEach(function (f) { Object.keys(LB[f] || {}).forEach(function (k) { if (k >= d14 && Number(LB[f][k])) dz(k)[f === 'us' ? 'st' : f] = Number(LB[f][k]); }); }); } catch (e2) {}
      var lf0 = G['lib3d-lf'] || {}; Object.keys(lf0.stamp || {}).forEach(function (u) { var k = String(lf0.stamp[u]); if (k >= d14 && /^\d{4}-\d{2}-\d{2}$/.test(k)) { var o = dz(k); (o.su = o.su || []).push(String(libUnitName_(u) || u).slice(0, 30)); } });
      var fa = 0, fb = 0; Object.keys(lg.first || {}).forEach(function (k) { var x = lg.first[k] || []; fa += Number(x[0]) || 0; fb += Number(x[1]) || 0; });
      var g4 = G['lib3d-g4'] || {}, lf = G['lib3d-lf'] || {};
      out[String(r[0])] = { xp: Math.max(0, Number((G['lib3d-xp'] || {}).xp) || 0), w: w, rvAll: rvAll, units: Object.keys(lf.stamp || {}).length, tot: Number(lg.tot) || 0,
        nm: libNm_(G), first: fb ? Math.round(fa / fb * 100) : null, sc: Object.keys(g4.sc || {}).length, fr: Object.keys(g4.fr || {}).length, last: last, dd: dd };
    } catch (e) {}
  });
  return out;
}

/* 보호자 리포트용 도서관 공부 기록 (12-13 결정: 공부 기록은 넣고 게임 기록은 빼요)
 * 25분 집중 완주(오늘·이번 주), 단원 도장(이번 주 받은 것·모두), 과목별 정답률(이번 주·지난주), 다시 볼 문제(단원별 개수), 오늘 스터디아 퀘스트.
 * 경험치·레벨·보석·정원·낚시·오목 승패·스티커는 넣지 않아요. */
var LIB_SUBJ = { obs: '수학', jip: '국어', en: '영어', sci: '과학', museum: '한국사', seodang: '한자', ai: 'AI' };
var LIB_UNIT = { 'obs:num': '수와 자릿값', 'obs:pm': '덧셈·뺄셈·혼합 계산', 'obs:md': '곱셈과 나눗셈', 'obs:fr': '분수와 소수', 'jip:spell': '맞춤법', 'jip:prov': '속담', 'jip:idiom4': '사자성어',
  'en:lv1': '영어 1단계', 'en:lv2': '영어 2단계', 'en:lv3': '영어 3단계', 'sci:mov': '운동과 에너지', 'sci:mat': '물질', 'sci:bio': '생명', 'sci:ear': '지구와 우주',
  'museum:pre': '고대 낱말', 'museum:gor': '고려 낱말', 'museum:jos': '조선 낱말', 'museum:mod': '근현대 낱말', 'seodang:8급': '한자 8급', 'seodang:7급': '한자 7급', 'seodang:6급': '한자 6급', 'seodang:준5급': '한자 준5급',
  'ai:know': 'AI 알아보기', 'ai:check': '똑똑하게 확인하기', 'ai:safe': '안전하고 바르게' };
function libUnitName_(k) { var h = String(k).split(':')[0]; return LIB_UNIT[k] ? (LIB_SUBJ[h] && LIB_UNIT[k].indexOf(LIB_SUBJ[h]) < 0 ? LIB_SUBJ[h] + ' ' : '') + LIB_UNIT[k] : null; }
function libParent_(id) {
  var R = libRead_(id); if (!R.rowNo) return null;
  var L = libClean_(R.lib), G = R.gr || {}, day = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  var dt = new Date(); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); var wk = Utilities.formatDate(dt, TZ, 'yyyy-MM-dd');
  dt.setDate(dt.getDate() - 7); var pw = Utilities.formatDate(dt, TZ, 'yyyy-MM-dd');
  var fT = L.g[day] || 0, fW = 0; Object.keys(L.g).forEach(function (d) { if (d >= wk) fW += L.g[d]; });
  var lg = G['lib3d-log'] || {}, days = lg.days || {}, acc = {}, mW = 0;
  Object.keys(days).forEach(function (d) {
    var D = days[d] || {}, w = d >= wk ? 0 : d >= pw ? 1 : -1; if (w < 0) return; if (!w) mW += Number(D.m) || 0;
    Object.keys(D.s || {}).forEach(function (h) { if (!LIB_SUBJ[h]) return; var a = acc[h] || (acc[h] = [0, 0, 0, 0]), x = D.s[h] || []; a[w * 2] += Number(x[0]) || 0; a[w * 2 + 1] += Number(x[1]) || 0; });
  });
  var lf = G['lib3d-lf'] || {}, stW = [], stN = 0;
  Object.keys(lf.stamp || {}).forEach(function (k) { var nm = libUnitName_(k); if (!nm) return; stN++; if (String(lf.stamp[k]) >= wk) stW.push(nm); });
  var wr = [], wrN = 0; Object.keys(lf._wrN || {}).forEach(function (k) { var n = Number(lf._wrN[k]) || 0, nm = libUnitName_(k); if (!n || !nm) return; wrN += n; wr.push([nm, n]); });
  wr.sort(function (a, b) { return b[1] - a[1]; });
  var Q = libSkq_(G, day);
  return { day: day, fT: fT, fW: fW, mW: mW, stW: stW, stN: stN, acc: Object.keys(acc).map(function (h) { var a = acc[h]; return { s: LIB_SUBJ[h], ok: a[0], n: a[1], pok: a[2], pn: a[3] }; }).filter(function (x) { return x.n || x.pn; }),
    wrN: wrN, wr: wr.slice(0, 5), qn: Q.n, qd: Q.d, ql: Q.list };
}

/* ===================== 도서관 오류 기록 (k23) =====================
 * 도서관 화면이 자동으로 남기는 기록(끼임·흔들림·입장 실패·화면 오류·느려짐)과 학생이 누른 '오류 신고'.
 * 로그인 안 한 혼자 모드도 받아요(아이디 칸은 비우고 기기 번호·닉네임만). 기기마다 10분에 60건까지. */
var LERR_MAX = 8000;
var LERR_KIND = { stuck: 1, shake: 1, enter: 1, slow: 1, js: 1, pos: 1, etc: 1 };
function libErr_(b) {
  var id = '', name = '';
  try { if (b.token) { var u = verifyToken_(b.token); id = u.id; var f = findAccount_(id); if (f) name = String(f.row[A.name] || ''); } } catch (x) { id = ''; }
  var dev = cut_(String(b.dev || '').replace(/[^a-z0-9]/gi, ''), 12) || '?';
  var list = Array.isArray(b.list) ? b.list.slice(0, 20) : [];
  if (!list.length) return { n: 0 };
  var cache = CacheService.getScriptCache(), key = 'lerr:' + (id || dev), n = Number(cache.get(key) || 0);
  if (n >= 60) return { dropped: true };
  cache.put(key, String(n + list.length), 600);
  var now = new Date(), ua = cut_(b.ua, 200);
  var rows = list.map(function (e) {
    e = e || {}; var at = new Date(e.at); if (isNaN(at.getTime()) || at > now || now - at > 7 * 864e5) at = now;
    var w = LERR_KIND[e.w] ? e.w : 'etc', k = e.k === 'report' ? '신고' : '자동';
    var x = Number(e.x), z = Number(e.z);
    return [at, id, cut_(name, 20), dev, k, w, cut_(e.p, 16), cut_(e.n, 24), isFinite(x) ? Math.round(x * 10) / 10 : '', isFinite(z) ? Math.round(z * 10) / 10 : '', cut_(e.m, 300), cut_(e.v, 20), ua, cut_(e.nick, 12), ''];
  });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_('lerr'), last = sh.getLastRow();
    sh.getRange(last + 1, 1, rows.length, rows[0].length).setValues(rows);
    if (last + rows.length > LERR_MAX + 1) sh.deleteRows(2, 1000);
  } finally { lock.releaseLock(); }
  return { n: rows.length };
}
function lerrRow_(r, rowNo) {
  return { row: rowNo, at: iso_(r[0]), id: String(r[1] || ''), name: String(r[2] || ''), dev: String(r[3] || ''), k: String(r[4] || ''), w: String(r[5] || ''), p: String(r[6] || ''), n: String(r[7] || ''), x: r[8] === '' ? null : Number(r[8]), z: r[9] === '' ? null : Number(r[9]), m: String(r[10] || ''), v: String(r[11] || ''), ua: String(r[12] || ''), nick: String(r[13] || ''), done: r[14] ? iso_(r[14]) : '' };
}
/** 선생님 화면: 최근 기록 (기본 30일, 최대 1500건, 최신순) */
function adminLibErr_(b) {
  auth_(b, 'admin');
  var days = Math.max(1, Math.min(90, Number(b.days) || 30)), since = new Date(Date.now() - days * 864e5);
  var sh = sheet_('lerr'), last = sh.getLastRow(), out = [];
  if (last > 1) {
    var from = Math.max(2, last - 2999), vals = sh.getRange(from, 1, last - from + 1, SHEETS.lerr.head.length).getValues();
    for (var i = vals.length - 1; i >= 0 && out.length < 1500; i--) {
      var at = vals[i][0] instanceof Date ? vals[i][0] : new Date(vals[i][0]);
      if (at < since) break;
      out.push(lerrRow_(vals[i], from + i));
    }
  }
  return { list: out, days: days, total: Math.max(0, last - 1) };
}
/** 선생님이 '확인함'(고침) 표시: rows = [{row, at}] (시각이 맞는 줄만 바꿔요) */
function adminLibErrDone_(b) {
  var u = auth_(b, 'admin');
  var rows = Array.isArray(b.rows) ? b.rows.slice(0, 500) : [], undo = !!b.undo, n = 0;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_('lerr'), last = sh.getLastRow(), col = SHEETS.lerr.head.length;
    rows.forEach(function (x) {
      var r = Number(x && x.row); if (!(r >= 2 && r <= last)) return;
      var at = sh.getRange(r, 1).getValue(); if (iso_(at) !== String(x.at)) return;
      sh.getRange(r, col).setValue(undo ? '' : new Date()); n++;
    });
  } finally { lock.releaseLock(); }
  return { n: n };
}
/** 보호자 링크: 그 아이 기록만 (최근 30일, 최대 30건) — 좌표·브라우저 정보는 빼요 */
function libErrParent_(id) {
  if (!id) return null;
  var sh = sheet_('lerr'), last = sh.getLastRow(), out = [], since = new Date(Date.now() - 30 * 864e5);
  if (last < 2) return { list: [] };
  var from = Math.max(2, last - 2999), vals = sh.getRange(from, 1, last - from + 1, SHEETS.lerr.head.length).getValues();
  for (var i = vals.length - 1; i >= 0 && out.length < 30; i--) {
    var at = vals[i][0] instanceof Date ? vals[i][0] : new Date(vals[i][0]);
    if (at < since) break;
    if (String(vals[i][1]) !== id) continue;
    var r = lerrRow_(vals[i], 0);
    out.push({ at: r.at, k: r.k, w: r.w, n: r.n, m: r.k === '신고' ? r.m : '', done: r.done ? 1 : 0 });
  }
  return { list: out };
}

/* ===================== 도서관 한마디 · 열람실 방명록 (k25) =====================
 * 종류 master: 열람실 '별빛 마스터'에게 남기는 한마디 → 선생님만 봐요, 선생님이 답장하면 그 아이 화면에 '💌 답장'.
 * 종류 guest : 열람실 방명록 → 로그인한 친구들이 함께 봐요(닉네임·스티커·글·시각). 자기 글은 지울 수 있어요.
 * 고운 말 거르기는 화면과 서버 둘 다. 선생님은 숨기기(되돌리기 가능)로 지워요. 하루에 한마디 5번·방명록 5번. */
var NOTE = { max: { master: 80, guest: 40 }, day: { master: 5, guest: 5 }, keep: 6000,
  stk: { heart: 1, star: 1, flower: 1, flame: 1, smile: 1, crown: 1, sparkle: 1, moon: 1 } };
var NOTE_BAD = ['씨발', '시발', '씨바', '시바ㄹ', 'ㅅㅂ', 'ㅆㅂ', 'ㅅ ㅂ', '병신', '븅신', '빙신', 'ㅂㅅ', '좆', '존나', '졸라', 'ㅈㄴ', '개새', '개색', '개세', '새끼', '색기', 'ㅅㄲ', '미친', '미쳤', 'ㅁㅊ', '닥쳐', '닥치', '꺼져', '지랄', 'ㅈㄹ', '염병', '엿먹', '뒤져', '뒈져', '죽어', '죽을래', '죽여', '등신', '멍청', '찐따', '느금', '니애미', '니엄마', '애미', '애비', '패드립', 'fuck', 'shit', 'bitch', 'sex', '섹스', '야동'];
function noteBad_(t) {
  var s = String(t || '').toLowerCase().replace(/[\s.,!?~^*_\-+=()\[\]{}'"`|\\/:;<>@#$%&0-9ㅋㅎㅠㅜ]/g, '');
  for (var i = 0; i < NOTE_BAD.length; i++) if (s.indexOf(NOTE_BAD[i].replace(/\s/g, '')) >= 0) return true;
  if (/\d[\d\s-]{7,}\d/.test(String(t)) || /https?:|www\.|\.com|\.kr|카톡아이디|오픈채팅/i.test(String(t))) return true;  // 전화번호·링크 같은 개인 정보
  return false;
}
function noteRow_(r, rowNo) {
  return { row: rowNo, at: iso_(r[0]), k: String(r[1] || ''), id: String(r[2] || ''), name: String(r[3] || ''), nick: String(r[4] || ''), s: String(r[5] || ''), t: String(r[6] || ''), re: String(r[7] || ''), reAt: r[8] ? iso_(r[8]) : '', hide: r[9] ? 1 : 0, by: String(r[9] || ''), rx: String(r[10] || ''), rxAt: r[11] ? iso_(r[11]) : '' };
}
function noteVals_(maxRows) {
  var sh = sheet_('note'), last = sh.getLastRow();
  if (last < 2) return { sh: sh, from: 2, vals: [] };
  var from = Math.max(2, last - (maxRows || 3000) + 1);
  return { sh: sh, from: from, vals: sh.getRange(from, 1, last - from + 1, SHEETS.note.head.length).getValues() };
}
/** 학생: 방명록(최근 30개, 숨김 빼고) + 내 한마디(최근 20개, 답장 포함) */
function libNickSafe_(g) {  // k37: 방명록 이름이 그 아이의 진짜 이름이면 도서관 이름으로 바꿔 보여요
  var P = libPubNames_(), real = P.r[g.id] || '', nk = String(g.nick || '').trim();
  if (!nk || (real && (nk === real || (real.length >= 2 && nk.indexOf(real) >= 0) || (real.length >= 3 && nk === real.slice(1))))) return (P.n[g.id] || '친구').slice(0, 10);
  return nk;
}
function libNotes_(b) {
  var u = auth_(b, 'student');
  var V = noteVals_(3000), guest = [], mine = [];
  for (var i = V.vals.length - 1; i >= 0; i--) {
    var r = V.vals[i], k = String(r[1]);
    if (k === 'guest' && !r[9] && guest.length < 30) { var g = noteRow_(r, V.from + i); guest.push({ row: g.row, at: g.at, nick: libNickSafe_(g), s: g.s, t: g.t, me: g.id === u.id ? 1 : 0, rx: g.rx }); }
    else if (k === 'master' && String(r[2]) === u.id && mine.length < 20) { var m = noteRow_(r, V.from + i); mine.push({ row: m.row, at: m.at, s: m.s, t: m.t, re: m.hide ? '' : m.re, reAt: m.hide ? '' : m.reAt, hide: m.hide, rx: m.rx, rxAt: m.rxAt }); }
    if (guest.length >= 30 && mine.length >= 20) break;
  }
  var used = { master: 0, guest: 0 }, today = dayKey_(0);
  V.vals.forEach(function (r) { if (String(r[2]) === u.id && used[r[1]] != null && Utilities.formatDate(r[0] instanceof Date ? r[0] : new Date(r[0]), TZ, 'yyyy-MM-dd') === today) used[r[1]]++; });
  return { guest: guest, mine: mine, left: { master: Math.max(0, NOTE.day.master - used.master), guest: Math.max(0, NOTE.day.guest - used.guest) }, rule: { max: NOTE.max, day: NOTE.day } };
}
/** 학생: 남기기 { k:'master'|'guest', s:스티커, t:글, nick:도서관 닉네임 } — 시각은 서버가 찍어요 */
function libNote_(b) {
  var u = auth_(b, 'student');
  var k = b.k === 'guest' ? 'guest' : 'master';
  var t = String(b.t || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, NOTE.max[k]);
  var s = NOTE.stk[b.s] ? b.s : '';
  if (!t && !s) fail_('한마디나 스티커를 골라 주세요', 'empty');
  if (noteBad_(t)) fail_('고운 말로 다시 써 볼까요? 🌱', 'bad_word');
  var nick = String(b.nick || '').replace(/[<>]/g, '').trim().slice(0, 10);
  if (noteBad_(nick)) nick = '';
  var name = cnameOf_(u.row) || String(u.row[A.name] || u.id), pub = libPubName_(u.id);  // name: 시트(선생님용), pub: 친구에게 보이는 이름
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var V = noteVals_(1500), today = dayKey_(0), n = 0;
    V.vals.forEach(function (r) { if (String(r[2]) === u.id && String(r[1]) === k && Utilities.formatDate(r[0] instanceof Date ? r[0] : new Date(r[0]), TZ, 'yyyy-MM-dd') === today) n++; });
    if (n >= NOTE.day[k]) fail_(k === 'guest' ? '방명록은 하루에 ' + NOTE.day.guest + '번까지 남길 수 있어요. 내일 또 와 주세요!' : '마스터에게는 하루에 ' + NOTE.day.master + '번까지 남길 수 있어요. 내일 또 들려 주세요!', 'limit');
    var now = new Date(), sh = V.sh, last = sh.getLastRow();
    sh.getRange(last + 1, 1, 1, SHEETS.note.head.length).setValues([[now, k, u.id, cut_(name, 20), nick || pub.slice(0, 10), s, t, '', '', '', '', '']]);
    if (last + 1 > NOTE.keep + 1) sh.deleteRows(2, 500);
  } finally { lock.releaseLock(); }
  return { at: now.toISOString(), left: NOTE.day[k] - n - 1 };
}
/** 학생: 내 방명록 글 지우기 (숨김으로 표시) */
function libNoteDel_(b) {
  var u = auth_(b, 'student');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_('note'), r = Number(b.row), last = sh.getLastRow();
    if (!(r >= 2 && r <= last)) fail_('이미 없어진 글이에요', 'gone');
    var v = sh.getRange(r, 1, 1, SHEETS.note.head.length).getValues()[0];
    if (iso_(v[0]) !== String(b.at) || String(v[2]) !== u.id) fail_('내 글만 지울 수 있어요', 'forbidden');
    sh.getRange(r, 10).setValue('본인');
  } finally { lock.releaseLock(); }
  return { n: 1 };
}
/** 선생님 화면: 최근 한마디·방명록 (기본 30일, 최대 1000건, 최신순) */
function adminNotes_(b) {
  auth_(b, 'admin');
  var days = Math.max(1, Math.min(120, Number(b.days) || 30)), since = new Date(Date.now() - days * 864e5);
  var V = noteVals_(4000), out = [];
  for (var i = V.vals.length - 1; i >= 0 && out.length < 1000; i--) {
    var at = V.vals[i][0] instanceof Date ? V.vals[i][0] : new Date(V.vals[i][0]);
    if (at < since) break;
    out.push(noteRow_(V.vals[i], V.from + i));
  }
  return { list: out, days: days };
}
function noteFind_(sh, x) {
  var r = Number(x && x.row), last = sh.getLastRow();
  if (!(r >= 2 && r <= last)) fail_('그 글을 찾지 못했어요. 새로 고침해 주세요', 'gone');
  if (iso_(sh.getRange(r, 1).getValue()) !== String(x.at)) fail_('그 사이 시트가 바뀌었어요. 새로 고침해 주세요', 'gone');
  return r;
}
/** 선생님 답장 { row, at, re } (빈 글이면 답장 지우기) */
function adminNoteReply_(b) {
  auth_(b, 'admin');
  var re = String(b.re || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 200);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { var sh = sheet_('note'), r = noteFind_(sh, b); sh.getRange(r, 8, 1, 2).setValues([[re, re ? new Date() : '']]); } finally { lock.releaseLock(); }
  return { reAt: re ? new Date().toISOString() : '' };
}
/** 선생님 반응 { row, at, rx: 스티커 키 여러 개를 쉼표로 (빈 글이면 반응 지우기) } — 하트·별 같은 스티커만 */
function adminNoteReact_(b) {
  auth_(b, 'admin');
  var rx = String(b.rx || '').split(',').filter(function (k) { return NOTE.stk[k]; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).slice(0, 4).join(',');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { var sh = sheet_('note'), r = noteFind_(sh, b); if (!sh.getRange(1, 11).getValue()) sh.getRange(1, 11, 1, 2).setValues([['반응', '반응시각']]).setFontWeight('bold'); sh.getRange(r, 11, 1, 2).setValues([[rx, rx ? new Date() : '']]); } finally { lock.releaseLock(); }
  return { rx: rx, rxAt: rx ? new Date().toISOString() : '' };
}
/** 선생님 숨기기·되돌리기 { rows:[{row,at}], undo } — 나쁜 말이 있으면 친구들 화면에서 바로 사라져요 */
function adminNoteHide_(b) {
  auth_(b, 'admin');
  var rows = Array.isArray(b.rows) ? b.rows.slice(0, 300) : [], n = 0;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_('note');
    rows.forEach(function (x) { try { var r = noteFind_(sh, x); sh.getRange(r, 10).setValue(b.undo ? '' : '선생님'); n++; } catch (e) {} });
  } finally { lock.releaseLock(); }
  return { n: n };
}

/* ===================== 📮 깃털 우체국 친구 쪽지 (k28) =====================
 * 학생 → 반 친구. 정해진 응원 문장 8개(KN.m)·스티커 6개(KN.s) 중에서만 골라요(글을 직접 쓰지 않아요).
 * 하루에 KN.day통. 받은 쪽지는 최근 14일·30통. 이름은 캐릭터 이름만(실명 없음). 선생님은 모두 보고 숨길 수 있어요. */
var KN = { day: 3, keep: 6000, inDays: 14,
  m: ['오늘도 화이팅! 💪', '같이 공부하자! 📚', '너 정말 멋져! ✨', '보스 같이 잡자! ⚔️', '어제 고마웠어! 🙏', '내일 도서관에서 만나! 🌙', '펫 진짜 귀엽다! 🐾', '우리 반 최고! 🏆'],
  s: ['⭐', '🌸', '🍀', '🔥', '🌈', '🎉'] };
function knVals_(maxRows) {
  var sh = sheet_('kn'), last = sh.getLastRow();
  if (last < 2) return { sh: sh, from: 2, vals: [] };
  var from = Math.max(2, last - (maxRows || 3000) + 1);
  return { sh: sh, from: from, vals: sh.getRange(from, 1, last - from + 1, SHEETS.kn.head.length).getValues() };
}
function knDay_(v) { return Utilities.formatDate(v instanceof Date ? v : new Date(v), TZ, 'yyyy-MM-dd'); }
function knChar_(id) {   /* 기록 탭 요약의 캐릭터 이름 (선생님이 바꾼 이름이 있으면 그 이름) */
  var acc = findAccount_(id), cn = acc ? cnameOf_(acc.row) : '';
  if (cn) return cn;
  var name = '';
  eachState_(function (sid, sum) { if (!name && sid === id && sum && sum.char) name = String(sum.char.name || ''); });
  return name.slice(0, 12) || '친구';
}
/** 학생: 받은 쪽지(최근 14일, 숨김 빼고) + 오늘 남은 통수 */
function kidNotes_(b) {
  var u = auth_(b, 'student');
  var V = knVals_(3000), inn = [], today = dayKey_(0), since = new Date(Date.now() - KN.inDays * 864e5), used = 0;
  for (var i = V.vals.length - 1; i >= 0; i--) {
    var r = V.vals[i], at = r[0] instanceof Date ? r[0] : new Date(r[0]);
    if (at < since) break;
    if (String(r[1]) === u.id && knDay_(at) === today) used++;
    if (String(r[3]) === u.id && !r[7] && inn.length < 30) inn.push({ row: V.from + i, at: iso_(r[0]), f: String(r[2] || ''), m: String(r[5] || ''), s: String(r[6] || '') });
  }
  return { list: inn, left: Math.max(0, KN.day - used), rule: { day: KN.day, m: KN.m, s: KN.s } };
}
/** 학생: 보내기 { to:친구 아이디, m:문장 번호, s:스티커 번호 } */
function kidNote_(b) {
  var u = auth_(b, 'student');
  var to = String(b.to || ''), mi = Number(b.m), si = Number(b.s);
  if (!to || to === u.id) fail_('받을 친구를 골라 주세요', 'bad_to');
  if (!(mi >= 0 && mi < KN.m.length)) fail_('응원 문장을 골라 주세요', 'bad_msg');
  if (!(si >= 0 && si < KN.s.length)) si = 0;
  var acc = findAccount_(to);
  if (!acc || !isActive_(acc.row) || acc.row[A.role] !== 'student') fail_('그 친구를 찾지 못했어요', 'bad_to');
  var me = knChar_(u.id), you = knChar_(to);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var V = knVals_(1500), today = dayKey_(0), n = 0;
    V.vals.forEach(function (r) { if (String(r[1]) === u.id && knDay_(r[0]) === today) n++; });
    if (n >= KN.day) fail_('쪽지는 하루에 ' + KN.day + '통까지 보낼 수 있어요. 내일 또 보내요!', 'limit');
    var sh = V.sh, last = sh.getLastRow(), now = new Date();
    sh.getRange(last + 1, 1, 1, SHEETS.kn.head.length).setValues([[now, u.id, me, to, you, KN.m[mi], KN.s[si], '']]);
    if (last + 1 > KN.keep + 1) sh.deleteRows(2, 500);
  } finally { lock.releaseLock(); }
  return { left: KN.day - n - 1, to: you };
}
/** 선생님 화면: 최근 친구 쪽지 (기본 30일, 최신순) */
function adminKidNotes_(b) {
  auth_(b, 'admin');
  var days = Math.max(1, Math.min(120, Number(b.days) || 30)), since = new Date(Date.now() - days * 864e5);
  var V = knVals_(4000), out = [];
  for (var i = V.vals.length - 1; i >= 0 && out.length < 1000; i--) {
    var r = V.vals[i], at = r[0] instanceof Date ? r[0] : new Date(r[0]);
    if (at < since) break;
    out.push({ row: V.from + i, at: iso_(r[0]), from: String(r[1]), fn: String(r[2]), to: String(r[3]), tn: String(r[4]), m: String(r[5]), s: String(r[6]), hide: r[7] ? 1 : 0 });
  }
  return { list: out, days: days };
}
/** 선생님 숨기기·되돌리기 { row, at, undo } */
function adminKidNoteHide_(b) {
  auth_(b, 'admin');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_('kn'), r = Number(b.row), last = sh.getLastRow();
    if (!(r >= 2 && r <= last) || iso_(sh.getRange(r, 1).getValue()) !== String(b.at)) fail_('그 사이 시트가 바뀌었어요. 새로 고침해 주세요', 'gone');
    sh.getRange(r, 8).setValue(b.undo ? '' : '선생님');
  } finally { lock.releaseLock(); }
  return { n: 1 };
}

/* ===================== 도우미 ===================== */
function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(function (k) {
    var def = SHEETS[k];
    var sh = ss.getSheetByName(def.name) || ss.insertSheet(def.name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, def.head.length).setValues([def.head]).setFontWeight('bold');
      sh.setFrozenRows(1);
      // 아이디·날짜·코드가 숫자나 날짜로 바뀌지 않게 글자 형식으로 고정
      var textCols = { kn: 'B:E', note: 'B:E', lerr: 'B:D', lib: 'A:A', acc: 'A:G', st: 'A:A', ap: 'A:B', adj: 'A:G', err: 'B:B', boss: 'B:F' }[k];
      if (textCols) sh.getRange(textCols).setNumberFormat('@');
      if (k === 'acc') sh.getRange('L:L').setNumberFormat('@');
      if (k === 'mq' || k === 'ml') sh.getRange('A:C').setNumberFormat('@');
    }
  });
  var first = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
}

function sheet_(k) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEETS[k].name);
  if (!sh) { ensureSheets_(); sh = ss.getSheetByName(SHEETS[k].name); }
  return sh;
}

function rows_(k) {
  var sh = sheet_(k);
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, Math.min(SHEETS[k].head.length, sh.getMaxColumns())).getValues();  // 새 칸이 아직 없는 시트도 읽게
}

function appendError_(e) {
  var sh = sheet_('err');
  sh.appendRow([new Date(), cut_(e.id, 40), cut_(e.ver, 30), cut_(e.page, 200), cut_(e.tab, 30), cut_(e.msg, 1000), cut_(e.stack, 3000), cut_(e.ua, 300)]);
  if (sh.getLastRow() > ERROR_ROWS_MAX + 1) sh.deleteRows(2, 1000);
}

function dayKey_(offsetDays) {
  // 초등판: 그날 0시~24시가 하루 (체크 마감은 앱에서 밤 12시(자정))
  var t = new Date(Date.now() + (offsetDays || 0) * 864e5);
  return Utilities.formatDate(t, TZ, 'yyyy-MM-dd');
}

function normId_(s) {
  s = String(s || '').trim().toLowerCase();
  return /^[a-z0-9_]{3,20}$/.test(s) ? s : '';
}

function randomPw_() {
  var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
  for (var i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

function randomCode_() {
  var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
  for (var i = 0; i < 10; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

function hex_(bytes) {
  return bytes.map(function (b) { var v = (b < 0 ? b + 256 : b).toString(16); return v.length === 1 ? '0' + v : v; }).join('');
}

/* 정렬용 시각(ms): 날짜 칸, ISO, '2026. 11. 30 오후 2:13:42', '2026-11-30 22:45' 모두 읽어요 */
function ts_(v) {
  if (v instanceof Date) return v.getTime();
  var t = String(v || '');
  if (/T\d{2}:\d{2}/.test(t)) { var z = Date.parse(t); if (!isNaN(z)) return z; }
  var m = t.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D*?(오전|오후)?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) { var x = Date.parse(t); return isNaN(x) ? 0 : x; }
  var h = Number(m[5]); if (m[4] === '오후' && h < 12) h += 12; if (m[4] === '오전' && h === 12) h = 0;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), h, Number(m[6]), Number(m[7] || 0)).getTime();
}
function iso_(d) { return d instanceof Date ? d.toISOString() : String(d || ''); }
function cut_(s, n) { return String(s == null ? '' : s).slice(0, n); }
function fail_(msg, code) { var e = new Error(msg); e.rrCode = code; throw e; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }















/* ===================== k27: 도서관 친구 서로 보기 · 오목 사람끼리 대전 =====================
 * 실시간 서버가 없어서 2초마다 주고받아요(폴링). 시트를 읽지 않고 CacheService만 써요.
 * - 한도: 앱스크립트는 한 계정에서 동시에 30개 요청까지 처리해요. 스터디아 본 앱 몫을 남기려고 친구 보기는 서버 전체 15명까지.
 * - 토큰 확인은 처음 한 번만 시트를 읽고 10분 동안 캐시해요. 설정(Properties)도 읽지 않아요(doPost의 LIBMP_LIGHT).
 */
var LIBMP_LIGHT = { libPres: 1, libOmList: 1, libOmGet: 1, libOmMove: 1, libOmJoin: 1, libOmLeave: 1, libOmRec: 1, libOmRank: 1, libSnow: 1 };
var LIBMP = { max: 15, ttl: 14, tables: 4, seatTtl: 40 };
function libMpAuth_(b) {
  var tok = String(b.token || ''), key = 'tk2:' + tok.slice(-40), c = CacheService.getScriptCache(), hit = c.get(key);
  if (hit) { var h = JSON.parse(hit); return h; }
  var u = auth_(b, 'student'), me = { id: u.id, n: libPubName_(u.id).slice(0, 8) };
  if (isTrial_(u.row)) me.tr = 1;  // k35: 체험 아이디는 오목 랭킹에 안 올라가요
  c.put(key, JSON.stringify(me), 600); return me;
}
function libMpClean_(p) {
  p = p || {}; var num = function (v, a) { v = Number(v); return isFinite(v) ? Math.max(-a, Math.min(a, Math.round(v * 100) / 100)) : 0; };
  var L = p.look || {};
  return { pl: String(p.pl || 'yard').slice(0, 12), x: num(p.x, 80), y: num(p.y, 30), z: num(p.z, 80), r: num(p.r, 7), s: p.s ? 1 : 0,
    look: { k: String(L.k || 'rabbit').slice(0, 10), c: /^#[0-9a-fA-F]{6}$/.test(L.c) ? L.c : '#F4C9A8', a: String(L.a || 'none').slice(0, 12), f: String(L.f || 'basic').slice(0, 8), w: String(L.w || '').slice(0, 10), h: String(L.h || '').slice(0, 8) },
    st: p.st && /^[a-z0-9_]{1,16}$/.test(String(p.st.k || '')) ? { k: String(p.st.k), t: Number(p.st.t) || 0 } : null,
    m: p.m && p.s ? { i: Math.max(0, Math.min(3, Math.floor(Number(p.m.i) || 0))), d: Math.max(0, Math.min(600, Math.floor(Number(p.m.d) || 0))), g: [0, 25, 50].indexOf(Number(p.m.g)) >= 0 ? Number(p.m.g) : 0 } : null };  // k39: 열람실에서 공부 중인 미션(머리 위 표시)
}
/** 내 위치를 남기고, 같은 장소 친구들을 받아요 */
function libPres_(b) {
  var me = libMpAuth_(b), c = CacheService.getScriptCache(), now = Date.now();
  var idx = {}; try { idx = JSON.parse(c.get('lp:idx') || '{}'); } catch (e) {}
  var live = Object.keys(idx).filter(function (id) { return now - idx[id] < LIBMP.ttl * 1000; });
  if (!idx[me.id] || now - idx[me.id] > 6000) {
    if (!idx[me.id] && live.length >= LIBMP.max) return { full: 1, n: live.length, max: LIBMP.max };
    var lock = LockService.getScriptLock();
    if (lock.tryLock(1500)) { try { try { idx = JSON.parse(c.get('lp:idx') || '{}'); } catch (e) { idx = {}; } Object.keys(idx).forEach(function (id) { if (now - idx[id] > LIBMP.ttl * 1000) delete idx[id]; }); idx[me.id] = now; c.put('lp:idx', JSON.stringify(idx), 120); } finally { lock.releaseLock(); } }
  }
  var P = libMpClean_(b.p); P.n = me.n; P.t = now;
  if (b.p && b.p.look && b.p.look.o) { var top = {}; try { top = JSON.parse(c.get('omr1:' + libOmDay_()) || '{}'); } catch (e) {} if (top[me.id]) P.look.o = 'crown'; }  // k31: 오늘 오목 1등만
  if (b.leave) { c.remove('lp:u:' + me.id); return { ok: 1, others: [] }; }
  c.put('lp:u:' + me.id, JSON.stringify(P), 60);
  var ids = Object.keys(idx).filter(function (id) { return id !== me.id && now - idx[id] < LIBMP.ttl * 1000; });
  var got = ids.length ? c.getAll(ids.map(function (id) { return 'lp:u:' + id; })) : {}, out = [];
  ids.forEach(function (id) { var v = got['lp:u:' + id]; if (!v) return; var o = JSON.parse(v); if (o.pl !== P.pl || now - o.t > LIBMP.ttl * 1000) return; o.id = id; out.push(o); });
  return { others: out, n: ids.length + 1, max: LIBMP.max, t: now };
}
/* 오목: 판마다 'om:t<번호>' = { p:[아이디,아이디], n:[이름,이름], seen:[시각,시각], b:'225칸(0 빈칸 1 검정 2 하양)', turn:1|2, win:0|1|2|3(상대 나감), last:-1, mv:수 } */
function libOmRead_(c, t) { var v = c.get('om:t' + t); return v ? JSON.parse(v) : null; }
function libOmNew_() { return { p: ['', ''], n: ['', ''], seen: [0, 0], b: new Array(226).join('0'), turn: 1, win: 0, last: -1, mv: 0, ver: 0 }; }
function libOmPut_(c, t, T) { T.ver = (T.ver || 0) + 1; c.put('om:t' + t, JSON.stringify(T), 1800); }
var OM_BOT = '~bot';  // k31: 연습 친구(화면에서 두는 AI) 자리 표시 — 다른 친구 화면에선 그냥 '대국 중'
function libOmHuman_(T) { return (T.p[0] && T.p[0] !== OM_BOT) || (T.p[1] && T.p[1] !== OM_BOT); }
function libOmTidy_(T, now) { for (var i = 0; i < 2; i++) if (T.p[i] && T.p[i] !== OM_BOT && now - T.seen[i] > LIBMP.seatTtl * 1000) { T.p[i] = ''; T.n[i] = ''; if (T.mv && !T.win) T.win = 3; } if (!libOmHuman_(T)) return libOmNew_(); return T; }
function libOmView_(T, myId) { var me = T.p[0] === myId ? 1 : T.p[1] === myId ? 2 : 0; return { b: T.b, turn: T.turn, win: T.win, last: T.last, mv: T.mv, ver: T.ver, n: T.n, me: me, ready: !!(T.p[0] && T.p[1]), bot: T.p.indexOf(OM_BOT) >= 0 ? 1 : 0, ws: T.ws || 0, wr: T.wr || 0 }; }
function libOmTableNo_(b) { var t = Math.floor(Number(b.t)); if (!(t >= 1 && t <= LIBMP.tables)) fail_('없는 오목판이에요', 'om_table'); return t; }
function libOmList_(b) {
  libMpAuth_(b); var c = CacheService.getScriptCache(), now = Date.now(), out = [];
  for (var t = 1; t <= LIBMP.tables; t++) { var T = libOmRead_(c, t) || libOmNew_(); T = libOmTidy_(T, now); out.push({ t: t, n: T.n, busy: !!(T.p[0] && T.p[1]), bot: T.p.indexOf(OM_BOT) >= 0 ? 1 : 0 }); }
  return { tables: out };
}
function libOmJoin_(b) {
  var me = libMpAuth_(b), t = libOmTableNo_(b), c = CacheService.getScriptCache(), now = Date.now(), lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) fail_('잠시 후 다시 눌러 주세요', 'busy');
  try {
    var T = libOmTidy_(libOmRead_(c, t) || libOmNew_(), now), i = T.p.indexOf(me.id);
    var fresh = function () { var nT = libOmNew_(); for (var k = 0; k < 2; k++) if (T.p[k]) { nT.p[k] = T.p[k]; nT.n[k] = T.n[k]; nT.seen[k] = T.seen[k]; } return nT; };
    if (T.win && (i < 0 || b.again)) T = fresh();  // 끝난 판에 새로 앉거나 '한 판 더' → 판만 새로, 앉은 사람은 그대로
    var bot = String(b.bot || '').slice(0, 8);
    if (i < 0) {
      if (bot && T.p.indexOf(OM_BOT) < 0 && !libOmHuman_(T)) {  // k31: 연습 친구와 두기 — 나는 왼쪽(0), 연습 친구는 오른쪽(1)
        T = libOmNew_(); T.p = [me.id, OM_BOT]; T.n = [me.n, bot]; T.seen = [now, 0]; i = 0;
      } else {
        i = !T.p[0] ? 0 : !T.p[1] ? 1 : -1; if (i < 0) fail_('이 판은 두 친구가 두고 있어요. 다른 판을 골라요', 'om_full'); T.p[i] = me.id; T.n[i] = me.n;
      }
    } else if (bot && T.p.indexOf(OM_BOT) >= 0) { T.n[1 - i] = bot; }
    T.seen[i] = now; libOmPut_(c, t, T); return libOmView_(T, me.id);
  } finally { lock.releaseLock(); }
}
function libOmGet_(b) {
  var me = libMpAuth_(b), t = libOmTableNo_(b), c = CacheService.getScriptCache(), now = Date.now();
  var T = libOmRead_(c, t); if (!T) return libOmView_(libOmNew_(), me.id);
  var i = T.p.indexOf(me.id);
  if (i >= 0 && now - T.seen[i] > 8000) {  // k45: 잠그고 다시 읽은 다음 저장해요(그사이 친구가 둔 돌을 옛 판으로 덮어쓰지 않게). 못 잠그면 다음 번에
    var lock = LockService.getScriptLock();
    if (lock.tryLock(1000)) { try { T = libOmRead_(c, t) || libOmNew_(); i = T.p.indexOf(me.id); if (i >= 0) { T.seen[i] = now; T = libOmTidy_(T, now); c.put('om:t' + t, JSON.stringify(T), 1800); } } finally { lock.releaseLock(); } }
  }
  if (b.ver && Number(b.ver) === T.ver) return { same: 1, ver: T.ver };
  return libOmView_(libOmTidy_(T, now), me.id);
}
function libOmWin_(B, at, v) { var x = at % 15, y = Math.floor(at / 15), D = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (var d = 0; d < 4; d++) { var n = 1; for (var s = -1; s <= 1; s += 2) { var cx = x + D[d][0] * s, cy = y + D[d][1] * s; while (cx >= 0 && cx < 15 && cy >= 0 && cy < 15 && B.charAt(cy * 15 + cx) === v) { n++; cx += D[d][0] * s; cy += D[d][1] * s; } } if (n >= 5) return true; } return false; }
/* k45: 33 금지 — 한 수로 열린 3이 두 줄 이상 생기면 못 둬요(다섯 개가 되는 수는 괜찮아요). library/index.html의 is33과 같은 규칙 */
function libOmOpen3_(B, at, v, dx, dy) {
  var x = at % 15, y = Math.floor(at / 15), three = false;
  var cell = function (k, e) { var nx = x + dx * k, ny = y + dy * k; if (nx < 0 || ny < 0 || nx > 14 || ny > 14) return '#'; return k === 0 || k === e ? v : B.charAt(ny * 15 + nx); };
  for (var e = -4; e <= 4; e++) {
    if (e === 0 || cell(e, null) !== '0') continue;
    var lo = 0, hi = 0; while (cell(lo - 1, e) === v) lo--; while (cell(hi + 1, e) === v) hi++;
    if (e < lo || e > hi) continue;
    if (hi - lo + 1 >= 5) return false;
    if (hi - lo + 1 === 4 && cell(lo - 1, e) === '0' && cell(hi + 1, e) === '0') three = true;
  }
  return three;
}
function libOm33_(B, at, v) { if (libOmWin_(B, at, v)) return false; var D = [[1, 0], [0, 1], [1, 1], [1, -1]], n = 0; for (var d = 0; d < 4; d++) if (libOmOpen3_(B, at, v, D[d][0], D[d][1])) n++; return n >= 2; }
function libOmStuck_(B, v) { for (var i = 0; i < 225; i++) if (B.charAt(i) === '0' && !libOm33_(B, i, v)) return false; return true; }
function libOmMove_(b) {
  var me = libMpAuth_(b), t = libOmTableNo_(b), at = Math.floor(Number(b.i)), c = CacheService.getScriptCache(), now = Date.now(), lock = LockService.getScriptLock();
  if (!(at >= 0 && at < 225)) fail_('놓을 수 없는 자리예요', 'om_cell');
  if (!lock.tryLock(4000)) fail_('잠시 후 다시 눌러 주세요', 'busy');
  try {
    var T = libOmRead_(c, t); if (!T) fail_('판이 사라졌어요. 다시 앉아요', 'om_gone');
    var i = T.p.indexOf(me.id); if (i < 0) fail_('이 판에 앉아 있지 않아요', 'om_seat');
    if (!(T.p[0] && T.p[1])) fail_('상대를 기다리는 중이에요', 'om_wait');
    if (T.win) fail_('이미 끝난 판이에요', 'om_end');
    if (T.turn !== i + 1) fail_('상대 차례예요', 'om_turn');
    if (T.b.charAt(at) !== '0') fail_('이미 돌이 있어요', 'om_cell');
    if (T.p.indexOf(OM_BOT) >= 0) fail_('연습 친구와 두는 판이에요', 'om_bot');
    if (libOm33_(T.b, at, String(i + 1))) fail_('33 자리라 둘 수 없어요. 다른 곳에 둬 봐요', 'om_33');
    var v = String(i + 1); T.b = T.b.slice(0, at) + v + T.b.slice(at + 1); T.last = at; T.mv++; T.seen[i] = now; if (T.mv === 1) T.t0 = now;
    if (libOmWin_(T.b, at, v)) { T.win = i + 1; T.ws = Math.max(1, Math.round((now - (T.t0 || now)) / 1000)); try { T.wr = libOmRecord_('p', me, T.ws, Math.ceil(T.mv / 2), true).rank; } catch (e) {} }  // k31: 친구 대국 빨리 이기기 기록
    else if (libOmStuck_(T.b, String(2 - i))) T.win = 4; else T.turn = 3 - T.turn;
    libOmPut_(c, t, T); return libOmView_(T, me.id);
  } finally { lock.releaseLock(); }
}
function libOmLeave_(b) {
  var me = libMpAuth_(b), t = libOmTableNo_(b), c = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return { ok: 1 };
  try { var T = libOmRead_(c, t); if (!T) return { ok: 1 }; var i = T.p.indexOf(me.id); if (i < 0) return { ok: 1 };
    T.p[i] = ''; T.n[i] = ''; if (T.mv && !T.win) T.win = 3; if (!libOmHuman_(T)) T = libOmNew_(); libOmPut_(c, t, T); return { ok: 1 }; } finally { lock.releaseLock(); }
}

/* ===================== k42: ❄️ 눈꽃 골짜기 '친구와 함께' (12-19 사용자 선택: 모이는 판) =====================
 * 방은 서버 전체에 1개, 최대 6명. 판 위에 선 순서대로 자리(0~5), 첫 친구가 판장(판장이 나가면 다음 친구).
 * 판장이 '시작'하면 4.5초 뒤 3분 경기. 눈요정 AI(자리 10번부터)는 판장 기기가 움직이고 던져요.
 * 맞았는지는 '맞는 쪽' 기기가 정해서 알려 주고(눈요정이면 판장 기기), 점수는 서버가 더해요(누구 화면이든 같은 점수).
 * 시트·설정은 안 읽고 CacheService만 써요. 경기 중 주고받기는 1.2초마다(최대 6명).
 *   방 'sn:r' = { st:'wait'|'play', m:[{id,n,lk,seen}], mode, lv, pl:[{id,n,lk}], t0, end, seed, ai, sc:{자리:점수}, ts:[달빛,별빛], ev:[], eq, mk:[잡힌 몬스터] }
 *   친구 상태 'sn:p:<아이디>' = { t, x, z, r, h, f, sh, ai:[[x,z,r,f,sh]...], mo:[[id,k,x,z]...] } (ai·mo는 판장만)
 */
var SNOW = { max: 6, waitTtl: 10000, dur: 180000, lead: 4500, grace: 15000, evKeep: 80 };
function libSnRead_(c) { var v = c.get('sn:r'); var R = v ? JSON.parse(v) : null; return R || { st: 'wait', m: [], eq: 0, ev: [] }; }
function libSnPut_(c, R) { c.put('sn:r', JSON.stringify(R), 1800); }
function libSnTidy_(R, now) {
  if (R.st === 'play' && now > R.end + SNOW.grace) R = { st: 'wait', m: [], eq: R.eq || 0, ev: [] };
  if (R.st === 'wait') R.m = R.m.filter(function (x) { return now - x.seen < SNOW.waitTtl; });
  return R;
}
function libSnView_(R, me, now, c, ack) {
  var o = { st: R.st, now: now };
  if (R.st === 'wait') {
    o.m = R.m.map(function (x) { return { n: x.n, me: x.id === me.id ? 1 : 0 }; }); o.host = R.m.length && R.m[0].id === me.id ? 1 : 0; o.max = SNOW.max;
    o.mode = R.mode || 'ffa'; o.lv = R.lv || 'easy'; o.in = R.m.some(function (x) { return x.id === me.id; }) ? 1 : 0; return o;
  }
  var slot = -1; R.pl.forEach(function (x, i) { if (x.id === me.id) slot = i; });
  o.end = R.end; o.t0 = R.t0; o.in = slot >= 0 ? 1 : 0; if (slot < 0) return o;
  var got = c.getAll(R.pl.map(function (x) { return 'sn:p:' + x.id; })), ps = {}, host = -1;
  R.pl.forEach(function (x, i) { var v = got['sn:p:' + x.id]; if (!v) { if (host < 0 && now < R.t0 + 8000) host = i; return; } var s = JSON.parse(v); if (now - s.t > 9000) { s.gone = 1; } else if (host < 0) host = i; ps[i] = s; });
  if (host < 0) host = slot;  // 처음 몇 초는 아직 안 보낸 친구도 있다고 봐요 → 판장은 0번부터
  o.me = slot; o.host = host; o.mode = R.mode; o.lv = R.lv; o.seed = R.seed; o.ai = R.ai; o.pl = R.pl.map(function (x) { return { n: x.n, lk: x.lk }; });
  o.sc = R.sc; o.ts = R.ts; o.ps = ps; o.eq = R.eq; if (R.mode === 'coop') { o.hl = R.hl || 0; o.sn = R.sn || 10; o.bd = R.bd || 0; }
  o.ev = R.ev.filter(function (e) { return e.i > ack; });
  return o;
}
function libSnow_(b) {
  var me = libMpAuth_(b), c = CacheService.getScriptCache(), now = Date.now(), op = String(b.op || 'poll'), ack = Math.floor(Number(b.ack) || 0);
  if (op === 'sync') {  // 경기 중: 내 상태는 잠금 없이, 알릴 일이 있을 때만 잠가요
    var S = b.s || {}, num = function (v, a) { v = Number(v); return isFinite(v) ? Math.max(-a, Math.min(a, Math.round(v * 100) / 100)) : 0; };
    var P = { t: now, x: num(S.x, 40), z: num(S.z, 40), r: num(S.r, 7), h: Math.max(0, Math.min(3, Math.floor(Number(S.h) || 0))), f: Math.max(0, Math.min(2500, Math.floor(Number(S.f) || 0))), sh: Math.max(0, Math.min(7500, Math.floor(Number(S.sh) || 0))) };
    if (S.ai && S.ai.length) P.ai = S.ai.slice(0, 7).map(function (a) { a = a || []; return [num(a[0], 40), num(a[1], 40), num(a[2], 7), Math.max(0, Math.min(2500, Math.floor(Number(a[3]) || 0))), Math.max(0, Math.min(7500, Math.floor(Number(a[4]) || 0)))]; });
    if (S.mo && S.mo.length) P.mo = S.mo.slice(0, 3).map(function (m) { m = m || []; return [Math.floor(Number(m[0]) || 0), Math.max(0, Math.min(3, Math.floor(Number(m[1]) || 0))), num(m[2], 40), num(m[3], 40)]; });
    c.put('sn:p:' + me.id, JSON.stringify(P), 120);
    var E = (b.ev || []).slice(0, 10), R = libSnRead_(c);
    if (E.length && R.st === 'play') {
      var lock = LockService.getScriptLock();
      if (lock.tryLock(2500)) { try {
        R = libSnRead_(c); var slot = -1; (R.pl || []).forEach(function (x, i) { if (x.id === me.id) slot = i; });
        if (R.st === 'play' && slot >= 0 && now < R.end + 4000) {
          var gA = c.getAll(R.pl.map(function (x) { return 'sn:p:' + x.id; })), hs = -1; R.pl.forEach(function (x, k) { var v = gA['sn:p:' + x.id]; if (hs < 0 && (v ? now - JSON.parse(v).t <= 9000 : now < R.t0 + 8000)) hs = k; });
          var host = hs === slot, nA = R.ai || 0, co = R.mode === 'coop', hl = R.hl || 0;
          var team = function (s) { s = Math.floor(Number(s)); if (co) return (s < 10 || s < 10 + hl) ? 0 : 1; return R.mode === 'team' ? (s >= 10 ? 1 : 0) : -1; };
          var ok = function (s) { s = Math.floor(Number(s)); return s === slot || (host && ((s >= 10 && s < 10 + nA) || (co && s === 99))); };
          var valid = function (s) { s = Math.floor(Number(s)); return (s >= 0 && s < R.pl.length) || (s >= 10 && s < 10 + nA) || (co && s === 99); };
          E.forEach(function (e) {
            e = e || {}; var k = String(e.k || ''), f = Math.floor(Number(e.f)), x = null;
            if (k === 't' && ok(f)) { var to = String(e.to || ''); if (/^m\d{1,4}$/.test(to) || (co && to === 's') || valid(to)) x = { k: 't', f: f, to: /^(m|s)/.test(to) ? to : Math.floor(Number(to)), g: e.g ? 1 : 0 }; }
            else if (k === 'h') { var t2 = Math.floor(Number(e.to)), p = e.p === 2 ? 2 : 1;
              if (ok(t2) && valid(f) && f !== t2 && (team(f) < 0 || team(f) !== team(t2))) { x = { k: 'h', f: f, to: t2, p: p }; R.sc[f] = (R.sc[f] || 0) + p; if (team(f) >= 0) R.ts[team(f)] += p; } }
            else if (k === 'm' && ok(f)) { var id = Math.floor(Number(e.id)) || 0;
              if (R.mk.indexOf(id) < 0) { R.mk.push(id); x = { k: 'm', f: f, id: id, p: 3 }; R.sc[f] = (R.sc[f] || 0) + 3; if (team(f) >= 0) R.ts[team(f)] += 3; } }
            else if (co && k === 'b' && ok(f)) { var d = Math.floor(Number(e.d)) || 0;  // ⛄ 눈사람 크기: 쌓기·막기 +1, 수정 +4, 거인 +25(한 번, 판장만), 깎기 -1~-3(판장만)
              if ([1, 4].indexOf(d) >= 0 || (host && d < 0 && d >= -3) || (host && d === 25 && !R.bk)) { if (d === 25) R.bk = 1; R.sn = Math.max(5, Math.min(150, (R.sn || 10) + d)); if (d === 1 && f < 10 + nA) R.sc[f] = (R.sc[f] || 0) + 1; x = { k: 'b', f: f, d: d }; } }
            else if (co && k === 'g' && ok(f) && f !== 99) { var gp = Math.max(1, Math.min(6, Math.floor(Number(e.p)) || 1)); R.bd = (R.bd || 0) + gp; R.sc[f] = (R.sc[f] || 0) + gp; x = { k: 'g', f: f, p: gp }; }  // 🏔️ 거인 맞힘
            if (x) { R.eq++; x.i = R.eq; x.by = slot; R.ev.push(x); }
          });
          if (R.ev.length > SNOW.evKeep) R.ev = R.ev.slice(-SNOW.evKeep);
          libSnPut_(c, R);
        }
      } finally { lock.releaseLock(); } }
    }
    return libSnView_(libSnTidy_(R, now), me, now, c, ack);
  }
  if (op === 'poll') { var R0 = libSnTidy_(libSnRead_(c), now); if (R0.st === 'wait' && !R0.m.some(function (x) { return x.id === me.id; })) return libSnView_(R0, me, now, c, ack); }
  var lk = libMpClean_({ look: b.lk }).look, lock2 = LockService.getScriptLock();
  if (!lock2.tryLock(3000)) fail_('잠시 후 다시 해 봐요', 'busy');
  try {
    var R = libSnTidy_(libSnRead_(c), now), i = -1; R.m.forEach(function (x, k) { if (x.id === me.id) i = k; });
    if (op === 'leave') { if (i >= 0) R.m.splice(i, 1); libSnPut_(c, R); return libSnView_(R, me, now, c, ack); }
    if (R.st === 'play') return libSnView_(R, me, now, c, ack);
    if (op === 'join' || op === 'poll') {
      if (i < 0 && op === 'join') { if (R.m.length >= SNOW.max) return { st: 'wait', full: 1, max: SNOW.max, m: R.m.map(function (x) { return { n: x.n }; }), now: now }; R.m.push({ id: me.id, n: me.n, lk: lk, seen: now }); }
      else if (i >= 0) { R.m[i].seen = now; R.m[i].lk = lk; }
      if (R.m.length && R.m[0].id === me.id && b.mode) { R.mode = b.mode === 'team' ? 'team' : b.mode === 'coop' ? 'coop' : 'ffa'; R.lv = b.lv === 'normal' ? 'normal' : 'easy'; }
      libSnPut_(c, R); return libSnView_(R, me, now, c, ack);
    }
    if (op === 'start') {
      if (i !== 0) fail_('판장만 시작할 수 있어요', 'sn_host');
      if (R.m.length < 2) fail_('친구가 한 명 더 와야 시작할 수 있어요', 'sn_few');
      var mode = b.mode === 'team' ? 'team' : b.mode === 'coop' ? 'coop' : 'ffa', n = R.m.length, hl = Math.max(0, 4 - n);
      R = { st: 'play', m: [], mode: mode, lv: b.lv === 'normal' ? 'normal' : 'easy', pl: R.m.map(function (x) { return { id: x.id, n: x.n, lk: x.lk }; }),
        t0: now + SNOW.lead, end: now + SNOW.lead + SNOW.dur, seed: Math.floor(Math.random() * 1000), ai: mode === 'coop' ? hl + 4 : mode === 'team' ? Math.max(3, n) : Math.max(0, 8 - n),
        sc: {}, ts: [0, 0], ev: [], eq: R.eq || 0, mk: [] };
      if (mode === 'coop') { R.hl = hl; R.sn = 10; R.bd = 0; R.bk = 0; }
      libSnPut_(c, R); return libSnView_(R, me, now, c, 0);
    }
    fail_('알 수 없는 요청', 'bad_op');
  } finally { lock2.releaseLock(); }
}

/* ===================== k29: 열람실 이번 주 집중 랭킹 (12-13 사용자 요청) ============== * '도서관' 탭 기록 g(날짜별 25분 완주, 하루 4번까지만)을 월~일로 더해요. 진짜 학생만(연습 친구 없음, test 계정 빼요).
 * 연습 친구 꿀단지곰 한 명이 가운데쯤 들어가요(사용자 요청). 학생 화면엔 1~3등과 내 앞뒤 한 명만 보여 줘서 아래쪽 친구가 위축되지 않게 해요. 반 전체 함께 목표(학생 수 × 5번)도 같이 줘요. 60초 캐시. */
function libYmd_(t) { return new Date(t).toISOString().slice(0, 10); }
function libWeek_(off) {
  var s = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd').split('-'), t = Date.UTC(+s[0], +s[1] - 1, +s[2]);
  var a = t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5 + (off || 0) * 7 * 864e5;
  return [libYmd_(a), libYmd_(a + 7 * 864e5)];
}
function libRankAll_() {
  var c = CacheService.getScriptCache(), hit = c.get('libRank');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var W = libWeek_(0), P = libWeek_(-1), nm = {}, PN = libPubNames_().n;
  rows_('acc').forEach(function (r) { var id = String(r[A.id]); if (r[A.role] === 'student' && isActive_(r) && !isTrial_(r) && !/^test/i.test(id) && id !== 'kidstest') nm[id] = String(PN[id] || '친구').slice(0, 8); });
  var L = [];
  rows_('lib').forEach(function (r) {
    var id = String(r[0]); if (!nm[id]) return; var g = {}; try { g = libClean_(JSON.parse(r[2] || '{}')).g; } catch (e) {}
    var w = 0, p = 0; Object.keys(g).forEach(function (d) { if (d >= W[0] && d < W[1]) w += g[d]; else if (d >= P[0] && d < P[1]) p += g[d]; });
    L.push({ id: id, n: nm[id], c: w, p: p });
  });
  Object.keys(nm).forEach(function (id) { if (!L.some(function (x) { return x.id === id; })) L.push({ id: id, n: nm[id], c: 0, p: 0 }); });
  /* 사용자 요청(12-13): 랭킹에 연습 친구 한 명(꿀단지곰). 진짜 학생 완주 수의 가운데쯤(없으면 2번)이라 1등을 빼앗지 않고, 반 함께 목표 합계에는 안 들어가요. */
  var pos = L.filter(function (x) { return x.c > 0; }).map(function (x) { return x.c; }).sort(function (a, b) { return b - a; });
  var bc = pos.length ? Math.max(1, Math.min(pos[0] - 1, pos[Math.floor(pos.length / 2)])) : 2;
  var real = L.reduce(function (s, x) { return s + x.c; }, 0), nReal = L.length;
  if (bc > 0) L.push({ id: '_bot', n: '꿀단지곰', c: bc, p: 0, bot: 1 });
  L.sort(function (a, b) { return b.c - a.c || (a.n < b.n ? -1 : 1); });
  var rk = 0, prev = -1; L.forEach(function (x, i) { if (x.c !== prev) { rk = i + 1; prev = x.c; } x.r = x.c > 0 ? rk : 0; });
  var out = { wk: W[0], L: L, sum: real, goal: Math.max(5, nReal * 5) };
  try { c.put('libRank', JSON.stringify(out), 60); } catch (e) {}
  return out;
}
function libRoomRank_(b) {
  var u = auth_(b, 'student'), R = libRankAll_(), L = R.L, i = -1;
  for (var k = 0; k < L.length; k++) if (L[k].id === u.id) { i = k; break; }
  var pub = function (x) { return x ? { n: x.n, c: x.c, r: x.r } : null; };
  var top = L.filter(function (x) { return x.r >= 1 && x.r <= 3; }).slice(0, 5).map(pub);
  var mine = i >= 0 ? L[i] : { c: 0, p: 0, r: 0 };
  return { wk: R.wk, top: top, me: { c: mine.c, p: mine.p, r: mine.r }, up: mine.r > 1 && i > 0 ? pub(L[i - 1]) : null, down: mine.r > 0 && i + 1 < L.length && L[i + 1].c > 0 ? pub(L[i + 1]) : null, sum: R.sum, goal: R.goal, cap: LIB.gDay };
}
/* k31: 오늘의 오목 '빨리 이기기' 랭킹 — 판마다(초보 0·중수 1·고수 2·친구 대국 p) 학생마다 가장 빠른 승리 하나, 상위 10명.
 * 스크립트 속성 'omr:날짜'(하루 지나면 지워요) + 캐시 사본. 오늘 1등 아이디는 캐시 'omr1:날짜'(친구 보기 왕관 확인용). */
var OMR_TABS = ['0', '1', '2', 'p'];
function libOmDay_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function libOmRankRead_(day) {
  var c = CacheService.getScriptCache(), v = c.get('omr:' + day);
  if (!v) { v = PropertiesService.getScriptProperties().getProperty('omr:' + day) || '{}'; c.put('omr:' + day, v, 21600); }
  var R = {}; try { R = JSON.parse(v) || {}; } catch (e) {} OMR_TABS.forEach(function (k) { R[k] = R[k] || []; }); return R;
}
function libOmRecord_(tab, me, sec, mv, locked) {  // locked: 부르는 쪽(libOmMove_)이 이미 잠금을 잡고 있어요
  if (me.tr) return { rank: 0, best: sec, trial: 1 };
  var day = libOmDay_(), lock = LockService.getScriptLock(), held = false;
  if (!locked) { try { held = lock.tryLock(4000); } catch (e) {} }
  try {
    var R = libOmRankRead_(day), L = R[tab], old = null;
    for (var k = 0; k < L.length; k++) if (L[k].id === me.id) old = L[k];
    if (old) { if (sec < old.s || (sec === old.s && mv < old.m)) { old.s = sec; old.m = mv; old.n = me.n; } }
    else L.push({ id: me.id, n: me.n, s: sec, m: mv });
    L.sort(function (a, b) { return a.s - b.s || a.m - b.m; }); R[tab] = L.slice(0, 10);
    var txt = JSON.stringify(R), P = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache();
    P.setProperty('omr:' + day, txt); c.put('omr:' + day, txt, 21600);
    var top = {}; OMR_TABS.forEach(function (x) { if (R[x][0]) top[R[x][0].id] = 1; }); c.put('omr1:' + day, JSON.stringify(top), 21600);
    if (!old || Math.random() < .1) P.getKeys().forEach(function (key) { if (key.indexOf('omr:') === 0 && key !== 'omr:' + day) P.deleteProperty(key); });
    var rank = 0; for (var j = 0; j < R[tab].length; j++) if (R[tab][j].id === me.id) rank = j + 1;
    return { rank: rank, best: old ? old.s : sec };
  } finally { if (held) lock.releaseLock(); }
}
function libOmRankView_(R, myId) {
  var out = {}, mine = {}, PN = {}; try { PN = libPubNames_().n; } catch (e) {}  // k37: 예전에 진짜 이름으로 적힌 기록도 도서관 이름으로
  OMR_TABS.forEach(function (k) { out[k] = R[k].map(function (f, i) { if (f.id === myId) mine[k] = i + 1; return { n: PN[f.id] || f.n, s: f.s, m: f.m, me: f.id === myId ? 1 : 0 }; }); });
  return { day: libOmDay_(), tabs: out, mine: mine };
}
/** 연습 친구(초보·중수·고수)를 이긴 기록 — 화면에서 둔 판이라 시간·수를 받아서 조금 확인해요 */
function libOmRec_(b) {
  var me = libMpAuth_(b), lv = String(Math.floor(Number(b.lv))), sec = Math.round(Number(b.sec)), mv = Math.round(Number(b.mv));
  if (['0', '1', '2'].indexOf(lv) < 0) fail_('알 수 없는 실력이에요', 'om_lv');
  if (!(mv >= 5 && mv <= 113) || !(sec >= mv && sec <= 3600)) fail_('기록을 확인하지 못했어요', 'om_rec');
  var r = libOmRecord_(lv, me, sec, mv), v = libOmRankView_(libOmRankRead_(libOmDay_()), me.id); v.rank = r.rank; return v;
}
function libOmRank_(b) { var me = libMpAuth_(b); return libOmRankView_(libOmRankRead_(libOmDay_()), me.id); }

/* ===================== k32: 숲속 책알 조각 (12-13 사용자 확정, 기획서 '숲속 책알') =====================
 * 도서관은 책알을 주기만 하고, 품기·부화·무슨 펫인지는 스터디아 키즈가 정해요(bookEggTake·bookEggHatch는 키즈 작업).
 * 한 주(월~일, 서울)에 열람실 25분 완주(g, 하루 4번까지) 10번마다 조각 1개, 지난주 반 집중 순위 1~3등이면 조각 +1(월요일 첫 접속 때 한 번),
 * 한 주 최대 2개(순위 보너스 포함), 조각 3개 = 책알 1개(조각은 0으로). 경험치·보석·게임으로는 조각이 생기지 않아요.
 * '도서관' 탭 기록 bk = { pc: 지금 조각(0~2), wk: {월요일 날짜: {c: 완주 조각, r: 순위 조각}}, rk: 순위 보너스를 확인한 주, made: 만든 책알, sent: 키즈로 보낸 책알 } */
var LIB_BK = { per: 10, wkMax: 2, egg: 3, rankTop: 3 };
function libBkClean_(B) {
  B = B && typeof B === 'object' ? B : {};
  var o = { pc: 0, wk: {}, rk: '', made: 0, sent: 0 }, re = /^\d{4}-\d{2}-\d{2}$/, n = function (v, hi) { return Math.max(0, Math.min(hi, Math.floor(Number(v) || 0))); };
  o.pc = n(B.pc, LIB_BK.egg - 1); o.made = n(B.made, 9999); o.sent = Math.min(o.made, n(B.sent, 9999));
  o.rk = re.test(String(B.rk || '')) ? String(B.rk) : '';
  Object.keys(B.wk || {}).sort().slice(-8).forEach(function (d) { if (re.test(d)) { var w = B.wk[d] || {}; o.wk[d] = { c: n(w.c, LIB_BK.wkMax), r: n(w.r, 1) }; } });
  return o;
}
function libBkGive_(B, n, why, ev) {
  for (var i = 0; i < n; i++) { B.pc++; ev.push({ t: 'pc', why: why }); if (B.pc >= LIB_BK.egg) { B.pc = 0; B.made++; ev.push({ t: 'egg' }); } }
}
/* L(도서관 기록)의 bk를 채우고, 새로 생긴 일(조각·책알)을 돌려줘요 */
function libBook_(L, id) {
  var B = L.bk = libBkClean_(L.bk), ev = [], W = libWeek_(0), P = libWeek_(-1), c = 0;
  Object.keys(L.g || {}).forEach(function (d) { if (d >= W[0] && d < W[1]) c += Math.min(LIB.gDay, L.g[d]); });
  var w = B.wk[W[0]] || (B.wk[W[0]] = { c: 0, r: 0 });
  var can = Math.min(Math.floor(c / LIB_BK.per), LIB_BK.wkMax - w.r) - w.c;
  if (can > 0) { w.c += can; libBkGive_(B, can, 'c', ev); }
  if (B.rk !== P[0]) {
    B.rk = P[0];
    try {
      var R = libRankAll_(), real = R.L.filter(function (x) { return !x.bot && x.p > 0; }).sort(function (a, b) { return b.p - a.p; }), me = null, rk = 0, prev = -1;
      real.forEach(function (x, i) { if (x.p !== prev) { rk = i + 1; prev = x.p; } if (x.id === id) me = rk; });
      var pw = B.wk[P[0]] || { c: 0, r: 0 };
      if (me && me <= LIB_BK.rankTop && !pw.r && pw.c + pw.r < LIB_BK.wkMax) { pw.r = 1; B.wk[P[0]] = pw; libBkGive_(B, 1, 'r', ev); }
    } catch (e) {}
  }
  var ks = Object.keys(B.wk).sort(); while (ks.length > 8) delete B.wk[ks.shift()];
  return ev;
}

/* ===================== k33: 숲속 책알 — 스터디아 키즈 쪽 (새 함수만 더해요, lib 함수는 안 바꿔요) =====================
 * 도서관이 만든 책알(bk.made − bk.sent)을 키즈 앱 [가방]에서 받으면 bookEggTake: bk.sent +1, '책알' 탭에 번호를 남겨요.
 * 다 자라서 부화할 때 bookEggHatch: 서버가 무슨 펫인지 뽑아 '책알' 탭에 적어요(같은 번호는 늘 같은 펫).
 * 뽑기 확률은 game-data.js SK.BOOK.odds 와 같게: 책벌레 40 · 책갈피 나방 30 · 반딧불 사슴 20 · 나무 정령 10. 랭킹 점수는 안 바꿔요. */
var BKE = { odds: [['bw', 40], ['bm', 30], ['df', 20], ['sp', 10]] };
function bkeRows_() { return rows_('bke'); }
function bkeDraw_() { var t = 0; BKE.odds.forEach(function (o) { t += o[1]; }); var r = Math.random() * t; for (var i = 0; i < BKE.odds.length; i++) { r -= BKE.odds[i][1]; if (r < 0) return BKE.odds[i][0]; } return BKE.odds[0][0]; }
function bkeMine_(id) {
  var out = []; bkeRows_().forEach(function (r, i) { if (String(r[1]) === id) out.push({ row: i + 2, no: Number(r[2]) || 0, take: iso_(r[3] || r[0]), hatch: r[4] ? iso_(r[4]) : '', pet: String(r[5] || '') }); });
  return out;
}
function bookEggTake_(b) {
  var u = auth_(b, 'student');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var R = libRead_(u.id); if (!R.rowNo) fail_('아직 달빛도서관 기록이 없어요', 'no_lib');
    var L = libClean_(R.lib); libBook_(L, u.id);
    if (L.bk.made - L.bk.sent <= 0) fail_('받을 숲속 책알이 없어요', 'no_egg');
    L.bk.sent++;
    var now = new Date();
    sheet_('lib').getRange(R.rowNo, 2, 1, 2).setValues([[now, JSON.stringify(L)]]);
    var no = L.bk.sent;
    sheet_('bke').appendRow([now, u.id, no, now, '', '']);
    return { no: no, bkPc: L.bk.pc, bkReady: Math.max(0, L.bk.made - L.bk.sent), mine: bkeMine_(u.id) };
  } finally { lock.releaseLock(); }
}
function bookEggHatch_(b) {
  var u = auth_(b, 'student'), no = Math.floor(Number(b.no) || 0);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var M = bkeMine_(u.id), e = null; M.forEach(function (x) { if (x.no === no) e = x; });
    if (!e) fail_('그 책알을 찾지 못했어요', 'no_egg');
    if (e.pet) return { no: no, pet: e.pet, again: 1 };
    var pet = bkeDraw_();
    sheet_('bke').getRange(e.row, 5, 1, 2).setValues([[new Date(), pet]]);
    return { no: no, pet: pet };
  } finally { lock.releaseLock(); }
}
/* 선생님 화면: 학생마다 지금 조각·받을 책알·받은 책알·부화한 펫 */
function adminBookEggs_(b) {
  auth_(b, 'admin');
  var by = {};
  rows_('lib').forEach(function (r) {
    var id = String(r[0]); if (!id) return; var L = {}; try { L = JSON.parse(r[2] || '{}'); } catch (e) {}
    var B = libBkClean_(L.bk); by[id] = { id: id, pc: B.pc, made: B.made, ready: Math.max(0, B.made - B.sent), eggs: [] };
  });
  bkeRows_().forEach(function (r) { var id = String(r[1]); if (!id) return; var o = by[id] || (by[id] = { id: id, pc: 0, made: 0, ready: 0, eggs: [] }); o.eggs.push({ no: Number(r[2]) || 0, take: iso_(r[3] || r[0]), hatch: r[4] ? iso_(r[4]) : '', pet: String(r[5] || '') }); });
  return { list: Object.keys(by).map(function (k) { return by[k]; }), odds: BKE.odds };
}

/* ===================== k34: 신청서 → 아이디·비번 발급 =====================
 * 보호자가 안내 홈페이지의 신청서(support/apply.html)를 보내면 '신청' 탭에 한 줄. 로그인 없이 받아요.
 * 선생님 화면 '📝 신청자' 탭에서 보고 [발급]을 누르면 학생 계정을 만들고(보호자 동의일 = 신청한 날) 그 줄에 아이디를 적어요.
 * 비밀번호 원문은 시트에 남기지 않아요(발급한 그 화면에서만 보여요). */
var APL = { kinds: { member: '스터디아 회원', trial: '도서관 무료 체험' }, st: { wait: '대기', done: '발급', hold: '보류', cancel: '취소' }, hourMax: 30 };
function aplRow_(r, rowNo) {
  return { row: rowNo, at: iso_(r[0]), no: Number(r[1]) || 0, kind: String(r[2] || ''), child: String(r[3] || ''), grade: String(r[4] || ''), parent: String(r[5] || ''), phone: String(r[6] || ''), msg: String(r[7] || ''), agree: iso_(r[8]), st: String(r[9] || APL.st.wait), id: String(r[10] || ''), issued: iso_(r[11]), by: String(r[12] || ''), memo: String(r[13] || '') };
}
function aplWaitN_() { try { return rows_('apl').filter(function (r) { return r[1] && (String(r[9] || APL.st.wait) === APL.st.wait); }).length; } catch (e) { return 0; } }
function aplClean_(s, n) { return cut_(String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim(), n); }
function applySubmit_(b) {
  if (b.hp) return { no: 0 };  // 로봇 막기용 숨은 칸
  var child = aplClean_(b.child, 20), parent = aplClean_(b.parent, 20), grade = aplClean_(b.grade, 10), msg = aplClean_(b.msg, 300);
  var phone = String(b.phone || '').replace(/[^0-9]/g, '');
  var kind = APL.kinds[b.kind] ? APL.kinds[b.kind] : APL.kinds.member;
  if (!child) fail_('아이 이름을 적어 주세요', 'bad_child');
  if (!parent) fail_('보호자 이름을 적어 주세요', 'bad_parent');
  if (!/^01[016789]\d{7,8}$/.test(phone)) fail_('연락처(휴대폰 번호)를 확인해 주세요', 'bad_phone');
  if (b.agree !== true) fail_('보호자 동의에 체크해 주세요', 'no_consent');
  var cache = CacheService.getScriptCache(), hk = 'apl:h', pk = 'apl:p:' + phone + ':' + child;
  if (cache.get(pk)) fail_('오늘 이미 신청했어요. 선생님이 곧 연락드릴게요', 'dup');
  var hn = Number(cache.get(hk) || 0);
  if (hn >= APL.hourMax) fail_('신청이 몰리고 있어요. 잠시 후 다시 해 주세요', 'busy');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var rs = rows_('apl'), no = 1;
    rs.forEach(function (r) { no = Math.max(no, (Number(r[1]) || 0) + 1); });
    var ph = phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');
    var now = new Date();
    sheet_('apl').appendRow([now, no, kind, child, grade, parent, "'" + ph, msg, Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), APL.st.wait, '', '', '', '']);
    cache.put(pk, '1', 21600); cache.put(hk, String(hn + 1), 3600);
    return { no: no };
  } finally { lock.releaseLock(); }
}
function adminApplies_(b) {
  auth_(b, 'admin');
  var list = rows_('apl').map(function (r, i) { return aplRow_(r, i + 2); }).filter(function (a) { return a.no; }).reverse().slice(0, 300);
  return { list: list, kinds: APL.kinds };
}
function aplFind_(no) {
  var rs = rows_('apl');
  for (var i = 0; i < rs.length; i++) if (Number(rs[i][1]) === no) return { r: rs[i], rowNo: i + 2 };
  fail_('신청서를 찾지 못했어요', 'no_apply');
}
function adminApplyIssue_(b) {
  var me = auth_(b, 'admin');
  var no = Number(b.no) || 0, id = normId_(b.id);
  if (!id) fail_('아이디는 영문 소문자·숫자·_ 3~20자로 해 주세요', 'bad_id');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var f = aplFind_(no), a = aplRow_(f.r, f.rowNo);
    if (a.st === APL.st.done && a.id) fail_('이미 ' + a.id + ' 아이디로 발급했어요', 'done');
    if (findAccount_(id)) fail_('이미 있는 아이디예요. 다른 아이디로 해 주세요', 'dup');
    var pw = String(b.pw || '') || randomPw_();
    if (pw.length < 6) fail_('비밀번호는 6자 이상으로 해 주세요', 'weak');
    var name = cut_(String(b.name || a.child).trim(), 20) || a.child;
    var consent = /^\d{4}-\d{2}-\d{2}/.test(a.agree) ? a.agree.slice(0, 10) : dayKey_(0);
    if (f.r[8] instanceof Date) consent = Utilities.formatDate(f.r[8], TZ, 'yyyy-MM-dd');
    var memo = cut_(['신청#' + no, a.grade, a.kind === APL.kinds.trial ? '도서관 체험' : ''].filter(String).join(' '), 100);
    var code = addAccount_(id, name, 'student', pw, memo, consent);
    if (a.kind === APL.kinds.trial) { var fa = findAccount_(id); if (fa) trialCol_().getRange(fa.rowNo, A.trial + 1).setValue('Y'); }  // k35: 도서관 무료 체험 아이디
    sheet_('apl').getRange(f.rowNo, 10, 1, 4).setValues([[APL.st.done, id, new Date(), me.id]]);
    CacheService.getScriptCache().remove('roster');
    return { id: id, name: name, pw: pw, parentCode: code, no: no, consent: consent, trial: a.kind === APL.kinds.trial ? 1 : 0 };
  } finally { lock.releaseLock(); }
}
function adminApplySet_(b) {
  auth_(b, 'admin');
  var no = Number(b.no) || 0;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var f = aplFind_(no), sh = sheet_('apl');
    if (b.st != null) {
      var st = APL.st[b.st]; if (!st || st === APL.st.done) fail_('상태가 올바르지 않아요', 'bad_st');
      if (String(f.r[9]) === APL.st.done) fail_('이미 발급한 신청서예요', 'done');
      sh.getRange(f.rowNo, 10).setValue(st);
    }
    if (b.memo != null) sh.getRange(f.rowNo, 14).setValue(aplClean_(b.memo, 100));
    return {};
  } finally { lock.releaseLock(); }
}

/* k35: 선생님 화면 학생 계정 — 도서관 무료 체험 아이디 켜고 끄기 (체험: 랭킹 제외·도서관 기록 서버에 안 남김) */
function adminSetTrial_(b) {
  auth_(b, 'admin');
  var f = findAccount_(normId_(b.id));
  if (!f) fail_('계정을 찾지 못했어요', 'no_account');
  if (f.row[A.role] !== 'student') fail_('학생 계정만 바꿀 수 있어요', 'not_student');
  var sh = trialCol_();
  sh.getRange(f.rowNo, A.trial + 1).setValue(b.on ? 'Y' : '');
  var c = CacheService.getScriptCache(); c.remove('roster'); c.remove('libRank'); c.remove('libPN');
  return { trial: b.on ? 1 : 0 };
}




/* ==MR-ENGINE-START (raid-engine.js 사본, 직접 고치지 말고 ./sync-raid.sh) == */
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
/* ==MR-ENGINE-END== */
