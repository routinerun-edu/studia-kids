/* ===== 햇살 마을 (1월 대규모 업데이트 시범판, 2026-12-13) =====
 * 첫 화면을 '내 왕국 마을' 픽셀 지도로 바꿔요. 건물 = 기능, 아래 탭은 마을 · 모험 · 나 3개.
 *  - 햇살 임무 게시판(가운데): 오늘 할 일·달빛도서관 임무. 처음 며칠·쉬다 온 학생은 [다음 ▶] 한 버튼 코스(B식)
 *  - 📜 기사단 소식판(광장 오른쪽): 새 업데이트·공지(support/news.html NEWS), 오늘 소식(히든 알), 달빛도서관 가기
 *  - 모험 길(왼쪽 위): 세로 꼬불길(C식). 궁극기 게이지 30%로 3칸 → 상자·몬스터·아이템·이야기
 *  - 건물: 레이드 성문 · 달빛 문(도서관) · 투기장(보스전) · 펫 둥지 · 우체국(편지) · 내 집(나) · 달리기 광장(랭킹)
 * 공개: test 계정은 바로, 나머지는 SK.VIL.open 날짜부터. 주소 뒤 ?village=1 로도 볼 수 있어요.
 * 모험 보상(🍪·🥚·장비)은 펫·알·모험에만 쓰여요. 랭킹 점수에는 안 들어가요.
 * index.html 의 전역(S, UI, render, save, TODAY …)을 그때그때 불러 써요. */
