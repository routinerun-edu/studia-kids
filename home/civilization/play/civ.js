// 문명의 시작 튜토리얼. 게임 코드를 civbuild.py로 모아 만든 파일이라 직접 고치지 않아요. 안내 순서는 tour.js에 있어요.
// 에셋 정보: [이름, 너비, 높이, 기준점 x, 기준점 y]
const ASSETS = {
  "building/hut": ["오두막", 637, 637, 0.5, 0.9372],
  "building/farm": ["농장", 637, 637, 0.5, 0.8885],
  "building/fire": ["모닥불", 637, 637, 0.5, 0.9184],
  "building/well": ["우물", 637, 637, 0.5, 0.9435],
  "building/library": ["도서관", 637, 637, 0.5, 0.9184],
  "building/temple": ["기념 신전", 637, 637, 0.5, 0.9325],
  "building/wall": ["수호 요새", 637, 637, 0.5, 0.9199],
  "building/mill": ["풍차", 637, 637, 0.5, 0.9231],
  "building/lab": ["연구소", 637, 637, 0.5, 0.9152],
  "building/train": ["증기 철도", 637, 637, 0.5, 0.9309],
  "building/power": ["원자력 발전소", 637, 637, 0.5, 0.9309],
  "building/rocket": ["우주센터", 637, 637, 0.5, 0.9294],
  "tech/gather": ["채집", 522, 522, 0.5, 0.91],
  "tech/field": ["농경", 522, 522, 0.5, 0.9425],
  "tech/stone": ["석기 도구", 522, 522, 0.5, 0.931],
  "tech/wheel": ["바퀴", 522, 522, 0.5, 0.9215],
  "tech/scout": ["정찰", 522, 522, 0.5, 0.8927],
  "tech/signal": ["봉화", 522, 522, 0.5, 0.954],
  "tech/writing": ["문자", 522, 522, 0.5, 0.933],
  "tech/law": ["법과 제도", 522, 522, 0.5, 0.9195],
  "tech/metal": ["금속 가공", 522, 522, 0.5, 0.9138],
  "tech/water": ["수로", 522, 522, 0.5, 0.933],
  "tech/guard": ["방패 대형", 522, 522, 0.5, 0.8755],
  "tech/horse": ["기마 정찰", 522, 522, 0.5, 0.9291],
  "tech/paper": ["종이", 522, 522, 0.5, 0.8831],
  "tech/print": ["인쇄술", 522, 522, 0.5, 0.9502],
  "tech/gear": ["톱니바퀴", 522, 522, 0.5, 0.8908],
  "tech/compass": ["나침반", 522, 522, 0.5, 0.9272],
  "tech/fort": ["성벽 공학", 522, 522, 0.5, 0.9272],
  "tech/supply": ["보급망", 522, 522, 0.5, 0.8985],
  "tech/post": ["우편망", 522, 522, 0.5, 0.9406],
  "tech/school": ["공립학교", 522, 522, 0.5, 0.9406],
  "tech/steam": ["증기기관", 522, 522, 0.5, 0.931],
  "tech/dynamite": ["다이너마이트", 522, 522, 0.5, 0.9349],
  "tech/engineer": ["공병대", 522, 522, 0.5, 0.9502],
  "tech/rescue": ["구조대", 522, 522, 0.5, 0.8985],
  "tech/radio": ["무선 통신", 522, 522, 0.5, 0.9579],
  "tech/net": ["인터넷", 522, 522, 0.5, 0.9157],
  "tech/energy": ["전기와 원자력", 522, 522, 0.5, 0.9138],
  "tech/chip": ["반도체", 522, 522, 0.5, 0.864],
  "tech/radar": ["레이더", 522, 522, 0.5, 0.9176],
  "tech/air": ["항공 지원", 522, 522, 0.5, 0.8429],
  "tech/archive": ["지식 은행", 522, 522, 0.5, 0.8966],
  "tech/worldlib": ["세계 도서관", 522, 522, 0.5, 0.887],
  "tech/ai": ["인공지능·우주", 522, 522, 0.5, 0.8851],
  "tech/orbit": ["궤도 도시", 522, 522, 0.5, 0.8716],
  "tech/robot": ["로봇 수비대", 522, 522, 0.5, 0.9215],
  "tech/shield": ["별빛 보호막", 522, 522, 0.5, 0.9176],
  "buddy/solar": ["해롱이", 522, 522, 0.5, 0.9253],
  "buddy/athena": ["루", 522, 522, 0.5, 0.9157],
  "buddy/hanul": ["봄이", 522, 522, 0.5, 0.9195],
  "buddy/nordic": ["설이", 522, 522, 0.5, 0.9195],
  "buddy/terra": ["토리", 522, 522, 0.5, 0.9176],
  "buddy/teacher": ["박사숲 선생님", 522, 522, 0.5, 0.926],
  "guard/village": ["마을경비대", 522, 522, 0.5, 0.9464],
  "guard/shield": ["방패수비대", 522, 522, 0.5, 0.9425],
  "guard/castle": ["성벽수비대", 522, 522, 0.5, 0.9464],
  "guard/engineer": ["공병수비대", 522, 522, 0.5, 0.9425],
  "guard/radar": ["레이더수비대", 522, 522, 0.5, 0.9425],
  "guard/robot": ["로봇수비대", 522, 522, 0.5, 0.9444],
  "decor/pine": ["소나무", 522, 522, 0.5, 0.8908],
  "decor/cherry": ["벚나무", 522, 522, 0.5, 0.8793],
  "decor/rocks": ["바위", 522, 522, 0.5, 0.7605],
  "decor/flag": ["깃발", 522, 522, 0.5, 0.8946],
  "decor/flowers": ["꽃밭", 522, 522, 0.5, 0.7529],
  "decor/lighthouse": ["지식등대", 522, 522, 0.5, 0.908],
  "hall/stone": ["족장천막", 522, 503, 0.5, 0.9304],
  "hall/ancient": ["황금피라미드", 522, 503, 0.5, 0.9543],
  "hall/medieval": ["푸른성", 522, 503, 0.5, 0.9583],
  "hall/industrial": ["시계탑", 522, 541, 0.5, 0.9335],
  "hall/modern": ["중앙청사", 522, 541, 0.5, 0.9427],
  "hall/future": ["별빛궁궐", 522, 541, 0.5, 0.9409],
  "home/hanul0": ["기와지붕 작은 한옥", 512, 512, 0.5, 0.961],
  "home/hanul1": ["초가지붕 작은 집", 512, 512, 0.5, 0.961],
  "home/hanul2": ["2층 누각이 있는 큰 한옥", 512, 512, 0.5, 0.961],
  "home/hanul3": ["돌담과 장독대가 있는 작은 정자", 512, 512, 0.5, 0.961],
  "home/solar0": ["납작지붕 흙벽돌집", 512, 512, 0.5, 0.961],
  "home/solar1": ["천막 차양이 달린 흙벽돌집", 512, 512, 0.5, 0.961],
  "home/solar2": ["황금 꼭대기의 작은 피라미드", 512, 512, 0.5, 0.961],
  "home/solar3": ["오아시스 연못과 야자수, 오벨리스크", 512, 512, 0.5, 0.961],
  "home/athena0": ["파란 지붕 하얀 집", 512, 512, 0.5, 0.961],
  "home/athena1": ["주황 기와지붕 하얀 집", 512, 512, 0.5, 0.961],
  "home/athena2": ["둥근 야외 극장", 512, 512, 0.5, 0.961],
  "home/athena3": ["올리브나무와 기둥이 있는 작은 분수", 512, 512, 0.5, 0.961],
  "home/nordic0": ["눈 쌓인 통나무집", 512, 512, 0.5, 0.961],
  "home/nordic1": ["풀 지붕 통나무집", 512, 512, 0.5, 0.961],
  "home/nordic2": ["뱃머리 장식이 있는 긴 마을 회관", 512, 512, 0.5, 0.961],
  "home/nordic3": ["모닥불과 나무배가 있는 작은 선착장", 512, 512, 0.5, 0.961],
  "home/terra0": ["둥근 돔 집", 512, 512, 0.5, 0.961],
  "home/terra1": ["유리 온실 돔 집", 512, 512, 0.5, 0.961],
  "home/terra2": ["보라색 수정이 솟은 연구소", 512, 512, 0.5, 0.961],
  "home/terra3": ["커다란 접시 안테나", 512, 512, 0.5, 0.961],
  "building/beacon": ["봉화대", 512, 512, 0.5, 0.961],
  "building/smith": ["대장간", 512, 512, 0.5, 0.961],
  "building/stable": ["기마 훈련소", 512, 512, 0.5, 0.961],
  "building/rampart": ["성벽 망루", 512, 512, 0.5, 0.961],
  "building/depot": ["보급소", 512, 512, 0.5, 0.961],
  "building/tower": ["통신탑", 512, 512, 0.5, 0.961],
  "building/hangar": ["로봇 격납고", 512, 512, 0.5, 0.961],
  "building/hq": ["수비대 본부", 512, 512, 0.5, 0.961],
  "gear/axe": ["튼튼 도끼", 512, 512, 0.5, 0.961],
  "gear/buckler": ["둥근 방패", 512, 512, 0.5, 0.961],
  "gear/lunch": ["든든 도시락", 512, 512, 0.5, 0.961],
  "gear/helmet": ["안전모", 512, 512, 0.5, 0.961],
  "gear/banner": ["응원 깃발", 512, 512, 0.5, 0.961],
  "gear/scope": ["망원경", 512, 512, 0.5, 0.961],
  "gear/bag": ["구급 가방", 512, 512, 0.5, 0.961],
  "gear/medal": ["별 훈장", 512, 512, 0.5, 0.961],
  "land/gate-wood": ["나무 울타리 마을의 통나무 성문", 512, 512, 0.5, 0.961],
  "land/tower-wood": ["나무로 엮은 작은 망루", 512, 512, 0.5, 0.961],
  "land/gate-stone": ["나무 문과 깃발", 512, 512, 0.5, 0.961],
  "land/tower-stone": ["돌로 쌓은 네모난 모서리 망루", 512, 512, 0.5, 0.961],
  "land/palm": ["사막의 야자수", 512, 512, 0.5, 0.961],
  "land/snowpine": ["눈이 소복이 쌓인 소나무", 512, 512, 0.5, 0.961],
  "land/crystal": ["보라색 수정 무리", 512, 512, 0.5, 0.961],
  "land/olive": ["은빛 잎의 올리브나무", 512, 512, 0.5, 0.961],
  "land/hill": ["꼭대기에 눈이 조금 있는 푸른 산", 512, 512, 0.5, 0.961],
  "land/dune": ["부드러운 모래 언덕과 바위", 512, 512, 0.5, 0.961],
  "land/snowmount": ["얼음과 눈으로 덮인 설산", 512, 512, 0.5, 0.961],
  "land/crystalhill": ["보라색 수정이 박힌 바위산", 512, 512, 0.5, 0.961],
  "land/lake": ["둥근 모래 둘레가 있는 맑은 호수", 512, 512, 0.5, 0.961],
  "land/mine": ["보라색 수정이 반짝이는 광산 입구", 512, 512, 0.5, 0.961],
  "land/ruin": ["하얀 돌기둥이 남은 옛 유적", 512, 512, 0.5, 0.961],
  "land/boat": ["돛단배", 512, 512, 0.5, 0.961],
  "monument/1": ["둥근 돌 받침과 낮은 1층", 512, 512, 0.5, 0.961],
  "monument/2": ["돌탑 3층", 512, 512, 0.5, 0.961],
  "monument/3": ["금색 띠를 두른 돌탑 5층", 512, 512, 0.5, 0.961],
  "monument/4": ["꼭대기에 황금 별이 빛나는 7층 완성탑", 512, 512, 0.5, 0.961]
};

// 필요할 때 불러오는 그림. 나머지는 처음에 모두 불러옵니다.
const LATER = /^(home|land|monument|gear)\//;
// 움직이는 그림: 한 장에 네 칸(왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래). [파일, 칸마다 머무는 시간(ms), 게임 한 칸에 대한 크기]
// 발은 칸의 (256, 466)이나 네 번째 숫자의 높이에 있고, 먹구름 말고는 모두 오른쪽을 봅니다.
const MOTION = {
  'farmer': ['sheet/04', [360, 240, 105, 250], 1.8],
  'scholar': ['sheet/06', [600, 250, 450, 650], 1.4],
  'walk-hanul': ['sheet/07', [145, 115, 145, 115], 1.4],
  'walk-solar': ['sheet/19', [145, 115, 145, 115], 1.4],
  'walk-athena': ['sheet/20', [145, 115, 145, 115], 1.4],
  'walk-nordic': ['sheet/21', [145, 115, 145, 115], 1.4],
  'walk-terra': ['sheet/22', [145, 115, 145, 115], 1.4],
  'guard0': ['sheet/23', [500, 240, 145, 290], 2.1],
  'guard1': ['sheet/05', [500, 240, 145, 290], 2.1],
  'guard2': ['sheet/24', [500, 240, 145, 290], 2.1],
  'guard3': ['sheet/25', [500, 240, 145, 290], 2.1],
  'guard4': ['sheet/26', [500, 240, 145, 290], 2.1],
  'guard5': ['sheet/27', [500, 240, 145, 290], 2.1],
  'rush1': ['sheet/28', [500, 240, 145, 290], 2.1],
  'rush2': ['sheet/29', [500, 240, 145, 290], 2.1],
  'rush3': ['sheet/46', [440, 180, 200, 330], 1.86, 474],
  'rush4': ['sheet/47', [440, 180, 200, 330], 1.86, 474],
  'rush5': ['sheet/30', [500, 240, 145, 290], 2.1],
  'bow1': ['sheet/31', [480, 320, 140, 360], 2.1],
  'bow2': ['sheet/32', [480, 320, 140, 360], 2.1],
  'bow3': ['sheet/48', [460, 340, 180, 350], 1.86, 474],
  'bow4': ['sheet/49', [460, 340, 180, 350], 1.86, 474],
  'bow5': ['sheet/33', [480, 320, 140, 360], 2.1],
  // 자라면서 바뀌는 일꾼. 3은 산업과 현대, 5는 미래의 모습입니다.
  'farmer3': ['sheet/50', [460, 290, 370, 540], 1.56, 474],
  'farmer5': ['sheet/51', [460, 290, 370, 540], 1.56, 474],
  'scholar3': ['sheet/52', [550, 490, 540, 600], 1.57, 474],
  'scholar5': ['sheet/53', [550, 490, 540, 600], 1.57, 474],
  'tech3': ['sheet/54', [450, 260, 300, 510], 1.57, 474],
  'tech5': ['sheet/55', [450, 260, 300, 510], 1.57, 474],
  // 조수와 선생님. go는 걷기, hi는 서기(0), 손 흔들기(1), 뛰어오르기(2), 착지(3)입니다. 걷기 그림이 조금 커서 0.9로 맞춥니다. 발은 (256, 474).
  'go-hanul': ['sheet/34', [170, 110, 170, 110], .9, 474],
  'hi-hanul': ['sheet/39', [650, 350, 290, 370], 1, 474],
  'go-solar': ['sheet/35', [170, 110, 170, 110], .9, 474],
  'hi-solar': ['sheet/40', [650, 350, 290, 370], 1, 474],
  'go-athena': ['sheet/36', [170, 110, 170, 110], .9, 474],
  'hi-athena': ['sheet/41', [650, 350, 290, 370], 1, 474],
  'go-nordic': ['sheet/37', [170, 110, 170, 110], .9, 474],
  'hi-nordic': ['sheet/42', [650, 350, 290, 370], 1, 474],
  'go-terra': ['sheet/38', [170, 110, 170, 110], .9, 474],
  'hi-terra': ['sheet/43', [650, 350, 290, 370], 1, 474],
  'go-teacher': ['sheet/44', [170, 110, 170, 110], 1, 474],
  'hi-teacher': ['sheet/45', [650, 350, 290, 370], 1, 474],
  // 마을과 바다에서 계속 움직이는 것
  'fire': ['sheet/77', [180, 150, 160, 150], 2.92, 476],
  'mill': ['sheet/78', [165, 165, 165, 165], 2.95, 476],
  'boat': ['sheet/79', [460, 460, 460, 460], .56, 476],
  // 결전의 먹구름. 왼쪽을 봅니다. 이름만 있으면 움직이기, -act는 힘 모으기(0), 때리기(1), 맞기(2), 흩어지기(3)입니다.
  'small': ['sheet/58', [310, 170, 260, 210], 1.32, 412],
  'small-act': ['sheet/59', [380, 240, 340, 450], 1.32, 412],
  'wind': ['sheet/60', [310, 180, 210, 220], 1.6, 372],
  'wind-act': ['sheet/61', [390, 320, 360, 450], 1.6, 372],
  'big': ['sheet/62', [450, 230, 310, 260], 1.68, 450],
  'big-act': ['sheet/63', [400, 280, 350, 450], 1.68, 450],
  // 대장. -act는 떠오르기, 가장 높이, 내려찍기, 일어나기. -down은 맞기(0)와 물러가기(0~3)입니다.
  'boss': ['sheet/64', [560, 320, 320, 440], 2.9, 462],
  'boss-act': ['sheet/65', [240, 380, 190, 360], 2.9, 462],
  'boss-down': ['sheet/66', [320, 400, 440, 550], 2.9, 462],
  // 결전의 물건과 효과. nest, chest는 차례로 움직이고 나머지는 한 칸씩 골라 씁니다.
  'nest': ['sheet/67', [180, 180, 180, 180], 2.5, 300],
  'chest': ['sheet/68', [700, 200, 300, 1000], 1.25, 474],
  'gem': ['sheet/69', [650, 540, 540, 850], 1.15, 474], // 0 막 캠 ~ 3 다 자람
  'gate': ['sheet/70', [700, 600, 600, 850], 2, 474], // 0 튼튼함 ~ 3 무너짐
  'flags': ['sheet/71', [320, 320, 320, 320], 1, 474], // 0, 1 우리 편, 2, 3 선생님 편
  'fx': ['sheet/72', [420, 420, 420, 420], 1, 256], // 맞음, 막음, 먼지, 승리
  'skill': ['sheet/73', [420, 420, 420, 420], 1, 256], // 번개, 바람, 충격파, 위험
  'shot': ['sheet/74', [420, 420, 420, 420], 1, 256], // 화살, 별빛 탄, 힘 카드, 보물 자리
};
const HAVE = new Set(["buddy/hanul", "building/farm", "building/fire", "building/hut", "building/lab", "building/library", "building/temple", "building/well", "decor/cherry", "decor/flag", "decor/flowers", "decor/pine", "hall/ancient", "hall/stone", "home/hanul0", "home/hanul1", "home/hanul2", "home/hanul3", "land/gate-stone", "land/gate-wood", "land/hill", "land/tower-stone", "land/tower-wood", "sheet/04", "sheet/05", "sheet/06", "sheet/07", "sheet/23", "sheet/34", "sheet/39", "sheet/77", "tech/field", "tech/gather", "tech/gear", "tech/guard", "tech/horse", "tech/law", "tech/metal", "tech/scout", "tech/signal", "tech/stone", "tech/water", "tech/wheel", "tech/worldlib", "tech/writing"]);
// 게임 규칙 데이터. 비용과 능력치를 바꾸려면 이 파일만 고치면 됩니다.
// [기획서] 표시는 기획서 MVP 3.0의 값, [기존 게임] 표시는 ChatGPT로 만든 버전에서 가져온 값,
// [제안] 표시는 새로 정한 값입니다.

// [기획서] 시대와 누적 성장 기준
const ERAS = [
  { name: '석기시대', at: 0, hall: 'stone', guard: 'village' },
  { name: '고대 문명', at: 240, hall: 'ancient', guard: 'shield' },
  { name: '중세시대', at: 500, hall: 'medieval', guard: 'castle' },
  { name: '산업시대', at: 850, hall: 'industrial', guard: 'engineer' },
  { name: '현대시대', at: 1250, hall: 'modern', guard: 'radar' },
  { name: '미래시대', at: 1800, hall: 'future', guard: 'robot' },
];

const START_POINTS = 120; // [기획서]
const WEEK_GOAL = 30;     // [기획서] 주간 공부 목표
const CUP_NEED = 15;      // 주간 대회 참가 기준의 최댓값. 이번 주에 할 공부의 절반을 하면 됩니다(cupNeed). 기획서는 23개
const MAX_TURN = 10;      // [기획서]

// [기획서] 미션 보상. study 항목만 주간 공부 달성률에 들어갑니다.
// by: 'me'는 학생이 일정에서 고르는 과목, 'teacher'는 선생님이 내 줄 때만 나오는 공부입니다. 독서는 언제든 더 할 수 있습니다.
const MISSIONS = [
  { id: 'attend', name: '출석하기', p: 10, kind: 'attend', art: 'decor/flag' },
  { id: 'math', name: '수학', p: 30, kind: 'study', by: 'me', art: 'tech/gear' },
  { id: 'english', name: '영어', p: 30, kind: 'study', by: 'me', art: 'tech/worldlib' },
  { id: 'korean', name: '국어', p: 30, kind: 'study', by: 'me', art: 'tech/writing' },
  { id: 'ebs', name: 'EBS 및 탐구', p: 30, kind: 'study', by: 'teacher', art: 'tech/compass' },
  { id: 'reading', name: '독서', p: 20, kind: 'study', art: 'building/library' },
  { id: 'review', name: '숙제·오답 복습', p: 20, kind: 'study', by: 'teacher', art: 'tech/paper' },
  { id: 'wake', name: '스스로 일어나기', p: 10, kind: 'habit', art: 'tech/signal' },
  { id: 'desk', name: '책상 정리', p: 10, kind: 'habit', art: 'tech/gather' },
  { id: 'pack', name: '내일 준비물 챙기기', p: 10, kind: 'habit', art: 'tech/rescue' },
];

// 마음 온도. 높고 낮음에 좋고 나쁨이 없도록 날씨처럼 부르고, 점수나 보상과 연결하지 않습니다.
const MOODS = [[0, '꽁꽁 얼었어요'], [20, '서늘해요'], [40, '포근해요'], [60, '따뜻해요'], [80, '뜨거워요']];
const MOOD_WHY = [['study', '공부'], ['friend', '친구'], ['family', '가족'], ['body', '몸 상태'], ['play', '놀이'], ['etc', '다른 일']];

// 선생님 섬의 이름과 소개. 여기만 고치면 화면 전체가 바뀝니다.
const TEACHER_ISLE = '아스테리아';
const TEACHER_ISLE_LINE = '별의 씨앗이 문명으로 자라는 섬';

// 종족 특성은 [초등 문명게임 기획안] 03장과 디자인 리뉴얼안. 종족에 따른 점수 차이는 없습니다.
const TRIBES = [
  { id: 'solar', name: '솔라족', title: '태양의 건축가', buddy: '해롱이', land: '사막과 오아시스', good: ['건축', '수학', '자원 생산'], line: '한 번 시작한 일은 끝까지! 커다란 피라미드도 벽돌 하나부터 쌓아요.', model: '고대 이집트' },
  { id: 'athena', name: '아테나족', title: '지혜의 탐구자', buddy: '루', land: '푸른 지중해 해안', good: ['독서', '철학', '연구'], line: '왜 그럴까? 궁금한 게 생기면 책을 펴고 끝까지 알아봐요.', model: '고대 그리스' },
  { id: 'hanul', name: '한울족', title: '창조의 발명가', buddy: '봄이', land: '산과 폭포, 벚꽃 계곡', good: ['언어', '발명', '문화'], line: '한글도 측우기도 우리가! 모두에게 도움이 되는 것을 만들어요.', model: '우리나라 조선' },
  { id: 'nordic', name: '노르딕족', title: '개척의 탐험가', buddy: '설이', land: '설산과 오로라', good: ['탐험', '개척', '도전'], line: '눈보라가 불어도 괜찮아! 아무도 가 보지 않은 바다로 떠나요.', model: '북유럽' },
  { id: 'terra', name: '테라족', title: '미래의 과학자', buddy: '토리', land: '수정 광산과 빛나는 숲', good: ['과학', '공학', '기술 연구'], line: '실험은 틀려도 재미있어! 신비한 수정으로 새 기술을 찾아요.', model: '미래 과학 문명' },
];

// 건설비는 [기존 게임]. 연구소의 필요 기술만 중세시대에 지을 수 있도록 나침반으로 바꿨습니다 [제안]
const BUILDINGS = [
  { id: 'farm', max: 3, zone: 'farm', era: 0, cost: 90, desc: '농부가 곡식을 길러요.', pair: '우물이 있으면 수비대 체력 +3' },
  { id: 'fire', max: 2, zone: 'life', era: 0, cost: 40, desc: '주민들이 불가에 모여 이야기를 나눠요.' },
  { id: 'hut', max: 3, zone: 'life', era: 0, cost: 60, desc: '주민들이 모여 사는 집이에요.' },
  { id: 'well', max: 2, zone: 'farm', era: 0, cost: 110, desc: '농장에 맑은 물을 대요.', pair: '농장이 있으면 수비대 체력 +3' },
  { id: 'library', max: 2, zone: 'study', era: 1, cost: 150, need: 'writing', desc: '연구원이 책을 읽고 기록해요.' },
  { id: 'temple', max: 1, zone: 'study', era: 1, cost: 180, desc: '마을의 역사를 기리는 신전이에요.' },
  { id: 'wall', max: 1, zone: 'guard', era: 1, cost: 220, need: 'metal', desc: '수비대가 머물며 마을을 지켜요.', effect: '방어 +2', pair: '연구소가 있으면 공격 +1' },
  { id: 'mill', max: 2, zone: 'farm', era: 2, cost: 240, need: 'metal', desc: '바람의 힘으로 곡식을 빻아요.' },
  { id: 'lab', max: 2, zone: 'study', era: 2, cost: 300, need: 'compass', desc: '연구원이 새로운 것을 발명해요.', pair: '수호 요새가 있으면 공격 +1' },
  { id: 'train', max: 2, zone: 'out', era: 3, cost: 370, need: 'steam', desc: '먼 마을까지 물건을 실어 날라요.' },
  { id: 'power', max: 1, zone: 'out', era: 4, cost: 480, need: 'energy', desc: '온 마을에 밤낮으로 전기를 보내요.' },
  { id: 'rocket', max: 1, zone: 'out', era: 5, cost: 650, need: 'ai', desc: '우주에서 지구를 관찰해요.' },
  // 수비대 건물 [제안]
  { id: 'beacon', max: 1, zone: 'guard', era: 0, cost: 70, need: 'signal', name: '봉화대', desc: '불빛으로 위험을 미리 알려요.', effect: '체력 +2' },
  { id: 'smith', max: 1, zone: 'guard', era: 1, cost: 160, need: 'metal', name: '대장간', desc: '도구를 단단하게 두드려요.', effect: '공격 +1' },
  { id: 'stable', max: 1, zone: 'guard', era: 1, cost: 150, need: 'horse', name: '기마 훈련소', desc: '말과 함께 빠르게 달려요.', effect: '특수 공격 +1' },
  { id: 'rampart', max: 1, zone: 'guard', era: 2, cost: 220, need: 'fort', name: '성벽 망루', desc: '높은 곳에서 마을을 살펴요.', effect: '방어 +1' },
  { id: 'depot', max: 1, zone: 'guard', era: 3, cost: 260, need: 'supply', name: '보급소', desc: '필요한 물건을 가득 쌓아 둬요.', effect: '체력 +3' },
  { id: 'tower', max: 1, zone: 'guard', era: 4, cost: 320, need: 'radio', name: '통신탑', desc: '수비대가 서로 바로 연락해요.', effect: '체력 +4' },
  { id: 'hangar', max: 1, zone: 'guard', era: 5, cost: 450, need: 'robot', name: '로봇 격납고', desc: '로봇 친구들이 쉬고 정비해요.', effect: '공격 +1' },
];

// 마을 사람 [사용자 확정 2026-12-28]. from은 나오는 건물, techs는 1~5단계로 자라는 연구, looks는 단계마다의 그림입니다.
// 기술자는 산업시대부터 나와서 1, 2단계가 없습니다.
const JOBS = [
  { id: 'guard', name: '수비대', line: '마을을 지켜요', from: ['wall'], techs: ['guard', 'fort', 'engineer', 'radar', 'robot'], looks: ['guard1', 'guard2', 'guard3', 'guard4', 'guard5'] },
  { id: 'rush', name: '돌격대', line: '앞으로 나가 공격해요', from: ['stable'], techs: ['horse', 'supply', 'rescue', 'air', 'shield'], looks: ['rush1', 'rush2', 'rush3', 'rush4', 'rush5'] },
  { id: 'bow', name: '궁수대', line: '멀리서 공격해요', from: ['rampart'], techs: ['horse', 'supply', 'rescue', 'air', 'shield'], looks: ['bow1', 'bow2', 'bow3', 'bow4', 'bow5'] },
  { id: 'farmer', name: '농부', line: '곡식을 길러요', from: ['farm', 'mill'], techs: ['water', 'gear', 'steam', 'energy', 'ai'], looks: ['farmer', 'farmer', 'farmer3', 'farmer3', 'farmer5'] },
  { id: 'scholar', name: '연구원', line: '새 기술을 찾아요', from: ['library', 'lab'], techs: ['writing', 'print', 'school', 'net', 'ai'], looks: ['scholar', 'scholar', 'scholar3', 'scholar3', 'scholar5'] },
  { id: 'tech', name: '기술자', line: '기계를 고쳐요', from: ['train', 'power', 'rocket'], techs: [null, null, 'steam', 'energy', 'ai'], looks: [null, null, 'tech3', 'tech3', 'tech5'] },
];
// 건물에서 일할 주민의 수. 여기 없는 건물은 주민이 없어도 됩니다.
const CREW = { farm: 1, mill: 1, library: 1, lab: 1, wall: 2, stable: 2, rampart: 2, train: 1, power: 1, rocket: 1 };
const HUT_PEOPLE = 4; // 오두막 한 채에 사는 주민 [사용자 확정]
const HALL_PEOPLE = 2; // 본부에 사는 주민. 시대마다 한 명씩 늘어납니다.

// 수비대 장비 [제안]. 단계마다 [시대, 비용]이고, 한 단계마다 stat이 add만큼 좋아집니다.
// look은 1~5단계의 [이름, 그림]입니다. 능력치는 그대로이고 모습만 시대에 맞춰 바뀝니다.
const GEARS = [
  { id: 'axe', look: [['튼튼 도끼', 'gear/axe'], ['강철 도끼', 'gear/atk2'], ['톱니 망치', 'gear/atk3'], ['튼튼 망치', 'gear/atk4'], ['별빛 망치', 'gear/atk5']], stat: 'atk', add: 1, effect: '공격 +1', lv: [[0, 60], [2, 150], [4, 280]] },
  { id: 'buckler', look: [['둥근 방패', 'gear/buckler'], ['기사 방패', 'gear/def2'], ['톱니 방패', 'gear/def3'], ['투명 방패', 'gear/def4'], ['별빛 방패', 'gear/def5']], stat: 'def', add: 1, effect: '방어 +1', lv: [[0, 60], [2, 150], [4, 280]] },
  { id: 'lunch', name: '든든 도시락', art: 'gear/lunch', stat: 'hp', add: 1, effect: '체력 +1', lv: [[0, 30], [1, 60], [2, 100]] },
  { id: 'helmet', name: '안전모', art: 'gear/helmet', stat: 'hp', add: 2, effect: '체력 +2', lv: [[1, 80], [3, 160], [5, 280]] },
  { id: 'banner', name: '응원 깃발', art: 'gear/banner', stat: 'special', add: 1, effect: '특수 공격 +1', lv: [[1, 80], [3, 160], [5, 280]] },
  { id: 'scope', name: '망원경', art: 'gear/scope', stat: 'dodge', add: 2, effect: '처음 맞는 피해 -2', lv: [[1, 70], [2, 120], [3, 180]] },
  { id: 'bag', name: '구급 가방', art: 'gear/bag', stat: 'heal', add: 1, effect: '방어할 때 체력 1 회복', lv: [[2, 140], [4, 260]] },
];

