/* ===== 햇살 마을 · 걷는 동화 마을 (2026-12-13, 아카데미아식) =====
 * 확대된 카메라가 내 캐릭터를 따라가요. 조이스틱으로 걷거나 땅·건물을 톡 누르면 길을 찾아 걸어가요.
 * 건물 앞에 서면 둥근 [들어가기] 버튼 → 그 기능 화면. 다음에 갈 곳 위엔 노란 화살표.
 * 그림: 모두 코드로 그린 픽셀 스프라이트 시트 (캐릭터 4방향 × 걷기 3장, 건물·나무·소품 시트).
 * 분위기: 파스텔 동화 마을(버섯 지붕 집, 동화 성, 꽃길). 성·우체국·꽃나무 색은 내 캐릭터 색을 따라가요(theme). 12~2월엔 지붕·나무에 눈, 저녁 7시부터 등불.
 * 아카데미아와 규칙은 비슷하지만 세계·그림은 키즈만의 것이에요. */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;
const T=16,COLS=30,WW=COLS*T;let ROWS=40,WH=ROWS*T;
const O='#3A2418';                         /* 외곽선 */
const E=s=>V.esc(s),A=()=>V.env();
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shade(hex,k){const n=parseInt(String(hex).slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]}
function kit(g){const px=(x,y,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1)},rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const ell=(cx,cy,rx,ry,c)=>{for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry))));rect(cx-hw,cy+yy,hw*2+1,1,c)}};
  const box=(x,y,w,h,c)=>{rect(x,y,w,h,O);rect(x+1,y+1,w-2,h-2,c)};return {px,rect,ell,box}}
const SNOW=()=>{const m=+A().TODAY().slice(5,7);return m===12||m<=2};

/* ---------- GPT 스프라이트 시트 (img/village/atlas.png · tiles.png, sprite-gen으로 그림) ----------
 * 3배 해상도로 들고 있다가 화면 배율에 맞춰 부드럽게 줄여 그려요. 불러오기 전엔 코드로 그린 그림을 써요. */
const GK=3,GTS=144,GTILES=["grass", "flower", "dirt", "stone", "water", "snow", "track", "shade"],GSPR={"raid":[0,0,408,414,136,138],"moon":[410,0,240,234,80,78],"boss":[652,0,336,258,112,86],"board":[0,416,186,156,62,52],"pet":[188,416,264,258,88,86],"adv":[454,416,228,186,76,62],"post":[684,416,228,204,76,68],"home":[0,676,228,222,76,74],"rank":[230,676,216,192,72,64],"round":[448,676,90,93,30,31],"roundPink":[540,676,90,90,30,30],"pine":[632,676,72,93,24,31],"pinePink":[706,676,72,93,24,31],"bush":[780,676,48,36,16,12],"mush":[830,676,39,39,13,13],"lamp":[871,676,30,66,10,22],"fence":[903,676,54,33,18,11],"bench":[959,676,54,39,18,13],"flowers":[0,900,54,42,18,14],"rock":[56,900,54,36,18,12],"pond":[112,900,288,213,96,71]};
let GIMG=null,GT=null,GV=0;
(function(){const v=typeof RR_VERSION!=='undefined'?RR_VERSION:'';let n=0;const a=new Image(),t=new Image();const ok=()=>{if(++n<2)return;GIMG=a;GT=t;GV=1};
  a.onload=ok;t.onload=ok;a.src='img/village/atlas.png?v='+v;t.src='img/village/tiles.png?v='+v})();
V.gspr=GSPR;V.gtiles=GTILES;
const WI=im=>im.ww||im.width,HI=im=>im.wh||im.height;
function gptSheet(roof){const S={};Object.keys(GSPR).forEach(k=>{const [x,y,w,h,ww,wh]=GSPR[k];const [c,g]=cv(w,h);g.drawImage(GIMG,x,y,w,h,0,0,w,h);c.ww=ww;c.wh=wh;c.hi=1;S[k]=c});
  if(roof){Object.keys(S).forEach(k=>{if(k!=='home'&&k!=='mush')theme(S[k],roof,312,357)});theme(S.home,roof,255,357,285)}
  return S}
function gptTile(n){const i=GTILES.indexOf(n),[c,g]=cv(GTS,GTS);g.drawImage(GT,(i%4)*GTS,(i>>2)*GTS,GTS,GTS,0,0,GTS,GTS);return c}
function gptGround(){const K=GK,[c,g]=cv(WW*K,WH*K);g.imageSmoothingEnabled=true;const R=rng(1227);
  g.scale(K,K);
  const P=n=>{const p=g.createPattern(gptTile(n),'repeat');p.setTransform(new DOMMatrix().scale(48/GTS));return p};
  /* 덧칠 층: 부드러운 얼룩 모양으로 다른 타일을 섞어요 */
  function layer(n,blobs,alpha){const [lc,lg]=cv(WW*K,WH*K);lg.scale(K,K);blobs.forEach(([x,y,r])=>{const gr=lg.createRadialGradient(x,y,r*.35,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.fillRect(x-r,y-r,r*2,r*2)});
    lg.globalCompositeOperation='source-in';const p=lg.createPattern(gptTile(n),'repeat');p.setTransform(new DOMMatrix().scale(48/GTS));lg.fillStyle=p;lg.fillRect(0,0,WW,WH);
    g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=alpha||1;g.drawImage(lc,0,0);g.restore()}
  g.fillStyle=P('grass');g.fillRect(0,0,WW,WH);
  /* 흙길 */
  const road=new Path2D();ROADS.forEach(([x,y,w,h])=>road.roundRect(x*T+1,y*T+1,w*T-2,h*T-2,6));if(!NGT)road.roundRect(5*T+1,0,2*T-2,10*T,6);
  g.save();g.fillStyle=P('dirt');g.fill(road);g.restore();
  /* 길 테두리: 바깥쪽 가장자리만 (겹친 이음매는 지워요) */
  {const [ec,eg]=cv(WW*K,WH*K);eg.scale(K,K);eg.strokeStyle='rgba(70,95,35,.55)';eg.lineWidth=3;eg.stroke(road);eg.globalCompositeOperation='destination-out';eg.fill(road);
   g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(ec,0,0);g.restore()}
  for(let i=0;i<260;i++){const x=R()*WW,y=R()*WH;if(!g.isPointInPath(road,x*K,y*K)||g.isPointInPath(road,x*K+5*K,y*K)&&g.isPointInPath(road,x*K-5*K,y*K)&&g.isPointInPath(road,x*K,y*K+5*K)&&g.isPointInPath(road,x*K,y*K-5*K))continue;g.fillStyle=R()<.5?'#6FA34F':'#86BB5C';g.fillRect(x,y-1.5,1,2);g.fillRect(x+1,y-1,1,1.5)}
  /* 광장 돌바닥 */
  {const cx=PLAZA[0]*T,cy=PLAZA[1]*T,r=PLAZA[2]*T;g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=P('stone');g.fill();g.lineWidth=3;g.strokeStyle='#B7A994';g.stroke();g.lineWidth=1;g.strokeStyle='rgba(90,70,50,.35)';g.beginPath();g.arc(cx,cy,r-2,0,7);g.stroke();
    g.beginPath();g.arc(cx,cy,9,0,7);g.fillStyle='#EBDDC4';g.fill();g.strokeStyle='#B7A994';g.stroke();g.fillStyle='#F2C14E';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?3:7;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fill();g.restore()}
  /* 달리기 트랙 */
  {const cx=15*T,cy=36.6*T;g.save();g.beginPath();g.ellipse(cx,cy,93,31,0,0,7);g.ellipse(cx,cy,64,11,0,0,7);g.fillStyle=P('track');g.fill('evenodd');g.strokeStyle='#8E4440';g.lineWidth=1.2;g.beginPath();g.ellipse(cx,cy,93,31,0,0,7);g.stroke();g.beginPath();g.ellipse(cx,cy,64,11,0,0,7);g.stroke();
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.8;[.9,.81,.73].forEach(k=>{g.beginPath();g.ellipse(cx,cy,64+(93-64)*k,11+(31-11)*k,0,0,7);g.stroke()});g.restore()}
  /* 연못 (GPT 소품 그림) */
  {const im=gptSheet(null).pond,[x,y,rx]=POND,w=rx*T*2,h=w*im.height/im.width;g.drawImage(im,x*T-w/2,y*T-h/2,w,h)}
  c.k=K;return c}
/* ---------- 픽셀 모드 (아카데미아식): 16px 체크 타일 + GPT 그림을 월드 크기 픽셀로 줄여 또렷하게 ---------- */
const PX=!/[?&]px=0/.test(location.search);  /* 12/13 사용자 승인: 픽셀 모드 기본 (?px=0 이면 예전 그림) */V.PX=PX;
function pxify(src,w,h){const [c,g]=cv(w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);const d=g.getImageData(0,0,w,h),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;g.putImageData(d,0,0);c.hi=0;return c}
function pxSheet(S){const O_={};Object.keys(S).forEach(k=>{const im=S[k];O_[k]=pxify(im,Math.round(WI(im)),Math.round(HI(im)))});return O_}
V._pxify=pxify;
function pxGround(){const [c,g]=cv(WW,WH),R=rng(515);const P=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){const x=tx*T,y=ty*T;g.fillStyle=(tx+ty)%2?'#74C04E':'#7CC856';g.fillRect(x,y,T,T);
    for(let k=0;k<3;k++){const px=x+1+Math.floor(R()*14),py=y+2+Math.floor(R()*13);P(px,py,'#5DA23D');P(px+1,py-1,'#5DA23D')}
    if(R()<.12){const px=x+3+Math.floor(R()*10),py=y+3+Math.floor(R()*10),fc=['#FFFFFF','#FFB3C7','#FFE066','#B9A8FF'][Math.floor(R()*4)];P(px,py,fc);P(px-1,py,fc);P(px+1,py,fc);P(px,py-1,fc);P(px,py+1,'#E9A93C')}}
  const road=(tx,ty)=>tx>=0&&ty>=0&&tx<COLS&&ty<ROWS&&(ROADS.some(([x,y,w,h])=>tx>=x&&tx<x+w&&ty>=y&&ty<y+h)||(!NGT&&tx>=5&&tx<7&&ty<10));
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){if(!road(tx,ty))continue;const x=tx*T,y=ty*T;g.fillStyle='#E6C892';g.fillRect(x,y,T,T);
    for(let k=0;k<6;k++)P(x+Math.floor(R()*16),y+Math.floor(R()*16),R()<.5?'#D6B27A':'#F0D7A8');
    g.fillStyle='#C49A62';if(!road(tx,ty-1))g.fillRect(x,y,T,1);if(!road(tx,ty+1))g.fillRect(x,y+T-1,T,1);if(!road(tx-1,ty))g.fillRect(x,y,1,T);if(!road(tx+1,ty))g.fillRect(x+T-1,y,1,T);
    g.fillStyle='rgba(60,110,40,.35)';if(!road(tx,ty-1))g.fillRect(x,y-1,T,1);if(!road(tx,ty+1))g.fillRect(x,y+T,T,1)}
  /* 광장: 돌 타일 */
  {const cx=PLAZA[0]*T,cy=PLAZA[1]*T,r=PLAZA[2]*T;for(let y=Math.floor(cy-r);y<cy+r;y++)for(let x=Math.floor(cx-r);x<cx+r;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d>r)continue;
     const bx=(x-cx+200)%8,by=(y-cy+200)%6,off=Math.floor((y-cy+200)/6)%2*4;const gx=(x-cx+200+off)%8;let col=d>r-2?'#9C907F':(by===0||gx===0)?'#AFA597':'#CFC8BC';if(col==='#CFC8BC'&&((x*7+y*13)%23===0))col='#DAD4CA';P(x,y,col)}
   g.fillStyle='#F2C14E';[[0,-4],[-1,-3],[0,-3],[1,-3],[-4,-1],[-3,-1],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[3,-1],[4,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-2,1],[-1,1],[1,1],[2,1],[-3,2],[3,2]].forEach(([a,b])=>g.fillRect(cx+a,cy+b,1,1))}
  /* 달리기 트랙 */
  {const cx=15*T,cy=36.6*T;for(let y=Math.floor(cy-32);y<cy+32;y++)for(let x=Math.floor(cx-94);x<cx+94;x++){const o=((x+.5-cx)/93)**2+((y+.5-cy)/31)**2,i=((x+.5-cx)/64)**2+((y+.5-cy)/11)**2;if(o>1||i<1)continue;P(x,y,(o>.93||i<1.08)?'#8E4440':(Math.abs(o-.55)<.025||Math.abs(o-.75)<.02)?'#F6E6E0':'#C9615A')}}
  /* 연못 */
  {const [x0,y0,rx,ry]=POND,cx=x0*T,cy=y0*T,RX=rx*T,RY=ry*T;for(let y=Math.floor(cy-RY-2);y<cy+RY+2;y++)for(let x=Math.floor(cx-RX-2);x<cx+RX+2;x++){const o=((x+.5-cx)/RX)**2+((y+.5-cy)/RY)**2;if(o>1.18)continue;
     P(x,y,o>1?'#B9A27A':o>.82?'#5BA8D8':((x+y*3)%17===0&&o<.6)?'#E8F6FF':'#79C3EC')}}
  c.k=1;return c}
