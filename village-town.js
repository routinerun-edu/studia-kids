/* ===== 햇살 마을 · 걷는 동화 마을 (2026-12-13, 아카데미아식) =====
 * 확대된 카메라가 내 캐릭터를 따라가요. 조이스틱으로 걷거나 땅·건물을 톡 누르면 길을 찾아 걸어가요.
 * 건물 앞에 서면 둥근 [들어가기] 버튼 → 그 기능 화면. 다음에 갈 곳 위엔 노란 화살표.
 * 그림: 모두 코드로 그린 픽셀 스프라이트 시트 (캐릭터 4방향 × 걷기 3장, 건물·나무·소품 시트).
 * 분위기: 파스텔 동화 마을(버섯 지붕 집, 분홍 성, 꽃길). 12~2월엔 지붕·나무에 눈, 저녁 7시부터 등불.
 * 아카데미아와 규칙은 비슷하지만 세계·그림은 키즈만의 것이에요. */
(function(){
'use strict';
const V=SK.VIL;if(!V)return;
const T=16,COLS=30,ROWS=40,WW=COLS*T,WH=ROWS*T;
const O='#3A2418';                         /* 외곽선 */
const E=s=>V.esc(s),A=()=>V.env();
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shade(hex,k){const n=parseInt(String(hex).slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]}
function kit(g){const px=(x,y,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1)},rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const ell=(cx,cy,rx,ry,c)=>{for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry))));rect(cx-hw,cy+yy,hw*2+1,1,c)}};
  const box=(x,y,w,h,c)=>{rect(x,y,w,h,O);rect(x+1,y+1,w-2,h-2,c)};return {px,rect,ell,box}}
const SNOW=()=>{const m=+A().TODAY().slice(5,7);return m===12||m<=2};

