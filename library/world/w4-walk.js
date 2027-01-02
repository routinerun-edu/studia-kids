/* 🧱 달빛 숲속 도서관 · 걷기 판정 하나로 (2027-01-03 사용자: 분수·도서관·폭포 앞·집 앞에서 캐릭터가 끼여요)
   마당·방·나의 집이 모두 같은 '빈 곳 지도'를 써요. 눌러서 걷기·조이스틱·방향키가 똑같은 지도를 봐요.
   - 지도는 실제로 놓인 물건 모양(발목~가슴 높이)에서 저절로 만들어요. 나무·바위·의자를 옮기거나 더해도 따로 적을 게 없어요.
   - 캐릭터는 바닥의 동그라미 하나(반지름 BODY)로만 봐요. 날개·모자·꼬리·캐릭터 모양은 판정에 안 들어가요.
   값 F(x,z) = 벽·물건까지 남은 거리(m). 0보다 크면 설 수 있는 곳, 작으면 물건 속.
   W4WALK(ctx) → { move(dx,dz) 한 걸음, path(x,z,꼭그자리까지) 길, settle() 파묻혔으면 밖으로, free(x,z), at(x,z), drop(방) 지도 다시 만들기 } */
window.W4WALK=({PL,st,me,COLL,TNPC,floor,skipYard,acting})=>{
const BODY=.46, GAP=.04, EDGE=.12, LOW=.3, TOP=1.05, MAPS={}; let job=null;
const P=me.position, INF=1e9;

/* 가장 가까운 칸까지 거리 (칸 단위, 정확한 거리) */
function edt(src,W,H){ const f=new Float64Array(Math.max(W,H)), d=new Float64Array(W*H), v=new Int32Array(Math.max(W,H)), z=new Float64Array(Math.max(W,H)+1);
  const line=(n,o,s)=>{ for(let i=0;i<n;i++) f[i]=d[o+i*s]; let k=0; v[0]=0; z[0]=-INF; z[1]=INF;
    for(let q=1;q<n;q++){ let t; do{ const r=v[k]; t=(f[q]+q*q-f[r]-r*r)/(2*q-2*r); }while(t<=z[k]&&--k>-1); k++; v[k]=q; z[k]=t; z[k+1]=INF; }
    k=0; for(let q=0;q<n;q++){ while(z[k+1]<q) k++; const r=v[k]; d[o+q*s]=(q-r)*(q-r)+f[r]; } };
  for(let i=0;i<W*H;i++) d[i]=src[i]?0:1e7; for(let x=0;x<W;x++) line(H,x,W); for(let y=0;y<H;y++) line(W,y*W,1);
  const o=new Float32Array(W*H); for(let i=0;i<W*H;i++) o[i]=Math.sqrt(d[i]); return o; }

/* 물건 모양을 바닥 칸에 찍기 */
const A=new THREE.Vector3(), B=new THREE.Vector3(), C=new THREE.Vector3(), IM=new THREE.Matrix4(), MM=new THREE.Matrix4(), BX=new THREE.Box3();
function* stamp(root,G,solid,skip){ const {W,H,S,x0,z0,y}=G, stack=[root]; let n0=0;
  while(stack.length){ const o=stack.pop(); if(skip(o)||!o.visible||o.isSprite||o.isLight||o.isPoints||o.isLine) continue; for(const c of o.children) stack.push(c);
    if(!o.isMesh||!o.geometry||!o.geometry.attributes.position) continue; const m=Array.isArray(o.material)?o.material[0]:o.material; if(!m||m.visible===false||m.transparent) continue;
    const g=o.geometry, p=g.attributes.position, ix=g.index, n=ix?ix.count:p.count, N=o.isInstancedMesh?o.count:1; if(!g.boundingBox) g.computeBoundingBox();
    for(let q=0;q<N;q++){ MM.copy(o.matrixWorld); if(o.isInstancedMesh){ o.getMatrixAt(q,IM); MM.multiply(IM); }
      BX.copy(g.boundingBox).applyMatrix4(MM); const yc=y((BX.min.x+BX.max.x)/2,(BX.min.z+BX.max.z)/2), big=Math.max(BX.max.x-BX.min.x,BX.max.z-BX.min.z)>4?3:.6;
      if(BX.min.y>yc+TOP+big||BX.max.y<yc+LOW-big) continue;
      for(let k=0;k<n;k+=3){ const a=ix?ix.getX(k):k, b=ix?ix.getX(k+1):k+1, c=ix?ix.getX(k+2):k+2; A.fromBufferAttribute(p,a).applyMatrix4(MM); B.fromBufferAttribute(p,b).applyMatrix4(MM); C.fromBufferAttribute(p,c).applyMatrix4(MM);
        const gy=y(A.x,A.z), lo=Math.min(A.y,B.y,C.y)-gy, hi=Math.max(A.y,B.y,C.y)-gy; if(lo>TOP+big||hi<LOW-big) continue;
        const t=Math.max(1,Math.ceil(Math.sqrt(Math.max(A.distanceToSquared(B),A.distanceToSquared(C),B.distanceToSquared(C)))/(S*.8))); if(t>250) continue;
        for(let i=0;i<=t;i++) for(let j=0;j<=t-i;j++){ const u=i/t, v=j/t, w=1-u-v, X=A.x*u+B.x*v+C.x*w, Z=A.z*u+B.z*v+C.z*w, h=A.y*u+B.y*v+C.y*w-y(X,Z); if(h<LOW||h>TOP) continue;
          const I=Math.round((X-x0)/S), J=Math.round((Z-z0)/S); if(I>=0&&J>=0&&I<W&&J<H) solid[J*W+I]=1; }
        if((++n0&255)===0) yield; } } } }

/* 지도 마무리: 물건에서 BODY만큼, 절벽·물가에서 EDGE만큼 떨어진 곳 중 입구에서 걸어갈 수 있는 곳만 남겨요 */
function* finish(G,solid,edge,extra,sx,sz){ const {W,H,S}=G, n=W*H, F=new Float32Array(n), a=edt(solid,W,H); yield; const b=edt(edge,W,H); yield;
  for(let k=0;k<n;k++) F[k]=Math.min((a[k]-.5)*S-BODY-GAP,(b[k]-.5)*S-EDGE,extra?extra[k]:INF,6);
  if(G.open) for(let k=0;k<n;k++) if(G.open[k]>F[k]) F[k]=G.open[k];
  if(G.nook){ const w=new Uint8Array(n); for(let k=0;k<n;k++) w[k]=F[k]>G.nook?1:0; const d=edt(w,W,H); yield; for(let k=0;k<n;k++) if(F[k]>0&&d[k]*S>G.nook+.1) F[k]=-.01; } /* 바위 사이 좁은 틈은 메워서 매끈하게 */
  const ok=new Uint8Array(n), q=[]; let best=-1, bd=INF; for(let k=0;k<n;k++) if(F[k]>0){ const d=Math.hypot(G.x0+k%W*S-sx,G.z0+(k/W|0)*S-sz); if(d<bd){ bd=d; best=k; } } yield;
  if(best>=0){ ok[best]=1; q.push(best); } while(q.length){ const k=q.pop(), i=k%W; for(const t of [i?k-1:-1,i<W-1?k+1:-1,k-W,k+W]) if(t>=0&&t<n&&!ok[t]&&F[t]>0){ ok[t]=1; q.push(t); } } yield;
  const c=edt(ok,W,H); for(let k=0;k<n;k++) if(!ok[k]) F[k]=F[k]>0?-c[k]*S:Math.max(F[k],-c[k]*S); /* 갇힌 빈칸(물건 속)은 막힌 곳으로 */
  for(let k=0;k<n;k++) if(!ok[k]&&c[k]>1.5) F[k]=-c[k]*S; G.F=F; G.ok=ok; }

const sig=()=>COLL.length+':'+COLL.reduce((s,c)=>s+c.r+c.x,0).toFixed(1);
function* buildYard(){ const S=.25, R=50, W=Math.round(R*2/S)+1, n=W*W, solid=new Uint8Array(n), edge=new Uint8Array(n), ex=new Float32Array(n).fill(INF), hy=new Float32Array(n), lv=new Uint8Array(n), ps=new Uint8Array(n), id=sig();
  const G={W,H:W,S,x0:-R,z0:-R,id,nook:.4,open:new Float32Array(n).fill(-INF),y:(x,z)=>hy[Math.max(0,Math.min(W-1,Math.round((z+R)/S)))*W+Math.max(0,Math.min(W-1,Math.round((x+R)/S)))]};
  for(let j=0;j<W;j++){ for(let i=0;i<W;i++){ const x=-R+i*S, z=-R+j*S, k=j*W+i, r=Math.hypot(x,z); if(r>R-.6) edge[k]=1; if(r>R+1){ lv[k]=9; continue; } hy[k]=HYP(x,z); lv[k]=w4Level(x,z); ps[k]=w4Passage(x,z)?1:0; if(HY(x,z)<-.3&&!onBridge(x,z)) edge[k]=1;
      for(const c of COLL){ const dx=x-c.x, dz=z-c.z, d=Math.hypot(dx,dz); if(d>c.r+6) continue; let v;
        if(c.box){ const [hw,hd,ro]=c.box, cs=Math.cos(ro), sn=Math.sin(ro), ax=Math.abs(dx*cs-dz*sn)-hw, az=Math.abs(dx*sn+dz*cs)-hd; v=ax>0&&az>0?Math.hypot(ax,az):Math.max(ax,az); } else v=d-c.r; if(v<ex[k]) ex[k]=v; } } if(j%4===0) yield; }
  /* 가파른 절벽 비탈(강 북쪽 좁은 턱 등)은 서 있다 갇히는 곳이라 막아요 */
  for(let k=W;k<n-W;k++) if(!ps[k]&&lv[k]!==9&&Math.hypot(hy[k+1]-hy[k-1],hy[k+W]-hy[k-W])>S*2*1.1) edge[k]=1;
  for(let k=W;k<n;k++){ if(ps[k]) continue; for(const t of [k-1,k-W]) if(!ps[t]&&lv[t]!==lv[k]) edge[k]=edge[t]=1; }
  yard().updateMatrixWorld(true); const no=skipYard(); for(const c of [...yard().children]){ if(!no.has(c)) yield* stamp(c,G,solid,o=>no.has(o)||o.userData.look||o.userData.noWalk); yield; }
  /* 언덕 경사로 끝 → 열람실 문: 나무뿌리 끝을 돌아가는 좁은 길은 늘 열어 둬요 */
  const DP=[[5.2,-32],[3.5,-29.6],[2.9,-27.6],[1.8,-27.8],[.5,-28.2]]; for(let t=0;t<40;t++){ const q=t/10|0, u=t/10-q, x=DP[q][0]*(1-u)+DP[q+1][0]*u, z=DP[q][1]*(1-u)+DP[q+1][1]*u; for(let j=-4;j<=4;j++) for(let i=-4;i<=4;i++){ const I=Math.round((x+R)/S)+i, J=Math.round((z+R)/S)+j, k=J*W+I, d=.6-Math.hypot(-R+I*S-x,-R+J*S-z); if(d>G.open[k]) G.open[k]=d; } }
  yield* finish(G,solid,edge,ex,0,33); MAPS.yard=G; }
const yard=()=>PL.yard.sc;
function* buildRoom(p){ const S=.1, Q=PL[p], b=p==='room'?[-11,11,-5,7]:Q.bounds, pad=.6, W=Math.round((b[1]-b[0]+pad*2)/S)+1, H=Math.round((b[3]-b[2]+pad*2)/S)+1, n=W*H, solid=new Uint8Array(n), edge=new Uint8Array(n), y0=p==='omok'?.4:0, G={W,H,S,x0:b[0]-pad,z0:b[2]-pad,y:()=>y0}, base=window.W4ROOM&&W4ROOM.base[p], fl=Q.fl||floor;
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const x=G.x0+i*S, z=G.z0+j*S; if(x<b[0]-EDGE||x>b[1]+EDGE||z<b[2]-EDGE||z>b[3]+EDGE) edge[j*W+i]=1; }
  for(const t of TNPC()) if(t.place===p){ const q=t.G.position; for(let j=0;j<H;j++) for(let i=0;i<W;i++) if(Math.hypot(G.x0+i*S-q.x,G.z0+j*S-q.z)<.4) solid[j*W+i]=1; }
  Q.sc.updateMatrixWorld(true); const no=o=>o===me||o===fl||o===base||o.userData.fast||o.userData.look||o.userData.mpId||/^(h_)?(cush|rug)/.test(o.userData.asset||'');
  for(const c of Q.sc.children) yield* stamp(c,G,solid,no);
  yield* finish(G,solid,edge,null,Q.spawn[0],Q.spawn[1]); MAPS[p]=G; }
