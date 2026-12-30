/* 지원센터 안내 페이지(학생·보호자·규칙 도감)를 한눈에 보이게:
   섹션 아이콘 배지 + 아이콘 목차, 2칸 표 → 아이콘 카드, 큰 표 → 휴대폰에서 카드로 쌓기,
   굵은 제목으로 시작하는 문단·목록 → 아이콘 카드. 글 내용은 그대로 두고 모양만 바꿔요.
   새 섹션은 SI에 아이콘을, 새 표 칸 이름은 KI에 아이콘을 넣으면 돼요(없으면 섹션 아이콘). */
(function(){
const e=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 섹션 id → 아이콘 */
const SI={new:'✨',field:'⚔️',prep:'🎒',hero:'🧝',gift:'🎁',book:'📖',ng:'✨',story:'📖',pet2:'🐾',pet2r:'🐾',weeklyvid:'🏆',wrank:'🏅',meweek:'🎬',homeicon:'📲',login:'🔑',make:'🎨',tabs:'📱',day:'☀️',score:'💯',boss:'⚔️',partner:'🥚',zone:'🗺️',rank2:'🏁',cheer:'💬',master:'🧙',letter:'📮',petcare:'🏠',coop:'🤝',mraid:'🌑',sboss:'🗡️',dungeon:'🏰',lobby:'🌙',mood:'🎁',petprev:'👀',hof:'🏛️',weekly:'📋',att:'🗓️',shield:'🛡️',rank:'🏆',help:'🆘',
  kingdoms:'👑',flow:'🎯',emobox:'🎁',preport:'📈',winter:'❄️',bosses:'👾',raids:'🐉',checks:'✅',grow:'🌱',
  daily:'☀️',accounts:'👤',adjust:'🎚️',signals:'💗',settings:'⚙️',patrol:'🔦',parents:'👪',events:'🎉',update:'🛠️',
  video:'🎬',what:'🏰',consent:'✍️',report:'📊',home:'🏡',ana:'📈',safe:'🔒',
  lwhat:'🌙',lmap:'🗺️',llearn:'📖',lgrow:'🌱',lcollect:'🎒',lquest:'📜',lheart:'💌',lkingdom:'🏰',lrules:'🤝',lenter:'🚪',lmove:'🧭',lplaces:'📚',lfocus:'⏱️',lreward:'🌸',lfriends:'👥',lsafe:'🔒',lparent:'👪',lhelp:'🛠️',
  kwhat:'⚖️',kwithlib:'🌙',kstart:'🔑',kvillage:'🏘️',kday:'☀️',kquest:'🌙',klink:'🔗',kscore:'🏆',kparent:'📊',ksafe:'🔒',khelp:'🆘',msgs:'📋'};
/* 칸·문단 제목 → 아이콘 ('spr:키'는 게임 그림) */
const KI={'2구역 속삭이는 숲':'🌲','3구역 천둥 봉우리':'⛰️','4구역 별빛 성채':'🏯','지도 별':'⭐','해금 보상':'🏅','규칙':'📏','기간':'📅','과목':'📚','구역':'🗺️','지난주 시상대':'🏅','지난달 시상대':'🏆','펫 랭킹':'🐾','마무리 상자':'🎁','주간 선물':'🗓️','마무리 카드':'🌙','그대로인 것':'📌','이번 주 배지':'🏅','늦은 밤 체크':'🌙','의뢰서':'📜','칸 채우기':'✅','선물상자':'🎁','칭호':'🎖️','착용 장식':'👑','마스터 말풍선':'💬','중간 점검 쪽지':'📝','도장':'💮','붙는 날':'📅','도착':'📬','순찰 순서':'🔦','카톡 문구':'💌','성장 단계':'🌱','펫 레벨':'⬆️','잠':'😴','열쇠':'🗝️','[입장하기] (정식)':'🚪','[연습하기]':'🎯','회색 버튼':'🔒','반 랭킹':'🏆','층':'🏢','공격력':'💪','대표 기술':'💥','보스 체력에 반영':'❤️','3층 클리어':'🧩','시간·체력':'⏱️','공격력 = 공부 달성률':'💪','도전 조건':'🎯','달성률 범위':'📊','슬라임 1번 누르기':'🟢','불뿜기 (1~4단계)':'🔥','슬라임 · 보스 반격':'⚡','분노(4단계)':'😡','CRITICAL!':'💥','MEGA HIT!':'💣','데일리 콤보':'🔗','골든타임':'🌇','궁극기':'⚡','그달 과목 보스':'👾','계절 레이드':'spr:winter','히든보스':'spr:hidden','월간 성장 단계':'🌱','누적 레벨':'⬆️','장비 카드':'🃏','시즌 보물상자':'spr:chest','출석 펫':'spr:owl',
  '일정':'📅','에너지':'⚡','보스 체력':'❤️','[입장하기] 버튼 (11/30~)':'🚪','이동 (11/29~ 모든 보스)':'🕹️','반격':'💥','보상':'🎁','점수':'🔢','뱃지':'🏅','알 부화 · 파트너':'🐣','선생님 🥚 알 부화 선물':'🎁','마음 체크 알 부화':'💗','마음 체크 = 그날 마감':'🔒','출석 도장':'🗓️','스트릭 방패':'🛡️','최소 시동 퀘스트':'🚀','올클리어 +2점':'✨','예전 규칙':'📜','EBS':'📺',
  '오늘':'☀️','보스전':'⚔️','레이드':'🐉','랭킹':'🏆','나':'🙂','펫':'🐾','수학 · 영어':'➗','국어 · EBS':'✏️','히든미션: 마스터의 가호 (숙제검사)':'🧙','미션2 채점하고 고치기':'🔁','학교숙제':'📝','책읽기 · 청소 · 가방 정리':'📚','올클리어 · 3일 연속 · 7일 연속':'✨',
  '신규 용사 선물':'🎁','보스 반격':'💢','보스 표정':'😤','소리':'🔊','손맛 보너스':'💥','힘내기 물약':'🧪','15분 집중 타이머':'⏱️','히든미션 숙제검사':'🧙','돌아오면 환영!':'🤗','소식창':'📰','이동은 ▲ ▼ ◀ ▶ 네 방향':'🕹️','점수':'🔢',
  '그날 첫 마음 체크':'🎁','한 주(월~일)에 5번':'🗓️','모으는 정보':'📥','모으지 않는 정보':'🚫','쓰는 곳':'🎯','보관 기간':'🗄️','마음 체크 공개 범위':'👀','동의 철회':'↩️','리포트 (첫 화면)':'📊','하루':'☀️','과목별':'📚','마음 신호':'💗',
  '히든미션 횟수·점수':'🧙','오늘 탭 칸 나누기':'☀️','히든미션 가호':'🛡️','조정 내역 (최신순)':'📜','마음 체크 = 오늘 끝':'💗','늦게 알린 체크':'⏰','사이트·새 기능 탭':'⚙️','왕국 구역 (서버 k11)':'🗺️','EBS 열고 닫기':'📺','선생님 추가 포인트':'➕','거짓 체크 감점':'⚠️',
  '[입장하기] 버튼':'🚪','혼자 하는 주간·월간 보스':'🗡️','월말 보스 레이드':'🌑','어디서':'📍','[⚔️ 입장하기]':'🚪','보스마다 기술':'💥'};
const KP=[['분수 골렘','spr:m'],['단어 먹보','spr:e'],['미루기 대마왕','spr:w'],['맞춤법 안개요정','spr:k'],['궁금증 슬라임','spr:b'],['책장 잠금','spr:r'],['11월 과목 보스','👾'],['12월 과목 보스','👾'],['눈사람 왕','spr:winter'],['꿈의 문','spr:hidden'],['꽃샘 마녀','spr:spring'],['아이스크림 거인','spr:summer'],['잠보','spr:sleepy'],['낙엽 마왕','spr:autumn'],['얼음 용','spr:icedragon'],['⚔️ 주간 보스','⚔️'],['👑 월간 보스','👑'],['🏡','🏡']];
/* 제목 없는 목록 줄: 글 속 낱말로 아이콘 고르기 */
const KW=[['재밌었어','💬'],['히든미션','🧙'],['문제 1개만','🚀'],['출석 도장','🗓️'],['마음 체크','💗'],['가방 정리','🎒'],['밤 12시','🌙'],['영상·게임','🎮'],['1점 = 10 데미지','⚔️'],['매달 1일','📅'],['장식은','👕'],['봉투','💌'],['편지함','📂'],['중간 점검','📝'],['데미지 1등','🏆'],['하루도 안 빠지고','📅'],['가장 많이 때린','⚔️']];
const EM=/^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍\p{Extended_Pictographic})*️?)\s*/u;
const ic=v=>v&&v.indexOf('spr:')===0?'<span class="ics" data-spr="'+v.slice(4)+'" data-sc="2"></span>':'<span class="ice">'+(v||'')+'</span>';
const look=t=>{t=t.trim().replace(/:$/,'');if(KI[t])return KI[t];const p=KP.find(x=>t.indexOf(x[0])===0);return p?p[1]:null};
function pullEmoji(el){const n=el.firstChild;if(n&&n.nodeType===3){const m=n.data.match(EM);if(m&&n.data.trim().length>m[1].length){n.data=n.data.slice(m[0].length);return m[1]}}return null}
function firstReal(el){let n=el.firstChild;while(n&&n.nodeType===3&&!n.data.trim())n=n.nextSibling;return n}
/* <b>제목</b> 바로 뒤가 띄어쓰기나 ':'일 때만 제목으로 봐요 (문장 속 굵은 글씨는 그대로) */
function takeLabel(el){const n=firstReal(el);if(!n||n.nodeName!=='B')return null;const nx=n.nextSibling;
  if(nx&&nx.nodeType===3&&!/^[\s:：]/.test(nx.data))return null;const lab=n.innerHTML.trim();if(n.textContent.trim().length>60)return null;
  n.remove();const t=firstReal(el);if(t&&t.nodeType===3)t.data=t.data.replace(/^\s*[:：]?\s*/,'');return lab}