/* ---------- 건물·나무 스프라이트 시트 ---------- */
let SHEET=null;
function buildSheet(roof){const R=rng(77),snow=SNOW(),S={};
  /* 버섯 지붕 동화 집 */
  function cottage(w,h,cap,dots,wall,o){const [c,g]=cv(w,h);const {px,rect,ell,box}=kit(g);const cx=w>>1,capH=Math.round(h*.5),base=h-2;
    /* 벽 (둥근 통나무 + 문 + 창) */
    const ww=Math.round(w*.62),wx=cx-(ww>>1),wy=capH-4;box(wx,wy,ww,base-wy,wall);for(let y=wy+3;y<base-4;y+=4)rect(wx+1,y,ww-2,1,shade(wall,.92));
    rect(wx+1,base-4,ww-2,3,'#B9AFA2');for(let x=wx+2;x<wx+ww-2;x+=5)rect(x,base-4,1,3,'#9C9285');
    const dw=10,dx=cx-5,dy=base-15;rect(dx-1,dy-1,dw+2,16,O);rect(dx,dy,dw,15,'#9A5B34');ell(cx,dy+1,5,3,'#9A5B34');rect(dx+2,dy+3,2,10,'#B87444');rect(dx+6,dy+3,2,10,'#B87444');px(dx+7,dy+8,'#FFE066');
    [[wx+4,wy+8],[wx+ww-13,wy+8]].forEach(([x,y])=>{rect(x-1,y-1,11,11,O);rect(x,y,9,9,'#FFE9A6');rect(x+4,y,1,9,'#C99E5A');rect(x,y+4,9,1,'#C99E5A');px(x+1,y+1,'#FFFFFF');rect(x-1,y+10,11,3,'#8C5A3C');px(x+1,y+10,'#F06A8A');px(x+4,y+10,'#FFE066');px(x+7,y+10,'#F06A8A')});
    /* 버섯 모자 지붕 */
    g.save();g.beginPath();g.rect(0,0,w,capH);g.clip();const cy0=capH-2,ry=capH-10;ell(cx,cy0,(w>>1)-1,ry,O);ell(cx,cy0,(w>>1)-2,ry-1,cap);ell(cx-5,cy0-6,(w>>1)-12,ry-9,shade(cap,1.18));g.restore();rect(1,capH-2,w-2,2,O);rect(2,capH-4,w-4,2,shade(cap,.82));
    dots.forEach(([dx2,dy2,r])=>{ell(cx+dx2,capH-8+Math.round(dy2*.7),r,Math.max(1,r-1),'#FFFFFF')});
    if(snow){ell(cx,capH-ry-1,(w>>1)-14,3,'#FFFFFF')}
    if(o&&o.chim){rect(w-20,2,6,10,O);rect(w-19,3,4,9,'#B9AFA2');rect(w-20,1,6,2,'#7E7468')}
    if(o&&o.sign)o.sign(g,kit(g),cx,wy);return c}
  S.post=cottage(72,80,'#F07A8C',[[-14,-6,3],[10,-10,2],[16,0,2],[-4,-14,2]],'#FFF4E4',{sign:(g,k,cx,wy)=>{k.box(cx-9,wy-6,18,10,'#FFFFFF');k.px(cx-6,wy-4,'#E2453C');k.px(cx-5,wy-3,'#E2453C');k.px(cx-4,wy-2,'#E2453C');k.px(cx-3,wy-2,'#E2453C');k.px(cx-2,wy-3,'#E2453C');k.px(cx-1,wy-4,'#E2453C');k.rect(cx-6,wy-4,12,1,'#E2453C')}});
  S.home=cottage(72,80,roof||'#B48CF0',[[-12,-8,3],[12,-6,3],[0,-15,2]],'#FFF8EC',{chim:1,sign:(g,k,cx,wy)=>{k.box(cx-6,wy-5,12,8,'#FFE066');k.px(cx-2,wy-3,'#F06A8A');k.px(cx+1,wy-3,'#F06A8A');k.rect(cx-3,wy-2,7,1,'#F06A8A');k.rect(cx-2,wy-1,5,1,'#F06A8A');k.px(cx,wy,'#F06A8A')}});
  /* 분홍 동화 성 (레이드 성문) */
  {const [c,g]=cv(128,112);const {px,rect,ell,box}=kit(g);const st='#F6E8F0',st2='#E3CFDD',cone='#B48CF0';
    box(16,46,96,64,st);for(let y=52;y<108;y+=6)for(let x=18+(y%12?0:4);x<108;x+=9)rect(x,y,6,1,st2);
    for(let x=16;x<112;x+=8){box(x,40,6,8,st)}
    [[4,28],[96,28]].forEach(([x,y])=>{box(x,y,28,82,st);for(let yy=y+6;yy<108;yy+=6)rect(x+2,yy,24,1,st2);for(let r=0;r<22;r++){const hw=Math.round(r*0.75);rect(x+14-hw-1,y-22+r,hw*2+2,1,O);rect(x+14-hw,y-22+r,hw*2,1,r%4===1?shade(cone,1.15):cone)}rect(x-1,y-1,30,2,O);rect(x+13,y-30,1,9,O);rect(x+14,y-30,7,4,'#FFD84A');box(x+10,y+16,8,11,'#FFE9A6');rect(x+13,y+16,2,11,'#C99E5A');if(snow)rect(x+8,y-6,12,2,'#FFFFFF')});
    for(let r=0;r<30;r++){const hw=Math.round(r*0.8);rect(64-hw-1,10+r,hw*2+2,1,O);rect(64-hw,10+r,hw*2,1,r%4===1?'#F7A1C4':'#F07A8C')}box(46,38,36,14,st);rect(63,0,1,10,O);rect(64,0,9,5,'#7FD1E8');
    ell(64,80,15,15,O);ell(64,80,14,14,'#6B4A8A');rect(49,80,31,30,O);rect(50,80,29,30,'#6B4A8A');for(let x=53;x<78;x+=5)rect(x,68,1,42,'#C9B8E8');for(let y=82;y<110;y+=6)rect(50,y,29,1,'#C9B8E8');
    [[36,56],[86,56]].forEach(([x,y])=>{box(x,y,8,22,'#F07A8C');px(x+3,y+8,'#FFD84A');px(x+4,y+9,'#FFD84A');px(x+3,y+10,'#FFD84A')});
    if(snow){rect(16,45,96,2,'#FFFFFF');for(let x=16;x<112;x+=8)rect(x,39,6,2,'#FFFFFF')}
    S.raid=c}
  /* 달빛 문 */
  {const [c,g]=cv(72,88);const {px,rect,ell,box}=kit(g);ell(36,40,32,32,O);ell(36,40,31,31,'#C9C2D8');ell(36,40,24,24,O);ell(36,40,23,23,'#2A2366');ell(36,42,18,18,'#3E2F8E');ell(36,44,11,11,'#6B4FD8');ell(36,46,5,5,'#C9B8FF');rect(4,40,64,46,'#00000000');
    g.clearRect(0,72,72,16);box(2,40,14,46,'#C9C2D8');box(56,40,14,46,'#C9C2D8');rect(16,41,40,45,'#2A2366');for(let i=0;i<40;i++)px(18+R()*36,12+R()*70,R()<.5?'#FFFFFF':'#FFE9A0');
    for(let y=46;y<84;y+=7){rect(3,y,12,1,'#A9A3B8');rect(57,y,12,1,'#A9A3B8')}rect(0,84,72,4,O);rect(1,84,70,3,'#A9A3B8');
    [[8,22],[60,22],[36,6]].forEach(([x,y])=>{box(x-3,y-3,7,7,'#FFE9A0');px(x,y,'#FFFFFF')});if(snow)ell(36,9,22,2,'#FFFFFF');S.moon=c}
  /* 투기장 (원형 경기장) */
  {const [c,g]=cv(104,72);const {px,rect,ell,box}=kit(g);ell(52,34,50,26,O);ell(52,34,49,25,'#E8D8C0');ell(52,32,40,18,O);ell(52,32,39,17,'#F2DDA2');for(let i=0;i<60;i++)px(16+R()*72,18+R()*28,'#E3C27E');
    rect(3,34,98,30,O);rect(4,34,96,29,'#E8D8C0');ell(52,64,49,7,O);ell(52,63,48,6,'#E8D8C0');for(let x=10;x<96;x+=11){rect(x,40,7,12,O);rect(x+1,41,5,11,'#8A6A9A');ell(x+3,41,3,2,'#8A6A9A')}
    rect(42,44,20,24,O);rect(43,45,18,23,'#6B4A8A');ell(52,45,9,5,'#6B4A8A');rect(50,24,4,10,O);
    [[8,2,'#F07A8C'],[92,2,'#7FB8F0'],[30,6,'#FFD84A'],[72,6,'#8ED67B']].forEach(([x,y,col])=>{rect(x,y,1,22,O);rect(x+1,y,8,5,col);px(x+9,y+2,col)});
    px(48,30,'#D0D6E0');px(49,31,'#D0D6E0');px(50,32,'#D0D6E0');px(56,30,'#D0D6E0');px(55,31,'#D0D6E0');px(54,32,'#D0D6E0');if(snow)rect(4,34,96,2,'#FFFFFF');S.boss=c}
  /* 광장 게시판 */
  {const [c,g]=cv(56,52);const {px,rect,box}=kit(g);box(6,16,4,36,'#9A5B34');box(46,16,4,36,'#9A5B34');for(let r=0;r<10;r++)rect(28-r*3-2,r,r*6+4,1,r?'#F07A8C':O);rect(0,10,56,3,O);rect(1,10,54,2,'#D9536A');
    box(4,14,48,28,'#C98A55');rect(5,15,46,2,'#B07440');[[8,18,'#FFFFFF',12,14],[22,17,'#FFD1E3',12,12],[36,19,'#FFF3B0',12,14]].forEach(([x,y,col,w,h])=>{box(x,y,w,h,col);rect(x+2,y+4,w-4,1,'#B9AFA2');rect(x+2,y+7,w-5,1,'#B9AFA2');px(x+(w>>1),y+1,'#E2453C')});if(snow)rect(10,8,36,2,'#FFFFFF');S.board=c}
  /* 펫 둥지 (나무 위 둥지 집) */
  {const [c,g]=cv(80,84);const {px,rect,ell,box}=kit(g);rect(34,40,12,44,O);rect(35,40,10,44,'#9A5B34');rect(37,44,2,38,'#B87444');ell(40,26,38,24,O);ell(40,26,37,23,'#7CCB6A');ell(34,20,28,15,'#9EDC86');for(let i=0;i<70;i++)px(6+R()*68,6+R()*40,R()<.5?'#B6E89E':'#66B85A');
    ell(40,46,22,9,O);ell(40,45,21,8,'#C98A55');for(let x=20;x<62;x+=4)rect(x,42,2,8,'#A86A3F');ell(33,38,5,6,O);ell(33,38,4,5,'#FFF3B0');ell(43,37,5,6,O);ell(43,37,4,5,'#B6E3FF');ell(52,39,4,5,O);ell(52,39,3,4,'#FFD1E3');px(32,36,'#FFFFFF');px(42,35,'#FFFFFF');
    for(let y=52;y<82;y+=5){rect(52,y,10,1,O);rect(52,y+1,10,1,'#C98A55')}rect(51,52,1,30,O);rect(62,52,1,30,O);[[12,14,'#F06A8A'],[66,18,'#FFE066'],[22,30,'#F06A8A']].forEach(([x,y,col])=>{px(x,y,col);px(x+1,y,col);px(x,y+1,col)});if(snow)ell(36,6,22,3,'#FFFFFF');S.pet=c}
  /* 모험 길 문 */
  {const [c,g]=cv(64,64);const {px,rect,box}=kit(g);box(6,12,6,52,'#9A5B34');box(52,12,6,52,'#9A5B34');box(0,6,64,8,'#C98A55');rect(1,7,62,2,'#E0A56E');box(4,16,56,4,'#B87444');
    box(18,22,28,16,'#FFF4E4');rect(22,26,20,1,'#7FB8F0');rect(22,30,6,1,'#8ED67B');rect(30,28,2,6,'#E2453C');rect(34,32,8,1,'#7FB8F0');px(40,25,'#E2453C');px(41,26,'#E2453C');
    [[2,22],[56,22]].forEach(([x,y])=>{box(x,y,6,8,'#FFD84A');px(x+2,y+3,'#FFFFFF')});if(snow)rect(1,5,62,2,'#FFFFFF');S.adv=c}
  /* 달리기 광장 시상대 + 결승 아치 */
  {const [c,g]=cv(64,56);const {px,rect,box}=kit(g);box(4,4,6,52,'#F07A8C');box(54,4,6,52,'#7FB8F0');box(2,0,60,10,'#FFFFFF');for(let x=3;x<61;x+=4)rect(x,(x%8<4)?1:5,4,4,'#2B1D16');
    box(14,34,12,22,'#D0D6E0');box(26,26,12,30,'#FFD84A');box(38,40,12,16,'#E0A56E');px(31,32,O);px(32,31,O);px(32,32,O);px(32,33,O);px(18,40,O);px(20,40,O);px(19,41,O);S.rank=c}
  /* 나무: 둥근 사탕 나무, 뾰족 소나무 */
  function tree(kind,var2){const [c,g]=cv(24,32);const {px,rect,ell}=kit(g);if(kind==='pine'){rect(10,24,4,8,O);rect(11,24,2,8,'#8C5A3C');for(let r=0;r<24;r++){const hw=Math.round(1+r*0.45+(r%6>3?1:0));rect(12-hw-1,r,hw*2+2,1,O);rect(12-hw,r,hw*2,1,var2?(r%6<2?'#F7A1C4':'#E07A9A'):(r%6<2?'#7CCB6A':'#4FA45A'))}if(snow){rect(10,1,4,2,'#FFFFFF');rect(7,8,10,1,'#FFFFFF');rect(5,14,14,1,'#FFFFFF')}}
    else{rect(10,22,4,10,O);rect(11,22,2,10,'#8C5A3C');ell(12,12,11,11,O);ell(12,12,10,10,var2?'#F7B6D0':'#7CCB6A');ell(9,9,6,5,var2?'#FFD6E6':'#9EDC86');[[6,14],[16,8],[14,16]].forEach(([x,y])=>{px(x,y,var2?'#FFFFFF':'#F06A8A');px(x+1,y,var2?'#FFFFFF':'#F06A8A')});if(snow)ell(12,3,7,2,'#FFFFFF')}return c}
  S.pine=tree('pine');S.pinePink=tree('pine',1);S.round=tree('round');S.roundPink=tree('round',1);
  /* 소품 */
  {const [c,g]=cv(8,22);const {px,rect,ell}=kit(g);rect(3,6,2,16,'#5A5A70');rect(1,2,6,5,O);rect(2,3,4,3,'#FFE066');rect(2,20,4,2,'#5A5A70');S.lamp=c}
  {const [c,g]=cv(16,12);const {rect}=kit(g);rect(0,3,16,2,O);rect(0,8,16,2,O);rect(1,4,14,1,'#E0A56E');rect(1,9,14,1,'#E0A56E');[1,7,13].forEach(x=>{rect(x,0,2,12,O)});S.fence=c}
  {const [c,g]=cv(16,10);const {rect}=kit(g);rect(0,2,16,3,O);rect(1,3,14,1,'#E0A56E');rect(1,5,1,5,O);rect(14,5,1,5,O);S.bench=c}
  {const [c,g]=cv(12,10);const {px,rect,ell}=kit(g);ell(6,5,5,4,O);ell(6,5,4,3,'#7CCB6A');px(3,4,'#F06A8A');px(8,3,'#FFE066');px(6,6,'#FFFFFF');S.bush=c}
  {const [c,g]=cv(12,14);const {px,rect,ell}=kit(g);rect(5,7,2,7,'#FFF4E4');ell(6,5,6,4,O);ell(6,5,5,3,'#F07A8C');px(4,4,'#FFFFFF');px(8,5,'#FFFFFF');S.mush=c}
  return S}

