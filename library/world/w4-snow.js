/* ===== ❄️ 눈꽃 골짜기 (겨울 이벤트 던전 · 12-15 사용자 기획) =====
   기간: 2026-12-16 ~ 2027-02-14. 이 기간엔 언덕 서쪽 달빛 폭포가 얼고, 폭포 앞에 눈꽃 문이 생겨요.
   입장은 자유, 눈싸움은 꽃 1송이 = 3판(하루 최대 2송이). 꽃 기록은 LB.sn {날짜:송이}(서버 k40 libSum_에서도 빼요).
   1단계: 골짜기·입구·모이는 판·AI랑 바로 하기(개인전 8명 / 팀전 3대3).
   2단계(12-19, 서버 k42 libSnow): 모이는 판에 선 친구들(최대 6명)이 같이 해요. 판장이 시작, 눈요정은 판장 기기가 움직이고,
   맞았는지는 맞는 쪽 기기가 정해요(눈요정은 판장 기기). 점수는 서버가 더해서 모두 같은 점수를 봐요.
   눈덩이는 던질 때 '그 친구가 있던 자리'로 1~1.5초 날아가요. 그 자리에 눈꽃 원이 생기고, 원 밖으로 피하거나 눈벽 뒤면 안 맞아요.
   맞으면 2초 꽁꽁(천천히), 탈락 없음. 10초 안에 3번 맞으면 5초 눈꽃 방패.
   기록: lib3d-snow {used, d, dn, n, st:{hit,dodge,made,gold}} (성장 기록 GRK로 서버와 같이 저장)
   미리 보기: 주소에 ?snow=1 (기간 전에도 열림), ?snow=0 (닫힘). */
window.W4SNOW=function(ctx){
const {link,call,look,mkAv,wingGive,yard,add,B,label,hitBox,walkTo,me,SFX,xpAdd,critter,PL,st,goPlace,flash,pop,BDOOR,bldHits,getLB,saveSA,view,qbLoad,WF,HYP}=ctx;
const $=s=>document.querySelector(s);
const pad2=n=>String(n).padStart(2,'0');
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()); };
const EV={s:'2026-12-16',e:'2027-02-14'};
const qs=location.search, force=/[?&]snow=1/.test(qs), off=/[?&]snow=0/.test(qs);
const ON=!off&&(force||(today()>=EV.s&&today()<=EV.e));
window.SNOW_ON=ON;
if(!ON) return null;

const LM=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const SNOWC='#EEF4FB', ICE='#CFE9F7';
const PER=3, DAYMAX=2, DUR=180;

/* ---------- 기록 ---------- */
const SK='lib3d-snow';
const sLoad=()=>{ let s; try{ s=JSON.parse(localStorage.getItem(SK)||'{}'); }catch(e){ s={}; } s=Object.assign({used:0,d:'',dn:0,n:0,st:{hit:0,dodge:0,made:0,gold:0}},s); if(s.d!==today()){ s.d=today(); s.dn=0; } return s; };
const sSave=s=>{ try{ localStorage.setItem(SK,JSON.stringify(s)); }catch(e){} };
const bought=()=>{ const L=getLB(); let n=0; Object.values(L.sn||{}).forEach(v=>n+=Math.min(DAYMAX,+v||0)); return n*PER; };
const left=()=>Math.max(0,bought()-sLoad().used);
/* 충전 전 '0판 남음'이 헷갈린다는 학생 제보(12-28) → 0판이면 충전 방법을 알려 줘요 */
const leftTxt=()=>{ const n=left(); return n?`남은 판 ${n}판`:boughtToday()>=DAYMAX?'오늘 판을 다 썼어요':`꽃 1송이로 ${PER}판 충전`; };
const boughtToday=()=>Math.min(DAYMAX,+((getLB().sn||{})[today()])||0);
function charge(){ const L=getLB(); if(boughtToday()>=DAYMAX) return flash(`꽃 충전은 하루 ${DAYMAX}번까지예요. 내일 또 만나요!`), false;
  if((st.flowers||0)<1) return flash('🌸 꽃이 모자라요. 열람실 25분 집중이나 오늘의 건물 미션으로 꽃을 모아 봐요'), false;
  { const s=sLoad(); if(s.used>bought()){ s.used=bought(); sSave(s); } } /* 판 수는 기기에 적혀서, 같은 기기를 다른 친구가 쓰면 충전해도 0판일 수 있었어요(12-31) */
  L.sn=L.sn||{}; L.sn[today()]=boughtToday()+1; saveSA(); SFX.stamp&&SFX.stamp(); flash(`🌸 꽃 1송이로 눈싸움 ${PER}판을 충전했어요!`); return true; }

/* ⏰ 하루 30분 (12-19 사용자: "이것도 하루 30분 컷트", 오목처럼 기기마다 lib3d-snt)
   눈꽃 골짜기 안에 있는 동안(화면을 보고 있을 때)만 세요. 다 쓰면 하던 판은 끝까지 하고, 결과를 본 뒤 폭포 앞으로 나가요. 새 판·입장은 내일. */
const SN_MAX=1800; let snUse={d:'',s:0}; try{ snUse=JSON.parse(localStorage.getItem('lib3d-snt')||'null')||snUse; }catch(e){}
function snLeft(){ if(snUse.d!==today()) snUse={d:today(),s:0}; return Math.max(0,SN_MAX-snUse.s); }
const snMin=()=>Math.ceil(snLeft()/60);
const snOut=()=>flash('⏰ 오늘 눈꽃 골짜기 30분을 다 썼어요. 내일 또 만나요!');
/* =========================================================
   1) 마당: 얼어붙은 달빛 폭포 + 눈꽃 문
   ========================================================= */
const W=WF.W, wg=WF.g, rot=W.rot, Y=new THREE.Vector3(0,1,0);
const wpt=(lx,lz)=>new THREE.Vector3(lx,0,lz).applyAxisAngle(Y,rot).add(new THREE.Vector3(wg.position.x,0,wg.position.z));
{ WF.frozen=true;
  const iceM=new THREE.MeshLambertMaterial({color:'#D9F0FB',emissive:'#7FB6D6',emissiveIntensity:.35,transparent:true,opacity:.93,side:THREE.DoubleSide});
  for(const s of WF.sheets) s.material=iceM; if(WF.lip) WF.lip.material=iceM;
  if(WF.pool){ WF.pool.material=new THREE.MeshLambertMaterial({color:'#CFE6F2',emissive:'#5f8fb0',emissiveIntensity:.25}); }
  [...WF.drops,...WF.foam,...WF.rings,...WF.mist].forEach(o=>o.visible=false);
  if(WF.lb){ WF.lb.visible=false; const t=label('❄️ 얼어붙은 달빛 폭포',{size:34,bg:'#2B3E5C',fg:'#E6F4FF'}); t.position.copy(WF.lb.position); t.scale.y/=W.sy; wg.add(t); }
  /* 고드름 (폭포 꼭대기 가장자리) */
  const icM=LM('#E6F6FF',{emissive:'#9CC8E4',emissiveIntensity:.3});
  for(let i=0;i<14;i++){ const x=-1.9+i*.29, h=.5+((i*37)%7)/7*.9; const c=add(new THREE.ConeGeometry(.09,h,5),icM,wg,x,5.6-h/2,.35); c.rotation.x=Math.PI; c.scale.y=1/W.sy*.8; }
  /* 눈 덮인 바위 머리 */
  const snM=LM(SNOWC);
  for(const [x,z,s] of[[-3.6,-1.4,1.2],[3.6,-1.6,1.2],[-2.6,-3.2,1],[2.8,-3.4,1],[0,-6.2,1.6],[-4.6,.4,.9],[4.6,.2,.9]]){ const m=add(new THREE.SphereGeometry(1,8,5,0,6.28,0,1.3),snM,wg,x,4.2+(-z)*.4,z); m.scale.set(s,.35/W.sy*.5,s); }
  /* 연못이 얼었으니 그 위를 걸어 문까지 갈 수 있게: 충돌 범위를 폭포 바위 쪽으로만 줄여요 */
  if(WF.coll){ WF.coll[0].r=.01; WF.coll[1].r=1.5; }
}
/* 눈꽃 문 (얼음 아치 + 보랏빛 소용돌이) — 언 연못 위, 폭포 바로 앞 */
const DOORP=wpt(0,1.9), FRONT=wpt(0,4.2), gy=HYP(FRONT.x,FRONT.z);
const door=new THREE.Group(); door.position.set(DOORP.x,gy,DOORP.z); door.rotation.y=rot; yard.add(door);
{ const iceM=LM('#DDF3FF',{emissive:'#8CC4E6',emissiveIntensity:.45,transparent:true,opacity:.95});
  for(const sx of[-1.25,1.25]){ add(new THREE.CylinderGeometry(.26,.34,2.9,6),iceM,door,sx,1.45,0); add(new THREE.ConeGeometry(.3,.6,6),iceM,door,sx,3.2,0); }
  const arc=add(new THREE.TorusGeometry(1.25,.2,6,14,Math.PI),iceM,door,0,2.9,0);
  const swM=new THREE.MeshBasicMaterial({color:'#B5A5D9',transparent:true,opacity:.78,side:THREE.DoubleSide});
  const sw=add(new THREE.CircleGeometry(1.05,24),swM,door,0,1.95,.02); sw.scale.y=1.45; sw.castShadow=false;
  const sw2=add(new THREE.RingGeometry(.4,.75,6),new THREE.MeshBasicMaterial({color:'#F3E9FF',transparent:true,opacity:.55,side:THREE.DoubleSide}),door,0,1.95,.04); sw2.castShadow=false;
  const flakeG=new THREE.Group(); door.add(flakeG);
  for(let i=0;i<16;i++){ const f=add(new THREE.OctahedronGeometry(.07,0),LM('#FFFFFF',{emissive:'#FFFFFF',emissiveIntensity:.6}),flakeG,0,0,0); f.userData.ph=i/16; f.castShadow=false; }
  const lt=label('❄️ 눈꽃 골짜기 · 눈싸움 이벤트',{size:34,bg:'#3B2F5C',fg:'#F3E9FF'}); lt.position.set(0,4.05,0); door.add(lt);
  const lt2=label('12월 16일 ~ 2월 14일',{size:26,bg:'#2B3E5C',fg:'#E6F4FF'}); lt2.position.set(0,3.55,0); door.add(lt2);
  const pl=new THREE.PointLight('#B5A5D9',.9,7); pl.position.set(0,2,.8); door.add(pl);
  (function anim(){ const t=performance.now()/1000; sw.rotation.z=t*.6; sw2.rotation.z=-t*1.2; swM.opacity=.65+Math.sin(t*2)*.12;
    flakeG.children.forEach(f=>{ const u=(t*.18+f.userData.ph)%1, a=u*Math.PI*2*2; f.position.set(Math.cos(a)*1.4*(1-u*.4),.3+u*3,Math.sin(a)*.4+.3); f.rotation.y=t*3; }); requestAnimationFrame(anim); })(); }
const doorHit=new THREE.Mesh(B(3.2,3.6,1.6),new THREE.MeshBasicMaterial({visible:false})); doorHit.position.set(DOORP.x,gy+1.8,DOORP.z); doorHit.rotation.y=rot; yard.add(doorHit);
doorHit.userData.go=()=>walkTo([[FRONT.x,FRONT.z]],()=>goPlace('snow')); bldHits.push(doorHit);
BDOOR.snow=[FRONT.x,FRONT.z];

/* =========================================================
   2) 눈꽃 골짜기 장면
   ========================================================= */
const sc=new THREE.Scene(); sc.background=new THREE.Color('#18283F'); sc.fog=new THREE.Fog('#22344F',36,84);
sc.add(new THREE.HemisphereLight('#E4EEFF','#3A4A6A',.64)); /* 12-28 사용자 '눈이 너무 하얘': 빛을 조금 줄여 눈의 그늘이 보이게 */
{ const dl=new THREE.DirectionalLight('#D6E4FF',.55); dl.position.set(7,16,9); dl.castShadow=true; Object.assign(dl.shadow.camera,{left:-27,right:27,top:27,bottom:-27}); dl.shadow.mapSize.set(2048,2048); sc.add(dl); }
const SNP=[];
/* 눈 바닥: 동심원 고리로 나눠 꼭짓점마다 색을 줘요. 경기장 둘레·절벽 밑은 푸르스름한 그늘, 군데군데 얼룩. 물체 수는 그대로(메쉬 1개) */
const fl=(()=>{ const g=new THREE.RingGeometry(.01,31,64,22), P=g.attributes.position, C=new Float32Array(P.count*3), base=new THREE.Color('#F1F5FB'), sh=new THREE.Color('#B9C9DE'), lit=new THREE.Color('#FFFFFF'), c=new THREE.Color();
  for(let i=0;i<P.count;i++){ const x=P.getX(i), z=-P.getY(i), r=Math.hypot(x,z), ra=Math.hypot(x-0,z+3);
    const n=.5+.25*Math.sin(x*.37+z*.21)+.18*Math.sin(x*.13-z*.41+1.7)+.12*Math.sin((x+z)*.9);   // 부드러운 얼룩
    let k=Math.max(0,n-.55)*.9;                                   // 얼룩 그늘
    k+=Math.max(0,(r-19)/9)*.55;                                  // 절벽 쪽으로 갈수록 그늘
    k+=Math.exp(-Math.pow((ra-13)/1.1,2))*.28;                    // 경기장 둘레 눈 둔덕 그늘
    c.copy(base).lerp(sh,Math.min(.85,k)); if(n<.32) c.lerp(lit,.5);
    C[i*3]=c.r; C[i*3+1]=c.g; C[i*3+2]=c.b; }
  g.setAttribute('color',new THREE.BufferAttribute(C,3));
  const m=add(g,LM('#FFFFFF',{vertexColors:true}),sc,0,0,0); m.rotation.x=-Math.PI/2; m.castShadow=false; m.receiveShadow=true; return m; })();
/* 눈 둔덕 */
const R=(a,b)=>a+Math.random()*(b-a);
const bumpM=[LM('#E9F0F8'),LM('#CCDAEA')], wallM=LM('#DCE6F2'), wallTopM=[LM('#D6E1EE'),LM('#F3F7FC')];   // 재질을 같이 써서 합쳐 그리기 쉽게
for(let i=0;i<80;i++){ const a=R(0,6.28), r=R(3,23); const x=Math.cos(a)*r, z=Math.sin(a)*r; if(Math.hypot(x,z+3)<14.4||(z>13&&Math.abs(x)<9)) continue; const m=add(new THREE.DodecahedronGeometry(R(.4,1),0),bumpM[i%3?0:1],sc,x,-.05,z); m.scale.y=.35; }
/* 골짜기 절벽(눈 덮인 바위) */
const rkM=[LM('#8FA3B8'),LM('#7489A0'),LM('#9DB0C4')], capM=LM('#E8EFF8');
for(let i=0;i<48;i++){ const a=i/48*Math.PI*2+R(-.04,.04), r=R(26.5,29.5); const x=Math.cos(a)*r, z=Math.sin(a)*r; const s=R(2.4,4.2), h=R(3,7);
  const m=add(new THREE.DodecahedronGeometry(1,0),rkM[i%3],sc,x,h/2-.6,z); m.scale.set(s,h/2,s); m.rotation.y=R(0,6);
  const c=add(new THREE.DodecahedronGeometry(1,0),capM,sc,x,h-.55,z); c.scale.set(s*.85,.45,s*.85); c.rotation.y=m.rotation.y; }
/* 얼음 나무 · 눈 덮인 소나무 */
function iceTree(x,z,s){ const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s); sc.add(g); add(new THREE.CylinderGeometry(.12,.16,.7,6),LM('#7B8FA6'),g,0,.35,0);
  const m=LM('#BFE3F2',{emissive:'#7FB6D6',emissiveIntensity:.25,transparent:true,opacity:.92}); add(new THREE.ConeGeometry(.9,1.4,6),m,g,0,1.2,0); add(new THREE.ConeGeometry(.68,1.1,6),m,g,0,1.9,0); add(new THREE.ConeGeometry(.42,.8,6),m,g,0,2.5,0); }
function pine(x,z,s){ const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s); sc.add(g); add(new THREE.CylinderGeometry(.12,.16,.7,6),LM('#6B4A34'),g,0,.35,0);
  add(new THREE.ConeGeometry(1,1.6,7),LM('#2F5A55'),g,0,1.2,0); add(new THREE.ConeGeometry(.92,.5,7),capM,g,0,1.55,0); add(new THREE.ConeGeometry(.7,1.3,7),LM('#356A60'),g,0,2,0); add(new THREE.ConeGeometry(.62,.42,7),capM,g,0,2.35,0); add(new THREE.ConeGeometry(.38,.7,7),capM,g,0,2.75,0); }
