/* ===== ❄️ 눈싸움 친구와 함께 · 파이어베이스 연결 (12-28 사용자: 파이어베이스 배워서 눈싸움을 파이어베이스로) =====
   설계 문서: https://claude.ai/artifact/LypHN1mZ3GbzAjm3BM72FP
   - 앱스크립트 k42 libSnow 와 똑같은 모양의 답을 만들어 주는 '대신 서버'예요. w4-snow.js 는 call('libSnow') 대신 SNFB.call 을 부르기만 해요.
   - 실시간으로 바뀌는 것(모이는 판, 위치, 던짐·맞음·몬스터)만 파이어베이스. 꽃·판수·XP 는 그대로 앱스크립트·기기.
   - 익명 로그인 + 도서관 닉네임만 보내요(아이디·실명 X). 판이 끝나면 지워요.
   - 아직 시험 중: 주소에 ?fb=1 이 있을 때만 켜져요. 연결이 안 되면 원래 서버로 돌아가요(fb_down).
   데이터 모양:
     snow/pad/s0~s5 = {uid,n,look,at,j}   snow/pad/ctl = {slot,mode,lv,game}
     snow/games/{g}/meta = {host,mode,lv,t0,end,seed,ai,pl:{0:{u,n,lk}..}}
     snow/games/{g}/pos/{uid} = {x,z,r,h,f,sh,t,ai?,mo?}     snow/games/{g}/ev/{push} = {k,w,by,f,to,g,p,id,t} */
(function(){
const CFG={apiKey:'AIzaSyDE3Xx_ntbaoNIwfIaeAtr5f6NasyAoNkc',authDomain:'studia-snow.firebaseapp.com',
  databaseURL:'https://studia-snow-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'studia-snow',
  storageBucket:'studia-snow.firebasestorage.app',messagingSenderId:'773806669174',appId:'1:773806669174:web:f95bff6cc4215b965f4e57'};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
const MAX=6, LEAD=4500, DUR=180000, GRACE=15000, LIVE=10000;
const S={ready:null,db:null,uid:'',off:0,pad:{},ctl:null,gid:'',meta:null,pos:{},evs:[],evI:0,evMap:{},offs:[],name:'친구',mySlot:'',ctlSent:''};
const err=(m,c)=>{ const e=new Error(m); e.code=c; return e; };
const now=()=>Date.now()+S.off;
const TS=()=>firebase.database.ServerValue.TIMESTAMP;
function load(src){ return new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>no(err('파이어베이스를 못 불러왔어요','fb_down')); document.head.appendChild(s); }); }
function init(){ if(S.ready) return S.ready;
  S.ready=(async()=>{
    if(!window.firebase||!firebase.database){ await load(SDK+'firebase-app-compat.js'); await load(SDK+'firebase-auth-compat.js'); await load(SDK+'firebase-database-compat.js'); }
    const app=firebase.apps.find(a=>a.name==='snow')||firebase.initializeApp(CFG,'snow');
    const cred=await Promise.race([app.auth().signInAnonymously(),new Promise((_,no)=>setTimeout(()=>no(err('로그인이 늦어요','fb_down')),9000))]);
    S.uid=cred.user.uid; S.db=app.database();
    S.db.ref('.info/serverTimeOffset').on('value',s=>{ S.off=s.val()||0; });
    await new Promise((ok,no)=>{ const t=setTimeout(()=>no(err('판 정보를 못 받았어요','fb_down')),9000);
      S.db.ref('snow/pad').on('value',s=>{ clearTimeout(t); const v=s.val()||{}; S.ctl=v.ctl||null; delete v.ctl; S.pad=v; watch(S.ctl&&S.ctl.game||''); ok(); },e=>{ clearTimeout(t); no(err('판을 볼 수 없어요','fb_down')); }); });
  })();
  S.ready.catch(()=>{ S.ready=null; });
  return S.ready; }
function watch(g){ if(g===S.gid) return; S.offs.forEach(f=>f()); S.offs=[]; Object.assign(S,{gid:g,meta:null,pos:{},evs:[],evI:0,evMap:{}}); if(!g) return;
  const r=S.db.ref('snow/games/'+g), on=(ref,type,fn)=>{ ref.on(type,fn); S.offs.push(()=>ref.off(type,fn)); };
  on(r.child('meta'),'value',s=>{ S.meta=s.val(); });
  on(r.child('pos'),'value',s=>{ S.pos=s.val()||{}; });
  on(r.child('ev'),'child_added',s=>{ const e=s.val(); if(!e) return; e.key=s.key; S.evMap[s.key]=++S.evI; S.evs.push(e); }); }