/* ---------- 땅 (한 번 그려 둠) ---------- */
const ROADS=[[3,10,24,2],[2,21,26,2],[4,31,22,2],[14,10,2,25],[24,6,2,4]];
const PLAZA=[15,16,4.2];      /* 가운데 광장 (타일 좌표, 반지름) */
const POND=[9,26.5,2.6,1.5];
const BUILD=[
 {k:'adv', n:'모험 길',    spr:'adv', x:6,  y:9,   foot:[0,0,0,0],door:[6,9.6]},
 {k:'raid',n:'레이드 성문',spr:'raid',x:15, y:9,   foot:[11,4,8,5],door:[15,10.4]},
 {k:'moon',n:'달빛 문',    spr:'moon',x:25, y:6,   foot:[23,1,5,5],door:[25,7.2]},
 {k:'boss',n:'투기장',     spr:'boss',x:6,  y:20.4,foot:[3,16,7,4],door:[6,21.4]},
 {k:'board',n:'광장 게시판',spr:'board',x:15,y:15.4,foot:[13,13,4,2],door:[15,16.6]},
 {k:'pet', n:'펫 둥지',    spr:'pet', x:24, y:20.4,foot:[22,16,5,4],door:[24.5,21.4]},
 {k:'post',n:'우체국',     spr:'post',x:7,  y:30.4,foot:[5,26,5,4],door:[7,31.4]},
 {k:'home',n:'내 집',      spr:'home',x:23, y:30.4,foot:[21,26,5,4],door:[23,31.4]},
 {k:'rank',n:'달리기 광장',spr:'rank',x:15, y:38.2,foot:[13,36,4,2],door:[15,35.2]}];