for(let i=0;i<34;i++){ const a=i/34*Math.PI*2+.13, r=R(19.5,23.2), x=Math.cos(a)*r, z=Math.sin(a)*r; if(z>15.5&&Math.abs(x)<9) continue; (i%3?pine:iceTree)(x,z,R(.9,1.35)); }
/* 등불 */
function lantern(x,z){ if(window.W4PROP){ W4PROP('lamppost',sc,x+(x>0?.64:-.64),0,z,x>0?Math.PI:0,1.04); const p=new THREE.PointLight('#FFD28A',.55,8); p.position.set(x,1.9,z); sc.add(p); return; } add(new THREE.CylinderGeometry(.07,.09,1.7,6),LM('#5A4A3A'),sc,x,.85,z); const l=add(new THREE.OctahedronGeometry(.24,0),new THREE.MeshLambertMaterial({color:'#FFE0A6',emissive:'#FFD28A',emissiveIntensity:1}),sc,x,1.85,z); l.castShadow=false; add(new THREE.ConeGeometry(.3,.22,4),capM,sc,x,2.12,z); const p=new THREE.PointLight('#FFD28A',.55,8); p.position.set(x,1.9,z); sc.add(p); }
lantern(-8.6,16.4); lantern(8.6,16.4); lantern(-16,-3); lantern(16,-3);
/* 달 */
{ const mo=add(new THREE.SphereGeometry(2.2,20,14),new THREE.MeshBasicMaterial({color:'#FFF3D0'}),sc,-20,28,-50); mo.castShadow=false; }
/* 내리는 눈 */
const SNF=(()=>{ const N=1000, P=new Float32Array(N*3); for(let i=0;i<N;i++){ P[i*3]=R(-30,30); P[i*3+1]=R(0,16); P[i*3+2]=R(-30,30); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#FFFFFF',size:.13,transparent:true,opacity:.85,depthWrite:false})); sc.add(pts); return pts; })();

/* ---- 경기장 ---- */
const AC={x:0,z:-3,r:13};   // 눈싸움 마당 (둥근 경기장)
{ const ring=add(new THREE.RingGeometry(AC.r-.16,AC.r+.16,96),new THREE.MeshBasicMaterial({color:'#B5D8F0',transparent:true,opacity:.75,side:THREE.DoubleSide}),sc,AC.x,.02,AC.z); ring.rotation.x=-Math.PI/2; ring.castShadow=false;
  for(let i=0;i<36;i++){ const a=i/36*Math.PI*2; if(Math.abs(Math.sin(a)-1)<.08) continue; const m=add(new THREE.DodecahedronGeometry(.3,0),bumpM[i%2],sc,AC.x+Math.cos(a)*(AC.r+.45),.05,AC.z+Math.sin(a)*(AC.r+.45)); m.scale.y=.55; } }
/* 진지 깃발: 달빛팀(북쪽 위로 보면 앞) · 별빛팀 */
const BASE=[{z:AC.z+12.2,c:'#B5A5D9',t:'🌙 달빛팀'},{z:AC.z-12.2,c:'#FFD28A',t:'⭐ 별빛팀'}];
for(const b of BASE){ const bx=-3.6; add(new THREE.CylinderGeometry(.06,.06,2.6,6),LM('#6B5A4A'),sc,bx,1.3,b.z); const f=add(B(1.1,.66,.04),LM(b.c,{emissive:b.c,emissiveIntensity:.35}),sc,bx+.58,2.25,b.z); f.castShadow=false;
  const t=label(b.t,{size:30,bg:'#2B3E5C'}); t.position.set(bx,3.05,b.z); sc.add(t);
  for(let i=0;i<7;i++){ const a=Math.PI*(b.z>AC.z?.15:1.15)+i*.12; } }
/* 눈벽 6개 (가운데 기준 위아래 대칭) */
const WALLS=[[-6.3,AC.z+4.8,2.8,.8],[6.3,AC.z+4.8,2.8,.8],[0,AC.z+2.4,2.6,.8],[-6.3,AC.z-4.8,2.8,.8],[6.3,AC.z-4.8,2.8,.8],[0,AC.z-2.4,2.6,.8],[-10,AC.z,.8,2.8],[10,AC.z,.8,2.8]].map(([x,z,w,d])=>({x,z,w,d}));
for(const w of WALLS){ const g=new THREE.Group(); g.position.set(w.x,0,w.z); sc.add(g); if(window.W4PROP){ const v=w.w>=w.d; W4PROP('snowwall',g,0,0,0,v?0:Math.PI/2,[Math.max(w.w,w.d)/1.94,.74,1.2]); continue; } add(B(w.w,.7,w.d),wallM,g,0,.35,0); const L=Math.max(w.w,w.d), vx=w.w>=w.d; for(let i=0;i<4;i++){ const o=-L/2+.3+i*(L-.6)/3; const m=add(new THREE.SphereGeometry(.34,7,5),wallTopM[i%2],g,vx?o:0,.72,vx?0:o); m.scale.y=.6; } }
/* 가운데: 눈더미(뭉치기 빨라요) · 얼음 기둥(황금 눈덩이) */
const PILES=[{x:-4.4,z:AC.z},{x:4.4,z:AC.z}];
const PILE=PILES[0], PILLAR=PILES[1];
{ const m=add(new THREE.SphereGeometry(1,10,7,0,6.28,0,1.5),LM('#E6EDF6'),sc,PILE.x,0,PILE.z); m.scale.set(1.15,.75,1.15); for(let i=0;i<5;i++) add(new THREE.SphereGeometry(.16,6,5),LM('#FFFFFF'),sc,PILE.x+R(-1,1),.12,PILE.z+R(-1,1));
  const t=label('❄️ 눈더미 · 빨리 뭉쳐요',{size:26,bg:'#2B3E5C'}); t.position.set(PILE.x,1.5,PILE.z); sc.add(t); }
const GOLD={};
{ const g=new THREE.Group(); g.position.set(PILLAR.x,0,PILLAR.z); sc.add(g); const im=LM('#CFEFFF',{emissive:'#7FC6EE',emissiveIntensity:.5,transparent:true,opacity:.9});
  add(new THREE.CylinderGeometry(.45,.55,1.5,6),im,g,0,.75,0); add(new THREE.ConeGeometry(.45,.7,6),im,g,0,1.85,0);
  GOLD.ball=add(new THREE.SphereGeometry(.2,12,10),new THREE.MeshLambertMaterial({color:'#FFD54A',emissive:'#F2B544',emissiveIntensity:.9}),g,0,2.55,0); GOLD.ball.castShadow=false;
  const p=new THREE.PointLight('#FFD54A',.6,5); p.position.set(0,2.5,0); g.add(p);
  const t=label('✨ 황금 눈덩이 · 문제 1개',{size:26,bg:'#5C4A1E',fg:'#FFF1C0'}); t.position.set(0,3.2,0); g.add(t);
  hitBox(sc,1.6,3,1.6,PILLAR.x,1.5,PILLAR.z,()=>goldAsk(),SNP).userData.lbl='✨ 황금 눈덩이 받기'; }

/* ---- 로비: 모이는 판 · AI 판 · 나가는 문 ---- */
const PADP={x:-4.8,z:18.2,s:3.4}, AIP={x:5,z:18.2};
const padM=new THREE.MeshLambertMaterial({color:'#B5A5D9',emissive:'#8C7AC0',emissiveIntensity:.5});
{ const sh=new THREE.Shape(), s=PADP.s/2, r=.6; sh.moveTo(-s+r,-s); sh.lineTo(s-r,-s); sh.quadraticCurveTo(s,-s,s,-s+r); sh.lineTo(s,s-r); sh.quadraticCurveTo(s,s,s-r,s); sh.lineTo(-s+r,s); sh.quadraticCurveTo(-s,s,-s,s-r); sh.lineTo(-s,-s+r); sh.quadraticCurveTo(-s,-s,-s+r,-s);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:2}); geo.rotateX(-Math.PI/2);
  add(geo,padM,sc,PADP.x,0,PADP.z).castShadow=false;
  const inner=add(new THREE.RingGeometry(.7,.85,6),new THREE.MeshBasicMaterial({color:'#F3E9FF',side:THREE.DoubleSide}),sc,PADP.x,.2,PADP.z); inner.rotation.x=-Math.PI/2; inner.castShadow=false; GOLD.padRing=inner;
  const t=label('👫 모이는 판 · 친구와 함께',{size:28,bg:'#3B2F5C',fg:'#F3E9FF'}); t.position.set(PADP.x,1.6,PADP.z-1.2); sc.add(t);
  hitBox(sc,PADP.s,.6,PADP.s,PADP.x,.3,PADP.z,()=>walkTo([[PADP.x,PADP.z]],()=>openLobby('pad')),SNP).userData.lbl='👫 모이는 판에 서기'; }
{ const g=new THREE.Group(); g.position.set(AIP.x,0,AIP.z); sc.add(g); add(B(.16,1.7,.16),LM('#6B4A34'),g,-.7,.85,0); add(B(.16,1.7,.16),LM('#6B4A34'),g,.7,.85,0); add(B(1.9,1,.1),LM('#8A5A38'),g,0,1.45,0);
  const t=label('🤖 AI랑 바로 하기',{size:30,bg:'#2B3E5C'}); t.position.set(0,2.4,0); g.add(t);
  const sm=new THREE.Group(); sm.position.set(1.6,0,.4); g.add(sm); if(window.W4PROP) W4PROP('snowman',sm,.2,.05,0,-.2,.95); else { add(new THREE.SphereGeometry(.45,10,8),LM('#FFFFFF'),sm,0,.42,0); add(new THREE.SphereGeometry(.32,10,8),LM('#FFFFFF'),sm,0,1.02,0); add(new THREE.ConeGeometry(.06,.25,5),LM('#F29A3A'),sm,0,1.02,.32).rotation.x=Math.PI/2; for(const s of[-1,1]) add(new THREE.SphereGeometry(.04,5,4),LM('#2B2A33'),sm,s*.1,1.1,.28); }
  hitBox(sc,2.4,2.6,1.4,AIP.x,1.2,AIP.z,()=>walkTo([[AIP.x,AIP.z+1.4]],()=>openLobby('ai')),SNP).userData.lbl='🤖 AI랑 눈싸움 하기'; }
const EXITP={x:0,z:23.2};
{ const g=new THREE.Group(); g.position.set(EXITP.x,0,EXITP.z); sc.add(g); const iceM=LM('#DDF3FF',{emissive:'#8CC4E6',emissiveIntensity:.4});
  for(const sx of[-1.2,1.2]) add(new THREE.CylinderGeometry(.24,.32,2.8,6),iceM,g,sx,1.4,0); add(new THREE.TorusGeometry(1.2,.18,6,14,Math.PI),iceM,g,0,2.8,0);
  const sw=add(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:'#B5A5D9',transparent:true,opacity:.7,side:THREE.DoubleSide}),g,0,1.9,0); sw.scale.y=1.4; sw.castShadow=false;
  const t=label('🚪 폭포로 나가기',{size:28,bg:'#2B3E5C'}); t.position.set(0,3.6,0); g.add(t);
  hitBox(sc,2.8,3,1.2,EXITP.x,1.5,EXITP.z,()=>walkTo([[0,21.8]],()=>goPlace('yard')),SNP).userData.lbl='🚪 폭포로 나가기'; }

PL.snow={name:'❄️ 눈꽃 골짜기 · 겨울 이벤트',sc,fl,picks:SNP,bounds:[-22,22,-23,22.4],spawn:[0,18.6],rot:Math.PI,view:{pitch:.72,dist:18},tg:[1,1,2.2],yardDoor:[FRONT.x,FRONT.z],
  hint:'👫 모이는 판이나 🤖 AI 판에서 눈싸움을 시작해요 · 꽃 1송이로 3판 · ❄️ 뭉치기(F) 🎯 던지기(스페이스) · 친구를 누르면 그 친구에게 던져요'};
const HINT_PLAY='❄️ 뭉치기(F) · 🎯 던지기(스페이스) · 상대를 누르면 그쪽으로 · 발밑에 눈꽃 원이 생기면 원 밖으로 · 👾 몬스터는 맞히고 문제 풀기!';
const HINT_CO='⛄ 눈사람 옆에서 F = 쌓기 · 😈 장난꾸러기를 눌러 던지기(스페이스) · 💎 얼음 수정은 맞히고 문제 풀기 · 🏔️ 마지막엔 거인!';

/* =========================================================
   3) 화면 (HUD · 창)
   ========================================================= */
const css=document.createElement('style'); css.textContent=`
#snHud{position:fixed;left:50%;bottom:156px;transform:translateX(-50%);z-index:6;display:none;gap:10px;align-items:center;background:rgba(24,40,63,.88);color:#F3F8FF;border:2px solid #B5D8F0;border-radius:18px;padding:8px 16px;font:700 17px "Gowun Dodum",sans-serif;box-shadow:0 4px 14px #0006;white-space:nowrap}
#snHud.on{display:flex}body.mob #snHud{bottom:auto;top:138px;font-size:15px;padding:6px 12px}body.mob #snHud .snTm{font-size:17px}#snHud .snTm{font-size:20px;color:#FFE7A8}#snHud .tA{color:#D9CCF5}#snHud .tB{color:#FFE3A8}#snHud .sep{opacity:.5}
#snBtns{position:fixed;right:18px;bottom:104px;z-index:6;display:none;flex-direction:column;gap:10px;align-items:flex-end}
#snBtns.on{display:flex}body.snOn #actBtn{bottom:250px!important;right:18px!important}
#snBtns button{min-width:120px;min-height:56px;border-radius:28px;border:3px solid #2B3E5C;background:#F3F8FF;color:#1E2C48;font:700 17px "Gowun Dodum",sans-serif;box-shadow:0 3px 10px #0007;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
#snBtns button.th{background:#FFE7A8;border-color:#8A5A38}#snBtns button:disabled{opacity:.5}
#snBtns .dots{letter-spacing:2px;color:#7FB6D6}
body:not(.mob) #snBtns button::after{font-size:12px;background:#2C3140;color:#F6EFE0;border-radius:6px;padding:2px 7px;margin-left:4px}
body:not(.mob) #snGat::after{content:'F'} body:not(.mob) #snThr::after{content:'Space'}
#snTip{position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:6;display:none;background:#FFF8EC;color:#3A2C22;border-radius:14px;padding:8px 14px;font:700 16px "Gowun Dodum",sans-serif;box-shadow:0 3px 10px #0005}
#snTip.on{display:block}
.snMode{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}.snMode button.coop{grid-column:1/-1;min-height:70px}
.snMode button{min-height:86px;border-radius:16px;border:3px solid #D9CBB0;background:#FFFBF2;color:var(--ink);font:700 17px "Gowun Dodum",sans-serif;cursor:pointer;padding:8px}
.snMode button small{display:block;font-weight:400;font-size:13px;color:#8A7A60;margin-top:4px}
.snMode button[aria-pressed=true]{border-color:#3B2F5C;background:#EEE8FA}
.snTk{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#EAF4FB;border-radius:14px;padding:10px 14px;font:700 16px "Gowun Dodum",sans-serif}
.snTk button:disabled,#snPadStart:disabled{opacity:.5;filter:grayscale(1);cursor:default}
.snTk b{font-size:24px;color:#2B3E5C}
.snPod{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:10px 0}
.snPod div{width:30%;text-align:center;border-radius:12px 12px 0 0;background:#EAF4FB;padding:8px 4px;font:700 15px "Gowun Dodum",sans-serif}
.snPod div b{display:block;font-size:26px}
.snStk{display:flex;align-items:center;gap:12px;background:#FFF4D6;border-radius:14px;padding:10px 14px;margin:8px 0;font:700 16px "Gowun Dodum",sans-serif}
.snStk span{font-size:40px;line-height:1}
`; document.head.appendChild(css);
const hud=document.createElement('div'); hud.id='snHud'; document.body.appendChild(hud);
const btns=document.createElement('div'); btns.id='snBtns'; btns.innerHTML='<button id="snThr" class="th" type="button">🎯 던지기</button><button id="snGat" type="button">❄️ 뭉치기 <span class="dots"></span></button>'; document.body.appendChild(btns);
const tip=document.createElement('div'); tip.id='snTip'; document.body.appendChild(tip);
let tipT=0; function sayTip(t,ms){ tip.textContent=t; tip.classList.add('on'); clearTimeout(tipT); tipT=setTimeout(()=>tip.classList.remove('on'),ms||1800); }
const info=(t,h)=>{ $('#infoT').textContent=t; $('#infoB').innerHTML=h; $('#info').classList.add('on'); };
const infoClose=()=>$('#info').classList.remove('on');

/* =========================================================
   4) 눈싸움
   ========================================================= */
const FAIRY=['솜눈이','싸락이','함박이','눈꽃이','진눈이','서리','고드름','눈보라','눈송이','얼음꽃','포근눈','살얼음','눈사탕','몽글눈'];
const FCOL=['#E9F2FF','#DDEBFA','#F3F7FF','#CFE3F7','#EAE3FA','#E3F4F1','#FFF1F4'];
const FKIND=['rabbit','bear','cat','fox','chick','owl','frog'];
const FFACE=['smile','basic','wink','happy'];
const LV={easy:{cd:[2.8,3.8],dodge:.3,gat:1.0,spd:2.6},normal:{cd:[1.9,2.7],dodge:.55,gat:.75,spd:3}};
let G=null;          // 지금 경기
let pick={mode:'ffa',lv:'easy'};
const now=()=>performance.now()/1000;

function hat(g,c){ const h=new THREE.Group(); h.position.y=.86; g.add(h); add(new THREE.CylinderGeometry(.3,.33,.16,10),LM(c),h,0,0,0); add(new THREE.ConeGeometry(.26,.34,10),LM(c),h,0,.24,0); add(new THREE.SphereGeometry(.09,8,6),LM('#FFFFFF'),h,0,.44,0); return h; }
function teamRing(c){ const r=add(new THREE.RingGeometry(.52,.66,24),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,side:THREE.DoubleSide}),sc,0,.04,0); r.rotation.x=-Math.PI/2; r.castShadow=false; return r; }
function mkFairy(i,team){ const nm=FAIRY[(i+G.seed)%FAIRY.length], g=critter(FCOL[(i*3+G.seed)%FCOL.length],{kind:FKIND[(i+G.seed*2)%FKIND.length],face:FFACE[i%FFACE.length],acc:'none'});
  hat(g,team===0?'#B5A5D9':team===1?'#FFD28A':['#8FC6EE','#F5A3B8','#9ED9B8','#F2C67E','#B5A5D9','#9FB7F0','#F09A9A'][i%7]); sc.add(g);
  const t=label(nm,{size:26,bg:'rgba(43,62,92,.85)'}); t.position.y=1.75; g.add(t);
  const hb=hitBox(sc,1.1,1.6,1.1,0,.8,0,null,SNP); hb.userData.lbl='🎯 '+nm+'에게 던지기';
  return {nm,g,hb,bot:1}; }

function newGame(mode,lv){ const seed=Math.floor(Math.random()*FAIRY.length); G={mode,lv,seed,t0:now()+3.2,end:0,P:[],balls:[],ts:[0,0],over:false,started:false,mons:[],monI:0};
  const meP={nm:st.name||'나',g:me,me:1,team:mode==='team'?0:-1}; G.P.push(meP);
  if(mode==='coop'){ meP.team=0; coSetup(); }
  else if(mode==='team'){ for(let i=0;i<2;i++) G.P.push(Object.assign(mkFairy(i,0),{team:0})); for(let i=0;i<3;i++) G.P.push(Object.assign(mkFairy(i+2,1),{team:1})); }
  else for(let i=0;i<7;i++) G.P.push(Object.assign(mkFairy(i,-1),{team:-1}));
  G.P.forEach((p,i)=>{ Object.assign(p,{i,hand:p.me?1:1,frz:0,shield:0,hits:[],score:0,imm:0,gt:0,stat:{hit:0,dodge:0,made:0,gold:0,mon:0},gold:0,thrCd:0,ai:(p.me||p.raider)?null:{goal:null,gT:0,cd:R(1.2,2.4),dodge:null}});
    const c=p.team===0?'#B5A5D9':p.team===1?'#FFD28A':(p.me?'#FFE7A8':null); if(c) p.ring=teamRing(c);
    let x,z; if(mode==='team'){ const same=G.P.filter(q=>q.team===p.team), k=same.indexOf(p); x=(k-(same.length-1)/2)*3.4; z=AC.z+(p.team===0?8:-8); }
    else { const a=Math.PI/2+i/G.P.length*Math.PI*2; x=AC.x+Math.cos(a)*9.8; z=AC.z+Math.sin(a)*9.8; }
    p.g.position.set(x,0,z); p.g.rotation.y=Math.atan2(AC.x-x,AC.z-z); if(p.hb) p.hb.userData.act=()=>throwAt(meP,p); if(p.helper){ p.hb.userData.lbl='🤝 '+p.nm+' (도우미)'; } });
  if(mode==='coop') coPlace();
  if(G.mode==='team'||G.mode==='coop'){ me.rotation.y=Math.PI; }
  st.path=[]; st.arrive=null; Object.assign(view,{yaw:0,pitch:.86,dist:21});
  PL.snow.tg=[1,1,1.2]; if(mode==='coop'){ PL.snow.tg=[1,1,1.6]; Object.assign(view,{pitch:.98,dist:26}); }
  hud.classList.add('on'); btns.classList.add('on'); { const hn=G.co?HINT_CO:HINT_PLAY; $('#hint').textContent=hn; PL.snow.hint=hn; }
  countdown(); }
