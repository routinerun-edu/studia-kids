/* 🏡 나의 집 · 새 가구 24종 + 눕기·앉기 (2027-01-02 사용자: '개인방 침대랑 상호작용, 누우면 누울 수도 있게, 가구도 다양하게')
   가구 하나 = NEW 한 줄(꽃집 이름·값) + SHAPE 한 줄(모양, 앞쪽 = +z) + 쉴 수 있으면 USE 한 줄.
   값은 서버 Code.gs LIB.item·LIB.home과 같아야 해요. 로그인 학생에게는 서버의 libLoad rule.hv가 넷째 값(없으면 2) 이상일 때만 꽃집에 보여요 (k47=2, k48=3).
   뒤쪽 10종은 사용자가 지피티로 만든 모양(w4-home-data.js).
   USE: m 'lie' 눕기 | 'sit' 앉기 · y 몸 높이 · z 앞뒤 자리 · r 앉는 방향 · mv 'rock' 흔들의자 | 'swing' 그네 */
(()=>{
const PI=Math.PI;
window.W4HOMEITEMS={canopy:['home','✨ 별빛 캐노피 침대',12],hammock:['home','🏝️ 해먹',9],bean:['home','🫐 빈백',5],tent:['home','⛺ 놀이 텐트',9],fire:['home','🔥 벽난로',10],teddy:['home','🧸 큰 곰인형',6],tea:['home','🫖 다과 테이블',5],cush:['home','🟡 방석 모둠',2],bench:['home','🪵 숲속 벤치',5],globe:['home','🌏 지구본',7],flowers:['home','🌷 꽃 화단',4],snowman:['home','⛄ 눈사람',6],lamppost:['home','🏮 달빛 가로등',6],robot:['home','🤖 안내로봇',12],
  bunkbed:['home','🪜 2층 침대',14,3],moonbed:['home','🌙 초승달 침대',13,3],rocking:['home','🪑 흔들의자',6,3],swing:['home','🎠 실내 그네',9,3],vanity:['home','🪞 거울 화장대',7,3],kitchen:['home','🍳 꼬마 주방',10,3],cattower:['home','🐈 캣타워',7,3],aquarium:['home','🐠 큰 수족관',11,3],train:['home','🚂 장난감 기차',8,3],wardrobe:['home','🚪 별 옷장',7,3]};
const USE={
  bed:{m:'lie',y:.88,z:-.12,t:'🛏️ 침대에 눕기'}, canopy:{m:'lie',y:.88,z:-.12,t:'✨ 캐노피 침대에 눕기'}, hammock:{m:'lie',y:.86,z:-.05,t:'🏝️ 해먹에 눕기',sway:1},
  sofa:{m:'sit',y:.5,z:.12,t:'🛋️ 소파에 앉기'}, bean:{m:'sit',y:.48,z:.1,t:'🫐 빈백에 푹 앉기'}, tent:{m:'sit',y:.14,z:.1,t:'⛺ 텐트에 들어가기'}, bench:{m:'sit',y:.56,z:.05,t:'🪵 벤치에 앉기'}, cush:{m:'sit',y:.12,z:.15,t:'🟡 방석에 앉기'}, desk:{m:'sit',y:.46,z:.95,r:PI,t:'✏️ 책상에 앉기'},
  bunkbed:{m:'lie',y:2.02,z:-.12,t:'🪜 2층에 올라가 눕기'}, moonbed:{m:'lie',y:.86,z:-.1,t:'🌙 초승달 침대에 눕기'}, rocking:{m:'sit',y:.55,z:.06,mv:'rock',t:'🪑 흔들의자에 앉기'}, swing:{m:'sit',y:.6,z:.04,mv:'swing',t:'🎠 그네 타기'}};
const SAY={lie:['포근해요… 잠깐 쉬어 가요 💤','오늘도 수고했어요. 푹 쉬어요 🌙','눈을 감고 별을 세어 봐요 ⭐'],sit:['편하게 앉았어요','여기 참 아늑해요','잠깐 쉬어요 ☕']};

window.W4HOME=({M,B,add,woodM,home,me,st,tag,wing,walkTo,offFurn,pop,flash,SFX,marker,slotG,DK})=>{
  const prop=window.W4PROP, one=(k,g,s=1,x=0,z=0,r=0)=>{ if(prop&&window.W4RD.P[k]!=null) return prop(k,g,x,0,z,r,s); else add(B(.8,.8,.8),woodM,g,x,.4,z); };
  const flat=(pts,c,o)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts.flat()),3)); g.computeVertexNormals(); return new THREE.Mesh(g,M(c,Object.assign({side:THREE.DoubleSide},o))); };
  const ball=(r,c,g,x,y,z,o)=>add(new THREE.IcosahedronGeometry(r,1),M(c,o),g,x,y,z);
  const SHAPE={
    canopy(g){ one('bed',g); const gold=M('#F2C14E',{emissive:'#a8760f',emissiveIntensity:.3}), cl=M('#C9BCEB',{transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});
      for(const x of[-.86,.86]) for(const z of[-1.1,1.12]){ add(new THREE.CylinderGeometry(.045,.06,2.5,6),woodM,g,x,1.25,z); ball(.08,'#F2C14E',g,x,2.56,z,{emissive:'#a8760f',emissiveIntensity:.3}); }
      for(const x of[-.86,.86]) add(B(.07,.07,2.25),woodM,g,x,2.42,.01); for(const z of[-1.1,1.12]) add(B(1.75,.07,.07),woodM,g,0,2.42,z);
      const top=add(B(1.7,.03,2.2),cl,g,0,2.44,.01); top.castShadow=false;
      for(const x of[-.87,.87]){ const a=add(B(.03,1.75,.5),cl,g,x,1.55,-.84), b=add(B(.03,1.75,.24),cl,g,x,1.55,.98); a.castShadow=b.castShadow=false; }
      { const a=add(B(1.7,1.6,.03),cl,g,0,1.62,-1.1); a.castShadow=false; }
      for(let i=0;i<5;i++){ const s=add(new THREE.OctahedronGeometry(.075,0),gold,g,-.64+i*.32,2.26-(i%2)*.1,1.12); s.scale.z=.5; } },
    hammock(g){ const post=M('#8A5A38'); add(B(.14,.1,3),post,g,0,.06,0); for(const s of[-1,1]){ add(B(1.1,.1,.14),post,g,0,.06,s*1.35); const p=add(B(.13,1.5,.13),post,g,0,.75,s*1.5); p.rotation.x=s*.16; }
      const n=10, C=['#7FB8F0','#FFF4E6','#E8889A','#FFF4E6','#F2C14E']; for(let i=0;i<n;i++){ const f=t=>[(t-.5)*2.5,.56+Math.pow((t-.5)*2,2)*.5], [z0,y0]=f(i/n), [z1,y1]=f((i+1)/n), w=t=>.62-.3*Math.pow(Math.abs(t-.5)*2,3), a=w(i/n), b=w((i+1)/n);
        const q=[]; for(const [u,v,e] of[[-1,-.5,.16],[-.5,.5,0],[.5,1,.16]]){ const l=u===-1?[.16,0]:u===-.5?[0,0]:[0,.16]; q.push([u*a,y0+l[0],z0],[u*b,y1+l[0],z1],[v*b,y1+l[1],z1],[u*a,y0+l[0],z0],[v*b,y1+l[1],z1],[v*a,y0+l[1],z0]); } g.add(flat(q,C[i%5])); }
      for(const s of[-1,1]) for(const x of[-.3,0,.3]){ const r=add(new THREE.CylinderGeometry(.014,.014,.5,4),M('#F3E6C8'),g,x*.5,1.22,s*1.4); r.rotation.set(s*.75,0,-x*s*1.1*s); } },
    bean(g){ const b=ball(.78,'#8E7CC9',g,0,.36,-.05); b.scale.set(1,.52,.95); const k=ball(.56,'#A493DC',g,0,.62,-.42); k.scale.set(1.15,.75,.6); ball(.07,'#F2C14E',g,0,1.02,-.5); },
    tent(g){ const H=2.1, w=1.15, d=1.05, A=[0,H,0], L=[-w,0,d], R=[w,0,d], l=[-w,0,-d], r=[w,0,-d], m='#F3E6C8', n='#E8A070', mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
      g.add(flat([A,l,L, A,R,r],n)); g.add(flat([A,r,l],m)); const f1=mid(L,R,.24), f2=mid(R,L,.24); g.add(flat([A,L,f1, A,f2,R],m));
      for(const p of[L,R,l,r]){ const c=add(new THREE.CylinderGeometry(.035,.035,2.75,5),woodM,g,p[0]*.43,1.2,p[2]*.43); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-p[0],H,-p[2]).normalize()); }
      add(new THREE.CylinderGeometry(.85,.85,.1,8),M('#8FCB9B'),g,0,.05,0); const s=add(new THREE.OctahedronGeometry(.13,0),M('#F2C14E',{emissive:'#F2C14E',emissiveIntensity:.5}),g,0,2.62,0); s.scale.z=.5;
      for(let i=0;i<5;i++) ball(.05,'#FFE7A8',g,-.5+i*.25,.95+Math.abs(i-2)*-.24+.35,.5+Math.abs(i-2)*.11,{emissive:'#FFD28A',emissiveIntensity:1}); },
    fire(g){ const br=M('#B5705A'), dk=M('#8E5444'), ins=M('#2B2024'); add(B(2,.14,1),M('#8A7E78'),g,0,.07,.1); for(const x of[-.72,.72]) add(B(.46,1.2,.7),br,g,x,.74,0); add(B(1.9,.34,.7),br,g,0,1.42,0); add(B(1,1.15,.1),ins,g,0,.7,-.3); add(B(2.15,.13,.86),woodM,g,0,1.66,.03); add(B(1.2,1.1,.5),br,g,0,2.25,-.06); add(B(1.34,.12,.62),dk,g,0,2.84,-.06);
      for(const [x,y] of[[-.72,.5],[.72,.9],[-.62,1.1],[.8,.4],[-.3,1.46],[.45,1.4],[.2,2.1],[-.3,2.45]]) add(B(.24,.12,.04),dk,g,x,y,y>1.7?.2:.355);
      for(const r of[-.35,.35]){ const c=add(new THREE.CylinderGeometry(.07,.08,.75,7),M('#6B4128'),g,0,.24,.05); c.rotation.set(0,r,PI/2); }
      for(const [x,h,c] of[[-.18,.5,'#F2803A'],[.17,.42,'#F2803A'],[0,.66,'#F29A3A'],[0,.38,'#FFE08A']]){ const f=add(new THREE.ConeGeometry(h*.3,h,5),M(c,{emissive:c,emissiveIntensity:.95}),g,x,.3+h/2,c==='#FFE08A'?.16:.05); f.castShadow=false; }
      add(new THREE.CylinderGeometry(.09,.12,.26,8),M('#7FB8F0'),g,-.75,1.86,.05); ball(.16,'#E8889A',g,-.75,2.08,.05); ball(.1,'#F2C14E',g,.78,1.83,.1); const l=new THREE.PointLight('#FF9A4A',.75,5.5); l.position.set(0,.8,.8); g.add(l); },
    teddy(g){ const c='#C48A5A', e='#F2D9B8'; const b=ball(.55,c,g,0,.55,0); b.scale.set(1,1.02,.88); const t=ball(.38,e,g,0,.55,.24); t.scale.z=.7; ball(.46,c,g,0,1.34,.02); for(const s of[-1,1]){ ball(.16,c,g,s*.34,1.7,0); ball(.09,e,g,s*.34,1.7,.1); const a=ball(.2,c,g,s*.55,.8,.16); a.scale.set(.8,1.4,.8); a.rotation.z=s*.6; const f=ball(.23,c,g,s*.36,.2,.5); f.scale.z=1.2; ball(.12,e,g,s*.36,.22,.72).scale.z=.5; ball(.05,'#2B2A33',g,s*.17,1.42,.44); }
      ball(.17,e,g,0,1.24,.4).scale.z=.7; ball(.06,'#2B2A33',g,0,1.3,.52); for(const s of[-1,1]){ const k=add(new THREE.ConeGeometry(.13,.24,4),M('#E8445A'),g,s*.13,.96,.42); k.rotation.z=s*PI/2; } ball(.07,'#E8445A',g,0,.96,.45); },
    tea(g){ one('tea',g,1.05); }, bench(g){ one('bench',g,.9); }, globe(g){ one('globe',g,.85); }, flowers(g){ one('flowers',g,1.05); }, snowman(g){ one('snowman',g,.95); }, robot(g){ one('robot',g,.85); },
    lamppost(g){ one('lamppost',g,1); const l=new THREE.PointLight('#FFD28A',.6,6); l.position.set(.6,1.7,.2); g.add(l); },
    cush(g){ for(const [k,x,z] of[['cushY',0,.15],['cushB',-.75,-.55],['cushR',.75,-.55]]) one(k,g,1,x,z); },
    swing(g){ one('h_swing',g); const p=new THREE.Group(); p.position.y=2.18; g.add(p); const s=one('h_swingseat',p); if(s) s.position.y=-2.18; g.userData.mv=p; },
    rocking(g){ const p=new THREE.Group(); g.add(p); one('h_rocking',p); g.userData.mv=p; }};
  for(const k of ['bunkbed','moonbed','vanity','kitchen','cattower','aquarium','train','wardrobe']) SHAPE[k]=g=>{ one('h_'+k,g); };
  /* 책상에는 앉을 의자를 함께 놓아요 */
  const extra=(k,g)=>{ if(k==='desk'&&prop) prop('chair',g,0,0,1,0,[1,.82,1]); };

  /* ---------- 눕기·앉기 ---------- */
  let yaw=0, cam=0, dark=0, lights=null, zt=0, sy=0; const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const quilt=new THREE.Group(); { const q=new THREE.Mesh(new THREE.SphereGeometry(.53,20,10,0,PI*2,PI*.66,PI*.34),M('#8E7CC9',{side:THREE.DoubleSide})); q.position.y=.45; const e=new THREE.Mesh(new THREE.TorusGeometry(.47,.05,6,24),M('#FFF6E0')); e.rotation.x=PI/2; e.position.y=.2; quilt.add(q,e); }
  const eyes=new THREE.Group(); for(const x of[-.15,.15]){ const a=new THREE.Mesh(new THREE.TorusGeometry(.06,.017,6,14,PI),DK); a.position.set(x,.57,.42); a.rotation.z=PI; eyes.add(a); } { const a=new THREE.Mesh(new THREE.TorusGeometry(.035,.014,6,12),DK); a.position.set(0,.45,.45); eyes.add(a); }
  function rest(i,k){ const U=USE[k], G=slotG[i]; if(!U||st.place!=='home') return; const r=G.rotation.y, at=(x,z)=>G.localToWorld(V(x,0,z)); home.updateMatrixWorld(true);
    const f=at(0,k==='desk'?1.9:1.7), go=offFurn(Math.max(-5.2,Math.min(5.2,f.x)),Math.max(-3.4,Math.min(7.6,f.z)));
    if(st.seat2) leave(); walkTo([go],()=>{ if(st.place!=='home'||st.seat2) return; const p=at(0,U.z), lie=U.m==='lie'; st.path=[]; marker.visible=false;
      st.seat2={pl:'home',i,k,lie,go,leave,mv:U.mv&&G.children[0]&&G.children[0].userData.mv}; SFX.sit(); yaw=Math.atan2(Math.sin(r),Math.cos(r))*.72;
      if(lie){ const A=U.sway?.55:.72, up0=V(0,1,0), hd=V(-Math.sin(r),0,-Math.cos(r)), head=hd.clone().multiplyScalar(Math.cos(A)).addScaledVector(up0,Math.sin(A)), up=up0.clone().multiplyScalar(Math.cos(A)).addScaledVector(hd,-Math.sin(A)); /* 베개에 기대 얼굴이 보이게 조금 세워서 누워요 */ me.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(head.clone().cross(up),head,up)); me.position.copy(p).setY(U.y).addScaledVector(head,-.45); me.userData.face.visible=false; me.add(eyes,quilt); const t=tag(); if(t) t.position.set(0,1.45,.7); zt=.6;
        if(!lights){ lights=[]; home.traverse(o=>{ if(o.isLight) lights.push([o,o.intensity]); }); } }
      else { me.position.set(p.x,U.y,p.z); me.rotation.set(0,r+(U.r||0),0); }
      const w=wing(); if(w&&lie) w.visible=false; sy=me.position.y;
      const L=SAY[U.m]; flash(`${L[Math.floor(Math.random()*L.length)]} · 움직이면 일어나요`); }); }
  function leave(){ const q=st.seat2; if(!q||q.pl!=='home') return; st.seat2=null;
    if(q.lie){ me.remove(eyes,quilt); me.userData.face.visible=true; const t=tag(); if(t) t.position.set(0,1.6,0); const w=wing(); if(w) w.visible=true; }
    if(q.mv) q.mv.rotation.x=0;
    me.position.set(q.go[0],0,q.go[1]); me.rotation.set(0,slotG[q.i].rotation.y,0); }
  /* 쉬는 동안 카메라가 가까이 가고, 누우면 방 불이 어두워져요 */
  function frame(dt,T){ const q=st.seat2&&st.seat2.pl==='home'?st.seat2:null; cam+=((q?1:0)-cam)*Math.min(1,dt*3); if(!q&&cam<.003) cam=0;
    if(lights){ dark+=((q&&q.lie?1:0)-dark)*Math.min(1,dt*2.2); if(!(q&&q.lie)&&dark<.01) dark=0; for(const [l,b] of lights) l.intensity=b*(1-.5*dark); if(!dark&&!(q&&q.lie)) lights=null; }
    /* 흔들의자·그네: 가구와 몸이 같은 축으로 함께 흔들려요 */
    if(q&&q.mv){ const U=USE[q.k], a=Math.sin(T*(U.mv==='swing'?1.7:1.9))*(U.mv==='swing'?.2:.09), h=q.mv.position.y; q.mv.rotation.x=a; const c=Math.cos(a), s=Math.sin(a), y=U.y-h; me.position.copy(slotG[q.i].localToWorld(V(0,h+y*c-U.z*s,y*s+U.z*c))); me.quaternion.setFromEuler(new THREE.Euler(a,slotG[q.i].rotation.y,0,'YXZ')); }
    if(q&&q.lie){ me.position.y=sy+Math.sin(T*1.7)*.018; zt-=dt; if(zt<0){ zt=2.4; const h=slotG[q.i].rotation.y; pop(V(me.position.x-Math.sin(h)*.7,sy+.75,me.position.z-Math.cos(h)*.7),'💤',home,true); } } }
  return {USE,rest,leave,frame,cam:()=>cam, yaw:()=>yaw*cam,shape:(k,g)=>{ if(!SHAPE[k]) return false; SHAPE[k](g); return true; },extra};
};
})();
