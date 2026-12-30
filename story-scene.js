/* ===== 이야기 장면 (2026-12-30) =====
 * 들판 위에 인물들이 작게 서서 움직이고, 말하는 사람의 큰 얼굴·이름·대사가 아래에 나와요.
 * 글은 village.js V.vn 그대로. 여기에는 무대·인물 그림(WHO)·감정 표시(EM)·연출 순서(CUE)만 있어요.
 * 연출 한 줄: ['대사 앞부분','할 일 할 일 …'] → 그 대사가 시작될 때 실행해요. 앞부분이 글과 다르면 그 줄 연출만 빠져요(이야기는 그대로 나와요).
 *  ^x 처음부터 있기 · +x 걸어 나오기(+x:fall 떨어지기 · :up 땅에서 솟기 · :fly 날아오기 · :pop 펑) · -x 나가기(:up 날아가기 · :pop 사라지기 · :roll 구르기)
 *  x:감정 (sweat 물방울 · anger 빠직 · bang ! · ask ? · dots … · note ♪ · heart · zzz · idea 전구 · star 반짝 · tear 눈물 · dizzy 어질 · none 없음)
 *  x=sleep 잠 · x=down 쓰러짐 · x=shake 부르르 · x=big 커짐 · x=small 작아짐 · x= 원래대로 · x* 폴짝 · #shake #flash #boom #dark #dim #lit #glow #wind #bloom #gray
 *  ~x 목소리만 들리고 무대에는 안 나와요
 *  소품: @lamp @star @note @pencil @feather @bag @chest (+@lamp · @lamp=on 불 켜기) */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;const A=()=>V.env(),E=s=>V.esc(s),TAU=Math.PI*2;
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- 인물: 그림(im), 들판에서의 키(h), 얼굴 창에서 보일 위쪽 비율(bust), 나는 높이(fly) ---------- */
const WHO=V.WHO={
 me:{},pet:{},m:{im:'master',h:37,bust:.68},
 bori:{im:'p_bori',h:26,p4:1},hood:{nm:'후드 쓴 아이',im:'p_miru',h:28,p4:1},miru:{im:'p_miru',h:28,p4:1},tree:{im:'p_tree',h:50,p4:1},pogeun:{im:'p_pogeun',h:33,p4:1},
 slime:{im:'v_slime',h:23,hop:1},slk:{im:'fb8',h:46,hop:1},bat:{im:'v_bat',h:17,fly:12},batk:{im:'fb1',h:25,fly:12},lbat:{im:'fb11',h:24,fly:12},
 mush:{im:'v_mush',h:25,hop:1},jambo:{im:'fb9',h:46,fly:3},keeper:{im:'fb10',h:42},king:{im:'fb12',h:48},
 /* 아직 제 그림이 없는 셋: 같은 장 들판 대장 그림을 대신 써요. 새 그림(p_guard·p_witch·p_giant, 자세 4개)이 오면 im만 바꾸고 p4:1 */
 guard:{im:'fb3',h:38},witch:{im:'fb6',h:25,fly:12},giant:{im:'fb7',h:62}};
const FOE={slime:1,bat:1,batk:1,hood:1,witch:1,slk:1,lbat:1,guard:1,giant:1,jambo:1,keeper:1,king:1,mush:1,tree:1};
const PROP={'@lamp':{sheet:'lamp',h:32,x:0,y:-20},'@star':{im:'star',h:12,x:8,y:4},'@note':{e:'📜',h:10,x:4,y:7},'@pencil':{e:'✏️',h:10,x:4,y:7},'@feather':{e:'🪶',h:12,x:4,y:7},'@bag':{e:'👝',h:11,x:4,y:7},'@chest':{im:'chest',h:16,x:0,y:8}};
const SLOT={L:[[-23,5],[-46,13],[-55,-12],[-29,-24],[-72,2]],R:[[27,2],[56,-13],[55,16],[27,-24],[80,0],[82,-26]]};

/* ---------- 감정 표시 12가지 (작은 점 그림). 그림 파일이 오면 EMO_ART에 주소를 적어요: 4×4칸, 순서는 EMO ---------- */
const EMO=['sweat','anger','bang','ask','dots','note','heart','zzz','idea','star','tear','dizzy'],EMO_ART='';
const EMP={o:'#241A3A',w:'#FFFFFF',b:'#58B8F5',B:'#B8E6FF',r:'#F0453C',R:'#FF9A86',y:'#FFD23F',Y:'#FFF1A6',p:'#FF6FA0',P:'#FFC2D8',v:'#8A6BE8',V:'#CDBBFF'};
const EMS={
 sweat:["......o.....",".....oBo....",".....obo....","....oBbbo...","....oBbbo...","...oBwbbbo..","...oBwbbbo..","...obbbbbo..","....obbbo...",".....ooo...."],
 anger:["...oo..oo...","...oro.oro..","...oro.oro..",".ooorro.orro","orrrro..orrr",".oooo....ooo","ooo....oooo.","rrro..orrrro","orro.orrooo.","..oro.oro...","..oro.oro...","...oo..oo..."],
 bang:["....oooo....","...oRrrro...","...oRrrro...","...oRrrro...","...oRrrro...","....orro....","....orro....",".....oo.....","....oooo....","...oRrro....","...orrro....","....ooo....."],
 ask:["...oooooo...","..oVvvvvvo..",".ovvooovvvo.",".ovvo..ovvo.","..oo..ovvvo.",".....ovvvo..","....ovvoo...","....ovvo....",".....oo.....","....oooo....","....ovvo....",".....oo....."],
 dots:["............",".oooooooooo.","owwwwwwwwwwo","owwwwwwwwwwo","owoowoowoowo","owoowoowoowo","owwwwwwwwwwo",".oooowwoooo.","....owwo....",".....oo....."],
 note:[".....oooooo.","....oyyyyyyo","....oyYYYYyo","....oyooooyo","....oyo..oyo","....oyo..oyo","..oooyo.ooyo",".oyyyyo.oyyo","oyYyyyooyYyo","oyyyyo.oyyyo",".oooo...ooo."],
 heart:["..ooo..ooo..",".oPpppoppppo","oPwpppppppppo","oPwppppppppo","opppppppppo.",".oppppppppo.","..opppppo...","...opppo....","....opo.....",".....o......"].map(r=>r.slice(0,12)),
 zzz:[".......ooooo",".......oVVVo","........oVo.",".......oVVVo",".oooooooooo.",".ovvvvvo....",".oooovvo....","...ovvo.....","..ovvo......",".ovvvooo....",".ovvvvvo....",".ooooooo...."],
 idea:["....oooo....","..ooyyyyoo..",".oyYYyyyyyo.",".oyYyyyyyyo.",".oyyyyyyyyo.","..oyyyyyyo..","...oyyyyo...","...oooooo...","...owwwwo...","...oooooo...","....owwo....",".....oo....."],
 star:[".....oo.....","....oYyo....","....oYyo....",".oooYyyyooo.","oYYYyyyyyyyo",".ooyyyyyyoo.","..oyyyyyyo..","..oyyooyyo..",".oyyo..oyyo.",".ooo....ooo."],
 tear:["..o......o..",".oBo....oBo.",".obo....obo.","oBbbo..oBbbo","oBwbo..oBwbo","obbbo..obbbo",".ooo....ooo.",".....oo.....","....oBbo....","....obbo....",".....oo....."],
 dizzy:["...oooooo...","..ovvvvvvo..",".ovooooovvo.","ovo.ooo.ovvo","ovoovvvo.ovo","ovoovoovoovo","ovoovo.ovovo","ovvoovvvoovo",".ovvooooovo.","..ovvvvvvo..","...oooooo..."]};
const EMC={};let EMI=null;
function emo(k){if(EMO_ART){if(!EMI){EMI=new Image();EMI.src=EMO_ART}const i=EMO.indexOf(k),c=EMI.naturalWidth/4;if(c)return {im:EMI,x:i%4*c,y:(i>>2)*c,w:c,h:c}}
  if(!EMC[k]){const R=EMS[k];if(!R)return null;const c=document.createElement('canvas');c.width=Math.max(...R.map(r=>r.length));c.height=R.length;const g=c.getContext('2d');R.forEach((r,y)=>[...r].forEach((q,x)=>{if(EMP[q]){g.fillStyle=EMP[q];g.fillRect(x,y,1,1)}}));EMC[k]=c}
  const c=EMC[k];return {im:c,x:0,y:0,w:c.width,h:c.height}}