const run=g=>{ while(!g.next().done); };
function map(){ const p=st.place; if(p==='snow'||!PL[p]) return null; const G=MAPS[p]; if(G) return G; if(p==='yard'){ if(!job) job=buildYard(); run(job); job=null; } else run(buildRoom(p)); return MAPS[p]; }
/* 마당 지도는 커서, 첫 화면에서 이름을 쓰는 동안 조금씩 만들어요 (화면이 멈칫하지 않게) */
function idle(){ if(MAPS.yard&&MAPS.yard.id===sig()) return; if(!job) job=buildYard(); const t=performance.now(); let d=false; while(performance.now()-t<5&&!(d=job.next().done)); if(d) job=null; else setTimeout(idle,12); }
setTimeout(idle,1500);

function val(G,x,z){ const {W,H,S,F}=G; let u=(x-G.x0)/S, v=(z-G.z0)/S; u=Math.max(0,Math.min(W-1.001,u)); v=Math.max(0,Math.min(H-1.001,v)); const i=u|0, j=v|0, a=u-i, b=v-j, k=j*W+i; return (F[k]*(1-a)+F[k+1]*a)*(1-b)+(F[k+W]*(1-a)+F[k+W+1]*a)*b; }
function grad(G,x,z){ const e=G.S; let a=val(G,x+e,z)-val(G,x-e,z), b=val(G,x,z+e)-val(G,x,z-e); const l=Math.hypot(a,b); return l<1e-4?[0,0]:[a/l,b/l]; }
/* 막힌 곳이면 가장 가까운 빈 곳 */
function near(G,x,z){ if(val(G,x,z)>=0) return [x,z]; let X=x, Z=z; for(let t=0;t<10;t++){ const f=val(G,X,Z); if(f>=0) break; const [a,b]=grad(G,X,Z); if(!a&&!b) break; X+=a*(-f+.02); Z+=b*(-f+.02); } if(val(G,X,Z)>=0) return [X,Z];
  let bd=INF, r=[x,z]; const {W,S}=G; for(let k=0;k<G.ok.length;k++) if(G.ok[k]){ const a=G.x0+k%W*S, b=G.z0+(k/W|0)*S, d=Math.hypot(a-x,b-z); if(d<bd&&G.F[k]>.02){ bd=d; r=[a,b]; } } return r; }

