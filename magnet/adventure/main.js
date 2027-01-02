import{M,ME,shut,RANK,rankBox,board}from'./class.js';
const app=document.getElementById('app');
const G=[['fly','북극까지 날아라','기러기 대장이 되어 나침반을 보고 북쪽으로 날아요.'],
['sail','안개 바다의 보물섬','나침반과 항해 쪽지를 보고 배를 몰아 섬을 찾아요.'],
['surf','자기장 서핑','빛나는 자기장 선을 타고 N극에서 S극까지 날아요.']];
let cur=null;
const bar=M?`<div class="bar"><a href="../#game">1단원으로</a><button data-v>소개 영상</button>${ME?'<button data-r>우리 반 순위</button>':''}</div>`:'';
function menu(){cur=null;if(shut){app.innerHTML='<div class="menu"><h1>나침반 모험</h1><div class="bar"><a href="../">1단원으로</a></div><p>미니게임은 지금 닫혀 있어요. 선생님이 다시 열면 할 수 있어요.</p></div>';return}
  app.innerHTML=`<div class="menu"><div class="hd"><h1>나침반 모험</h1>${bar}</div><div class="list">${G.map(g=>`<button class="g" data-g="${g[0]}"><img src="art/m-${g[0]}.webp" alt=""><span>${g[1]}<small>${g[2]}</small></span></button>`).join('')}</div></div>`;
  app.querySelectorAll('.g').forEach(b=>b.onclick=()=>open(b.dataset.g));const r=app.querySelector('[data-r]'),f=app.querySelector('[data-v]');if(r)r.onclick=ranks;if(f)f.onclick=film}
// 소개 영상
function film(){const v=document.createElement('div');v.className='veil mid';v.innerHTML='<div class="card film"><video controls autoplay playsinline poster="../room/video/adventure.jpg" src="../room/video/adventure.mp4" aria-label="나침반 모험 소개 영상"></video><div class="row"><button>닫기</button></div></div>';app.append(v);v.querySelector('button').onclick=()=>v.remove()}
// 게임마다 우리 반 순위 보기
function ranks(){const v=document.createElement('div');v.className='veil mid';v.innerHTML=`<div class="card"><h2>우리 반 순위</h2><div class="tabs">${RANK.map(([k,n])=>`<button class="sub" data-k="${k}">${n}</button>`).join('')}</div><div class="here"></div><div class="row"><button>닫기</button></div></div>`;app.append(v);
  const show=k=>{v.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('sub',b.dataset.k!==k));const h=v.querySelector('.here');h.innerHTML=rankBox;h.querySelector('b').remove();board(h,k)};
  v.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>show(b.dataset.k));v.querySelector('.row button').onclick=()=>v.remove();show(RANK[0][0])}
async function open(n){app.innerHTML='<div class="menu" style="justify-content:center;text-align:center"><h1>준비하고 있어요</h1></div>';
  try{const m=await import(`./${n}.js`);cur=await m.start(app,menu);window.__g=cur}catch(e){console.error(e);app.innerHTML='<div class="menu" style="justify-content:center;text-align:center"><h1>게임을 열지 못했어요</h1><p>이 기기에서 3D 화면이 안 켜질 수 있어요. 다시 해 보거나 다른 기기로 열어 주세요.</p><button style="background:#1c3f94;border-radius:16px;min-height:56px">처음으로</button></div>';app.querySelector('button').onclick=menu}}
menu();