V.TB=BUILD;
let GROUND=null,BLOCK=null,PROPS=null;
function onRoad(tx,ty){return ROADS.some(([x,y,w,h])=>tx>=x&&tx<x+w&&ty>=y&&ty<y+h)||(Math.hypot(tx+.5-PLAZA[0],ty+.5-PLAZA[1])<PLAZA[2])||(tx>=5&&tx<7&&ty<10)}
function buildGround(){const R=rng(1227),[c,g]=cv(WW,WH);const {px,rect,ell}=kit(g);const snow=SNOW();
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){const a=(tx+ty)%2;rect(tx*T,ty*T,T,T,a?'#A6DB84':'#9AD47A');
    for(let i=0;i<4;i++){const x=tx*T+R()*T,y=ty*T+R()*T;px(x,y,'#86C766');px(x+1,y-1,'#86C766')}
    if(snow&&R()<.35){const x=tx*T+R()*12,y=ty*T+R()*12;rect(x,y,3+R()*3,2,'#F4FAFF');px(x+1,y-1,'#FFFFFF')}
    if(R()<.12){const x=tx*T+2+R()*12,y=ty*T+2+R()*12,col=['#F7A1C4','#FFE066','#FFFFFF','#C9A8F5'][Math.floor(R()*4)];px(x,y,col);px(x+1,y,col);px(x,y+1,col);px(x+1,y+1,'#FFF6B0')}}
  /* 길 (흙길 + 울퉁불퉁 테두리) */
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){if(!onRoad(tx,ty))continue;rect(tx*T,ty*T,T,T,'#EBCB98');for(let i=0;i<5;i++)px(tx*T+R()*T,ty*T+R()*T,R()<.5?'#D7B27C':'#F6DDB2');
    [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{if(onRoad(tx+dx,ty+dy))return;for(let i=0;i<T;i++){const j=R()<.3?1:0;if(dx===0)rect(tx*T+i,ty*T+(dy<0?0:T-1-j),1,1+j,'#C99E66');else rect(tx*T+(dx<0?0:T-1-j),ty*T+i,1+j,1,'#C99E66')}})}
  /* 광장 돌바닥 + 분수 */
  {const cx=PLAZA[0]*T,cy=PLAZA[1]*T,r=PLAZA[2]*T;ell(cx,cy,r,r,'#D9D0E2');for(let y=-r;y<r;y+=6)for(let x=-r;x<r;x+=8){if(Math.hypot(x+4,y+3)<r-3){rect(cx+x+((y/6)%2?4:0),cy+y,7,5,(x+y)%3?'#EDE6F2':'#E4DCEC')}}
}
  /* 연못 */
  {const [x,y,rx,ry]=POND;ell(x*T,y*T,rx*T+1,ry*T+1,'#3E8FC0');ell(x*T,y*T,rx*T,ry*T,snow?'#BFE3F5':'#6EC4EE');for(let i=0;i<10;i++)px(x*T-30+R()*60,y*T-12+R()*24,'#D8F3FF');ell(x*T-18,y*T+4,4,2,'#7CCB6A');ell(x*T+16,y*T-6,4,2,'#7CCB6A');px(x*T+16,y*T-7,'#F7A1C4')}
  /* 달리기 트랙 */
  {const cx=15*T,cy=36.6*T;ell(cx,cy,92,30,'#D46A6A');ell(cx,cy,90,28,'#E88A7A');ell(cx,cy,78,20,'#FFFFFF');ell(cx,cy,77,19,'#E88A7A');ell(cx,cy,66,12,'#9AD47A');}
  /* 숲 쪽 그늘 (달빛 문 뒤) */
  for(let ty=0;ty<6;ty++)for(let tx=21;tx<30;tx++){g.fillStyle='rgba(60,40,120,.18)';g.fillRect(tx*T,ty*T,T,T)}
  return c}
