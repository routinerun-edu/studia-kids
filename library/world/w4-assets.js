/* 달빛 숲속 도서관 4.0 · 건축물·자연 에셋 (3단계)
   W4.assets.plinth(g,w,d)   : 건물 아래 석축 기단 + 앞 계단
   W4.assets.decor[k](g,w,d) : 건물마다 특징 (집현전 청기와·현판, 천문대 시계탑, 과학실 유리온실 …)
   W4.assets.nature(yard,o)  : 바위·덤불·풀·그루터기·울타리·가장자리 숲
   W4.lowpoly(root,skip)     : 툰 재질을 각진 로우폴리(Lambert, 면 그림자)로 바꾸기 */
(()=>{
  const hash=i=>{ const s=Math.sin(i*12.9898+78.233)*43758.5453; return s-Math.floor(s); };
  const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const mesh=(geo,mat,p,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; p.add(m); return m; };
  const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const stoneA=L('#A9A296'), stoneB=L('#C2BBAD'), stoneC=L('#8F897E'), wood=L('#7A5134'), wood2=L('#9A6A44'), white=L('#F4EFE6');
  const A=W4.assets;
  A.wall=(to,c)=>{ const b=new THREE.Color(W4PAL.day.build); return '#'+b.lerp(new THREE.Color(c),.22).getHexString(); };
  /* ---- 석축 기단 ---- */
  A.plinth=(g,w,d)=>{ mesh(box(w+1.9,.3,d+1.9),stoneA,g,0,.15,0); mesh(box(w+1.1,.16,d+1.1),stoneB,g,0,.37,0);
    for(let i=0;i<9;i++){ const a=i/9; mesh(box(.5+hash(i)*.4,.22,.08),stoneC,g,-(w+1.9)/2+.4+a*(w+1.1),.12,(d+1.9)/2+.01); } // 돌 줄눈
    for(let s=0;s<2;s++) mesh(box(1.8-s*.2,.15,.45),s?stoneB:stoneA,g,0,.08+s*.15,(d+1.9)/2+.45-s*.4); };
  const lantern=(p,x,z)=>{ mesh(box(.36,.18,.36),stoneA,p,x,.09,z); mesh(new THREE.CylinderGeometry(.08,.1,.7,6),stoneB,p,x,.53,z); const h=mesh(box(.34,.3,.34),L('#FFE3A3',{emissive:'#FFC86A',emissiveIntensity:.8}),p,x,1.03,z); mesh(new THREE.ConeGeometry(.32,.25,4),stoneA,p,x,1.31,z).rotation.y=Math.PI/4; return h; };
  const flowerBox=(p,x,z,w)=>{ mesh(box(w,.3,.5),wood2,p,x,.15,z); for(let i=0;i<Math.round(w*3);i++){ const c=['#E86A6A','#F2C14E','#F59AC4','#FFFFFF','#B49AF0'][i%5]; mesh(new THREE.IcosahedronGeometry(.09,0),L(c),p,x-w/2+.2+i*(w-.3)/Math.max(1,Math.round(w*3)-1),.38,z+(hash(i)-.5)*.2); mesh(new THREE.IcosahedronGeometry(.12,0),L('#5E8A5A'),p,x-w/2+.25+i*(w-.3)/Math.max(1,Math.round(w*3)-1),.3,z+.1); } };
  A.decor={
    jip(g,w,d){ // 집현전: 현판 · 석등 한 쌍
      const pl=mesh(box(1.9,.55,.08),L('#2C3140'),g,0,3.05,d/2+.32); mesh(box(1.6,.32,.02),L('#E8C36A',{emissive:'#7a5a20',emissiveIntensity:.3}),g,0,3.05,d/2+.37);
      for(const s of[-1,1]) lantern(g,s*(w/2+.2),d/2+1.6); },
    obs(g,w,d){ // 별셈 천문대: 시계탑
      const t=new THREE.Group(); t.position.set(w/2+.55,0,-d/4); g.add(t);
      mesh(new THREE.CylinderGeometry(.95,1.05,5.4,8),L('#A89B8C'),t,0,2.7,0); for(let i=1;i<5;i++) mesh(new THREE.CylinderGeometry(1.0,1.0,.08,8),L('#8C8073'),t,0,i*1.15,0);
      mesh(new THREE.ConeGeometry(1.3,1.9,8),L('#B5523B'),t,0,6.35,0); mesh(new THREE.SphereGeometry(.12,6,4),L('#F2C14E',{emissive:'#F2B544',emissiveIntensity:.8}),t,0,7.4,0);
      const cf=mesh(new THREE.CircleGeometry(.6,16),L('#FFF6DC',{emissive:'#FFE7A8',emissiveIntensity:.55}),t,0,4.3,.97); mesh(new THREE.TorusGeometry(.62,.07,4,16),L('#6B4E2E'),t,0,4.3,.98);
      const h1=mesh(box(.06,.42,.03),L('#2B2A33'),t,0,4.45,1.0); h1.geometry.translate(0,0,0); const h2=mesh(box(.05,.3,.03),L('#2B2A33'),t,.1,4.33,1.0); h2.rotation.z=-1.2;
      for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; mesh(box(.3,.5,.06),L('#FFE3A3',{emissive:'#FFC86A',emissiveIntensity:.6}),t,Math.sin(a)*.98,2.3,Math.cos(a)*.98).rotation.y=a; } },
    sci(g,w,d){ // 과학실험실: 옆에 유리 온실
      const gh=new THREE.Group(); gh.position.set(-(w/2+1.75),0,.2); g.add(gh); const gw=2.6, gd=d+.6, hh=1.6;
      const glass=new THREE.MeshLambertMaterial({color:'#BFE8E6',transparent:true,opacity:.38,depthWrite:false}), frame=white;
      mesh(box(gw+.4,.3,gd+.4),stoneA,gh,0,.15,0);
      for(const s of[-1,1]){ const wl=mesh(box(.04,hh,gd),glass,gh,s*gw/2,.3+hh/2,0); wl.castShadow=false; }
      mesh(box(gw,hh,.04),glass,gh,0,.3+hh/2,-gd/2).castShadow=false; mesh(box(gw,hh,.04),glass,gh,0,.3+hh/2,gd/2).castShadow=false;
      const roof=new THREE.Mesh(new THREE.CylinderGeometry(gw/2,gw/2,gd,10,1,true,-Math.PI/2,Math.PI),glass); roof.rotation.x=Math.PI/2; roof.rotation.y=0; roof.rotation.z=Math.PI/2; roof.position.y=.3+hh; gh.add(roof);
      for(let i=0;i<=4;i++){ const z=-gd/2+i*gd/4; const r=mesh(new THREE.TorusGeometry(gw/2,.045,4,10,Math.PI),frame,gh,0,.3+hh,z); for(const s of[-1,1]) mesh(box(.07,hh,.07),frame,gh,s*gw/2,.3+hh/2,z); }
      mesh(box(.07,.07,gd),frame,gh,0,.3+hh+gw/2,0);
      mesh(box(.8,1.3,.06),L('#6FC2B8'),gh,0,.95,gd/2+.03); // 민트색 문
      for(let i=0;i<5;i++) mesh(new THREE.IcosahedronGeometry(.32+hash(i)*.15,0),L(i%2?'#5E9A5A':'#4F8A55'),gh,(hash(i*3)-.5)*1.6,.65,(hash(i*7)-.5)*(gd-1));
      flowerBox(gh,0,gd/2+.8,2.2); },
    museum(g,w,d){ // 역사박물관: 석등 · 장독
      for(const s of[-1,1]) lantern(g,s*(w/2+.1),d/2+1.6);
      for(let i=0;i<3;i++){ const j=mesh(new THREE.SphereGeometry(.3+i*.05,7,5),L('#7A4A2E'),g,-(w/2+1.3),.35+i*.02,-d/2+.6+i*.75); j.scale.y=1.15; mesh(new THREE.CylinderGeometry(.18,.2,.1,7),L('#5C3822'),g,-(w/2+1.3),.72+i*.06,-d/2+.6+i*.75); } },
    seodang(g,w,d){ // 한자 서당: 대나무 발 · 은행나무
      for(const s of[-1,1]){ const b=mesh(box(w/2.6,1.05,.05),L('#C9A86A'),g,s*w/3.2,2.25,d/2+.2); for(let k=0;k<6;k++) mesh(box(w/2.6,.025,.06),L('#8A6A3A'),g,s*w/3.2,1.8+k*.18,d/2+.21); }
      const t=new THREE.Group(); t.position.set(w/2+1.6,0,-.4); g.add(t); mesh(new THREE.CylinderGeometry(.16,.26,1.8,5),wood,t,0,.9,0);
      [[0,2.3,0,1.1],[.6,2.0,.3,.75],[-.55,2.1,-.2,.75],[.1,2.95,-.1,.65]].forEach(([a,b,c,r],i)=>{ const m=mesh(new THREE.IcosahedronGeometry(r,0),L(i%2?'#E8C547':'#F2D35E'),t,a,b,c); m.rotation.y=i; }); },
    ai(g,w,d){ // AI 연구소: 접시 안테나 · 태양광 판
      const dish=mesh(new THREE.SphereGeometry(.6,8,4,0,Math.PI*2,0,Math.PI/2.6),L('#DCE3EA',{side:THREE.DoubleSide}),g,-w/3,4.5,-d/4); dish.rotation.x=-.9;
      mesh(new THREE.CylinderGeometry(.05,.05,.7,5),L('#9AA7B8'),g,-w/3,4.2,-d/4);
      for(const s of[-1,1]){ const p=mesh(box(1.1,.05,.7),L('#2E4A7A',{emissive:'#1a2c4a',emissiveIntensity:.3}),g,s*(w/2+.9),.75,d/2-.2); p.rotation.x=-.5; mesh(box(.06,.5,.06),L('#9AA7B8'),g,s*(w/2+.9),.35,d/2-.2); } },
    hall(g,w,d){ // 별빛 명예의 전당: 깃발 한 쌍
      for(const s of[-1,1]){ mesh(new THREE.CylinderGeometry(.04,.05,3.2,5),L('#C9A45C'),g,s*(w/2+.9),1.6,d/2+.6); const f=mesh(box(.8,.5,.02),L(s>0?'#B5A5D9':'#F2C14E'),g,s*(w/2+.9)+.42,2.85,d/2+.6); } }
  };

  /* ---- 지혜의 나무 도서관: 나무집 꾸밈 (층층 데크·책장 창·덩굴·등불·꼭대기 오두막) ---- */
  A.treeLib=(lib)=>{ const R=y=>4.4-1.2*(y/9), plank=L('#9A6A44'), plank2=L('#7E5534'), glow=L('#FFE3A3',{emissive:'#FFC86A',emissiveIntensity:.75}), ivy=[L('#5E9A5A'),L('#4F8A55'),L('#73A866')];
    // 1층 둘레 데크 (문 위)
    const dy=4.5, dr=5.4; mesh(new THREE.CylinderGeometry(dr,dr,.22,22),plank,lib,0,dy,0);
    for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; mesh(box(.1,.7,.1),plank2,lib,Math.cos(a)*(dr-.1),dy+.45,Math.sin(a)*(dr-.1)); }
    const rail=mesh(new THREE.TorusGeometry(dr-.1,.05,4,22),plank2,lib,0,dy+.8,0); rail.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+.2; const st=mesh(box(.14,2.2,.14),plank2,lib,Math.cos(a)*(R(3.4)+.7),3.4,Math.sin(a)*(R(3.4)+.7)); st.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5); }
    // 데크에 매단 등불
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+.5; const x=Math.cos(a)*(dr-.2), z=Math.sin(a)*(dr-.2); mesh(box(.03,.5,.03),plank2,lib,x,dy-.35,z); mesh(box(.26,.32,.26),glow,lib,x,dy-.72,z); }
    // 줄기에 박힌 책장 창 (앞문 쪽은 비움)
    const books=['#C0504D','#4F81BD','#9BBB59','#F2C14E','#8064A2','#4BACC6'];
    [[Math.PI/2+.95,2.4],[Math.PI/2-.95,2.6],[Math.PI/2+1.9,3.1],[Math.PI/2-1.9,2.9],[Math.PI/2+.6,6.3],[Math.PI/2-.7,6.6],[-Math.PI/2,5.6],[Math.PI/2+2.7,6.1]].forEach(([a,y],k)=>{
      const r=R(y)+.02, w=new THREE.Group(); w.position.set(Math.cos(a)*r,y,Math.sin(a)*r); w.rotation.y=-a+Math.PI/2; lib.add(w);
      mesh(box(1.1,1.25,.12),plank2,w,0,0,0); mesh(box(.9,1.05,.06),glow,w,0,0,.05);
      for(const sy of[-.25,.25]){ mesh(box(.86,.05,.1),plank,w,0,sy-.22,.1); for(let b=0;b<5;b++) mesh(box(.12,.34+hash(k*9+b)*.08,.08),L(books[(k+b)%6]),w,-.32+b*.16,sy-.02,.11); }
      const top=mesh(new THREE.ConeGeometry(.75,.4,4),plank,w,0,.82,0); top.rotation.y=Math.PI/4; top.scale.z=.35; });
    // 덩굴 (줄기를 감아 올라감)
    for(let v=0;v<3;v++) for(let i=0;i<34;i++){ const t=i/34, y=.4+t*8.2, a=v*2.1+t*6.5; if(Math.abs(Math.sin(a)-1)<.12&&y<3.8) continue; const r=R(y)+.12; const m=mesh(new THREE.IcosahedronGeometry(.2+hash(v*50+i)*.14,0),ivy[(v+i)%3],lib,Math.cos(a)*r,y,Math.sin(a)*r); m.rotation.set(i,v,0); }
    // 가지 위 작은 오두막 (뾰족 지붕)
    const cab=new THREE.Group(); cab.position.set(-3.6,8.4,1.2); cab.rotation.y=.5; lib.add(cab);
    mesh(new THREE.CylinderGeometry(1.9,1.9,.18,10),plank,cab,0,0,0);
    mesh(box(2.4,1.8,2.0),L('#B07A4E'),cab,0,1,0); for(let i=0;i<5;i++) mesh(box(2.42,.04,2.02),plank2,cab,0,.3+i*.35,0);
    const rf=mesh(new THREE.ConeGeometry(1.95,1.4,4),L('#A4483A'),cab,0,2.55,0); rf.rotation.y=Math.PI/4; rf.scale.set(1.1,1,.95);
    mesh(box(.7,.75,.06),glow,cab,0,1.1,1.02); mesh(box(.5,.6,.06),glow,cab,1.22,1.1,0).rotation.y=Math.PI/2;
    mesh(box(.3,.6,.3),L('#8C7A66'),cab,.7,3.0,-.3);
  };
  /* ---- 자연 에셋 ---- */
  A.nature=(yard,o)=>{ const ok=o.treeOK, out=[];
    const rockM=[L('#8E918B'),L('#7D817C'),L('#9C9E96')], bushM=[L('#5E8A5A'),L('#4F7A55'),L('#6E9A63')], dod=W4.facet(new THREE.DodecahedronGeometry(1,0)), ico=W4.facet(new THREE.IcosahedronGeometry(1,0));
    const item=(x,z)=>{ const g=new THREE.Group(); g.position.set(x,0,z); yard.add(g); return g; };
    let n=0; const P=(k)=>{ for(let t=0;t<40;t++){ const a=hash(n*3.1+k)*6.283, r=8+hash(n*7.7+k)*43; n++; const x=Math.cos(a)*r, z=Math.sin(a)*r; if(ok(x,z)&&!o.COLL.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+1.2)&&Math.abs(z-RIVZ(x))>3.2&&!(w4Level(x,z)===1&&Math.abs(z-RIVZ(x))<3.6)) return [x,z]; } return null; };
    // 바위 무리
    for(let i=0;i<14;i++){ const p=P(1); /* 12-14 사용자: 돌 줄이기 26→14 */ if(!p) continue; const g=item(...p); const k=1+Math.floor(hash(i)*3); for(let j=0;j<k;j++){ const s=.35+hash(i*5+j)*.55; const m=mesh(dod,rockM[(i+j)%3],g,(hash(i+j*9)-.5)*1.2,s*.35,(hash(i*2+j)-.5)*1.2); m.scale.set(s*1.25,s*.75,s); m.rotation.y=hash(i*3+j)*6; } }
    // 덤불
    for(let i=0;i<22;i++){ const p=P(2); /* 덤불 40→22 */ if(!p) continue; const g=item(...p); for(let j=0;j<3;j++){ const s=.38+hash(i*3+j)*.3; const m=mesh(ico,bushM[(i+j)%3],g,(j-1)*.45,s*.6,(hash(i+j)-.5)*.4); m.scale.setScalar(s); m.rotation.set(j,i,0); } if(i%3===0) for(let j=0;j<3;j++) mesh(new THREE.IcosahedronGeometry(.07,0),L(['#F59AC4','#FFFFFF','#F2C14E'][j]),g,(j-1)*.45,.62+hash(j+i)*.2,.25); }
    // 그루터기 · 통나무
    for(let i=0;i<8;i++){ const p=P(3); if(!p) continue; const g=item(...p); if(i%2){ mesh(new THREE.CylinderGeometry(.32,.38,.4,7),wood,g,0,.2,0); mesh(new THREE.CylinderGeometry(.3,.3,.02,7),L('#C9A27A'),g,0,.41,0); } else { const lg=mesh(new THREE.CylinderGeometry(.24,.26,1.8,7),wood,g,0,.24,0); lg.rotation.z=Math.PI/2; lg.rotation.y=hash(i)*3; } }
    // 풀포기 (작은 세모 풀, 한 번에 그리기)
    const bl=new THREE.ConeGeometry(.07,.32,3), tm=new THREE.InstancedMesh(bl,L('#7FA274'),560), d=new THREE.Object3D(); let c=0;
    for(let i=0;i<2600&&c<560;i++){ const a=hash(i*1.3)*6.283, r=4+hash(i*2.9)*48, x=Math.cos(a)*r, z=Math.sin(a)*r; if(!ok(x,z)||o.onLane(x,z,1.4)||Math.abs(z-RIVZ(x))<2.8) continue; const h=HY(x,z); if(Math.abs(h-HY(x+.6,z))>.25) continue;
      for(let j=0;j<3&&c<560;j++){ d.position.set(x+(j-1)*.09,h+.13,z+(hash(i+j)-.5)*.12); d.rotation.set((j-1)*.35,hash(i+j*3)*3,(hash(i*j+1)-.5)*.3); d.scale.setScalar(.6+hash(i+j*5)*.4); d.updateMatrix(); tm.setMatrixAt(c++,d.matrix); } }
    tm.count=c; yard.add(tm); o.ABS.add(tm); W4.tint(tm.material,'#7FA274','#35594C');
    // 나무 울타리: 다리 양옆 절벽 위, 정문 큰길
    const post=new THREE.CylinderGeometry(.07,.08,.75,5), railG=box(1,.07,.07);
    const fence=(pts)=>{ for(let i=0;i<pts.length;i++){ const [x,z]=pts[i]; const g=item(x,z); if(!window.W4PROP) mesh(post,wood,g,0,.37,0); if(i){ const [px,pz]=pts[i-1]; const dx=x-px, dz=z-pz, Lh=Math.hypot(dx,dz); if(window.W4PROP){ W4PROP('fence',g,-dx/2,0,-dz/2,-Math.atan2(dz,dx),[Lh/1.94,.7,.9]); } else for(const y of[.32,.6]){ const r=mesh(railG,wood2,g,-dx/2,y,-dz/2); r.scale.x=Lh; r.rotation.y=-Math.atan2(dz,dx); } } } };
    for(const s of[-1,1]){ const pts=[]; for(let i=0;i<6;i++){ const x=s*(2.6+i*1.5); pts.push([x,RIVZ(x)-3.1]); } fence(pts); }
    for(const s of[-1,1]){ const pts=[]; for(let i=0;i<6;i++){ const z=27+i*1.6; pts.push([s*2.4,z]); } fence(pts); }
    // 가장자리 숲 (마을을 둘러싼 나무)
    for(let i=0;i<70;i++){ const a=i/70*6.283+hash(i)*.05, r=45+hash(i*3.3)*6, x=Math.cos(a)*r, z=Math.sin(a)*r; if(!ok(x,z)||o.COLL.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+1.5)) continue; if(i%3) W4.pine(yard,x,z,1+hash(i)*.5); else W4.tree(yard,x,z,1+hash(i)*.4,i); }
  };
  /* ---- 툰 → 각진 로우폴리 ---- */
  W4.lowpoly=(root,skip)=>{ const cache=new Map();
    const conv=o=>{ if(skip.has(o)||o.userData.look||o.userData.npc) return; if(o.isMesh&&o.material&&o.material.isMeshToonMaterial){ const m=o.material, key=m.color.getHex()+'|'+m.emissive.getHex()+'|'+m.emissiveIntensity+'|'+m.transparent+'|'+m.opacity+'|'+m.side+'|'+m.vertexColors+'|'+(m.map?m.map.uuid:'');
        let n=cache.get(key); if(!n){ const c=m.color.clone(); const hsl={}; c.getHSL(hsl); if(hsl.l<.4) c.multiplyScalar(1.25); n=new THREE.MeshLambertMaterial({color:c,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,map:m.map||null,vertexColors:m.vertexColors}); cache.set(key,n); }
        o.material=n; if(o.geometry&&o.geometry.index&&o.geometry.attributes.position.count<6000&&!o.isInstancedMesh){ o.geometry=o.geometry.toNonIndexed(); o.geometry.computeVertexNormals(); } }
      for(const c of o.children) conv(c); };
    for(const c of root.children) conv(c); };
})();