(function(){
'use strict';
let A=null;/* index.html 이 SK.VIL.bind({...})로 S·UI·render… 를 넘겨 줘요 */
const V=SK.VIL={
  open:'2026-12-27',               /* 모두에게 열리는 날 (그 전엔 test 계정만) */
  trip:{cost:30,steps:3,day:3},    /* 모험 1번 = 궁극기 게이지 30% → 3칸, 하루 3번까지 */
  chLen:30,                        /* 한 장(챕터) = 30칸. 1쪽은 장이 열리면 바로 읽고, 2~6쪽은 6칸마다 이야기 돌(6·12·18·24·30칸) */
  pcsPer:4,                        /* (옛 규칙) */
  eqMax:10,                        /* 내 집 장비 강화: Lv 0~10, 다음 Lv 비용 🧩 2+Lv */
  eq:{w:{n:'검',ic:'⚔️'},s:{n:'방패',ic:'🛡️'},c:{n:'부적',ic:'📿'}},
  grade:['없음','나무','강철','별빛'],
  gname:lv=>!lv?'없음':(lv>=10?'전설':lv>=7?'별빛':lv>=4?'강철':'나무')+' Lv'+lv,
  upCost:lv=>2+lv,
  course:{newDays:3,awayDays:3}    /* 공부한 날이 3일 미만이거나, 3일 넘게 쉬다 오면 [다음 ▶] 코스 */
};
/* 한 달에 한 장씩 이야기 (월 1장) */
V.story=[
 {ch:1,from:'2026-12-01',zone:1,t:'1장 · 꺼진 등불',pages:[
  '눈이 펑펑 내린 아침, 햇살 마을 광장의 등불 하나가 꺼져 있었어요. 별빛 마스터가 말했어요. "{name}, 꾸준 기사단에 온 걸 환영해. 오늘부터 너는 등불지기란다."',
  '길가 나무 뒤에서 얼음 슬라임들이 튀어나왔어요. 몸에서 잿빛 김이 났어요. {pet}이(가) 꼬리를 흔들며 앞장섰어요. "공부한 빛으로 길을 비춰 보자!"',
  '첫 번째 햇살 조각을 찾았어요! 조각을 등불에 넣자 광장이 다시 환해졌어요. 마을 사람들이 창문을 열고 손을 흔들었어요.',
  '돌다리에서 눈보라 박쥐 떼가 속삭였어요. "이따 해… 내일 해…" 하지만 매일 조금씩 쌓은 궁극기가 반짝이자 박쥐들이 놀라 날아갔어요.',
  '언덕 꼭대기에서 오래된 쪽지를 주웠어요. "그늘 군단의 겨울 장군이 달의 마지막 토요일 밤, 망루 성문으로 온다." 쪽지 끝에 커다란 왕관 그림자가 그려져 있었어요.',
  '{name}은(는) 마지막 햇살 조각으로 등불을 모두 켰어요. 별빛 마스터가 북쪽 숲을 바라보며 말했어요. "숲 끝 나무들이 요즘 자꾸 졸고 있구나. 다음 달엔 거기로 가 보자." (1장 끝)']},
 {ch:2,from:'2027-01-01',zone:1,t:'2장 · 숲 끝의 꾸벅 나무',pages:[
  '새해 아침, 마을 끝 숲의 나무 몇 그루가 잿빛이 되어 꾸벅꾸벅 졸고 있었어요. 가까이 가니 "내일… 내일…" 하는 잠꼬대가 들렸어요.',
  '달빛도서관에서 부엉 사서 보리가 날아왔어요. "부엉. 그늘이 숲 끝부터 번지고 있단다. 등불 빛을 쬐어 주면 나무가 깨어나."',
  '{name}이(가) 공부한 빛을 꾸벅 나무에 비추자 잎이 초록으로 돌아왔어요. {pet}이(가) 신이 나서 나무 둘레를 뛰었어요.',
  '밤이 되자 나무 사이로 작은 그림자가 보였어요. 후드를 쓴 아이가 잿빛 씨앗을 뿌리며 흥얼거렸어요. "나중에, 나중에, 다 나중에~"',
  '아이가 떨어뜨린 씨앗 주머니에 이름이 적혀 있었어요. "미루." 주머니 안 쪽지에는 "가시덩굴 문이 닫히면 아무도 숲에 못 들어와"라고 쓰여 있었어요.',
  '숲 끝 나무가 모두 깨어났어요. 보리가 말했어요. "숲으로 들어가려면 가시덩굴 수호자를 만나야 해. 다음 달, 숲의 문 앞에서 보자." (2장 끝)']}
];
/* 이야기 장면(대화식): 위에 인물이 서고, 아래 대화창에 이름표 + 대사가 한 줄씩. [누가, 대사]
 * n=이야기(해설) m=별빛 마스터 me=나 pet=내 파트너 펫 bat=눈보라 박쥐 note=쪽지 tree=꾸벅 나무 bori=부엉 사서 보리 miru=후드 쓴 아이 */
V.vn={1:[
 [['n','눈이 펑펑 내린 아침이었어요. 햇살 마을 광장 한가운데, 늘 반짝이던 커다란 등불 하나가 꺼져 있었어요.'],
  ['n','마을 사람들은 창문 뒤에서 걱정스럽게 광장을 내다보았어요.'],
  ['m','허허… 결국 이 등불까지 꺼졌구나.'],
  ['me','저기요! 등불이 왜 꺼진 거예요?'],
  ['m','"이따가 하자~" 하고 속삭이는 그늘 군단 때문이란다. 그 말을 들은 등불은 하나씩 빛을 잃어 가지.'],
  ['m','나는 꾸준 기사단의 마지막 단장, 별빛 마스터. 오래도록 새 등불지기를 기다리고 있었어.'],
  ['m','{name}, 네 눈이 반짝이는구나. 꾸준 기사단에 온 걸 환영해.'],
  ['me','제가… 등불지기요?'],
  ['m','그래. 공부를 하나 할 때마다 네 손에서 작은 빛이 생긴단다. 그 빛이 모이면 등불이 다시 켜지지.'],
  ['pet','(꼬리를 살랑살랑) 나도 같이 갈래!'],
  ['me','좋아요! 우리 마을 등불, 제가 다시 켤게요!'],
  ['m','좋은 대답이야. 먼저 마을 밖 등불 꼬불길로 가 보렴. 잃어버린 햇살 조각들이 흩어져 있단다.']],
 [['n','등불 꼬불길에 들어서자 바람이 차갑게 불었어요. 길가 나무들이 고개를 푹 숙이고 있었어요.'],
  ['n','부스럭! 나무 뒤에서 얼음 슬라임들이 통통 튀어나왔어요. 몸에서 잿빛 김이 모락모락 났어요.'],
  ['me','으앗, 차가워! 저 김은 뭐지?'],
  ['pet','그늘 기운이야! 저게 닿으면 자꾸 눕고 싶어져.'],
  ['n','슬라임이 하품을 하자, {name}의 눈꺼풀도 스르르 무거워졌어요.'],
  ['me','안 돼… 오늘 할 공부 하나만, 딱 하나만 하고 쉴 거야!'],
  ['n','{name}이(가) 공부 체크를 하나 하자, 손끝에서 작은 빛이 톡 하고 피어났어요.'],
  ['pet','바로 그거야! 공부한 빛으로 길을 비춰 보자!'],
  ['n','빛이 닿자 슬라임들은 "앗, 눈부셔!" 하며 데굴데굴 굴러 달아났어요.'],
  ['me','방금 그거 봤어? 내 빛이 진짜로 이겼어!']],
 [['n','슬라임이 있던 자리에 무언가가 반짝였어요. 손바닥만 한 노란 조각이었어요.'],
  ['me','이게 뭐지? 따뜻해…'],
  ['m','첫 번째 햇살 조각을 찾았구나! 등불의 빛이 흩어져서 생긴 조각이란다.'],
  ['n','{name}은(는) 마을로 달려가 조각을 광장 등불에 살며시 넣었어요.'],
  ['n','파앗! 등불에 작은 불씨가 켜지고, 광장의 눈이 금빛으로 반짝였어요.'],
  ['n','하나, 둘… 닫혀 있던 창문들이 열리고 마을 사람들이 손을 흔들었어요.'],
  ['m','봐라, {name}. 등불 하나가 켜지면 마을 전체가 고개를 든단다.'],
  ['me','헤헤, 조금 부끄럽지만… 기분 최고예요!'],
  ['m','하지만 아직 불씨일 뿐이야. 매일 조금씩 빛을 보태야 활활 타오르지.']],
 [['n','다음 날, {name}은(는) 마을 동쪽 돌다리를 건너고 있었어요.'],
  ['n','다리 아래 어둠 속에서 눈보라 박쥐 떼가 날개를 푸드득거렸어요.'],
  ['bat','이따 해… 이따 해…'],
  ['bat','오늘은 추우니까… 내일 해도 되잖아…'],
  ['me','(…맞아, 오늘은 좀 춥긴 한데. 내일 해도 되려나?)'],
  ['pet','{name}! 정신 차려! 박쥐들 속삭임에 넘어가면 안 돼!'],
  ['me','앗… 그렇지. 어제도 했으니까, 오늘도 할 수 있어!'],
  ['n','그 순간, 매일 조금씩 모아 둔 궁극기가 번쩍 빛났어요.'],
  ['bat','끼익?! 너무 밝아! 매일 하는 아이는 싫어~!'],
  ['n','박쥐 떼는 놀라서 하늘 높이 흩어져 날아갔어요.'],
  ['me','이따 말고, 지금 할 거야! 그게 내 대답이야!']],
 [['n','언덕 꼭대기에는 바람에 펄럭이는 낡은 깃발 하나가 꽂혀 있었어요.'],
  ['n','깃대 아래, 눈에 반쯤 묻힌 오래된 쪽지가 보였어요.'],
  ['me','이건… 누가 떨어뜨린 거지?'],
  ['note','그늘 군단의 겨울 장군이 달의 마지막 토요일 밤, 망루 성문으로 온다.'],
  ['n','쪽지 끝에는 커다란 왕관 모양 그림자가 그려져 있었어요.'],
  ['pet','으으, 이 그림만 봐도 털이 쭈뼛 서.'],
  ['m','(헐레벌떡 언덕을 올라오며) {name}, 그 쪽지를 보여 주렴.'],
  ['m','…겨울 장군. 이따 대왕의 오른팔이지. 혼자서는 이길 수 없는 상대란다.'],
  ['me','그럼 어떡해요?'],
  ['m','반 친구들, 다른 등불지기들과 힘을 모아야지. 그날 밤 망루 성에 모두 모이자꾸나.']],
 [['n','한 달 동안 {name}은(는) 매일 조금씩 햇살 조각을 모았어요.'],
  ['n','그리고 마지막 조각을 등불에 넣는 순간, 마을의 모든 등불이 한꺼번에 환하게 켜졌어요.'],
  ['n','광장에서는 마을 사람들이 노래를 부르고, 아이들이 눈사람을 만들었어요.'],
  ['pet','우리가 해냈어! 마을이 이렇게 밝은 거 처음 봐!'],
  ['m','훌륭하구나, {name}. 너는 이제 진짜 등불지기야.'],
  ['me','마스터 덕분이에요. 그리고… 매일 같이 와 준 내 친구 덕분이고요.'],
  ['n','별빛 마스터는 미소 짓다가, 문득 북쪽 숲을 바라보았어요.'],
  ['m','그런데 말이다… 숲 끝 나무들이 요즘 자꾸 꾸벅꾸벅 졸고 있구나.'],
  ['me','나무가… 졸아요?'],
  ['m','그늘이 숲에서부터 번지고 있다는 뜻이지. 다음 달엔 거기로 가 보자.'],
  ['n','― 1장 「꺼진 등불」 끝 ―']]],
 2:[
 [['n','새해 아침. 마을 끝 숲에 가 보니, 나무 몇 그루가 잿빛이 되어 있었어요.'],
  ['n','가지는 축 늘어지고, 잎은 색을 잃고, 줄기는 꾸벅꾸벅 앞뒤로 흔들렸어요.'],
  ['tree','드르렁… 내일… 내일 할게…'],
  ['me','나무가 잠꼬대를 해!'],
  ['pet','쉿, 가까이 가 보자. 뭐라고 하는지 들어 봐.'],
  ['tree','새해니까… 내일부터… 진짜 내일부터…'],
  ['me','(어디서 많이 들어 본 말인데…?)'],
  ['m','이게 바로 그늘에 물든 꾸벅 나무란다. 잠꼬대를 오래 하면 숲 전체가 잠들어 버리지.']],
 [['n','그때, 숲 위로 커다란 그림자가 휙 지나갔어요.'],
  ['n','달빛도서관 쪽에서 동그란 안경을 쓴 부엉이가 날아와 나뭇가지에 앉았어요.'],
  ['bori','부엉. 네가 새로 왔다는 등불지기로구나. 나는 달빛도서관 사서 보리란다.'],
  ['me','안녕하세요, 보리 선생님!'],
  ['bori','부엉, 예의 바른 아이구나. 잘 들으렴. 그늘은 언제나 숲 끝부터 조용히 번진단다.'],
  ['bori','하루를 쉬면 한 그루, 이틀을 쉬면 두 그루… 그렇게 모르는 새 잠들어 버리지.'],
  ['me','그럼 어떻게 깨워요?'],
  ['bori','등불 빛을 쬐어 주면 돼. 공부한 날의 빛은 아무리 깊은 잠도 깨울 수 있단다.']],
 [['n','{name}은(는) 두 손을 모았어요. 오늘 공부한 빛이 손안에서 동그랗게 모였어요.'],
  ['me','일어나라, 꾸벅 나무야!'],
  ['n','빛이 줄기를 타고 올라가자, 잿빛 잎이 하나씩 초록으로 물들었어요.'],
  ['tree','으음…? 내가 얼마나 잤지? 머리가 맑아졌어!'],
  ['pet','와아! 나무가 깨어났어!'],
  ['n','{pet}이(가) 신이 나서 나무 둘레를 빙글빙글 뛰었어요.'],
  ['tree','고마워, 작은 등불지기야. 내 친구들도 깨워 줄 수 있니?'],
  ['me','물론이지! 내일도, 모레도 올게!']],
 [['n','그날 밤, 숲은 조용했어요. 달빛만 나뭇잎 사이로 내려앉았어요.'],
  ['n','그런데 나무 사이로 작은 그림자 하나가 살금살금 걸어가고 있었어요.'],
  ['n','후드를 깊게 눌러쓴 아이가 주머니에서 잿빛 씨앗을 꺼내 뿌리며 흥얼거렸어요.'],
  ['miru','나중에, 나중에, 다 나중에~ 숙제도 나중에, 정리도 나중에~'],
  ['me','(저 아이는 누구지? 왜 씨앗을 뿌리는 거야?)'],
  ['pet','(속닥) 씨앗이 떨어진 자리마다 그늘이 퍼지고 있어!'],
  ['me','거기, 잠깐만!'],
  ['miru','앗?! …들켰다!'],
  ['n','아이는 후다닥 숲속으로 달아났어요. 바닥에는 작은 주머니 하나가 떨어져 있었어요.']],
 [['n','{name}은(는) 떨어진 씨앗 주머니를 주워 들었어요.'],
  ['n','주머니 한쪽에 삐뚤빼뚤한 글씨로 이름이 적혀 있었어요. "미루."'],
  ['me','미루… 저 아이 이름인가 봐.'],
  ['n','주머니 안에는 꼬깃꼬깃 접힌 쪽지가 들어 있었어요.'],
  ['note','가시덩굴 문이 닫히면 아무도 숲에 못 들어와. 그럼 나중에 해도 아무도 뭐라고 안 하겠지.'],
  ['pet','어쩐지… 나쁜 아이 같진 않아. 조금 쓸쓸해 보였어.'],
  ['me','응. 미루도 사실은 뭔가 하기 싫은 이유가 있는 걸지도 몰라.'],
  ['me','다음에 만나면 꼭 이야기해 보고 싶어.']],
 [['n','한 달 동안 {name}은(는) 매일 숲에 빛을 비췄어요. 꾸벅 나무들이 하나둘 깨어났어요.'],
  ['n','마지막 나무가 기지개를 켜자, 숲 끝에 상쾌한 바람이 불어왔어요.'],
  ['tree','우리 모두 깨어났어! 고마워, 등불지기야!'],
  ['bori','부엉, 대단하구나. 그늘이 한 발짝 물러났어.'],
  ['bori','하지만 진짜 숲은 저 안쪽이란다. 숲으로 들어가려면 가시덩굴 수호자를 만나야 해.'],
  ['me','가시덩굴 수호자요? 미루가 말한 그 문이요?'],
  ['bori','그래. 문이 닫히기 전에 가야 한단다. 다음 달, 숲의 문 앞에서 보자.'],
  ['m','{name}, 준비됐니? 이제 진짜 모험의 시작이야.'],
  ['n','― 2장 「숲 끝의 꾸벅 나무」 끝 ―']]]};
/* 이야기 속 건물 이름 (화면 이름은 그대로, 들어가기 버튼에 작은 글씨로) */
V.storyName={board:'햇살 임무 게시판',news:'기사단 소식판',adv:'등불 꼬불길',raid:'망루 성문',boss:'기사단 훈련장',pet:'습관 알 둥지',post:'깃털 우체국',home:'등불지기의 집',rank:'새벽 달리기 광장'};
/* 그늘 번짐 · 오늘의 빛: 별빛 마스터 한마디 */
V.shadeTalk={stage:['','어라, 숲 끝 나무가 하품을 하네.','그늘이 조금 들어왔어. 등불 하나면 깨울 수 있단다.','{pet}이(가) 네 빛을 기다리고 있어.','언제 와도 괜찮아. 문은 늘 열려 있어.'],
  light:['','좋아, 한 번 더 켜면 숲 끝까지 깨어날 거야.','숲이 다 깨어났어!','오늘 {name}이(가) 마을을 지켰어.'],back:'돌아온 게 제일 용감한 거야.',rest:'지금은 포근이 지키는 쉼 시간이야. 푹 자렴.'};
/* 모험 길 몬스터 (그림은 아래 SPR) */
V.mobs=[{k:'v_slime',n:'얼음 슬라임',hp:8},{k:'v_bat',n:'눈보라 박쥐',hp:10},{k:'mush',n:'졸린 버섯',hp:9},{k:'v_imp',n:'그림자 졸개',hp:12}];

/* ---------- 픽셀 그림 (SK.SPR에 더해요) ---------- */
Object.assign(SK.SPR,{
 v_slime:{pal:{o:'#2B5A78',b:'#8ED8F5',B:'#C9F0FF',w:'#FFFFFF',k:'#163044'},rows:["....oooooo....","..ooBBBBBBoo..",".oBBwBBBBBBbo.",".oBwwBBBBBBbo.","oBBBBkBBkBBbbo","oBBBBkBBkBBbbo","oBBBBBBBBBbbbo","obBBBBkkBbbbbo",".obbbbbbbbbbo.","..oooooooooo.."]},
 v_bat:{pal:{o:'#2B1D3A',p:'#6B4FA0',P:'#9C82D6',y:'#FFE066',w:'#FFFFFF'},rows:["o............o","oo...o..o...oo","opo..oooo..opo","oppo.oPPo.oppo","opppoPyPyoppppo","oppppPPPPpppppo",".oppooPPoopppo.","..oo..oo..oo..."]},
 v_imp:{pal:{o:'#140A22',n:'#3A2A5C',N:'#5B3B8C',r:'#FF5A5A',w:'#FFFFFF'},rows:["..o......o..","..oo....oo..","..onnnnnnno..",".onNNNNNNno.",".onNrNNrNno.",".onNNNNNNno.",".onNwwwwNno.","..onNNNNno..",".onnnnnnnno.","on.nn..nn.no","...oo..oo..."]},
 v_gem:{pal:{o:'#7A4A12',y:'#FFE066',Y:'#F7A531',w:'#FFFFFF'},rows:["..oooo..",".oyyyyo.","oywyyyYo","oyyyyYYo",".oyYYYo.","..oYYo..","...oo..."]}
});

/* ---------- 공개 여부 ---------- */
function testId(id){id=String(id||'');return id==='kidstest'||/^test/.test(id)}
V.bind=function(a){A=a};
V.can=function(){try{if(!A||A.UI.mode!=='student'||!A.S||!A.S.char||A.READONLY)return false;if(!A.V1())return false;
  if(/[?&]village=0/.test(location.search))return false;
  return /[?&]village=1/.test(location.search)||testId(A.UID)||A.TODAY()>=V.open}catch(e){return false}};
V.on=function(){return V.can()&&!(A.S.vil&&A.S.vil.off)};
function st(){const v=A.S.vil=A.S.vil||{};v.pet=v.pet||{};v.seen=v.seen||{};return v}
function adv(){const a=A.S.adv=A.S.adv||{};a.pos=a.pos||0;a.pcs=a.pcs||0;a.eq=a.eq||{w:0,s:0,c:0};a.log=a.log||{};a.pg=a.pg||{};return a}
function dayLog(d){const a=adv();return a.log[d]=a.log[d]||{ck:0,egg:0,tr:0}}
V.cookies=function(s){s=s||A.S;const a=s.adv,r=s.arena;let n=+(r&&r.ck)||0;/* 펫 배틀 경기장 🍪 */if(!a||!a.log)return n;return n+Object.values(a.log).reduce((n,x)=>n+(+x.ck||0),0)};
V.eggPts=function(s,from){const a=(s||A.S).adv;if(!a||!a.log)return 0;return Object.keys(a.log).filter(d=>d>=from).reduce((n,d)=>n+(+a.log[d].egg||0),0)};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function snd(k){try{window.SKSound&&SKSound.play(k)}catch(e){}}
function chName(){const P=typeof A.partner==='function'?A.partner():null;return P?A.petName(P):'펫'}

const MW=192,MH=272;/* (옛 지도 크기, css에만 씀) 새 마을은 village-town.js */

/* ---------- 건물 알림 ---------- */
function badge(k){try{const t=A.TODAY(),L=A.S.logs[t];
  if(k==='board'){const c=course(),n=c.steps.filter(x=>!x.ok&&x.k!=='lib').length;return n?String(n):'✓'}
  if(k==='news'){const n=newsUnseen().length;return n?String(n):''}
  if(k==='post'){const n=typeof A.mlUnread==='function'?A.mlUnread().length:0;return n?String(n):''}
  if(k==='adv'){const a=adv(),d=dayLog(t);return (A.S.gauge||0)>=V.trip.cost&&d.tr<V.trip.day?'⚡':''}
  if(k==='boss'){return A.hasStudy(L)?'':'!'}
  if(k==='pet'){return st().pet[t]?'':'♥'}
  if(k==='raid'){if(!window.MR)return '';const N=MR.next(Date.now());if(!N)return '';const dd=Math.ceil((MR.msOf(N.day,0)-MR.msOf(t,0))/864e5);return dd<=0?'오늘':dd<=7?'D-'+dd:''}
  return ''}catch(e){return ''}}

/* ---------- 오늘 할 일 + [다음 ▶] 코스 (B식) ---------- */
function course(){const t=A.TODAY(),L=A.S.logs[t],v=st();
  const days=Object.keys(A.S.logs||{}).filter(k=>/^\d{4}-/.test(k)&&k<t&&A.hasStudy(A.S.logs[k])).sort();
  const last=days[days.length-1];const away=last?Math.round((SK.parseDay(t)-SK.parseDay(last))/864e5):99;
  const on=!!(v.seen[t]&&v.seen[t].c)||days.length<V.course.newDays||away>V.course.awayDays;
  const emoOK=!!(A.S.emo&&A.S.emo[t]&&!A.S.emo[t].demo),d=dayLog(t),unread=typeof A.mlUnread==='function'?A.mlUnread().length:0;
  const steps=[
   {k:'check',ic:'📋',n:'공부 체크하기',sub:'오늘 한 공부를 톡톡 체크해요',ok:A.hasStudy(L),go:()=>{A.UI.tab='today'}},
   {k:'pet',ic:'🐾',n:chName()+'에게 인사하기',sub:'펫 둥지에 들러요',ok:!!v.pet[t],go:()=>{A.UI.tab='pet'}}];
  {const q=libQuest();steps.splice(1,0,{k:'lib',ic:'🌙',n:'달빛도서관 임무'+(q.on?' '+q.qd+'/'+q.qn:''),sub:q.on?(q.done?'오늘 도서관 임무 끝!':'도서관 배움터에서 단원 도장을 받으면 자동으로 완료돼요'):'달빛도서관에 들어가면 오늘 공부가 임무로 떠요 (더 하고 싶을 때)',ok:q.done,skip:!q.done,go:goLib})}
  if(unread)steps.push({k:'post',ic:'📮',n:'편지 읽기',sub:'우체국에 편지 '+unread+'통',ok:false,go:()=>{A.mlOpen(true)}});
  steps.push({k:'adv',ic:'🗺️',n:'모험 길 한 번 가기',sub:(A.S.gauge||0)>=V.trip.cost?'궁극기 ⚡'+V.trip.cost+'%로 3칸':'궁극기 게이지가 '+V.trip.cost+'% 모이면 열려요',ok:d.tr>0,skip:(A.S.gauge||0)<V.trip.cost&&!d.tr,go:()=>{A.UI.tab='adv'}});
  steps.push({k:'emo',ic:'🎁',n:'마음 체크로 마무리',sub:'마무리 상자 ⚡+'+((SK.EMO_BOX||{}).gauge||10)+'%',ok:emoOK,go:()=>{A.UI.tab='emo'}});
  const why=days.length<V.course.newDays?'new':'back';
  return {on,why,away,steps,next:steps.find(x=>!x.ok&&!x.skip)}}
V.todo=course;
/* 🌙 달빛도서관 임무: 도서관이 오늘 공부 계획으로 만든 퀘스트(서버 libSrv.ql). 랭킹 점수와는 상관없어요 */
function libQuest(){const L=A.S.libSrv||{},on=L.day===A.TODAY()&&+L.qn>0,qn=+L.qn||0,qd=Math.min(qn,+L.qd||0);return {on,qn,qd,done:on&&qd>=qn,ql:on&&Array.isArray(L.ql)?L.ql:[]}}
function goLib(){location.href='library/?from=village&v='+encodeURIComponent(window.RR_VERSION||'')}
V.libQuest=libQuest;

/* ---------- 마을 화면은 village-town.js (아카데미아식 걷는 마을) ---------- */
function boardSheet(){const c=course(),sh=document.createElement('div');sh.className='sheet';
  const q=libQuest();
  sh.innerHTML=`<div class="in" role="dialog" aria-label="햇살 임무 게시판"><div class="row between"><h2>🪧 햇살 임무 게시판</h2><button class="chip" id="x">닫기</button></div>
   <p class="tiny muted" style="margin:0 0 6px">꾸준 기사단의 오늘 임무예요. 새 소식은 옆 📜 기사단 소식판에 있어요.</p>
   <button class="btn" id="vcheck">📋 오늘의 퀘스트 (공부 체크) 열기</button>
   <div class="vsteps">${c.steps.map((s,i)=>`<button class="vstep${s.ok?' ok':''}" type="button" data-i="${i}"><span class="ic">${s.ok?'✅':s.ic}</span><span><b>${E(s.n)}</b><small>${E(s.sub)}</small></span></button>`).join('')}</div>
   ${q.on?`<div class="vlibq"><b>🌙 달빛도서관 임무 ${q.qd}/${q.qn}</b>${q.ql.map(x=>`<span>${x.done?'✅':'🌙'} ${E(x.t)}</span>`).join('')}</div>`:''}
   <p class="tiny muted">공부 체크·점수·랭킹 규칙은 그대로예요. 달빛도서관 임무와 모험 길 보상(🍪·🥚·장비)은 랭킹 점수에 안 들어가요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
  sh.querySelector('#vcheck').onclick=()=>{sh.remove();A.UI.tab='today';A.render()};
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const s=c.steps[+b.dataset.i];sh.remove();s.go();if(s.k!=='post')A.render()})}
/* ---------- 📜 기사단 소식판: 새 업데이트·공지(지원센터 공지 게시판과 같은 글) + 오늘 소식 + 달빛도서관 ---------- */
let NEWS=null,NEWS_ING=0;
function loadNews(){if(NEWS||NEWS_ING)return;NEWS_ING=1;
  fetch('support/news.html?v='+encodeURIComponent(window.RR_VERSION||'')).then(r=>r.text()).then(t=>{const m=t.match(/var NEWS=(\[[\s\S]*?\n\]);/);NEWS=m?Function('return '+m[1])():[]}).catch(()=>{NEWS_ING=0})}
V.loadNews=loadNews;
function newsKey(n){return (n.date||n.start||'')+'|'+n.title}
function newsList(){if(!NEWS)return [];const t=A.TODAY();return NEWS.filter(n=>(n.date||n.start||'')<=t).slice().sort((a,b)=>(b.date||b.start||'')<(a.date||a.start||'')?-1:1)}
function newsUnseen(){const seen=st().news||[],from=SK.addDays?SK.addDays(A.TODAY(),-14):'';return newsList().filter(n=>(n.date||n.start||'')>=from&&!seen.includes(newsKey(n)))}
function newsSheet(){loadNews();const t=A.TODAY(),un=new Set(newsUnseen().map(newsKey)),L=newsList();
  const ev=L.filter(n=>n.type==='event'&&n.start<=t&&t<=n.end),rest=L.filter(n=>!ev.includes(n)).slice(0,6);
  const item=(n,open)=>`<details class="vnws"${open?' open':''}><summary>${un.has(newsKey(n))?'<i class="vnew">NEW</i>':''}<span class="d">${(n.date||n.start||'').slice(5).replace('-','/')}</span><b>${n.title}</b>${n.type==='event'?`<small>${n.start.slice(5).replace('-','/')}~${n.end.slice(5).replace('-','/')}</small>`:''}</summary><div class="vnb">${n.body||''}</div></details>`;
  const sh=document.createElement('div');sh.className='sheet vnews';
  sh.innerHTML=`<div class="in" role="dialog" aria-label="기사단 소식판"><div class="row between"><h2>📜 기사단 소식판</h2><button class="chip" id="x">닫기</button></div>
   <p class="tiny muted" style="margin:0 0 6px">꾸준 기사단이 햇살 마을에 붙여 둔 소식이에요. 오늘 할 공부는 🪧 햇살 임무 게시판에 있어요.</p>
   ${!NEWS?'<p class="small muted">소식을 불러오는 중…</p>':''}
   ${ev.length?`<h4 class="vnh">🎉 진행 중 이벤트</h4>${ev.map(n=>item(n,true)).join('')}`:''}
   ${rest.length?`<h4 class="vnh">📢 새 업데이트 · 공지</h4>${rest.map((n,i)=>item(n,i===0||un.has(newsKey(n)))).join('')}`:''}
   <a class="chip" href="support/news.html" target="_blank" rel="noopener" style="display:inline-block;margin:4px 0 8px;text-decoration:none">지난 소식 모두 보기 ›</a>
   ${(()=>{const L=typeof A.evNotice==='function'?A.evNotice():[];return L.length?`<button type="button" class="vevn" id="vevn">${L.map(x=>`<span>${E(x)}</span>`).join('')}<b>🏰 망루 성에서 참여해요 ›</b></button>`:''})()}
   ${typeof A.newsHTML==='function'?A.newsHTML():''}
   ${typeof A.libCardHTML==='function'?A.libCardHTML():''}</div>`;
  A.phone.appendChild(sh);A.hydrate(sh);sh.querySelector('#x').onclick=()=>{snd('click');sh.remove()};sh.onclick=e=>{if(e.target===sh)sh.remove()};
  {const vb=sh.querySelector('#vevn');if(vb)vb.onclick=()=>{snd('click');sh.remove();V.go('raid')}}
  if(NEWS){const v=st();v.news=Array.from(new Set((v.news||[]).concat(L.slice(0,20).map(newsKey)))).slice(-40);A.save()}
  else{const w=setInterval(()=>{if(NEWS||!NEWS_ING){clearInterval(w);if(NEWS&&sh.isConnected){sh.remove();newsSheet()}}},300)}}
V.news=()=>newsSheet();
/* ---------- 처음 들어올 때: 이야기 그림책 4쪽 → 별빛 마스터 마을 안내 ---------- */
V.introPages=[
 {art:'ov0',t:'첫 등불 시대',x:'아주 먼 옛날, 스터디아 왕국이 생기기도 전이었어요. 마을마다 등불이 반짝였고, 꾸준 기사단이 그 빛을 지켰어요.'},
 {art:'ov4',t:'그늘 군단이 왔어요',x:'"이따가 하자~" 이따 대왕의 그늘 군단이 속삭이자, 숲 끝 나무부터 잿빛으로 꾸벅꾸벅 잠들기 시작했어요.'},
 {art:'master',t:'마지막 단장, 별빛 마스터',x:'꾸준 기사단의 마지막 단장 별빛 마스터는 새 등불지기를 찾고 있어요. 공부를 체크할 때마다 등불이 하나씩 켜지거든요.'},
 {art:'me',t:'{name}, 너야!',x:'바로 네가 새 등불지기야. 햇살 마을부터 등불을 지켜 보자. 이번 달에 모은 {ms}점은 그대로 가지고 왔어.'}];
function introModal(ms,then){let i=0;const m=document.createElement('div');m.className='modal vintro';const ov={};
  const art=k=>{if(k==='ov0'||k==='ov4'){if(!ov[k]&&V._overview)try{ov[k]=V._overview(k==='ov4'?4:0)}catch(e){}return ov[k]?`<div class="viart"><img src="${ov[k]}" alt="" style="object-position:50% ${k==='ov4'?'8%':'40%'}"></div>`:''}
    if(k==='master')return `<div class="viart vispr"><span data-spr="${SK.MASTER.spr||'master'}" data-sc="7"></span><i>🏮</i></div>`;
    return `<div class="viart vispr">${SK.heroTag(A.S.char,5)}<i>🏮</i></div>`};
  const draw=()=>{const P=V.introPages[i],last=i===V.introPages.length-1;
    m.innerHTML=`<div class="card vibook">${art(P.art)}<div class="vitx"><h3>${E(fill(P.t))}</h3><p>${E(fill(P.x).replace('{ms}',ms))}</p></div>
     <div class="vidots">${V.introPages.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
     <div class="row" style="gap:6px"><button class="btn ghost" type="button" id="viskip" style="flex:1">${last?'혼자 볼래요':'건너뛰기'}</button><button class="btn" type="button" id="vinext" style="flex:2">${last?'🏮 마을 안내':'다음 ▶'}</button></div></div>`;
    A.hydrate(m);m.querySelector('#vinext').onclick=()=>{snd('click');if(last){m.remove();A.save();then&&then(true)}else{i++;draw()}};
    m.querySelector('#viskip').onclick=()=>{m.remove();A.save();then&&then(false)}};
  A.phone.appendChild(m);draw()}
V.intro=(ms,then)=>introModal(ms,then);
/* ---------- 🏠 내 집 안: 랭킹·내 정보·펫 바꾸기·장비 강화 (아카데미아식) ---------- */
function homeSheet(tab){const a=adv(),P=A.partner&&A.partner();tab=['eq','bag','shelf'].includes(tab)?tab:'eq';
  const pow=1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0),crit=15+2*(a.eq.c||0);
  const sh=document.createElement('div');sh.className='sheet vhome';
  const eqHTML=['w','s','c'].map(k=>{const lv=a.eq[k]||0,mx=lv>=V.eqMax,cost=V.upCost(lv),ok=!mx&&a.pcs>=cost;
    const tier=lv>=10?3:lv>=7?2:lv>=4?1:0,row={w:0,s:1,c:2}[k];
    return `<div class="vheq"><span class="gic${lv?'':' none'}" style="background-position:-${tier*48}px -${row*48}px"></span><span class="tx"><b>${V.eq[k].n} · ${V.gname(lv)}</b><small>${k==='c'?'공격력 +1 · 크리 확률 +2%':'공격력 +1'} (Lv마다)</small><i class="bar"><i style="width:${lv/V.eqMax*100}%"></i></i></span>
     <button type="button" class="vhup${ok?'':' off'}" data-up="${k}">${mx?'최고!':`강화<br><small>🧩 ${cost}</small>`}</button></div>`}).join('');
  sh.innerHTML=`<div class="in"><div class="vhroom">
     <span class="vhme">${SK.heroTag(A.S.char,4)}</span>${P?`<span class="vhpetme" data-spr="pet_${P.id}" data-sc="3"></span>`:''}
     <button class="chip vhx" id="x" type="button">나가기 🚪</button><b class="vhtitle">🏠 ${E(A.S.char.name)}의 집</b></div>
   <div class="vhstat"><span>💪 공격력 <b>${pow}</b></span><span>✨ 크리 <b>${crit}%</b></span><span>🧩 조각 <b>${a.pcs}</b></span></div>
   <div class="vhtabs">${[['eq','🎒 장비'],['bag','🧰 보관함'],['shelf','🏆 진열장']].map(([k,n])=>`<button type="button" data-tab="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>
   <div class="vhbody">${tab==='eq'?`${eqHTML}<p class="tiny muted">🧩 장비 조각은 모험 들판에서 모아요 (몬스터 🧩2 · 반짝이 · 상자). 장비가 세지면 몬스터를 더 빨리 물리쳐요. 랭킹 점수와는 상관없어요.</p>`
     :tab==='bag'?`${typeof A.itemsHTML==='function'?A.itemsHTML():''}<p class="tiny muted">모아 둔 아이템은 월말 레이드 때 꺼내 써요.</p>`
     :`${typeof A.titleShelfHTML==='function'?A.titleShelfHTML():''}`}
     <div class="vhgo"><button type="button" class="btn ghost" data-vgo="pet">🐾 펫 바꾸기·알은 펫 둥지 ›</button><button type="button" class="btn ghost" data-vgo="rank">🏃 랭킹은 달리기 광장 ›</button></div>}</div></div>`;
  A.phone.appendChild(sh);A.hydrate(sh);
  const re=t=>{sh.remove();homeSheet(t)};
  sh.querySelector('#x').onclick=()=>{snd('click');sh.remove()};
  sh.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{snd('click');re(b.dataset.tab)});
  sh.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up,lv=a.eq[k]||0;if(lv>=V.eqMax)return;const cost=V.upCost(lv);if(a.pcs<cost){snd('warn');A.toast(`🧩 장비 조각이 ${cost-a.pcs}개 더 필요해요`);return}
    a.pcs-=cost;a.eq[k]=lv+1;A.save();snd('magic');const row=b.closest('.vheq');row.classList.add('flash');setTimeout(()=>{re('eq');A.toast(`🎉 ${V.eq[k].ic} ${V.eq[k].n} ${V.gname(lv+1)}!`)},450)});
  sh.querySelectorAll('[data-vgo]').forEach(b=>b.onclick=()=>{snd('click');sh.remove();V.go(b.dataset.vgo)})}
V.home=t=>homeSheet(t);
function helloModal(ms){const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="card" style="max-width:360px;text-align:center"><div data-spr="master" data-sc="4"></div><h3>햇살 마을에 온 걸 환영해!</h3>
   <p class="small">${E(SK.MASTER.name)}: "${E(A.S.char.name)}, 이번 달에 모은 <b>${ms}점</b>은 그대로 가지고 왔단다. 이제 마을의 건물을 눌러서 움직여 보렴."</p>
   <ul class="small" style="text-align:left;padding-left:18px;margin:6px 0"><li>🪧 가운데 <b>햇살 임무 게시판</b>에 오늘 할 일이 있어요</li><li>📜 옆 <b>기사단 소식판</b>에 새 소식·공지가 붙어요</li><li>🗺️ 왼쪽 위 <b>모험 길</b>: 궁극기 게이지로 상자·몬스터·이야기</li><li>아래 탭은 <b>마을 · 모험 · 나</b> 3개뿐!</li></ul>
   <button class="btn" type="button">마을 둘러보기</button></div>`;A.phone.appendChild(m);A.hydrate(m);m.querySelector('button').onclick=()=>{m.remove();A.save()}}

/* ---------- 모험 길 (C식 세로 꼬불길) ---------- */
/* 6칸 반복: ✨ 👾 ✨ 🎁 👾 📜 → 이야기 돌은 6·12·18·24·30번째 칸 (2~6쪽) */
function nodeType(i){const r=i%6;return r===5?'story':r===1||r===4?'mob':r===3?'chest':'item'}
function pageOf(i){return Math.floor(i/6)+1}
function chapter(){const t=A.TODAY();let ch=V.story[0];V.story.forEach(s=>{if(t>=s.from)ch=s});return ch}
function nodeXY(i){const P=SK.ROAD,n=V.chLen,j=Math.round(2+(i%n)*(P.length-3)/(n-1));return P[Math.min(P.length-1,j)]}
/* 모험 길 지도: 동화 마을 그림(GPT 타일·소품)으로 그린 세로 꼬불길. 비율 고정(늘어나지 않아요) */
const RW=360,RH=780,ATL='img/village/atlas.png',ATW=1024,ATH=1113,TLS='img/village/tiles.png';
function roadPts(){const P=[];for(let i=0;i<=240;i++){const f=i/240;P.push([RW/2+118*Math.sin(f*Math.PI*4.6-0.3),RH-58-(RH-150)*f])}return P}
function roadMap(cur,n){const P=roadPts(),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=L[L.length-1];
  const at=d=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/((L[i]-L[i-1])||1);return [P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k]};
  const pts=[];for(let i=0;i<n;i++)pts.push(at(tot*(0.025+0.95*i/(n-1))));
  const d='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
  const G=SK.VIL.gspr||{};const spr=(k,x,y,w)=>{const g=G[k];if(!g)return'';const [sx,sy,sw,sh]=g,h=w*sh/sw;return `<svg x="${(x-w/2).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" viewBox="${sx} ${sy} ${sw} ${sh}"><image href="${ATL}" width="${ATW}" height="${ATH}"/></svg>`};
  /* 길에서 떨어진 곳에 나무·꽃 (항상 같은 자리) */
  let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const deco=[];
  for(let t=0;t<120&&deco.length<26;t++){const x=14+R()*(RW-28),y=40+R()*(RH-70);if(P.some(p=>Math.hypot(p[0]-x,p[1]-(y-6))<40))continue;if(deco.some(q=>Math.hypot(q[1]-x,q[2]-y)<30))continue;const k=R();deco.push([k<.38?'round':k<.58?'pine':k<.72?'bush':k<.86?'flowers':k<.94?'rock':'mush',x,y])}
  deco.sort((p,q)=>p[2]-q[2]);const W={round:34,pine:28,bush:20,flowers:20,rock:20,mush:15};
  const col={story:['#FFE49A','#B8862B'],mob:['#E4D8FF','#6B4FA0'],chest:['#FFD6E2','#C0577A'],item:['#D9F0FF','#3F86B8']},ico={story:'📜',mob:'👾',chest:'🎁',item:'✨'};
  let nodes='';pts.forEach(([x,y],i)=>{const ty=nodeType(i),done=i<cur,r=ty==='story'?14:11,c=col[ty];
    nodes+=`<g class="vn${done?' done':''}${i===cur?' cur':''}"><ellipse cx="${x.toFixed(1)}" cy="${(y+r*.55).toFixed(1)}" rx="${r}" ry="${r*.45}" fill="rgba(60,40,20,.25)"/>${i===cur?`<circle class="vring" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r+5}"/>`:''}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${done?'#EFE6D4':c[0]}" stroke="${done?'#BFAE92':c[1]}" stroke-width="2.4"/><circle cx="${(x-r*.35).toFixed(1)}" cy="${(y-r*.4).toFixed(1)}" r="${(r*.28).toFixed(1)}" fill="#fff" opacity=".7"/><text x="${x.toFixed(1)}" y="${(y+r*.38).toFixed(1)}" text-anchor="middle" font-size="${ty==='story'?14:11}"${done?' opacity=".45"':''}>${done?(ty==='story'?'📖':'✓'):ico[ty]}</text></g>`});
  const svg=`<svg viewBox="0 0 ${RW} ${RH}" preserveAspectRatio="xMidYMid meet"><defs>
   <pattern id="vgr" width="48" height="48" patternUnits="userSpaceOnUse"><image href="${TLS}" x="0" y="0" width="192" height="96"/></pattern>
   <pattern id="vdi" width="48" height="48" patternUnits="userSpaceOnUse"><image href="${TLS}" x="-96" y="0" width="192" height="96"/></pattern></defs>
   <rect width="${RW}" height="${RH}" fill="url(#vgr)"/>
   <path d="${d}" fill="none" stroke="rgba(60,40,20,.18)" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)"/>
   <path d="${d}" fill="none" stroke="#B98A57" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="${d}" fill="none" stroke="url(#vdi)" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>
   ${spr('adv',RW/2+118*Math.sin(-0.3)+2,RH-14,74)}${spr('moon',RW/2+118*Math.sin(Math.PI*4.6-0.3),96,78)}
   ${deco.map(([k,x,y])=>spr(k,x,y,W[k])).join('')}${nodes}</svg>`;
  return {pts,svg}}
/* 모험 탭 위 [🗺 왕국 지도 | 🛤 모험 길] (왕국 지도는 12/14 [나]에서 옮겨 왔어요) */
function advSeg(v){return `<div class="vseg" role="tablist">${[['map','🗺 왕국 지도'],['road','🛤 모험 길']].map(([k,n])=>`<button type="button" role="tab" data-advv="${k}" aria-selected="${v===k}" class="${v===k?'on':''}">${n}</button>`).join('')}</div>`}
function advSegBind(){A.scr.querySelectorAll('[data-advv]').forEach(b=>b.onclick=()=>{snd('click');A.UI.advV=b.dataset.advv;A.render();window.scrollTo&&window.scrollTo(0,0)})}
V.renderAdv=function(){if(A.UI.advV==='map'&&typeof A.zoneMapHTML==='function'){A.scr.innerHTML=`<div class="vadv">${advSeg('map')}${A.zoneMapHTML()}<p class="tiny muted" style="margin:0 4px">별이나 구역을 누르면 해금 기준과 보상을 볼 수 있어요.</p></div>`;A.hydrate(A.scr);advSegBind();return}
  const a=adv(),t=A.TODAY(),d=dayLog(t),ch=chapter(),n=V.chLen,lap=Math.floor(a.pos/n),cur=a.pos%n;
  const pg=pagesOf(ch),can=(A.S.gauge||0)>=V.trip.cost&&d.tr<V.trip.day;
  const lv=1+Math.floor(a.pos/5),eqp=1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0);
  const RM=roadMap(cur,n);
  const[hx,hy]=RM.pts[cur];
  let h=`<div class="vadv">${typeof A.zoneMapHTML==='function'?advSeg('road'):''}<div class="vhud"><div class="vnm">🗺️ 모험 길 Lv.${lv}<small>${E(ch.t)} · ${cur}/${n}칸${lap?` · ${lap+1}바퀴`:''}</small></div><div class="vres"><span>⚡${A.S.gauge||0}%</span></div></div>
   <div class="vgear">${['w','s','c'].map(k=>`<span>${V.eq[k].ic} ${V.gname(a.eq[k]||0)}</span>`).join('')}<span>🧩 ${a.pcs}</span><span>💪 ${eqp}</span></div>
   <div class="vroad" id="vroad">${RM.svg}
    <div class="vhero adv" id="ahero" style="left:${hx/RW*100}%;top:${hy/RH*100}%">${SK.heroTag(A.S.char,2)}</div></div>
   <button class="vnext${can?'':' off'}" type="button" id="vgo"><b>⚔️ 모험 떠나기 · ⚡${V.trip.cost}% → ${V.trip.steps}칸</b><small>${can?`오늘 ${d.tr}/${V.trip.day}번 · 게이지가 100%면 보스전 MEGA ×3에 아껴 둘 수도 있어요`:d.tr>=V.trip.day?'오늘 모험은 끝! 내일 또 가요':`궁극기 게이지 ${V.trip.cost}%가 필요해요 (출석 상자·마음 체크·집중 타이머·달빛 도서관)`}</small></button>
   <div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost" type="button" id="vstory" style="flex:1">📖 이야기 ${pg.length}/${ch.pages.length}</button><button class="btn ghost" type="button" id="vtown" style="flex:1">🏘️ 마을로</button></div>
   <p class="tiny muted" style="margin-top:6px">✨ 아이템 · 👾 몬스터(톡톡 눌러 물리치기) · 🎁 상자 · 📜 이야기 돌. 받은 🍪는 펫, 🥚는 알 부화, 🧩는 🏠 내 집에서 장비 강화. 랭킹 점수엔 안 들어가요.</p></div>`;
  A.scr.innerHTML=h;A.hydrate(A.scr);advSegBind();
  A.scr.querySelector('#vgo').onclick=()=>{if(!can){snd('warn');A.toast(d.tr>=V.trip.day?'오늘 모험은 3번까지예요':'궁극기 게이지 '+V.trip.cost+'%가 필요해요');return}trip()};
  A.scr.querySelector('#vstory').onclick=()=>storySheet(ch);
  A.scr.querySelector('#vtown').onclick=()=>{A.UI.tab='town';A.render()};
  const r=document.getElementById('ahero');if(r&&r.scrollIntoView)setTimeout(()=>r.scrollIntoView({block:'center',behavior:'smooth'}),80);
  if(!A.READONLY&&(a.pg[ch.ch]||[]).indexOf(0)<0)setTimeout(()=>openingPage(ch),350)};
/* 새 장의 1쪽(여는 이야기)은 모험 길에 처음 들어오면 바로 보여 줘요. 처음 읽을 때 🥚 +5 */
function pagesOf(ch){const p=(adv().pg[ch.ch]||[]).slice();if(p.indexOf(0)<0)p.push(0);return p.sort((x,y)=>x-y)}
function openingPage(ch){const a=adv(),pg=a.pg[ch.ch]=a.pg[ch.ch]||[];if(pg.indexOf(0)>=0||document.querySelector('.modal'))return;pg.push(0);give('egg',5);A.save();snd('magic');
  vnScene(ch,0,{rew:'🥚 +5 · 다음 쪽은 모험 길 6번째 칸 📜',btn:'⚔️ 모험 시작!'}).then(()=>A.render())}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function trip(){const a=adv(),t=A.TODAY(),d=dayLog(t);if(V.busy)return;V.busy=1;
  A.S.gauge=Math.max(0,(A.S.gauge||0)-V.trip.cost);d.tr++;A.save();snd('confirm');
  const btn=document.getElementById('vgo');if(btn){btn.classList.add('off');btn.querySelector('b').textContent='🚶 모험 중…'}
  const got=[];
  /* 들판 모드: 마을 문 밖으로 나가서 직접 걸어가 물리치고 돌아와요 */
  if(V.fieldRun&&V._tk&&V._tk.gv()){const evs=[];for(let s=0;s<V.trip.steps;s++){const i=a.pos%V.chLen,ty=nodeType(i);a.pos++;evs.push({ty,i,mob:ty==='mob'?mobOf(i,a.pos-1).M:null,pow:mobOf(i,a.pos-1).pow,crit:.15+.02*(a.eq.c||0)})}A.save();
    let lost=0;try{await V.fieldRun(evs,async(ty,i,o)=>{const r=await nodeEvent(ty,i,o);A.save();if(r){got.push(r.txt||r);return r}},{onFail:k=>{lost=1;a.pos-=Math.max(0,evs.length-k);A.save()}})}catch(e){console.error(e)}
    V.busy=0;A.save();const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card" style="max-width:340px;text-align:center"><h3>🏘️ 마을로 돌아왔어요!</h3><p class="small">${got.length?got.map(E).join('<br>'):'다음엔 더 멀리 가 보자!'}</p>${lost?'<p class="tiny">💔 하트를 다 잃어서 남은 칸은 다음 모험에서 다시 만나요. 힐 펫(이슬 나비·진주 해마)과 함께면 더 쉬워요!</p>':''}<button class="btn" type="button">좋아요</button></div>`;
    A.phone.appendChild(m);m.querySelector('button').onclick=()=>{m.remove();A.render()};return}
  for(let s=0;s<V.trip.steps;s++){const i=a.pos%V.chLen,ty=nodeType(i);a.pos++;
    const[x,y]=nodeXY(a.pos%V.chLen===0?V.chLen-1:a.pos%V.chLen);const hr=document.getElementById('ahero');if(hr){hr.classList.add('walk');hr.style.left=x/10+'%';hr.style.top=y/10+'%';hr.scrollIntoView&&hr.scrollIntoView({block:'center',behavior:'smooth'})}
    await sleep(650);const r=await nodeEvent(ty,i);if(r)got.push(r);A.save()}
  V.busy=0;A.save();
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card" style="max-width:340px;text-align:center"><h3>🏘️ 마을로 돌아왔어요!</h3><p class="small">${got.length?got.map(E).join('<br>'):'다음엔 더 멀리 가 보자!'}</p><button class="btn" type="button">좋아요</button></div>`;
  A.phone.appendChild(m);m.querySelector('button').onclick=()=>{m.remove();A.render()}}
function give(kind,n){const d=dayLog(A.TODAY()),a=adv();if(kind==='ck')d.ck+=n;else if(kind==='egg')d.egg+=n;else if(kind==='pc')a.pcs+=n}
function modal(html){return new Promise(res=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center">${html}</div>`;A.phone.appendChild(m);A.hydrate(m);
  const done=v=>{m.remove();res(v)};m._done=done;const ok=m.querySelector('[data-ok]');if(ok)ok.onclick=()=>done(ok.dataset.ok||true);m._res=res;setTimeout(()=>m.dispatchEvent(new Event('ready')),0);V._m=m})}