function buildWorld(){BLOCK=Array.from({length:ROWS},()=>Array(COLS).fill(0));const R=rng(4242);PROPS=[];
  BUILD.forEach(b=>{const [x,y,w,h]=b.foot;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(BLOCK[j])BLOCK[j][i]=1});
  for(let j=Math.floor(POND[1]-POND[3]);j<=Math.ceil(POND[1]+POND[3])-1;j++)for(let i=Math.floor(POND[0]-POND[2]);i<Math.ceil(POND[0]+POND[2]);i++)BLOCK[j][i]=1;
  const busy=(tx,ty)=>onRoad(tx,ty)||BLOCK[ty][tx]||BUILD.some(b=>Math.abs(tx+.5-b.door[0])<2&&Math.abs(ty+.5-b.door[1])<2)||(ty>=33&&tx>=8&&tx<=22);
  const tree=(tx,ty,k)=>{PROPS.push({s:k,x:tx*T+8,y:ty*T+15});BLOCK[ty][tx]=1};
  for(let tx=0;tx<COLS;tx++){if(!(tx>=5&&tx<7))tree(tx,0,tx%5===2?'pinePink':'pine');tree(tx,ROWS-1,'pine')}
  for(let ty=1;ty<ROWS-1;ty++){tree(0,ty,ty%7===3?'pinePink':'pine');tree(COLS-1,ty,'pine')}
  for(let ty=1;ty<ROWS-1;ty++)for(let tx=1;tx<COLS-1;tx++){if(busy(tx,ty))continue;const near=tx<3||tx>26||ty<3;if(R()<(near?.5:.13)){const k=R();tree(tx,ty,ty<7&&tx>20?'pine':k<.45?'round':k<.65?'roundPink':k<.85?'pine':'pinePink')}
    else if(R()<.05)PROPS.push({s:R()<.5?'bush':'mush',x:tx*T+8,y:ty*T+12})}
  [[13,12],[17,12],[13,20],[17,20],[13,30],[17,30],[5,23],[25,23]].forEach(([x,y])=>{PROPS.push({s:'lamp',x:x*T+8,y:y*T+14,lamp:1});BLOCK[y][x]=1});
  [[19,24],[10,18],[20,18]].forEach(([x,y])=>{PROPS.push({s:'bench',x:x*T+8,y:y*T+10})});
  for(let i=19;i<27;i++)if(!BLOCK[29][i]&&i!==23){PROPS.push({s:'fence',x:i*T+8,y:29*T+13})}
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
  const base=SK.heroCanvas(c.animal,c.color,c.job,1,c.wear&&typeof c.wear==='object'?[c.wear.hat,c.wear.arm].filter(x=>x&&SK.WEAR&&SK.WEAR[x]).join(','):'');const w=base.width,h=base.height;
  const [sh,g]=cv(w*3,(h+1)*4);
  for(let d=0;d<4;d++)for(let f=0;f<3;f++){const ox=f*w,oy=d*(h+1);g.save();if(d===1){g.translate(ox+w,oy);g.scale(-1,1);g.drawImage(base,0,0)}else g.drawImage(base,ox,oy);g.restore();
    if(f){/* 다리 번갈아: 아래 3줄을 옆으로 한 칸 */const leg=g.getImageData(ox,oy+h-3,w,3);g.clearRect(ox,oy+h-3,w,3);const half=Math.floor(w/2);const L=g.createImageData(w,3);
      for(let y=0;y<3;y++)for(let x=0;x<w;x++){const sx=x<half?x+(f===1?1:0):x-(f===2?1:0),si=(y*w+Math.max(0,Math.min(w-1,sx)))*4,di=(y*w+x)*4;for(let q=0;q<4;q++)L.data[di+q]=leg.data[si+q]}g.putImageData(L,ox,oy+h-3+(f===1?0:0))}
    if(d===3){/* 뒷모습: 얼굴을 머리색으로 덮어요 */const id=g.getImageData(ox,oy,w,h);const D=id.data;const hair=[D[(1*w+7)*4],D[(1*w+7)*4+1],D[(1*w+7)*4+2]];for(let y=3;y<9;y++)for(let x=3;x<w-3;x++){const i=(y*w+x)*4;if(D[i+3]>0&&(D[i]<80&&D[i+1]<80||D[i]>200&&D[i+1]<170&&D[i+2]>150)){D[i]=hair[0];D[i+1]=hair[1];D[i+2]=hair[2]}}g.putImageData(id,ox,oy)}}
  return CHAR[k]={sh,w,h}}
function petSheet(id){const k='pet_'+id;if(CHAR[k])return CHAR[k];const c=SK.sprCanvas(k,1);return CHAR[k]={c}}
function sprC(k){const key='spr_'+k;if(CHAR[key])return CHAR[key];return CHAR[key]=SK.sprCanvas(k,1)}

