/* 달빛 숲속 도서관 4.0 · 월드 만들기 (각진 로우폴리)
   W4.ground(yard)      : 각진 땅 (면마다 색, 낮·밤 색을 따로 들고 있음)
   W4.cliffs(yard)      : 강 북쪽·언덕 둘레 바위 절벽
   W4.rock / W4.tree / W4.pine : 다음 단계 자연 에셋이 쓰는 기본 부품
   W4.setTOD(k)         : 시간대에 맞춰 땅·물·바위 색 바꾸기
   다음 단계 에셋은 W4.assets 에 함수로 추가하면 됩니다. */
const W4=(()=>{
  const hash=i=>{ const s=Math.sin(i*12.9898+78.233)*43758.5453; return s-Math.floor(s); };
  const facet=g=>{ const n=g.index?g.toNonIndexed():g; n.computeVertexNormals(); return n; };
  const mats=[], tintables=[]; // [material, dayColor, nightColor]
  function tint(m,day,night){ tintables.push([m,day,night]); m.color.set(day); return m; }
  const lam=(day,night,o={})=>tint(new THREE.MeshLambertMaterial(Object.assign({},o)),day,night||day);
  let groundMesh=null, cols=null;
  /* ---- 땅 ---- */
  function ground(yard){ const S=124, N=124, g0=new THREE.PlaneGeometry(S,S,N,N); g0.rotateX(-Math.PI/2); const P=g0.attributes.position;
    for(let i=0;i<P.count;i++){ let x=P.getX(i), z=P.getZ(i); if(Math.abs(x)<61.5&&Math.abs(z)<61.5){ x+=(hash(i)-.5)*.5; z+=(hash(i+977)-.5)*.5; } P.setXYZ(i,x,HY(x,z),z); }
    const g=facet(g0), Q=g.attributes.position, NR=g.attributes.normal, n=Q.count, D=W4PAL.day, Nt=W4PAL.night;
    const day=new Float32Array(n*3), night=new Float32Array(n*3), c=new THREE.Color(), c2=new THREE.Color();
    for(let t=0;t<n;t+=3){ const cx=(Q.getX(t)+Q.getX(t+1)+Q.getX(t+2))/3, cy=(Q.getY(t)+Q.getY(t+1)+Q.getY(t+2))/3, cz=(Q.getZ(t)+Q.getZ(t+1)+Q.getZ(t+2))/3, ny=NR.getY(t), r=Math.hypot(cx,cz);
      let k; if(cy<-.32) k='bed'; else if(ny<.62) k=(hash(t)>.5?'rock':'rock2'); else if(r>54) k='forest'; else if(cy>W4T.L3-.5) k='grass3'; else if(cy>W4T.L2-.5) k='grass2'; else k='grass';
      const v=1+(hash(t*3.7)-.5)*.08; c.set(D[k]).multiplyScalar(v); c2.set(Nt[k]).multiplyScalar(v);
      for(let j=0;j<3;j++){ day.set([c.r,c.g,c.b],(t+j)*3); night.set([c2.r,c2.g,c2.b],(t+j)*3); } }
    g.setAttribute('color',new THREE.Float32BufferAttribute(day.slice(),3)); cols={day,night};
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true})); m.receiveShadow=true; yard.add(m); groundMesh=m; return m; }
  /* ---- 각진 바위 (절벽 조각) ---- */
  function rockGeo(seed,sides=6){ const g=new THREE.CylinderGeometry(.46,.56,1,sides,3); const P=g.attributes.position;
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), k=Math.round((x*31+y*17+z*13)*100); const j=hash(k+seed);
      if(Math.abs(y)<.49){ const s=1+(j-.5)*.35; P.setX(i,x*s); P.setZ(i,z*s); P.setY(i,y+(hash(k+seed*7)-.5)*.12); } else { P.setX(i,x*(.85+j*.2)); P.setZ(i,z*(.85+j*.2)); } }
    return facet(g); }
  function cliffs(yard){ const grp=new THREE.Group(); yard.add(grp); const G=[rockGeo(3),rockGeo(11,7),rockGeo(29,5)], spots=[[],[],[]], L2=W4T.L2, L3=W4T.L3;
    const put=(x,z,y0,y1,w,d,ry,i)=>spots[i%3].push({x,z,y:(y0+y1)/2,h:y1-y0,w,d,ry});
    // 강 북쪽 절벽 (LV.1 → LV.2)
    let i=0; for(let x=-53;x<=53;x+=1.25){ if(Math.abs(x-BRX)<2.5) continue; const z=RIVZ(x)-2.15; if(Math.hypot(x,z)>53.5) continue; const tz=RIVZ(x+.5)-RIVZ(x-.5), ry=Math.atan2(tz,1);
      const j=hash(i*5.1); put(x+(j-.5)*.3, z+(hash(i*2.3)-.5)*.35, -.6, L2+.05+(j-.5)*.3, 1.3+j*.7, 1.1+hash(i*9.7)*.4, -ry+(j-.5)*.4, i++); }
    // 지혜의 언덕 둘레 절벽 (LV.2 → LV.3)
    const H=W4T.HILL; for(let a=0;a<Math.PI*2;a+=.07){ let k=1.0; for(let s=0;s<6;s++){ const x=H.x+Math.cos(a)*H.rx*k, z=H.z+Math.sin(a)*H.rz*k; k*=1.01/w4Hill(x,z); }
      const x=H.x+Math.cos(a)*H.rx*k, z=H.z+Math.sin(a)*H.rz*k; if(w4Passage(x,z)) continue; const rr=w4Ramp(x,z); if(rr&&rr.d<2.3) continue; if(Math.abs(x)<3&&z>H.z) continue; if(Math.hypot(x-W4T.WF.x,z-W4T.WF.z)<4.4) continue; if(Math.hypot(x,z)>53) continue;
      const j=hash(i*3.3); put(x,z,L2-.5,L3+.05+(j-.5)*.35,1.4+j*.8,1.2+hash(i*7.1)*.5,-a+Math.PI/2+(j-.5)*.5,i++); }
    const rm=lam(W4PAL.day.rock,W4PAL.night.rock), d=new THREE.Object3D(), col=new THREE.Color();
    spots.forEach((L,gi)=>{ if(!L.length) return; const im=new THREE.InstancedMesh(G[gi],rm,L.length); im.castShadow=im.receiveShadow=true;
      L.forEach((s,n)=>{ d.position.set(s.x,s.y,s.z); d.rotation.set((hash(n+gi*50)-.5)*.12,s.ry,(hash(n*3+gi)-.5)*.1); d.scale.set(s.w,s.h,s.d); d.updateMatrix(); im.setMatrixAt(n,d.matrix);
        const v=.86+hash(n*1.7+gi)*.26; col.setRGB(v,v,v*1.02); im.setColorAt(n,col); });
      grp.add(im); });
    return grp; }
  /* ---- 다음 단계 자연 에셋 부품 ---- */
  const leafDay=['#5E8A5A','#6E9A63','#4F7A55','#7FA36A'], leafNight=['#2E5448','#36604F','#294D46','#3E6652'];
  const leafM=leafDay.map((c,i)=>lam(c,leafNight[i])), trunkM=lam('#7A5A3E','#4A3A32'), pineM=[lam('#456C53','#294D46'),lam('#527B5C','#30584C'),lam('#5E8865','#36604F')];
  const icoG=facet(new THREE.IcosahedronGeometry(1,0)), dodG=facet(new THREE.DodecahedronGeometry(1,0));
  const pinkM=lam('#E8A3B8','#7E6A8C');
  function tree(parent,x,z,s=1,seed=0,pink=false){ const g=new THREE.Group(); g.position.set(x,0,z); parent.add(g);
    const tr=new THREE.Mesh(facet(new THREE.CylinderGeometry(.12*s,.2*s,1.4*s,5)),trunkM); tr.position.y=.7*s; tr.castShadow=true; g.add(tr);
    const lm=pink?pinkM:leafM[Math.floor(hash(seed+x*7+z*3)*leafM.length)];
    [[0,1.9,0,1.05],[.55,1.7,.3,.7],[-.5,1.75,-.25,.68],[.1,2.5,-.1,.62]].forEach(([a,b,c,r],i)=>{ const m=new THREE.Mesh(i%2?dodG:icoG,lm); m.position.set(a*s,b*s,c*s); m.scale.setScalar(r*s); m.rotation.set(i,i*1.3,0); m.castShadow=true; g.add(m); });
    return g; }
  function pine(parent,x,z,s=1){ const g=new THREE.Group(); g.position.set(x,0,z); parent.add(g);
    const tr=new THREE.Mesh(facet(new THREE.CylinderGeometry(.13*s,.2*s,1*s,5)),trunkM); tr.position.y=.5*s; g.add(tr);
    for(let i=0;i<3;i++){ const c=new THREE.Mesh(facet(new THREE.ConeGeometry((1.35-i*.33)*s,1.5*s,7)),pineM[i]); c.position.y=(1.3+i*.72)*s; c.rotation.y=i*.6; c.castShadow=true; g.add(c); }
    return g; }
  function rock(parent,x,y,z,s=1,seed=0){ const m=new THREE.Mesh(dodG,lam(W4PAL.day.rock,W4PAL.night.rock)); m.position.set(x,y,z); m.scale.set(s*(1+hash(seed)*.4),s*.7,s); m.rotation.y=hash(seed+3)*6; m.castShadow=true; parent.add(m); return m; }
  /* ---- 시간대 색 ---- */
  function setTOD(k){ const t=W4PAL.mix[k]??0;
    if(groundMesh&&cols){ const a=groundMesh.geometry.attributes.color, A=a.array, d=cols.day, n=cols.night; for(let i=0;i<A.length;i++) A[i]=d[i]+(n[i]-d[i])*t; a.needsUpdate=true; }
    for(const [m,dc,nc] of tintables) m.color.copy(w4Mix(dc,nc,t)); }
  return { ground, cliffs, rockGeo, tree, pine, rock, lam, tint, facet, setTOD, assets:{} };
})();
