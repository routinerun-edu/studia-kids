/* 사람 그림: 캔바에서 만든 입체 인형 그림을 써요. 화난 표정이나 다친 모습은 넣지 않아요. */
const PPL={}, PPL_DIR=document.currentScript.src.replace(/people\.js.*$/,'');
const PEOPLE=Promise.all(['std','duck','bag','mask','girl','camera','farmer','body','hand'].map(n=>new Promise(ok=>{ const I=PPL[n]=new Image(); I.onload=I.onerror=ok; I.src=PPL_DIR+n+'.webp'; })));
/* 그림 하나를 높이 h로 그려요. (x,y)는 발밑 가운데 */
function doll(g,n,x,y,h){ const I=PPL[n]; if(!I||!I.naturalWidth) return; const w=h*I.naturalWidth/I.naturalHeight; g.save(); g.imageSmoothingQuality='high'; g.drawImage(I,x-w/2,y-h,w,h); g.restore(); }
/* 사람: duck은 웅크려 머리를 감싼 모습, bag은 가방으로 머리를 가린 모습, who는 std mask girl camera farmer */
function kid(g,x,y,z=1,duck=0,who='std',bag=0){ const n=duck?'duck':bag?'bag':who; doll(g,n,x,y+1,({duck:51,bag:92,farmer:88}[n]||84)*z); }
/* 우드록을 미는 손: 엄지와 손가락 사이가 (x,y)에 와요. 왼손 자리 기준이에요 */
function hand(g,x,y){ const I=PPL.hand; if(!I||!I.naturalWidth) return; g.save(); g.imageSmoothingQuality='high'; g.drawImage(I,x-205,y-68,270,270*I.naturalHeight/I.naturalWidth); g.restore(); }
