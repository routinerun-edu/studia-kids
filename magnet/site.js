/* 자석 실험실, 과학자료실, 관리자 화면이 함께 쓰는 설정 */
window.MAG={
  /* 기록 시트에 붙은 앱스크립트의 웹 앱 주소 */
  API:'https://script.google.com/macros/s/AKfycbxGEecMSqBI449i1ZI37ncNHxPJBdlvsr9lVnYdD_5xx_aMcK_1WGk3IssvuBXKFxS43g/exec',
  /* 과학자료실을 여는 마지막 날 (이날 밤 12시까지, 한국 시각) */
  ROOM_UNTIL:'2027-03-31',
  roomOpen(now){ return (now||Date.now())<=Date.parse(this.ROOM_UNTIL+'T23:59:59+09:00'); },
  roomDay(){ const[y,m,d]=this.ROOM_UNTIL.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; },
  /* 선생님이 점검할 때 쓰는 아이디: 실험을 끝내지 않아도 미니게임과 특별 실험이 모두 열려요 */
  allGames(id){ return id==='테스트01'; },
  /* 어휘 단원평가가 열리는 때: 단원마다 문제풀이 수업이 끝나는 시각(1단원은 선생님이 개념 수업 날 바로 열었어요). 진짜 잠금은 서버(Code.gs의 TESTS)가 하니 둘을 같게 둬요 */
  TESTS:['2027-01-02T16:00:00+09:00','2027-01-23T16:00:00+09:00','2027-02-13T16:00:00+09:00','2027-02-27T16:00:00+09:00'],
  testOpen(i){ return Date.now()>=Date.parse(this.TESTS[i]); },
  testDay(i){ const[,m,d]=this.TESTS[i].slice(0,10).split('-').map(Number); return `${m}월 ${d}일`; },
  /* 잠근 파일(앞 12바이트 iv + AES-GCM 암호문)을 풀어요. key는 64자리 16진수 */
  async unlock(buf,key){ const k=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),h=>parseInt(h,16)),'AES-GCM',false,['decrypt']); return crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},k,buf.slice(12)); },
  /* 학생용 시험지: 앞 4바이트 그림 길이 + 첫 장 그림 + PDF */
  splitTest(buf){ const n=new DataView(buf).getUint32(0); return {jpg:new Blob([buf.slice(4,4+n)],{type:'image/jpeg'}),pdf:new Blob([buf.slice(4+n)],{type:'application/pdf'})}; },
  /* 미니게임의 '우리 반 순위': 화면에 떠 있는 동안 5초마다 다시 물어 친구들 점수가 저절로 바뀌어요.
     10분 넘게 켜 두거나 인터넷이 끊기면 30초까지 천천히 묻고, 다른 창을 보는 동안이나 게임 중에는 묻지 않아요. first: 내 점수를 다 보낼 때까지 기다리는 일 */
  async board(el,game,who,first){ const id=who(), on=()=>el.getClientRects().length>0&&who()===id, nap=t=>new Promise(r=>setTimeout(r,t)), t0=Date.now(); let old=null, seen='', bad=0;
    el.innerHTML='<p>순위를 불러오고 있어요</p>'; await first();
    while(on()){ if(document.hidden){ await nap(1000); continue; }
      let j=null; try{ j=await Promise.race([this.call({action:'rank',id,game}),nap(15000)]); }catch(e){}
      if(!on()) return;
      if(j&&j.ok){ bad=0; const all=j.me&&!j.top.some(x=>x.id===id)?[...j.top,j.me]:j.top, key=JSON.stringify(all);
        if(key!==seen){ seen=key; const up=x=>old&&(!old[x.id]||x.score>old[x.id].score), li=x=>`<li class="${x.id===id?'me':''}${up(x)?' up':''}"><span>${x.at}등</span><span>${x.id}${x.id===id?' (나)':''}</span><span>${x.score}점</span></li>`, n=all.find(x=>x.id!==id&&up(x));
          el.innerHTML=(all.length?`<ol class="rk">${j.top.map(li).join('')}${all.length>j.top.length?'<li class="gap">⋮</li>'+li(j.me):''}</ol>`:'<p>아직 점수가 없어요. 첫 번째로 도전해 봐요!</p>')+`<p class="rknew" aria-live="polite"></p><p class="rklive"></p>`;
          if(n) el.querySelector('.rknew').textContent=`방금 ${n.id} 친구가 ${n.score}점으로 ${n.at}등이 됐어요!`;
          old={}; all.forEach(x=>old[x.id]=x); }
      }else{ bad++; if(!seen) el.innerHTML='<p>인터넷이 연결되면 순위가 보여요.</p>'; }
      const l=el.querySelector('.rklive'); if(l){ l.classList.toggle('off',!!bad); l.textContent=bad?'연결을 다시 찾고 있어요. 조금 전 순위예요.':'실시간 순위예요. 저마다 가장 높은 점수가 남아요.'; }
      await nap(bad?Math.min(30000,5000*2**bad):Date.now()-t0<6e5?5000:30000); } },
  async call(o){ const r=await fetch(this.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}); return r.json(); }
};