/* 연출을 안 적은 대사는 글을 보고 골라요 */
function autoEm(w,t){if(w==='n'||w==='note')return '';if(/드르렁|드르르|쿨\.|쿨…|하암|자장/.test(t))return 'zzz';if(/^(앗|엇|헉|으악|으아|어라|꼬, )|!\?|\?!|^네\?/.test(t))return 'bang';if(/\?$/.test(t))return 'ask';if(/^…|…$/.test(t))return 'dots';if(/하하|고마|최고|신난|좋아[!,.]/.test(t))return 'note';if(/!$/.test(t)&&/안 돼|싫어|시끄|그만|에잇|흥/.test(t))return 'anger';return ''}

/* ---------- 연출 순서: '장.쪽'(쪽은 0부터) ---------- */
const CUE=V.CUE={
'1.0':[['해 질 무렵','+@lamp #dim @lamp=on me:none'],['그리고 하늘에서','@lamp= +m:fall #shake me:bang pet:bang #dark'],['아야야','m:dizzy'],['괜찮으세요?','me:sweat'],['어머, 고마워','m:note'],['저 등불, 그늘','@lamp=shake m:anger'],['말 한마디로요','me:ask'],['…어제 그랬어요','me:sweat pet:dots'],['그게 그 녀석들이야','m:bang m*'],['손끝에서','#glow me:star'],['찾았다','m:heart m* pet:bang']],
'1.1':[['얼음 슬라임들이','^slime slime=down'],['저기… 좀','slime= slime:zzz'],['오, 좋은데','pet:note'],['안 돼! 누우면','me:sweat me*'],['딱 5분만','pet=sleep pet:zzz'],['{pet}의 눈이','slime:note slime*'],['"딱 5분만."','slime:note'],['…앗. 나','slime:sweat slime=shake'],['슬라임이 데굴데굴','-slime:roll +@star me:bang'],['(벌떡)','pet= pet:bang pet*']],
'1.2':[['햇살 조각이네','^m ^@lamp #dim m:star'],['아마도','m:sweat'],['네?!','me:bang me*'],['{name}이(가) 조각을','@lamp=shake pet:sweat'],['그리고, 파앗','@lamp=on #flash #lit me:star pet* m*'],['빵! 나','pet:heart pet*'],['잘했어, {name}','m:note'],],
'1.3':[['이따 해','^bat #dim bat:zzz'],['싫어. 지금','me:anger'],['내일도 똑같이','me:anger'],['…그러네','bat:ask'],['박쥐들이 저희끼리','bat:dots'],['얘한테는','bat:sweat bat=shake'],['방금 박쥐를','pet:star'],['나도 좀','me:sweat'],['급히 날아가던','-bat:up +@note']],
'1.4':[['박쥐 대장에게','^@note #dim'],['이거 악당','me:ask'],['쪽지 끝에','+m'],['…이따 대왕','m:dots'],['아주 오래전에','m:dots'],['마스터, 방금','pet:anger'],['앗.','m:sweat m*'],['그때 언덕','+batk:fly #wind #shake me:bang pet:bang']],
'1.5':[['쿵! 박쥐','^m ^@lamp ^batk batk=down #boom'],['졌다','batk:tear'],['{name}은(는) 마지막','@lamp=on #flash #lit me:star -batk:up'],['이제 진짜','m:heart m*'],['그런데 마스터','me:ask'],['마스터가 모자챙','m:dots'],['이건… 친구','m:star'],['저기, 분위기','pet:sweat'],['드르렁','+tree:up tree=sleep #dim tree:zzz'],['나무가… 코를','me:bang me*']],
'2.0':[['숲 끝에','^tree tree=sleep ^m #gray tree:zzz'],['내일부터','tree:zzz'],['나무가 잠꼬대','me:bang'],['어? 네가','pet:note'],['…안 들린다','me:sweat'],['깨우면 되죠','me*'],['와, 나랑','pet:heart'],['소리로는','m:idea']],
'2.1':[['휘익!','^tree tree=sleep ^m #gray +bori:fly #shake bori:dizzy'],['부엉! 안경에','bori:sweat'],['보리, 착지는','m:note'],['넌 어제','bori:anger m:sweat'],['두 분','me:sweat'],['그럼 하루라도','me:sweat'],['아니, 쉬어도','bori:note'],['문제는','bori:dots #dark'],['일부러','pet:bang pet*']],
'2.2':[['{name}이(가) 손끝','^tree tree=sleep #gray #glow'],['으음… 눈부셔','tree= tree:sweat'],['회색 잎이','#lit #flash me:star'],['하암','tree:note'],['그럼 조금만','tree=sleep tree:zzz'],['자지 마세요','me:anger me*'],['농담이야','tree= tree:note'],['밤에 오는','me:ask pet:ask']],
'2.3':[['그날 밤','#dark me=small pet=small'],['꼬르륵','pet:sweat pet=shake #shake'],['…배는','pet:sweat'],['나중에~','+hood hood:note'],['후드를 쓴','hood*'],['거기, 잠깐','me= pet= me:anger me*'],['앗, 들켰다','hood:bang hood*'],['미안.','pet:sweat'],['아이는 숲속','-hood +@bag']],
'2.4':[['주머니에는','^@bag #dark'],['안에는','me:dots'],['나쁜 애가','pet:ask'],['그때 주머니','@bag=shake #shake pet:bang'],['부엉! 그거','+bori:fly bori:bang'],['씨앗에서','@bag=shake #boom #shake me:sweat pet:sweat bori:sweat']],
'2.5':[['펑!','^tree ^bori #boom #flash #lit tree:note'],['아이고','tree:sweat'],['나무는 원래','pet:ask'],['…그러네','tree:dots'],['그 아이는','bori:dots'],['스르륵','#shake me:ask'],['아무도','-tree +guard:up guard:anger']],
'3.0':[['숲 입구는','^guard'],['안 된다','guard:anger'],['부탁드려요','me:sweat'],['크림빵','pet:idea'],['안… 무슨','guard:ask guard=shake'],['방금 흔들렸다','guard= pet:star pet*'],['크흠','guard:sweat'],['천 명쯤','guard:dots']],
'3.1':[['저분은','^guard ^bori'],['다들 "내일','bori:dots'],['{name}은(는) 덩굴','me*'],['그 말이','guard:anger'],['그럼 이렇게','me:idea'],['…마음대로','guard:sweat'],['가시 하나가','guard:heart']],
'3.2':[['또 왔어요!','^guard me:note me*'],['다음 날도요','-me'],['또 왔어요! 오늘은','+me me:sweat'],['우산은','guard:ask'],['커다란 잎사귀','guard* me:star'],['바람이다','guard:sweat'],['그다음 날에는','guard:star'],['…이것도','guard:sweat']],
'3.3':[['어느 날','^guard #dark -me'],['헉, 헉','+me me:sweat'],['문 앞에 작은','+@lamp @lamp=on'],['길이 어두워서','guard:sweat'],['기다리셨네','pet:note'],['아니다','guard:anger'],['또 왔어요','me:heart me*'],['…그래','guard:heart'],['그때 덩굴','#shake guard=shake me:bang']],
'3.4':[['꽃봉오리들이','^guard #dark guard=shake guard:sweat'],['으윽','guard:dizzy'],['같이 싸워요','me:anger me*'],['왜 안 가는','guard:tear'],['저 내일도','me:sweat'],['가시 조심해','pet:sweat pet*'],['덩굴에서','#boom #shake guard=big']],
'3.5':[['그늘이 사라지자','^guard #lit #bloom guard:star'],['하하, 간지럽다','guard:note'],['내일도 올게요','me:note me*'],['안다. 너는','guard:heart'],['…두 개로','guard:sweat'],['활짝 열린','me:bang pet:bang'],['부엉! 내 책','+bori:fly bori:tear']],
'4.0':[['숲속 도서관','^bori #dim'],['백과사전도','bori:tear bori*'],['글자가 다','me:ask'],['쉿.','pet:sweat'],['냠냠','me:ask'],['어, 손님','+mush mush:note'],['버섯이 글자를','me:bang me*']],
'4.1':[['당장 뱉어','^bori ^mush bori:anger bori*'],['싫어. 아무도','mush:anger'],['나중에 읽으려고','me:sweat'],['그게… 음','me:sweat'],['꺼억','mush=big mush:heart'],['{name}, 말하지','pet:bang pet*']],
'4.2':[['방법이 있어','^bori ^mush bori:idea'],['그럼 읽으면','me:star'],['…한 쪽만','me:sweat'],['부엉, 그게','bori:note'],['{name}이(가) 한 쪽','#glow #flash'],['앗, 매워','mush:dizzy mush=shake'],['통했다','pet:star pet*']],
'4.3':[['한 쪽, 또','^bori ^mush mush= #lit me:star'],['그건 내가','mush:sweat'],['잠깐. 너','bori:bang'],['…먹다 보면','mush:sweat'],['너 책','me:heart'],['아니거든','mush:anger mush*']],
'4.4':[['그때 책장','^bori ^mush #shake #dim me:bang'],['큰일 났다','mush:sweat mush=shake'],['얼마나','me:sweat'],['그럼 말은','pet:ask'],['천장까지','#boom #shake mush=big bori:bang me:bang'],['그림책만은','bori:tear bori*']],
'4.5':[['끄어억','^bori ^mush #boom #flash #lit'],['돌아왔다','bori:star bori*'],['저기… 우리','mush:sweat'],['먹지 말고','me:idea'],['…만화책도','mush:heart'],['신이 난','mush* +@note'],['잘했어, 버섯들아','me:dots'],['미루…','me:bang']],
'5.0':[['숲 깊은','#gray'],['거기 밟지','+miru miru:anger'],['{name}은(는) 시험지','me* miru:sweat +@note'],['봤어?','miru:sweat'],['…그래서 뭐','miru:tear']],
'5.1':[['그늘 씨앗은','^miru #gray'],['…맞는 말','pet:ask'],['하나도 안','miru:anger'],['이건… 그냥','miru:sweat'],['물 주는','me:star'],['보지 마','miru:anger miru*']],
'5.2':[['넌 등불지기니까','^miru #gray'],['거짓말','miru:anger'],['진짜야','pet:note'],['…세 개','me:sweat'],['그런데도','miru:ask'],['창피하지','me:note'],['미루가 시험지','miru:heart'],['그때 차가운','#wind me:sweat miru:bang']],
'5.3':[['어머, 우리','^miru #dim +witch:fly witch:note'],['꼬, 꽃샘바람','miru:sweat miru=shake'],['{name}, 물러서','+m m:anger'],['별빛이잖아','witch:note'],['요즘은','m:sweat'],['자랑이','pet:sweat'],['미루야, 시작하면','witch:dots'],['미루는 고개를','miru= miru:tear']],
'5.4':[['미안. 나','^miru ^witch #dim miru:tear'],['미루!','me:bang me*'],['마녀가 건넨','miru:sweat #shake'],['이거 이상해요','miru:sweat'],['그럼. 이건','witch:note'],['숲을…','miru:bang'],['씨앗이 미루의','#boom #shake miru:bang -witch:up']],
'5.5':[['커다란 그늘','^miru ^witch #flash #boom'],['내 밭','miru:tear'],['난 다들','miru:tear'],['시시한','witch:note -witch:up'],['미루는 아무','-miru me:bang'],['따라가자','pet:sweat pet*'],['미루가 서','+@pencil me:dots']],
'6.0':[['언덕 위에서','^miru miru=small miru:tear'],['오지 마','miru:tear'],['땀이야','miru:sweat'],['(옆에','me*'],['셋은 한참','me:dots pet:dots miru:dots'],['미루가 풋','miru= miru:note']],
'6.1':[['둘 다 여기','^miru +m:fall m:bang'],['쿠당탕','-m:roll #shake'],['저 사람이','miru:sweat'],['응. 우리도','pet:sweat'],['미루, 우리','+m m:note'],['전 그늘','miru:tear'],['고치는 걸','m:heart']],
'6.2':[['이거 네','^miru +@pencil me*'],['또 틀리면','miru:sweat'],['지우개 있어','me:star'],['진짜 커','pet:note'],['그 얘기는','me:anger me*'],['…딱 한','miru:sweat']],
'6.3':[['여기서 이걸','^miru miru:dizzy'],['어? 거의','me:idea'],['여기?','miru:idea'],['맞았다','miru:star miru*'],['그 순간','#flash miru:star'],['으악, 손에','miru:bang miru* miru=shake'],['불 아니야','miru= me:heart me*']],
'6.4':[['이게 무슨','^miru ^m +witch:fly #dim witch:anger'],['찬바람이','#wind miru:sweat miru=shake'],['후 불면','witch:note'],['…꺼지면','miru= miru:anger'],['완전 큰','pet:star pet*'],['마녀의 바람이','#boom #shake witch=big']],
'6.5':[['바람이 뚝','^miru ^witch witch:dizzy #lit'],['흥, 오늘만','witch:anger -witch:up'],['그날 저녁','+@lamp @lamp=on #dim miru:star'],['글씨 고쳐','miru:sweat'],['아니. 딱','me:heart'],['그 산 너머','+m miru:dots'],['마스터가 말없이','m:dots']],
'7.0':[['천둥 봉우리는','^m ^miru'],['저기를','miru:sweat'],['내 빗자루로','m:star m*'],['…다들','m:sweat'],['첫 계단에','#shake me:bang'],['산이 하품도','miru:ask'],['산 아니다','+giant:up #shake giant:none miru:bang']],
'7.1':[['산인 줄','^giant ^miru #shake me:bang'],['세어 보셨','me:ask'],['매일 셌다','giant:dots'],['하나 남았네','pet:star'],['거기서 늘','giant:sweat'],['와… 그건','miru:sweat'],['그래서 그만','giant:tear']],
'7.2':[['그럼 저희랑','^giant ^miru me:idea me*'],['같이?','giant:ask'],['…그런 방법이','giant:idea'],['이백칠','miru*'],['이백십!','pet* pet:note'],['이백구','miru:anger miru*'],['산이 조금','#shake giant:note']],
'7.3':[['삼천 번째','^giant ^miru me:sweat'],['그만두는','giant:ask'],['아니요','me:idea'],['{name}은(는) 계단에','+@star'],['처음부터 다시','giant:bang'],['거인님, 설마','miru:sweat'],['…….','giant:tear'],['이 산에서','pet:tear']],
'7.4':[['드디어','^giant ^miru me:star'],['여기다','giant:sweat'],['다음은…','giant:dizzy #dim'],['거인의 어깨','giant=shake giant:dizzy'],['어차피','giant:anger #shake'],['그늘에 잡혔어','+m m:bang'],['거인이 쿵','#boom #shake']],
'7.5':[['잿빛 구름이','^giant ^miru #lit #flash'],['…만.','giant:dots'],['네?','me:ask'],['만. 만 개','giant:star giant* #shake'],['모두가 함께','me* pet* miru* me:star'],['고맙다','giant:heart'],['이럴 거면','pet:anger'],['그런데 이상','giant:ask']],
'8.0':[['산 반대편은','^m ^miru me:sweat miru:sweat'],['나 녹는다','pet=down pet:dizzy'],['그게 무슨','miru:sweat'],['조심해','m:bang'],['그만할','m:bang'],['마스터가 두','pet= m:sweat m=shake'],['마스터가 벌써','miru:bang miru*']],
'8.1':[['{name}은(는) 이상하게','#dim me:sweat'],['(오늘','me:dots'],['(어제도','me:dots'],['{name}? 왜','pet:ask'],['나 그냥','me=down me:tear'],['손끝의 빛이','#dark']],
'8.2':[['아무도 뭐라고','^m ^miru #dark me=down'],['미안해요','me:tear'],['나도 꺼진','m:dots'],['마스터도요','me= me:ask'],['응. 친구를','m:tear'],['어느 날','m:star'],['…그게 다','me:ask'],['그게 다야','m:heart #dim']],
'8.3':[['자, 이거','^miru #dim miru*'],['미루가 몽당','+@pencil'],['…그거 내가','me:bang'],['응. 되게','miru:note'],['지우개도','pet:star pet*'],['톡. 작은','#lit #flash #glow me:star']],
'8.4':[['그때 녹아','^miru +slk:up #shake'],['끈적','slk:anger'],['어? 너','pet:ask'],['그건 내','slk:anger'],['부러운','miru:note'],['아니다! …조금','slk:sweat'],['에잇','slk:anger slk*'],['왕 슬라임이','#boom #shake slk=big']],
'8.5':[['시원한 바람','^miru ^slk slk=small #wind slk:sweat'],['졌다','slk:star'],['빵… 아직','slk:heart'],['슬라임이 통통','-slk:roll'],['이번엔','miru:note'],['응. 진짜','me:heart'],['드르르르렁','#shake me:bang miru:bang'],['저 위에','pet:sweat']],
'9.0':[['꼭대기에는','^jambo jambo=sleep ^miru jambo:zzz'],['뭘로','me:ask'],['알람 시계를','miru:sweat'],['마흔두','jambo:zzz'],['자면서','pet:bang pet*']],
'9.1':[['잠보 님','^jambo jambo=sleep ^miru ^m me*'],['응… 일어','jambo:zzz'],['눈만 감은','jambo:zzz'],['…나 저','me:sweat'],['나도.','miru:sweat'],['잠보가 하품','#dim me:zzz m:zzz'],['안 돼… 여기서','m:zzz m=sleep'],['마스터!','me:bang me*']],
'9.2':[['어떡해','^jambo jambo=sleep ^m m=sleep ^miru miru:sweat #dim'],['알람 시계','me:idea'],['따르르','#shake #flash #lit'],['으악! 지각이다','m= m:bang m* jambo= jambo:bang jambo*'],['둘 다','miru:ask'],['…그러게','m:sweat'],['벌떡 일어난','+@feather']],
'9.3':[['깃털은','^jambo ^m ^miru ^@feather me:star'],['포근? 베개','me:ask'],['대왕님이 주신','jambo:heart'],['이따 대왕이','miru:bang'],['대왕님은','jambo:zzz'],['마스터가 깃털','m:dots'],['…이걸','m:tear']],
'9.4':[['마스터, 포근이','^jambo ^m me:ask'],['내 제일','m:heart'],['모자에','pet:idea'],['하암. 얘기가','jambo:zzz'],['자면 안','me:anger me*'],['잠보의 눈이','#dark jambo=shake'],['내 잠을','jambo:anger'],['이불이 파도','#boom #shake jambo=big']],
'9.5':[['하암, 개운','^jambo ^m #lit jambo:note'],['푹 깬다는','pet:ask'],['이불이 걷히자','me:star'],['포근이랑','m:dots'],['마스터는 한참','m:dots'],['이따 대왕.','m:tear #dim']],
'10.0':[['별빛 성채의','^keeper ^m'],['장식인가','pet:ask pet*'],['누가 찌르','keeper:anger #shake keeper*'],['으악! 장식','pet:bang pet*'],['마스터, 여기','me:ask'],['너무 오래','m:sweat'],['틀렸다','keeper:anger'],['"착지 성공"','m:sweat'],['아주 많이','keeper:anger']],
'10.1':[['그럼 기다려','^keeper ^m ^miru'],['빗자루를','m:sweat'],['모두가 마스터','me:bang pet:bang miru:bang m:sweat'],['안녕, 오랜만','m:note'],['…단장님은','keeper:dots'],['방금 떨어','m:sweat'],['마스터가 기사단','me:bang me*']],
'10.2':[['단장님은 늘','^keeper ^m ^miru'],['…기사단은','m:tear'],['저희는요','me:star me*'],['저도 등불','miru:star'],['나는 등불은','pet:note'],['{name}과(와) 미루가','#glow #flash miru*'],['별이 켜졌다','keeper:bang']],
'10.3':[['그때 뒤에서','^m me:ask'],['부엉! 도시락','+bori:fly bori:note'],['대출증','+mush mush:star'],['크림빵을','+guard guard=small guard:heart'],['계단을 세면서','+giant giant=small giant:note #shake'],['알람 한','+jambo:fly jambo=small jambo:star'],['다들 여기를','me:bang me*'],['셋, 넷','#flash #lit me:star pet* m* bori*']],
'10.4':[['문이… 열린다','^keeper ^m keeper:star'],['늦어서','m:tear'],['그런데 문틈','#dark #wind keeper=shake'],['으윽','keeper:dizzy'],['문지기님','me:bang me*'],['혼자 너무','m:dots'],['덤벼라','keeper:anger keeper=big #shake']],
'10.5':[['갑옷이 덜컹','^keeper ^m ^miru keeper=down #shake'],['앉으니까','keeper:note'],['이제 쉬어도','m:heart'],['단장님, 안에','keeper:sweat'],['성안의','-keeper #dim'],['어, 이거','miru:star miru*'],['그럼 옆에서','me:ask']],
'11.0':[['포근이야','^m ^miru #dim'],['쉼 담당','pet:star pet*'],['좋은 분','miru:heart'],['세상에서','m:heart'],['아, 그래서','pet:idea'],['…그런가','m:sweat'],['마스터가 조금','m:tear']],
'11.1':[['다음 그림','^m ^miru #dark'],['포근은 자기가','m:dots'],['이따…','miru:bang'],['그러다 너무','m:tear'],['아무도 말을','me:dots pet:dots miru:dots'],['그럼 나쁜','me:tear']],
'11.2':[['깨워 봤어요','^m ^miru #dark'],['그럼. 소리도','m:sweat'],['물은 좀','pet:sweat'],['그래서 모자','miru:idea'],['복도 끝에서','+@star me:star'],['…아직','m:tear'],['마스터가 모자챙','m:tear']],
'11.3':[['자장… 자장','^m ^miru #dark ~king'],['낮고 느린','me:zzz miru:zzz pet:zzz'],['그늘 군단에서','miru:sweat'],['다들 귀','me:bang me*'],['뭐라고','pet:ask'],['귀 막으라고','me:anger me*'],['귀를 왜','pet:ask'],['푸하하','me:note pet:note miru:note m:note #dim me* miru*'],['좋아, 계속','m:star m*']],
'11.4':[['복도 천장','^miru #dark +lbat:fly me:bang'],['쉬잇','lbat:zzz'],['영원히 자면','me:anger'],['우리는 대왕님','lbat:tear'],['…나도','miru:dots'],['그런데 괜찮','miru:heart'],['시끄러워','lbat:anger lbat=big #shake']],
'11.5':[['박쥐가 내려','^m ^miru ^lbat lbat:star #dim'],['…나 안','lbat:bang'],['거봐','miru:note'],['설마 만','pet:sweat'],['휴.','pet:note'],['열두 계단','#shake'],['{name}, 부탁이','m:tear'],['네. 친구','me:heart me*']],
'12.0':[['커다란 문','^m ^miru ^bori #dim'],['부엉. 히어로','bori:star'],['조금. 아니','me:sweat'],['나도. 그래도','pet:sweat'],['나도 떨려','m:sweat'],['모자가 거꾸로','me:sweat'],['앗.','m:bang m*'],['마스터가 모자를','m:none #flash']],
'12.1':[['높은 의자','^king king=sleep ^m #dark king:zzz'],['누구냐','king:zzz'],['이따가 말고','me:anger me*'],['너도 피곤','king:heart'],['이상하게','me:ask'],['…진짜','me:sweat'],['포근, 나야','m:tear'],['모르는','king:dots']],
'12.2':[['내가 떨어','^king king=sleep ^m #dark'],['네가 없으니까','m:sweat'],['…바보…','king:anger'],['방금 바보','pet:bang pet*'],['들었어','m:star m*'],['깨고 싶지','king:tear'],['안개가','#wind #shake']],
'12.3':[['깜깜했어요','^king king=sleep #dark me:dots'],['졸린 날에','#glow me:star'],['{name}이(가) 켠','+@lamp @lamp=on #flash'],['모든 등불','#lit #flash'],['그러니까','me:heart me*'],['혼자… 안','king:tear']],
'12.4':[['대왕의 눈꺼풀','^king ^m ^miru king=shake #dim'],['안 된다','king:anger'],['대왕님 안에서','miru:bang'],['{name}, 저','m:bang'],['마스터는요','me:ask'],['나는 떨어질','m:star m*'],['마스터가 빗자루','-m:up'],['무슨 작전','pet:anger pet*'],['이따 대왕이','king= king=big #shake #boom']],
'12.5':[['그늘이 걷힌','#lit #flash me:bang'],['으아아아','+m:fall m:bang'],['그런데 이번','me:ask'],['여전하구나','+pogeun:pop pogeun:note'],['포근이 두','#flash m:star'],['…늦잠','m:tear'],['정말 잘','pogeun:note'],['깨워 줘서','pogeun:heart'],['자, 마지막','+bori:fly bori:note'],['음… "내일도','me:star me*']]};
/* 장마다 무대 땅 (field2.js의 땅 색). '장.쪽'이 먼저 */
const PAL={1:'sun',2:'ash',3:'deep',4:'deep',5:'bloom',6:'sun',7:'cloud',8:'heat',9:'night',10:'fort',11:'fort',12:'fort','1.4':'snow','1.5':'snow','2.5':'sun','6.4':'bloom',z2:'deep',z3:'cloud',z4:'fort'};