function countdown(){ let n=3; const f=()=>{ if(!G) return; if(n>0){ sayTip(n===3?`${G.mode==='coop'?'⛄ 협동! 눈사람 옆에서 뭉치면 커져요 · 장난꾸러기 눈요정을 막아요':G.mode==='team'?'🌙 나는 달빛팀! 별빛팀 눈요정을 맞혀요':'🧍 개인전! 모두가 상대예요'} · ${n}`:String(n),900); SFX.pop(); n--; setTimeout(f,1000); } else { sayTip('❄️ 시작!',1000); G.started=true; G.t0=now(); G.end=G.t0+DUR; SFX.stamp&&SFX.stamp(); } }; f(); }
function endGame(abort){ if(!G) return; const g=G; G=null; window.__snMP=false;
  g.P.forEach(p=>{ if(p.ring) sc.remove(p.ring); if(p.ice) (p.g.remove(p.ice)); if(p.shG) p.g.remove(p.shG); if(!p.me){ sc.remove(p.g); sc.remove(p.hb); const k=SNP.indexOf(p.hb); if(k>=0) SNP.splice(k,1); } });
  g.balls.forEach(b=>{ sc.remove(b.m); if(b.ring) sc.remove(b.ring); });
  if(g.co){ const C=g.co; sc.remove(C.sm.g); sc.remove(C.sm.hb); let k=SNP.indexOf(C.sm.hb); if(k>=0) SNP.splice(k,1); if(C.boss){ sc.remove(C.boss.g); sc.remove(C.boss.hb); k=SNP.indexOf(C.boss.hb); if(k>=0) SNP.splice(k,1); } }
  (g.mons||[]).forEach(m=>{ sc.remove(m.g); sc.remove(m.hb); const k=SNP.indexOf(m.hb); if(k>=0) SNP.splice(k,1); }); if(monQ){ monQ=null; infoClose(); }
  hud.classList.remove('on'); btns.classList.remove('on'); PL.snow.hint=HINT_LOBBY; PL.snow.tg=[1,1,2.2]; if(st.place==='snow'){ $('#hint').textContent=HINT_LOBBY; Object.assign(view,{pitch:.72,dist:18}); }
  if(!abort) result(g); }
const HINT_LOBBY=PL.snow.hint;

/* 눈덩이 */
const ballGeo=new THREE.SphereGeometry(.15,10,8), ballM=LM('#FFFFFF'), bigM=new THREE.MeshLambertMaterial({color:'#CFEFFF',emissive:'#7FC8F0',emissiveIntensity:.5}), goldM=new THREE.MeshLambertMaterial({color:'#FFD54A',emissive:'#F2B544',emissiveIntensity:.8});
function canHit(p){ const t=now(); return p.frz<t&&p.shield<t&&p.imm<t; }
function foes(p){ if(G.mode==='coop'){ if(p.team!==0) return G.P.filter(q=>q.team===0); const F=G.P.filter(q=>q.raider&&q.rs!=='wait'); if(G.co.boss&&!G.co.boss.dead) F.push(G.co.boss); return F; } return G.P.filter(q=>q!==p&&(G.mode==='ffa'||q.team!==p.team)); }
function throwAt(from,to){ if(!G||!G.started||G.over) return;
  const t=now(); if(from.me){ if(from.frz>t) return sayTip('🥶 꽁꽁! 잠깐만 기다려요'); if(from.thrCd>t) return; if(from.hand<=0) return sayTip('눈이 없어요! ❄️ 뭉치기 먼저 (F)'); if(!to) return sayTip('던질 상대가 안 보여요'); }
  if(to&&!to.mon&&G.mode==='coop'&&to.team===from.team){ if(from.me) sayTip('같은 편 도우미예요! 장난꾸러기 눈요정을 맞혀요'); return; }
  if(to&&!to.mon&&G.mode==='team'&&to.team===from.team){ if(from.me) sayTip('같은 달빛팀 친구예요! 별빛팀에게 던져요'); return; }
  if(from.hand<=0||!to) return;
  from.hand--; from.thrCd=t+(from.me?.9:0); from.gt=0;
  const gold=!!from.gold; from.gold=0; if(gold&&from.me) from.stat.gold++;
  if(G.mp) mpEmit({k:'t',f:from.sl,to:to.mon?'m'+to.id:to.sl,g:gold?1:0});
  spawnBall(from,to,gold); }
/* 눈덩이 날리기. 친구와 함께일 땐 '맞는 쪽' 기기만 맞음을 정하고(vis=0), 나머지 화면은 보여 주기만 해요(vis=1) */
function spawnBall(from,to,gold){ const t=now();
  const p0=from.g.position, p1=to.g.position, dist=Math.hypot(p1.x-p0.x,p1.z-p0.z), dur=Math.min(1.7,1+dist*.045);
  from.g.rotation.y=Math.atan2(p1.x-p0.x,p1.z-p0.z);
  const big=!!from.boss, m=add(ballGeo,gold?goldM:big?bigM:ballM,sc,p0.x,big?3:.9,p0.z); m.castShadow=false; if(gold) m.scale.setScalar(1.5); if(big) m.scale.setScalar(3);
  const rad=gold?1.35:big?1.6:.9, ring=add(new THREE.RingGeometry(rad-.12,rad,30),new THREE.MeshBasicMaterial({color:to.me?'#5FB0F0':'#9FC8E8',transparent:true,opacity:to.me?.95:.35,side:THREE.DoubleSide,depthWrite:false}),sc,p1.x,.05,p1.z); ring.rotation.x=-Math.PI/2; ring.castShadow=false;
  const vis=!!G.mp&&((to.mon||to.boss)?!(from.me||from.ai):!owns(to));
  const b={from,to,gold,m,ring,rad,t0:t,dur,sx:p0.x,sz:p0.z,lx:p1.x,lz:p1.z,vis}; G.balls.push(b);
  if(to.mon&&!vis) to.stop=t+dur+.4;
  if(to.me) setTimeout(()=>{ if(G&&G.balls.includes(b)) sayTip(gold?'✨ 황금 눈덩이가 와요! 원 밖으로!':'❄️ 눈덩이가 와요! 원 밖으로 피해요',1000); },60);
  if(to.ai){ to.ai.dodge=Math.random()<LV[G.lv].dodge*(G.mode==='team'&&to.team===1?.85:1)?{at:t+R(.25,.5),b}:null; }
  SFX.pop(); }
function wallBlock(ax,az,bx,bz){ for(const w of WALLS){ if(segBox(ax,az,bx,bz,w,0)) return w; } return null; }
function segBox(ax,az,bx,bz,w,pad){ const x0=w.x-w.w/2-pad, x1=w.x+w.w/2+pad, z0=w.z-w.d/2-pad, z1=w.z+w.d/2+pad; let t0=0,t1=1; const dx=bx-ax, dz=bz-az;
  for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dz,az-z0],[dz,z1-az]]){ if(p===0){ if(q<0) return false; } else { const r=q/p; if(p<0){ if(r>t1) return false; if(r>t0) t0=r; } else { if(r<t0) return false; if(r<t1) t1=r; } } } return t0<=t1; }
function puff(x,y,z,txt){ for(let i=0;i<7;i++){ const m=add(new THREE.SphereGeometry(.12,6,5),LM('#FFFFFF'),sc,x,y,z); m.castShadow=false; const v=[R(-1.4,1.4),R(.8,2),R(-1.4,1.4)]; FX.push({m,v,life:.5}); } if(txt) pop(new THREE.Vector3(x,y+1.4,z),txt,sc,true); }
const FX=[];
function land(b){ const {to,from}=b, t=now(), p=to.g.position; sc.remove(b.m); sc.remove(b.ring);
  if(b.vis){ puff(b.lx,.3,b.lz); return; }
  if(to.boss) return bossLand(b);
  if(to.sno) return snowLand(b);
  if(to.mon) return monLand(b);
  if(!G.P.includes(to)) return;
  const w=wallBlock(b.sx,b.sz,p.x,p.z);
  if(w&&Math.hypot(b.lx-w.x,b.lz-w.z)<3.2){ puff(b.lx,.6,b.lz); if(to.me) sayTip('🧱 눈벽이 막아 줬어요!'); return; }
  const d=Math.hypot(p.x-b.lx,p.z-b.lz);
  if(d>b.rad){ puff(b.lx,.2,b.lz); to.stat.dodge++; if(to.me){ sayTip('💨 휙, 피했다!'); } return; }
  if(!canHit(to)){ puff(p.x,1,p.z); if(to.me&&to.shield>t) sayTip('🛡️ 눈꽃 방패가 막았어요'); return; }
  /* 맞음! */
  const pts=b.gold?2:1; from.stat.hit++; if(G.mp) mpEmit({k:'h',f:from.sl,to:to.sl,p:pts}); else { from.score+=pts; if(G.mode==='team') G.ts[from.team]+=pts; }
  to.frz=t+2; to.hits=to.hits.filter(h=>h>t-10); to.hits.push(t);
  if(to.raider){ to.back=t+1.5; to.hits=[]; coS(1,null,(from.me||from.ai)?from.sl:99); if(to.rs==='go') to.rs='flee'; }
  puff(p.x,1,p.z,'퍽!'); freezeLook(to,true); SFX.sit&&SFX.sit();
  if(to.hits.length>=3){ to.shield=t+7; to.hits=[]; shieldLook(to,true); if(to.me) setTimeout(()=>sayTip('🛡️ 눈꽃 방패! 5초 동안 안 맞아요',1600),400); }
  if(to.me) sayTip(b.gold?'✨ 황금 눈덩이에 퍽! 2초 꽁꽁':'🥶 퍽! 2초 동안 꽁꽁',1300);
  if(from.me) sayTip(b.gold?'✨ 황금 명중! +2':'🎯 맞혔다! +1',1100); }
function freezeLook(p,on){ if(on&&!p.ice){ p.ice=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,0),new THREE.MeshLambertMaterial({color:'#BFE6FF',transparent:true,opacity:.45,flatShading:true,depthWrite:false})); p.ice.position.y=.55; p.g.add(p.ice); } if(!on&&p.ice){ p.g.remove(p.ice); p.ice=null; } }
function shieldLook(p,on){ if(on&&!p.shG){ p.shG=new THREE.Mesh(new THREE.SphereGeometry(.95,16,12),new THREE.MeshBasicMaterial({color:'#F3E9FF',transparent:true,opacity:.25,depthWrite:false})); p.shG.position.y=.55; p.g.add(p.shG); } if(!on&&p.shG){ p.g.remove(p.shG); p.shG=null; } }

/* 뭉치기 */
function nearPile(p){ return Math.hypot(p.g.position.x-PILE.x,p.g.position.z-PILE.z)<2.2; }
function gather(p,bld){ if(!G||!G.started) return; const t=now(); if(p.frz>t) return p.me&&sayTip('🥶 꽁꽁! 잠깐만요');
  if(G.co&&(bld||(p.me&&bld!==false))&&nearSnow(p)){ if(p.gt) return; p.bld=1; p.gt=t+(p.me?.6:1.6); if(p.me){ st.path=[]; st.arrive=null; } return; } p.bld=0; if(p.hand>=3) return p.me&&sayTip('눈덩이는 3개까지 들 수 있어요'); if(p.gt) return; p.gt=t+(p.me?(nearPile(p)?.35:.7):(nearPile(p)?.45:LV[G.lv].gat)); if(p.me){ st.path=[]; st.arrive=null; } }
function nearestFoe(p){ let best=null, bd=1e9; const fw=new THREE.Vector3(Math.sin(p.g.rotation.y),0,Math.cos(p.g.rotation.y));
  for(const q of foes(p)){ if(!canHit(q)) continue; const dx=q.g.position.x-p.g.position.x, dz=q.g.position.z-p.g.position.z, d=Math.hypot(dx,dz); if(d>19) continue; const front=(dx*fw.x+dz*fw.z)/(d||1); const s=d-front*3; if(s<bd){ bd=s; best=q; } } return best; }
$('#snGat').onclick=e=>{ e.stopPropagation(); if(G) gather(G.P[0]); };
$('#snThr').onclick=e=>{ e.stopPropagation(); if(G) throwAt(G.P[0],nearestFoe(G.P[0])); };
addEventListener('keydown',e=>{ if(!G||st.place!=='snow') return; const tg=e.target; if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')) return; if(document.querySelector('.modal.on')) return;
  if(e.code==='Space'){ e.preventDefault(); throwAt(G.P[0],nearestFoe(G.P[0])); } else if(e.code==='KeyF'){ gather(G.P[0]); } });

/* 👾 보너스 몬스터 (12-16 사용자: 중간중간 보너스 몬스터, 수학 문제를 풀어야 잡혀요 · 초3 곱셈·나눗셈부터)
   한 판(3분)에 세 번 나와요(25초·70초·115초). 눈덩이로 맞히면 문제 창이 뜨고, 맞히면 +3점.
   25초 안에 아무도 못 잡으면 사라져요. 눈요정(AI)도 가끔 잡으러 와요. */
const MON_AT=[25,70,115], MON_LIFE=25, MON_PTS=3;
const MCOL=[['#7FD3C3','#3FA897'],['#B39DEB','#7B62C4'],['#F5B26B','#D4833A'],['#8EC5F5','#4F92CF']];
const MNAME=['곱셈 도깨비','나눗셈 슬라임','구구 몬','셈셈 몬스터'];
function mkMon(k0){ const k=k0!=null?k0:Math.floor(Math.random()*MCOL.length), [c,c2]=MCOL[k], g=new THREE.Group(); sc.add(g);
  const body=add(new THREE.IcosahedronGeometry(.72,0),LM(c,{emissive:c2,emissiveIntensity:.35}),g,0,.72,0); body.scale.set(1,.86,1);
  const belly=add(new THREE.IcosahedronGeometry(.42,0),LM('#FFF6E4'),g,0,.58,.42); belly.scale.set(1,.9,.5);
  for(const sx of[-1,1]){ const h=add(new THREE.ConeGeometry(.13,.4,5),LM('#FFF3D0'),g,sx*.34,1.38,0); h.rotation.z=-sx*.35;
    add(new THREE.SphereGeometry(.15,8,6),LM('#FFFFFF'),g,sx*.22,.96,.6); add(new THREE.SphereGeometry(.075,6,5),LM('#2B2B3A'),g,sx*.22,.96,.72);
    add(new THREE.SphereGeometry(.13,6,5),LM(c2),g,sx*.38,.08,.12); }
  const ex=add(new THREE.TorusGeometry(.12,.035,5,10,Math.PI),LM('#2B2B3A'),g,0,.74,.68); ex.rotation.z=Math.PI;
  const t=label('👾 '+MNAME[k]+' · 문제 풀면 +'+MON_PTS,{size:26,bg:'#5C2E6E',fg:'#FFE7FF'}); t.position.y=1.62; t.scale.multiplyScalar(1/1.4); g.add(t); g.scale.setScalar(1.4);
  const m={mon:1,k,nm:MNAME[k],g,stat:{},score:0,frz:0,shield:0,imm:0,goal:null,gT:0,stop:0,quiz:false,born:now()};
  m.hb=hitBox(sc,2.5,2.6,2.5,0,1.2,0,()=>monTap(m),SNP); m.hb.userData.lbl='👾 몬스터에게 던지기';
  let x=0,z=AC.z; for(let i=0;i<30;i++){ const a=R(0,6.28), r=R(2,AC.r-2.5); x=AC.x+Math.cos(a)*r; z=AC.z+Math.sin(a)*r; const q={x,z}; pushOut(q,.8); if(Math.hypot(me.position.x-q.x,me.position.z-q.z)>4){ x=q.x; z=q.z; break; } }
  g.position.set(x,0,z); puff(x,.8,z); return m; }
function monSpawn(){ if(!G) return; const m=mkMon(); m.id=G.monI; G.mons.push(m); SFX.pop(); sayTip(`👾 보너스 몬스터 등장! 눈덩이로 맞히고 곱셈·나눗셈 문제를 풀면 +${MON_PTS}점`,2600); }
function monKill(m,good){ if(!G) return; const i=G.mons.indexOf(m); if(i>=0) G.mons.splice(i,1); const p=m.g.position; puff(p.x,.9,p.z,good?'⭐':'💨'); sc.remove(m.g); sc.remove(m.hb); const k=SNP.indexOf(m.hb); if(k>=0) SNP.splice(k,1); }
function monTap(m){ if(!G||!G.started||!G.mons.includes(m)) return; const P0=G.P[0]; if(m.quiz) return;
  if(P0.hand<=0) return sayTip('눈이 없어요! ❄️ 뭉치기 먼저 (F) · 그다음 몬스터를 눌러요');
  throwAt(P0,m); }