// 비용은 [기획서]. 성벽 공학의 선행 기술(정찰·방패 대형·바퀴·금속 가공)도 [기획서],
// 나머지 선행 관계(pre)는 [기존 게임]이며 궤도 도시·로봇 수비대·별빛 보호막만 [제안]
const TECHS = [
  { id: 'gather', era: 0, area: 0, cost: 20, desc: '숲에서 먹을거리를 찾아 모아요.' },
  { id: 'field', era: 0, area: 0, cost: 35, pre: ['gather'], desc: '씨앗을 심고 가꿔서 거둬요.' },
  { id: 'stone', era: 0, area: 1, cost: 25, desc: '돌을 다듬어 도구를 만들어요.' },
  { id: 'wheel', era: 0, area: 1, cost: 60, desc: '무거운 짐을 굴려서 옮겨요.' },
  { id: 'scout', era: 0, area: 2, cost: 30, desc: '주변을 살펴 안전한 길을 찾아요.', effect: '방패 대형을 여는 연구' },
  { id: 'signal', era: 0, area: 2, cost: 40, desc: '불과 연기로 멀리 소식을 보내요.', effect: '기마 정찰을 여는 연구' },

  { id: 'writing', era: 1, area: 0, cost: 80, pre: ['field'], desc: '생각과 약속을 글로 남겨요.' },
  { id: 'law', era: 1, area: 0, cost: 60, pre: ['writing'], desc: '함께 지킬 규칙을 정해요.' },
  { id: 'metal', era: 1, area: 1, cost: 100, pre: ['wheel'], desc: '금속을 달구어 단단한 도구를 만들어요.' },
  { id: 'water', era: 1, area: 1, cost: 65, pre: ['field', 'wheel'], desc: '먼 곳의 물을 마을까지 끌어와요.' },
  { id: 'guard', era: 1, area: 2, cost: 50, pre: ['scout'], desc: '방패를 나란히 맞대어 서로 지켜요.', effect: '방어 +1' },
  { id: 'horse', era: 1, area: 2, cost: 60, pre: ['signal'], desc: '말을 타고 빠르게 소식을 전해요.', effect: '일반 공격 +1' },

  { id: 'paper', era: 2, area: 0, cost: 80, pre: ['writing'], desc: '가볍고 오래가는 종이를 만들어요.' },
  { id: 'print', era: 2, area: 0, cost: 100, pre: ['paper'], desc: '같은 책을 여러 권 찍어 나눠요.' },
  { id: 'gear', era: 2, area: 1, cost: 90, pre: ['metal'], desc: '톱니가 맞물려 힘을 전해요.' },
  { id: 'compass', era: 2, area: 1, cost: 90, pre: ['water'], desc: '바다에서도 방향을 알 수 있어요.' },
  { id: 'fort', era: 2, area: 2, cost: 90, pre: ['guard', 'metal'], desc: '튼튼한 성벽을 쌓는 방법이에요.', effect: '최대 체력 +4' },
  { id: 'supply', era: 2, area: 2, cost: 95, pre: ['horse', 'compass'], desc: '필요한 물건을 제때 날라요.', effect: '시작 기력 +1' },

  { id: 'post', era: 3, area: 0, cost: 100, pre: ['print'], desc: '편지로 먼 마을과 이어져요.' },
  { id: 'school', era: 3, area: 0, cost: 125, pre: ['post', 'law'], desc: '누구나 다닐 수 있는 학교예요.' },
  { id: 'steam', era: 3, area: 1, cost: 160, pre: ['gear'], desc: '끓는 물의 힘으로 기계를 움직여요.' },
  { id: 'dynamite', era: 3, area: 1, cost: 180, pre: ['steam'], desc: '산을 뚫어 길과 터널을 만들어요.' },
  { id: 'engineer', era: 3, area: 2, cost: 120, pre: ['fort', 'steam'], desc: '다리와 길을 고치는 전문가들이에요.', effect: '공격 +1' },
  { id: 'rescue', era: 3, area: 2, cost: 130, pre: ['supply'], desc: '다친 친구를 빠르게 도와요.', effect: '방어할 때 체력 1 회복' },

  { id: 'radio', era: 4, area: 0, cost: 145, pre: ['post'], desc: '선 없이도 목소리를 보내요.' },
  { id: 'net', era: 4, area: 0, cost: 170, pre: ['radio', 'chip'], desc: '전 세계의 지식이 이어져요.' },
  { id: 'energy', era: 4, area: 1, cost: 230, pre: ['steam'], desc: '큰 에너지를 안전하게 다뤄요.' },
  { id: 'chip', era: 4, area: 1, cost: 185, pre: ['energy'], desc: '작은 칩이 빠르게 계산해요.' },
  { id: 'radar', era: 4, area: 2, cost: 165, pre: ['engineer', 'radio'], desc: '전파로 멀리 있는 것을 찾아요.', effect: '최대 체력 +4' },
  { id: 'air', era: 4, area: 2, cost: 185, pre: ['rescue', 'energy'], desc: '하늘에서 구조와 수비를 도와요.', effect: '특수 공격 +2' },

  { id: 'archive', era: 5, area: 0, cost: 195, pre: ['net', 'school'], desc: '모든 배움을 안전하게 보관해요.' },
  { id: 'worldlib', era: 5, area: 0, cost: 230, pre: ['archive'], desc: '세계의 책을 함께 읽어요.' },
  { id: 'ai', era: 5, area: 1, cost: 300, pre: ['chip', 'net'], desc: '똑똑한 로봇과 우주를 탐험해요.' },
  { id: 'orbit', era: 5, area: 1, cost: 260, pre: ['ai'], desc: '우주에 떠 있는 도시를 세워요.' },
  { id: 'robot', era: 5, area: 2, cost: 230, pre: ['radar', 'ai'], desc: '로봇 친구가 마을을 지켜요.', effect: '공격 +1' },
  { id: 'shield', era: 5, area: 2, cost: 260, pre: ['air', 'archive'], desc: '별빛으로 온 마을을 감싸요.', effect: '방어 +1' },
];
const AREAS = ['생활·문화', '과학·산업', '군사·방어'];

// 능력치와 행동 순서는 [기획서]. 마을 모습과 대회 기본 점수(cup)는 [제안]
const FRIENDS = [
  { id: 'snow', name: '눈꽃용사', tribe: 'nordic', era: 0, hp: 26, atk: 5, def: 4, order: ['atk', 'def', 'atk'], cup: 50, line: '우리 마을 모닥불은 언제나 따뜻해!',
    town: ['fire', 'hut', 'farm'] },
  { id: 'sun', name: '햇살왕', tribe: 'solar', era: 1, hp: 29, atk: 6, def: 4, order: ['atk', 'atk', 'def'], cup: 57, line: '피라미드 꼭대기에서 해돋이를 봤어!',
    town: ['farm', 'well', 'library', 'temple', 'hut', 'smith'] },
  { id: 'moon', name: '달빛별', tribe: 'athena', era: 2, hp: 32, atk: 6, def: 5, order: ['def', 'atk', 'atk'], cup: 63, line: '밤마다 연구소에서 별자리를 기록해.',
    town: ['mill', 'lab', 'wall', 'library', 'farm', 'well', 'stable'] },
  { id: 'star', name: '별빛탐험가', tribe: 'terra', era: 3, hp: 35, atk: 7, def: 5, order: ['atk', 'atk', 'atk', 'def'], cup: 69, line: '기차를 타고 새로운 땅을 찾는 중이야!',
    town: ['train', 'wall', 'mill', 'lab', 'library', 'temple', 'farm', 'smith', 'rampart'] },
];

// 주간 대회의 선택 전략 [제안]. 선택지: [행동, 관련 기술, 알맞은 정도(2~4점), 이유]
const EVENTS = [
  { q: '비가 오지 않아 밭이 말라 가요.', c: [['물길을 만들어 물을 끌어온다', 'water', 4, '원인인 물 부족을 바로 해결했어요.'], ['물을 아껴 쓰는 규칙을 정한다', 'law', 3, '남은 물을 오래 쓸 수 있어요.'], ['망원경으로 비구름을 찾는다', 'scout', 2, '구름을 찾아도 비가 올지는 몰라요.']] },
  { q: '옆 마을에서 다친 사람이 생겼대요.', c: [['구조대를 보낸다', 'rescue', 4, '도움이 필요한 사람에게 바로 갔어요.'], ['필요한 물건을 수레로 보낸다', 'supply', 3, '치료에 쓸 물건이 도착했어요.'], ['위로 편지를 쓴다', 'post', 2, '마음은 전했지만 치료는 늦어졌어요.']] },
  { q: '친구들이 서로 먼저 놀이터를 쓰겠다고 다퉈요.', c: [['모두 함께 규칙을 만든다', 'law', 4, '함께 정한 약속은 오래 지켜져요.'], ['이용 시간표를 적어 붙인다', 'writing', 3, '차례를 누구나 볼 수 있어요.'], ['수비대가 놀이터를 지킨다', 'guard', 2, '다툼은 멈췄지만 이유는 남았어요.']] },
  { q: '중요한 책이 한 권뿐이라 모두 읽기 어려워요.', c: [['책을 여러 권 인쇄한다', 'print', 4, '모두가 자기 책을 갖게 됐어요.'], ['종이에 나누어 옮겨 적는다', 'paper', 3, '느리지만 책이 늘어났어요.'], ['책을 창고에 안전하게 둔다', 'metal', 2, '책은 안전하지만 읽을 수 없어요.']] },
  { q: '안개가 짙어서 배가 길을 잃었어요.', c: [['봉화를 피워 위치를 알린다', 'signal', 4, '불빛을 보고 배가 돌아왔어요.'], ['나침반으로 방향을 찾게 한다', 'compass', 3, '방향은 알지만 항구가 안 보여요.'], ['말을 타고 바닷가를 달린다', 'horse', 2, '바다까지는 갈 수 없었어요.']] },
  { q: '무거운 돌을 언덕 위로 옮겨야 해요.', c: [['바퀴 달린 수레에 싣는다', 'wheel', 4, '적은 힘으로 옮길 수 있어요.'], ['돌을 작게 나누어 나른다', 'stone', 3, '여러 번 오가야 하지만 가능해요.'], ['먹을거리를 모아 힘을 낸다', 'gather', 2, '힘은 나지만 돌은 여전히 무거워요.']] },
  { q: '겨울에 먹을 음식이 모자랄 것 같아요.', c: [['봄에 심을 씨앗과 밭을 준비한다', 'field', 3, '다음 해는 든든하지만 당장은 부족해요.'], ['가을에 미리 모아 창고에 쌓는다', 'gather', 4, '겨울이 오기 전에 준비를 마쳤어요.'], ['높은 성벽을 쌓는다', 'fort', 2, '성벽은 음식을 늘려 주지 않아요.']] },
  { q: '먼 도시의 친구와 함께 숙제를 하고 싶어요.', c: [['무선 통신으로 이야기한다', 'radio', 4, '바로 묻고 답할 수 있어요.'], ['편지를 주고받는다', 'post', 3, '며칠 걸리지만 생각을 나눴어요.'], ['깃발을 흔들어 신호를 보낸다', 'signal', 2, '숙제 내용을 전하기는 어려워요.']] },
];

// 하루 공부 6개를 모두 마치면 하루 한 번 겨루는 선생님 문명 [사용자 요청, 능력치는 제안]
// 능력치는 아이의 시대와 수비대에 맞춰 늘어나므로 어느 시대에서도 겨룰 만합니다.
// 늦게 합류하는 예시 친구 [제안]. 빈 지역에 한 명씩 들어오고, 그때마다 대륙 옆에 새 지역이 붙습니다.
const NEWCOMERS = [
  { id: 'dandelion', name: '민들레왕', tribe: 'hanul', cup: 44, line: '늦게 왔지만 우리 도시도 금방 자랄 거야!' },
  { id: 'pebble', name: '조약돌대장', tribe: 'solar', cup: 46, line: '작은 돌부터 하나씩 쌓는 중이야!' },
  { id: 'wave', name: '파도소리', tribe: 'athena', cup: 45, line: '바닷가에서 책을 읽으면 정말 좋아.' },
  { id: 'polar', name: '북극별', tribe: 'nordic', cup: 43, line: '눈길에 첫 발자국을 찍었어!' },
  { id: 'comet', name: '꼬마혜성', tribe: 'terra', cup: 47, line: '수정에서 반짝이는 소리가 나!' },
  { id: 'maple', name: '단풍잎', tribe: 'hanul', cup: 44, line: '뒷산에 나무를 잔뜩 심을 거야.' },
].map(f => ({ era: 0, hp: 24, atk: 5, def: 4, order: ['atk', 'def', 'atk'], town: ['fire', 'hut'], late: true, ...f }));

// 도시의 구역과 건물 터 [제안]. 숫자는 터의 한가운데 자리이며, 도시 한가운데는 (12, 12)입니다.
const ZONES = [
  { id: 'study', name: '연구 구역', at: [5, 5], lots: [[6.4, 3], [3, 6.4], [3, 3], [9.7, 3.2], [3.2, 9.7]] },
  { id: 'guard', name: '훈련 구역', at: [19.6, 10], lots: [[13.9, 3.4], [16.4, 3.4], [18.9, 3.4], [21.4, 3.4], [24.1, 2.9], [24.1, 5.3], [24.1, 7.7], [24.1, 10.1]] },
  { id: 'life', name: '생활 구역', at: [5.2, 24.4], lots: [[7, 15], [3.4, 15], [7, 18.6], [3.4, 18.6], [3.4, 22]] },
  { id: 'farm', name: '농사 구역', at: [20.4, 20.4], lots: [[18.4, 15], [15, 18.4], [18.4, 18.4], [22, 15], [15, 22], [22, 18.4], [18.4, 22]] },
  { id: 'out', name: '성문 밖', at: [29, 12], era: 3, lots: [[27.6, 8.2], [27.6, 16], [27.6, 4], [27.6, 20.2]] },
];

// 대륙과 땅 넓히기 [제안]
const PLOT_COST = 150;      // 누적 성장이 이만큼 늘 때마다 개척 깃발 하나
const LATE_COST = 75;       // 늦게 온 문명은 고향 땅을 다 채울 때까지 이만큼마다 하나
const HOME_PLOTS = 12;      // 다른 문명이 가질 수 없는 고향 땅
const MIN_REGIONS = 6;      // 처음 대륙의 지역 수. 빈 지역은 언제나 하나 이상 남겨 둡니다.
const TOWER_TOP = 7;        // 합동 기념비의 층수
const PACE = { snow: 60, sun: 95, moon: 115, star: 140 }; // 예시 친구가 하루에 자라는 점수
const PACE_NEW = 110;
const LANDMARKS = [
  { id: 'wood', name: '울창한 숲' }, { id: 'bloom', name: '꽃밭' }, { id: 'peak', name: '높은 언덕' },
  { id: 'lake', name: '맑은 호수' }, { id: 'mine', name: '수정 광산' }, { id: 'ruin', name: '옛 문명의 유적' },
];
const GARDENS = [
  { id: 'flowers', name: '꽃밭', art: 'decor/flowers' }, { id: 'lighthouse', name: '작은 등대', art: 'decor/lighthouse' }, { id: 'flag', name: '축제 깃발', art: 'decor/flag' },
];

const TEACHER = { id: 'teacher', name: '박사숲 선생님', tribe: 'teacher', era: 5, hp: 24, atk: 5, def: 5, order: ['atk', 'def', 'atk', 'atk'], line: '오늘 공부를 모두 마친 문명의 주인님을 기다리고 있었어요.' };

// 종족 선택 전 종족 성향 질문 [제안]. 다섯 종족이 세 번씩 나오며 정답은 없습니다.
const QUIZ = [
  { q: '새 땅에 막 도착했어요. 무엇부터 할까요?', a: [['튼튼한 집을 지을 자리를 고른다', 'solar'], ['땅의 가장 먼 곳까지 걸어가 본다', 'nordic'], ['반짝이는 돌을 주워 관찰한다', 'terra']] },
  { q: '마을에 새 건물을 하나 선물 받는다면?', a: [['모든 책이 모인 대도서관', 'athena'], ['하늘에 닿을 듯한 피라미드', 'solar'], ['글자와 발명품을 만드는 집현전', 'hanul']] },
  { q: '어려운 문제를 만나면 나는?', a: [['책이나 자료에서 단서를 찾는다', 'athena'], ['안 해 본 방법으로 일단 도전한다', 'nordic'], ['여러 가지로 실험해 본다', 'terra']] },
  { q: '친구들과 놀 때 나는 주로?', a: [['새로운 놀이나 이야기를 만든다', 'hanul'], ['가 보지 않은 길로 친구들을 이끈다', 'nordic'], ['블록과 모래로 크게 쌓아 올린다', 'solar']] },
  { q: '먼 훗날, 내 문명은 어떻게 기억될까요?', a: [['우주까지 날아간 문명', 'terra'], ['가장 지혜로운 문명', 'athena'], ['아름다운 문화를 꽃피운 문명', 'hanul']] },
];
// 예시 친구는 성장 점수가 이만큼 늘 때마다 한 단계씩 훈련합니다 [제안]
const TRAIN_STEP = 400, TRAIN_TOP = 5;
const HELP_GOAL = 200, HELP_STEP = 10; // [기존 게임] 한 달 도움 200P면 지식등대 점등

// 주민이 "문명의 주인님"에게 하는 이야기. {n}은 도시 이름으로 바뀝니다.
const TALK = {
  farmer: ['문명의 주인님, 오늘은 밀이 한 뼘이나 자랐어요!', '주인님이 공부하시면 밭에도 힘이 나요.', '땀이 나지만 즐거워요. 곧 수확이에요!'],
  soldier: ['하나, 둘! 문명의 주인님을 위해 훈련 중입니다!', '방어 자세부터 다시! 도시는 저희가 지키겠습니다.', '군사 연구를 해 주시면 더 튼튼해질 거예요!'],
  scholar: ['문명의 주인님, 새로운 걸 알아낼 것 같아요!', '이 책 다음 장이 궁금해서 잠이 안 와요.', '다음에는 어떤 기술을 연구할까요?'],
  rush: ['돌격대, 준비됐어요! 맨 앞은 저희에게 맡기세요.', '오늘은 달리기를 열 바퀴나 했어요!'],
  bow: ['멀리 있는 과녁도 한 번에 맞힐 수 있어요!', '궁수대는 뒤에서 모두를 지켜 줘요.'],
  tech: ['기계가 잘 돌아가는지 살펴보는 중이에요.', '나사 하나까지 꼼꼼하게! 그래야 안전해요.'],
  water: ['맑은 물 왔어요! 밭에 물 주러 가는 길이에요.', '우물을 지어 주셔서 농사가 쉬워졌어요.'],
  villager: ['문명의 주인님, {n}에 살게 되어 기뻐요!', '오늘 밤에는 모두 모여 옛이야기를 들을 거예요.', '주인님, 오늘 하루는 어떠셨어요?'],
  allDone: ['오늘 공부를 모두 마치셨다면서요? 마을에 소문이 다 났어요!', '역시 우리 문명의 주인님! 모두 자랑스러워해요.'],
  some: ['벌써 공부를 시작하셨네요! 마을이 반짝반짝해졌어요.', '주인님이 하나 배울 때마다 우리 도시도 자라요.'],
  none: ['문명의 주인님, 오늘은 무엇을 배우실 거예요?', '쉬엄쉬엄 하셔도 돼요. 저희가 기다릴게요.'],
};

// 과목별 문명 능력 [초등 문명게임 기획안 05장]. 목표는 한 주에 다섯 번입니다.
const ABILITIES = [
  { id: 'math', name: '수리력', from: '수학', use: '건축과 생산' },
  { id: 'korean', name: '문해력', from: '국어', use: '교육과 기록' },
  { id: 'english', name: '외교력', from: '영어', use: '교역과 교류' },
  { id: 'ebs', name: '기술력', from: 'EBS 및 탐구', use: '발명과 에너지' },
  { id: 'reading', name: '문화력', from: '독서', use: '문화유산' },
  { id: 'review', name: '전략력', from: '숙제·오답 복습', use: '위기 대응' },
];
// 게임 규칙과 저장. 화면을 다루는 코드는 여기에 없습니다.
// 나중에 Firebase를 붙일 때는 아래 store만 바꾸면 됩니다.
const byId = (list, id) => list.find(x => x.id === id);
const nameOf = key => ASSETS[key][0];
// 건물의 이름과 그림. 전용 그림이 없는 건물은 다른 그림을 빌려 씁니다.
const houseArt = id => byId(BUILDINGS, id).art || 'building/' + id;
const houseName = id => byId(BUILDINGS, id).name || nameOf('building/' + id);
const PEOPLE = [...FRIENDS, ...NEWCOMERS]; // 예시 친구 모두

const store = {
  ok: true,
  m: {},
  get(k) { return this.m[k] ?? null; },
  set(k, v) { this.m[k] = JSON.parse(JSON.stringify(v)); this.ok = true; },
  del(k) { delete this.m[k]; },
};
const KEY = 'studia.civ.v1', TRIAL_KEY = 'studia.civ.trial.v1', PREF_KEY = 'studia.civ.pref.v1';

const pad = n => String(n).padStart(2, '0');
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const todayDate = s => addDays(new Date(), s.dayOffset || 0);
const today = s => dateKey(todayDate(s));
function weekDays(s) {
  const d = todayDate(s), monday = addDays(d, -((d.getDay() + 6) % 7));
  return [0, 1, 2, 3, 4, 5, 6].map(i => dateKey(addDays(monday, i)));
}

function newState(tribe, name) {
  const s = { v: 2, tribe, name, points: START_POINTS, growth: 0, techs: [], town: [], gear: {}, log: {}, days: {}, weeks: {}, months: {}, start: null, seen: null, plan: null, goal: null, cups: {}, teacher: {}, help: {}, record: { win: 0, draw: 0, lose: 0 }, lost: 0, tasks: [], did: [], moods: {} };
  s.start = s.seen = today(s); s.world = newWorld(s);
  return s;
}

// 저장 기록이나 백업 코드를 안전한 모양으로 정리합니다. 읽을 수 없으면 null.
function cleanState(o) {
  if (!o || typeof o !== 'object' || !byId(TRIBES, o.tribe)) return null;
  const num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const s = newState(o.tribe, String(o.name || '새싹왕').slice(0, 12));
  s.points = num(o.points); s.growth = num(o.growth);
  s.techs = TECHS.filter(t => Array.isArray(o.techs) && o.techs.includes(t.id)).map(t => t.id);
  // 터가 맞지 않는 건물(6x6칸 섬을 쓰던 첫 버전 기록)은 같은 구역의 빈터로 옮깁니다.
  for (const b of Array.isArray(o.town) ? o.town : []) {
    if (!b || !byId(BUILDINGS, b.id)) continue;
    // 수비대 건물은 종류마다 터가 하나씩이라, 예전에 겹쳐 지은 것은 건설비를 돌려줍니다.
    if (byId(BUILDINGS, b.id).zone === 'guard' && countOf(s, b.id)) { s.points += byId(BUILDINGS, b.id).cost; continue; }
    const spot = isFree(s, b.id, b.x, b.y) ? [b.x, b.y] : firstFree(s, b.id);
    if (spot) s.town.push({ id: b.id, x: spot[0], y: spot[1] });
    else s.points += byId(BUILDINGS, b.id).cost; // 자리가 모자라면 건설비를 돌려줍니다.
  }
  for (const g of GEARS) { const n = Math.min(g.lv.length, num(o.gear?.[g.id])); if (n) s.gear[g.id] = n; }
  for (const [k, v] of Object.entries(o.log || {}))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) s.log[k] = MISSIONS.filter(m => v.includes(m.id)).map(m => m.id);
  cleanRecords(s, o);
  for (const [k, v] of Object.entries(o.cups || {}))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && v) s.cups[k] = { score: num(v.score), rank: num(v.rank) };
  for (const [k, v] of Object.entries(o.teacher || {}))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && ['win', 'draw', 'lose'].includes(v)) s.teacher[k] = v;
  for (const [k, v] of Object.entries(o.help || {}))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) s.help[k] = PEOPLE.filter(f => v.includes(f.id)).map(f => f.id);
  for (const k of ['win', 'draw', 'lose']) s.record[k] = num(o.record?.[k]);
  s.lost = num(o.lost);
  if (Array.isArray(o.tasks)) s.tasks = o.tasks.filter(t => t && byId(MISSIONS, t.kind)?.by === 'teacher' && /^\d{4}-\d\d-\d\d$/.test(t.day)).map(t => ({ id: String(t.id), kind: t.kind, text: String(t.text || '').slice(0, 80), day: t.day }));
  if (Array.isArray(o.did)) s.did = s.tasks.filter(t => o.did.includes(t.id)).map(t => t.id);
  for (const [k, v] of Object.entries(o.moods || {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && Number.isFinite(v?.t)) s.moods[k] = { t: Math.max(0, Math.min(100, Math.round(v.t))), why: MOOD_WHY.some(w => w[0] === v.why) ? v.why : null };
  s.goal = byId(TECHS, o.goal) ? o.goal : null;
  if (o.trial) { s.trial = true; s.dayOffset = num(o.dayOffset); s.trialWeek = { week: String(o.trialWeek?.week || ''), n: num(o.trialWeek?.n) }; }
  s.world = cleanWorld(s, o.world);
  return s;
}

const eraOf = growth => ERAS.reduce((e, x, i) => (growth >= x.at ? i : e), 0);
const toNextEra = s => { const n = ERAS[eraOf(s.growth) + 1]; return n ? { name: n.name, left: n.at - s.growth } : null; };
const canFight = s => eraOf(s.growth) >= 1;
const doneToday = s => s.log[today(s)] || [];

// 미션: 보상은 보유 포인트와 누적 성장에 똑같이 더합니다.
function doMission(s, id) {
  const m = byId(MISSIONS, id), k = today(s);
  if (!m || doneToday(s).includes(id)) return null;
  const before = eraOf(s.growth);
  (s.log[k] ||= []).push(id);
  s.points += m.p; s.growth += m.p;
  const eraUp = eraOf(s.growth) > before, d = dayOf(s); d.p += m.p; if (eraUp) d.e = eraOf(s.growth);
  return { gain: m.p, eraUp };
}
function undoMission(s, id) {
  const m = byId(MISSIONS, id), list = doneToday(s);
  if (!list.includes(id)) return '오늘 기록에 없는 미션이에요.';
  if (s.points < m.p) return '받은 포인트를 이미 사용해서 취소할 수 없어요.';
  if (eraOf(s.growth - m.p) < eraOf(s.growth)) return '새 시대에 들어온 뒤에는 이 미션을 취소할 수 없어요.';
  if (Math.floor((s.growth - m.p) / PLOT_COST) < flagsUsed(s)) return '이 미션으로 받은 깃발로 이미 땅을 넓혔어요.';
  list.splice(list.indexOf(id), 1);
  s.points -= m.p; s.growth -= m.p; dayOf(s).p -= m.p;
  s.did = s.did.filter(x => byId(s.tasks, x)?.kind !== id || byId(s.tasks, x).day !== today(s));
  return null;
}
const isStudy = id => byId(MISSIONS, id)?.kind === 'study';
function weekCount(s) {
  const days = weekDays(s);
  const n = days.reduce((a, d) => a + (s.log[d] || []).filter(isStudy).length, 0);
  return Math.min(WEEK_GOAL, n + (s.trialWeek?.week === days[0] ? s.trialWeek.n : 0));
}

// 건설. 건물마다 들어갈 구역이 있고, 구역 안의 정해진 터에 짓습니다.
const zoneOf = id => byId(ZONES, byId(BUILDINGS, id).zone);
const isFree = (s, id, x, y) => zoneOf(id).lots.some(l => l[0] === x && l[1] === y) && !s.town.some(b => b.x === x && b.y === y);
const firstFree = (s, id) => zoneOf(id).lots.find(([x, y]) => isFree(s, id, x, y)) || null;
const countOf = (s, id) => s.town.filter(b => b.id === id).length;
function buildBlock(s, b) {
  if (countOf(s, b.id) >= b.max) return b.max > 1 ? `${b.max}개 모두 지었어요` : '이미 지었어요';
  if (eraOf(s.growth) < b.era) return `${ERAS[b.era].name}에 열려요`;
  if (b.need && !s.techs.includes(b.need)) return `${nameOf('tech/' + b.need)} 연구 필요`;
  if (s.points < b.cost) return `${b.cost - s.points}P 더 필요`;
  if (!firstFree(s, b.id)) return `${zoneOf(b.id).name}에 빈터가 없어요`;
  return null;
}
function build(s, id, x, y) {
  const b = byId(BUILDINGS, id);
  if (buildBlock(s, b) || !isFree(s, id, x, y)) return false;
  s.points -= b.cost; // 누적 성장은 줄지 않습니다.
  s.town.push({ id, x, y }); dayOf(s).b.push(id);
  return true;
}

// 연구: 아직 끝내지 않은 선행 기술을 필요한 순서대로 모읍니다.
function techPlan(s, id) {
  const steps = [], seen = new Set();
  const tech = tid => {
    if (s.techs.includes(tid) || seen.has(tid)) return;
    seen.add(tid);
    const t = byId(TECHS, tid);
    (t.pre || []).forEach(tech);
    steps.push({ id: tid, cost: t.cost, era: t.era });
  };
  tech(id);
  const era = byId(TECHS, id).era;
  return { steps, cost: steps.reduce((a, x) => a + x.cost, 0), era, growthLeft: Math.max(0, ERAS[era].at - s.growth) };
}
function techStatus(s, t) {
  if (s.techs.includes(t.id)) return 'done';
  const ready = eraOf(s.growth) >= t.era && (t.pre || []).every(p => s.techs.includes(p));
  return !ready ? 'locked' : s.points >= t.cost ? 'open' : 'short';
}
function research(s, id) {
  const t = byId(TECHS, id);
  if (techStatus(s, t) !== 'open') return false;
  s.points -= t.cost;
  s.techs.push(id); dayOf(s).t.push(id);
  if (s.goal === id) s.goal = null;
  return true;
}

// 장비: 한 단계씩 올립니다. 시대가 지나야 다음 단계가 열립니다.
const gearLv = (s, id) => s.gear[id] || 0;
function gearBlock(s, g) {
  const next = g.lv[gearLv(s, g.id)];
  if (!next) return '모두 키웠어요';
  if (eraOf(s.growth) < next[0]) return `${ERAS[next[0]].name}에 열려요`;
  return s.points < next[1] ? `${next[1] - s.points}P 더 필요` : null;
}
function upgrade(s, id) {
  const g = byId(GEARS, id);
  if (!g || gearBlock(s, g)) return false;
  s.points -= g.lv[gearLv(s, id)][1]; s.gear[id] = gearLv(s, id) + 1;
  return true;
}

// 수비대: 군사 연구, 수비대 건물, 장비로 강해집니다. 같은 건물의 효과는 한 번만 적용됩니다.
function army(s) {
  const has = id => (s.techs.includes(id) ? 1 : 0);
  const own = id => (s.town.some(b => b.id === id) ? 1 : 0);
  const gear = stat => GEARS.filter(g => g.stat === stat).reduce((a, g) => a + g.add * gearLv(s, g.id), 0);
  const atk = 6 + own('wall') * own('lab') + has('engineer') + has('robot') + own('smith') + own('hangar') + gear('atk');
  return {
    hp: 30 + 3 * own('well') * own('farm') + 4 * has('fort') + 4 * has('radar') + 2 * own('beacon') + 3 * own('depot') + 4 * own('tower') + gear('hp'),
    atk: atk + has('horse'),
    special: atk + 5 + 2 * has('air') + own('stable') + gear('special'),
    def: 5 + 2 * own('wall') + has('guard') + has('shield') + own('rampart') + gear('def'),
    energy: has('supply'),
    heal: has('rescue') + gear('heal'),
    dodge: gear('dodge'),
    stage: Math.max(0, ...TECHS.filter(t => t.area === 2 && has(t.id)).map(t => t.era)),
  };
}

// 선생님 대전과 도움 보내기
// 오늘 할 공부. 공부 일정을 정했으면 오늘 요일의 과목만, 아니면 모든 과목입니다.
// 선생님이 내 준 공부 s.tasks: [{ id, kind: 'ebs' | 'review', text, day }]. 서버를 붙이면 이 목록을 채웁니다. 마친 것의 id는 s.did에 남습니다.
const tasksToday = s => s.tasks.filter(t => t.day === today(s));
// 하나를 마칩니다. 같은 종류를 모두 마쳤으면 그 종류를 돌려줍니다.
function doTask(s, id) { const t = byId(tasksToday(s), id); if (!t || s.did.includes(id)) return null; s.did.push(id); return tasksToday(s).every(x => x.kind !== t.kind || s.did.includes(x.id)) ? t.kind : ''; }
const planToday = s => STUDIES.filter(m => tasksToday(s).some(t => t.kind === m.id) || m.by === 'me' && (!s.plan || s.plan[m.id]?.includes((todayDate(s).getDay() + 6) % 7)));
const studyLeft = s => planToday(s).filter(m => !doneToday(s).includes(m.id));
const teacherBlock = s => studyLeft(s).length ? `오늘 공부 ${studyLeft(s).length}개를 더 마치면 만날 수 있어요` : !doneToday(s).some(isStudy) ? '오늘은 쉬는 날이에요. 공부를 1개 하면 만날 수 있어요' : null;
const helpTotal = s => Object.entries(s.help).filter(([d]) => d.slice(0, 7) === today(s).slice(0, 7)).reduce((a, [, v]) => a + v.length * HELP_STEP, 0);
const helpBlock = (s, id) => (s.help[today(s)] || []).includes(id) ? '오늘은 이미 도움을 보냈어요' : !doneToday(s).some(isStudy) ? '오늘 공부를 1개 마치면 보낼 수 있어요' : null;
function sendHelp(s, id) {
  if (helpBlock(s, id)) return false;
  (s.help[today(s)] ||= []).push(id);
  return true;
}
const foeOf = id => (id === 'teacher' ? TEACHER : byId(PEOPLE, id));

// 상대의 능력치. 선생님은 내 시대와 수비대에 맞추되 내가 키운 만큼 다 따라오지는 않고, 예시 친구는 자란 만큼 훈련합니다.
function foeStats(s, id) {
  const f = foeOf(id);
  if (id === 'teacher') {
    const e = eraOf(s.growth), a = army(s), up = Math.max(0, (a.hp - 34) / 4 + a.def - 8), more = Math.max(0, a.atk - 8), atk = f.atk + Math.round(up * .6 + e * .2);
    return { hp: Math.round(f.hp + 3 * e + more * 7), atk, special: atk + 5, def: f.def + Math.round(more * .7) };
  }
  const n = Math.min(TRAIN_TOP, Math.max(0, Math.floor(((s.world.g[id] || 0) - ERAS[f.era].at) / TRAIN_STEP))), atk = f.atk + (n >> 2);
  return { hp: f.hp + 2 * n, atk, special: atk + 5, def: f.def + (n >> 2) };
}

// 친구 대전
function newBattle(s, friendId) {
  const f = foeOf(friendId), a = army(s), e = foeStats(s, friendId);
  const b = { friend: f.id, turn: 1, my: { ...a, max: a.hp, en: a.energy }, foe: { ...e, max: e.hp, en: 0 }, step: 0, last: [], result: null };
  b.intent = nextIntent(b);
  return b;
}
function nextIntent(b, rnd = Math.random) {
  if (b.foe.en >= 2) return 'spc';
  if (b.last.length === 2 && b.last.every(c => c === 'atk') && rnd() < 0.6) return 'def';
  const order = foeOf(b.friend).order;
  return order[b.step++ % order.length];
}
function playTurn(b, cmd, rnd = Math.random) {
  if (b.result || (cmd === 'spc' && b.my.en < 2)) return null;
  const { my, foe } = b, foeCmd = b.intent;
  const hit = (from, c, to, toCmd) => (c === 'def' ? 0 : Math.max(0, (c === 'spc' ? from.special : from.atk) - (toCmd === 'def' ? to.def : 0)));
  const toFoe = hit(my, cmd, foe, foeCmd), raw = hit(foe, foeCmd, my, cmd);
  const dodged = Math.min(raw, my.dodge || 0), toMe = raw - dodged; // 망원경은 처음 맞을 때 한 번만
  if (raw) my.dodge = 0;
  my.hp = Math.max(0, my.hp - toMe); foe.hp = Math.max(0, foe.hp - toFoe);
  const healed = cmd === 'def' && my.hp > 0 ? Math.min(my.heal, my.max - my.hp) : 0;
  my.hp += healed;
  my.en = cmd === 'spc' ? my.en - 2 : Math.min(2, my.en + 1);
  foe.en = foeCmd === 'spc' ? foe.en - 2 : Math.min(2, foe.en + 1);
  b.last = [...b.last, cmd].slice(-2);
  if (!my.hp || !foe.hp || b.turn >= MAX_TURN) {
    // 비율 비교는 정수 곱으로 해서 소수 오차를 피합니다.
    const d = my.hp * foe.max - foe.hp * my.max;
    b.result = d > 0 ? 'win' : d < 0 ? 'lose' : 'draw';
  } else { b.turn++; b.intent = nextIntent(b, rnd); }
  return { cmd, foeCmd, toFoe, toMe, healed, dodged };
}

// 주간 대회 점수: 학습 40 + 건물 20 + 연구 22 + 전략 18 = 100
// 이번 주에 하기로 한 공부 수(내 일정과 선생님이 내 준 공부)와 대회에 나갈 수 있는 수
const weekPlan = s => planCount(s.plan || FULL_PLAN()) + new Set(s.tasks.filter(t => weekDays(s).includes(t.day)).map(t => t.kind + t.day)).size;
const needOf = n => Math.min(CUP_NEED, Math.max(5, Math.ceil(n / 2))), cupNeed = s => needOf(weekPlan(s));
const cupKey = s => weekDays(s)[0];
function cupBlock(s) {
  if (!canFight(s)) return `고대 문명까지 ${ERAS[1].at - s.growth}P 남았어요`;
  if (s.cups[cupKey(s)]) return '이번 주 대회에 이미 참가했어요';
  if (weekCount(s) < cupNeed(s)) return `공부 목표 ${cupNeed(s) - weekCount(s)}개를 더 실천하면 참가할 수 있어요`;
  return null;
}
const cupBase = (s, count = weekCount(s)) => ({
  study: Math.round(Math.min(1, count / Math.min(WEEK_GOAL, Math.max(15, weekPlan(s)))) * 40),
  town: Math.min(20, new Set(s.town.map(b => b.id)).size * 2),
  tech: Math.round(s.techs.length / TECHS.length * 22),
});
const choicePoints = (s, c) => c[2] + (s.techs.includes(c[1]) ? 2 : 0);
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
function shuffle(a, rnd) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function newCup(s, real) {
  const rnd = real ? seeded(cupKey(s)) : Math.random;
  return {
    real, round: 0, strategy: 0, picked: null, done: false,
    rounds: shuffle(EVENTS.map((_, i) => i), rnd).slice(0, 3).map(i => ({ e: i, order: shuffle([0, 1, 2], rnd) })),
    rivals: friendsOf(s).map(f => ({ id: f.id, score: f.cup + Math.floor(rnd() * 7) - 3 })),
  };
}
function finishCup(s, cup) {
  const b = cupBase(s), score = b.study + b.town + b.tech + cup.strategy;
  const rank = 1 + cup.rivals.filter(r => r.score > score).length;
  if (cup.real && !cupBlock(s)) s.cups[cupKey(s)] = { score, rank };
  cup.done = true; cup.parts = { ...b, strategy: cup.strategy }; cup.score = score; cup.rank = rank;
}
// 이번 주 공부가 count개일 때 대회에서 place등 안에 들 확률(0~1). newCup, finishCup과 같은 규칙으로 모든 경우를 셉니다.
// 문제 셋의 답은 아무거나 고른다고 봅니다. 친구 점수는 저마다 cup에서 -3~+3 사이로 똑같이 나옵니다.
function cupChance(s, count, place = 1) {
  const b = cupBase(s, count), base = b.study + b.town + b.tech, pts = EVENTS.map(e => e.c.map(c => choicePoints(s, c))), rivals = friendsOf(s);
  const seen = new Map();
  for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++)
    for (const x of pts[i]) for (const y of pts[j]) for (const z of pts[k]) seen.set(x + y + z, (seen.get(x + y + z) || 0) + 1);
  let sum = 0, all = 0;
  for (const [more, n] of seen) {
    const score = base + more;
    let above = [1]; // above[i]: 나보다 점수가 높은 친구가 i명일 확률
    for (const f of rivals) {
      const p = Math.min(7, Math.max(0, f.cup + 3 - score)) / 7, next = Array(above.length + 1).fill(0);
      above.forEach((q, i) => { next[i] += q * (1 - p); next[i + 1] += q * p; });
      above = next;
    }
    sum += n * above.slice(0, place).reduce((x, y) => x + y, 0); all += n;
  }
  return sum / all;
}
// 대회 확률 안내: 지금(참가 기준에 못 미치면 기준만큼)부터 공부를 더 했을 때의 확률
function cupOdds(s) {
  const wc = weekCount(s), full = Math.min(WEEK_GOAL, Math.max(15, weekPlan(s))), from = Math.max(wc, cupNeed(s));
  const row = n => ({ n, first: Math.round(cupChance(s, n) * 100), top3: Math.round(cupChance(s, n, 3) * 100) });
  const rows = [...new Set([from, from + 2, Math.ceil(full * .75), full])].filter(n => n === from || (n > from && n <= full)).sort((a, b) => a - b).map(row);
  // 공부 하나에 확률이 가장 많이 오르는 줄을 권합니다. 1등 확률이 거의 안 오르면 3등 안에 들 확률로 말합니다.
  const now = rows[0], gain = k => rows.slice(1).filter(r => r[k] >= now[k] + 5).sort((a, b) => (b[k] - now[k]) / (b.n - from) - (a[k] - now[k]) / (a.n - from))[0] || null;
  const first = gain('first'), top3 = gain('top3'), key = top3 && !(first?.first >= now.first + 20) ? 'top3' : 'first';
  return { rows, now, key, ready: wc >= from, up: key === 'first' ? first : top3 };
}