/* 한 걸음: 벽에 닿으면 막힌 쪽만 빼고 미끄러져요. 나무·분수처럼 작은 것을 똑바로 밀면 가까운 옆으로 돌아가요 */
function move(dx,dz){ const G=map(), L=Math.hypot(dx,dz); if(!G||!L) return; if(val(G,P.x,P.z)<-2.5||P.x<G.x0||P.z<G.z0||P.x>G.x0+(G.W-1)*G.S||P.z>G.z0+(G.H-1)*G.S) settle(); const n=Math.ceil(L/.12), ux=dx/L, uz=dz/L, s=L/n; let x=P.x, z=P.z;
  for(let i=0;i<n;i++){ const f0=val(G,x,z); if(f0<-.03){ const [a,b]=grad(G,x,z), e=Math.min(-f0,s*1.4); x+=a*e; z+=b*e; if(a*ux+b*uz>-.2){ x+=ux*s*.3; z+=uz*s*.3; } continue; } /* 물건 속(의자에서 막 일어남 등)이면 부드럽게 밖으로 */
    let X=x+ux*s, Z=z+uz*s; if(val(G,X,Z)<0){ const [a,b]=grad(G,X,Z), d=ux*a+uz*b; let tx=ux-Math.min(0,d)*a, tz=uz-Math.min(0,d)*b; const tl=Math.hypot(tx,tz);
      if(tl<.5&&!acting()){ let side=0; for(let w=.3;w<=3.3&&!side;w+=.3) for(const q of tx*-uz+tz*ux>=0?[1,-1]:[-1,1]){ let ok=true; for(let e=0;e<=1.5&&ok;e+=.3) ok=val(G,x-uz*q*w+ux*e,z+ux*q*w+uz*e)>=0; if(ok){ side=q; break; } } if(side){ tx=-b; tz=a; if(tx*-uz*side+tz*ux*side<0){ tx=-tx; tz=-tz; } tx*=.75; tz*=.75; } }
      X=x+tx*s; Z=z+tz*s; for(let t=0;t<3;t++){ const f=val(G,X,Z); if(f>=0) break; const [c,e]=grad(G,X,Z); X-=c*f*1.05; Z-=e*f*1.05; } if(val(G,X,Z)<-.02){ X=x; Z=z; } }
    x=X; z=Z; }
  P.x=x; P.z=z; }

