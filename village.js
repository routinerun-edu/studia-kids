/* ===== 햇살 마을 (1월 대규모 업데이트, 2026-12-13 시범 → 12/14 모두 열림) =====
 * 첫 화면을 '내 왕국 마을' 픽셀 지도로 바꿔요. 건물 = 기능, 아래 탭은 마을 · 모험 · 나 3개.
 *  - 햇살 임무 게시판(가운데): 오늘 할 일·달빛도서관 임무. 처음 며칠·쉬다 온 학생은 [다음 ▶] 한 버튼 코스(B식)
 *  - 📜 기사단 소식판(광장 오른쪽): 새 업데이트·공지(support/news.html NEWS), 오늘 소식(히든 알), 달빛도서관 가기
 *  - 모험 길(왼쪽 위): 세로 꼬불길(C식). 궁극기 게이지 30%로 3칸 → 상자·몬스터·아이템·이야기
 *  - 건물: 레이드 성문 · 달빛 문(도서관) · 투기장(보스전) · 펫 둥지 · 우체국(편지) · 내 집(나) · 달리기 광장(랭킹)
 * 공개: 12/14부터 모든 학생 첫 화면 = 햇살 마을 (옛 화면 고르기 없앰).
 * 모험 보상(🍪·🥚·장비)은 펫·알·모험에만 쓰여요. 랭킹 점수에는 안 들어가요.
 * index.html 의 전역(S, UI, render, save, TODAY …)을 그때그때 불러 써요. */