const settle = (s, id) => { const [x, y] = firstFree(s, id); return { id, x, y }; };

// ── 대륙 ──
// 대륙은 벌집처럼 맞물린 지역(24구역)으로 이루어집니다. 지역을 옆에 계속 붙일 수 있습니다.
// 구역의 좌표는 [u, v]이고 화면에서 오른쪽은 (+,-), 아래쪽은 (+,+)입니다.
const STEP_A = [3, -3], STEP_B = [5, 3];
const span = (u, v) => Math.hypot((u - v) / 2, (u + v) * .36); // 화면에서 보이는 거리
const SLOTS = (() => {
  const first = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], more = [];
  for (let j = -1; j <= 3; j++) for (let i = -2; i <= 4; i++) {
    const x = 3 * i + j; // 화면 가로 위치. 왼쪽 바다는 선생님 섬 자리로 비워 둡니다.
    if (x >= (j < 1 ? 0 : 1) && !first.some(f => f[0] === i && f[1] === j)) more.push([i, j, Math.hypot(x - 3.5, (j - .5) * 2.3)]);
  }
  return [...first, ...more.sort((a, b) => a[2] - b[2])].map(([i, j]) => [STEP_A[0] * i + STEP_B[0] * j, STEP_A[1] * i + STEP_B[1] * j]);
})();
const REGION_SHAPE = (() => {
  const near = [STEP_A, STEP_B, [STEP_B[0] - STEP_A[0], STEP_B[1] - STEP_A[1]]].flatMap(([x, y]) => [[x, y], [-x, -y]]), out = [];
  for (let u = -6; u < 6; u++) for (let v = -6; v < 6; v++) {
    const x = u + .501, y = v + .502; // 경계선에 걸친 구역이 한쪽에만 속하도록 살짝 비켜 잽니다.
    if (near.every(n => span(x, y) < span(x - n[0], y - n[1]))) out.push([u, v, span(x, y)]);
  }
  return out.sort((a, b) => a[2] - b[2]).map(p => [p[0], p[1]]);
})();
const pk = (u, v) => u + ',' + v, unpk = k => k.split(',').map(Number);
// 구역 이름 → { slot: 지역 번호, home: 고향 땅인지 }
const PLOTS = new Map(SLOTS.flatMap(([cu, cv], slot) => REGION_SHAPE.map(([u, v], i) => [pk(cu + u, cv + v), { slot, home: i < HOME_PLOTS }])));
const beside = k => { const [u, v] = unpk(k); return [pk(u + 1, v), pk(u, v + 1), pk(u - 1, v), pk(u, v - 1)]; };

function sit(w, id, slot) {
  w.seat[id] = slot; w.g[id] = 0;
  REGION_SHAPE.slice(0, 4).forEach(([u, v]) => { w.own[pk(SLOTS[slot][0] + u, SLOTS[slot][1] + v)] = id; });
}
function newWorld(s) {
  const w = { day: today(s), own: {}, seat: {}, g: {}, met: {}, garden: {} };
  ['snow', 'sun', 'moon', 'me', 'star'].forEach((id, i) => sit(w, id, i));
  for (const f of FRIENDS) { w.g[f.id] = ERAS[f.era].at; spread(w, f.id); }
  return w;
}
function cleanWorld(s, o) {
  const w = newWorld(s);
  if (!o || typeof o !== 'object' || !o.own || !o.seat || !/^\d{4}-\d\d-\d\d$/.test(o.day)) return w;
  w.day = o.day < w.day ? o.day : w.day;
  for (const f of NEWCOMERS) if (Object.hasOwn(o.seat, f.id)) sit(w, f.id, Object.keys(w.seat).length); // 온 순서대로 앉습니다.
  const starts = { ...w.own };
  for (const k of Object.keys(w.own)) if (!Object.values(w.seat).some(slot => REGION_SHAPE.slice(0, 4).some(([u, v]) => pk(SLOTS[slot][0] + u, SLOTS[slot][1] + v) === k))) delete starts[k];
  w.own = starts;
  const room = Math.floor(s.growth / PLOT_COST);
  for (const [k, id] of Object.entries(o.own)) if (PLOTS.has(k) && !w.own[k] && Object.hasOwn(w.seat, id) && PLOTS.get(k).slot < regionCount(w) && (id !== 'me' || flagsUsed({ world: w }) < room)) w.own[k] = id;
  for (const f of friendsOf({ world: w })) {
    const g = o.g?.[f.id]; if (Number.isFinite(g) && g > 0) w.g[f.id] = Math.floor(g);
    const m = o.met?.[f.id]; if (m && /^\d{4}-\d\d-\d\d$/.test(m.day)) w.met[f.id] = { day: m.day, days: Math.max(0, Math.floor(Number(m.days)) || 0) };
  }
  for (const [k, id] of Object.entries(o.garden || {})) if (w.own[k] === 'me' && byId(GARDENS, id) && flagsUsed({ world: w }) < room) w.garden[k] = id;
  return w;
}
const friendsOf = s => PEOPLE.filter(f => Object.hasOwn(s.world.seat, f.id));
// 빈 지역은 언제나 하나 이상 있습니다. 누가 들어오면 새 지역이 옆에 붙습니다.
const regionCount = w => Math.min(SLOTS.length, Math.max(MIN_REGIONS, Object.keys(w.seat).length + 1));
const plotsOf = (w, id) => Object.keys(w.own).filter(k => w.own[k] === id);
const flagsUsed = s => plotsOf(s.world, 'me').length - 4 + Object.keys(s.world.garden).length;
const flagsLeft = s => Math.floor(s.growth / PLOT_COST) - flagsUsed(s);
const toNextFlag = s => PLOT_COST - s.growth % PLOT_COST;

// 넓힐 수 있는 구역: 내 땅과 맞닿았고, 주인이 없고, 남의 고향 땅이나 비워 둔 지역이 아닌 곳
function openPlots(w, id) {
  const taken = new Set(Object.values(w.seat)), out = new Set();
  for (const k of plotsOf(w, id)) for (const n of beside(k)) {
    const p = PLOTS.get(n);
    if (p && !w.own[n] && taken.has(p.slot) && !(p.home && w.seat[id] !== p.slot)) out.add(n);
  }
  return [...out];
}
const landmark = k => LANDMARKS[Math.floor(seeded('land' + k)() * LANDMARKS.length)];
const far = (k, slot) => { const [u, v] = unpk(k); return span(u + .5 - SLOTS[slot][0], v + .5 - SLOTS[slot][1]); };
// 알아서 넓힐 때는 아직 못 만난 가장 가까운 친구 쪽으로 갑니다.
function bestPlot(s) {
  const w = s.world, near = friendsOf(s).filter(f => !w.met[f.id]).map(f => w.seat[f.id]);
  const score = k => Math.min(...near.map(slot => far(k, slot)), 99) + far(k, w.seat.me) * .3;
  return openPlots(w, 'me').sort((a, b) => score(a) - score(b))[0] || null;
}
function claim(s, k) {
  if (flagsLeft(s) < 1 || !openPlots(s.world, 'me').includes(k)) return null;
  s.world.own[k] = 'me'; dayOf(s).l++;
  return { land: landmark(k), met: greet(s) };
}
// 더 넓힐 땅이 없을 때는 깃발로 내 땅을 꾸밉니다.
const canGarden = (s, k) => flagsLeft(s) > 0 && !openPlots(s.world, 'me').length && s.world.own[k] === 'me' && !s.world.garden[k] && far(k, s.world.seat.me) > 1;
function plant(s, k, id) {
  if (!canGarden(s, k) || !byId(GARDENS, id)) return false;
  s.world.garden[k] = id;
  return true;
}
// 국경을 따질 때 친구의 땅: 이미 넓힌 땅과, 아무도 못 가지는 친구의 고향 땅
function holder(w, k) {
  if (w.own[k]) return w.own[k];
  const p = PLOTS.get(k);
  return p?.home ? Object.keys(w.seat).find(id => id !== 'me' && w.seat[id] === p.slot) : undefined;
}
// 국경이 맞닿은 첫날을 기록합니다. 새로 만난 친구를 돌려줍니다.
function greet(s) {
  const w = s.world, mine = plotsOf(w, 'me');
  const fresh = [...new Set(mine.flatMap(beside).map(k => holder(w, k)))].filter(id => id && id !== 'me' && !w.met[id]);
  for (const id of fresh) w.met[id] = { day: today(s), days: 0 };
  return fresh;
}
const borderWith = (w, id) => { const all = plotsOf(w, 'me').flatMap(k => beside(k).filter(n => holder(w, n) === id).map(n => [k, n])); return all[Math.floor(all.length / 2)] || null; };
// 합동 기념비: 만난 뒤로 내가 공부한 날과 친구가 공부한 날마다 한 층씩 올라갑니다.
function towerOf(s, id) {
  const m = s.world.met[id];
  return m ? Math.min(TOWER_TOP, m.days + Object.keys(s.log).filter(d => d >= m.day && s.log[d].some(isStudy)).length) : 0;
}

// 예시 친구의 땅. 자란 점수만큼 넓힙니다.
function spread(w, id) {
  const f = byId(PEOPLE, id), rnd = seeded(id + w.day + w.g[id]);
  const due = () => { const n = plotsOf(w, id).length - 4, slow = f.late ? Math.min(n + 1, HOME_PLOTS - 4) : 0; return slow * LATE_COST + (n + 1 - slow) * PLOT_COST; };
  while (w.g[id] >= due()) {
    const list = openPlots(w, id).sort((a, b) => far(a, w.seat[id]) - far(b, w.seat[id]));
    if (!list.length) return;
    const goal = [...list].sort((a, b) => far(a, w.seat.me ?? 0) - far(b, w.seat.me ?? 0))[0];
    w.own[rnd() < .4 ? goal : list[Math.floor(rnd() * Math.min(3, list.length))]] = id;
  }
}
// 지난 날만큼 예시 친구들이 자랍니다. 그동안 새로 만난 친구를 돌려줍니다.
function passDays(s) {
  const w = s.world, now = today(s);
  for (let n = 0; w.day < now && n < 120; n++) {
    const [y, m, d] = w.day.split('-').map(Number), next = new Date(y, m - 1, d + 1);
    w.day = dateKey(next);
    for (const f of friendsOf(s)) {
      if (next.getDay() % 6) { w.g[f.id] += PACE[f.id] || PACE_NEW; if (w.met[f.id]) w.met[f.id].days++; }
      spread(w, f.id);
    }
  }
  w.day = now;
  return greet(s);
}
function welcome(s) {
  const f = NEWCOMERS.find(f => !Object.hasOwn(s.world.seat, f.id));
  if (!f) return null;
  sit(s.world, f.id, Object.keys(s.world.seat).length);
  return f;
}

// 체험: 원하는 시대의 예시 마을. 실제 기록과 따로 저장합니다.
function trialState(era, tribe) {
  const s = newState(tribe || 'solar', '체험 문명');
  s.trial = true; s.dayOffset = 0; s.growth = ERAS[era].at; s.points = era ? 400 : START_POINTS;
  s.techs = TECHS.filter(t => t.era < era).map(t => t.id);
  BUILDINGS.filter(b => b.era < era).forEach(b => s.town.push(settle(s, b.id)));
  if (era > 2) s.town.push(settle(s, 'hut')); // 모두 일할 만큼 주민을 채웁니다.
  for (const g of GEARS) { const n = g.lv.filter(l => l[0] < era).length; if (n) s.gear[g.id] = n; }
  while (flagsLeft(s) > 2) claim(s, bestPlot(s));
  s.trialWeek = { week: weekDays(s)[0], n: era ? 22 : 0 }; s.days = {};
  return s;
}
// 마을 사람의 규칙: 주민이 몇 명이고, 어느 건물에서 일하고, 어떤 연구로 자라는지.
const jobOf = building => JOBS.find(j => j.from.includes(building));
const peopleTotal = (town, era) => HALL_PEOPLE + era + HUT_PEOPLE * town.filter(b => b.id === 'hut').length;
// 먼저 지은 건물부터 주민이 일하러 갑니다. 모자란 건물(rest)은 쉴 뿐이고 능력치는 그대로입니다.
function crewOf(town, era) {
  const all = peopleTotal(town, era), rest = new Set(); let left = all;
  for (const b of town) { const n = CREW[b.id] || 0; if (n > left) rest.add(b); else left -= n; }
  return { all, left, rest, lack: [...rest].reduce((a, b) => a + CREW[b.id], 0) - left };
}
// 연구로 자란 단계(0~5). 수비대는 군사 연구 가운데 가장 앞선 시대를 따릅니다.
const jobStep = (s, j) => (j.id === 'guard' ? army(s).stage : j.techs.reduce((n, t, i) => (t && s.techs.includes(t) ? i + 1 : n), 0));
// 지금 보일 그림. 아직 1단계가 아니어도 첫 모습으로 나옵니다.
const lookAt = (j, step) => (j.id === 'guard' ? 'guard' + step : j.looks[Math.max(step, j.id === 'tech' ? 3 : 1) - 1]);
const looksOf = s => Object.fromEntries(JOBS.map(j => [j.id, lookAt(j, jobStep(s, j))]));
const looksOfEra = era => Object.fromEntries(JOBS.map(j => [j.id, lookAt(j, era)]));

// 1~5단계의 모습이 있는 장비. 단계 수는 그대로 두고, 시대가 지나면 모습만 바뀝니다.
function gearLook(s, g) {
  if (!g.look) return [g.name, g.art];
  const n = gearLv(s, g.id), era = eraOf(s.growth);
  return g.look[n > 2 ? Math.max(4, Math.min(5, era)) - 1 : n > 1 ? Math.max(2, Math.min(3, era)) - 1 : 0];
}
// 공부 일정과 성장 기록. 하루 기록은 15일째에 앞의 7일이 지워지고, 주간과 월간 합계로 남습니다.
// 관리자 페이지와 학부모 화면은 reportOf(s)가 돌려주는 모양을 그대로 쓰면 됩니다.
const DAY_KEY = /^\d{4}-\d\d-\d\d$/, KEEP_BLOCK = 7;
const parseDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
const weekKey = k => { const d = parseDay(k); return dateKey(addDays(d, -((d.getDay() + 6) % 7))); };
const monthKey = k => k.slice(0, 7);

// 하루 기록: p 성장, b 지은 건물, t 마친 연구, l 넓힌 땅, e 새로 들어선 시대. 공부한 과목은 s.log에 있습니다.
const dayOf = s => (s.days[today(s)] ||= { p: 0, b: [], t: [], l: 0 });
// 합계: n 과목마다 한 횟수, d 공부한 날 수
const emptySum = () => ({ n: {}, d: 0, p: 0, b: [], t: [], l: 0 });
function addDay(sum, s, k) {
  const log = s.log[k] || [], day = s.days[k];
  for (const id of log) sum.n[id] = (sum.n[id] || 0) + 1;
  if (log.some(isStudy)) sum.d++;
  // 이 기능이 생기기 전의 날은 공부 기록으로 성장을 셉니다.
  sum.p += day ? day.p : log.reduce((a, id) => a + byId(MISSIONS, id).p, 0);
  if (day) { sum.b.push(...day.b); sum.t.push(...day.t); sum.l += day.l; if (day.e) sum.e = day.e; }
  return sum;
}
const dayKeys = s => [...new Set([...Object.keys(s.log), ...Object.keys(s.days)])].sort();
// 15일째에 1~7일, 22일째에 8~14일을 합계로 옮기고 지웁니다.
function foldDays(s) {
  const blocks = Math.floor(daysBetween(s.start, today(s)) / KEEP_BLOCK) - 1;
  if (blocks < 1) return 0;
  const cut = dateKey(addDays(parseDay(s.start), blocks * KEEP_BLOCK)), old = dayKeys(s).filter(k => k < cut);
  for (const k of old) {
    addDay(s.weeks[weekKey(k)] ||= emptySum(), s, k); addDay(s.months[monthKey(k)] ||= emptySum(), s, k);
    // 함께 짓는 기념비는 공부한 날을 세므로, 지우기 전에 옮겨 둡니다.
    if (s.log[k]?.some(isStudy)) for (const m of Object.values(s.world.met)) if (k >= m.day) m.days++;
    delete s.log[k]; delete s.days[k];
  }
  return old.length;
}
function sumOf(s, kind, key) {
  const old = s[kind][key], sum = old ? { ...old, n: { ...old.n }, b: [...old.b], t: [...old.t] } : emptySum(), of = kind === 'weeks' ? weekKey : monthKey;
  for (const k of dayKeys(s)) if (of(k) === key) addDay(sum, s, k);
  return sum;
}
const sumKeys = (s, kind) => [...new Set([...Object.keys(s[kind]), ...dayKeys(s).map(kind === 'weeks' ? weekKey : monthKey)])].sort().reverse();
const studyCount = sum => Object.entries(sum.n).reduce((a, [id, n]) => a + (isStudy(id) ? n : 0), 0);

// 저장된 기록을 안전한 모양으로 정리합니다.
function cleanRecords(s, o) {
  const num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0), ids = (v, list) => (Array.isArray(v) ? v.filter(id => byId(list, id)) : []);
  const part = v => { const r = { p: num(v.p), b: ids(v.b, BUILDINGS), t: ids(v.t, TECHS), l: num(v.l) }; if (ERAS[v.e] && v.e > 0) r.e = v.e; return r; };
  for (const [k, v] of Object.entries(o.days || {})) if (DAY_KEY.test(k) && v) s.days[k] = part(v);
  for (const kind of ['weeks', 'months']) for (const [k, v] of Object.entries(o[kind] || {}))
    if ((kind === 'weeks' ? DAY_KEY : /^\d{4}-\d\d$/).test(k) && v) s[kind][k] = { n: Object.fromEntries(MISSIONS.filter(m => num(v.n?.[m.id])).map(m => [m.id, num(v.n[m.id])])), d: num(v.d), ...part(v) };
  if (o.plan && typeof o.plan === 'object') s.plan = makePlan(o.plan);
  const now = today(o.trial ? { dayOffset: num(o.dayOffset) } : s);
  s.start = DAY_KEY.test(o.start) && o.start <= now ? o.start : [...dayKeys(s), now][0];
  s.seen = DAY_KEY.test(o.seen) ? o.seen : now;
}

// ── 공부 일정 ── 과목마다 요일 번호(월 0 ~ 일 6). 아무것도 고르지 않았으면 null입니다.
const STUDIES = MISSIONS.filter(m => m.kind === 'study');
const SUBJECTS = STUDIES.filter(m => m.by === 'me'); // 학생이 고르는 과목
function makePlan(o) {
  const p = {};
  for (const m of SUBJECTS) { const d = [0, 1, 2, 3, 4, 5, 6].filter(i => Array.isArray(o[m.id]) && o[m.id].includes(i)); if (d.length) p[m.id] = d; }
  return Object.keys(p).length ? p : null;
}
const FULL_PLAN = () => Object.fromEntries(SUBJECTS.map(m => [m.id, [0, 1, 2, 3, 4]]));
const planCount = p => Object.values(p || {}).reduce((a, d) => a + d.length, 0);
// 공부하는 날 하루에 모이는 점수의 평균(출석 포함). 일정이 없으면 하루 3과목으로 봅니다.
function dayPace(s) {
  if (!s.plan) return 100;
  const days = new Set(Object.values(s.plan).flat()).size;
  return Math.round(STUDIES.reduce((a, m) => a + (s.plan[m.id]?.length || 0) * m.p, 0) / days) + 10;
}

// ── 다음 목표 ── 목표로 정한 연구, 아직 없는 건물, 다음 시대까지 공부가 며칠 필요한지
const studyDays = (s, points, growth) => Math.max(0, Math.ceil(Math.max(points, growth) / dayPace(s)));
function buildDays(s, id) {
  const b = byId(BUILDINGS, id), plan = b.need && !s.techs.includes(b.need) ? techPlan(s, b.need) : { cost: 0, growthLeft: 0 };
  return studyDays(s, b.cost + plan.cost - s.points, Math.max(plan.growthLeft, ERAS[b.era].at - s.growth));
}
function nextGoals(s) {
  const out = [], next = toNextEra(s), goal = s.goal && techPlan(s, s.goal);
  if (goal) out.push({ kind: 'tech', id: s.goal, days: studyDays(s, goal.cost - s.points, goal.growthLeft) });
  const houses = BUILDINGS.filter(b => !countOf(s, b.id)).map(b => ({ kind: 'building', id: b.id, days: buildDays(s, b.id) })).sort((a, b) => a.days - b.days);
  out.push(...houses.slice(0, goal ? 1 : 2));
  if (next) out.push({ kind: 'era', id: eraOf(s.growth) + 1, days: studyDays(s, 0, next.left) });
  return out;
}

// 어제까지의 마지막 하루. 새날에 한 번만 보여 줍니다.
function lastDayNews(s) {
  const now = today(s), k = dayKeys(s).filter(d => d < now && d >= s.seen).at(-1);
  s.seen = now;
  return k ? { day: k, ...addDay(emptySum(), s, k) } : null;
}

// 마음 온도. { t: 0~100, why } 로 날마다 하나씩, 석 달 동안 보관합니다. 선생님과 학부모 화면에서 쓰고 친구에게는 보이지 않습니다.
const moodName = t => MOODS.filter(m => t >= m[0]).at(-1)[1];
function setMood(s, t, why) { s.moods[today(s)] = { t, why: why || null }; const old = dateKey(addDays(todayDate(s), -92)); for (const k of Object.keys(s.moods)) if (k < old) delete s.moods[k]; }

// 관리자 페이지로 보낼 한 학생의 기록
function reportOf(s) {
  return {
    v: 1, name: s.name, tribe: s.tribe, day: today(s), start: s.start, era: ERAS[eraOf(s.growth)].name, growth: s.growth, points: s.points, plan: s.plan,
    days: Object.fromEntries(dayKeys(s).map(k => [k, addDay(emptySum(), s, k)])),
    weeks: Object.fromEntries(sumKeys(s, 'weeks').map(k => [k, sumOf(s, 'weeks', k)])),
    moods: s.moods, tasks: s.tasks.map(t => ({ ...t, done: s.did.includes(t.id) })),
    months: Object.fromEntries(sumKeys(s, 'months').map(k => [k, sumOf(s, 'months', k)])),
  };
}
// 공통 그림 도구, 주민, 움직이는 무대. 도시는 city.js, 선생님 섬은 isle.js, 대륙은 world.js에 있습니다.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const IMG = {};

const fetching = new Map();
function fetchArt(k) {
  if (!fetching.has(k)) fetching.set(k, new Promise(done => {
    if (!HAVE.has(k)) return done();
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { IMG[k] = im; done(); });
    im.onerror = () => { setTimeout(() => fetching.delete(k), 5000); done(); };
    im.src = `assets/${k}.webp`;
  }));
  return fetching.get(k);
}
// 그림이 모두 준비됐는지 알려 줍니다. 아직이면 불러오기 시작합니다.
const ready = keys => keys.filter(k => !IMG[k] && (fetchArt(k), true)).length === 0;
function loadImages(more, onStep) {
  const keys = [...new Set([...HAVE, ...more])].filter(k => HAVE.has(k));
  let n = 0;
  return Promise.all(keys.map(k => fetchArt(k).then(() => onStep(++n, keys.length))));
}

// 종족별 자연환경
const LANDS = {
  solar: { grass: ['#f0d58c', '#e8c879'], edge: '#dcb863', rock: ['#d9a05b', '#c1854a'], sand: '#fbe9b4' },
  athena: { grass: ['#a5d96b', '#97cd5f'], edge: '#86bd52', rock: ['#e6dcc8', '#cdbfa6'], sand: '#fff3cf' },
  hanul: { grass: ['#8dd45a', '#7fc84f'], edge: '#6db544', rock: ['#b98a5c', '#9c7049'], sand: '#f8d98c' },
  nordic: { grass: ['#f2f9fc', '#e2eff6'], edge: '#cfe2ec', rock: ['#9fb4c6', '#8299ae'], sand: '#dcecf3' },
  terra: { grass: ['#7ddcae', '#6ecf9f'], edge: '#5dbd8d', rock: ['#8d76b8', '#735f9f'], sand: '#e9defa' },
  teacher: { grass: ['#96dc5f', '#86d154'], edge: '#72bd47', rock: ['#d9a566', '#bd8850'], sand: '#ffeab0' },
};
function shadeHex(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}

const poly = (c, pts, fill) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); };
const oval = (c, x, y, rx, ry, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); };