function mobOf(i,pos){const a=adv(),lap=Math.floor(pos/V.chLen),M=V.mobs[(Math.floor(i/6)+lap)%V.mobs.length];return {M:Object.assign({},M,{hp:M.hp+lap*3}),pow:1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0)}}
async function nodeEvent(ty,i,o){const a=adv();
  if(o&&o.field&&ty!=='story'){/* 들판: 창 없이 머리 위로 보상이 떠올라요 */
    if(ty==='item'){if(Math.random()<.5){give('ck',1);return {txt:'🍪 쿠키 +1',fl:['🍪 +1']}}give('pc',1);return {txt:'🧩 장비 조각 +1',fl:['🧩 +1']}}
    if(ty==='chest'){const egg=Math.random()<.5;give('ck',3);if(egg)give('egg',3);else give('pc',1);return {txt:`🎁 상자: 🍪+3 · ${egg?'🥚+3':'🧩+1'}`,fl:['🍪 +3',egg?'🥚 +3':'🧩 +1']}}
    if(ty==='mob'){const nm=o.name||mobOf(i,a.pos).M.n;give('pc',2);give('ck',1);return {txt:`👾 ${nm} 처치: 🧩+2 · 🍪+1`,fl:['🧩 +2','🍪 +1']}}}
  if(ty==='item'){const r=Math.random();if(r<.5){give('ck',1);snd('item');await modal(`<div style="font-size:44px">🍪</div><h3>길에서 쿠키를 주웠어요</h3><p class="small">🍪 +1 (펫 먹이)</p><button class="btn" data-ok="1">계속 가기</button>`);return '🍪 쿠키 +1'}
    give('pc',1);snd('item');await modal(`<div data-spr="v_gem" data-sc="6"></div><h3>장비 조각 발견!</h3><p class="small">🧩 +1 (🏠 내 집에서 장비 강화)</p><button class="btn" data-ok="1">계속 가기</button>`);return '🧩 장비 조각 +1'}
  if(ty==='chest'){await modal(`<div data-spr="chest" data-sc="6" id="vchest" style="cursor:pointer"></div><h3>보물 상자!</h3><p class="small">상자를 눌러서 열어요</p><button class="btn" data-ok="1">열기</button>`);
    snd('magic');const egg=Math.random()<.5;give('ck',3);if(egg)give('egg',3);else give('pc',1);
    await modal(`<div style="font-size:44px">✨🎁✨</div><h3>상자 속에서…</h3><p class="small">🍪 +3 · ${egg?'🥚 알 부화 +3':'🧩 장비 조각 +1'}</p><button class="btn" data-ok="1">챙기기</button>`);return `🎁 상자: 🍪+3 · ${egg?'🥚+3':'🧩+1'}`}
  if(ty==='mob'){const lap=Math.floor(a.pos/V.chLen),M=V.mobs[(Math.floor(i/6)+lap)%V.mobs.length],hp0=M.hp+lap*3,pow=1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0);
    const win=await new Promise(res=>{const m=document.createElement('div');m.className='modal';let hp=hp0;
      m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center"><h3>👾 ${E(M.n)}이(가) 나타났다!</h3><div class="vmob" id="vmob"><span data-spr="${M.k}" data-sc="6"></span></div><div class="bar" style="height:12px;margin:6px 0"><i id="vhp" style="width:100%;background:#E2453C"></i></div><p class="small" id="vmt">톡톡 눌러서 물리쳐요! (한 번에 💪${pow})</p><button class="btn gold" type="button" id="vhit">⚔️ 공격!</button></div>`;
      A.phone.appendChild(m);A.hydrate(m);const hit=()=>{hp=Math.max(0,hp-pow);snd('attack');const mb=m.querySelector('#vmob');mb.classList.remove('hurt');void mb.offsetWidth;mb.classList.add('hurt');m.querySelector('#vhp').style.width=(hp/hp0*100)+'%';
        if(hp<=0){m.querySelector('#vhit').disabled=true;m.querySelector('#vmt').textContent='물리쳤다!';setTimeout(()=>{m.remove();res(true)},500)}};
      m.querySelector('#vhit').onclick=hit;m.querySelector('#vmob').onclick=hit});
    give('pc',1);give('ck',1);snd('magic');await modal(`<div style="font-size:40px">🏆</div><h3>${E(M.n)}을(를) 물리쳤어요!</h3><p class="small">🧩 장비 조각 +1 · 🍪 +1</p><button class="btn" data-ok="1">계속 가기</button>`);return `👾 ${M.n} 처치: 🧩+1 · 🍪+1`}
  if(ty==='story'){const ch=chapter(),k=pageOf(i),pg=a.pg[ch.ch]=a.pg[ch.ch]||[];const fresh=pg.indexOf(k)<0&&k<ch.pages.length;
    if(fresh){pg.push(k);give('egg',5)}else give('ck',2);
    await vnScene(ch,Math.min(k,ch.pages.length-1),{rew:fresh?'새 이야기! 🥚 +5':'다시 읽은 이야기 · 🍪 +2',btn:'계속 가기 ▶'});return fresh?`📜 이야기 ${k+1}쪽 · 🥚+5`:'📜 이야기 · 🍪+2'}}
