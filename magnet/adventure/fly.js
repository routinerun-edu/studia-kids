// 북극까지 날아라: 기러기 무리를 이끌고 나침반만 보고 북쪽으로
import * as T from 'three';
import{PI,wrap,clamp,lerp,rnd,pick,el,load,save,sound,Shell,loop,post}from'./core.js';
import{view,lam,glowTex,textures,PaintSky,Sprites,Flakes,Sparks,piece}from'./world.js';
import{A as AT}from'./atlas.js';
import{RA}from'./raid.js';
const LEG=900,SPEED=30;
const PLACES=['우리나라','동북쪽 습지','아무르강 숲','북극'];
// 땅과 하늘 색. 0 우리나라 저녁, 1 습지의 밤, 2 눈 오는 숲, 3 북극의 아침
// s: 하늘 그림, f: 먼 곳 안개색, g: 땅 두 색, w: 물, i: 조각 그림에 곱하는 빛
const SPRING=[{s:'f0',f:'#c595b8',g:['#c9b2dc','#a58bbd'],w:'#f0a08c',i:'#fff4f2',n:.5},{s:'f1',f:'#6a6cb8',g:['#5f63a8','#494d90'],w:'#2f3a86',i:'#9aa0e4',n:.5},{s:'f2',f:'#ab96cf',g:['#d6cbef','#b5a6db'],w:'#8d86cf',i:'#dcd4fa',n:1},{s:'f3',f:'#c9bde3',g:['#e6def5','#9db39a'],w:'#9fb4e6',i:'#fbf4ff',n:.3}];
const AUTUMN=[{s:'f4',f:'#fbe3bd',g:['#e5b96c','#c9954c'],w:'#9fc0cc',i:'#fff6e0',n:0},{s:'f4',f:'#fbe0b6',g:['#d8a45a','#bb8646'],w:'#a9c0c4',i:'#fff0d8',n:0},{s:'f0',f:'#cfa3c0',g:['#c98f6c','#a8735f'],w:'#e6a08f',i:'#ffe6dc',n:.1},{s:'f3',f:'#c9bde3',g:['#d8cdea','#a89a86'],w:'#9fb4e6',i:'#f6ecff',n:.4}];
const STORY={
 0:['나는 쇠기러기 대장!','쇠기러기는 <b>겨울을 우리나라에서</b> 보내요. 봄이 오면 새끼를 키우러 북극 가까운 곳까지 날아가요.','나침반의 <b>빨간 끝이 북쪽</b>이에요. 왼쪽, 오른쪽으로 돌아서 빨간 끝이 <b>맨 위</b>를 보게 하면, 나는 북쪽으로 날고 있는 거예요.'],
 1:['첫 번째 쉼터: 넓은 습지','기러기는 먼 길을 한 번에 가지 않아요. <b>물과 먹이가 많은 습지</b>에서 쉬며 힘을 모아요.','물을 마시는 동안 몸이 다른 쪽으로 돌아갔어요. 나침반을 보고 <b>다시 북쪽</b>을 찾아 출발해요!'],
 2:['두 번째 쉼터: 눈 내리는 숲','기러기는 <b>V자 모양</b>으로 함께 날아요. 앞 새의 날갯짓이 만든 바람을 타면 뒤따르는 새가 힘을 덜 써요.','이제 눈보라가 쳐요. 앞이 잘 안 보여도 <b>나침반</b>이 있으면 괜찮아요!'],
 3:['도착! 여기는 북극 툰드라','여름 북극은 <b>해가 거의 지지 않고</b> 먹을 풀이 많아요. 그래서 새끼를 키우기 좋아요.','진짜 철새는 나침반을 들고 다니지 않아요. <b>해, 별, 지구의 자기장, 강과 산</b>을 함께 살펴 길을 찾아요.']};