function sprite(c, key, x, y, size, o = {}) {
  const im = IMG[key], [, w0, h0, ax, ay] = ASSETS[key];
  if (!im) return void fetchArt(key);
  const k = size / Math.max(w0, h0), w = w0 * k, h = h0 * k;
  c.save();
  c.translate(x, y);
  if (o.rot) c.rotate(o.rot);
  if (o.flip) c.scale(-1, 1);
  if (o.sy) c.scale(2 - o.sy, o.sy);
  if (o.rise != null) { c.beginPath(); c.rect(-w, -h * 1.2, w * 2, h * 1.2 + h * (1 - ay)); c.clip(); c.translate(0, h * (1 - o.rise)); }
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, -w * ax, -h * ay, w, h);
  c.restore();
}

// 움직이는 그림. 지금 몇 번째 칸인지와 그 칸에서 얼마나 지났는지(0~1)를 돌려줍니다.
function frameAt(name, t, repeat = true) {
  const times = MOTION[name][1], total = times.reduce((a, b) => a + b, 0);
  if (repeat) t = (t % total + total) % total;
  for (let i = 0; i < times.length; i++) { if (t < times[i]) return [i, t / times[i]]; t -= times[i]; }
  return [0, 0];
}
// x, y는 발이 닿는 곳입니다.
function motion(c, name, i, x, y, unit, left) {
  const [key, , k, foot = 466] = MOTION[name], im = IMG[key], s = unit * k;
  if (!im) return void fetchArt(key);
  c.save(); c.translate(x, y); if (left) c.scale(-1, 1);
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, 512 * (i % 2), 512 * (i >> 1), 512, 512, -s / 2, -s * foot / 512, s, s);
  c.restore();
}
// 계속 움직이는 건물과 배. 그림이 아직 없거나 움직임을 줄인 화면이면 false를 돌려줍니다.
function alive(c, name, x, y, unit, t, still, left) { if (still || !ready([MOTION[name][0]])) return false; motion(c, name, frameAt(name, t)[0], x, y, unit, left); return true; }
// 조수와 선생님. 걸을 때는 걷기, 멈추면 정면으로 서고, a.act가 있으면 인사(hi)나 기뻐하기(joy)를 한 번 합니다.
const ACTS = { hi: [[0, 120], [1, 750]], joy: [[0, 120], [1, 350], [2, 290], [3, 370]] };
function buddyFrame(a, now, still) {
  if (still) return ['hi-', 0];
  if (a.moving) return ['go-', frameAt('go-teacher', now)[0]];
  let t = now - (a.act?.at ?? now);
  for (const [i, ms] of a.act ? ACTS[a.act.kind] : []) { if (t < ms) return ['hi-', i]; t -= ms; }
  a.act = null; return ['hi-', 0];
}
function act(a, kind) { if (!a) return; const now = performance.now(); a.act = { kind, at: now }; a.moving = false; a.route = a.goal = null; a.hold = Math.max(a.hold || 0, now + 2200); }
function buddy(c, a, x, y, s, now, still) {
  const [m, i] = buddyFrame(a, now, still), name = m + a.key.slice(6);
  if (!IMG[MOTION[name][0]]) { fetchArt(MOTION[name][0]); return sprite(c, a.key, x, y, s * .84); }
  motion(c, name, i, x, y, s, m === 'go-' && a.flip);
}
const walkOf = land => (MOTION['walk-' + land] ? 'walk-' + land : 'walk-hanul');

// 주민. unit은 몸 크기의 기준입니다. still이면 한 장면에 멈춰 섭니다.
function person(c, x, y, unit, a, land, t, still, look) {
  const dir = a.flip ? -1 : 1;
  oval(c, x, y, unit * .32, unit * .13, '#0003');
  if (a.role === 'farmer') {
    const [i, k] = still ? [0, 0] : frameAt(look, t + a.seed * 700);
    motion(c, look, i, x, y, unit, a.flip);
    // 괭이가 땅을 찍는 네 번째 칸에서 흙이 튑니다.
    if (i === 3 && look === 'farmer') for (let n = 0; n < 4; n++) oval(c, x + dir * unit * (.62 + (n - 1.5) * .1 * (1 + k)), y - Math.sin(k * Math.PI) * unit * (.12 + n % 2 * .1), unit * .04, unit * .032, '#8a6238');
  } else if (a.role === 'scholar') {
    const [i, k] = still ? [0, 0] : frameAt(look, t + a.seed * 2900);
    motion(c, look, i, x, y, unit, a.flip);
    if (i === 3 && look === 'scholar') { c.globalAlpha = Math.sin(k * Math.PI); for (const n of [0, 1]) star(c, x + dir * unit * (.25 + n * .32), y - unit * (1.35 + k * .25 - n * .2), unit * .09, n ? '#fff' : '#ffc947'); c.globalAlpha = 1; }
  } else if (a.role === 'tech') motion(c, look, still ? 0 : frameAt(look, t + a.seed * 1500)[0], x, y, unit, a.flip);
  else motion(c, walkOf(land), a.moving && !still ? frameAt('walk-hanul', t + a.seed * 900)[0] : 1, x, y, unit, a.flip);
}
// 수비대 훈련: 마주 보고 번갈아 한 번씩 공격합니다.
function drill(c, x, y, unit, a, name, t, still) {
  const turn = ((t + a.seed * 1700 + (a.side > 0 ? 0 : 1300)) % 2600 + 2600) % 2600, [i, k] = still ? [0, 0] : frameAt(name, turn, false);
  oval(c, x, y, unit * .36, unit * .15, '#0003');
  motion(c, name, i, x, y, unit, a.side > 0);
  if (a.job === 'bow') { // 과녁과 날아가는 화살
    const px = x - unit * 1.75, py = y + unit * 1.35;
    c.fillStyle = '#8f5c31'; c.fillRect(px - unit * .04, py - unit * .5, unit * .08, unit * .5);
    ['#fff', '#ef8054', '#fff', '#ef8054'].forEach((f, n) => oval(c, px, py - unit * .75, unit * (.26 - n * .065), unit * (.36 - n * .09), f));
    if (i === 2) { const ax = x - unit * .6 + (px - x + unit * .6) * k, ay = y - unit * .75 + (py - y) * k; c.strokeStyle = '#6b4423'; c.lineWidth = unit * .05; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + unit * .4, ay - unit * .1); c.stroke(); }
  } else if (i === 2) star(c, x - a.side * unit * 1.02, y - unit * .55, unit * .2 * Math.sin(Math.min(1, k + .3) * Math.PI), '#ffe27a');
}
function star(c, x, y, r, fill) {
  const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? r * .38 : r; p.push([x + Math.sin(a) * k, y - Math.cos(a) * k]); }
  poly(c, p, fill);
}

const phaseOf = () => { const h = new Date().getHours(); return h < 6 || h >= 20 ? 'night' : h >= 17 ? 'sunset' : 'day'; };

// 바다: 물결, 물고기, 구름
function drawSea(c, w, h, t, phase) {
  const g = c.createLinearGradient(0, 0, w * .35, h);
  const [a, b] = phase === 'night' ? ['#1c4a7d', '#17335f'] : phase === 'sunset' ? ['#f2a873', '#2f86b8'] : ['#4fc3dc', '#258fc4'];
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (calm.matches) t = 1200;
  c.strokeStyle = '#ffffff66'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < Math.min(60, w * h / 16000); i++) {
    const x = (i * 211.7) % w + Math.sin(t / 1700 + i) * 9, y = (i * 137.3) % h, s = 6 + i % 4 * 2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s, y - s * .6, x + s * 2, y); c.quadraticCurveTo(x + s * 3, y - s * .6, x + s * 4, y); c.stroke();
  }
  for (let i = 0; i < 2; i++) { // 가끔 튀어 오르는 물고기
    const k = (t / 4200 + i * .5) % 1; if (k > .2) continue;
    const n = Math.floor(t / 4200 + i * .5), x = w * (.08 + (n * .37 + i * .5) % 1 * .84), y = h * (i ? .9 : .13) , f = k / .2, px = x + f * 44, py = y - Math.sin(f * Math.PI) * 30;
    c.save(); c.translate(px, py); c.rotate(-.9 + f * 1.8); oval(c, 0, 0, 10, 5, '#ffcf5c'); poly(c, [[-8, 0], [-16, -6], [-16, 6]], '#ef8054'); c.restore();
  }
}

// 움직이는 무대. 끌어서 이동하고, 휠·두 손가락·버튼으로 확대합니다.
// 장면마다 [기본 칸 크기, 확대 범위, 끌 수 있는 거리, 그리기]가 다릅니다.
const SCENES = {};
function makeStage(canvas, on) {
  const S = { view: null, zoom: 1, x: 0, y: 0, place: null, last: null, on: true };
  let w = 0, h = 0;
  const scene = () => SCENES[S.view?.kind || 'city'], base = () => scene().base(w, h);
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; const d = Math.min(2.5, devicePixelRatio || 1);
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); canvas.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
  };
  const clamp = () => { const { zoom: [a, b], reach } = scene(); S.zoom = Math.max(a, Math.min(b, S.zoom)); const [x, y] = reach(base() * S.zoom, w, h); S.x = Math.max(-x, Math.min(x, S.x)); S.y = Math.max(-y, Math.min(y, S.y)); };
  S.zoomBy = k => { S.zoom *= k; S.x *= k; S.y *= k; clamp(); };
  S.home = () => { S.zoom = 1; [S.x, S.y] = scene().home?.(S.view, base(), w, h) || [0, 0]; clamp(); };
  S.shift = () => [0, 0];
  // 화면 밖으로 나가려는 캐릭터를 따라갑니다.
  S.follow = (x, y) => { const m = Math.min(150, w * .25), a = Math.max(0, m - x) - Math.max(0, x - w + m), b = Math.max(0, 190 - y) - Math.max(0, y - h + 190); if (a || b) { S.x += a * .12; S.y += b * .12; clamp(); } };
  const resize = new ResizeObserver(size); resize.observe(canvas);
  S.draw = t => {
    if (!w || !S.view) return;
    const c = canvas.getContext('2d'), phase = phaseOf(), [sx, sy] = S.shift(w, h);
    drawSea(c, w, h, t, phase);
    if (phase === 'night' && S.view.kind === 'isle') for (let i = 0; i < 3; i++) { c.fillStyle = ['#6ff2c040', '#58d9df35', '#9d78ed35'][i]; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 24) c.lineTo(x, h * .08 * (i + 1) + Math.sin(x / 120 + t / 2200 + i) * 22); c.lineTo(w, 0); c.fill(); }
    S.last = scene().draw(c, w, h, S.view, { tw: base() * S.zoom, x: S.x + sx, y: S.y + sy }, t, { place: S.place, phase });
    if (phase !== 'day') { c.fillStyle = phase === 'night' ? '#12235c38' : '#ff8a3d1c'; c.fillRect(0, 0, w, h); }
    const ct = calm.matches ? 0 : t;
    for (let i = 0; i < 3; i++) { const x = (ct / (60 + i * 17) + i * w * .45) % (w + 320) - 160, y = [h * .1, h * .3, h * .93][i]; for (const [dx, r] of [[-40, 20], [0, 30], [38, 22]]) oval(c, x + dx, y, r * 1.6, r * .7, '#ffffff40'); }
  };
  const loop = t => { if (S.on && !document.hidden) { S.draw(t); on.frame?.(S); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  const pts = new Map(); let moved = 0, gap = 0;
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); if (pts.size === 1) moved = 0; gap = 0; });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const p = pos(e), q = pts.get(e.pointerId); pts.set(e.pointerId, p);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) S.zoomBy(g / gap); gap = g; moved = 99; return; }
    moved += Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (moved > 8) { S.x += p[0] - q[0]; S.y += p[1] - q[1]; clamp(); }
  });
  const up = e => {
    const tap = pts.has(e.pointerId) && pts.size === 1 && moved <= 8 && e.type === 'pointerup'; const p = pos(e); pts.delete(e.pointerId); gap = 0;
    if (!tap || !S.last) return;
    if (S.last.pick && on.pick(S.last.pick(...p))) return;
    const hit = S.last.hits.find(k => p[0] >= k.x && p[0] <= k.x + k.w && p[1] >= k.y && p[1] <= k.y + k.h);
    on.tap(hit, S.last.pick?.(...p));
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); S.zoomBy(e.deltaY < 0 ? 1.1 : .9); }, { passive: false });
  return S;
}
// 이어 붙이는 성벽. 성문과 망루는 그림 파일을 씁니다.
const KIT = (() => {
  let c, tw, ox, oy;
  const TH = () => tw * .56, mix = shadeHex;
  const A = (u, v, z = 0) => [ox + (u - v) * tw / 2, oy + (u + v) * TH() / 2 - z * tw * .62];
  const P = (pts, fill) => poly(c, pts, fill);
  function box(u,v,w,d,h,col,z=0,top){P([A(u,v+d,z),A(u+w,v+d,z),A(u+w,v+d,z+h),A(u,v+d,z+h)],col);P([A(u+w,v,z),A(u+w,v+d,z),A(u+w,v+d,z+h),A(u+w,v,z+h)],mix(col,.78));P([A(u,v,z+h),A(u+w,v,z+h),A(u+w,v+d,z+h),A(u,v+d,z+h)],top||mix(col,1.1))}
  const B = {
    wall(u,v,len,dir,col='#d9cfbd'){const w=dir?.5:len,d=dir?len:.5;box(u,v,w,d,.75,col);for(let i=0;i<len;i+=.5){dir?box(u+.32,v+i,.18,.26,.2,col,.75):box(u+i,v+.32,.26,.18,.2,col,.75)}},
  };
  // 그릴 곳과 한 칸 크기를 정한 뒤 씁니다.
  return { on(ctx, size, x, y) { c = ctx; tw = size; ox = x; oy = y; return B; } };
})();
// 내 도시와 친구 도시. 한가운데 광장을 두고 구역이 네 방향으로 나뉩니다.
// 땅, 길, 성벽, 바깥 숲은 한 번만 그려 두고(cityGround) 건물과 주민만 매번 그립니다.
const MID = 12;
// 건물 사이를 벌리는 배율. 저장된 건물 자리(칸 번호)는 그대로 두고 화면에서만 넓힙니다.
const WIDE = 1.3, wideOf = view => (view.isle ? ISLE_WIDE : WIDE), hallOf = view => (view.isle ? ISLE_HALL : [MID, MID]);
const WILD = {
  solar: ['land/palm', 'land/palm', 'decor/rocks'], athena: ['decor/pine', 'land/olive', 'decor/flowers'], hanul: ['decor/pine', 'decor/cherry', 'decor/flowers'],
  nordic: ['land/snowpine', 'land/snowpine', 'decor/rocks'], terra: ['land/crystal', 'decor/pine', 'decor/pine'],
};
const HILL = { solar: 'land/dune', athena: 'land/hill', hanul: 'land/hill', nordic: 'land/snowmount', terra: 'land/crystalhill' };
// 집이 들어서는 순서. 0과 1은 살림집, 2는 큰 집, 3은 쉼터입니다.
const HOME_KIND = [0, 1, 3, 1, 0, 2, 1];
const homeArt = (land, i) => `home/${land}${HOME_KIND[i % 7]}`;
// 도시를 보여 주기 전에 준비할 그림
const cityArt = (land, stage) => [...[0, 1, 2, 3].map(i => `home/${land}${i}`), ...WILD[land], HILL[land], 'land/gate-wood', 'land/tower-wood', 'land/gate-stone', 'land/tower-stone', ...[walkOf(land), 'guard' + stage, 'go-' + land, 'hi-' + land].map(k => MOTION[k][0])];
const HOMES = [[9.2, 14.8], [9.2, 17.6], [5, 16.7], [9.2, 20.3], [1.2, 16.8], [5.2, 20.4], [6.4, 22.3]];
const TOWN_TREES = [[6.2, 9.3, 0], [9.4, 6.4, 1], [2, 9.2, 1], [20.6, 23, 2]];
const ICONS = { farm: 'tech/gather', well: 'tech/water', mill: 'tech/field', library: 'tech/writing', lab: 'tech/gear', wall: 'tech/guard', hut: 'tech/post', fire: 'tech/signal', temple: 'tech/law', train: 'tech/steam', power: 'tech/energy', rocket: 'tech/orbit', beacon: 'tech/scout', smith: 'tech/stone', stable: 'decor/flag', rampart: 'tech/guard', depot: 'tech/gather', tower: 'tech/radar', hangar: 'tech/gear' };
// 건물 위 말풍선을 누르면 이야기할 사람. 나머지 수비대 건물은 수비대가 맡습니다.
const WORKER = { well: 'water', temple: 'scholar' };
const workerOf = id => WORKER[id] || jobOf(id)?.id || (byId(BUILDINGS, id).zone === 'guard' ? 'guard' : 'villager');

// 매끄러운 잡음. 땅 색과 나무 자리를 자연스럽게 흩뜨립니다.
function noise(x, y, s = 1) {
  const f = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, m = t => t * t * (3 - 2 * t);
  return (f(i, j) * (1 - m(a)) + f(i + 1, j) * m(a)) * (1 - m(b)) + (f(i, j + 1) * (1 - m(a)) + f(i + 1, j + 1) * m(a)) * m(b);
}
const cityAt = (tw, ox, oy) => (u, v) => [ox + (u - v) * tw / 2, oy + (u + v) * tw * .28];

function townOf(ids) {
  const s = { town: [] };
  for (const id of ids) { const spot = firstFree(s, id); if (spot) s.town.push({ id, x: spot[0], y: spot[1] }); }
  return s.town;
}
function viewOf(s) {
  const v = { kind: 'city', land: s.tribe, buddy: s.tribe, era: eraOf(s.growth), stage: army(s).stage, town: s.town, techs: s.techs.length, looks: looksOf(s), crew: crewOf(s.town, eraOf(s.growth)), mine: true, lighthouse: helpTotal(s) >= HELP_GOAL };
  v.actors = cityActors(v); return v;
}
function friendView(f) {
  const v = { kind: 'city', land: f.tribe, buddy: f.tribe, era: f.era, stage: f.era, town: townOf(f.town), techs: 1, looks: looksOfEra(f.era), crew: { left: 1 + f.era + f.town.filter(id => id === 'hut').length, rest: new Set() } };
  v.actors = cityActors(v); return v;
}

// 광장 둘레와 네 갈래 길의 갈림점. 주민은 이 길로만 다닙니다.
const ROADS = (() => {
  const r = 2.7, m = MID, p = [[m - r, m - r], [m, m - r], [m + r, m - r], [m + r, m], [m + r, m + r], [m, m + r], [m - r, m + r], [m - r, m], [m, 2], [22.5, m], [m, 22.5], [2, m]];
  const next = p.map((_, i) => (i < 8 ? [(i + 1) % 8, (i + 7) % 8] : []));
  [[1, 8], [3, 9], [5, 10], [7, 11]].forEach(([a, b]) => { next[a].push(b); next[b].push(a); });
  return { p, next };
})();
function cityActors(view) {
  // 주민이 모자라 쉬는 건물에서는 일꾼이 나오지 않습니다.
  const list = [], has = id => view.town.filter(b => b.id === id && !view.crew.rest.has(b));
  has('farm').forEach((f, i) => list.push({ role: 'farmer', u: f.x + (i % 2 ? .1 : 1.35), v: f.y + (i % 2 ? 1.4 : .2), seed: i * 1.7, flip: !(i % 2) }));
  has('mill').forEach((b, i) => list.push({ role: 'farmer', u: b.x + 1.4, v: b.y + .5, seed: i + .8 }));
  [...has('library'), ...has('lab')].forEach((b, i) => list.push({ role: 'scholar', u: b.x + 1.4, v: b.y + .5, seed: i * .4 }));
  [...has('train'), ...has('power'), ...has('rocket')].forEach((b, i) => list.push({ role: 'tech', u: b.x + .3, v: b.y + 1.45, seed: i * .9 }));
  if (!list.some(a => a.role === 'scholar') && view.techs) list.push({ role: 'scholar', u: 8.6, v: 11, seed: .2 });
  if (has('well').length) { const w = has('well')[0], f = has('farm')[0]; list.push({ role: 'water', path: f ? [[w.x + 1.1, w.y + 1.1], [f.x + 1.5, f.y + 1.2]] : [[w.x + 1.1, w.y + 1.1], [15.4, 12]], seed: .7 }); }
  for (let i = 0; i < Math.max(2, Math.min(9, view.crew.left)); i++) list.push({ role: 'villager', road: true, seed: i * .23 });
  // 훈련장: 본부의 수비대 2명에, 요새와 훈련소와 망루에서 나온 부대가 더해집니다. 궁수대는 과녁을 쏩니다.
  const squads = ['guard', ...(has('wall').length ? ['guard'] : []), ...(has('stable').length ? ['rush'] : [])];
  squads.forEach((job, i) => [1, -1].forEach(side => list.push({ role: 'soldier', job, u: 16 + i * 1.9, v: side > 0 ? 7 : 8.9, side, seed: i * .5 })));
  if (has('rampart').length) for (const i of [0, 1]) list.push({ role: 'soldier', job: 'bow', u: 21.3 + i * 1.1, v: 6.6, side: 1, seed: i * .6 });
  if (view.buddy) list.push({ role: 'buddy', key: 'buddy/' + view.buddy, u: 14.6, v: 15.2, seed: .35 });
  return list;
}
function strollTo(a, t) {
  const R = a.roads || ROADS;
  if (!a.to) { a.at = Math.floor(a.seed * 37) % R.p.length; a.from = R.p[a.at]; }
  if (!a.to || t > a.until) {
    a.from = a.to || a.from;
    a.at = R.next[a.at][Math.floor(Math.random() * R.next[a.at].length)]; a.to = R.p[a.at];
    a.start = t + (Math.random() < .3 ? 1600 : 0); a.until = a.start + Math.hypot(a.to[0] - a.from[0], a.to[1] - a.from[1]) * 1150;
  }
  const k = Math.max(0, Math.min(1, (t - a.start) / (a.until - a.start)));
  a.u = a.from[0] + (a.to[0] - a.from[0]) * k; a.v = a.from[1] + (a.to[1] - a.from[1]) * k;
  a.moving = k > 0 && k < 1; a.flip = (a.to[0] - a.to[1]) < (a.from[0] - a.from[1]);
}