const ref=p=>S.db.ref(p);
function padList(t){ return Object.keys(S.pad).filter(k=>/^s[0-5]$/.test(k)&&S.pad[k]&&t-(S.pad[k].at||0)<LIVE).map(k=>Object.assign({slot:k},S.pad[k])).sort((a,b)=>(a.j||0)-(b.j||0)||(a.slot<b.slot?-1:1)); }
function mine(){ return Object.keys(S.pad).find(k=>/^s[0-5]$/.test(k)&&S.pad[k]&&S.pad[k].uid===S.uid)||''; }
function plArr(){ const p=(S.meta&&S.meta.pl)||[]; return Array.isArray(p)?p:Object.keys(p).sort((a,b)=>a-b).map(k=>p[k]); }
function gameOn(t){ return !!(S.meta&&S.ctl&&S.ctl.game===S.gid&&t<S.meta.end+GRACE); }
const lkStr=lk=>{ try{ return JSON.stringify(lk||{}).slice(0,300); }catch(e){ return '{}'; } };
const lkObj=s=>{ try{ return JSON.parse(s||'{}'); }catch(e){ return {}; } };
function viewWait(t,extra){ const L=padList(t), i=L.findIndex(x=>x.uid===S.uid);
  return Object.assign({st:'wait',now:t,m:L.map(x=>({n:x.n,me:x.uid===S.uid?1:0})),host:i===0?1:0,max:MAX,mode:(S.ctl&&S.ctl.mode)||'ffa',lv:(S.ctl&&S.ctl.lv)||'easy',in:i>=0?1:0},extra||{}); }
function viewPlay(t,ack){ const M=S.meta, pl=plArr(), slot=pl.findIndex(x=>x&&x.u===S.uid), o={st:'play',now:t,end:M.end,t0:M.t0,in:slot>=0?1:0};
  if(slot<0) return o;
  const mk=mine(); if(mk){ ref('snow/pad/'+mk).onDisconnect().cancel(); ref('snow/pad/'+mk).remove().catch(()=>{}); delete S.pad[mk]; }
  const ps={}; let host=-1;
  pl.forEach((x,i)=>{ const p=x&&S.pos[x.u]; if(!p){ if(host<0&&t<M.t0+8000) host=i; return; }
    const s={t:p.t,x:p.x,z:p.z,r:p.r||0,h:p.h||0,f:p.f||0,sh:p.sh||0}; if(p.ai) try{ s.ai=JSON.parse(p.ai); }catch(e){} if(p.mo) try{ s.mo=JSON.parse(p.mo); }catch(e){}
    if(t-p.t>9000) s.gone=1; else if(host<0) host=i; ps[i]=s; });
  if(host<0) host=slot;
  if(host===slot&&M.host!==S.uid&&!S.hostSent){ S.hostSent=1; ref('snow/games/'+S.gid+'/meta/host').set(S.uid).catch(()=>{}).then(()=>{ S.hostSent=0; }); }
  /* 점수: 모든 기기가 같은 순서(기록 번호 순)로 더해서 같은 점수가 나와요. 몬스터는 먼저 적힌 하나만. */
  const team=s=>M.mode==='team'?(s>=10?1:0):-1, sc={}, ts=[0,0], got={}, ev=[];
  S.evs.slice().sort((a,b)=>a.key<b.key?-1:1).forEach(e0=>{ let ok=true, p=0; const e=Object.assign({},e0,{by:+e0.by,f:+e0.f,to:/^m/.test(e0.to)?e0.to:+e0.to});
    if(e.k==='h'){ if(e.f===e.to||(team(e.f)>=0&&team(e.f)===team(e.to))) ok=false; else p=e.p===2?2:1; }
    else if(e.k==='m'){ if(got[e.id]) ok=false; else { got[e.id]=1; p=3; } }
    if(!ok) return; if(p){ sc[e.f]=(sc[e.f]||0)+p; if(team(e.f)>=0) ts[team(e.f)]+=p; }
    const i=S.evMap[e.key]; if(i>ack) ev.push({k:e.k,f:e.f,to:e.to,g:e.g?1:0,p:e.p||p||1,id:e.id||0,by:e.by,i}); });
  ev.sort((a,b)=>a.i-b.i);
  return Object.assign(o,{me:slot,host,mode:M.mode,lv:M.lv||'easy',seed:M.seed||0,ai:M.ai||0,pl:pl.map(x=>({n:x.n,lk:lkObj(x.lk)})),sc,ts,ps,eq:S.evI,ev}); }
async function takeSlot(t,lk){ const L=padList(t); if(L.length>=MAX) return false;
  const free=['s0','s1','s2','s3','s4','s5'].filter(k=>!S.pad[k]||t-(S.pad[k].at||0)>=LIVE+5000);
  for(const k of free){ try{ const r=ref('snow/pad/'+k); await r.set({uid:S.uid,n:S.name,look:lk,at:TS(),j:TS()}); r.onDisconnect().remove(); S.pad[k]={uid:S.uid,n:S.name,look:lk,at:t,j:t}; return true; }catch(e){ /* 다른 친구가 먼저 앉았어요 → 다음 자리 */ } }
  return false; }