const clear=(G,x0,z0,x1,z1)=>{ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.08); for(let i=1;i<n;i++) if(val(G,x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)<0) return false; return true; };
function astar(G,s,e,K){ const w=Math.floor((G.W-1)/K)+1, h=Math.floor((G.H-1)/K)+1, S=G.S*K, n=w*h, X=i=>G.x0+i*S, Z=j=>G.z0+j*S, fr=k=>G.F[((k/w)|0)*K*G.W+k%w*K]>0;
  const snap=(x,z)=>{ const i0=Math.round((x-G.x0)/S), j0=Math.round((z-G.z0)/S); let b=-1, bd=INF; for(let r=0;r<6&&b<0;r++) for(let j=j0-r;j<=j0+r;j++) for(let i=i0-r;i<=i0+r;i++){ if(i<0||j<0||i>=w||j>=h) continue; const k=j*w+i, d=Math.hypot(X(i)-x,Z(j)-z); if(d<bd&&fr(k)&&clear(G,x,z,X(i),Z(j))){ bd=d; b=k; } } return b; };
  const a=snap(...s), z=snap(...e); if(a<0||z<0) return null; const g=new Float32Array(n).fill(INF), from=new Int32Array(n).fill(-1), done=new Uint8Array(n), Q=[], ez=(z/w)|0, ex=z%w, hh=k=>Math.hypot(k%w-ex,((k/w)|0)-ez);
  const push=(k,f)=>{ let i=Q.push([f,k])-1; while(i){ const p=(i-1)>>1; if(Q[p][0]<=Q[i][0]) break; [Q[p],Q[i]]=[Q[i],Q[p]]; i=p; } };
  const pop=()=>{ const t=Q[0], l=Q.pop(); if(Q.length){ Q[0]=l; for(let i=0;;){ const c=i*2+1; let m=i; if(c<Q.length&&Q[c][0]<Q[m][0]) m=c; if(c+1<Q.length&&Q[c+1][0]<Q[m][0]) m=c+1; if(m===i) break; [Q[m],Q[i]]=[Q[i],Q[m]]; i=m; } } return t[1]; };
  g[a]=0; push(a,hh(a)); let hit=false; while(Q.length){ const k=pop(); if(done[k]) continue; done[k]=1; if(k===z){ hit=true; break; } const i=k%w, j=(k/w)|0;
    for(let q=-1;q<=1;q++) for(let p=-1;p<=1;p++){ if(!p&&!q) continue; const I=i+p, J=j+q; if(I<0||J<0||I>=w||J>=h) continue; const t=J*w+I; if(done[t]||!fr(t)) continue; const c=g[k]+(p&&q?1.4142:1); if(c>=g[t]||!clear(G,X(i),Z(j),X(I),Z(J))) continue; g[t]=c; from[t]=k; push(t,c+hh(t)); } }
  if(!hit) return null; const L=[e]; for(let k=z;k!==-1;k=from[k]) L.push([X(k%w),Z((k/w)|0)]); L.push(s); L.reverse();
  const out=[]; let c=0; while(c<L.length-1){ let t=L.length-1; while(t>c+1&&!clear(G,...L[c],...L[t])) t--; out.push(L[t]); c=t; } return out; }
/* 누른 곳까지 가는 길. go=도착해서 할 일이 있으면 물건 바로 앞 자리까지 마지막 한 걸음을 더 가요 */
function path(x,z,go){ const G=map(); if(!G) return null; const s=near(G,P.x,P.z), e=near(G,x,z); let r=clear(G,...s,...e)?[e]:astar(G,s,e,2)||astar(G,s,e,1); if(!r) return null; if(Math.hypot(s[0]-P.x,s[1]-P.z)>.05) r=[s,...r]; if(go&&Math.hypot(e[0]-x,e[1]-z)>.05) r.push([x,z]); return r; }
function settle(){ const G=map(); if(!G||val(G,P.x,P.z)>=0) return false; const [x,z]=near(G,P.x,P.z); P.x=x; P.z=z; return true; }
return {BODY,move,path,settle,map,near:(x,z)=>{ const G=map(); return G?near(G,x,z):[x,z]; },at:(x,z)=>{ const G=map(); return G?val(G,x,z):1; },drop:p=>{ delete MAPS[p]; if(p==='yard'){ job=null; setTimeout(idle,50); } }};
};