// ── 주인공 캐릭터(조수) ──
// 스스로 마을을 돌아다니고, 내 도시에서는 누른 곳이나 방향키 쪽으로 갑니다. 건물은 돌아서 갑니다.
const STEP = .6, SIDE = 37, spotAt = i => [1.2 + (i % SIDE) * STEP, 1.2 + Math.floor(i / SIDE) * STEP];
function blocked(view, u, v) {
  const near = (x, y, r) => Math.abs(u - x) < r && Math.abs(v - y) < r;
  return u < 1.2 || v < 1.2 || u > 22.9 || v > 22.9 || near(...hallOf(view), 2.2) || view.town.some(b => near(b.x, b.y, 1.15)) || (view.isle ? ISLE_DECOR.some(([, x, y, , r]) => near(x, y, r)) || !onIsle(u, v, .86) : HOMES.slice(0, 2 + view.era).some(([x, y]) => near(x + .8, y + .55, .95)) || TOWN_TREES.some(([x, y]) => near(x, y, .5)));
}
const clearLine = (view, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let i = 1; i <= n; i++) if (blocked(view, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
// 갈 수 있는 곳 가운데 목적지에 가장 가까운 곳까지의 길
function routeTo(view, from, to) {
  const wall = Array.from({ length: SIDE * SIDE }, (_, i) => blocked(view, ...spotAt(i))), far = (i, p) => { const [u, v] = spotAt(i); return Math.hypot(u - p[0], v - p[1]); };
  let start = -1; wall.forEach((w, i) => { if (!w && (start < 0 || far(i, from) < far(start, from))) start = i; });
  if (start < 0) return [];
  const back = new Map([[start, -1]]), line = [start]; let best = start;
  for (const i of line) {
    if (far(i, to) < far(best, to)) best = i;
    const x = i % SIDE, y = (i - x) / SIDE;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = y + b, j = p + q * SIDE; if (p >= 0 && q >= 0 && p < SIDE && q < SIDE && !wall[j] && !back.has(j)) { back.set(j, i); line.push(j); } }
  }
  const path = []; for (let i = best; i >= 0; i = back.get(i)) path.unshift(spotAt(i));
  if (!blocked(view, ...to) && clearLine(view, path.at(-1), to)) path.push(to);
  // 곧장 갈 수 있는 곳까지는 꺾지 않고 갑니다.
  const out = [path[0]]; for (let i = 0; i < path.length - 1;) { let j = path.length - 1; while (j > i + 1 && !clearLine(view, path[i], path[j])) j--; out.push(path[j]); i = j; }
  return out;
}
function sendBuddy(view, u, v) { const a = view.actors.find(x => x.role === 'buddy'); if (!a) return; a.route = routeTo(view, [a.u, a.v], [u, v]); a.goal = a.route.at(-1); a.hold = 0; }
function moveBuddy(a, view, still) {
  const now = performance.now(), dt = Math.min(60, now - (a.clock || now)) / 1000; a.clock = now; a.moving = false;
  const go = (du, dv) => { a.u += du; a.v += dv; a.moving = true; if (Math.abs(du - dv) > 1e-4) a.flip = du < dv; };
  if (a.keys && (a.keys[0] || a.keys[1])) {
    a.route = a.goal = null; a.hold = now + 4000;
    // 화면의 위아래와 좌우를 땅의 두 방향으로 바꿉니다. 막히면 벽을 따라 미끄러집니다.
    const [x, y] = a.keys, n = Math.hypot(x + y * 1.8, y * 1.8 - x), du = (x + y * 1.8) / n * dt * 4, dv = (y * 1.8 - x) / n * dt * 4, stuck = blocked(view, a.u, a.v);
    if (stuck || !blocked(view, a.u + du, a.v + dv)) go(du, dv); else if (!blocked(view, a.u + du, a.v)) go(du, 0); else if (!blocked(view, a.u, a.v + dv)) go(0, dv);
    a.u = Math.max(1.2, Math.min(22.9, a.u)); a.v = Math.max(1.2, Math.min(22.9, a.v));
    return;
  }
  if (a.route?.length) {
    const [u, v] = a.route[0], d = Math.hypot(u - a.u, v - a.v), k = dt * (a.goal ? 4 : 1.7);
    if (d <= k) { [a.u, a.v] = a.route.shift(); a.moving = a.route.length > 0; if (!a.route.length) { a.hold = now + (a.goal ? 5000 : 1200 + Math.random() * 2500); a.goal = null; } } else go((u - a.u) / d * k, (v - a.v) / d * k);
    return;
  }
  if (still || view.guests || now < (a.hold ||= now + 2500)) return;
  // 선생님은 광장에 머물며 손님을 맞습니다.
  a.route = routeTo(view, [a.u, a.v], view.isle ? [[14.6, 14.6], [12.6, 14.8], [14.8, 12.6]][Math.floor(Math.random() * 3)] : [a.u + (Math.random() - .5) * 14, a.v + (Math.random() - .5) * 14]);
}

// 바뀌지 않는 땅. 같은 종족과 시대라면 다시 그리지 않습니다.
const GROUND = { key: '', canvas: null, T: 0 };
function cityGround(land, era, small) {
  const key = [land, era, small, ready([...WILD[land], HILL[land]])].join();
  if (GROUND.key === key) return GROUND;
  const T = small ? 50 : 70, W = Math.round(T * 54), H = Math.round(T * 34), el = document.createElement('canvas'), L = LANDS[land];
  el.width = W; el.height = H;
  const c = el.getContext('2d'), oy = H / 2 - MID * 2 * T * .28, at = cityAt(T, W / 2, oy), b = KIT.on(c, T, W / 2, oy);
  const quad = (u, v, w, d, fill) => poly(c, [at(u, v), at(u + w, v), at(u + w, v + d), at(u, v + d)], fill);
  const sea = (u, v) => v - u > 25 + noise(u / 3, v / 3, 3) * 3;
  const cells = [];
  for (let u = -46; u < 72; u++) for (let v = -46; v < 72; v++) { const [x, y] = at(u + .5, v + .5); if (x > -T && x < W + T && y > -T && y < H + T) cells.push([u, v]); }
  cells.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [u, v] of cells) {
    const n = noise(u / 3, v / 3);
    if (sea(u, v)) { quad(u, v, 1.03, 1.03, !sea(u + 2, v) || !sea(u, v - 2) ? '#7be8ea' : n > .5 ? '#58d9df' : '#4ccbd8'); continue; }
    quad(u, v, 1.03, 1.03, !sea(u, v + 1) && !sea(u - 1, v) ? shadeHex(L.grass[(u + v) & 1], .95 + n * .1) : L.sand);
    poly(c, [at(u, v), at(u + 1.02, v), at(u, v + 1.02)], '#ffffff0f');
  }
  // 길과 광장. 산업시대부터 포장도로가 됩니다.
  const [road, edge, tile] = era > 2 ? ['#c9d0d8', '#a9b3bd', '#dde2e7'] : era > 0 ? ['#e3cfa3', '#c8ae78', '#f1e4c4'] : ['#d9ba84', '#c6a56c', '#e3c893'];
  const street = (u, v, w, d) => {
    quad(u, v, w, d, road); c.strokeStyle = edge; c.lineWidth = T * .025;
    if (era) for (let i = 0; i < Math.max(w, d); i += .7) { const q = w > d ? [at(u + i, v), at(u + i, v + d)] : [at(u, v + i), at(u + w, v + i)]; c.beginPath(); c.moveTo(...q[0]); c.lineTo(...q[1]); c.stroke(); }
  };
  street(.6, 11.4, era > 2 ? 29.6 : 22.6, 1.2); street(11.4, 1.4, 1.2, 21.8);
  if (era > 2) street(29, 3, 1.1, 19);
  quad(8.6, 8.6, 6.8, 6.8, road); quad(9, 9, 6, 6, tile);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) quad(9 + i * .6, 9 + j * .6, .6, .6, shadeHex(tile, .95));
  // 훈련장
  quad(14.8, 5.6, 7.8, 4.9, '#d2ae72'); quad(15.1, 5.9, 7.2, 4.3, '#e8cf9b');
  // 뒤쪽 울타리 또는 성벽
  const stone = era > 1;
  for (let i = .6; i < 23; i += 2) for (const dir of [0, 1]) {
    if (stone) dir ? b.wall(.1, i, 2, 1) : b.wall(i, .1, 2, 0);
    else for (let k = 0; k < 2; k += .5) { const [x, y] = dir ? at(.4, i + k) : at(i + k, .4); poly(c, [[x - T * .06, y], [x - T * .06, y - T * .42], [x, y - T * .52], [x + T * .06, y - T * .42], [x + T * .06, y]], k % 1 ? '#a9713f' : '#8f5c31'); }
  }
  // 바깥 숲과 언덕
  const wild = [];
  for (let u = -44; u < 70; u += 1.9) for (let v = -44; v < 70; v += 1.9) {
    const x = u + noise(u, v, 5) * 1.3, y = v + noise(u, v, 6) * 1.3, n = noise(u / 4, v / 4, 9), [px, py] = at(x, y);
    const town = x > -2.4 && x < 26.5 && y > -2.4 && y < 26.5, out = x > 24 && x < 31.8 && y > 1 && y < 23;
    if (town || out || n < (n > .7 && x + y < 14 ? .84 : .58) || noise(u, v, 11) < .45 || sea(x + 1.4, y) || sea(x, y - 1.4) || sea(x, y) || px < -T || px > W + T || py < 0 || py > H + T) continue;
    wild.push([x + y, n > .84 && x + y < 14 ? HILL[land] : WILD[land][Math.floor(noise(u, v, 8) * 2.99)], px, py, n > .84 && x + y < 14 ? 4 : 1.7 + noise(u, v, 4) * .8]);
  }
  wild.sort((a, b) => a[0] - b[0]).forEach(([, k, x, y, s]) => { oval(c, x, y, T * s * .16, T * s * .07, '#0002'); sprite(c, k, x, y, T * s); });
  // 산업시대 전에는 성문 밖이 안개에 덮여 있습니다.
  if (era < 3) for (let i = 0; i < 14; i++) puff(c, ...at(27.6 + i % 2 * 1.6, 2 + i * 1.6), T * 2.6);
  return Object.assign(GROUND, { key, canvas: el, T, W, H });
}
// 주민이 모자라 쉬는 건물 위의 표시
function restTag(c, x, y, tw) {
  c.font = `400 ${Math.max(12, tw * .3)}px Jua,SUIT,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const r = Math.max(11, tw * .26), k = c.measureText('쉬는 중').width / 2 + r * .7;
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - k, y - r, k * 2, r * 2, r * .8); c.fill(); c.fillStyle = '#3f5669'; c.fillText('쉬는 중', x, y + 1);
}
function puff(c, x, y, r, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(1, .56);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fffffff2'); g.addColorStop(.55, '#ffffffb8'); g.addColorStop(1, '#ffffff00');
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
}

function drawCity(c, w, h, view, cam, t, o = {}) {
  const tw = cam.tw, span = tw * wideOf(view), ox = w / 2 + cam.x, oy = h / 2 + cam.y - MID * 2 * span * .28, at = cityAt(span, ox, oy), still = calm.matches, night = o.phase === 'night';
  if (still) t = 1200;
  const L = LANDS[view.land], zones = view.isle ? [] : ZONES;
  if (view.isle) isleGround(c, at, tw, L, still ? 1200 : t);
  else {
    const G = cityGround(view.land, view.era, w < 760), k = span / G.T;
    c.fillStyle = L.grass[0]; c.fillRect(0, 0, w, h);
    c.drawImage(G.canvas, ox - G.W * k / 2, h / 2 + cam.y - G.H * k / 2, G.W * k, G.H * k);
  }
  const quad = (u, v, s, fill) => poly(c, [at(u - s, v - s), at(u + s, v - s), at(u + s, v + s), at(u - s, v + s)], fill);
  const hero = view.actors.find(a => a.role === 'buddy'), items = [], hits = [], tops = [], put = (d, f) => items.push([d, f]);
  const seen = (x, y, m) => x > -m && x < w + m && y > -m * .4 && y < h + m;

  // 빈터. 지을 자리를 고를 때는 그 구역만 노랗게 빛납니다.
  for (const z of zones) {
    const free = z.lots.filter(([x, y]) => (o.place ? o.place(z.id, x, y) : !view.town.some(b => b.x === x && b.y === y)));
    if (z.era > view.era) continue;
    for (const [x, y] of o.place ? free : view.mine ? free.slice(0, 1) : []) {
      quad(x, y, 1.15, o.place ? `rgba(255,201,71,${.62 + .24 * Math.sin(t / 260)})` : '#ffffff38');
      const [cx, cy] = at(x, y), q = [at(x - 1.15, y - 1.15), at(x + 1.15, y - 1.15), at(x + 1.15, y + 1.15), at(x - 1.15, y + 1.15)];
      c.save(); c.setLineDash([tw * .16, tw * .11]); c.lineWidth = Math.max(1.5, tw * .045); c.strokeStyle = o.place ? '#7a5200' : '#ffffffe0'; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.stroke(); c.restore();
      c.fillStyle = o.place ? '#7a5200' : '#fff'; c.fillRect(cx - tw * .22, cy - tw * .04, tw * .44, tw * .08); c.fillRect(cx - tw * .04, cy - tw * .22, tw * .08, tw * .44);
      if (!o.place) hits.push({ lot: z.id, x: cx - tw * .8, y: cy - tw * .45, w: tw * 1.6, h: tw * .9 });
    }
  }

  if (view.isle) for (const [key, u, v, s] of ISLE_DECOR) put(u + v + .6, () => { const [x, y] = at(u + .3, v + .3); if (seen(x, y, tw * s)) { oval(c, x, y - tw * .08, tw * s * .3, tw * s * .13, '#0002'); sprite(c, key, x, y, tw * s); } });
  else { for (const [u, v, i] of TOWN_TREES) put(u + v, () => { const [x, y] = at(u, v), key = WILD[view.land][i]; if (seen(x, y, tw * 2)) { oval(c, x, y, tw * .3, tw * .13, '#0002'); sprite(c, key, x, y, tw * (key === 'decor/flowers' ? 1.3 : 2)); } });
  HOMES.slice(0, 2 + view.era).forEach(([u, v], i) => put(u + v + 2.2, () => { const [x, y] = at(u + 1.25, v + .95); if (!seen(x, y, tw * 3)) return; oval(c, x, y - tw * .3, tw * .85, tw * .38, '#0002'); sprite(c, homeArt(view.land, i), x, y, tw * 2.4); }));
  // 성문과 망루
  const wall = view.era > 1 ? 'stone' : 'wood';
  for (const [u, v, k, s] of [[.4, .4, 'tower', 2.8], [23.3, .4, 'tower', 2.8], [.4, 23.3, 'tower', 2.8], [.8, 12.4, 'gate', 3.7]]) put(u + v, () => { const [x, y] = at(u, v); if (seen(x, y, tw * 3)) sprite(c, `land/${k}-${wall}`, x, y, tw * s); }); }
  if (!view.isle) for (const [u, v] of [[9.1, 14.7], [14.7, 9.1]]) put(u + v + .4, () => { const [x, y] = at(u + .1, v + .1); sprite(c, 'decor/flag', x, y, tw * 1.2); });
  if (view.lighthouse && !view.isle) put(24, () => { const [x, y] = at(1.5, 11); oval(c, x, y - tw * 2.3, tw * .8, tw * .7, `rgba(255,233,138,${.3 + .08 * Math.sin(t / 500)})`); sprite(c, 'decor/lighthouse', x, y, tw * 2.8); });

  const [hu, hv] = hallOf(view);
  put(hu + hv + 2.6, () => {
    const [x, y] = at(hu + 1.15, hv + 1.15), [cx, cy] = at(hu, hv);
    oval(c, cx, cy + tw * .2, tw * 2.3, tw * 1.05, '#0002');
    if (night) oval(c, x, y - tw * 1.2, tw * 2.4, tw * 1.7, '#ffcf6b26');
    if (view.isle) isleBeam(c, x, y, tw, t);
    sprite(c, 'hall/' + ERAS[view.era].hall, x, y, tw * (view.isle ? 6.2 : 5.7));
    if (view.isle) isleStars(c, x, y, tw, t);
    hits.push({ hall: true, x: x - tw * 1.8, y: y - tw * 4, w: tw * 3.6, h: tw * 4 });
  });
  for (const b of view.town) put(b.x + b.y + 1.2, () => {
    const [x, y] = at(b.x + .62, b.y + .62), age = b.born ? (performance.now() - b.born) / 1000 : 9, s = tw * (zoneOf(b.id).id === 'guard' && b.id !== 'wall' ? 2.65 : 2.95);
    if (!seen(x, y, s)) return;
    if (age < 1.4 && !still) { // 뚝딱뚝딱 짓는 모습
      sprite(c, houseArt(b.id), x, y, s, { rise: Math.max(.04, age / 1.4) });
      for (let i = 0; i < 5; i++) { const q = (age * 2.2 + i / 5) % 1; oval(c, x + (i - 2) * tw * .5, y - q * tw * .4, tw * .2 * (1 - q * .5), tw * .13 * (1 - q), '#fff8'); }
    } else {
      const j = age < 2 && !still ? 1 + Math.sin((age - 1.4) * 14) * .06 * (2 - age) : 1;
      oval(c, x, y - tw * .5, tw * 1.25, tw * .56, '#0002'); if (j !== 1 || !MOTION[b.id] || !alive(c, b.id, x, y, tw, t + b.x * 370, still)) sprite(c, houseArt(b.id), x, y, s, { sy: j });
      if (age > 1.4 && age < 2.6) for (let i = 0; i < 7; i++) { const a = i * .9, r = (age - 1.4) * tw * 1.7; c.globalAlpha = Math.max(0, 2.6 - age); star(c, x + Math.cos(a) * r, y - tw + Math.sin(a) * r * .8, tw * .16, i % 2 ? '#ffc947' : '#fff'); c.globalAlpha = 1; }
    }
    if (age > 2 && ['hut', 'train', 'power'].includes(b.id)) for (let i = 0; i < 3; i++) { const q = (t / 2600 + i / 3 + b.x * .2) % 1; oval(c, x + tw * (.25 + q * .25), y - tw * (1.5 + q), tw * (.1 + q * .16), tw * (.09 + q * .12), `rgba(255,255,255,${.5 * (1 - q)})`); }
    if (b.id === 'fire' || (night && b.id !== 'farm')) oval(c, x, y - tw * .3, tw * (1.2 + .05 * Math.sin(t / 130 + b.x)), tw * .8, '#ffb84728');
    hits.push({ b, x: x - tw * 1.05, y: y - tw * 2.2, w: tw * 2.1, h: tw * 2.25 });
    if (view.crew?.rest.has(b)) tops.push(() => restTag(c, x, y - tw * 2.1, tw));
    if (b.tag) tops.push(() => isleTag(c, x, y - tw * (b.tag === 'have' ? .1 : 2.2), tw, b, t));
    if (!o.place && age > 3 && !b.heard && view.mine && !view.crew.rest.has(b) && tops.length < 4) tops.push(() => {
      const hide = hero && Math.abs(hero.sx - x) < tw * 1.1 && Math.abs(hero.sy + tw * .8 - (y - tw * 2.6)) < tw * 1.3; if (hide) c.globalAlpha = .25;
      // 건물 위 말풍선. 누르면 그곳의 주민이 이야기합니다.
      const r = tw * .36, by = y - tw * 2.4 - (still ? 0 : Math.abs(Math.sin(t / 700 + b.x)) * tw * .1);
      c.fillStyle = '#10263f22'; c.beginPath(); c.roundRect(x - r, by - r * 1.8 + 3, r * 2, r * 1.9, r * .5); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - r, by - r * 1.8, r * 2, r * 1.9, r * .5); c.fill(); poly(c, [[x - r * .25, by], [x + r * .25, by], [x, by + r * .4]], '#fff');
      const im = IMG[ICONS[b.id]]; if (im) c.drawImage(im, x - r * .8, by - r * 1.65, r * 1.6, r * 1.6);
      c.globalAlpha = 1; if (hide) return;
      hits.push({ ask: b, x: x - r * 1.2, y: by - r * 2, w: r * 2.4, h: r * 2.6 });
    });
  });

  for (const a of view.actors) {
    if (a === hero) moveBuddy(a, view, still);
    else if (a.road) { if (!a.to || !still) strollTo(a, still ? performance.now() : t); }
    else if (a.path) { const q = (t / 6400 + a.seed) % 2, f = q < 1 ? q : 2 - q, [p0, p1] = a.path; a.u = p0[0] + (p1[0] - p0[0]) * f; a.v = p0[1] + (p1[1] - p0[1]) * f; a.moving = true; a.flip = (q < 1) === (p1[0] - p1[1] < p0[0] - p0[1]); }
    put(a.u + a.v + .05, () => {
      const [x, y] = at(a.u, a.v); let s = tw * 1.7;
      if (a.role === 'soldier') {
        s = tw * 1.8; drill(c, x, y, tw * (view.isle ? 1.05 : 1.22), a, view.looks[a.job || 'guard'], t, still);
      } else if (a.key) {
        s = tw * (a !== hero ? 2.15 : view.isle ? 2.9 : 2.4);
        // 대회에 온 친구들은 번갈아 손을 흔듭니다.
        if (a.role === 'guest' && !a.act && (t / 5200 + a.seed) % 1 < .02) act(a, 'hi');
        a.paint = () => buddy(c, a, x, y, s, performance.now(), still);
        oval(c, x, y, tw * .5, tw * .21, '#0003'); a.paint();
      } else person(c, x, y, tw * 1.24, a, a.folk || view.land, t, still, view.looks[a.role]);
      a.sx = x; a.sy = y - s * (a.paint ? .8 : .95); hits.push({ a, x: x - s * .4, y: y - s, w: s * .8, h: s * 1.05 });
    });
  }
  // 주인공이 갈 곳
  if (hero?.goal) { const [x, y] = at(...hero.goal), r = tw * (.42 + (still ? 0 : .06 * Math.sin(t / 130))); c.strokeStyle = '#fff'; c.lineWidth = tw * .11; c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, 7); c.stroke(); c.strokeStyle = '#ff9d2e'; c.lineWidth = tw * .055; c.stroke(); }
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  // 건물 뒤에 있어도 어디 있는지 비쳐 보입니다.
  if (hero?.paint) { c.globalAlpha = .55; hero.paint(); c.globalAlpha = 1; const i = hits.findIndex(h => h.a === hero); if (i >= 0) hits.push(...hits.splice(i, 1)); }
  // 구역 이름
  c.font = `400 ${Math.max(13, tw * .32)}px Jua,SUIT,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const z of view.isle ? ISLE_SIGNS : zones) if (!(z.era > view.era)) { const [x, y] = at(...z.at), tx = c.measureText(z.name).width / 2 + 9, r = Math.max(12, tw * .28); c.fillStyle = '#203855d9'; c.beginPath(); c.roundRect(x - tx, y - r, tx * 2, r * 2, r * .7); c.fill(); c.fillStyle = '#fff'; c.fillText(z.name, x, y + 1); }
  tops.forEach(f => f());
  if (view.isle && !still) fireworks(c, w, h, tw, t);

  if (view.land === 'nordic') for (let i = 0; i < 46; i++) { const q = (t / 9000 + i * .137) % 1, x = ((i * 97.3 + Math.sin(t / 1500 + i) * 14) % w + w) % w; oval(c, x, q * h, 1.4 + i % 3, 1.4 + i % 3, '#ffffffd8'); }
  if (view.land === 'hanul') for (let i = 0; i < 14; i++) { const q = (t / 11000 + i * .271) % 1; oval(c, (i * 131.7 + q * 160) % w, q * h, 3.2, 2, '#ffb3cfd8'); }
  return { hits: hits.reverse(), pick: (px, py) => { const a = (px - ox) / (span / 2), b = (py - oy) / (span * .28); return { u: (a + b) / 2, v: (b - a) / 2 }; } };
}
SCENES.city = {
  base: (w, h) => Math.max(w < 760 ? 33 : 38, Math.min(w / 26, h / 15.6)), zoom: [.8, 2.6], draw: drawCity,
  // 그려 둔 땅의 끝이 보이지 않을 만큼만 끌 수 있습니다.
  reach: (tw, w, h) => (tw *= WIDE, [Math.max(0, Math.min(tw * 14, tw * 27 - w / 2)), Math.max(0, Math.min(tw * 9, tw * 17 - h / 2))]),
};
// 선생님 섬(아스테리아). 도시와 같은 좌표와 그리기(drawCity)를 쓰고, 땅과 건물 자리만 다릅니다.
// 가운데 광장을 두고 큰길이 섬을 아홉 구역으로 나눕니다. 건물끼리 가리지 않도록 낮은 건물(밭)은 앞쪽, 높은 건물은 뒤쪽에 둡니다.
const ISLE_WIDE = 1.7, ISLE_HALL = [5, 5];
const ISLE_TOWN = [
  ['temple', 10.2, 2.4], ['library', 13.8, 2.4], ['lab', 10.2, 6], ['library', 13.8, 6],
  ['mill', 17.8, 1.9], ['well', 21.3, 2.2], ['farm', 17.8, 5.7], ['farm', 21.3, 5.9],
  ['rampart', 1, 10.2], ['wall', 3.75, 10.2], ['stable', 6.5, 10.2], ['smith', 1, 14], ['depot', 3.75, 14], ['hangar', 6.5, 14],
  ['power', 17.9, 10.2], ['tower', 21.5, 10.2], ['train', 17.9, 14], ['rocket', 21.5, 14],
  ['hut', 10.2, 17.9], ['fire', 13.8, 17.9], ['hut', 10.2, 21.4], ['beacon', 13.8, 21.4],
];
// [그림, u, v, 크기, 지나갈 수 없는 거리]
const ISLE_DECOR = [
  // 다섯 문명의 집이 모인 마을
  ...[['terra0', 1.2, 17.9], ['hanul0', 3.9, 17.9], ['solar1', 6.6, 17.9], ['athena0', 3.6, 21.2], ['nordic1', 6.6, 21.2], ['solar0', 17.9, 17.9], ['athena2', 21.3, 17.9], ['nordic0', 17.9, 21.3], ['hanul3', 21.1, 21.1]].map(([k, u, v]) => ['home/' + k, u, v, 2.5, .95]),
  ['monument/4', 12.2, 12.2, 3.5, 1.2], ['decor/lighthouse', 12, 23.5, 2.9, .5],
  ...[[9.1, 9.1], [15, 9.1], [9.1, 15]].map(([u, v]) => ['decor/flag', u, v, 1.3, .3]),
  ...[[2.2, 7.1], [7.1, 2.2], [.9, 5], [5, .9], [23.7, 8.1], [8.1, 23.6]].map(([u, v]) => ['decor/cherry', u, v, 1.8, .4]),
  ...[[2.4, 2.4], [7.2, .8], [.8, 7.2], [12, .5], [15.4, .2], [23.6, 12], [.2, 15.9]].map(([u, v]) => ['decor/pine', u, v, 1.7, .4]),
  ...[[10.3, 14.6], [14.6, 10.3], [12, 4.2], [19.7, 12.1], [12, 19.6], [19.5, 19.6], [5.2, 19.6], [5.1, 12.1], [19.5, 3.9]].map(([u, v]) => ['decor/flowers', u, v, 1.1, .3]),
];
const ISLE_SIGNS = [['연구 구역', 12, 8.1], ['농사 구역', 19.6, 8.1], ['훈련 구역', 8.1, 12], ['미래 구역', 19.7, 15.9], ['다섯 문명 마을', 8.1, 19.6]].map(([name, u, v]) => ({ name, at: [u, v] }));
// 주민이 다니는 큰길: 네 모퉁이와 여덟 끝
const ISLE_ROADS = {
  p: [[8.1, 8.1], [15.9, 8.1], [15.9, 15.9], [8.1, 15.9], [8.1, 1.2], [1.2, 8.1], [15.9, 1.2], [22.8, 8.1], [15.9, 22.8], [22.8, 15.9], [8.1, 22.8], [1.2, 15.9]],
  next: [[1, 3, 4, 5], [0, 2, 6, 7], [1, 3, 8, 9], [2, 0, 10, 11], [0], [0], [1], [1], [2], [2], [3], [3]],
};
const ISLE_R = 12.6;
const onIsle = (u, v, k = 1) => ((u - MID) / ISLE_R) ** 4 + ((v - MID) / ISLE_R) ** 4 < k ** 4;
const ISLE_RIM = (() => {
  const rnd = seeded('studia-rim'), n = 48;
  return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), r = ISLE_R / (x ** 4 + y ** 4) ** .25 + (rnd() - .5) * .7; return [MID + x * r, MID + y * r]; });
})();
const ISLE_TILES = Array.from({ length: 26 * 26 }, (_, i) => [i % 26 - 1, Math.floor(i / 26) - 1]).filter(([u, v]) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => onIsle(u + a, v + b, .965)));

function teacherView(guests) {
  const v = { kind: 'isle', isle: true, land: 'teacher', buddy: 'teacher', era: 5, stage: 5, techs: 36, looks: looksOfEra(5), lighthouse: true, guests, town: ISLE_TOWN.map(([id, x, y]) => ({ id, x, y })) };
  const list = v.actors = [];
  for (const [u, v, flip] of [[12, 6.6, true], [15.1, 4.4, false]]) list.push({ role: 'scholar', u, v, seed: u * .1, flip });
  for (const [x, y] of [[17.8, 5.7], [21.3, 5.9]]) list.push({ role: 'farmer', u: x - 1, v: y + .9, seed: x });
  for (const [u, v] of [[19.6, 11.8], [19.6, 15.2]]) list.push({ role: 'tech', u, v, seed: v });
  for (let i = 0; i < 8; i++) list.push({ role: 'villager', road: true, roads: ISLE_ROADS, folk: TRIBES[i % 5].id, seed: i * .13 });
  // 광장 앞쪽. 대회 때는 친구들의 조수가 모이고, 평소에는 로봇 수비대가 훈련합니다.
  if (guests) guests.forEach((id, i) => { const k = i - (guests.length - 1) / 2; list.push({ role: 'guest', key: 'buddy/' + id, u: 14.2 + k * 1.05, v: 14.2 - k * 1.05, seed: i * .2 }); });
  else for (let i = 0; i < 4; i++) list.push({ role: 'soldier', job: i < 2 ? 'guard' : 'rush', u: [14.5, 14.5, 9.2, 10.9][i], v: [9.2, 10.9, 14.5, 14.5][i], side: i % 2 ? -1 : 1, seed: (i >> 1) * .5 });
  list.push({ role: 'buddy', key: 'buddy/teacher', u: guests ? 9.4 : 14.6, v: guests ? 11.6 : 14.6, seed: .35 });
  return v;
}
function isleGround(c, at, tw, L, t) {
  const drop = tw * 1.1, ring = k => ISLE_RIM.map(([u, v]) => { const p = at(MID + (u - MID) * k, MID + (v - MID) * k); return [p[0], p[1] + drop]; });
  const quad = (u, v, w, d, fill) => poly(c, [at(u, v), at(u + w, v), at(u + w, v + d), at(u, v + d)], fill);
  // 얕은 바다, 물거품, 모래사장
  poly(c, ring(1.24 + .008 * Math.sin(t / 1300)), '#58d9df55'); poly(c, ring(1.15), '#7be8ea88'); poly(c, ring(1.08 + .005 * Math.sin(t / 900)), '#ffffffb0'); poly(c, ring(1.055), L.sand);
  // 절벽
  const top = ISLE_RIM.map(p => at(...p));
  top.forEach((p, i) => {
    const q = top[(i + 1) % top.length]; if (q[0] >= p[0]) return; // 앞쪽 면만
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + drop * (.45 + i % 3 * .12)], k = i < top.length / 4 ? .92 : 1.06;
    poly(c, [p, q, [q[0], q[1] + drop], [p[0], p[1] + drop]], shadeHex(L.rock[1], k)); poly(c, [p, q, m], shadeHex(L.rock[0], k)); poly(c, [m, [p[0], p[1] + drop], [q[0], q[1] + drop]], shadeHex(L.rock[1], k * .9));
  });
  poly(c, top.map(p => [p[0], p[1] + tw * .1]), shadeHex(L.edge, .82)); poly(c, top, L.edge);
  for (const [u, v] of ISLE_TILES) quad(u, v, 1.02, 1.02, L.grass[(u + v) & 1]);
  // 금빛 테두리를 두른 큰길과 광장
  for (const [m, fill] of [[.62, '#e2b23c'], [.5, '#f3efe0']]) for (const p of [8.1, 15.9]) { quad(p - m, .7, m * 2, 22.6, fill); quad(.7, p - m, 22.6, m * 2, fill); }
  quad(8.6, 8.6, 6.8, 6.8, '#e2b23c'); quad(8.75, 8.75, 6.5, 6.5, '#f3efe0');
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) quad(8.82 + i * .71, 8.82 + j * .71, .71, .71, '#e6dfc6');
  quad(10.4, 10.4, 3.2, 3.2, '#e2b23c'); quad(10.55, 10.55, 2.9, 2.9, '#a6e06d');
}
// 본부에서 하늘로 오르는 빛, 둘레를 도는 별, 하늘의 불꽃
function isleBeam(c, x, y, tw, t) {
  const top = y - tw * 12, g = c.createLinearGradient(0, y - tw * 2, 0, top), k = .8 + .2 * Math.sin(t / 700);
  g.addColorStop(0, `rgba(255,240,170,${.6 * k})`); g.addColorStop(1, 'rgba(255,240,170,0)');
  poly(c, [[x - tw * .7, y - tw * 2], [x + tw * .7, y - tw * 2], [x + tw * 1.9, top], [x - tw * 1.9, top]], g);
  oval(c, x, y - tw * 2.6, tw * 3.2, tw * 2.6, `rgba(255,225,120,${.2 * k})`);
}
function isleStars(c, x, y, tw, t) {
  for (let i = 0; i < 6; i++) { const a = t / 2600 + i * Math.PI / 3, front = Math.sin(a) > -.2; if (front) star(c, x + Math.cos(a) * tw * 3, y - tw * 3 + Math.sin(a) * tw * .8, tw * (.15 + .06 * Math.sin(a)), i % 2 ? '#ffc947' : '#fff'); }
}
function fireworks(c, w, h, tw, t) {
  for (let i = 0; i < 2; i++) {
    const q = (t / 3400 + i * .5) % 1, n = Math.floor(t / 3400 + i * .5) + i * 7, x = w * (.12 + .76 * noise(n, i, 21)), y = h * (.13 + .14 * noise(n, i, 22)), hue = ['#ffc947', '#ff8fb8', '#7be8ea'][n % 3];
    if (q > .5) continue;
    c.globalAlpha = 1 - q * 2;
    for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6, r = tw * 1.9 * Math.sqrt(q * 2); star(c, x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * tw * 1.5, tw * .13, j % 2 ? hue : '#fff'); }
    c.globalAlpha = 1;
  }
}
// 건물 위 표시. 초록 체크: 내 도시에도 있음, 노란 말풍선: 지금 지을 수 있음.
function isleTag(c, x, y, tw, b, t) {
  const r = Math.max(9, tw * .24);
  if (b.tag === 'have') { oval(c, x, y, r, r, '#fff'); oval(c, x, y, r * .82, r * .82, '#2f9a5f'); c.strokeStyle = '#fff'; c.lineWidth = r * .28; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .38, y + r * .02); c.lineTo(x - r * .08, y + r * .32); c.lineTo(x + r * .42, y - r * .28); c.stroke(); return; }
  const k = r * 1.7, by = y - Math.abs(Math.sin(t / 500)) * tw * .12, im = IMG[houseArt(b.id)];
  c.fillStyle = '#ffc947'; c.beginPath(); c.roundRect(x - k, by - k * 1.7, k * 2, k * 1.9, k * .45); c.fill(); poly(c, [[x - k * .3, by + k * .15], [x + k * .3, by + k * .15], [x, by + k * .6]], '#ffc947');
  if (im) c.drawImage(im, x - k * .85, by - k * 1.6, k * 1.7, k * 1.7);
}
SCENES.isle = {
  draw: drawCity, zoom: [.7, 2.8], reach: tw => [tw * 17, tw * 11],
  base: (w, h) => (w < 760 ? 27 : Math.max(33, Math.min(w / 34, (h - 90) / 19.5))),
};
// 대륙 지도. 규칙은 game.js의 "대륙" 부분에 있습니다.
// 땅, 국경, 안개는 바뀔 때만 다시 그리고(paintLand) 빛나는 칸, 조수, 배만 매번 그립니다.
const CIV = { solar: '#e8912d', athena: '#2f77d0', hanul: '#e0528a', nordic: '#4a5fc4', terra: '#8a4fd0' };
// 새 친구는 종족이 겹칠 수 있으므로 국경 색을 따로 씁니다.
const LATE_COLORS = ['#0f9a8a', '#b5532a', '#5b6fe0', '#2a8fa8', '#a83f8f', '#6b8f1f'];
const SOIL = { solar: ['#f0cf85', '#e9c475'], athena: ['#cfd98a', '#c3d07c'], hanul: ['#93d660', '#86ca54'], nordic: ['#f5fafd', '#e6f0f6'], terra: ['#d98a6a', '#cf7d5e'], none: ['#c9dc9c', '#bed390'] };
const CLIFF = { solar: '#c08a4c', athena: '#d8c7a4', hanul: '#9c7049', nordic: '#8ea5b9', terra: '#8c4c4a', none: '#a98c62' };
const TREE = { solar: 'land/palm', athena: 'land/olive', hanul: 'decor/cherry', nordic: 'land/snowpine', terra: 'land/crystal', none: 'decor/pine' };
const LAND_ART = ['hill', 'dune', 'snowmount', 'crystalhill', 'palm', 'snowpine', 'crystal', 'olive', 'lake', 'mine', 'ruin', 'boat'].map(k => 'land/' + k).concat([1, 2, 3, 4].map(i => 'monument/' + i));
const worldArt = v => [...LAND_ART, ...new Set(Object.values(v.at).flatMap(a => [0, 1].map(i => `home/${a.tribe}${i}`)))];
// 선생님 섬의 가운데. 대륙 왼쪽 바다에 있습니다.
const ISLE_AT = [STEP_B[0] - STEP_A[0] + .5, STEP_B[1] - STEP_A[1] + 1.1];
const colorOf = id => { const i = NEWCOMERS.findIndex(f => f.id === id); return i < 0 ? CIV[byId(FRIENDS, id).tribe] : LATE_COLORS[i]; };

function worldView(s) {
  const w = s.world, seats = Object.entries(w.seat), at = {}, land = [];
  for (const [id, slot] of seats) at[slot] = { id, tribe: id === 'me' ? s.tribe : byId(PEOPLE, id).tribe, era: id === 'me' ? eraOf(s.growth) : byId(PEOPLE, id).era, color: id === 'me' ? '#e5348b' : colorOf(id) };
  for (const [k, p] of PLOTS) if (p.slot < regionCount(w)) land.push(k);
  const mine = new Set(plotsOf(w, 'me')), near = new Set([...mine].flatMap(k => { const [u, v] = unpk(k); return [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => pk(u + a, v + b))); }));
  const v = { kind: 'world', s, w, at, slots: regionCount(w), land, near, open: flagsLeft(s) > 0 ? openPlots(w, 'me') : [], buddy: s.tribe, actors: [] };
  v.garden = !v.open.length && flagsLeft(s) > 0 ? [...mine].filter(k => canGarden(s, k)) : [];
  // 고향 땅까지 합친 영토. 국경선은 이 둘레에 그립니다.
  v.owner = new Map(land.map(k => [k, holder(w, k)]));
  v.fog = new Set(land.filter(k => !v.owner.get(k) && !near.has(k) && !(at[PLOTS.get(k).slot] === undefined && far(k, PLOTS.get(k).slot) < 1.2)));
  v.key = JSON.stringify([w.own, w.seat, w.garden, s.tribe, eraOf(s.growth), Object.keys(w.met).map(id => [id, towerOf(s, id)])]);
  const xs = [], ys = []; for (const k of land) { const [a, b] = unpk(k); xs.push((a - b) / 2); ys.push((a + b) * .28); }
  v.box = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...ys) - 1.1, Math.max(...ys) + 1.1];
  v.box[0] = Math.min(v.box[0], (ISLE_AT[0] - ISLE_AT[1]) / 2 - 2.2);
  v.mid = [(v.box[0] + v.box[1]) / 2, (v.box[2] + v.box[3]) / 2];
  return v;
}

