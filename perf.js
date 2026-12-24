// 실제 PC 측정용(측정 가지에만 올림). window.PF.*
const g=()=>window.__g,wait=t=>new Promise(r=>setTimeout(r,t)),raf=()=>new Promise(r=>requestAnimationFrame(r));
const med=v=>{v=v.slice().sort((a,b)=>a-b);return +(v[v.length>>1]||0).toFixed(2)},p9=v=>{v=v.slice().sort((a,b)=>a-b);return +(v[Math.floor(v.length*.9)]||0).toFixed(2)};
const ctx=()=>{const R=g().dbg.renderer,gl=R.getContext();return{R,gl,X:gl.getExtension('EXT_disjoint_timer_query_webgl2'),C:g().dbg.composer}};
const read=async q=>{const{gl}=ctx();await wait(90);const v=[];for(const Q of q){if(gl.getQueryParameter(Q,gl.QUERY_RESULT_AVAILABLE))v.push(gl.getQueryParameter(Q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(Q)}return v};
const PF=window.PF={
 async start(){const G=g(),S=G.S;G.cfg.snd=false;G.M.cp=null;G.startGame();S.next=999;S.maxHp=S.hp=1e6;G.cfg.auto=false;await wait(400)},
 lock(s){const{C}=ctx();if(!C.__s){C.__s=C.setSize.bind(C);C.setSize=()=>{}}C.setPixelRatio(1);C.__s(Math.round(innerWidth*s),Math.round(innerHeight*s))},
 async pass(n=40){const{gl,X,C}=ctx(),o={};for(let k=0;k<C.passes.length;k++){const P=C.passes[k];if(P.enabled===false)continue;const f=P.render.bind(P),q=[];P.render=(...a)=>{const Q=gl.createQuery();gl.beginQuery(X.TIME_ELAPSED_EXT,Q);f(...a);gl.endQuery(X.TIME_ELAPSED_EXT);q.push(Q)};for(let i=0;i<n;i++)await raf();delete P.render;o[k===0?'scene':k===1?'ao':'final']=med(await read(q))}return o},
 async cpu(n=60){const t=[];for(let i=0;i<n;i++){await raf();const a=performance.now();g().step(1e-4);t.push(performance.now()-a)}return{med:med(t),p90:p9(t)}},
 async fps(ms=6000){const fr=[];let l=0;const t0=performance.now();while(performance.now()-t0<ms){const t=await raf();if(l)fr.push(t-l);l=t}return{fps:+(1000/(fr.reduce((a,b)=>a+b,0)/fr.length)).toFixed(1),p95:p9(fr),max:Math.round(Math.max(...fr))}},
 hold(x,z,yaw,pitch){clearInterval(PF._h);if(x===undefined)return;PF._h=setInterval(()=>{const S=g().S;S.hp=1e6;S.px=x;S.pz=z;S.yaw=yaw;S.pitch=pitch||0;S.spawnT=1e9;S.next=999},8)},
 bugs(n,sp){const G=g(),S=G.S;S.active=true;S.queue=[];for(let i=0;i<n;i++){const a=S.yaw,d=8+i*1.5,s=(i%5-2)*3.1,b=G.spawnBug(i%6===5?'h':i%6===4?'s':'w',S.px-Math.sin(a)*d+Math.cos(a)*s,S.pz-Math.cos(a)*d-Math.sin(a)*s,false,false,true);b.em=0;b.sp=sp===undefined?.4:sp;b.hp=1e9;b.cd=1e9;b.agi=0;b.pnc=1e9}},
 clear(){for(const b of g().bugs)g().dbg.scene.remove(b.g);g().bugs.length=0},
 async hide(top=22){const{gl,X,C}=ctx(),sc=g().dbg.scene,P=C.passes[0];const T=async n=>{const f=P.render.bind(P),q=[];P.render=(...a)=>{const Q=gl.createQuery();gl.beginQuery(X.TIME_ELAPSED_EXT,Q);f(...a);gl.endQuery(X.TIME_ELAPSED_EXT);q.push(Q)};for(let i=0;i<n;i++)await raf();delete P.render;return med(await read(q))};
  const tri=o=>{let t=0;o.traverse(m=>{if(m.isMesh&&m.visible){const G=m.geometry,n=(G.index?G.index.count:G.attributes.position.count)/3;t+=n*(m.isInstancedMesh?m.count:1)}});return Math.round(t)};
  const L=sc.children.filter(c=>c.visible&&(c.isMesh||c.isGroup||c.isPoints)).map(c=>[c,tri(c)]).sort((a,b)=>b[1]-a[1]).slice(0,top),b0=await T(40),out=[];
  for(const[c,t]of L){const it=setInterval(()=>{c.visible=false},2);c.visible=false;const v=await T(24);clearInterval(it);c.visible=true;const b1=await T(16);let nm=c.name;if(!nm)c.traverse(o=>{if(!nm&&o.name)nm=o.name});out.push([+(b1-v).toFixed(2),(nm||c.type)+(c.isInstancedMesh?'×'+c.count:''),t,c.material&&c.material.type||'']) }
  return{base:b0,rows:out.sort((a,b)=>b[0]-a[0])}}
};