/* ---------- 건물·나무 스프라이트 시트 (코드로 그린 예비 그림) ---------- */
let SHEET=null;
function buildSheet(roof){const R=rng(77),snow=SNOW(),S={};
  /* 명암 4단계(빛은 왼쪽 위) + 같은 색 계열 테두리로 입체감을 줘요 */
  const rp=c=>({o:shade(c,.5),d:shade(c,.78),b:c,l:shade(c,1.14),h:shade(c,1.32)});
  const PINK=rp('#E7799C'),STONE=rp('#EFE5D6'),WOOD=rp('#A8703F'),DWOOD=rp('#7A4E2E'),PLAS=rp('#FBF4E8'),SNOWP={o:'#A9BCD6',d:'#DCE7F4',b:'#F4F8FD',l:'#FFFFFF',h:'#FFFFFF'};
  const GOLD=rp('#F2C14E'),LEAF=rp('#6FB35A'),LEAF2=rp('#8CC86A'),BLOS=rp('#F2A3BF'),IRON=rp('#5B5770'),GLASS={o:'#7A5A2E',d:'#F0B85A',b:'#FFD98A',l:'#FFEDB8',h:'#FFFFFF'};
  const eM=(cx,cy,rx,ry)=>(x,y)=>((x-cx)*(x-cx))/(rx*rx)+((y-cy)*(y-cy))/(ry*ry)<=1;
  const rM=(x0,y0,w,h)=>(x,y)=>x>=x0&&x<x0+w&&y>=y0&&y<y0+h;
  const orM=(...m)=>(x,y)=>m.some(f=>f(x,y)),andM=(a,b)=>(x,y)=>a(x,y)&&b(x,y);
  function vol(g,w,h,inside,P,o){o=o||{};const r=o.r||2,L=[P.d,P.b,P.l,P.h];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!inside(x,y))continue;const e=!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1);let col;
      if(e&&!o.noO)col=P.o;else{let lv=1;if(!inside(x-r,y-r))lv=2;if(lv===2&&(!inside(x-1,y-1)||!inside(x,y-2)))lv=3;if(!inside(x+r,y+r)||!inside(x+r+1,y))lv=0;
        if(o.sy!=null&&y>o.sy)lv=Math.min(lv,1)-(y>o.sy+3?1:0);if(o.tex)lv+=o.tex(x,y);col=L[Math.max(0,Math.min(3,lv))]}
      g.fillStyle=col;g.fillRect(x,y,1,1)}}
  function shadow(g,cx,cy,rx,ry,a){for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry))));g.fillStyle=`rgba(46,70,40,${a||.22})`;g.fillRect(cx-hw,cy+yy,hw*2+1,1)}}
  /* 원통(탑) 명암: 왼쪽 밝고 오른쪽 어둡게 + 벽돌 줄 */
  function cyl(g,x0,y0,w,h,P,o){o=o||{};for(let x=0;x<w;x++){const f=x/(w-1);const col=x===0||x===w-1?P.o:f<.18?P.h:f<.4?P.l:f<.72?P.b:P.d;g.fillStyle=col;g.fillRect(x0+x,y0,1,h)}
    if(o.brick){for(let y=y0+o.brick;y<y0+h;y+=o.brick){g.fillStyle=shade(P.b,.84);g.fillRect(x0+1,y,w-2,1);const off=((y-y0)/o.brick)%2?0:4;for(let x=x0+2+off;x<x0+w-2;x+=8){g.fillRect(x,y-o.brick+1,1,o.brick-1)}}}
    g.fillStyle=P.o;g.fillRect(x0,y0+h-1,w,1)}
  /* 벽돌 벽: 벽돌마다 살짝 다른 톤 */
  function bricks(g,x0,y0,w,h,P,bw,bh){g.fillStyle=shade(P.b,.82);g.fillRect(x0,y0,w,h);for(let y=y0,row=0;y<y0+h;y+=bh,row++){for(let x=x0-(row%2?bw>>1:0);x<x0+w;x+=bw){const xa=Math.max(x0,x),xb=Math.min(x0+w,x+bw-1),k=R();if(xb<=xa)continue;g.fillStyle=k<.2?P.l:k<.8?P.b:shade(P.b,.93);g.fillRect(xa,y,xb-xa,Math.min(bh-1,y0+h-y));g.fillStyle=P.h;g.fillRect(xa,y,xb-xa,1)}}
    g.fillStyle=P.o;g.fillRect(x0,y0,w,1);g.fillRect(x0,y0+h-1,w,1);g.fillRect(x0,y0,1,h);g.fillRect(x0+w-1,y0,1,h)}
  /* 원뿔 지붕: 비늘 기와 + 원통 명암 */
  function cone(g,cx,y0,hw,h,P){for(let r=0;r<h;r++){const half=Math.max(1,Math.round(hw*(r+1)/h));for(let x=-half;x<=half;x++){const f=(x+half)/(2*half||1);let col=f<.2?P.h:f<.45?P.l:f<.75?P.b:P.d;
      if(r%4===3&&((x+half+(r%8===3?2:0))%4!==0))col=shade(col,.86);if(x===-half||x===half||r===h-1)col=P.o;g.fillStyle=col;g.fillRect(cx+x,y0+r,1,1)}}}
  function arch(g,x0,y0,w,h,fill,o){const cx=x0+w/2-.5,rr=w/2;const m=(x,y)=>x>=x0&&x<x0+w&&y>=y0&&y<y0+h&&(y>=y0+rr||Math.hypot(x-cx,y-(y0+rr))<=rr);
    for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(!m(x,y))continue;const e=!m(x-1,y)||!m(x+1,y)||!m(x,y-1);g.fillStyle=e?(o||'#3A2418'):(typeof fill==='function'?fill(x,y):fill);g.fillRect(x,y,1,1)}return m}
  function win(g,x,y,w,h,shut){if(shut){vol(g,x+w+3,y+h+3,rM(x-4,y,3,h),shut,{r:1});vol(g,x+w+8,y+h+3,rM(x+w+1,y,3,h),shut,{r:1})}
    arch(g,x-1,y-1,w+2,h+2,(xx,yy)=>yy<y+h*.45?GLASS.l:GLASS.b,DWOOD.o);g.fillStyle=DWOOD.b;g.fillRect(x+(w>>1)-0,y,1,h);g.fillRect(x,y+Math.round(h*.55),w,1);g.fillStyle='#FFFFFF';g.fillRect(x+1,y+(w>>1),1,2)}
  function flowers(g,x,y,w){vol(g,x+w+1,y+5,rM(x,y+2,w,3),WOOD,{r:1});for(let i=0;i<w;i+=2){g.fillStyle=LEAF.b;g.fillRect(x+i,y+1,2,1);g.fillStyle=i%4?'#FFFFFF':PINK.l;g.fillRect(x+i+(i%3?1:0),y,1,1)}}
  function snowCap(g,w,h,inside,top){const m=(x,y)=>inside(x,y)&&y<=top+Math.round(2+1.6*Math.sin(x*.7)+(x%5===0?1:0));vol(g,w,h,m,SNOWP,{r:1})}
  /* 버섯 지붕 동화 집 (반목조 벽 + 돌 기초 + 아치 문) */
  function cottage(w,h,cap,dots,o){const [c,g]=cv(w,h);const {px,rect}=kit(g);const cx=w>>1,capH=Math.round(h*.5),base=h-5,CP=rp(cap);
    shadow(g,cx,h-3,w/2-4,3);
    const ww=Math.round(w*.64),wx=cx-(ww>>1),wy=capH-3;
    vol(g,w,h,rM(wx,wy,ww,base-wy),PLAS,{r:3});
    /* 반목조 기둥·보 */
    const beam=(x,y,bw,bh)=>{rect(x,y,bw,bh,DWOOD.b);rect(x,y,1,bh,DWOOD.l);rect(x,y,bw,1,DWOOD.l);rect(x+bw-1,y,1,bh,DWOOD.d)};
    beam(wx+1,wy,2,base-wy);beam(wx+ww-3,wy,2,base-wy);beam(wx+1,wy+2,ww-2,2);beam(wx+1,base-12,ww-2,2);
    for(let i=0;i<9;i++){px(wx+3+i,wy+4+i,DWOOD.b);px(wx+ww-4-i,wy+4+i,DWOOD.b)}
    if(o&&o.chim){vol(g,w,h,rM(w-21,2,8,capH-6),STONE,{r:1});rect(w-22,1,10,3,IRON.b);rect(w-22,1,10,1,IRON.l)}
    /* 돌 기초 */
    for(let x=wx-1;x<wx+ww+1;){const sw=4+Math.floor(R()*4);vol(g,w,h,rM(x,base-4,Math.min(sw,wx+ww+1-x),5),STONE,{r:1});x+=sw}
    /* 문 */
    const dw=12,dx=cx-6,dy=base-17;const dm=arch(g,dx-1,dy-1,dw+2,18,(x,y)=>((x-dx)%3===2)?WOOD.d:(x-dx)<2?WOOD.l:WOOD.b,DWOOD.o);
    rect(dx,dy+5,dw,1,DWOOD.b);rect(dx,dy+11,dw,1,DWOOD.b);px(dx+dw-3,dy+9,GOLD.h);px(dx+dw-3,dy+10,GOLD.d);
    rect(dx-2,base-1,dw+4,1,STONE.d);rect(dx-1,base-2,dw+2,1,STONE.l);
    /* 등불 */
    rect(dx+dw+3,dy+2,3,1,IRON.o);vol(g,w,h,rM(dx+dw+3,dy+3,3,4),GLASS,{r:1});
    /* 창문 + 덧문 + 꽃상자 */
    [[wx+6,wy+7],[wx+ww-14,wy+7]].forEach(([x,y])=>{win(g,x,y,8,10,CP);flowers(g,x-1,y+11,10)});
    /* 버섯 모자 지붕 (물결 테두리) */
    const capM=(x,y)=>y<=capH-1+Math.round(1.2*Math.cos(x*Math.PI/5))&&eM(cx,capH+2,(w>>1)-1,capH-3)(x,y);
    rect(wx-2,capH-2,ww+4,3,shade(cap,.45));
    vol(g,w,h,capM,CP,{r:4,sy:capH-6,tex:(x,y)=>((x*7+y*3)%11===0?-1:0)});
    dots.forEach(([dx2,dy2,r])=>{vol(g,w,h,eM(cx+dx2,capH-9+Math.round(dy2*.7),r+1,r),{o:shade(cap,.7),d:'#EDE3E6',b:'#FBF6F4',l:'#FFFFFF',h:'#FFFFFF'},{r:1})});
    if(snow)snowCap(g,w,h,capM,7);
    if(o&&o.sign)o.sign(g,kit(g),cx,wy);return c}
  S.post=cottage(72,80,'#E7799C',[[-14,-6,3],[10,-11,2],[17,0,2],[-4,-15,2]],{sign:(g,k,cx,wy)=>{vol(g,72,80,rM(cx-8,wy-7,16,10),PLAS,{r:1});k.rect(cx-6,wy-5,12,1,PINK.o);for(let i=0;i<6;i++){k.px(cx-6+i,wy-5+i*.6|0,PINK.o);k.px(cx+5-i,wy-5+i*.6|0,PINK.o)}k.rect(cx-1,wy-2,2,2,'#E2453C')}});
  S.home=cottage(72,80,roof||'#B48CF0',[[-12,-8,3],[12,-6,3],[0,-15,2]],{chim:1,sign:(g,k,cx,wy)=>{vol(g,72,80,rM(cx-6,wy-6,12,9),GOLD,{r:1});k.px(cx-2,wy-4,'#E2453C');k.px(cx+1,wy-4,'#E2453C');k.rect(cx-3,wy-3,7,1,'#E2453C');k.rect(cx-2,wy-2,5,1,'#E2453C');k.px(cx,wy-1,'#E2453C')}});
  /* 동화 성 (레이드 성문) */
  {const W=128,H=112,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,64,H-3,58,3);
    bricks(g,16,50,96,58,STONE,9,5);for(let y=100;y<107;y++){g.fillStyle='rgba(80,60,60,.10)';g.fillRect(17,y,94,1)}
    for(let x=18;x<110;x+=10){vol(g,W,H,rM(x,43,7,8),STONE,{r:1})}
    /* 가운데 큰 탑 */
    cyl(g,44,26,40,30,STONE,{brick:5});cone(g,64,2,24,26,PINK);rect(63,0,1,4,GOLD.o);px(63,0,GOLD.h);
    for(let i=0;i<9;i++){rect(64,1+i*0,1,1,IRON.o)}rect(64,0,1,8,IRON.o);[[65,0],[66,0],[67,1],[65,1],[66,1],[65,2]].forEach(([x,y])=>px(x+2,y+1,PINK.l));
    win(g,55,32,6,10);win(g,67,32,6,10);
    /* 양쪽 둥근 탑 */
    [[4,30],[96,30]].forEach(([x,y])=>{cyl(g,x,y,28,H-y-4,STONE,{brick:6});for(let i=0;i<4;i++)vol(g,W,H,rM(x+i*7,y-6,5,7),STONE,{r:1});
      cone(g,x+14,y-30,17,25,PINK);rect(x+14,y-36,1,7,IRON.o);rect(x+15,y-36,6,3,PINK.l);rect(x+15,y-34,4,1,PINK.d);
      win(g,x+10,y+14,7,12);win(g,x+11,y+38,5,8);if(snow){rect(x+5,y-8,18,2,'#FFFFFF');rect(x+1,y-7,26,1,SNOWP.d)}});
    /* 성문: 돌 아치 + 쇠창살 */
    const gm=arch(g,46,66,36,42,STONE.l,STONE.o);arch(g,50,70,28,38,(x,y)=>y<84?'#3B2A4A':'#2E2238','#2A1E2E');
    for(let x=53;x<77;x+=4)rect(x,74,1,34,GOLD.d);for(let y=80;y<108;y+=5)rect(51,y,26,1,GOLD.d);for(let x=53;x<77;x+=4)px(x,107,GOLD.h);
    for(let i=0;i<7;i++){const a=Math.PI*(i/6);px(64+Math.round(Math.cos(a)*-17),85-Math.round(Math.sin(a)*17),STONE.d)}
    vol(g,W,H,rM(61,63,6,6),GOLD,{r:1});
    /* 깃발 현수막 */
    [[30,56],[90,56]].forEach(([x,y])=>{const m=(xx,yy)=>xx>=x&&xx<x+9&&yy>=y&&yy<y+24-(Math.abs(xx-x-4)<2?0:Math.abs(xx-x-4)>3?2:1)*0;vol(g,W,H,(xx,yy)=>xx>=x&&xx<x+9&&yy>=y&&yy<y+20+Math.min(4,Math.abs(xx-x-4)),PINK,{r:1});rect(x-1,y-1,11,2,GOLD.b);px(x+4,y+7,GOLD.h);px(x+3,y+8,GOLD.b);px(x+5,y+8,GOLD.b);px(x+4,y+9,GOLD.d)});
    if(snow){for(let x=18;x<110;x+=10){if(x+7>44&&x<84)continue;rect(x,42,7,2,'#FFFFFF')}rect(44,25,40,2,'#FFFFFF')}
    S.raid=c}
  /* 달빛 문: 돌 아치 + 별이 가득한 문 */
  {const W=72,H=88,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,36,H-3,32,3);const MS=rp('#CFC8DE');
    arch(g,4,8,64,H-12,MS.b,MS.o);
    for(let i=0;i<15;i++){const a=Math.PI*(i/14),x=36-Math.cos(a)*28,y=38-Math.sin(a)*28;vol(g,W,H,eM(Math.round(x),Math.round(y),3,3),MS,{r:1})}
    bricks(g,4,38,13,H-42,MS,6,5);bricks(g,55,38,13,H-42,MS,6,5);
    const pm=arch(g,15,18,42,H-22,(x,y)=>{const d=Math.hypot(x-36,y-46)/40;return d<.25?'#8C6BF0':d<.45?'#5B43C8':d<.7?'#3A2C8E':'#231B5C'},'#1A1240');
    for(let i=0;i<46;i++){const x=17+R()*38|0,y=22+R()*(H-30)|0;if(!pm(x,y))continue;px(x,y,R()<.6?'#FFFFFF':'#FFE9A0');if(R()<.15){px(x-1,y,'#C9B8FF');px(x+1,y,'#C9B8FF');px(x,y-1,'#C9B8FF');px(x,y+1,'#C9B8FF')}}
    /* 초승달 장식 */
    vol(g,W,H,andM(eM(36,8,7,7),(x,y)=>!eM(39,6,6,6)(x,y)),GOLD,{r:1});
    rect(3,H-6,66,3,MS.o);rect(4,H-6,64,1,MS.l);
    if(snow){for(let i=0;i<15;i++){const a=Math.PI*(i/14);rect(Math.round(36-Math.cos(a)*28)-2,Math.round(38-Math.sin(a)*28)-4,5,1,'#FFFFFF')}}
    S.moon=c}
  /* 투기장 (원형 경기장, 2층 아치) */
  {const W=104,H=72,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,52,H-4,50,4);const AR=rp('#EAD9BF');
    vol(g,W,H,orM(eM(52,30,50,22),rM(2,30,100,32),eM(52,62,50,6)),AR,{r:3});
    vol(g,W,H,eM(52,28,40,14),rp('#C9A877'),{r:2,noO:0});vol(g,W,H,eM(52,30,34,10),rp('#F0D9A4'),{r:2});
    for(let i=0;i<50;i++)px(22+R()*60|0,22+R()*16|0,'#DDBE82');
    rect(3,36,98,1,AR.o);rect(3,48,98,1,AR.d);
    for(let x=7;x<98;x+=10){arch(g,x,38,6,9,'#6E5468',AR.o);arch(g,x,51,6,11,'#5B4258',AR.o)}
    arch(g,43,46,18,22,'#4A3448',AR.o);for(let x=46;x<59;x+=3)rect(x,50,1,18,IRON.l);
    [[8,0,PINK],[94,0,rp('#7FB8F0')],[30,6,GOLD],[72,6,rp('#8ED67B')]].forEach(([x,y,P])=>{rect(x,y,1,24,IRON.o);vol(g,W,H,(xx,yy)=>xx>=x+1&&xx<x+10&&yy>=y&&yy<y+6-((xx-x)>6?(xx-x-6):0)*0,P,{r:1})});
    if(snow){rect(4,22,96,1,'#FFFFFF');for(let x=8;x<98;x+=6)rect(x,21,3,1,'#FFFFFF')}S.boss=c}
  /* 햇살 임무 게시판 (기사단 소식판은 이 그림을 다른 색으로) */
  {const W=56,H=52,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,28,H-3,24,3);
    vol(g,W,H,rM(6,14,5,36),WOOD,{r:1});vol(g,W,H,rM(45,14,5,36),WOOD,{r:1});
    vol(g,W,H,rM(4,16,48,26),DWOOD,{r:1});vol(g,W,H,rM(6,18,44,22),rp('#D8A86C'),{r:2,tex:(x,y)=>(y%4===0?-1:0)});
    [[8,20,PLAS,12,15],[22,19,rp('#FFE3EC'),12,13],[36,21,rp('#FFF3B0'),11,14]].forEach(([x,y,P,w,h])=>{vol(g,W,H,rM(x,y,w,h),P,{r:1});rect(x+2,y+4,w-4,1,'#B9AFA2');rect(x+2,y+7,w-5,1,'#B9AFA2');rect(x+2,y+10,w-6,1,'#B9AFA2');px(x+(w>>1),y+1,'#E2453C')});
    for(let r=0;r<11;r++){const hw=8+r*2.4|0;for(let x=-hw;x<=hw;x++){let col=r%3===2?PINK.d:x<-hw*.3?PINK.l:PINK.b;if(x===-hw||x===hw||r===10)col=PINK.o;if(r===0)col=PINK.o;px(28+x,3+r,col)}}
    if(snow){rect(14,2,28,2,'#FFFFFF');rect(8,8,40,1,SNOWP.b)}S.board=c}
  /* 펫 둥지 (큰 나무 위 둥지) */
  {const W=80,H=84,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,40,H-3,30,3);
    vol(g,W,H,orM(rM(34,38,12,44),eM(40,82,10,3),eM(31,80,4,3),eM(49,80,4,3)),WOOD,{r:2,tex:(x,y)=>(x%4===0&&y%5<3?-1:0)});
    const fm=orM(eM(40,28,30,16),eM(20,26,14,12),eM(60,26,14,12),eM(30,14,15,11),eM(52,15,15,11),eM(40,8,12,8));
    vol(g,W,H,fm,LEAF,{r:4,tex:(x,y)=>((x*13+y*7)%17===0?1:(x*5+y*11)%19===0?-1:0)});
    [[24,16],[46,10],[60,22],[18,30],[36,22]].forEach(([x,y])=>vol(g,W,H,eM(x,y,5,4),LEAF2,{r:1,noO:1}));
    vol(g,W,H,eM(40,44,23,8),WOOD,{r:2,tex:(x,y)=>(x%3===0?-1:0)});vol(g,W,H,eM(40,41,18,4),DWOOD,{r:1});
    [[32,36,rp('#FFF0A8')],[42,35,rp('#B6E3FF')],[51,37,rp('#FFD1E3')]].forEach(([x,y,P])=>vol(g,W,H,eM(x,y,4,5),P,{r:1}));
    for(let y=50;y<80;y+=4){rect(54,y,9,1,WOOD.b);rect(54,y,9,1,WOOD.l)}rect(53,48,1,32,DWOOD.o);rect(63,48,1,32,DWOOD.o);
    [[12,14],[66,18],[22,32],[58,8]].forEach(([x,y])=>{px(x,y,PINK.l);px(x+1,y,PINK.b);px(x,y+1,PINK.b);px(x+1,y+1,GOLD.h)});
    if(snow)snowCap(g,W,H,fm,1);S.pet=c}
  /* 모험 길 문 (나무 문 + 기와 지붕 + 등불) */
  {const W=64,H=64,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,32,H-2,28,2);
    vol(g,W,H,rM(7,12,6,50),WOOD,{r:1,tex:(x,y)=>(y%6===0?-1:0)});vol(g,W,H,rM(51,12,6,50),WOOD,{r:1,tex:(x,y)=>(y%6===0?-1:0)});
    vol(g,W,H,rM(4,56,12,7),STONE,{r:1});vol(g,W,H,rM(48,56,12,7),STONE,{r:1});
    for(let r=0;r<8;r++){const hw=24+r*1|0;for(let x=-hw;x<=hw;x++){let col=r%3===2?PINK.d:x<-hw*.4?PINK.l:PINK.b;if(Math.abs(x)===hw||r===7||r===0)col=PINK.o;px(32+x,3+r,col)}}
    vol(g,W,H,rM(5,14,54,4),DWOOD,{r:1});
    vol(g,W,H,rM(19,21,26,16),PLAS,{r:1});rect(19,19,1,2,IRON.o);rect(44,19,1,2,IRON.o);
    for(let i=0;i<18;i++){px(23+i,32-Math.round(Math.sin(i*.5)*3+i*.25),i%2?'#C99E66':'#9A7A50')}px(41,25,'#E2453C');px(40,24,'#E2453C');px(42,24,'#E2453C');px(40,26,'#E2453C');px(42,26,'#E2453C');
    [[1,22],[57,22]].forEach(([x,y])=>{rect(x+2,y-3,1,3,IRON.o);vol(g,W,H,rM(x,y,6,8),GLASS,{r:1});rect(x,y,6,1,IRON.b);rect(x,y+7,6,1,IRON.b)});
    if(snow){rect(9,1,46,2,'#FFFFFF');rect(5,13,54,1,SNOWP.b)}S.adv=c}
  /* 달리기 광장 결승 아치 + 시상대 */
  {const W=64,H=56,[c,g]=cv(W,H);const {px,rect}=kit(g);shadow(g,32,H-2,28,2);
    vol(g,W,H,rM(4,4,6,52),PINK,{r:1});vol(g,W,H,rM(54,4,6,52),rp('#7FB8F0'),{r:1});
    rect(2,0,60,11,'#2B1D16');for(let y=1;y<10;y+=3)for(let x=3;x<61;x+=3)rect(x,y,3,3,((x/3|0)+(y/3|0))%2?'#FFFFFF':'#3A3440');
    vol(g,W,H,rM(14,36,12,20),rp('#D6DCE6'),{r:2});vol(g,W,H,rM(26,28,12,28),GOLD,{r:2});vol(g,W,H,rM(38,42,12,14),rp('#E0A56E'),{r:2});
    rect(31,32,2,1,GOLD.o);rect(32,32,1,6,GOLD.o);rect(31,37,3,1,GOLD.o);rect(18,40,3,1,'#6A7080');px(20,41,'#6A7080');rect(18,42,3,1,'#6A7080');px(18,43,'#6A7080');rect(18,44,3,1,'#6A7080');
    rect(42,46,3,1,'#8A5A2E');px(44,47,'#8A5A2E');rect(42,48,3,1,'#8A5A2E');px(44,49,'#8A5A2E');rect(42,50,3,1,'#8A5A2E');
    if(snow)rect(2,0,60,1,'#FFFFFF');S.rank=c}
  /* 나무: 몽글몽글 둥근 나무 · 층층 소나무 (분홍 꽃나무 변형) */
  function tree(kind,pink){const [c,g]=cv(24,34);shadow(g,12,31,9,2);
    if(kind==='pine'){vol(g,24,34,rM(10,24,4,8),DWOOD,{r:1});const P=pink?BLOS:rp('#4E9A58');
      const m=(x,y)=>{if(y<1||y>26)return false;const tier=y<10?0:y<18?1:2,ty=y-[1,8,15][tier],hw=1+ty*[0.55,0.62,0.68][tier]+tier*1.5+((x+y)%3===0?-.5:0);return Math.abs(x-12+.5)<=hw};
      vol(g,24,34,m,P,{r:2,tex:(x,y)=>([9,17].includes(y)?-1:0)});
      if(snow){vol(g,24,34,(x,y)=>m(x,y)&&(y<4||(y>=8&&y<10)||(y>=15&&y<17)),SNOWP,{r:1})}}
    else{vol(g,24,34,rM(10,21,4,11),DWOOD,{r:1});const P=pink?BLOS:LEAF;const m=orM(eM(12,13,10,8),eM(7,10,6,6),eM(17,10,6,6),eM(12,6,7,5));
      vol(g,24,34,m,P,{r:3,tex:(x,y)=>((x*7+y*5)%13===0?1:0)});
      if(pink){[[7,9],[15,7],[17,14],[10,15]].forEach(([x,y])=>{g.fillStyle='#FFFFFF';g.fillRect(x,y,1,1)})}else{[[7,12],[16,9],[13,16]].forEach(([x,y])=>{g.fillStyle=PINK.l;g.fillRect(x,y,1,1);g.fillStyle=GOLD.h;g.fillRect(x+1,y,1,1)})}
      if(snow)snowCap(g,24,34,m,2)}
    return c}
  S.pine=tree('pine');S.pinePink=tree('pine',1);S.round=tree('round');S.roundPink=tree('round',1);
  /* 소품 */
  {const [c,g]=cv(8,24);const {px,rect}=kit(g);shadow(g,4,22,3,1);rect(3,7,2,15,IRON.b);rect(3,7,1,15,IRON.l);rect(2,20,4,2,IRON.d);rect(1,1,6,1,IRON.o);rect(2,0,4,1,IRON.b);vol(g,8,24,rM(1,2,6,6),GLASS,{r:1});rect(1,7,6,1,IRON.o);S.lamp=c}
  {const [c,g]=cv(16,13);const {rect}=kit(g);[1,6,11].forEach(x=>{vol(g,16,13,orM(rM(x,1,4,11),(xx,yy)=>yy===0&&xx>x&&xx<x+3),PLAS,{r:1})});rect(0,4,16,2,WOOD.b);rect(0,4,16,1,WOOD.l);rect(0,8,16,2,WOOD.b);rect(0,9,16,1,WOOD.d);S.fence=c}
  {const [c,g]=cv(16,11);const {rect}=kit(g);vol(g,16,11,rM(0,0,16,3),WOOD,{r:1});vol(g,16,11,rM(0,4,16,3),WOOD,{r:1});rect(1,7,2,4,IRON.b);rect(13,7,2,4,IRON.b);S.bench=c}
  {const [c,g]=cv(14,11);shadow(g,7,9,6,1);vol(g,14,11,orM(eM(7,6,6,4),eM(4,5,3,3),eM(10,5,3,3)),LEAF,{r:2});g.fillStyle=PINK.l;g.fillRect(4,4,1,1);g.fillStyle=GOLD.h;g.fillRect(9,3,1,1);g.fillStyle='#FFFFFF';g.fillRect(7,6,1,1);S.bush=c}
  {const [c,g]=cv(12,14);shadow(g,6,12,4,1);vol(g,12,14,rM(5,7,3,6),PLAS,{r:1});vol(g,12,14,andM(eM(6,7,6,5),(x,y)=>y<=7),PINK,{r:2});g.fillStyle='#FFFFFF';g.fillRect(4,4,1,1);g.fillRect(8,5,1,1);S.mush=c}
  if(roof)Object.keys(S).forEach(k=>{if(k!=='home'&&S[k]&&S[k].getContext)theme(S[k],roof)});
  return S}