function monFrame(dt,t){ if(!G||!G.started) return;
  if(G.mp&&!G.mp.host){ for(const m of G.mons){ const pos=m.g.position; if(!m.quiz&&m.tx!=null){ const k=Math.min(1,dt*3); pos.x+=(m.tx-pos.x)*k; pos.z+=(m.tz-pos.z)*k; } pos.y=m.quiz?0:Math.abs(Math.sin(t*5+m.k))*.35; m.hb.position.set(pos.x,1,pos.z); } return; }
  const el=t-G.t0; if(!G.co) while(G.monI<MON_AT.length&&el>=MON_AT[G.monI]){ G.monI++; monSpawn(); }
  for(const m of G.mons.slice()){ const pos=m.g.position;
    if(m.cry){ m.g.visible=true; m.hb.position.set(pos.x,1,pos.z); pos.y=Math.sin(t*2+m.id)*.08; m.g.rotation.y=t*.6;
      if(!m.quiz&&t-m.born>6&&Math.random()<dt*.06){ const ai=G.P.filter(p=>p.helper&&p.hand>0&&p.frz<t); if(ai.length) throwAt(ai[Math.floor(Math.random()*ai.length)],m); } continue; }
    if(!m.quiz&&t-m.born>MON_LIFE){ monKill(m,false); sayTip('💨 몬스터가 도망갔어요',1200); continue; }
    m.g.visible=m.quiz||t-m.born<MON_LIFE-5||Math.sin(t*16)>-.3;
    m.hb.position.set(pos.x,1,pos.z);
    if(m.quiz||m.stop>t){ pos.y=0; continue; }
    if(!m.goal||t>m.gT){ const q={x:AC.x+R(-1,1)*(AC.r-2),z:AC.z+R(-1,1)*(AC.r-2)}; clampArena(q,true); m.goal=[q.x,q.z]; m.gT=t+R(2,3.5); }
    const gx=m.goal[0]-pos.x, gz=m.goal[1]-pos.z, gd=Math.hypot(gx,gz);
    if(gd>.2){ const k=Math.min(1,1.4*dt/gd); pos.x+=gx*k; pos.z+=gz*k; m.g.rotation.y=Math.atan2(gx,gz); }
    pos.y=Math.abs(Math.sin(t*5+m.born))*.35; pushOut(pos,1.05); clampArena(pos,true);
    /* 눈요정도 가끔 잡으러 와요 (나오고 9초 뒤부터) */
    if(t-m.born>9&&Math.random()<dt*.07){ const ai=G.P.filter(p=>!p.me&&p.hand>0&&p.frz<t); if(ai.length){ ai.sort((a,b)=>Math.hypot(a.g.position.x-pos.x,a.g.position.z-pos.z)-Math.hypot(b.g.position.x-pos.x,b.g.position.z-pos.z)); throwAt(ai[0],m); } } } }
function monLand(b){ const m=b.to, from=b.from, p=m.g.position; if(!G||!G.mons.includes(m)||m.quiz) return;
  const w=wallBlock(b.sx,b.sz,p.x,p.z); if(w&&Math.hypot(b.lx-w.x,b.lz-w.z)<3.2){ puff(b.lx,.6,b.lz); if(from.me) sayTip('🧱 눈벽에 막혔어요! 다른 쪽에서 던져 봐요'); return; }
  if(Math.hypot(p.x-b.lx,p.z-b.lz)>b.rad+.3){ puff(b.lx,.2,b.lz); if(from.me) sayTip('💨 몬스터가 폴짝 피했어요!'); return; }
  if(!from.me){ /* 눈요정이 문제 풀기 */ if(Math.random()<.65){ if(G.mp){ mpEmit({k:'m',f:from.sl,id:m.id}); G.mp.dead[m.id]=1; if(G.co&&!(G.co.boss&&!G.co.boss.dead)) coS(4,null,from.sl); } else { from.score+=MON_PTS; if(G.mode==='team') G.ts[from.team]+=MON_PTS; if(G.co&&!m.cry) coS(4); if(G.co&&m.cry&&!(G.co.boss&&!G.co.boss.dead)) coS(4); } monKill(m,true); sayTip(m.cry?`💎 ${from.nm}이(가) 얼음 수정 문제를 풀었어요!`:`👾 ${from.nm}이(가) 몬스터 문제를 풀었어요! +${MON_PTS}`,1600); } else { puff(p.x,1,p.z,'❓'); m.goal=null; } return; }
  /* 내가 맞혔어요 → 문제 */
  m.quiz=true; const P0=G.P[0]; P0.imm=now()+40; st.path=[]; st.arrive=null; const q=mathQ(); monQ={q,m};
  const opts=q.o.slice().sort(()=>Math.random()-.5);
  info(m.cry?'💎 얼음 수정을 맞혔어요!':`👾 ${m.nm}를 맞혔어요!`,`<div class="lesson" style="text-align:left;font-size:18px">${q.q}</div><div class="grid2">${opts.map(o=>`<button class="opt" data-snmq="${encodeURIComponent(o)}" style="min-height:56px;font-size:18px">${o}</button>`).join('')}</div><div style="font-size:13px;color:var(--muted);margin-top:6px">${m.cry?(G.co.boss&&!G.co.boss.dead?'맞히면 수정이 깨져요':'맞히면 눈사람 +4'):`맞히면 +${MON_PTS}점`} · 문제를 푸는 동안은 눈덩이에 안 맞아요 🛡️</div>`); }
let monQ=null;
$('#infoB').addEventListener('click',e=>{ const b=e.target.closest('[data-snmq]'); if(!b||!monQ) return; const {q,m}=monQ; monQ=null; const ok=decodeURIComponent(b.dataset.snmq)===String(q.a);
  if(G){ const P0=G.P[0]; P0.imm=now()+1.5; if(ok){ P0.stat.mon=(P0.stat.mon||0)+1; if(G.mp){ mpEmit({k:'m',f:P0.sl,id:m.id}); G.mp.dead[m.id]=1; if(G.co&&!(m.cry&&G.co.boss&&!G.co.boss.dead)) coS(4,'q',P0.sl); } else { P0.score+=MON_PTS; if(G.mode==='team') G.ts[P0.team]+=MON_PTS; if(G.co&&!(m.cry&&G.co.boss&&!G.co.boss.dead)) coS(4,'q'); } monKill(m,true); } else if(G.mons.includes(m)&&m.cry){ m.quiz=false; m.born=now(); } else if(G.mons.includes(m)){ m.quiz=false; m.born=Math.min(m.born,now()-MON_LIFE+8); const p=m.g.position, q2={x:AC.x+R(-1,1)*(AC.r-3),z:AC.z+R(-1,1)*(AC.r-3)}; pushOut(q2,.8); puff(p.x,.8,p.z); p.x=q2.x; p.z=q2.z; m.goal=null; } }
  $('#infoB').innerHTML=`<div class="lesson" style="text-align:left">${ok?(m.cry?'⭕ 정답! 얼음 수정이 깨졌어요':`⭕ 정답! 몬스터를 잡았어요 <b>+${MON_PTS}점</b>`):`❌ 아쉬워요. 답은 <b>${q.a}</b>. ${m.cry?'수정을 다시 맞혀 봐요':'몬스터가 도망갔어요! 다시 맞혀 봐요'}`}<div style="font-size:15px;color:var(--muted);margin-top:6px">${q.ex}</div></div>`;
  if(ok) SFX.stamp&&SFX.stamp(); setTimeout(()=>{ if(!monQ) infoClose(); },ok?1500:2600); });
/* 초3 곱셈·나눗셈 문제 만들기 */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function numOpts(c,near){ const S=new Set([c]); const C=[c+1,c-1,c+near,c-near,c+10,c-10,c+2,c*2>c+20?c+near*2:c+3].filter(v=>v>0&&v!==c); while(S.size<4&&C.length) S.add(C.splice(Math.floor(Math.random()*C.length),1)[0]); let k=3; while(S.size<4) S.add(c+(k++)); return [...S].map(String); }
const MQ=[
  ()=>{ const a=ri(2,9), b=ri(2,9); return {q:`${a} × ${b} = ?`,a:String(a*b),o:numOpts(a*b,a),ex:`${a}단: ${a} × ${b} = ${a*b}`}; },
  ()=>{ let a=ri(11,49); if(a%10===0) a++; const b=ri(2,9), t=Math.floor(a/10)*10, u=a%10; return {q:`${a} × ${b} = ?`,a:String(a*b),o:numOpts(a*b,b*10/(Math.random()<.5?1:10)|0||b),ex:`${t} × ${b} = ${t*b}, ${u} × ${b} = ${u*b} → ${t*b} + ${u*b} = ${a*b}`}; },
  ()=>{ const b=ri(2,9), q=ri(2,9), c=b*q; const W=Math.random()<.4; return {q:W?`눈덩이 ${c}개를 ${b}명이 똑같이 나누면 한 명에 몇 개일까요?`:`${c} ÷ ${b} = ?`,a:String(q),o:numOpts(q,1),ex:`${b} × ${q} = ${c} 이니까 ${c} ÷ ${b} = ${q}`}; },
  ()=>{ const b=ri(2,4), q=ri(11,Math.floor(99/b)), c=b*q; return {q:`${c} ÷ ${b} = ?`,a:String(q),o:numOpts(q,10),ex:`${b} × ${q} = ${c} 이니까 ${c} ÷ ${b} = ${q}`}; },
  ()=>{ const b=ri(3,9), q=ri(2,9), r=ri(1,b-1), c=b*q+r, A=`${q} … ${r}`; const S=new Set([A]); for(const v of[`${q} … ${r===b-1?r-1:r+1}`,`${q+1} … ${r}`,`${q-1} … ${r}`,`${q} … ${b-r===r?r+1:b-r}`]) if(S.size<4) S.add(v); let k=2; while(S.size<4) S.add(`${q+k++} … ${r}`); return {q:`${c} ÷ ${b} 의 몫과 나머지는?`,a:A,o:[...S],ex:`${b} × ${q} = ${b*q}, ${c} − ${b*q} = ${r} → 몫 ${q}, 나머지 ${r}`}; },
  ()=>{ const a=ri(2,9), b=ri(3,9); const W=[`한 봉지에 눈사탕이 ${a}개씩, ${b}봉지에는 모두 몇 개일까요?`,`눈요정 ${b}마리가 눈덩이를 ${a}개씩 만들었어요. 모두 몇 개일까요?`][ri(0,1)]; return {q:W,a:String(a*b),o:numOpts(a*b,a),ex:`${a} × ${b} = ${a*b}`}; }];
function mathQ(){ const W=[3,4,3,2,2,2]; let r=Math.random()*W.reduce((a,b)=>a+b,0); for(let i=0;i<MQ.length;i++){ r-=W[i]; if(r<=0) return MQ[i](); } return MQ[0](); }

/* 황금 눈덩이 문제 */
let goldQ=null;
function goldAsk(){ if(!G||!G.started) return sayTip('✨ 황금 눈덩이는 눈싸움 하는 동안 받을 수 있어요',2200); const P0=G.P[0], t=now();
  if(P0.gold) return sayTip('이미 황금 눈덩이를 들고 있어요! 던져 봐요'); if((P0.gq||0)>t) return sayTip(`잠깐! ${Math.ceil(P0.gq-t)}초 뒤에 다시 받을 수 있어요`);
  walkTo([[PILLAR.x,PILLAR.z+1.3]],()=>{ if(!G) return; P0.imm=now()+30; qPick().then(q=>{ goldQ=q; if(!G){ P0.imm=0; return; }
    const opts=q.ox?['O','X']:q.o.slice().sort(()=>Math.random()-.5);
    info('✨ 황금 눈덩이 문제',`<div class="lesson" style="text-align:left;font-size:17px">${q.q}</div><div class="grid2">${opts.map(o=>`<button class="opt" data-sng="${encodeURIComponent(o)}" style="min-height:54px;font-size:16px">${o}</button>`).join('')}</div><div style="font-size:13px;color:var(--muted);margin-top:6px">문제를 푸는 동안은 눈덩이에 안 맞아요 🛡️</div>`); }); }); }
function qPick(){ const fallback=()=>{ const a=2+Math.floor(Math.random()*8), b=2+Math.floor(Math.random()*8), c=a*b, o=[c,c+a,c-b,c+1].filter((v,i,s)=>s.indexOf(v)===i).map(String); while(o.length<4) o.push(String(c+o.length*2)); return {q:`${a} × ${b} = ?`,o,a:String(c)}; };
  if(Math.random()<.35||typeof qbLoad!=='function') return Promise.resolve(fallback());
  return qbLoad('kh').then(Q=>{ const L=(Q.q||[]).filter(x=>(x.ox||(x.o&&x.o.length))&&!x.sa); return L.length?L[Math.floor(Math.random()*L.length)]:fallback(); }).catch(()=>fallback()); }
$('#infoB').addEventListener('click',e=>{ const b=e.target.closest('[data-sng]'); if(!b||!goldQ) return; const v=decodeURIComponent(b.dataset.sng), ok=v===String(goldQ.a); const q=goldQ; goldQ=null;
  if(G){ const P0=G.P[0]; P0.imm=now()+1.2; if(ok){ P0.gold=1; P0.hand=Math.max(P0.hand,1); } else P0.gq=now()+30; }
  $('#infoB').innerHTML=`<div class="lesson" style="text-align:left">${ok?'⭕ 정답! <b>황금 눈덩이</b>를 받았어요. 다음에 던지는 눈덩이가 황금이에요(맞히면 2점, 원이 더 넓어요).':`❌ 아쉬워요. 답은 <b>${q.a}</b>. 30초 뒤에 다시 도전!`}${q.ex?`<div style="font-size:14px;color:var(--muted);margin-top:6px">${q.ex}</div>`:''}</div>`;
  if(ok) SFX.stamp&&SFX.stamp(); setTimeout(infoClose,ok?1300:2200); });

/* =========================================================
   ⛄ 눈사람 지키기 (협동, 01-02 사용자: 눈사람 키우기 + 눈요정 습격 막기 + 마지막에 눈보라 거인)
   - 우리 편(나 + 눈요정 도우미 3)이 가운데 눈사람 옆에서 뭉치면(F) 눈사람이 +1 커져요.
   - 장난꾸러기 눈요정이 북쪽에서 몰려와 눈사람을 깎아 먹어요(-2~3). 맞히면 꽁꽁 → 도망가고 눈사람 +1.
   - 얼음 수정(25초·85초): 맞히고 곱셈·나눗셈 문제를 풀면 눈사람 +4.
   - 130초: 눈보라 거인 등장. 절반이 되면 얼음 방패 → 얼음 수정 3개를 문제로 깨야 해요. 물리치면 눈사람 +25.
   - 끝나면 눈사람 크기로 1~5단계 칭호.
   ========================================================= */
const CO={SN:{x:0,z:AC.z},NZ:AC.z-11.5,BOSS_AT:130,CRY_AT:[25,85],S0:10};
const CO_LV=[[0,'꼬마 눈사람','⛄'],[25,'씩씩한 눈사람','☃️'],[45,'든든한 눈사람','🛡️'],[70,'거대 눈사람','🏔️'],[100,'전설의 눈사람','👑']];
const coLv=S=>{ let k=0; CO_LV.forEach((v,i)=>{ if(S>=v[0]) k=i; }); return k; };
function coSnowman(){ const g=new THREE.Group(); g.position.set(CO.SN.x,0,CO.SN.z); sc.add(g); const w=LM('#F4F8FD'), w2=LM('#E3ECF6');
  add(new THREE.IcosahedronGeometry(.95,1),w,g,0,.85,0); add(new THREE.IcosahedronGeometry(.68,1),w2,g,0,2.05,0); add(new THREE.IcosahedronGeometry(.48,1),w,g,0,2.95,0);
  for(const sx of[-1,1]){ add(new THREE.SphereGeometry(.07,6,5),LM('#2B2B3A'),g,sx*.17,3.05,.42); const ar=add(B(.08,.08,.9),LM('#7A5134'),g,sx*.85,2.2,0); ar.rotation.z=sx*.9; ar.rotation.y=Math.PI/2; }
  const nose=add(new THREE.ConeGeometry(.08,.42,6),LM('#F2A34B'),g,0,2.95,.62); nose.rotation.x=Math.PI/2;
  add(new THREE.TorusGeometry(.55,.12,6,14),LM('#B5A5D9'),g,0,2.55,0).rotation.x=Math.PI/2;
  add(new THREE.CylinderGeometry(.34,.38,.4,10),LM('#2C3140'),g,0,3.45,0); add(new THREE.CylinderGeometry(.55,.55,.06,12),LM('#2C3140'),g,0,3.26,0);
  const t=label('⛄ 우리 눈사람 · 옆에서 뭉치면 쑥쑥',{size:26,bg:'#2B3E5C',fg:'#F3F8FF'}); t.position.y=4.3; g.add(t);
  const hb=hitBox(sc,2.6,3.6,2.6,CO.SN.x,1.6,CO.SN.z,()=>{ if(!G||!G.co) return; const P0=G.P[0], mp=me.position, a=Math.atan2(mp.x-CO.SN.x,mp.z-CO.SN.z); walkTo([[CO.SN.x+Math.sin(a)*2.2,CO.SN.z+Math.cos(a)*2.2]],()=>gather(P0)); },SNP); hb.userData.lbl='⛄ 눈사람 키우기';
  return {g,hb,t}; }
const coR=()=>G&&G.co?(.95*G.co.sm.g.scale.x+.55):1.5;
const nearSnow=p=>!!(G&&G.co)&&Math.hypot(p.g.position.x-CO.SN.x,p.g.position.z-CO.SN.z)<coR()+1.9;
function coS(d,x,src){ const C=G&&G.co; if(!C) return;
  if(G.mp){ if(src==null) return; mpEmit({k:'b',f:src,d}); C.pulse=now(); const p=C.sm.g.position; if(d>0&&x!=='q') pop(new THREE.Vector3(p.x+R(-.6,.6),coR()*2.6+.6,p.z),d>=4?'⭐':'❄️',sc,true); return; }
  const k0=coLv(C.S); C.S=Math.max(5,Math.min(150,C.S+d)); C.pulse=now();
  const p=C.sm.g.position; if(d>0&&x!=='q') pop(new THREE.Vector3(p.x+R(-.6,.6),coR()*2.6+.6,p.z),d>=4?'⭐':'❄️',sc,true);
  const k=coLv(C.S); if(k>k0){ sayTip(`${CO_LV[k][2]} 눈사람이 '${CO_LV[k][1]}'(${k+1}단계)이 되었어요!`,2200); SFX.stamp&&SFX.stamp(); } }
/* 친구와 함께일 땐 서버가 더한 눈사람 크기(j.sn)를 받아요 */
function coSet(S){ const C=G.co; if(S===C.S) return; const k0=coLv(C.S); if(S>C.S) C.pulse=now(); C.S=S; const k=coLv(S); if(k>k0){ sayTip(`${CO_LV[k][2]} 눈사람이 '${CO_LV[k][1]}'(${k+1}단계)이 되었어요!`,2200); SFX.stamp&&SFX.stamp(); } }
function coInit(){ G.co={S:CO.S0,shown:CO.S0,sm:coSnowman(),boss:null,won:false,cryI:0,pulse:0,nR:0,bd:0}; }
const RN=['장난꾸러기 콩눈','깔깔이','심술눈','휘잉이','얼음코','까불이','눈뭉치 도둑'];
function coHelper(i){ return Object.assign(mkFairy(i,0),{team:0,helper:1}); }
function coRaider(i){ const f=mkFairy(i+3,1); f.nm=RN[i%RN.length]; f.g.children.filter(c=>c.isSprite).forEach(s=>f.g.remove(s)); const t=label('😈 '+f.nm,{size:26,bg:'rgba(140,60,40,.85)'}); t.position.y=1.75; f.g.add(t); f.hb.userData.lbl='🎯 '+f.nm+' 막기';
  return Object.assign(f,{team:1,raider:1,rs:'wait',rt:0,ri:i}); }
