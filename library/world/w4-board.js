/* ===== ♞ 체스 · 楚漢 장기 (12-28 사용자: 학생들이 "체스랑 장기도 넣어 주세요") =====
   달빛 놀이터(옛 오목 정자) 양옆 마루: 왼쪽 체스 상 2개, 오른쪽 장기 상 2개. 연습 친구(왕초보·초보·중수·고수)와 둬요.
   W4BG = 규칙과 수 읽기(화면과 상관없는 순수 함수, 일꾼(Worker) 안에서도 그대로 돌아요). W4BOARD = 3D 상·대국 창·배우기.
   장기 규칙: 초(학생)가 먼저, 상차림 4가지, 한 수 쉼, 빅장 없음.
     점수로 끝나는 때 = 둘 다 이어서 쉼 / 같은 모양 3번째 / 200수. 차13 포7 마5 상3 사3 졸2, 뒤에 두는 한은 덤 1.5.
   체스 규칙: 캐슬링·앙파상·승진, 비김 = 스테일메이트 / 같은 모양 3번째 / 50수 / 기물 부족.
   기록: lib3d-board {chess:{w,l,d}, janggi:{w,l,d}, tut:{chess,janggi}} (이 기기). 하루 30분은 오목과 합쳐서(index.html omUse). */
function W4BG(){
  'use strict';
  const sgn=v=>v>0?1:v<0?-1:0;
  /* ---------- 체스: 1폰 2나이트 3비숍 4룩 5퀸 6킹, +흰(아래·학생) -검정. 0번 칸 = 왼쪽 위 ---------- */
  const CH=(()=>{
    const V=[0,100,320,330,500,900,20000];
    const NM=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]], BD=[[-1,-1],[-1,1],[1,-1],[1,1]], RD=[[-1,0],[1,0],[0,-1],[0,1]], KD=[...BD,...RD];
    const init=()=>({b:[-4,-2,-3,-5,-6,-3,-2,-4,-1,-1,-1,-1,-1,-1,-1,-1,...Array(32).fill(0),1,1,1,1,1,1,1,1,4,2,3,5,6,3,2,4],t:1,c:15,ep:-1,h:0,n:0});
    const king=(b,p)=>b.indexOf(6*p);
    function att(b,k,o){ const r=k>>3,c=k&7;   /* k칸이 o편에게 공격받나 */
      for(const [dr,dc] of NM){ const y=r+dr,x=c+dc; if(y>=0&&y<8&&x>=0&&x<8&&b[y*8+x]===2*o) return true; }
      const pr=r+o; if(pr>=0&&pr<8){ if(c>0&&b[pr*8+c-1]===o) return true; if(c<7&&b[pr*8+c+1]===o) return true; }   /* 흰 폰은 위(행이 줄어듦)로 → 아래 행에서 공격 */
      for(let d=0;d<8;d++){ const [dr,dc]=KD[d]; let y=r+dr,x=c+dc,n=1; while(y>=0&&y<8&&x>=0&&x<8){ const v=b[y*8+x]; if(v){ if(sgn(v)===o){ const a=v*o; if(a===5||(d<4?a===3:a===4)||(n===1&&a===6)) return true; } break; } y+=dr; x+=dc; n++; } }
      return false; }
    const inCheck=(s,p)=>{ const k=king(s.b,p); return k>=0&&att(s.b,k,-p); };
    /* 수 = 출발 | 도착<<7 | 종류<<14 (1 앙파상, 2 캐슬링, 3 두 칸, 12~15 승진 기물=종류-10) */
    function gen(s,cap){ const b=s.b,p=s.t,L=[]; const go=(f,t,k)=>L.push(f|t<<7|(k||0)<<14);
      for(let f=0;f<64;f++){ const v=b[f]*p; if(v<=0) continue; const r=f>>3,c=f&7;
        if(v===1){ const y=r-p; if(y<0||y>7) continue; const pro=y===0||y===7; const put=(t,k)=>{ if(pro) for(const q of [15,14,13,12]) go(f,t,q); else go(f,t,k); };
          if(!b[y*8+c]&&(!cap||pro)){ put(y*8+c,0); if(!cap&&r===(p>0?6:1)&&!b[(y-p)*8+c]) go(f,(y-p)*8+c,3); }
          for(const x of [c-1,c+1]){ if(x<0||x>7) continue; const t=y*8+x; if(sgn(b[t])===-p) put(t,0); else if(t===s.ep) go(f,t,1); } }
        else if(v===2||v===6){ for(const [dr,dc] of v===2?NM:KD){ const y=r+dr,x=c+dc; if(y<0||y>7||x<0||x>7) continue; const w=sgn(b[y*8+x]); if(w===p||(cap&&!w)) continue; go(f,y*8+x); }
          if(v===6&&!cap&&f===(p>0?60:4)){ const kb=p>0?1:4, qb=p>0?2:8; if((s.c&(kb|qb))&&!att(b,f,-p)){
            if((s.c&kb)&&b[f+3]===4*p&&!b[f+1]&&!b[f+2]&&!att(b,f+1,-p)) go(f,f+2,2);
            if((s.c&qb)&&b[f-4]===4*p&&!b[f-1]&&!b[f-2]&&!b[f-3]&&!att(b,f-1,-p)) go(f,f-2,2); } } }
        else for(const [dr,dc] of v===3?BD:v===4?RD:KD){ let y=r+dr,x=c+dc; while(y>=0&&y<8&&x>=0&&x<8){ const w=sgn(b[y*8+x]); if(w===p) break; if(w||!cap) go(f,y*8+x); if(w) break; y+=dr; x+=dc; } } }
      return L; }
    const CR={60:3,63:1,56:2,4:12,7:4,0:8};
    function make(s,m){ const b=s.b,p=s.t,f=m&127,t=m>>7&127,k=m>>14; const u=[m,b[f],b[t],s.c,s.ep,s.h]; s.h=(b[t]||b[f]===p)?0:s.h+1; b[t]=k>11?(k-10)*p:b[f]; b[f]=0; s.ep=-1;
      if(k===1) b[t+8*p]=0; else if(k===3) s.ep=t+8*p; else if(k===2){ if(t>f){ b[f+1]=b[f+3]; b[f+3]=0; } else { b[f-1]=b[f-4]; b[f-4]=0; } }
      if(CR[f]) s.c&=~CR[f]; if(CR[t]) s.c&=~CR[t]; s.t=-p; s.n++; return u; }
    function undo(s,u){ const b=s.b,m=u[0],f=m&127,t=m>>7&127,k=m>>14; s.t=-s.t; s.n--; const p=s.t; b[f]=u[1]; b[t]=u[2]; s.c=u[3]; s.ep=u[4]; s.h=u[5]; if(k===1) b[t+8*p]=-p; else if(k===2){ if(t>f){ b[f+3]=b[f+1]; b[f+1]=0; } else { b[f-4]=b[f-1]; b[f-1]=0; } } }
    function ev(s){ const b=s.b; let v=0,mat=0; for(let i=0;i<64;i++){ const q=b[i]; if(!q) continue; const p=q>0?1:-1,a=q*p,r=p>0?7-(i>>3):i>>3,c=i&7,cen=6-(Math.abs(c-3.5)+Math.abs(r-3.5)); if(a>1&&a<6) mat+=V[a];
        let e=V[a]; if(a===1) e+=r*r*1.6+(c>2&&c<5?r*5:0); else if(a===2) e+=cen*9-(r===0?10:0); else if(a===3) e+=cen*5-(r===0?12:0); else if(a===4) e+=r===6?18:(c===3||c===4?6:0); else if(a===5) e+=cen*2; v+=p*e; }
      for(const p of [1,-1]){ const k=king(b,p); if(k<0) continue; const c=k&7,r=p>0?7-(k>>3):k>>3,cen=6-(Math.abs(c-3.5)+Math.abs(r-3.5)); if(mat>2600){ let e=-r*22+(c>5||c<3?22:0); for(let x=c-1;x<=c+1;x++) if(x>=0&&x<8&&b[k-8*p+x-c]===p) e+=9; v+=p*e; } else v+=p*cen*8; }
      return v*s.t; }
    const key=s=>s.b.join()+'|'+s.t+s.c+(s.ep>=0&&gen(s).some(m=>m>>14===1)?s.ep:'');
    function few(b){ const L=[]; for(let i=0;i<64;i++){ const a=Math.abs(b[i]); if(a&&a!==6) L.push([a,((i>>3)+(i&7))&1]); } return !L.length||(L.length===1&&(L[0][0]===2||L[0][0]===3))||(L.every(x=>x[0]===3)&&L.every(x=>x[1]===L[0][1])); }
    function status(s,hist){ const L=legal(CH,s), ck=inCheck(s,s.t); if(!L.length) return ck?{end:1,win:-s.t,why:'mate'}:{end:1,win:0,why:'stale'}; if(few(s.b)) return {end:1,win:0,why:'few'}; if(s.h>=100) return {end:1,win:0,why:'fifty'}; const k=key(s); if(hist&&hist.filter(x=>x===k).length>=3) return {end:1,win:0,why:'rep'}; return {end:0,ck}; }
    return {id:'chess',W:8,H:8,V,init,gen,make,undo,inCheck,ev,key,status,king};
  })();
  /* ---------- 장기: 1궁 2사 3차 4포 5마 6상 7졸(병), +초(아래·학생) -한. 90칸(9x10) ---------- */
  const JG=(()=>{
    const V=[0,20000,300,1300,700,500,300,200], PT=[0,0,3,13,7,5,3,2], RD=[[-1,0],[1,0],[0,-1],[0,1]];
    const SET=['마상상마','상마마상','마상마상','상마상마'];
    function init(a,h){ const b=Array(90).fill(0); const row=(q,p,base)=>{ const z=[...SET[q]].map(x=>x==='마'?5:6), C=[1,2,6,7]; C.forEach((c,i)=>{ b[base*9+(p>0?c:8-c)]=z[i]*p; }); b[base*9]=b[base*9+8]=3*p; b[base*9+3]=b[base*9+5]=2*p; };
      row(a||0,1,9); row(h||0,-1,0); b[8*9+4]=1; b[9+4]=-1; for(const c of [1,7]){ b[7*9+c]=4; b[2*9+c]=-4; } for(const c of [0,2,4,6,8]){ b[6*9+c]=7; b[3*9+c]=-7; } return {b,t:1,ps:0,n:0}; }
    const inP=(r,c)=>c>2&&c<6&&(r<3||r>6);
    const cenOf=r=>r<3?1:8;
    const king=(b,p)=>b.indexOf(p);
    const dg=(r,c,y,x)=>inP(r,c)&&inP(y,x)&&(r<3)===(y<3)&&((r===cenOf(r)&&c===4)||(y===cenOf(y)&&x===4));   /* 궁성 안 대각선 한 칸 */
    const HM=[],EM=[]; for(const [r,c] of RD) for(const s of [-1,1]){ const d=r?[r,s]:[s,c]; HM.push([r,c,r+d[0],c+d[1]]); EM.push([r,c,r+d[0],c+d[1],r+2*d[0],c+2*d[1]]); }
    const on=(r,c)=>r>=0&&r<10&&c>=0&&c<9;
    function gen(s,cap){ const b=s.b,p=s.t,L=[]; const go=(f,t)=>{ const w=sgn(b[t]); if(w!==p&&(w||!cap)) L.push(f|t<<7); };
      for(let f=0;f<90;f++){ const v=b[f]*p; if(v<=0) continue; const r=f/9|0,c=f%9;
        if(v<3){ for(let dr=-1;dr<2;dr++) for(let dc=-1;dc<2;dc++){ if(!dr&&!dc) continue; const y=r+dr,x=c+dc; if(!on(y,x)||!inP(y,x)||(y<3)!==(r<3)) continue; if(dr&&dc&&!dg(r,c,y,x)) continue; go(f,y*9+x); } }
        else if(v===7){ if(on(r-p,c)) go(f,(r-p)*9+c); if(c>0) go(f,f-1); if(c<8) go(f,f+1); if(p>0?r<3:r>6) for(const x of [c-1,c+1]) if(on(r-p,x)&&dg(r,c,r-p,x)) go(f,(r-p)*9+x); }
        else if(v===5){ for(const m of HM){ if(!on(r+m[2],c+m[3])||b[(r+m[0])*9+c+m[1]]) continue; go(f,(r+m[2])*9+c+m[3]); } }
        else if(v===6){ for(const m of EM){ if(!on(r+m[4],c+m[5])||b[(r+m[0])*9+c+m[1]]||b[(r+m[2])*9+c+m[3]]) continue; go(f,(r+m[4])*9+c+m[5]); } }
        else if(v===3){ for(const [dr,dc] of RD){ let y=r+dr,x=c+dc; while(on(y,x)){ const t=y*9+x; go(f,t); if(b[t]) break; y+=dr; x+=dc; } }
          if(inP(r,c)){ const cr=cenOf(r); if(r===cr&&c===4){ for(const y of [cr-1,cr+1]) for(const x of [3,5]) go(f,y*9+x); } else if(r!==cr&&c!==4){ const k=cr*9+4; go(f,k); if(!b[k]) go(f,(2*cr-r)*9+8-c); } } }
        else { for(const [dr,dc] of RD){ let y=r+dr,x=c+dc,j=0; while(on(y,x)){ const t=y*9+x,a=Math.abs(b[t]); if(!j){ if(a){ if(a===4) break; j=1; } } else { if(a===4) break; go(f,t); if(a) break; } y+=dr; x+=dc; } }
          if(inP(r,c)&&r!==cenOf(r)&&c!==4){ const k=cenOf(r)*9+4,t=(2*cenOf(r)-r)*9+8-c,a=Math.abs(b[k]); if(a&&a!==4&&Math.abs(b[t])!==4) go(f,t); } } }
      return L; }
    function att(b,k,o){ const r=k/9|0,c=k%9;
      for(const [dr,dc] of RD){ let y=r+dr,x=c+dc,j=0; while(on(y,x)){ const v=b[y*9+x]; if(v){ if(!j){ if(v===3*o) return true; if(Math.abs(v)===4) break; j=1; } else { if(v===4*o) return true; break; } } y+=dr; x+=dc; } }
      for(const m of HM){ const y=r-m[2],x=c-m[3]; if(on(y,x)&&b[y*9+x]===5*o&&!b[(y+m[0])*9+x+m[1]]) return true; }
      for(const m of EM){ const y=r-m[4],x=c-m[5]; if(on(y,x)&&b[y*9+x]===6*o&&!b[(y+m[0])*9+x+m[1]]&&!b[(y+m[2])*9+x+m[3]]) return true; }
      if(on(r+o,c)&&b[k+9*o]===7*o) return true; if(c>0&&b[k-1]===7*o) return true; if(c<8&&b[k+1]===7*o) return true;
      if(inP(r,c)){ const cr=cenOf(r); for(const x of [c-1,c+1]) if(on(r+o,x)&&b[(r+o)*9+x]===7*o&&dg(r,c,r+o,x)) return true;
        if(r===cr&&c===4){ for(const y of [cr-1,cr+1]) for(const x of [3,5]) if(b[y*9+x]===3*o) return true; }
        else if(r!==cr&&c!==4){ const m=b[cr*9+4],q=b[(2*cr-r)*9+8-c]; if(m===3*o||(!m&&q===3*o)||(m&&Math.abs(m)!==4&&q===4*o)) return true; } }
      return false; }
    const inCheck=(s,p)=>{ const k=king(s.b,p); return k>=0&&att(s.b,k,-p); };
    const PASS=127|127<<7;
    function make(s,m){ const u=[m,0,0,s.ps]; if(m===PASS) s.ps++; else { const b=s.b,f=m&127,t=m>>7&127; u[1]=b[f]; u[2]=b[t]; b[t]=b[f]; b[f]=0; s.ps=0; } s.t=-s.t; s.n++; return u; }
    function undo(s,u){ const m=u[0]; s.t=-s.t; s.n--; s.ps=u[3]; if(m!==PASS){ s.b[m&127]=u[1]; s.b[m>>7&127]=u[2]; } }
    function ev(s){ const b=s.b; let v=0; for(let i=0;i<90;i++){ const q=b[i]; if(!q) continue; const p=q>0?1:-1,a=q*p,r=p>0?9-(i/9|0):i/9|0,c=i%9,cc=4-Math.abs(c-4); let e=V[a];
        if(a===7) e+=(r>3?Math.min(r-3,4)*8:0)+cc*4-(r>8?30:0); else if(a===5) e+=cc*7+(r===0?-14:Math.min(r,6)*4); else if(a===6) e+=cc*6+(r===0?-14:r>1&&r<7?10:0); else if(a===3) e+=(r===0&&(c===0||c===8)?0:14)+(r>5?12:0)+cc*2; else if(a===4) e+=(r===2&&c===4?26:0)+(r<4?8:0); else if(a===1) e+=(r===0?26:r===1&&c===4?6:0); else e+=(r<2?9:0)+(c===4?6:0); v+=p*e; }
      return v*s.t; }
    const pts=s=>{ let c=0,h=1.5; for(const q of s.b){ if(q>0) c+=PT[q]; else if(q<0) h+=PT[-q]; } return [c,h]; };
    const key=s=>s.b.join()+'|'+s.t;
    function status(s,hist){ const ck=inCheck(s,s.t); if(ck&&!legal(JG,s).length) return {end:1,win:-s.t,why:'mate'}; const by=why=>{ const [c,h]=pts(s); return {end:1,win:c>h?1:-1,why,c,h}; };
      if(s.ps>=2) return by('pass'); if(s.n>=200) return by('long'); const k=key(s); if(!s.ps&&hist&&hist.filter(x=>x===k).length>=3) return by('rep'); return {end:0,ck}; }
    return {id:'janggi',W:9,H:10,V,SET,PT,PASS,init,gen,make,undo,inCheck,ev,key,status,king,pts,inP};
  })();
  function legal(G,s){ const p=s.t; return G.gen(s).filter(m=>{ const u=G.make(s,m), ok=!G.inCheck(s,p); G.undo(s,u); return ok; }); }
  /* ---------- 수 읽기: 알파베타 + 잡기 이어 보기 ---------- */
  function think(G,s,lv,hist,ms){ s=JSON.parse(JSON.stringify(s)); const V=G.V, R=Math.random, dead=Date.now()+(ms||1300); let nodes=0, stop=false;
    const ord=(L,b,first)=>{ const sc=m=>m===first?1e9:(b[m>>7&127]?V[Math.abs(b[m>>7&127])]*10-V[Math.abs(b[m&127])]/10+1e5:0)+(m>>14>11?5e4*(m>>14===15?1:.1):0); return L.map(m=>[sc(m),m]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]); };
    const tick=()=>{ if((++nodes&511)===0&&Date.now()>dead) stop=true; };
    function qs(a,be,d){ tick(); const e=G.ev(s); if(e>=be||d<=0||stop) return e; if(e>a) a=e; const p=s.t; for(const m of ord(G.gen(s,true),s.b)){ const u=G.make(s,m); if(G.inCheck(s,p)){ G.undo(s,u); continue; } const v=-qs(-be,-a,d-1); G.undo(s,u); if(v>=be) return v; if(v>a) a=v; } return a; }
    function ab(d,a,be,ply){ if(stop) return 0; const p=s.t, ck=G.inCheck(s,p); if(ck&&ply<9) d++; if(d<=0) return qs(a,be,5); tick(); let any=false; const L=ord(G.gen(s),s.b);
      for(const m of L){ const u=G.make(s,m); if(G.inCheck(s,p)){ G.undo(s,u); continue; } any=true; const v=-ab(d-1,-be,-a,ply+1); G.undo(s,u); if(stop) return 0; if(v>=be) return v; if(v>a) a=v; }
      if(!any) return ck?-15000+ply*10:(G.PASS?G.ev(s):0); return a; }
    const root=legal(G,s); if(!root.length) return G.PASS||0; if(root.length===1) return root[0];
    const seen=m=>{ if(!hist) return 0; const u=G.make(s,m), k=G.key(s), n=hist.filter(x=>x===k).length; G.undo(s,u); return n; };
    const rep=new Map(root.map(m=>[m,seen(m)*45]));
    if(lv===3&&R()<.3) return root[Math.floor(R()*root.length)];
    if(lv===3||lv===0||lv===1){ const nz=lv===3?170:lv===0?70:14; let best=root[0],bv=-1e9; for(const m of root){ const u=G.make(s,m); const v=(lv===3?-G.ev(s):lv===0?-qs(-1e6,1e6,2):-ab(1,-1e6,1e6,1))-rep.get(m)+R()*nz; G.undo(s,u); if(v>bv&&!(stop&&bv>-1e8)){ bv=v; best=m; } } return best; }
    let best=root[0], L=ord(root,s.b);
    for(let d=1;d<=7&&!stop;d++){ let a=-1e6, cur=null; for(const m of L){ const u=G.make(s,m), pen=rep.get(m); const v=-ab(d-1,-1e6,-(a+pen),1)-pen; G.undo(s,u); if(stop) break; if(v>a){ a=v; cur=m; } } if(cur!=null) { best=cur; L=[cur,...L.filter(m=>m!==cur)]; } if(a>14000) break; }
    return best; }
  return {chess:CH,janggi:JG,legal,think};
}
if(typeof module!=='undefined') module.exports=W4BG;

