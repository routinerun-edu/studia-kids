/* 수학 문제 만들기 (학년·단원별). 부를 때마다 숫자가 새로 바뀌어서 같은 문제를 외울 수 없어요.
   QB.mgen.make(학년, 개수) → [{gr,t,q,a,o,ex}] · QB.mgen.units[학년] = 단원 이름 목록
   새 단원을 넣으려면 U[학년]에 [단원 이름, 함수] 한 줄을 더하면 돼요. 함수는 [문제, 정답, 오답 목록(없으면 자동), 풀이]를 돌려줘요. */
window.QB=window.QB||{};(function(){
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), P=a=>a[R(0,a.length-1)];
const RC=d=>{ let n; do{ n=R(1,d-1); }while(gcd(n,d)!==1); return n; }; /* d와 서로소인 분자 */
const gcd=(a,b)=>b?gcd(b,a%b):a, lcm=(a,b)=>a/gcd(a,b)*b;
const fr=(n,d)=>{ const g=gcd(Math.abs(n),d); n/=g; d/=g; if(d===1) return String(n); if(n>d){ const w=Math.floor(n/d), r=n%d; return `${w}과 ${r}/${d}`; } return `${n}/${d}`; };
const frI=(n,d)=>{ const g=gcd(Math.abs(n),d); n/=g; d/=g; return d===1?String(n):`${n}/${d}`; };
const r1=x=>Math.round(x*10)/10, r2=x=>Math.round(x*100)/100, r3=x=>Math.round(x*1000)/1000;
const ko=n=>n.toLocaleString('ko-KR');
const wa=n=>/[2459]$/.test(String(n))?'와':'과';
/* 받침 따라 을/를, 이/가 (숫자는 읽는 소리로: 2·4·5·9는 받침 없음, 분수는 분자를 마지막에 읽어요) */
const bat=w=>{ w=String(w); if(/\d/.test(w.slice(-1))||w.includes('/')){ const n=w.includes('/')?w.split('/')[0]:w; return !/[2459]$/.test(n); } const c=w.charCodeAt(w.length-1); return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0; };
const eul=w=>bat(w)?'을':'를', ga=w=>bat(w)?'이':'가', nun=w=>bat(w)?'은':'는';
const NAMES=['하늘','도토리','별곰','바람','이슬','해솔','다온','봄이'];
const THINGS=[['사탕','개'],['구슬','개'],['연필','자루'],['색종이','장'],['딱지','장'],['도토리','개'],['스티커','장'],['쿠키','개']];
const T=()=>P(THINGS), N=()=>P(NAMES);
/* 숫자 정답의 오답 만들기 */
function nd(ans){ const s=String(ans); const dec=s.includes('.')?s.split('.')[1].length:0; const st=dec?Math.pow(10,-dec):1, rd=x=>dec?Math.round(x*Math.pow(10,dec))/Math.pow(10,dec):Math.round(x);
  const c=[ans+st,ans-st,ans+2*st,ans-2*st,ans+10*st,ans-10*st,ans*10,ans/10,ans+5*st,ans+3*st].map(rd).filter(v=>v>=0&&v!==ans&&isFinite(v));
  const S=[]; c.sort(()=>Math.random()-.5).forEach(v=>{ const t=String(v); if(!S.includes(t)&&t!==String(ans)&&S.length<3) S.push(t); }); let k=4; while(S.length<3) S.push(String(rd(ans+(k++)*st))); return S; }
const U={
1:[
 ['9까지의 수',()=>{ const n=R(2,8); return P([[`${n}보다 1 큰 수는?`,n+1],[`${n}보다 1 작은 수는?`,n-1],[`${n}과 ${n+2} 사이에 있는 수는?`,n+1]]); }],
 ['모으기와 가르기',()=>{ const t=R(5,10), a=R(1,t-1); return [`${t}${eul(String(t))} ${a}${wa(a)} □로 가를 수 있어요. □는?`,t-a,null,`${a} + ${t-a} = ${t}`]; }],
 ['10 만들기',()=>{ const a=R(1,9); return [`${a}${wa(a)} 더해서 10이 되는 수는?`,10-a,null,`${a} + ${10-a} = 10`]; }],
 ['한 자리 수 덧셈',()=>{ const a=R(1,8),b=R(1,9-a); return [`${a} + ${b} = ?`,a+b]; }],
 ['한 자리 수 뺄셈',()=>{ const a=R(3,9),b=R(1,a); return [`${a} - ${b} = ?`,a-b]; }],
 ['덧셈 이야기',()=>{ const [t,u]=T(), a=R(2,7),b=R(2,9-a<2?2:9-a); const nm=N(); return [`${nm}${nun(nm)} ${t} ${a}${u}${ga(u)} 있었는데 ${b}${u}${eul(u)} 더 받았어요. 모두 몇 ${u}일까요?`,a+b,null,`${a} + ${b} = ${a+b}`]; }],
 ['뺄셈 이야기',()=>{ const [t,u]=T(), a=R(5,9),b=R(1,a-1); return [`${t} ${a}${u} 중에서 ${b}${u}${eul(u)} 나눠 주었어요. 남은 것은 몇 ${u}일까요?`,a-b,null,`${a} - ${b} = ${a-b}`]; }],
 ['50까지의 수',()=>{ const t=R(1,4),o=R(1,9); return [`10개씩 묶음 ${t}개와 낱개 ${o}개는 얼마일까요?`,t*10+o]; }],
 ['100까지의 수',()=>{ const n=R(51,98); return P([[`${n}보다 1 큰 수는?`,n+1],[`${n}보다 10 큰 수는?`,n+10>100?n-10:n+10],[`${n}의 10개씩 묶음은 몇 개일까요?`,Math.floor(n/10)]]); }],
 ['두 자리 수 덧셈 (받아올림 없음)',()=>{ const a=R(1,7)*10+R(0,4),b=R(1,2)*10+R(0,5); return [`${a} + ${b} = ?`,a+b]; }],
 ['두 자리 수 뺄셈 (받아내림 없음)',()=>{ const a=R(4,9)*10+R(5,9),b=R(1,3)*10+R(0,5); return [`${a} - ${b} = ?`,a-b]; }],
 ['세 수의 덧셈',()=>{ const a=R(1,5),b=R(1,4),c=R(1,9-a-b>0?9-a-b:1); return [`${a} + ${b} + ${c} = ?`,a+b+c]; }]],
2:[
 ['세 자리 수',()=>{ const h=R(1,9),t=R(0,9),o=R(0,9); return P([[`100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는?`,h*100+t*10+o],[`${h*100+t*10+o}에서 십의 자리 숫자는?`,t]]); }],
 ['뛰어 세기',()=>{ const s=R(1,8)*100+R(0,9)*10, k=P([10,100]); return [`${s}부터 ${k}씩 3번 뛰어 센 수는?`,s+3*k]; }],
 ['받아올림 있는 덧셈',()=>{ const a=R(1,6)*10+R(5,9), b=R(1,2)*10+R(10-(a%10),9); return [`${a} + ${b} = ?`,a+b]; }],
 ['받아내림 있는 뺄셈',()=>{ const a=R(4,9)*10+R(0,4), b=R(1,3)*10+R(5,9); return [`${a} - ${b} = ?`,a-b]; }],
 ['곱셈구구',()=>{ const a=R(2,9),b=R(1,9); return [`${a} × ${b} = ?`,a*b]; }],
 ['곱셈 이야기',()=>{ const [t,u]=T(), a=R(2,9),b=R(2,9); return [`${t}${eul(t)} 한 봉지에 ${a}${u}씩 ${b}봉지 샀어요. 모두 몇 ${u}일까요?`,a*b,null,`${a} × ${b} = ${a*b}`]; }],
 ['길이 재기',()=>{ const m=R(1,5),c=R(5,95); return P([[`${m} m ${c} cm는 몇 cm일까요?`,m*100+c],[`${m*100+c} cm는 몇 m 몇 cm일까요?`,`${m} m ${c} cm`,[`${m+1} m ${c} cm`,`${m} m ${(c+10)%100} cm`,`${m*10} m ${c} cm`]]]); }],
 ['시각과 시간',()=>{ const h=R(1,11),m=R(1,11)*5; return P([[`${h}시 ${m}분에서 30분 뒤는 몇 시 몇 분일까요?`,m+30>=60?`${h+1}시 ${m-30}분`:`${h}시 ${m+30}분`,null],[`1시간 ${m}분은 몇 분일까요?`,60+m],[`${h}시 ${m}분에서 1시간 뒤는?`,`${h+1}시 ${m}분`,[`${h}시 ${m+1>59?m:m+1}분`,`${h+2}시 ${m}분`,`${h-1<1?12:h-1}시 ${m}분`]]]); }],
 ['네 자리 수',()=>{ const n=R(1001,9989); return P([[`${n}에서 천의 자리 숫자는?`,Math.floor(n/1000)],[`1000이 ${Math.floor(n/1000)}개, 100이 ${Math.floor(n/100)%10}개, 10이 ${Math.floor(n/10)%10}개, 1이 ${n%10}개인 수는?`,n]]); }],
 ['덧셈과 뺄셈의 관계',()=>{ const a=R(12,49),b=R(11,49); return [`□ - ${b} = ${a}에서 □는?`,a+b,null,`□ = ${a} + ${b}`]; }]],
3:[
 ['세 자리 수의 덧셈',()=>{ const a=R(156,589),b=R(167,399); return [`${a} + ${b} = ?`,a+b]; }],
 ['세 자리 수의 뺄셈',()=>{ const a=R(512,953),b=R(168,a-100); return [`${a} - ${b} = ?`,a-b]; }],
 ['나눗셈',()=>{ const b=R(2,9),q=R(2,9); return P([[`${b*q} ÷ ${b} = ?`,q],[`${q*b}개를 ${b}명이 똑같이 나누면 한 명에 몇 개일까요?`,q,null,`${q*b} ÷ ${b} = ${q}`]]); }],
 ['곱셈 (두 자리 × 한 자리)',()=>{ const a=R(12,89),b=R(2,9); return [`${a} × ${b} = ?`,a*b]; }],
 ['곱셈 (두 자리 × 두 자리)',()=>{ const a=R(12,49),b=R(11,39); return [`${a} × ${b} = ?`,a*b]; }],
 ['나머지가 있는 나눗셈',()=>{ const b=R(3,9),q=R(3,12),r=R(1,b-1); return [`${b*q+r} ÷ ${b}의 몫은?`,q,null,`${b*q+r} = ${b} × ${q} + ${r}`]; }],
 ['길이 (mm·km)',()=>{ const c=R(2,19),mm=R(1,9),k=R(1,9),m=R(100,950); return P([[`${c} cm ${mm} mm는 몇 mm일까요?`,c*10+mm],[`${k} km ${m} m는 몇 m일까요?`,k*1000+m]]); }],
 ['시간 (초)',()=>{ const m=R(1,4),s=R(5,55); return P([[`${m}분 ${s}초는 몇 초일까요?`,m*60+s],[`${m*60+s}초는 몇 분 몇 초일까요?`,`${m}분 ${s}초`,[`${m+1}분 ${s}초`,`${m}분 ${(s+10)%60}초`,`${m*60}분 ${s}초`]]]); }],
 ['분수 (부분과 전체)',()=>{ const d=R(3,9),n=R(1,d-1); return [`피자를 똑같이 ${d}조각으로 나눈 것 중 ${n}조각은 전체의 얼마일까요?`,`${n}/${d}`,[`${d}/${n}`,`${n}/${d+1}`,`${d-n}/${d}`].filter(x=>x!==`${n}/${d}`)]; }],
 ['단위분수 크기 비교',()=>{ let a=R(2,9),b=R(2,9); while(a===b) b=R(2,9); return [`1/${a}과 1/${b} 중 더 큰 수는?`,`1/${Math.min(a,b)}`,[`1/${Math.max(a,b)}`,'두 수가 같다',`1/${a+b}`],`분모가 작을수록 단위분수는 커요.`]; }],
 ['소수 (0.1)',()=>{ const n=R(11,99); return P([[`0.1이 ${n}개인 수는?`,r1(n/10)],[`${(n/10).toFixed(1)}은 0.1이 몇 개일까요?`,n]]); }],
 ['들이와 무게',()=>{ const l=R(1,5),ml=R(100,900),k=R(1,5),g=R(100,900); return P([[`${l} L ${ml} mL는 몇 mL일까요?`,l*1000+ml],[`${k} kg ${g} g은 몇 g일까요?`,k*1000+g]]); }],
 ['원',()=>{ const r=R(2,15); return P([[`반지름이 ${r} cm인 원의 지름은 몇 cm일까요?`,r*2],[`지름이 ${r*2} cm인 원의 반지름은 몇 cm일까요?`,r]]); }]],
4:[
 ['큰 수',()=>{ const a=R(1,9),b=R(1,9); return P([[`10000이 ${a}개, 1000이 ${b}개인 수는?`,a*10000+b*1000],[`1억은 1000만이 몇 개인 수일까요?`,10],[`${a}만 ${b}천을 수로 쓰면?`,a*10000+b*1000]]); }],
 ['각도',()=>{ const a=R(25,80)/5*5|0, b=R(20,70); return P([[`삼각형의 두 각이 ${a}°와 ${b}°일 때 나머지 한 각은?`,180-a-b],[`사각형의 세 각이 90°, ${a+20}°, ${b+40}°일 때 나머지 한 각은?`,360-90-(a+20)-(b+40)],[`${a+b}° + ${a}° = ?`,2*a+b]]); }],
 ['곱셈 (세 자리 × 두 자리)',()=>{ const a=R(123,789),b=R(12,49); return [`${a} × ${b} = ?`,a*b]; }],
 ['나눗셈 (두 자리 수로 나누기)',()=>{ const b=R(12,39),q=R(3,29); return [`${b*q} ÷ ${b} = ?`,q]; }],
 ['나머지 구하기',()=>{ const b=R(12,29),q=R(4,19),r=R(1,b-1); return [`${b*q+r} ÷ ${b}의 나머지는?`,r,null,`${b*q+r} = ${b} × ${q} + ${r}`]; }],
 ['분모가 같은 분수의 덧셈',()=>{ const d=R(5,12),a=R(1,d-2),b=R(1,d-1-a); return [`${a}/${d} + ${b}/${d} = ?`,`${a+b}/${d}`,[`${a+b}/${d*2}`,`${a*b}/${d}`,`${Math.abs(a-b)||a+b+1}/${d}`]]; }],
 ['분모가 같은 분수의 뺄셈',()=>{ const d=R(5,12),a=R(3,d-1),b=R(1,a-1); return [`${a}/${d} - ${b}/${d} = ?`,`${a-b}/${d}`,[`${a-b}/0`,`${a+b}/${d}`,`${a-b+1}/${d}`].map(x=>x.replace('/0','/'+(d+1)))]; }],
 ['소수의 덧셈',()=>{ const a=R(101,899),b=R(101,899); return [`${(a/100).toFixed(2)} + ${(b/100).toFixed(2)} = ?`,r2((a+b)/100)]; }],
 ['소수의 뺄셈',()=>{ const a=R(300,999),b=R(101,a-50); return [`${(a/100).toFixed(2)} - ${(b/100).toFixed(2)} = ?`,r2((a-b)/100)]; }],
 ['다각형',()=>P([['정육각형의 변은 몇 개일까요?',6],['정팔각형의 꼭짓점은 몇 개일까요?',8],['사각형의 대각선은 몇 개일까요?',2],['오각형의 대각선은 모두 몇 개일까요?',5],['육각형의 대각선은 모두 몇 개일까요?',9]])],
 ['규칙 찾기',()=>{ const s=R(2,30),k=R(3,15); return [`${s}, ${s+k}, ${s+2*k}, ${s+3*k}, □ 에서 □는?`,s+4*k,null,`${k}씩 커지는 규칙이에요.`]; }],
 ['곱셈 이야기',()=>{ const p=R(12,48)*50, n=R(12,30); return [`한 권에 ${ko(p)}원인 공책을 ${n}권 사면 모두 얼마일까요?`,`${ko(p*n)}원`,[`${ko(p*n+p)}원`,`${ko(p*n-p)}원`,`${ko(p*(n+10))}원`],`${ko(p)} × ${n} = ${ko(p*n)}`]; }]],
5:[
 ['자연수의 혼합 계산',()=>{ const a=R(10,40),b=R(2,9),c=R(2,9),d=R(2,6); return P([[`${a} + ${b} × ${c} = ?`,a+b*c,null,'곱셈을 먼저 계산해요.'],[`(${a} - ${b}) × ${d} = ?`,(a-b)*d,null,'괄호 안을 먼저 계산해요.'],[`${a} - ${d*c} ÷ ${d} + ${b} = ?`,a-c+b,null,'나눗셈을 먼저 계산해요.']]); }],
 ['약수와 배수',()=>{ const n=P([12,18,20,24,30,36,16,28]), k=R(3,9); const f=[...Array(n).keys()].map(i=>i+1).filter(i=>n%i===0); return Math.random()<.5?[`${n}의 약수는 모두 몇 개일까요?`,f.length,null,`${n}의 약수: ${f.join(', ')}`]:[`${k}의 배수 중 가장 작은 두 자리 수는?`,Math.ceil(10/k)*k]; }],
 ['최대공약수',()=>{ const g=R(2,9),p=P([[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[2,7],[3,7]]); return [`${g*p[0]}${wa(g*p[0])} ${g*p[1]}의 최대공약수는?`,g]; }],
 ['최소공배수',()=>{ const p=P([[4,6],[6,8],[4,10],[6,9],[8,12],[3,4],[5,6],[6,10],[9,12],[10,15]]); return [`${p[0]}${wa(p[0])} ${p[1]}의 최소공배수는?`,lcm(p[0],p[1])]; }],
 ['약분',()=>{ const d=P([3,4,5,7,8,9]),n=R(1,d-1),k=R(2,6); if(gcd(n,d)>1) return [`${2*k}/${3*k}${eul(`${2*k}/${3*k}`)} 기약분수로 나타내면?`,'2/3',[`${k}/${3*k}`,'1/3','3/2']]; return [`${n*k}/${d*k}${eul(`${n*k}/${d*k}`)} 기약분수로 나타내면?`,`${n}/${d}`,[`${n}/${d*k}`,`${n*k}/${d}`,`${d}/${n}`].filter(x=>x!==`${n}/${d}`)]; }],
 ['분모가 다른 분수의 덧셈',()=>{ const p=P([[2,3],[3,4],[2,5],[4,6],[3,5],[4,5],[2,7],[6,8]]); const a=RC(p[0]),b=RC(p[1]); const n=a*p[1]+b*p[0], d=p[0]*p[1]; const ans=fr(n,d); return [`${a}/${p[0]} + ${b}/${p[1]} = ? (기약분수로)`,ans,[`${a+b}/${p[0]+p[1]}`,fr(n+1,d),fr(n,d+1)].filter(x=>x!==ans),`통분하면 ${a*p[1]}/${d} + ${b*p[0]}/${d} = ${n}/${d} → ${ans}`]; }],
 ['분모가 다른 분수의 뺄셈',()=>{ const p=P([[2,3],[3,4],[2,5],[3,5],[4,5],[2,7],[4,6]]); const a=RC(p[0]),b=RC(p[1]); let n=a*p[1]-b*p[0]; const d=p[0]*p[1]; if(n<=0) return [`${p[0]-1}/${p[0]} - ${1}/${d} = ? (기약분수로)`,fr((p[0]-1)*p[1]-1,d),[fr((p[0]-1)*p[1]-1+1,d),`${p[0]-2}/${d-p[0]}`,fr((p[0]-1)*p[1],d+1)]]; const ans=fr(n,d); return [`${a}/${p[0]} - ${b}/${p[1]} = ? (기약분수로)`,ans,[`${Math.abs(a-b)}/${Math.abs(p[0]-p[1])||1}`,fr(n+1,d),fr(n,d+1)].filter(x=>x!==ans),`통분하면 ${a*p[1]}/${d} - ${b*p[0]}/${d} = ${n}/${d} → ${ans}`]; }],
 ['다각형의 둘레',()=>{ const a=R(3,15),b=R(3,15),k=P([5,6,8]); return P([[`가로 ${a} cm, 세로 ${b} cm인 직사각형의 둘레는 몇 cm일까요?`,2*(a+b)],[`한 변이 ${a} cm인 정${['','','','','','오','육','','팔'][k]}각형의 둘레는 몇 cm일까요?`,a*k]]); }],
 ['넓이',()=>{ const a=R(3,15),b=R(2,12); return P([[`가로 ${a} cm, 세로 ${b} cm인 직사각형의 넓이는 몇 cm²일까요?`,a*b],[`밑변 ${a*2} cm, 높이 ${b} cm인 삼각형의 넓이는 몇 cm²일까요?`,a*b,null,'삼각형 넓이 = 밑변 × 높이 ÷ 2'],[`밑변 ${a} cm, 높이 ${b} cm인 평행사변형의 넓이는 몇 cm²일까요?`,a*b]]); }],
 ['어림하기 (올림·버림·반올림)',()=>{ const n=R(1013,9987); const m=P(['올림','버림','반올림']), u=P([10,100]); const ans=m==='올림'?Math.ceil(n/u)*u:m==='버림'?Math.floor(n/u)*u:Math.round(n/u)*u; const alt=[Math.ceil(n/u)*u,Math.floor(n/u)*u,Math.round(n/u)*u+u,Math.floor(n/u)*u-u].map(String).filter((x,i,a)=>x!==String(ans)&&a.indexOf(x)===i).slice(0,3); return [`${n}${eul(String(n))} ${u===10?'십':'백'}의 자리까지 ${m}하면?`,ans,alt]; }],
 ['수의 범위',()=>{ const a=R(10,40); return P([[`${a} 이상 ${a+5} 이하인 자연수는 모두 몇 개일까요?`,6],[`${a} 초과 ${a+5} 미만인 자연수는 모두 몇 개일까요?`,4],[`${a} 이상 ${a+5} 미만인 자연수는 모두 몇 개일까요?`,5]]); }],
 ['분수의 곱셈',()=>{ const d=R(3,9),n=R(1,d-1),k=R(2,6); return P([[`${n}/${d} × ${d*k} = ?`,n*k],[`${frI(n,d)} × ${frI(1,2)} = ? (기약분수로)`,frI(n,d*2),[frI(n*2,d),frI(n+1,d*2),frI(n,d+2)]]]); }],
 ['소수의 곱셈',()=>{ const a=R(11,99),b=R(2,9),c=R(2,9); return P([[`${(a/10).toFixed(1)} × ${b} = ?`,r1(a*b/10)],[`${(a/100).toFixed(2)} × 10 = ?`,r2(a/10)],[`0.${b} × 0.${c} = ?`,r2(b*c/100)]]); }],
 ['평균',()=>{ const m=R(5,20), d=[R(-3,3),R(-3,3)]; const v=[m+d[0],m+d[1],m-d[0]-d[1]]; if(v.some(x=>x<1)) return ['4, 6, 8의 평균은?',6]; return [`${v.join(', ')}의 평균은?`,m,null,`(${v.join(' + ')}) ÷ 3 = ${m}`]; }]],
6:[
 ['분수의 나눗셈',()=>{ const d=R(3,9),n=R(1,d-1),k=R(2,5); return P([[`${n*k}/${d} ÷ ${k} = ?`,frI(n,d),[frI(n*k*k,d),frI(n,d*k),frI(n*k,d)].filter(x=>x!==frI(n,d))],[`${n}/${d} ÷ 1/${d} = ?`,n],[`${k} ÷ 1/${d} = ?`,k*d,null,`나누는 분수를 뒤집어 곱해요: ${k} × ${d}`]]); }],
 ['소수의 나눗셈',()=>{ const b=R(2,9),q=R(11,99); return P([[`${(b*q/10).toFixed(1)} ÷ ${b} = ?`,r1(q/10)],[`${(b*q/10).toFixed(1)} ÷ 0.${b} = ?`,q,null,'나누는 수와 나뉘는 수에 똑같이 10을 곱해요.']]); }],
 ['비와 비율',()=>{ const a=R(2,9),b=R(10,20); return P([[`${a} : ${b}에서 비교하는 양은?`,a,[String(b),String(a+b),String(b-a)]],[`20명 중 ${a}명이 안경을 썼어요. 안경 쓴 학생의 비율은 몇 %일까요?`,`${a*5}%`,[`${a}%`,`${a*10}%`,`${100-a*5}%`]],[`${b*5}의 ${a*10}%는?`,r1(b*5*a/10),null,`${b*5} × ${a*10}/100`]]); }],
 ['백분율 이야기',()=>{ const p=R(4,20)*500, s=P([10,20,25,30,50]); return [`${ko(p)}원짜리 물건을 ${s}% 할인하면 얼마일까요?`,`${ko(p*(100-s)/100)}원`,[`${ko(p*s/100)}원`,`${ko(p-s*10)}원`,`${ko(p*(100-s)/100+500)}원`],`${ko(p)} × ${(100-s)/100}`]; }],
 ['비례식',()=>{ const a=R(2,6),b=R(3,9),k=R(2,6); return [`${a} : ${b} = ${a*k} : □ 에서 □는?`,b*k,null,`내항의 곱 = 외항의 곱`]; }],
 ['비례배분',()=>{ const a=R(1,4),b=R(2,5),k=R(2,8); const t=(a+b)*k; return [`${t}개를 ${a} : ${b}로 나누면 앞의 몫은 몇 개일까요?`,a*k,null,`${t} × ${a}/${a+b} = ${a*k}`]; }],
 ['원의 둘레 (원주율 3.14)',()=>{ const d=R(2,20); return [`지름이 ${d} cm인 원의 둘레는 몇 cm일까요? (원주율 3.14)`,r2(d*3.14)]; }],
 ['원의 넓이 (원주율 3.14)',()=>{ const r=R(2,10); return [`반지름이 ${r} cm인 원의 넓이는 몇 cm²일까요? (원주율 3.14)`,r2(r*r*3.14),null,`${r} × ${r} × 3.14`]; }],
 ['직육면체의 부피',()=>{ const a=R(2,9),b=R(2,9),c=R(2,9); return P([[`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 부피는 몇 cm³일까요?`,a*b*c],[`한 모서리가 ${a} cm인 정육면체의 부피는 몇 cm³일까요?`,a*a*a]]); }],
 ['직육면체의 겉넓이',()=>{ const a=R(2,9); return [`한 모서리가 ${a} cm인 정육면체의 겉넓이는 몇 cm²일까요?`,6*a*a,null,`${a} × ${a} × 6`]; }],
 ['각기둥과 각뿔',()=>{ const n=R(3,8), nm=['','','','삼','사','오','육','칠','팔'][n]; return P([[`${nm}각기둥의 꼭짓점은 몇 개일까요?`,2*n],[`${nm}각기둥의 모서리는 몇 개일까요?`,3*n],[`${nm}각뿔의 꼭짓점은 몇 개일까요?`,n+1],[`${nm}각뿔의 면은 몇 개일까요?`,n+1]]); }],
 ['속력',()=>{ const v=R(3,9)*10,h=R(2,5); return [`한 시간에 ${v} km를 가는 버스가 ${h}시간 동안 가는 거리는 몇 km일까요?`,v*h]; }]]};
function one(gr){ const L=U[gr]; for(let t=0;t<6;t++){ const [nm,f]=P(L); let r; try{ r=f(); }catch(e){ continue; } if(!r||r[1]==null) continue; const a=String(r[1]); let o=r[2]?r[2].map(String):nd(Number(r[1]));
    o=o.filter((x,i)=>x!==a&&o.indexOf(x)===i&&!/NaN|undefined|Infinity/.test(x)); if(isNaN(Number(r[1]))===false) o=o.filter(x=>!(Number(x)<0)); let k=7; while(o.length<3&&!isNaN(Number(r[1]))&&k<40){ const add=String(Number(r[1])+(k++)); if(add!==a&&!o.includes(add)) o.push(add); }
    if(o.length<3) continue; return {gr,t:nm,q:r[0],a,o:[a,...o.slice(0,3)],ex:r[3]||'',gen:1}; } return null; }
QB.mgen={units:Object.fromEntries(Object.keys(U).map(g=>[g,U[g].map(x=>x[0])])),
  one,make(gr,n){ const out=[],seen=new Set(); let t=0; while(out.length<n&&t++<n*8){ const q=one(gr); if(q&&!seen.has(q.q)){ seen.add(q.q); out.push(q); } } return out; },
  unit(gr,name,n){ const L=U[gr].filter(x=>x[0]===name); if(!L.length) return []; const keep=U[gr]; U[gr]=L; const r=this.make(gr,n); U[gr]=keep; return r; }};
})();