/* 마을 색 테마: 분홍(성·우체국·분홍 나무)을 내 캐릭터 색 계열로 바꿔요. 실버·블랙은 은빛 파랑·밤하늘 보라. */
function hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s,l]}
function rgb(h,s,l){const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return [f(0),f(8),f(4)]}
function themeOf(hex){const n=parseInt(String(hex||'#EE7FAE').slice(1),16),[h,s,l]=hsl(n>>16&255,n>>8&255,n&255);
  if(s<.2)return l<.3?{h:255,s:.55}:{h:212,s:.5};return {h,s:Math.min(.85,Math.max(.5,s))}}
V.themeOf=themeOf;
function theme(c,hex,lo,hi,src){lo=lo||325;hi=hi||357;src=src||340;const t=themeOf(hex);if(Math.abs(t.h-src)<12&&t.s>.5)return;const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const [h,s,l]=hsl(a[i],a[i+1],a[i+2]);if(s<.25||h<lo||h>hi||l<.15)continue;
    const [r,gg,b]=rgb(t.h,Math.min(s,t.s+(l>.8?0:.1)),l);a[i]=r;a[i+1]=gg;a[i+2]=b}
  g.putImageData(d,0,0)}

/* ---------- 땅 (한 번 그려 둠) ---------- */
const ROADS=[[3,10,24,2],[2,21,26,2],[4,31,22,2],[14,10,2,25],[24,6,2,4]];
const PLAZA=[15,16,4.2];      /* 가운데 광장 (타일 좌표, 반지름) */
const MASTER=[18.6,18.2];    /* 별빛 마스터가 서 있는 자리 */
const POND=[9,26.5,2.6,1.5];
const BUILD=[
 {k:'adv', n:'모험 길',    spr:'adv', x:6,  y:9,   foot:[0,0,0,0],door:[6,9.6]},
 {k:'raid',n:'레이드 성문',spr:'raid',x:15, y:9,   foot:[11,4,8,5],door:[15,10.4]},
 {k:'moon',n:'달빛도서관',    spr:'moon',x:25, y:6,   foot:[23,1,5,5],door:[25,7.2]},
 {k:'boss',n:'펫 배틀 경기장',spr:'boss',x:6,  y:20.4,foot:[3,16,7,4],door:[6,21.4]},
 {k:'board',n:'햇살 임무 게시판',spr:'board',x:15,y:15.4,foot:[13,13,4,2],door:[15,16.6]},
 {k:'news',n:'기사단 소식판',spr:'news',x:21.5,y:14.4,foot:[20,12,3,2],door:[21.5,15.4]},
 {k:'pet', n:'펫 둥지',    spr:'pet', x:24, y:20.4,foot:[22,16,5,4],door:[24.5,21.4]},
 {k:'post',n:'우체국',     spr:'post',x:7,  y:30.4,foot:[5,26,5,4],door:[7,31.4]},
 {k:'home',n:'내 집',      spr:'home',x:23, y:30.4,foot:[21,26,5,4],door:[23,31.4]},
 {k:'rank',n:'달리기 광장',spr:'rank',x:15, y:38.2,foot:[13,36,4,2],door:[15,35.2]}];