function num(v,a){ v=Number(v); return isFinite(v)?Math.max(-a,Math.min(a,Math.round(v*100)/100)):0; }
async function call(b){ await init(); const t=now(), op=String(b.op||'poll'), ack=Math.floor(Number(b.ack)||0), lk=lkStr(b.lk);
  if(op==='sync'){ if(!gameOn(t)) return viewWait(t);
    const pl=plArr(), slot=pl.findIndex(x=>x&&x.u===S.uid); if(slot<0) return viewPlay(t,ack);
    const s=b.s||{}, P={x:num(s.x,59),z:num(s.z,59),r:num(s.r,7),h:Math.max(0,Math.min(3,Math.floor(+s.h||0))),f:Math.max(0,Math.min(2500,Math.floor(+s.f||0))),sh:Math.max(0,Math.min(7500,Math.floor(+s.sh||0))),t:TS()};
    if(s.ai&&s.ai.length) P.ai=JSON.stringify(s.ai.slice(0,8).map(a=>[num(a[0],59),num(a[1],59),num(a[2],7),Math.floor(+a[3]||0),Math.floor(+a[4]||0)])).slice(0,400);
    if(s.mo&&s.mo.length) P.mo=JSON.stringify(s.mo.slice(0,3).map(m=>[Math.floor(+m[0]||0),Math.floor(+m[1]||0),num(m[2],59),num(m[3],59)])).slice(0,200);
    ref('snow/games/'+S.gid+'/pos/'+S.uid).set(P).catch(()=>{});
    S.pos[S.uid]=Object.assign({},P,{t});
    (b.ev||[]).slice(0,10).forEach(e=>{ if(!e) return; const k=String(e.k||''); if(!/^[thm]$/.test(k)) return;
      /* 규칙에서 자리 번호로 길을 찾으려고 by·f·to 는 글자로 보내요 */
      const x={k,w:S.uid,by:String(slot),f:String(Math.floor(+e.f||0)),t:TS()};
      if(k==='t'){ x.to=typeof e.to==='string'?String(e.to).slice(0,5):String(Math.floor(+e.to||0)); x.g=e.g?1:0; }
      if(k==='h'){ x.to=String(Math.floor(+e.to||0)); x.p=e.p===2?2:1; }
      if(k==='m'){ x.id=Math.floor(+e.id||0); x.p=3; }
      ref('snow/games/'+S.gid+'/ev').push(x).catch(()=>{}); });
    return viewPlay(t,ack); }
  if(gameOn(t)) return viewPlay(t,ack);
  /* 지난 판 치우기: 끝난 지 15초 넘은 판은 지워요 */
  if(S.gid&&S.meta&&t>S.meta.end+GRACE){ ref('snow/games/'+S.gid).remove().catch(()=>{}); }
  let mk=mine();
  if(op==='leave'){ if(mk){ ref('snow/pad/'+mk).onDisconnect().cancel(); await ref('snow/pad/'+mk).remove().catch(()=>{}); delete S.pad[mk]; } return viewWait(t); }
  if(op==='join'&&!mk){ if(!(await takeSlot(t,lk))) return viewWait(t,{full:1}); mk=mine(); }
  if(mk&&(op==='poll'||op==='join')){ ref('snow/pad/'+mk).update({at:TS(),look:lk}).catch(()=>{}); S.pad[mk].at=t; }
  const L=padList(t), amHost=L.length&&L[0].uid===S.uid;
  if(amHost&&b.mode&&op!=='start'){ const mode=b.mode==='team'?'team':'ffa', lv=b.lv==='normal'?'normal':'easy', key=mk+mode+lv;
    if(S.ctlSent!==key||!S.ctl||S.ctl.mode!==mode||S.ctl.lv!==lv){ S.ctlSent=key; ref('snow/pad/ctl').set({slot:mk,mode,lv}).catch(()=>{ S.ctlSent=''; }); S.ctl={slot:mk,mode,lv}; } }
  if(op==='start'){ if(!amHost) throw err('판장만 시작할 수 있어요','sn_host'); if(L.length<2) throw err('친구가 한 명 더 와야 시작할 수 있어요','sn_few');
    const mode=b.mode==='team'?'team':'ffa', lv=b.lv==='normal'?'normal':'easy', n=L.length, g='g'+t.toString(36)+Math.random().toString(36).slice(2,6), pl={};
    L.forEach((x,i)=>{ pl[i]={u:x.uid,n:String(x.n||'친구').slice(0,12),lk:x.look||'{}'}; });
    await ref('snow/pad/ctl').set({slot:mk,mode,lv,game:g});
    const meta={host:S.uid,mode,lv,t0:t+LEAD,end:t+LEAD+DUR,seed:Math.floor(Math.random()*1000),ai:mode==='team'?Math.max(3,n):Math.max(0,8-n),pl};
    await ref('snow/games/'+g+'/meta').set(meta);
    S.ctl={slot:mk,mode,lv,game:g}; watch(g); S.meta=meta; return viewPlay(t,0); }
  return viewWait(t); }
window.SNFB={on:()=>/[?&]fb=1/.test(location.search),init,call,setName:n=>{ S.name=String(n||'친구').trim().slice(0,12)||'친구'; },_S:S};
})();
