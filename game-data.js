/* 스터디아 히어로즈 · 게임 데이터 (학생 앱·랭킹·관리자 화면이 같이 씀)
 * 숫자나 이름을 바꾸려면 이 파일만 고치면 세 화면에 함께 반영돼요.
 */
(function(){
const SK={};

/* ---------- 9대 왕국 (키는 중고등판과 같고 이름·설명만 초등용) ---------- */
SK.KINGDOMS={
  dopa:{n:'반짝선물 왕국',zone:'동부',zn:'동부 반짝 권역',c:'#E8559A',p:'바로 보상',d:'꾸미기 보상 +20% (데미지와는 상관없어요)'},
  nj:{n:'차곡차곡 마을',zone:'동부',zn:'동부 반짝 권역',c:'#C9925E',p:'루틴 쌓기',d:'연속 출석 1일당 데미지 +2% (최대 +30%)'},
  gds:{n:'와글와글 왕국',zone:'동부',zn:'동부 반짝 권역',c:'#F07B3F',p:'함께 힘',d:'파티 친구와 같은 날 체크하면 +30%'},
  ddk:{n:'척척 제국',zone:'서부',zn:'서부 도전 권역',c:'#3E8EDB',p:'연속 콤보',d:'체크를 이어서 할 때마다 +5% (최대 +25%)'},
  hc:{n:'씩씩 연방',zone:'서부',zn:'서부 도전 권역',c:'#D64545',p:'도전 크리티컬',d:'히든미션 숙제검사·선생님 추가 포인트에 치명타 ×2'},
  ft:{n:'보물창고 왕국',zone:'서부',zn:'서부 도전 권역',c:'#8D6E4A',p:'보물 모으기',d:'장비·스킨 해금 +25% (데미지와는 상관없어요)'},
  gim:{n:'다시보기 요새',zone:'북부',zn:'북부 비밀 권역',c:'#4C7A5A',p:'다시 풀기',d:'미션2 채점하고 고치기 1회마다 +5% (최대 +30%)'},
  ult:{n:'별빛집중 왕국',zone:'북부',zn:'북부 비밀 권역',c:'#7A4FD0',p:'별빛 충전',d:'15분 집중 타이머 완주 시 궁극기 게이지 +40% (다른 왕국 +20%)'},
  ukk:{n:'오뚝이 공화국',zone:'북부',zn:'북부 비밀 권역',c:'#2BA7A0',p:'다시 일어나기',d:'3일 쉬고 돌아온 날 첫 체크 +50%, 연속 출석 끊김 1번 막아 줌'}
};
SK.ZONES=[['동부','동부 반짝 권역'],['서부','서부 도전 권역'],['북부','북부 비밀 권역']];
SK.KN={반짝선물:'dopa',차곡차곡:'nj',와글와글:'gds',척척:'ddk',씩씩:'hc',보물창고:'ft',다시보기:'gim',별빛집중:'ult',오뚝이:'ukk'};

/* ---------- 성향테스트 10문항 (선택지마다 왕국·배점은 중고등판과 같음) ---------- */
SK.TEST=[
 ['공부 시작 전, 내 책상 위에 꼭 있어야 하는 것은?',[
  ['예쁜 색연필과 스티커, 가지런한 필통','차곡차곡','보물창고'],
  ['다 하고 먹을 간식과 신나는 노래','반짝선물','와글와글'],
  ['연필 한 자루, 지우개, 오늘 할 문제집만','다시보기','별빛집중'],
  ['타이머와 순서대로 쌓아 둔 할 일','척척','씩씩']]],
 ['어려운 수학 문제를 만났을 때 나는?',[
  ['"내가 꼭 풀 거야!" 끝까지 도전한다','씩씩','별빛집중'],
  ['일단 별표 하고 다음 문제부터 푼다','척척','오뚝이'],
  ['"풀면 스티커 하나!" 하고 도전한다','반짝선물','보물창고'],
  ['친구나 선생님께 "같이 풀어 주세요!"','와글와글','차곡차곡']]],
 ['친구가 "오늘 같이 숙제할래?"라고 물으면?',[
  ['좋아! 같이 하면 더 신나','와글와글','반짝선물'],
  ['예쁜 도서관이나 내 방에서 하면 좋아','차곡차곡','보물창고'],
  ['나는 혼자 조용히 해야 잘 돼','별빛집중','다시보기'],
  ['누가 먼저 끝내나 시합하자!','씩씩','오뚝이']]],
 ['아는 문제를 실수로 틀렸을 때 나는?',[
  ['"에이, 다음엔 맞히지 뭐!" 웃고 넘긴다','오뚝이','와글와글'],
  ['틀린 문제를 다시 세 번 풀어 본다','다시보기','척척'],
  ['좋아하는 간식을 먹고 기분을 푼다','반짝선물','차곡차곡'],
  ['왜 틀렸는지 찾아서 다음엔 조심한다','보물창고','별빛집중']]],
 ['숙제를 할 때 나의 스타일은?',[
  ['작은 것부터 하나씩 빨리빨리','척척','씩씩'],
  ['달력에 스티커를 붙이며 차근차근','차곡차곡','와글와글'],
  ['집중이 잘 될 때 한 번에 몰아서','별빛집중','다시보기'],
  ['계획이 틀어져도 오늘 할 것만은 꼭','오뚝이','반짝선물']]],
 ['놀이나 게임을 할 때 내가 좋아하는 것은?',[
  ['캐릭터 옷과 아이템을 멋지게 꾸미기','보물창고','반짝선물'],
  ['지고 있다가 끝에 역전하기','씩씩','오뚝이'],
  ['규칙과 비법을 외워서 가장 빨리 깨기','다시보기','척척'],
  ['친구들과 한 팀으로 힘을 합치기','와글와글','차곡차곡']]],
 ['공부하는데 TV나 영상이 너무 보고 싶을 때 나는?',[
  ['"타이머 끝나면 볼 거야!"','별빛집중','척척'],
  ['리모컨이나 태블릿을 다른 방에 둔다','차곡차곡','다시보기'],
  ['이미 봐 버렸다면 "지금부터 두 배로 열심히!"','오뚝이','씩씩'],
  ['공부하는 내 모습을 가족에게 자랑한다','와글와글','보물창고']]],
 ['공부하면서 가장 신나는 순간은?',[
  ['문제집 한 권을 끝까지 다 풀었을 때','보물창고','차곡차곡'],
  ['받아쓰기나 단원평가 점수가 확 올랐을 때','씩씩','척척'],
  ['어제 틀린 문제를 오늘 맞혔을 때','다시보기','별빛집중'],
  ['다 하고 칭찬이나 선물을 받을 때','반짝선물','오뚝이']]],
 ['스터디아에서 나만의 무기를 하나 고른다면?',[
  ['버튼 한 번에 뿅뿅 나가는 별빛 레이저','척척','반짝선물'],
  ['강화할수록 빛나는 전설의 검','보물창고','씩씩'],
  ['힘을 모았다가 한 번에 쏘는 마법 지팡이','별빛집중','다시보기'],
  ['친구를 지켜 주는 응원봉과 행운 방패','오뚝이','와글와글']]],
 ['꿈의 문을 열었을 때 가장 듣고 싶은 말은?',[
  ['"와, 너는 진짜 최강 용사야!"','씩씩','다시보기',2],
  ['"매일 꾸준히 해서 해냈구나!"','차곡차곡','별빛집중',2],
  ['"보물이랑 선물이 다 네 거야!"','반짝선물','보물창고','오뚝이',2],
  ['"우리 같이 해냈어! 주인공은 바로 너야."','와글와글','척척',2]]]
];

/* ---------- 캐릭터 선택지 (초등용으로 순화) ---------- */
SK.JOBS='공주,왕자,용사,왕,여왕,기사,여행가,모험가,마법사,연금술사,드래곤 조련사,힐러,소환사,닌자,탐정,요리사,발명가,과학자,화가,수의사,우주비행사,운동선수,아이돌,크리에이터'.split(',');
SK.PERS='집이 좋아,친구부자,무대 체질,꼼꼼이,기분파,느긋이,장난꾸러기,행운아,부지런쟁이,겉바속촉,승부욕 대장,계획쟁이,즉흥쟁이,솔직이,에너지 대장,조심쟁이,꿈꾸는 아이,눈치 빠른 아이,호기심 대장,다정이'.split(',');
SK.FOODS='떡볶이,김밥,치킨,피자,햄버거,돈가스,짜장면,초밥,계란말이,핫도그,붕어빵,마라탕,탕후루,아이스크림,딸기,수박,바나나우유,딸기우유'.split(',');
SK.HOBBY='레고·블록,종이접기,그림,다꾸,보드게임,만화책,웹툰,축구·풋살,줄넘기,자전거,피아노·악기,노래·춤,아이돌 응원,동물 돌보기,카드 모으기,요리,과학 실험,음악 듣기'.split(',');
SK.GOALS=['괴물을 모두 물리치고 스터디아 구하기','최고의 단짝 친구 만나기','꿈의 문 열고 꿈 이루기','최강 모험단 만들기'];
SK.COLORS=[['루비 레드','#D7263D'],['구운 고구마 오렌지','#F26B1D'],['행운 옐로우','#E3B10E'],['에메랄드 그린','#1FA67A'],['민트 초코','#3FB8A2'],['스카이 블루','#4FA9E8'],['코발트 네이비','#24408E'],['요정 퍼플','#9B4DFF'],['벚꽃 핑크','#EE7FAE'],['실버 문','#8E97A6'],['골드 크라운','#C99A12'],['밤하늘 블랙','#2B2B2E']];
/* 캐릭터 이름·직접 입력에 막는 말 (필요하면 더 넣으세요) */
SK.BANNED=['바보','멍청','병신','시발','씨발','ㅅㅂ','ㅂㅅ','개새','존나','좆','꺼져','죽어','미친','븅신','엿먹'];
SK.badWord=function(t){t=String(t||'').replace(/\s/g,'');return SK.BANNED.some(w=>t.includes(w))};
/* 마음 체크 한마디에서 선생님께 알릴 말 (내용은 보내지 않고 '알림 있음' 표시만) */
SK.DANGER=['죽고싶','죽고 싶','죽을래','사라지고싶','사라지고 싶','자해','때려','맞았','무서워','괴롭혀','왕따','살기싫','살기 싫'];
SK.dangerWord=function(t){t=String(t||'');return SK.DANGER.some(w=>t.includes(w))};

/* ---------- 과목 보스 6종 (HP 합 2,730) ---------- */
SK.SUBJ={
  m:{n:'수학',boss:'분수 골렘',hp:750,c:'#E8484A',sk:['받아올림 까먹기','분모 바꿔치기','단위 헷갈리기'],gear:'황금 컴퍼스 검',title:'계산 마스터'},
  e:{n:'영어',boss:'단어 먹보 몬스터',hp:750,c:'#4FA9E8',sk:['철자 뒤섞기','발음 안개','단어 잊어버리기'],gear:'원어민의 번역 망토',title:'단어 지배자'},
  k:{n:'국어',boss:'맞춤법 안개요정',hp:300,c:'#F26B1D',sk:['띄어쓰기 미로','받침 바꿔치기','중심 문장 숨기기'],gear:'꿰뚫는 형광펜 지팡이',title:'낱말 탐정'},
  b:{n:'EBS',boss:'궁금증 슬라임',hp:300,c:'#1FA67A',sk:['개념 섞기','졸음 안개','강의 건너뛰기'],gear:'무지개 플라스크 가방',title:'꼬마 탐구왕'},
  r:{n:'독서',boss:'책장 잠금 드래곤',hp:180,c:'#9B4DFF',sk:['책장 봉인','줄거리 지우기','책갈피 숨기기'],gear:'이야기 깃펜',title:'책 마법사'},
  w:{n:'숙제',boss:'미루기 대마왕',hp:450,c:'#7A4B2A',sk:['"이따 할게" 주문','숙제 가방 숨기기','연필 부러뜨리기'],gear:'약속의 황금 시계',title:'약속 지킴이'}
};
SK.SUBJ_KEYS=['m','e','k','b','r','w'];

/* ---------- 루틴런 체크 9개 (점수·횟수 제한·표준 시간) ---------- */
/* wk = 한 주(월~일)에 점수가 되는 횟수, min = 학부모 리포트 예상 공부시간(추측) */
SK.ACT={
  math:{n:'수학',pt:5,s:'m',wk:6,min:30},
  eng:{n:'영어',pt:5,s:'e',wk:6,min:30},
  kor:{n:'국어',pt:3,s:'k',wk:4,min:20},
  ebs:{n:'EBS',pt:3,s:'b',wk:4,min:20},
  m1:{n:'히든미션: 마스터의 가호 · 숙제검사',pt:3,s:'w',wk:2,min:30,teacher:true},
  m2:{n:'미션2 채점하고 고치기',pt:1,s:'w',min:15},
  school:{n:'학교숙제',pt:1,s:'w',wk:1,min:20},
  book:{n:'책읽기',pt:1,s:'r',min:20},
  clean:{n:'청소 (저녁에 방과 책상)',pt:1,s:null,life:true,min:0},
  bag:{n:'가방 정리 (내일 준비물 챙기기)',pt:1,s:null,life:true,min:0},
  /* v1 구역 퀘스트 (test 계정 먼저): 그 구역이 열린 아이만 [오늘]에 보여요. test:true = 보호자 확인 후 체크 */
  z2a:{n:'심화 문제집',pt:3,s:'m',wk:6,min:30,zone:2},
  z2b:{n:'영단어 20개 외우고 테스트',pt:3,s:'e',wk:6,min:20,zone:2,test:true},
  z3a:{n:'한 학년 위 공부 (선행)',pt:4,s:'m',wk:5,min:30,zone:3},
  z3b:{n:'EBS 정주행 듣기',pt:4,s:'b',wk:3,min:30,zone:3},
  z3c:{n:'요약노트 만들기',pt:4,s:'k',wk:4,min:20,zone:3},
  z4a:{n:'중학 국·영·수 기본 문제집',pt:5,s:'m',wk:6,min:40,zone:4},
  z4b:{n:'중학 사회·과학·한국사 요약 정리',pt:5,s:'k',wk:4,min:30,zone:4},
  z4c:{n:'EBS 중등 듣기',pt:5,s:'b',wk:3,min:30,zone:4},
  z4d:{n:'중등 영단어 외우고 테스트',pt:5,s:'e',wk:6,min:20,zone:4,test:true}
};
/* v1 왕국 4구역: 기준을 넘으면 '해금 대기' → 선생님(마스터)이 [해금]을 눌러야 열려요. 기준을 못 넘어도 선생님이 열 수 있어요.
 * pts = 누적 공부 점수, days = 체크한 날 수, cnt = 앞 구역 퀘스트 체크 횟수. 열리면 칭호 + 히든 알(조각 3개) */
/* v1 랭킹 고르기 칸 (기간 × 과목 × 구역). sp = 그날 과목별 점수(m 수학 e 영어 k 국어 b EBS) */
SK.RANK_SUBJ=[['all','전체',null],['m','수학만',['m']],['me','수학+영어',['m','e']],['kem','국+영+수',['k','e','m']],['kemb','국+영+수+EBS',['k','e','m','b']]];
SK.AREAS=[
  {z:1,n:'햇살 마을',ic:'🏡',c:'#7FC8A9',acts:[]},
  {z:2,n:'속삭이는 숲',ic:'🌲',c:'#3E8E5A',need:{pts:600,days:30},acts:['z2a','z2b'],title:'속삭이는 숲 탐험가',boss:'가시덩굴 수호자'},
  {z:3,n:'천둥 봉우리',ic:'⛰',c:'#8A6A4A',need:{pts:1500,cnt:20},acts:['z3a','z3b','z3c'],title:'천둥 봉우리 등반가',boss:'구름봉우리 거인'},
  {z:4,n:'별빛 성채',ic:'🏰',c:'#5B3B8C',need:{pts:3000,cnt:30},acts:['z4a','z4b','z4c','z4d'],title:'별빛 성채 기사',boss:'별빛 성채 문지기'}];
/* EBS 권한: 'on' 매일 · 'wd' 평일만(토·일 닫힘) · 'off' 안 보임. 선생님 화면 [학생 계정]의 EBS 칸에서 바꾸고, 서버에 값이 없을 때만 아래 기본값을 써요 */
/* 출석: 앱을 처음 열면 도장 준비, 그날 메인 과목(main)을 1개 이상 체크해야 도장이 찍히고 출석 상자(궁극기 게이지 +gauge%)가 열려요.
 * 한 주(월~일)에 도장 week개를 모으면 주간 선물: 알 부화 +egg점 */
/* 마음 체크를 한 날마다 알 부화 +점 (알을 고른 날부터) */
SK.EMO_EGG=1;
/* 마음 체크 마무리 상자(12/1~): 그날 첫 마음 체크마다 궁극기 게이지 +gauge%, 쿠키 +cookie. 한 주(월~일)에 week번 하면 주간 선물 알 부화 +weekEgg점. 저녁 nudgeHour시부터 [오늘] 맨 위에 마무리 카드 */
SK.EMO_BOX={from:'2026-12-01',gauge:10,cookie:5,week:5,weekEgg:5,nudgeHour:20};
SK.ATT={gauge:20,week:5,egg:5,main:['math','eng','kor','ebs'],from:'2026-11-28'};
/* 새 기능 시작 시각 (서울 기준): 출석 도장과 가방 정리는 이때부터 보여요 */
SK.NEW_AT=Date.parse('2026-11-28T01:00:00+09:00');SK.newOn=function(){return Date.now()>=SK.NEW_AT};
SK.EBS_DEFAULT={ryu01:'wd',lee1102:'wd',kim1223:'wd',asd10041004:'on'};
SK.ORDER=['math','eng','kor','ebs','m1','m2','school','book','clean','bag'];
/* 오늘 탭 칸 나누기: 공부 체크(올클리어는 이것만 다 하면 발동) · 공부 지원 체크 */
SK.STUDY=['math','eng','kor'];SK.SUPPORT=['m1','ebs','m2','school','book','clean','bag'];
/* 미션1 점수: 이 날짜 전에 받은 숙제검사는 예전 점수(5점) 그대로 */
SK.M1_FROM='2026-11-28';SK.M1_OLD=5;
/* 히든미션 학생별 설정 [주 횟수, 1회 점수]. 첫 번째가 기본값 (선생님 화면 [학생 계정]에서 고름) */
SK.M1_PLANS=[[2,3],[1,6],[1,3],[2,5],[1,10],[2,10]];

/* ---------- 시즌·점수 규칙 ---------- */
SK.BASE=300;            /* 한 달 기준치 300점 = 3,000 데미지 */
SK.DAILY_CAP=30;        /* 하루 랭킹 상한 (체크 + 올클리어) */
SK.DEADLINE_HOUR=24;    /* 그날 밤 12시(자정) 마감. 22로 바꾸면 밤 10시 마감 */
SK.ALLCLEAR=2; SK.STREAK3=2; SK.STREAK7=5;
SK.BLESS_PCT=10; SK.ITEM_GEAR=100; SK.ITEM_CHEST=300;
SK.TIMER_MIN=15;
SK.LOTS_MIN=150;        /* 하루 예상 공부시간이 이보다 많으면 '쉬어도 돼' 안내 */
SK.STAGES=[[0,'아기',''],[80,'꼬마','리본'],[180,'씩씩이','망토'],[300,'챔피언','왕관'],[420,'전설','빛나는 왕관']];
SK.stage=function(pts){let s=SK.STAGES[0];SK.STAGES.forEach(x=>{if(pts>=x[0])s=x});return s};
SK.LV_TITLES=['떨어진 아이','견습 모험가','숙련 모험가','왕국 수호자','대륙의 주인'];

/* ---------- 계절·방학 레이드 6종 ---------- */
/* specs: m = 문이 열리는 달, n = 충전하는 달 수 (열리기 전 n달) */
SK.RAIDS=[
 {id:'spring',n:'꽃샘바람 마녀',when:'새 학년 적응',specs:[{m:4,n:1}],sk:['새 반 두근거림','춘곤증 꽃가루'],title:'새싹 용사'},
 {id:'summer',n:'녹아내리는 아이스크림 거인',when:'1학기 마무리',specs:[{m:7,n:2}],sk:['더위 멍때리기','방학 설렘'],title:'폭염 생존자'},
 {id:'sleepy',n:'늦잠 괴물 잠보',when:'여름방학',specs:[{m:8,n:1}],sk:['이불 속 주문','하루 종일 TV'],title:'방학 루틴왕'},
 {id:'autumn',n:'낙엽 졸음 마왕',when:'독서의 계절',specs:[{m:10,n:1}],sk:['책장 덮기','천고마비 식곤증'],title:'가을 독서왕'},
 {id:'winter',n:'눈사람 왕 프로스트',when:'학년 마무리',specs:[{m:12,n:2}],sk:['이불 밖은 위험해','연말 파티 유혹'],title:'학년 마무리 전설'},
 {id:'icedragon',n:'꽁꽁 얼음 용',when:'겨울방학·새 학년 준비',specs:[{m:2,n:1}],sk:['방학 까먹기','새 학년 걱정'],title:'한 학년 점프'}
];
SK.HIDDEN={n:'꿈의 문 수문장',hp:12*SK.BASE*10};
/* ---------- 늦게 온 용사의 축복 (중간에 들어온 아이) ----------
 * 가입일(캐릭터 만든 날) 전에 지나간 날만큼 보스 체력을 미리 깎아 줘요. 랭킹 점수에는 안 들어가요.
 * 미리 깎는 양 = 보스 체력(또는 충전 최대치) × 지나간 날 비율 × 아래 %.  0으로 하면 꺼져요. */
SK.LATE={boss:100,raid:75,hidden:100};
/* ---------- 보스 반격 ----------
 * 가입한 뒤 체크를 하나도 안 한 날마다 그달 과목 보스가 최대 체력의 pct% 회복해요 (한 달 합계 maxPct%까지).
 * 이미 쓰러뜨린 보스는 회복하지 않아요. 점수는 깎이지 않아요. pct를 0으로 하면 꺼져요. */
SK.REGEN={pct:3,maxPct:15};
/* ---------- 일찍 끝낸 용사 ----------
 * 서울 시각으로 hour시 전에 체크하면 그 공격 데미지 +pct%. (랭킹 점수는 그대로) pct를 0으로 하면 꺼져요. */
SK.EARLY={hour:22,pct:0};   /* 골든타임으로 바뀌어서 꺼 둠 */
/* ---------- 손맛 엔진 (데미지만, 랭킹 점수는 그대로) ----------
 * 크리티컬: pct% 확률로 ×mult, 슈퍼 크리(MEGA HIT): megaPct% 확률로 ×megaMult. 궁극기가 찬 공격은 무조건 MEGA ×3 (주사위 안 굴림)
 * 데일리 콤보: 오늘 몇 번째 체크인지에 따라 +% (2번째 +10, 3번째 +20, 4번째부터 +30)
 * 골든타임: 서울 시각 from시~to시 전 체크 +pct% */
/* 스트릭 방패: every일 연속 출석마다 1개 (최대 max개). 체크 없는 날 자동으로 1개 써서 연속 기록을 지키고 보스 반격도 막아요 */
SK.SHIELD={every:5,max:2};
/* 최소 시동 퀘스트: 오늘 체크가 하나도 없을 때 '문제 1개만' → dmg 데미지 + 출석 인정 (랭킹 점수 0) */
/* 문제 1개만(최소 시동): 학생이 [알리기] → 선생님이 허가해야 출석 인정 + 데미지 */
SK.MINI={dmg:5};
/* 파트너 같이 공격: 12/1부터 장착 파트너가 체크마다 추가 데미지 (1·2·3단계) */
SK.PET_HIT={from:'2026-12-01',dmg:[3,4,5]};
/* ---------- 알 부화 (파트너) ----------
 * 알을 고른 날부터 랭킹 점수(raw)가 쌓여 자라요: 1차 부화 30점 → 2차 성장 150점(버프 강해짐) → 최종 각성 300점.
 * 부화한 파트너는 도감에 들어가고, 한 번에 1마리만 내 캐릭터 옆에 데리고 다녀요(도감에서 바꿔 끼기). 알은 한 번에 1개만 품어요.
 * buf: 단계별(1차·2차·최종) 수치 */
SK.EGG_STAGES=[30,150,300];
/* v1 펫 (test 계정 먼저): 4단계 성장(알 고른 날부터 공부 포인트) + 다마고치 돌보기.
 * 🍪 펫 쿠키: 출석 1일 +3, 공부 1점 +1, 마음 체크 +2, 주간·월간 보스 정식 도전·던전·월말 레이드 참가 +5 (from부터)
 * 배부름: 먹이 🍪3 → +25, 하루 -30 · 기분: 교감(무료 하루 5번) +8, 공부한 날 +10, 이틀 연속 공부 안 하면 -20
 * 힘: 운동 🍪5(하루 2번) → 힘 경험치 +1, 힘 단계(5마다 1) = 같이 공격 추가 데미지 +1 (최대 +10)
 * 펫 레벨 1~30: 먹이 +2·교감 +1·운동 +3 친밀도, 20마다 1레벨. 시무룩하면(기분<30 또는 배부름<10) 같이 공격 안 해요. 죽지는 않아요.
 * 밤 10시~아침 7시는 잠자요. */
/* v1 충전 레이드 던전 입장: 정식 [입장하기]는 하루 1번·공부 달성률 70%부터(주간 보스와 같은 MR.C.solo.gate), [연습하기]는 던전마다 일주일(월~일)에 prac번 */
SK.DG={prac:2};
SK.PET={from:'2026-11-29',stages:[30,250,550,900],cookie:{att:3,pt:1,emo:2,play:5},feed:{cost:3,full:25,xp:2},pat:{n:5,mood:8,xp:1},ex:{cost:5,n:2,xp:3,pow:1},
  hungerDay:30,moodStudy:10,moodSkip:20,lvXp:20,lvMax:30,powStep:5,powMax:10,sleep:[22,7],sad:{mood:30,full:10}};
/* 🎀 펫 방 꾸미기 (2026-12-18): 🍪 쿠키로 사는 장식. 한 번 사면 계속 있어요. 랭킹·전투력과 상관없음. at = 펫 방(.proom) 안 자리 */
SK.PET_DECO=[
 {id:'plant',ic:'🪴',n:'화분',cost:20,at:'left:8px;bottom:6px;font-size:34px'},
 {id:'bear',ic:'🧸',n:'곰 인형',cost:30,at:'right:10px;bottom:6px;font-size:32px'},
 {id:'frame',ic:'🖼️',n:'액자',cost:40,at:'left:14px;top:12px;font-size:28px'},
 {id:'balloon',ic:'🎈',n:'풍선',cost:50,at:'right:16px;top:10px;font-size:30px'},
 {id:'lamp',ic:'🌟',n:'별 전등',cost:70,at:'left:30%;bottom:8px;font-size:24px'},
 {id:'cake',ic:'🎂',n:'케이크',cost:90,at:'left:56px;bottom:6px;font-size:26px'},
 {id:'castle',ic:'🏰',n:'펫 성',cost:150,at:'right:52px;bottom:4px;font-size:40px'}];
SK.EGGS={
  fire:{egg:'불꽃알',n:['아기 드레이크','불꽃 드레이크','이그니스 드래곤'],buf:[5,8,10],d:v=>`크리티컬 확률 +${v}%`,who:'한 방의 짜릿함을 좋아하는 용사'},
  leaf:{egg:'비취알',n:['숲 부엉이','숲지기 부엉이','가디언 아울'],buf:[4,4,4],d:v=>`스트릭 방패를 ${v}일 연속마다 받아요 (원래 5일)`,d2:'콤보 +5% 추가',who:'끊기지 않고 꾸준히 하고 싶은 용사'},
  sea:{egg:'심해알',n:['수정 여우','파도 여우','아쿠아 울프'],buf:[20,30,40],d:v=>`약점 과목 데미지 +${v}%`,who:'미루는 과목이 있는 용사'},
  star:{egg:'성운알',n:['별 고양이','은하 고양이','코스모 링스'],buf:[15,25,30],d:v=>`골든타임(저녁 7~9시) 데미지 +${v}% 추가`,who:'저녁에 집중이 잘 되는 용사'}
};
SK.EGG_KEYS=['fire','leaf','sea','star'];
/* 히든 알 (12/2~, 레어): 🧩 히든 알 조각 3개(던전 3층 클리어 1개 · 월말 레이드 그 달 첫 처치 3개 · 구역 해금 3개 · 기본 알 4종 수집 1개)마다 아직 없는 히든 알 1개가 무작위로 나와요.
 * 하나씩만 받고, 4종을 다 받은 뒤 조각 3개는 🍪 extraCookie로 바뀌어요. 능력은 기본 4종(크리·방패/콤보·약점 과목·골든타임)과 겹치지 않아요 */
Object.assign(SK.EGGS,{
  moon:{egg:'달빛알',rare:true,n:['아기 달토끼','보름달 토끼','월광 토끼'],buf:[3,2,2],d:v=>`데리고 공부한 날 ${v}일마다 품고 있는 알이 하루 더 자라요`,who:'알을 빨리 모으고 싶은 용사',hint:'달빛처럼 조용히 알을 키워 줘요'},
  bolt:{egg:'번개알',rare:true,n:['번개 페럿','썬더 페럿','번개왕 페럿'],buf:[20,30,40],d:v=>`궁극기 게이지 충전 +${v}% (출석·마무리 상자·집중 타이머)`,who:'궁극기를 자주 쓰고 싶은 용사',hint:'찌릿찌릿! 궁극기를 좋아해요'},
  gem:{egg:'보물알',rare:true,n:['보물 두더지','반짝 두더지','황금삽 두더지'],buf:[8,10,12],d:v=>`체크할 때 ${v}% 확률로 작은 보물 (🍪3 · ⚡5% · 🥚+5점, 하루 3번까지)`,who:'깜짝 선물을 좋아하는 용사',hint:'땅속 보물 냄새를 맡아요'},
  gold:{egg:'황금알',rare:true,n:['황금 거북','햇살 거북','태양 거북'],buf:[30,40,50],d:v=>`그날 첫 체크 데미지 +${v}%`,who:'하루를 힘차게 시작하는 용사',hint:'하루의 첫걸음을 응원해요'},
  /* 전설 알 (1월~): 기본 알 4종을 모두 부화시키면 품을 수 있어요 */
  rainbow:{egg:'무지개알',legend:true,from:'2027-01-01',n:['아기 무지개 용','무지개 용','칠색 무지개 용'],buf:[1,1,1],d:()=>'도감 펫 1마리마다 같이 공격 +1 (최대 +8)',who:'도감을 꽉 채우고 싶은 용사',hint:'기본 알 4종을 모두 깨우면 1월부터 나타나요'}
});
SK.HID_KEYS=['moon','bolt','gem','gold'];SK.LEGEND_KEY='rainbow';SK.HID={per:3,extraCookie:30};
/* 알 성장 (12/2~): 알을 고른 날부터 '공부한 날' 수로 자라요. 기본 알 부화 2일 → 다 자람 7일, 히든·전설(레어) 알 부화 4일 → 다 자람 10일.
 * 🥚 알 부화 점수(선생님 선물·출석/마음 주간 선물·레이드 상·보물)는 bonusPer점마다 하루 더 자란 걸로 쳐요.
 * basic/rare = 새 펫 4단계(부화·2·3·전설), basic3/rare3 = 예전 3단계 화면 */
SK.EGG_GROW={bonusPer:10,basic:[2,4,6,7],rare:[4,6,8,10],basic3:[2,4,7],rare3:[4,7,10]};
/* 도감 수집 보상: b2 기본 2종 🍪+cookie · b4 기본 4종 칭호+🧩1 · h1 히든 첫 부화 칭호 · h4 히든 4종 칭호 · lg 무지개 용 칭호 */
SK.DEX={b2:{cookie:20},b4:{t:'알 수집가',ic:'🥚',piece:1},h1:{t:'비밀을 찾은 용사',ic:'🧩'},h4:{t:'히든 알 마스터',ic:'🌟'},lg:{t:'전설의 사육사',ic:'🌈'}};
SK.CRIT={pct:15,mult:1.5,megaPct:3,megaMult:2};
SK.COMBO=[0,0,10,20,30];
SK.GOLDEN={from:19,to:21,pct:20};
/* 크리·콤보·골든타임으로 데미지가 평균 30% 정도 늘어서, 보스 체력도 같이 올렸어요 (×HPX, 10 단위 반올림) */
SK.HPX=1.3;
/* ---------- 겨울 이벤트 (2026 런칭 기념, 한 번만) ----------
 * 1) 11월 과목 보스 = 연습 보스: 체력을 작게(novHp) 하고 novEnd까지 싸울 수 있어요. 12월 첫 주 체크는 11월 연습 보스와 12월 보스에 같이 들어가요.
 * 2) 눈사람 왕 레이드(12월): 문이 열린 뒤 남은 체력을 최대 raidMax로.
 * 3) 히든보스 겨울판: hidFrom부터 모은 데미지가 hidGate를 넘으면 문이 열리고, hidHp를 hidTo(크리스마스)까지 깎으면 처치.
 * 1월부터는 원래 규칙. 이벤트를 끄려면 SK.WINTER=null */
SK.WINTER={nov:'2026-11',novEnd:'2026-12-07',novHp:{m:150,e:150,k:90,b:90,r:30,w:70},
  raidOpen:'2026-12-01',raidMax:3000,
  hidFrom:'2026-12-01',hidTo:'2026-12-25',hidGate:1000,hidHp:1500,hidTitle:'크리스마스 꿈의 용사'};
(function(){const r=v=>Math.round(v*SK.HPX/10)*10;SK.SUBJ_KEYS.forEach(k=>SK.SUBJ[k].hp=r(SK.SUBJ[k].hp));SK.HIDDEN.hp=r(SK.HIDDEN.hp);
  const W=SK.WINTER;if(W){Object.keys(W.novHp).forEach(k=>W.novHp[k]=r(W.novHp[k]));W.raidMax=r(W.raidMax);W.hidGate=r(W.hidGate);W.hidHp=r(W.hidHp)}})();
SK.seoulMin=function(t){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',minute:'numeric',second:'numeric'}).formatToParts(t?new Date(t):new Date());const g=k=>+(p.find(x=>x.type===k)||{}).value;const m=g('minute'),sec=g('second');if(isNaN(m))throw 0;return {m,s:isNaN(sec)?0:sec}}catch(e){const d=t?new Date(t):new Date();return {m:d.getMinutes(),s:d.getSeconds()}}};
SK.seoulHour=function(t){try{const h=+new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',hour:'numeric',hourCycle:'h23'}).format(t?new Date(t):new Date());return isNaN(h)?(t?new Date(t):new Date()).getHours():h%24}catch(e){return (t?new Date(t):new Date()).getHours()}};


/* ---------- 마음 체크 8칸 ---------- */
SK.CELLS=['몰입','각성','통제','이완','지루함','무관심','걱정','불안'];
SK.CELLMSG={몰입:['"오늘 완전 집중 모드였어!"','유지하고 다음 단계 미리보기'],각성:['"어려웠는데 끝까지 했구나!"','같은 난이도 + EBS 개념 복습'],통제:['"여유 있네? 한 단계 올려 볼까?"','조금 어려운 문제 도전'],이완:['"쉬웠지? 실수만 조심!"','채점하고 고치기 해 보기'],지루함:['"지루했지? 내일은 타이머 도전!"','15분 타이머 챌린지'],무관심:['"오늘은 쉬어가는 날. 괜찮아"','꿈 카드 다시 보기, 작은 체크 1개'],걱정:['"헷갈린 게 있었지? 천천히 다시 보자"','개념 복습 먼저'],불안:['"많이 어려웠지. 끝까지 한 게 대단해"','난이도 내리기, 쉬운 문제부터']};
SK.BADCELLS=['불안','무관심','걱정'];

/* ---------- 픽셀 그림 ---------- */
SK.ANIMALS={
 rabbit:{n:'토끼',f:'#F5F0E8',F:'#D9CFC2',w:'#FFFFFF',head:["...ff..ff...","...fp..pf...","...fp..pf...","..ffffffff..",".ffffffffff.",".ffeffffeff.",".fpffwwffpf.",".fffwppwfff.","..ffffffff.."]},
 bear:{n:'곰',f:'#B07A48',F:'#7A4A26',w:'#E9CDA2',head:["............",".FF......FF.",".FfF....FfF.","..ffffffff..",".ffffffffff.",".ffeffffeff.",".fffwwwwfff.",".fffwkkwfff.","..ffffffff.."]},
 cat:{n:'고양이',f:'#F2A65A',F:'#C77A35',w:'#FFF3E0',head:["............",".f........f.",".fp......pf.",".ffffffffff.",".fFfffffFff.",".ffeffffeff.",".pfffwwfffp.",".ffffwkwfff.","..ffffffff.."]},
 dog:{n:'강아지',f:'#F1D3A1',F:'#8A5A3A',w:'#FFFFFF',head:["............","............","..ffffffff..",".FffffffffF.","FFffffffffFF","FFfeffffefFF","FFffwwwwffFF",".FffwkkwffF.","..ffffffff.."]},
 lion:{n:'사자',f:'#F4C25A',F:'#D9772B',w:'#FFF1C9',head:["...FFFFFF...",".FFFFFFFFFF.","FFFffffffFFF","FFffffffffFF","FFfeffffefFF","FFffwwwwffFF","FFffwkkwffFF",".FFffwwffFF.","..FFFFFFFF.."]},
 squirrel:{n:'다람쥐',f:'#C98049',F:'#8E5326',w:'#F7E2C4',head:["............","..F......F..","..fF....Ff..","..ffffffff..",".ffffffffff.",".ffeffffeff.",".fwwffffwwf.",".fwwfppfwwf.","..ffffffff.."],
   extra:{x:11,y:4,rows:[".FF.","FffF","FffF",".Fff","..Ff","..Ff",".Ff.","Ff.."]}},
 croc:{n:'악어',f:'#5DB85A',F:'#3E8E3A',w:'#DFF2B8',head:["............","..ff....ff..",".fwef..fwef.",".ffffffffff.","ffFffffffFff",".ffffffffff.",".fwwwwwwwwf.",".fwkwwwwkwf.","..ffffffff.."]}
};
SK.ANIMAL_KEYS=['croc','lion','rabbit','squirrel','bear','dog','cat'];
const BODY=["...oooooo...","..oooooooo..",".hooOooOooh.",".hbbbybbbbh.","..oooooooo..","...ll..ll...","...LL..LL..."];
/* 직업마다 머리 장식 */
const JOB_HAT={전사:'band',성기사:'helm',궁수:'cap',마법사:'wiz',연금술사:'wiz',소환사:'wiz',힐러:'wiz',용사:'sword',기사:'helm',닌자:'band',공주:'crown',왕자:'crown',왕:'crown',여왕:'crown',아이돌:'crown',탐정:'cap',여행가:'cap',모험가:'cap',화가:'beret',요리사:'chef',우주비행사:'helm','드래곤 조련사':'band',운동선수:'band'};
const HATS={
 wiz:{x:2,y:0,rows:["....o...","...oo...","..ooyo..","oooooooo"]},
 crown:{x:3,y:1,rows:["y.yy.y","yyyyyy","yryyry"]},
 cap:{x:2,y:1,rows:["..oooo..",".oooooo.","oooooooO"]},
 beret:{x:2,y:1,rows:["..ooooo.",".ooooooo"]},
 chef:{x:3,y:0,rows:[".WWWW.","WWWWWW","WWWWWW","WWWWWW"]},
 helm:{x:2,y:1,rows:["..GGGG..",".GGGGGG.","GGGGGGGG"]},
 band:{x:1,y:3,rows:["oooooooooo"]},
 sword:{x:3,y:1,rows:["..GG..",".GGGG.","GGGGGG"]}};
const SWORD={x:11,y:7,rows:["..w","..w","..w","yyy",".b."]};
function shade(hex,k){const n=parseInt(String(hex).slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('')}
function grid(w,h){return Array.from({length:h},()=>Array(w).fill('.'))}
function stamp(g,rows,x,y){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c!=='.'&&g[y+j]&&x+i<g[0].length)g[y+j][x+i]=c}})}
function toCanvas(g,pal,scale){const h=g.length,w=g[0].length;const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ch=g[j][i];if(ch==='.'||ch===' ')continue;x.fillStyle=pal[ch]||'#f0f';x.fillRect(i*scale,j*scale,scale,scale)}c.className='px';return c}
SK.heroCanvas=function(animal,aura,job,scale,wear){const A=SK.ANIMALS[animal]||SK.ANIMALS.rabbit;aura=aura||'#EE7FAE';const g=grid(15,16);
  if(A.extra)stamp(g,A.extra.rows,A.extra.x,A.extra.y);
  stamp(g,A.head,0,0);stamp(g,BODY,0,9);
  const W=String(wear||'').split(',').map(x=>SK.WEAR&&SK.WEAR[x]).filter(Boolean),wh=W.find(x=>x.k==='hat'),wa=W.find(x=>x.k==='arm');
  const jk=JOB_HAT[job]||null;const hat=wh||(jk&&HATS[jk]);if(hat)stamp(g,hat.rows,hat.x,hat.y);
  if(wa){stamp(g,['aa'],0,12);stamp(g,['aa'],10,12)}
  if(jk==='sword'||job==='기사')stamp(g,SWORD.rows,SWORD.x,SWORD.y);
  const pal={f:A.f,h:A.f,F:A.F,w:A.w,e:'#2B1D16',k:'#2B1D16',p:'#F59AB5',b:'#6B4329',y:'#FFD84A',r:'#E2453C',l:'#4A3426',L:'#2B1D16',o:aura,O:shade(aura,.72),W:'#FFFFFF',G:'#B9C2CF',m:'#5B3B8C',M:'#8D6BD1',g:'#F7C531',Q:'#E26A9A',a:wa?wa.c:'#000'};
  return toCanvas(g,pal,scale||4)};

/* ---------- 새 캐릭터 그림 (사용자가 GPT로 만든 28장, 2026-12-30) ----------
 * img/hero/<동물>-<직업>.png: 4칸×5줄(HERO_ROWS), 오른쪽 보기, 옷은 파랑(#2F6BFF) → 아이가 고른 오라 색으로 바꿔요.
 * 칸 크기는 가로÷4, 세로÷5. 발바닥 높이는 첫 칸에서 찾아요. 그림을 못 읽으면 예전 도트 캐릭터를 그려요. */
SK.IMG=(()=>{try{return document.currentScript.src.replace(/game-data\.js.*$/,'')+'img/'}catch(e){return 'img/'}})();
SK.HERO_ROWS=['idle','walk','attack','ult','down'];SK.CLS={war:'전사',pal:'성기사',arc:'궁수',mag:'마법사'};
/* 직업을 아직 안 고른 아이는 예전 꾸미기 직업과 가장 가까운 직업 옷을 입어요 */
const CLS_HINT={기사:'pal',왕:'pal',왕자:'pal',힐러:'pal',수의사:'pal',연금술사:'mag',소환사:'mag',과학자:'mag',발명가:'mag',공주:'mag',여왕:'mag',닌자:'arc',탐정:'arc',여행가:'arc',모험가:'arc',우주비행사:'arc'};
SK.clsOf=function(c){c=c||{};if(SK.CLS[c.cls])return c.cls;return Object.keys(SK.CLS).find(k=>SK.CLS[k]===c.job)||CLS_HINT[c.job]||'war'};
/* 반 명단: 친구가 고른 들판 직업(v1.pet.hr)을 캐릭터에 붙여요 */
SK.clsRoster=function(M){Object.values(M||{}).forEach(p=>{const h=p&&p.char&&p.v1&&p.v1.pet&&p.v1.pet.hr;if(h&&SK.CLS[h[0]])p.char.cls=h[0]});return M};
const HI={},HD={};
/* 옷의 파란 점(색상 .55~.71, 채도 .5 넘고 명도 .32 넘는 것)만 오라 색으로 */
function dye(im,col){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);if(!/^#[0-9a-f]{6}$/i.test(col||''))return c;try{const D=g.getImageData(0,0,c.width,c.height),d=D.data,n=parseInt(col.slice(1),16),T=[n>>16,n>>8&255,n&255];
  for(let i=0;i<d.length;i+=4){const r=d[i],G=d[i+1],b=d[i+2];if(!d[i+3])continue;const mx=Math.max(r,G,b),df=mx-Math.min(r,G,b);if(b!==mx||mx<=81.6||df<=mx*.5)continue;const hu=(4+(r-G)/df)/6;if(hu<.55||hu>.71)continue;const k=(.3*r+.59*G+.11*b)/106;for(let j=0;j<3;j++)d[i+j]=k<=1?T[j]*k:T[j]+(255-T[j])*Math.min(1,(k-1)*.7)}g.putImageData(D,0,0)}catch(e){}return c}
