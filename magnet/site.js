/* 자석 실험실, 과학자료실, 관리자 화면이 함께 쓰는 설정 */
window.MAG={
  /* 기록 시트에 붙은 앱스크립트의 웹 앱 주소 */
  API:'https://script.google.com/macros/s/AKfycbxGEecMSqBI449i1ZI37ncNHxPJBdlvsr9lVnYdD_5xx_aMcK_1WGk3IssvuBXKFxS43g/exec',
  /* 과학자료실을 여는 마지막 날 (이날 밤 12시까지, 한국 시각) */
  ROOM_UNTIL:'2027-03-31',
  roomOpen(now){ return (now||Date.now())<=Date.parse(this.ROOM_UNTIL+'T23:59:59+09:00'); },
  roomDay(){ const[y,m,d]=this.ROOM_UNTIL.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; },
  /* 어휘 단원평가가 열리는 때: 단원마다 문제풀이 수업이 끝나는 시각(1단원은 선생님이 개념 수업 날 바로 열었어요). 진짜 잠금은 서버(Code.gs의 TESTS)가 하니 둘을 같게 둬요 */
  TESTS:['2027-01-02T16:00:00+09:00','2027-01-23T16:00:00+09:00','2027-02-13T16:00:00+09:00','2027-02-27T16:00:00+09:00'],
  testOpen(i){ return Date.now()>=Date.parse(this.TESTS[i]); },
  testDay(i){ const[,m,d]=this.TESTS[i].slice(0,10).split('-').map(Number); return `${m}월 ${d}일`; },
  /* 잠근 파일(앞 12바이트 iv + AES-GCM 암호문)을 풀어요. key는 64자리 16진수 */
  async unlock(buf,key){ const k=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),h=>parseInt(h,16)),'AES-GCM',false,['decrypt']); return crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},k,buf.slice(12)); },
  /* 학생용 시험지: 앞 4바이트 그림 길이 + 첫 장 그림 + PDF */
  splitTest(buf){ const n=new DataView(buf).getUint32(0); return {jpg:new Blob([buf.slice(4,4+n)],{type:'image/jpeg'}),pdf:new Blob([buf.slice(4+n)],{type:'application/pdf'})}; },
  async call(o){ const r=await fetch(this.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}); return r.json(); }
};