function coSetup(){ coInit(); for(let i=0;i<3;i++) G.P.push(coHelper(i)); for(let i=0;i<6;i++) G.P.push(coRaider(i)); }
function coPlace(){ const pl=G.P.filter(p=>p.team===0); pl.forEach((p,k)=>{ const x=(k-(pl.length-1)/2)*2.6, z=CO.SN.z+6; p.g.position.set(x,0,z); p.g.rotation.y=Math.PI; });
  G.P.filter(p=>p.raider).forEach(p=>{ p.g.visible=false; p.imm=1e9; p.g.position.set(R(-8,8),0,CO.NZ); p.rt=0; }); }
/* 몇 마리가 나와 있을지: 시간이 갈수록 많아져요 (거인이 나오면 줄어요) */
function coWant(el){ const n=G.lv==='normal'?1:0; if(G.co.boss) return 1+n; return (el<45?1:el<90?2:3)+n; }
function raidFrame(p,dt,t){ const pos=p.g.position, C=G.co, el=t-G.t0, spd=(G.lv==='normal'?1.8:1.4);
  if(p.rs==='wait'){ p.g.visible=false; p.imm=1e9; if(t>p.rt&&G.P.filter(q=>q.raider&&q.rs!=='wait').length<coWant(el)&&!C.won){ p.rs='go'; p.g.visible=true; p.imm=0; p.frz=0; p.back=0; pos.set(R(-8.5,8.5),0,CO.NZ); puff(pos.x,.6,pos.z); p.rp=null; p.rpT=0; p.tcd=t+R(3,6); } return; }
  if(p.frz>t){ freezeLook(p,true); return; } freezeLook(p,false);
  if(p.back&&t>p.back){ p.back=0; puff(pos.x,.8,pos.z,'💨'); p.rs='wait'; p.rt=t+R(4,6.5); return; }
  if(C.won){ p.rs='flee'; }
  let gx,gz; if(p.rs==='go'){ gx=CO.SN.x; gz=CO.SN.z; } else { gx=pos.x*1.02; gz=CO.NZ-1; }
  if(!p.rp||t>p.rpT){ p.rp=detour(pos.x,pos.z,gx,gz)[0]; p.rpT=t+.7; }
  const dx=p.rp[0]-pos.x, dz=p.rp[1]-pos.z, d=Math.hypot(dx,dz);
  if(d>.15){ const k=Math.min(1,spd*(p.rs==='flee'?1.25:1)*dt/d); pos.x+=dx*k; pos.z+=dz*k; p.g.rotation.y=Math.atan2(dx,dz); pos.y=Math.abs(Math.sin(t*12+p.ri))*.1; }
  pushOut(pos,.4); clampArena(pos,true);
  if(p.rs==='go'&&Math.hypot(pos.x-CO.SN.x,pos.z-CO.SN.z)<coR()+.5){ const n=G.lv==='normal'?2:1; coS(-n,null,p.sl); puff(CO.SN.x+(pos.x-CO.SN.x)*.5,1.6,CO.SN.z+(pos.z-CO.SN.z)*.5,'-'+n); sayTip(`😈 ${p.nm}이(가) 눈사람을 깎아 먹었어요! 눈덩이로 막아요`,1500); p.rs='flee'; SFX.pop(); }
  if(p.rs==='flee'&&pos.z<CO.NZ+.6){ p.rs='wait'; p.rt=t+R(4,7); }
  /* 가끔 가까운 친구에게 던져요 */
  if(p.rs==='go'&&t>p.tcd){ p.tcd=t+R(5,8)*(G.lv==='normal'?.8:1); const P=G.P.filter(q=>q.team===0&&canHit(q)&&Math.hypot(q.g.position.x-pos.x,q.g.position.z-pos.z)<9); if(P.length){ p.hand=1; throwAt(p,P[Math.floor(Math.random()*P.length)]); } } }
/* 눈보라 거인 */
function coBoss(){ const C=G.co, g=new THREE.Group(); sc.add(g); const W=LM('#EAF2FB'), Bl=LM('#A9C6E3'), Ic=new THREE.MeshLambertMaterial({color:'#BFE6FF',emissive:'#6FB7E6',emissiveIntensity:.5});
  add(new THREE.IcosahedronGeometry(1.5,1),W,g,0,1.7,0).scale.set(1.15,1,1); add(new THREE.IcosahedronGeometry(.95,1),W,g,0,3.35,.1);
  add(new THREE.IcosahedronGeometry(.9,0),Bl,g,0,1.5,.75).scale.set(1,1.1,.5);
  for(const sx of[-1,1]){ const h=add(new THREE.ConeGeometry(.22,.9,5),Ic,g,sx*.55,4.2,0); h.rotation.z=-sx*.45; add(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:'#7FE3FF'}),g,sx*.34,3.5,.82);
    const arm=add(new THREE.IcosahedronGeometry(.55,0),W,g,sx*1.75,2.1,.1); arm.scale.set(.8,1.5,.8); add(new THREE.IcosahedronGeometry(.42,0),Bl,g,sx*1.85,1.1,.25);
    add(new THREE.IcosahedronGeometry(.5,0),Bl,g,sx*.75,.35,0).scale.set(1,.6,1.2); }
  const mo=add(new THREE.TorusGeometry(.32,.07,5,10,Math.PI),LM('#2B3E5C'),g,0,3.1,.86); mo.rotation.z=Math.PI;
  const t=label('🏔️ 눈보라 거인',{size:30,bg:'#2B3E5C',fg:'#E6F4FF'}); t.position.y=5.2; g.add(t);
  g.scale.setScalar(1.25); g.position.set(0,0,AC.z-7); puff(0,2,AC.z-7); puff(1,3,AC.z-7);
  const hp=(G.lv==='normal'?45:30)+Math.max(0,G.P.filter(p=>p.team===0&&!p.helper&&!p.me).length)*12;
  const b={boss:1,sl:99,nm:'눈보라 거인',g,hp,max:hp,frz:0,shield:0,imm:0,hand:99,stat:{hit:0,dodge:0,made:0,gold:0,mon:0},score:0,cd:now()+3,stun:0,half:false,team:2};
  b.hb=hitBox(sc,4.6,5.6,4.6,0,2.6,0,()=>{ if(G&&G.co&&G.co.boss===b) throwAt(G.P[0],b); },SNP); b.hb.userData.lbl='🎯 눈보라 거인에게 던지기';
  C.boss=b; PL.snow.tg=[1,1,4.6]; Object.assign(view,{dist:28}); SFX.stamp&&SFX.stamp(); sayTip('🏔️ 눈보라 거인이 나타났어요! 다 같이 눈덩이를 던져요',3000); return b; }
function bossFrame(dt,t){ const C=G.co, b=C.boss; if(!b||b.dead) return; const pos=b.g.position, el=t-G.t0, own=!G.mp||G.mp.host;
  if(G.mp) b.hp=Math.max(0,b.max-C.bd);
  if(!b.half&&b.hp<=b.max/2&&b.hp>0){ b.half=true; b.shield=1e9; b.shT=t; shieldLook(b,true); if(b.shG){ b.shG.scale.setScalar(3.2); b.shG.position.y=2.2; b.shG.material=new THREE.MeshLambertMaterial({color:'#BFE6FF',emissive:'#6FB7E6',emissiveIntensity:.4,transparent:true,opacity:.42,depthWrite:false}); }
    if(own) for(let i=0;i<3;i++) coCrystal(i,100+i); sayTip('🧊 거인이 얼음 방패를 켰어요! 얼음 수정 3개를 맞히고 문제를 풀어 깨요',3000); }
  if(b.hp<=0){ b.dead=true; C.won=true; b.shield=0; sc.remove(b.hb); const k=SNP.indexOf(b.hb); if(k>=0) SNP.splice(k,1); for(let i=0;i<4;i++) puff(pos.x+R(-1.5,1.5),R(1,4),pos.z+R(-1,1)); setTimeout(()=>{ sc.remove(b.g); },400);
    if(own) coS(25,null,99); sayTip('🎉 눈보라 거인을 물리쳤어요! 눈사람 +25',3000); SFX.stamp&&SFX.stamp(); if(!G.mp) G.end=Math.min(G.end,t+3.5); return; }
  const cleared=G.mp?[100,101,102].every(i=>G.mp.dead[i]):!G.mons.some(m=>m.cry);
  if(b.shield&&cleared&&t-(b.shT||0)>1){ b.shield=0; b.stun=t+5; shieldLook(b,false); sayTip('💥 얼음 방패가 깨졌어요! 거인이 어지러워요 · 지금 맞히면 2배!',2400); SFX.stamp&&SFX.stamp(); }
  b.hb.position.set(pos.x,2.6,pos.z);
  if(b.stun>t){ b.g.rotation.z=Math.sin(t*9)*.08; return; } b.g.rotation.z=0;
  pos.x=Math.sin(el*.32)*3.8; pos.y=Math.abs(Math.sin(t*1.6))*.12; b.g.rotation.y=Math.sin(el*.5)*.3;
  if(own&&t>b.cd&&!b.shield){ b.cd=t+(G.lv==='normal'?2.3:3)*(G.mp?.8:1)+R(0,.6);
    if(Math.random()<.3){ if(G.mp) mpEmit({k:'t',f:99,to:'s',g:0}); spawnBall(b,coSno(),false); sayTip('🏔️ 거인이 눈사람에게 얼음덩이를 던졌어요!',1200); }
    else { const P=G.P.filter(q=>q.team===0&&canHit(q)&&q.g.visible!==false&&!q.gone); if(P.length){ const me0=P.find(q=>q.me), to=me0&&Math.random()<(G.mp?.3:.45)?me0:P[Math.floor(Math.random()*P.length)]; if(G.mp) mpEmit({k:'t',f:99,to:to.sl,g:0}); spawnBall(b,to,false); } } } }
const coSno=()=>({sno:1,nm:'눈사람',g:G.co.sm.g,stat:{}});
function bossLand(b){ const B=b.to, from=b.from, t=now(); if(!G||!G.co||G.co.boss!==B||B.dead) return;
  if(B.shield){ puff(b.lx,2,b.lz,'🧊'); if(from.me) sayTip('🧊 얼음 방패! 빛나는 얼음 수정을 먼저 깨요 (문제 풀기)',1600); return; }
  const dmg=(b.gold?3:1)*(B.stun>t?2:1); from.stat.hit++; puff(B.g.position.x,2.4,B.g.position.z,'-'+dmg); SFX.sit&&SFX.sit();
  if(G.mp){ mpEmit({k:'g',f:from.sl,p:dmg}); G.co.bd+=dmg; } else { B.hp=Math.max(0,B.hp-dmg); from.score+=dmg; }
  if(from.me) sayTip(dmg>1?`💥 거인에게 ${dmg}배 명중!`:'🎯 거인 명중!',900); }
function snowLand(b){ if(!G||!G.co) return; puff(b.lx,1.4,b.lz,'-2'); if(!G.mp||G.mp.host) coS(-2,null,99); }
/* 얼음 수정: 몬스터처럼 맞히면 문제 (움직이지 않아요) */
function coCry(m){ m.cry=1; m.nm='얼음 수정'; m.g.children.slice().forEach(c=>m.g.remove(c));
  const ic=new THREE.MeshLambertMaterial({color:'#CFEFFF',emissive:'#7FC8F0',emissiveIntensity:.7,transparent:true,opacity:.9});
  add(new THREE.OctahedronGeometry(.7,0),ic,m.g,0,1.1,0).scale.set(.8,1.5,.8); add(new THREE.OctahedronGeometry(.35,0),ic,m.g,.55,.5,.2).scale.set(.8,1.4,.8); add(new THREE.OctahedronGeometry(.3,0),ic,m.g,-.5,.45,-.2).scale.set(.8,1.4,.8);
  const t=label('💎 얼음 수정 · 맞히고 문제!',{size:26,bg:'#2B5C7A',fg:'#E6F8FF'}); t.position.y=2.2; t.scale.multiplyScalar(1/1.4); m.g.add(t); m.stop=1e9; return m; }
function coCrystal(i,id){ const m=coCry(mkMon(i%MCOL.length));
  const S=[[-7,AC.z+1],[7,AC.z+1],[0,AC.z-6.2],[-5,AC.z+9],[5,AC.z+9]], s=G.co.boss&&!G.co.boss.dead?S[i%3]:S[3+(i%2)];
  m.g.position.set(s[0],0,s[1]); m.id=id!=null?id:G.monI++; m.born=now(); G.mons.push(m); puff(s[0],1,s[1]); SFX.pop(); return m; }
function coFrame(dt,t){ const C=G.co, el=t-G.t0;
  if(!G.mp||G.mp.host) for(const p of G.P) if(p.raider&&!p.rai) raidFrame(p,dt,t);
  if(!C.boss&&el>=CO.BOSS_AT) coBoss();
  while(C.cryI<CO.CRY_AT.length&&el>=CO.CRY_AT[C.cryI]){ C.cryI++; if(C.boss) continue; if(!G.mp||G.mp.host) coCrystal(C.cryI,C.cryI); sayTip('💎 얼음 수정이 나타났어요! 맞히고 문제를 풀면 눈사람 +4',2600); }
  bossFrame(dt,t);
  /* 눈사람 크기: 천천히 따라 커져요 */
  C.shown+=(C.S-C.shown)*Math.min(1,dt*3); const k=Math.min(2.1,.8+C.shown/50), pu=Math.max(0,1-(t-C.pulse)*3)*.06; C.sm.g.scale.setScalar(k+pu);
  C.sm.hb.scale.setScalar(k); C.sm.hb.position.y=1.6*k;
  /* 내가 눈사람 북쪽에 있으면 눈사람이 화면을 가려서 살짝 투명하게 */
  const see=me.position.z>CO.SN.z+.3, op=see?.55:1; if(C.op!==op){ C.op=op; C.sm.g.traverse(o=>{ if(o.isMesh&&o.material&&!o.isSprite){ if(!o.userData.om){ o.material=o.material.clone(); o.userData.om=1; } o.material.transparent=op<1; o.material.opacity=op; o.material.depthWrite=op>=1; } }); }
  /* 눈사람 안으로 못 들어가요 */
  const r=coR(); for(const p of G.P){ if(p.raider||!p.g.visible) continue; const q=p.g.position, dx=q.x-CO.SN.x, dz=q.z-CO.SN.z, d=Math.hypot(dx,dz); if(d<r&&d>.001){ q.x=CO.SN.x+dx/d*r; q.z=CO.SN.z+dz/d*r; } } }
/* 도우미 눈요정: 가까운 습격 눈요정 → 거인(얼음 방패면 수정) → 할 일 없으면 눈사람 키우기 */
function coTarget(p){ const C=G.co, pos=p.g.position; let best=null, bd=1e9;
  for(const q of G.P){ if(!q.raider||q.rs!=='go'||!canHit(q)) continue; const d=Math.hypot(q.g.position.x-CO.SN.x,q.g.position.z-CO.SN.z)+Math.hypot(q.g.position.x-pos.x,q.g.position.z-pos.z)*.3; if(d<bd){ bd=d; best=q; } }
  if(best&&bd<(C.boss&&!C.boss.dead?15:11)) return best;
  if(C.boss&&!C.boss.dead){ if(!C.boss.shield) return C.boss; const cr=G.mons.filter(m=>m.cry&&!m.quiz); if(cr.length) return cr[p.i%cr.length]; }
  return best; }

/* 로비 창 */
/* 12-31 학생 제보 '싸움 시작 눌렀는데 아무것도 안 돼요': 남은 판이 0이면 시작 버튼이 꺼져 있었는데 켜진 것과 똑같이 보였어요.
   → 0판이면 버튼이 '꽃 1송이로 충전하고 바로 시작'이 되고, 충전할 수 없으면 흐리게 보이고 누르면 까닭을 알려 줘요. */
function startBtn(n,bt){ const S='width:100%;min-height:54px;font-size:18px';
  if(n>=1) return `<button class="go" id="snStart" style="${S}">▶ 눈싸움 시작! (3분 · 1판 써요)</button>`;
  if(bt<DAYMAX&&(st.flowers||0)>=1) return `<button class="go" id="snStart" data-chg="1" style="${S}">🌸 꽃 1송이로 ${PER}판 충전하고 바로 시작!</button>`;
  return `<button class="go" id="snStart" data-why="1" style="${S};opacity:.5;filter:grayscale(1)">${bt>=DAYMAX?'오늘 판을 다 썼어요 · 내일 또 만나요':'🌸 꽃이 있어야 시작할 수 있어요'}</button>`; }
function openLobby(src){ if(G) return; if(snLeft()<=0) return snOut(); if(src==='pad'&&linked()) return padOpen(); const s=sLoad(), n=left(), bt=boughtToday();
  info(src==='pad'?'👫 모이는 판':'🤖 AI랑 바로 하기',`
  ${src==='pad'?`<div class="lesson" style="text-align:left;font-size:14px;margin:0 0 8px">친구들이 이 판 위에 함께 서면 같이 눈싸움을 해요 (최대 6명). <b>친구와 함께하기는 스터디아 통행증(로그인)으로 들어왔을 때 열려요.</b> 지금은 AI 눈요정들과 해요.</div>`:''}
  <div class="snTk"><span>❄️ ${n?'남은 판':leftTxt()}</span>${n?`<b>${n}판</b>`:''}<button class="opt" id="snCharge" ${bt>=DAYMAX||(st.flowers||0)<1?'disabled':''} style="min-height:44px">🌸 꽃 1송이 → ${PER}판</button></div>
  <div style="font-size:13px;color:var(--muted);margin:4px 2px 8px">⏰ 오늘 골짜기 시간 ${snMin()}분 남음 (하루 30분) · 내 꽃 ${st.flowers||0}송이 · 오늘 충전 ${bt}/${DAYMAX}번 · 남은 판은 이벤트 기간(2월 14일까지) 동안 그대로 있어요</div>
  <div class="snMode"><button data-snm="ffa" aria-pressed="${pick.mode==='ffa'}">🧍 개인전<small>나 + 눈요정 7마리, 모두가 상대</small></button><button data-snm="team" aria-pressed="${pick.mode==='team'}">🤝 팀전<small>달빛팀(나+눈요정 2) 대 별빛팀 눈요정 3</small></button><button data-snm="coop" aria-pressed="${pick.mode==='coop'}" class="coop">⛄ 협동 · 눈사람 지키기 <b style="background:#F07A6A;color:#fff;border-radius:8px;padding:1px 6px;font-size:12px">NEW</b><small>도우미 눈요정 3과 눈사람을 키우고, 장난꾸러기 눈요정을 막고, 마지막엔 🏔️ 눈보라 거인!</small></button></div>
  <div class="seg" style="display:flex;gap:8px;justify-content:center;margin:4px 0 10px"><button class="opt" data-snl="easy" aria-pressed="${pick.lv==='easy'}">🌱 쉬움</button><button class="opt" data-snl="normal" aria-pressed="${pick.lv==='normal'}">🔥 보통</button></div>
  ${startBtn(n,bt)}
  <div style="font-size:13px;color:var(--muted);margin-top:8px;line-height:1.6">❄️ 뭉치기로 눈덩이를 만들고(최대 3개) 🎯 던지기! 내 발밑에 눈꽃 원이 생기면 원 밖으로 피하거나 눈벽 뒤로 숨어요. 맞아도 탈락 없이 2초만 꽁꽁 얼어요.<br>👾 중간중간 <b>보너스 몬스터</b>가 나와요! 눈덩이로 맞히고 곱셈·나눗셈 문제를 풀면 +3점.<br>🪽 개인전 1등, 팀전은 이긴 팀의 최고 점수면 <b>눈꽃 날개</b>를 달아요.</div>`);
  SFX.pop(); }