if(typeof window!=='undefined') window.W4BOARD=function(ctx){
const {omS,omF,OMP,PL,st,me,add,B,M,label,hitBox,critter,botLook,walkTo,seatMe,SFX,xpAdd,flash,pop,getMP,useLeft}=ctx;
const $=s=>document.querySelector(s), E=W4BG(), CH=E.chess, JG=E.janggi, GM={chess:CH,janggi:JG};
const NM={chess:'체스',janggi:'장기'}, LV=['초보','중수','고수','왕초보'];
const CN=['','폰','나이트','비숍','룩','퀸','킹'], JN=['','궁','사','차','포','마','상','졸'];
const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);
const pn=(g,v)=>g==='chess'?CN[Math.abs(v)]:v===-7?'병':JN[Math.abs(v)];
const SK='lib3d-board'; let REC={}; try{ REC=JSON.parse(localStorage.getItem(SK)||'{}')||{}; }catch(e){}
for(const g in GM) REC[g]=Object.assign({w:0,l:0,d:0},REC[g]); REC.tut=REC.tut||{};
const recSave=()=>{ try{ localStorage.setItem(SK,JSON.stringify(REC)); }catch(e){} };

/* ---------- 말 그림 (모두 직접 그림) ---------- */
const CP=['',
 '<circle cx="22.5" cy="13.5" r="6"/><path d="M18 19h9l-1.5 3c1 6 3.5 9 6 12h-18c2.5-3 5-6 6-12z"/>',
 '<path d="M13 34c0-9 9-11 8.5-17.500l-6 5.500c-1.5 1.300-3.800 1.200-4.800-.3-.8-1.200-.5-2.700.3-3.900l4.5-6.800 1-5 4 3c9 .5 13.5 9 12.5 25z"/><circle class="e" cx="19.5" cy="13.5" r="1.300"/>',
 '<circle cx="22.5" cy="6.5" r="2.600"/><path d="M22.5 9c5 4 8 8 8 12.5 0 3-1.5 5-3.5 6.500l2 6h-13l2-6c-2-1.5-3.5-3.5-3.5-6.5 0-4.5 3-8.5 8-12.500z"/><path class="l" d="M22.5 15v8M19 19h7"/>',
 '<path d="M12 8h5v3.500h3V8h5v3.500h3V8h5v8l-3.5 3v12l2.5 3H13l2.5-3V19L12 16z"/><path class="l" d="M15.5 19h14M15.5 30.500h14"/>',
 '<path d="M9 14l5.5 9L17 10l5.5 12L28 10l2.5 13 5.5-9-4 20H13z"/><circle cx="8.5" cy="12" r="2.5"/><circle cx="16.5" cy="8" r="2.5"/><circle cx="28.5" cy="8" r="2.5"/><circle cx="36.5" cy="12" r="2.5"/><path class="l" d="M13.5 29.500c6-1.5 12-1.5 18 0"/>',
 '<path d="M21 3.500h3v3h3v3h-3v4h-3v-4h-3v-3h3z"/><path d="M22.5 21c0-6 3.5-8.5 7.5-8.5 4.5 0 7 3.5 6 8-1 4-3.5 6-4 13.500H13c-.5-7.5-3-9.5-4-13.5-1-4.5 1.5-8 6-8 4 0 7.5 2.5 7.5 8.500z"/><path class="l" d="M13.5 29.500c6-1.5 12-1.5 18 0M22.5 21v7"/>'];