/* 건물 역할 시안(?bld=1): 투기장 → 펫 배틀 경기장, 레이드 성문 → 망루 성, 주간·월간 보스 문 */
if(V.BLD){BUILD.find(b=>b.k==='boss').n='펫 배틀 경기장';BUILD.find(b=>b.k==='raid').n='망루 성';BUILD.find(b=>b.k==='post').n='깃털 우체국';
  BUILD.push({k:'wgate',n:'주간 보스 문',spr:'gateW',x:12.6,y:30.6,foot:[11,29,3,2],door:[12.6,31.4]},{k:'mgate',n:'월간 보스 문',spr:'gateM',x:18.4,y:30.6,foot:[17,29,3,2],door:[18.4,31.4]})}
function gateSprite(col,open){const [c,g]=cv(40,44);const {rect}=kit(g);
  rect(4,6,32,38,'#3A2418');rect(6,8,28,36,'#9A92A8');for(let y=10;y<44;y+=6)for(let x=(y/6)%2?7:10;x<33;x+=8){rect(x,y,6,1,'#7E7690')}
  rect(10,14,20,30,'#3A2418');g.fillStyle='#3A2418';g.beginPath();g.arc(20,15,10,Math.PI,0);g.fill();
  if(open){const gr=g.createRadialGradient(20,26,1,20,26,14);gr.addColorStop(0,'#FFFFFF');gr.addColorStop(.35,col);gr.addColorStop(1,'#2A2140');g.fillStyle=gr;g.fillRect(11,15,18,29);g.beginPath();g.arc(20,15,9,Math.PI,0);g.fill()}
  else{rect(11,15,18,29,'#4B4658');g.beginPath();g.fillStyle='#4B4658';g.arc(20,15,9,Math.PI,0);g.fill();rect(16,24,8,7,'#E8C15A');rect(17,21,1,3,'#E8C15A');rect(22,21,1,3,'#E8C15A');rect(18,20,4,1,'#E8C15A');rect(19,26,2,3,'#3A2418')}
  rect(2,2,36,6,'#3A2418');rect(3,3,34,4,col);c.hi=0;return c}
V.TB=BUILD;
/* 새 스터디아(12/30): 마을 5곳 — 게시판·망루 성·달빛도서관·펫 둥지·내 집. 땅도 작게(29줄), 길도 다섯 곳만 이어요 */
let NGT=false;
function ngTown(){if(NGT||!(SK.NG&&SK.NG.on()))return;NGT=true;const K=SK.NG.TOWN,keep=BUILD.filter(b=>K.includes(b.k));BUILD.splice(0,BUILD.length,...keep);
  BUILD.forEach(b=>{b.n=SK.NG.names[b.k];if(b.k==='home')Object.assign(b,{x:6,y:20.4,foot:[4,16,5,4],door:[6,21.4]})});
  ROADS.splice(0,ROADS.length,[14,10,12,2],[4,21,22,2],[14,10,2,16],[24,6,2,4]);POND[1]=25.6;ROWS=29;WH=ROWS*T;V.tourLines=SK.NG.tour;V.storyName=SK.NG.names;GROUND=null;SHEET=null}
/* 별빛 마스터의 마을 안내 (처음 한 번, [나]에서 다시 보기) */
/* 첫 시작 마을 안내(튜토리얼): 건물마다 "무엇을 하는 곳인지 · 무엇을 얻는지" (지도에 있는 건물만 차례로) */
V.tourLines=[['board','🪧 햇살 임무 게시판이야. 오늘 할 공부와 달빛도서관 임무가 여기 있어. 공부를 체크하면 점수가 오르고 ⚡궁극기 게이지가 차고, 마을 등불이 하나씩 켜져.'],
 ['news','📜 기사단 소식판이야. 새 업데이트·공지·이벤트, 반 친구가 찾은 히든 알 소식이 붙어. 빨간 숫자가 보이면 새 소식!'],
 ['adv','🗺️ 모험 길(등불 꼬불길)이야. ⚡게이지 30%로 3칸씩, 하루 3번 나가서 몬스터·상자를 만나. 🔩 장비 조각을 모으고, 6칸마다 이야기가 한 쪽씩 열려. 1쪽은 처음 들어가면 바로 읽을 수 있어!'],
 ['home','🏠 너의 집이야. 모험 길에서 모은 🔩로 ⚔️ 검 · 🛡️ 방패 · 📿 부적을 강화하면 몬스터를 더 쉽게 물리쳐. 펫 바꾸기·랭킹·내 정보도 여기서 볼 수 있고, 하루 공부를 다 하면 금빛 수호의 빛이 퍼져.'],
 ['pet','🥚 펫 둥지야. 공부한 날만큼 알이 부화하고, 모은 🍪 쿠키로 펫에게 먹이를 주며 키워. 다 자란 펫은 파트너로 함께 싸워.'],
 ['boss','🐾 펫 배틀 경기장이야. 내 파트너 펫이 반 친구 펫과 자동으로 겨뤄. 하루 5판, 이기면 🍪2 · 져도 🍪1!'],
 ['wgate','🚪 주간 보스 문이야. 금·토·일요일에 열려서 이번 주 보스와 혼자 싸울 수 있어. 잡으면 🏅 뱃지, 기록은 랭킹에 올라가.'],
 ['mgate','🚪 월간 보스 문이야. 1일부터 24일까지 열려서 이번 달 보스와 겨뤄. 잡으면 🏆 뱃지!'],
 ['raid','🏰 망루 성이야. 매달 25일부터 말일까지 큰 보스와 혼자 겨루는 월말 레이드가 열려. 깨면 레어 펫 알을 줘! 이벤트 소식도 여기서 참여해.'],
 ['moon','🌙 달빛도서관이야. 문제를 풀고 책을 읽으면 빛이 모이고 ⚡게이지도 채울 수 있어.'],
 ['post','🕊️ 깃털 우체국이야. 별빛 마스터의 편지를 받고, 친구에게 응원 쪽지를 하루 3통 보낼 수 있어.'],
 ['rank','🏃 달리기 광장에선 반 친구들과 점수 달리기를 해. 이번 주 순위와 지난주 시상대를 볼 수 있어.']];