$('#infoB').addEventListener('click',e=>{ const t=e.target;
  const m=t.closest('[data-snm]'); if(m){ pick.mode=m.dataset.snm; document.querySelectorAll('[data-snm]').forEach(b=>b.setAttribute('aria-pressed',b===m)); return; }
  const l=t.closest('[data-snl]'); if(l){ pick.lv=l.dataset.snl; document.querySelectorAll('[data-snl]').forEach(b=>b.setAttribute('aria-pressed',b===l)); return; }
  if(t.closest('#snCharge')){ if(charge()) openLobby(PADS.on?'pad':'ai'); return; }
  if(t.closest('#snStart')){ if(snLeft()<=0) return snOut(); if(left()<1){ if(!charge()) return; if(left()<1) return flash('충전한 판을 아직 못 불러왔어요. 잠깐 뒤에 다시 눌러 봐요'); } const s=sLoad(); s.used++; s.dn++; s.n++; sSave(s); infoClose(); walkTo([[0,AC.z+9]],null); setTimeout(()=>newGame(pick.mode,pick.lv),350); return; }
  if(t.closest('#snAgain')){ infoClose(); openLobby('ai'); return; }
  if(t.closest('#snPadGo')){ infoClose(); padIn=false; walkTo([[PADP.x,PADP.z]],null); return; }
  if(t.closest('#snPadStart')){ if(snLeft()<=0) return snOut(); padPoll('start',{mode:pick.mode,lv:pick.lv}); return; }
  if(t.closest('#snPadAi')){ padClose(true); openLobby('ai'); return; }
  if(t.closest('#snBye')){ infoClose(); return; } });

/* =========================================================
   👫 친구와 함께 (12-19 사용자 선택: 모이는 판 · 서버 k42 libSnow)
   - 모이는 판에 서면 방에 들어가요(서버 전체 방 1개, 최대 6명). 먼저 선 친구가 👑 판장.
   - 판장이 모드·난이도를 고르고 시작 → 모두 1판씩 쓰고 4.5초 뒤 같이 시작해요.
   - 개인전: 친구 + 눈요정으로 8명 채움 / 팀전: 친구들(달빛팀) 대 눈요정(별빛팀, 친구 수만큼, 최소 3).
   - 눈요정과 몬스터는 판장 기기가 움직여요(판장이 나가면 다음 친구 기기가 이어받아요).
   - 맞았는지는 맞는 쪽 기기가 정해요. 내 발밑 눈꽃 원은 내 화면 기준이라 피하기가 공평해요.
   - 경기 중엔 1.2초마다 주고받고, 친구 보기(libPres)는 잠깐 멈춰요(window.__snMP).
   ========================================================= */
const linked=()=>{ try{ return !!(link&&link()&&call); }catch(e){ return false; } };
/* 12-28 파이어베이스 시험(?fb=1): 같은 모양의 답을 주는 SNFB(world/w4-snowfb.js)로 주고받아요. 안 되면 원래 서버(k42)로. */
let FBON=!!(window.SNFB&&SNFB.on());
function snCall(b){ if(!FBON) return call('libSnow',b);
  try{ SNFB.setName((me.userData.look||{}).name||st.name); }catch(e){}
  return SNFB.call(b).catch(e=>{ if(e.code==='fb_down'){ FBON=false; return call('libSnow',b); } throw e; }); }
const SYNC_S=()=>FBON?.25:1.2, PAD_MS=()=>FBON?700:2000;
function mpEmit(e){ if(G&&G.mp) G.mp.q.push(e); }
function owns(p){ return !!(p.me||(G&&G.mp&&G.mp.host&&(p.ai||p.mon||p.raider||p.sno))); }
const PADS={on:false,timer:0,busy:false,joined:false,host:false,j:null};
function rmFrame(p,dt,t){ const pos=p.g.position;
  if(p.raider){ const vis=p.tz!=null&&p.tz<30; if(!vis){ p.g.visible=false; p.imm=1e9; return; } if(!p.g.visible){ pos.x=p.tx; pos.z=p.tz; } p.g.visible=true; p.imm=0; }
  if(p.tx!=null){ const dx=p.tx-pos.x, dz=p.tz-pos.z, d=Math.hypot(dx,dz); if(d>8){ pos.x=p.tx; pos.z=p.tz; } else { const k=Math.min(1,dt*3.2); pos.x+=dx*k; pos.z+=dz*k; }
    if(d>.15){ p.g.rotation.y=Math.atan2(dx,dz); pos.y=Math.abs(Math.sin(t*9+p.sl))*.08; } else pos.y=0; }
  freezeLook(p,p.frz>t); if(p.shield>t) shieldLook(p,true); else if(p.shG) shieldLook(p,false);
  if(p.g.userData.w&&p.g.userData.w.userData.sides){ const s=Math.sin(t*3.2)*.28; p.g.userData.w.userData.sides.forEach((w,i)=>{ w.rotation.y=(i?-1:1)*(.35+s); }); } }
function mpP(sl){ return sl===99&&G.co?G.co.boss:G.P.find(p=>p.sl===sl); }
function newGameMP(R){ const seed=(R.seed||0)%FAIRY.length, off=R.now/1000-now(), co=R.mode==='coop', team=R.mode==='team'||co;
  G={mode:R.mode,lv:R.lv,seed,t0:R.t0/1000-off,end:R.end/1000-off,P:[],balls:[],ts:[0,0],over:false,started:false,mons:[],monI:0,cdN:0,
     mp:{slot:R.me,host:R.host===R.me,ack:0,q:[],dead:{},last:0,busy:false,err:0}};
  window.__snMP=true;
  const meP={nm:st.name||'나',g:me,me:1,sl:R.me,team:team?0:-1}; G.P.push(meP);
  R.pl.forEach((o,i)=>{ if(i===R.me) return; const g=mkAv({id:'sn'+i,n:o.n,look:o.lk||{}}); sc.add(g);
    const hb=hitBox(sc,1.1,1.6,1.1,0,.8,0,null,SNP); hb.userData.lbl='🎯 '+o.n+'에게 던지기'; G.P.push({nm:o.n,g,hb,rm:1,sl:i,team:team?0:-1}); });
  if(co){ coInit(); const hl=R.hl||0; for(let i=0;i<R.ai;i++){ const f=i<hl?coHelper(i):coRaider(i-hl); f.sl=10+i; G.P.push(f); } }
  else for(let i=0;i<R.ai;i++){ const f=mkFairy(i,team?1:-1); f.sl=10+i; f.team=team?1:-1; G.P.push(f); }
  const host=G.mp.host;
  G.P.forEach(p=>{ Object.assign(p,{hand:1,frz:0,shield:0,hits:[],score:0,imm:0,gt:0,stat:{hit:0,dodge:0,made:0,gold:0,mon:0},gold:0,thrCd:0,ai:(!p.me&&p.sl>=10&&host&&!p.raider)?{goal:null,gT:0,cd:R0(1.2,2.4),dodge:null}:null,rai:(!p.me&&p.sl>=10&&!host)?1:0});
    const c=p.team===0?'#B5A5D9':p.team===1?'#FFD28A':(p.me?'#FFE7A8':null); if(c) p.ring=teamRing(c); });
  /* 자리는 모든 화면에서 같게: 자리 번호 순서로 */
  const ord=G.P.slice().sort((a,b)=>a.sl-b.sl);
  ord.forEach((p,i)=>{ let x,z; if(team){ const same=ord.filter(q=>q.team===p.team), k=same.indexOf(p); x=(k-(same.length-1)/2)*3.2; z=AC.z+(p.team===0?8:-8); }
    else { const a=Math.PI/2+i/ord.length*Math.PI*2; x=AC.x+Math.cos(a)*9.8; z=AC.z+Math.sin(a)*9.8; }
    p.g.position.set(x,0,z); p.g.rotation.y=Math.atan2(AC.x-x,AC.z-z); if(!p.me){ p.tx=x; p.tz=z; } if(p.hb) p.hb.userData.act=()=>throwAt(meP,p); });
  if(co){ coPlace(); G.P.forEach(p=>{ if(p.helper&&p.hb) p.hb.userData.lbl='🤝 '+p.nm+' (도우미)'; if(!p.me&&!p.raider){ p.tx=p.g.position.x; p.tz=p.g.position.z; } if(p.raider){ p.tz=40; p.tx=p.g.position.x; } }); }
  st.path=[]; st.arrive=null; Object.assign(view,{yaw:0,pitch:.86,dist:21}); PL.snow.tg=[1,1,1.2]; if(co){ Object.assign(view,{pitch:.98,dist:26}); PL.snow.tg=[1,1,1.6]; }
  hud.classList.add('on'); btns.classList.add('on'); { const hn=G.co?HINT_CO:HINT_PLAY; $('#hint').textContent=hn; PL.snow.hint=hn; } }
const R0=(a,b)=>a+Math.random()*(b-a);
async function mpSync(force){ const M=G&&G.mp; if(!M||M.busy) return; const t=now(); if(!force&&t-M.last<(M.err>2?3:SYNC_S())) return; M.busy=true; M.last=t;
  const P0=G.P[0], fz=p=>Math.max(0,Math.round((p.frz-t)*1000)), sh=p=>p.shield>t?Math.round((p.shield-t)*1000):0;
  const s={x:me.position.x,z:me.position.z,r:me.rotation.y,h:P0.hand,f:fz(P0),sh:sh(P0)};
  if(M.host){ s.ai=G.P.filter(p=>p.sl>=10).sort((a,b)=>a.sl-b.sl).map(p=>[p.g.position.x,p.raider&&(p.rs==='wait'||!p.g.visible)?40:p.g.position.z,p.g.rotation.y,fz(p),sh(p)]); s.mo=G.mons.map(m=>[m.id,m.k,m.g.position.x,m.g.position.z]); }
  const ev=M.q.splice(0);
  try{ const j=await snCall({op:'sync',s,ev,ack:M.ack}); M.err=0; if(G&&G.mp===M) mpApply(j); }
  catch(e){ M.err++; if(G&&G.mp===M) M.q.unshift(...ev); }
  finally{ M.busy=false; } }
function mpApply(j){ const M=G.mp, t=now(); if(j.st!=='play'||!j.in) return;
  /* 판장이 바뀌면 눈요정·몬스터를 이어받거나 넘겨줘요 */
  if(j.host===M.slot&&!M.host){ M.host=true; G.P.forEach(p=>{ if(p.rai){ p.rai=0; if(p.raider){ p.rs=p.g.visible?'go':'wait'; p.rt=t+2; p.back=0; } else p.ai={goal:null,gT:0,cd:R0(1,2),dodge:null}; p.hand=Math.max(1,p.hand||0); p.tx=null; } }); G.mons.forEach(m=>{ m.tx=null; m.born=Math.min(m.born,t); }); }
  else if(j.host!==M.slot&&M.host){ M.host=false; G.P.forEach(p=>{ if(p.ai||(p.raider&&p.sl>=10)){ p.ai=null; p.rai=1; } }); }
  for(const k in (j.ps||{})){ const sl=+k, v=j.ps[k]; if(sl===M.slot) continue; const p=mpP(sl); if(!p) continue;
    p.tx=v.x; p.tz=v.z; p.hand=v.h; p.frz=t+(v.f||0)/1000; p.shield=v.sh?t+v.sh/1000:0; p.gone=!!v.gone; p.g.visible=!v.gone;
    if(sl===j.host&&!M.host){ (v.ai||[]).forEach((a,i)=>{ const q=mpP(10+i); if(q&&q.rai){ q.tx=a[0]; q.tz=a[1]; q.frz=t+(a[3]||0)/1000; q.shield=a[4]?t+a[4]/1000:0; } });
      const ids={}; (v.mo||[]).forEach(([id,kk,x,z])=>{ ids[id]=1; if(M.dead[id]) return; let m=G.mons.find(q=>q.id===id); if(!m){ m=mkMon(kk); if(G.co) coCry(m); m.id=id; m.g.position.set(x,0,z); m.born=now(); G.mons.push(m); SFX.pop(); if(!G.co) sayTip(`👾 보너스 몬스터 등장! 눈덩이로 맞히고 문제를 풀면 +${MON_PTS}점`,2400); else if(id<100) sayTip('💎 얼음 수정이 나타났어요! 맞히고 문제를 풀면 눈사람 +4',2400); } m.tx=x; m.tz=z; });
      G.mons.slice().forEach(m=>{ if(!ids[m.id]&&!m.quiz) monKill(m,false); }); } }
  G.P.forEach(p=>{ p.score=(j.sc||{})[p.sl]||0; }); G.ts=(j.ts||[0,0]).slice();
  if(G.co&&j.sn!=null){ coSet(j.sn); G.co.bd=j.bd||0; }
  for(const e of (j.ev||[])){ if(e.i<=M.ack) continue; M.ack=e.i; if(e.by===M.slot) continue; mpEvent(e); } }
function mpEvent(e){ const M=G.mp, P0=G.P[0];
  if(e.k==='g'){ const b=G.co&&G.co.boss; if(b&&!b.dead) puff(b.g.position.x,2.4,b.g.position.z,'-'+e.p); return; }
  if(e.k==='t'){ const from=mpP(e.f); let to=null; if(e.to==='s'&&G.co) to=coSno(); else if(typeof e.to==='string'){ const id=+e.to.slice(1); to=G.mons.find(m=>m.id===id); } else to=mpP(e.to);
    if(!from||!to||G.over) return; if(from.rm||from.rai) from.hand=Math.max(0,(from.hand||1)-1); spawnBall(from,to,!!e.g); return; }
  if(e.k==='h'){ const to=mpP(e.to), from=mpP(e.f); if(to&&!to.me){ const p=to.g.position; puff(p.x,1,p.z,'퍽!'); to.frz=Math.max(to.frz||0,now()+2); }
    if(e.f===M.slot){ P0.stat.hit++; sayTip(e.p===2?'✨ 황금 명중! +2':`🎯 ${to?to.nm:'친구'} 맞혔다! +1`,1200); } return; }
  if(e.k==='m'){ M.dead[e.id]=1; const m=G.mons.find(q=>q.id===e.id); if(m){ if(monQ&&monQ.m===m){ monQ=null; infoClose(); } monKill(m,true); } const who=mpP(e.f); sayTip(G.co?`💎 ${who?who.nm:'친구'}이(가) 얼음 수정 문제를 풀었어요!`:`👾 ${who?who.nm:'친구'}이(가) 몬스터 문제를 풀었어요! +${MON_PTS}`,1600); } }

/* 모이는 판 창 */
function padOpen(){ if(G) return; PADS.on=true; PADS.j=null; info('👫 모이는 판 · 친구와 함께','<div id="snPad"><div class="lesson" style="font-size:15px">판에 서는 중…</div></div>'); SFX.pop();
  padPoll(left()>=1?'join':'poll'); clearInterval(PADS.timer); PADS.timer=setInterval(()=>{ if(PADS.on&&!document.hidden) padPoll(PADS.joined||left()<1?'poll':'join'); },PAD_MS()); }
function padClose(leave){ if(!PADS.on) return; PADS.on=false; clearInterval(PADS.timer); if(leave&&PADS.joined) snCall({op:'leave'}).catch(()=>{}); PADS.joined=false; PADS.host=false; }
async function padPoll(op,extra){ if(PADS.busy&&op!=='start') return; PADS.busy=true;
  try{ const j=await snCall(Object.assign({op,lk:look()},PADS.host?{mode:pick.mode,lv:pick.lv}:{},extra||{})); if(!PADS.on) return;
    if(j.st==='play'){ if(j.in) return padGo(j); PADS.joined=false; PADS.j=j; return padRender(); }
    PADS.joined=!!j.in; PADS.host=!!j.host; PADS.j=j; padRender(); }
  catch(e){ if(PADS.on){ PADS.err=e.message||'연결이 잠깐 끊겼어요'; padRender(); } }
  finally{ PADS.busy=false; } }