const JC={1:['楚','漢'],2:['士','士'],3:['車','車'],4:['包','包'],5:['馬','馬'],6:['象','象'],7:['卒','兵']};
const JR=[0,21,14.5,18,18,18,18,14.5];
function pic(g,v){ const a=Math.abs(v), p=v>0; if(g==='chess') return `<svg viewBox="0 0 45 45" class="cp ${p?'w':'k'}" aria-hidden="true"><g>${CP[a]}<path d="M11 34.500h23c1 0 2 1.5 2 3.500H9c0-2 1-3.5 2-3.500z"/></g></svg>`;
  const r=JR[a], o=[]; for(let i=0;i<8;i++){ const t=Math.PI/8+i*Math.PI/4; o.push((22.5+r*Math.cos(t)).toFixed(1)+','+(22.5+r*Math.sin(t)).toFixed(1)); }
  return `<svg viewBox="0 0 45 45" class="jp ${p?'jcho':'jhan'}" aria-hidden="true"><polygon points="${o.join(' ')}"/><text x="22.5" y="${22.5+r*.12}" font-size="${r*1.02}" class="hj">${JC[a][p?0:1]}</text><text x="22.5" y="${22.5+r*.72}" font-size="${r*.52}" class="hg">${pn(g,v)}</text></svg>`; }