const LAND = { key: '', canvas: null };
function paintLand(v, small) {
  const key = v.key + small + ready(worldArt(v));
  if (LAND.key === key) return LAND;
  const [x0, x1, y0, y1] = [v.box[0] - .6, v.box[1] + .6, v.box[2] - .6, v.box[3] + .8];
  const T = Math.min(small ? 112 : 168, 4000 / (x1 - x0)), el = LAND.canvas || document.createElement('canvas');
  el.width = Math.ceil((x1 - x0) * T); el.height = Math.ceil((y1 - y0) * T);
  const c = el.getContext('2d'), at = cityAt(T, -x0 * T, -y0 * T);
  const quad = (u, w, a, d, fill) => poly(c, [at(u, w), at(u + a, w), at(u + a, w + d), at(u, w + d)], fill);
  const slotOf = k => PLOTS.get(k).slot, has = new Set(v.land), tribeOf = k => v.at[slotOf(k)]?.tribe || 'none';
  const cells = v.land.map(k => [k, ...unpk(k)]).sort((p, q) => p[1] + p[2] - q[1] - q[2]);
  // 얕은 바다
  for (const m of [.5, .24]) for (const [, u, w] of cells) quad(u - m, w - m + .14, 1 + m * 2, 1 + m * 2, m > .3 ? '#7be8ea66' : '#63dde2');
  const draw = [], put = (d, f) => draw.push([d, f]);
  const house = (tribe, i, u, w) => put(u + w + .12, () => { const [x, y] = at(u + .1, w + .1); oval(c, x, y - T * .06, T * .24, T * .1, '#0002'); sprite(c, `home/${tribe}${i}`, x, y, T * .6); });
  for (const [k, u, w] of cells) {
    const tribe = tribeOf(k), soil = SOIL[tribe], own = v.w.own[k], lit = own ? .99 : v.owner.get(k) ? .93 : .84, h = T * .12;
    const [, B, C, D] = [at(u, w), at(u + 1, w), at(u + 1, w + 1), at(u, w + 1)];
    if (!has.has(pk(u, w + 1))) poly(c, [D, C, [C[0], C[1] + h], [D[0], D[1] + h]], CLIFF[tribe]);
    if (!has.has(pk(u + 1, w))) poly(c, [C, B, [B[0], B[1] + h], [C[0], C[1] + h]], shadeHex(CLIFF[tribe], .8));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quad(u + i / 3, w + j / 3, .345, .345, shadeHex(soil[(i + j + u + w) & 1], lit + noise(u + i / 3, w + j / 3, 3) * .07));
  }
  // 안개는 땅 위에 깔고, 주인이 있는 땅은 그 위로 다시 드러냅니다.
  for (const k of v.fog) { const [u, w] = unpk(k); puff(c, ...at(u + .5, w + .45), T * .95); }
  c.globalAlpha = .8;
  for (const [k, u, w] of cells) if (v.owner.get(k)) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quad(u + i / 3, w + j / 3, .34, .34, shadeHex(SOIL[tribeOf(k)][(i + j + u + w) & 1], (v.w.own[k] ? .99 : .93) + noise(u + i / 3, w + j / 3, 3) * .07));
  c.globalAlpha = 1;
  // 국경선
  for (const [k, u, w] of cells) {
    const id = v.owner.get(k); if (!id) continue;
    const col = v.at[v.w.seat[id]].color, m = .035, h = T * (id === 'me' ? .1 : .06);
    for (const [n, p, q] of [[pk(u, w - 1), [u, w + m], [u + 1, w + m]], [pk(u - 1, w), [u + m, w], [u + m, w + 1]], [pk(u, w + 1), [u, w + 1 - m], [u + 1, w + 1 - m]], [pk(u + 1, w), [u + 1 - m, w], [u + 1 - m, w + 1]]])
      if (v.owner.get(n) !== id) for (let i = 0; i < 8; i++) {
        const f = g => at(p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g), [x, y] = f(i / 8 + .02), [z, t] = f(i / 8 + .095);
        poly(c, [[x, y], [z, t], [z, t - h], [x, y - h]], col);
      }
  }
  // 만난 친구와 잇는 길
  for (const id of Object.keys(v.w.met)) {
    const e = borderWith(v.w, id); if (!e) continue;
    const mid = k => { const [a, d] = unpk(k); return [a + .5, d + .5]; }, pts = [SLOTS[v.w.seat.me], mid(e[0]), mid(e[1]), SLOTS[v.w.seat[id]]].map(p => at(...p));
    c.lineCap = c.lineJoin = 'round';
    for (const [col, wd] of [['#b98f55', .15], ['#f1dfb5', .1]]) { c.strokeStyle = col; c.lineWidth = T * wd; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }
  }
  // 수도: 본부와 종족의 집
  for (const [slot, civ] of Object.entries(v.at)) {
    const [cu, cv] = SLOTS[slot], hall = 'hall/' + ERAS[civ.era].hall, spots = [[-2.7, .3], [.6, -2.6], [-2.4, -2.2], [1.3, -1.2], [-1.4, 1.4], [-.7, -2.8]];
    spots.slice(0, 2 + Math.min(4, civ.era)).forEach(([a, d], i) => house(civ.tribe, i % 2, cu + (a + .8) / 3, cv + (d + .6) / 3));
    put(cu + cv + .5, () => { const [x, y] = at(cu + .32, cv + .32); oval(c, x, y - T * .1, T * .5, T * .22, '#0002'); sprite(c, hall, x, y, T * 1.35); });
  }
  // 구역마다 다른 지형
  const start = new Set(Object.values(v.w.seat).flatMap(slot => REGION_SHAPE.slice(0, 4).map(([u, w]) => pk(SLOTS[slot][0] + u, SLOTS[slot][1] + w))));
  for (const [k, u, w] of cells) {
    if (start.has(k) || v.fog.has(k)) continue;
    const tribe = tribeOf(k), kind = landmark(k).id, own = v.w.own[k], garden = v.w.garden[k];
    const add = (key, a, d, s) => put(u + w + a + d, () => { const [x, y] = at(u + a, w + d); oval(c, x, y, T * s * .17, T * s * .07, '#0002'); sprite(c, key, x, y, T * s); });
    if (!v.owner.get(k) && !v.near.has(k)) { if (seeded(k)() < .4) add('decor/pine', .5, .5, .42); continue; }
    if (garden) { add(byId(GARDENS, garden).art, .55, .55, .8); continue; }
    if (!own && !v.near.has(k)) { add(TREE[tribe], .5, .5, .4); continue; }
    if (kind === 'wood') [[.25, .35, .5], [.7, .3, .46], [.55, .75, .54]].forEach(p => add(TREE[tribe], ...p));
    else if (kind === 'bloom') { add('decor/flowers', .35, .4, .42); add('decor/flowers', .7, .7, .46); }
    else if (kind === 'peak') add(HILL[tribe] || 'land/hill', .58, .62, .86);
    // 야자수가 있는 호수는 눈 나라와 어울리지 않아 노르딕족 땅에는 얼음 호수를 그립니다.
    else if (kind === 'lake' && tribe === 'nordic') { put(u + w + .4, () => { const [x, y] = at(u + .5, w + .5); oval(c, x, y, T * .36, T * .19, '#dcecf3'); oval(c, x, y, T * .32, T * .16, '#8fdcee'); oval(c, x - T * .06, y - T * .04, T * .13, T * .035, '#f2fcff'); }); add(TREE[tribe], .85, .2, .38); }
    else add({ lake: 'land/lake', mine: 'land/mine', ruin: 'land/ruin' }[kind], .62, .64, .62);
    if (own && kind !== 'peak' && kind !== 'wood' && seeded('home' + k)() < .5) house(tribe, 1, u + .42, w + .7);
  }
  // 합동 기념비
  for (const id of Object.keys(v.w.met)) {
    const e = borderWith(v.w, id); if (!e) continue;
    const [p, q] = e.map(unpk), u = (p[0] + q[0]) / 2 + .5, w = (p[1] + q[1]) / 2 + .5, n = towerOf(v.s, id);
    put(u + w + .3, () => {
      const [x, y] = at(u, w); oval(c, x, y, T * .26, T * .13, '#e8dcc0');
      if (n) sprite(c, 'monument/' + (n >= TOWER_TOP ? 4 : n > 4 ? 3 : n > 2 ? 2 : 1), x, y + T * .1, T * .8);
    });
  }
  // 비어 있는 지역의 터
  for (let slot = 0; slot < v.slots; slot++) if (!v.at[slot]) put(SLOTS[slot][0] + SLOTS[slot][1], () => {
    const [u, w] = SLOTS[slot], q = [at(u - .7, w - .7), at(u + .7, w - .7), at(u + .7, w + .7), at(u - .7, w + .7)], [x, y] = at(u, w);
    c.save(); c.setLineDash([T * .07, T * .05]); c.lineWidth = T * .022; c.strokeStyle = '#fff'; c.fillStyle = '#ffffff40'; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#fff'; c.fillRect(x - T * .1, y - T * .018, T * .2, T * .036); c.fillRect(x - T * .018, y - T * .1, T * .036, T * .2);
  });
  // 선생님 섬
  const [iu, iv] = ISLE_AT, disc = (r, dy, fill) => poly(c, [at(iu - r, iv - r), at(iu + r, iv - r), at(iu + r, iv + r), at(iu - r, iv + r)].map(p => [p[0], p[1] + dy]), fill);
  put(iu + iv, () => {
    disc(1.75, T * .16, '#7be8ea88'); disc(1.5, T * .16, '#63dde2'); disc(1.22, T * .16, '#bd8850'); disc(1.22, 0, '#9bdb60'); disc(1.1, 0, '#a8e46c');
    for (const [key, a, d, s] of [['decor/cherry', -.75, .1, .62], ['decor/cherry', .15, -.8, .62], ['hall/future', .35, .35, 1.5], ['decor/lighthouse', -.45, .85, .72], ['buddy/teacher', .85, .3, .56]]) { const [x, y] = at(iu + a, iv + d); oval(c, x, y, T * s * .2, T * s * .09, '#0002'); sprite(c, key, x, y, T * s); }
  });
  draw.sort((p, q) => p[0] - q[0]).forEach(d => d[1]());
  return Object.assign(LAND, { key, canvas: el, T, x0, y0 });
}