function feet(c,w,h){try{const d=c.getContext('2d').getImageData(0,0,w,h).data;for(let y=h-1;y>0;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40)return y+1}catch(e){}return h}
/* 준비됐으면 {im,w,h,ft,sc}, 아니면 null (cb: 다 읽으면 cb(그림) · 못 읽으면 cb(null)) */
SK.heroArt=function(c,cb){const an=SK.ANIMALS[c.animal]?c.animal:'rabbit',k=an+'-'+SK.clsOf(c),I=HI[k]||(HI[k]=Object.assign(new Image(),{src:SK.IMG+'hero/'+k+'.png'}));
  const get=()=>{const q=k+c.color;if(!HD[q]){const w=Math.floor(I.naturalWidth/4),h=Math.floor(I.naturalHeight/5),im=dye(I,c.color);HD[q]={im,w,h,ft:feet(im,w,h),sc:.5}}return HD[q]};
  if(I.complete&&I.naturalWidth){const r=get();cb&&cb(r);return r}if(cb){if(I.complete&&I.src&&!I.naturalWidth)cb(null);else{I.addEventListener('load',()=>cb(get()));I.addEventListener('error',()=>cb(null))}}return null};
/* 궁극기 얼굴 (사용자가 GPT로 만든 그림, 2026-12-30): img/face/<동물>.png (640×427, 네 직업이 같이 씀). 파란 스카프는 아이가 고른 색으로 바뀌어요.
 * 직업별 얼굴이 오면 img/face/<동물>-<직업>.png 로 넣고 그 직업을 FACES에 적어요 (예: cat:['war']). 아직 못 읽었으면 null → 들판 캐릭터를 크게 */