let TOUR=null;
let GROUND=null,BLOCK=null,PROPS=null;
function onRoad(tx,ty){return ROADS.some(([x,y,w,h])=>tx>=x&&tx<x+w&&ty>=y&&ty<y+h)||(Math.hypot(tx+.5-PLAZA[0],ty+.5-PLAZA[1])<PLAZA[2])||(!NGT&&tx>=5&&tx<7&&ty<10)}
function buildGround(){const R=rng(1227),[c,g]=cv(WW,WH);const {px,rect,ell}=kit(g);const snow=SNOW();
  /* 풀밭: 큰 얼룩(밝은 곳·그늘) + 풀잎 + 꽃무리 */
  const nz=(x,y)=>Math.sin(x*.045+Math.sin(y*.03)*2)*Math.cos(y*.05+x*.01)+Math.sin((x+y)*.021)*.6;
  const GR=['#7FB85E','#8BC266','#97CB70','#A3D37A'];
  for(let y=0;y<WH;y+=2)for(let x=0;x<WW;x+=2){const v=nz(x,y)+(((x>>1)+(y>>1))%2?.12:0);g.fillStyle=GR[v<-.6?0:v<.1?1:v<.8?2:3];g.fillRect(x,y,2,2)}
  for(let i=0;i<COLS*ROWS*3;i++){const x=R()*WW|0,y=R()*WH|0,d=nz(x,y)<0;px(x,y,d?'#6CA650':'#79B45A');px(x+1,y-1,d?'#6CA650':'#79B45A');px(x+2,y,d?'#7DB85C':'#B2DC88')}
  for(let i=0;i<70;i++){const x=R()*WW|0,y=R()*WH|0,col=['#FFFFFF','#FFE27A','#F7A8C4','#C9B4F5'][R()*4|0];for(let k=0;k<4+R()*4;k++){const fx=x+(R()*10|0)-5,fy=y+(R()*6|0)-3;px(fx,fy+1,'#5E9A46');px(fx,fy,col);px(fx+1,fy,col);px(fx,fy-1,col);px(fx-1,fy,col);px(fx,fy,'#FFF3A8')}}
  if(snow)for(let i=0;i<COLS*ROWS*.5;i++){const x=R()*WW|0,y=R()*WH|0;rect(x,y,3+R()*4|0,2,'#EEF5FC');rect(x+1,y-1,2,1,'#FFFFFF')}
  /* 흙길: 가장자리 그늘 + 자갈 + 풀이 살짝 덮은 테두리 */
  const RD=['#E6C48E','#DDB981','#EDD1A0'];
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){if(!onRoad(tx,ty))continue;for(let y=0;y<T;y+=2)for(let x=0;x<T;x+=2){g.fillStyle=RD[((tx*T+x)*7+(ty*T+y)*3)%5===0?1:((tx*T+x+ty*T+y)%9===0?2:0)];g.fillRect(tx*T+x,ty*T+y,2,2)}
    for(let i=0;i<3;i++){const x=tx*T+2+R()*12,y=ty*T+2+R()*12;px(x,y,'#C9A571');px(x+1,y,'#F6E2BC');px(x,y+1,'#B8925E')}}
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){if(!onRoad(tx,ty))continue;
    [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{if(onRoad(tx+dx,ty+dy))return;for(let i=0;i<T;i++){const j=(i*7+tx*3+ty*5)%4===0?2:(i%3===0?1:0);
      if(dx===0){const y0=dy<0?ty*T:ty*T+T-1;g.fillStyle='rgba(120,80,40,.22)';g.fillRect(tx*T+i,dy<0?y0+1+j:y0-2-j,1,2);g.fillStyle=dy<0?'#86BF62':'#7AB458';g.fillRect(tx*T+i,dy<0?y0:y0-j,1,1+j)}
      else{const x0=dx<0?tx*T:tx*T+T-1;g.fillStyle='rgba(120,80,40,.22)';g.fillRect(dx<0?x0+1+j:x0-2-j,ty*T+i,2,1);g.fillStyle='#82BB5F';g.fillRect(dx<0?x0:x0-j,ty*T+i,1+j,1)}}})}
  /* 광장: 동심원 돌바닥 + 가운데 별 모자이크 */
  {const cx=PLAZA[0]*T,cy=PLAZA[1]*T,r=PLAZA[2]*T;
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d>r)continue;const ring=Math.floor(d/6),a=Math.atan2(y,x),seg=Math.floor((a+Math.PI)*(ring*2+4)/(2*Math.PI)+ring*.5);
      const edgeR=(d%6)<1,edgeA=Math.abs(((a+Math.PI)*(ring*2+4)/(2*Math.PI)+ring*.5)%1)<.08*(6/(d+1))*6;let col=(seg+ring)%3===0?'#E9E1D3':(seg+ring)%3===1?'#F1EBDF':'#E3DACA';
      if(edgeR||edgeA)col='#CBBFAE';if(d>r-2)col='#B9AC98';g.fillStyle=col;g.fillRect(cx+x,cy+y,1,1)}
    for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;for(let k=0;k<9;k++){const x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k,w=Math.max(0,3-k/3)|0;rect(x-w,y-w,w*2+1,w*2+1,k<3?'#F2C14E':'#E7799C')}}ell(cx,cy,2,2,'#FFF3B0')}
  /* 연못: 돌 테두리 + 연잎 + 반짝임 */
  {const [x,y,rx,ry]=POND,X=x*T,Y=y*T,RX=rx*T,RY=ry*T;
    for(let i=0;i<40;i++){const a=i/40*Math.PI*2;ell(X+Math.cos(a)*(RX+1),Y+Math.sin(a)*(RY+1),3,2,'#9C9486');ell(X+Math.cos(a)*(RX+1)-1,Y+Math.sin(a)*(RY+1)-1,2,1,i%3?'#CFC7B8':'#E6DFD2')}
    ell(X,Y,RX,RY,snow?'#9CC9E4':'#3F8FC2');ell(X,Y-2,RX-3,RY-4,snow?'#BFE3F5':'#5AAEDF');ell(X-6,Y-6,RX-14,RY-12,snow?'#D6EEF9':'#7CC6EE');
    for(let i=0;i<14;i++)rect(X-30+R()*60,Y-12+R()*24,2+R()*3,1,'#D8F3FF');
    [[-18,4],[16,-6],[4,8]].forEach(([dx,dy])=>{ell(X+dx,Y+dy,4,2,'#5FA34E');ell(X+dx-1,Y+dy-1,3,1,'#7DC06A');px(X+dx+2,Y+dy,'#3F8FC2')});px(X+16,Y-8,'#F7A8C4');px(X+17,Y-8,'#FFFFFF')}
  /* 달리기 트랙 */
  {const cx=15*T,cy=36.6*T;ell(cx,cy,93,31,'#B85A55');ell(cx,cy,91,29,'#D9736B');ell(cx,cy-1,90,27,'#E3837A');for(const k of [.92,.84,.76]){ell(cx,cy,Math.round(90*k),Math.round(28*k),'#F4E9E4');ell(cx,cy,Math.round(90*k)-1,Math.round(28*k)-1,'#E3837A')}ell(cx,cy,66,12,'#B85A55');ell(cx,cy,65,11,'#8BC266');ell(cx,cy-1,62,9,'#97CB70')}
  /* 숲 쪽 그늘 (달빛 문 뒤) */
  for(let ty=0;ty<6;ty++)for(let tx=21;tx<30;tx++){g.fillStyle='rgba(60,40,120,.16)';g.fillRect(tx*T,ty*T,T,T)}
  try{const rc=A().S.char.color;if(rc)theme(c,rc)}catch(e){}
  return c}
function buildWorld(){BLOCK=Array.from({length:ROWS},()=>Array(COLS).fill(0));const R=rng(4242);PROPS=[];
  BUILD.forEach(b=>{const [x,y,w,h]=b.foot;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(BLOCK[j])BLOCK[j][i]=1});
  for(let j=Math.floor(POND[1]-POND[3]);j<=Math.ceil(POND[1]+POND[3])-1;j++)for(let i=Math.floor(POND[0]-POND[2]);i<Math.ceil(POND[0]+POND[2]);i++)BLOCK[j][i]=1;
  const busy=(tx,ty)=>onRoad(tx,ty)||BLOCK[ty][tx]||BUILD.some(b=>Math.abs(tx+.5-b.door[0])<2&&Math.abs(ty+.5-b.door[1])<2)||(ty>=33&&tx>=8&&tx<=22);
  const tree=(tx,ty,k)=>{PROPS.push({s:k,x:tx*T+8,y:ty*T+15,tree:1,d:Math.min(tx,ty,COLS-1-tx,ROWS-1-ty),cr:Math.hypot(COLS-1-tx,ty)});BLOCK[ty][tx]=1};
  for(let tx=0;tx<COLS;tx++){if(NGT||!(tx>=5&&tx<7))tree(tx,0,'pine');tree(tx,ROWS-1,'pine')}
  for(let ty=1;ty<ROWS-1;ty++){tree(0,ty,'pine');tree(COLS-1,ty,'pine')}
  for(let ty=1;ty<ROWS-1;ty++)for(let tx=1;tx<COLS-1;tx++){if(busy(tx,ty))continue;/* 심플: 가장자리 한 줄 + 안쪽엔 드문드문 */const near=PX?(tx<3||tx>26||ty<3||ty>ROWS-4):tx<2||tx>27||ty<2;if(R()<(near?(PX?.7:.35):(PX?.05:.035))){const k=R();tree(tx,ty,near?(PX&&R()<.25?'pinePink':'pine'):k<.6?'round':'roundPink')}
    else if(R()<.012)PROPS.push({s:R()<.6?'flowers':'bush',x:tx*T+8,y:ty*T+12})}
  /* 별빛 마스터 앞은 비워 둬요: 마스터를 덮는 나무·덤불은 빼고 그 칸은 걸을 수 있게 */
  PROPS=PROPS.filter(p=>{if(Math.abs(p.x-MASTER[0]*T)>=30||p.y<MASTER[1]*T||p.y>=MASTER[1]*T+44)return true;if(p.tree)BLOCK[Math.floor(p.y/T)][Math.floor(p.x/T)]=0;return false});
  [[13,12],[17,12],[13,20],[17,20]].forEach(([x,y])=>{PROPS.push({s:'lamp',x:x*T+8,y:y*T+14,lamp:1});BLOCK[y][x]=1});
  [[10,18]].forEach(([x,y])=>{PROPS.push({s:'bench',x:x*T+8,y:y*T+10})});
  if(!NGT)for(let i=19;i<27;i++)if(!BLOCK[29][i]&&i!==23){PROPS.push({s:'fence',x:i*T+8,y:29*T+13})}
  BUILD.forEach(b=>PROPS.push({s:b.spr,x:b.x*T,y:b.y*T,b}))}
function walk(tx,ty){return tx>=0&&ty>=0&&tx<COLS&&ty<ROWS&&!BLOCK[ty][tx]}
function path(sx,sy,ex,ey){const s=[Math.floor(sx/T),Math.floor(sy/T)],e=[Math.floor(ex/T),Math.floor(ey/T)];if(!walk(e[0],e[1]))return null;
  const key=(x,y)=>y*COLS+x,open=[[s[0],s[1]]],came={},gS={[key(...s)]:0};const h=(x,y)=>Math.hypot(x-e[0],y-e[1]);let n=0;
  while(open.length&&n++<3000){open.sort((a,b)=>(gS[key(...a)]+h(...a))-(gS[key(...b)]+h(...b)));const [x,y]=open.shift();if(x===e[0]&&y===e[1]){const out=[[ex,ey]];let k=key(x,y);while(came[k]!=null){const p=came[k];k=p;out.unshift([(p%COLS)*T+8,Math.floor(p/COLS)*T+8])}out.shift();return out}
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy;if(!walk(nx,ny))continue;if(dx&&dy&&(!walk(x+dx,y)||!walk(x,y+dy)))continue;const ng=gS[key(x,y)]+(dx&&dy?1.41:1)+(onRoad(nx,ny)?0:.25);
      if(gS[key(nx,ny)]==null||ng<gS[key(nx,ny)]){gS[key(nx,ny)]=ng;came[key(nx,ny)]=key(x,y);if(!open.some(p=>p[0]===nx&&p[1]===ny))open.push([nx,ny])}}}return null}

/* ---------- 캐릭터 걷기 스프라이트 시트 (4방향 × 3장) ---------- */
const CHAR={};
function charSheet(c){const k=[c.animal,c.color,c.job,c.wear&&JSON.stringify(c.wear)].join('|');if(CHAR[k])return CHAR[k];
  if(SK.heroArt)SK.heroArt(c);const base=SK.heroCanvas(c.animal,c.color,c.job,1,c.wear&&typeof c.wear==='object'?[c.wear.hat,c.wear.arm].filter(x=>x&&SK.WEAR&&SK.WEAR[x]).join(','):'');const w=base.width,h=base.height;
  const [sh,g]=cv(w*3,(h+1)*4);
  for(let d=0;d<4;d++)for(let f=0;f<3;f++){const ox=f*w,oy=d*(h+1);g.save();if(d===1){g.translate(ox+w,oy);g.scale(-1,1);g.drawImage(base,0,0)}else g.drawImage(base,ox,oy);g.restore();
    if(f){/* 다리 번갈아: 아래 3줄을 옆으로 한 칸 */const leg=g.getImageData(ox,oy+h-3,w,3);g.clearRect(ox,oy+h-3,w,3);const half=Math.floor(w/2);const L=g.createImageData(w,3);
      for(let y=0;y<3;y++)for(let x=0;x<w;x++){const sx=x<half?x+(f===1?1:0):x-(f===2?1:0),si=(y*w+Math.max(0,Math.min(w-1,sx)))*4,di=(y*w+x)*4;for(let q=0;q<4;q++)L.data[di+q]=leg.data[si+q]}g.putImageData(L,ox,oy+h-3+(f===1?0:0))}
    if(d===3){/* 뒷모습: 얼굴을 머리색으로 덮어요 */const id=g.getImageData(ox,oy,w,h);const D=id.data;const hair=[D[(1*w+7)*4],D[(1*w+7)*4+1],D[(1*w+7)*4+2]];for(let y=3;y<9;y++)for(let x=3;x<w-3;x++){const i=(y*w+x)*4;if(D[i+3]>0&&(D[i]<80&&D[i+1]<80||D[i]>200&&D[i+1]<170&&D[i+2]>150)){D[i]=hair[0];D[i+1]=hair[1];D[i+2]=hair[2]}}g.putImageData(id,ox,oy)}}
  return CHAR[k]={sh,w,h,c}}