function drawWorld(c, w, h, v, cam, t, o = {}) {
  const tw = cam.tw, ox = w / 2 + cam.x - v.mid[0] * tw, oy = h / 2 + cam.y - v.mid[1] * tw, at = cityAt(tw, ox, oy), still = calm.matches;
  if (still) t = 1200;
  const G = paintLand(v, w < 760), k = tw / G.T;
  c.drawImage(G.canvas, ox + G.x0 * tw, oy + G.y0 * tw, G.canvas.width * k, G.canvas.height * k);
  // 넓힐 수 있는 땅
  const glow = .5 + .28 * Math.sin(t / 280);
  for (const key of [...v.open, ...v.garden]) {
    const [u, q] = unpk(key), m = .07, pts = [at(u + m, q + m), at(u + 1 - m, q + m), at(u + 1 - m, q + 1 - m), at(u + m, q + 1 - m)];
    poly(c, pts, `rgba(255,201,71,${glow})`); c.strokeStyle = '#7a5200'; c.lineWidth = Math.max(1.5, tw * .022); c.setLineDash([tw * .08, tw * .05]); c.stroke(); c.setLineDash([]);
    const [x, y] = at(u + .5, q + .5); oval(c, x, y, tw * .16, tw * .16, '#fff'); c.fillStyle = '#7a5200'; c.fillRect(x - tw * .1, y - tw * .02, tw * .2, tw * .04); c.fillRect(x - tw * .02, y - tw * .1, tw * .04, tw * .2);
  }
  // 방금 걷힌 안개
  if (v.born && !still) { const a = (performance.now() - v.born.time) / 1100; if (a < 1) { const [u, q] = unpk(v.born.k); for (const [dx, dy] of [[0, 0], [-.4, .1], [.4, -.1]]) puff(c, at(u + .5, q + .5)[0] + dx * tw * (1 + a * 2), at(u + .5, q + .5)[1] + dy * tw - a * tw * .3, tw * (.9 + a * .5), 1 - a); } }
  // 수도마다 조수가 서 있습니다.
  for (const [slot, civ] of Object.entries(v.at)) {
    const [x, y] = at(SLOTS[slot][0] + .95, SLOTS[slot][1] + .3), hop = still ? 0 : Math.abs(Math.sin(t / 430 + slot)) ** 3 * tw * .05;
    oval(c, x, y, tw * .13, tw * .055, '#0003'); sprite(c, 'buddy/' + civ.tribe, x, y - hop, tw * .56);
  }
  // 만난 국경의 반짝임
  for (const id of Object.keys(v.w.met)) { const e = borderWith(v.w, id); if (!e) continue; const [p, q] = e.map(unpk), [x, y] = at((p[0] + q[0]) / 2 + .5, (p[1] + q[1]) / 2 + .5); for (let i = 0; i < 3; i++) { const f = (t / 1800 + i / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI); star(c, x + (i - 1) * tw * .24, y - tw * (.2 + f * .5), tw * .07, i % 2 ? '#fff' : '#ffc947'); c.globalAlpha = 1; } }
  // 아스테리아를 오가는 배
  { const f = (Math.sin(t / 5200) + 1) / 2, [x, y] = at(ISLE_AT[0] + 1.35 + f * .5, ISLE_AT[1] - .75 - f * .75); const by = y + tw * .1 + Math.sin(t / 600) * tw * .02, flip = Math.cos(t / 5200) > 0; if (!alive(c, 'boat', x, by, tw, t, calm.matches, flip)) sprite(c, 'land/boat', x, by, tw * .52, { flip }); }
  v.spot = id => {
    const p = id === 'teacher' ? [ISLE_AT[0] + 1.02, ISLE_AT[1] + 1.02] : id === 'free' ? [SLOTS[v.slots - 1][0] + .8, SLOTS[v.slots - 1][1] + .8] : [SLOTS[v.w.seat[id]][0] + 1, SLOTS[v.w.seat[id]][1] + 1];
    return at(...p);
  };
  return { hits: [], pick: (px, py) => { const a = (px - ox) / (tw / 2), b = (py - oy) / (tw * .28); return { u: (a + b) / 2, v: (b - a) / 2 }; } };
}
SCENES.world = {
  base: (w, h) => (w < 760 ? 82 : Math.max(50, Math.min(w / 13.4, (h - 190) / 5.4))), zoom: [.55, 2.4], draw: drawWorld,
  reach: tw => [tw * 8, tw * 5],
  // 휴대폰에서는 내 땅부터 보여 줍니다.
  home: (v, tw, w) => { const [u, q] = SLOTS[v.w.seat.me]; return w < 760 ? [((v.mid[0] - (u - q) / 2) * tw), (v.mid[1] - (u + q) * .28) * tw] : [0, 0]; },
};
// 화면과 입력. 규칙은 game.js, 그림은 village.js, city.js, world.js에 있습니다.
{
  const $ = id => document.getElementById(id);
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const art = (key, alt = '') => `<img src="assets/${key}.webp" alt="${alt}">`;
  const btn = (act, id, label, cls = 'btn', off = false) => `<button type="button" class="${cls}" data-act="${act}" data-id="${id}" ${off ? 'disabled' : ''}>${label}</button>`;
  const bar = pct => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="#203855" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const SPEAKER = on => `<svg viewBox="0 0 24 24" fill="none" stroke="#203855" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#203855"/>${on ? '<path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="#203855" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/></svg>';

  let s = null, tab = null, where = 'me', battle = null, duel = null, cup = null, placing = null;
  let quiz = null, prefs = { sound: true, ...store.get(PREF_KEY) }, speech = null, lastDay = '';

  // ── 소리 ──
  let ac = null;
  const tone = (f, at, len, type = 'triangle', vol = .16) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  };
  const SOUND = {
    tap: () => tone(520, 0, .08), coin: () => { tone(880, 0, .12); tone(1318, .08, .25); },
    build: () => { [0, .22, .44, .66, .88].forEach((t, i) => { tone(150 + i % 2 * 40, t, .09, 'square', .12); tone(1900, t, .03, 'square', .04); }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.2 + i * .1, .4)); },
    learn: () => [440, 554, 659, 880].forEach((f, i) => tone(f, i * .09, .35, 'sine')),
    hit: () => { tone(120, 0, .18, 'sawtooth', .16); tone(70, .03, .22, 'square', .12); }, guard: () => { tone(620, 0, .14, 'square', .07); tone(930, .02, .2); },
    spc: () => { [300, 500, 800, 1200].forEach((f, i) => tone(f, i * .05, .2, 'sawtooth', .08)); tone(90, .25, .35, 'square', .15); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .13, .5)), lose: () => [440, 392, 349].forEach((f, i) => tone(f, i * .2, .4, 'sine')),
    era: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .16, .7); tone(f / 2, i * .16, .7, 'sine', .1); }),
  };
  const play = k => { if (!prefs.sound) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); SOUND[k](); } catch { /* 소리를 낼 수 없는 기기 */ } };

  // ── 저장과 알림 ──
  const save = () => { if (!s) return; store.set(s.trial ? TRIAL_KEY : KEY, s); if (!store.ok) toast('이 브라우저에는 저장할 수 없어요. 설정에서 기록 코드를 복사해 두세요.'); };
  let toastTimer = 0;
  const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3200); };

  // ── 무대 ──
  const introView = () => ({ ...friendView({ tribe: quiz?.tribe || 'hanul', era: 2, town: ['farm', 'well', 'mill', 'library', 'lab', 'hut', 'wall'] }), intro: true });
  const stage = makeStage($('stage'), {
    frame() { positionSay(); const a = where === 'me' && buddyOf(); if (a) { a.keys = arrows(); if (a.sx != null && (a.keys[0] || a.keys[1])) stage.follow(a.sx, a.sy + 40); } },
    // 자리를 고르는 중이면 true를 돌려줘 다른 누르기를 막습니다.
    pick({ u, v }) {
      if (where === 'world') {
        const k = pk(Math.floor(u), Math.floor(v)), view = stage.view;
        if (view.open.includes(k)) take(k); else if (view.garden.includes(k)) gardenInfo(k); else plotInfo(k);
        return true;
      }
      if (!placing) return false;
      const lot = zoneOf(placing.id).lots.filter(([x, y]) => isFreeFor(placing.id, x, y)).sort((a, b) => Math.hypot(a[0] - u, a[1] - v) - Math.hypot(b[0] - u, b[1] - v))[0];
      if (lot && Math.hypot(lot[0] - u, lot[1] - v) < 1.9) put(...lot); else toast('노랗게 빛나는 터를 눌러 주세요.');
      return true;
    },
    tap(h, spot) {
      if (!s) return;
      if (!h) { if (where === 'me' && spot) { play('tap'); sendBuddy(stage.view, spot.u, spot.v); } return; }
      if (h.ask) { h.ask.heard = true; const job = workerOf(h.ask.id); return talk(stage.view.actors.find(a => (a.job || a.role) === job) || pick(stage.view.actors.filter(a => a.role === 'villager')), true); }
      if (h.lot) { tab = 'shop'; shopTab = h.lot === 'guard' ? 'guard' : 'town'; return render(); }
      if (h.a) return talk(h.a, true);
      if (h.hall) return where === 'me' ? eraInfo() : where === 'teacher' ? hallGoal() : null;
      if (h.b) buildingInfo(h.b);
    },
  });
  // 공부, 건설, 연구를 마치면 조수가 한 번 기뻐합니다. 창이 닫혀 조수가 보일 때 시작합니다.
  let joy = false, learned = false;
  const cheer = () => { if (joy && where === 'me' && !placing && $('modal').hidden && $('scene').hidden && !(tab && innerWidth <= 760)) { joy = false; act(buddyOf(), 'joy'); } };
  const buddyOf = () => stage.view?.actors?.find(a => a.role === 'buddy');
  // PC에서는 방향키로도 움직입니다.
  const held = new Set(), ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const arrows = () => [...held].reduce(([x, y], k) => [x + ARROWS[k][0], y + ARROWS[k][1]], [0, 0]);
  addEventListener('keydown', e => { if (!ARROWS[e.key] || !s || where !== 'me' || tab || placing || !$('modal').hidden || !$('scene').hidden || !$('intro').hidden || e.target.closest?.('input,textarea')) return; e.preventDefault(); held.add(e.key); });
  addEventListener('keyup', e => held.delete(e.key)); addEventListener('blur', () => held.clear());
  const isFreeFor = (id, x, y) => isFree(placing?.move ? { ...s, town: s.town.filter(b => b !== placing.move) } : s, id, x, y);
  stage.shift = (w, h) => {
    if (!$('intro').hidden) return quiz ? (w > 760 ? [-w * .2, h * .02] : [0, -h * .3]) : [0, -h * .16];
    if (tab && !$('sheet').hidden) return w > 760 ? [-Math.min(230, w * .2), 0] : [0, where === 'teacher' ? -h * .35 : -h * .27];
    return [0, where === 'world' ? (w <= 760 ? h * .02 : -30) : where === 'teacher' ? (w <= 760 ? -h * .04 : h * .075) : w <= 760 && where !== 'me' ? -h * .1 : placing ? -h * .1 : -h * .02];
  };
  function look(to) {
    where = to; placing = null; $('toast').classList.remove('on'); speech = null; stage.place = null;
    stage.view = !s ? introView() : to === 'teacher' ? marked(teacherView(cup || tab === 'cup' ? TRIBES.map(t => t.id) : null)) : to === 'world' ? worldView(s) : to === 'me' ? viewOf(s) : friendView(byId(PEOPLE, to));
    held.clear(); stage.home();
    render();
    if (to !== 'me' && to !== 'world') setTimeout(() => { if (where !== to) return; act(buddyOf(), to === 'teacher' && learned ? 'joy' : 'hi'); if (to === 'teacher') learned = false; speak(to === 'teacher' ? teacherLine() : foeOf(to).line, stage.view.actors.find(a => a.role === 'buddy'), foeOf(to).name); }, 700);
  }
  // 선생님 섬의 건물에 내 도시와 견준 표시를 붙입니다. 같은 건물은 하나에만 붙입니다.
  function marked(v) { const seen = new Set(); for (const b of v.town) { if (seen.has(b.id)) continue; seen.add(b.id); b.tag = countOf(s, b.id) ? 'have' : buildBlock(s, byId(BUILDINGS, b.id)) ? '' : 'now'; } return v; }
  const nextHouse = () => BUILDINGS.filter(b => !countOf(s, b.id)).sort((a, b) => !!buildBlock(s, a) - !!buildBlock(s, b) || a.era - b.era || a.cost - b.cost)[0];
  function teacherLine() {
    const b = nextHouse();
    if (!b) return '선생님 섬의 건물을 모두 지었군요! 이제 제가 배우러 가야겠어요.';
    if (!buildBlock(s, b)) return `${houseName(b.id)}, 지금 주인님 도시에도 지을 수 있어요!`;
    return pick([`제 도시도 처음에는 작은 농장 하나였어요. 다음은 ${houseName(b.id)}, 어때요?`, '마음에 드는 건물을 눌러 보세요. 짓는 방법을 알려 줄게요.', '하루 공부 하나가 벽돌 하나예요. 주인님 도시도 이렇게 커질 거예요.']);
  }
  const refresh = () => {
    if (where === 'world') { const born = stage.view.born; stage.view = worldView(s); stage.view.born = born; }
    if (where !== 'me') return;
    const old = new Map(stage.view.town.map(b => [b, b.born])), was = buddyOf(); stage.view = viewOf(s);
    if (was) { const { u, v, flip, hold, act } = was; Object.assign(buddyOf(), { u, v, flip, hold, act }); }
    for (const b of s.town) if (old.get(b)) b.born = old.get(b);
  };

  // ── 주민의 이야기 ──
  const NAMES = { ...Object.fromEntries(JOBS.map(j => [j.id, j.name])), water: '물지기', villager: '주민', guest: '친구 조수' };
  function speak(text, actor, name) { if (!actor) return; speech = { text, actor, until: performance.now() + 6500 }; if (actor.role === 'buddy' && !actor.goal) { actor.route = null; actor.hold = speech.until; } $('say').innerHTML = `<b>${esc(name)}</b>${esc(text)}`; $('say').hidden = false; }
  function talk(a, tapped) {
    if (tapped) { play('tap'); if (a.paint) act(a, 'hi'); }
    if (where !== 'me') return speak(a.role === 'buddy' ? (where === 'teacher' ? teacherLine() : foeOf(where).line) : a.role === 'guest' ? '이번 주에는 누가 가장 좋은 생각을 할까?' : '어서 오세요, 이웃 문명의 주인님! 천천히 구경하세요.', a, a.role === 'buddy' ? foeOf(where).name : NAMES[a.job || a.role]);
    if (a.role === 'buddy') return speak(hint(), a, byId(TRIBES, s.tribe).buddy);
    const n = doneToday(s).filter(isStudy).length, mood = n >= 6 ? TALK.allDone : n ? TALK.some : TALK.none;
    speak((Math.random() < .4 ? pick(mood) : pick(TALK[a.job] || TALK[a.role])).replace('{n}', `${s.name}의 도시`), a, NAMES[a.job || a.role]);
  }
  function hint() {
    if (window.TOUR?.line) return window.TOUR.line();
    const left = studyLeft(s), next = toNextEra(s), goal = s.goal && techPlan(s, s.goal);
    const cheap = BUILDINGS.filter(b => !s.town.some(t => t.id === b.id) && !buildBlock(s, b))[0];
    if (!s.town.length) return '문명의 주인님, 첫 농장을 지어 볼까요? 아래 건설을 눌러요!';
    if (!left.length && !teacherBlock(s) && !s.teacher[today(s)]) return `오늘 공부 끝! ${TEACHER_ISLE}의 박사숲 선생님이 기다려요.`;
    if (next && next.left <= 60) return `${next.name}까지 ${next.left}P 남았어요! 거의 다 왔어요.`;
    if (goal && s.points >= goal.cost && !goal.growthLeft) return `목표 연구 ${nameOf('tech/' + s.goal)}에 쓸 포인트를 모두 모았어요!`;
    if (stage.view.crew?.rest.size && !buildBlock(s, byId(BUILDINGS, 'hut'))) return '주민이 모자라서 쉬는 건물이 있어요. 오두막을 지으면 주민 4명이 와요!';
    if (cheap) return `${houseName(cheap.id)} 지을 포인트가 있어요. 어디에 지을까요?`;
    if (flagsLeft(s) > 0) return '개척 깃발이 있어요! 월드맵에서 새 땅을 넓혀 볼까요?';
    if (left.length) return `오늘은 ${left[0].name} 어때요? 마치면 ${left[0].p}P를 받아요.`;
    return '오늘 할 일을 모두 마쳤어요. 푹 쉬고 내일 만나요!';
  }
  function positionSay() {
    const el = $('say'); cheer();
    if (where === 'world') placeLabels();
    if (!speech || speech.until < performance.now() || speech.actor.sx == null || where === 'world' || (tab && innerWidth <= 760)) { if (!el.hidden) el.hidden = true; if (speech && speech.until < performance.now()) speech = null; return; }
    const w = el.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, speech.actor.sx - w / 2)), y = Math.max(74, speech.actor.sy - el.offsetHeight - 12);
    el.style.transform = `translate(${x}px,${y}px)`;
  }
  setInterval(() => {
    if (!s || document.hidden) return;
    if (today(s) !== lastDay) lastDay = today(s);
    if (!speech && where === 'me' && !tab && !placing && $('modal').hidden && $('scene').hidden) talk(pick(stage.view.actors), false);
  }, 9000);

  // ── 그리기 ──
  function render() {
    const on = !!s && $('intro').hidden;
    for (const id of ['top', 'menu', 'side']) $(id).hidden = !on;
    if (!on) { $('sheet').hidden = $('banner').hidden = $('world').hidden = true; return; }
    const era = eraOf(s.growth), n = toNextEra(s), from = ERAS[era].at;
    $('top').innerHTML = `<button type="button" class="who" data-act="era">${art('buddy/' + s.tribe)}<div><b>${esc(s.name)}의 ${ERAS[era].name}</b>${bar(n ? (s.growth - from) / (s.growth - from + n.left) * 100 : 100)}<small>${n ? `${n.name}까지 ${n.left}P` : '마지막 시대에 도착했어요'}</small></div></button>
      <button type="button" class="coin" data-act="coin" aria-label="보유 포인트 ${s.points}">${s.points}P</button>
      <button type="button" class="icon push" data-act="sound" aria-label="소리 ${prefs.sound ? '끄기' : '켜기'}">${SPEAKER(prefs.sound)}</button><button type="button" class="icon" data-act="settings" aria-label="설정">${GEAR}</button>`;
    $('side').innerHTML = (s.trial ? `<div class="trial">체험하는 중이에요${btn('nextday', '', '다음 날로')}${btn('endtrial', '', '체험 끝내기')}</div>` : '') + `<button type="button" class="icon push" data-act="zoom" data-id="1.25" aria-label="크게 보기" style="margin-left:auto;font:400 28px var(--title)">+</button><button type="button" class="icon" data-act="zoom" data-id="0.8" aria-label="작게 보기" style="margin-left:auto;font:400 28px var(--title)">−</button>` + (where === 'world' && NEWCOMERS.some(f => !Object.hasOwn(s.world.seat, f.id)) ? `<button type="button" class="invite" data-act="invite">새 친구 불러보기<small>예시 친구가 와요</small></button>` : '');
    if (tab || placing) $('side').hidden = true;
    const left = studyLeft(s).length, flags = Math.max(0, flagsLeft(s));
    $('menu').innerHTML = [['study', '공부', 'tech/writing', left], ['shop', '건설', 'tech/stone'], ['tech', '연구', 'building/lab']]
      .map(([id, name, a, c]) => `<button type="button" data-act="tab" data-id="${id}" aria-pressed="${tab === id || (id === 'world' && where === 'world' && !tab)}">${art(a)}${name}${c ? `<i aria-label="${id === 'world' ? '개척 깃발' : '남은 공부'} ${c}개">${c}</i>` : ''}</button>`).join('');
    $('world').hidden = where !== 'world';
    if (where === 'world') renderWorld();
    renderBanner(); renderSheet();
    $('stage').classList.toggle('placing', !!placing);
  }
  function renderBanner() {
    const b = $('banner'); b.hidden = false; b.className = where === 'world' || placing ? 'wide' : '';
    if (placing) b.innerHTML = `<p>${houseName(placing.id)}: 노란 터를 눌러 주세요</p>${btn('autoplace', '', '알아서 놓기')}${btn('cancelplace', '', '취소', 'btn alt')}`;
    else if (where === 'teacher' && !tab) { const k = teacherBlock(s); b.innerHTML = `<p>${TEACHER_ISLE}<small>선생님 건물 ${BUILDINGS.length}가지 중 ${BUILDINGS.filter(x => countOf(s, x.id)).length}가지를 내 도시에 지었어요</small></p>${btn('fight', 'teacher', k ? '오늘의 결전 잠김' : byId(BATTLES, battleToday(s)).name, 'btn', !!k)}${btn('home', '', '내 도시로 가기', 'btn alt')}${k ? `<small style="flex-basis:100%">${k}</small>` : ''}`; }
    else if (where !== 'me' && where !== 'world' && !tab) {
      const f = byId(PEOPLE, where), h = helpBlock(s, f.id);
      b.innerHTML = `<p>${f.name}의 도시<small>${byId(TRIBES, f.tribe).name}, ${ERAS[f.era].name}</small></p>${btn('help', f.id, h ? '도움 보내기' : '도움 10P 보내기', 'btn', !!h)}${btn('fight', f.id, '대전하기', 'btn', !canFight(s))}${btn('home', '', '내 도시로 가기', 'btn alt')}<small style="flex-basis:100%">${h || '도움을 보내도 내 포인트는 줄지 않아요'}${canFight(s) ? '' : `. 대전은 고대 문명까지 ${ERAS[1].at - s.growth}P 남았어요`}</small>`;
    } else if (where === 'world' && !tab) {
      const n = Math.max(0, flagsLeft(s)), v = stage.view, need = `다음 깃발까지 성장 ${toNextFlag(s)}P`;
      b.innerHTML = `<p>${n && v.open.length ? `개척 깃발 ${n}개` : n && v.garden.length ? `꾸미기 깃발 ${n}개` : `내 땅 ${plotsOf(s.world, 'me').length}구역`}<small>${n && v.open.length ? '노란 땅을 눌러 넓혀요' : n && v.garden.length ? '땅을 다 넓혔어요. 이제 내 땅을 꾸며요' : need}</small></p>${n && v.open.length ? btn('explore', '', '알아서 넓히기') : ''}${btn('home', '', '내 도시로 가기', 'btn alt')}`;
    }
    else b.hidden = true;
  }
  // 대륙 위 이름표. 자리는 그림에 맞춰 매 장면 옮깁니다.
  function renderWorld() {
    const v = stage.view, rows = [['teacher', TEACHER_ISLE, '선생님의 섬, 주간 대회', 'main'], ...friendsOf(s).map(f => [f.id, f.name, `${byId(TRIBES, f.tribe).name}, ${ERAS[f.era].name}`, '', colorOf(f.id)]), ['me', '나, ' + s.name, ERAS[eraOf(s.growth)].name, 'mine']];
    $('world').innerHTML = `<h2>별빛 대륙</h2>` + rows.map(([id, n, sub, cls, col]) => `<button type="button" class="isle ${cls}" ${col ? `style="background:${shadeHex(col, .72)}"` : ''} data-act="visit" data-id="${id}">${esc(n)}<small>${sub}</small></button>`).join('') + `<button type="button" class="isle free" data-act="freeland" data-id="free">비어 있는 땅<small>새 친구를 기다려요</small></button>`;
    v.labels = [...$('world').querySelectorAll('.isle')];
  }
  function placeLabels() {
    const v = stage.view; if (!v.spot || !v.labels) return;
    for (const el of v.labels) { const [x, y] = v.spot(el.dataset.id); el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
  }
  // ── 대륙 ──
  function take(k) {
    const r = claim(s, k); if (!r) return;
    play('build'); refresh(); stage.view.born = { k, time: performance.now() }; save(); render();
    toast(`안개가 걷히고 ${r.land.name}${jong(r.land.name) ? '을' : '를'} 발견했어요!`);
    if (r.met.length) setTimeout(() => meetInfo(r.met), 900);
  }
  const jong = w => (w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0;
  function meetInfo(ids) {
    const f = byId(PEOPLE, ids[0]), rest = ids.slice(1); play('win');
    modal(`<div class="meet">${art('buddy/' + s.tribe)}${art('decor/flag')}${art('buddy/' + f.tribe)}</div><h2>${f.name}${jong(f.name) ? '과' : '와'} 만났어요!</h2><p class="mid">두 문명의 국경이 맞닿았어요. 서로 깃발을 나누고 두 도시를 잇는 길을 놓았어요.</p><div class="note"><b>함께 짓는 기념비</b><br>나와 친구가 공부한 날마다 한 층씩 올라가요. ${TOWER_TOP}층이 되면 완성이에요.</div><div class="row">${rest.length ? btn('meetnext', rest.join(), '다음 친구 만나기') : btn('ok', '', '반가워!')}</div>`);
  }
  function plotInfo(k) {
    const w = s.world, p = PLOTS.get(k), own = w.own[k];
    if (!p || p.slot >= regionCount(w)) return;
    const met = Object.keys(w.met).find(id => borderWith(w, id)?.includes(k)), taken = Object.values(w.seat).includes(p.slot), host = holder(w, k);
    toast(met ? `${byId(PEOPLE, met).name}${jong(byId(PEOPLE, met).name) ? '과' : '와'} 함께 짓는 기념비, 지금 ${towerOf(s, met)}층이에요.` : own === 'me' ? `우리 땅이에요. ${landmark(k).name}${jong(landmark(k).name) ? '이' : '가'} 있어요.` : host ? `${byId(PEOPLE, host).name}의 땅이에요. 친구 땅은 빼앗을 수 없어요.` : !taken ? '새 친구가 올 자리라서 비워 두었어요.' : flagsLeft(s) > 0 ? '내 땅과 맞닿은 노란 땅만 넓힐 수 있어요.' : `성장 ${toNextFlag(s)}P를 더 모으면 개척 깃발을 받아요.`);
  }
  function gardenInfo(k) { modal(`<h2>이 땅을 무엇으로 꾸밀까요?</h2><div class="shop" style="grid-template-columns:repeat(3,1fr)">${GARDENS.map(g => `<button type="button" data-act="plant" data-id="${k}|${g.id}">${art(g.art)}<b>${g.name}</b></button>`).join('')}</div>${btn('ok', '', '닫기', 'btn alt')}`); }
  // 날이 바뀌면 친구들의 땅도 자랍니다.
  function newDay(wait = 1200) {
    const met = passDays(s), news = lastDayNews(s); foldDays(s); save(); refresh();
    if (news || met.length) setTimeout(() => { if (s && $('modal').hidden && $('scene').hidden) news ? newsInfo(news, met) : meetInfo(met); }, wait);
  }
  addEventListener('resize', () => { if (s) render(); });

  function renderSheet() {
    const el = $('sheet'); el.hidden = !tab || !!placing;
    if (el.hidden) return;
    const old = el.querySelector('.body'), keep = el.dataset.tab === tab && old ? old.scrollTop : 0;
    const f = document.activeElement?.closest?.('#sheet [data-act]'), key = f && `[data-act="${f.dataset.act}"][data-id="${f.dataset.id}"]`;
    const [title, sub, html] = PANELS[tab]();
    el.innerHTML = `<div class="head"><div style="flex:1"><h2 id="sheet-title">${title}</h2><p>${sub}</p></div><button type="button" class="icon" data-act="close" aria-label="닫기">${X}</button></div><div class="body">${html}</div>`;
    if (el.dataset.tab === tab) { el.style.animation = 'none'; } else el.style.animation = '';
    el.dataset.tab = tab; el.querySelector('.body').scrollTop = keep;
    if (key) el.querySelector(key)?.focus({ preventScroll: true });
  }

  let shopTab = 'town'; // 건설 창에서 보고 있는 묶음
  const PANELS = {
    study() {
      const done = doneToday(s), wc = weekCount(s), days = weekDays(s), now = today(s);
      const task = m => { const d = done.includes(m.id); return `<button type="button" class="task ${d ? 'done' : ''}" data-act="${d ? 'undo' : 'mission'}" data-id="${m.id}" aria-pressed="${d}">${art(m.art)}<span>${m.name}</span><em>${d ? '완료' : `+${m.p}P`}</em></button>`; };
      const list = k => MISSIONS.filter(m => m.kind === k).map(task).join(''), plans = planToday(s).filter(m => m.by === 'me'), given = tasksToday(s), more = STUDIES.filter(m => !plans.includes(m) && m.by !== 'teacher');
      const hand = t => { const m = byId(MISSIONS, t.kind), d = s.did.includes(t.id) || done.includes(t.kind), last = given.filter(x => x.kind === t.kind && !s.did.includes(x.id)).length < 2; return `<button type="button" class="task ${d ? 'done' : ''}" data-act="${d ? done.includes(t.kind) ? 'undo' : 'none' : 'task'}" data-id="${d ? esc(t.kind) : esc(t.id)}" aria-pressed="${d}">${art(m.art)}<span>${m.name}<small>${esc(t.text)}</small></span><em>${d ? '완료' : last ? `+${m.p}P` : '했어요'}</em></button>`; };
      const mood = s.moods[now];
      const counts = ABILITIES.map(a => [a, days.reduce((n, d) => n + ((s.log[d] || []).includes(a.id) ? 1 : 0), 0)]);
      const low = counts.reduce((a, b) => (b[1] < a[1] ? b : a)), top = counts.reduce((a, b) => (b[1] > a[1] ? b : a));
      return ['오늘의 공부', '실제로 마친 것만 눌러요', list('attend') + `<button type="button" class="task mood" data-act="mood">${thermo(mood?.t)}<span>오늘 마음 온도<small>${mood ? moodName(mood.t) : '내 마음은 지금 몇 도일까요?'}</small></span><em>${mood ? mood.t + '도' : '고르기'}</em></button>` + (s.plan ? '' : `<div class="note">공부할 과목과 요일을 정하면 오늘 할 공부만 먼저 보여 줘요.</div>`) + plans.map(task).join('') + (plans.length || given.length ? '' : '<div class="note"><b>오늘은 쉬는 날이에요.</b> 하고 싶은 공부가 있으면 골라 보세요.</div>') + `<h3>선생님이 내 준 공부</h3>` + (given.length ? given.map(hand).join('') : '<div class="note">선생님이 EBS나 숙제를 내 주면 여기에 나와요.</div>') +
        `<div class="row">${btn('editplan', '', s.plan ? '공부 일정 바꾸기' : '공부 일정 정하기', 'btn alt')}${btn('records', '', '내 기록 보기', 'btn alt')}</div>` + (more.length ? `<h3>더 해도 좋아요</h3>` + more.map(task).join('') : '') + `<h3>생활습관</h3>` + list('habit') +
        `<h3>이번 주 공부 ${wc}/${cupNeed(s)}</h3><div class="note">${wc >= cupNeed(s) ? '주간 대회에 나갈 수 있어요!' : `<b>${cupNeed(s) - wc}개</b> 더 하면 주간 대회에 나갈 수 있어요.`} 생활습관과 출석은 세지 않아요.${canFight(s) && !s.cups[cupKey(s)] ? '<br>' + oddsLine(cupOdds(s)) : ''}</div>
        <div class="week">${days.map((d, i) => `<div class="${d === now ? 'now' : ''}">${'월화수목금토일'[i]}<b>${(s.log[d] || []).filter(isStudy).length || '·'}</b></div>`).join('')}</div>
        <h3>내 문명의 힘</h3>${counts.map(([a, n]) => `<div class="meter ${a === low[0] && top[1] ? 'low' : ''}"><span>${a.name}</span>${bar(n / 5 * 100)}<span>${n}회</span></div>`).join('')}
        <div class="note">${top[1] ? `<b>${top[0].from}</b> 덕분에 ${top[0].use}의 힘이 자랐어요. 다음에는 <b>${low[0].from}</b>도 해 보면 ${low[0].use}의 힘이 자라요.` : '이번 주 첫 공부를 하면 여기에 힘이 쌓여요.'}</div><p class="small">공부한 횟수이며 실력을 뜻하지 않아요. 친구에게는 보이지 않아요.</p>`];
    },
    shop() {
      const card = b => { const k = buildBlock(s, b), n = countOf(s, b.id), full = n >= b.max; return `<button type="button" class="house ${full ? 'full' : k ? 'no' : ''}" data-act="buy" data-id="${b.id}">${art(houseArt(b.id))}<span><b>${houseName(b.id)}</b>${factsOf(b) || `<small>${b.desc}</small>`}</span><span class="cost"><small class="count">${n}/${b.max}개</small><em>${k || b.cost + 'P'}</em></span></button>`; };
      const crew = crewOf(s.town, eraOf(s.growth)), folk = `<button type="button" class="task" data-act="people">${art('building/hut')}<span>주민 ${crew.all}명 중 ${crew.all - crew.left}명이 일해요<br><small class="small">${crew.rest.size ? `주민이 ${crew.lack}명 모자라 쉬는 건물이 있어요` : '우리 마을 사람들 보기'}</small></span><em>보기</em></button>`;
      const zone = z => { const list = BUILDINGS.filter(b => b.zone === z.id), free = z.lots.filter(([x, y]) => !s.town.some(b => b.x === x && b.y === y)).length; return `<h3>${z.name} <small class="small">빈터 ${free}곳</small></h3><div class="houses">${list.map(card).join('')}</div>`; };
      const gear = g => { const k = gearBlock(s, g), n = gearLv(s, g.id), next = g.lv[n], [name, pic] = gearLook(s, g); return `<button type="button" class="${!next ? 'full' : k ? 'no' : ''}" data-act="gear" data-id="${g.id}">${art(pic)}<b>${name}</b><strong>${g.effect}</strong><span class="pips" aria-label="${g.lv.length}단계 중 ${n}단계">${g.lv.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><em>${k || next[1] + 'P'}</em></button>`; };
      const a = army(s), sum = `<div class="note"><b>우리 수비대</b><br>체력 ${a.hp}, 공격 ${a.atk}, 방어 ${a.def}, 특수 공격 ${a.special}${a.heal ? `, 회복 ${a.heal}` : ''}</div>`;
      const html = { town: () => ZONES.filter(z => z.id !== 'guard').map(zone).join(''), guard: () => sum + zone(byId(ZONES, 'guard')), gear: () => sum + `<div class="note">장비는 터가 필요 없어요. 한 단계 올릴 때마다 효과가 더해지고, 도끼와 방패는 시대에 맞춰 모습도 바뀌어요.</div><div class="shop">${GEARS.map(gear).join('')}</div>` }[shopTab]();
      return ['건설', `보유 ${s.points}P. 지어도 성장 점수는 줄지 않아요`, `<div class="tabs" role="group" aria-label="건설 종류">${[['town', '마을 건물'], ['guard', '수비대 건물'], ['gear', '수비대 장비']].map(([id, n]) => `<button type="button" data-act="shoptab" data-id="${id}" aria-pressed="${shopTab === id}">${n}</button>`).join('')}</div>${shopTab === 'gear' ? '' : folk}${html}`];
    },
    tech() {
      const path = new Set(s.goal ? techPlan(s, s.goal).steps.map(x => x.id) : []), era = eraOf(s.growth), g = s.goal && techPlan(s, s.goal);
      return ['기술 연구', `보유 ${s.points}P. ${s.techs.length}/${TECHS.length} 연구했어요`, (g ? `<button type="button" class="task" data-act="techinfo" data-id="${s.goal}">${art('tech/' + s.goal)}<span>내 목표: ${nameOf('tech/' + s.goal)}<br><small class="small">연구 ${g.steps.length}개, 모두 ${g.cost}P</small></span></button>` : `<div class="note">잠긴 기술도 눌러 보세요. 목표로 정하면 가는 길을 파란 테두리로 알려 줘요.</div>`) + `<button type="button" class="task" data-act="people">${art('building/hut')}<span>우리 마을 사람들<br><small class="small">연구하면 옷과 도구가 바뀌어요</small></span><em>보기</em></button>` +
        ERAS.map((e, i) => `<div class="era">${art('hall/' + e.hall)}<h3>${e.name}</h3><span class="small">${i <= era ? '열렸어요' : `성장 ${e.at - s.growth}P 더`}</span></div>` + (i ? '' : `<div class="lanes">${AREAS.map(a => `<span>${a}</span>`).join('')}</div>`) +
          `<div class="tree">${[0, 1].map(r => [0, 1, 2].map(a => { const t = TECHS.filter(t => t.era === i && t.area === a)[r], st = techStatus(s, t); return `<button type="button" class="${st} ${path.has(t.id) ? 'path' : ''}" data-act="techinfo" data-id="${t.id}">${art('tech/' + t.id)}<b>${nameOf('tech/' + t.id)}</b><small>${{ done: '연구 완료', open: t.cost + 'P 연구하기', short: `${t.cost - s.points}P 부족`, locked: `잠김, ${t.cost}P` }[st]}</small></button>`; }).join('')).join('')}</div>`).join('')];
    },
    duel() {
      const a = army(s), k = teacherBlock(s), now = byId(BATTLES, battleToday(s));
      return ['대전', '져도 건물과 포인트는 그대로예요', `<div class="rival"><img src="assets/guard/${ERAS[a.stage].guard}.webp" alt=""><div><b>우리 ${nameOf('guard/' + ERAS[a.stage].guard)}</b><span class="small">체력 ${a.hp}, 공격 ${a.atk}, 방어 ${a.def}, 특수 ${a.special}</span></div>${btn('train', '', '키우기', 'btn alt')}</div>
        <div class="rival star">${art('buddy/teacher')}<div><b>오늘의 결전: ${now.name}</b><span class="small">${now.text}.<br>${k || (s.teacher[today(s)] ? '오늘 기록을 남겼어요. 이제부터는 연습이에요' : '15분쯤 걸려요. 오늘의 도전이 열렸어요!')}</span></div>${btn('fight', 'teacher', s.teacher[today(s)] ? '연습' : '도전', 'btn', !!k)}</div>
        <h3>연습하고 싶은 결전 고르기</h3><p class="small">결전은 요일마다 바뀌어요. 연습은 도장과 기록에 남지 않아요.</p><div class="battles">${BATTLES.map(m => `<button type="button" data-act="practice" data-id="${m.id}" ${k ? 'disabled' : ''}>${art(m.art)}<span><b>${m.name}</b><small>${[...WEEK].filter((_, i) => BATTLE_WEEK[i] === m.id).join(', ')}요일</small></span></button>`).join('')}</div>
        <p class="small">선생님을 이긴 날 ${Object.values(s.teacher).filter(v => v === 'win').length}일, 친구 대전 ${s.record.win}승 ${s.record.draw}무 ${s.record.lose}패</p>
        <p class="small">대전에는 수비대와 함께 ${eraOf(s.growth) < 1 ? '고대부터 돌격대, 중세부터 궁수대가' : eraOf(s.growth) < 2 ? '돌격대가 나가요. 중세부터는 궁수대도' : '돌격대와 궁수대가'} 나가요.</p>
        <h3>친구 문명</h3><p class="small">친구들도 날마다 자라면서 조금씩 강해져요.</p>${canFight(s) ? '' : `<div class="note">고대 문명까지 <b>${ERAS[1].at - s.growth}P</b> 모으면 열려요.</div>`}${friendsOf(s).map(f => [f, foeStats(s, f.id)]).map(([f, e]) => `<div class="rival">${art('guard/' + ERAS[f.era].guard)}<div><b>${f.name}</b><span class="small">${ERAS[f.era].name}, 체력 ${e.hp}, 공격 ${e.atk}, 방어 ${e.def}</span></div>${btn('fight', f.id, '대전', 'btn', !canFight(s))}</div>`).join('')}`];
    },
    cup() {
      const k = cupBlock(s), wc = weekCount(s), r = s.cups[cupKey(s)];
      const odds = canFight(s) && !r ? cupOdds(s) : null;
      return ['주간 대회', `모든 문명이 ${TEACHER_ISLE}에서 만나요`, `<div class="note">일주일에 한 번, 마을에 생긴 문제를 누가 가장 지혜롭게 푸는지 겨뤄요. 공부 실천이 가장 큰 점수예요.</div>
        <h3>이번 주 공부 ${wc}/${cupNeed(s)}</h3><div class="meter" style="grid-template-columns:1fr">${bar(wc / cupNeed(s) * 100)}</div>
        ${r ? `<div class="note">이번 주 결과: <b>${r.rank}등, ${r.score}점</b>. 다음 주 월요일에 다시 열려요.</div>` : k ? `<div class="note">${k}.</div>` : ''}
        ${odds ? `<h3>이길 확률</h3><div class="note">${oddsLine(odds)}</div><table class="odds"><tr><th>이번 주 공부</th><th>1등</th><th>3등 안</th></tr>${odds.rows.map((o, i) => `<tr class="${i ? '' : 'now'}"><td>${i || !odds.ready ? '' : '지금 '}${o.n}개</td><td>${o.first}%</td><td>${o.top3}%</td></tr>`).join('')}</table><p class="small">지금 내 건물과 연구로 계산했어요. 문제의 답을 아무거나 골랐을 때라서, 잘 고르면 더 올라요.</p>` : ''}
        ${btn('cup', 'real', '정식 대회 참가', 'btn wide', !!k)}${btn('cup', 'practice', '연습해 보기', 'btn alt wide', !canFight(s))}
        <h3>점수는 이렇게 매겨요</h3>${[['공부 실천', 40], ['건물 종류', 20], ['연구한 기술', 22], ['문제 풀이 전략', 18]].map(([n, v]) => `<div class="meter" style="grid-template-columns:110px 1fr 44px"><span>${n}</span>${bar(v / 40 * 100)}<span>${v}점</span></div>`).join('')}
        <p class="small">친구 점수는 예시예요. 대회 결과는 성적을 뜻하지 않아요.</p>`];
    },
  };

  // ── 내 기록 ──
  let logTab = 'days';
  const WEEK = '월화수목금토일', dayName = k => { const d = parseDay(k); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[(d.getDay() + 6) % 7]}요일`; };
  const count = (list, name) => [...new Set(list)].map(id => { const n = list.filter(x => x === id).length; return name(id) + (n > 1 ? ` ${n}개` : ''); }).join(', ');
  const grown = r => [r.e && `<b>${ERAS[r.e].name}에 도착!</b>`, r.b.length && `지은 건물: ${count(r.b, houseName)}`, r.t.length && `마친 연구: ${count(r.t, id => nameOf('tech/' + id))}`, r.l && `넓힌 땅: ${r.l}구역`].filter(Boolean).map(x => `<small>${x}</small>`).join('');
  const learnt = r => { const ids = MISSIONS.filter(m => r.n[m.id] && m.kind === 'study'), habits = MISSIONS.filter(m => r.n[m.id] && m.kind === 'habit').length; return `<div class="tags">${ids.map(m => `<span>${m.name}</span>`).join('')}${habits ? `<span class="soft">생활습관 ${habits}개</span>` : ''}</div>`; };
  const jongOf = w => (/[가-힣]$/.test(w) ? jong(w) : false);
  function goalLine(g) {
    const [name, pic, verb] = g.kind === 'era' ? [ERAS[g.id].name, 'hall/' + ERAS[g.id].hall, '에 가려면'] : g.kind === 'tech' ? [nameOf('tech/' + g.id), 'tech/' + g.id, '연구하려면'] : [houseName(g.id), houseArt(g.id), '지으려면'];
    const what = g.kind === 'era' ? name + verb : `${name}${jongOf(name) ? '을' : '를'} ${verb}`;
    return `<div class="goal">${art(pic)}<span>${g.days ? `${what} 공부를 <b>${g.days}일 이상</b> 해야 해요` : `${name}, <b>지금 ${g.kind === 'tech' ? '연구할' : '지을'} 수 있어요!</b>`}</span></div>`;
  }
  const goalsHtml = title => `<h3>${title}</h3>${nextGoals(s).map(goalLine).join('')}<p class="small">${s.plan ? '내 공부 일정대로 했을 때예요.' : '하루에 세 과목쯤 했을 때예요.'}</p>`;
  PANELS.log = () => {
    const tabs = `<div class="tabs" role="group" aria-label="기록 종류">${[['days', '하루'], ['weeks', '주간'], ['months', '월간']].map(([id, n]) => `<button type="button" data-act="logtab" data-id="${id}" aria-pressed="${logTab === id}">${n}</button>`).join('')}</div>`, now = today(s);
    if (logTab === 'days') {
      const keys = dayKeys(s).reverse();
      return ['내 기록', '공부한 만큼 문명이 자랐어요', tabs + (keys.length ? keys.map(k => { const r = addDay(emptySum(), s, k); return `<div class="daycard"><b>${dayName(k)}${k === now ? ' (오늘)' : ''}</b><em>+${r.p}P</em>${learnt(r)}${grown(r)}${s.moods[k] ? `<small>마음 온도 ${s.moods[k].t}도, ${moodName(s.moods[k].t)}</small>` : ''}</div>`; }).join('') : '<div class="note">아직 기록이 없어요. 오늘 첫 공부를 해 볼까요?</div>') + '<p class="small">하루 기록은 2주쯤 보여 줘요. 15일째에 처음 7일이 지워지고, 주간과 월간 기록에는 계속 남아요.</p>'];
    }
    const week = logTab === 'weeks', keys = sumKeys(s, logTab), first = keys[0], nowKey = (week ? weekKey : monthKey)(now);
    const title = k => (week ? (k === nowKey ? '이번 주' : dayName(k).replace(/ .요일/, '') + '부터 한 주') : `${+k.slice(0, 4)}년 ${+k.slice(5)}월`);
    const box = (k, i) => {
      const r = sumOf(s, logTab, k), n = studyCount(r), before = keys[i + 1] && studyCount(sumOf(s, logTab, keys[i + 1])), top = Math.max(1, ...STUDIES.map(m => r.n[m.id] || 0), week ? 5 : 0);
      return `<h3>${title(k)}</h3><div class="sums"><div>공부<b>${n}개</b></div><div>공부한 날<b>${r.d}일</b></div><div>성장<b>${r.p}P</b></div></div>${before != null && n > before ? `<div class="note">${week ? '한 주 전' : '한 달 전'}보다 공부를 <b>${n - before}개</b> 더 했어요!</div>` : ''}
        ${STUDIES.filter(m => r.n[m.id] || s.plan?.[m.id]).map(m => `<div class="meter wide"><span>${m.name}</span>${bar((r.n[m.id] || 0) / top * 100)}<span>${r.n[m.id] || 0}번</span></div>`).join('')}${grown(r) ? `<div class="daycard">${grown(r)}</div>` : ''}`;
    };
    return ['내 기록', week ? '한 주 동안 이만큼 자랐어요' : '한 달 동안 이만큼 자랐어요', tabs + (first ? keys.map(box).join('') : '<div class="note">아직 기록이 없어요.</div>') + (week ? goalsHtml('다음 목표') : '')];
  };
  function newsInfo(r, met) {
    const last = r.day === dateKey(addDays(todayDate(s), -1));
    if (!r.p && !r.b.length && !r.t.length) return met.length ? meetInfo(met) : null;
    play('coin'); modal(`${heroArt('buddy/' + s.tribe)}<h2>${last ? '하루 사이 이만큼 발전했어요!' : '지난번에 이만큼 발전했어요!'}</h2><div class="daycard"><b>${dayName(r.day)}</b><em>+${r.p}P</em>${learnt(r)}${grown(r)}</div>${goalsHtml('다음 목표')}${met.length ? btn('meetnext', met.join(), '좋아요', 'btn wide') : btn('ok', '', '오늘도 시작하기', 'btn wide')}`);
  }

  // ── 주간 대회에서 이길 확률 ──
  function oddsLine({ now, key, up, ready }) {
    const what = key === 'first' ? '1등 할 확률' : '3등 안에 들 확률', at = `${ready ? '지금' : `공부 ${now.n}개로`} 대회에 나가면 ${what}은 <b>${now[key]}%</b>예요.`;
    return up ? `${at} 공부를 <b>${up.n - now.n}개</b> 더 하면 <b>${up[key]}%</b>로 올라요!` : at + (now[key] < 95 ? ' 건물을 짓고 연구를 하면 더 올라요.' : '');
  }

  // ── 공부 과목과 일정 ──
  let draft = null;
  const planHtml = () => SUBJECTS.map(m => { const d = draft[m.id] || []; return `<div class="subject ${d.length ? 'on' : ''}"><button type="button" data-act="plansub" data-id="${m.id}" aria-pressed="${!!d.length}">${art(m.art)}<b>${m.name}</b><small>${d.length ? `일주일에 ${d.length}번` : '누르면 골라요'}</small></button><div class="days" role="group" aria-label="${m.name} 요일">${[...WEEK].map((n, i) => `<button type="button" data-act="planday" data-id="${m.id}|${i}" aria-pressed="${d.includes(i)}">${n}</button>`).join('')}</div></div>`; }).join('') +
    `<div class="note">일주일에 공부 <b>${planCount(draft)}개</b>를 하기로 해요. ${planCount(draft) >= needOf(planCount(draft)) ? `이 중 ${needOf(planCount(draft))}개를 하면 주간 대회에 나갈 수 있어요!` : `주간 대회는 ${needOf(planCount(draft))}개부터 나갈 수 있어요.`}</div>`;
  function drawPlan() { const f = document.activeElement?.dataset; $('plan').innerHTML = planHtml(); if (f?.id) $('plan').querySelector(`[data-act="${f.act}"][data-id="${f.id}"]`)?.focus({ preventScroll: true }); }
  function editPlan() { draft = structuredClone(s.plan || FULL_PLAN()); modal(`<h2>나의 공부 일정</h2><p class="mid">국어, 영어, 수학을 할 요일을 골라요. EBS와 숙제는 선생님이 내 줘요.</p><div id="plan" class="plan">${planHtml()}</div><div class="row">${btn('ok', '', '닫기', 'btn alt')}${btn('saveplan', '', '이대로 정하기')}</div>`); }

  // ── 마음 온도 ──
  const heat = t => { if (t == null) return '#c9d6df'; const [a, z] = t < 50 ? [[74, 163, 216], [242, 190, 80]] : [[242, 190, 80], [232, 112, 70]], k = (t % 50 || (t === 100 ? 50 : 0)) / 50; return `rgb(${a.map((v, i) => Math.round(v + (z[i] - v) * k))})`; };
  // 온도를 고르기 전에는 빈 온도계, 고른 뒤에는 온도에 맞는 표정(0~3)을 보여 줍니다.
  const thermo = t => (t == null ? `<i class="thermo" style="--t:0;--h:${heat(t)}" aria-hidden="true"><b></b></i>` : `<img class="moodface" src="assets/battle/mood${Math.min(3, Math.floor(t / 25))}.webp" alt="">`);
  let feel = null;
  function drawMood() { $('mood').innerHTML = `${thermo(feel.t)}<div><output>${feel.t}<small>도</small></output><b>${moodName(feel.t)}</b></div>`; $('modal').querySelectorAll('[data-act=moodwhy]').forEach(el => el.setAttribute('aria-pressed', el.dataset.id === feel.why)); }
  function moodInfo() {
    const m = s.moods[today(s)]; feel = m ? { ...m } : { t: 50, why: null };
    modal(`<h2>오늘 내 마음은 몇 도일까요?</h2><p class="mid">높아도 낮아도 괜찮아요. 정답은 없어요.</p><div id="mood" class="mood-now"></div><input id="mood-t" class="mood-range" type="range" min="0" max="100" value="${feel.t}" aria-label="마음 온도">
      <h3>무엇 때문인가요? <small>고르지 않아도 돼요</small></h3><div class="whys">${MOOD_WHY.map(([id, n]) => `<button type="button" data-act="moodwhy" data-id="${id}">${n}</button>`).join('')}</div><p class="small mid">선생님과 부모님이 함께 볼 수 있는 기록이에요. 친구에게는 보이지 않아요.</p><div class="row">${btn('ok', '', '다음에', 'btn alt')}${btn('savemood', '', '이 온도예요')}</div>`);
    drawMood(); $('mood-t').addEventListener('input', e => { feel.t = +e.target.value; drawMood(); });
  }

  // ── 마을 사람 ──
  const FACT = { need: '필요해요', out: '나와요', up: '강해져요', pair: '함께 지으면' };
  function factsOf(b) {
    const j = jobOf(b.id), n = CREW[b.id], list = [n && ['need', `주민 ${n}명`], b.id === 'hut' ? ['out', `주민 ${HUT_PEOPLE}명`] : j && ['out', `${j.name} ${n}명`], b.effect && ['up', b.effect], b.pair && ['pair', b.pair]];
    return list.filter(Boolean).map(([k, t]) => `<span class="fact"><i class="${k}">${FACT[k]}</i>${t}</span>`).join('');
  }
  function peopleInfo() {
    const crew = crewOf(s.town, eraOf(s.growth));
    const cell = (j, step) => (t, i) => {
      if (!t) return '<span class="empty"></span>';
      const on = i < step, now = i === step - 1, next = i === j.techs.findIndex((x, n) => x && n >= step);
      return `<button type="button" class="${on ? 'on' : next ? 'next' : 'off'}" data-act="techinfo" data-id="${t}"><small>${i + 1}단계</small>${unit(MOTION[j.looks[i]][0], now ? 'work' : '')}<b>${nameOf('tech/' + t)}</b></button>`;
    };
    modal(`<h2>우리 마을 사람들</h2><p class="mid">주민 ${crew.all}명 중 ${crew.all - crew.left}명이 일해요. ${crew.rest.size ? `주민이 ${crew.lack}명 모자라요. 오두막 한 채를 지으면 ${HUT_PEOPLE}명이 와요.` : `오두막 한 채에 ${HUT_PEOPLE}명이 살아요.`}</p><div class="note">연구를 마치면 다음 단계로 자라고 옷과 도구가 바뀌어요. 그림을 누르면 필요한 연구를 볼 수 있어요.</div>
      ${JOBS.map(j => { const step = jobStep(s, j); return `<section class="job"><div><h3>${j.name}</h3><p class="small">${j.line} <br><b>${j.from.map(houseName).join(', ')}</b>에서 나와요${j.id === 'tech' ? '<br>산업시대부터 자라요' : ''}</p></div><div class="grow">${j.techs.map(cell(j, step)).join('')}</div></section>`; }).join('')}${btn('ok', '', '닫기', 'btn wide')}`, 'wide');
  }

  // ── 창 ──
  let back = null;
  function modal(html, size = '') { if ($('modal').hidden) back = document.activeElement; $('modal').innerHTML = `<div class="card ${size}">${html}</div>`; $('modal').hidden = false; $('modal').scrollTop = 0; $('modal').querySelector('.btn:not(:disabled),button')?.focus({ preventScroll: true }); }
  function closeModal() { $('modal').hidden = true; if (back?.isConnected) back.focus({ preventScroll: true }); }
  const heroArt = k => `<img class="hero" src="assets/${k}.webp" alt="">`;

  function eraInfo(up) {
    const e = eraOf(s.growth), n = toNextEra(s), opens = i => [...BUILDINGS.filter(b => b.era === i).map(b => houseName(b.id)), ...TECHS.filter(t => t.era === i).map(t => nameOf('tech/' + t.id))];
    modal(`${heroArt('hall/' + ERAS[e].hall)}<h2>${up ? `${ERAS[e].name} 시작!` : ERAS[e].name}</h2><p class="mid">${up ? `${esc(s.name)}, 문명의 주인님! 우리 본부가 ${nameOf('hall/' + ERAS[e].hall)}으로 바뀌었어요.` : `지금까지 자란 성장 점수는 ${s.growth}P예요. 포인트를 써도 줄지 않아요.`}</p>
      ${up ? `<div class="note"><b>새로 열린 것</b><br>${opens(e).join(', ')}${e === 1 ? '' : e === 3 ? '. 성문 밖에 새 구역이 열렸어요!' : ''}</div>` : n ? `<div class="note"><b>${n.name}까지 ${n.left}P</b><br>도착하면 만날 것: ${opens(e + 1).join(', ')}</div>` : ''}${btn('ok', '', up ? '새 시대 구경하기' : '알겠어요', 'btn wide')}`);
  }
  // 선생님 섬과 친구 도시에서: 내 도시에도 지으려면 무엇이 남았는지
  const step = (ok, text) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${text}</li>`;
  const wayTo = d => `<ul class="way">${step(eraOf(s.growth) >= d.era, ERAS[d.era].name + (eraOf(s.growth) >= d.era ? ' 도착' : `까지 성장 ${ERAS[d.era].at - s.growth}P`))}${d.need ? step(s.techs.includes(d.need), nameOf('tech/' + d.need) + ' 연구') : ''}${step(s.points >= d.cost, `건설비 ${d.cost}P` + (s.points >= d.cost ? '' : ` (${d.cost - s.points}P 더)`))}</ul>`;
  function hallGoal() {
    const n = toNextEra(s), last = ERAS[5].at, k = Math.min(100, Math.round(s.growth / last * 100));
    modal(`${heroArt('hall/' + ERAS[5].hall)}<h2>${nameOf('hall/' + ERAS[5].hall)}</h2><p class="mid">${n ? '공부를 꾸준히 하면 내 도시의 본부도 이렇게 자라요.' : '내 도시의 본부도 벌써 이만큼 자랐어요!'}</p><div class="note"><b>미래시대까지 ${k}%</b><div class="bar" style="margin:8px 0"><i style="width:${k}%"></i></div>${n ? `다음은 ${n.name}, 성장 ${n.left}P 남았어요` : '모든 시대에 도착했어요'}</div>${btn('ok', '', '알겠어요', 'btn wide')}`);
  }
  function buildingInfo(b) {
    const d = byId(BUILDINGS, b.id), mine = where === 'me', i = mine ? s.town.indexOf(b) : -1;
    modal(`${heroArt(houseArt(b.id))}<h2>${houseName(b.id)}</h2><p class="mid">${d.desc}</p>${factsOf(d) ? `<div class="note facts">${factsOf(d)}</div>` : ''}${mine ? stage.view.crew.rest.has(b) ? `<div class="note"><b>주민이 모자라서 쉬고 있어요.</b> 오두막을 지으면 주민이 와서 일을 시작해요. 쉬어도 수비대 힘은 그대로예요.</div>` : '' : countOf(s, d.id) ? '<div class="note"><b>✓ 내 도시에도 있는 건물이에요</b></div>' : `<div class="note"><b>${buildBlock(s, d) ? '내 도시에도 지으려면' : '지금 내 도시에 지을 수 있어요!'}</b>${wayTo(d)}</div>`}<div class="row">${btn('ok', '', '닫기', 'btn alt')}${mine && i >= 0 ? btn('move', i, '옮기기') : !mine && !countOf(s, d.id) && !buildBlock(s, d) ? btn('tobuild', d.id, '내 도시에 짓기') : d.need && !s.techs.includes(d.need) ? btn('techinfo', d.need, '필요한 연구 보기') : ''}</div>`);
  }
  const grows = id => { const list = JOBS.filter(j => j.techs.includes(id)); return list.length ? `<div class="note growing">${list.map(j => { const i = j.techs.indexOf(id); return `<div>${unit(MOTION[j.looks[i]][0], 'work')}<b>${j.name} ${i + 1}단계</b></div>`; }).join('')}</div>` : ''; };
  function techInfo(id) {
    const t = byId(TECHS, id), st = techStatus(s, t), p = techPlan(s, id), opens = BUILDINGS.filter(b => b.need === id), lack = Math.max(0, p.cost - s.points);
    modal(`${heroArt('tech/' + id)}<h2>${nameOf('tech/' + id)}</h2><p class="mid">${t.desc}</p>${t.effect ? `<div class="note"><b>수비대:</b> ${t.effect}</div>` : ''}${grows(id)}${opens.length ? `<div class="note"><b>열리는 건물:</b> ${opens.map(b => `${houseName(b.id)}(건설비 ${b.cost}P 따로)`).join(', ')}</div>` : ''}
      ${st === 'done' ? '<p class="mid">이미 연구를 마쳤어요.</p>' : (p.steps.length > 1 ? `<b>이 순서로 연구해요</b><ol class="steps">${p.steps.map(x => `<li>${art('tech/' + x.id)}<span>${nameOf('tech/' + x.id)}</span>${x.cost}P</li>`).join('')}</ol>` : '') + `<div class="note">연구비 모두 <b>${p.cost}P</b>${lack ? `, 지금보다 <b>${lack}P</b> 더 필요해요` : ', 포인트가 충분해요'}${p.growthLeft ? `<br>${ERAS[p.era].name}까지 성장 <b>${p.growthLeft}P</b> 남았어요` : ''}</div>`}
      <div class="row">${btn('ok', '', '닫기', 'btn alt')}${st === 'done' ? '' : st === 'open' ? btn('learn', id, `${t.cost}P로 연구하기`) : s.goal === id ? btn('goal', '', '목표 취소') : btn('goal', id, '목표로 정하기')}</div>`);
  }
  function settings() {
    modal(`<h2>설정</h2><label class="field">문명 주인님 이름<input id="set-name" maxlength="12" value="${esc(s.name)}"></label>${btn('rename', '', '이름 저장', 'btn alt')}
      <h3>미리 체험하기</h3><p class="small">원하는 시대의 예시 도시를 볼 수 있어요. 내 기록은 따로 안전하게 남아요.</p><div class="eras">${ERAS.map((e, i) => btn('trial', i, e.name.replace('시대', '').replace(' 문명', ''), 'btn alt')).join('')}</div>
      <h3>공부와 마을</h3><div class="row">${btn('editplan', '', '공부 일정', 'btn alt')}${btn('records', '', '내 기록', 'btn alt')}${btn('people', '', '마을 사람들', 'btn alt')}</div>
      <h3>내 기록 옮기기</h3><p class="small">기록은 이 브라우저에만 저장돼요. 코드를 복사해 두면 다른 기기에서도 이어서 할 수 있어요.</p><textarea id="set-code" rows="2" aria-label="기록 코드" placeholder="다른 기기의 기록 코드를 붙여 넣어요"></textarea><div class="row">${btn('export', '', '코드 복사', 'btn alt')}${btn('import', '', '불러오기', 'btn alt')}</div>
      <div class="row">${btn('askreset', '', '처음부터 다시', 'btn alt')}${btn('ok', '', '닫기')}</div>`);
  }

  // ── 대전 ──
  const CMD = { atk: ['공격', 'tech/stone'], def: ['방어', 'tech/guard'], spc: ['특수 공격', 'tech/shield'] };
  // 네 칸 그림 하나. work면 움직입니다.
  const unit = (sheet, cls = '') => `<div class="unit ${cls}" style="background-image:url(assets/${sheet}.webp)"></div>`;
  const eraMine = () => eraOf(s.growth);
  function showBattle(ev) {
    const { my, foe } = battle, f = foeOf(battle.friend), sc = $('scene'), star = f.id === 'teacher', eras = [eraMine(), star ? eraMine() : f.era]; sc.className = ''; sc.hidden = false; stopFight();
    // 맞기 전 체력에서 시작해 맞는 순간에 줄어듭니다.
    const old = ev ? { mine: my.hp + ev.toMe - ev.healed, foe: foe.hp + ev.toFoe } : { mine: my.hp, foe: foe.hp };
    const stat = (side, n, o) => `<div class="stat ${side}"><b>${esc(n)}</b><div class="bar ${old[side] / o.max < .35 ? 'low' : ''}"><i style="width:${old[side] / o.max * 100}%"></i></div><div class="pips"><span>체력 ${old[side]}/${o.max}</span><span style="flex:1"></span>기력 <i class="${o.en > 0 ? 'on' : ''}"></i><i class="${o.en > 1 ? 'on' : ''}"></i></div></div>`;
    const line = ev ? `${f.name}의 체력이 ${ev.toFoe} 줄고, 우리 체력이 ${ev.toMe} 줄었어요.${ev.dodged ? ` 망원경 덕분에 ${ev.dodged} 피했어요.` : ''}${ev.healed ? ` 치료로 ${ev.healed} 회복했어요.` : ''}` : `상대가 다음에 할 행동을 미리 보여 줘요. 특수 공격이 오면 막아 보세요!`;
    sc.innerHTML = `<div class="sbar"><h2>${battle.turn}번째 턴 <small style="font-size:16px">/ ${MAX_TURN}</small></h2>${btn('leave', '', '그만하기', 'btn alt')}</div>
      <div class="field2"><div class="arena"><div class="intent">${battle.result ? '대전 끝' : `다음 행동: ${CMD[battle.intent][0]}`}</div>${squadHtml('mine', looksOf(s), eras[0], 'guard' + my.stage)}${squadHtml('foe', looksOfEra(eras[1]), eras[1], star ? 'hi-teacher' : 'guard' + f.era)}</div>${stat('mine', s.name, my)}${stat('foe', f.name, foe)}</div>
      <div class="orders"><p aria-live="polite">${line}</p><div class="cmds">${Object.entries(CMD).map(([k, [n, a]]) => `<button type="button" data-act="cmd" data-id="${k}" ${battle.result || (k === 'spc' && my.en < 2) ? 'disabled' : ''}>${art(a)}${n}<small>${{ atk: `피해 ${my.atk}, 기력 +1`, def: `피해 ${my.def} 막기, 기력 +1`, spc: my.en < 2 ? `기력 ${2 - my.en}개 더 필요` : `피해 ${my.special}, 기력 -2` }[k]}</small></button>`).join('')}</div></div>`;
    const hp = side => { const o = side === 'mine' ? my : foe, el = sc.querySelector('.stat.' + side), b = el.querySelector('.bar'); b.classList.toggle('low', o.hp / o.max < .35); b.firstChild.style.width = o.hp / o.max * 100 + '%'; el.querySelector('.pips span').textContent = `체력 ${o.hp}/${o.max}`; };
    return ev ? playFight(sc, { ...ev, eras, result: battle.result }, { calm: calm.matches, sound: play, hp }) : 0;
  }
  // 선생님과 하는 미니 별빛 결전
  function miniStar(b) {
    if (tab === 'study') tab = null; stage.on = false; $('toast').classList.remove('on');
    const era = eraOf(s.growth), hall = ERAS[era].hall;
    duel = openStar($('scene'), { b, names: [s.name, '박사숲 선생님'], looks: [looksOf(s), { ...looksOfEra(Math.max(1, era)), guard: 'guard' + era }], lands: [s.tribe, 'terra'], halls: [hall, hall], lost: s.lost, calm: calm.matches, sound: play, toast, onEnd: endMini, onLeave: leaveMini });
  }
  function leaveMini() { duel?.close(); duel = null; stage.on = true; $('modal').hidden = $('scene').hidden = true; render(); }
  function endMini(r, b) {
    const first = !b.practice && !s.teacher[today(s)]; if (first) s.teacher[today(s)] = r; s.lost = r === 'lose' ? s.lost + 1 : 0; save(); play(r === 'win' ? 'win' : 'learn');
    const table = b.mode === 'guard' ? `<table class="result"><tr><td>남은 성문</td><td>물리친 먹구름</td></tr><tr><td><b>${b.gate}/${b.gateMax}</b></td><td><b>${b.kills}</b></td></tr></table>`
      : b.mode === 'boss' ? `<table class="result"><tr><td>대장의 남은 힘</td><td>걸린 턴</td></tr><tr><td><b>${b.U.find(u => u.role === 'boss').hp}</b></td><td><b>${b.round}</b></td></tr></table>`
      : b.mode === 'carry' ? `<table class="result"><tr><th></th><td>옮긴 보물</td><td>이긴 겨루기</td></tr>${b.P.map((p, i) => `<tr><th>${i ? '선생님' : esc(s.name)}</th><td><b>${p.haul}</b></td><td>${p.win}</td></tr>`).join('')}</table>` : '';
    const row = (n, p) => `<tr><th>${n}</th><td>${p.land}</td><td>${p.win}</td><td><b>${p.land + p.win}</b></td></tr>`, day = addDay(emptySum(), s, today(s));
    modal(`${heroArt(r === 'lose' ? 'buddy/' + s.tribe : 'gear/medal')}<h2>${{ win: { guard: '마을을 지켜 냈어요!', boss: '대장 먹구름을 물리쳤어요!' }[b.mode] || '결전에서 이겼어요!', draw: '팽팽한 무승부!', lose: '끝까지 잘 싸웠어요!' }[r]}</h2>${table || `<table class="result"><tr><th></th><td>땅</td><td>전투</td><td>합계</td></tr>${row(esc(s.name), b.P[0])}${row('선생님', b.P[1])}</table>`}
      <div class="note"><b>결전 보상:</b> ${!first ? '연습이라 도장은 그대로예요.' : r === 'win' ? '별 도장 1개를 받았어요!' : '도전한 날로 기록했어요. 이기면 별 도장을 받아요.'} 지금까지 별 도장 ${Object.values(s.teacher).filter(v => v === 'win').length}개</div>${s.lost > 1 ? `<div class="mguide note">${art('buddy/teacher')}<div><b>가이드가 있어요.</b> 다음 판에는 어디로 가면 좋은지 알려 줄게요. 시작할 때 같이할지 고를 수 있어요.</div></div>` : ''}
      <h3>오늘 우리 문명</h3><div class="daycard"><b>${dayName(today(s))}</b><em>+${day.p}P</em>${learnt(day)}${grown(day)}</div>${goalsHtml('다음 목표')}<div class="row">${btn('practice', b.mode, '한 번 더 연습', 'btn alt')}${btn('leave', '', '돌아가기')}</div>`);
  }
  function endBattle() {
    const r = battle.result, f = foeOf(battle.friend);
    if (f.id === 'teacher') s.teacher[today(s)] = r; else s.record[r]++;
    save(); play(r === 'win' ? 'win' : 'lose');
    const next = TECHS.filter(t => !s.techs.includes(t.id) && (t.pre || []).every(p => s.techs.includes(p)) && t.era <= eraOf(s.growth) + 1).sort((a, b) => (b.area === 2) - (a.area === 2) || a.cost - b.cost).slice(0, 3);
    modal(`${heroArt(r === 'lose' ? 'buddy/' + s.tribe : 'guard/' + ERAS[battle.my.stage].guard)}<h2>${{ win: '우리 문명이 이겼어요!', draw: '팽팽한 무승부!', lose: '다음에는 이길 수 있어요' }[r]}</h2><p class="mid">남은 체력: 우리 ${Math.round(battle.my.hp / battle.my.max * 100)}%, ${f.name} ${Math.round(battle.foe.hp / battle.foe.max * 100)}%${f.id === 'teacher' && r === 'win' ? '<br>선생님이 별 도장을 찍어 주셨어요!' : ''}</p>${next.length ? `<b>다음에는 무엇을 연구할까요? 이유도 말해 보세요.</b><div class="shop" style="grid-template-columns:repeat(${next.length},1fr)">${next.map(t => `<button type="button" data-act="afterfight" data-id="${t.id}"><img src="assets/tech/${t.id}.webp" alt="" style="height:64px"><b>${nameOf('tech/' + t.id)}</b><small>${t.effect || t.desc}</small></button>`).join('')}</div>` : ''}<div class="row">${r === 'lose' ? btn('train', '', '수비대 키우기', 'btn alt') : ''}${f.id === 'teacher' ? '' : btn('fight', f.id, '한 번 더', 'btn alt')}${btn('leave', '', '돌아가기')}</div>`);
  }

  // ── 주간 대회 ──
  function showCup() {
    const sc = $('scene'); sc.className = 'cup'; sc.hidden = false; let html;
    if (cup.done) {
      const rows = [...cup.rivals.map(r => { const f = byId(PEOPLE, r.id); return [f.name, r.score, f.tribe, false]; }), [s.name, cup.score, s.tribe, true]].sort((a, b) => b[1] - a[1] || b[3] - a[3]), p = cup.parts;
      const low = [['study', 40, '공부 실천을 하루에 하나씩 더 늘려 보세요.'], ['town', 20, '아직 없는 건물을 하나 지어 보세요.'], ['tech', 22, '다음 연구 목표를 정해 보세요.'], ['strategy', 18, '문제의 원인을 바로 해결하는 방법을 찾아보세요.']].sort((a, b) => p[a[0]] / a[1] - p[b[0]] / b[1])[0];
      html = `<h2>${cup.real ? '이번 주' : '연습'} ${cup.rank}등!</h2>${rows.map((r, i) => `<div class="rank ${r[3] ? 'me' : ''}"><b>${i + 1}</b>${art('buddy/' + r[2])}<div>${esc(r[0])}${bar(r[1])}</div><b>${r[1]}</b></div>`).join('')}<div class="note">공부 ${p.study}/40, 건물 ${p.town}/20, 연구 ${p.tech}/22, 전략 ${p.strategy}/18<br><b>다음 주 미션:</b> ${low[2]}</div>${btn('leavecup', '', '돌아가기', 'btn wide')}`;
    } else {
      const r = cup.rounds[cup.round], ev = EVENTS[r.e];
      html = `<p class="small">${cup.round + 1}번째 문제, 모두 3문제</p><h2>${ev.q}</h2><div class="answers">${r.order.map(i => { const c = ev.c[i], got = s.techs.includes(c[1]); return cup.picked == null ? `<button type="button" data-act="choose" data-id="${i}">${c[0]}<br><small class="small">${nameOf('tech/' + c[1])} ${got ? '연구 완료, 점수 +2' : '연구 전'}</small></button>` : `<div class="note" style="${i === cup.picked ? 'background:var(--gold)' : ''}"><b>${c[0]}</b> ${choicePoints(s, c)}점<br>${c[3]}</div>`; }).join('')}</div>${cup.picked == null ? '' : btn('nextround', '', cup.round < 2 ? '다음 문제' : '결과 보기', 'btn wide')}`;
    }
    sc.innerHTML = `<div class="sbar"><h2>${TEACHER_ISLE} ${cup.real ? '주간 대회' : '연습 대회'}</h2>${cup.done ? '' : btn('leavecup', '', '나가기', 'btn alt')}</div><div class="cupcard"><div class="crowd">${TRIBES.map(t => art('buddy/' + t.id)).join('')}</div>${html}</div>`;
  }

  // ── 처음 화면과 종족 질문 ──
  function intro(step) {
    $('intro').hidden = false; $('intro').className = quiz ? 'side' : '';
    const q = quiz, card = h => { $('intro').innerHTML = `<div class="intro-card">${h}</div>`; };
    if (step === 'title') return card(`<h1>스터디아<small>문명의 시작</small></h1><p>내가 공부한 만큼 자라는 나만의 문명. 주민들이 새로운 문명의 주인님을 기다리고 있어요.</p>${btn('quiz', '', '내 종족 찾으러 가기', 'btn wide')}<button type="button" class="link" data-act="trial" data-id="3">산업시대 도시 먼저 체험하기</button>`);
    if (q.n < QUIZ.length) return card(`<p class="small">${q.n + 1} / ${QUIZ.length} 정답은 없어요. 마음 가는 대로 골라요</p>${bar(q.n / QUIZ.length * 100)}<h2>${QUIZ[q.n].q}</h2><div class="answers">${QUIZ[q.n].a.map((a, i) => btn('answer', i, a[0], '')).join('')}</div>`);
    const t = byId(TRIBES, q.tribe), name = $('intro-name')?.value ?? q.name ?? '';
    card(`<h2>${q.tribe === q.best ? `${t.name}이 잘 어울려요!` : t.name}</h2><div class="tribes">${[...TRIBES].sort((a, b) => (b.id === q.best) - (a.id === q.best)).map(x => `<button type="button" data-act="tribe" data-id="${x.id}" aria-pressed="${x.id === q.tribe}">${art('buddy/' + x.id)}${x.name}${x.id === q.best ? '<small>추천</small>' : ''}</button>`).join('')}</div>
      <div class="note"><b>${t.title}</b>, ${t.model}에서 온 종족<br>${t.line}<br>사는 곳: ${t.land}<br>함께할 조수: ${t.buddy}</div><div class="tags">${t.good.map(g => `<span>${g}</span>`).join('')}</div><p class="small">어떤 종족을 골라도 받는 포인트는 똑같아요.</p>
      <label class="field">문명의 주인님 이름<input id="intro-name" maxlength="12" autocomplete="off" placeholder="예: 새싹왕" value="${esc(name)}"></label>${btn('begin', '', `${t.name}으로 시작하기`, 'btn wide')}`);
  }
  function introPlan() {
    $('intro').innerHTML = `<div class="intro-card"><h2>무엇을 공부할까요?</h2><p>${esc(quiz.name)}, 국어, 영어, 수학을 할 요일을 골라요. 추천 일정을 넣어 두었어요. EBS와 숙제는 선생님이 내 줘요.</p><div id="plan" class="plan">${planHtml()}</div>${btn('beginplan', '', '이 일정으로 시작하기', 'btn wide')}<button type="button" class="link" data-act="beginplan" data-id="later">나중에 정하기</button></div>`; $('intro').scrollTop = 0;
  }
  function enter(state) {
    s = state; quiz = null; tab = null; battle = cup = null; $('intro').hidden = $('scene').hidden = true; $('modal').hidden = true; lastDay = today(s); $('stage').hidden = false; look('me'); newDay(1600);
    setTimeout(() => { if (s && !tab && where === 'me') talk(stage.view.actors.find(a => a.role === 'buddy')); }, 900);
    if (!prefs.walk) setTimeout(() => { if (s && !tab && where === 'me' && $('modal').hidden) { prefs.walk = true; store.set(PREF_KEY, prefs); toast(`땅을 누르면 ${byId(TRIBES, s.tribe).buddy}${jong(byId(TRIBES, s.tribe).buddy) ? '이' : ''}가 그곳으로 가요.`); } }, 8000);
  }
  const start = () => { const saved = cleanState(store.get(KEY)); if (saved) enter(saved); else { s = null; quiz = null; stage.view = introView(); render(); intro('title'); } };

  // ── 건설 ──
  const newFolk = id => (id === 'hut' ? `주민 ${HUT_PEOPLE}명이 이사 와요.` : !CREW[id] ? '' : crewOf(s.town, eraOf(s.growth)).rest.has(s.town.at(-1)) ? '주민이 모자라 잠시 쉬어요. 오두막을 지어 보세요.' : `${jobOf(id).name} ${CREW[id]}명이 나와요.`);
  function beginPlace(p) { placing = p; if (where !== 'me') look('me'); placing = p; speech = null; const zone = zoneOf(p.id).id; stage.place = (z, x, y) => z === zone && isFreeFor(p.id, x, y); render(); }
  function put(x, y) {
    const p = placing; placing = null; stage.place = null;
    if (p.move) { p.move.x = x; p.move.y = y; p.move.born = performance.now(); play('build'); }
    else if (build(s, p.id, x, y)) { joy = true; s.town.at(-1).born = performance.now(); play('build'); tab = null; }
    save(); refresh(); render(); if (!p.move) toast(`${houseName(p.id)} 공사를 시작했어요! ${newFolk(p.id)}`);
  }

  // ── 버튼 ──
  const ACT = {
    tab(id) {
      if (id === 'world') { tab = null; return look('world'); }
      placing = null; stage.place = null;
      const next = tab === id ? null : id; tab = next;
      if (next === 'cup') look('teacher'); else if (where === 'world' || where === 'teacher') look('me'); else render();
    },
    close() { const c = tab === 'cup'; tab = null; c ? look('me') : render(); $('menu').querySelector('button')?.focus({ preventScroll: true }); },
    era: () => eraInfo(), coin: () => toast('포인트는 건설과 연구에 써요. 공부하면 다시 모을 수 있어요.'),
    sound() { prefs.sound = !prefs.sound; store.set(PREF_KEY, prefs); render(); play('coin'); },
    settings, zoom: k => stage.zoomBy(+k), ok: closeModal,
    home() { tab = null; look('me'); }, visit(id) { tab = null; play('tap'); look(id); },
    mission(id) {
      const had = flagsLeft(s), due = studyLeft(s).length, r = doMission(s, id); if (!r) return; joy ||= isStudy(id);
      play('coin'); toast(flagsLeft(s) > had ? `+${r.gain}P! 개척 깃발을 받았어요. 월드맵에서 땅을 넓혀요.` : `+${r.gain}P! 우리 문명도 ${r.gain}만큼 자랐어요.`); save(); refresh(); render();
      if (r.eraUp) { play('era'); eraInfo(true); } else if (due && !studyLeft(s).length) { play('win'); modal(`${heroArt('buddy/teacher')}<h2>오늘 공부 끝!</h2><p class="mid">정말 잘했어요, 문명의 주인님! ${TEACHER_ISLE}에서 박사숲 선생님이 미니 별빛 결전을 준비했어요.</p><div class="row">${btn('ok', '', '나중에', 'btn alt')}${btn('fight', 'teacher', '미니 별빛 결전')}</div>`); }
    },
    none() {}, task(id) { const kind = doTask(s, id); if (kind == null) return; if (kind) return ACT.mission(kind); play('coin'); toast('하나를 마쳤어요!'); save(); render(); },
    mood: moodInfo, moodwhy(id) { feel.why = feel.why === id ? null : id; drawMood(); },
    savemood() { const cold = feel.t < 20; setMood(s, feel.t, feel.why); save(); render(); if (!cold) { closeModal(); return toast('오늘 마음 온도를 적어 두었어요.'); } modal(`${heroArt('buddy/' + s.tribe)}<h2>알려 줘서 고마워요</h2><p class="mid">마음이 많이 추운 날에는 선생님이나 부모님께 이야기해 봐요. 말하면 조금 따뜻해질 수 있어요.</p>${btn('ok', '', '알겠어요', 'btn wide')}`); },
    undo(id) { const m = byId(MISSIONS, id); modal(`<h2>${m.name} 기록을 취소할까요?</h2><p class="mid">받은 ${m.p}P도 함께 돌려줘요.</p><div class="row">${btn('ok', '', '그대로 두기', 'btn alt')}${btn('undoyes', id, '취소하기')}</div>`); },
    undoyes(id) { const e = undoMission(s, id); closeModal(); if (e) return toast(e); save(); refresh(); render(); },
    buy(id) { const b = byId(BUILDINGS, id), k = buildBlock(s, b); if (!k) return beginPlace({ id }); if (countOf(s, id) < b.max && b.need && !s.techs.includes(b.need)) return techInfo(b.need); toast(k); },
    shoptab(id) { shopTab = id; play('tap'); $('sheet').querySelector('.body').scrollTop = 0; render(); },
    gear(id) { const g = byId(GEARS, id), k = gearBlock(s, g); if (k) return toast(k); upgrade(s, id); play('build'); save(); refresh(); render(); toast(`${gearLook(s, g)[0]} ${gearLv(s, id)}단계! ${g.effect}`); },
    train() { if (battle || duel) ACT.leave(); tab = 'shop'; shopTab = 'gear'; closeModal(); render(); },
    autoplace() { const f = zoneOf(placing.id).lots.find(([x, y]) => isFreeFor(placing.id, x, y) && !(placing.move?.x === x && placing.move?.y === y)); if (f) put(...f); },
    tobuild(id) { closeModal(); tab = null; ACT.buy(id); },
    cancelplace() { placing = null; stage.place = null; render(); },
    move(i) { const b = s.town[+i]; closeModal(); if (b) { tab = null; beginPlace({ id: b.id, move: b }); } },
    techinfo: techInfo,
    learn(id) { if (!research(s, id)) return; joy = learned = true; play('learn'); save(); refresh(); render(); const t = byId(TECHS, id); modal(`${heroArt('tech/' + id)}<h2>${nameOf('tech/' + id)} 연구 완료!</h2><p class="mid">${t.desc}</p>${t.area === 2 ? `<div class="note"><b>수비대:</b> ${t.effect}. 다음 대전부터 적용돼요.</div>` : ''}${btn('ok', '', '좋아요', 'btn wide')}`); },
    goal(id) { s.goal = id || null; save(); closeModal(); render(); if (id) toast(`${nameOf('tech/' + id)}까지 가는 길을 표시했어요.`); },
    afterfight(id) { s.goal = id; save(); ACT.leave(); tab = 'tech'; render(); techInfo(id); },
    help(id) { if (!sendHelp(s, id)) return; const n = helpTotal(s); play('coin'); save(); render(); toast(n === HELP_GOAL ? '우리 도시에 지식등대가 켜졌어요!' : `도움을 보냈어요. 이번 달 ${n}/${HELP_GOAL}P 모으면 지식등대가 켜져요.`); speak('고마워! 네 덕분에 우리 도시가 힘이 나.', stage.view.actors.find(a => a.role === 'buddy'), foeOf(id).name); },
    practice(mode) { if (teacherBlock(s)) return; closeModal(); if (duel) duel.close(); miniStar({ ...newStar(s, mode), practice: true }); },
    fight(id) { if (id === 'teacher' ? teacherBlock(s) : !canFight(s)) return; closeModal(); if (id === 'teacher') { if (duel) duel.close(); return miniStar(newStar(s, battleToday(s))); } if (tab === 'study') tab = null; battle = newBattle(s, id); stage.on = false; $('toast').classList.remove('on'); showBattle(); $('scene').querySelector('.cmds button').focus({ preventScroll: true }); },
    cmd(id) {
      const ev = playTurn(battle, id); if (!ev) return;
      const ms = showBattle(ev);
      $('scene').querySelector(`[data-act="cmd"][data-id="${id}"]:not(:disabled)`)?.focus({ preventScroll: true });
      if (battle.result) { const b = battle; setTimeout(() => { if (battle === b) endBattle(); }, ms + 500); }
    },
    leave() { if (duel) return leaveMini(); stopFight(); battle = null; stage.on = true; $('modal').hidden = $('scene').hidden = true; render(); },
    cup(id) { if (id === 'real' ? cupBlock(s) : !canFight(s)) return; cup = newCup(s, id === 'real'); stage.on = false; $('toast').classList.remove('on'); showCup(); },
    choose(i) { const r = cup.rounds[cup.round]; cup.picked = +i; cup.strategy += choicePoints(s, EVENTS[r.e].c[+i]); play('tap'); showCup(); },
    nextround() { cup.picked = null; if (cup.round < 2) cup.round++; else { finishCup(s, cup); save(); play(cup.rank < 3 ? 'win' : 'learn'); } showCup(); $('scene').scrollTop = 0; },
    leavecup() { cup = null; stage.on = true; $('scene').hidden = true; render(); },
    quiz() { quiz = { n: 0, picks: {}, tribe: 'hanul' }; intro(); },
    answer(i) {
      play('tap'); const t = QUIZ[quiz.n].a[+i][1]; quiz.picks[t] = (quiz.picks[t] || 0) + 1; quiz.last = t; quiz.n++;
      // 동점이면 마지막에 고른 답의 종족을 먼저 추천합니다.
      const best = Object.entries(quiz.picks).sort((a, b) => b[1] - a[1] || (b[0] === quiz.last) - (a[0] === quiz.last))[0][0];
      quiz.tribe = quiz.n < QUIZ.length ? t : best; if (quiz.n >= QUIZ.length) quiz.best = best;
      stage.view = introView(); intro(); $('intro').querySelector('button')?.focus({ preventScroll: true });
    },
    tribe(id) { quiz.name = $('intro-name').value; quiz.tribe = id; play('tap'); stage.view = introView(); intro(); },
    begin() { play('tap'); quiz.name = $('intro-name').value.trim() || '새싹왕'; draft = FULL_PLAN(); introPlan(); },
    beginplan(id) { play('era'); const n = newState(quiz.tribe, quiz.name); if (id !== 'later') n.plan = makePlan(draft); enter(n); },
    plansub(id) { play('tap'); draft[id] = draft[id]?.length ? [] : [0, 1, 2, 3, 4]; drawPlan(); },
    planday(v) { play('tap'); const [id, i] = v.split('|'), d = new Set(draft[id] || []); d.has(+i) ? d.delete(+i) : d.add(+i); draft[id] = [...d].sort(); drawPlan(); },
    editplan: editPlan, saveplan() { const p = makePlan(draft); if (!p) return toast('과목을 하나는 골라 주세요.'); s.plan = p; save(); closeModal(); render(); toast('공부 일정을 정했어요!'); },
    records() { closeModal(); placing = null; stage.place = null; tab = 'log'; if (where !== 'me') look('me'); else render(); }, logtab(id) { logTab = id; play('tap'); $('sheet').querySelector('.body').scrollTop = 0; render(); },
    people: peopleInfo,
    trial(i) { store.del(TRIAL_KEY); enter(trialState(+i, s?.tribe || quiz?.tribe || 'hanul')); },
    explore() { const k = bestPlot(s); if (k) take(k); }, meetnext: ids => meetInfo(ids.split(',')),
    plant(v) { const [k, id] = v.split('|'); if (!plant(s, k, id)) return; closeModal(); play('build'); save(); refresh(); render(); },
    freeland: () => toast('새 친구가 올 자리예요. 먼저 온 친구도 차지할 수 없어요.'),
    invite() { const f = welcome(s); if (!f) return; play('era'); const met = greet(s); save(); refresh(); render(); modal(`${heroArt('buddy/' + f.tribe)}<h2>새 문명이 나타났어요!</h2><p class="mid">${f.name}${jong(f.name) ? '이' : '가'} 빈 땅에 도시를 세웠어요. 다음 친구를 위한 새 땅도 대륙 옆에 붙었어요.</p><div class="note">늦게 온 친구는 처음 ${HOME_PLOTS}구역까지 땅을 두 배 빠르게 넓혀요. 지금은 예시 친구예요.</div>${met.length ? btn('meetnext', met.join(), '국경에서 인사하기', 'btn wide') : btn('ok', '', '환영해!', 'btn wide')}`); },
    nextday() { s.dayOffset++; lastDay = today(s); newDay(); render(); toast('하루가 지났어요. 새로운 공부를 기록해 보세요.'); },
    endtrial() { store.del(TRIAL_KEY); s = null; tab = null; start(); },
    rename() { s.name = $('set-name').value.trim().slice(0, 12) || s.name; save(); closeModal(); render(); },
    async export() { const c = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))); $('set-code').value = c; try { await navigator.clipboard.writeText(c); toast('기록 코드를 복사했어요.'); } catch { $('set-code').select(); toast('위 칸의 코드를 직접 복사해 주세요.'); } },
    import() { let o = null; try { o = cleanState(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('set-code').value.trim()), c => c.charCodeAt(0))))); } catch { /* 아래에서 안내 */ } if (!o) return toast('코드를 읽을 수 없어요. 끝까지 복사했는지 확인해 주세요.'); enter(o); toast('기록을 불러왔어요.'); },
    askreset() { modal(`<h2>정말 처음부터 할까요?</h2><p class="mid">${s.trial ? '체험 도시를' : '지금 도시와 공부 기록을'} 모두 지워요. 되돌릴 수 없어요.</p><div class="row">${btn('reset', '', '모두 지우기', 'btn alt')}${btn('ok', '', '그대로 두기')}</div>`); },
    reset() { store.del(s.trial ? TRIAL_KEY : KEY); s = null; tab = null; closeModal(); start(); },
  };
  addEventListener('click', e => { const b = e.target.closest?.('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset.id); else if (e.target === $('modal') && !battle && !duel) closeModal(); });
  $('say').addEventListener('click', () => { speech = null; $('say').hidden = true; });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('modal').hidden) { if (!battle && !duel) closeModal(); } else if (!$('scene').hidden) return; else if (placing) ACT.cancelplace(); else if (tab) ACT.close(); else if (s && where !== 'me') look('me');
  });

  window.CIV = { get s() { return s; }, get tab() { return tab; }, get placing() { return placing; }, get stage() { return stage; }, ACT, PANELS, enter, refresh, render, modal, closeModal, eraInfo, toast, play, speak, buddyOf, art, btn, bar, prefs };
}