/* ---------- 마을 화면 ---------- */
let RUN=null;
V.renderTown=function(){const a=A(),S=a.S,v=V.st(),t=a.TODAY(),c=V.todo();if(c.on&&!(v.seen[t]&&v.seen[t].c)){v.seen[t]=Object.assign(v.seen[t]||{},{c:1})}
  const ms=a.monthScoreRaw(),nx=c.next;
  a.scr.innerHTML=`<div class="vtown"><div class="vhud"><div class="vnm">${E(S.char.name)}<small>햇살 마을 · ${Number(t.slice(5,7))}월 ${ms}점</small></div>
    <div class="vres"><span title="궁극기 게이지">⚡${S.gauge||0}%</span><span>🍪 ${typeof a.cookies==='function'?a.cookies():''}</span></div></div>
   <div class="vworld" id="vworld"><canvas id="vcv"></canvas><div class="vtalk" id="vtalk" hidden></div>
    <div class="vjoy" id="vjoy"><i></i></div><button class="venter" id="venter" type="button" hidden><b>들어가기</b><small></small></button></div>
   ${c.on?(nx?`<button class="vnext" type="button" id="vnext"><small>${c.why==='new'?'처음 며칠은 이 버튼만 따라와요':'다시 왔구나! 버튼만 따라와요'} · ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</small><b>다음 ▶ ${nx.ic} ${E(nx.n)}</b></button>`:`<div class="vnext done"><b>🎉 오늘 할 일 끝! 내일 또 만나</b></div>`)
     :`<button class="vnext lite" type="button" id="vboard"><b>🪧 오늘 할 일 ${c.steps.filter(x=>x.ok).length}/${c.steps.filter(x=>!x.skip).length}</b><small>${nx?'다음: '+nx.ic+' '+E(nx.n)+' · 노란 화살표를 따라가요':'다 했어요! 모험 길에서 더 놀 수 있어요'}</small></button>`}</div>`;
  start(c);
  const nb=a.scr.querySelector('#vnext');if(nb&&nx)nb.onclick=()=>{V.snd('confirm');const k=stepBuilding(nx.k);goTo(k,true)};
  const bb=a.scr.querySelector('#vboard');if(bb)bb.onclick=()=>goTo('board',true);
  if(!v.hello){v.hello=1;setTimeout(()=>V.hello(ms),300)}};
function stepBuilding(k){return {check:'board',emo:'board',pet:'pet',post:'post',adv:'adv'}[k]||'board'}
function enter(k){const a=A();const map={adv:'adv',raid:'raid',boss:'boss',pet:'pet',home:'me',rank:'rank'};V.lastAt=k;V.snd('confirm');
  if(k==='board'){const c=V.todo();if(c.on&&c.next&&(c.next.k==='check'||c.next.k==='emo')){c.next.go();a.render();window.scrollTo&&window.scrollTo(0,0);return}return V.board()}
  if(k==='post'){if(a.mlAll().length)a.mlOpen(true);else a.toast('📮 아직 편지가 없어요. 별빛 마스터의 편지를 기다려 봐요!');return}
  if(k==='moon'){location.href='library/?v='+encodeURIComponent(window.RR_VERSION||'');return}
  a.UI.tab=map[k];a.render();window.scrollTo&&window.scrollTo(0,0)}
V.go=function(k){enter(k)};
let goTo=()=>{};