/* 대화식 이야기 장면. 화면을 누르면 글자가 다 나오고, 한 번 더 누르면 다음 대사 */
function vnWho(k){const P=A.partner&&A.partner();
  return {n:{nm:'',art:''},m:{nm:SK.MASTER.name,art:`<span data-spr="${SK.MASTER.spr||'master'}" data-sc="9"></span>`},
   me:{nm:(A.S.char&&A.S.char.name)||'나',art:SK.heroTag(A.S.char,8)},pet:{nm:chName(),art:P?`<span data-spr="pet_${P.id}" data-sc="8"></span>`:'<i>🐾</i>'},
   bat:{nm:'눈보라 박쥐',art:'<span data-spr="v_bat" data-sc="9"></span>'},note:{nm:'오래된 쪽지',art:'<i>📜</i>'},tree:{nm:'꾸벅 나무',art:'<i>🌳</i>'},
   bori:{nm:'부엉 사서 보리',art:'<i>🦉</i>'},miru:{nm:'후드 쓴 아이',art:'<span data-spr="v_imp" data-sc="9"></span>'}}[k]||{nm:'',art:''}}
let VNBG={};
function vnScene(ch,k,opt){opt=opt||{};return new Promise(res=>{const L=(V.vn[ch.ch]&&V.vn[ch.ch][k])||[['n',ch.pages[k]||'']];
  const eff=ch.ch>=2&&k<2?2:0;if(!(eff in VNBG)&&V._overview)try{VNBG[eff]=V._overview(eff)}catch(e){VNBG[eff]=''}
  const m=document.createElement('div');m.className='modal vnv';let i=0,typing=null,full='',ready=0;
  m.innerHTML=`<div class="vnst"${VNBG[eff]?` style="background-image:url(${VNBG[eff]})"`:''}><b class="vnpg">${E(ch.t)} · ${k+1}쪽</b><div class="vnart"></div></div>
   <div class="vnbox"><b class="vnnm"></b><p class="vntx"></p><div class="vnfoot"><span class="vnrew"></span><i class="vnarr">▼</i></div></div>`;
  A.phone.appendChild(m);const art=m.querySelector('.vnart'),nm=m.querySelector('.vnnm'),tx=m.querySelector('.vntx'),arr=m.querySelector('.vnarr');
  const end=()=>{clearInterval(typing);m.remove();res()};
  const show=()=>{const [w,t]=L[i],W=vnWho(w);full=fill(t);
    if(W.art){art.innerHTML=W.art;art.className='vnart on'+(w==='me'?' me':'');A.hydrate(art)}else art.className='vnart';
    nm.textContent=W.nm;nm.hidden=!W.nm;tx.className='vntx'+(w==='n'?' nar':w==='note'?' note':'');
    const last=i===L.length-1;m.querySelector('.vnrew').textContent=last&&opt.rew?opt.rew:'';arr.textContent=last?(opt.btn||'닫기 ▶'):'▼';arr.classList.toggle('lastb',last);arr.style.visibility='hidden';
    clearInterval(typing);let n=0;tx.textContent='';typing=setInterval(()=>{n+=1;tx.textContent=full.slice(0,n);if(n>=full.length){clearInterval(typing);typing=null;ready=Date.now()+350;arr.style.visibility=''}},45)};
  const next=()=>{if(typing||Date.now()<ready)return;snd('click');if(i<L.length-1){i++;show()}else end()};
  m.addEventListener('click',()=>next());show()})}
