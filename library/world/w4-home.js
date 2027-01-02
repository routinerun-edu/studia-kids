/* 🏡 나의 집 · 새 가구 24종 + 눕기·앉기 (2027-01-02 사용자: '개인방 침대랑 상호작용, 누우면 누울 수도 있게, 가구도 다양하게')
   가구 하나 = NEW 한 줄(꽃집 이름·값) + SHAPE 한 줄(모양, 앞쪽 = +z) + 쉴 수 있으면 USE 한 줄.
   값은 서버 Code.gs LIB.item·LIB.home과 같아야 해요. 로그인 학생에게는 서버의 libLoad rule.hv가 넷째 값(없으면 2) 이상일 때만 꽃집에 보여요 (k47=2, k48=3).
   새 24종과 처음 10종 모두 사용자가 지피티로 만든 모양(w4-home-data.js).
   USE: m 'lie' 눕기 | 'sit' 앉기 · y 몸 높이 · z 앞뒤 자리 · r 앉는 방향 · q 이불 색 · mv 'rock' 흔들의자 | 'swing' 그네 */
(()=>{
const PI=Math.PI;
window.W4HOMEITEMS={canopy:['home','✨ 별빛 캐노피 침대',12],hammock:['home','🏝️ 해먹',9],bean:['home','🫐 빈백',5],tent:['home','⛺ 놀이 텐트',9],fire:['home','🔥 벽난로',10],teddy:['home','🧸 큰 곰인형',6],tea:['home','🫖 다과 테이블',5],cush:['home','🟡 방석 모둠',2],bench:['home','🪵 숲속 벤치',5],globe:['home','🌏 지구본',7],flowers:['home','🌷 꽃 화단',4],snowman:['home','⛄ 눈사람',6],lamppost:['home','🏮 달빛 가로등',6],robot:['home','🤖 안내로봇',12],
  bunkbed:['home','🪜 2층 침대',14,3],moonbed:['home','🌙 초승달 침대',13,3],rocking:['home','🪑 흔들의자',6,3],swing:['home','🎠 실내 그네',9,3],vanity:['home','🪞 거울 화장대',7,3],kitchen:['home','🍳 꼬마 주방',10,3],cattower:['home','🐈 캣타워',7,3],aquarium:['home','🐠 큰 수족관',11,3],train:['home','🚂 장난감 기차',8,3],wardrobe:['home','🚪 별 옷장',7,3]};
const USE={
  bed:{m:'lie',y:.83,z:-.12,q:'#B5A5D9',t:'🛏️ 침대에 눕기'}, canopy:{m:'lie',y:.83,z:-.12,q:'#E8889A',t:'✨ 캐노피 침대에 눕기'}, hammock:{m:'lie',y:.88,z:-.05,q:'#7FB8F0',t:'🏝️ 해먹에 눕기',sway:1},
  sofa:{m:'sit',y:.5,z:.12,t:'🛋️ 소파에 앉기'}, bean:{m:'sit',y:.43,z:.14,t:'🫐 빈백에 푹 앉기'}, tent:{m:'sit',y:.14,z:.1,t:'⛺ 텐트에 들어가기'}, bench:{m:'sit',y:.48,z:.05,t:'🪵 벤치에 앉기'}, cush:{m:'sit',y:.17,z:.15,t:'🟡 방석에 앉기'}, desk:{m:'sit',y:.46,z:.95,r:PI,t:'✏️ 책상에 앉기'},
  bunkbed:{m:'lie',y:2.02,z:-.12,t:'🪜 2층에 올라가 눕기'}, moonbed:{m:'lie',y:.86,z:-.1,t:'🌙 초승달 침대에 눕기'}, rocking:{m:'sit',y:.55,z:.06,mv:'rock',t:'🪑 흔들의자에 앉기'}, swing:{m:'sit',y:.6,z:.04,mv:'swing',t:'🎠 그네 타기'}};
const SAY={lie:['포근해요… 잠깐 쉬어 가요 💤','오늘도 수고했어요. 푹 쉬어요 🌙','눈을 감고 별을 세어 봐요 ⭐'],sit:['편하게 앉았어요','여기 참 아늑해요','잠깐 쉬어요 ☕']};

window.W4HOME=({M,B,add,woodM,home,me,st,tag,wing,walkTo,offFurn,pop,flash,SFX,marker,slotG,DK})=>{
  const prop=window.W4PROP, one=(k,g,s=1,x=0,z=0,r=0)=>{ if(prop&&window.W4RD.P[k]!=null) return prop(k,g,x,0,z,r,s); else add(B(.8,.8,.8),woodM,g,x,.4,z); };
  const glow=(g,c,i,d,x,y,z)=>{ const l=new THREE.PointLight(c,i,d); l.position.set(x,y,z); g.add(l); };
  const SHAPE={
    lamp(g){ one('h_lamp',g); glow(g,'#FFD28A',.7,6,0,1.75,.25); },
    fire(g){ one('h_fire',g); glow(g,'#FF9A4A',.75,5.5,0,.8,.8); }, lamppost(g){ one('h_lamppost',g); glow(g,'#FFD28A',.6,6,.25,1.6,.4); },
    swing(g){ one('h_swing',g); const p=new THREE.Group(); p.position.y=2.18; g.add(p); const s=one('h_swingseat',p); if(s) s.position.y=-2.18; g.userData.mv=p; },
    rocking(g){ const p=new THREE.Group(); g.add(p); one('h_rocking',p); g.userData.mv=p; }};
  for(const k of ['bed','shelf','plant','rug','sofa','desk','scope','bowl','piano','canopy','hammock','bean','tent','teddy','tea','cush','bench','globe','flowers','snowman','robot','bunkbed','moonbed','vanity','kitchen','cattower','aquarium','train','wardrobe']) SHAPE[k]=g=>{ one('h_'+k,g); };
  /* 책상에는 앉을 의자를 함께 놓아요 */
  const extra=(k,g)=>{ if(k==='desk'&&prop) prop('h_desk_chair',g,0,0,1,0,1); };

  /* ---------- 눕기·앉기 ---------- */
  let yaw=0, cam=0, dark=0, lights=null, zt=0, sy=0; const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const quilt=new THREE.Group(); { const q=new THREE.Mesh(new THREE.SphereGeometry(.53,20,10,0,PI*2,PI*.66,PI*.34),M('#8E7CC9',{side:THREE.DoubleSide})); q.position.y=.45; const e=new THREE.Mesh(new THREE.TorusGeometry(.47,.05,6,24),M('#FFF6E0')); e.rotation.x=PI/2; e.position.y=.2; quilt.add(q,e); }
  const eyes=new THREE.Group(); for(const x of[-.15,.15]){ const a=new THREE.Mesh(new THREE.TorusGeometry(.06,.017,6,14,PI),DK); a.position.set(x,.57,.42); a.rotation.z=PI; eyes.add(a); } { const a=new THREE.Mesh(new THREE.TorusGeometry(.035,.014,6,12),DK); a.position.set(0,.45,.45); eyes.add(a); }
  function rest(i,k){ const U=USE[k], G=slotG[i]; if(!U||st.place!=='home') return; const r=G.rotation.y, at=(x,z)=>G.localToWorld(V(x,0,z)); home.updateMatrixWorld(true);
    const f=at(0,k==='desk'?1.9:1.7), go=offFurn(Math.max(-5.2,Math.min(5.2,f.x)),Math.max(-3.4,Math.min(7.6,f.z)));
    if(st.seat2) leave(); walkTo([go],()=>{ if(st.place!=='home'||st.seat2) return; const p=at(0,U.z), lie=U.m==='lie'; st.path=[]; marker.visible=false;
      st.seat2={pl:'home',i,k,lie,go,leave,mv:U.mv&&G.children[0]&&G.children[0].userData.mv}; SFX.sit(); yaw=Math.atan2(Math.sin(r),Math.cos(r))*.72;
      if(lie){ const A=U.sway?.55:.72, up0=V(0,1,0), hd=V(-Math.sin(r),0,-Math.cos(r)), head=hd.clone().multiplyScalar(Math.cos(A)).addScaledVector(up0,Math.sin(A)), up=up0.clone().multiplyScalar(Math.cos(A)).addScaledVector(hd,-Math.sin(A)); /* 베개에 기대 얼굴이 보이게 조금 세워서 누워요 */ me.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(head.clone().cross(up),head,up)); me.position.copy(p).setY(U.y).addScaledVector(head,-.45); me.userData.face.visible=false; me.add(eyes,quilt); quilt.children[0].material=M(U.q||'#8E7CC9',{side:THREE.DoubleSide}); const t=tag(); if(t) t.position.set(0,1.45,.7); zt=.6;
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