/* ---------- 그림 읽기 ---------- */
const IM={},SM={};
function img(k){const I=IM[k]||(IM[k]=Object.assign(new Image(),{src:SK.artURL(k)}));return I.complete&&I.naturalWidth?I:null}
/* 큰 그림을 화면 크기에 가깝게 미리 줄여 두기 (계속 줄여 그리면 점이 지글거려요) */
function scaled(k,col,n,hpx){const I=img(k);if(!I)return null;const w0=I.naturalWidth/n,h0=I.naturalHeight,h=Math.max(1,Math.round(Math.min(h0*2,hpx))),id=k+'|'+col+'|'+h;if(SM[id])return SM[id];const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*h/h0));c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=h<h0;g.imageSmoothingQuality='high';g.drawImage(I,col*w0,0,w0,h0,0,0,c.width,h);return SM[id]=c}
const STG={};
function stage(pal){const id=pal;if(STG[id])return STG[id];if(!V._fmap||!V._tk)return null;try{const M=V._fmap.field(1,pal),cy=M.H/2+14;V._fmap.road(M,[{ar:1,cx:M.c.width/2,cy,rx:98,ry:50}]);
    const g=M.c.getContext('2d');(M.props||[]).slice().sort((a,b)=>a.y-b.y).forEach(p=>{const w=p.im.ww||p.im.width,h=p.im.wh||p.im.height;g.imageSmoothingEnabled=!!p.im.hi;g.drawImage(p.im,p.x-w/2,p.y-h,w,h)});
    const r={c:M.c,w:M.c.width,h:M.H,cy,col:M.P.d,full:!!V._tk.sheet()};if(r.full)STG[id]=r;return r}catch(e){console.error(e);return null}}