(function(){
'use strict';
let A=null;/* index.html 이 SK.VIL.bind({...})로 S·UI·render… 를 넘겨 줘요 */
const V=SK.VIL={
  open:'2026-12-14',               /* 모두에게 열린 날 (12/14, 원래 12/27 예정 → 앞당김). 공개 범위(선생님 화면)는 그대로 따라요 */
  trip:{cost:30,steps:3,day:3},    /* 모험 1번 = 궁극기 게이지 30% → 3칸, 하루 3번까지 */
  chLen:30,                        /* 한 장(챕터) = 30칸. 1쪽은 장이 열리면 바로 읽고, 2~6쪽은 6칸마다 이야기 돌(6·12·18·24·30칸) */
  pcsPer:4,                        /* (옛 규칙) */
  eqMax:10,                        /* 내 집 장비 강화: Lv 0~10, 다음 Lv 비용 🔩 2+Lv */
  eq:{w:{n:'검',ic:'⚔️'},s:{n:'방패',ic:'🛡️'},c:{n:'부적',ic:'📿'}},
  grade:['없음','나무','강철','별빛'],
  gname:lv=>!lv?'없음':(lv>=10?'전설':lv>=7?'별빛':lv>=4?'강철':'나무')+' Lv'+lv,
  upCost:lv=>2+lv,
  /* 몬스터 세기 (12/14): 체력 = 기본×마을 + 바퀴×3 + 장비 Lv 합계×mobGear → 장비를 올려도 한 방에 안 끝나요(보통 3~5번, 화난 몬스터 5~7번).
     ⭐ 화난 몬스터: 장비 Lv 합계 at 이상이면 몬스터 p 확률, 체력 ×hp · 반격 counter% · 🔩 +pc 더 */
  mobGear:4,
  elite:{at:3,p:.25,hp:1.5,counter:40,pc:1},
  course:{newDays:3,awayDays:3}    /* 공부한 날이 3일 미만이거나, 3일 넘게 쉬다 오면 [다음 ▶] 코스 */
};
/* 한 달에 한 장씩 이야기 (월 1장) */
V.story=[
 {ch:1,from:'2026-12-01',zone:1,t:'1장 · 꺼진 등불',pages:[]},/* 쪽 요약은 V.vn[1]에서 뽑아요 */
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
 [['n','해 질 무렵, 햇살 마을 광장의 큰 등불이 툭 꺼졌어요.'],
  ['n','그리고 하늘에서 누가 떨어졌어요. 빗자루째로요.'],
  ['m','아야야… 착지는 아직도 어렵네.'],
  ['me','괜찮으세요? 모자가 거꾸로예요!'],
  ['m','어머, 고마워. 난 별빛 마스터. 별을 모으는 마녀야.'],
  ['m','저 등불, 그늘 군단이 껐어. "이따 하자" 한마디면 불이 꺼지거든.'],
  ['me','말 한마디로요?'],
  ['m','너도 들어 봤을걸? 숙제하려고 앉으면 갑자기 책상 정리가 하고 싶어지잖아.'],
  ['me','…어제 그랬어요.'],
  ['m','그게 그 녀석들이야! 그런데 {name}, 네 손 좀 봐.'],
  ['n','손끝에서 작은 빛이 반짝였어요. 방금 공부를 마친 손이었어요.'],
  ['m','찾았다. 새 등불지기!']],
 [['n','얼음 슬라임들이 달아난 길에, 한 마리가 그대로 누워 있었어요.'],
  ['slime','저기… 좀 누웠다 갈래? 바닥 진짜 시원해.'],
  ['pet','오, 좋은데?'],
  ['me','안 돼! 누우면 못 일어나!'],
  ['pet','딱 5분만…'],
  ['n','{pet}의 눈이 스르르 감겼어요. 슬라임이 씩 웃었어요.'],
  ['slime','"딱 5분만." 우리 대왕님이 제일 좋아하는 말이지.'],
  ['me','대왕님? 그게 누군데?'],
  ['slime','…앗. 나 아무 말도 안 했다!'],
  ['n','슬라임이 데굴데굴 달아난 자리에 노란 조각 하나가 반짝였어요.'],
  ['pet','(벌떡) 나 안 잤어!']],
 [['m','햇살 조각이네! 등불이 꺼질 때 흩어진 거야.'],
  ['me','이걸 넣으면 다시 켜져요?'],
  ['m','아마도! 사실 나도 처음 해 봐.'],
  ['me','네?!'],
  ['n','{name}이(가) 조각을 넣자 등불이 콜록, 기침을 했어요.'],
  ['n','그리고, 파앗! 광장이 노랗게 물들었어요.'],
  ['n','창문이 하나씩 열리더니 빵집에서 외쳤어요. "불 켜졌다! 오늘 빵 공짜!"'],
  ['pet','빵! 나 등불지기 평생 할래!'],
  ['m','잘했어, {name}. …어, 잠깐. 저 그림자, 박쥐 아니야?']],
 [['bat','이따 해… 이따 해…'],
  ['me','싫어. 지금 할 거야.'],
  ['bat','그럼 내일 해… 내일은 시간이 더 많아…'],
  ['me','내일도 똑같이 24시간이거든?'],
  ['bat','…그러네?'],
  ['n','박쥐들이 저희끼리 수군거렸어요.'],
  ['bat','얘한테는 안 통해! 대장님께 이르자!'],
  ['pet','방금 박쥐를 말로 이긴 거야?'],
  ['me','나도 좀 놀랐어.'],
  ['n','급히 날아가던 박쥐가 쪽지 하나를 떨어뜨렸어요.']],
 [['note','박쥐 대장에게. 마지막 햇살 조각을 지켜라. 등불지기가 오면 재워 버려. 급한 건 아니니 이따 해도 됨.'],
  ['me','이거 악당 편지 맞아?'],
  ['pet','마지막 줄이 제일 악당 같아.'],
  ['n','쪽지 끝에 커다란 왕관이 그려져 있었어요. 마스터의 얼굴에서 웃음이 사라졌어요.'],
  ['m','…이따 대왕.'],
  ['me','아는 사이예요?'],
  ['m','아주 오래전에. 그 얘기는 나중에 해 줄게.'],
  ['pet','마스터, 방금 "나중에"라고 했어요.'],
  ['m','앗.'],
  ['n','그때 언덕 위에서 눈보라가 몰아쳤어요. 박쥐 대장이 날개를 활짝 폈어요!']],
 [['n','쿵! 박쥐 대장이 눈밭에 철퍼덕 떨어졌어요.'],
  ['batk','졌다… 완벽한 계획이었는데. 내일부터 하려던 것만 빼면.'],
  ['n','{name}은(는) 마지막 조각을 등불에 넣었어요. 온 마을의 불이 한꺼번에 켜졌어요.'],
  ['m','이제 진짜 등불지기네. 축하해, {name}!'],
  ['me','그런데 마스터, 모자에 별 하나는 왜 꺼져 있어요?'],
  ['n','마스터가 모자챙을 살짝 내렸어요.'],
  ['m','이건… 친구 별이야. 언젠가 꼭 다시 켤 거야.'],
  ['pet','저기, 분위기 깨서 미안한데. 저 숲 좀 봐.'],
  ['tree','드르렁… 쿨…'],
  ['me','나무가… 코를 골아!'],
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
/* 3~12장 (2027년 2월~11월): 속삭이는 숲 3~6, 천둥 봉우리 7~9, 별빛 성채 10~12 */
V.storyMore=[
 {ch:3,from:'2027-02-01',zone:2,t:'3장 · 가시덩굴의 문'},{ch:4,from:'2027-03-01',zone:2,t:'4장 · 글자를 먹는 버섯'},
 {ch:5,from:'2027-04-01',zone:2,t:'5장 · 미루의 그늘 씨앗'},{ch:6,from:'2027-05-01',zone:2,t:'6장 · 미루가 켠 첫 등불'},
 {ch:7,from:'2027-06-01',zone:3,t:'7장 · 구름 위 거인'},{ch:8,from:'2027-07-01',zone:3,t:'8장 · 녹아내리는 오후'},
 {ch:9,from:'2027-08-01',zone:3,t:'9장 · 늦잠 괴물의 베개'},{ch:10,from:'2027-09-01',zone:4,t:'10장 · 성채 문지기'},
 {ch:11,from:'2027-10-01',zone:4,t:'11장 · 대왕의 자장가'},{ch:12,from:'2027-11-01',zone:4,t:'12장 · 마지막 등불'}];
Object.assign(V.vn,{
3:[
 [['n','2월의 아침, {name}은(는) 보리와 함께 숲 입구에 섰어요. 숲으로 들어가는 길은 커다란 가시덩굴로 꽁꽁 막혀 있었어요.'],
  ['bori','부엉. 이게 바로 가시덩굴의 문이란다. 미루가 말한 그 문이지.'],
  ['pet','킁킁… 덩굴 안쪽에서 숨소리가 나!'],
  ['guard','누구냐… 숲은… 닫혔다…'],
  ['me','덩굴이 말을 했어!'],
  ['guard','돌아가라… 어차피… 아무도 끝까지 오지 않는다…']],
 [['n','덩굴 사이로 커다란 눈 두 개가 천천히 떠졌어요. 하지만 눈동자는 잿빛 안개에 덮여 있었어요.'],
  ['bori','저분은 원래 숲을 지키던 나무 정령이란다. 그늘에 오래 잠겨서 마음까지 닫혀 버렸어.'],
  ['me','그럼 우리가 깨워 드리면 되잖아요!'],
  ['guard','깨운다고…? 하루 반짝하고 사라지는 빛은… 많이 봤다…'],
  ['me','저는 하루만 하고 사라지지 않을 거예요. 매일 올 거예요.'],
  ['guard','…그 말, 지켜 보겠다.']],
 [['n','그날부터 {name}은(는) 매일 공부를 하고 숲 입구에 왔어요. 비가 오는 날도, 피곤한 날도요.'],
  ['n','한 번 올 때마다 덩굴 가시가 하나씩 둥글게 말렸어요.'],
  ['pet','봐 봐! 가시가 꽃봉오리로 변하고 있어!'],
  ['guard','이상하군… 오늘도 왔구나. 어제도 왔는데…'],
  ['me','그럼요! 약속했잖아요.'],
  ['guard','……(덩굴이 조금 느슨해진다)']],
 [['n','그런데 2월 마지막 주, 하늘이 갑자기 꽁꽁 얼어붙었어요.'],
  ['n','얼음 용이 날개를 펴자 숲 입구에 차가운 눈보라가 몰아쳤어요.'],
  ['m','그늘 군단의 2월 장군, 꽁꽁 얼음 용이로구나! 수호자가 다시 잠들게 하려는 거야.'],
  ['me','안 돼! 이제 겨우 마음을 열어 주셨는데!'],
  ['m','이번 달 25일부터 마지막 날까지, 망루 성에 서자. 공부로 모은 네 빛이라면 얼음도 녹일 수 있어.']],
 [['n','{name}은(는) 그동안 모은 궁극기를 두 손에 꼭 쥐었어요.'],
  ['me','수호자님, 일어나세요! 매일 켠 제 빛을 보세요!'],
  ['n','궁극기가 터지자 금빛이 덩굴을 타고 번졌어요. 잿빛 안개가 스르르 걷히고, 수호자의 눈이 초록빛으로 반짝였어요.'],
  ['guard','아… 따뜻하다. 내가 얼마나 오래 잠들어 있었던 걸까.'],
  ['guard','너는 하루 반짝이 아니었구나. 매일 오는 빛이었어.'],
  ['pet','우리 이겼어! 아니, 깨웠어!']],
 [['n','가시덩굴이 꽃으로 활짝 피어나며 양쪽으로 갈라졌어요. 그 사이로 속삭이는 숲이 보였어요.'],
  ['guard','지나가거라, 등불지기야. 이 숲은 다시 너에게 열렸다.'],
  ['guard','하지만 조심해라. 숲속 도서관의 책들이 요즘 이상하단다.'],
  ['bori','부엉…? 내 책들이? 어서 가 봐야겠구나!'],
  ['me','속삭이는 숲, 드디어 들어간다!'],
  ['n','― 3장 「가시덩굴의 문」 끝 ―']]],
4:[
 [['n','3월, 새 학년이 시작됐어요. 숲에는 연둣빛 새싹이 돋고, 나무들이 사락사락 속삭였어요.'],
  ['tree','새 학년이래… 새 공책이래… 사락사락…'],
  ['me','숲이 진짜로 속삭이네! 나 새 학년 된 거 어떻게 알았지?'],
  ['pet','숲은 다 알아. 바람이 소식을 전해 주거든.'],
  ['n','그때 숲속 도서관 쪽에서 보리의 다급한 목소리가 들렸어요.'],
  ['bori','부엉! 부엉! 큰일이다, 등불지기야!']],
 [['n','도서관에 들어가 보니 책장마다 꽂힌 책들이 텅 비어 있었어요. 글자가 하나도 없었어요.'],
  ['bori','어젯밤까지만 해도 글자가 빼곡했는데… 아침에 펴 보니 이렇게 하얘졌단다.'],
  ['me','글자가 어디로 간 거예요?'],
  ['n','책장 아래에서 냠냠, 쩝쩝 하는 소리가 들렸어요.'],
  ['mush','냠냠… 글자 맛있다… 읽지 않은 글자가 제일 맛있어…'],
  ['pet','버섯이 글자를 먹고 있어!']],
 [['n','글자먹보 버섯들이 책장 사이를 통통 뛰어다녔어요. 버섯 머리에는 까만 글자들이 점처럼 박혀 있었어요.'],
  ['mush','아무도 안 읽는 책은 우리 거야! 펴 보지도 않는 글자는 금방 잊혀지거든!'],
  ['me','그건 아니야! 아직 안 읽었을 뿐이지, 읽을 거야!'],
  ['mush','언제? 이따가? 내일? 헤헤, 그럼 그때까지 우리가 먹을래!'],
  ['bori','부엉… 버섯들은 "나중에 읽어야지" 하는 마음을 먹고 자란단다.']],
 [['bori','등불지기야, 좋은 방법이 있어. 오늘 딱 한 쪽만 소리 내서 읽어 보렴.'],
  ['me','한 쪽만요? 그걸로 될까요?'],
  ['bori','부엉. 한 번에 한 권은 무겁지만, 매일 한 쪽은 가볍단다. 가벼운 게 오래 가지.'],
  ['n','{name}이(가) 하얀 책을 펴고 한 쪽을 또박또박 읽자, 빈 종이에 글자가 하나둘 돌아왔어요.'],
  ['mush','으앗! 읽힌 글자는 맛이 없어! 퉤퉤!'],
  ['pet','버섯이 도망간다!']],
 [['n','{name}은(는) 그날부터 매일 한 쪽씩 읽었어요. 하루는 동화책, 하루는 교과서, 하루는 도감.'],
  ['n','책이 한 권씩 다시 채워질 때마다 도서관 창문에 작은 등불이 하나씩 켜졌어요.'],
  ['bori','부엉, 보아라. 네가 읽은 쪽이 모여서 도서관이 다시 빛나는구나.'],
  ['me','한 쪽씩인데도 이렇게 많이 모였네요!'],
  ['bori','그게 "꾸준"의 힘이란다. 내가 이 이야기를 잘 기록해 두마.']],
 [['n','마지막 버섯이 달아나면서 작은 쪽지를 떨어뜨렸어요.'],
  ['note','숲 깊은 곳 그늘 씨앗 밭에서 미루 대장이 기다린다. 버섯들아, 모여라!'],
  ['me','미루 대장…? 미루가 버섯들을 보낸 거야?'],
  ['pet','킁킁… 이 쪽지에서 씨앗 주머니랑 같은 냄새가 나.'],
  ['bori','숲 깊은 곳이라… 다음 달엔 그곳에 가 봐야겠구나.'],
  ['n','― 4장 「글자를 먹는 버섯」 끝 ―']]],
5:[
 [['n','4월, 숲 깊은 곳에는 꽃이 피었지만 이상하게 바람이 차가웠어요.'],
  ['n','꽃밭 한가운데, 잿빛 씨앗이 줄지어 심긴 밭이 있었어요.'],
  ['pet','여기가 그늘 씨앗 밭이야. 냄새가 엄청 진해.'],
  ['miru','어? 또 너야? 내 밭엔 왜 왔어?'],
  ['n','후드를 쓴 아이, 미루가 씨앗 바구니를 들고 서 있었어요.'],
  ['me','미루! 드디어 만났다. 나 너랑 이야기하고 싶었어.']],
 [['miru','이야기? 무슨 이야기. 나 바빠. 씨앗 심어야 돼.'],
  ['me','왜 그늘 씨앗을 심어? 그거 심으면 나무들이 다 잠들잖아.'],
  ['miru','잠들면 어때서? 아무것도 안 하면 편하잖아.'],
  ['me','편하긴 한데… 계속 자기만 하면 재미있는 것도 못 하잖아.'],
  ['miru','……재미있는 거? 그런 건 잘하는 애들이나 하는 거야.']],
 [['n','미루가 바구니를 내려놓고 고개를 푹 숙였어요.'],
  ['miru','나도 예전엔 해 봤어. 문제 풀어 보고, 그림도 그려 보고.'],
  ['miru','근데 자꾸 틀렸어. 다들 나보다 잘했어.'],
  ['miru','어차피 못 할 거, 안 하면 안 틀리잖아. 그러니까 나중에 할래. 계속 나중에.'],
  ['me','…….'],
  ['pet','(조용히 미루 옆에 앉는다)']],
 [['me','미루, 나도 틀려. 어제도 수학 두 개 틀렸어.'],
  ['miru','진짜? 등불지기도 틀려?'],
  ['me','응. 그래도 다음 날 또 해. 틀린 거 하나 고치면 등불이 더 밝아지거든.'],
  ['miru','……그런 거 거짓말이야.'],
  ['n','그때, 꽃밭 위로 날카로운 바람이 휘익 불어왔어요.'],
  ['witch','미루야~ 누구랑 떠드는 거니? 우리 편은 그런 말 들으면 안 된단다~']],
 [['n','꽃잎을 흩날리며 꽃샘바람 마녀가 나타났어요. 마녀가 숨을 불 때마다 피었던 꽃들이 오그라들었어요.'],
  ['m','그늘 군단의 4월 장군, 꽃샘바람 마녀다! {name}, 조심하렴!'],
  ['witch','후후, 시작하려는 마음엔 찬바람이 제일이지. 피려다 말게 만드는 거야~'],
  ['miru','마녀님… 나 그냥… 이야기만 한 건데…'],
  ['witch','이야기? 그러다 마음이 바뀌면 곤란하지~ 넌 계속 "나중에" 해야 해.'],
  ['me','미루한테 그러지 마!']],
 [['n','마녀가 크게 웃으며 찬바람을 일으켰어요. 미루는 씨앗 바구니를 끌어안고 덜덜 떨었어요.'],
  ['witch','이번 달 25일, 망루 성으로 가 주지. 거기서 너희 빛을 다 꺼 주마~'],
  ['m','반 친구들과 함께 막아 내자. 그리고 {name}, 저 아이 눈빛을 봤니?'],
  ['me','네. 미루는 사실… 그늘 편이 하고 싶은 게 아니었어요.'],
  ['n','마녀가 사라진 자리에, 미루가 떨어뜨린 작은 연필 한 자루가 남아 있었어요.'],
  ['n','― 5장 「미루의 그늘 씨앗」 끝 ―']]],
6:[
 [['n','5월, 숲 끝 언덕에 바람이 거세게 불었어요. 언덕 위에서 누군가 웅크리고 울고 있었어요.'],
  ['pet','저기! 미루야!'],
  ['n','미루의 후드는 찢어져 있었고, 씨앗 바구니는 텅 비어 있었어요.'],
  ['miru','마녀님이… 내가 쓸모없대. 마음이 흔들리는 애는 필요 없대.'],
  ['miru','이제 나 갈 데도 없어.']],
 [['me','미루, 갈 데 없긴. 우리 마을로 오면 되잖아.'],
  ['miru','…나는 그늘 씨앗 뿌린 애야. 다들 나 싫어할 거야.'],
  ['m','허허, 미루야. 우리 기사단은 "어제"보다 "오늘"을 본단다.'],
  ['m','어제 무엇을 했는지보다, 오늘 무엇을 하려는지가 더 중요하지.'],
  ['miru','……오늘?']],
 [['n','{name}은(는) 주머니에서 미루가 떨어뜨렸던 연필을 꺼냈어요.'],
  ['me','이거, 네 연필이지? 우리 같이 문제 하나만 풀어 보자. 딱 하나만.'],
  ['miru','하나… 하나만이면… 해 볼게. 근데 틀리면?'],
  ['me','틀리면 같이 고치면 되지!'],
  ['n','둘은 나무 그루터기에 나란히 앉아 문제 하나를 들여다보았어요.']],
 [['miru','음… 여기서 이렇게 하면… 아니다, 틀렸다.'],
  ['me','괜찮아. 여기만 고쳐 봐. 거의 다 왔어!'],
  ['miru','이렇게…? 어, 맞았다? 맞았어!'],
  ['n','그 순간, 미루의 손바닥 위에 작고 따뜻한 빛이 톡 피어났어요.'],
  ['miru','이게… 뭐야? 내 손에서 빛이 나…'],
  ['pet','미루의 첫 등불이야!']],
 [['n','미루의 빛은 작았지만, 언덕 위 잿빛 풀들을 하나둘 초록으로 바꾸어 놓았어요.'],
  ['miru','나도… 켤 수 있구나. 나도 등불을 켤 수 있어.'],
  ['m','그래, 미루. 시작이 무서운 건 누구나 똑같단다. 시작한 너는 정말 용감한 거야.'],
  ['miru','{name}, 고마워. 내일도… 같이 해 줄래?'],
  ['me','당연하지! 내일도, 모레도!']],
 [['n','그날 저녁, 햇살 마을 광장에 새 등불 하나가 걸렸어요. 등불 아래에는 "미루"라고 적혀 있었어요.'],
  ['bori','부엉. 오늘 기록은 특별하구나. "그늘 편 아이가 친구가 된 날."'],
  ['miru','있잖아… 나 그늘 군단에서 들은 게 있어. 산 너머 천둥 봉우리에 거인이 있대.'],
  ['miru','거인이 너무 지쳐서, 아무도 산을 못 넘게 막고 있대.'],
  ['m','천둥 봉우리라… 다음 여행지가 정해졌구나. 이번엔 셋이 함께 가자.'],
  ['n','― 6장 「미루가 켠 첫 등불」 끝 ―']]],
7:[
 [['n','6월, {name}과(와) {pet}, 그리고 미루는 천둥 봉우리 아래에 도착했어요.'],
  ['n','구름 다리가 산꼭대기까지 이어져 있었고, 하늘에서는 우르릉 천둥이 울렸어요.'],
  ['miru','우와… 진짜 높다. 저기까지 걸어가야 해?'],
  ['me','한 칸씩 가면 돼. 모험 길처럼!'],
  ['pet','킁킁, 구름 냄새가 나. 축축하고 시원해.']],
 [['n','구름 다리 첫 칸에 발을 올리자, 땅이 쿵 하고 흔들렸어요.'],
  ['giant','그만… 돌아가라…'],
  ['n','구름 사이로 산만큼 커다란 거인이 몸을 일으켰어요. 거인의 어깨에는 잿빛 구름이 무겁게 얹혀 있었어요.'],
  ['giant','이 산은… 끝이 없다… 올라가도 올라가도… 꼭대기는 멀다…'],
  ['me','거인님, 저희는 꼭대기에 가야 해요!']],
 [['giant','나도 그랬지. 매일 올랐다. 혼자서. 아무도 없이.'],
  ['giant','그러다 지쳤다. 너무 지쳐서… 이제 아무도 오르지 못하게 막는 거다. 아무도 나처럼 지치지 않게.'],
  ['miru','(속닥) 거인도… 나처럼 그늘 편이 된 거네.'],
  ['m','구름봉우리 거인은 원래 이 산을 지키던 수호자란다. 너무 오래 혼자였던 게지.'],
  ['me','혼자라서 지친 거라면… 같이 가면 되잖아요!']],
 [['n','{name}은(는) 매일 공부를 하고 구름 다리를 한 칸씩 올랐어요. 미루도 옆에서 한 칸씩 따라 올랐어요.'],
  ['miru','헉헉… 오늘 세 칸 왔다!'],
  ['me','나는 네 칸! 내일은 다섯 칸 가 보자!'],
  ['giant','…저 작은 것들, 또 왔군. 어제도 왔는데.'],
  ['pet','거인님! 같이 가요! 혼자 말고!'],
  ['giant','같이…?']],
 [['n','마침내 {name}은(는) 거인의 어깨 높이까지 올라왔어요.'],
  ['me','거인님, 이거 보세요. 제가 매일 켠 등불이에요.'],
  ['n','궁극기가 반짝이자, 거인의 어깨에 얹힌 잿빛 구름이 스르르 흩어졌어요.'],
  ['giant','아… 가볍다. 어깨가 이렇게 가벼운 건 오랜만이다.'],
  ['giant','혼자 오를 땐 산이 끝없었는데… 같이 오르니 금방이구나.'],
  ['miru','거인님이 웃었다!']],
 [['giant','고맙다, 작은 등불지기들. 이제 길을 열어 주마. 내 어깨에 올라타라.'],
  ['n','거인이 손을 내밀어 셋을 어깨에 태워 주었어요. 구름 위로 천둥 봉우리 꼭대기가 보였어요.'],
  ['giant','하지만 조심해라. 여름이 오면 이 산엔 "힘들어" 바람이 분다.'],
  ['giant','그 바람을 맞으면 다들 주저앉아 버리지.'],
  ['me','힘들어 바람… 각오할게요!'],
  ['n','― 7장 「구름 위 거인」 끝 ―']]],
8:[
 [['n','7월, 천둥 봉우리에는 뜨거운 햇볕이 쨍쨍 내리쬐었어요. 바위도 길도 후끈후끈했어요.'],
  ['me','덥다… 너무 덥다…'],
  ['pet','헥헥… 혀가 저절로 나와…'],
  ['n','그때 산 아래에서 끈적하고 뜨뜻한 바람이 불어왔어요.'],
  ['n','바람 속에서 누군가 속삭였어요. "힘들어… 그만할래… 오늘은 쉬자…"']],
 [['me','(…맞아. 너무 힘들어. 오늘은 그냥 쉬고 싶다.)'],
  ['me','(어제도 했잖아. 그제도 했고. 하루쯤 안 해도…)'],
  ['n','{name}의 발걸음이 점점 느려졌어요. 손끝의 빛도 조금씩 흐려졌어요.'],
  ['m','{name}… 괜찮니? 얼굴이 많이 지쳐 보이는구나.'],
  ['me','마스터… 저 이제 더는 못 하겠어요.']],
 [['n','그때, 쿵쿵쿵. 거대한 아이스크림 거인이 산비탈을 녹이며 내려왔어요.'],
  ['m','그늘 군단의 7월 장군, 아이스크림 거인이다!'],
  ['n','거인이 지나간 자리마다 길이 끈적끈적 녹아내렸어요.'],
  ['n','아이스크림 거인은 "힘들어" 바람을 등에 업고 더 크게 부풀었어요.'],
  ['me','저렇게 큰 걸… 지금 같은 저로는 못 이겨요…']],
 [['miru','{name}! 잠깐만, 내 말 들어 봐.'],
  ['miru','쉬었다 가도 돼. 진짜야. 오늘 조금만 하고 쉬어도 돼.'],
  ['miru','중요한 건 다시 오는 거야. 너가 나한테 그랬잖아. 틀려도 다음 날 또 하면 된다고.'],
  ['me','미루…'],
  ['miru','그러니까 오늘은 하나만 하자. 딱 하나. 나도 옆에서 같이 할게.']],
 [['n','{name}은(는) 그늘 아래 앉아 숨을 고르고, 딱 한 문제를 풀었어요.'],
  ['n','작은 빛이 피어났어요. 미루의 빛도 그 옆에서 반짝였어요.'],
  ['pet','봐! 둘이 같이 켜니까 더 밝아!'],
  ['n','두 빛이 모이자 "힘들어" 바람이 시원한 산들바람으로 바뀌었어요.'],
  ['me','신기해… 하나만 했는데 마음이 가벼워졌어.'],
  ['m','그게 "오늘 한 칸만 더"의 힘이란다.']],
 [['n','이달 끝자락, 기사들이 차례로 망루 성에 올라 아이스크림 거인을 막아 냈어요.'],
  ['miru','{name}, 아까 고마웠어. 이번엔 내가 너를 붙잡아 줬지?'],
  ['me','응. 미루 덕분에 다시 일어났어. 이제 우리 진짜 친구다!'],
  ['n','산꼭대기 쪽에서 드르렁, 드르렁… 땅이 울릴 만큼 큰 코 고는 소리가 들려왔어요.'],
  ['pet','저 위에 뭔가 엄청 큰 게 자고 있어!'],
  ['n','― 8장 「녹아내리는 오후」 끝 ―']]],
9:[
 [['n','8월, 여름 방학이 시작됐어요. 늦잠 자기 딱 좋은 계절이에요.'],
  ['n','봉우리 꼭대기에 오르자 커다란 이불 언덕이 들썩들썩 움직이고 있었어요.'],
  ['jambo','드르렁… 쿨… 방학이니까… 열두 시까지 잘 거야…'],
  ['miru','저게 늦잠 괴물 잠보야. 그늘 군단 8월 장군이고, 제일 잠이 많아.'],
  ['me','이불이 산만 하네…']],
 [['n','잠보가 하품을 하자 산 전체에 졸음 안개가 퍼졌어요.'],
  ['me','하아암… 나도 졸려… 방학인데 좀 자도 되잖아…'],
  ['pet','{name}! 방학에도 아침엔 일어나야지! 잠보 안개야!'],
  ['m','방학엔 쉬는 게 맞단다. 하지만 하루를 통째로 잠에 내주면, 그늘이 그 틈을 파고들지.'],
  ['me','맞다… 아침에 딱 하나만 하고, 그다음에 놀자!']],
 [['n','{name}이(가) 아침 일찍 공부 하나를 마치자, 손끝의 빛이 졸음 안개를 쫙 갈랐어요.'],
  ['jambo','으으… 눈부셔… 누가 아침부터 불을 켜…'],
  ['n','잠보가 몸을 뒤척이다가, 베개를 떨어뜨렸어요. 베개는 집채만큼 컸어요.'],
  ['n','베개가 굴러 떨어지면서 커다란 깃털 하나가 {name}의 발 앞에 사뿐 내려앉았어요.'],
  ['pet','킁킁… 이 깃털, 아주 오래된 냄새가 나. 따뜻하고… 좀 슬픈 냄새.']],
 [['n','깃털에는 금실로 무언가가 수놓여 있었어요.'],
  ['note','포근'],
  ['me','포근…? 이게 무슨 뜻이지? 누구 이름인가?'],
  ['miru','이상하다. 그늘 군단에서는 이런 이름 한 번도 못 들어 봤어.'],
  ['n','별빛 마스터가 깃털을 받아 들더니, 한참 동안 말이 없었어요.'],
  ['m','……포근. 이 이름을 다시 보게 될 줄이야.']],
 [['me','마스터, 포근이 누구예요? 마스터 아는 사람이에요?'],
  ['m','허허… 아주 오래된 이야기란다. 아직은 말해 줄 때가 아닌 것 같구나.'],
  ['m','다만 하나만 알려 주마. 이 깃털의 주인은… 원래 나쁜 쪽이 아니었단다.'],
  ['miru','그늘 군단에… 원래 나쁘지 않은 누군가가 있다는 거야?'],
  ['me','미루처럼?'],
  ['m','그래, 미루처럼.']],
 [['n','잠보는 깃털을 잃어버린 줄도 모르고 다시 드르렁 잠이 들었어요.'],
  ['n','{name}은(는) 깃털을 소중히 가방에 넣었어요. 봉우리 너머로 반짝이는 성 하나가 보였어요.'],
  ['bori','부엉. 저기가 별빛 성채란다. 옛날 꾸준 기사단의 성이었지.'],
  ['m','지금은 그늘에 잠겨서 아무도 들어가지 못해. 하지만 그 안에… 답이 있을 거야.'],
  ['me','별빛 성채… 포근의 비밀을 꼭 알아낼 거예요!'],
  ['n','― 9장 「늦잠 괴물의 베개」 끝 ―']]],
10:[
 [['n','9월, 새 학기가 시작되고 하늘이 높아졌어요. {name}은(는) 마침내 별빛 성채 앞에 섰어요.'],
  ['n','성채는 산처럼 컸지만, 성벽은 온통 잿빛 안개에 덮여 있었어요.'],
  ['m','여기가 꾸준 기사단의 옛 성이란다. 내가 어릴 적 견습 기사로 훈련하던 곳이지.'],
  ['me','마스터도 견습이었어요?'],
  ['m','허허, 그럼. 나도 처음엔 매일 하는 게 제일 어려웠단다.']],
 [['n','성채 문 앞에 갑옷을 입은 문지기가 꼼짝 않고 서 있었어요.'],
  ['keeper','멈춰라. 이 문은 혼자서는 열 수 없다.'],
  ['me','어떻게 하면 열 수 있어요?'],
  ['keeper','아홉 왕국의 아이들이 모두 모여야 한다. 아홉 개의 다른 빛이 하나로 모일 때, 문은 열린다.'],
  ['miru','아홉 왕국…? 그럼 우리 반 친구들 다?']],
 [['m','그래. 너희 반 친구들은 저마다 다른 왕국에서 왔지. 다른 힘, 다른 빛을 가지고.'],
  ['m','바로 보상의 힘, 루틴을 쌓는 힘, 함께 하는 힘… 모두 다르지만 모두 등불이란다.'],
  ['me','그럼 다 같이 오면 되겠네요! 제가 친구들을 부를게요!'],
  ['pet','멍! 아니, 왈! 아니… 아무튼 다 부르자!'],
  ['n','{name}은(는) 깃털 우체국으로 달려가 반 친구들에게 쪽지를 보냈어요. "별빛 성채 앞에서 만나!"']],
 [['n','하나, 둘, 셋… 반 친구들이 저마다의 등불을 들고 성채 앞에 모였어요.'],
  ['n','어떤 친구의 등불은 빨갛고, 어떤 친구는 파랗고, 어떤 친구는 초록빛이었어요.'],
  ['miru','우와… 다 다르게 생겼어. 그런데 다 예쁘다.'],
  ['keeper','오오… 이렇게 많은 빛이 모인 건 몇 백 년 만이구나.'],
  ['me','다 같이, 하나 둘 셋!']],
 [['n','모두가 등불을 높이 들자, 아홉 빛깔이 하나로 섞여 커다란 무지개 기둥이 솟았어요.'],
  ['n','성벽의 잿빛 안개가 쫙 갈라지고, 성채 문에 새겨진 별 무늬가 하나씩 빛났어요.'],
  ['keeper','문이 열린다… 꾸준 기사단이 돌아왔다!'],
  ['m','(눈시울이 붉어지며) …이 문이 다시 열리는 걸 보게 되다니.'],
  ['me','마스터, 우리 해냈어요!']],
 [['n','성채 안으로 들어서자, 긴 복도 양쪽 벽에 커다란 그림들이 걸려 있었어요.'],
  ['n','그림 속에는 젊은 기사와, 커다랗고 푹신한 무언가가 나란히 웃고 있었어요.'],
  ['miru','저 그림 속 기사… 어디서 많이 본 얼굴인데?'],
  ['m','……벽화로구나. 이제 다 이야기해 줄 때가 됐나 보다.'],
  ['me','마스터…?'],
  ['n','― 10장 「성채 문지기」 끝 ―']]],
11:[
 [['n','10월, 성채 안은 낙엽처럼 바스락거리는 고요함으로 가득했어요.'],
  ['n','{name}과(와) 친구들은 벽화 앞에 나란히 섰어요.'],
  ['m','첫 번째 그림에 있는 젊은 기사가 바로 나란다.'],
  ['miru','역시! 수염이 없어서 못 알아볼 뻔했어요.'],
  ['m','허허. 그리고 내 옆에 있는 커다란 친구가… 포근이야.']],
 [['n','두 번째 벽화에는 포근이 지친 사람들을 커다란 품에 안아 재워 주는 모습이 그려져 있었어요.'],
  ['m','포근은 왕국의 "쉼"을 지키는 수호자였단다. 열심히 한 사람들이 푹 쉬도록, 밤마다 자장가를 불러 주었지.'],
  ['me','그럼 좋은 수호자였잖아요!'],
  ['m','그래. 세상에서 제일 다정한 친구였어.'],
  ['pet','킁킁… 깃털 냄새랑 똑같아. 따뜻하고 좀 슬픈 냄새.']],
 [['n','세 번째 벽화는 점점 어두워지는 그림이었어요. 포근의 눈이 점점 감기고, 몸이 잿빛으로 물들었어요.'],
  ['m','포근은 다른 사람들을 쉬게 하느라, 자기는 한 번도 일어나지 않았단다.'],
  ['m','쉬고, 쉬고, 또 쉬다 보니… 어느 날 일어나는 법을 잊어버렸어.'],
  ['miru','일어나는 법을… 잊어버렸다고?'],
  ['m','그리고 잠든 포근의 꿈이 그늘이 되어 번지기 시작했지. 사람들은 그를 "이따 대왕"이라 부르게 됐단다.']],
 [['n','다들 한동안 아무 말도 하지 못했어요.'],
  ['me','그럼… 이따 대왕은 나쁜 왕이 아니라… 잠에서 못 깨어난 친구였던 거예요?'],
  ['m','그래. 나는 오랫동안 포근을 깨우려 했지만, 혼자서는 할 수 없었단다.'],
  ['m','그래서 기다렸지. 매일 등불을 켜는 아이들을.'],
  ['miru','그게… 우리였구나.']],
 [['n','그때 성채 깊은 곳에서 낮고 느린 노랫소리가 흘러나왔어요.'],
  ['king','자장… 자장… 다들 쉬어라… 내일 해도 괜찮아… 영원히 내일…'],
  ['n','노래가 들리자 낙엽 졸음 마왕이 나타나, 성채 복도에 졸음 낙엽을 흩뿌렸어요.'],
  ['m','그늘 군단의 10월 장군, 낙엽 졸음 마왕이다! 대왕의 자장가에 힘을 얻었구나!'],
  ['me','이번 달 25일, 망루 성에서 꼭 막을게요!']],
 [['n','졸음 낙엽이 흩어진 뒤, 복도 끝에 왕좌로 올라가는 계단이 나타났어요.'],
  ['m','{name}, 다음 달엔 저 계단 끝에서 포근을 만나게 될 거야.'],
  ['m','부탁이 있단다. 포근을 무찌르지 말고… 깨워 주렴.'],
  ['me','네, 마스터. 꼭 깨울게요. 친구니까요.'],
  ['miru','나도 도울게. 나도 깨어나 봤으니까, 어떤 기분인지 알아.'],
  ['n','― 11장 「대왕의 자장가」 끝 ―']]],
12:[
 [['n','11월, 드디어 마지막 계단 앞이에요. 한 해 동안 함께한 친구들이 {name}의 뒤에 섰어요.'],
  ['bori','부엉. 이 이야기를 처음부터 다 기록해 두었단다. 이제 마지막 쪽만 남았구나.'],
  ['pet','무서워? 난 하나도 안 무서워. 너랑 같이니까.'],
  ['miru','나도. 그늘 군단에 있을 땐 대왕이 제일 무서웠는데, 지금은 좀 불쌍해.'],
  ['me','가자. 포근을 깨우러.']],
 [['n','계단 끝, 커다란 왕좌 위에 산처럼 큰 이따 대왕이 잠들어 있었어요.'],
  ['n','대왕이 숨을 쉴 때마다 잿빛 안개가 이불처럼 출렁였어요.'],
  ['king','누구냐… 왜 깨우는 거냐… 쉬어라… 다 내일 해도 된다…'],
  ['me','포근! 저는 {name}이에요. 꾸준 기사단의 등불지기예요.'],
  ['king','포근…? 그 이름… 오래전에… 어디서 들었던가…']],
 [['king','돌아가거라… 너희도 지쳤을 것이다… 나처럼 영원히 쉬어라…'],
  ['m','포근, 나야. 별빛이야. 기억나니? 우리 둘이 이 성에서 함께 별을 세던 밤.'],
  ['king','별빛…? …모르겠다… 너무 오래 잤다… 아무것도… 보이지 않는다…'],
  ['miru','{name}, 공격하면 안 돼. 보여 줘야 해. 네가 켠 빛을.'],
  ['me','응. 알아.']],
 [['n','{name}은(는) 두 눈을 감고, 한 해 동안 켠 등불을 하나하나 떠올렸어요.'],
  ['n','추운 겨울 아침의 등불, 꽃샘바람 속의 등불, 더운 여름날 딱 하나 켠 등불까지.'],
  ['n','{name}이(가) 켠 등불 · {lamps}개'],
  ['n','그 모든 빛이 한꺼번에 떠올라, 왕좌를 금빛으로 감쌌어요.'],
  ['me','포근, 보세요. 매일은 아니어도, 저는 계속 돌아왔어요. 이게 일어나는 법이에요.']],
 [['n','잿빛 안개가 천천히 걷혔어요. 대왕의 커다란 눈꺼풀이 파르르 떨리더니, 천천히 열렸어요.'],
  ['pogeun','……아. 따뜻하다. 이렇게 밝은 아침은… 정말 오랜만이구나.'],
  ['m','포근! 돌아왔구나!'],
  ['pogeun','별빛… 정말 너구나. 수염이 생겼네. 나 너무 오래 잤지?'],
  ['pogeun','그리고 작은 등불지기야… 나를 깨워 줘서 고맙다. 일어나는 법, 다시 배웠어.'],
  ['miru','대왕님이… 아니, 포근이 웃었다!']],
 [['pogeun','이제 나는 다시 쉼의 수호자로 돌아가겠다. 대신 낮이 아니라, 밤의 쉼만 지킬게.'],
  ['pogeun','열심히 하루를 보낸 아이들이 밤에 푹 잘 수 있도록. 내일 또 일어날 수 있도록.'],
  ['m','{name}, 너는 이제 견습이 아니야. 꾸준 기사단의 진짜 기사란다.'],
  ['me','제가… 기사요? 매일 조금씩 했을 뿐인데요.'],
  ['m','그게 바로 기사가 되는 방법이란다. 매일 조금씩.'],
  ['n','― 12장 「마지막 등불」 끝 · 이야기는 12월 에필로그로 이어져요 ―']]]
});
V.story[0].pages=V.vn[1].map(p=>(p.find(l=>l[0]==='n')||p[0])[1]);
V.storyMore.forEach(c=>{c.pages=V.vn[c.ch].map(p=>(p.find(l=>l[0]==='n')||p[0])[1]);V.story.push(c)});

/* 구역(마을)을 넘어갈 때 이야기 장면: 관문 수호자를 깨우고(지는 일 없는 연출), 별빛 마스터가 달라지는 점을 알려 줘요 */
V.vnZone={
 2:{t:'🌲 속삭이는 숲으로',L:[
  ['n','햇살 마을 북쪽 끝, 가시덩굴로 막힌 숲 입구에 금빛 문양이 떠올랐어요.'],
  ['m','{name}! 드디어 왔구나. 네가 모은 등불이 숲의 문을 두드리고 있어.'],
  ['guard','누구냐… 숲은 닫혔다… 하루 반짝하고 사라지는 빛은 들어올 수 없다…'],
  ['me','저는 매일 왔어요. 하루 반짝이 아니에요!'],
  ['n','{name}이(가) 그동안 켠 등불이 한꺼번에 반짝이자, 가시덩굴이 스르르 꽃으로 피어났어요.'],
  ['guard','…따뜻하구나. 매일 오는 빛이었어. 지나가거라, 등불지기야.'],
  ['m','잘 들으렴. 숲의 그늘 군단은 햇살 마을보다 훨씬 세단다. 몬스터 체력이 1.6배야.'],
  ['m','대신 보물도 더 많아. 쿠키와 장비 조각을 모을 때마다 하나씩 더 받을 수 있지.'],
  ['pet','세진 만큼 보상도 많다! 🏠 내 집에서 장비를 강화하고 가자!'],
  ['m','그리고 [오늘]에 숲의 새 공부 퀘스트가 생겼단다. 속삭이는 숲, 함께 가 보자꾸나.']]},
 3:{t:'⛰ 천둥 봉우리로',L:[
  ['n','숲을 지나 산 아래에 서자, 하늘에서 우르릉 천둥이 울렸어요.'],
  ['giant','그만… 돌아가라… 이 산은 끝이 없다…'],
  ['me','거인님, 혼자 말고 같이 올라가요! 저 이만큼 왔어요.'],
  ['n','{name}의 등불이 거인의 어깨에 얹힌 잿빛 구름을 하나씩 걷어 냈어요.'],
  ['giant','…어깨가 가볍다. 같이 오르니 산이 짧구나. 길을 열어 주마.'],
  ['m','천둥 봉우리 몬스터는 숲보다 더 세단다. 햇살 마을의 2.6배 체력이야.'],
  ['m','그 대신 쿠키와 장비 조각을 받을 때마다 두 개씩 더 받아.'],
  ['miru','힘들면 쉬었다 가도 돼. 다시 오기만 하면! 나도 같이 갈게.'],
  ['m','[오늘]에 봉우리의 새 공부 퀘스트가 더해졌단다. 한 칸씩, 함께 오르자.']]},
 4:{t:'🏰 별빛 성채로',L:[
  ['n','봉우리 너머, 그늘에 잠긴 별빛 성채의 문 앞에 섰어요.'],
  ['keeper','멈춰라. 아홉 왕국의 빛이 모여야 이 문이 열린다.'],
  ['me','저 혼자가 아니에요. 반 친구들도 매일 등불을 켜 왔어요!'],
  ['n','{name}의 등불 곁으로 친구들의 빛이 하나둘 모여, 성채 문의 별 무늬가 차례로 빛났어요.'],
  ['keeper','오오… 꾸준 기사단이 돌아왔다. 들어가라, 기사여.'],
  ['m','여기는 이따 대왕이 잠든 곳이란다. 몬스터 체력이 햇살 마을의 4배야.'],
  ['m','대신 쿠키와 장비 조각을 받을 때마다 세 개씩 더! 장비를 꼭 강화해 두렴.'],
  ['pet','여기까지 온 우리라면 할 수 있어!'],
  ['m','[오늘]에 성채의 새 공부 퀘스트가 생겼단다. 마지막 여행이야, {name}.']]}};
/* 이야기 속 건물 이름 (화면 이름은 그대로, 들어가기 버튼에 작은 글씨로) */
V.storyName={board:'햇살 임무 게시판',news:'기사단 소식판',adv:'등불 꼬불길',raid:'망루 성문',boss:'기사단 훈련장',pet:'습관 알 둥지',post:'깃털 우체국',home:'등불지기의 집',rank:'새벽 달리기 광장'};
/* 그늘 번짐 · 오늘의 빛: 별빛 마스터 한마디 */
V.shadeTalk={stage:['','어라, 숲 끝 나무가 하품을 하네.','그늘이 조금 들어왔어. 등불 하나면 깨울 수 있단다.','{pet}이(가) 네 빛을 기다리고 있어.','언제 와도 괜찮아. 문은 늘 열려 있어.'],
  light:['','좋아, 한 번 더 켜면 숲 끝까지 깨어날 거야.','숲이 다 깨어났어!','오늘 {name}이(가) 마을을 지켰어.'],back:'돌아온 게 제일 용감한 거야.',rest:'지금은 포근이 지키는 쉼 시간이야. 푹 자렴.'};
/* 모험 길 몬스터 (그림은 아래 SPR) */
V.mobs=[{k:'v_slime',n:'얼음 슬라임',hp:8},{k:'v_bat',n:'눈보라 박쥐',hp:10},{k:'v_mush',n:'졸린 버섯',hp:9},{k:'v_imp',n:'그림자 졸개',hp:12}];

/* ---------- 픽셀 그림 (SK.SPR에 더해요) ---------- */
Object.assign(SK.SPR,{
 v_slime:{pal:{o:'#2B5A78',b:'#8ED8F5',B:'#C9F0FF',w:'#FFFFFF',k:'#163044'},rows:["....oooooo....","..ooBBBBBBoo..",".oBBwBBBBBBbo.",".oBwwBBBBBBbo.","oBBBBkBBkBBbbo","oBBBBkBBkBBbbo","oBBBBBBBBBbbbo","obBBBBkkBbbbbo",".obbbbbbbbbbo.","..oooooooooo.."]},
 v_bat:{pal:{o:'#2B1D3A',p:'#6B4FA0',P:'#9C82D6',y:'#FFE066',w:'#FFFFFF'},rows:["o............o","oo...o..o...oo","opo..oooo..opo","oppo.oPPo.oppo","opppoPyPyoppppo","oppppPPPPpppppo",".oppooPPoopppo.","..oo..oo..oo..."]},
 v_imp:{pal:{o:'#140A22',n:'#3A2A5C',N:'#5B3B8C',r:'#FF5A5A',w:'#FFFFFF'},rows:["..o......o..","..oo....oo..","..onnnnnnno..",".onNNNNNNno.",".onNrNNrNno.",".onNNNNNNno.",".onNwwwwNno.","..onNNNNno..",".onnnnnnnno.","on.nn..nn.no","...oo..oo..."]},
 v_gem:{pal:{o:'#7A4A12',y:'#FFE066',Y:'#F7A531',w:'#FFFFFF'},rows:["..oooo..",".oyyyyo.","oywyyyYo","oyyyyYYo",".oyYYYo.","..oYYo..","...oo..."]}
});

SK.SPR.v_mush=SK.SPR.mush;/* 몬스터 버섯. mush는 길가 장식 버섯 */

/* ---------- 공개 여부 ---------- */
function testId(id){id=String(id||'');return id==='kidstest'||/^test/.test(id)}
V.bind=function(a){A=a};
V.can=function(){try{if(!A||A.UI.mode!=='student'||!A.S||!A.S.char||A.READONLY)return false;if(!A.V1())return false;
  return true}catch(e){return false}};
V.on=function(){return V.can()};/* 12/14부터 옛 화면 고르기 없음: 모두 햇살 마을 (예전에 끈 학생 S.vil.off도 무시) */
function st(){const v=A.S.vil=A.S.vil||{};v.pet=v.pet||{};v.seen=v.seen||{};return v}
function adv(){const a=A.S.adv=A.S.adv||{};a.pos=a.pos||0;a.pcs=a.pcs||0;a.eq=a.eq||{w:0,s:0,c:0};a.log=a.log||{};a.pg=a.pg||{};return a}
function dayLog(d){const a=adv();return a.log[d]=a.log[d]||{ck:0,egg:0,tr:0}}
V.cookies=function(s){s=s||A.S;const a=s.adv,r=s.arena;let n=+(r&&r.ck)||0;if(r&&r.awd)Object.values(r.awd).forEach(x=>{n+=+x.ck||0});/* 펫 배틀 경기장 🍪 + 주간 1·2·3등 상 */if(!a||!a.log)return n;return n+Object.values(a.log).reduce((n,x)=>n+(+x.ck||0),0)};
V.eggPts=function(s,from){const a=(s||A.S).adv;if(!a||!a.log)return 0;return Object.keys(a.log).filter(d=>d>=from).reduce((n,d)=>n+(+a.log[d].egg||0),0)};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function snd(k){try{window.SKSound&&SKSound.play(k)}catch(e){}}
function chName(){const P=typeof A.partner==='function'?A.partner():null;return P?A.petName(P):'펫'}

const MW=192,MH=272;/* (옛 지도 크기, css에만 씀) 새 마을은 village-town.js */

/* ---------- 건물 알림 ---------- */
function badge(k){if((SK.NG&&SK.NG.on()))return SK.NG.badge(k,badge0);return badge0(k)}
function badge0(k){try{const t=A.TODAY(),L=A.S.logs[t];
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
  if((SK.NG&&SK.NG.on()))return SK.NG.course({why:days.length<V.course.newDays?'new':'back',away});
  const on=!!(v.seen[t]&&v.seen[t].c)||days.length<V.course.newDays||away>V.course.awayDays;
  const emoOK=!!(A.S.emo&&A.S.emo[t]&&!A.S.emo[t].demo),d=dayLog(t),unread=typeof A.mlUnread==='function'?A.mlUnread().length:0;
  /* 오늘 할 일은 늘 3단계 (UX 12/18): ① 공부 체크 → ② 모험 길 한 번 → ③ 마음 체크 마무리.
     게이지가 모자라면 모험은 '대기'로 두고 다음 단계(마무리)로 넘어가요. 달빛도서관 임무는 했을 때만 보너스 줄로 보여요 */
  const gOK=(A.S.gauge||0)>=V.trip.cost;
  const steps=[
   {k:'check',ic:'📋',n:'공부 체크하기',sub:'오늘 한 공부를 톡톡 체크해요',ok:A.hasStudy(L),go:()=>{A.UI.tab='today'}},
   {k:'adv',ic:'🗺️',n:'모험 길 한 번 가기',sub:gOK||d.tr?'궁극기 ⚡'+V.trip.cost+'%로 3칸':'공부 체크로 ⚡ '+V.trip.cost+'%를 모으면 열려요 (지금 '+(A.S.gauge||0)+'%)',ok:d.tr>0,wait:!gOK&&!d.tr,go:()=>{A.UI.tab='adv'}},
   {k:'emo',ic:'🎁',n:'마음 체크로 마무리',sub:'마무리 상자 ⚡+'+((SK.EMO_BOX||{}).gauge||10)+'% · 🍪',ok:emoOK,go:()=>{A.UI.tab='emo'}}];
  {const q=libQuest();if(q.done)steps.push({k:'lib',ic:'🌙',n:'달빛도서관 임무 '+q.qd+'/'+q.qn,sub:'오늘 도서관 임무 끝! (보너스)',ok:true,skip:true,go:goLib})}
  if(unread)steps.push({k:'post',ic:'📮',n:'편지 읽기',sub:'우체국에 편지 '+unread+'통 (보너스)',ok:false,skip:true,go:()=>{A.mlOpen(true)}});
  const why=days.length<V.course.newDays?'new':'back';
  return {on,why,away,steps,next:steps.find(x=>!x.ok&&!x.skip&&!x.wait)||steps.find(x=>!x.ok&&!x.skip)}}
V.todo=course;
/* 🌙 달빛도서관 임무: 도서관이 오늘 공부 계획으로 만든 퀘스트(서버 libSrv.ql). 랭킹 점수와는 상관없어요 */
function libQuest(){const L=A.S.libSrv||{},on=L.day===A.TODAY()&&+L.qn>0,qn=+L.qn||0,qd=Math.min(qn,+L.qd||0);return {on,qn,qd,done:on&&qd>=qn,ql:on&&Array.isArray(L.ql)?L.ql:[]}}
function goLib(){location.href='library/?from=village&v='+encodeURIComponent(window.RR_VERSION||'')}
V.libQuest=libQuest;

/* ---------- 마을 화면은 village-town.js (아카데미아식 걷는 마을) ---------- */
function boardSheet(){const c=course(),sh=document.createElement('div');sh.className='sheet';
  const q=libQuest();
  sh.innerHTML=`<div class="in" role="dialog" aria-label="햇살 임무 게시판"><div class="row between"><h2>🪧 햇살 게시판</h2><button class="chip" id="x">닫기</button></div>
   <div class="vbtabs"><button type="button" class="on">🪧 오늘 임무</button><button type="button" id="vtnews">📜 소식${(()=>{const n=newsUnseen().length;return n?` <i class="vnew">${n>9?'9+':n}</i>`:''})()}</button></div>
   <button class="btn" id="vcheck">📋 오늘의 퀘스트 (공부 체크) 열기</button>
   <div class="vsteps">${c.steps.map((s,i)=>`<button class="vstep${s.ok?' ok':''}" type="button" data-i="${i}"><span class="ic">${s.ok?'✅':s.ic}</span><span><b>${E(s.n)}</b><small>${E(s.sub)}</small></span></button>`).join('')}</div>
   ${q.on?`<div class="vlibq"><b>🌙 달빛도서관 임무 ${q.qd}/${q.qn}</b>${q.ql.map(x=>`<span>${x.done?'✅':'🌙'} ${E(x.t)}</span>`).join('')}</div>`:''}
   <p class="tiny muted">공부 체크·점수·랭킹 규칙은 그대로예요. 달빛도서관 임무와 모험 길 보상(🍪·🥚·장비)은 랭킹 점수에 안 들어가요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
  sh.querySelector('#vcheck').onclick=()=>{sh.remove();A.UI.tab='today';A.render()};
  sh.querySelector('#vtnews').onclick=()=>{sh.remove();newsSheet()};
  sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const s=c.steps[+b.dataset.i];sh.remove();s.go();if(s.k!=='post')A.render()})}
/* ---------- 📜 기사단 소식판: 새 업데이트·공지(지원센터 공지 게시판과 같은 글) + 오늘 소식 + 달빛도서관 ---------- */
let NEWS=null,NEWS_ING=0;
function loadNews(){if(NEWS||NEWS_ING)return;NEWS_ING=1;
  fetch('support/news.html?v='+encodeURIComponent(window.RR_VERSION||'')).then(r=>r.text()).then(t=>{const m=t.match(/var NEWS=(\[[\s\S]*?\n\]);/);NEWS=m?Function('return '+m[1])():[]}).catch(()=>{NEWS_ING=0})}
V.loadNews=loadNews;
function newsKey(n){return (n.date||n.start||'')+'|'+n.title}
function newsList(){if(!NEWS)return [];const t=A.TODAY();return NEWS.filter(n=>(n.date||n.start||'')<=t).slice().sort((a,b)=>(b.date||b.start||'')<(a.date||a.start||'')?-1:1)}
function newsUnseen(){const seen=st().news||[],from=SK.addDays?SK.addDays(A.TODAY(),-14):'';return newsList().filter(n=>(n.date||n.start||'')>=from&&!seen.includes(newsKey(n)))}
function newsSheet(){loadNews();const NG_=!!(SK.NG&&SK.NG.on()),t=A.TODAY(),un=new Set(newsUnseen().map(newsKey)),L=newsList();
  const ev=L.filter(n=>n.type==='event'&&n.start<=t&&t<=n.end),rest=L.filter(n=>!ev.includes(n)).slice(0,6);
  const item=(n,open)=>`<details class="vnws"${open?' open':''}><summary>${un.has(newsKey(n))?'<i class="vnew">NEW</i>':''}<span class="d">${(n.date||n.start||'').slice(5).replace('-','/')}</span><b>${n.title}</b>${n.type==='event'?`<small>${n.start.slice(5).replace('-','/')}~${n.end.slice(5).replace('-','/')}</small>`:''}</summary><div class="vnb">${n.body||''}</div></details>`;
  const sh=document.createElement('div');sh.className='sheet vnews';
  sh.innerHTML=`<div class="in" role="dialog" aria-label="기사단 소식판"><div class="row between"><h2>🪧 햇살 게시판</h2><button class="chip" id="x">닫기</button></div>
   <div class="vbtabs">${NG_?`<button type="button" class="on">📜 소식</button><button type="button" id="vtpost">💌 편지·쪽지${A.mlUnread&&A.mlUnread().length?` <i class="vnew">${A.mlUnread().length}</i>`:''}</button>`:'<button type="button" id="vtboard">🪧 오늘 임무</button><button type="button" class="on">📜 소식</button>'}</div>
   ${!NEWS?'<p class="small muted">소식을 불러오는 중…</p>':''}
   ${ev.length?`<h4 class="vnh">🎉 진행 중 이벤트</h4>${ev.map(n=>item(n,true)).join('')}`:''}
   ${rest.length?`<h4 class="vnh">📢 새 업데이트 · 공지</h4>${rest.map((n,i)=>item(n,i===0||un.has(newsKey(n)))).join('')}`:''}
   <a class="chip" href="support/news.html" target="_blank" rel="noopener" style="display:inline-block;margin:4px 0 8px;text-decoration:none">지난 소식 모두 보기 ›</a>
   ${(()=>{const L=typeof A.evNotice==='function'&&!NG_?A.evNotice():[];return L.length?`<button type="button" class="vevn" id="vevn">${L.map(x=>`<span>${E(x)}</span>`).join('')}<b>🏰 망루 성에서 참여해요 ›</b></button>`:''})()}
   ${typeof A.newsHTML==='function'?A.newsHTML():''}
   ${typeof A.libCardHTML==='function'&&!NG_?A.libCardHTML():''}</div>`;
  A.phone.appendChild(sh);A.hydrate(sh);{const pt=sh.querySelector('#vtpost');if(pt)pt.onclick=()=>{snd('click');sh.remove();V.post2()}}sh.querySelector('#x').onclick=()=>{snd('click');sh.remove()};sh.onclick=e=>{if(e.target===sh)sh.remove()};
  {const vb=sh.querySelector('#vevn');if(vb)vb.onclick=()=>{snd('click');sh.remove();V.go('raid')}}
  {const tb=sh.querySelector('#vtboard');if(tb)tb.onclick=()=>{snd('click');sh.remove();boardSheet()}}
  if(NEWS){const v=st();v.news=Array.from(new Set((v.news||[]).concat(L.slice(0,20).map(newsKey)))).slice(-40);A.save()}
  else{const w=setInterval(()=>{if(NEWS||!NEWS_ING){clearInterval(w);if(NEWS&&sh.isConnected){sh.remove();newsSheet()}}},300)}}
V.news=()=>newsSheet();
/* ---------- 처음 들어올 때: 이야기 그림책 4쪽 → 별빛 마스터 마을 안내 ---------- */
V.introPages=[
 {art:'ov0',t:'등불이 켜진 마을',x:'여기는 햇살 마을. 누가 공부를 하나 끝낼 때마다 등불이 하나씩 켜지는 신기한 곳이에요.'},
 {art:'ov4',t:'그런데 누가 불을 껐어요',x:'"이따 하자~" 그늘 군단이 속삭일 때마다 등불이 툭, 툭. 이제 나무까지 꾸벅꾸벅 졸아요.'},
 {art:'master',t:'별빛 마스터',x:'별을 모으는 마녀예요. 마법은 최고, 착지는 꼴찌! 꺼진 등불을 다시 켤 사람을 찾고 있어요.'},
 {art:'me',t:'{name}, 너야!',x:'네 손끝의 빛, 보이지? 공부 하나에 등불 하나. 이번 달에 모은 {ms}점도 그대로 가져왔어. 가자!'}];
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
     <button type="button" class="vhup${ok?'':' off'}" data-up="${k}">${mx?'최고!':`강화<br><small>🔩 ${cost}</small>`}</button></div>`}).join('');
  sh.innerHTML=`<div class="in"><div class="vhroom">
     <span class="vhme">${SK.heroTag(A.S.char,4)}</span>${P?`<span class="vhpetme" data-spr="pet_${P.id}" data-sc="3"></span>`:''}
     <button class="chip vhx" id="x" type="button">나가기 🚪</button><b class="vhtitle">🏠 ${E(A.S.char.name)}의 집</b></div>
   <div class="vhstat"><span>💪 공격력 <b>${pow}</b></span><span>✨ 크리 <b>${crit}%</b></span><span>🔩 조각 <b>${a.pcs}</b></span></div>
   <div class="vhtabs">${[['eq','🎒 장비'],['bag','🧰 보관함'],['shelf','🏆 진열장']].map(([k,n])=>`<button type="button" data-tab="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>
   <div class="vhbody">${tab==='eq'?`${eqHTML}<p class="tiny muted">🔩 장비 조각은 모험 들판에서 모아요 (몬스터 🔩2 · 반짝이 · 상자). 장비가 세지면 몬스터를 더 빨리 물리쳐요. 랭킹 점수와는 상관없어요.</p>`
     :tab==='bag'?`${typeof A.itemsHTML==='function'?A.itemsHTML():''}<p class="tiny muted">모아 둔 아이템은 월말 레이드 때 꺼내 써요.</p>`
     :`${typeof A.titleShelfHTML==='function'?A.titleShelfHTML():''}`}
     <div class="vhgo"><button type="button" class="btn ghost" data-vgo="pet">🐾 펫 바꾸기·알은 펫 둥지 ›</button><button type="button" class="btn ghost" data-vgo="rank">🏃 랭킹은 달리기 광장 ›</button></div>}</div></div>`;
  A.phone.appendChild(sh);A.hydrate(sh);
  const re=t=>{sh.remove();homeSheet(t)};
  sh.querySelector('#x').onclick=()=>{snd('click');sh.remove()};
  sh.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{snd('click');re(b.dataset.tab)});
  sh.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up,lv=a.eq[k]||0;if(lv>=V.eqMax)return;const cost=V.upCost(lv);if(a.pcs<cost){snd('warn');A.toast(`🔩 장비 조각이 ${cost-a.pcs}개 더 필요해요`);return}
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
V.renderAdv=function(){const NGF=!!(SK.NG&&SK.NG.on());if(!NGF&&A.UI.advV==='map'&&typeof A.zoneMapHTML==='function'){A.scr.innerHTML=`<div class="vadv">${advSeg('map')}${A.zoneMapHTML()}<p class="tiny muted" style="margin:0 4px">별이나 구역을 누르면 해금 기준과 보상을 볼 수 있어요.</p></div>`;A.hydrate(A.scr);advSegBind();return}
  const a=adv(),t=A.TODAY(),d=dayLog(t),ch=chapter(),n=V.chLen,lap=Math.floor(a.pos/n),cur=a.pos%n;
  const pg=pagesOf(ch),can=(A.S.gauge||0)>=V.trip.cost&&d.tr<V.trip.day;
  const lv=1+Math.floor(a.pos/5),eqp=1+(a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0);
  const RM=roadMap(cur,n);
  const[hx,hy]=RM.pts[cur];
  let h=`<div class="vadv">${typeof A.zoneMapHTML==='function'&&!NGF?advSeg('road'):''}<div class="vhud"><div class="vnm">🗺️ 모험 길 Lv.${lv}<small>${E(ch.t)} · ${cur}/${n}칸${lap?` · ${lap+1}바퀴`:''}</small></div><div class="vres"><span>⚡${A.S.gauge||0}%</span></div></div>
   <div class="vzone">${(()=>{const z=zoneNow(),Z=SK.AREAS[z-1],M=V.zoneMod[z];return `${Z.ic} ${E(Z.n)}${z>1?` · 몬스터 체력 ×${M.hp} · 🍪🔩 보상 +${M.b}`:' · 다음 마을로 가면 몬스터가 세지고 보상이 늘어요'}`})()}</div>
   <div class="vgear">${['w','s','c'].map(k=>`<span>${V.eq[k].ic} ${V.gname(a.eq[k]||0)}</span>`).join('')}<span>🔩 ${a.pcs}</span><span>💪 ${eqp}</span></div>
   <div class="vroad" id="vroad">${RM.svg}
    <div class="vhero adv" id="ahero" style="left:${hx/RW*100}%;top:${hy/RH*100}%">${SK.heroTag(A.S.char,2)}</div>
    <button type="button" class="vdoor${cleared(ch)?' on':''}" id="vdoor" style="left:50%;top:${40/RH*100}%">${cleared(ch)?(nextCh(ch)?'🚪 들어가기 · 다음 장 먼저 보기':'🚪 들어가기'):`🚪 길 끝 · ${n-cur}칸 남았어요`}</button></div>
   <button class="vnext${can?'':' off'}" type="button" id="vgo"><b>⚔️ 모험 떠나기 · ⚡${V.trip.cost}% → ${V.trip.steps}칸</b><small>${can?cheer(d.tr):d.tr>=V.trip.day?`🎉 오늘 최대 ${V.trip.steps*V.trip.day}칸 완주! 내일 또 가요`:`지금 ${d.tr*V.trip.steps}칸 · 공부 체크로 ⚡ 게이지 ${V.trip.cost}%를 모으면 ${V.trip.steps}칸 더! (출석 상자·마음 체크·집중 타이머·달빛 도서관)`}</small></button>
   <div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost" type="button" id="vstory" style="flex:1">📖 이야기 ${pg.length}/${ch.pages.length}</button>${NGF?'<button class="btn ghost" type="button" id="vgear2" style="flex:1">🗡️ 장비 강화</button>':''}<button class="btn ghost" type="button" id="vtown" style="flex:1">🏘️ 마을로</button></div>
   <p class="tiny muted" style="margin-top:6px">✨ 아이템 · 👾 몬스터(톡톡 눌러 물리치기) · 🎁 상자 · 📜 이야기 돌. 받은 🍪는 펫, 🥚는 알 부화, 🔩는 🏠 내 집에서 장비 강화. 랭킹 점수엔 안 들어가요.</p></div>`;
  A.scr.innerHTML=h;A.hydrate(A.scr);advSegBind();
  A.scr.querySelector('#vgo').onclick=()=>{if(!can){snd('warn');A.toast(d.tr>=V.trip.day?'오늘 모험은 3번까지예요':'궁극기 게이지 '+V.trip.cost+'%가 필요해요');return}trip()};
  A.scr.querySelector('#vstory').onclick=()=>storySheet(ch);
  A.scr.querySelector('#vdoor').onclick=()=>{if(cleared(ch)){snd('confirm');storySheet(ch,true);return}snd('warn');A.toast(`🚪 길 끝까지 ${n-cur}칸 남았어요! 끝까지 가면 다음 장을 먼저 볼 수 있어요`)};
  {const g2=A.scr.querySelector('#vgear2');if(g2)g2.onclick=()=>{snd('click');homeSheet('eq')}}
  A.scr.querySelector('#vtown').onclick=()=>{A.UI.tab='town';A.render()};
  const r=document.getElementById('ahero');if(r&&r.scrollIntoView)setTimeout(()=>r.scrollIntoView({block:'center',behavior:'smooth'}),80);
  if(!A.READONLY&&(a.pg[ch.ch]||[]).indexOf(0)<0)setTimeout(()=>openingPage(ch),350)};
/* 장 무대 마을에 아직 못 갔으면 앞 2쪽(문 앞 장면)까지만. 마을에 들어가면 밀린 쪽이 한꺼번에 열려요 */
function staged(ch,k){return k>=2&&(ch.zone||1)>zoneNow()}
function openStaged(z){const a=adv(),t=A.TODAY();V.story.forEach(c=>{if((c.zone||1)<=z&&c.from<=t){const pg=a.pg[c.ch]=a.pg[c.ch]||[];const lim=c===chapter()?Math.min(c.pages.length,1+Math.floor((a.pos%V.chLen)/6)):c.pages.length;for(let i=0;i<lim;i++)if(pg.indexOf(i)<0)pg.push(i)}});A.save()}
function nextCh(ch){return V.story.find(x=>x.ch===ch.ch+1)||null}
function cleared(ch){const a=adv();return !!(a.clr&&a.clr[ch.ch])}
/* 새 장의 1쪽(여는 이야기)은 모험 길에 처음 들어오면 바로 보여 줘요. 처음 읽을 때 🥚 +5 */
function pagesOf(ch){const p=(adv().pg[ch.ch]||[]).slice();if(p.indexOf(0)<0)p.push(0);return p.sort((x,y)=>x-y)}
function openingPage(ch){const a=adv(),pg=a.pg[ch.ch]=a.pg[ch.ch]||[];if(pg.indexOf(0)>=0||document.querySelector('.modal'))return;pg.push(0);give('egg',5);A.save();snd('magic');
  vnScene(ch,0,{rew:'🥚 +5 · 다음 쪽은 모험 길 6번째 칸 📜',btn:'⚔️ 모험 시작!'}).then(()=>A.render())}
/* 하루 최대 9칸(3번)까지 격려 문구 */
function cheer(tr){const m=V.trip.steps*V.trip.day,done=tr*V.trip.steps;return tr===0?`오늘 최대 ${m}칸까지 갈 수 있어요! 첫 3칸 출발!`:tr===V.trip.day-1?`벌써 ${done}칸! ${V.trip.steps}칸만 더 가면 오늘 최대 ${m}칸 완주!`:`${done}칸 왔어요! ${m-done}칸 더 갈 수 있어요. 힘내!`}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function trip(){const a=adv(),t=A.TODAY(),d=dayLog(t);if(V.busy)return;V.busy=1;
  A.S.gauge=Math.max(0,(A.S.gauge||0)-V.trip.cost);d.tr++;A.save();snd('confirm');
  const btn=document.getElementById('vgo');if(btn){btn.classList.add('off');btn.querySelector('b').textContent='🚶 모험 중…'}
  const got=[];
  /* 들판 모드: 마을 문 밖으로 나가서 직접 걸어가 물리치고 돌아와요 */
  if(V.fieldRun&&V._tk&&V._tk.gv()){const evs=[];for(let s=0;s<V.trip.steps;s++){const i=a.pos%V.chLen,ty=nodeType(i);a.pos++;const mo=mobOf(i,a.pos-1);evs.push({ty,i,mob:ty==='mob'?mo.M:null,pow:mo.pow,el:ty==='mob'&&mo.el,counter:ty==='mob'&&mo.el?V.elite.counter:0,crit:.15+.02*(a.eq.c||0)})}A.save();
    let lost=0;try{await V.fieldRun(evs,async(ty,i,o)=>{const r=await nodeEvent(ty,i,o);A.save();if(r){got.push(r.txt||r);return r}},{onFail:k=>{lost=1;a.pos-=Math.max(0,evs.length-k);A.save()}})}catch(e){console.error(e)}
    V.busy=0;A.save();const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card" style="max-width:340px;text-align:center"><h3>🏘️ 마을로 돌아왔어요!</h3><p class="small">${got.length?got.map(E).join('<br>'):'다음엔 더 멀리 가 보자!'}</p>${lost?'<p class="tiny">💔 하트를 다 잃어서 남은 칸은 다음 모험에서 다시 만나요. 힐 펫(이슬 나비·진주 해마)과 함께면 더 쉬워요!</p>':''}<button class="btn" type="button">좋아요</button></div>`;
    A.phone.appendChild(m);m.querySelector('button').onclick=()=>{m.remove();A.render()};return}
  for(let s=0;s<V.trip.steps;s++){const i=a.pos%V.chLen,ty=nodeType(i);a.pos++;
    const[x,y]=nodeXY(a.pos%V.chLen===0?V.chLen-1:a.pos%V.chLen);const hr=document.getElementById('ahero');if(hr){hr.classList.add('walk');hr.style.left=x/10+'%';hr.style.top=y/10+'%';hr.scrollIntoView&&hr.scrollIntoView({block:'center',behavior:'smooth'})}
    await sleep(650);const r=await nodeEvent(ty,i);if(r)got.push(r);A.save()}
  V.busy=0;A.save();
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card" style="max-width:340px;text-align:center"><h3>🏘️ 마을로 돌아왔어요!</h3><p class="small">${got.length?got.map(E).join('<br>'):'다음엔 더 멀리 가 보자!'}</p><button class="btn" type="button">좋아요</button></div>`;
  A.phone.appendChild(m);m.querySelector('button').onclick=()=>{m.remove();A.render()}}
/* 구역(마을)이 바뀌면 몬스터가 세지고 보상이 늘어요: 체력 ×hp, 🍪·🔩 보상마다 +b */
V.zoneMod={1:{hp:1,b:0},2:{hp:1.6,b:1},3:{hp:2.6,b:2},4:{hp:4,b:3}};
function zoneNow(){try{return typeof A.zone==='function'?Math.max(1,Math.min(4,A.zone()||1)):1}catch(e){return 1}}
function R(n){return n+V.zoneMod[zoneNow()].b}
function give(kind,n){const d=dayLog(A.TODAY()),a=adv();if(kind==='ck')d.ck+=n;else if(kind==='egg')d.egg+=n;else if(kind==='pc')a.pcs+=n}
function modal(html){return new Promise(res=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center">${html}</div>`;A.phone.appendChild(m);A.hydrate(m);
  const done=v=>{m.remove();res(v)};m._done=done;const ok=m.querySelector('[data-ok]');if(ok)ok.onclick=()=>done(ok.dataset.ok||true);m._res=res;setTimeout(()=>m.dispatchEvent(new Event('ready')),0);V._m=m})}