function padGo(j){ if(snLeft()<=0){ padClose(true); infoClose(); return snOut(); } const s=sLoad(); s.used++; s.dn++; s.n++; s.mp=(s.mp||0)+1; sSave(s); padClose(false); infoClose(); newGameMP(j); }
function padRender(){ const box=$('#snPad'); if(!box||!PADS.on) return; const j=PADS.j||{}, n=left(), bt=boughtToday(), err=PADS.err; PADS.err='';
  const tk=`<div class="snTk"><span>❄️ ${n?'남은 판':leftTxt()}</span>${n?`<b>${n}판</b>`:''}<button class="opt" id="snCharge" ${bt>=DAYMAX||(st.flowers||0)<1?'disabled':''} style="min-height:44px">🌸 꽃 1송이 → ${PER}판</button></div>`;
  let h=`<div style="font-size:13px;color:var(--muted);margin:4px 2px 8px">⏰ 오늘 골짜기 시간 ${snMin()}분 남음 (하루 30분)</div>`;
  if(j.st==='play'){ const sec=Math.max(0,Math.ceil((j.end-j.now)/1000)); h=`<div class="lesson" style="font-size:15px">⛄ 지금 다른 친구들이 눈싸움 중이에요. 약 <b>${Math.floor(sec/60)}분 ${sec%60}초</b> 뒤에 판이 다시 열려요.</div>`; }
  else if(n<1&&!PADS.joined){ h+=`<div class="lesson" style="font-size:15px">남은 판이 있어야 판에 설 수 있어요. 꽃 1송이로 ${PER}판을 충전해요!</div>`; }
  else if(j.full){ h+=`<div class="lesson" style="font-size:15px">판이 가득 찼어요 (최대 ${j.max}명). 조금 뒤에 다시 와요!</div>`; }
  else if(j.m){ const M=j.m, k=M.length, ai=pick.mode==='team'?Math.max(3,k):Math.max(0,8-k);
    h+=`<div style="font:700 15px 'Gowun Dodum';margin:6px 2px">판 위의 친구 ${k}/${j.max||6}명</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${M.map((x,i)=>`<span style="background:${x.me?'#EEE8FA':'#F4F7FB'};border:2px solid ${x.me?'#8C7AC0':'#D7E3EE'};border-radius:14px;padding:5px 10px;font:700 15px 'Gowun Dodum'">${i===0?'👑 ':''}${esc(x.n)}${x.me?' (나)':''}</span>`).join('')}</div>`;
    if(PADS.host){ h+=`<div class="snMode"><button data-snm="ffa" aria-pressed="${pick.mode==='ffa'}">🧍 개인전<small>친구 ${k} + 눈요정 ${Math.max(0,8-k)}, 모두가 상대</small></button><button data-snm="team" aria-pressed="${pick.mode==='team'}">🤝 팀전<small>달빛팀(친구 ${k}) 대 별빛팀 눈요정 ${Math.max(3,k)}</small></button><button data-snm="coop" aria-pressed="${pick.mode==='coop'}" class="coop">⛄ 협동 · 눈사람 지키기 <b style="background:#F07A6A;color:#fff;border-radius:8px;padding:1px 6px;font-size:12px">NEW</b><small>친구 ${k}${Math.max(0,4-k)?` + 도우미 ${Math.max(0,4-k)}`:''}이 함께 눈사람을 키우고 장난꾸러기를 막아요. 마지막엔 🏔️ 눈보라 거인!</small></button></div>
      <div class="seg" style="display:flex;gap:8px;justify-content:center;margin:4px 0 10px"><button class="opt" data-snl="easy" aria-pressed="${pick.lv==='easy'}">🌱 쉬움</button><button class="opt" data-snl="normal" aria-pressed="${pick.lv==='normal'}">🔥 보통</button></div>
      <button class="go" id="snPadStart" style="width:100%;min-height:54px;font-size:18px" ${k<2?'disabled':''}>${k<2?'친구를 기다리는 중…':`▶ 친구 ${k}명과 시작! (모두 1판씩 써요)`}</button>`; }
    else { const md=j.mode==='coop'?'⛄ 눈사람 지키기':j.mode==='team'?'🤝 팀전':'🧍 개인전'; h+=`<div class="lesson" style="font-size:15px">👑 판장 <b>${esc(M[0]?M[0].n:'')}</b>이(가) 시작하기를 기다려요 · ${md} · ${j.lv==='normal'?'🔥 보통':'🌱 쉬움'}</div>`; }
    if(k<2) h+=`<div style="font-size:13px;color:var(--muted);margin:8px 2px">친구가 이 판에 서면 이름이 떠요. 친구에게 "눈꽃 골짜기 모이는 판으로 와!" 하고 말해 봐요.</div>`; }
  else h+=`<div class="lesson" style="font-size:15px">판에 서는 중…</div>`;
  box.innerHTML=tk+(err?`<div style="color:#B04A4A;font:700 14px 'Gowun Dodum';margin:6px 2px">${esc(err)}</div>`:'')+h+
    `<button class="ghost" id="snPadAi" style="width:100%;margin-top:10px">🤖 기다리지 않고 AI 눈요정들이랑 하기</button>
    <div style="font-size:13px;color:var(--muted);margin-top:8px;line-height:1.6">판에서 내려오거나 창을 닫으면 판에서 나가요. 친구와 함께는 서버 전체에서 한 판만 열려요(최대 6명).</div>`; }
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* 결과 */
const STK=[['hit','🎯','명중왕','가장 많이 맞혔어요'],['dodge','💨','피하기왕','눈덩이를 가장 많이 피했어요'],['made','❄️','눈 뭉치기 장인','눈덩이를 가장 많이 만들었어요'],['gold','✨','황금 눈덩이 박사','문제를 풀고 황금 눈덩이를 던졌어요'],['mon','👾','몬스터 박사','수학 몬스터 문제를 맞혔어요']];
function result(g){ const P0=g.P[0], s=sLoad(); Object.keys(P0.stat).forEach(k=>s.st[k]=(s.st[k]||0)+P0.stat[k]); sSave(s);
  let top=false, head='';
  if(g.co){ const C=g.co, k=coLv(C.S), L=g.P.filter(p=>p.team===0).sort((a,b)=>b.score-a.score); top=k>=2||C.won;
    head=`<div style="text-align:center;font-size:64px;line-height:1.1">${CO_LV[k][2]}</div><div style="text-align:center;font:700 22px 'Gowun Dodum';margin:4px 0">${k+1}단계 · ${CO_LV[k][1]}</div>
    <div style="text-align:center;font-size:15px;color:var(--muted)">눈사람 크기 <b>${C.S}</b> · ${C.won?'🏔️ <b>눈보라 거인을 물리쳤어요!</b>':C.boss?'🏔️ 거인이 도망갔어요. 다음엔 꼭!':'거인이 나오기 전에 끝났어요'}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0">${L.map(p=>`<span style="background:${p.me?'#EEE8FA':'#F4F7FB'};border:2px solid ${p.me?'#8C7AC0':'#D7E3EE'};border-radius:14px;padding:5px 10px;font:700 14px 'Gowun Dodum'">${p.me?'<u>'+p.nm+'</u>':p.nm} 도움 ${p.score}</span>`).join('')}</div>`; }
  else if(g.mode==='team'){ const [a,b]=g.ts; top=a>b; head=`<div class="snTk" style="justify-content:center;font-size:20px"><span style="color:#6E5AA8">🌙 달빛팀 ${a}</span> : <span style="color:#A8761C">${b} 별빛팀 ⭐</span></div><div style="text-align:center;font:700 20px 'Gowun Dodum';margin:10px 0">${a>b?'🎉 우리 달빛팀이 이겼어요!':a===b?'🤝 비겼어요! 아슬아슬했어요':'💪 아쉽게 졌어요! 다음 판엔 꼭!'}</div>`; }
  else { const L=g.P.slice().sort((x,y)=>y.score-x.score); const rk=L.indexOf(P0)+1; top=rk<=3;
    const pod=[L[1],L[0],L[2]].map((p,i)=>p?`<div style="height:${[70,96,56][i]}px"><b>${['🥈','🥇','🥉'][i]}</b>${p.me?'<u>'+p.nm+'</u>':p.nm} ${p.score}</div>`:'').join('');
    head=`<div class="snPod">${pod}</div><div style="text-align:center;font:700 18px 'Gowun Dodum'">${top?`🎉 ${rk}등! 시상대에 올랐어요`:'내 점수'} · ${P0.score}점</div>`; }
  /* ❄️ 1등 = 눈꽃 날개 (12-18 사용자). 개인전 1등(같은 점수 1등 포함), 팀전은 이긴 팀에서 내 점수가 가장 높을 때. 점수 0점이면 없어요 */
  let win1=false; if(P0.score>0&&!g.co){ if(g.mode==='team'){ const mates=g.P.filter(p=>p.team===P0.team); win1=g.ts[0]>g.ts[1]&&P0.score>=Math.max(...mates.map(p=>p.score)); } else win1=P0.score>=Math.max(...g.P.map(p=>p.score)); }
  if(win1&&typeof wingGive==='function') setTimeout(()=>{ try{ wingGive('snow'); }catch(e){} },600);
  /* 칭찬 스티커: 내가 제일 잘한 것 하나 (모두 하나씩 받아요) */
  const st0=P0.stat; let best=null, bs=-1; for(const [k,ic,t,d] of STK){ const mine=st0[k]||0; const most=Math.max(...g.P.map(p=>p.stat[k]||0)); const sc0=(k==='gold'||k==='mon'?mine*3:mine)+(mine>=most&&mine>0?5:0); if(sc0>bs){ bs=sc0; best=[ic,t,d]; } }
  if(bs<=0) best=['⛄','눈싸움 새싹','끝까지 함께 했어요'];
  if(g.co&&g.co.won) best=['🏔️','거인 사냥꾼','모두 힘을 합쳐 눈보라 거인을 물리쳤어요']; else if(g.co&&coLv(g.co.S)>=3) best=['⛄','눈사람 지킴이','눈사람을 거대하게 키웠어요'];
  const nth=s.dn, xk='snow:'+Math.min(nth,4); let xp=0; if(nth<=3&&typeof xpAdd==='function') xp=xpAdd(xk,15+(top?5:0),'❄️ 눈싸움')||0;
  info(g.co?'⛄ 눈사람 지키기 끝!':'❄️ 눈싸움 끝!',`${head}${win1?`<div class="snStk" style="background:#E6F4FF;border-color:#8FC6EE"><span>🪽</span><div><b>1등! 눈꽃 날개</b>를 달았어요<div style="font-size:13px;color:var(--muted);font-weight:400">이번 달 말까지 내 날개예요 · 🏡 나의 집 날개 옷장에서 바꿔 달 수 있어요</div></div></div>`:''}<div class="snStk"><span>${best[0]}</span><div>칭찬 스티커 <b>${best[1]}</b><div style="font-size:13px;color:var(--muted);font-weight:400">${best[2]}</div></div></div>
   <div style="font-size:14px;color:var(--muted)">🎯 맞힘 ${st0.hit} · 💨 피함 ${st0.dodge} · ❄️ 뭉침 ${st0.made}${st0.gold?` · ✨ 황금 ${st0.gold}`:''}${st0.mon?` · 👾 몬스터 ${st0.mon}`:''}${xp?` · 경험치 +${xp}`:nth>3?' · 오늘 눈싸움 경험치는 다 받았어요':''}</div>
   <div class="row"><button class="ghost" id="snBye">로비로</button>${g.mp?`<button class="go" id="snPadGo">👫 모이는 판으로 (${leftTxt()})</button>`:`<button class="go" id="snAgain">🔁 한 판 더 (${leftTxt()})</button>`}</div>`);
  SFX.stamp&&SFX.stamp(); }

/* =========================================================
   5) 매 프레임
   ========================================================= */
function pushOut(p,r){ for(const w of WALLS){ const hx=w.w/2+r, hz=w.d/2+r, dx=p.x-w.x, dz=p.z-w.z; if(Math.abs(dx)<hx&&Math.abs(dz)<hz){ const ox=hx-Math.abs(dx), oz=hz-Math.abs(dz); if(ox<oz) p.x=w.x+Math.sign(dx||1)*hx; else p.z=w.z+Math.sign(dz||1)*hz; } } }
function clampArena(p,inGame){ const cx=inGame?AC.x:0, cz=inGame?AC.z:0, rr=inGame?AC.r-.45:24.6, dx=p.x-cx, dz=p.z-cz, d=Math.hypot(dx,dz); if(d>rr){ p.x=cx+dx/d*rr; p.z=cz+dz/d*rr; } }
/* 눈벽 돌아가기: 누른 곳까지 곧장 가는 길이 벽에 막히면 모서리 하나를 거쳐 가요 */
function detour(ax,az,bx,bz){ for(const w of WALLS){ if(!segBox(ax,az,bx,bz,w,.42)) continue; const C=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>[w.x+sx*(w.w/2+.75),w.z+sz*(w.d/2+.75)]).filter(([x,z])=>!segBox(ax,az,x,z,w,.4)&&!segBox(x,z,bx,bz,w,.4));
  if(C.length){ C.sort((p,q)=>(Math.hypot(p[0]-ax,p[1]-az)+Math.hypot(p[0]-bx,p[1]-bz))-(Math.hypot(q[0]-ax,q[1]-az)+Math.hypot(q[0]-bx,q[1]-bz))); return [C[0],[bx,bz]]; } } return [[bx,bz]]; }
let lastPath=null, prevMe=null, lastT=now(), padIn=false;
function aiFrame(p,dt,t){ const A=p.ai, L=LV[G.lv], pos=p.g.position;
  if(p.frz>t){ freezeLook(p,true); return; } freezeLook(p,false);
  if(p.shield&&p.shield<t){ shieldLook(p,false); p.shield=0; }
  /* 피하기 */
  if(A.dodge&&t>=A.dodge.at){ const b=A.dodge.b; A.dodge=null; if(G.balls.includes(b)){ const ax=pos.x-b.sx, az=pos.z-b.sz, d=Math.hypot(ax,az)||1; const s=Math.random()<.5?1:-1; A.goal=[pos.x-az/d*2.2*s,pos.z+ax/d*2.2*s]; A.fast=t+.9; A.gT=t+1.2; } }
  /* 뭉치기 */
  if(p.gt){ if(t>=p.gt){ p.gt=0; if(p.bld){ p.bld=0; if(nearSnow(p)){ coS(1,null,p.sl); if(!G.mp) p.score++; p.stat.made++; } } else { p.hand=Math.min(3,p.hand+1); p.stat.made++; } } else return; }
  if(G.mode==='coop'){ const tg=coTarget(p); if(!tg){ /* 할 일이 없으면 눈사람 키우기 */ const a=p.i*1.9, gx=CO.SN.x+Math.sin(a)*(coR()+1.1), gz=CO.SN.z+Math.cos(a)*(coR()+1.1), dx=gx-pos.x, dz=gz-pos.z, d=Math.hypot(dx,dz);
      if(d>.4){ const k=Math.min(1,L.spd*dt/d); pos.x+=dx*k; pos.z+=dz*k; p.g.rotation.y=Math.atan2(dx,dz); pos.y=Math.abs(Math.sin(t*11+p.i))*.08; pushOut(pos,.4); clampArena(pos,true); } else { p.g.rotation.y=Math.atan2(CO.SN.x-pos.x,CO.SN.z-pos.z); pos.y=0; gather(p,true); } return; }
    A.tgt=tg; }
  if(p.hand<=0&&!(A.fast>t)){ gather(p,false); return; }
  /* 목표 고르기 */
  if(G.mode!=='coop'&&(!A.tgt||!G.P.includes(A.tgt)||Math.random()<dt*.15)){ const F=foes(p); const w=F.map(q=>(q.me?(G.mode==='ffa'?.7:1.1):1)*(canHit(q)?1:.15)); let r=Math.random()*w.reduce((a,b)=>a+b,0); A.tgt=F[0]; for(let i=0;i<F.length;i++){ r-=w[i]; if(r<=0){ A.tgt=F[i]; break; } } }
  const tg=A.tgt, tp=tg.g.position, d=Math.hypot(tp.x-pos.x,tp.z-pos.z);
  /* 던지기 */
  A.cd-=dt; if(A.cd<=0&&d<15.5&&canHit(tg)&&p.hand>0&&!(tg.me&&G.P[0].imm>t)){ throwAt(p,tg); const [a,b]=L.cd; A.cd=R(a,b)*(G.mode==='team'&&p.team===1?1.2:G.mode==='coop'?1.1:1); if(G.mode==='team'&&p.team===0) A.cd*=1.1; }
  /* 움직이기 */
  if(!A.goal||t>A.gT){ const want=R(6,11), ang=Math.atan2(pos.x-tp.x,pos.z-tp.z)+R(-.9,.9); let gx=tp.x+Math.sin(ang)*want, gz=tp.z+Math.cos(ang)*want;
    if(G.mode==='team'){ const home=AC.z+(p.team===0?5.6:-5.6); gz=gz*.4+home*.6+R(-1.2,1.2); }
    const q={x:gx,z:gz}; clampArena(q,true); A.goal=[q.x,q.z]; A.gT=t+R(1.6,3); }
  const gx=A.goal[0]-pos.x, gz=A.goal[1]-pos.z, gd=Math.hypot(gx,gz);
  if(gd>.2){ const sp=L.spd*(A.fast>t?1.5:1)*dt, k=Math.min(1,sp/gd); pos.x+=gx*k; pos.z+=gz*k; p.g.rotation.y=Math.atan2(gx,gz); pos.y=Math.abs(Math.sin(t*11+p.i))*.08; }
  else { p.g.rotation.y=Math.atan2(tp.x-pos.x,tp.z-pos.z); pos.y=0; }
  pushOut(pos,.4); clampArena(pos,true); }
/* =========================================================
   📖 이야기 장면 (12-18 사용자: 롤플레잉처럼 글 + 고르기 1·2·3로 만들어 보자)
   ① 얼어붙은 폭포 앞: 하루 한 번, 문에 다가가면 이야기가 떠요 (들어가기·지나가기·폭포 구경)
   ② 골짜기 안: 안내 요정 솜눈이. 처음 들어오면 저절로, 그다음엔 누르면 이야기
   기록: lib3d-snow 의 sy(폭포 이야기 본 날짜) · sv(골짜기 이야기 본 적 있음)
   ========================================================= */