SK.FACES={cat:[],dog:[],rabbit:[],bear:[],lion:[],squirrel:[],croc:[]};const FI={},FD={};
SK.heroFace=function(c){const L=SK.FACES[c.animal],cl=SK.clsOf(c);if(!L)return null;const k=c.animal+(L.indexOf(cl)>=0?'-'+cl:''),I=FI[k]||(FI[k]=Object.assign(new Image(),{src:SK.IMG+'face/'+k+'.png'}));if(!I.complete||!I.naturalWidth)return null;return FD[k+c.color]||(FD[k+c.color]=dye(I,c.color))};
/* 화면 곳곳의 캐릭터 한 장: 예전 도트(15×16칸 × sc)와 같은 자리를 차지해요. 큰 그림(sc 4부터)은 숨 쉬듯 움직여요 */
const FIG=new Set();let figT=0;
function figDraw(o){const g=o.c.getContext('2d'),a=o.a,H=o.c.height;g.clearRect(0,0,o.c.width,H);g.drawImage(a.im,o.f*a.w,a.ft-H,a.w,H,0,0,a.w,H);g.save();g.translate(a.w/2,H);SK.wearDraw(g,o.ch,a,o.f,0,1);g.restore()}
SK.heroFig=function(ch,sc){const c=document.createElement('canvas');c.className='px hfig';c.width=64;c.height=56;const k=sc/3;c.style.cssText=`display:block;width:${64*k}px;height:${56*k}px;margin:${-8*k}px ${-9.5*k}px 0;max-width:none`;
  SK.heroArt(ch,a=>{if(!a){const old=SK.heroCanvas(ch.animal,ch.color,ch.job,sc,ch.w);c.replaceWith(old);return}const o={c,a,ch,f:0};c.width=a.w;c.height=Math.min(56,a.ft);figDraw(o);if(sc>=4){FIG.add(o);if(!figT)figT=setInterval(()=>{FIG.forEach(o=>{if(!o.c.isConnected){if(o.s)FIG.delete(o);return}o.s=1;o.f=(o.f+1)%2;figDraw(o)});if(!FIG.size){clearInterval(figT);figT=0}},520)}});return c};
/* 옷장 장식: 모자는 머리 위, 팔찌는 손목 */
const HEAD={croc:[32,13],lion:[31,15],rabbit:[29,21],squirrel:[32,18],bear:[29,17],dog:[32,17],cat:[31,18]};
/* 칸마다 머리가 위아래로 움직인 만큼 (첫 칸과 견줘서) */
function bobOf(a,f,row){a.bob=a.bob||{};const k=row+'_'+f;if(a.bob[k]!==undefined)return a.bob[k];const top=(f,row)=>{try{const x0=f*a.w+26,d=a.im.getContext('2d').getImageData(x0,row*a.h,10,a.h).data;for(let y=0;y<a.h;y++)for(let x=0;x<10;x++)if(d[(y*10+x)*4+3]>40)return y}catch(e){}return 0};const v=top(f,row)-top(0,0);return a.bob[k]=Math.abs(v)>8?0:v}
/* g의 원점 = 발바닥 가운데, k = 그림 한 점의 크기 */
SK.wearDraw=function(g,ch,a,f,row,k){const w=ch.wear&&typeof ch.wear==='object'?[ch.wear.hat,ch.wear.arm]:String(ch.w||'').split(',');const W=w.map(x=>SK.WEAR&&SK.WEAR[x]).filter(Boolean);if(!W.length)return;const by=bobOf(a,f,row);
  W.forEach(x=>{if(x.k==='hat'){const H=HEAD[SK.ANIMALS[ch.animal]?ch.animal:'rabbit'],P={m:'#5B3B8C',M:'#8D6BD1',g:'#F7C531',Q:'#E26A9A'},n=x.rows[0].length,z=3,x0=H[0]-32-n*z/2,y0=H[1]-a.ft+by-x.rows.length*z,on=(i,j)=>x.rows[j]&&x.rows[j][i]&&x.rows[j][i]!=='.';
      for(const o of[1,0])x.rows.forEach((r,j)=>{for(let i=0;i<n;i++)if(on(i,j)){g.fillStyle=o?'#140C28':P[r[i]]||'#fff';g.fillRect((x0+i*z-o)*k,(y0+j*z-o)*k,(z+2*o)*k,(z+2*o)*k)}})}
    else{const c=SK.clsOf(ch),q={war:[-9,-14],pal:[9,-13],arc:[10,-15],mag:[10,-15]}[c];g.fillStyle='#140C28';g.fillRect((q[0]-1)*k,(q[1]+by-1)*k,7*k,5*k);g.fillStyle=x.c;g.fillRect(q[0]*k,(q[1]+by)*k,5*k,3*k)}})};