function start(course){const a=A(),S=a.S;if(RUN)RUN.stop();
  if(!SHEET||SHEET.roof!==S.char.color){SHEET=buildSheet(S.char.color);SHEET.roof=S.char.color;GROUND=null}
  if(!GROUND){GROUND=buildGround();buildWorld()}
  const wrap=document.getElementById('vworld'),c=document.getElementById('vcv'),g=c.getContext('2d');
  const ent=document.getElementById('venter'),talk=document.getElementById('vtalk'),joy=document.getElementById('vjoy');
  const startAt=V.lastAt?BUILD.find(b=>b.k===V.lastAt):null;
  const me={x:startAt?startAt.door[0]*T:15*T,y:startAt?startAt.door[1]*T+4:19.6*T,dir:0,f:0,ft:0,path:null,goal:null,trail:[]};
  const sheet=charSheet(S.char),P=a.partner&&a.partner();
  const night=(()=>{const h=SK.seoulHour?SK.seoulHour():new Date().getHours();return h>=19||h<6})();
  /* 반 친구 (캐릭터 이름만) */
  const friends=[];try{(a.roster?a.roster():[]).filter(p=>p.id!==a.UID&&p.id!=='me'&&p.d&&p.d.char).slice(0,6).forEach((p,i)=>{const sp=[[6,22],[24,22],[10,32],[20,32],[15,24],[15,11]][i];friends.push({c:p.d.char,n:p.d.char.name,x:sp[0]*T+8,y:sp[1]*T+8,dir:0,f:0,ft:0,path:null,wait:1+Math.random()*3,sh:charSheet(p.d.char)})})}catch(e){}
  const master={x:18.6*T,y:18.2*T,n:SK.MASTER.name};
  const arrowK=course.next?stepBuilding(course.next.k):null;
  let W=0,H=0,Z=2,DPR=1,camX=0,camY=0,near=null,run=true,last=performance.now(),jv=null,talkT=0;
  function size(){const r=wrap.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+'px';c.style.height=H+'px';Z=Math.max(1.5,W/(13*T))}
  size();const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(wrap);
  function say(txt,ms){talk.innerHTML=`<b>${E(SK.MASTER.name)}</b>${E(txt)}`;talk.hidden=false;talkT=performance.now()+(ms||5000)}
  goTo=function(k,auto){const b=BUILD.find(x=>x.k===k);if(!b)return;const p=path(me.x,me.y,b.door[0]*T,b.door[1]*T+4);if(p){me.path=p;me.goal=k;me.auto=!!auto}else{me.goal=k}};
  /* 첫 인사 */
  {const nx=course.next;setTimeout(()=>say(nx?(course.on?`${a.S.char.name}, 노란 화살표를 따라가 보렴. 다음은 "${nx.n}"!`:`오늘은 "${nx.n}"부터 해 볼까? 노란 화살표가 있는 곳이야.`):'오늘 할 일을 다 했구나! 모험 길에서 더 놀아도 좋아.',6000),400)}
  /* 톡 이동 */
  c.addEventListener('pointerdown',e=>{if(e.target!==c)return;const r=c.getBoundingClientRect(),wx=(e.clientX-r.left)/Z+camX,wy=(e.clientY-r.top)/Z+camY;
    if(Math.hypot(wx-master.x,wy-(master.y-10))<14){V.snd('click');const nx=V.todo().next;say(nx?`다음은 ${nx.ic} ${nx.n}! ${nx.sub}`:'오늘도 멋졌어! 내일 또 만나자.');return}
    const hit=PROPS.filter(p=>p.b).map(p=>p.b).find(b=>{const im=SHEET[b.spr];return wx>b.x*T-im.width/2&&wx<b.x*T+im.width/2&&wy>b.y*T-im.height&&wy<b.y*T+4});
    if(hit){if(near===hit.k){enter(hit.k);return}goTo(hit.k,false);return}
    let tx=Math.floor(wx/T),ty=Math.floor(wy/T);if(!walk(tx,ty))return;const p=path(me.x,me.y,wx,wy);if(p){me.path=p;me.goal=null}});
  /* 조이스틱 */
  {const knob=joy.querySelector('i');let id=null,cx=0,cy=0;joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e)});
    const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),m=30;if(d>m){dx=dx/d*m;dy=dy/d*m}knob.style.transform=`translate(${dx}px,${dy}px)`;jv=d>6?[dx/m,dy/m]:null;if(jv){me.path=null;me.goal=null}};
    joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==id)return;id=null;jv=null;knob.style.transform=''};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up)}
  /* 키보드 (태블릿·PC) */
  const keys={};const kd=e=>{if(!document.getElementById('vcv'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys[e.key]=1;e.preventDefault()}if(e.key==='Enter'&&near)enter(near)},ku=e=>{delete keys[e.key]};addEventListener('keydown',kd);addEventListener('keyup',ku);
  ent.onclick=()=>{if(near)enter(near)};
  function move(o,dx,dy,dt,sp){const nx=o.x+dx*sp*dt,ny=o.y+dy*sp*dt;const ok=(x,y)=>walk(Math.floor((x-4)/T),Math.floor(y/T))&&walk(Math.floor((x+4)/T),Math.floor(y/T));
    if(ok(nx,o.y))o.x=nx;if(ok(o.x,ny))o.y=ny;if(Math.abs(dx)>Math.abs(dy))o.dir=dx<0?1:2;else o.dir=dy<0?3:0;o.ft+=dt;if(o.ft>.14){o.ft=0;o.f=o.f===1?2:1}}
  function follow(o,dt,sp){if(!o.path||!o.path.length)return false;const [tx,ty]=o.path[0];const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<2){o.path.shift();return true}move(o,dx/d,dy/d,dt,sp);return true}
  function step(now){if(!run)return;if(!document.body.contains(c)){stop();return}const dt=Math.min(.05,(now-last)/1000);last=now;
    let moving=false;const kx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
    if(jv){move(me,jv[0],jv[1],dt,78);moving=true}else if(kx||ky){const d=Math.hypot(kx,ky);move(me,kx/d,ky/d,dt,78);moving=true;me.path=null}else moving=follow(me,dt,84);
    if(!moving)me.f=0;
    me.trail.push([me.x,me.y,me.dir]);if(me.trail.length>14)me.trail.shift();
    if(me.goal&&(!me.path||!me.path.length)){const b=BUILD.find(x=>x.k===me.goal);const g0=me.goal;me.goal=null;if(me.auto&&b){me.auto=false;setTimeout(()=>enter(g0),250)}}
    friends.forEach(f=>{if(follow(f,dt,40))return;f.f=0;f.wait-=dt;if(f.wait<0){f.wait=2+Math.random()*4;for(let i=0;i<8;i++){const tx=1+Math.floor(Math.random()*(COLS-2)),ty=8+Math.floor(Math.random()*24);if(walk(tx,ty)&&onRoad(tx,ty)){f.path=path(f.x,f.y,tx*T+8,ty*T+8);break}}}});
    near=null;let nd=1e9;BUILD.forEach(b=>{const d=Math.hypot(me.x-b.door[0]*T,me.y-(b.door[1]*T+4));if(d<T*1.6&&d<nd){nd=d;near=b.k}});
    if(near){const b=BUILD.find(x=>x.k===near);ent.hidden=false;ent.querySelector('small').textContent=b.n}else ent.hidden=true;
    if(talkT&&now>talkT){talk.hidden=true;talkT=0}
    camX=Math.max(0,Math.min(WW-W/Z,me.x-W/Z/2));camY=Math.max(0,Math.min(WH-H/Z,me.y-H/Z/2));if(W/Z>WW)camX=(WW-W/Z)/2;
    draw(now);requestAnimationFrame(step)}
  function tag(x,y,txt,col,bd){g.font=`700 ${11*DPR}px sans-serif`;const w=g.measureText(txt).width+10*DPR,h=16*DPR;const X=Math.round(x-w/2),Y=Math.round(y);g.fillStyle=col||'rgba(43,29,22,.82)';round(X,Y,w,h,6*DPR);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(txt,X+5*DPR,Y+h/2+1);
    if(bd){g.font=`800 ${10*DPR}px sans-serif`;const bw=g.measureText(bd).width+8*DPR;g.fillStyle=bd==='✓'?'#2E7D32':'#E2453C';round(X+w-4*DPR,Y-6*DPR,bw,14*DPR,7*DPR);g.fillStyle='#fff';g.fillText(bd,X+w,Y+1*DPR)}}
  function round(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill()}
  function drawChar(o,sh){const fr=o.f||0,sx=fr*sh.w,sy=o.dir*(sh.h+1),s=Z*DPR*2;const X=Math.round((o.x-camX)*Z*DPR-sh.w*s/2),Y=Math.round((o.y-camY)*Z*DPR-sh.h*s+(fr?-1*DPR:0));
    g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse((o.x-camX)*Z*DPR,(o.y-camY)*Z*DPR,6*Z*DPR,2.2*Z*DPR,0,0,7);g.fill();g.drawImage(sh.sh,sx,sy,sh.w,sh.h,X,Y,sh.w*s,sh.h*s)}
  function draw(now){g.imageSmoothingEnabled=false;const s=Z*DPR;g.fillStyle='#93D174';g.fillRect(0,0,c.width,c.height);
    g.drawImage(GROUND,Math.round(camX),Math.round(camY),Math.ceil(W/Z)+1,Math.ceil(H/Z)+1,0,0,(Math.ceil(W/Z)+1)*s,(Math.ceil(H/Z)+1)*s);
    const list=PROPS.filter(p=>p.x>camX-80&&p.x<camX+W/Z+80&&p.y>camY-20&&p.y<camY+H/Z+130).map(p=>({y:p.y,p}));
    list.push({y:me.y,me:1});friends.forEach(f=>list.push({y:f.y,fr:f}));list.push({y:master.y,ma:1});
    if(P){const tr=me.trail[0]||[me.x,me.y];list.push({y:tr[1]-1,pet:[tr[0]+(me.dir===1?10:-10),tr[1]-1]})}
    list.sort((a,b)=>a.y-b.y);
    list.forEach(it=>{if(it.p){const im=SHEET[it.p.s];if(!im)return;g.drawImage(im,Math.round((it.p.x-camX-im.width/2)*s),Math.round((it.p.y-camY-im.height)*s),im.width*s,im.height*s)}
      else if(it.me)drawChar(me,sheet);else if(it.fr)drawChar(it.fr,it.fr.sh);
      else if(it.ma){const im=sprC(SK.MASTER.spr||'master');const k=s*1.2;g.drawImage(im,Math.round((master.x-camX)*s-im.width*k/2),Math.round((master.y-camY)*s-im.height*k+Math.sin(now/400)*DPR),im.width*k,im.height*k)}
      else if(it.pet){const im=petSheet(P.id).c;const k=s*.9;g.drawImage(im,Math.round((it.pet[0]-camX)*s-im.width*k/2),Math.round((it.pet[1]-camY)*s-im.height*k+Math.abs(Math.sin(now/180))*-2*DPR),im.width*k,im.height*k)}});
    /* 밤: 어둡게 + 등불·창문 빛 */
    if(night){g.fillStyle='rgba(30,26,80,.38)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';PROPS.forEach(p=>{if(!p.lamp&&!p.b)return;const x=(p.x-camX)*s,y=(p.y-camY-(p.lamp?20:24))*s;if(x<-200||y<-200||x>c.width+200||y>c.height+200)return;const r=(p.lamp?26:34)*s/2;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,214,120,.38)');gr.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)});g.globalCompositeOperation='source-over'}
    /* 이름표 */
    BUILD.forEach(b=>{const im=SHEET[b.spr];const x=(b.x*T-camX)*s,y=(b.y*T-im.height-camY-14)*s;if(x<-100||x>c.width+100||y<-60||y>c.height+60)return;tag(x,y,b.n,null,V.badge(b.k))});
    tag((master.x-camX)*s,(master.y-camY-30)*s,master.n,'rgba(107,79,216,.9)');friends.forEach(f=>tag((f.x-camX)*s,(f.y-camY-36)*s,f.n,'rgba(43,29,22,.6)'));tag((me.x-camX)*s,(me.y-camY-38)*s,a.S.char.name,'rgba(240,122,140,.95)');
    /* 노란 화살표 */
    if(arrowK){const b=BUILD.find(x=>x.k===arrowK),im=SHEET[b.spr];let x=(b.x*T-camX)*s,y=(b.y*T-im.height-camY-22+Math.sin(now/250)*3)*s;const off=x<0||y<0||x>c.width||y>c.height;
      if(off){x=Math.max(24*DPR,Math.min(c.width-24*DPR,x));y=Math.max(24*DPR,Math.min(c.height-24*DPR,y))}g.fillStyle='#FFD84A';g.strokeStyle=O;g.lineWidth=2*DPR;g.beginPath();const k=9*DPR;g.moveTo(x-k,y-k);g.lineTo(x+k,y-k);g.lineTo(x,y+k*.6);g.closePath();g.fill();g.stroke()}}
  function stop(){run=false;if(ro)ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku)}
  RUN={stop};requestAnimationFrame(step)}