const sty=document.createElement('style'); sty.textContent=`
#snStory{position:fixed;inset:0;z-index:40;display:none;align-items:flex-end;justify-content:center;background:linear-gradient(to top,rgba(10,18,34,.55),rgba(10,18,34,0) 55%);padding:0 10px 22px}
#snStory.on{display:flex}
#snStory .box{width:min(760px,100%);background:#F7F1E3;border:3px solid #2B3E5C;border-radius:22px;box-shadow:0 8px 26px #0008;padding:18px 20px 16px;font-family:"Gowun Dodum",sans-serif;color:#22304A;position:relative;animation:snUp .25s ease-out}
@keyframes snUp{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}
#snStory .who{position:absolute;top:-18px;left:18px;display:flex;align-items:center;gap:6px;background:#2B3E5C;color:#F3E9FF;border-radius:14px;padding:4px 14px 4px 6px;font-weight:700;font-size:15px}
#snStory .who i{font-style:normal;display:inline-flex;width:28px;height:28px;border-radius:50%;background:#E6F4FF;align-items:center;justify-content:center;font-size:17px}
#snStory .txt{font-size:17px;line-height:1.75;margin:8px 2px 12px;white-space:pre-line}
#snStory .txt b{color:#5B4A9E}
#snStory .sign{background:#2B3E5C;color:#E6F4FF;border-radius:12px;padding:8px 12px;margin:-4px 0 12px;font-size:15px;line-height:1.6;text-align:center}
#snStory .ch{display:flex;flex-direction:column;gap:8px}
#snStory .ch button{display:flex;align-items:center;gap:10px;text-align:left;min-height:48px;border-radius:14px;border:2px solid #D9CBA8;background:#FFFDF6;color:#22304A;font:700 16px "Gowun Dodum",sans-serif;padding:8px 14px;cursor:pointer}
#snStory .ch button:hover{border-color:#8C7AC0;background:#F3E9FF}
#snStory .ch button span{flex:none;width:28px;height:28px;border-radius:50%;background:#2B3E5C;color:#FFE7A8;display:inline-flex;align-items:center;justify-content:center;font-size:15px}
#snStory .skip{position:absolute;top:10px;right:14px;border:0;background:none;color:#8A7A5C;font:13px "Gowun Dodum",sans-serif;cursor:pointer}
body.mob #snStory{padding-bottom:12px} body.mob #snStory .txt{font-size:16px}`;
document.head.appendChild(sty);
const story=document.createElement('div'); story.id='snStory'; story.innerHTML='<div class="box"><div class="who"><i></i><b></b></div><button class="skip" type="button">닫기 ✕</button><div class="txt"></div><div class="ch"></div></div>'; document.body.appendChild(story);
let stCh=[];
function scene(o){ /* o:{who,ic,txt,sign,ch:[[글,함수]]} */
  story.querySelector('.who i').textContent=o.ic||'📖'; story.querySelector('.who b').textContent=o.who||'이야기';
  story.querySelector('.txt').innerHTML=o.txt+(o.sign?`<div class="sign">${o.sign}</div>`:'');
  stCh=o.ch||[['닫기',null]];
  story.querySelector('.ch').innerHTML=stCh.map((c,i)=>`<button type="button" data-sc="${i}"><span>${i+1}</span>${c[0]}</button>`).join('');
  story.classList.add('on'); SFX.pop&&SFX.pop(); }
function sceneClose(){ story.classList.remove('on'); stCh=[]; }
const storyOn=()=>story.classList.contains('on');
story.addEventListener('click',e=>{ if(e.target.closest('.skip')) return sceneClose(); const b=e.target.closest('[data-sc]'); if(!b) return; e.stopPropagation(); const f=stCh[+b.dataset.sc]; sceneClose(); f&&f[1]&&f[1](); });
['pointerdown','mousedown','touchstart','wheel'].forEach(k=>story.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
addEventListener('keydown',e=>{ if(!storyOn()) return; const n=+e.key; if(n>=1&&n<=stCh.length){ e.preventDefault(); e.stopImmediatePropagation(); const f=stCh[n-1]; sceneClose(); f[1]&&f[1](); } else if(e.key==='Escape'){ sceneClose(); } else if(/^(Space|KeyE|Enter|Key[WASD]|Arrow)/.test(e.code)) { e.stopImmediatePropagation(); } },true);

/* ① 얼어붙은 폭포 앞 */
const enterValley=()=>{ const s=sLoad(); s.sy=today(); sSave(s); if(snLeft()<=0) return snOut(); goPlace('snow'); };
function doorStory(){ st.path=[]; st.arrive=null; const s=sLoad(), fl=st.flowers||0;
  scene({who:'달빛 숲속 도서관',ic:'🌙',txt:`산책로를 걷다 보니 언덕 서쪽에서 무언가 반짝여요.\n늘 졸졸 흐르던 <b>달빛 폭포</b>가 꽁꽁 얼어 있고, 그 앞에 보랏빛 <b>눈꽃 문</b>이 생겼어요.`,
    sign:`❄️ 눈꽃 골짜기 · 눈싸움 이벤트<br>12월 16일 ~ 2월 14일`,
    ch:[[`눈꽃 문으로 들어간다 <small style="font-weight:400;color:#8A7A5C">· 꽃 주머니 🌸 ${fl}송이 · ${leftTxt()}</small>`,enterValley],
        ['그냥 지나간다',()=>{ const s=sLoad(); s.sy=today(); sSave(s); sayTip('❄️ 눈꽃 문은 2월 14일까지 열려 있어요',2200); }],
        ['얼어붙은 폭포를 먼저 구경한다',fallsStory]]}); }
function fallsStory(){ scene({who:'얼어붙은 달빛 폭포',ic:'🧊',txt:`가까이 가 보니 물줄기가 그대로 얼어 <b>고드름 커튼</b>이 되었어요.\n얼음 속에서 작은 눈요정들이 키득키득 웃는 소리가 들려요.\n"올겨울엔 겨울잠 대신 <b>눈싸움 축제</b>를 열 거야! 들어올 사람~?"`,
  ch:[['"나도 할래!" 눈꽃 문으로 들어간다',enterValley],['조금 있다가 다시 온다',()=>{ const s=sLoad(); s.sy=today(); sSave(s); }]]}); }
let wasNear=true;
function yardFrame(){ const d=Math.hypot(me.position.x-FRONT.x,me.position.z-FRONT.z), near=d<3.4;
  if(near&&!wasNear&&!storyOn()&&!document.querySelector('.modal.on')&&sLoad().sy!==today()) doorStory();
  wasNear=near; }
/* 문을 눌렀을 때도 오늘 처음이면 이야기부터 */
doorHit.userData.go=()=>walkTo([[FRONT.x,FRONT.z]],()=>{ if(sLoad().sy!==today()) doorStory(); else if(snLeft()<=0) snOut(); else goPlace('snow'); });
setInterval(()=>{ if(st.place!=='snow'||document.hidden) return; snLeft(); snUse.s++; if(snUse.s%5===0||snUse.s>=SN_MAX) try{ localStorage.setItem('lib3d-snt',JSON.stringify(snUse)); }catch(e){}
  const l=snLeft(); if(l===300) sayTip('⏰ 오늘 눈꽃 골짜기 시간이 5분 남았어요',2600); if(l===60) sayTip('⏰ 1분 남았어요! 하던 판은 끝까지 할 수 있어요',2600);
  if(l<=0&&!G&&(!$('#info').classList.contains('on')||snUse.s>SN_MAX+90)){ padClose(true); sceneClose(); infoClose(); goPlace('yard'); snOut(); } },1000);

/* ② 골짜기 안내 요정 솜눈이 */
const GUIDE={x:-1.9,z:16.6};
const guide=(()=>{ const g=critter('#F3F7FF',{kind:'rabbit',face:'happy',acc:'none'}); g.position.set(GUIDE.x,0,GUIDE.z); g.rotation.y=Math.PI*.9; g.scale.setScalar(1.1); sc.add(g); hat(g,'#8FC6EE');
  const t=label('❄️ 안내 요정 솜눈이 · 💬 이야기',{size:26,bg:'#3B2F5C',fg:'#F3E9FF'}); t.position.y=1.85; g.add(t);
  hitBox(sc,1.4,1.8,1.4,GUIDE.x,.9,GUIDE.z,()=>walkTo([[GUIDE.x+.9,GUIDE.z+.9]],()=>guideStory(false)),SNP).userData.lbl='💬 솜눈이와 이야기하기'; return g; })();
const SOM={who:'안내 요정 솜눈이',ic:'❄️'};
function guideStory(first){ if(G) return; const n=left();
  scene({...SOM,txt:first?`"우와, 손님이다! 안녕? 나는 눈꽃 골짜기 안내 요정 <b>솜눈이</b>야.\n여기선 눈요정들이랑 3분 동안 눈싸움을 해. 맞아도 탈락은 없고 2초만 꽁꽁 얼어!"`:`"또 왔구나! 오늘은 뭐 할래?"\n<small style="color:#8A7A5C">${leftTxt()} · 꽃 주머니 🌸 ${st.flowers||0}송이</small>`,
    ch:[['눈싸움 규칙을 듣는다',()=>rule(0)],['AI 눈요정들이랑 바로 한다',()=>openLobby('ai')],['친구랑 같이 하고 싶어',padStory]]}); }
const RULES=[
  `"먼저 <b>❄️ 뭉치기</b>(F)로 눈덩이를 만들어. 3개까지 들 수 있어.\n가운데 <b>눈더미</b> 옆에서 뭉치면 훨씬 빨라!"`,
  `"<b>🎯 던지기</b>(스페이스)를 누르거나 상대를 콕 누르면 던져.\n내 발밑에 <b>파란 눈꽃 원</b>이 생기면 눈덩이가 오는 거야. 원 밖으로 피하거나 눈벽 뒤에 숨어!"`,
  `"얼음 기둥에서 문제를 맞히면 <b>✨ 황금 눈덩이</b>(2점)를 줘.\n그리고 중간중간 <b>👾 보너스 몬스터</b>가 튀어나와! 눈덩이로 맞히고 곱셈·나눗셈 문제를 풀면 +3점이야."`,
  `"마지막으로! 꽃 <b>🌸 1송이</b>로 <b>3판</b>을 할 수 있어. 하루에 꽃 2송이까지야.\n끝나면 칭찬 스티커랑 경험치를 받아. <b>1등</b>을 하면 등에 <b>🪽 눈꽃 날개</b>가 생겨! 준비됐어?"`];
function rule(i){ const last=i===RULES.length-1;
  scene({...SOM,txt:RULES[i]+`\n<small style="color:#8A7A5C">${i+1} / ${RULES.length}</small>`,
    ch:last?[['좋아, 눈싸움 하러 가자!',()=>openLobby('ai')],['처음부터 다시 듣는다',()=>rule(0)],['구경만 할래',()=>sayTip('솜눈이를 누르면 언제든 다시 이야기해요',2200)]]
           :[['다음 이야기',()=>rule(i+1)],['이제 알겠어! 바로 할래',()=>openLobby('ai')]]}); }
function padStory(){ scene({...SOM,txt:`"저기 보랏빛 <b>👫 모이는 판</b> 보이지? 친구들이 그 위에 같이 서면 한 팀이 돼.\n최대 6명까지 모일 수 있고, 모자란 자리는 눈요정들이 채워 줘.\n<small style="color:#8A7A5C">판에 먼저 선 친구가 👑 판장이야. 판장이 시작을 누르면 다 같이 들어가!</small>"`,
  ch:[['모이는 판으로 가 본다',()=>walkTo([[PADP.x,PADP.z]],null)],['AI 눈요정들이랑 먼저 한다',()=>openLobby('ai')]]}); }
let valleyIn=false;
function valleyFrame(){ if(!valleyIn){ valleyIn=true; const s=sLoad(); if(!s.sv){ s.sv=1; sSave(s); setTimeout(()=>{ if(st.place==='snow'&&!G) guideStory(true); },700); } }
  guide.position.y=Math.abs(Math.sin(now()*2.2))*.08; }
(function loop(){ requestAnimationFrame(loop); const t=now(), dt=Math.min(.1,t-lastT); lastT=t;
  /* 마당 문 옆 눈꽃 */
  if(st.place!=='snow'){ if(PADS.on) padClose(true); valleyIn=false; if(st.place==='yard') yardFrame(); if(G) endGame(true); btns.classList.remove('on'); document.body.classList.remove('snOn'); hud.classList.remove('on'); prevMe=null; return; }
  /* 내리는 눈 */
  { const P=SNF.geometry.attributes.position; for(let i=0;i<P.count;i++){ let y=P.getY(i)-dt*(1+(i%5)*.15); if(y<0) y=16; P.setY(i,y); P.setX(i,P.getX(i)+Math.sin(t*.6+i)*dt*.2); } P.needsUpdate=true; }
  GOLD.ball.position.y=2.55+Math.sin(t*2)*.12; GOLD.ball.rotation.y=t; padM.emissiveIntensity=.4+Math.sin(t*2.4)*.2; GOLD.padRing.rotation.z=t*.8;
  document.body.classList.toggle('snOn',btns.classList.contains('on'));
  valleyFrame(); const mp=me.position;
  /* 눌러서 걷기: 눈벽 돌아가기 */
  if(st.path.length&&st.path!==lastPath){ const out=[]; let ax=mp.x, az=mp.z; for(const [x,z] of st.path){ const seg=detour(ax,az,x,z); out.push(...seg); ax=x; az=z; } st.path=out; lastPath=out; }
  pushOut(mp,.38); clampArena(mp,!!(G&&G.started));
  /* 모이는 판 위에 서면 */
  const onPad=!G&&Math.abs(mp.x-PADP.x)<PADP.s/2&&Math.abs(mp.z-PADP.z)<PADP.s/2; if(onPad&&!padIn&&!st.path.length&&!document.querySelector('.modal.on')) openLobby('pad');
  if(PADS.on&&(!$('#info').classList.contains('on')||(!onPad&&!st.path.length))) padClose(true); if(!st.path.length) padIn=onPad;
  for(let i=FX.length-1;i>=0;i--){ const f=FX[i]; f.life-=dt; f.m.position.x+=f.v[0]*dt; f.m.position.y+=f.v[1]*dt; f.m.position.z+=f.v[2]*dt; f.v[1]-=6*dt; f.m.scale.setScalar(Math.max(.1,f.life*2)); if(f.life<=0){ sc.remove(f.m); FX.splice(i,1); } }
  if(!G){ prevMe=null; return; }
  const P0=G.P[0];
  if(P0.ring) P0.ring.position.set(mp.x,.04,mp.z);
  /* 꽁꽁이면 천천히 */
  if(prevMe&&P0.frz>t){ mp.x=prevMe.x+(mp.x-prevMe.x)*.3; mp.z=prevMe.z+(mp.z-prevMe.z)*.3; } prevMe={x:mp.x,z:mp.z};
  freezeLook(P0,P0.frz>t); if(P0.shield&&P0.shield<t){ shieldLook(P0,false); P0.shield=0; }
  /* 내 뭉치기 진행 (움직이면 취소) */
  if(P0.gt){ const moving=st.path.length||Object.values(window.__snKeys||{}).some(Boolean); if(t>=P0.gt){ P0.gt=0; if(P0.bld){ P0.bld=0; if(nearSnow(P0)){ coS(1,null,P0.sl); if(!G.mp) P0.score++; P0.stat.made++; SFX.pop(); } } else { P0.hand=Math.min(3,P0.hand+1); P0.stat.made++; SFX.pop(); pop(new THREE.Vector3(mp.x,2.2,mp.z),'❄️',sc,true); } } }
  if(G.mp) mpSync(false);
  if(!G.started){ if(G.mp){ const n=Math.ceil(G.t0-t); if(n<=0){ G.started=true; sayTip('❄️ 시작!',1000); SFX.stamp&&SFX.stamp(); } else if(n!==G.cdN&&n<=4){ G.cdN=n; sayTip(n>3?(G.mode==='coop'?'⛄ 친구들과 협동! 눈사람을 키우고 장난꾸러기를 막아요':G.mode==='team'?'🌙 친구들과 달빛팀! 별빛팀 눈요정을 맞혀요':'🧍 친구들과 개인전! 모두가 상대예요'):String(n),900); SFX.pop(); } } if(!G.started) return hudDraw(t); }
  for(const p of G.P){ if(p.ai) aiFrame(p,dt,t); else if(!p.me&&(!p.raider||p.rai)) rmFrame(p,dt,t); if(p.ring&&!p.me) p.ring.position.set(p.g.position.x,.04,p.g.position.z); if(p.hb) p.hb.position.set(p.g.position.x,.8,p.g.position.z); }
  for(let i=G.balls.length-1;i>=0;i--){ const b=G.balls[i], k=(t-b.t0)/b.dur; if(k>=1){ G.balls.splice(i,1); land(b); continue; }
    b.m.position.set(b.sx+(b.lx-b.sx)*k,.9+Math.sin(k*Math.PI)*2.2-k*.7,b.sz+(b.lz-b.sz)*k); b.ring.material.opacity=(b.to.me?.6:.22)+Math.sin(t*14)*(b.to.me?.35:.1); b.ring.scale.setScalar(1+(1-k)*.25); }
  monFrame(dt,t); if(G.co) coFrame(dt,t); hudDraw(t);
  if(t>=G.end&&!G.over){ G.over=true; sayTip('⏰ 끝!',1200); if(G.mp){ const g=G; setTimeout(()=>{ if(G===g){ g.mp.last=0; mpSync(true); } },1600); setTimeout(()=>{ if(G===g) endGame(false); },3400); } else setTimeout(()=>endGame(false),900); } })();
function hudDraw(t){ const P0=G.P[0], rem=G.started?Math.max(0,G.end-t):DUR, mm=Math.floor(rem/60), ss=Math.floor(rem%60);
  let sc0; if(G.co){ const C=G.co, k=coLv(C.S), nx=CO_LV[k+1]; sc0=`<span>⛄ 눈사람 <b>${C.S}</b></span><span class="sep">·</span><span>${CO_LV[k][1]}${nx?` (다음 ${nx[0]})`:''}</span><span class="sep">·</span><span>내 도움 ${P0.score}</span>`;
    if(C.boss&&!C.boss.dead){ const b=C.boss, w=Math.round(b.hp/b.max*100); sc0+=`<span class="sep">|</span><span>🏔️ <i style="display:inline-block;width:90px;height:10px;border-radius:6px;background:#3A4A66;vertical-align:middle;overflow:hidden"><i style="display:block;height:100%;width:${w}%;background:${b.shield?'#7FC8F0':'#F07A6A'}"></i></i> ${b.shield?'🧊':''}${b.hp}</span>`; } }
  else if(G.mode==='team') sc0=`<span class="tA">🌙 달빛 ${G.ts[0]}</span><span class="sep">:</span><span class="tB">${G.ts[1]} 별빛 ⭐</span>`;
  else { const L=G.P.slice().sort((a,b)=>b.score-a.score), rk=L.indexOf(P0)+1; sc0=`<span>내 점수 <b>${P0.score}</b></span><span class="sep">·</span><span>${rk}등</span><span class="sep">·</span><span>1등 ${L[0].score}</span>`; }
  hud.innerHTML=`<span class="snTm">⏱ ${mm}:${pad2(ss)}</span><span class="sep">|</span>${sc0}${P0.gold?'<span class="sep">|</span><span>✨ 황금</span>':''}`;
  $('#snGat').firstChild.textContent=(G.co&&nearSnow(P0))?'⛄ 쌓기 ':'❄️ 뭉치기 ';
  $('#snGat .dots').textContent='●'.repeat(P0.hand)+'○'.repeat(3-P0.hand)+(P0.gt?' …':'');
  $('#snThr').disabled=P0.hand<=0||P0.frz>t; }

if(/[?&]dbg=1/.test(location.search)) window.__snow={PADS,padPoll,mpSync,newGameMP,monSpawn,mathQ,monTap,monQ:()=>monQ,G:()=>G,newGame,endGame,openLobby,left,charge,throwAt,gather,land,AC,WALLS,PADP,AIP,FRONT,DOORP,sc,goldAsk};
return {sc};
};