function gearLv(){const a=adv();return (a.eq.w||0)+(a.eq.s||0)+(a.eq.c||0)}
function mobOf(i,pos,noEl){const lap=Math.floor(pos/V.chLen),M=V.mobs[(Math.floor(i/6)+lap)%V.mobs.length],L=gearLv(),el=!noEl&&L>=V.elite.at&&Math.random()<V.elite.p;
  let hp=Math.round(M.hp*V.zoneMod[zoneNow()].hp)+lap*3+L*V.mobGear;if(el)hp=Math.round(hp*V.elite.hp);
  return {M:Object.assign({},M,{hp,n:(el?'⭐ 화난 ':'')+M.n}),pow:1+L,el}}
async function nodeEvent(ty,i,o){const a=adv();
  if(o&&o.field&&ty!=='story'){/* 들판: 창 없이 머리 위로 보상이 떠올라요 */
    if(ty==='item'){if(Math.random()<.5){give('ck',R(1));return {txt:`🍪 쿠키 +${R(1)}`,fl:[`🍪 +${R(1)}`]}}give('pc',R(1));return {txt:`🔩 장비 조각 +${R(1)}`,fl:[`🔩 +${R(1)}`]}}
    if(ty==='chest'){const egg=Math.random()<.5;give('ck',R(3));if(egg)give('egg',3);else give('pc',R(1));return {txt:`🎁 상자: 🍪+${R(3)} · ${egg?'🥚+3':`🔩+${R(1)}`}`,fl:[`🍪 +${R(3)}`,egg?'🥚 +3':`🔩 +${R(1)}`]}}
    if(ty==='mob'){const nm=o.name||mobOf(i,a.pos,1).M.n,pc=R(2)+(o.el?V.elite.pc:0);give('pc',pc);give('ck',R(1));return {txt:`👾 ${nm} 처치: 🔩+${pc} · 🍪+${R(1)}`,fl:[`🔩 +${pc}`,`🍪 +${R(1)}`]}}}
  if(ty==='item'){const r=Math.random();if(r<.5){give('ck',R(1));snd('item');await modal(`<div style="font-size:44px">🍪</div><h3>길에서 쿠키를 주웠어요</h3><p class="small">🍪 +${R(1)} (펫 먹이)</p><button class="btn" data-ok="1">계속 가기</button>`);return `🍪 쿠키 +${R(1)}`}
    give('pc',R(1));snd('item');await modal(`<div data-spr="v_gem" data-sc="6"></div><h3>장비 조각 발견!</h3><p class="small">🔩 +${R(1)} (🏠 내 집에서 장비 강화)</p><button class="btn" data-ok="1">계속 가기</button>`);return `🔩 장비 조각 +${R(1)}`}
  if(ty==='chest'){await modal(`<div data-spr="chest" data-sc="6" id="vchest" style="cursor:pointer"></div><h3>보물 상자!</h3><p class="small">상자를 눌러서 열어요</p><button class="btn" data-ok="1">열기</button>`);
    snd('magic');const egg=Math.random()<.5;give('ck',R(3));if(egg)give('egg',3);else give('pc',R(1));
    await modal(`<div style="font-size:44px">✨🎁✨</div><h3>상자 속에서…</h3><p class="small">🍪 +${R(3)} · ${egg?'🥚 알 부화 +3':`🔩 장비 조각 +${R(1)}`}</p><button class="btn" data-ok="1">챙기기</button>`);return `🎁 상자: 🍪+${R(3)} · ${egg?'🥚+3':`🔩+${R(1)}`}`}
  if(ty==='mob'){const mo=mobOf(i,a.pos,1),M=mo.M,hp0=M.hp,pow=mo.pow;
    const win=await new Promise(res=>{const m=document.createElement('div');m.className='modal';let hp=hp0;
      m.innerHTML=`<div class="card vev" style="max-width:340px;text-align:center"><h3>👾 ${E(M.n)}이(가) 나타났다!</h3><div class="vmob" id="vmob"><span data-spr="${M.k}" data-sc="6"></span></div><div class="bar" style="height:12px;margin:6px 0"><i id="vhp" style="width:100%;background:#E2453C"></i></div><p class="small" id="vmt">톡톡 눌러서 물리쳐요! (한 번에 💪${pow})</p><button class="btn gold" type="button" id="vhit">⚔️ 공격!</button></div>`;
      A.phone.appendChild(m);A.hydrate(m);const hit=()=>{hp=Math.max(0,hp-pow);snd('attack');const mb=m.querySelector('#vmob');mb.classList.remove('hurt');void mb.offsetWidth;mb.classList.add('hurt');m.querySelector('#vhp').style.width=(hp/hp0*100)+'%';
        if(hp<=0){m.querySelector('#vhit').disabled=true;m.querySelector('#vmt').textContent='물리쳤다!';setTimeout(()=>{m.remove();res(true)},500)}};
      m.querySelector('#vhit').onclick=hit;m.querySelector('#vmob').onclick=hit});
    give('pc',R(1));give('ck',R(1));snd('magic');await modal(`<div style="font-size:40px">🏆</div><h3>${E(M.n)}을(를) 물리쳤어요!</h3><p class="small">🔩 장비 조각 +${R(1)} · 🍪 +${R(1)}</p><button class="btn" data-ok="1">계속 가기</button>`);return `👾 ${M.n} 처치: 🔩+${R(1)} · 🍪+${R(1)}`}
  if(ty==='story'){const ch=chapter(),k=pageOf(i),pg=a.pg[ch.ch]=a.pg[ch.ch]||[];
    if(staged(ch,k)&&pg.indexOf(k)<0){const Z=SK.AREAS[(ch.zone||1)-1];give('ck',2);await modal(`<div style="font-size:40px">🔒📜</div><h3>${E(ch.t)} · ${k+1}쪽</h3><p class="small">이 이야기는 <b>${E(Z.ic+' '+Z.n)}</b>에 들어가면 이어져요. 들어가는 날 지나온 쪽이 한꺼번에 열려요!</p><p class="tiny muted">🍪 +2</p><button class="btn" data-ok="1">계속 가기</button>`);return `📜 ${Z.n}에서 이어지는 이야기 · 🍪+2`}const fresh=pg.indexOf(k)<0&&k<ch.pages.length;
    if(fresh){pg.push(k);give('egg',5)}else give('ck',2);
    let peek=0;if(k===ch.pages.length-1&&nextCh(ch)){a.clr=a.clr||{};if(!a.clr[ch.ch]){a.clr[ch.ch]=A.TODAY();peek=1}}
    await vnScene(ch,Math.min(k,ch.pages.length-1),{rew:fresh?'새 이야기! 🥚 +5':'다시 읽은 이야기 · 🍪 +2',btn:'계속 가기 ▶'});
    if(peek){snd('magic');await modal(`<div style="font-size:44px">🏇</div><h3>먼저 간 기사!</h3><p class="small">${E(ch.t.split(' · ')[0])} 30칸을 다 갔어요! 칭호 <b>🏇 먼저 간 기사</b>를 받고, <b>${E(nextCh(ch).t)}</b> 1~2쪽을 먼저 볼 수 있어요.</p><p class="tiny muted">다음 장 전체는 ${Number(nextCh(ch).from.slice(5,7))}월 1일에 반 친구들과 함께 열려요. [📖 이야기]나 길 끝 🚪에서 볼 수 있어요.</p><button class="btn" data-ok="1">좋아요</button>`)}return fresh?`📜 이야기 ${k+1}쪽 · 🥚+5`:'📜 이야기 · 🍪+2'}}