V.vnScene=vnScene;
function fill(s){return String(s).replace(/\{name\}/g,(A.S.char&&A.S.char.name)||'용사').replace(/\{pet\}/g,chName())}
function storySheet(ch){const a=adv(),pg=pagesOf(ch),sh=document.createElement('div');sh.className='sheet';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>📖 ${E(ch.t)}</h2><button class="chip" id="x">닫기</button></div>
   <div class="card" style="background:#FFF6D8"><b>🗺️ 모험 길을 돌면 내가 강해져요</b><p class="small" style="margin:4px 0 0">공부 체크 → ⚡ 궁극기 게이지 → 모험 길! 몬스터·상자에서 모은 🧩 장비 조각으로 🏠 내 집에서 ${V.eq.w.ic} 검(무기) · ${V.eq.s.ic} 방패(갑옷) · ${V.eq.c.ic} 부적(아이템)을 강화할 수 있어요. 길을 갈수록 이야기도 한 쪽씩 열려요.</p></div>
   ${ch.pages.map((p,i)=>pg.indexOf(i)>=0?`<button type="button" class="card vnpick" data-vn="${i}"><b>${i+1}쪽 <span>▶ 보기</span></b><p class="small vtale">${E(fill(((V.vn[ch.ch]||[])[i]||[['n',p]])[0][1]))}</p></button>`:`<div class="card" style="opacity:.55"><b>${i+1}쪽</b><p class="small">🔒 공부 체크로 ⚡ 궁극기 게이지를 모아 모험 길 ${i*6}번째 칸 📜에 가면 열려요</p></div>`).join('')}
   <p class="tiny muted">1쪽은 장이 열리자마자 읽을 수 있고, 나머지는 모험 길을 6칸 갈 때마다 한 쪽씩 열려요. 이야기는 한 달에 한 장씩 새로 열려요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.querySelectorAll('[data-vn]').forEach(b=>b.onclick=()=>{snd('click');vnScene(ch,+b.dataset.vn)})}