/* ---------- 장면 ---------- */
V.vnScene=function(ch,k,opt){opt=opt||{};const a=A(),S=a.S,num=typeof ch.ch==='number',ad=num&&S?(S.adv=S.adv||{}):null,seen=!!(ad&&ad.rd&&(ad.rd[ch.ch]||[]).indexOf(k)>=0),id=ch.ch+'.'+k;
 return new Promise(res=>{
  const L=(V.vn[ch.ch]&&V.vn[ch.ch][k])||[['n',ch.pages[k]||'']],cues=(CUE[id]||[]).slice(),foe=w=>FOE[w]||(w==='miru'&&ch.ch===5),voice=/~(\w+)/.exec(JSON.stringify(cues)),vo=voice?voice[1]:'',duel=L.some(l=>foe(l[0])&&l[0]!==vo)||(JSON.stringify(cues).match(/[\^+]\w+/g)||[]).some(q=>foe(q.slice(1)));let bye=null;
  const m=document.createElement('div');m.className='modal vnv';
  m.innerHTML=`<div class="vnst"><canvas></canvas><b class="vnpg">${E(ch.t)}${opt.noPg?'':` · ${k+1}쪽`}</b>${seen?'<button class="vnskip" type="button">건너뛰기 ⏭</button>':''}<div class="vnface"><canvas></canvas></div></div>
   <div class="vnbox"><b class="vnnm"></b><p class="vntx"></p><div class="vnfoot"><span class="vnrew"></span><i class="vnarr">▼</i></div></div>`;
  a.phone.appendChild(m);const $=q=>m.querySelector(q),st=$('.vnst'),cv=$('.vnst>canvas'),g=cv.getContext('2d'),fw=$('.vnface'),fc=fw.querySelector('canvas'),fg=fc.getContext('2d'),bx=$('.vnbox'),nm=$('.vnnm'),tx=$('.vntx'),arr=$('.vnarr'),rew=$('.vnrew');
  try{V._tk&&V._tk.ensure(S)}catch(e){}
  const P=a.partner&&a.partner(),nameOf=w=>w==='me'?(S.char&&S.char.name)||'나':w==='pet'?V.chName():w==='m'?SK.MASTER.name:V.vnName(w);
  const act={},order=[],used={L:[],R:[]};let i=0,run=true,typing=null,ready=0,spk='',talk=false,time=0,last=performance.now(),shake=0,flash=0,dark=0,darkT=0,glow=0,gray=0,grayT=0,W=1,H=1,D=1,Z=2,cam=150,fx=[],wind=0,faceEm='',faceT=0,pose=[0,0];
  const snd=n=>V.snd(n),puff=(x,y,n,c)=>{for(let j=0;j<n;j++){const q=rnd(0,TAU),v=rnd(10,42);fx.push({x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v*.5-8,t:0,l:rnd(.35,.8),r:rnd(1.5,4),c:c||'#FFF6E4'})}};
  /* --- 인물 나오고 들어가기 --- */
  function sideOf(w){return w==='me'||w==='pet'?'L':w[0]==='@'?'P':foe(w)?'R':duel?'L':'R'}
  function add(w,how){let o=act[w];if(o&&!o.out)return o;const pr=PROP[w],sd=sideOf(w);let x,y;
    if(pr){x=pr.x;y=pr.y}else{const U=used[sd];let s=w==='me'?0:w==='pet'?1:sd==='L'?2:0;while(U[s])s++;U[s]=w;const q=SLOT[sd][Math.min(s,SLOT[sd].length-1)],big=(WHO[w]&&WHO[w].h>44)?7:0;x=q[0]+(sd==='R'?big:-big);y=q[1];o={slot:s}}
    o=act[w]=Object.assign({w,sd,x,y,tx:x,ty:y,face:sd==='L'?1:-1,z:0,vz:0,al:1,s:1,st:'',hop:0,em:'',emT:0,rot:0,mv:0,ph:rnd(0,6),prop:pr,in:how||''},o&&o.slot!=null?{slot:o.slot}:{});if(order.indexOf(w)<0)order.push(w);
    const off=cam/2+22;if(how==='walk')o.x=(sd==='L'?-1:1)*off;else if(how==='fall'){o.z=150;o.vz=-60;o.fall=1;snd('fall')}else if(how==='fly'){o.x=(sd==='L'?-1:1)*off;o.z=60;o.fl=1;snd('swing')}else if(how==='up'){o.rise=0;snd('roll');puff(x,y,14,'#D9CBB4')}else if(how==='pop'){puff(x,y-10,16);snd('pop')}
    return o}
  function leave(w,how){const o=act[w];if(!o||o.out)return;o.out=how||'walk';if(o.slot!=null)used[o.sd][o.slot]=null;o.em='';o.ot=0;if(how==='pop'){puff(o.x,o.y-10,16);snd('pop')}else if(how==='up')snd('swing');else if(how==='roll')snd('dash')}
  function emote(w,k2,q){const o=act[w];if(k2==='none')k2='';if(o){o.em=k2;o.emT=0}if(k2&&!q)snd({bang:'pop',anger:'warn',star:'item',idea:'item'}[k2]||'')}
  function cue(s,first){if(!s)return;s.split(' ').forEach(c=>{let q;if(!c)return;
    if(c[0]==='~')return;if(c[0]==='^'){add(c.slice(1),'')}
    else if(c[0]==='+'){q=c.slice(1).split(':');add(q[0],q[0][0]==='@'?'pop':q[1]||'walk')}
    else if(c[0]==='-'){q=c.slice(1).split(':');if(q[0]===L[i][0])bye=q;else leave(q[0],q[1])}/* 말하는 사람은 말을 마친 뒤에 나가요 */
    else if(c[0]==='#'){q=c.slice(1);if(q==='shake'){shake=1;if(!first)snd('thud')}else if(q==='flash'){flash=.8;snd('magic')}else if(q==='boom'){shake=1.3;flash=.45;snd('boom');puff(20,0,22,'#CDB9FF')}else if(q==='dark')darkT=.48;else if(q==='dim')darkT=.3;else if(q==='lit'){darkT=0;grayT=0}else if(q==='gray')grayT=.55;else if(q==='glow'){glow=1;snd('magic')}else if(q==='wind'){wind=2.6;snd('wind')}else if(q==='bloom'){for(let j=0;j<46;j++)fx.push({x:rnd(-80,80),y:rnd(-60,30),vx:rnd(-6,6),vy:rnd(6,18),t:-rnd(0,1),l:rnd(1.6,3),r:rnd(1.5,3),c:['#FFB3D1','#FFE27A','#FFFFFF','#FF8FB0'][j%4]})}if(first){dark=darkT;gray=grayT}}
    else if(/\*$/.test(c)){const o=act[c.slice(0,-1)];if(o)o.hop=1}
    else if(c.indexOf('=')>0){q=c.split('=');const o=act[q[0]];if(!o)return;o.st=q[1];if(q[1]==='on'){snd('item');puff(o.x,o.y-26,12,'#FFE27A')}}
    else if(c.indexOf(':')>0){q=c.split(':');emote(q[0],q[1],1);if(act[q[0]])act[q[0]].emC=1}})}
  /* --- 크기 --- */
  function measure(){/* 이 쪽에서 가장 긴 대사가 들어갈 만큼 대사 창을 미리 넓혀 둬요 (창이 들썩이지 않게) */tx.style.minHeight='';const t0=tx.innerHTML,c0=tx.className;let h=0;L.forEach(([w,t])=>{tx.className='vntx'+cls(w);tx.textContent=V.fill(t);h=Math.max(h,tx.offsetHeight)});tx.innerHTML=t0;tx.className=c0;tx.style.minHeight=h+'px'}
  const cls=w=>w==='n'?' nar':w==='note'?' note':'';
  function size(){m.classList.toggle('wide',m.clientWidth>=640);m.classList.toggle('low',m.clientHeight<480);measure();W=st.clientWidth;H=st.clientHeight;const zz=(st.getBoundingClientRect().width/W)||1;D=Math.min(3,(window.devicePixelRatio||1)*zz);cv.width=Math.max(1,Math.round(W*D));cv.height=Math.max(1,Math.round(H*D));face()}
  /* --- 말하는 사람 큰 얼굴 --- */
  function face(){const w=spk;fw.className='vnface'+(w?' on':'')+(w&&sideOf(w)==='R'?' r':'');if(!w){return}
    const h=fw.clientHeight,ww=fw.clientWidth,R=sideOf(w)==='R';fc.width=Math.round(ww*D);fc.height=Math.round(h*D);const cw=fc.width,chh=fc.height;fg.clearRect(0,0,cw,chh);
    let im=null,sx=0,sy=0,sw=0,sh=0,px=false;
    if(w==='me'){im=SK.heroFace(S.char);if(im){sw=im.width;sh=im.height}else{const h0=SK.heroArt(S.char);if(h0){im=h0.im;sw=h0.w;sh=h0.ft;px=true}}}
    else if(w==='pet'){let e=P&&P.stage;try{if(a.P2&&a.P2())e=a.p2Of(P).es||e}catch(x){}const f=P&&SK.petFrame(P.id,e,act.pet&&act.pet.st==='sleep'?'sleep':'idle',0);if(f){const b=box(f);im=f.im;sx=f.x+b[0];sy=f.y+b[1];sw=b[2];sh=b[3];px=true}}
    else{const Q=WHO[w];if(Q){const I=img(Q.im),n=Q.p4?4:1;if(I){sw=I.naturalWidth/n;sh=I.naturalHeight*(Q.bust||1);sx=(Q.p4?(talk?pose[0]:pose[1]):0)*sw;im=I}}}
    if(!im){clearTimeout(face.t);face.t=setTimeout(()=>run&&face(),150);return}
    const sc=Math.min(cw*.98/sw,chh*.98/sh)*(w==='pet'?.86:1),dw=sw*sc,dh=sh*sc;fg.save();fg.imageSmoothingEnabled=!px&&sc<1;fg.imageSmoothingQuality='high';if(R){fg.translate(cw,0);fg.scale(-1,1)}fg.drawImage(im,sx,sy,sw,sh,(cw-dw)*(w==='me'?0:.35),chh-dh,dw,dh);fg.restore()}
  const BX={};function box(f){const id2=f.im.src+f.x+'|'+f.y;if(BX[id2])return BX[id2];const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const q=c.getContext('2d');let r=[0,0,f.w,f.h];try{q.drawImage(f.im,f.x,f.y,f.w,f.h,0,0,f.w,f.h);const d=q.getImageData(0,0,f.w,f.h).data;let x0=99,y0=99,x1=0,y1=0;for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(d[(y*f.w+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1>x0)r=[x0,y0,x1-x0+1,y1-y0+1]}catch(e){}return BX[id2]=r}
  /* --- 무대 그리기 --- */
  let B=null;const pal=PAL[id]||PAL[ch.ch]||'sun';
  function step(dt){time+=dt;faceT+=dt;shake=Math.max(0,shake-dt*2.4);flash=Math.max(0,flash-dt*1.8);wind=Math.max(0,wind-dt);dark+=(darkT-dark)*Math.min(1,dt*3);gray+=(grayT-gray)*Math.min(1,dt*2);if(glow>0&&glow<4)glow+=dt;
    if(wind>0&&Math.random()<dt*40)fx.push({x:cam/2+10,y:rnd(-70,40),vx:-rnd(120,210),vy:rnd(-8,14),t:0,l:1.4,r:rnd(1,2.4),c:'#EAF6FF',ln:1});
    fx=fx.filter(f=>{f.t+=dt;if(f.t>0){f.x+=f.vx*dt;f.y+=f.vy*dt}return f.t<f.l});
    const n=order.filter(w=>act[w]&&!act[w].out&&w[0]!=='@').length,big=order.some(w=>act[w]&&!act[w].out&&WHO[w]&&WHO[w].h>55),want=n>6?212:n>4?182:n>3||big?168:146;cam+=(want-cam)*Math.min(1,dt*2.5);
    order.forEach(w=>{const o=act[w];if(!o)return;o.emT+=dt;o.ph+=dt;o.mv=0;const Q=WHO[w]||{};
      if(o.out){o.ot+=dt;const d=o.sd==='L'?-1:1;if(o.out==='pop')o.al=0;else if(o.out==='up'){o.z+=dt*150;o.x+=d*dt*46}else{o.x+=d*dt*(o.out==='roll'?120:86);o.mv=1;o.face=d;if(o.out==='roll')o.rot+=dt*13*d}if(o.ot>1.6||o.al<=0)delete act[w];return}
      const dx=o.tx-o.x,dy=o.ty-o.y,ds=Math.hypot(dx,dy);if(ds>1){const v=Math.min(ds,dt*(o.fl?130:82));o.x+=dx/ds*v;o.y+=dy/ds*v;o.mv=1;o.face=dx<0?-1:1}else if(!o.set){o.set=1;o.face=o.sd==='L'?1:-1}
      if(o.fall){o.vz-=dt*340;o.z+=o.vz*dt;if(o.z<=0){o.z=0;o.fall=0;shake=1;snd('thud');puff(o.x,o.y,18,'#EADBC0');o.sq=1}}else if(o.fl){o.z=Math.max(0,o.z-dt*52);if(o.z<=0&&!o.mv)o.fl=0}
      if(o.rise!=null&&o.rise<1){o.rise=Math.min(1,o.rise+dt*1.5)}
      o.sq=Math.max(0,(o.sq||0)-dt*3);if(o.hop>0)o.hop=Math.max(0,o.hop-dt*2.6);const ts=o.st==='big'?1.32:o.st==='small'?.72:1;o.s+=(ts-o.s)*Math.min(1,dt*6);
      if(Q.hop&&o.mv)o.hz=Math.abs(Math.sin(o.ph*9))*6;else o.hz=0})}
  function draw(){const s=Math.max(Math.min(W/cam,H/(cam>170?138:122)),H/210)*D,fh=H*D;Z=s;const j=RM?0:shake*shake*3.2*D,ox=cv.width/2+rnd(-j,j),oy=fh*(H<W*.75?.66:.5)+rnd(-j,j),X=x=>ox+x*s,Y=y=>oy+y*s;
    if(!B||!B.full)B=stage(pal)||B;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=B?B.col:'#5DA23D';g.fillRect(0,0,cv.width,cv.height);
    if(B){g.imageSmoothingEnabled=false;const bw=B.w*s,y0=Y(-B.cy);for(let q=-2;q<=2;q++){const x0=X(-B.w/2)+q*bw;if(x0>cv.width||x0+bw<0)continue;g.save();if(q%2){g.translate(Math.round(x0+bw),0);g.scale(-1,1)}else g.translate(Math.round(x0),0);g.drawImage(B.c,0,Math.round(y0),Math.ceil(bw)+1,Math.ceil(B.h*s));g.restore()}}
    if(gray>.02){g.fillStyle=`rgba(118,112,128,${gray})`;g.fillRect(0,0,cv.width,cv.height)}
    const Ls=order.filter(w=>act[w]).map(w=>act[w]).sort((p,q)=>p.y-q.y);
    Ls.forEach(o=>{if(o.al<=0)return;const hv=o.z/60;g.fillStyle=`rgba(20,10,30,${.26*clamp(1-hv,.2,1)})`;g.beginPath();g.ellipse(X(o.x),Y(o.y),(o.prop?5:(szOf(o)*.32))*s*clamp(1-hv*.5,.4,1),2.6*s,0,0,TAU);g.fill();
      if(o.w===spk&&!o.out){g.strokeStyle=`rgba(255,240,170,${.55+.3*Math.sin(time*5)})`;g.lineWidth=1.1*s;g.beginPath();g.ellipse(X(o.x),Y(o.y),(szOf(o)*.32+4)*s,4.4*s,0,0,TAU);g.stroke()}
      body(o,s,X,Y)});
    /* 어둠: 손끝 빛과 켜진 등불 둘레는 밝게 */
    if(dark>.02){const l=[];if(glow>0&&act.me)l.push([X(act.me.x+9),Y(act.me.y-14),46*s]);const lp=act['@lamp'];if(lp&&lp.st==='on')l.push([X(lp.x),Y(lp.y-24),82*s]);const q=dk(cv.width,cv.height),d=q.getContext('2d');d.globalCompositeOperation='source-over';d.clearRect(0,0,q.width,q.height);d.fillStyle=`rgba(18,12,48,${dark})`;d.fillRect(0,0,q.width,q.height);d.globalCompositeOperation='destination-out';l.forEach(([x,y,r])=>{x/=4;y/=4;r/=4;const G=d.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(0,0,0,.95)');G.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=G;d.fillRect(x-r,y-r,r*2,r*2)});g.imageSmoothingEnabled=true;g.drawImage(q,0,0,cv.width,cv.height)}
    const gl=(x,y,r,c,al)=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,`rgba(${c},${al})`);G.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)};
    if(glow>0&&act.me){gl(X(act.me.x+9),Y(act.me.y-12),(17+2*Math.sin(time*5))*s,'255,232,140',.85)}
    {const lp=act['@lamp'];if(lp&&lp.st==='on')gl(X(lp.x),Y(lp.y-25),(34+2*Math.sin(time*4))*s,'255,214,110',.6)}
    fx.forEach(f=>{if(f.t<0)return;g.globalAlpha=clamp(1-f.t/f.l,0,1)*.9;g.fillStyle=f.c;const r=f.r*s;if(f.ln)g.fillRect(X(f.x),Y(f.y),r*9,Math.max(1,r*.5));else g.fillRect(X(f.x)-r/2,Y(f.y)-r/2,r,r)});g.globalAlpha=1;
    Ls.forEach(o=>{if(!o.em||o.out)return;emDraw(g,o.em,X(o.x+(o.face>0?1:-1)*0),Y(o.y-o.z-(WHO[o.w]&&WHO[o.w].fly||0)-szOf(o)*o.s*(o.st==='down'?.7:1)-3),13*s,o.emT,o.face)});
    if(flash>0){g.fillStyle=`rgba(255,250,225,${RM?flash*.3:flash})`;g.fillRect(0,0,cv.width,cv.height)}}
  let DK=null;function dk(w,h){w=Math.ceil(w/4);h=Math.ceil(h/4);if(!DK)DK=document.createElement('canvas');if(DK.width!==w||DK.height!==h){DK.width=w;DK.height=h}return DK}
  const szOf=o=>o.prop?o.prop.h:o.w==='me'?27:o.w==='pet'?petH():WHO[o.w].h;let PH=0;function petH(){if(PH)return PH;if(!P)return 14;let e=P.stage;try{if(a.P2&&a.P2())e=a.p2Of(P).es||e}catch(x){}const f=SK.petFrame(P.id,e,'idle',0);if(!f)return 16;return PH=box(f)[3]*.5+1}
  /* 감정 표시: 종류마다 움직임이 조금씩 달라요. x,y = 표시 아래 가운데 */
  function emDraw(c,k2,x,y,sz,t,dir){const q=emo(k2);if(!q)return;let p=Math.min(1,t/.16),sc=p<1?p*1.25:1+Math.max(0,.25-(t-.16)*1.6),dx=0,dy=0,r=0;if(!RM){if(k2==='sweat'||k2==='tear')dy=(t*1.1%1)*sz*.28;else if(k2==='anger')sc*=1+.13*Math.abs(Math.sin(t*9));else if(k2==='bang')dy=-Math.abs(Math.sin(Math.min(t*7,Math.PI*2)))*sz*.25;else if(k2==='dizzy')r=t*3;else if(k2==='note'||k2==='zzz'){dy=-Math.sin(t*3)*sz*.12;dx=Math.sin(t*2)*sz*.12}else if(k2==='heart'||k2==='star'||k2==='idea')sc*=1+.08*Math.sin(t*6)}
    if(dir&&(k2==='sweat'||k2==='anger'))dx+=(dir>0?-1:1)*sz*.55;c.save();c.imageSmoothingEnabled=!!EMO_ART;c.translate(x+dx,y+dy-sz*.5);c.rotate(r);c.scale(sc,sc);const w=sz*q.w/12*(EMO_ART?12/q.w:1),h=sz*q.h/12*(EMO_ART?12/q.h:1);c.drawImage(q.im,q.x,q.y,q.w,q.h,-w/2,-h/2,w,h);c.restore()}
  function body(o,s,X,Y){const w=o.w,Q=WHO[w]||{},hop=Math.sin(o.hop*Math.PI)*9,talkB=w===spk&&talk&&!RM?Math.abs(Math.sin(time*9))*1.5:0,sh2=o.st==='shake'&&!RM?Math.sin(time*46)*1.1:0,sl=o.st==='sleep',dn=o.st==='down',rise=o.rise!=null?o.rise:1,fly=Q.fly?(dn?0:Q.fly+Math.sin(o.ph*3)*2.2):0,x=X(o.x+sh2),y=Y(o.y-o.z-hop-talkB-fly-(o.hz||0));
    const br=RM?0:Math.sin(o.ph*(sl?1.6:2.6))*(sl?.035:.018),sq=(o.sq||0)*.35;g.save();g.globalAlpha=o.al;
    if(rise<1){g.beginPath();g.rect(x-90*s,Y(o.y)-120*s,180*s,120*s+2*s);g.clip()}
    g.translate(Math.round(x),Math.round(y+(1-rise)*szOf(o)*s));if(o.rot){g.translate(0,-szOf(o)*.5*s);g.rotate(o.rot);g.translate(0,szOf(o)*.5*s)}g.scale(o.face*o.s*(1+sq),o.s*(1+br-sq));
    if(o.prop){let im=null;if(o.prop.sheet){const T=V._tk&&V._tk.sheet();im=T&&T[o.prop.sheet]}else if(o.prop.e){g.fillStyle='#000';g.font=`${o.prop.h*s}px sans-serif`;g.textAlign='center';g.fillText(o.prop.e,0,0)}else im=scaled(o.prop.im,0,1,Math.round(o.prop.h*s));
      if(im){const h=o.prop.h*s,ww=h*(im.ww||im.width)/(im.wh||im.height);g.imageSmoothingEnabled=!!im.hi;g.drawImage(im,-ww/2,-h,ww,h)}g.restore();return}
    if(w==='me'){const h0=SK.heroArt(S.char);if(h0){const R=SK.HERO_ROWS.indexOf(dn||sl?'down':o.mv?'walk':'idle'),f=dn||sl?2:Math.floor(time*(o.mv?9:3))%4,q=s*h0.sc;g.imageSmoothingEnabled=false;g.drawImage(h0.im,f*h0.w,R*h0.h,h0.w,h0.h,-h0.w*q/2,-h0.ft*q,h0.w*q,h0.h*q)}else if(V._tk){const C=V._tk.charSheet(S.char),q=s*1.7;g.imageSmoothingEnabled=false;g.drawImage(C.sh,0,0,C.w,C.h,-C.w*q/2,-C.h*q,C.w*q,C.h*q)}g.restore();return}
    if(w==='pet'){if(P){let e=P.stage;try{if(a.P2&&a.P2())e=a.p2Of(P).es||e}catch(z){}const f=SK.petFrame(P.id,e,sl||dn?'sleep':o.mv?'walk':'idle',time*1000);if(f){const q=s*.5;g.imageSmoothingEnabled=false;g.drawImage(f.im,f.x,f.y,f.w,f.h,-f.w*q/2,-f.ft*q,f.w*q,f.h*q)}}else{g.font=`${13*s}px sans-serif`;g.textAlign='center';g.fillText('🐾',0,0)}g.restore();return}
    const n=Q.p4?4:1,col=Q.p4?(w===spk?(talk?pose[0]===1&&Math.floor(time*7)%2?pose[1]:pose[0]:pose[1]):w==='tree'?(sl?0:1):0):0,im=scaled(Q.im,col,n,Math.round(Q.h*s));
    if(im){const h=Q.h*s,ww=h*im.width/im.height;if(sl&&!Q.p4||dn){g.translate(0,-h*.2);g.rotate(dn&&!Q.p4?-.5:.12);g.translate(0,h*.2);if(dn)g.scale(1.08,.8)}g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,-ww/2,-h,ww,h)}g.restore()}
  /* 얼굴 옆 큰 감정 표시 */
  const ec=document.createElement('canvas');ec.className='vnem';fw.appendChild(ec);function emFace(){const q=52;if(!faceEm||!spk){ec.hidden=true;return}ec.hidden=false;const p=Math.round(q*D);if(ec.width!==p){ec.width=p;ec.height=p}const c=ec.getContext('2d');c.clearRect(0,0,p,p);emDraw(c,faceEm,p/2,p*.82,p*.62,faceT,0)}
  function loop(t){if(!run)return;const dt=Math.min(.05,(t-last)/1000);last=t;try{step(dt);draw();emFace()}catch(e){if(!loop.e){loop.e=1;console.error(e)}}requestAnimationFrame(loop)}
  /* --- 대사 --- */
  function show(){const [w,t]=L[i],full=V.fill(t),who=w!=='n'&&w!=='note',off=w===vo;if(bye){leave(bye[0],bye[1]);bye=null}order.forEach(q=>{if(act[q]){act[q].em='';act[q].emC=0}});
    if(cues.length&&t.indexOf(cues[0][0])===0)cue(cues.shift()[1],i===0);
    if(who&&!off&&!act[w])add(w,i===0?'':'walk');if(who&&act[w]&&act[w].out){delete act[w];add(w,'walk')}
    if(who&&!off&&!act[w].emC)emote(w,autoEm(w,t));spk=who&&!off?w:'';faceEm=who&&act[w]?act[w].em:'';faceT=0;pose=V.vnPose(w,full);if(spk&&(act[w].st==='sleep')&&WHO[w].p4)pose=[0,0];
    nm.textContent=who?nameOf(w):w==='note'?'쪽지':'';nm.hidden=!nm.textContent;bx.classList.toggle('r',who&&sideOf(w)==='R');tx.className='vntx'+cls(w);bx.classList.toggle('has',who);
    const end=i===L.length-1;rew.textContent=end&&opt.rew?opt.rew:'';arr.textContent=end?(opt.btn||'닫기 ▶'):'▼';arr.classList.toggle('lastb',end);arr.style.visibility='hidden';talk=who;face();
    clearInterval(typing);let n=0;tx.textContent='';typing=setInterval(()=>{n++;tx.textContent=full.slice(0,n);if(n>=full.length){clearInterval(typing);typing=null;talk=false;if(spk&&WHO[w].p4&&pose[0]!==pose[1])face();ready=Date.now()+350;arr.style.visibility=''}},45)}
  const done=()=>{if(!run)return;run=false;clearInterval(typing);if(ro)ro.disconnect();m.remove();if(ad&&!seen){const r=ad.rd=ad.rd||{};(r[ch.ch]=r[ch.ch]||[]).push(k);a.save()}res()};
  const next=()=>{if(typing||Date.now()<ready)return;snd('click');if(i<L.length-1){i++;show()}else done()};
  {const sk=$('.vnskip');if(sk)sk.onclick=e=>{e.stopPropagation();snd('click');done()}}
  m.addEventListener('click',next);
  Object.keys(WHO).forEach(w=>{if(WHO[w].im&&(L.some(l=>l[0]===w)||JSON.stringify(cues).indexOf(w)>0))img(WHO[w].im)});SK.heroFace(S.char);if(SK.heroArt)SK.heroArt(S.char);
  let ro=null;size();if(window.ResizeObserver){let b0='';ro=new ResizeObserver(()=>{const q=m.clientWidth+'x'+m.clientHeight;if(q!==b0){b0=q;size()}});ro.observe(m)}
  if(document.fonts&&document.fonts.load)document.fonts.load("20px 'Paperlogy'").then(()=>{if(run)size()}).catch(()=>{});
  if(!/(^| )-me( |$)/.test((cues[0]||[])[1]||''))add('me','');add('pet','');show();requestAnimationFrame(t=>{last=t;loop(t)});
  V._scene={act,get i(){return i},get L(){return L},get typing(){return !!typing},left:()=>cues.length,fast(){ready=0},next}})};

/* ---------- 모양 ---------- */
const css=document.createElement('style');css.textContent=`
.modal.vnv{padding:0;flex-direction:column;align-items:stretch;justify-content:flex-end;background:#1E1636;cursor:pointer;user-select:none;-webkit-user-select:none}
.vnst{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;background:#3B4A36}
.vnst>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.vnpg{position:absolute;left:10px;top:10px;z-index:2;background:rgba(34,24,58,.85);color:#FFE49A;font-family:var(--f-title);font-weight:400;font-size:14px;padding:5px 12px;border-radius:10px}
.vnskip{position:absolute;right:10px;top:10px;z-index:4;border:0;background:rgba(34,24,58,.85);color:#fff;font-family:var(--f-title);font-size:14px;padding:7px 12px;border-radius:10px;cursor:pointer}
.vnface{position:absolute;left:6px;bottom:0;z-index:3;width:min(46%,200px);height:min(40%,190px);opacity:0;pointer-events:none}
.vnface>canvas:first-child{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 0 #fff) drop-shadow(0 3px 0 rgba(20,10,40,.35))}
.vnface.r{left:auto;right:6px}.vnface.on{opacity:1;animation:vnfc .2s ease-out}
.vnem{position:absolute;right:-26px;top:-14px;width:52px;height:52px}.vnface.r .vnem{right:auto;left:-26px}.vnem[hidden]{display:none}
@keyframes vnfc{from{transform:translateY(12px)}to{transform:none}}
.vnbox{position:relative;z-index:5;flex:none;background:linear-gradient(#33276A,#1E1636);color:#FFF9EA;padding:53px 18px calc(12px + env(safe-area-inset-bottom));border-top:4px solid #22183A;box-shadow:inset 0 3px 0 #8C7BD6}
.vnnm{position:absolute;left:14px;top:8px;background:#6B4FD0;color:#fff;border:3px solid #22183A;border-radius:12px;padding:4px 16px;font-family:var(--f-title);font-weight:400;font-size:19px;line-height:1.35;box-shadow:0 3px 0 #22183A}
.vnbox.r .vnnm{left:auto;right:14px;background:#C24E74}.vnnm[hidden]{display:none}
.vntx{margin:0;font-family:var(--f-title);font-weight:400;font-size:22px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:.1px}
.vntx.nar{color:#EADFC8;position:relative;top:-18px}.vntx.note{color:#FFE49A}
.vnfoot{display:flex;justify-content:space-between;align-items:center;min-height:36px;margin-top:4px;font-family:var(--f-title);font-size:15px;color:#FFE49A}
.vnarr{font-style:normal;font-size:18px;animation:vnb 1s infinite;margin-left:auto}.vnarr.lastb{animation:none;background:#FF7A2F;color:#fff;border:2px solid #22183A;border-radius:12px;padding:6px 16px;font-size:17px;box-shadow:0 3px 0 #22183A}
@keyframes vnb{50%{transform:translateY(3px)}}
.vnv.wide .vntx{font-size:27px}.vnv.wide .vnnm{font-size:22px;top:10px}.vnv.wide .vnbox{padding:60px 34px 14px}.vnv.wide .vnface{width:300px;height:min(56%,250px);left:20px}.vnv.wide .vnface.r{left:auto;right:20px}.vnv.wide .vnnm{left:30px}.vnv.wide .vnbox.r .vnnm{left:auto;right:30px}
.vnv.low .vntx{font-size:20px;line-height:1.4}.vnv.low .vnbox{padding:40px 24px 6px}.vnv.low .vnfoot{min-height:26px;margin-top:0}.vnv.low .vnnm{font-size:17px;top:5px;padding:1px 14px}.vnv.low .vnface{height:62%;width:190px}
@media (prefers-reduced-motion: reduce){.vnface.on,.vnarr{animation:none}}`;
document.head.appendChild(css);
})();
