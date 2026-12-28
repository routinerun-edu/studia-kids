/* 도서관 가볍게 (12-28 '느려짐' 기록이 가장 많아서 마당부터, 사용자 '최적화 한번 해줘~'로 방·눈꽃 골짜기까지)
   모양은 그대로 두고, 움직이지 않는 물건을 같은 재질끼리 하나로 합쳐 그려요(그리는 횟수를 줄여요).
   - 처음 3초 동안 지켜보고 가만히 있는 것만 합쳐요. 합친 뒤에 원래 물건이 움직이거나 바뀌거나 사라지면 그 묶음만 바로 풀어요.
   - 원래 물건은 장면에 그대로 있고 그리지만 않아요(레이어 1). 그래서 물건을 누르거나 가림 막기(raycaster)를 쓸 때는 레이어 1도 켜야 해요.
   - 마당의 키 큰 건물·나무는 자기 그룹 안에서만 합쳐요(가림 막기에서 반투명해질 때 함께 바뀌게).
   - 그림자는 두 장면에 한 번만 다시 그려요. 라이트 버전은 나와 가까운 등불 4개만 비춰요. */
(function(){
function core(yard,{skip,before,occ}){
  const N=new Map(), U=[]; let list=[], state=0, t=0, cur=0, plan=null;
  const mat=m=>m.userData.m0||m.material;
  const snap=n=>{ const p=n.position,q=n.quaternion,s=n.scale; return [n.parent,n.visible,n.isMesh?mat(n):null,n.geometry||null,p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z]; };
  const same=(n,a)=>{ const p=n.position,q=n.quaternion,s=n.scale; return n.parent===a[0]&&n.visible===a[1]&&(!n.isMesh||mat(n)===a[2])&&(n.geometry||null)===a[3]&&p.x===a[4]&&p.y===a[5]&&p.z===a[6]&&q.x===a[7]&&q.y===a[8]&&q.z===a[9]&&q.w===a[10]&&s.x===a[11]&&s.y===a[12]&&s.z===a[13]; };
  const ok=m=>{ if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.renderOrder||m.layers.mask!==1) return false; const a=mat(m), g=m.geometry;
    if(!a||Array.isArray(a)||a.transparent||!a.visible||a.isShaderMaterial||!g||!g.attributes||!g.attributes.position||!g.attributes.normal||g.morphAttributes.position||g.drawRange.start||g.drawRange.count!==Infinity) return false;
    return g.attributes.position.count<9000&&(!a.map||!!g.attributes.uv)&&(!a.vertexColors||!!(g.attributes.color&&g.attributes.color.itemSize===3)); };
  function look(){ const S=new Set(skip()); list=[];
    const go=(n,root)=>{ if(S.has(n)||!n.visible||n.userData.npc||n.userData.mpId||n.userData.look||n.isSprite||n.isLight||n.isPoints||n.isLine) return; N.set(n,{a:snap(n),u:[],live:false}); if(ok(n)) list.push([n,root]); for(const c of n.children) go(c,root); };
    for(const c of yard.children) go(c,c); }
  const live=n=>{ for(let p=n;p&&p!==yard;p=p.parent){ const w=N.get(p); if(!w||w.live) return true; } return false; };
  function check(){ for(const [n,w] of N) if(!same(n,w.a)) w.live=true; }
  function group(){ const G=new Map(), tall=new Map(), bx=new THREE.Box3(), v=new THREE.Vector3();
    for(const [m,root] of list){ if(live(m)||m.matrixWorld.determinant()<=0) continue;
      if(!tall.has(root)){ bx.setFromObject(root).getSize(v); tall.set(root,occ&&Math.max(v.x,v.z)<=26&&v.y>=1.6); }
      const e=m.matrixWorld.elements, where=tall.get(root)?root.uuid:Math.floor(e[12]/20)+','+Math.floor(e[14]/20), key=where+'|'+mat(m).uuid+'|'+(m.castShadow?1:0)+(m.receiveShadow?1:0);
      let g=G.get(key); if(!g) G.set(key,g={host:tall.get(root)?root:yard,src:[]}); g.src.push(m); }
    return [...G.values()].filter(g=>g.src.length>1); }
  function bake(g){ const src=g.src.filter(m=>!live(m)&&same(m,N.get(m).a)); if(src.length<2) return; const a=mat(src[0]); g.host.updateMatrixWorld(true);
    let c=0; for(const m of src) c+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count;
    const P=new Float32Array(c*3), Q=new Float32Array(c*3), C=a.vertexColors?new Float32Array(c*3):null, V=a.map?new Float32Array(c*2):null, inv=g.host.matrixWorld.clone().invert(), M=new THREE.Matrix4(), NM=new THREE.Matrix3(), v=new THREE.Vector3(); let i=0;
    for(const m of src){ M.multiplyMatrices(inv,m.matrixWorld); NM.getNormalMatrix(M); const ge=m.geometry, p=ge.attributes.position, n=ge.attributes.normal, x=ge.index, col=ge.attributes.color, uv=ge.attributes.uv, cnt=x?x.count:p.count;
      for(let j=0;j<cnt;j++,i++){ const q=x?x.getX(j):j; v.fromBufferAttribute(p,q).applyMatrix4(M).toArray(P,i*3); v.fromBufferAttribute(n,q).applyMatrix3(NM).normalize().toArray(Q,i*3); if(C) v.fromBufferAttribute(col,q).toArray(C,i*3); if(V){ V[i*2]=uv.getX(q); V[i*2+1]=uv.getY(q); } } }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(P,3)); ge.setAttribute('normal',new THREE.BufferAttribute(Q,3)); if(C) ge.setAttribute('color',new THREE.BufferAttribute(C,3)); if(V) ge.setAttribute('uv',new THREE.BufferAttribute(V,2));
    const mesh=new THREE.Mesh(ge,a); mesh.castShadow=src[0].castShadow; mesh.receiveShadow=src[0].receiveShadow; mesh.raycast=()=>{}; mesh.matrixAutoUpdate=false; mesh.userData.fast=1; g.host.add(mesh); mesh.updateMatrixWorld(true);
    const u={mesh,src,on:true}; U.push(u); for(const m of src){ m.layers.set(1); m.matrixAutoUpdate=false; for(let p=m;p&&p!==yard;p=p.parent){ const w=N.get(p); if(w.u.indexOf(u)<0) w.u.push(u); } } }
  function undo(u){ if(!u.on) return; u.on=false; if(u.mesh.parent) u.mesh.parent.remove(u.mesh); u.mesh.geometry.dispose(); for(const m of u.src){ m.layers.set(0); m.matrixAutoUpdate=true; } }
  let nodes=[];
  function watch(n){ for(let i=0;i<n&&nodes.length;i++){ cur=(cur+1)%nodes.length; const [x,w]=nodes[cur]; if(!w.live&&!same(x,w.a)){ w.live=true; w.u.forEach(undo); } } }
  return { U, info:()=>({state,묶음:U.filter(u=>u.on).length,푼것:U.filter(u=>!u.on).length,합친물건:U.filter(u=>u.on).reduce((a,u)=>a+u.src.length,0)}),
    tick(dt){
      if(state===0){ look(); state=1; t=0; }
      else if(state===1){ const p=t; t+=dt; if(p<1.5&&t>=1.5) check(); if(t>=3){ check(); before(); yard.updateMatrixWorld(true); plan=group(); state=2; } }
      else if(state===2){ const s=performance.now(); while(plan.length){ bake(plan.pop()); if(performance.now()-s>6) break; } if(!plan.length){ plan=null; nodes=[...N].filter(([,w])=>w.u.length); state=3; } }
      else watch(120); } };
}
window.W4FAST=function(o){
  const {yard,R,me,lamps,lite,place,scene,lampOn}=o, C=new Map(); let k=0, lastPl='', lt=9;
  const pls=[]; yard.traverse(x=>{ if(x.isPointLight) pls.push(x); }); const v3=new THREE.Vector3();
  function lights(){ if(lite) pls.map(l=>[l.getWorldPosition(v3).distanceToSquared(me.position),l]).sort((a,b)=>a[0]-b[0]).forEach(([,l],i)=>{ l.visible=i<4; });
    else { const on=lampOn(); for(const l of lamps) if(l.visible!==on) l.visible=on; } }
  if(!lite) R.shadowMap.autoUpdate=false;
  return { get U(){ return C.get(yard).U; }, info:p=>{ const c=C.get(p?scene(p):yard); return c&&c.info(); },
    tick(dt){ const pl=place(), sc=scene(pl); k++; if(!lite&&(pl!==lastPl||k%2===0)) R.shadowMap.needsUpdate=true; lastPl=pl;
      if(pl==='yard'&&(lt+=dt)>.4){ lt=0; lights(); }
      let c=C.get(sc); if(!c) C.set(sc,c=core(sc,{skip:o.skip,before:pl==='yard'?o.before:()=>{},occ:pl==='yard'})); c.tick(dt); } };
};
})();