/* village-town.js 가 쓰는 도우미 */
V.fill=fill;V.badge=badge;V.board=()=>boardSheet();V.hello=ms=>helloModal(ms);V.st=st;V.env=()=>A;V.snd=snd;V.esc=E;V.chName=chName;

/* ---------- 나 화면: 옛 화면 / 마을 바꾸기 ---------- */
V.meCard=function(){if(!V.can())return '';const off=!!(A.S.vil&&A.S.vil.off);
  return `<div class="card"><h3>🏘️ 햇살 마을 ${testId(A.UID)&&A.TODAY()<V.open?'<span class="pill">시범</span>':''}</h3><p class="small muted">${off?'지금은 옛 화면이에요.':'첫 화면이 햇살 마을 지도예요.'} 언제든 바꿀 수 있어요.</p><button class="btn ghost" type="button" id="vtoggle">${off?'🏘️ 햇살 마을로 보기':'📋 옛 화면으로 보기'}</button>${off?'':'<button class="btn ghost" type="button" id="vreplay" style="margin-top:6px">📖 처음 이야기·마을 안내 다시 보기</button>'}</div>`};
V.bindMe=function(root){const rp=root.querySelector('#vreplay');if(rp)rp.onclick=()=>{st().hello=0;A.UI.tab='town';A.render()};const b=root.querySelector('#vtoggle');if(b)b.onclick=()=>{const v=st();v.off=!v.off;A.save();A.UI.tab=v.off?'today':'town';A.render()}};