function petSt(P){try{const a=A();if(a.P2&&a.P2())return a.p2Of(P).es||P.stage}catch(e){}return P.stage}
function petSheet(id){const k='pet_'+id;if(CHAR[k])return CHAR[k];const c=SK.sprCanvas(k,1);return CHAR[k]={c}}
function sprC(k){const key='spr_'+k;if(CHAR[key])return CHAR[key];return CHAR[key]=SK.sprCanvas(k,1)}

/* ---------- 마을 화면 ---------- */
let RUN=null;
V.renderTown=function(){ngTown();if(V.loadNews)V.loadNews();const a=A(),S=a.S,v=V.st(),t=a.TODAY(),c=V.todo();if(c.on&&!(v.seen[t]&&v.seen[t].c)){v.seen[t]=Object.assign(v.seen[t]||{},{c:1})}
  const ms=a.monthScoreRaw(),nx=c.next;
  a.scr.innerHTML=`<div class="vtown"><div class="vhud"><div class="vnm">${E(S.char.name)}<small>햇살 마을 · ${Number(t.slice(5,7))}월 ${ms}점</small></div>
    <div class="vres"><span title="궁극기 게이지">⚡${S.gauge||0}%</span><span>🍪 ${typeof a.cookies==='function'?a.cookies():''}</span></div></div>
   <div class="vworld" id="vworld"><canvas id="vcv"></canvas><div class="vtalk" id="vtalk" hidden></div>
    <div class="vjoy" id="vjoy"><i></i></div><button class="venter${PX?' px':''}" id="venter" type="button" hidden><b>들어가기</b><small></small></button>${PX?`<div class="vstat2"><b>${E(S.char.name)}</b>${NGT?`<br>⭐ ${ms}`:` · ${Number(t.slice(5,7))}월 ${ms}점<br>⚡ ${S.gauge||0}%`} · 🍪 ${typeof a.cookies==='function'?a.cookies():''}</div>`:''}${V.mail?'<button class="vmail" id="vmail" type="button"></button>':''}</div>
   ${NGT?`<div class="ngquick vnext0">${SK.NG.quick.map(([k,ic,n])=>`<button type="button" data-q="${k}"><i>${ic}</i>${n}</button>`).join('')}</div>`:c.on?(nx?`<button class="vnext" type="button" id="vnext"><small>${c.why==='new'?'처음 며칠은 이 버튼만 따라와요':'다시 왔구나! 버튼만 따라와요'} · ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</small><b>다음 ▶ ${nx.ic} ${E(nx.n)}</b></button>`:`<div class="vnext done"><b>🎉 오늘 할 일 끝! 내일 또 만나</b></div>`)
     :`<button class="vnext lite" type="button" id="vboard"><b>🪧 오늘 할 일 ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</b><small>${nx?'다음: '+nx.ic+' '+E(nx.n)+((nx.k==='check'||nx.k==='emo'||nx.k==='adv')?' · 누르면 바로 열려요 ▶':' · 노란 화살표를 따라가요'):'다 했어요! 모험 길에서 더 놀 수 있어요'}</small></button>`}</div>`;
  if(PX){const was=document.body.classList.contains('vfull');document.body.classList.add('vfull');if(!was&&window.SK_FIT)window.SK_FIT()}
  /* 화면 높이에 맞춰 마을 창을 꽉 채워요 (아래 버튼·탭은 보이게). 픽셀 모드는 CSS(body.vfull)가 늘 맞춰요: 한 번 재는 방식은 주소창이 나타나면 아래 버튼이 가려졌어요 (12/30) */
  if(!PX){const w=a.scr.querySelector('#vworld'),nb=a.scr.querySelector('.vnext,.ngquick'),nav=document.querySelector('.nav,.tabs');if(w){const top=w.getBoundingClientRect().top,bot=nav&&nav.getBoundingClientRect().top>top?nav.getBoundingClientRect().top:window.innerHeight;const sc=(w.getBoundingClientRect().width/(w.offsetWidth||1))||1,h=Math.round((bot-top-(nb?nb.getBoundingClientRect().height+16*sc:12*sc))/sc);if(h>380)w.style.height=Math.min(h,1100)+'px'}}
  {const q=a.scr.querySelector('#vquest');if(q)q.onclick=()=>q.classList.toggle('open')}
  start(c);if(V.mail)V.mail();
  a.scr.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>enter(b.dataset.q));
  const nb=a.scr.querySelector('#vnext');if(nb&&nx)nb.onclick=()=>{V.snd('confirm');const k=stepBuilding(nx.k);goTo(k,true)};
  const bb=a.scr.querySelector('#vboard');if(bb)bb.onclick=()=>{V.snd('confirm');if(nx&&(nx.k==='check'||nx.k==='emo'||nx.k==='adv')){V.lastAt='board';nx.go();a.render();window.scrollTo&&window.scrollTo(0,0)}else goTo('board',true)};
  if(!v.hello){v.hello=1;setTimeout(()=>V.intro(ms,go=>{if(go&&TOUR)TOUR()}),300)}
  else if(!NGT)nightAsk(c)};
/* 🌙 밤 5초 체크 (UX 12/18): 밤 9시 반 이후 마을에 왔는데 아직 공부 체크가 없으면, 걷기 전에 바로 체크할지 한 번 물어봐요 (하루 1번) */
function nightAsk(c){const a=A(),t=a.TODAY(),h=SK.seoulHour?SK.seoulHour():new Date().getHours(),m=new Date().getMinutes(),v=V.st();
  if(!c||!c.next||c.next.k!=='check'||(SK.closed&&SK.closed())||(h<21||(h===21&&m<30))||(v.night===t)||document.querySelector('.sheet,.modal'))return;
  v.night=t;if(a.save)a.save();
  const sh=document.createElement('div');sh.className='sheet nightq';
  sh.innerHTML=`<div class="in" role="dialog" aria-label="밤 체크"><div class="big">🌙</div><h2>늦은 밤이야! 바로 체크할까?</h2><p class="small">오늘 한 공부만 톡톡 누르면 끝! 마을 구경은 그다음에 해도 돼요. (밤 12시 마감)</p>
   <button class="btn" id="nq1">📋 바로 공부 체크하기</button><button class="btn ghost" id="nq0" style="margin-top:6px">마을 먼저 둘러볼래요</button></div>`;
  a.phone.appendChild(sh);sh.querySelector('#nq0').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
  sh.querySelector('#nq1').onclick=()=>{sh.remove();V.snd('confirm');a.UI.tab='today';a.render();window.scrollTo&&window.scrollTo(0,0)}}
function stepBuilding(k){return {check:'board',emo:'board',pet:'pet',post:'post',adv:'adv'}[k]||'board'}
function enter(k){const a=A();if(NGT&&k==='board'){V.lastAt=k;V.snd('confirm');return V.news()}if(NGT&&k==='home'){V.lastAt=k;V.snd('confirm');a.UI.tab='me';a.render();window.scrollTo&&window.scrollTo(0,0);return}if(NGT&&!SK.NG.TOWN.includes(k))k='raid';const map={adv:'adv',raid:'raid',boss:'boss',pet:'pet',home:'me',rank:'rank'};V.lastAt=k;V.snd('confirm');
  if(k==='board'){const c=V.todo();if(c.on&&c.next&&(c.next.k==='check'||c.next.k==='emo')){c.next.go();a.render();window.scrollTo&&window.scrollTo(0,0);return}return V.board()}
  if(k==='news'&&V.news){V.news();return}
  if(k==='home'&&V.home){V.home();return}
  if(V.BLD){if(k==='boss'&&V.arena)return V.arena();if(k==='raid'&&V.castle)return V.castle();if(k==='post'&&V.post2)return V.post2();
    if(k==='wgate'||k==='mgate'){const G_=V.gates()[k[0]];if(!G_.open){a.toast('🔒 '+(k==='wgate'?'주간':'월간')+' 보스 문은 '+G_.txt);return}a.UI.tab='boss';a.UI.bv='solo';a.render();return}}
  if(k==='post'){if(a.mlAll().length)a.mlOpen(true);else a.toast('📮 아직 편지가 없어요. 별빛 마스터의 편지를 기다려 봐요!');return}
  if(k==='moon'){location.href='library/?from=village&v='+encodeURIComponent(window.RR_VERSION||'');return}
  a.UI.tab=map[k];a.render();window.scrollTo&&window.scrollTo(0,0)}
V.go=function(k){enter(k)};
/* 기사단 소식판 그림: 햇살 임무 게시판 그림을 남색 지붕 + 금빛 깃발로 (내 캐릭터 색과 상관없이 늘 같은 색) */
function newsSpr(im){if(!im)return null;const [c,g]=cv(im.width,im.height);g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const [h,s,l]=hsl(a[i],a[i+1],a[i+2]);if(s<.22||(h>15&&h<60))continue;const [r,gg,b]=rgb(225,Math.min(.7,s),Math.max(.18,l*.85));a[i]=r;a[i+1]=gg;a[i+2]=b}
  g.putImageData(d,0,0);const k=c.width/(WI(im)||c.width),fx=Math.round(c.width*.5),fy=0;g.fillStyle='#5B3A1E';g.fillRect(fx,fy,Math.max(1,Math.round(k)),Math.round(9*k));
  g.fillStyle='#F2C14E';g.fillRect(fx+Math.max(1,Math.round(k)),fy,Math.round(7*k),Math.round(5*k));g.fillStyle='#E2453C';g.fillRect(fx+Math.round(3*k),fy+Math.round(k),Math.round(2*k),Math.round(2*k));
  c.ww=im.ww;c.wh=im.wh;c.hi=im.hi;return c}
let goTo=()=>{};

/* 꾸벅 나무: 잿빛 보랏빛으로 잠든 나무 그림 */
function sleepy(k){const key=k+'_z';if(SHEET[key])return SHEET[key];const im=SHEET[k];if(!im)return null;const [c,g]=cv(im.width,im.height);g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const l=.3*a[i]+.59*a[i+1]+.11*a[i+2];a[i]=l*.78+40;a[i+1]=l*.74+36;a[i+2]=l*.86+52}g.putImageData(d,0,0);c.ww=im.ww;c.wh=im.wh;c.hi=im.hi;return SHEET[key]=c}
/* 그늘 단계 → 보이는 단계: 빛 1이면 반쯤 걷히고, 빛 2부터는 모두 걷혀요 */
function shadeView(sh){if(!sh)return {eff:0,light:0,stage:0,n:0};const st=sh.stage||0,li=sh.light||0;const eff=li>=2?0:li===1?(st>=3?2:st>=1?1:0):st;return {eff,light:li,stage:st,n:sh.n||0,c:sh.c||0}}
function sleepSet(eff){const out=new Set();if(!eff||!PROPS)return out;const tr=PROPS.filter(p=>p.tree);
  if(eff===1)tr.filter(p=>p.d===0).sort((p,q)=>p.cr-q.cr).slice(0,2).forEach(p=>out.add(p));else{const lim=eff===2?0:eff===3?1:3;tr.forEach(p=>{if(p.d<=lim)out.add(p)})}return out}
V.shadeView=shadeView;
function ensure(S){if(!SHEET||SHEET.roof!==S.char.color||SHEET.gv!==GV){SHEET=GV?gptSheet(S.char.color):buildSheet(S.char.color);if(PX&&GV){const sv=SHEET;SHEET=pxSheet(sv)}SHEET.news=newsSpr(SHEET.board);if(V.BLD&&V.gates){const G_=V.gates();SHEET.gateW=gateSprite('#8B5CF6',G_.w.open);SHEET.gateM=gateSprite('#E2453C',G_.m.open)}SHEET.roof=S.char.color;SHEET.gv=GV;GROUND=null}
  if(!GROUND){GROUND=PX&&GV?pxGround():GV?gptGround():buildGround();buildWorld()}}