/* 보스 그림: 과목 보스 6 + 레이드 6 + 히든보스 + 소품 */
SK.SPR={
 m:{pal:{d:'#4B4F5C',G:'#A7ABB8',g:'#7D8290',o:'#FF8A2F',y:'#FFD84A'},rows:["....dddddddd....","...dGGGGGGGGd...","..dGGgGGGGgGGd..","..dGoogGGgooGd..","..dGGGGGGGGGGd..","..dGgddddddgGd..","...dGGGGGGGGd...",".dddddddddddddd.","dGGGdGGGyGGdGGGd","dGGGdGyyyyGdGGGd","dGGGdGGGyGGdGGGd","dgggdGGGGGGdgggd","....dGGGGGGd....","...dGGd..dGGd...","...dddd..dddd..."]},
 e:{pal:{v:'#5B2E8C',V:'#8D5BD1',w:'#FFFFFF',k:'#2B1030',r:'#F06A8A'},rows:[".....vvvvvv.....","...vvVVVVVVvv...","..vVVwwVVwwVVv..",".vVVwkwVVwkwVVv.",".vVVwwVVVVwwVVv.","vVVVVVVVVVVVVVVv","vVkkkkkkkkkkkkVv","vVkwkwkwkwkwkkVv","vVkkkkrrrrkkkkVv","vVkwkwkwkwkwkkVv","vVVkkkkkkkkkkVVv",".vVVVVVVVVVVVVv.","..vvVVvvvvVVvv..","...vv......vv..."]},
 k:{pal:{c:'#9FD8F0',C:'#D8F2FB',b:'#7FB8D6',B:'#E4F6FF',k:'#22415A',p:'#F59AB5',W:'#FFFFFF'},rows:["......bbbb......",".cc..bBBBBb..cc.","cCCc.bBkBkb.cCCc","cCCCcbBBBBbcCCCc",".cCCcbBppBbcCCc.","..cc.bBBBBb.cc..","......bWWb......",".....bWWWWb.....","....bWWWWWWb....","...bWWWWWWWWb...","....b..bb..b...."]},
 b:{pal:{y:'#FFD84A',e:'#2E7D32',E:'#6CC24A',w:'#FFFFFF',k:'#1B3A1C',m:'#1B3A1C'},rows:["......yyy.......",".....y...y......",".........y......","........y.......",".......y........",".......y........","................",".......y........",".....eeeeee.....","...eeEEEEEEee...","..eEEwwEEwwEEe..",".eEEEwkEEwkEEEe.",".eEEEEEEEEEEEEe.","eEEEEEEmmEEEEEEe","eEEEEEEEEEEEEEEe",".eeeeeeeeeeeeee."]},
 r:{pal:{r:'#B3261E',R:'#E2453C',w:'#FFFFFF',k:'#2B1D16',m:'#6E1410',t:'#7A4A2B',T:'#C98A55',y:'#FFD84A'},rows:["..r.......r.....","..rr.....rr.....","..rRRRRRRRr.....",".rRRwkRRwkRr....",".rRRRRRRRRRr..r.",".rRRRmmmmRRr.rr.","..rRRRRRRRr.rRr.","...rrRRRrr..rr..","..rRRRRRRRRrr...",".rRRtttttRRRr...",".rRtTyyTtRRr....",".rRtTyyTtRr.....","..rtttttRr......","..rr...rr.......","..rr...rr......."]},
 w:{pal:{y:'#FFD84A',Y:'#C99A12',n:'#2D1B4E',N:'#5B3B8C',r:'#FF5A5A',k:'#140A22',w:'#FFFFFF'},rows:["...y..y..y..y...","...yyyyyyyyyy...","...yYyyYYyyYy...","..nnnnnnnnnnnn..",".nNNNNNNNNNNNNn.",".nNrrNNNNNNrrNn.",".nNNNNNNNNNNNNn.",".nNNNkkkkkkNNNn.","..nNNNNNNNNNNn..","nnnnnnnnnnnnnnnn","nNNNnNwwwwNnNNNn","nNNNnwwkwwwnNNNn","nNNNnwwkkkwnNNNn","nNNNnNwwwwNnNNNn","....nnNNNNnn....","...nnn....nnn..."]},
 spring:{pal:{q:'#E26A9A',P:'#F7A1C4',w:'#FFFFFF',k:'#2B1D16',m:'#B3261E',t:'#7A4A2B'},rows:["....qPPPPPPq....","..qPPwPPPPwPPq..",".qPPPPPPPPPPPPq.","qPPwPPPPPPPPwPPq","qPPPPkPPPPkPPPPq","qPPPPPPPPPPPPPPq",".qPPPPPmmPPPPPq.","..qqqPPPPPPqqq..","......tttt......","...t..tttt..t...","....tttttttt....","......tttt......","......tttt......",".....tttttt.....","....tt.tt.tt...."]},
 summer:{pal:{p:'#F7A1C4',P:'#FFD1E3',c:'#C98A55',C:'#E9B97A',k:'#2B1D16',w:'#FFFFFF',b:'#8FE3DB'},rows:["....pppppppp....","..ppPPPPPPPPpp..",".pPPPwPPPPwPPPp.",".pPPkkPPPPkkPPp.","pPPPPPPPPPPPPPPp","pPPPPPkkkkPPPPPp",".pPPPPPPPPPPPPp.","..bpPbPPbPPbpb..","...b..b..b..b...","...cCcCcCcCcC...","....cCcCcCcCc...","....cCcCcCcCc...",".....cCcCcCc....","......cCcCc.....",".......cCc......","........c......."]},
 sleepy:{pal:{c:'#7C4DCC',C:'#C9B3F5',w:'#FFFFFF',k:'#2B1D16',m:'#5B3B8C',y:'#FFD84A',r:'#E2453C'},rows:["...........yy...","..........ryr...",".........rrr....","......CCCrr.....","....CCcccCC.....","...CccccccccC...","..CcckkcckkccC..","..CcccccccccC...",".CccccmmmmccccC.","CccccccccccccccC","CcCccccccccccCcC",".CCCCCCCCCCCCCC."]},
 autumn:{pal:{a:'#E07A2E',A:'#F2A541',s:'#F6C9A0',k:'#2B1D16',m:'#B3261E',v:'#6B3FA0'},rows:[".......aa.......","......aAAa......",".....aAAAAa.....","....aAAaAAAa....","..aaaaaaaaaaaa..",".....ssssss.....",".....skssks.....",".....ssmmss.....","....vvvvvvvv....","...vvvvAAvvvv...","..svvvvvvvvvvs..","...vvvvvvvvvv...","...vvvvvvvvvv...","..vvvvvvvvvvvv.."]},
 winter:{pal:{y:'#F7C531',W:'#D8EEF7',w:'#FFFFFF',k:'#2B1D16',o:'#F7A531',B:'#3B82F6'},rows:["....y.y.y.y.....","....yyyyyyy.....",".....WwwwW......","....WwkwkwW.....","....WwwoowW.....",".....WwwwW......","...BBBBBBBBB....","..WwwwwBBwwwW...",".WwwwwwkwwwwwW..",".WwwwwwwwwwwwW..",".WwwwwwkwwwwwW..","..WwwwwwwwwwW...","...WWWWWWWWW...."]},
 icedragon:{pal:{d:'#2B6CB0',D:'#BDEBFF',k:'#1B2A40'},rows:["..........dddd..",".........dDDDDd.",".........dDkDDd.",".........dDDDDDd",".........dDDddd.","...d....dDDDd...","..dd...dDDDDd...",".dDd..dDDDDDDd..",".dDDddDDDDDDDdd.","..dDDDDDDDDDDd..","...dDDDDDDDDd...","....dDDDDDDd....",".....dDd.dDd....",".....dd...dd...."]},
 hidden:{pal:{n:'#2D1B4E',N:'#5B3B8C',y:'#F7C531',w:'#FFFFFF'},rows:["....nnnnnnnn....","...nNNNNNNNNn...","..nNNyNNNNyNNn..","..nNNNNNNNNNNn..","..nNNwwNNwwNNn..","..nNNNNNNNNNNn..","..nNNNNyyNNNNn..",".nnNNNNNNNNNNnn.","nNNnNNNyyNNNnNNn","nNNnNNNyyNNNnNNn","nNNnNNNNNNNNnNNn","nnn.nNNNNNNn.nnn","....nNNnnNNn....","....nNn..nNn....","...nnNn..nNnn..."]},
 egg_fire:{"pal": {"o": "#2B1D16", "x": "#F26B1D", "s": "#FFD84A"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_leaf:{"pal": {"o": "#2B1D16", "x": "#5FBF7A", "s": "#D8F5C0"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_sea:{"pal": {"o": "#2B1D16", "x": "#3A8FD8", "s": "#B9ECF8"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_star:{"pal": {"o": "#2B1D16", "x": "#6B4FC8", "s": "#FFE066"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 pet_fire:{"pal": {"r": "#E2453C", "y": "#FFD84A", "w": "#FFFFFF", "k": "#2B1D16", "o": "#F7A531"}, "rows": ["..y......y..", "..yr....ry..", "..rrrrrrrr..", ".rrwkrrwkrr.", ".rrrrrrrrrr.", ".rrrryyrrrr.", "oorrrrrrrroo", "o.ryyyyyyr.o", "..ryyyyyyr..", "..rr....rr.."]},
 pet_leaf:{"pal": {"g": "#3E9B5B", "l": "#BDE8B0", "w": "#FFFFFF", "k": "#2B1D16", "y": "#FFB020"}, "rows": [".g........g.", ".gg......gg.", ".gggggggggg.", "gglllgglllgg", "glwklgglwklg", "gglllyylllgg", ".ggggyygggg.", ".gllllllllg.", ".gllllllllg.", "..gggggggg..", "...y....y..."]},
 pet_sea:{"pal": {"b": "#3A8FD8", "B": "#CFF1FF", "w": "#FFFFFF", "k": "#2B1D16"}, "rows": ["b..........b", "bb........bb", "bBb......bBb", "bbbbbbbbbbbb", "bbwkbbbbwkbb", "bbbbbBBbbbbb", ".bbbBkkBbbb.", "..bbBBBBbb..", "..bBBBBBBb..", "..bb.bb.bb.B", "..........BB"]},
 pet_star:{"pal": {"p": "#7A4FD0", "P": "#D9C9FF", "w": "#FFFFFF", "k": "#2B1D16", "y": "#FFE066"}, "rows": ["p..........p", "pp...y....pp", "pppppppppppp", "ppwkppppwkpp", "pPpppkkpppPp", ".pppppppppp.", "..pPPPPPPp..", "..pPPyPPPp..", "..pPPPPPPp.y", "..pp.pp.ppyy"]},
 egg_moon:{"pal": {"o": "#2B1D16", "x": "#C9B8F0", "s": "#FFFFFF"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_bolt:{"pal": {"o": "#2B1D16", "x": "#F7C531", "s": "#3A8FD8"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxsxxo.", ".oxxssxxo.", "oxxxsxxxxo", "oxxsssxxxo", "oxxxxsxxxo", "oxxxsxxxxo", ".oxxsxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_gem:{"pal": {"o": "#2B1D16", "x": "#9A6B45", "s": "#4FD1E8"}, "rows": ["...oooo...", "..oxxxxo..", ".oxxxxxxo.", ".oxxsxxxo.", "oxxxxxxxxo", "oxsxxxxsxo", "oxxxxxxxxo", "oxxxsxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_gold:{"pal": {"o": "#2B1D16", "x": "#F2B807", "s": "#FFF6B0"}, "rows": ["...oooo...", "..oxxxxo..", ".oxsxxxxo.", ".oxssxxxo.", "oxxxxxxxxo", "oxxxxxxsxo", "oxxxxxxxxo", "oxxxxxxxxo", ".oxxxxxxo.", ".oxxxxxxo.", "..oooooo.."]},
 egg_rainbow:{"pal": {"k": "#2B1D16", "r": "#E2453C", "o": "#F7A531", "y": "#FFE066", "g": "#5FBF7A", "b": "#3A8FD8", "p": "#7A4FD0"}, "rows": ["...kkkk...", "..krrrrk..", ".krrrrrrk.", ".kooooook.", "kyyyyyyyyk", "kyyyyyyyyk", "kggggggggk", "kbbbbbbbbk", ".kbbbbbbk.", ".kppppppk.", "..kkkkkk.."]},
 pet_moon:{"pal": {"w": "#F4F1FF", "p": "#C9B8F0", "k": "#2B1D16", "y": "#FFE066", "r": "#FF9DB8"}, "rows": ["..w......w..", "..wp....pw..", "..wp....pw..", "..ww....ww..", ".wwwwwwwwww.", ".wwkwwwwkww.", ".wwwwrrwwww.", "..wwwwwwww.y", "..wppppppw.y", "..ww....ww.."]},
 pet_bolt:{"pal": {"y": "#F7C531", "o": "#E08A1E", "k": "#2B1D16", "w": "#FFFFFF", "b": "#3A8FD8"}, "rows": [".o........o.", ".oo......oo.", ".oyyyyyyyyo.", "oyywkyywkyyo", "oyyyyyyyyyyo", ".oyyykkyyyo.", "..oyyyyyyo.b", "..oywwwwyobb", "..oywwwwyob.", "..oo....oo.."]},
 pet_gem:{"pal": {"n": "#7A5236", "l": "#C9A27A", "k": "#2B1D16", "p": "#FF8FB0", "g": "#4FD1E8"}, "rows": ["....nnnn....", "..nnnnnnnn..", ".nnknnnnknn.", ".nnnnppnnnn.", "nnnllllllnnn", "nnllllllllnn", ".nllllllln.g", ".nnnnnnnnngg", "ll.nn..nn.ll"]},
 pet_gold:{"pal": {"y": "#F7C531", "o": "#C98A12", "g": "#7CC242", "k": "#2B1D16"}, "rows": ["...oooo.....", "..oyyyyo....", ".oyoyyoyo.gg", "oyyyyoyyyogk", "oyoyyyyoyogg", "oooooooooog.", ".gg.gg.gg.g."]},
 pet_rainbow:{"pal": {"r": "#E2453C", "o": "#F7A531", "y": "#FFE066", "g": "#5FBF7A", "b": "#3A8FD8", "p": "#7A4FD0", "w": "#FFFFFF", "k": "#2B1D16"}, "rows": ["..p......p..", "..pb....bp..", ".bbbbbbbbbb.", ".gwkggggwkg.", ".gggggkkggg.", "yyyyyyyyyyyy", "o.oooooooo.o", "..rrrrrrrr..", "..rr....rr.."]},
 crown:{"pal": {"y": "#FFD84A", "k": "#2B1D16", "r": "#E2453C"}, "rows": ["y.y.y", "yyyyy", "yrkry"]},
 star:{pal:{y:'#F7C531'},rows:["..y..",".yyy.","yyyyy",".yyy.",".y.y."]},
 coin:{pal:{y:'#C9901A',Y:'#FFD84A'},rows:[".yyy.","yYyYy","yYYYy","yYyYy",".yyy."]},
 logo:{pal:{k:'#2B1D16',s:'#D9D2E6',S:'#A79FC0',p:'#7B3FE0',P:'#C9A2FF',w:'#FFFFFF',y:'#FFD23F',Y:'#FFF0A8',g:'#6CCB5F',G:'#2E9E6B',d:'#B9783F',D:'#7A4B2A',t:'#7A4B2A',m:'#E8484A',c:'#F4E7D0'},rows:["................yy................","..............YyyyyY..............","......Y.........yy................",".............kkkkkkkk.........Y...","...........kksssyyssskk...........","..Y.......kSsssppppsssSk..........","..........kSssppppppssSk..........","..........kSSpppPPpppSSk..........","..........kSsppPppPppsSk........Y.",".....GG...kSsppPwwPppsSk..........","....GgGG..kSSpppPPpppSSk..........","...GgGgGG.kSsppppPpppsSk..........","...GGgGGG.kSspppPppppsSk...mwmm...","....GGGG..kSSppPppPppSSk..mwmmwm..",".....tt...kSsppppppppsSk....cc....",".....tt...kSsppppppppsSk....cc....","..GggGggGggGggGggGggGggGggGggGgg..",".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.","..DddddddddddddddddddddddddddddD..","...DdDdddDdddDdddDdddDdddDddddD...",".....DddddddddddddddddddddddD.....",".......DdDdddDdddDdddDddddD.......",".........DddddddddddddddD.........","...........DdDdddDddddD...........",".............DddddddD.............","...............DddD...............","................DD................"]},
 master:{pal:{m:'#5B3B8C',M:'#8D6BD1',g:'#F7C531',s:'#F6D3B0',w:'#FFFFFF',W:'#D8D2E6',k:'#2B1D16',t:'#7A4A2B',b:'#5BC0F8',p:'#F59AB5'},rows:[".......m........","......mMm.....b.",".....mMgMm...bbb","....mMMMMMm...t.","..mmmmmmmmmmm.t.","....ssssss....t.","....skssks....t.","...psssssp....t.","...wwwssswww..t.","...wwwwwwwww.st.","..mmwwwwwwwmmst.",".mMmmwwwwwmmMmt.",".mMmmmwwwmmmMmt.",".mMmmmmgmmmmMmt.","..mmmmmgmmmmm.t.","..mmmmmmmmmmm.t.","...kk.....kk..t."]},
 chest:{pal:{t:'#7A4A2B',y:'#F7C531',Y:'#FFD84A',k:'#2B1D16'},rows:[".tttttt.","tyyyyyyt","tttyyttt","tYYkkYYt","tYYYYYYt","tttttttt"]},
 block:{pal:{b:'#7A4B2A',Y:'#FFE999',y:'#FFC83D',w:'#FFFFFF'},rows:["bbbbbbbbbbbb","bYYYYYYYYYyb","bYyyyyyyyyyb","bYyyyywyyyyb","bYyyywwwyyyb","bYwwwwwwwwyb","bYywwwwwwyyb","bYyywwwwyyyb","bYywwyywwyyb","bYyyyyyyyyyb","byyyyyyyyyyb","bbbbbbbbbbbb"]},
 owl:{pal:{b:'#8A6A4A',B:'#D9C2A0',w:'#FFFFFF',k:'#2B1D16',y:'#FFB020'},rows:[".b....b.","bbbbbbbb","bwwbbwwb","bwkbbkwb","bbbyybbb",".bBBBBb.",".bBBBBb.","..y..y.."]},
 fish:{pal:{t:'#B5762E',T:'#F2B35E',k:'#2B1D16'},rows:["..tttttt..",".tTTTTTTt.","tTkTTTTTTt","tTTTTTTTTt",".tTTTTTTt.","..tttttt.t",".........t"]},
 cloud:{pal:{w:'#FFFFFF',b:'#BDEBFF'},rows:[".....wwww.......","...wwwwwwww.....",".wwwwwwwwwwwww..","wwwwwwwwwwwwwwww","bwwwwwwwwwwwwwwb",".bbbbbbbbbbbbbb."]},
 mush:{pal:{R:'#D7263D',w:'#FFFFFF',x:'#F3E3C3'},rows:[".RRRR.","RwRRwR","RRRRRR","..xx..","..xx.."]},
 castle:{pal:{o:'#2B1D16',s:'#E8DCC8',S:'#B9A893',r:'#9B4DFF',f:'#F7C531',d:'#7A4A2B',w:'#FFE066'},rows:["..........ff........", "..........of........", ".........oo.........", "........orro........", "o.o.o..orrrro..o.o.o", "ooooooorrrrrrooooooo", "ossssorrrrrrrrosssso", "ossssoossssssoosssso", "oswssoossssssooswsso", "ossssoosswwssoosssso", "oSsssooSsssssooSssso", "oSsssooSsssssooSssso", "oSsssooSddddsooSssso", "oSsssooSddddsooSssso", "oSsssooSddddsooSssso", "oSsssooSddddsooSssso", "oooooooooooooooooooo"]},
 tree:{pal:{D:'#6CC24A',d:'#3E8E3A',t:'#7A4A2B'},rows:["....DDDD....","..DDDDDDDD..",".DDDdDDDDDD.","DDDDDDDdDDDD","DDdDDDDDDDDD",".DDDDDDdDDD.","..DDDDDDDD..",".....tt.....",".....tt.....","....tttt...."]},
 sword:{pal:{w:'#FFFFFF',y:'#F7C531',t:'#7A4A2B'},rows:["......w",".....ww","....ww.","y..ww..",".yww...",".ty....","t.y...."]}
};
SK.sprCanvas=function(key,scale){const S=SK.SPR[key];if(!S)return document.createElement('span');const w=Math.max(...S.rows.map(r=>r.length));const g=grid(w,S.rows.length);stamp(g,S.rows,0,0);return toCanvas(g,S.pal,scale||3)};
/* 새 그림 (img/mon/<이름>.png, 사용자가 GPT로 제작, 2026-12-30): 이름 = SK.SPR 이름, stone·fb1~fb12(들판 1~12장 대장)는 그림만 있어요. 값 = 높이÷너비.
 * 그림을 바꾸려면 파일을 바꾸고 이 값만 고치면 모든 화면에 반영돼요. 못 불러오면 예전 점 그림(SK.SPR)이 나와요. */
SK.ART={cookie:0.964,star:0.958,v_gem:0.932,chest_open:1.0,fish:0.727,autumn:1.098,b:1.047,chest:0.88,e:0.911,f_bee:0.773,f_bomb:1.174,f_fairy:0.953,f_frog:0.93,f_ghost:1.024,f_hog:0.852,f_knight:1.024,f_mage:1.028,f_twin:0.855,fb1:0.572,fb10:1.139,fb11:0.6,fb12:1.141,fb2:1.165,fb3:0.9,fb4:0.9,fb5:1.055,fb6:0.556,fb7:1.052,fb8:1.055,fb9:1.237,hidden:0.919,icedragon:0.931,k:1.353,logo:1.005,m:0.997,master:1.261,owl:1.076,r:0.964,sleepy:0.953,spring:0.989,stone:0.832,summer:1.084,v_bat:0.586,v_imp:1.225,v_mush:0.918,v_slime:1.094,w:1.003,winter:1.173};
SK.artURL=k=>SK.IMG+'mon/'+k+'.png?2';
/* 자세 4개짜리 그림(가로로 4칸): 주간·월간 과목 보스 wb_*(0 서기 · 1 힘 모으기 · 2 공격 · 3 주저앉기), 이야기 인물 p_*(0 서기 · 1 말하기 · 2 놀라기 · 3 슬픔/웃음/자장가). 값 = 첫 자세의 긴 쪽을 1로 본 칸의 [너비, 높이] */
SK.ARTP={wb_frac:[1.027,0.885],wb_spider:[1.045,0.86],wb_shape:[1.009,1.0],wb_slime:[1.069,0.972],wb_bat:[1.036,0.893],wb_snake:[1.0,1.022],wb_fox:[1.184,1.026],wb_volt:[0.965,1.013],wb_ghost:[1.0,1.0],wb_dokk:[1.05,1.005],wb_turtle:[1.055,0.864],wb_dino:[1.069,0.945],wb_time:[1.105,1.014],wb_haetae:[1.11,1.0],wb_map:[1.084,0.893],wb_pirate:[1.05,1.005],wb_note:[0.987,1.009],wb_drum:[1.004,1.0],wb_chame:[1.079,0.944],wb_crayon:[1.013,1.0],p_bori:[1.005,1.0],p_miru:[0.899,1.0],p_tree:[1.013,0.987],p_pogeun:[0.991,1.0]};
Object.keys(SK.ARTP).forEach(k=>{SK.SPR[k]=k[0]==='p'?SK.SPR.master:SK.SPR.hidden});/* 크기 기준이자, 그림을 못 불러왔을 때 나오는 것 */
SK.pose=function(root,n,ms){const e=root&&(root.tagName==='MON-ART'?root:root.querySelector('mon-art'));if(!e)return;clearTimeout(e._pt);e.style.backgroundPosition=n*100/3+'% 0';if(ms)e._pt=setTimeout(()=>SK.pose(e,e._base||0),ms);else e._base=n};
/* 이모지 → 새 아이템 그림 (img/mon/items.png 4×4). 글자는 그대로 남겨서 화면 읽기와 코드의 글자 비교에 영향이 없어요. 앱과 랭킹만 SK.emojiOn()을 불러요 */
SK.EMO={'🍪':0,'🔩':1,'🧩':2,'🥚':3,'📮':6,'✉':6,'💌':6,'📖':7,'⭐':8,'⚡':9,'🔥':10,'🛡':11,'🥇':12,'🥈':13,'🥉':14,'👑':15};
SK.emojiOn=function(){if(SK._emo||!window.MutationObserver)return;SK._emo=1;const RE=/(🍪|🔩|🧩|🥚|📮|✉|💌|📖|⭐|⚡|🔥|🛡|🥇|🥈|🥉|👑)\uFE0F?/gu,T1=new RegExp(RE.source,'u'),SKIP=/^(E-I|SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|NOSCRIPT)$/;
  const st=document.createElement('style');st.textContent=`e-i{display:inline-block;width:1.25em;height:1.25em;vertical-align:-.27em;overflow:hidden;text-indent:-9em;text-align:left;white-space:nowrap;line-height:1;pointer-events:none;background:url(${SK.artURL('items')}) 0 0/400% 400% no-repeat}`;document.head.appendChild(st);
  const one=n=>{const s=n.nodeValue,p=n.parentNode;if(!s||!p||!T1.test(s)||SKIP.test(p.tagName)||p.namespaceURI!=='http://www.w3.org/1999/xhtml'||p.isContentEditable)return;const f=document.createDocumentFragment();let i=0;
    s.replace(RE,(m,c,o)=>{if(o>i)f.appendChild(document.createTextNode(s.slice(i,o)));const e=document.createElement('e-i'),x=SK.EMO[c];e.textContent=m;e.style.backgroundPosition=`${x%4*100/3}% ${(x>>2)*100/3}%`;f.appendChild(e);i=o+m.length;return m});if(i<s.length)f.appendChild(document.createTextNode(s.slice(i)));
    /* 가로세로 정렬 상자 안의 글자는 한 덩어리로 묶어서 줄이 갈라지지 않게 */
    if(f.childNodes.length>1&&/flex|grid/.test(getComputedStyle(p).display)){const w=document.createElement('e-w');w.appendChild(f);p.replaceChild(w,n)}else p.replaceChild(f,n)};
  const walk=r=>{if(r.nodeType===3)return one(r);if(r.nodeType!==1||SKIP.test(r.tagName)||!T1.test(r.textContent))return;const w=document.createTreeWalker(r,4),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(one)};
  walk(document.body);new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')one(m.target);else m.addedNodes.forEach(n=>{if(n.isConnected)walk(n)})})).observe(document.body,{childList:true,subtree:true,characterData:true})};
/* 캔버스용: 긴 쪽이 side픽셀인 그림. 아직 읽는 중이면 null */
{const AI={},AC={};SK.artIm=function(k,side){if(!SK.ART[k])return null;const I=AI[k]||(AI[k]=Object.assign(new Image(),{src:SK.artURL(k)}));if(!I.complete||!I.naturalWidth)return null;
  const id=k+'|'+side;if(AC[id])return AC[id];const q=side/Math.max(I.naturalWidth,I.naturalHeight),c=document.createElement('canvas');c.width=Math.round(I.naturalWidth*q);c.height=Math.round(I.naturalHeight*q);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(I,0,0,c.width,c.height);return AC[id]=c}}
/* 화면용: 예전 점 그림의 긴 쪽 길이에 맞춘 <img> */
SK.artImg=function(k,sc){const S=SK.SPR[k],a=SK.ART[k],n=Math.max(S.rows.length,...S.rows.map(r=>r.length))*sc,p=SK.ARTP[k];
  if(p){const e=document.createElement('mon-art'),t=new Image();e.className='mon';e.style.cssText=`display:inline-block;width:${Math.round(p[0]*n)}px;height:${Math.round(p[1]*n)}px;background:url(${SK.artURL(k)}) 0 0/400% 100% no-repeat`;t.onerror=()=>e.replaceWith(SK.sprCanvas(k,sc));t.src=SK.artURL(k);return e}
  const im=new Image();im.width=Math.round(a>1?n/a:n);im.height=Math.round(a>1?n:n*a);im.alt='';im.className='mon';im.draggable=false;im.onerror=()=>im.replaceWith(SK.sprCanvas(k,sc));im.src=SK.artURL(k);return im};
/* <span data-spr="m" data-sc="3"> 또는 <span data-hero data-a="rabbit" data-c="#EE7FAE" data-j="마법사" data-sc="4"> 를 그림으로 바꿈 */
SK.hydrate=function(root){(root||document).querySelectorAll('[data-spr],[data-hero]').forEach(el=>{if(el.firstChild)return;const sc=+el.dataset.sc||3;
  if(el.hasAttribute('data-hero')){if(el.dataset.a)el.appendChild(SK.heroFig({animal:el.dataset.a,color:el.dataset.c,job:el.dataset.j,cls:el.dataset.k,w:el.dataset.w},sc));return}
  const pe=/^(pet|egg)_(\w+)$/.exec(el.dataset.spr);if(pe&&SK.PET_ART[pe[2]]){if(el.dataset.hs&&pe[1]==='pet'){const cr=el.previousElementSibling;SK.petBuddy(el,pe[2],+el.dataset.st||3,+el.dataset.hs,cr&&cr.classList.contains('pcrown')?cr:null);return}el.insertAdjacentHTML('beforeend',SK.petImg(pe[2],pe[1]==='egg'?0:el.dataset.st===undefined?3:Math.max(1,+el.dataset.st||1),14*sc,SK.IMG.slice(0,-4),'gspr'));el.lastChild.style.margin=`${-3*sc}px ${-sc}px 0`;return}
  const sk=el.dataset.spr;el.appendChild((SK.ART[sk]||SK.ARTP[sk])&&SK.SPR[sk]?SK.artImg(sk,sc):SK.sprCanvas(sk,sc))})};
SK.heroTag=function(c,sc,extra){c=c||{};const e=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  const w=c.wear&&typeof c.wear==='object'?[c.wear.hat,c.wear.arm].filter(x=>x&&SK.WEAR&&SK.WEAR[x]).join(','):'';
  return `<span data-hero data-a="${e(c.animal||'rabbit')}" data-c="${e(c.color||'#EE7FAE')}" data-j="${e(c.job||'')}"${SK.CLS[c.cls]?` data-k="${c.cls}"`:''}${w?` data-w="${e(w)}"`:''} data-sc="${sc||3}" ${extra||''}></span>`};

/* ---------- 레이스: 길을 따라 스터디아 성으로 ----------
 * list: [{c:캐릭터, n:이름, v:점수, me:true?}] (점수 높은 순). opt: {h:높이px, medal:['🥇',...]}
 * 길은 viewBox 1000×1000 좌표의 세로로 꼬불꼬불한 길(아래 출발 → 위 성). 1등이 성 바로 앞, 나머지는 점수 비율만큼 길 위에. */
SK.ROAD=(()=>{const P=[[70,955],[150,955]];for(let i=0;i<=72;i++){const f=i/72;P.push([Math.round(500-350*Math.cos(Math.PI*4.5*f)),Math.round(940-800*f)])}return P})();/* 세로로 긴 꼬불꼬불 길 (viewBox 1000×1000, 아래 출발 → 위 성) */
SK.roadAt=function(t){const P=SK.ROAD;const seg=[];let L=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);seg.push(d);L+=d}
  let r=Math.max(0,Math.min(1,t))*L;for(let i=0;i<seg.length;i++){if(r<=seg[i]||i===seg.length-1){const f=seg[i]?Math.min(1,r/seg[i]):0;return [P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]}r-=seg[i]}return P[P.length-1]};
SK.raceRoad=function(list,opt){opt=opt||{};const e=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  /* list[i].y = 어제까지 점수(있으면 그림자·+오늘 점수·순위 변화 ▲▼). 이름표는 1~3등과 나만, 다른 친구는 눌러서 */
  const max=Math.max(1,...list.map(x=>x.v)),M=opt.medal||[];const pts=SK.ROAD.map(p=>p.join(',')).join(' ');
  const deco=[['cloud',14,4,3],['cloud',78,3,2],['tree',8,24,2],['tree',92,30,3],['mush',50,36,2],['tree',6,50,3],['mush',94,56,2],['tree',50,62,2],['tree',92,78,3],['mush',8,82,2],['tree',50,86,2],['mush',94,97,2]];
  const tOf=v=>v>0?0.03+0.9*(v/max):0,hasY=list.some(x=>x.y!=null);
  const rkY=v=>1+list.filter(z=>(z.y||0)>v).length,rkN=v=>1+list.filter(z=>z.v>v).length;
  const used={};let ghost='';
  const run=list.map((x,i)=>{const t=tOf(x.v);const [px,py]=SK.roadAt(t);const k=Math.round(t*70);const lane=used[k]=(used[k]||0)+1;const dy=[0,24,-24,12,-12][(lane-1)%5];
    const lab=(i<3&&x.v>0)||x.me;let dl='',gain=0;
    if(hasY&&x.v>0){const d=rkY(x.y||0)-rkN(x.v);if(d&&(x.y||0)>0)dl=`<span class="rdl ${d>0?'up':'dn'}">${d>0?'▲':'▼'}${Math.abs(d)}</span>`;gain=x.v-(x.y||0)}
    if(hasY&&x.me&&gain>0){const ty=tOf(x.y||0);const [gx,gy]=SK.roadAt(ty);ghost=`<div class="rghost" data-t="${ty.toFixed(4)}" style="left:${(gx/10).toFixed(2)}%;top:${(gy/10).toFixed(2)}%;margin-left:${dy}px">${SK.heroTag(x.c,2)}</div>`}
    return `<div class="rr${x.me?' me':''}${lab?' lab':''}" data-t="${t.toFixed(4)}" data-dy="${dy}"${gain>0&&lab?` data-g="${gain}"`:''} style="left:${(px/10).toFixed(2)}%;top:${(py/10).toFixed(2)}%;z-index:${1010-Math.round(py)};margin-left:${dy}px" title="${e(x.n)} · ${x.v}점"><span class="rb">${SK.heroTag(x.c,2)}</span><span class="rt">${i<3&&x.v>0&&M[i]?M[i]+' ':''}${e(x.n)}${lab?dl:''}</span></div>`}).join('');
  return `<div class="road" style="height:${opt.h||300}px">
  <svg class="rsvg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#9C7A45" stroke-width="34" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="#F1DBA6" stroke-width="26" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="#FFF4D6" stroke-width="3" stroke-dasharray="10 12" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline class="rtrail" points="" fill="none" stroke="#F7C531" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".85" vector-effect="non-scaling-stroke"/></svg>
  ${deco.map(([k,x,y,sc])=>`<span class="rdeco" style="left:${x}%;top:${y}%" data-spr="${k}" data-sc="${sc}"></span>`).join('')}
  <div class="rstart" style="left:3%;top:95.5%">출발</div>
  <div class="rcastle" style="left:${SK.ROAD[SK.ROAD.length-1][0]/10}%;top:${SK.ROAD[SK.ROAD.length-1][1]/10}%"><span data-spr="castle" data-sc="${opt.h&&opt.h<560?3:4}"></span><b>스터디아 성</b></div>
  ${ghost}${run}</div>`};
/* 앞 친구까지 몇 점: 내 바로 위 순위 친구와의 차이 */
SK.raceGap=function(list){const i=list.findIndex(x=>x.me);if(i<0)return '';const me=list[i];const e=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  if(me.v<=0)return '<p class="rgap">🏃 체크 1개만 해도 출발선에서 뛰기 시작해요!</p>';
  const ahead=list.filter(x=>x.v>me.v).sort((a,b)=>a.v-b.v)[0];if(!ahead)return '<p class="rgap">👑 지금 맨 앞에서 달리고 있어요! 성을 지켜요.</p>';
  const g=ahead.v-me.v;return `<p class="rgap">🏃 앞 친구 <b>${e(ahead.n)}</b>까지 <b>${g}점</b>!${g<=SK.DAILY_CAP?' 오늘 공부하면 따라잡을 수 있어요.':''}</p>`};
/* 달리기 연출: 모두 출발선에서 자기 자리까지 달려가요. 같은 화면(sig)을 90초 안에 다시 그리면 연출 없이 바로 */
SK.raceGo=function(root,sig){const road=root&&root.querySelector('.road');if(!road)return;
  const rr=[...road.querySelectorAll('.rr')];const place=(el,t)=>{const [px,py]=SK.roadAt(t);el.style.left=(px/10).toFixed(2)+'%';el.style.top=(py/10).toFixed(2)+'%';el.style.zIndex=1010-Math.round(py);return [px,py]};
  rr.forEach(el=>el.onclick=()=>{el.classList.toggle('show')});
  const me=road.querySelector('.rr.me'),gh=road.querySelector('.rghost');
  const finish=anim=>{rr.forEach(el=>el.classList.add('idle'));
    if(me&&gh){const a=+gh.dataset.t,b=+me.dataset.t;const P=[];for(let s=0;s<=40;s++)P.push(SK.roadAt(a+(b-a)*s/40).join(','));const tl=road.querySelector('.rtrail');if(tl)tl.setAttribute('points',P.join(' '));gh.classList.add('on')}
    if(me&&!road.querySelector('.rarrow')){const ar=document.createElement('div');ar.className='rarrow';ar.textContent='나';ar.style.left=me.style.left;ar.style.top=me.style.top;ar.style.marginLeft=(+me.dataset.dy||0)+'px';ar.style.marginTop='-50px';road.appendChild(ar)}
    if(!anim)return;
    rr.filter(el=>el.dataset.g).forEach(el=>{const p=document.createElement('div');p.className='rpop';p.textContent='+'+el.dataset.g;p.style.left=el.style.left;p.style.top=el.style.top;p.style.marginLeft=((+el.dataset.dy||0)+30)+'px';p.style.marginTop='-40px';road.appendChild(p);setTimeout(()=>p.remove(),1800)});
    const top=rr[0];if(top&&+top.dataset.t>0){for(let i=0;i<24;i++){const d=document.createElement('i');d.className='rconf';d.style.left=top.style.left;d.style.top=top.style.top;d.style.background=['#F7C531','#E8413C','#4FA9E8','#1FA67A','#9B4DFF'][i%5];d.style.setProperty('--dx',(Math.random()*120-60)+'px');d.style.setProperty('--dy',(Math.random()*-70-20)+'px');road.appendChild(d);setTimeout(()=>d.remove(),1500)}}};
  const now=Date.now(),same=SK._raceSig===sig&&now-(SK._raceAt||0)<90000;SK._raceSig=sig;SK._raceAt=now;
  let reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  if(same||reduce||!window.requestAnimationFrame){finish(false);return}
  rr.forEach(el=>place(el,0));const t0=performance.now(),D=2800;let lastDust=0;
  (function f(ts){if(!road.isConnected)return;const k=Math.min(1,(ts-t0)/D);const dust=ts-lastDust>110;if(dust)lastDust=ts;
    rr.forEach((el,i)=>{const dl=Math.min(.25,i*.02),kk=Math.max(0,Math.min(1,(k-dl)/(1-dl))),T=+el.dataset.t;const [px,py]=place(el,T*(1-Math.pow(1-kk,3)));
      if(dust&&kk>0&&kk<.9&&T>0&&i%2===Math.round(ts/110)%2){const d=document.createElement('i');d.className='rdust';d.style.left=(px/10)+'%';d.style.top=(py/10)+'%';d.style.marginLeft=(+el.dataset.dy||0)+'px';road.appendChild(d);setTimeout(()=>d.remove(),650)}});
    if(k<1)requestAnimationFrame(f);else finish(true)})(t0)};
SK.ROAD_CSS=`.road{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(#BDEBFF 0,#DDF4FF 9%,#8BD15A 9.6%,#7CC242 55%,#6CB43C 100%);box-shadow:0 0 0 3px #2B1D16;margin:3px}
.road .rsvg{position:absolute;inset:0;width:100%;height:100%}
.road .rdeco{position:absolute;transform:translate(-50%,-100%);pointer-events:none;z-index:1}
.road .rstart{position:absolute;transform:translate(-10%,-150%);font-size:11px;font-weight:700;background:#2B1D16;color:#FFF4D6;padding:1px 6px;z-index:5}
.road .rcastle{position:absolute;transform:translate(-50%,-90%);display:flex;flex-direction:column;align-items:center;z-index:4}
.road .rcastle b{font-size:11px;background:#FFF4D6;box-shadow:0 0 0 2px #2B1D16;padding:0 5px;margin-top:2px;white-space:nowrap}
.road .rr{position:absolute;transform:translate(-50%,-92%);display:flex;flex-direction:column;align-items:center;gap:1px}
.road .rr .rt{font-size:11px;line-height:1.3;background:#FFFBF2;box-shadow:0 0 0 2px #2B1D16;padding:0 4px;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis}
.road .rr.me .rt{background:#F7C531;font-weight:700}
.road .rr{cursor:pointer}.road .rr:not(.lab):not(.show) .rt{display:none}
.road .rr .rb{display:block;animation:rrRun .32s steps(2) infinite}.road .rr.idle .rb{animation:rrIdle 1.6s ease-in-out infinite}
.road .rdl{font-size:10px;margin-left:3px;padding:0 3px;color:#fff}.road .rdl.up{background:#1FA67A}.road .rdl.dn{background:#8E97A6}
.road .rghost{position:absolute;transform:translate(-50%,-92%);opacity:0;filter:grayscale(1);z-index:2;pointer-events:none;transition:opacity .4s}.road .rghost.on{opacity:.35}
.road .rarrow{position:absolute;transform:translate(-50%,-100%);font-size:11px;background:#E8413C;color:#fff;padding:0 4px;z-index:999;white-space:nowrap;pointer-events:none;animation:rrArr .6s ease-in-out infinite alternate}
.road .rarrow:after{content:'';position:absolute;left:50%;bottom:-5px;margin-left:-4px;border:4px solid transparent;border-top-color:#E8413C;border-bottom:0}
.road .rpop{position:absolute;transform:translate(-50%,-100%);font-size:13px;color:#1F8A3D;font-weight:700;z-index:999;pointer-events:none;white-space:nowrap;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 2px #fff;animation:rrPop 1.7s ease-out forwards}
.road .rdust{position:absolute;width:6px;height:6px;background:#E9D8B0;box-shadow:0 0 0 1px #B9A57A;z-index:3;pointer-events:none;animation:rrDust .6s linear forwards}
.road .rconf{position:absolute;width:5px;height:7px;z-index:998;pointer-events:none;animation:rrConf 1.4s ease-out forwards}
.rgap{font-size:13px;background:#FFF1C9;box-shadow:0 0 0 2px #2B1D16;padding:4px 8px;margin:4px 3px}
@keyframes rrRun{50%{transform:translateY(-3px)}}@keyframes rrIdle{50%{transform:translateY(-1.5px)}}@keyframes rrArr{to{margin-top:-55px}}
@keyframes rrPop{0%{opacity:0}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-130%)}}
@keyframes rrDust{to{transform:translate(-10px,-6px) scale(.2);opacity:0}}@keyframes rrConf{to{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.road .rr .rb,.road .rarrow{animation:none}}`;

/* ---------- 날짜 (그날 0시~24시가 하루, 체크는 밤 12시 마감) ---------- */
SK.key=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
SK.dayKey=function(d){return SK.key(d||new Date())};
SK.parseDay=function(k){const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
SK.addDays=function(k,n){const d=SK.parseDay(k);d.setDate(d.getDate()+n);return SK.key(d)};
SK.weekKey=function(k){const d=SK.parseDay(k);return SK.addDays(k,-((d.getDay()+6)%7))};
/* 주간 랭킹 상 (선생님 화면 [주간 랭킹]·학부모 공유 이미지·랭킹 화면 지난주 시상대가 같이 씀)
 * L: [{id, v:그 주 랭킹 점수, days:공부한 날, mins:공부 시간(분), pv:그 전주 점수}]
 * 공부 왕 = 점수 1~3등(같은 점수 공동) · 꾸준상 = 공부한 날이 가장 많은 친구 모두(3일 이상일 때) · 성장상 = 그 전주보다 점수가 오른 친구, 오른 점수 순 3명(그 전주 0점은 빼요). 한 친구가 여러 상을 받아도 돼요 */
SK.WR_EXCLUDE=['kidstest'];
SK.weekAwards=function(L){const A=L.filter(p=>p.v>0&&!SK.WR_EXCLUDE.includes(p.id)).sort((a,b)=>b.v-a.v||(b.mins||0)-(a.mins||0));
  A.forEach(p=>{p.rank=1+A.filter(q=>q.v>p.v).length});const md=Math.max(0,...A.map(p=>p.days||0));
  return {list:A,top:A.filter(p=>p.rank<=3),steadyDays:md,steady:md>=3?A.filter(p=>p.days===md).sort((a,b)=>(b.mins||0)-(a.mins||0)):[],
    grow:A.filter(p=>p.pv>0&&p.v>p.pv).sort((a,b)=>(b.v-b.pv)-(a.v-a.pv)).slice(0,3)}};
SK.fmt=function(k){const d=SK.parseDay(k);return (d.getMonth()+1)+'/'+d.getDate()+'('+'일월화수목금토'[d.getDay()]+')'};
SK.closed=function(){return new Date().getHours()>=SK.DEADLINE_HOUR};

window.SK=SK;
})();

/* ---------- 반 협동 주간 레이드 ----------
 * 매주 월요일 새 보스. 반 친구들 데미지를 모두 더해 일요일까지 쓰러뜨려요.
 * 체력 = 캐릭터 있는 학생 수(최소 minKids) × perKid. 처치하면 그 주에 참여한 친구 알 부화 가속 +egg점.
 * 상: 최다 딜러(그 주 데미지 1등), 매일 출석상(그 주 지난 날 매일 체크), 결정적 막타(처치한 날 가장 많이 때린 친구) */
/* 협동 이벤트 몬스터 톡톡 공격: 한 번 dmg, 1초에 perSec번까지 셈 */
SK.TAP={dmg:1,perSec:1};
SK.COOP={start:'2099-01-01',/* 반 협동 주간 레이드는 11/30부터 혼자 하는 주간 보스(raid.js)로 바뀌어서 쉬어요. 다시 켜려면 날짜를 되돌려요 (깜짝 이벤트 events는 그대로) */perKid:800,minKids:3,egg:10,
  /* 깜짝 협동 이벤트: day 날 from시에 문이 열리고, since~day 반 전체 데미지(열리기 전에 한 체크 포함)로 to시(=마감)까지 처치 */
  /* lobby: from시 정각부터 lobby분 동안 대기실(들어온 친구가 보여요). 그 뒤 다 같이 입장해서 데미지가 한꺼번에 들어가요. 0이면 대기실 없음 */
  /* levels: 앞 단계를 쓰러뜨리면 다음 단계가 나와요. 넘친 데미지는 다음 단계로 이어져요. perKid = 학생 1명당 체력, egg = 그 단계 처치 보상(알 가속 점수) */
  events:[{day:'2000-01-01',since:'2000-01-01',from:22,lobby:5,to:24,showUntil:'2000-01-01',/* 기본은 꺼짐(11/28에 한 번 함, 12월은 쉼). 여는 날짜는 선생님 화면 [사이트·새 기능] 📅 이벤트 날짜에서 넣어요 */levels:[
    {n:'그림자 졸개 대장',spr:'autumn',perKid:150,egg:10},
    {n:'그림자 얼음 기사',spr:'icedragon',perKid:200,egg:15},
    {n:'개국 전야 그림자 대왕',spr:'hidden',perKid:260,egg:25}]}],
  bosses:[{n:'숙제 먹는 구름 거인',spr:'sleepy'},{n:'딴짓 유령 군단',spr:'autumn'},{n:'게으름 눈보라 골렘',spr:'winter'},{n:'핑계 대장 꽃마녀',spr:'spring'},{n:'스마트폰 블랙홀 드래곤',spr:'icedragon'},{n:'졸음 아이스크림 왕',spr:'summer'}]};
/* students: [{id, name, daily:{'YYYY-MM-DD':{dm,r}}}] */
SK.coop=function(students,today){const C=SK.COOP;if(!C||today<C.start)return null;const ws=SK.weekKey(today),from=ws<C.start?C.start:ws,to=SK.addDays(ws,6);
  const wi=Math.round((SK.parseDay(ws)-SK.parseDay(SK.weekKey(C.start)))/864e5/7),boss=C.bosses[((wi%C.bosses.length)+C.bosses.length)%C.bosses.length];
  const kids=students.filter(s=>s.daily);const hp=Math.max(C.minKids,kids.length)*C.perKid;
  const days=[];for(let k=from;k<=to&&k<=today;k=SK.addDays(k,1))days.push(k);
  const dmOf=(s,k)=>Math.max(0,(s.daily[k]&&s.daily[k].dm)||0);
  let cum=0,killDay=null;days.forEach(k=>{const t=kids.reduce((a,s)=>a+dmOf(s,k),0);if(!killDay&&cum+t>=hp)killDay=k;cum+=t});
  const per=kids.map(s=>({id:s.id,name:s.name,dm:days.reduce((a,k)=>a+dmOf(s,k),0),all:days.length>0&&days.filter(k=>k<today||dmOf(s,k)>0).every(k=>dmOf(s,k)>0)})).sort((a,b)=>b.dm-a.dm);
  const top=per[0]&&per[0].dm>0?per[0]:null;const lastHit=killDay?kids.map(s=>({id:s.id,name:s.name,dm:dmOf(s,killDay)})).sort((a,b)=>b.dm-a.dm)[0]:null;
  return {ws,from,to,boss,hp,dmg:cum,left:Math.max(0,hp-cum),dead:cum>=hp,killDay,per,top,lastHit,daily:per.filter(p=>p.all&&p.dm>0),kids:kids.length}};
/* 깜짝 협동 이벤트 상태. 열리기 전이면 {soon:true}, 대기실이면 {lobby:true, sec:입장까지 남은 초, inLobby:[들어온 친구]} */
/* min: 그 시각의 분(0~59). 대기실 판단에 써요 */
SK.coopEvent=function(students,today,hour,min){const C=SK.COOP;if(!C||!C.events)return null;const E=C.events.find(e=>today>=SK.addDays(e.day,-1)&&today<=(e.showUntil||e.day));if(!E)return null;
  if(today<E.day||(today===E.day&&hour<E.from))return {ev:E,soon:true};
  min=min||0;if(E.lobby&&today===E.day&&hour===E.from&&min<E.lobby){const kids=students.filter(s=>s.daily);
    return {ev:E,lobby:true,sec:(E.lobby-min)*60,inLobby:kids.filter(s=>s.lobby===E.day),kids:kids.length}}
  const kids=students.filter(s=>s.daily);const n=Math.max(C.minKids,kids.length);const dmOf=s=>Object.keys(s.daily).reduce((a,k)=>a+(k>=(E.since||E.day)&&k<=E.day?Math.max(0,s.daily[k].dm||0):0),0);
  const per=kids.map(s=>({id:s.id,name:s.name,dm:dmOf(s)})).sort((a,b)=>b.dm-a.dm);const dmg=per.reduce((a,p)=>a+p.dm,0);
  let cum=0,lv=0,base=0;const L=E.levels.map((l,i)=>{const hp=n*l.perKid;const r={...l,lv:i+1,hp,start:cum};cum+=hp;return r});
  const cleared=L.filter(l=>dmg>=l.start+l.hp).length;const cur=L[Math.min(cleared,L.length-1)];const all=cleared>=L.length;
  const left=all?0:Math.max(0,cur.start+cur.hp-dmg);
  return {ev:E,levels:L,cleared,cur,all,boss:{n:cur.n,spr:cur.spr},ws:E.day,from:E.day,to:E.day,hp:cur.hp,dmg,left,dead:all,per,top:per[0]&&per[0].dm>0?per[0]:null,lastHit:null,daily:[],kids:kids.length,over:today>E.day,live:today===E.day}};

/* ---------- 마스터의 의뢰 (v1 · test 계정 먼저, 2026-11-30) ----------
 * 선생님 = 게임 속 마스터. 코칭 때 학생마다 의뢰서(최대 3개)를 주고, 공부 체크를 하면 의뢰 칸이 저절로 차요.
 * 다 채우면 마스터의 선물상자: 기본 점수(랭킹 점수에는 안 들어가요) + 펫 쿠키 + 칭호 + 착용 장식 */
SK.MASTER={name:'별빛 마스터',spr:'master'};
/* 마스터의 의뢰서: 2026-12-13 선생님 결정으로 뺐어요(off:1). 이미 받은 칭호·장식은 그대로 */
SK.MQ={off:1,pts:5,cookie:60,claimDays:7,
  acts:[['math','수학'],['eng','영어'],['kor','국어'],['ebs','EBS'],['book','책 읽기'],['school','학교 숙제'],['m2','미션2 (다시 풀기)'],['any','아무 공부 체크']],
  /* 의뢰를 다 채운 횟수로 올라가는 제자 칭호 (나중에 유대 등급과 이어져요) */
  ranks:[[1,'마스터의 견습생','🧙'],[3,'마스터의 제자','📜'],[6,'마스터의 수제자','🔮'],[12,'마스터의 후계자','👑']],
  say:{none:'다음 작전 회의에서 의뢰서를 줄게. 그동안 하던 공부 꾸준히!',start:'새 의뢰야! 하나씩 해 보자. 기다리고 있을게.',some:'좋아, 벌써 칸이 차고 있어! 이 기세로!',half:'절반 왔다! 마스터가 보고 있어.',almost:'딱 하나 남았어! 거의 다 왔어!',done:'의뢰 완수! 선물상자를 준비해 뒀어.',got:'역시 내 제자야. 다음 의뢰도 기대할게!',late:'이번 의뢰는 기간이 끝났어. 괜찮아, 다음 의뢰에서 다시 해 보자!'}};
/* 착용 장식: 의뢰를 다 채운 횟수(need)만큼 열려요. hat = 직업 모자 대신 씀, arm = 양 손목 팔찌 */
SK.WEAR={
 b1:{k:'arm',n:'견습생 팔찌',need:1,c:'#B07A48'},
 h1:{k:'hat',n:'별빛 견습 모자',need:2,x:2,y:0,rows:["....m...","...mMm..","..mmgmm.","mmmmmmmm"]},
 b2:{k:'arm',n:'은빛 팔찌',need:4,c:'#C9D3E0'},
 h2:{k:'hat',n:'마스터의 깃털 모자',need:6,x:1,y:0,rows:["......Q...","..mmmmQm..",".mmMMMMmm.","mmmmmmmmmm"]},
 b3:{k:'arm',n:'황금 팔찌',need:8,c:'#FFD84A'},
 h3:{k:'hat',n:'후계자의 왕관',need:12,x:2,y:0,rows:["g.g..g.g","gggggggg","gMggggMg"]}};

/* ---------- 마스터의 편지 · 오늘의 순찰 (v1 · test 계정 먼저, 2026-11-30) ----------
 * 선생님이 [오늘의 순찰]에서 공부한 날에 도장 + 한마디 → 학생이 다음에 앱을 열면 편지봉투로 도착.
 * 편지 1통(날짜마다 1번) = 🍪 쿠키. 점수·랭킹에는 안 들어가요. 의뢰 기간 절반이 지나면 앱이 중간 점검 쪽지를 대신 보내요. */
SK.ML={cookie:10,
  stamps:{good:{ic:'👍',n:'잘했어'},fire:{ic:'🔥',n:'불타는 중'},star:{ic:'🌟',n:'최고야'},hug:{ic:'🤗',n:'힘내'}},
  temps:['어제 공부한 거 다 봤어! 오늘도 기다릴게','의뢰 칸이 차는 게 보여. 이 기세로!','꾸준한 게 제일 멋진 거야. 진짜 대단해','어려운 날도 해낸 거 알아. 고마워','오늘은 딱 하나만 더 해 볼까?','틀린 문제에 별표 해 두면 다음에 더 강해져'],
  /* 순찰 우선순위: 공부 안 한 지 며칠부터 위로 올릴지, 답장 없이 며칠이면 알릴지 */
  absentDays:2,noReplyDays:2,
  /* 카톡 문구 ({n}=안 한 날 수, {char}=캐릭터 이름, {name}=학생 이름, {master}, {link}=앱 주소, {plink}=보호자 링크, {left}=의뢰 남은 칸) · student/parent는 안 한 날 수, report는 보호자 리포트 링크 안내 */
  kakao:{
    student:[[1,'{master}야! {char}, 공부 안 한 지 {n}일째야. 오늘 문제 1개만 풀고 체크해 줄래? 내가 도장 찍어 줄게\n👉 입장하기 {link}'],
             [3,'{char}! 너의 펫이 배고파하고 있어. 공부 안 한 지 {n}일째야. 돌아오면 마스터가 편지를 써 둘게\n👉 입장하기 {link}'],
             [7,'보고 싶었어, {char}! {master}가 새 의뢰를 준비했어. 딱 하나만 같이 해 보자\n👉 입장하기 {link}']],
    parent:[[1,'안녕하세요, 스터디아 히어로즈 마스터입니다. {name} 학생이 공부 기록이 없는 지 {n}일째예요. 오늘 한 번만 들어가 보게 해 주세요.\n👉 입장하기 {link}\n📊 우리 아이 기록 {plink}'],
            [3,'안녕하세요, 스터디아 히어로즈 마스터입니다. {name} 학생이 {n}일째 공부 기록이 없어요.{left} 오늘 저녁에 한 번만 앱을 열어 보게 도와주세요.\n👉 입장하기 {link}\n📊 우리 아이 기록 {plink}'],
            [7,'안녕하세요, 스터디아 히어로즈 마스터입니다. {name} 학생이 일주일 넘게 기록이 없어서 연락드려요. 다음 코칭 전에 잠깐 통화 가능하실까요?\n📊 우리 아이 기록 {plink}']],
    /* 보호자 리포트 링크 안내 (공부 여부와 상관없이 언제든, 선생님 화면 학생 이름 옆 [💬 보호자 카톡]) */
    report:[[0,'안녕하세요, 스터디아 히어로즈 마스터입니다. {name} 학생의 공부 기록을 보실 수 있는 보호자 리포트 링크를 보내드려요. 로그인 없이 바로 열리고, [하루] 탭에서 이번 주·지난주를 하루씩 보실 수 있어요. 다른 아이와의 순위는 보이지 않아요.\n📊 우리 아이 기록 {plink}\n👉 아이 입장하기 {link}']]}};
SK.mlKakao=function(kind,n,v){const L=(SK.ML.kakao[kind]||[]).filter(x=>n>=x[0]).pop()||SK.ML.kakao[kind][0];return L[1].replace(/\{(\w+)\}/g,(m,k)=>k==='n'?String(n):v[k]!=null?String(v[k]):'')};

/* ===== 선생님 설정 (서버 Code.gs k14 'CFG') =====
 * 선생님 화면 [사이트·새 기능]에서 바꾸고, 앱·랭킹·보호자 화면은 서버에서 받아 와요(받기 전엔 이 기기에 남은 값).
 * v1: 새 기능(펫 탭·던전·구역·새 랭킹·마스터 의뢰·보호자 주간 분석) 공개 범위 mode 'test'(test로 시작하는 계정만) | 'pick'(고른 학생 + test) | 'all'(모두)
 * coop: 깜짝 협동 이벤트 {day, from(시), lobby(분), off}  · mr: 월말 레이드 {move:{'YYYY-MM':'YYYY-MM-DD'}, skip:{'YYYY-MM':1}} */
SK.CFG={};
SK.COOP_DEF=SK.COOP.events.map(e=>Object.assign({},e));
SK.v1For=function(id){id=String(id||'');if(!id)return false;return true;/* 12/14부터 모든 학생 = 새 화면(햇살 마을). 아래 공개 범위 설정은 더 안 써요 */if(id==='kidstest'||/^test/.test(id))return true;const v=(SK.CFG&&SK.CFG.v1)||{};return v.mode==='all'||(v.mode==='pick'&&(v.ids||[]).indexOf(id)>=0)};
SK.applyCfg=function(c,noStore){if(!c||typeof c!=='object')return;SK.CFG=c;
  const E=SK.COOP.events[0],D=SK.COOP_DEF[0];if(E&&D){Object.assign(E,D);const o=c.coop;
    if(o&&o.off)E.day=E.since=E.showUntil='2000-01-01';
    else if(o&&/^\d{4}-\d{2}-\d{2}$/.test(o.day||'')){E.day=o.day;E.since=SK.addDays(o.day,-2);E.showUntil=SK.addDays(o.day,2);if(o.from>=18&&o.from<=23)E.from=+o.from;if(o.lobby>=0&&o.lobby<=10)E.lobby=+o.lobby}}
  if(typeof MR!=='undefined'&&MR.C){const m=c.mr||{};MR.C.move=Object.assign({},m.move||{});MR.C.skip=Object.assign({},m.skip||{})}
  if(!noStore)try{localStorage.setItem('sk-cfg',JSON.stringify(c))}catch(e){}};
try{const c=JSON.parse(localStorage.getItem('sk-cfg')||'null');if(c)SK.applyCfg(c,1)}catch(e){}
/* ===== 펫 2.0 (2026-12-13 기획, 12/14 모두 열림 · ?pet2=0 끄기) =====
 * 속성 6개: 불→숲→땅→번개→물→불 (이기면 공격 ×up, 지면 ×down), 별은 보통.
 * 능력치 4개 힘(s)·체력(h)·민첩(a)·지능(i) = 타고난 값(강점 8·보통 5·약점 3) + 단계 보너스 + 레벨업 ⭐ 별 포인트 + 훈련(3번마다 +1).
 * 단계: 부화·2·3·전설(지금 그대로) + 5 각성(공부한 날 basic 20/rare 25 + Lv10) + 6 신화(40/50 + Lv20). 펫 Lv 끝 50.
 * 펫 배틀 경기장 대결: HP 50+체력×1.5 · 한 번 공격 (10+힘×0.3)×0.5~1.5 · 피하기 민첩×1.5%(≤40) · 필살 2배 지능×2.5%(≤60) · 20번 주고받으면 남은 HP 비율 */
SK.P2={open:'2026-12-14',/* 12/14 모두 열림 (그 전엔 test 계정만) */
  types:{fire:{n:'불',ic:'🔥',c:'#EF4444',beat:'leaf'},leaf:{n:'숲',ic:'🌿',c:'#22C55E',beat:'earth'},earth:{n:'땅',ic:'🪨',c:'#A16207',beat:'bolt'},bolt:{n:'번개',ic:'⚡',c:'#EAB308',beat:'water'},water:{n:'물',ic:'💧',c:'#3B82F6',beat:'fire'},star:{n:'별',ic:'✨',c:'#8B5CF6',beat:''}},
  statN:{s:'힘',h:'체력',a:'민첩',i:'지능'},statIc:{s:'💪',h:'❤️',a:'💨',i:'🧠'},
  base:{str:8,mid:5,weak:3,flat:6},stageBonus:[0,1,2,3,4,7,12],statMax:60,
  ext:{basic:[20,40],rare:[25,50],lv:[10,20],names:['각성','신화']},
  lvMax:50,train:{n:2,study:1,every:3,cost:5},
  up:1.15,down:0.9,
  arena:{hp:50,hpk:1.5,atk:10,atkk:0.3,rnd:1,dodge:1.5,dodgeMax:40,crit:2.5,critMax:60,maxT:20,sad:0.8,upset:10,upsetPt:2,winPt:3,losePt:1,weekWin:10,weekTop:[15,10,10]},
  field:{hearts:5,counter:30,dew:2,pearl:{at:2,heal:3,n:2}},
  boss:{moon:{frz:1},bolt:{gauge:50},gem:{cookie:10},gold:{heart:1},crystal:{warn:1,dmg:10},ember:{revive:2},dew:{regen:40},pearl:{shield:1}},
  healers:['dew','pearl']};
SK.P2on=function(uid){uid=String(uid||'');try{if(/[?&]pet2=1/.test(location.search))return true;if(/[?&]pet2=0/.test(location.search))return false}catch(e){}
  return /^test/.test(uid)||uid==='kidstest'||SK.dayKey()>=SK.P2.open};
/* 기존 알에 속성·강점·약점 */
(function(){const T={fire:['fire','s','a'],leaf:['leaf','i','s'],sea:['water','a','h'],star:['star','i','h'],moon:['star','a','s'],bolt:['bolt','a','h'],gem:['earth','s','i'],gold:['fire','h','a'],rainbow:['star','','']};
  Object.keys(T).forEach(k=>{if(SK.EGGS[k]){SK.EGGS[k].ty=T[k][0];SK.EGGS[k].str=T[k][1];SK.EGGS[k].weak=T[k][2]}});
  /* 히든 알 보스전 도움 문구 */
  const B={moon:'⏸ 보스전 시간 멈추기 +1번',bolt:'⚡ 보스전 첫 별빛 필살기 충전 시간 절반',gem:'💰 보스를 잡으면 🍪 +10',gold:'❤️ 보스전 하트 +1개로 시작'};
  Object.keys(B).forEach(k=>SK.EGGS[k].boss=B[k])})();
/* 새 일반 알 8종: 같은 속성 알과 같은 공부 능력 (땅=펫 쿠키, 번개=궁극기 게이지) */
Object.assign(SK.EGGS,{
  volcano:{egg:'화산알',p2:1,ty:'fire',str:'h',weak:'i',n:['아기 도마뱀','용암 도마뱀','화산 살라만더'],buf:[5,8,10],d:v=>`크리티컬 확률 +${v}%`,same:'fire',who:'든든하게 버티는 용사'},
  acorn:{egg:'도토리알',p2:1,ty:'leaf',str:'a',weak:'h',n:['아기 다람쥐','도토리 다람쥐','거목 다람쥐'],buf:[4,4,4],d:v=>`스트릭 방패를 ${v}일 연속마다 받아요 (원래 5일)`,d2:'콤보 +5% 추가',same:'leaf',who:'날쌔고 꾸준한 용사'},
  drop:{egg:'물방울알',p2:1,ty:'water',str:'h',weak:'a',n:['아기 펭귄','얼음 펭귄','빙하 황제 펭귄'],buf:[20,30,40],d:v=>`약점 과목 데미지 +${v}%`,same:'sea',who:'어려운 과목도 버티는 용사'},
  rock:{egg:'바위알',p2:1,ty:'earth',str:'s',weak:'a',n:['아기 바위곰','자갈곰','거산 곰'],buf:[10,15,20],d:v=>`펫 쿠키 +${v}% (출석·공부로 받는 🍪)`,who:'힘이 센 용사'},
  sand:{egg:'모래알',p2:1,ty:'earth',str:'h',weak:'s',n:['아기 아르마딜로','굴림 아르마딜로','바위갑옷 아르마딜로'],buf:[10,15,20],d:v=>`펫 쿠키 +${v}% (출석·공부로 받는 🍪)`,who:'단단한 용사'},
  cloud:{egg:'구름알',p2:1,ty:'bolt',str:'a',weak:'h',n:['아기 번개새','천둥새','폭풍 독수리'],buf:[10,12,15],d:v=>`궁극기 게이지 충전 +${v}%`,who:'빠른 용사'},
  zap:{egg:'찌릿알',p2:1,ty:'bolt',str:'i',weak:'s',n:['아기 햄스터','번쩍 햄스터','천둥 햄스터'],buf:[10,12,15],d:v=>`궁극기 게이지 충전 +${v}%`,who:'꾀가 많은 용사'},
  comet:{egg:'별똥알',p2:1,ty:'star',str:'a',weak:'s',n:['아기 별사슴','은하 사슴','오로라 사슴'],buf:[15,25,30],d:v=>`골든타임(저녁 7~9시) 데미지 +${v}% 추가`,same:'star',who:'밤하늘을 좋아하는 용사'},
  /* 새 히든 알 4종: 공부 데미지는 안 올리고 보스전·모험만 도와요 (이슬·진주 = 치유 펫) */
  dew:{egg:'이슬알',rare:true,p2:1,ty:'leaf',str:'i',weak:'h',heal:1,n:['아기 나비','꽃잎 나비','요정왕 나비'],buf:[0,0,0],d:()=>'💚 모험에서 몬스터를 잡을 때마다 하트 +2',boss:'💚 보스전 40초마다 하트 1 회복',who:'친구를 돌보는 용사',hint:'초록 빛으로 상처를 낫게 해요'},
  pearl:{egg:'진주알',rare:true,p2:1,ty:'water',str:'h',weak:'s',heal:1,n:['아기 해마','진주 해마','바다왕 해마'],buf:[0,0,0],d:()=>'🫧 모험에서 하트가 2개 이하면 하트 +3 (한 번에 2번)',boss:'🫧 보스전 처음에 물방울 보호막 1개',who:'위기에 강한 용사',hint:'위험할 때 물방울로 지켜 줘요'},
  crystal:{egg:'수정알',rare:true,p2:1,ty:'star',str:'i',weak:'s',n:['아기 유니콘','별빛 유니콘','은하 유니콘'],buf:[0,0,0],d:()=>'🔮 보스 대표 기술을 미리 알려 줘요',boss:'🔮 보스 대표 기술 경고 1초 먼저 · 보스 데미지 +10%',who:'보스를 꿰뚫어 보는 용사',hint:'보스의 다음 수를 알아요'},
  ember:{egg:'불씨알',rare:true,p2:1,ty:'fire',str:'s',weak:'h',n:['아기 불새','불꽃새','불사조'],buf:[0,0,0],d:()=>'🔥 모험에서 하트를 다 잃어도 한 번 되살아나요',boss:'🔥 보스전 하트를 다 잃어도 한 번 되살아남 (하트 2)',who:'포기하지 않는 용사',hint:'쓰러져도 다시 일어나요'}
});
SK.EGG_KEYS0=SK.EGG_KEYS.slice();SK.HID_KEYS0=SK.HID_KEYS.slice();
SK.EGG_KEYS2=['fire','volcano','leaf','acorn','sea','drop','rock','sand','cloud','zap','star','comet'];
SK.HID_KEYS2=['moon','bolt','gem','gold','dew','pearl','crystal','ember'];
SK.P2.dex={b8:{t:'알 박사',ic:'🎓',piece:1},b12:{t:'알 대장',ic:'👑',piece:1},h8:{t:'히든 알 전설',ic:'💎'},my:{t:'신화의 사육사',ic:'🌟'}};
/* 새 펫·알 픽셀 그림 (12×10) — GPT 그림이 오면 큰 그림은 img/pets-gpt 로 */
Object.assign(SK.SPR,(function(){const E=(x,s)=>({pal:{o:'#2B1D16',x,s},rows:["...oooo...","..oxxxxo..",".oxxxxxxo.",".oxxsxxxo.","oxxxxxxxxo","oxsxxxxsxo","oxxxxxxxxo","oxxxsxxxxo",".oxxxxxxo.",".oxxxxxxo.","..oooooo.."]});
 return {
  egg_volcano:E('#B4321F','#FFB347'),egg_acorn:E('#B9783E','#6FBF5A'),egg_drop:E('#7CC8F5','#FFFFFF'),egg_rock:E('#8A8F98','#5B5F66'),egg_sand:E('#E6C88A','#B98B4E'),egg_cloud:E('#E8EEF6','#FFD84A'),egg_zap:E('#FFE066','#F59E0B'),egg_comet:E('#5B4FB0','#FFE9A8'),
  egg_dew:E('#B8F0C8','#FF9DD2'),egg_pearl:E('#D6F2FF','#FFFFFF'),egg_crystal:E('#E2D6FF','#7DD3FC'),egg_ember:E('#FF7A3D','#FFE066'),
  pet_volcano:{pal:{r:'#C2412C',o:'#F7A531',y:'#FFE066',k:'#2B1D16'},rows:["............","..rrrr......",".rkrrkr.....",".rrrrrrr....","..ryyyrrr..o","..rrrrrrrrro","..ryyyyrrr..",".rr.rr.rr...",".o..o..o....","............"]},
  pet_acorn:{pal:{o:'#C97A3D',t:'#A0582A',w:'#FFE7C7',k:'#2B1D16'},rows:["..o.o....tt.","..ooo...tttt",".okoko..tttt",".ooooo.tttt.",".oowwo.ttt..","..oooootto..","..owwwoot...","..owwwoo....","..oo..oo....","............"]},
  pet_drop:{pal:{k:'#1F2A44',w:'#FFFFFF',y:'#F7A531'},rows:["....kkkk....","...kkkkkk...","..kkwwwwkk..","..kwkwwkwk..","..kwwyywwk..",".kkwwwwwwkk.","kk.wwwwww.kk","...wwwwww...","...kwwwwk...","...yy..yy..."]},
  pet_rock:{pal:{g:'#8A8F98',d:'#5B5F66',w:'#D9DCE1',k:'#2B1D16'},rows:[".gg......gg.",".gdggggggdg.",".gggggggggg.",".ggkggggkgg.",".gggwwwwggg.","..ggwkkwgg..","..gggggggg..",".gdggggggdg.",".gg.gggg.gg.",".dd......dd."]},
  pet_sand:{pal:{s:'#D9B26F',d:'#A87B3F',p:'#F3C7A8',k:'#2B1D16'},rows:["............","...dsdsd....","..dsdsdsd...",".sdsdsdsdsp.",".dsdsdsdspkp","sdsdsdsdsppp","dsdsdsdsdp..","..p..p..p...","............","............"]},
  pet_cloud:{pal:{y:'#FFD84A',b:'#4B6CB7',w:'#FFFFFF',k:'#2B1D16',o:'#F7A531'},rows:["....bbb.....","...bwkbb....","...bbbbboo..","y..bbbbb....","yy.bbbbby...","yyybbbbbyy..",".yybwwwbyyy.","..ybwwwb.yy.","....o..o....","............"]},
  pet_zap:{pal:{y:'#FFE066',o:'#F59E0B',w:'#FFF6D6',k:'#2B1D16',r:'#FF9DB8'},rows:["..o......o..","..oy....yo..",".yyyyyyyyyy.",".yykyyyykyy.",".yrwwwwwwry.",".yywwkkwwyy.",".yywwwwwwyy.","..yyyyyyyy..","..oo....oo..","............"]},
  pet_comet:{pal:{p:'#6D5BD0',l:'#B9A8FF',y:'#FFE066',w:'#FFFFFF',k:'#2B1D16'},rows:[".y.y....y.y.","..yy....yy..","...pppp.....","..pkppkp....","..pppppp....","...pwwp.....","..pppppppp..","..ppllpppp..","..p.p..p.p..","..l.l..l.l.."]},
  pet_dew:{pal:{g:'#5FD38D',p:'#FF9DD2',y:'#FFE066',k:'#2B1D16',w:'#FFFFFF'},rows:["...k....k...","....k..k....","pp..kkkk..pp","ppp.kwwk.ppp","pgpp.kk.ppgp","pggp.kk.pggp",".pgp.kk.pgp.","..pp.kk.pp..",".....yy.....","............"]},
  pet_pearl:{pal:{b:'#7CC8F5',d:'#3A8FD8',w:'#FFFFFF',k:'#2B1D16',p:'#FFE4F1'},rows:["....bbb.....","...bbkbb....","..dbbbbbbb..","....bbbb....","...dbwbb....","...bbwwbd...","....bbbb....",".....bbd....","...dbb......","...bbd......"]},
  pet_crystal:{pal:{w:'#FFFFFF',l:'#E2D6FF',y:'#FFE066',b:'#7DD3FC',p:'#C084FC',k:'#2B1D16'},rows:["........y...","......wwy...",".....wwkw...","....bwwwww..","...pbwww....","..ppwwwwwww.","...wwwwwwww.","...wwwwwwww.","...ww.ww.ww.","...ll.ll.ll."]},
  pet_ember:{pal:{r:'#E2453C',o:'#F7A531',y:'#FFE066',k:'#2B1D16'},rows:["....y.y.....","....oyo.....","...rrrro....","..rkrrrro...","o.rrrrrr..oo","ooorrrrrrooo",".oyyrrrryyo.","..yyrrrryy..","....y..y....","...yy..yy..."]}
 }})());
/* 펫 한 마리의 계산 — st: S 상태(없으면 친구 요약 p) */
SK.PS=(function(){const P=SK.P2;
  function key(e){return e.id+'@'+e.start}
  function baseStats(id){const E=SK.EGGS[id]||{},B=P.base;if(!E.str)return {s:B.flat,h:B.flat,a:B.flat,i:B.flat};const o={};['s','h','a','i'].forEach(k=>o[k]=k===E.str?B.str:k===E.weak?B.weak:B.mid);return o}
  function kind(id){const E=SK.EGGS[id]||{};return E.rare||E.legend?'rare':'basic'}
  /* 4단계 위 단계: 공부한 날 수 xp + 펫 Lv로 */
  function extStage(id,stage,xp,lv){if(stage<4)return stage;const T=P.ext[kind(id)],L=P.ext.lv;let s=4;if(xp>=T[0]&&lv>=L[0])s=5;if(xp>=T[1]&&lv>=L[1])s=6;return s}
  function stName(id,st){const E=SK.EGGS[id];if(!E)return '펫';const top=E.n[3]||E.n[2];if(st>=5)return P.ext.names[st-5]+' '+top;if(st>=4)return E.n[3]?top:'전설의 '+top;return E.n[Math.max(0,Math.min(3,st||1)-1)]}
  /* 능력치: base + 단계 + 별 포인트 sp{s,h,a,i} + 훈련 tr{s,h,a,i}/every */
  function stats(id,st,sp,tr){const b=baseStats(id),g=P.stageBonus[Math.max(0,Math.min(6,st||0))]||0,o={};['s','h','a','i'].forEach(k=>o[k]=Math.min(P.statMax,b[k]+g+((sp||{})[k]||0)+Math.floor(((tr||{})[k]||0)/P.train.every)));return o}
  function power(o){return o.s+o.h+o.a+o.i}
  function rel(a,b){const T=P.types,ta=(SK.EGGS[a]||{}).ty,tb=(SK.EGGS[b]||{}).ty;if(!ta||!tb)return 0;if(T[ta]&&T[ta].beat===tb)return 1;if(T[tb]&&T[tb].beat===ta)return -1;return 0}
  /* 대결 한 판: A,B = {id, o:{s,h,a,i}, sad} → {win:0|1, log:[{who,dm,cr,miss}], hp:[..]} */
  function fight(A,B,rnd){rnd=rnd||Math.random;const C=P.arena;const S=x=>{const m=x.sad?C.sad:1;return {s:x.o.s*m,h:x.o.h*m,a:x.o.a*m,i:x.o.i*m}};const a=S(A),b=S(B);
    const H=[C.hp+a.h*C.hpk,C.hp+b.h*C.hpk],hp=H.slice(),X=[a,b],ids=[A.id,B.id];let first=a.a>b.a?0:a.a<b.a?1:(rnd()<.5?0:1);const log=[];
    for(let t=0;t<C.maxT;t++){const me=(t+first)%2,op=1-me,x=X[me],y=X[op];
      if(rnd()<Math.min(C.dodgeMax,y.a*C.dodge)/100){log.push({who:me,miss:1,hp:hp.slice()});continue}
      const r=rel(ids[me],ids[op]);let dm=(C.atk+x.s*C.atkk)*(1-C.rnd/2+rnd()*C.rnd)*(r>0?P.up:r<0?P.down:1);const cr=rnd()<Math.min(C.critMax,x.i*C.crit)/100;if(cr)dm*=2;dm=Math.max(1,Math.round(dm));
      hp[op]=Math.max(0,hp[op]-dm);log.push({who:me,dm,cr,rel:r,hp:hp.slice()});if(hp[op]<=0)break}
    const win=hp[1]<=0?0:hp[0]<=0?1:(hp[0]/H[0]>=hp[1]/H[1]?0:1);return {win,log,H,first}}
  return {key,baseStats,kind,extStage,stName,stats,power,rel,fight}})();
/* GPT 펫 그림 (img/pets-gpt/<키>.png, 6칸: 알·부화·2·전설·각성·신화) — st 0=알
 * 12/14 사용자 요청: 기존 픽셀 펫과 맞추려고 GPT 그림을 32px 픽셀(10색·검은 테두리)로 바꾼 img/pets-px 를 써요. SK.PET_PX=0 이면 예전 GPT 그림 */
SK.PET_PX=1;
SK.PET_ART={fire:1,volcano:1,leaf:1,acorn:1,sea:1,drop:1,rock:1,sand:1,cloud:1,zap:1,star:1,comet:1,moon:1,bolt:1,gem:1,gold:1,dew:1,pearl:1,crystal:1,ember:1,rainbow:1,bw:1,bm:1,df:1,sp:1};
SK.petImg=function(id,st,px,base,cls){if(id==='book'){id='bw';st=0}if(!SK.PET_ART[id])return '';const c=[0,1,2,3,3,4,5][Math.max(0,Math.min(6,st|0))];px=px||64;
  return `<span class="gpet ${cls||''}" style="display:inline-block;width:${px}px;height:${px}px;background:url(${base||''}img/${SK.PET_PX?'pets-px':'pets-gpt'}/${id}.png) no-repeat;background-size:${px*6}px ${px}px;background-position:-${c*px}px 0;image-rendering:${SK.PET_PX&&px*(window.devicePixelRatio||1)>=60?'pixelated':'auto'}"></span>`};
/* 따라다니는 펫 한 칸: img/pets-anim(48점 칸 4×8. 아기·2단계·다 자람 = 서기/뛰기/공격/잠, 4줄 = 걷기1·걷기2·필살기·기쁨, 5~6줄 각성, 7~8줄 신화)
 * 도트 크기가 캐릭터(64점 칸)와 같아서, 캐릭터 한 점 크기로 그리면 돼요. 칸 모양을 바꾸면 ?2도 올려요(옛 그림 캐시). n = 칸 점 수, ft = 발바닥 높이(이 줄을 바닥에 맞춰요) */
const PA={},PC=48;SK.petFrame=function(id,st,act,now){if(!SK.PET_ART[id])return null;const u=SK.IMG+'pets-anim/'+id+'.png?2',I=PA[u]||(PA[u]=Object.assign(new Image(),{src:u}));if(!I.complete||!I.naturalWidth)return null;
  const b=st>=6?6:st>=5?4:st>=3?2:st>=2?1:0,t=Math.floor(now/160)%2;let c=0,y=b;if(act==='walk'){if(b>1)y=b+1;c=t}else if(act==='atk')c=2;else if(act==='sleep')c=3;return {im:I,x:c*PC,y:y*PC,w:PC,h:PC,n:PC,ft:45}};
/* 캐릭터 옆에 서는 펫: hs = 옆 캐릭터의 data-sc. 도트 크기와 발 높이가 캐릭터와 같아요. cr = 왕관(머리 꼭대기에 얹음) */
SK.petBuddy=function(el,id,st,hs,cr){const k=hs/3,px=PC*k,b=st>=6?6:st>=5?4:st>=3?2:st>=2?1:0,mt=[20,13,5][Math.min(2,b)],ml=2,s=document.createElement('span');
  s.className='gpet gspr';s.style.cssText=`display:block;width:${px}px;height:${px}px;margin:${-mt*k}px ${-ml*k}px ${-3*k}px;background:url(${SK.IMG}pets-anim/${id}.png?2) 0 ${-b*px}px/${px*4}px ${px*8}px no-repeat;image-rendering:pixelated`;el.style.display='block';el.appendChild(s);
  if(!cr)return;const I=new Image();I.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=PC;const g=c.getContext('2d');g.drawImage(I,0,-b*PC);const d=g.getImageData(0,0,PC,PC).data,on=(x,y)=>x>=0&&x<PC&&d[(y*PC+x)*4+3]>60;
    let t=0;top:for(;t<PC;t++)for(let x=0;x<PC;x++)if(on(x,t))break top;let l=PC,r=0;for(let y=t;y<Math.min(PC,t+10);y++)for(let x=0;x<PC;x++)if(on(x,y)){l=Math.min(l,x);r=Math.max(r,x)}
    const m=(l+r)/2,w=Math.ceil((cr.offsetWidth||15)/2/k)-1;let y=t;q:for(;y<PC;y++)for(let x=Math.round(m-w);x<=m+w;x++)if(on(x,y))break q;cr.style.left=(m-ml+.5)*k+'px';cr.style.top=(y-mt)*k-(cr.offsetHeight||9)+2+'px'}catch(e){}};I.src=SK.IMG+'pets-anim/'+id+'.png?2'};
/* ===== 숲속 책알 (달빛 숲속 도서관 → 스터디아 히어로즈, 기획서 2026-12-13) =====
 * 도서관 열람실 25분 완주 한 주 10번마다 조각 1개(하루 4번까지), 반 주간 완주 1~3등 조각 +1, 한 주 최대 2개, 조각 3개 = 책알 1개.
 * 책알은 [가방]으로 와서 품으면 레어 알처럼 자라고(4·6·8·10일), 부화하는 순간 서버가 아직 없는 책 펫 중에서 확률대로 뽑아요.
 * 4종 다 모은 뒤 책알은 🍪 30. 랭킹 점수와는 상관없어요. */
SK.BOOK={per:10,dayMax:4,rankTop:3,weekMax:2,eggPer:3,extraCookie:30,odds:{bw:40,bm:30,df:20,sp:10},title:{t:'숲속 책의 친구',ic:'📚'}};
SK.BOOK_KEYS=['bw','bm','df','sp'];
Object.assign(SK.EGGS,{
  book:{egg:'숲속 책알',rare:true,src:'lib',book:1,n:['???','???','???'],buf:[0,0,0],d:()=>'깨어나면 숲속 책 펫 4종 중 하나가 나와요',who:'도서관에서 꾸준히 집중한 용사',hint:'달빛 숲속 도서관에서 25분 집중을 꾸준히 하면 받아요'},
  bw:{egg:'숲속 책알',rare:true,src:'lib',ty:'leaf',str:'i',weak:'s',grade:'보통',n:['아기 책벌레','책장 책벌레','두루마리 책벌레','지혜 책벌레'],buf:[5,8,10,12],d:v=>`도서관에서 25분을 완주한 날 체크 데미지 +${v}%`,who:'도서관에서 공부하는 용사'},
  bm:{egg:'숲속 책알',rare:true,src:'lib',ty:'star',str:'a',weak:'h',grade:'보통',n:['책갈피 요정','별책갈피 요정','달빛책갈피 요정','책갈피 여왕'],buf:[5,8,10,12],d:v=>`도서관 단원 도장을 받은 날 궁극기 게이지 +${v}% (하루 1번)`,who:'단원을 끝까지 하는 용사'},
  df:{egg:'숲속 책알',rare:true,src:'lib',ty:'bolt',str:'a',weak:'s',grade:'희귀',heal:1,n:['반딧불 사슴','등불 사슴','숲길 사슴','달빛 숲의 사슴왕'],buf:[3,5,7,10],d:v=>`그날 퀘스트를 모두 끝내면 🍪 +${v}`,field:'💛 모험에서 몬스터를 잡을 때마다 하트 +1',who:'하루를 다 끝내는 용사'},
  sp:{egg:'숲속 책알',rare:true,src:'lib',ty:'earth',str:'h',weak:'a',grade:'전설',heal:1,n:['아기 나무 정령','새싹 정령','숲 정령','지혜의 나무 정령'],buf:[2,3,4,5],d:v=>`이번 주 도서관 단원 도장 1개마다 같이 공격 +1 (최대 +${v})`,field:'💚 모험에서 하트가 2개 이하면 하트 +2 (한 번에 2번)',who:'숲을 지키는 용사'}
});
/* 책 펫은 이름 4개(부화·2·3·전설) — 전설은 '전설의' 없이 4번째 이름 */
SK.P2.healField={dew:{kill:2},pearl:{low:2,heal:3,n:2},df:{kill:1},sp:{low:2,heal:2,n:2}};
Object.assign(SK.SPR,{
  egg_book:{pal:{o:'#2B1D16',x:'#7A5230',s:'#7CC242',p:'#F3E3C3'},rows:["...oooo...","..oxxxxo..",".oxsxxxxo.",".oxxxxxxo.","oxppppppxo","oxpxxxxpxo","oxppppppxo","oxpxxxxpxo",".oxxxxxxo.",".oxxxsxxo.","..oooooo.."]},
  pet_bw:{pal:{g:'#7CC242',d:'#4E8A2A',k:'#2B1D16',w:'#FFFFFF',b:'#B9783E'},rows:["............",".......kk...","......kwkwk.","..gg.gggggg.",".ggggggdgggg",".gdggdgggg..","............","bbbbbbbbbbbb","b..........b","bbbbbbbbbbbb"]},
  pet_bm:{pal:{p:'#C084FC',r:'#F472B6',y:'#FFE066',k:'#2B1D16',w:'#FFF1F7'},rows:["....yyyy....","...wwwwww...","rr.wkwwkw.rr","rrr.wwww.rrr",".rr.pppp.rr.","..r.pppp.r..","....pppp....","....p..p....","....r..r....","............"]},
  pet_df:{pal:{b:'#B9783E',d:'#8A5A2B',y:'#FFE066',k:'#2B1D16',w:'#FFF6D6'},rows:[".y.y....y.y.","..yy....yy..","...bbbb.....","..bkbbkb....","..bbbbbb....","...bwwb.....","..bbbbbbbb..","..bbddbbbb..","..b.b..b.b..","..d.d..d.d.."]},
  pet_sp:{pal:{g:'#5FBF7A',l:'#9BE07A',b:'#8A5A2B',d:'#5C3A1E',k:'#2B1D16'},rows:["..l.gg.l....","..gglggg....","...gggg.....","..bbbbbb....","..bkbbkb....","..bbbbbb.b..","b.bddddbbb..","bbbbbbbb....","...bb.bb....","..dd..dd...."]}
});
Object.assign(SK.DEX,{b8:{t:'알 박사',ic:'🎓',piece:1},b12:{t:'알 대장',ic:'👑',piece:1},h8:{t:'히든 알 전설',ic:'💎'},bk:{t:'숲속 책의 친구',ic:'📚'},my:{t:'신화의 사육사',ic:'🌟'}});
/* 펫 배틀 경기장 연출: 속성마다 외치는 스킬 이름 [보통 공격 2개, 필살기 1개] */
SK.P2.skills={fire:['불꽃 펀치','화염 꼬리','메테오 불꽃'],leaf:['나뭇잎 회오리','덩굴 채찍','숲의 분노'],earth:['바위 굴리기','모래 폭풍','대지 흔들기'],bolt:['번개 꼬리','전기 박치기','천둥 번쩍'],water:['물대포','거품 방울','대해일'],star:['별빛 반짝','달빛 화살','유성 낙하']};
