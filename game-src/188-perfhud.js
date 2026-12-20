/* Performance ruler (Paul, 20 Dec 2026; WO-8 step 0, claude/quokka-cafe-performance-plan.md): open the game with ?perf to see an
   overlay of fps, frame ms (average and worst of the last 2 s), draw calls, triangles, shader programs, geometries, textures, heap,
   lights, visible meshes and the map. Tap it to copy a one-line report (for Paul to send). window.__PERF.report().
   Off unless ?perf (or #perf). Changes nothing else: it only turns renderer.info.autoReset off and resets it once a frame. */
const PERF={on:/[?&#]perf\b/.test(location.search+location.hash),f:[],last:0,slow:0,txt:'',scene:{m:0,l:0,t:0},t2:0};window.__PERF=PERF;
PERF.row=function(){let z='?';try{z=zoneOf(player.x)}catch(_){}
 const i=renderer.info,m=performance.memory,f=PERF.f,n=f.length||1,avg=f.reduce((a,b)=>a+b,0)/n,worst=f.reduce((a,b)=>Math.max(a,b),0);
 return{map:z,gfx:(typeof GFX!=='undefined'&&GFX.level)||'',fps:Math.round(1000/Math.max(1,avg)),avgMs:+avg.toFixed(1),worstMs:Math.round(worst),calls:PERF.calls|0,tris:PERF.tris|0,programs:(i.programs||[]).length,geoms:i.memory.geometries,tex:i.memory.textures,heapMB:m?Math.round(m.usedJSHeapSize/1048576):null,lights:PERF.scene.l,meshes:PERF.scene.m,ua:/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)?'touch':'desktop',dpr:+(window.devicePixelRatio||1).toFixed(2)}};
PERF.report=function(){const r=PERF.row();return Object.entries(r).map(([k,v])=>k+'='+v).join(' ')};
if(PERF.on){try{
 renderer.info.autoReset=false;
 const el=document.createElement('div');el.id='perfHud';el.style.cssText='position:fixed;left:6px;top:6px;z-index:300;background:#000b;color:#9dffcb;font:11px/1.35 monospace;padding:6px 8px;border-radius:6px;white-space:pre;pointer-events:auto;max-width:92vw';
 document.body.appendChild(el);
 el.onclick=()=>{const s=PERF.report();try{navigator.clipboard.writeText(s)}catch(_){}el.dataset.c='1';setTimeout(()=>delete el.dataset.c,1200)};
 const tick=t=>{const i=renderer.info;PERF.calls=i.render.calls;PERF.tris=i.render.triangles;i.reset();
  if(PERF.last){const d=t-PERF.last;PERF.f.push(d);const cut=t-2000;while(PERF.f.length>240)PERF.f.shift();if(d>50)PERF.slow++}
  PERF.last=t;
  if(t-PERF.t2>2000){PERF.t2=t;let m=0,l=0;try{scene.traverse(o=>{if(o.isMesh&&o.visible)m++;else if(o.isLight)l++})}catch(_){}PERF.scene={m,l};
   const r=PERF.row();el.textContent=(el.dataset.c?'copied!\n':'')+'map '+r.map+'  '+r.fps+' fps  avg '+r.avgMs+' ms  worst '+r.worstMs+' ms  slow>50: '+PERF.slow+'\ncalls '+r.calls+'  tris '+r.tris+'\nprograms '+r.programs+'  geoms '+r.geoms+'  tex '+r.tex+'\nheap '+(r.heapMB??'n/a')+' MB  lights '+r.lights+'  meshes '+r.meshes+'\n(tap = copy report)'}
  requestAnimationFrame(tick)};
 requestAnimationFrame(tick)}catch(e){console.warn('perf hud',e)}}