const CAT={'로그인 · 계정':'🔑','체크 · 점수':'✅','게임':'🎮','보호자':'👪','선생님':'🧑‍🏫'};
function run(){
  /* 자주 묻는 질문: 분류 제목에 아이콘 */
  document.querySelectorAll('.cat').forEach(c=>{if(c.querySelector('.hic'))return;const k=c.textContent.trim();c.innerHTML='<span class="hic">'+(CAT[k]||'❓')+'</span><span>'+c.innerHTML+'</span>';c.classList.add('icat')});
  const doc=document.querySelector('.doc');if(!doc){if(window.SK&&SK.hydrate)SK.hydrate(document);return}doc.classList.add('rdoc');
  const toc=document.querySelector('.toc');let tocH='<b>목차</b>';
  doc.querySelectorAll(':scope > section, :scope > .part').forEach(sec=>{
    if(sec.classList.contains('part')){const pb=sec.querySelector('b');if(pb)tocH+='<div class="tpart">'+e(pb.textContent)+'</div>';return}
    const h=sec.querySelector('h2');if(!h)return;
    const em=pullEmoji(h);const sIc=SI[sec.id]||em||'📘';
    let t=h.innerHTML.trim(),tag='';const m=t.match(/^(.*?)\s*\(([^()]*)\)\s*$/);if(m){t=m[1];tag=m[2]}
    h.innerHTML='<span class="hic">'+sIc+'</span><span class="ht">'+t+(tag?' <span class="htag">'+tag+'</span>':'')+'</span>';
    const short=t.replace(/<[^>]+>/g,'').replace('점수는 어떻게 보스에게 들어가나요','점수가 보스에게 가는 길').replace('혼자 하는 ','').replace('새로 준비 중: ','');
    tocH+='<a href="#'+sec.id+'"><span>'+sIc+'</span>'+e(short)+'</a>';
    /* 표 */
    sec.querySelectorAll('table').forEach(tb=>{
      if(tb.closest('.cgrid,.keep'))return;
      const host=tb.parentElement.classList.contains('tbl')?tb.parentElement:tb;
      const heads=tb.tHead?[...tb.tHead.rows[0].cells].map(c=>c.textContent.trim()):null;
      const rows=[...tb.tBodies[0].rows];
      if((!heads||heads.length===2)&&rows.every(r=>r.cells.length===2)){
        const d=document.createElement('div');d.className='kv';
        d.innerHTML=rows.map(r=>{const k=r.cells[0],v=r.cells[1];const kt=k.textContent.trim();const sm=kt.match(EM);
          if(sm&&sm[0].trim()===kt)/* 칸에 이모지만 있으면(도장 표) 이모지를 아이콘으로 */
            return '<div class="kvi solo"><div class="kvk">'+ic(kt)+'<span>'+v.innerHTML+'</span></div></div>';
          const em=pullEmoji(k);const key=k.innerHTML.trim();
          return '<div class="kvi"><div class="kvk">'+ic(em||look(k.textContent)||sIc)+'<span>'+key+'</span></div><div class="kvv">'+v.innerHTML+'</div></div>'}).join('');
        host.replaceWith(d);return}
      if(!heads)return;
      tb.classList.add('stack');
      rows.forEach(r=>{let col=0;[...r.cells].forEach((c,i)=>{const span=c.colSpan||1;c.setAttribute('data-label',heads.slice(col,col+span).filter(Boolean).join(' · '));col+=span;
        if(i===0){const em=pullEmoji(c);const v=em||look(c.textContent);if(v)c.insertAdjacentHTML('afterbegin',ic(v))}})});
      if(host===tb){const w=document.createElement('div');w.className='tbl';tb.replaceWith(w);w.appendChild(tb)}
    });
    /* 굵은 제목으로 시작하는 문단 → 규칙 카드 */
    sec.querySelectorAll(':scope > p').forEach(p=>{if(p.classList.contains('note')||p.classList.contains('tip')||p.classList.contains('warn'))return;
      const em=(()=>{const n=firstReal(p);return n&&n.nodeName==='B'?pullEmoji(n):null})();const lab=takeLabel(p);
      if(!lab){return}
      const v=em||look(lab.replace(/<[^>]+>/g,''))||sIc;
      p.classList.add('rp');p.innerHTML='<span class="rph">'+ic(v)+'<span>'+lab+'</span></span><span class="rpb">'+p.innerHTML.replace(/^\s+/,'')+'</span>'});
    /* 목록 → 아이콘 카드 */
    sec.querySelectorAll(':scope > ul').forEach(ul=>{ul.classList.add('cards');
      [...ul.children].forEach(li=>{const em=pullEmoji(li);const n=firstReal(li);const em2=!em&&n&&n.nodeName==='B'?pullEmoji(n):null;const lab=takeLabel(li);
        const tx=li.textContent;const kw=KW.find(x=>tx.indexOf(x[0])>=0);const v=em||em2||(lab&&look(lab.replace(/<[^>]+>/g,'')))||(kw&&kw[1])||'💡';
        li.innerHTML=lab?'<span class="rph">'+ic(v)+'<span>'+lab+'</span></span><span class="rpb">'+li.innerHTML.replace(/^\s+/,'')+'</span>':'<span class="rpl">'+ic(v)+'<span>'+li.innerHTML+'</span></span>'})});
    /* 번호 목록 → 단계 카드 */
    sec.querySelectorAll(':scope > ol:not(.steps)').forEach(ol=>{ol.classList.add('steps');
      [...ol.children].forEach(li=>{const n=firstReal(li);if(n&&n.nodeName==='B'){const nx=n.nextSibling;if(nx&&nx.nodeType===3)nx.data=nx.data.replace(/^\s*[:：]\s*/,'')}})});
  });
  if(toc){toc.innerHTML=tocH;toc.classList.add('itoc')}
  if(window.SK&&SK.hydrate)SK.hydrate(document);
}
window.SKDoc={run};run();
})();
