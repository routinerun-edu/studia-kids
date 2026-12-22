/* 자석 실험실, 과학자료실, 관리자 화면이 함께 쓰는 설정 */
window.MAG={
  /* 기록 시트에 붙은 앱스크립트의 웹 앱 주소 */
  API:'https://script.google.com/macros/s/AKfycbxGEecMSqBI449i1ZI37ncNHxPJBdlvsr9lVnYdD_5xx_aMcK_1WGk3IssvuBXKFxS43g/exec',
  /* 과학자료실을 여는 마지막 날 (이날 밤 12시까지, 한국 시각) */
  ROOM_UNTIL:'2027-03-31',
  roomOpen(now){ return (now||Date.now())<=Date.parse(this.ROOM_UNTIL+'T23:59:59+09:00'); },
  roomDay(){ const[y,m,d]=this.ROOM_UNTIL.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; },
  async call(o){ const r=await fetch(this.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}); return r.json(); }
};
