// 3D 공통: 렌더러, 하늘, 색칠한 모양 합치기, 눈과 반짝이
import * as T from 'three';
import{clamp,rnd}from'./core.js';
export function view(S,far=900){
  const r=new T.WebGLRenderer({canvas:S.cv,antialias:true,powerPreference:'high-performance'});
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.5,far);
  const fit=()=>{const w=S.root.clientWidth,h=S.root.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?clamp(2*Math.atan(Math.tan(.5)*1/(w/h)*.72)*57.3,58,84):56;cam.updateProjectionMatrix()};
  fit();const ro=new ResizeObserver(fit);ro.observe(S.root);
  S.onend=()=>{ro.disconnect();sc.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(m=>{m.map?.dispose();m.dispose()})});r.dispose();r.forceContextLoss()};
  return{r,sc,cam};
}
const C=new T.Color();
// [geometry, color, matrix?] 여러 개를 한 덩어리로
export function merge(parts){const P=[],N=[],L=[];for(let[g,c,m]of parts){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);g.computeVertexNormals();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.set(c);for(let i=0;i<g.attributes.position.count;i++)L.push(C.r,C.g,C.b)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(L,3));return o}
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
export const lam=(o={})=>new T.MeshLambertMaterial({vertexColors:true,flatShading:true,...o});
export function glowTex(a='255,255,255'){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${a},1)`);g.addColorStop(.35,`rgba(${a},.45)`);g.addColorStop(1,`rgba(${a},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
export function Sky(sc){
  const u={top:{value:new T.Color()},hor:{value:new T.Color()},star:{value:0},aur:{value:0},t:{value:0},sunD:{value:new T.Vector3(0,.2,-1).normalize()},sunC:{value:new T.Color('#fff')},sunS:{value:.02}};
  const m=new T.Mesh(new T.SphereGeometry(800,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,
   vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunD,sunC;uniform float star,aur,t,sunS;
   float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
   void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));
    vec3 q=n*110.;vec3 g=floor(q);float s=h3(g);vec3 o=fract(q)-.5;c+=star*step(.985,s)*smoothstep(.34,.0,length(o))*(.5+.5*sin(t*2.+s*900.))*smoothstep(.03,.25,y);
    float a=atan(n.x,n.z),w=sin(a*3.+t*.12)*.06+sin(a*7.-t*.2)*.03;float b=smoothstep(.16+w,.2+w,y)*smoothstep(.62+w,.2+w,y)*(.55+.45*sin(a*46.+sin(a*9.+t)*3.));c+=aur*b*mix(vec3(.1,.85,.5),vec3(.5,.25,.9),smoothstep(.2,.55,y));
    float k=dot(n,sunD);c+=sunC*(smoothstep(1.-sunS*.1,1.-sunS*.08,k)+pow(max(k,0.),60.)*.45+pow(max(k,0.),9.)*.16);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}));
  m.frustumCulled=false;m.renderOrder=-9;sc.add(m);return{m,u};
}
export function Flakes(sc,n,size,color,box=90){const p=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){p[i*3]=rnd(-box,box);p[i*3+1]=rnd(-box/2,box/2);p[i*3+2]=rnd(-box,box);v.push(rnd(.6,1.5))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.PointsMaterial({size,color,map:glowTex(),transparent:true,depthWrite:false,fog:false}),o=new T.Points(g,m);o.frustumCulled=false;sc.add(o);
  return{m,o,step(dt,c,fall=6,wx=3){for(let i=0;i<n;i++){const k=i*3;p[k]+=wx*dt*v[i];p[k+1]-=fall*dt*v[i];for(let j=0;j<3;j++){const b=j===1?box/2:box,a=c.getComponent(j);let q=p[k+j]-a;if(q>b)q-=2*b*Math.ceil((q-b)/(2*b));else if(q<-b)q+=2*b*Math.ceil((-b-q)/(2*b));p[k+j]=a+q}}g.attributes.position.needsUpdate=true}}}