/* 대화식 이야기 장면. 화면을 누르면 글자가 다 나오고, 한 번 더 누르면 다음 대사 */
function vnWho(k){const P=A.partner&&A.partner();
  return {n:{nm:'',art:''},m:{nm:SK.MASTER.name,art:`<span data-spr="${SK.MASTER.spr||'master'}" data-sc="9"></span>`},
   me:{nm:(A.S.char&&A.S.char.name)||'나',art:SK.heroTag(A.S.char,8)},pet:{nm:chName(),art:P?`<span data-spr="pet_${P.id}" data-sc="8"></span>`:'<i>🐾</i>'},
   slime:{nm:'얼음 슬라임',art:'<span data-spr="v_slime" data-sc="9"></span>'},batk:{nm:'눈보라 박쥐 대장',art:'<span data-spr="v_bat" data-sc="11"></span>'},bat:{nm:'눈보라 박쥐',art:'<span data-spr="v_bat" data-sc="9"></span>'},note:{nm:'오래된 쪽지',art:'<i>📜</i>'},tree:{nm:'꾸벅 나무',art:'<i>🌳</i>'},
   bori:{nm:'부엉 사서 보리',art:'<i>🦉</i>'},miru:{nm:(A.TODAY()>='2027-04-01'?'미루':'후드 쓴 아이'),art:'<span data-spr="v_imp" data-sc="9"></span>'},
   guard:{nm:'가시덩굴 수호자',art:'<i>🌿</i>'},mush:{nm:'글자먹보 버섯',art:'<span data-spr="v_mush" data-sc="9"></span>'},witch:{nm:'꽃샘바람 마녀',art:'<i>🌬️</i>'},giant:{nm:'구름봉우리 거인',art:'<i>🗿</i>'},
   jambo:{nm:'늦잠 괴물 잠보',art:'<i>😴</i>'},keeper:{nm:'성채 문지기',art:'<i>🛡️</i>'},king:{nm:'이따 대왕',art:'<i>👑</i>'},pogeun:{nm:'포근',art:'<i>🌙</i>'}}[k]||{nm:'',art:''}}
