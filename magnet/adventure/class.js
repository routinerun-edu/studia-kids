// 사이언스런과 잇는 곳: 학생 아이디, 점수 보내기, 우리 반 순위. 사이트 밖(site.js 없음)에서는 아무 일도 하지 않음
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch(e){return{}}};
export const M=window.MAG,ME=M?String(rd('magnetlab-4-1-now').id||''):'',shut=!!M&&rd('magnetlab-4-1:'+ME).gm===0;
export const KEY=ME?`compass3:${ME}:`:'compass3:';
export const RANK=[['mfly','북극까지 날아라'],['msail','안개 바다의 보물섬'],['msurf','자기장 서핑']];
const SLOT=KEY+'send';let q=rd(SLOT).q||[],busy=false;const keep=()=>{try{localStorage.setItem(SLOT,JSON.stringify({q}))}catch(e){}};
async function flush(){if(busy||!ME)return;busy=true;try{while(q.length){const j=await M.call({id:ME,action:'game',...q[0]});if(!j.ok&&!['bad','noid','off'].includes(j.code))break;q.shift();keep()}}catch(e){}busy=false}
export function post(game,score,hit=0,bad=0,miss=[]){if(!ME)return;q.push({game,score,hit,bad,miss,at:Date.now(),rid:Date.now().toString(36)+Math.random().toString(36).slice(2,8)});q=q.slice(-30);keep();flush()}
if(ME){flush();addEventListener('online',flush)}
// 카드 안에 넣을 순위 자리
export const rankBox=M?'<div class="rank"><b>우리 반 순위</b><div class="rb"></div></div>':'';
export function board(root,game){const e=root.querySelector('.rb');if(!e)return;if(!ME){e.innerHTML='<p>1단원 화면에서 아이디로 들어오면 순위가 보여요.</p>';return}
  M.board(e,game,()=>ME,async()=>{for(let i=0;i<40&&busy;i++)await new Promise(r=>setTimeout(r,300))})}
