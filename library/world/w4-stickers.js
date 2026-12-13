/* 달빛 숲속 도서관 4.0 · 응원 스티커 (이모지 대신 직접 그린 그림 + 한 마디)
   W4STK.list : 스티커 목록 / W4STK.url(k) : 버튼용 그림 / W4STK.sprite(k) : 머리 위에 뜨는 3D 스티커 */
const W4STK=(()=>{
  const list=[
    {k:'heart',w:'좋아해',c:'#F27A8A'},{k:'star',w:'최고야',c:'#F2C14E'},{k:'flower',w:'예뻐',c:'#F59AC4'},{k:'flame',w:'힘내',c:'#F2884A'},
    {k:'smile',w:'히히',c:'#F7D46B'},{k:'crown',w:'대단해',c:'#E8B84A'},{k:'sparkle',w:'반짝',c:'#7FC8E8'},{k:'moon',w:'잘했어',c:'#B5A5D9'} ];
  const by={}; list.forEach(s=>by[s.k]=s);
  const INK='#4A3428';
  function shape(g,k,c){ g.fillStyle=c; g.strokeStyle=INK; g.lineWidth=5; g.lineJoin='round'; g.beginPath();
    if(k==='heart'){ g.moveTo(64,100); g.bezierCurveTo(20,72,18,34,44,30); g.bezierCurveTo(56,28,62,38,64,44); g.bezierCurveTo(66,38,72,28,84,30); g.bezierCurveTo(110,34,108,72,64,100); }
    else if(k==='star'){ for(let i=0;i<10;i++){ const r=i%2?20:44, a=-Math.PI/2+i*Math.PI/5; g.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r); } g.closePath(); }
    else if(k==='flower'){ for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; g.moveTo(64+Math.cos(a)*24+17,64+Math.sin(a)*24); g.arc(64+Math.cos(a)*24,64+Math.sin(a)*24,17,0,Math.PI*2); } g.fill(); g.stroke(); g.beginPath(); g.fillStyle='#FFE07A'; g.arc(64,64,13,0,Math.PI*2); }
    else if(k==='flame'){ g.moveTo(64,22); g.bezierCurveTo(78,44,98,56,94,80); g.bezierCurveTo(90,100,74,108,64,108); g.bezierCurveTo(48,108,34,98,34,80); g.bezierCurveTo(34,64,46,58,50,46); g.bezierCurveTo(54,58,60,60,62,64); g.bezierCurveTo(66,50,60,36,64,22); g.fill(); g.stroke(); g.beginPath(); g.fillStyle='#FFE07A'; g.moveTo(64,72); g.bezierCurveTo(74,82,78,92,64,100); g.bezierCurveTo(52,94,54,82,64,72); }
    else if(k==='smile'){ g.arc(64,64,40,0,Math.PI*2); g.fill(); g.stroke(); g.beginPath(); g.fillStyle=INK; g.arc(50,56,5,0,Math.PI*2); g.arc(78,56,5,0,Math.PI*2); g.fill(); g.beginPath(); g.lineWidth=5; g.arc(64,66,18,.2,Math.PI-.2); g.stroke(); g.beginPath(); g.fillStyle='rgba(242,122,138,.6)'; g.arc(42,72,7,0,7); g.arc(86,72,7,0,7); g.fill(); return; }
    else if(k==='crown'){ g.moveTo(26,92); g.lineTo(30,42); g.lineTo(48,64); g.lineTo(64,32); g.lineTo(80,64); g.lineTo(98,42); g.lineTo(102,92); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.fillStyle='#F27A8A'; g.arc(64,78,7,0,7); g.fill(); g.stroke(); g.beginPath(); g.fillStyle='#7FC8E8'; g.arc(42,80,5,0,7); g.arc(86,80,5,0,7); }
    else if(k==='sparkle'){ const st=(x,y,r)=>{ g.moveTo(x,y-r); g.quadraticCurveTo(x,y,x+r,y); g.quadraticCurveTo(x,y,x,y+r); g.quadraticCurveTo(x,y,x-r,y); g.quadraticCurveTo(x,y,x,y-r); }; st(58,66,38); g.fill(); g.stroke(); g.beginPath(); st(96,34,16); }
    else if(k==='moon'){ g.arc(60,64,40,Math.PI*.35,Math.PI*1.65,false); g.bezierCurveTo(70,40,70,88,84,98); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.fillStyle='#FFE07A'; for(let i=0;i<10;i++){ const r=i%2?5:12, a=-Math.PI/2+i*Math.PI/5; g.lineTo(98+Math.cos(a)*r,40+Math.sin(a)*r); } g.closePath(); }
    g.fill(); g.stroke(); }
  function draw(g,k,S,word){ const s=by[k]||list[0]; g.save(); g.scale(S/128,S/128);
    // 스티커 테두리 (흰 오려낸 자국)
    g.save(); g.shadowColor='rgba(0,0,0,.25)'; g.shadowBlur=6; g.shadowOffsetY=3; g.strokeStyle='#FFFFFF'; g.lineWidth=16; g.lineJoin='round';
    const tmp=document.createElement('canvas'); tmp.width=tmp.height=128; const t=tmp.getContext('2d'); shape(t,k,s.c);
    g.drawImage(tmp,0,0); g.restore(); shape(g,k,s.c); g.restore();
    if(word){ g.font=`700 ${Math.round(S*.17)}px "Gowun Dodum", sans-serif`; g.textAlign='center'; g.lineWidth=S*.06; g.strokeStyle='#FFFFFF'; g.fillStyle=INK; g.strokeText(s.w,S/2,S*.97); g.fillText(s.w,S/2,S*.97); } }
  const cache={};
  function url(k){ if(cache[k]) return cache[k]; const c=document.createElement('canvas'); c.width=c.height=128; draw(c.getContext('2d'),k,128,false); return cache[k]=c.toDataURL(); }
  function sprite(k){ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.translate(0,-14); draw(g,k,256,true); const t=new THREE.CanvasTexture(c);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false})); sp.scale.set(.95,.95,1); sp.renderOrder=9; return sp; }
  return {list,by,url,sprite,draw};
})();