function start(course){const a=A(),S=a.S;if(RUN)RUN.stop();
  ensure(S)
  const wrap=document.getElementById('vworld'),c=document.getElementById('vcv'),g=c.getContext('2d');
  const ent=document.getElementById('venter'),talk=document.getElementById('vtalk'),joy=document.getElementById('vjoy');
  const startAt=V.lastAt?BUILD.find(b=>b.k===V.lastAt):null;
  const me={x:startAt?startAt.door[0]*T:15*T,y:startAt?startAt.door[1]*T+4:19.6*T,dir:0,f:0,ft:0,path:null,goal:null,trail:[]};
  const sheet=charSheet(S.char),P=a.partner&&a.partner();
  const HR=SK.seoulHour?SK.seoulHour():new Date().getHours(),night=HR>=19||HR<6,rest=HR>=23||HR<5;
  const SHV=shadeView(a.shade&&a.shade()),SLEEP=sleepSet(SHV.eff),home=BUILD.find(b=>b.k==='home');
  const imp=SHV.eff>=3?{x:26.4*T,y:22.6*T}:null;
  /* 반 친구 (캐릭터 이름만) */
  const friends=[];try{(a.roster?a.roster():[]).filter(p=>p.id!==a.UID&&p.id!=='me'&&p.d&&p.d.char).slice(0,6).forEach((p,i)=>{const sp=(NGT?[[8,22],[22,22],[15,25],[19,22],[15,23],[16,11]]:[[6,22],[24,22],[10,32],[20,32],[15,24],[15,11]])[i];friends.push({c:p.d.char,n:p.d.char.name,x:sp[0]*T+8,y:sp[1]*T+8,dir:0,f:0,ft:0,path:null,wait:1+Math.random()*3,sh:charSheet(p.d.char)})})}catch(e){}
  const master={x:MASTER[0]*T,y:MASTER[1]*T,n:SK.MASTER.name};
  const arrowK=!NGT&&course.next?stepBuilding(course.next.k):null;
  let camF=null,tourOn=false,tourK=null,W=0,H=0,Z=2,DPR=1,camX=0,camY=0,near=null,run=true,last=performance.now(),jv=null,talkT=0;
  let SC=1;function size(){const r=wrap.getBoundingClientRect();W=wrap.clientWidth||r.width;H=wrap.clientHeight||r.height;SC=(r.width/W)||1;DPR=Math.min(2,window.devicePixelRatio||1)*Math.max(1,SC);c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+'px';c.style.height=H+'px';Z=Math.max(1.6,Math.min(H/13,W/11)/T)}
  size();const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(wrap);
  function say(txt,ms){if(camF)return;talk.innerHTML=`<b>${E(SK.MASTER.name)}</b>${E(txt)}`;talk.hidden=false;talkT=performance.now()+(ms||5000)}
  TOUR=function(){let i=0;const L=V.tourLines.filter(([k])=>BUILD.some(x=>x.k===k));tourOn=true;me.path=null;joy.style.visibility='hidden';ent.hidden=true;
    const show=()=>{const [k,txt]=L[i],b=BUILD.find(x=>x.k===k),im=SHEET[b.spr];camF=[b.x*T,b.y*T-HI(im)/2+10];tourK=k;V.snd('click');
      talk.innerHTML=`<b>${E(SK.MASTER.name)} · ${E(b.n)} <span style="float:right;color:#A08C7A">${i+1}/${L.length}</span></b>${E(V.fill(txt))}<div class="vtnav"><button type="button" data-x>그만 보기</button><button type="button" data-n>${i===L.length-1?'끝! 🏮':'다음 ▶'}</button></div>`;
      talk.hidden=false;talkT=0;talk.querySelector('[data-n]').onclick=()=>{i++;if(i<L.length)show();else fin()};talk.querySelector('[data-x]').onclick=fin};
    const fin=()=>{camF=null;tourK=null;joy.style.visibility='';talk.hidden=true;say(NGT?'자, 이제 아래 🌟 오늘에서 첫 체크를 해 보자!':course.next?`자, 이제 노란 화살표를 따라 첫 등불을 켜 보자! 다음은 "${course.next.n}"!`:'오늘도 멋졌어! 마을을 마음껏 둘러봐.',6000)};show()};
  goTo=function(k,auto){const b=BUILD.find(x=>x.k===k);if(!b)return;const p=path(me.x,me.y,b.door[0]*T,b.door[1]*T+4);if(p){me.path=p;me.goal=k;me.auto=!!auto}else{me.goal=k}};
  /* 첫 인사 */
  {const nx=course.next,ST=V.shadeTalk||{stage:[],light:[]};const l1=nx&&NGT?`오늘은 "${nx.n}"가 남았어. 아래 🌟 오늘에서 바로 할 수 있어.`:nx?(course.on?`${a.S.char.name}, 노란 화살표를 따라가 봐. 다음은 "${nx.n}"!`:`오늘은 "${nx.n}"부터 해 볼까? 노란 화살표가 있는 곳이야.`):NGT?'오늘 할 일을 다 했네! 최고야! 펫 둥지나 망루 성에 들러 볼까?':'오늘 할 일을 다 했네! 최고야! 모험 길에서 더 놀아도 좋아.';
    /* 그늘·빛 한마디 (밤 11시~새벽 5시엔 쉼 시간 문구만) */
    let l0='';if(rest)l0=ST.rest||'';else if(SHV.light===3)l0=ST.light[3];else if(SHV.light>=1&&SHV.n>=3&&SHV.c===1)l0=ST.back;else if(SHV.light>=1&&SHV.stage>0)l0=ST.light[SHV.light];else if(SHV.light===0)l0=ST.stage[SHV.stage]||'';
    l0=l0?V.fill(l0):'';if(l0){setTimeout(()=>say(l0,4500),400);setTimeout(()=>say(l1,6000),5200)}else setTimeout(()=>say(l1,6000),400)}
  /* 톡 이동 */
  c.addEventListener('pointerdown',e=>{if(e.target!==c)return;const r=c.getBoundingClientRect(),wx=(e.clientX-r.left)/SC/Z+camX,wy=(e.clientY-r.top)/SC/Z+camY;
    if(imp&&Math.hypot(wx-imp.x,wy-(imp.y-8))<14){V.snd('click');say('그늘 졸개가 하품을 해요. 공부 체크 한 번이면 반쯤, 두 번이면 그늘이 모두 걷혀요.');return}
    if(Math.hypot(wx-master.x,wy-(master.y-15))<18){V.snd('click');const nx=V.todo().next;say(nx?`다음은 ${nx.ic} ${nx.n}! ${nx.sub}`:'오늘도 멋졌어! 내일 또 만나자.');return}
    const hit=PROPS.filter(p=>p.b).map(p=>p.b).find(b=>{const im=SHEET[b.spr];return wx>b.x*T-WI(im)/2&&wx<b.x*T+WI(im)/2&&wy>b.y*T-HI(im)&&wy<b.y*T+4});
    if(hit){if(near===hit.k){enter(hit.k);return}goTo(hit.k,false);return}
    let tx=Math.floor(wx/T),ty=Math.floor(wy/T);if(!walk(tx,ty))return;const p=path(me.x,me.y,wx,wy);if(p){me.path=p;me.goal=null}});
  /* 조이스틱 */
  {const knob=joy.querySelector('i');let id=null,cx=0,cy=0;joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e)});
    const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),m=30;if(d>m){dx=dx/d*m;dy=dy/d*m}knob.style.transform=`translate(${dx}px,${dy}px)`;jv=d>6?[dx/m,dy/m]:null;if(jv){me.path=null;me.goal=null}};
    joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==id)return;id=null;jv=null;knob.style.transform=''};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up)}
  /* 키보드 (태블릿·PC) */
  const keys={};const kd=e=>{if(!document.getElementById('vcv'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys[e.key]=1;e.preventDefault()}if(e.key==='Enter'&&near)enter(near)},ku=e=>{delete keys[e.key]};addEventListener('keydown',kd);addEventListener('keyup',ku);
  ent.onclick=()=>{if(near)enter(near);else if(PX)say('건물 문 앞에 서면 들어갈 수 있어!',2200)};
  function move(o,dx,dy,dt,sp){const nx=o.x+dx*sp*dt,ny=o.y+dy*sp*dt;const ok=(x,y)=>walk(Math.floor((x-4)/T),Math.floor(y/T))&&walk(Math.floor((x+4)/T),Math.floor(y/T));
    if(ok(nx,o.y))o.x=nx;if(ok(o.x,ny))o.y=ny;if(Math.abs(dx)>Math.abs(dy))o.dir=dx<0?1:2;else o.dir=dy<0?3:0;o.ft+=dt;if(o.ft>.14){o.ft=0;o.f=o.f===1?2:1}}
  function follow(o,dt,sp){if(!o.path||!o.path.length)return false;const [tx,ty]=o.path[0];const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<2){o.path.shift();return true}move(o,dx/d,dy/d,dt,sp);return true}
  function step(now){if(!run)return;if(!document.body.contains(c)){stop();return}const dt=Math.min(.05,(now-last)/1000);last=now;
    let moving=false;const kx=camF?0:(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=camF?0:(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
    if(camF){}else if(jv){move(me,jv[0],jv[1],dt,78);moving=true}else if(kx||ky){const d=Math.hypot(kx,ky);move(me,kx/d,ky/d,dt,78);moving=true;me.path=null}else moving=follow(me,dt,84);
    if(!moving)me.f=0;
    me.trail.push([me.x,me.y,me.dir]);if(me.trail.length>14)me.trail.shift();
    if(me.goal&&(!me.path||!me.path.length)){const b=BUILD.find(x=>x.k===me.goal);const g0=me.goal;me.goal=null;if(me.auto&&b){me.auto=false;setTimeout(()=>enter(g0),250)}}
    friends.forEach(f=>{if(follow(f,dt,40))return;f.f=0;f.wait-=dt;if(f.wait<0){f.wait=2+Math.random()*4;for(let i=0;i<8;i++){const tx=1+Math.floor(Math.random()*(COLS-2)),ty=8+Math.floor(Math.random()*24);if(walk(tx,ty)&&onRoad(tx,ty)){f.path=path(f.x,f.y,tx*T+8,ty*T+8);break}}}});
    near=null;let nd=1e9;if(!camF)BUILD.forEach(b=>{const d=Math.hypot(me.x-b.door[0]*T,me.y-(b.door[1]*T+4));if(d<T*1.6&&d<nd){nd=d;near=b.k}});
    if(near){const b=BUILD.find(x=>x.k===near);ent.hidden=false;ent.classList.remove('dim');ent.querySelector('small').textContent=(V.storyName&&V.storyName[b.k])||b.n}else if(PX&&!camF){ent.hidden=false;ent.classList.add('dim');ent.querySelector('small').textContent=''}else ent.hidden=true;
    if(talkT&&now>talkT&&!camF){talk.hidden=true;talkT=0}
    {const fx=camF?camF[0]:me.x,fy=camF?camF[1]:me.y,tx=Math.max(0,Math.min(WW-W/Z,fx-W/Z/2)),ty=Math.max(0,Math.min(WH-H/Z,fy-H/Z*(PX?.56:.5)));if(camF||tourOn){const k=Math.min(1,dt*4);camX+=(tx-camX)*k;camY+=(ty-camY)*k;if(!camF&&Math.abs(tx-camX)<1&&Math.abs(ty-camY)<1)tourOn=false}else{camX=tx;camY=ty}if(W/Z>WW)camX=(WW-W/Z)/2}
    draw(now);requestAnimationFrame(step)}
  function tag(x,y,txt,col,bd){g.font=`700 ${11*DPR}px sans-serif`;const w=g.measureText(txt).width+10*DPR,h=16*DPR;const X=Math.round(x-w/2),Y=Math.round(y);g.fillStyle=col||'rgba(43,29,22,.82)';round(X,Y,w,h,6*DPR);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(txt,X+5*DPR,Y+h/2+1);
    if(bd){g.font=`800 ${10*DPR}px sans-serif`;const bw=g.measureText(bd).width+8*DPR;g.fillStyle=bd==='✓'?'#2E7D32':'#E2453C';round(X+w-4*DPR,Y-6*DPR,bw,14*DPR,7*DPR);g.fillStyle='#fff';g.fillText(bd,X+w,Y+1*DPR)}}
  function round(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill()}
  function drawChar(o,sh){const fr=o.f||0,sx=fr*sh.w,sy=o.dir*(sh.h+1),s=Z*DPR*2;const X=Math.round((o.x-camX)*Z*DPR-sh.w*s/2),Y=Math.round((o.y-camY)*Z*DPR-sh.h*s+(fr?-1*DPR:0));
    g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse((o.x-camX)*Z*DPR,(o.y-camY)*Z*DPR,6*Z*DPR,2.2*Z*DPR,0,0,7);g.fill();
    const a=sh.c&&SK.heroArt(sh.c);if(a){if(o.dir===1)o.fl=1;else if(o.dir===2)o.fl=0;const k=Z*DPR*.62,n=performance.now();g.save();g.translate(Math.round((o.x-camX)*Z*DPR),Math.round((o.y-camY)*Z*DPR));if(o.fl)g.scale(-1,1);const f=fr?Math.floor(n/140)%4:Math.floor(n/520)%2;g.drawImage(a.im,f*a.w,fr?a.h:0,a.w,a.ft,-a.w*k/2,-a.ft*k,a.w*k,a.ft*k);SK.wearDraw(g,sh.c,a,f,fr?1:0,k);g.restore();return}
    g.drawImage(sh.sh,sx,sy,sh.w,sh.h,X,Y,sh.w*s,sh.h*s)}
  function draw(now){if(SHEET.gv!==GV)ensure(A().S);const gk=GROUND.k||1;g.imageSmoothingEnabled=gk>1;const s=Z*DPR;g.fillStyle='#93D174';g.fillRect(0,0,c.width,c.height);
    g.drawImage(GROUND,Math.round(camX)*gk,Math.round(camY)*gk,(Math.ceil(W/Z)+1)*gk,(Math.ceil(H/Z)+1)*gk,0,0,(Math.ceil(W/Z)+1)*s,(Math.ceil(H/Z)+1)*s);g.imageSmoothingEnabled=false;
    const list=PROPS.filter(p=>p.x>camX-80&&p.x<camX+W/Z+80&&p.y>camY-20&&p.y<camY+H/Z+130).map(p=>({y:p.y,p}));
    list.push({y:me.y,me:1});friends.forEach(f=>list.push({y:f.y,fr:f}));list.push({y:master.y,ma:1});
    if(P){const tr=me.trail[0]||[me.x,me.y];list.push({y:tr[1]-1,pet:[tr[0]+(me.fl?1:-1)*[19,22,25][Math.min(3,Math.max(1,petSt(P)))-1],tr[1]-1]})}
    if(imp)list.push({y:imp.y,imp:1});list.sort((a,b)=>a.y-b.y);
    list.forEach(it=>{if(it.p){const im=SLEEP.has(it.p)?sleepy(it.p.s):SHEET[it.p.s];if(!im)return;g.imageSmoothingEnabled=!!im.hi;g.drawImage(im,Math.round((it.p.x-camX-WI(im)/2)*s),Math.round((it.p.y-camY-HI(im))*s),WI(im)*s,HI(im)*s);g.imageSmoothingEnabled=false}
      else if(it.imp){const ai=SK.artIm('v_imp',128),im=ai||sprC('v_imp');const k=ai?s*18/ai.height:s*1.3;g.imageSmoothingEnabled=!!ai;g.drawImage(im,Math.round((imp.x-camX)*s-im.width*k/2),Math.round((imp.y-camY)*s-im.height*k+Math.sin(now/600)*2*DPR),im.width*k,im.height*k);g.imageSmoothingEnabled=false}
      else if(it.me)drawChar(me,sheet);else if(it.fr)drawChar(it.fr,it.fr.sh);
      else if(it.ma){const ai=SK.artIm('master',256),im=ai||sprC(SK.MASTER.spr||'master');const k=ai?s*32/ai.height:s*1.2;g.imageSmoothingEnabled=!!ai;g.drawImage(im,Math.round((master.x-camX)*s-im.width*k/2),Math.round((master.y-camY)*s-im.height*k+Math.sin(now/400)*DPR),im.width*k,im.height*k);g.imageSmoothingEnabled=false}
      else if(it.pet){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse((it.pet[0]-camX)*s,(it.pet[1]-camY)*s,5*s,1.9*s,0,0,7);g.fill();const fr=SK.petFrame(P.id,petSt(P),me.f?'walk':HR>=22||HR<6?'sleep':'idle',now);if(fr){const k=s*.62,x=Math.round((it.pet[0]-camX)*s),y=Math.round((it.pet[1]-camY)*s);g.save();g.translate(x,y);if(me.x<it.pet[0])g.scale(-1,1);g.drawImage(fr.im,fr.x,fr.y,fr.w,fr.h,-fr.w*k/2,-fr.ft*k,fr.w*k,fr.h*k);g.restore();return}const im=petSheet(P.id).c;const k=s*.9;g.drawImage(im,Math.round((it.pet[0]-camX)*s-im.width*k/2),Math.round((it.pet[1]-camY)*s-im.height*k+Math.abs(Math.sin(now/180))*-2*DPR),im.width*k,im.height*k)}});
    /* 그늘 안개 (마을 가장자리에서 안쪽으로) · 꾸벅 나무 z */
    {const fa=[SHV.light===0?.07:0,.05,.15,.22,.32][SHV.eff],fw=[26,26,34,52,90][SHV.eff];if(fa>0){const x0=-camX*s,y0=-camY*s,ww=WW*s,hh=WH*s,f=fw*s,col=SHV.eff?'150,140,175':'245,245,255';
      [[x0,y0,x0+f,y0,x0,y0,f,hh],[x0+ww,y0,x0+ww-f,y0,x0+ww-f,y0,f,hh],[x0,y0,x0,y0+f,x0,y0,ww,f],[x0,y0+hh,x0,y0+hh-f,x0,y0+hh-f,ww,f]].forEach(([a1,b1,a2,b2,rx,ry,rw,rh])=>{const gr=g.createLinearGradient(a1,b1,a2,b2);gr.addColorStop(0,`rgba(${col},${fa})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(rx,ry,rw,rh)})}
     if(SLEEP.size){g.font=`800 ${8*DPR}px sans-serif`;g.fillStyle='rgba(90,80,130,.85)';SLEEP.forEach(p=>{const ph=(now/900+p.x*.13)%1;if(ph>.6)return;const x=(p.x-camX+4)*s,y=(p.y-camY-30-ph*8)*s;if(x<-20||y<-20||x>c.width+20||y>c.height+20)return;g.globalAlpha=1-ph/.6;g.fillText('z',x,y);g.globalAlpha=1})}}
    /* 수호의 빛: 내 집에서 금빛 고리가 퍼져요 */
    if(SHV.light===3&&home){const hx=(home.x*T-camX)*s,hy=(home.y*T-20-camY)*s;for(let i=0;i<2;i++){const ph=((now/2600)+i*.5)%1,r=ph*260*s;g.strokeStyle=`rgba(255,205,80,${.55*(1-ph)})`;g.lineWidth=(4-ph*2)*DPR;g.beginPath();g.ellipse(hx,hy,r,r*.62,0,0,7);g.stroke()}
      PROPS.forEach(p=>{if(!p.tree||p.d>1)return;const tw=Math.sin(now/300+p.x*.7+p.y*.3);if(tw<.85)return;const x=(p.x-camX)*s,y=(p.y-camY-16)*s;if(x<-10||y<-10||x>c.width+10||y>c.height+10)return;g.fillStyle='rgba(255,230,120,.95)';g.fillRect(x-1.5*DPR,y-1.5*DPR,3*DPR,3*DPR)})}
    /* 밤: 어둡게 + 등불·창문 빛 */
    if(night){g.fillStyle='rgba(30,26,80,.38)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';PROPS.forEach(p=>{if(!p.lamp&&!p.b)return;const x=(p.x-camX)*s,y=(p.y-camY-(p.lamp?20:24))*s;if(x<-200||y<-200||x>c.width+200||y>c.height+200)return;const r=(p.lamp?26:34)*s/2;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,214,120,.38)');gr.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)});g.globalCompositeOperation='source-over'}
    if(night&&SHV.light===3){g.fillStyle='rgba(255,210,110,.09)';g.fillRect(0,0,c.width,c.height)}
    /* 안내 중인 건물: 금빛 고리 */
    if(tourK){const b=BUILD.find(x=>x.k===tourK),im=SHEET[b.spr],ph=(now/900)%1;const x=(b.x*T-camX)*s,y=(b.y*T-camY)*s;g.strokeStyle=`rgba(255,205,80,${.9-ph*.6})`;g.lineWidth=3*DPR;g.beginPath();g.ellipse(x,y-2*s,(WI(im)/2+6+ph*8)*s,(10+ph*4)*s,0,0,7);g.stroke()}
    /* 이름표 */
    BUILD.forEach(b=>{const im=SHEET[b.spr];const x=(b.x*T-camX)*s,y=(b.y*T-HI(im)-camY-14)*s;if(x<-100||x>c.width+100||y<-60||y>c.height+60)return;tag(x,y,b.n,null,V.badge(b.k))});
    tag((master.x-camX)*s,(master.y-camY-37)*s,master.n,'rgba(107,79,216,.9)');friends.forEach(f=>tag((f.x-camX)*s,(f.y-camY-36)*s,f.n,'rgba(43,29,22,.6)'));tag((me.x-camX)*s,(me.y-camY-38)*s,a.S.char.name,'rgba(240,122,140,.95)');
    /* 노란 화살표 */
    if(arrowK){const b=BUILD.find(x=>x.k===arrowK),im=SHEET[b.spr];let x=(b.x*T-camX)*s,y=(b.y*T-HI(im)-camY-22+Math.sin(now/250)*3)*s;const off=x<0||y<0||x>c.width||y>c.height;
      if(off){x=Math.max(24*DPR,Math.min(c.width-24*DPR,x));y=Math.max(24*DPR,Math.min(c.height-24*DPR,y))}g.fillStyle='#FFD84A';g.strokeStyle=O;g.lineWidth=2*DPR;g.beginPath();const k=9*DPR;g.moveTo(x-k,y-k);g.lineTo(x+k,y-k);g.lineTo(x,y+k*.6);g.closePath();g.fill();g.stroke()}}
  function stop(){run=false;if(ro)ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);if(!document.getElementById('vcv')&&document.body.classList.contains('vfull')){document.body.classList.remove('vfull');if(window.SK_FIT)window.SK_FIT()}}
  RUN={stop};requestAnimationFrame(step)}
/* 모험 들판(village-field.js)이 쓰는 도구 */
V._tk={cv,rng,charSheet,petSheet,sprC,gptTile,sleepy,ensure:S=>ensure(S),sheet:()=>SHEET,gv:()=>GV,stopTown:()=>{if(RUN)RUN.stop()},T};
/* 시안용: 마을 전체 그림 */
V._overview=function(eff){const a=A();ensure(a.S);const k=2,[c,g]=cv(WW*k,WH*k),SL=sleepSet(eff||0);g.imageSmoothingEnabled=true;g.drawImage(GROUND,0,0,WW*k,WH*k);PROPS.slice().sort((p,q)=>p.y-q.y).forEach(p=>{const im=SL.has(p)?sleepy(p.s):SHEET[p.s];if(im)g.drawImage(im,Math.round((p.x-WI(im)/2)*k),Math.round((p.y-HI(im))*k),WI(im)*k,HI(im)*k)});
  if(eff){const fa=[0,.05,.15,.22,.32][eff],f=[26,26,34,52,90][eff]*k;[[0,0,f,0,0,0,f,WH*k],[WW*k,0,WW*k-f,0,WW*k-f,0,f,WH*k],[0,0,0,f,0,0,WW*k,f],[0,WH*k,0,WH*k-f,0,WH*k-f,WW*k,f]].forEach(([a1,b1,a2,b2,rx,ry,rw,rh])=>{const gr=g.createLinearGradient(a1,b1,a2,b2);gr.addColorStop(0,`rgba(150,140,175,${fa})`);gr.addColorStop(1,'rgba(150,140,175,0)');g.fillStyle=gr;g.fillRect(rx,ry,rw,rh)})}
  return c.toDataURL()};

/* ---------- 모양 ---------- */
const css=`.vworld{position:relative;width:100%;height:min(64vh,560px);min-height:380px;border-radius:16px;overflow:hidden;border:3px solid #3A2418;box-shadow:0 4px 0 #3A2418;background:#93D174;touch-action:none;user-select:none;-webkit-user-select:none}
.vworld canvas{display:block;image-rendering:pixelated}
.vjoy{position:absolute;left:12px;bottom:12px;width:92px;height:92px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(58,36,24,.35);touch-action:none}
.vjoy i{position:absolute;left:29px;top:29px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 2px 0 rgba(58,36,24,.35)}
.venter{position:absolute;right:12px;bottom:14px;width:88px;height:88px;border-radius:50%;border:3px solid #3A2418;background:radial-gradient(circle at 40% 35%,#FFE9A6,#FFB347);box-shadow:0 4px 0 #3A2418;font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;animation:vpop .25s}
.venter b{font-size:15px;color:#3A2418}.venter small{font-size:12px;color:#6B4A2A;max-width:76px;line-height:1.1;text-align:center}
@keyframes vpop{from{transform:scale(.6)}}
.vtalk{position:absolute;left:10px;right:10px;top:10px;background:rgba(255,250,240,.96);border:2px solid #6B4FD8;border-radius:12px;padding:8px 10px;font-size:14px;line-height:1.45;box-shadow:0 3px 0 rgba(58,36,24,.25)}
.vtalk b{display:block;color:#6B4FD8;font-size:13px}
.venter.px{width:96px;height:96px;border:3px solid #3A2418;background:radial-gradient(circle at 40% 35%,#FFB77A,#FF7A2F);box-shadow:0 4px 0 rgba(58,36,24,.5);opacity:.97}.venter.px b{color:#fff;font-size:17px;text-shadow:0 1px 0 #7A3A10}.venter.px small{color:#FFF3E0}.venter.dim{opacity:.45;animation:none}
.vquest{position:absolute;left:8px;top:calc(8px + env(safe-area-inset-top,0px));max-width:56%;cursor:pointer;pointer-events:auto!important;background:rgba(25,30,45,.78);color:#fff;border-radius:10px;padding:6px 9px;font-size:11px;line-height:1.5;display:flex;flex-direction:column;}.vquest b{font-size:11.5px;color:#FFE27A}.vquest b i{font-style:normal;opacity:.7}.vquest span{display:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vquest span.nx,.vquest.open span{display:block}.vquest span.ok{color:#9FE6A0}
.vworld .vtalk{top:auto;bottom:118px}
.vstat2{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top,0px));background:rgba(25,30,45,.78);color:#fff;border-radius:10px;padding:7px 11px;font-size:13px;line-height:1.5;text-align:right;pointer-events:none}.vstat2 b{color:#FFB3C7}
body.vfull .modebar{display:none}body.vfull .shell{padding:0}body.vfull .phone{height:100vh;height:100dvh;border-radius:0;border:0}
body.vfull .screen{padding:0 0 8px;gap:6px;min-height:0}body.vfull .nav{position:relative;flex:none}body.vfull .screen>.vtown{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:6px}body.vfull .vtown>*{flex:none}body.vfull .vtown>.vworld{flex:1 1 0;height:auto;min-height:0}@media (max-width:699px){body.vfull .phone{position:fixed;inset:0;height:auto;max-width:none}}body.vfull .vtown>.vhud{display:none}body.vfull .vworld{border:0;border-radius:0;box-shadow:none}body.vfull .vtown>.vnext{margin:0 10px}
.vtnav{display:flex;justify-content:flex-end;gap:6px;margin-top:6px}.vtnav button{border:2px solid #3A2418;border-radius:10px;padding:6px 12px;font:inherit;font-size:13px;font-weight:800;background:#FFF7E0;cursor:pointer}.vtnav button[data-n]{background:linear-gradient(#FFE27A,#F7A531);box-shadow:0 2px 0 #3A2418}
.vworld .vtalk{pointer-events:auto;max-width:620px;margin:0 auto}`;
const tagEl=document.createElement('style');tagEl.textContent=css;document.head.appendChild(tagEl);
})();