// 한 번 터지는 반짝이
export function Sparks(sc,n=160){const p=new Float32Array(n*3).fill(-999),c=new Float32Array(n*3),q=[];for(let i=0;i<n;i++)q.push({t:0,x:0,y:0,z:0,v:[0,0,0]});let k=0;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
  const o=new T.Points(g,new T.PointsMaterial({size:1.3,map:glowTex(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));o.frustumCulled=false;sc.add(o);const col=new T.Color();
  return{add(x,y,z,color,life=.9,sp=0){col.set(color);const s=q[k];s.t=s.l=life;s.v=[rnd(-sp,sp),rnd(-sp,sp),rnd(-sp,sp)];s.c=[col.r,col.g,col.b];p.set([x,y,z],k*3);k=(k+1)%n},
   step(dt){for(let i=0;i<n;i++){const s=q[i];if(s.t<=0)continue;s.t-=dt;const a=Math.max(0,s.t/s.l);for(let j=0;j<3;j++){p[i*3+j]+=s.v[j]*dt;c[i*3+j]=s.c[j]*a}if(s.t<=0)p[i*3+1]=-999}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
// ---- 받은 그림으로 만든 하늘과 조각 그림
export async function textures(names){const L=new T.TextureLoader();return Object.fromEntries(await Promise.all(names.map(async n=>{const t=await L.loadAsync(`art/${n}.webp`);t.colorSpace=T.SRGBColorSpace;if(n==='sprites'||n==='raid'){t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4}else{t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false}return[n,t]})))}
// 하늘 두 장을 섞어 둥글게. 가로 90도마다 좌우를 뒤집어 이음매가 없음
export function PaintSky(sc,a,full=false){const u={A:{value:a},B:{value:a},k:{value:0},dim:{value:1}};
  const m=new T.Mesh(new T.SphereGeometry(700,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform sampler2D A,B;uniform float k,dim;void main(){vec3 n=normalize(d);float x=(atan(n.x,-n.z)/6.2831853+.5)*4.,e=asin(n.y)/1.5707963;float y=${full?'.5+e*.9':'clamp(e*1.7+.17,.004,.996)'};vec2 q=vec2(x,y);gl_FragColor=vec4(mix(texture2D(A,q).rgb,texture2D(B,q).rgb,k)*dim,1.);
    #include <colorspace_fragment>
   }`}));m.frustumCulled=false;m.renderOrder=-9;sc.add(m);return{m,u}}
// 늘 화면을 보는 조각 그림 묶음. cut: 땅 위의 것(깊이 있음), 아니면 나는 것(반투명)
export function Sprites(sc,tex,A,max,{cut=false,order=3}={}){
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
  const mk=(n,c)=>{const a=new T.InstancedBufferAttribute(new Float32Array(max*c),c);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a},P=mk('ip',3),U=mk('iu',4),Z=mk('iz',4),X=mk('ix',2);
  const u={map:{value:tex},fc:{value:new T.Color('#fff')},fn:{value:60},ff:{value:330},tint:{value:new T.Color('#fff')},aut:{value:0}};
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:!cut,depthWrite:cut,alphaToCoverage:cut,fog:false,
   vertexShader:`attribute vec3 ip;attribute vec4 iu,iz;attribute vec2 ix;varying vec2 v;varying float f,al;
    void main(){v=mix(iu.xy,iu.zw,position.xy);al=ix.y;vec2 p=(position.xy-iz.zw)*iz.xy;float c=cos(ix.x),s=sin(ix.x);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
     vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),W=${cut?'vec3(0.,1.,0.)':'vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])'};
     vec4 q=viewMatrix*vec4(ip+R*p.x+W*p.y,1.);f=-q.z;gl_Position=projectionMatrix*q;}`,
   fragmentShader:`uniform sampler2D map;uniform vec3 fc,tint;uniform float fn,ff,aut;varying vec2 v;varying float f,al;
    void main(){vec4 c=texture2D(map,v);${cut?'c.a=smoothstep(.25,.6,c.a);':''}c.a*=al;if(c.a<.02)discard;float l=dot(c.rgb,vec3(.33)),hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
     c.rgb=mix(c.rgb,c.rgb*vec3(1.,.52,.16),aut*smoothstep(.1,.35,l)*(1.-smoothstep(.42,.62,(hi-lo)/(hi+.001))));
     c.rgb=mix(c.rgb*tint,fc,smoothstep(fn,ff,f));gl_FragColor=c;
     #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.renderOrder=order;sc.add(m);let n=0;
  return{m,u,clear(){n=0},get n(){return n},
   put(k,x,y,z,s,{rot=0,a=1,flip=false}={}){if(n>=max)return;const q=A[k],i=n++;P.array.set([x,y,z],i*3);U.array.set(flip?[q[2],q[1],q[0],q[3]]:[q[0],q[1],q[2],q[3]],i*4);Z.array.set([q[4]*s,q[5]*s,flip?1-q[6]:q[6],cut?.03:q[7]],i*4);X.array.set([rot,a],i*2)},
   flush(){g.instanceCount=n;for(const a of[P,U,Z,X])a.needsUpdate=true}}}
// 모음 그림에서 한 조각만 쓰는 그림감
export function piece(tex,q){const t=tex.clone();t.offset.set(q[0],q[1]);t.repeat.set(q[2]-q[0],q[3]-q[1]);t.needsUpdate=true;return t}
