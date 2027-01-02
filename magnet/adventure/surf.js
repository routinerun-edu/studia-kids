// 자기장 서핑: 갈림길마다 나침반의 빨간 끝이 가리키는 길을 골라 N극에서 S극까지
import * as T from 'three';
import{PI,TAU,wrap,clamp,lerp,rnd,pick,load,save,sound,Shell,loop,el,post}from'./core.js';
import{view,merge,lam,glowTex,textures,PaintSky,Sprites,Sparks}from'./world.js';
import{A as AT}from'./atlas.js';
const HL=80,PX=HL*.92,VIEW=100;
// a: 선이 N극에서 떠나는 각도(클수록 큰 길), st: 멈춤터 자리(길 전체를 1로), n: 갈림길 수
const LV=[{a:76,st:[0,.5],n:2,t:'첫 번째 길',d:['루미가 빛나는 <b>자기장 선</b>을 타고 자석의 <b>N극에서 S극까지</b> 날아가요.','멈춤터마다 길이 갈라져요. 왼쪽, 오른쪽으로 돌아서 나침반의 <b>빨간 끝이 맨 위</b>를 보게 하고 <b>손을 떼면</b> 출발해요!'],b:'보드 타기'},
{a:88,st:[0,.3,.66],n:3,t:'더 큰 길',d:['자석에서 멀리 도는 큰 길이에요. 자석에서 멀어지면 자기력이 약해져서 <b>느려지고</b>, 가까워지면 <b>빨라져요</b>.'],b:'출발!'},
{a:82,st:[0,.45,.86],n:3,t:'S극으로 쏙!',d:['N극 옆에서는 빨간 끝이 자석 <b>바깥쪽</b>을 봤지요? S극 옆에서는 어느 쪽을 볼까요? 마지막 멈춤터에서 잘 살펴봐요.'],b:'알아보러 가기'},
{a:88,st:[0,.4,.8],n:4,flip:1,t:'자석이 뒤집혔다!',d:['이번에는 <b>N극과 S극의 자리가 바뀌었어요</b>. 나침반이 가리키는 쪽도 바뀔까요? 눈으로 짐작하지 말고 바늘을 믿어요!'],b:'출발!'}];
export async function start(app,exit){
  const tx=await textures(['sprites','space']);
  const S=Shell(app,{exit}),{r,sc,cam}=view(S,1400);sc.fog=new T.Fog('#2c1470',160,620);
  const sky=PaintSky(sc,tx.space,true);sc.add(new T.HemisphereLight('#e6dcff','#5a35b8',2.4));const sun=new T.DirectionalLight('#fff',1.9);sun.position.set(-60,120,90);sc.add(sun);
  const sp=Sparks(sc,260),air=Sprites(sc,tx.sprites,AT,60);air.u.fc.value.set('#2c1470');air.u.fn.value=160;air.u.ff.value=420;
  const mapE=el('<div class="map"></div>');S.root.append(mapE);
  // 자석: 여러 면으로 깎은 상자 두 개와 글자
  const mag=new T.Group();sc.add(mag);const magM=lam(),back=new T.DirectionalLight('#ffe9f4',1.7);back.position.set(70,60,-120);sc.add(back);
  const half=(x,c)=>{const g=new T.BoxGeometry(HL,112,58,5,4,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=Math.sin(X*3.1+Y*7.7+Z*5.3+x);if(Math.abs(Y)<55)p.setXYZ(i,X,Y+q*5,Z+(Math.abs(Z)>28?q*1.3:0))}g.translate(x,0,0);return[g,c]};
  const letter=(t)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.font='104px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,70);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;return q};
  function magnet(flip){mag.clear();const k=flip?-1:1;mag.add(new T.Mesh(merge([half(-HL/2*k,'#ea2540'),half(HL/2*k,'#1f74f5')]),magM));for(const[t,x]of[['N',-k],['S',k]]){const m=new T.MeshBasicMaterial({map:letter(t),transparent:true,depthWrite:false});for(const[y,z,a]of[[0,31.5,0],[0,-31.5,PI],[56.6,0,-1]]){const w=a===-1?44:74,q=new T.Mesh(new T.PlaneGeometry(w,w),m);q.position.set(x*HL/2,y,z);if(a===-1)q.rotation.x=-PI/2;else q.rotation.y=a;mag.add(q)}}}
  // 막대자석의 자기장: 두 극에서 나오는 힘을 더함
  let nx=-PX;
  const F=(x,z)=>{let u=0,v=0;for(const[px,q]of[[nx,1],[-nx,-1]]){const dx=x-px,d=Math.pow(Math.max(64,dx*dx+z*z),1.5);u+=q*dx/d;v+=q*z/d}return[u,v]},fh=(x,z)=>{const[u,v]=F(x,z);return Math.atan2(u,-v)},fs=(x,z)=>Math.hypot(...F(x,z));
  function line(a){const k=nx<0?1:-1,t=a*PI/180;let x=nx+36*Math.cos(t)*k,z=-36*Math.sin(t);const P=[[x,z]];for(let i=0;i<4000;i++){const[u,v]=F(x,z),m=Math.hypot(u,v);x+=u/m;z+=v/m;P.push([x,z]);if(Math.hypot(x+nx,z)<32)break}return P}
  // 빛나는 길 리본
  const roadM=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute vec3 q;varying vec3 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform float t;
    float h(float n){return fract(sin(n*91.7)*4375.5);}
    void main(){float e=abs(v.x),body=pow(max(0.,1.-e*e),1.6),d=v.y;vec3 c=mix(vec3(.1,.55,1.),vec3(.62,.3,1.),.5+.5*sin(d*.035+v.x*.9-t*.5));float a=body*.5;
      for(int i=0;i<7;i++){float k=float(i),x=(k-3.)*.27+.05*sin(d*.05+k*2.+t*.8),w=exp(-pow((v.x-x)*17.,2.)),q=fract(d*.018*(1.+h(k)*.5)-t*(.55+h(k+9.)*.5)+h(k+3.)),z=smoothstep(.0,.75,q)*smoothstep(1.,.93,q);a+=w*(.1+z*.95)*(1.-e*.5);c+=w*z*vec3(.6,.75,.75);}
      gl_FragColor=vec4(c,a*v.z);
    #include <colorspace_fragment>
   }`});
  function ribbon(P,w,al){const n=P.length,p=new Float32Array(n*6),q=new Float32Array(n*6),ix=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const m=Math.hypot(dx,dz)||1;dx/=m;dz/=m;const A=al(i/(n-1));for(const[j,g]of[[0,-1],[1,1]]){p.set([P[i][0]-dz*w*g,P[i][2]||0,P[i][1]+dx*w*g],(i*2+j)*3);q.set([g,i,A],(i*2+j)*3)}if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,3));g.setIndex(ix);const m=new T.Mesh(g,roadM);m.frustumCulled=false;m.renderOrder=1;return m}
  const roads=new T.Group(),deco=new T.Group();sc.add(roads,deco);const wipe=g=>{g.children.forEach(m=>m.geometry.dispose());g.clear()};
  function decorate(){wipe(deco);for(const a of[62,84,100]){const P=line(a).filter((_,i)=>i%4===0);for(const k of[1.2,1.9,2.7,3.6,4.5]){const m=ribbon(P,2.2,f=>.5*Math.sin(f*PI));m.rotation.x=k;m.renderOrder=0;deco.add(m)}}}
  const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);const q=g.createRadialGradient(0,0,110,0,0,185);q.addColorStop(0,'rgba(90,120,255,0)');q.addColorStop(.62,'rgba(110,190,255,.5)');q.addColorStop(.7,'rgba(200,245,255,.95)');q.addColorStop(.76,'rgba(140,110,255,.45)');q.addColorStop(1,'rgba(120,70,255,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,190,0,7);g.fill();g.fillStyle='#dffaff';for(let i=0;i<36;i++){g.rotate(Math.PI/18);g.beginPath();g.arc(0,-200,i%3?2:5,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  // 멈춤터 원판과 출발 눈금
  const disc=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshBasicMaterial({map:ringT,transparent:true,opacity:.9,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})),gauge=new T.Mesh(new T.RingGeometry(6.2,7.5,64,1,PI/2,-TAU),new T.MeshBasicMaterial({color:'#ffd23e',side:T.DoubleSide,depthWrite:false}));for(const m of[disc,gauge]){m.rotation.x=-PI/2;m.renderOrder=2;sc.add(m)}gauge.position.y=.1;
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex('255,190,110'),transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.setScalar(12);sc.add(glow);
  const rocks=[];const rg=merge([[new T.IcosahedronGeometry(1,1),'#7a55b8']]);{const p=rg.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=1+.22*Math.sin(X*5+Y*9+Z*7);p.setXYZ(i,X*q*1.3,Y*q*.85,Z*q)}rg.computeVertexNormals()}
  for(let i=0;i<34;i++){const m=new T.Mesh(rg,lam());const a=rnd(TAU),d=rnd(150,420);m.position.set(Math.cos(a)*d,rnd(-70,90),Math.sin(a)*d);m.scale.setScalar(rnd(3,11));m.userData.v=rnd(.1,.5);m.rotation.set(rnd(6),rnd(6),0);sc.add(m);rocks.push(m)}
  const bumpers=Array.from({length:8},()=>{const m=new T.Mesh(rg,lam());m.visible=false;m.scale.setScalar(1.7);sc.add(m);return m});

  const s={mode:'idle',h:0,x:0,z:0,d:0,lat:0,sp:0,lv:0,k:0,wrong:0,own:0,tot:0,star:0,g:0,lean:0,race:false,left:0,dist:0,seg:null,rd:[],slow:0,msgN:false,bt:0};
  let P=[],stamps=[],trail=[],stars=[],done=null;const wait=()=>new Promise(k=>done=k);
  const starI='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="#ffd23e" stroke="#c98a12" stroke-width="1.300"/></svg>';
  const cnt=()=>{S.cnt.innerHTML=s.race?`<span>${Math.ceil(s.left)}초</span>${starI}<span>${s.star}</span>`:`${starI}<span>${s.star}</span>`};
  const bar=()=>{if(s.race){S.mid.innerHTML=`<svg viewBox="0 0 400 46"><text x="200" y="33" text-anchor="middle" font-family="Jua" font-size="30" fill="#fff">${Math.round(s.dist)}m</text></svg>`;return}const v=P.length?clamp(s.pi/(P.length-1),0,1):0;S.mid.innerHTML=`<svg viewBox="0 0 400 46"><path d="M34 23H366" stroke="#7f8ec4" stroke-width="6" stroke-linecap="round"/><path d="M34 23H${34+332*v}" stroke="#ffd76a" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="23" r="16" fill="#e0352b"/><circle cx="374" cy="23" r="16" fill="#2f66dd"/><g font-family="Jua" font-size="20" fill="#fff" text-anchor="middle"><text x="26" y="30">N</text><text x="374" y="30">S</text></g>${LV[s.lv].st.slice(1).map(f=>`<circle cx="${34+332*f}" cy="23" r="6" fill="#8fefff"/>`).join('')}<path transform="translate(${34+332*v},23)" d="M-10 -10L12 0L-10 10L-5 0Z" fill="#ff7b54" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>`};
  // 위에서 본 작은 지도: 지나온 길과 찍어 둔 나침반
  const MX=150;
  function mapSvg(big){const q=(x,z)=>`${(x).toFixed(1)} ${(z).toFixed(1)}`,lo=Math.min(-120,...trail.map(t=>t[1]-20),...stamps.map(t=>t[1]-24)),k=nx<0?1:-1;
    return`<svg ${big?'class="pic"':''} viewBox="${-MX-20} ${lo} ${MX*2+40} ${40-lo}">${big?`<rect x="${-MX-20}" y="${lo}" width="${MX*2+40}" height="${40-lo}" rx="14" fill="#1c0f4a"/>`:''}<rect x="${k>0?-HL:0}" y="-22" width="${HL}" height="44" fill="#e0352b"/><rect x="${k>0?0:-HL}" y="-22" width="${HL}" height="44" fill="#2f66dd"/><g font-family="Jua" font-size="34" fill="#fff" text-anchor="middle"><text x="${-HL/2*k}" y="12">N</text><text x="${HL/2*k}" y="12">S</text></g>${trail.length>1?`<path d="M${trail.map(t=>q(...t)).join('L')}" fill="none" stroke="#7df3ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:''}${stamps.map(([x,z])=>`<g transform="translate(${q(x,z)})"><circle r="15" fill="#fffdf5" stroke="#e0a63c" stroke-width="3"/><g transform="rotate(${fh(x,z)*180/PI})"><path d="M0 -12L4.500 0H-4.500Z" fill="#e0352b"/><path d="M0 12L4.500 0H-4.500Z" fill="#2f66dd"/></g></g>`).join('')}${big?'':`<g transform="translate(${q(s.x,s.z)}) rotate(${s.h*180/PI})"><path d="M0 -17L12 13L0 6L-12 13Z" fill="#ff9a3c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>`}</svg>`}
  function build(a,flip){nx=flip?PX:-PX;magnet(flip);P=line(a);decorate();stamps=[];trail=[]}
  const at=i=>P[clamp(Math.round(i),0,P.length-1)];
  // 멈춤터: 길을 여러 갈래로 보여 주고 엉뚱한 쪽을 보게 함
  function station(i,n){s.pi=i;const[x,z]=at(i);s.x=x;s.z=z;s.lat=0;s.g=0;s.wrong=0;s.tot++;s.off=0;const t=fh(x,z),O=n===2?[pick([1.5,-1.5,2.4,-2.4])]:n===3?[pick([.95,1.25]),-pick([1.1,1.5,2.5])]:[1.05,-1.05,PI];
    s.rd=[{a:t,ok:1,P:P.slice(i,i+VIEW).map(q=>[q[0],q[1]])},...O.map(o=>{let X=x,Z=z,a=t+o;const b=rnd(-.006,.006),Q=[];for(let j=0;j<VIEW;j++){Q.push([X,Z]);X+=Math.sin(a);Z-=Math.cos(a);a+=b}return{a:t+o,o,P:Q}})];
    wipe(roads);s.rd.forEach(q=>roads.add(ribbon(q.P,4.2,f=>Math.min(1,f*14)*Math.pow(1-f,.8)*1.1)));
    let h,g=0;do{h=t+rnd(.6,2.9)*pick([-1,1])}while(s.rd.some(q=>Math.abs(wrap(h-q.a))<.42)&&g++<80);s.h1=wrap(h);s.h0=s.h;s.spinT=0;s.dh=wrap(s.h1-s.h0);s.mode='spin';stars=[];bumpers.forEach(m=>m.visible=false);S.cmp.blink(false);S.hint(0);S.mission.textContent='빨간 끝이 가리키는 길로!';cnt();bar();mapE.innerHTML=mapSvg()}
  function ride(i,j){const Q=P.slice(i,j+1);s.seg={P:Q,i};s.d=0;s.mode='ride';S.mission.textContent='';wipe(roads);roads.add(ribbon(Q,7,f=>1));let b=0;stars=[];for(let d=24;d<Q.length-16;d+=17){const l=pick([-3.4,0,3.4]);if(d>40&&b<8&&Math.random()<.3){const m=bumpers[b++],[px,pz]=Q[d],a=fh(px,pz);m.position.set(px+Math.cos(a)*l,1.8,pz+Math.sin(a)*l);m.visible=true;m.userData={d,l,hit:false}}else stars.push({d,l,on:true})}for(;b<8;b++)bumpers[b].visible=false}
  async function run(a,flip,st,n){build(a,flip);const I=st.map(f=>Math.round(f*(P.length-1)));
    s.last=I.length-1;for(let k=0;k<I.length;k++){s.k=k;station(I[k],n);if(k&&!s.race)S.say('길이 여러 갈래로 섞였어요. 바늘을 봐요!',{sec:3});for(;;){const q=await wait();if(S.dead||q==='end')return q;if(q.ok)break}
      if(!s.wrong&&!s.helped)s.own++;s.helped=false;stamps.push(at(I[k]));sound.good();ride(I[k],I[k+1]??P.length-1);if(!s.race){const last=k===I.length-1,near=fs(...at(I[k]));if(k===0&&s.lv===0)S.say('맞아요! N극 옆에서 빨간 끝은 자석 바깥쪽을 봐요.',{sec:4});else if(s.lv===2&&last)S.say('S극 옆에서는 빨간 끝이 자석 쪽을 봐요!',{sec:5});else S.say('좋아요! 별을 모아요.',{sec:2})}
      if(await wait()==='end'||S.dead)return'end'}return 1}
  async function play(){s.race=false;s.star=s.own=s.tot=0;let pics='';for(s.lv=0;s.lv<LV.length;s.lv++){const L=LV[s.lv];s.mode='idle';hud(false);build(L.a,L.flip);preview();await S.card({title:L.t,text:L.d,btns:[[L.b,1]]});if(S.dead)return;hud(true);await run(L.a,L.flip,L.st,L.n);if(S.dead)return;s.mode='idle';sound.seq([523,659,784,1047],.1);S.pop('도착!','#7df3ff');for(let i=0;i<50;i++)sp.add(s.x+rnd(-4,4),3+rnd(5),s.z+rnd(-4,4),'#ffd76a',1.2,12);const pic=mapSvg(true);await new Promise(k=>setTimeout(k,900));if(S.dead)return;hud(false);
      if(s.lv<3){await S.card({pic,title:'S극에 도착!',text:['멈춤터마다 놓은 나침반을 모아 보면 바늘이 <b>둥근 선을 따라</b> 늘어서요. 이런 모양으로 자석의 힘이 미치는 곳을 <b>자기장</b>이라고 해요.','멈춤터의 바늘을 다시 봐요. N극에서는 바깥으로, S극에서는 안쪽으로 향해요.','S극 옆 마지막 바늘의 빨간 끝이 <b>자석 쪽</b>을 보고 있지요? 다른 극끼리 끌어당기기 때문이에요.'].filter((_,i)=>i===s.lv),btns:[['다음 길로',1]],mid:true});if(S.dead)return}else pics=pic}
    save('surfDone',1);const k=await S.card({pic:pics,title:'자기장을 모두 탔어요!',text:['자석을 뒤집으니 바늘도 모두 <b>반대로</b> 뒤집혔어요. 빨간 끝은 언제나 N극에서 나와 S극으로 들어가는 쪽을 봐요.','자기장 선은 눈에 보이지 않아요. 알기 쉽게 그린 선이에요. 진짜 나침반은 날아가지 않고 제자리에서 방향만 가리켜요.'],extra:`<div class="res"><div><b>${s.own}/${s.tot}</b>한 번에 고른 길</div><div><b>${s.star}</b>모은 별</div></div>`,btns:[['60초 서핑 도전',1],['게임 고르기',0,'sub']],mid:true});if(S.dead)return;if(k)race();else{S.end();exit()}}
  async function race(){for(;;){if(S.dead)return;s.race=true;s.left=60;s.dist=s.star=0;s.lv=3;hud(true);S.say('60초 동안 가장 멀리 타요!');sound.wind(.08,700);for(;;){const q=await run(rnd(74,90),Math.random()<.5,pick([[0,.5],[0,.35,.75],[.2,.6]]),pick([3,4]));if(S.dead)return;if(q==='end')break}
    s.mode='idle';hud(false);const d=Math.round(s.dist+s.star*5),b=Math.max(d,load('surfBest',0));save('surfBest',b);post('msurf',d,s.star);sound.good();const voice='60초가 지났어요!';const k=await S.card({rank:'msurf',voice,title:`${d}점!`,text:[`${Math.round(s.dist)}m를 타고 별 ${s.star}개를 모았어요.`,d>=b?'내 최고 기록이에요!':`내 최고 기록은 ${b}점이에요.`],btns:[['한 번 더',1],['게임 고르기',0,'sub']],mid:true});if(S.dead)return;if(!k){S.end();exit();return}}}
  const hud=b=>{S.hud(b);mapE.hidden=!b;if(b)sound.wind(.08,700)},preview=()=>{s.pi=0;const[x,z]=at(0);s.x=x;s.z=z;s.h=fh(x,z);wipe(roads);roads.add(ribbon(P,7,()=>1))};
  let camH=null,mapT=0;const look=new T.Vector3();
  function step(dt,now){roadM.uniforms.t.value=now;let fx,fz,hh=s.h,turn=S.turn;
    if(s.race&&s.mode!=='idle'&&s.mode!=='spin'){s.left-=dt;cnt();bar();if(s.left<=0){s.mode='idle';done?.('end')}}
    if(s.mode==='spin'){s.spinT+=dt/(.5+Math.abs(s.dh)*.28);const u=clamp(s.spinT,0,1),q=u*u*(3-2*u);s.h=wrap(s.h0+s.dh*q);if(u>=1)s.mode='st'}
    if(s.mode==='st'){s.h=wrap(s.h+turn*1.55*dt);s.sp=0;const q=s.rd.reduce((a,b)=>Math.abs(wrap(s.h-a.a))<Math.abs(wrap(s.h-b.a))?a:b),e=wrap(s.h-q.a);
      if(!turn&&Math.abs(e)<.26){s.g+=dt/.9;s.h=wrap(s.h-e*(1-Math.exp(-6*dt)));if(s.g>=1){s.g=0;if(q.ok)done?.(q);else{s.mode='wrong';s.bad=q;s.d=0;s.bt=0}}}else s.g=Math.max(0,s.g-dt*3);
      s.off+=dt;const t=wrap(s.h-s.rd[0].a);if(s.off>9&&s.off-dt<=9){s.helped=true;S.cmp.blink(true);S.say('빨간 끝이 맨 위를 보게 돌고, 손을 떼요.')}if(s.wrong>1||s.off>18){S.hint(Math.abs(t)>.2?-Math.sign(t):0)}}
    else if(s.mode==='wrong'){s.bt+=dt;const f=s.bt<1.1?s.bt/1.1:Math.max(0,1-(s.bt-1.1)/.7),q=s.bad.P[Math.round(f*34)];s.x=q[0];s.z=q[1];roads.children.forEach((m,i)=>m.visible=s.rd[i]!==s.bad||Math.sin(now*40)>0||s.bt<.7);if(s.bt>1.1&&s.bt-dt<=1.1){sound.bad();S.say(Math.abs(Math.abs(s.bad.o)-PI)<.01?'거기는 파란 끝 쪽이에요. 빨간 끝을 봐요!':'끊긴 길이에요! 빨간 끝이 가리키는 길을 다시 봐요.',{warn:true,sec:3.5})}if(s.bt>1.8){roads.children.forEach(m=>m.visible=true);s.mode='st';s.wrong++;s.off=0;const v=wrap(s.h-s.bad.a+.0);s.h=wrap(s.h+(v>=0?.45:-.45));if(s.wrong>1)S.cmp.blink(true)}}
    else if(s.mode==='ride'){const Q=s.seg.P,[px,pz]=Q[Math.min(Q.length-1,Math.floor(s.d))],v=clamp(14+1150*Math.sqrt(fs(px,pz)),20,58)*(s.slow>0?.35:1)*(s.k<s.last?clamp((Q.length-1-s.d)/26,.3,1):1);s.slow-=dt;s.sp=lerp(s.sp,v,1-Math.exp(-3*dt));s.d+=s.sp*dt;if(s.race)s.dist+=s.sp*dt;
      s.lat=clamp(s.lat+turn*9*dt,-4,4);s.h=fh(px,pz);const f=s.d%1,n=Q[Math.min(Q.length-1,Math.floor(s.d)+1)];s.x=lerp(px,n[0],f)+Math.cos(s.h)*s.lat;s.z=lerp(pz,n[1],f)+Math.sin(s.h)*s.lat;s.pi=s.seg.i+s.d;if(!trail.length||Math.hypot(px-trail.at(-1)[0],pz-trail.at(-1)[1])>6)trail.push([px,pz]);if(!s.race)bar();
      for(const q of stars)if(q.on&&Math.abs(q.d-s.d)<2.4&&Math.abs(q.l-s.lat)<2.9){q.on=false;s.star++;cnt();sound.pick();S.pop('+1');for(let i=0;i<20;i++)sp.add(s.x,2.500,s.z,'#ffd76a',.7,8)}
      for(const m of bumpers)if(m.visible&&!m.userData.hit&&Math.abs(m.userData.d-s.d)<2&&Math.abs(m.userData.l-s.lat)<2.3){m.userData.hit=true;m.visible=false;s.slow=.8;sound.bad();for(let i=0;i<14;i++)sp.add(s.x,2.5,s.z,'#b58cff',.7,9)}
      if(s.d>=Q.length-1){s.mode='idle';done?.(1)}}
    for(const m of rocks){m.rotation.x+=m.userData.v*dt;m.rotation.y+=m.userData.v*.6*dt}for(const m of bumpers)m.rotation.y+=dt;
    if((mapT-=dt)<0&&s.mode!=='idle'){mapT=.12;mapE.innerHTML=mapSvg()}
    fx=Math.sin(s.h);fz=-Math.cos(s.h);s.lean=lerp(s.lean,turn,1-Math.exp(-9*dt));const y=1.4+Math.sin(now*2.4)*.18,st=s.mode==='st'||s.mode==='spin';
    disc.rotation.z=now*.25;disc.visible=st||s.mode==='wrong';if(st)disc.position.set(s.x,0,s.z);gauge.visible=st&&s.g>0;gauge.position.set(s.x,.1,s.z);gauge.geometry.setDrawRange(0,Math.ceil(clamp(s.g,0,1)*64)*6);
    air.clear();if(s.mode==='ride'){const Q=s.seg.P;for(let i=stars.length-1;i>=0;i--){const q=stars[i];if(q.on&&q.d>s.d-4&&q.d<s.d+190){const[px,pz]=Q[q.d],a=fh(px,pz);air.put('star',px+Math.cos(a)*q.l,2.7+Math.sin(now*3+q.d)*.25,pz+Math.sin(a)*q.l,.0125,{rot:Math.sin(now*2+q.d)*.15})}}}
    const k=s.lean>.35?'lumi_right':s.lean<-.35?'lumi_left':'lumi_straight';air.put(k,s.x,y,s.z,.013,{rot:-s.lean*.06});air.flush();glow.position.set(s.x,y,s.z);
    if(s.mode==='ride')for(let i=0;i<2;i++)if(Math.random()<dt*s.sp)sp.add(s.x-fx*2+rnd(-1.5,1.5),.8,s.z-fz*2+rnd(-1.5,1.5),Math.random()<.5?'#ffb35c':'#7df3ff',.5,3);
    camH=camH===null?s.h:camH+wrap(s.h-camH)*(1-Math.exp(-(st?7:4)*dt));const pt=cam.aspect<1,cd=pt?21:17;cam.position.set(s.x-Math.sin(camH)*cd,pt?12.5:9.5,s.z+Math.cos(camH)*cd);look.set(s.x+Math.sin(camH)*15,pt?-5.5:-1,s.z-Math.cos(camH)*15);cam.lookAt(look);sky.m.position.copy(cam.position);
    sp.step(dt);S.cmp.set(wrap(fh(s.x,s.z)-s.h),dt);r.render(sc,cam)}
  loop(S,step);hud(false);
  if(load('surfDone',0)){build(88,0);preview();S.card({title:'어디를 탈까요?',btns:[['자기장 여행','a'],['60초 서핑 도전','r']],mid:true}).then(k=>{if(S.dead)return;k==='r'?race():play()})}else play();
  return{s,S,step,r,fh,fs,get P(){return P},get stars(){return stars},race};
}
