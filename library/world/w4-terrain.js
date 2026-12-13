/* 달빛 숲속 도서관 4.0 · 3단계 지형 (높이 함수만, 그리기는 w4-build.js)
   LV.1 힐링 정원(0) → 굽이치는 강 → 바위 절벽 → LV.2 학습 마을(L2) → 바위 절벽 → LV.3 지혜의 언덕(L3)
   절벽을 오르는 길: 나무다리(강), 돌계단(언덕 정면), 경사로(언덕 동쪽) */
const W4T={ L2:2.6, L3:6.2,
  ST:{x:1.9,z0:-24.7,z1:-28.7},                 // 돌계단 (x 폭 절반, 아래 z, 위 z)
  RAMP:[[8.6,-24.6],[10,-28.2],[8.4,-31.2],[4.6,-32.6],[2.2,-31.4]], // 경사로 (LV.2 → LV.3)
  HILL:{x:0,z:-36,rx:13,rz:9.5},
  WF:{x:-15.4,z:-36.2,rot:-Math.PI/2,sy:.62},     // 달빛 폭포: 언덕 서쪽 절벽에서 LV.2로
  FLAT:[[0,-10,8.5]] };                           // 흔들림 없이 평평하게 둘 곳 (광장)
const RIVZ=x=>-.4+Math.sin(x*.085)*1.8+Math.sin(x*.19+1.3)*.7;   // 굽이치는 강 가운데 줄
const BRX=0, BRS=()=>RIVZ(BRX)+2.4, BRN=()=>RIVZ(BRX)-4.6;      // 다리 (남쪽 끝, 북쪽 끝)
function sstep(a,b,v){ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); }
function w4Hill(x,z){ const H=W4T.HILL, dx=(x-H.x)/H.rx, dz=(z-H.z)/H.rz, a=Math.atan2(dz,dx); return Math.hypot(dx,dz)*(1+.05*Math.sin(5*a+.7)+.035*Math.sin(9*a+2.1)); }
function w4Noise(x,z){ let n=Math.sin(x*.19+z*.11)*.5+Math.sin(x*.07-z*.16+2)*.5; for(const [a,b,r] of W4T.FLAT){ const d=Math.hypot(x-a,z-b); if(d<r+3) n*=sstep(r,r+3,d); } return n; }
const W4RS=(()=>{ const cv=new THREE.CatmullRomCurve3(W4T.RAMP.map(([x,z])=>new THREE.Vector3(x,0,z))), out=[]; for(let i=0;i<=80;i++){ const p=cv.getPointAt(i/80); out.push([p.x,p.z,i/80]); } return out; })();
function w4Ramp(x,z){ if(x<-1||x>13||z>-21.5||z<-35) return null; let bd=1e9, bt=0; for(const [a,b,t] of W4RS){ const d=(x-a)*(x-a)+(z-b)*(z-b); if(d<bd){ bd=d; bt=t; } } return {d:Math.sqrt(bd),t:bt}; }
function w4Base(x,z){ const rc=RIVZ(x), L2=W4T.L2, L3=W4T.L3;
  let h=L2*sstep(rc-1.8,rc-2.7,z);                       // 강 북쪽 바위 절벽
  h+=(L3-L2)*sstep(1.05,.97,w4Hill(x,z));                // 지혜의 언덕 절벽
  h+=.09*w4Noise(x,z);                                   // 아주 살짝 울퉁불퉁
  h-=1.0*sstep(1.6,.55,Math.abs(z-rc));                  // 강바닥
  const r=Math.hypot(x,z); if(r>54) h-=(r-54)*.6; return h; }
function HY(x,z){ let h=w4Base(x,z); const L2=W4T.L2, L3=W4T.L3, S=W4T.ST;
  if(z<S.z0+.6&&z>S.z1-.8&&Math.abs(x)<S.x+.9){ const t=Math.max(0,Math.min(1,(S.z0-z)/(S.z0-S.z1))), w=sstep(S.x+.9,S.x,Math.abs(x)); h+=(L2+(L3-L2)*t-h)*w; }
  const r=w4Ramp(x,z); if(r&&r.d<1.9){ const w=sstep(1.9,1.05,r.d); h+=(L2+(L3-L2)*r.t-h)*w; }
  if(Math.abs(x-BRX)<2.3){ const s0=BRS(), s1=BRN(); if(z<s0&&z>s1+.6){ const t=(s0-z)/(s0-s1), dk=.08+t*(L2-.08)-.35, w=sstep(2.3,1.6,Math.abs(x-BRX)); if(h>dk) h+=(dk-h)*w; } }
  return h; }
function onBridge(x,z){ return Math.abs(x-BRX)<1.35 && z<BRS()+.2 && z>BRN()-.2; }
function HYP(x,z){ const h=HY(x,z); if(onBridge(x,z)){ const t=(BRS()-z)/(BRS()-BRN()); return Math.max(h,.08+t*(w4Base(BRX,BRN())-.08)); } return h; }
/* 몇 층에 있나 (1·2·3) — 길 찾기와 절벽 막기에 씀 */
function w4Level(x,z){ const h=w4Base(x,z); return h>W4T.L3-.6?3:h>W4T.L2-.6?2:1; }
function w4Climb(x,z){ const S=W4T.ST; if(Math.abs(x)<S.x+.3&&z<S.z0+.8&&z>S.z1-1) return true; const r=w4Ramp(x,z); return !!(r&&r.d<1.2); }
function w4Passage(x,z){ const S=W4T.ST; if(Math.abs(x)<S.x+.3&&z<S.z0+.8&&z>S.z1-1) return true; const r=w4Ramp(x,z); if(r&&r.d<1.2) return true; return onBridge(x,z); }