export async function start(app,exit){
  const tx=await textures(['sprites','raid','f0','f1','f2','f3','f4']);
  const S=Shell(app,{exit,lift:true}),{r,sc,cam}=view(S);
  sc.fog=new T.Fog('#fff',70,330);
  const sky=PaintSky(sc,tx.f0),hemi=new T.HemisphereLight('#fff','#cfc4e6',2.1),sun=new T.DirectionalLight('#fff',1.5);sc.add(hemi,sun,sun.target);
  const snow=Flakes(sc,420,.8,'#ffffff',70),sp=Sparks(sc,220);
  const th=Sprites(sc,tx.sprites,AT,1100,{cut:true,order:1}),air=Sprites(sc,tx.sprites,AT,40);
  // 땅
  const SEG=60,CE=11,gg=new T.PlaneGeometry(SEG*CE,SEG*CE,SEG,SEG).rotateX(-PI/2),gp=gg.attributes.position,gc=new Float32Array(gp.count*3);gg.setAttribute('color',new T.BufferAttribute(gc,3));
  const bx=[],bz=[];for(let i=0;i<gp.count;i++){bx.push(gp.getX(i));bz.push(gp.getZ(i))}
  const land=new T.Mesh(gg,lam());land.frustumCulled=false;sc.add(land);
  const hs=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lerp(lerp(hs(i,j),hs(i+1,j),a),lerp(hs(i,j+1),hs(i+1,j+1),a),b)};
  const H=(x,z)=>{const m=vn(x/170+9,z/170+4),h=vn(x/42,z/42);return Math.pow(Math.max(0,m-.42)*1.75,1.6)*58+h*5-3};
  const P=z=>clamp(-z/LEG,0,3);let pal=SPRING;
  const A=new T.Color(),B=new T.Color(),W=new T.Color(),c1=new T.Color(),c2=new T.Color();
  const mix=(o,p,f)=>{const i=Math.min(2,Math.floor(p)),k=p-i;return o.copy(c1.set(f(pal[i]))).lerp(c2.set(f(pal[i+1])),k)};
  let ox=1e9,oz=1e9;
  function ground(x,z){const nx=Math.round(x/CE)*CE,nz=Math.round(z/CE)*CE;if(nx===ox&&nz===oz)return;ox=nx;oz=nz;
    for(let i=0;i<gp.count;i++){const wx=bx[i]+nx,wz=bz[i]+nz,h=H(wx,wz),p=P(wz+(hs(wx,wz)-.5)*160);gp.setXYZ(i,wx,Math.max(h,-.6),wz);mix(A,p,q=>q.g[0]);mix(B,p,q=>q.g[1]);const n=vn(wx/26+50,wz/26);A.lerp(B,n>.52?1:n>.44?.5:0);
      if(h<-.6)A.copy(mix(W,p,q=>q.w));else if(h>17)A.lerp(c1.set('#f3ecff'),pal===AUTUMN?.2:.6);gc.set([A.r,A.g,A.b],i*3)}
    gp.needsUpdate=gg.attributes.color.needsUpdate=true;things(nx,nz)}
  // 땅 위의 것들
  const G=34,SZ={fir:.042,tree:.036,house:.032,bale:.0115,reeds:.017,rock:.014,flowers:.0095},lg=new T.BufferGeometry(),lp=new Float32Array(360).fill(-999);lg.setAttribute('position',new T.BufferAttribute(lp,3));
  const lampM=new T.PointsMaterial({size:20,map:glowTex('255,180,90'),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),lamps=new T.Points(lg,lampM);lamps.frustumCulled=false;lamps.renderOrder=2;sc.add(lamps);
  function things(cx,cz){let hm=0;lp.fill(-999);th.clear();const gx=Math.round(cx/G),gz=Math.round(cz/G),L=[];
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)for(let q=0;q<3;q++){const a=gx+i,b=gz+j,u=hs(a*1.3+q*17,b*2.1),v=hs(a*3.7+q*5,b*1.9+7),w=hs(a*2.3+q*11,b*4.1+3),t=hs(a+q*3,b*5.7),x=(a+u)*G,z=(b+v)*G,h=H(x,z);if(h<-.3)continue;const p=P(z+(w-.5)*200);
      const k=p<.6?(q<1&&w<.36&&h<13?'house':w<.55?'bale':w<.76?'tree':w<.9?'fir':'reeds'):p<1.45?(w<.68?'reeds':w<.84?'tree':w<.92?'rock':'fir'):p<2.45?(w<.84?'fir':w<.92?'tree':'rock'):(w<.38?'rock':w<.8?'flowers':w<.92?'reeds':'fir');
      L.push([k,x,h-.15,z,SZ[k]*(.8+t*.5),t>.5]);if(k==='house'&&hm<120)lp.set([x+2,h+3.2,z],hm++*3)}
    for(const q of L)th.put(q[0],q[1],q[2],q[3],q[4],{flip:q[5]});th.flush();lg.attributes.position.needsUpdate=true}
  // 새
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex('255,214,140'),transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}));halo.scale.setScalar(13);halo.renderOrder=2;sc.add(halo);
  const WING=['goose_up','goose_glide','goose_down','goose_glide'],wing=(t,i)=>WING[Math.floor(t*6.5+i*1.37)&3];
  const fr=[];const MAXF=8;for(let i=0;i<MAXF;i++){const k=(i>>1)+1;fr.push({x:(i%2?-1:1)*(k*3.5+.4),z:k*1.7+.6,on:false,a:0})}
  // 먹이: 논에서는 낟알, 북쪽에서는 풀잎
  const grainT=piece(tx.raid,RA.grain),leafT=piece(tx.raid,RA.leaf);
  const foods=Array.from({length:3},()=>{const m=new T.Group(),g=new T.Sprite(new T.SpriteMaterial({map:glowTex('255,236,150'),transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending,fog:false})),q=new T.Sprite(new T.SpriteMaterial({map:grainT,transparent:true,depthWrite:false,fog:false}));g.scale.setScalar(10);q.scale.setScalar(6.5);g.renderOrder=4;q.renderOrder=5;m.add(g,q);m.q=q;m.visible=false;sc.add(m);return m});
  // 따뜻함 게이지: 추울수록 빨리 줄고, 먹이를 먹으면 차오름
  const warmE=el('<div class="warm" role="img" aria-label="따뜻함 게이지"><svg viewBox="0 0 44 130"><path d="M13 18a9 9 0 0118 0v66a19 19 0 11-18 0z" fill="#1b2658" stroke="#fff" stroke-width="3"/><rect class="l" x="17" width="10" rx="5"/><circle class="k" cx="22" cy="101" r="13"/></svg>따뜻함<b></b></div>');S.root.append(warmE);warmE.hidden=true;
  const wl=warmE.querySelector('.l'),wk=warmE.querySelector('.k'),wt=warmE.querySelector('b'),out=()=>{const a=s.goal?[9,4,0,-6]:[3,-4,-15,-2],p=P(s.z),i=Math.min(2,p|0);return lerp(a[i],a[i+1],p-i)};
  const warmUi=()=>{const h=74*s.warm/100,c=s.warm>55?'#ff8a3c':s.warm>28?'#ffcf3b':'#6fc3ff';wl.setAttribute('y',90-h);wl.setAttribute('height',h+6);wl.setAttribute('fill',c);wk.setAttribute('fill',c);const o=Math.round(out());wt.innerHTML='<i>바깥</i>'+(o<0?'영하 '+-o:o)+'도';warmE.classList.toggle('low',s.warm<28)};
  // 바람길 고리와 먹구름
  const mk=n=>Array.from({length:n},()=>({position:new T.Vector3(),visible:false})),rings=mk(4),clouds=mk(5);
  const s={x:0,z:0,y:16,h:0,w:0,roll:0,mode:'idle',leg:0,goal:0,t:0,off:0,good:0,fe:0,fl:2,boost:0,spin:0,spinV:0,gust:[],nr:2,nc:3,sp:0,help:0,own:0,tot:0,lost:false,helped:false,left:0,z0:0,dist:0,warm:100,nf:3,eat:0,rest:0,cold:false,tip:0,alt:0,av:0,base:16};
  const setF=n=>{s.fl=clamp(n,0,MAXF);fr.forEach((f,i)=>{if(i<s.fl&&!f.on){f.on=true;f.a=0}if(i>=s.fl)f.on=false})};setF(2);
  const feather='<svg viewBox="0 0 24 24"><path d="M4 21C5 11 10 4 20 3c0 9-5 14-13 14" fill="#ffd76a"/><path d="M4 21L15 9" stroke="#b9801f" stroke-width="1.500" fill="none"/></svg>',bird='<svg viewBox="0 0 24 24"><path d="M2 9c4-3 8-1 10 4 2-5 6-7 10-4-4 0-6 3-10 9C8 12 6 9 2 9z" fill="#fff"/></svg>';
  const cnt=()=>{S.cnt.innerHTML=s.mode==='race'?`<span>${Math.ceil(s.left)}초</span>`:`${bird}<span>${s.fl+1}</span>${feather}<span>${s.fe}</span>`};
  const route=()=>{const n=PLACES.length,x=i=>14+i*(372/(n-1)),p=clamp(-s.z/LEG,0,3);
    S.mid.innerHTML=s.mode==='race'?`<svg viewBox="0 0 400 46"><text x="200" y="33" text-anchor="middle" font-family="Jua" font-size="30" fill="#fff">북쪽으로 ${Math.max(0,Math.round(s.dist))}m</text></svg>`:`<svg viewBox="0 0 400 46"><path d="M14 13H386" stroke="#7f8ec4" stroke-width="5" stroke-linecap="round"/>${PLACES.map((q,i)=>`<circle cx="${x(i)}" cy="13" r="7" fill="${(s.goal?i>=p-.01:i<=p+.01)?'#ffd76a':'#7f8ec4'}"/><text x="${x(i)}" y="40" font-family="Jua" font-size="16" fill="#fff" text-anchor="${i===0?'start':i===n-1?'end':'middle'}" dx="${i===0?-14:i===n-1?14:0}">${q}</text>`).join('')}<g transform="translate(${14+p*124},13) scale(${s.goal?-1:1},1)"><path d="M-11 -9L13 0L-11 9L-5 0Z" fill="#ff7b54" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></g></svg>`};
  const goalName=()=>s.goal?'남쪽':'북쪽',endName=()=>s.goal?'파란 끝':'빨간 끝';
  const err=()=>wrap(s.h-s.goal);

  function depart(){ // 새 구간: 엉뚱한 쪽을 보고 시작
    s.h=s.goal+(s.leg===0&&!s.goal?-1.3:rnd(1.5,2.9)*pick([-1,1]));s.w=0;s.t=s.off=s.good=0;s.nr=2;s.nc=3;s.lost=true;s.helped=false;s.tot++;s.gust=s.mode==='race'?[]:s.leg===0&&!s.goal?[.55]:[.32,.68];s.z0=s.z;S.cmp.dirs(false);S.cmp.blink(false);S.hint(0);
    s.cold=false;clouds.concat(rings).forEach(m=>m.visible=false);S.mission.textContent=`${goalName()}으로 날자!`;s.warm=100;s.nf=2.5;s.cold=false;foods.forEach(m=>m.visible=false);S.hud(true);cnt();route();warmUi();sound.wind(.16)}
  // 몸이 다 식으면 내려앉아 쉬었다가 다시 출발
  async function freeze(){const m=s.mode;s.mode='idle';S.hud(false);sound.still();sound.bad();s.rest++;await S.card({title:'너무 추워요! 잠깐 쉬어요',text:['기러기는 <b>먹이를 먹어야</b> 그 힘으로 몸을 따뜻하게 해요. 깃털을 부풀리고 서로 붙어서 몸을 녹였어요.','날면서 빛나는 먹이를 놓치지 말고 먹어요!'],btns:[['다시 날기',1]]});if(S.dead)return;s.warm=70;s.nf=.5;s.mode=m;S.hud(true);sound.wind(.16)}
  const hud0=S.hud;S.hud=b=>{hud0(b);warmE.hidden=!b};
  async function story(i){s.mode='idle';S.hud(false);sound.still();sound.good();const q=STORY[i];await S.card({title:q[0],text:q.slice(1),btns:[[i===3?'둥지 짓기':i?'다시 북쪽으로!':'날아오르기',1]]})}
  async function spring(){pal=SPRING;ox=1e9;s.goal=0;
    s.eat=s.rest=s.fe=s.own=s.tot=0;for(s.leg=0;s.leg<3;s.leg++){await story(s.leg);if(S.dead)return;s.mode='fly';depart();S.say(s.leg?'빨간 끝이 맨 위를 보게 돌아요!':'빨간 끝이 맨 위를 보게 왼쪽, 오른쪽으로 돌아요!');await reach();if(S.dead)return;s.z=-LEG*(s.leg+1)}
    save('flyN',1);await story(3);await magnet();await autumn()}
  const EARTH=k=>`<svg class="pic" viewBox="0 0 520 220"><circle cx="260" cy="112" r="96" fill="#58a9e0"/><path d="M205 60q30-34 62-18 20 12 6 34-22 8-24 30-26 8-40-10zM285 110q34-10 44 14-6 40-34 46-22-22-10-60z" fill="#7cc26a"/><path d="M196 40Q260 -2 324 40Q260 58 196 40Z" fill="#fff"/>${k?`<rect x="238" y="52" width="44" height="60" fill="${k==='S'?'#2f66dd':'#e0352b'}"/><rect x="238" y="112" width="44" height="60" fill="${k==='S'?'#e0352b':'#2f66dd'}"/><g font-family="Jua" font-size="32" fill="#fff" text-anchor="middle"><text x="260" y="93">${k}</text><text x="260" y="153">${k==='S'?'N':'S'}</text></g>`:'<rect x="238" y="52" width="44" height="120" rx="6" fill="#697a99"/><text x="260" y="124" font-family="Jua" font-size="40" fill="#fff" text-anchor="middle">?</text>'}<text x="352" y="36" font-family="Jua" font-size="22" fill="#22305a">북극</text><g transform="translate(430,118)"><circle r="44" fill="#fff" stroke="#c98d2e" stroke-width="8"/><g transform="rotate(${k==='N'?180:0})"><path d="M0 -33L8 0H-8Z" fill="#e0352b"/><path d="M0 33L8 0H-8Z" fill="#2f66dd"/></g></g></svg>`;
  async function magnet(){const k=await S.card({pic:EARTH(''),title:'지구 속에 큰 자석이 있다면?',text:['나침반의 빨간 끝은 <b>N극</b>이고, 늘 북쪽을 가리켜요. 그러면 지구 북쪽에는 자석의 어느 극이 있는 것과 같을까요?'],btns:[['N극',"N"],['S극',"S"]],mid:true});if(S.dead)return;
    if(k==='N'){sound.bad();await S.card({pic:EARTH('N'),title:'바늘이 뒤집혔어요!',text:['N극과 N극은 <b>서로 밀어내요</b>. 그래서 빨간 끝이 북쪽을 가리킬 수 없어요. 북쪽에 S극을 놓아 볼까요?'],btns:[['S극 놓기',1]],mid:true})}
    if(S.dead)return;sound.good();await S.card({pic:EARTH('S'),title:'빨간 끝이 북쪽을 가리켜요!',text:['다른 극끼리는 <b>서로 끌어당겨요</b>. 그래서 지구의 북쪽은 자석의 <b>S극</b>처럼 작용해요. 북극은 땅의 이름이고, S극은 자석의 성질을 나타내는 말이에요.'],btns:[['가을 여행 떠나기',1]],mid:true})}
  async function autumn(){if(S.dead)return;pal=AUTUMN;ox=1e9;s.goal=PI;s.z=-LEG*3;s.leg=2;s.mode='idle';
    await S.card({title:'가을이에요. 이제 남쪽으로!',text:['북극이 추워지고 풀이 얼어요. 새끼들도 다 자랐으니 함께 우리나라로 돌아가요.','빨간 끝이 북쪽이면 남쪽은 반대쪽이에요. 이번에는 <b>파란 끝</b>이 맨 위를 보게 날아요.'],btns:[['남쪽으로 출발!',1]]});if(S.dead)return;setF(6);
    s.mode='fly';depart();S.say('이번에는 파란 끝이 맨 위를 보게 돌아요!');await reach();if(S.dead)return;
    s.mode='idle';S.hud(false);sound.good();await S.card({title:'남쪽 습지에서 한 번 더 쉬어요',text:['여행 내내 강과 습지가 깨끗해야 기러기가 쉬고 먹을 수 있어요. 쉼터 하나가 사라지면 먼 길을 가기 어려워요.'],btns:[['우리나라로!',1]]});if(S.dead)return;s.z=-LEG;s.leg=0;s.mode='fly';depart();await reach();if(S.dead)return;save('flyS',1);await finish()}
  let done=null;const reach=()=>new Promise(k=>done=k);
  async function finish(){s.mode='idle';S.hud(false);sound.good();const k=await S.card({title:'우리나라에 돌아왔어요!',text:['나침반 하나로 북극까지 갔다가 돌아왔어요. 정말 멋진 대장이에요!'],extra:`<div class="res"><div><b>${s.fl+1}</b>함께 온 기러기</div><div><b>${s.eat}</b>먹은 먹이</div><div><b>${s.own}/${s.tot}</b>도움 없이 찾은 방향</div></div>`,btns:[['60초 도전 비행','r'],['게임 고르기','x','sub']],mid:true});if(S.dead)return;if(k==='x'){S.end();exit()}else race()}
  async function race(){for(;;){if(S.dead)return;pal=SPRING;ox=1e9;s.mode='race';s.goal=0;s.leg=1;s.x=rnd(-2000,2000);s.z=-LEG*.9;s.left=60;s.dist=0;s.fe=0;setF(4);depart();S.say('60초 동안 북쪽으로 가장 멀리 날아요!');await reach();if(S.dead)return;
    const voice='60초가 지났어요!';const d=Math.round(s.dist),b=Math.max(d,load('flyBest',0));save('flyBest',b);post('mfly',d,s.eat);s.mode='idle';S.hud(false);sound.good();const k=await S.card({rank:'mfly',voice,title:`북쪽으로 ${d}m!`,text:[d>=b?'내 최고 기록이에요!':`내 최고 기록은 ${b}m예요.`],btns:[['한 번 더',1],['게임 고르기',0,'sub']],mid:true});if(!k){if(!S.dead){S.end();exit()}return}}}

  const fwd=new T.Vector3(),cp=new T.Vector3(),look=new T.Vector3();let camH=null,tm=0;
  function gust(k){s.spin=1.5;s.spinV=k*rnd(1.1,1.9);s.lost=true;s.helped=false;s.off=0;s.tot++;S.say('돌풍이다! 나침반을 보고 다시 방향을 찾아요.',{warn:true});sound.tone(160,1.2,'sawtooth',.05,90)}
  function step(dt,now){tm=now;const act=s.mode==='fly'||s.mode==='race';
    if(act){s.t+=dt;
      let tw=S.turn*1.15;if(s.spin>0){s.spin-=dt;tw=s.spinV*Math.min(1,s.spin*2)}else if(s.leg||s.goal)tw+=(Math.sin(s.t*.5)+Math.sin(s.t*.23+2))*.05;
      s.w=lerp(s.w,tw,1-Math.exp(-5*dt));s.h=wrap(s.h+s.w*dt);s.boost=Math.max(0,s.boost-dt);s.sp=lerp(s.sp,SPEED*(s.boost>0?1.75:1),1-Math.exp(-2*dt));
      const e=err(),ae=Math.abs(e),pz=s.z;s.x+=Math.sin(s.h)*s.sp*dt;s.z-=Math.cos(s.h)*s.sp*dt;if(s.mode==='race')s.dist+=pz-s.z;
      if(s.goal)s.z=Math.max(s.z,-LEG*3-120);else s.z=Math.min(s.z,120);
      // 도움: 오래 헤매면 빨간 끝이 반짝, 더 오래면 동서남북과 돌 쪽
      if(s.spin<=0){if(ae>.7){s.off+=dt;s.good=0;if(s.off>5&&s.off-dt<=5){s.helped=true;S.cmp.blink(true);S.say(`${endName()}이 맨 위를 보게 돌아요!`)}if(s.off>11){S.cmp.dirs(true,s.goal?2:0);S.hint(-Math.sign(e))}}
        else if(ae<.35){s.good+=dt;s.off=0;S.cmp.blink(false);S.hint(0);if(s.lost&&s.good>.8){s.lost=false;if(!s.helped)s.own++;sound.good();S.cmp.dirs(false);S.say(`좋아요! 지금 ${goalName()}으로 날고 있어요.`,{sec:2.5});if(s.mode==='fly'&&s.fl<MAXF){setF(s.fl+1);setTimeout(()=>sound.honk(),500);cnt()}}}}
      const pr=Math.abs(s.z-s.z0)/LEG;if(s.gust.length&&pr>s.gust[0]&&s.spin<=0){s.gust.shift();gust(pick([-1,1]))}
      // 고리와 구름
      const f=(m,d,l,h)=>{const x=s.x+Math.sin(h)*d+Math.cos(h)*l,z=s.z-Math.cos(h)*d+Math.sin(h)*l;m.off=s.leg||s.goal||s.tip>1||s.mode==='race'?pick([-4.5,0,0,5,9]):0;m.position.set(x,s.base+m.off,z);m.visible=true};
      if((s.nr-=dt)<0){s.nr=3.2;const m=rings.find(m=>!m.visible);if(m&&ae<.5)f(m,125,rnd(-16,16),s.goal)}
      if((s.nc-=dt)<0){s.nc=s.leg||s.goal?3.6:6;const m=clouds.find(m=>!m.visible);if(m&&ae<.6)f(m,150,rnd(-20,20),s.h)}
      if((s.nf-=dt)<0){s.nf=rnd(4.2,5.6);const m=foods.find(m=>!m.visible);if(m&&ae<.6){f(m,115,rnd(-13,13),s.h);m.q.material.map=P(s.z)<.9?grainT:leafT}else s.nf=1}
      for(const m of foods)if(m.visible){const dx=m.position.x-s.x,dz=m.position.z-s.z,d=Math.hypot(dx,dz),ah=dx*Math.sin(s.h)-dz*Math.cos(s.h);m.position.y=lerp(m.position.y,s.base+m.off,1-Math.exp(-2*dt));if(d<6&&Math.abs(m.position.y-s.y)<4.2){m.visible=false;s.eat++;S.pop('냠냠!','#ffb35c');s.warm=Math.min(100,s.warm+24);sound.seq([523,784],.08,'triangle');for(let i=0;i<22;i++)sp.add(m.position.x,m.position.y,m.position.z,'#ffe98a',.8,10);if(s.eat===1)S.say('냠냠! 먹이를 먹으니 몸이 따뜻해져요.',{sec:3})}else if(ah<-15||d>260)m.visible=false}
      s.warm=Math.max(0,s.warm-dt*(1.5+Math.max(0,5-out())*.13));warmUi();if(s.warm<28&&!s.cold){s.cold=true;S.say('몸이 식고 있어요! 빛나는 먹이를 먹어요.',{warn:true})}else if(s.warm>45)s.cold=false;
      if(s.warm<=0){if(s.mode==='fly'){freeze();return}s.sp*=Math.exp(-1.2*dt)}
      if(s.mode==='fly'&&!s.goal&&!s.leg&&!s.tip&&!s.lost&&s.good>3.5){s.tip=1;S.say('추워지기 전에 빛나는 먹이를 먹어요!')}
      if(s.tip===1&&s.mode==='fly'&&s.eat>0&&!s.lost&&s.good>5){s.tip=2;S.say('위아래로도 날 수 있어요! 먹이 높이에 맞춰 봐요.',{sec:5})}
      if(s.leg===1&&!s.goal&&s.tip<3&&!s.lost&&clouds.some(m=>m.visible)){s.tip=3;S.say('먹구름은 위나 아래로 피해요!')}
      for(const m of rings)if(m.visible){const dx=m.position.x-s.x,dz=m.position.z-s.z,d=Math.hypot(dx,dz),ah=dx*Math.sin(s.h)-dz*Math.cos(s.h);m.position.y=lerp(m.position.y,s.base+m.off,1-Math.exp(-2*dt));if(d<6.5&&Math.abs(ah)<2.5&&Math.abs(m.position.y-s.y)<5){m.visible=false;s.boost=1.6;s.fe++;cnt();S.pop('+1');sound.pick();for(let i=0;i<26;i++)sp.add(m.position.x,m.position.y,m.position.z,'#ffd76a',.9,13)}else if(ah<-15||d>260)m.visible=false}
      for(const m of clouds)if(m.visible){const dx=m.position.x-s.x,dz=m.position.z-s.z,d=Math.hypot(dx,dz),ah=dx*Math.sin(s.h)-dz*Math.cos(s.h);m.position.y=lerp(m.position.y,s.base+m.off,1-Math.exp(-2*dt));if(d<7&&Math.abs(m.position.y-s.y)<5&&s.spin<=0){m.visible=false;s.warm-=8;gust(pick([-1,1]))}else if(ah<-15||d>280)m.visible=false}
      route();if(s.mode==='race'){s.left-=dt;cnt();if(s.left<=0){s.mode='idle';done?.()}}
      else if(s.goal?s.z>=-LEG*s.leg:-s.z>=LEG*(s.leg+1)){s.mode='idle';done?.()}
    }else{s.w*=Math.exp(-3*dt);s.sp=lerp(s.sp,11,1-Math.exp(-2*dt));s.x+=Math.sin(s.h)*s.sp*dt;s.z-=Math.cos(s.h)*s.sp*dt*.3}
    // 높이: 앞쪽 언덕을 미리 넘기
    let g=0;for(const d of[0,18,40,65])g=Math.max(g,H(s.x+Math.sin(s.h)*d,s.z-Math.cos(s.h)*d));s.base=lerp(s.base,g+12.500,1-Math.exp(-1.5*dt));
    // 높이 조종: 손을 떼면 천천히 가운데 높이로
    const lf=act?S.lift:0;s.av=lerp(s.av,lf?lf*13:-s.alt*.35,1-Math.exp(-5*dt));s.alt=clamp(s.alt+s.av*dt,-5,10.5);s.y=s.base+s.alt;
    ground(s.x,s.z);const p=P(s.z);
    mix(sc.fog.color,p,q=>q.f);sky.u.A.value=tx[pal[Math.min(2,p|0)].s];sky.u.B.value=tx[pal[Math.min(2,p|0)+1].s];const k=p-Math.min(2,p|0);sky.u.k.value=k;
    for(const b of[th,air]){b.u.fc.value.copy(sc.fog.color);mix(b.u.tint.value,p,q=>q.i);b.u.aut.value=b===th&&pal===AUTUMN?clamp(1.25-p/2.4,0,1):0}const q0=pal[Math.min(2,p|0)],q1=pal[Math.min(2,p|0)+1];snow.m.opacity=lerp(q0.n,q1.n,k);lampM.opacity=pal===AUTUMN?0:.5;
    const fz=lerp(330,200,clamp(1-Math.abs(p-2)*1.6,0,1)*(s.goal?0:1));sc.fog.far=th.u.ff.value=air.u.ff.value=fz;th.u.fn.value=air.u.fn.value=sc.fog.near;
    fwd.set(Math.sin(s.h),0,-Math.cos(s.h));const rx=Math.cos(s.h),rz=Math.sin(s.h);
    s.roll=lerp(s.roll,-s.w*.5,1-Math.exp(-5*dt));const by=s.y+Math.sin(now*1.3)*.35;air.clear();
    for(const m of clouds)if(m.visible)air.put('cloud',m.position.x,m.position.y,m.position.z,.043);for(const m of rings)if(m.visible)air.put('ring',m.position.x,m.position.y,m.position.z,.037*(1+.05*Math.sin(now*5)),{rot:now*.4});
    halo.position.set(s.x,by,s.z);air.put(wing(now*(s.boost>0?1.6:1),0),s.x,by,s.z,.0185,{rot:s.roll});
    fr.forEach((f,n)=>{f.a=clamp(f.a+(f.on?dt*.6:-dt),0,1);if(!f.a)return;const q=1-f.a,lx=f.x*(1+q*3),lz=f.z+q*26,tx=s.w*lz*.12;air.put(wing(now,n+1),s.x+rx*(lx-tx)-fwd.x*lz,by-.3+Math.sin(now*1.1+n)*.4+q*6+lx*Math.sin(s.roll)*.35,s.z+rz*(lx-tx)-fwd.z*lz,.0125,{rot:s.roll*.8})});air.flush();
    if(act&&s.sp>20)for(const q of[-1,1])if(Math.random()<dt*26)sp.add(s.x+rx*q*4.100,by+Math.sin(now*6.5)*.9,s.z+rz*q*4.1,s.boost>0?'#ffd76a':'#8d7cc0',.5,.6);
    camH=camH===null?s.h:camH+wrap(s.h-camH)*(1-Math.exp(-4*dt));const pt=cam.aspect<1,cd=pt?25:21;const cy=by-s.alt*.55;cp.set(s.x-Math.sin(camH)*cd,cy+(pt?9:7),s.z+Math.cos(camH)*cd);cp.y=Math.max(cp.y,H(cp.x,cp.z)+3);cam.position.copy(cp);look.set(s.x+Math.sin(camH)*16,cy+(pt?-9:-4.2),s.z-Math.cos(camH)*16);cam.lookAt(look);cam.rotateZ(-s.w*.06);
    sky.m.position.copy(cam.position);sun.position.set(s.x+40,s.y+70,s.z+25);sun.target.position.set(s.x,s.y,s.z);
    snow.step(dt,cam.position,7,4);sp.step(dt);S.cmp.set(-s.h,dt);r.render(sc,cam)}
  loop(S,step);S.hud(false);
  const t={s,S,foods,step,r,race,go:(z)=>{s.z=z},done:()=>done?.(),autumn,magnet};
  if(load('flyS',0))S.card({title:'어디로 날까요?',btns:[['북극 여행','a'],['60초 도전 비행','r']],mid:true}).then(k=>k==='r'?race():spring());else spring();
  return t;
}