/* ---------- 모양 ---------- */
const css=`.vtown,.vadv{display:flex;flex-direction:column;gap:8px}
.vevn{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;border:2px solid #22183A;border-radius:12px;background:#2B2147;color:#F6E3B4;padding:9px 12px;margin:4px 0 8px;font:inherit;font-size:13px;cursor:pointer}.vevn b{color:#FFC64A;font-size:13px}
.vseg{display:flex;gap:4px;background:#3A2418;border-radius:14px;padding:4px}.vseg button{flex:1;border:0;border-radius:10px;padding:9px 4px;font:inherit;font-weight:800;font-size:15px;background:none;color:#E9D3B0;cursor:pointer}.vseg button.on{background:#FFC64A;color:#3A2418}
.vhome .in{padding-top:0}.vhroom{position:relative;height:auto;aspect-ratio:4/3;flex:none;min-height:200px;margin:0 -14px 10px;border-bottom:4px solid #3A2418;overflow:hidden}
.vhroom{background:#F6E3C4 url(img/village/room.jpg) center bottom/cover no-repeat;image-rendering:pixelated}.vhme{position:absolute;left:50%;bottom:10px;transform:translateX(-50%)}.vhpetme{position:absolute;left:33%;bottom:8px}
.gic{width:48px;height:48px;flex:none;background:url(img/village/gear.png) 0 0/192px 144px no-repeat}.gic.none{opacity:.35;filter:grayscale(1)}
.vhwall{position:absolute;inset:0 0 38%;background:repeating-linear-gradient(90deg,#F6E3C4 0 22px,#F1D9B4 22px 24px);border-bottom:6px solid #B98A57}
.vhwall span{position:absolute;font-size:30px;top:30%}.vhwall .w1{left:12%}.vhwall .w2{left:44%;font-size:38px;top:20%}.vhwall .w3{right:12%;animation:vbob 1.6s ease-in-out infinite}
.vhfloor{position:absolute;left:0;right:0;bottom:0;height:38%;background:repeating-linear-gradient(90deg,#C68E5A 0 46px,#B47D4B 46px 48px);}
.vhbox{position:absolute;right:28%;bottom:16px;font-size:30px}.vhbed{position:absolute;right:6%;bottom:10px;font-size:44px}
.vhx{position:absolute;right:10px;top:10px}.vhtitle{position:absolute;left:12px;top:12px;background:rgba(43,29,22,.85);color:#fff;border-radius:10px;padding:5px 10px;font-size:14px}
.vhstat{display:flex;gap:6px;justify-content:space-between;margin-bottom:8px}.vhstat span{flex:1;text-align:center;background:#FFF7E0;border:2px solid #E7D2A4;border-radius:12px;padding:6px 2px;font-size:12.5px}.vhstat b{font-size:16px;display:block}
.vhtabs{display:flex;gap:4px;margin-bottom:8px}.vhtabs button{flex:1;border:2px solid #3A2418;border-radius:12px;padding:8px 2px;font:inherit;font-size:13px;font-weight:800;background:#fff;cursor:pointer}.vhtabs button.on{background:linear-gradient(#FFE27A,#F7A531);box-shadow:0 3px 0 #3A2418}
.vheq{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #E7D2A4;border-radius:14px;padding:10px;margin-bottom:8px}.vheq .ic{font-size:30px}.vheq .tx{flex:1;display:flex;flex-direction:column;gap:3px}.vheq small{font-size:11.5px;color:#7A5A44}
.vheq .bar{display:block;height:8px;border-radius:4px;background:#EFE4D2;overflow:hidden}.vheq .bar i{display:block;height:100%;background:linear-gradient(90deg,#FFD84A,#F7A531)}
.vhup{min-width:66px;border:2px solid #3A2418;border-radius:12px;padding:6px 8px;font:inherit;font-weight:900;background:linear-gradient(#9FE6A0,#4CAF50);color:#123;box-shadow:0 3px 0 #3A2418;cursor:pointer;line-height:1.15}.vhup.off{filter:grayscale(.8);opacity:.6}
.vheq.flash{animation:vhflash .45s}@keyframes vhflash{50%{background:#FFF2B0;transform:scale(1.03)}}
.vhpets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}.vhpet{border:2px solid #E7D2A4;border-radius:14px;background:#fff;padding:8px 4px;font:inherit;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer}.vhpet.on{border-color:#F7A531;background:#FFF5D6;box-shadow:0 0 0 2px #FFD84A inset}.vhpet b{font-size:12.5px}.vhpet small{font-size:11px;color:#7A5A44}
.vhgo{display:flex;flex-direction:column;gap:6px;margin-bottom:6px}
.vintro .vibook{max-width:360px;padding:0;overflow:hidden;text-align:center;animation:vpop .25s}.vintro .vibook>.row{padding:0 14px 14px}
.viart{height:190px;background:linear-gradient(#BFE3F7,#9BD27A);border-bottom:3px solid #3A2418;overflow:hidden;position:relative}.viart img{width:100%;height:100%;object-fit:cover}
.vispr{display:flex;align-items:flex-end;justify-content:center;padding-bottom:18px;background:radial-gradient(circle at 50% 70%,#FFF2B8 0,#FFD97A 30%,#7C6BC9 75%)}.vispr i{font-style:normal;font-size:34px;position:absolute;right:22%;top:30%;animation:vbob 1.4s ease-in-out infinite}
.vitx{padding:12px 16px 4px}.vitx h3{margin:0 0 6px}.vitx p{font-size:14.5px;line-height:1.6;margin:0}
.vidots{display:flex;justify-content:center;gap:6px;margin:10px 0}.vidots i{width:8px;height:8px;border-radius:50%;background:#E3D6C2}.vidots i.on{background:#F7A531;width:20px;border-radius:4px}
.vhud{display:flex;justify-content:space-between;align-items:center;background:#2B1D16;color:#fff;border-radius:14px;padding:8px 12px;font-family:inherit}
.vnm{font-weight:800;font-size:16px}.vnm small{display:block;font-weight:500;font-size:11px;opacity:.85}
.vres{display:flex;gap:8px;font-size:13px;font-weight:700}
.vmap{position:relative;width:100%;aspect-ratio:${MW}/${MH};border-radius:16px;overflow:hidden;border:3px solid #2B1D16;box-shadow:0 4px 0 #2B1D16;background:#7CC86A}
.vmap img{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;user-select:none;-webkit-user-drag:none}
.vb{position:absolute;background:transparent;border:0;padding:0;cursor:pointer;border-radius:10px}
.vb:active,.vb:focus-visible{background:rgba(255,255,255,.25);outline:2px solid #FFE066}
.vlb{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);white-space:nowrap;background:rgba(43,29,22,.86);color:#fff;font-size:10.5px;font-weight:700;padding:2px 6px;border-radius:8px;pointer-events:none}
.vlb i{font-style:normal;margin-left:4px;background:#E2453C;border-radius:8px;padding:0 5px;font-size:10px}.vlb i.ok{background:#2E7D32}
.vhero{position:absolute;transform:translate(-50%,-90%);transition:left .55s ease,top .55s ease;pointer-events:none;display:flex;align-items:flex-end;gap:1px;z-index:2}
.vhero canvas{image-rendering:pixelated}.vhero>span:first-child{animation:vbob 1.2s ease-in-out infinite}
.vhero.walk>span:first-child{animation:vstep .28s steps(2) infinite}.vpet{transform:translateY(2px)}
@keyframes vbob{50%{transform:translateY(-2px)}}@keyframes vstep{50%{transform:translateY(-3px) rotate(-3deg)}}
.vnext{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;border-radius:16px;padding:12px;background:linear-gradient(180deg,#FFD84A,#F7A531);color:#2B1D16;box-shadow:0 4px 0 #B0741A;font-family:inherit;cursor:pointer}
.vnext b{font-size:17px}.vnext small{font-size:11px;opacity:.85}.vnext.lite{background:#FFF7E0;box-shadow:0 3px 0 #E0C98A}.vnext.done{background:#DFF5D8;box-shadow:0 3px 0 #9CCB8E}
.vnext.off{filter:grayscale(.7);opacity:.75}
.vlibq{margin:8px 0 2px;padding:8px 10px;border-radius:12px;background:linear-gradient(135deg,#eef0ff,#fff);border:1.5px solid #c9cdf5;display:flex;flex-direction:column;gap:2px;font-size:13px}
.vnews .in{max-height:86vh;overflow:auto}.vnh{margin:10px 0 4px;font-size:14px}.vnws{border:2px solid #E8DCC8;background:#fff;border-radius:12px;padding:6px 10px;margin:0 0 6px}.vnws summary{list-style:none;display:flex;gap:6px;align-items:center;flex-wrap:wrap;cursor:pointer}.vnws summary::-webkit-details-marker{display:none}
.vnws .d{font-size:11px;color:#8A7A66;font-weight:700}.vnws summary b{flex:1;min-width:60%;font-size:13.5px}.vnws summary small{font-size:11px;color:#B0412E}.vnws .vnb{font-size:13px;line-height:1.55;margin-top:4px}.vnws .vnb ul{padding-left:18px;margin:4px 0}.vnws .vnb p{margin:4px 0}
.vnew{font-style:normal;font-size:10px;font-weight:900;color:#fff;background:#E2453C;border-radius:6px;padding:1px 5px}
.vsteps{display:flex;flex-direction:column;gap:6px}.vstep{display:flex;gap:10px;align-items:center;text-align:left;border:2px solid #E8DCC8;background:#fff;border-radius:12px;padding:8px 10px;font-family:inherit;cursor:pointer}
.vstep .ic{font-size:22px}.vstep small{display:block;color:#7A6A5A;font-size:11px}.vstep.ok{opacity:.6}
.vgear{display:flex;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700}.vgear span{background:#FFF7E0;border-radius:10px;padding:3px 8px}
.vroad{position:relative;width:100%;max-width:440px;margin:0 auto;aspect-ratio:${RW}/${RH};border-radius:18px;overflow:hidden;border:3px solid #3A2418;box-shadow:0 4px 0 #3A2418;background:#9BD27A}
.vroad>svg{position:absolute;inset:0;width:100%;height:100%}
.vn .vring{fill:none;stroke:#FFD84A;stroke-width:3.5;animation:vpulse 1.2s ease-in-out infinite}@keyframes vpulse{50%{stroke-width:1.5;opacity:.5}}
.vhero.adv{transform:translate(-50%,-80%)}
.vmob{display:inline-block;cursor:pointer;margin:6px auto}.vmob.hurt{animation:vhurt .25s}
@keyframes vhurt{30%{transform:translateX(-6px);filter:brightness(2)}60%{transform:translateX(6px)}}
.vtale{line-height:1.6;text-align:left}
.modal.vnv{padding:0;flex-direction:column;align-items:stretch;justify-content:flex-end;background:rgba(10,8,20,.55);cursor:pointer;user-select:none}
.vnst{position:relative;flex:1 1 auto;min-height:0;background:#9BD27A center 45%/170% auto no-repeat;image-rendering:pixelated;border-bottom:4px solid #22183A;overflow:hidden}
.vnst:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 45% 38% at 50% 88%,rgba(255,240,200,.55),rgba(255,240,200,0) 70%),linear-gradient(rgba(20,10,40,.15),rgba(20,10,40,.45))}
.vnpg{position:absolute;left:10px;top:10px;z-index:2;background:rgba(34,24,58,.85);color:#FFE49A;font-size:12px;padding:4px 10px;border-radius:10px}
.vnskip{position:absolute;right:10px;top:10px;z-index:2;border:0;background:rgba(34,24,58,.85);color:#fff;font:inherit;font-size:12px;padding:5px 10px;border-radius:10px;cursor:pointer}
.vnart{position:absolute;left:50%;bottom:-6px;z-index:3;transform:translateX(-50%) translateY(30px);opacity:0;transition:.25s;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25))}
.vnart.on{opacity:1;transform:translateX(-50%) translateY(0)}.vnart i{font-style:normal;font-size:150px;line-height:1;display:block}
.vnbox{position:relative;flex:none;background:linear-gradient(#2E2350,#1E1636);color:#FFF6E0;padding:26px 18px 14px;min-height:150px;border-top:3px solid #8C7BD6}
.vnnm{position:absolute;left:14px;top:-17px;background:#6B4FD0;color:#fff;border:3px solid #22183A;border-radius:10px;padding:3px 14px;font-size:15px;box-shadow:0 3px 0 #22183A}
.vntx{margin:0;font-size:17px;line-height:1.65;min-height:3.3em;word-break:keep-all}.vntx.nar{color:#E6DCC8;font-style:italic}.vntx.note{color:#FFE49A;font-family:serif}
.vnfoot{display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px;color:#FFE49A}
.vnarr{font-style:normal;animation:vnb 1s infinite}.vnarr.lastb{animation:none;background:#FF7A2F;color:#fff;border:2px solid #22183A;border-radius:10px;padding:6px 14px;font-size:15px;font-weight:800;box-shadow:0 3px 0 #22183A}
@keyframes vnb{50%{transform:translateY(3px)}}
.vnpick{display:block;width:100%;text-align:left;font:inherit;cursor:pointer}.vnpick b{display:flex;justify-content:space-between}.vnpick b span{color:#6B4FD0;font-size:13px}
.vnpick .vtale{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.vback{border:0;background:#2B1D16;color:#fff;border-radius:12px;padding:6px 12px;font-weight:700;font-family:inherit;margin-bottom:6px;cursor:pointer}
@media (prefers-reduced-motion: reduce){.vhero,.vhero>span{transition:none;animation:none}}`;
const tag=document.createElement('style');tag.textContent=css;document.head.appendChild(tag);
})();
