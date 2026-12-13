/* 달빛 숲속 도서관 4.0 · 공식 색 팔레트 (사용자 아트 디렉션, 2026-12-13)
   DAY  — 햇살 가득한 동화 마을 / NIGHT — 달빛 숲속 도서관
   다음 단계(건축물·자연 에셋)도 이 파일의 색을 씁니다. */
const W4PAL={
  day:{ grass:'#73966B', forest:'#456C53', path:'#D8C5A1', river:'#73B7BF', build:'#F0D9B5',
        grass2:'#7FA274', grass3:'#8BAE7C', bed:'#9C9A80', rock:'#8E918B', rock2:'#7D817C', sky:'#A8D4E6', fog:'#CBE3E2' },
  night:{ sky:'#18283F', forest:'#294D46', river:'#436C8C', lamp:'#FFD28A', magic:'#B5A5D9',
        grass:'#2F5448', grass2:'#35594C', grass3:'#3B6152', path:'#8F8770', bed:'#33464E', rock:'#4F5866', rock2:'#454D5A', build:'#B9A88C' },
  /* 시간대별 밤 섞는 정도 (0 = 낮 색, 1 = 밤 색) */
  mix:{ morning:.08, day:0, sunset:.35, night:1 }
};
function w4Mix(a,b,t){ const A=new THREE.Color(a), B=new THREE.Color(b); return A.lerp(B,t); }