/* 시안용: 마을 전체 그림 */
V._overview=function(){const a=A();if(!SHEET)SHEET=buildSheet(a.S.char.color);if(!GROUND){GROUND=buildGround();buildWorld()}const [c,g]=cv(WW,WH);g.drawImage(GROUND,0,0);PROPS.slice().sort((p,q)=>p.y-q.y).forEach(p=>{const im=SHEET[p.s];if(im)g.drawImage(im,Math.round(p.x-im.width/2),Math.round(p.y-im.height))});return c.toDataURL()};

/* ---------- 모양 ---------- */
const css=`.vworld{position:relative;width:100%;height:min(64vh,560px);min-height:360px;border-radius:16px;overflow:hidden;border:3px solid #3A2418;box-shadow:0 4px 0 #3A2418;background:#93D174;touch-action:none;user-select:none;-webkit-user-select:none}
.vworld canvas{display:block;image-rendering:pixelated}
.vjoy{position:absolute;left:12px;bottom:12px;width:92px;height:92px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(58,36,24,.35);touch-action:none}
.vjoy i{position:absolute;left:29px;top:29px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 2px 0 rgba(58,36,24,.35)}
.venter{position:absolute;right:12px;bottom:14px;width:88px;height:88px;border-radius:50%;border:3px solid #3A2418;background:radial-gradient(circle at 40% 35%,#FFE9A6,#FFB347);box-shadow:0 4px 0 #3A2418;font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;animation:vpop .25s}
.venter b{font-size:15px;color:#3A2418}.venter small{font-size:10px;color:#6B4A2A;max-width:76px;line-height:1.1;text-align:center}
@keyframes vpop{from{transform:scale(.6)}}
.vtalk{position:absolute;left:10px;right:10px;top:10px;background:rgba(255,250,240,.96);border:2px solid #6B4FD8;border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.45;box-shadow:0 3px 0 rgba(58,36,24,.25)}
.vtalk b{display:block;color:#6B4FD8;font-size:12px}`;
const tagEl=document.createElement('style');tagEl.textContent=css;document.head.appendChild(tagEl);
})();