/* 장기판 선: 칸 한가운데가 교차점 */
const JBG=(()=>{ let h=''; for(let r=0;r<10;r++) h+=`M.5 ${r+.5}H8.5`; for(let c=0;c<9;c++) h+=`M${c+.5} .5V9.5`; for(const y of [.5,7.5]) h+=`M3.5 ${y}l2 2M5.5 ${y}l-2 2`; return `<svg class="jbg" viewBox="0 0 9 10" aria-hidden="true"><path d="${h}"/></svg>`; })();

document.head.insertAdjacentHTML('beforeend',`<style>
.bd{position:relative;display:grid;margin:0 auto;border-radius:10px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;flex:none}
.bd.chess{grid-template-columns:repeat(8,1fr);width:min(440px,100%,max(300px,calc(100dvh - 330px)));aspect-ratio:1;box-shadow:0 0 0 5px #6B4128}
.bd.janggi{grid-template-columns:repeat(9,1fr);width:min(420px,100%,max(290px,calc(90dvh - 345px)));aspect-ratio:9/10;background:#E0B674;box-shadow:inset 0 0 0 2px #A87638}
.bd button{position:relative;min-height:0;min-width:0;padding:0;border-radius:0;background:none;display:block;aspect-ratio:1;z-index:1}
.bd.chess button{background:#F0DDB8}.bd.chess button.dk{background:#A9744A}
.bd button:focus-visible{outline:3px solid #1F6FB2;outline-offset:-3px;z-index:3}
.jbg{position:absolute;inset:0;width:100%;height:100%}.jbg path{stroke:#5B3A24;stroke-width:.03;fill:none}
.bd button>svg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.cp g{stroke:#2B2A33;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}.cp.w g{fill:#FFFDF6}.cp.k g{fill:#33313D;stroke:#16151c}.cp .l{fill:none}.cp.k .l{stroke:#E9DFC8;stroke-width:1.3}.cp .e{stroke:none;fill:#2B2A33}.cp.k .e{fill:#E9DFC8}
.jp polygon{fill:#FFF3D6;stroke:#7A5134;stroke-width:1.5}.jp text{text-anchor:middle;font-family:"Gowun Batang","Nanum Myeongjo","Batang","AppleMyungjo",serif;font-weight:700}.jp.jcho text{fill:#14724A}.jp.jhan text{fill:#C22A32}.jp .hg{font-family:"Gowun Dodum",sans-serif}
.bd button.lm::before{content:"";position:absolute;inset:0;background:rgba(242,193,78,.55)}
.bd.janggi button.lm::before{border-radius:50%;inset:2%}
.bd button.sel::before{content:"";position:absolute;inset:0;background:rgba(70,150,210,.6)}.bd.janggi button.sel::before{border-radius:50%;inset:-3%}
.bd button.ck::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(226,48,64,.95) 25%,rgba(226,48,64,.25) 75%)}.bd.janggi button.ck::before{border-radius:50%;inset:-6%}
.bd button.to::after{content:"";position:absolute;inset:35%;border-radius:50%;background:#1F6FB2;border:2px solid #fff;z-index:2}
.bd button.to.cap::after{inset:3%;background:none;border:4px solid #E2572B}
.bd button.tip::after{content:"";position:absolute;inset:4%;border-radius:50%;border:4px solid #F2884A;background:rgba(255,224,122,.35);z-index:2;animation:omHint 1s ease-in-out infinite}
.bd.wait{opacity:.6;pointer-events:none}
.bdInfo{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#6A5F52;flex-wrap:wrap}
.bdMsg{font-size:15px;line-height:1.5;color:#3B2F27;min-height:23px}
.bdOpt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.bdOpt[hidden]{display:none}.bdOpt>span{font-size:13px;color:var(--muted)}
.bdOpt .opt svg{width:34px;height:34px;display:block}.bdOpt.pick .opt{animation:omPick 1s ease-in-out infinite;border-color:#E0A13A}
#bdM .card>*,#bdT .card>*{flex:none}#bdM .row{flex-wrap:wrap}#bdM .row>button{flex:1 1 auto;white-space:nowrap;padding:0 12px}
#bdM .hot,#bdTutB.hot{background:#E0A13A!important;color:#2B2A33!important;border-color:#E0A13A!important;font-weight:700}
#bdSet{flex-wrap:nowrap;gap:5px}#bdSet>span{flex:none}#bdSet .opt{flex:1 1 0;padding:0 4px;font-size:14px;white-space:nowrap}
#bdM button:disabled{opacity:.45}
@media(prefers-reduced-motion:reduce){.bd button.tip::after,.bdOpt.pick .opt{animation:none}}
@media(max-width:520px){#bdM .card,#bdT .card{padding:14px 12px;gap:9px}#bdM h2,#bdT h2{font-size:21px}#bdLv .opt{padding:0 10px;font-size:14px}#bdSet>span{display:none}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`
<div class="modal" id="bdM" role="dialog" aria-modal="true" aria-labelledby="bdH"><div class="card" style="width:min(520px,100%)">
 <h2 id="bdH"></h2><div class="bdOpt" id="bdLv"><span>상대 실력</span>${[3,0,1,2].map(l=>`<button class="opt" data-bl="${l}">${LV[l]}</button>`).join('')}</div>
 <div class="bdOpt" id="bdSet" hidden><span>내 상차림</span>${JG.SET.map((t,i)=>`<button class="opt" data-bs="${i}">${t}</button>`).join('')}</div>
 <div class="bdMsg" id="bdMsg" aria-live="polite"></div><div class="bdOpt" id="bdPro" hidden></div>
 <div class="bd" id="bdB"></div><div class="bdInfo"><span id="bdPt"></span><span id="bdTm"></span></div>
 <div class="row"><button class="ghost" id="bdTutB">📖 배우기</button><button class="ghost" id="bdHint">💡 힌트</button><button class="ghost" id="bdUndo">↩️ 무르기</button><button class="ghost" id="bdPass">한 수 쉬기</button><button class="ghost" id="bdNew">새 판</button><button class="go" data-close="bdM">닫기</button></div></div></div>
<div class="modal" id="bdT" role="dialog" aria-modal="true" aria-labelledby="btH"><div class="card" style="width:min(480px,100%)">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 id="btH"></h2><span class="otStep" id="btN"></span></div>
 <div class="bdMsg" id="btX" aria-live="polite"></div><div class="bd" id="btB"></div>
 <div class="row"><button class="ghost" id="btP">이전</button><button class="ghost" data-close="bdT">나중에</button><button class="go" id="btG">다음</button></div></div></div>`);

/* ---------- 판 그리기 (대국·배우기 같이 씀) ---------- */
function draw(el,g,s,o){ const G=GM[g]; el.className=`bd ${g}${o.wait?' wait':''}`; const to=o.sel>=0?o.moves.filter(m=>(m&127)===o.sel).map(m=>m>>7&127):[]; const foc=el.contains(document.activeElement)&&document.activeElement.dataset.q;
  el.innerHTML=(g==='janggi'?JBG:'')+s.b.map((v,i)=>{ const r=i/G.W|0,c=i%G.W, k=[]; if(g==='chess'&&(r+c)%2) k.push('dk'); if(o.last&&(i===(o.last&127)||i===(o.last>>7&127))) k.push('lm'); if(i===o.sel) k.push('sel'); if(i===o.ck) k.push('ck'); if(to.includes(i)) k.push('to',v||(g==='chess'&&Math.abs(s.b[o.sel])===1&&i%8!==o.sel%8)?'cap':'x'); if(o.tip&&o.tip.includes(i)) k.push('tip');
    const nm=v?(g==='chess'?(v>0?'하얀 ':'검은 '):(v>0?'초 ':'한 '))+pn(g,v):'빈 칸';
    return `<button data-q="${i}" class="${k.join(' ')}" aria-label="${r+1}줄 ${c+1}칸 ${nm}${to.includes(i)?' 갈 수 있어요':''}">${v?pic(g,v):''}</button>`; }).join('');
  if(foc) el.querySelector(`[data-q="${foc}"]`).focus({preventScroll:true}); }

/* ---------- 상대 생각하기: 일꾼(Worker)에서 → 화면이 안 멈춰요 ---------- */
let WK=null, wid=0; const wcb={};
try{ WK=new Worker(URL.createObjectURL(new Blob([`const E=(${W4BG.toString()})();onmessage=e=>{const d=e.data;postMessage({id:d.id,m:E.think(E[d.g],d.s,d.lv,d.h,d.ms)});};`],{type:'text/javascript'})));
  WK.onmessage=e=>{ const f=wcb[e.data.id]; delete wcb[e.data.id]; f&&f(e.data.m); }; WK.onerror=()=>{ WK=null; for(const k in wcb){ const f=wcb[k]; delete wcb[k]; f(null); } }; }catch(e){ WK=null; }
function think(g,s,lv,h){ const slow=()=>E.think(GM[g],s,lv,h,350); return new Promise(res=>{ if(!WK) return setTimeout(()=>res(slow()),30); const id=++wid; const t=setTimeout(()=>{ if(wcb[id]){ delete wcb[id]; res(slow()); } },7000); wcb[id]=m=>{ clearTimeout(t); res(m==null?slow():m); }; WK.postMessage({id,g,s,lv,h,ms:1300}); }); }

/* ---------- 대국 ---------- */
const PLAY={}; let cur=null;   /* 상마다 두던 판을 기억해요: 일어났다 다시 앉으면 이어서 */
function fresh(t){ return {t,g:t.g,name:t.name,lv:-1,set:0,s:t.g==='chess'?CH.init():JG.init(0,0),hist:[],past:[],sel:-1,moves:[],last:0,tip:null,seq:0,busy:false,end:null,undo:3,hint:3,pro:null}; }
function openGame(t){ const P=PLAY[t.k]=PLAY[t.k]||fresh(t); if(cur!==P){ cur=P; P.sel=-1; } $('#bdM').classList.add('on'); render(); if(!P.started) say(`<b>${jo(P.name,'이','가')}</b> 맞은편에 앉았어요. 위에서 <b>상대 실력</b>을 골라 주세요.${REC.tut[P.g]?'':`<br>${NM[P.g]}가 처음이면 아래 <b>📖 배우기</b>부터 해 봐요!`}`); else if(!P.end&&!P.busy) turnMsg(P);
  if(!REC.tut[P.g]&&!REC.tut[P.g+'Seen']){ REC.tut[P.g+'Seen']=1; recSave(); setTimeout(()=>{ if($('#bdM').classList.contains('on')&&cur===P&&!P.started) tutOpen(P.g); },450); } }
let sayP=null; function say(h){ if(cur){ cur.msg=h; } $('#bdMsg').innerHTML=h; }
function start(P,lv){ if(useLeft()<=0) return flashOut(); const seq=P.seq+1; Object.assign(P,fresh(P.t),{lv,set:P.set,seq,started:true}); if(P.g==='janggi') P.s=JG.init(P.set,Math.floor(Math.random()*4)); P.hist=[GM[P.g].key(P.s)]; P.moves=E.legal(GM[P.g],P.s); render(); board3D(P);
  say(P.g==='chess'?`상대 ${P.name} (${LV[lv]}). 나는 <b>하얀 말</b>, 먼저 두세요! 말을 누르면 갈 수 있는 칸이 보여요.`:`상대 ${P.name} (${LV[lv]}). 나는 아래쪽 <b>초(초록)</b>, 먼저 두세요! 말을 누르면 갈 수 있는 자리가 보여요.`); }
function flashOut(){ say('⏳ 오늘 놀이 시간 30분을 다 썼어요. 눈도 쉬고, 내일 또 만나요!'); }
const mine=P=>P.started&&!P.end&&!P.busy&&P.s.t===1;
function turnMsg(P,pre){ const G=GM[P.g], ck=G.inCheck(P.s,1); say((pre?pre+' ':'')+(ck?(P.g==='chess'?'⚠️ <b>체크!</b> 내 킹이 잡힐 수 있어요. 피하거나, 막거나, 공격하는 말을 잡아요.':'⚠️ <b>장군!</b> 내 궁이 잡힐 수 있어요. 피하거나 막아서 <b>멍군</b>해요.'):!P.moves.length&&P.g==='janggi'?'둘 수 있는 수가 없어요. 아래 <b>한 수 쉬기</b>를 눌러요.':'내 차례예요.')); }
function render(){ const P=cur; if(!P) return; const G=GM[P.g], easy=P.lv===3||P.lv===0; $('#bdH').textContent=`${P.t.n}번 ${NM[P.g]} 상 · ${jo(P.name,'과','와')} 대국`;
  const ck=!P.started?-1:P.end&&P.end.why==='mate'?G.king(P.s.b,-P.end.win):G.inCheck(P.s,P.s.t)?G.king(P.s.b,P.s.t):-1;
  draw($('#bdB'),P.g,P.s,{sel:P.sel,moves:P.moves,last:P.last,tip:P.tip,ck,wait:!P.started});
  $('#bdLv').classList.toggle('pick',!P.started); document.querySelectorAll('[data-bl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bl===P.lv)); $('#bdSet').hidden=P.g!=='janggi'||(P.started&&P.s.n>0&&!P.end); document.querySelectorAll('[data-bs]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bs===P.set));
  if(!P.pro) $('#bdPro').hidden=true;
  $('#bdHint').hidden=$('#bdUndo').hidden=P.started&&!easy; $('#bdHint').textContent=`💡 힌트 ${P.hint}`; $('#bdHint').disabled=!mine(P)||!P.hint; $('#bdUndo').textContent=`↩️ 무르기 ${P.undo}`; $('#bdUndo').disabled=P.busy||!!P.end||!P.undo||!P.past.length;
  $('#bdPass').hidden=P.g!=='janggi'; $('#bdPass').disabled=!mine(P)||G.inCheck(P.s,1); $('#bdPass').classList.toggle('hot',mine(P)&&!P.moves.length);
  const out=useLeft()<=0; $('#bdNew').textContent=P.end?(out?'⏳ 오늘은 여기까지':'🔁 한 판 더'):'새 판'; $('#bdNew').classList.toggle('hot',!!P.end&&!out); $('#bdNew').disabled=!P.started||out;
  $('#bdTutB').classList.toggle('hot',!REC.tut[P.g]&&!P.started); $('#bdMsg').innerHTML=P.msg||''; const R=REC[P.g];
  $('#bdPt').textContent=P.g==='janggi'?(([c,h])=>`점수 초 ${c} · 한 ${h}`)(JG.pts(P.s)):`내 기록 ${R.w}승 ${R.d}무 ${R.l}패`; timeDraw(); }
function timeDraw(){ const l=useLeft(); $('#bdTm').textContent=l>0?`⏳ 오목·체스·장기 합쳐 오늘 ${Math.ceil(l/60)}분 남았어요`:'⏳ 오늘 놀이 시간 끝 (하루 30분)'; }
setInterval(()=>{ if($('#bdM').classList.contains('on')) timeDraw(); },1000);
function push(P,m){ const G=GM[P.g]; G.make(P.s,m); P.hist.push(G.key(P.s)); P.last=m===JG.PASS?0:m; P.sel=-1; P.tip=null; P.moves=E.legal(G,P.s); SFX.step(); board3D(P); const r=G.status(P.s,P.hist); if(r.end) finish(P,r); return !r.end; }
function finish(P,r){ P.end=r; P.busy=false; const R=REC[P.g], prac=P.lv===3; if(!prac){ r.win>0?R.w++:r.win<0?R.l++:R.d++; recSave(); }
  const who=r.win>0?'🎉 <b>이겼어요!</b>':r.win<0?`${jo(P.name,'이','가')} 이겼어요.`:'🤝 <b>비겼어요!</b>'; const pt=r.c!=null?` 점수는 초 ${r.c} · 한 ${r.h}이에요. (한은 나중에 두어서 덤 1.5점)`:'';
  const why={mate:P.g==='chess'?'체크메이트! 킹이 피할 곳이 없어요.':'외통수! 궁이 피할 곳이 없어요.',stale:'스테일메이트: 체크는 아닌데 둘 수 있는 수가 없으면 비겨요.',few:'남은 말로는 체크메이트를 만들 수 없어요.',fifty:'50수 동안 잡은 말도 움직인 폰도 없어요.',rep:P.g==='chess'?'같은 모양이 세 번 나왔어요.':'같은 모양이 세 번 나와서 점수로 정했어요.',pass:'둘 다 이어서 쉬어서 점수로 정했어요.',long:'200수를 다 두어서 점수로 정했어요.'}[r.why];
  if(cur===P) say(`${who} ${why}${pt}${prac?'<br>왕초보 판은 연습이라 승패 기록에 안 들어가요. 자신이 생기면 <b>초보</b>에 도전해 봐요!':r.win<0?' 멋진 대국이었어요!':''}`);
  if(r.win>0){ SFX.stamp(); if(st.place==='omok') pop(new THREE.Vector3(me.position.x,2.4,me.position.z),'🎉',omS,true); } if(P.s.n>=10) xpAdd('game:'+NM[P.g],10); if(cur===P) render(); }
async function move(P,m){ const G=GM[P.g]; P.past.push({s:JSON.parse(JSON.stringify(P.s)),last:P.last,hl:P.hist.length}); const ate=m!==JG.PASS&&P.s.b[m>>7&127]; if(!push(P,m)) return; const ck=G.inCheck(P.s,-1); P.busy=true; const seq=P.seq; render(); say(`${ck?(P.g==='chess'?'<b>체크!</b> ':'<b>장군!</b> '):ate?`${pn(P.g,ate)} 잡았어요! `:''}${jo(P.name,'이','가')} 생각 중…`);
  const t0=Date.now(), a=await think(P.g,P.s,P.lv,P.hist); await new Promise(r=>setTimeout(r,Math.max(0,650-(Date.now()-t0)))); if(seq!==P.seq) return; P.busy=false; const v=a===JG.PASS&&P.g==='janggi'?0:P.s.b[a&127], x=v&&P.s.b[a>>7&127]; if(!push(P,a)) return; const pre=!v?`${jo(P.name,'이','가')} 한 수 쉬었어요.`:x?`${P.name}의 ${jo(pn(P.g,v),'이','가')} 내 ${jo(pn(P.g,x),'을','를')} 잡았어요.`:''; const old=cur; if(cur===P){ turnMsg(P,pre); render(); } else { P.msg=pre+' 내 차례예요.'; } }
function tap(P,i){ if(!mine(P)) return; const v=P.s.b[i]; if(P.sel>=0){ const ms=P.moves.filter(m=>(m&127)===P.sel&&(m>>7&127)===i); if(ms.length>1){ P.pro=ms; const el=$('#bdPro'); el.innerHTML='<span>승진! 어떤 말로 바꿀까요?</span>'+ms.map(m=>`<button class="opt" data-bp="${m}" aria-label="${CN[(m>>14)-10]}">${pic('chess',(m>>14)-10)}</button>`).join(''); el.hidden=false; return; } if(ms.length){ P.pro=null; return move(P,ms[0]); } }
  P.pro=null; if(v>0){ P.sel=P.sel===i?-1:i; SFX.pop&&SFX.pop(); if(P.sel>=0&&!P.moves.some(m=>(m&127)===i)) say(`${jo(pn(P.g,v),'은','는')} 지금 갈 수 있는 곳이 없어요.${GM[P.g].inCheck(P.s,1)?` ${P.g==='chess'?'체크':'장군'}부터 막아야 해요!`:''}`); else if(P.sel>=0) say(HOW[P.g][Math.abs(v)]); } else P.sel=-1; render(); }
const HOW={chess:['','<b>폰</b>: 앞으로 한 칸(처음엔 두 칸도), 잡을 때는 대각선 앞.','<b>나이트</b>: ㄱ자로 뛰어요. 다른 말을 넘을 수 있어요.','<b>비숍</b>: 대각선으로 쭉.','<b>룩</b>: 가로·세로로 쭉.','<b>퀸</b>: 가로·세로·대각선 모두 쭉. 가장 세요!','<b>킹</b>: 어느 쪽이든 한 칸. 잡히면 져요.'],
 janggi:['','<b>궁(왕)</b>: 궁성 안에서 선을 따라 한 칸.','<b>사</b>: 궁성 안에서 선을 따라 한 칸, 궁을 지켜요.','<b>차</b>: 가로·세로로 쭉. 가장 세요!','<b>포</b>: 말 하나를 꼭 뛰어넘어요. 포끼리는 넘지도 잡지도 못해요.','<b>마</b>: 직선 한 칸 + 대각선 한 칸. 첫 칸이 막히면 못 가요.','<b>상</b>: 직선 한 칸 + 대각선 두 칸. 길이 막히면 못 가요.','<b>졸</b>: 앞이나 옆으로 한 칸. 뒤로는 못 가요.']};
$('#bdB').addEventListener('click',e=>{ const b=e.target.closest('[data-q]'); if(b&&cur) tap(cur,+b.dataset.q); });
$('#bdPro').addEventListener('click',e=>{ const b=e.target.closest('[data-bp]'); if(b&&cur&&cur.pro&&mine(cur)){ cur.pro=null; move(cur,+b.dataset.bp); } });
$('#bdLv').addEventListener('click',e=>{ const b=e.target.closest('[data-bl]'); if(!b||!cur) return; start(cur,+b.dataset.bl); });
$('#bdSet').addEventListener('click',e=>{ const b=e.target.closest('[data-bs]'); if(!b||!cur) return; cur.set=+b.dataset.bs; if(cur.started&&!cur.end&&!cur.s.n){ const h=Math.floor(Math.random()*4); cur.s=JG.init(cur.set,h); cur.hist=[JG.key(cur.s)]; cur.moves=E.legal(JG,cur.s); cur.sel=-1; board3D(cur); } else if(!cur.started) cur.s=JG.init(cur.set,0); render(); });
$('#bdNew').onclick=()=>{ if(cur&&cur.started) start(cur,cur.lv); };
$('#bdPass').onclick=()=>{ if(cur&&mine(cur)&&!JG.inCheck(cur.s,1)) move(cur,JG.PASS); };
$('#bdUndo').onclick=()=>{ const P=cur; if(!P||P.busy||P.end||!P.undo||!P.past.length) return; const q=P.past.pop(); P.undo--; P.s=q.s; P.last=q.last; P.hist.length=q.hl; P.sel=-1; P.tip=null; P.moves=E.legal(GM[P.g],P.s); board3D(P); turnMsg(P,'한 수 물렀어요.'); render(); };
$('#bdHint').onclick=async()=>{ const P=cur; if(!P||!mine(P)||!P.hint) return; if(!P.moves.length) return turnMsg(P); P.hint--; P.busy=true; const seq=P.seq; render(); const m=await think(P.g,P.s,1,P.hist); if(seq!==P.seq) return; P.busy=false; P.sel=-1; P.tip=[m&127,m>>7&127]; if(cur===P){ say(`💡 반짝이는 ${jo(pn(P.g,P.s.b[m&127]),'을','를')} 반짝이는 자리로 옮겨 보면 어떨까요?`); render(); } };
$('#bdTutB').onclick=()=>cur&&tutOpen(cur.g);

/* ---------- 📖 배우기: 직접 옮겨 보며 배워요 ----------
   p = 놓을 말 [값, 줄, 칸], to = 가야 하는 자리(반짝임), mate = 외통이면 통과, any = 규칙에 맞게 두면 통과, 없으면 읽고 다음 */
const TUT={chess:[
 {t:'체스는 상대 <b>킹</b>을 꼼짝 못 하게 하면 이기는 놀이예요. 하얀 말이 먼저 두고, 한 번씩 번갈아 둬요. 말마다 움직이는 법이 달라요. 하나씩 해 봐요!',full:1},
 {t:'<b>룩</b>(성 모양)은 가로나 세로로 쭉 가요. 룩을 누르고, 반짝이는 검은 폰을 잡아 보세요.',p:[[4,7,0],[-1,2,0]],to:[2,0]},
 {t:'<b>비숍</b>은 대각선으로 쭉 가요. 검은 룩을 잡아 보세요.',p:[[3,7,2],[-4,3,6]],to:[3,6]},
 {t:'<b>퀸</b>은 룩과 비숍을 합친 말이에요. 가로·세로·대각선 모두 쭉! 검은 비숍을 잡아 보세요.',p:[[5,6,3],[-3,2,7],[-1,2,3]],to:[2,7]},
 {t:'<b>나이트</b>(말 머리)는 ㄱ자로 가요. 두 칸 가고 옆으로 한 칸! 다른 말을 뛰어넘을 수 있어요.',p:[[2,7,1],[1,6,0],[1,6,2],[-1,5,2]],to:[5,2]},
 {t:'<b>폰</b>은 앞으로 한 칸씩 가요. 맨 처음에는 두 칸도 갈 수 있어요. 두 칸 앞으로 가 보세요.',p:[[1,6,4]],to:[4,4]},
 {t:'폰은 <b>잡을 때만 대각선</b> 앞으로 가요. 바로 앞이 막히면 못 가요. 검은 나이트를 잡아 보세요.',p:[[1,4,4],[-1,3,4],[-2,3,5]],to:[3,5]},
 {t:'폰이 맨 끝줄에 닿으면 <b>승진</b>해서 퀸·룩·비숍·나이트로 바뀌어요. 끝까지 가 보세요. (여기서는 퀸이 돼요)',p:[[1,1,6]],to:[0,6]},
 {t:'<b>킹</b>은 어느 쪽이든 한 칸만 가요. 잡힐 수 있는 칸으로는 못 가요. 킹이 공격받으면 <b>체크</b>예요. 검은 룩의 체크를 피해 보세요!',p:[[6,7,4],[-4,0,4],[-6,0,0]],any:1},
 {t:'체크는 <b>막아도</b> 돼요. 비숍으로 킹 앞을 막아 보세요.',p:[[6,7,4],[4,7,3],[4,7,5],[1,6,3],[1,6,5],[3,5,3],[-5,0,4],[-6,0,0]],to:[6,4]},
 {t:'<b>캐슬링</b>: 킹과 룩이 아직 안 움직였고 사이가 비었으면, 킹이 룩 쪽으로 두 칸 가고 룩이 넘어와요. 킹을 안전한 곳에 숨기는 수예요. 해 보세요!',p:[[6,7,4],[4,7,7],[1,6,5],[1,6,6],[1,6,7],[-6,0,4]],to:[7,6],f:[7,4],c:1},
 {t:'체크를 피할 방법이 하나도 없으면 <b>체크메이트</b>, 놀이 끝! 룩으로 체크메이트를 만들어 보세요.',p:[[4,7,0],[6,7,6],[-6,0,6],[-1,1,5],[-1,1,6],[-1,1,7]],mate:1,tip:[7,0]},
 {t:'잘했어요! 체크가 아닌데 둘 수가 없으면(스테일메이트) <b>비겨요</b>. 처음에는 가운데 폰을 두 칸 밀고, 나이트와 비숍을 먼저 꺼내는 게 좋아요. 이제 <b>왕초보</b>와 한 판 둬 볼까요?',full:1}],
janggi:[
 {t:'장기는 상대 <b>궁(왕)</b>을 꼼짝 못 하게 하면 이기는 우리나라 전통 놀이예요. 아래쪽 초록이 <b>초(楚)</b>, 위쪽 빨강이 <b>한(漢)</b>이고 초가 먼저 둬요. 말은 칸이 아니라 <b>선이 만나는 곳</b>에 놓아요.',full:1},
 {t:'<b>졸(卒)</b>은 앞이나 옆으로 한 칸 가요. 뒤로는 못 가요! 앞으로 가서 병을 잡아 보세요. 상대편 졸은 <b>병(兵)</b>이라고 불러요.',p:[[7,5,4],[-7,4,4]],to:[4,4]},
 {t:'<b>차(車)</b>는 가로·세로로 쭉 가요. 가장 센 말이에요. 한의 마를 잡아 보세요.',p:[[3,9,0],[-5,2,0]],to:[2,0]},
 {t:'<b>포(包)</b>는 말 <b>하나를 꼭 뛰어넘어야</b> 움직여요. 졸을 넘어서 한의 차를 잡아 보세요.',p:[[4,7,1],[7,5,1],[-3,2,1]],to:[2,1]},
 {t:'포는 <b>포를 넘을 수도, 잡을 수도 없어요</b>. 옆길에 있는 마를 넘어서 병을 잡아 보세요.',p:[[4,7,1],[4,5,1],[-7,3,1],[5,7,4],[-7,7,7]],to:[7,7]},
 {t:'<b>마(馬)</b>는 직선으로 한 칸, 이어서 대각선으로 한 칸 가요. 병을 잡아 보세요.',p:[[5,7,2],[-7,5,3]],to:[5,3]},
 {t:'마는 가는 길 <b>첫 칸이 막히면</b> 그쪽으로 못 가요(멱). 앞이 졸로 막혔어요. 옆으로 돌아서 병을 잡아 보세요.',p:[[5,7,4],[7,6,4],[-7,6,6],[-7,5,5]],to:[6,6]},
 {t:'<b>상(象)</b>은 직선으로 한 칸, 이어서 대각선으로 두 칸 가요. 멀리 뛰지만 길 가운데가 막히면 못 가요. 병을 잡아 보세요.',p:[[6,9,2],[-7,6,4]],to:[6,4]},
 {t:'X 표시가 있는 네모가 <b>궁성</b>이에요. <b>궁과 사(士)</b>는 궁성 안에서만 선을 따라 한 칸씩 가요. 사를 대각선으로 옮겨 궁 앞을 지켜 보세요.',p:[[1,9,4],[2,9,3]],to:[8,4],f:[9,3]},
 {t:'차·포·졸도 궁성 안에서는 <b>대각선 선</b>을 따라 갈 수 있어요. 차로 대각선 끝에 있는 사를 잡아 보세요.',p:[[3,2,3],[-2,0,5],[-1,0,4]],to:[0,5]},
 {t:'궁이 잡힐 수 있으면 <b>장군!</b> 피하거나 막는 것을 <b>멍군</b>이라고 해요. 차의 장군을 멍군해 보세요.',p:[[1,8,4],[2,9,3],[-3,3,4],[-1,1,3]],any:1},
 {t:'멍군할 방법이 없으면 <b>외통수</b>, 놀이 끝! 차를 옮겨서 외통수를 만들어 보세요.',p:[[3,1,0],[3,5,8],[1,8,3],[-1,0,4]],mate:1,tip:[5,8]},
 {t:'잘했어요! 두고 싶은 수가 없으면 <b>한 수 쉬기</b>도 돼요(장군일 땐 안 돼요). 둘 다 이어서 쉬거나 판이 너무 길어지면 <b>남은 말 점수</b>로 정해요: 차 13 · 포 7 · 마 5 · 상 3 · 사 3 · 졸 2. 이제 <b>왕초보</b>와 한 판 둬 볼까요?',full:1}]};
const T={g:'chess',i:0,s:null,sel:-1,ok:false,last:0};
function tutState(g,q){ const G=GM[g]; if(q.full) return G.init(0,0); const b=Array(G.W*G.H).fill(0); for(const [v,r,c] of q.p) b[r*G.W+c]=v; return g==='chess'?{b,t:1,c:q.c||0,ep:-1,h:0,n:0}:{b,t:1,ps:0,n:0}; }
function tutOpen(g){ T.g=g; tutGo(0); $('#bdT').classList.add('on'); }
function tutGo(i){ T.i=i; const q=TUT[T.g][i]; T.s=tutState(T.g,q); T.sel=-1; T.last=0; T.ok=!!q.full; T.say=q.t; tutDraw(); }
function tutDraw(){ const q=TUT[T.g][T.i], G=GM[T.g]; const tip=T.ok?null:q.to&&T.sel<0?[q.to[0]*G.W+q.to[1]]:q.tip&&T.sel<0?[q.tip[0]*G.W+q.tip[1]]:null; const p=T.s.t, ck=[p,-p].map(x=>G.inCheck(T.s,x)?G.king(T.s.b,x):-1).find(k=>k>=0);
  draw($('#btB'),T.g,T.s,{sel:T.sel,moves:q.full||T.ok?[]:E.legal(G,T.s),last:T.last,tip,ck:q.full?-1:ck}); $('#btH').textContent=`📖 ${NM[T.g]} 배우기`; $('#btN').textContent=`${T.i+1} / ${TUT[T.g].length}`; $('#btX').innerHTML=T.say; $('#btP').disabled=!T.i; $('#btG').textContent=T.i===TUT[T.g].length-1?'다 배웠어요!':'다음'; $('#btG').disabled=!T.ok; $('#btG').style.opacity=T.ok?1:.45; }
$('#btB').addEventListener('click',e=>{ const b=e.target.closest('[data-q]'); const q=TUT[T.g][T.i], G=GM[T.g]; if(!b||T.ok||q.full) return; const i=+b.dataset.q; if(T.sel>=0){ let ms=E.legal(G,T.s).filter(m=>(m&127)===T.sel&&(m>>7&127)===i); if(ms.length){ const m=ms.find(x=>x>>14===15)||ms[0], u=G.make(T.s,m); const good=q.any||(q.to&&i===q.to[0]*G.W+q.to[1]&&(!q.f||T.sel===q.f[0]*G.W+q.f[1]))||(q.mate&&G.status(T.s).why==='mate'); SFX.step();
      if(good){ T.ok=true; T.sel=-1; T.last=m; T.say='👏 <b>잘했어요!</b> '+(T.i<TUT[T.g].length-1?'「다음」을 눌러요.':''); SFX.stamp(); } else { G.undo(T.s,u); T.sel=-1; T.say=q.t+(q.mate?'<br>🤔 아직 피할 곳이 있어요. 다른 수를 찾아봐요!':'<br>🤔 그쪽도 갈 수 있지만, 반짝이는 자리로 가 봐요!'); } return tutDraw(); } }
  T.sel=T.s.b[i]>0&&T.sel!==i?i:-1; tutDraw(); });
$('#btP').onclick=()=>T.i&&tutGo(T.i-1);
$('#btG').onclick=()=>{ if(!T.ok) return; if(T.i<TUT[T.g].length-1) return tutGo(T.i+1); const first=!REC.tut[T.g]; REC.tut[T.g]=1; recSave(); $('#bdT').classList.remove('on'); if(first) xpAdd('bdtut:'+T.g,10); if(cur&&cur.g===T.g&&$('#bdM').classList.contains('on')){ if(!cur.started){ start(cur,3); } else render(); } };

/* ---------- 3D: 양옆 마루와 상 ---------- */
omF.scale.x=28/16; PL.omok.bounds=[-13.4,13.4,-5.4,5.4];
const wood=M('#6B4128'), roof=M('#2C3140');
/* 앞쪽 기둥·옆 들보·초롱·처마 끝은 넓어진 마루 끝으로 옮겨요 (체스·장기 상을 가리지 않게) */
for(const o of omS.children){ if(!o.isMesh) continue; const q=o.position, a=Math.abs(q.x), s=Math.sign(q.x); if(Math.abs(a-7.6)<.05&&q.z>-1) q.x=s*13.6; else if(Math.abs(a-7.8)<.05&&q.y>5) q.x=s*13.8; }
for(const sx of [-1,1]){ add(new THREE.CylinderGeometry(.18,.2,4.4,10),wood,omS,sx*13.6,2.6,-5.6); add(B(6.2,.3,.3),wood,omS,sx*10.6,4.8,-5.6); const r=add(B(6.2,.25,2.4),roof,omS,sx*10.7,5.5,-6.4); r.rotation.x=.45;
  const lt=add(new THREE.SphereGeometry(.3,14,10),M('#F7D9A0',{emissive:'#F2B544',emissiveIntensity:.9,flatShading:false}),omS,sx*10.7,3.9,.2); lt.castShadow=false; const p=new THREE.PointLight('#FFC27A',.8,13); p.position.set(sx*10.7,3.7,.2); omS.add(p);
  const sg=label(sx<0?'♞ 체스 상':'楚漢 장기 상',{size:44}); sg.position.set(sx*10.7,3.9,-5.4); omS.add(sg); const ar=label(sx<0?'← 체스':'장기 →',{size:34,bg:'#F2B544',fg:'#2B2A33'}); ar.position.set(sx*1.7,.9,6.1); omS.add(ar);
  hitBox(omS,1.4,.6,.5,sx*1.7,.9,6.1,()=>{ ctx.leaveSeat2(); walkTo([[sx*6.6,5],[sx*7.9,.2]]); },OMP); }
const tex=g=>{ const c=document.createElement('canvas'); c.width=256; c.height=g==='chess'?256:284; const x=c.getContext('2d'); if(g==='chess'){ for(let i=0;i<64;i++){ x.fillStyle=((i>>3)+i)%2?'#A9744A':'#F0DDB8'; x.fillRect((i%8)*32,(i>>3)*32,32,32); } } else { x.fillStyle='#E0B674'; x.fillRect(0,0,256,284); x.strokeStyle='#5B3A24'; x.lineWidth=1.6; const s=256/9,L=(a,b,d,e)=>{ x.beginPath(); x.moveTo((a+.5)*s,(b+.5)*s); x.lineTo((d+.5)*s,(e+.5)*s); x.stroke(); }; for(let r=0;r<10;r++) L(0,r,8,r); for(let k=0;k<9;k++) L(k,0,k,9); for(const y of [0,7]){ L(3,y,5,y+2); L(5,y,3,y+2); } } return new THREE.CanvasTexture(c); };
const TX={chess:tex('chess'),janggi:tex('janggi')}, NAMES=['마루콩','솔방울','뭉게','호롱이'];
const BT=[], IM=new THREE.Matrix4();
[['chess',-10.7,-2.2],['chess',-10.7,2.6],['janggi',10.7,-2.2],['janggi',10.7,2.6]].forEach(([g,x,z],k)=>{ const sd=x<0?1:-1;   /* 학생은 정자 가운데 쪽 방석, 연습 친구는 바깥쪽 */
  const t={k,n:k%2+1,g,x,z,sd,name:NAMES[k]}; BT.push(t); const G=GM[g];
  add(B(1.6,.4,1.6),M('#B98A5E'),omS,x,.6,z); const h=1.4,w=g==='chess'?1.4:1.26, top=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:TX[g]})); top.rotation.set(-Math.PI/2,0,sd*Math.PI/2); top.position.set(x,.81,z); omS.add(top);
  for(const s of [-1,1]) add(new THREE.CylinderGeometry(.5,.55,.12,20),M(s===sd?'#F2B544':'#3A6A8C'),omS,x+s*1.45,.46,z);
  const L=botLook(t.name), c=critter(L.c,{kind:L.kind,acc:L.acc,face:L.face}); c.position.set(x-sd*1.45,.52,z); c.rotation.y=sd*Math.PI/2; omS.add(c);
  const tag=label(`${NM[g]} ${t.n} · ${jo(t.name,'이','가')} 기다려요`,{bg:'#F2B544',fg:'#2B2A33',size:30}); tag.position.set(x,2.3,z); omS.add(tag); t.tag=tag;
  t.grp=new THREE.Group(); t.grp.position.set(x,.82,z); t.grp.rotation.y=sd*Math.PI/2; omS.add(t.grp); const cell=g==='chess'?1.4/8:1.26/9;
  const mk=(geo,col)=>{ const m=new THREE.InstancedMesh(geo,M(col,{flatShading:false}),32); m.count=0; m.frustumCulled=false; t.grp.add(m); return m; };
  t.cell=cell; t.im=g==='chess'?[1,-1].map(p=>[mk(new THREE.CylinderGeometry(.03,.062,1,10),p>0?'#FFF8E6':'#3A3744'),mk(new THREE.SphereGeometry(.042,10,8),p>0?'#FFF8E6':'#3A3744')]):[1,-1].map(p=>[mk(new THREE.CylinderGeometry(.06,.066,1,8),p>0?'#5FA585':'#D9696B')]);
  const hb=hitBox(omS,4.4,1.7,1.7,x,.95,z,()=>sit(t),OMP); hb.userData.lbl=`${g==='chess'?'♞ 체스':'🔴 장기'} ${t.n}번 상에 앉기`; board3D({t,g,s:G.init(0,0)}); });
function board3D(P){ const t=P.t, G=GM[P.g], H=P.g==='chess'?[0,.1,.13,.15,.12,.18,.2]:[0,.07,.045,.055,.055,.055,.055,.045], n=[0,0]; P.s.b.forEach((v,i)=>{ if(!v) return; const s=v>0?0:1,a=Math.abs(v),h=H[a],x=(i%G.W-(G.W-1)/2)*t.cell,z=((i/G.W|0)-(G.H-1)/2)*t.cell, k=P.g==='janggi'?(a===1?1.12:a===2||a===7?.78:.95):1; t.im[s].forEach((m,j)=>{ IM.makeScale(k,j?1:h,k); IM.setPosition(x,j?h+.02:h/2,z); m.setMatrixAt(n[s],IM); }); n[s]++; }); t.im.forEach((L,s)=>L.forEach(m=>{ m.count=n[s]; m.instanceMatrix.needsUpdate=true; })); }
function taken(t){ const av=(getMP()||{}).av||{}; return Object.values(av).some(a=>a.s&&Math.hypot(a.tx-(t.x+t.sd*1.45),a.tz-t.z)<.7); }
function sit(t){ const q=st.seat2; if(q&&q.pl==='board'&&q.t===t) return openGame(t);
  if(useLeft()<=0&&!(PLAY[t.k]&&PLAY[t.k].started&&!PLAY[t.k].end)) return flash('⏳ 오늘 놀이 시간 30분을 다 썼어요. 내일 또 만나요!');
  if(taken(t)){ const o=BT.find(x=>x.g===t.g&&x!==t); if(taken(o)) return flash(`${NM[t.g]} 상에 친구들이 앉아 있어요. 조금 뒤에 다시 와 봐요!`); flash('친구가 두고 있어서 옆 상으로 가요.'); t=o; }
  ctx.leaveSeat2(); const sx=t.x+t.sd*1.45; walkTo([[t.x+t.sd*2.4,t.z]],()=>{ seatMe(sx,.52,t.z,-t.sd*Math.PI/2); st.seat2={pl:'board',t,leave(){ $('#bdM').classList.remove('on'); $('#bdT').classList.remove('on'); me.position.set(t.x+t.sd*2.3,.4,t.z); t.tag.visible=true; }}; t.tag.visible=false; SFX.sit(); openGame(t); }); }
return {E,BT,TUT,tutOpen,tutGo,tutState,T,sit,openGame,get cur(){ return cur; },render,start,board3D,finish};
};