let VNBG={};
function vnScene(ch,k,opt){opt=opt||{};return new Promise(res=>{const L=(V.vn[ch.ch]&&V.vn[ch.ch][k])||[['n',ch.pages[k]||'']];
  const z=ch.zone||1,eff=z===2?2:z===4?3:(ch.ch>=2&&k<2?2:0);if(!(eff in VNBG)&&V._overview)try{VNBG[eff]=V._overview(eff)}catch(e){VNBG[eff]=''}
  const m=document.createElement('div');m.className='modal vnv';let i=0,typing=null,full='',ready=0;
  m.innerHTML=`<div class="vnst z${z}"${VNBG[eff]?` style="background-image:url(${VNBG[eff]})"`:''}><b class="vnpg">${E(ch.t)}${opt.noPg?'':` · ${k+1}쪽`}</b><div class="vnart"></div></div>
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
V.zoneScene=function(z){const Z=V.vnZone[z];if(!Z)return Promise.resolve();openStaged(z);const fake={ch:'z'+z,t:Z.t,zone:z,pages:['']};V.vn[fake.ch]=[Z.L];return vnScene(fake,0,{btn:'들어가기! ▶',noPg:1})};
function lamps(){const L=A.S.logs||{};let n=0;Object.keys(L).forEach(k=>{const x=L[k];if(x&&x.q)n+=x.q.filter(q=>q.done).length});return n}
/* '토끼은(는)'이 아니라 '토끼는'처럼, 이름 끝소리에 맞는 토씨만 남겨요 */
function josa(s){return s.replace(/(.)(은|이|을|과)\((는|가|를|와)\)/g,(m,c,a,b)=>{const k=c.charCodeAt(0)-44032;return c+(k>=0&&k<11172&&k%28?a:b)})}
function fill(s){return josa(String(s).replace(/\{lamps\}/g,()=>lamps()).replace(/\{name\}/g,(A.S.char&&A.S.char.name)||'용사').replace(/\{pet\}/g,chName()))}
function storySheet(ch,toPeek){const a=adv(),pg=pagesOf(ch),sh=document.createElement('div');sh.className='sheet';
  sh.innerHTML=`<div class="in"><div class="row between"><h2>📖 ${E(ch.t)}</h2><button class="chip" id="x">닫기</button></div>
   <div class="card" style="background:#FFF6D8"><b>🗺️ 모험 길을 돌면 내가 강해져요</b><p class="small" style="margin:4px 0 0">공부 체크 → ⚡ 궁극기 게이지 → 모험 길! 몬스터·상자에서 모은 🔩 장비 조각으로 🏠 내 집에서 ${V.eq.w.ic} 검(무기) · ${V.eq.s.ic} 방패(갑옷) · ${V.eq.c.ic} 부적(아이템)을 강화할 수 있어요. 길을 갈수록 이야기도 한 쪽씩 열려요.</p></div>
   ${ch.pages.map((p,i)=>pg.indexOf(i)>=0?`<button type="button" class="card vnpick" data-vn="${i}"><b>${i+1}쪽 <span>▶ 보기</span></b><p class="small vtale">${E(fill(((V.vn[ch.ch]||[])[i]||[['n',p]])[0][1]))}</p></button>`:`<div class="card" style="opacity:.55"><b>${i+1}쪽</b><p class="small">${staged(ch,i)?`🔒 ${E(SK.AREAS[(ch.zone||1)-1].ic+' '+SK.AREAS[(ch.zone||1)-1].n)}에 들어가면 이어져요 (공부 점수가 모이면 선생님이 열어 줘요)`:`🔒 공부 체크로 ⚡ 궁극기 게이지를 모아 모험 길 ${i*6}번째 칸 📜에 가면 열려요`}</p></div>`).join('')}
   ${(()=>{const nx=nextCh(ch);if(!nx)return '';if(!cleared(ch))return `<div class="card" style="opacity:.7"><b>🔮 ${E(nx.t)} 미리 보기</b><p class="small">🔒 이번 장 30칸을 끝까지 가면 다음 장 1~2쪽을 먼저 볼 수 있어요 + 🏇 먼저 간 기사 칭호</p></div>`;
     return `<h3 style="margin:12px 2px 6px">🔮 먼저 보는 ${E(nx.t)} <span class="pill">🏇 먼저 간 기사</span></h3>`+[0,1].map(i=>`<button type="button" class="card vnpick" data-vnx="${i}"><b>${i+1}쪽 <span>▶ 보기</span></b><p class="small vtale">${E(fill(nx.pages[i]))}</p></button>`).join('')+`<p class="tiny muted">3~6쪽은 ${Number(nx.from.slice(5,7))}월에 반 친구들과 함께 열려요.</p>`})()}
   <p class="tiny muted">1쪽은 장이 열리자마자 읽을 수 있고, 나머지는 모험 길을 6칸 갈 때마다 한 쪽씩 열려요. 이야기는 한 달에 한 장씩 새로 열려요.</p></div>`;
  A.phone.appendChild(sh);sh.querySelector('#x').onclick=()=>sh.remove();sh.querySelectorAll('[data-vn]').forEach(b=>b.onclick=()=>{snd('click');vnScene(ch,+b.dataset.vn)});if(toPeek){const h=sh.querySelector('[data-vnx]');h&&setTimeout(()=>h.scrollIntoView({block:'center'}),60)}sh.querySelectorAll('[data-vnx]').forEach(b=>b.onclick=()=>{snd('click');vnScene(nextCh(ch),+b.dataset.vnx)})}

/* village-town.js 가 쓰는 도우미 */
V.fill=fill;V.badge=badge;V.board=()=>boardSheet();V.hello=ms=>helloModal(ms);V.st=st;V.env=()=>A;V.snd=snd;V.esc=E;V.chName=chName;

/* ---------- 나 화면: 옛 화면 / 마을 바꾸기 ---------- */
V.meCard=function(){if(!V.can())return '';
  return `<div class="card"><h3>🏘️ 햇살 마을</h3><p class="small muted">${(SK.NG&&SK.NG.on())?'이야기와 다섯 건물 안내를 다시 볼 수 있어요.':'첫 화면이 햇살 마을 지도예요.'}</p><button class="btn ghost" type="button" id="vreplay">📖 처음 이야기·마을 안내 다시 보기</button></div>`};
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
.vzone{font-size:12px;font-weight:700;color:#3A2418;background:#FFF3D0;border:2px solid #E2C68A;border-radius:10px;padding:4px 10px;margin:4px 0}
.vdoor{position:absolute;transform:translate(-50%,-50%);z-index:4;border:3px solid #3A2418;border-radius:12px;background:#FFF3D0;color:#3A2418;font:inherit;font-size:12px;font-weight:800;padding:6px 10px;box-shadow:0 3px 0 #3A2418;white-space:nowrap;cursor:pointer;opacity:.92}.vdoor.on{background:#FFC64A;animation:vdg 1.4s infinite}@keyframes vdg{50%{transform:translate(-50%,-50%) scale(1.07)}}
.modal.vnv{padding:0;flex-direction:column;align-items:stretch;justify-content:flex-end;background:rgba(10,8,20,.55);cursor:pointer;user-select:none}
.vnst{position:relative;flex:1 1 auto;min-height:0;background:#9BD27A center 45%/170% auto no-repeat;image-rendering:pixelated;border-bottom:4px solid #22183A;overflow:hidden}
.vnst.z2:after{background:linear-gradient(rgba(20,60,30,.35),rgba(10,40,20,.5))!important}.vnst.z3:after{background:linear-gradient(rgba(150,200,255,.45),rgba(60,80,140,.45))!important}.vnst.z4:after{background:linear-gradient(rgba(70,40,120,.5),rgba(30,15,60,.6))!important}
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
@media (prefers-reduced-motion: reduce){.vhero,.vhero>span{transition:none;animation:none}}
 .vbtabs{display:flex;gap:6px;margin:0 0 8px}.vbtabs button{flex:1;border:3px solid #3A2418;background:#FFF7E0;color:#3A2418;font:inherit;font-weight:800;font-size:15px;padding:8px 6px;cursor:pointer}.vbtabs button.on{background:#FFD23F;box-shadow:0 3px 0 #3A2418}.vbtabs .vnew{font-style:normal;background:#E2453C;color:#fff;border-radius:99px;padding:0 6px;font-size:12px}`;
const tag=document.createElement('style');tag.textContent=css;document.head.appendChild(tag);
})();
