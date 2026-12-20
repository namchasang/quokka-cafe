/* Timber Town look 3 (Paul, 19 Dec 2026: 'อยากทำกับ timber town' after asking why the Fern Falls pub looks more realistic).
   Look Lab: ?ttlook3 (remembered as qc-ttlook3, ?nottlook3 clears), TTLOOK3_LIVE=false. The pub uses smooth Lambert shading on painted
   textures; the Timber Kit uses a 3-step toon gradient. This layer gives every Timber Kit toon material a smooth 24-step gradient
   (soft light falloff like the pub), keeps the painted textures, and adds a light grain overlay to the town ground in the lab.
   Materials are changed in place (not swapped) because the kit's tick() drives MAT.win/glow/pool by reference. window.__TTLOOK3. */
var TTLOOK3_LIVE=true;/* live 20 Dec 2026 (Paul) */
const TTLOOK3=(()=>{const q=location.search+location.hash;try{if(/[?&#]nottlook3\b/.test(q))localStorage.removeItem('qc-ttlook3');else if(/[?&#]ttlook3\b/.test(q))localStorage.setItem('qc-ttlook3','1');}catch(e){}
  let on=TTLOOK3_LIVE;try{on=on||localStorage.getItem('qc-ttlook3')==='1';}catch(e){}
  if(/[?&#]nottlook3\b/.test(q))on=false;
  const T={on,n:0};window.__TTLOOK3=T;if(!on)return T;
  let G=null;const smooth=()=>{if(G)return G;const N=24,d=new Uint8Array(N*4);
    for(let i=0;i<N;i++){const v=Math.round(112+143*Math.pow(i/(N-1),.85));d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;}
    G=new THREE.DataTexture(d,N,1,THREE.RGBAFormat);G.minFilter=G.magFilter=THREE.LinearFilter;G.needsUpdate=true;return G;};
  const relook=g=>{const seen=new Set();g.traverse(o=>{const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{
    if(!m||seen.has(m.uuid)||!m.isMeshToonMaterial)return;seen.add(m.uuid);m.gradientMap=smooth();m.needsUpdate=true;T.n++;});});};
  try{if(typeof TIMBERKIT!=='undefined'&&TIMBERKIT.create){const orig=TIMBERKIT.create;
    TIMBERKIT.create=function(){const K=orig.apply(this,arguments),f=K.finish;
      if(f)K.finish=function(){const g=f.apply(this,arguments);try{relook(g);}catch(e){}return g;};return K;};}}catch(e){}
  return T;})();
