/* 달빛 숲속 도서관 · 1등 날개 (12-30 사용자: '로우폴리로 디자인 최적화, 날개 먼저')
   - 마을과 같은 각진 로우폴리로 9종을 다시 만듦. 소재는 그대로(한자 천사, 한국사 드래곤, 국어 한지 부채 …).
   - 한쪽 날개 = 덩어리 하나(꼭짓점 색). 날개마다 그리기 3번(왼쪽·오른쪽·반짝이)이면 끝나요.
   - 모양은 종류마다 한 번만 만들어 친구들과 함께 써요(cache). 그래서 geometry를 dispose 하지 않기.
   - 빛나는 부분은 꼭짓점 색에 2를 더해 표시(셰이더에서 되돌림) → w4-fast.js로 합쳐도 그대로 남아요.
   W4WINGS(type) → 그룹 (userData.sides[왼,오], userData.sp 반짝이) : makeWings와 같은 약속 */
(()=>{
  const C=c=>new THREE.Color(c), mix=(a,b,t)=>C(a).lerp(C(b),t);
  /* ---- 각진 조각 모으기 ---- */
  function pen(){ const P=[], K=[]; let n=0;
    const jit=()=>{ const v=Math.sin(++n*12.9898)*43758.5453; return 1+((v-Math.floor(v))-.5)*.07; };
    const tri=(a,b,c,col,glow)=>{ const j=glow?1:jit(), k=C(col).multiplyScalar(j), g=glow?2:0; P.push(...a,...b,...c); for(let i=0;i<3;i++) K.push(Math.min(1,k.r)+g,Math.min(1,k.g)+g,Math.min(1,k.b)+g); };
    /* 볼록한 덩어리: 면이 늘 바깥을 보게 */
    const solid=(F,m)=>F.forEach(([a,b,c,col,glow])=>{ const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], o=[0,1,2].reduce((q,i)=>q+N[i]*((a[i]+b[i]+c[i])/3-m[i]),0); o<0?tri(a,c,b,col,glow):tri(a,b,c,col,glow); });
    /* 깃털: 뿌리→끝, 가운데가 솟은 마름모 (8면) */
    const feather=(x,y,ang,len,wid,o={})=>{ const c=Math.cos(ang), s=Math.sin(ang), z=o.z||0, t=o.t||.035, w=o.at||.6, at=(l,q,d)=>[x+c*l-s*q,y+s*l+c*q,z+d], a=o.a||'#FFFFFF', b=o.b||a, g=o.glow;
      const R=at(0,0,0), T=at(len,(o.bend||0)*len,0), A=at(len*w,wid/2,0), B=at(len*w,-wid/2,0), F=at(len*w*.92,0,t), H=at(len*w*.92,0,-t);
      solid([[R,A,F,a,g],[R,B,F,a,g],[A,T,F,b,g],[B,T,F,b,g],[R,A,H,a,g],[R,B,H,a,g],[A,T,H,b,g],[B,T,H,b,g]],at(len*w*.9,0,0)); };
    /* 판: 둘레 점들 + 가운데가 솟음 (2n면) */
    const gem=(pts,cx,cy,t,cols,o={})=>{ const z=o.z||0, F=[], n2=pts.length; for(let i=0;i<n2;i++){ const a=[...pts[i],z], b=[...pts[(i+1)%n2],z], col=Array.isArray(cols)?cols[i%cols.length]:cols; F.push([a,b,[cx,cy,z+t],col,o.glow],[a,b,[cx,cy,z-t],col,o.glow]); } solid(F,[cx,cy,z]); };
    /* 막대: 두 점을 잇는 네모 기둥 */
    const bar=(x0,y0,x1,y1,w0,w1,col,o={})=>{ const z=o.z||0, L=Math.hypot(x1-x0,y1-y0)||1, nx=-(y1-y0)/L, ny=(x1-x0)/L, r=(x,y,w,z)=>[[x+nx*w,y+ny*w,z],[x,y,z+w],[x-nx*w,y-ny*w,z],[x,y,z-w]], a=r(x0,y0,w0,z), b=r(x1,y1,w1,o.z1===undefined?z:o.z1), F=[];
      for(let i=0;i<4;i++){ const j=(i+1)%4; F.push([a[i],a[j],b[i],col,o.glow],[a[j],b[j],b[i],col,o.glow]); } F.push([a[0],a[1],a[2],col,o.glow],[a[0],a[2],a[3],col,o.glow],[b[0],b[1],b[2],col,o.glow],[b[0],b[2],b[3],col,o.glow]); solid(F,[(x0+x1)/2,(y0+y1)/2,((o.z1===undefined?z:o.z1)+z)/2]); };
    /* 얇은 막: 앞뒤 두 면 */
    const skin=(a,b,c,col,glow)=>{ tri(a,b,c,col,glow); tri(a,c,b,col,glow); };
    const ring=(x,y,r,k,rot=0)=>Array.from({length:k},(_,i)=>[x+Math.cos(rot+i/k*6.2832)*r,y+Math.sin(rot+i/k*6.2832)*r]);
    const star=(x,y,r,col,o={})=>gem(Array.from({length:10},(_,i)=>{ const q=i%2?r*.46:r, a=i/10*6.2832+Math.PI/2+(o.rot||0); return [x+Math.cos(a)*q,y+Math.sin(a)*q]; }),x,y,r*.38,col,Object.assign({glow:true},o));
    return {feather,gem,bar,skin,ring,star,out:()=>[P,K]}; }

  /* ---- 천사 날개 (한자 하양 · 오목 금빛) ---- */
  function angel(p,c){ // 긴 깃 → 중간 깃 → 짧은 깃, 세 겹
    [.9,.93,.89,.8,.67,.52].forEach((l,i)=>p.feather(.1+i*.012,.05-i*.035,.62-i*.25,l,.2,{a:c.a,b:c.tip,at:.68,bend:.05}));
    for(const k of[1,-1]){ [.62,.62,.57,.48,.36].forEach((l,i)=>p.feather(.09,.07-i*.04,.68-i*.27,l,.18,{a:c.mid,b:c.a,z:.04*k,at:.62,bend:.05,t:.03})); // 앞뒤 모두 겹겹이
      [.4,.38,.32,.26].forEach((l,i)=>p.feather(.07,.08-i*.045,.76-i*.34,l,.16,{a:c.top,b:c.mid,z:.075*k,at:.58,t:.03}));
      if(c.gem){ p.gem(p.ring(.2,.12,.08,6),.2,.12,.05,'#2B2F3A',{z:.11*k}); p.gem(p.ring(.31,.0,.065,6),.31,.0,.045,'#FFFFFF',{z:.11*k,glow:true}); } } }
  const T={
    angel:p=>angel(p,{a:'#EEF2FA',tip:'#AFC6EA',mid:'#DCE6F6',top:'#F7F9FD'}),
    gold:p=>angel(p,{a:'#F7EACB',tip:'#E5A32F',mid:'#F3D88F',top:'#E8B443',gem:true}),
    /* ---- 무지개 (영어) ---- */
    rainbow:p=>{ const R=['#F06A6A','#F5A03C','#F2D84E','#79C98A','#64AEF0','#A98AF0'], L=[.94,.97,.92,.82,.69,.54];
      R.forEach((c,i)=>{ p.feather(.1,.07-i*.035,.63-i*.255,L[i],.24,{a:c,b:mix(c,'#FFFFFF',.38),at:.66,bend:.05,z:-i*.006}); p.feather(.1,.07-i*.035,.63-i*.255,L[i]*.5,.13,{a:'#FFFFFF',b:mix(c,'#FFFFFF',.55),at:.6,z:.036}); p.feather(.1,.07-i*.035,.63-i*.255,L[i]*.5,.13,{a:'#FFFFFF',b:mix(c,'#FFFFFF',.55),at:.6,z:-.05}); });
      p.gem(p.ring(.1,.03,.085,6),.1,.03,.07,'#FFFFFF',{z:.05,glow:true}); },
    /* ---- 드래곤 (한국사) ---- */
    dragon:p=>{ const E=[.42,.4,.05], S=[.04,.02,0], tips=[[1.0,.62,-.02],[1.12,.12,-.05],[.92,-.3,-.05],[.5,-.42,-.03]], red=['#D9382F','#C42B2B','#A92327','#8F1D24'];
      const seg=[E,...tips]; for(let i=0;i<4;i++){ const a=i?tips[i-1]:null, b=tips[i]; if(!a) continue; const mx=(a[0]+b[0])/2*.8+E[0]*.2, my=(a[1]+b[1])/2*.8+E[1]*.2, m=[mx,my,.05]; p.skin(E,a,m,red[i-1]); p.skin(E,m,b,red[i]); }
      p.skin(E,tips[3],[.22,-.2,.03],'#A92327'); p.skin(E,[.22,-.2,.03],S,'#C42B2B');
      p.bar(S[0],S[1],E[0],E[1],.06,.05,'#6E1518',{z:.02,z1:.05}); tips.forEach((t,i)=>{ p.bar(E[0],E[1],t[0],t[1],.036,.014,'#7E191C',{z:.05,z1:t[2]}); p.feather(t[0],t[1],Math.atan2(t[1]-E[1],t[0]-E[0]),.12,.06,{a:'#F2C14E',b:'#FFE08A',z:t[2],at:.3}); });
      p.feather(E[0]-.02,E[1],1.75,.24,.1,{a:'#F2C14E',b:'#FFE08A',z:.05,at:.3}); },
    /* ---- 사이보그 (AI) ---- */
    cyber:p=>{ [[.58,1.0,.2],[.2,.98,.18],[-.18,.82,.16],[-.56,.6,.14]].forEach(([a,l,w],i)=>{ const c=Math.cos(a), s=Math.sin(a), ox=.14, oy=.1-i*.07, at=(u,v)=>[ox+c*u-s*v,oy+s*u+c*v];
        p.gem([at(.05,-w*.3),at(l*.72,-w*.5),at(l,-w*.1),at(l*.86,w*.5),at(.12,w*.42)],...at(l*.55,0),.045,['#8FA0B8','#C9D4E2','#E6ECF4','#AEBCCD','#7F90A8'],{z:-i*.012});
        const q=at(.16,.005), r=at(l*.8,.005); p.bar(q[0],q[1],r[0],r[1],.02,.012,'#46E0FF',{z:.045,glow:true}); p.bar(q[0],q[1],r[0],r[1],.02,.012,'#46E0FF',{z:-.05,glow:true}); });
      p.gem(p.ring(.1,.02,.13,6),.1,.02,.08,['#56657C','#6B7B93'],{z:.02}); p.gem(p.ring(.1,.02,.065,6),.1,.02,.06,'#7BF0FF',{z:.07,glow:true}); p.gem(p.ring(.1,.02,.065,6),.1,.02,.06,'#7BF0FF',{z:-.04,glow:true}); },
    /* ---- 나비 (과학) ---- */
    butterfly:p=>{ const wing=(O,cx,cy,k,rim,cols,t)=>{ p.gem(O,cx,cy,.02,rim); p.gem(O.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k]),cx,cy,t,cols); };
      wing([[.05,.02],[.3,.42],[.62,.66],[.92,.68],[1.04,.46],[.94,.18],[.62,.02],[.3,-.04]],.56,.3,.84,'#5B3A2E',['#F7B24A','#F29A3C','#F6A945','#EE8B33','#F29A3C','#F7B24A','#FBC463','#FFD27F'],.055);
      wing([[.05,-.02],[.34,-.06],[.66,-.06],[.78,-.26],[.66,-.5],[.46,-.6],[.26,-.4]],.46,-.27,.82,'#3E2C5E',['#A884E0','#9470D2','#8560C4','#7A55BA','#8560C4','#9470D2','#B697EA'],.05);
      [[.84,.5,.065],[.86,.3,.045],[.6,.5,.045],[.58,-.36,.055],[.62,-.2,.035]].forEach(([x,y,r])=>{ for(const z of[.045,-.045]) p.gem(p.ring(x,y,r,6),x,y,.02,'#FFF3CF',{z,glow:true}); }); },
    /* ---- 한지 부채 (국어, 12-14 사용자 선택) : 접힌 부챗살 + 먹 번짐 + 붉은 낙관 ---- */
    brush:p=>{ const N=8, a0=-.55, a1=.84, R=.93, band=[[.13,.5,'#FFF7E2'],[.5,.7,'#F3E4C0'],[.7,.82,'#A9AEC6'],[.82,.93,'#5B6288'],[.93,1,'#2E3352']], at=(i,r)=>{ const a=a0+(a1-a0)*i/(N*2); return [.04+Math.cos(a)*r*R,.02+Math.sin(a)*r*R,(i%2?.05:0)*r]; };
      for(let i=0;i<N*2;i++) for(const [r0,r1,c] of band){ const k=i%2?mix(c,'#8A7A66',.16):C(c), a=at(i,r0), b=at(i+1,r0), d=at(i,r1), e=at(i+1,r1); p.skin(a,d,e,k); p.skin(a,e,b,k); }
      for(let i=0;i<=N;i++){ const e=at(i*2,i%N?.9:1.02), end=i%N===0; p.bar(.04,.02,e[0],e[1],end?.024:.014,end?.02:.009,end?'#6B4128':'#9A6A44',{z:-.004}); }
      p.gem(p.ring(.04,.02,.07,6),.04,.02,.06,'#6B4128'); p.gem(p.ring(.04,.02,.035,6),.04,.02,.05,'#F2C14E',{z:.035});
      for(const z of[.052,-.012]) p.gem(p.ring(.54,.24,.062,4,.35),.54,.24,.014,'#D9473F',{z}); },
    /* ---- 별자리 (수학) : 밤하늘 조각 위에 별과 별을 잇는 선 ---- */
    star:p=>{ const V=[[.06,.02],[.34,.42],[.72,.62],[1.05,.47],[.92,.12],[.74,-.18],[.42,-.4]], c=[.52,.14], sky=['#3B3F86','#4A4FA0','#5C62B8','#4A4FA0','#3B3F86','#34377A','#2E3170'];
      p.gem(V,c[0],c[1],.04,sky); const ln=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]]; for(const [a,b] of ln) p.bar(...V[a],...V[b],.013,.013,'#CFE3FF',{glow:true}); for(const i of[1,4,6]) for(const z of[.03,-.03]) p.bar(...V[i],...c,.008,.008,'#8FB8F0',{z:0,z1:z*1.6,glow:true});
      [[1,.09],[2,.13],[3,.1],[4,.085],[5,.075],[6,.09]].forEach(([i,r],k)=>p.star(...V[i],r,k%2?'#FFF6D8':'#FFD766',{rot:k*.3})); for(const z of[.05,-.05]) p.star(c[0],c[1],.12,'#FFE79A',{z}); },
    /* ---- 눈꽃 (눈싸움) : 육각 결정 3개 ---- */
    snow:p=>{ const flake=(x,y,r,rot,big)=>{ p.gem(p.ring(x,y,r*.5,6,rot),x,y,.03,['#A9DAF7','#C4E7FB']); for(let k=0;k<6;k++){ const a=rot+k*Math.PI/3, c=Math.cos(a), s=Math.sin(a); p.feather(x,y,a,r*1.08,r*.17,{a:'#F4FBFF',b:'#FFFFFF',at:.82,t:.032,glow:true});
          for(const [t,l] of big?[[.42,.36],[.7,.24]]:[[.55,.32]]) for(const g of[-1,1]) p.feather(x+c*r*t,y+s*r*t,a+g*1.05,r*l,r*.12,{a:'#DDF2FF',b:'#FFFFFF',at:.6,t:.022}); }
        p.gem(p.ring(x,y,r*.17,6,rot),x,y,.05,'#FFFFFF',{glow:true}); };
      flake(.54,.2,.46,.26,true); flake(1.0,-.16,.22,.6); flake(.4,-.4,.2,0); }
  };
  /* ---- 재질: 하나를 모두 함께 써요 ---- */
  let mat=null, spark=null; const cache={};
  function material(){ if(mat) return mat; mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#FFFFFF'});
    mat.onBeforeCompile=s=>{ s.vertexShader='varying float vGl;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vGl=step(1.5,color.r); vColor.xyz=color.xyz-2.*vGl;');
      s.fragmentShader='varying float vGl;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor*mix(.26,.75,vGl);'); };
    return mat; }
  function sparkTex(){ if(spark) return spark; const n=32, d=new Uint8Array(n*n*4); for(let i=0;i<n*n;i++){ const x=Math.abs(i%n-15.5)/15.5, y=Math.abs((i/n|0)-15.5)/15.5; d[i*4]=d[i*4+1]=d[i*4+2]=255; d[i*4+3]=Math.sqrt(x)+Math.sqrt(y)<1?255:0; } spark=new THREE.DataTexture(d,n,n,THREE.RGBAFormat); spark.magFilter=spark.minFilter=THREE.LinearFilter; spark.needsUpdate=true; return spark; }
  /* 올려 주신 날개(w4-wings-b.js)가 있으면 그 모양을 써요. 주소에 ?wing=a 면 코드로 그린 시안 */
  const useB=t=>window.W4WINGB&&W4WINGB[t]&&!/[?&]wing=a/.test(location.search);
  const TONE=.84; /* 도서관 조명에서 하얗게 날아가지 않게 */
  function unpack(t){ const U=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)), [a,b]=W4WINGB[t], V=new Int16Array(U(a).buffer), F=U(b), K=[]; for(let i=0;i<F.length;i+=3) for(let j=0;j<3;j++) K.push(F[i]/255*TONE,F[i+1]/255*TONE,F[i+2]/255*TONE); return [Array.from(V,v=>v/20000),K]; }
  function build(type){ if(cache[type]) return cache[type]; const p=pen(); if(!useB(type)) T[type](p); const [P,K]=useB(type)?unpack(type):p.out(), side=s=>{ const Q=P.slice(), g=new THREE.BufferGeometry(); if(s<0) for(let i=0;i<Q.length;i+=9){ for(let j=0;j<9;j+=3) Q[i+j]=-Q[i+j]; for(let j=0;j<3;j++){ const t=Q[i+3+j]; Q[i+3+j]=Q[i+6+j]; Q[i+6+j]=t; } }
      const k=K.slice(); if(s<0) for(let i=0;i<k.length;i+=9) for(let j=0;j<3;j++){ const t=k[i+3+j]; k[i+3+j]=k[i+6+j]; k[i+6+j]=t; }
      g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(k,3)); g.computeVertexNormals(); return g; };
    const pts=[]; for(let i=0;i<16;i++) pts.push((Math.random()-.5)*2.3,(Math.random()-.4)*1.2,(Math.random()-.5)*.35); const sp=new THREE.BufferGeometry(); sp.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    return cache[type]={l:side(-1),r:side(1),sp}; }
  const SPC={angel:'#FFFFFF',gold:'#FFE08A',rainbow:'#FFFFFF',dragon:'#FFB199',cyber:'#7FEFFF',butterfly:'#FFE6A8',brush:'#FFE6A8',star:'#FFF2A8',snow:'#FFFFFF'};
  window.W4WINGS=type=>{ if(!T[type]) return null; const G=build(type), g=new THREE.Group(); g.userData.sides=[];
    for(const s of[-1,1]){ const w=new THREE.Group(); w.position.x=s*.16; const m=new THREE.Mesh(s<0?G.l:G.r,material()); m.castShadow=true; w.add(m); g.add(w); g.userData.sides.push(w); }
    const sp=new THREE.Points(G.sp,new THREE.PointsMaterial({color:SPC[type],size:.15,map:sparkTex(),transparent:true,depthWrite:false})); g.add(sp); g.userData.sp=sp; g.position.set(0,.62,useB(type)?-.43:-.36); return g; }; /* 올려 주신 날개는 뿌리가 넓어 몸에 덜 묻히게 조금 뒤로 */
})();
