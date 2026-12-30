/* 달빛 숲속 도서관 · 방 조립하기 (12-31 사용자: '기본 공간과 개별 소품을 조합해서' → 나중에 가구 옮기기·학생별 방 꾸미기로 넓히기 쉽게)
   방 = 기본 공간(바닥·벽·창문·등불·러그) + 소품을 하나씩 따로 놓은 것. 모양은 w4-rooms-data.js, 자리는 아래 ROOMS 표.
   소품 한 줄 = [소품, x, z, 방향(라디안), 크기 또는 [가로,높이,깊이], 바닥에서 높이]
   퀴즈·자리·선생님·랭킹판·이름표는 예전 자리 그대로예요. 예전 가구·벽만 걷어 내고 같은 자리에 새 소품을 놓아요.
   주소에 ?room=old 를 붙이면 예전 방.
   W4ROOM.put(방,소품,x,z,방향,크기,높이) → 물건 · W4ROOM.move(물건,x,z,방향) · W4ROOM.drop(물건) · W4ROOM.list(방) · W4ROOM.names */
(()=>{
const D=window.W4RD; if(!D) return;
const PI=Math.PI, GEO=[], bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const TONE=.93; /* 도서관 조명에서 하얗게 뜨지 않게 색을 조금 눌러요 */
/* 조각 → 면마다 색이 있는 모양. map = 꼭짓점 옮기기(방 크기에 맞추기) */
function geo(i,map){ if(!map&&GEO[i]) return GEO[i];
  const [v,f,c,p]=D.S[i], V=new Int16Array(bytes(v)), F=new Uint16Array(bytes(f)), C=new Uint8Array(bytes(c)), n=F.length, P=new Float32Array(n*3), K=new Float32Array(n*3), t=[0,0,0];
  const pal=[]; for(let k=0;k<p.length;k+=6) pal.push([0,2,4].map(o=>parseInt(p.substr(k+o,2),16)/255*TONE));
  for(let k=0;k<n;k++){ const a=F[k]*3; t[0]=V[a]/1000; t[1]=V[a+1]/1000; t[2]=V[a+2]/1000; if(map) map(t); P.set(t,k*3); K.set(pal[C[k/3|0]],k*3); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('color',new THREE.BufferAttribute(K,3)); g.computeVertexNormals(); if(!map) GEO[i]=g; return g; }
let MAT=null; const mat=()=>MAT||(MAT=new THREE.MeshLambertMaterial({color:'#FFFFFF',vertexColors:true}));
const mesh=(g,par,x,y,z,cast=true)=>{ const m=new THREE.Mesh(g,mat()); m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=true; par.add(m); return m; };
/* 소품 하나 만들기 (모양은 함께 쓰므로 dispose 하지 않아요) */
function prop(k,par,x=0,y=0,z=0,r=0,s=1){ const m=new THREE.Mesh(geo(D.P[k]),mat()), q=Array.isArray(s)?s:[s,s,s]; m.castShadow=m.receiveShadow=true; m.userData.asset=k; m.position.set(x,y,z); m.rotation.y=r; m.scale.set(q[0],q[1],q[2]); if(par) par.add(m); return m; }
/* 나무다리: 남쪽(낮음)에서 북쪽(높음)으로 땅 높이에 맞춰 기울여요. 걷는 높이(HYP)는 그대로 */
prop.bridge=(par,x,s,n,rise,w)=>{ const L=(s-n)/7, g=geo(D.P.bridge,t=>{ const z=t[2]; t[1]+=-.13*Math.cos(z*PI/7)+rise*(.5-z/7); t[0]*=w; t[2]=z*L; }), m=new THREE.Mesh(g,mat()); m.castShadow=m.receiveShadow=true; m.position.set(x,.08,(s+n)/2); par.add(m); return m; };
/* 마당·눈꽃 골짜기·나의 집 가구도 이 소품을 써요 (없으면 예전 모양) */
window.W4PROP=/[?&]room=old/.test(location.search)?null:prop;

const four=(k,L,dz=0,r=0,s=1,y=0)=>L.map(([x,z])=>[k,x,z+dz,r,s,y]);
const line=(k,xs,z,r=0,s=1,y=0)=>xs.map(x=>[k,x,z,r,s,y]);
const side=(k,x,zs,s=1)=>zs.flatMap(z=>[[k,-x,z,PI/2,s],[k,x,z,-PI/2,s]]);
const X5=[-5.2,-2.6,0,2.6,5.2], S5=[-4.4,-2.2,0,2.2,4.4], S4=[-6,-2,2,6];
const JD=[[-7,-.6],[-7,3.4],[7,.4],[7,3.9]], OD=[[-5,-1.2],[-5,2.8],[5,-1.2],[5,2.8]], AD=[[-5,1.5],[5,1.5],[-5,4.5],[5,4.5]], LD=[[-4.4,1.3],[4.4,1.3],[-4.4,4.4],[4.4,4.4]], OM=[[-3.6,-2.2],[3.6,-2.2],[-3.6,2.6],[3.6,2.6]], BD=[[-10.7,-2.2],[10.7,-2.2],[-10.7,2.6],[10.7,2.6]], MD=[[-7.2,-1],[-7.2,2.2],[-7.2,5.4],[7.2,-1],[7.2,2.2],[7.2,5.4]];
/* w 방 반너비 · b 뒷벽 z · m 옆벽이 높은 곳의 끝 z · f 앞쪽 끝 z · h 벽 높이 · win 창문 x · lan 등불 x · ban 가운데 장식(크기) · rug [x,z,가로배,깊이배] · keep 남길 옛 물건 자리 · out 걷어 낼 옛 묶음 자리 */
const ROOMS={
 room:{w:11.9,b:-5.9,m:3.4,f:8.8,h:5.4,win:[-8.6,8.6],lan:[-5.6,5.6],ban:1.1,rug:[0,0,1.55,.92],out:[[-8.4,-5.8],[-2.8,-5.8],[2.8,-5.8],[8.4,-5.8],[-11.6,0],[11.6,0],[0,0],...X5.map(x=>[x,-1.75]),...X5.map(x=>[x,1.75])],
  items:[...line('desk',X5,-.55,PI,[1.03,1.24,1.05]),...line('desk',X5,.55,0,[1.03,1.24,1.05]),...line('chair',X5,-1.75,PI,[1.25,.82,1.25]),...line('chair',X5,1.75,0,[1.25,.82,1.25]),...side('shelf',11.35,[-3.6,-.4,2.8],1.2)]},
 seodang:{w:8.9,b:-5.92,m:3.2,f:8.8,h:5.5,win:[],lan:[-4.4,4.4],rug:[0,1.1,1.12,.9],keep:[[0,-4.3]],
  items:[['seoan',0,-3.35,PI,1.15],...[-1.25,1.35].flatMap(z=>line('seoan',S5,z,0,.8)),...line('cushB',[-4.4,0,4.4],-.4,0,[1.2,.68,1.2]),...line('cushR',[-2.2,2.2],-.4,0,[1.2,.68,1.2]),...line('cushR',[-4.4,0,4.4],2.2,0,[1.2,.68,1.2]),...line('cushB',[-2.2,2.2],2.2,0,[1.2,.68,1.2]),
   ...line('seoan',S4,5.6,0,1.12),...line('cushG',S4,6.7,0,[1.2,.68,1.2]),...side('shelf',8.5,[-3.6],1.1)]},
 omok:{tint:'#B9B0B4',w:13.9,b:-6,m:-2.4,f:6.2,h:5.2,y:.4,win:[-7.2,7.2],lan:[-4.6,4.6],ban:1,rug:[0,.2,1.36,1.12],out:[],
  items:[...four('omokbase',OM,0,0,[.98,.89,.98],.4),...four('omokbase',BD,0,0,[1.02,.89,1.04],.4),...OM.flatMap(([x,z])=>[['cushR',x-1.45,z,0,[1.15,.66,1.15],.4],['cushB',x+1.45,z,0,[1.15,.66,1.15],.4]]),...BD.flatMap(([x,z])=>[['cushY',x-Math.sign(x)*1.45,z,0,[1.15,.66,1.15],.4],['cushB',x+Math.sign(x)*1.45,z,0,[1.15,.66,1.15],.4]])]},
 museum:{w:9.9,b:-6.92,m:3.2,f:8.8,h:5.9,win:[-6.8,6.8],lan:[-4.2,4.2],rug:[0,.4,1.2,1.1],
  items:[...four('stand',MD.slice(0,3),0,PI/2,[1.22,1.02,1.22]),...four('stand',MD.slice(3),0,-PI/2,[1.22,1.02,1.22]),['celadon',-4.6,-5.9,0,1],['pagoda',4.6,-5.9,0,1],['armil',-8.4,-5.4,.6,1],['globe',8.4,-5.4,-.6,1]]},
 sci:{w:8.9,b:-5.92,m:3.2,f:8.4,h:5.6,win:[-5.4],lan:[-7.7,2.9],rug:[0,2.1,1,.95],keep:[[0,-3.6]],lab:1,
  items:[...four('labtable',[LD[0],LD[2],LD[3]],0,0,[1.33,1.15,1.32]),['lab',4.4,1.3,0,[1.33,1.15,1.32]],['globe',7.9,-4.7,-.5,1],['shelf',-7.6,-5.35,0,1.05]]},
 en:{w:11.9,b:-5.92,m:3.4,f:8.8,h:5.4,win:[],lan:[-3.5,3.5],rug:[0,.8,1.6,.72],keep:[[0,-4.3]],
  items:[['seoan',0,-3.2,PI,[1.45,.9,.85]],...line('desk',[-8.4,-2.8,2.8,8.4],5.6,0,.85),...line('chair',[-8.4,-2.8,2.8,8.4],6.55,0,.92),...four('round',[[-5,.8],[5,.8]],0,0,[1.2,1.08,1.2]),
   ...[-5,5].flatMap(x=>['cushR','cushY','cushG','cushB'].map((k,i)=>[k,x+Math.cos(i*PI/2+PI/4)*1.75,.8+Math.sin(i*PI/2+PI/4)*1.75,0,[1,1.4,1]])),['shelf',-10.3,-5.4,0,1.05],['shelf',10.3,-5.4,0,1.05]]},
 hall:{w:9.9,b:-6.92,m:6.6,f:8.8,h:5.7,win:[],lan:[-3.7,3.7],rug:[0,1.2,1.5,.92],keep:[[5.9,-6.78],[5.9,-6.66],[-5.9,-6.78],[-5.9,-5.9]],
  items:[['trophy',-3.9,-5.7,0,.95],['trophy',3.9,-5.7,0,.95],...side('flowers',3.4,[-2.4],1.05),['flowers',-8.6,7.6,0,1.1],['flowers',8.6,7.6,0,1.1]]},
 jip:{w:11.9,b:-5.98,m:3.4,f:8.8,h:5.6,win:[],lan:[-4.6,4.4],rug:[0,1.9,1.9,.95],keep:[[0,-5.75],[-11.3,-5.4],[-3.55,-5.4],[3.55,-5.4],[11.3,-5.4],[0,4.4],[-7.4,-5.8],[6.4,-3.7],...[-1,-.6,-.2,.2,.6,1].map(x=>[x,4.56])],
  items:[...four('seoan',JD,0,0,[1.5,1.16,1.4]),...JD.flatMap(([x,z],i)=>line(i%2?'cushY':'cushG',[x-.7,x+.7],z+1.2,0,[.9,.68,.9])),['seoan',0,1.6,0,[1.5,1,1.25]],['shelf',10.2,-5.45,0,1.05]]},
 obs:{w:8.9,b:-5.92,m:3.2,f:8.8,h:5.7,win:[-6.4,6.4],lan:[-3.7,3.7],ban:1,rug:[0,1.4,1.15,1],keep:[[0,-3.6],[-6,-5.3],[-3.2,-5.3],[6.2,-5.3],[3.6,-5.3],[5.6,-1.2],[-4.4,-1.2],[-4.4,2.8],...[4.7,5,5.3].flatMap(x=>[2.5,2.8,3.1].map(z=>[x,z,.8]))],out:[[-7,4.6],[7,-4]],
  items:[...four('desk',OD,0,0,[1.05,1,1.3]),...OD.flatMap(([x,z])=>line('cushB',[x-.7,x+.7],z+1.2,0,[.9,.68,.9])),['armil',-7.4,4.8,.5,1.1],['scope',7.2,-4,-.6,1.5],['scope',-7.4,-4.4,.6,1.2]]},
 ai:{w:8.9,b:-5.92,m:3.2,f:8.4,h:5.4,win:[],lan:[-2.7,2.7],rug:[0,3,1.2,.85],out:[[0,-3.6]],
  items:[['robot',0,-3.6,0,1.05],...four('laptop',AD,0,0,1.12),...AD.map(([x,z],i)=>[i%2?'cushG':'cushY',x,z+1.15,0,[1.05,.45,1.05]])]},
 home:{w:5.98,b:-4.92,m:5,f:8.4,h:5.6,win:[-3.9,3.9],lan:[-2.05,2.05],rug:[0,1.4,1,.62],keep:[[0,-4.45],[0,-4.4],[-5.86,-1.4],[5.82,-1.4],[5.8,-1.4]],items:[]}
};
/* 기본 공간의 바닥·벽을 방 크기에 맞추기: 기둥·난간 굵기는 그대로 두고 넓은 면만 늘려요 */
function fit(C){ const lerp=(v,a,b,A,B)=>A+(v-a)/(b-a)*(B-A);
  return t=>{ let [x,y,z]=t; const s=Math.sign(x), a=Math.abs(x);
    t[0]=a>6.75?s*(C.w+a-7):x*C.w/7;
    t[1]=y<.7?y:y>3.9?y+C.h-4.42:lerp(y,.7,3.9,.7,C.h-.52);
    t[2]=z<-5?C.b+z+5.37:z<-1.5?lerp(z,-5,-1.5,C.b+.37,C.m-.26):z<-1?z+1.24+C.m:z<5.3?lerp(z,-1,5.3,C.m+.24,C.f-.2):C.f+z-5.5; }; }
const near=(o,L)=>(L||[]).some(([x,z,y])=>(y===undefined||Math.abs(o.position.y-y)<.03)&&Math.abs(o.position.x-x)<.12&&Math.abs(o.position.z-z)<.12);

window.W4ROOMS=({PL,floor})=>{ if(/[?&]room=old/.test(location.search)) return null;
  const items={}, base={};
  const put=(rm,k,x,z,r=0,s=1,y=0)=>{ const m=prop(k,PL[rm].sc,x,y,z,r,s); (items[rm]=items[rm]||[]).push(m); return m; };
  for(const rm in ROOMS){ const C=ROOMS[rm], P=PL[rm], R=D.R[rm]; if(!P||!R) continue; const sc=P.sc, fl=P.fl||floor;
    /* ① 옛 벽·바닥·가구 걷어 내기 (랭킹판 그림·보이지 않는 누르기 상자·자리 고리·캐릭터는 남겨요) */
    for(const o of [...sc.children]){ if(o===fl||o.isSprite||o.isLight||o.isPoints) continue;
      if(o.isMesh){ const a=o.material; if(!a.visible||a.map||a.transparent||a.isMeshBasicMaterial||near(o,C.keep)) continue;
        if(o.position.x<-C.w+.3&&Math.abs(o.position.z-1.5)<.05&&o.position.y>1.5) continue; /* 위인 액자 */ sc.remove(o); }
      else if(o.isGroup&&!o.userData.look&&near(o,C.out)) sc.remove(o); }
    if(C.lab) for(const o of sc.children) if(o.isGroup&&near(o,LD)){ const n=near(o,[LD[1]])?o.children.length:2; for(let i=0;i<n;i++) o.remove(o.children[0]); }
    /* 바닥은 누르면 걸어가는 곳이라 남기고 보이지만 않게 */
    fl.material=new THREE.MeshBasicMaterial({visible:false}); fl.castShadow=false;
    for(const l of sc.children) if(l.isDirectionalLight){ l.shadow.normalBias=.035; l.shadow.bias=-.0004; } /* 그림자 줄무늬 없애기 */
    /* ② 기본 공간 */
    const g=new THREE.Group(), y0=C.y||0; g.position.y=y0; sc.add(g); base[rm]=g;
    mesh(geo(R.fr,fit(C)),g,0,0,0,false).renderOrder=2; /* 바닥·벽은 맨 나중에 그려요: 가구·러그에 가려진 곳은 칠하지 않아서 가벼워요 */
    { const [x,z,a,b]=C.rug, q=mesh(geo(R.rug),g,x,.004,z,false); q.geometry.computeBoundingBox(); const c=(q.geometry.boundingBox.min.z+q.geometry.boundingBox.max.z)/2; q.renderOrder=1; q.scale.set(a,1,b); q.position.z=z-c*b; }
    const wy=(C.h-4.42)*.55;
    if(C.tint){ const m2=mat().clone(); m2.color.set(C.tint); g.children.forEach(m=>m.material=m2); }
    for(const x of C.win) mesh(geo(R.win),g,x,2.3+wy,C.b,false).scale.set(1.12,1.12,1);
    for(const x of C.lan) mesh(geo(R.lan),g,x,C.h-.09,C.b+.54,false);
    if(C.ban) mesh(geo(R.ban),g,0,2.6+wy,C.b,false).scale.set(C.ban,C.ban,1);
    /* ③ 소품을 하나씩 */
    for(const i of C.items) put(rm,...i); }
  return window.W4ROOM={ROOMS,items,base,put,names:D.N,list:rm=>items[rm]||[],
    move:(m,x,z,r)=>{ m.position.x=x; m.position.z=z; if(r!==undefined) m.rotation.y=r; return m; },
    drop:m=>{ for(const k in items){ const i=items[k].indexOf(m); if(i>=0) items[k].splice(i,1); } if(m.parent) m.parent.remove(m); }}; };
})();
