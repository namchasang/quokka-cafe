/* ===== Vivid colour look (Paul, 20 Dec 2026: 'ให้เกมปัจจุบันทำภาพให้สีสดแบบนี้' + 'ทำเลย', from the Fern Falls HD Look Lab) =====
   Look Lab: ?vivid (remembered as qc-vivid until ?novivid). VIVID_LIVE=true (live 20 Dec 2026, Paul: ขึ้นเกมได้). window.__VIVID
   What made the lab picture vivid was not a filter: unlit yellow-green foliage with bright tips, a patchy meadow, a warm peach ground
   bounce under a pale blue sky, minty haze. Here, only in Fern Falls and the Serpentine maps (VIVID.ZONES):
   (1) every lit (Lambert) material gets a patched shader: green parts get saturated, brighter and yellower, plus a self-lit share
       (VIVID.self) so shade never greys them; non-green things (rock, wood, paths) only get a small lift. One shared uniform, 0 elsewhere.
   (2) light: sky 0xc1e0fa, ground 0xefab86, sun 0xffe9bd pulled toward the lab values (VIVID.lit).
   (3) haze colour pulled toward the lab's #b3d8cb (VIVID.haze).
   Characters (toon materials), water and sky shaders are untouched. */
var VIVID_LIVE=true;
const VIVID=(function(){const q=location.search+location.hash;
  try{if(/[?&#]novivid\b/.test(q))localStorage.removeItem('qc-vivid');else if(/[?&#]vivid\b/.test(q))localStorage.setItem('qc-vivid','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-vivid')==='1';}catch(e){}
  const V={lab,on:VIVID_LIVE||lab,ZONES:{fern:1,fernpub:1,srp:1,sjar:1,srps:1,sdam:1,sscarp:1},sat:1.25,lift:1.06,self:.2,lit:.7,haze:.35,patched:0};
  V.uni={value:0};V.k=1;try{const q=parseFloat(localStorage.getItem('qc-vivid-k'));if(q>=0&&q<=1.5)V.k=q;}catch(e){}if(!V.on)return V;
  const seen=new WeakSet();
  function patch(m){if(seen.has(m))return;seen.add(m);const prev=m.onBeforeCompile;
    m.onBeforeCompile=function(sh){if(prev)prev.apply(this,arguments);sh.uniforms.uViv=V.uni;
      sh.fragmentShader='uniform float uViv;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        {float vl=dot(diffuseColor.rgb,vec3(.299,.587,.114));float gr=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*7.,0.,1.);
         vec3 sa=mix(vec3(vl),diffuseColor.rgb,${V.sat.toFixed(2)});sa.r*=1.+.05*gr;sa*=${V.lift.toFixed(2)};
         diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*1.05,sa,gr),uViv);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        {float g2=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*7.,0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*${V.self.toFixed(2)}*g2*uViv;}`);};
    const pk=m.customProgramCacheKey;m.customProgramCacheKey=function(){return(pk?pk.call(this):'')+'|viv';};m.needsUpdate=true;V.patched++;}
  const zn=()=>{let z=null;try{z=zoneOf(player.x);}catch(e){}return z;};V.zn=zn;
  let lastZ=null,acc=0;
  function sweep(){scene.traverse(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m&&m.isMeshLambertMaterial)patch(m);});});}
  V.sweep=sweep;
  /* light + haze after the game's own time-of-day pass */
  const SKY=new THREE.Color(0xc1e0fa),GND=new THREE.Color(0xefab86),SUN=new THREE.Color(0xffe9bd),HAZE=new THREE.Color('#b3d8cb');
  {const _at=applyTime;applyTime=function(){_at.apply(this,arguments);try{
    if(!V.ZONES[zn()])return;const h=S.time/60,d=Math.max(0,Math.min(1,(h-6.5)/1.5))*Math.max(0,Math.min(1,(19-h)/1.5));if(d<=0)return;
    if(V.hold)return;const k=V.lit*d*V.k;hemi.color.lerp(SKY,k);hemi.groundColor.lerp(GND,k);hemi.intensity*=1+.2*k;sun.color.lerp(SUN,k);
    if(scene.fog)scene.fog.color.lerp(HAZE,V.haze*d);}catch(e){}};}
  V.tick=function(dt){acc+=dt;if(acc<.5)return;acc=0;const z=zn(),inZ=!!V.ZONES[z];V.uni.value=(inZ&&!V.hold)?(V.uni.value+(V.k-V.uni.value)*.5):0;
    if(inZ&&z!==lastZ){lastZ=z;sweep();setTimeout(sweep,2500);}if(!inZ)lastZ=null;};
  try{setInterval(()=>V.tick(.5),500);}catch(e){}
  /* Settings: 'Vivid colours' slider 0-150% (0 = off), next to Background blur / Outline, saved qc-vivid-k (Paul, 20 Dec 2026) */
  (function add(n){const a=document.getElementById('olRow')||document.getElementById('dofRow')||document.getElementById('tiltBtn');if(!a)return n<40?setTimeout(()=>add(n+1),500):0;if(document.getElementById('vivRow'))return;
    const r=document.createElement('div');r.className='panel hudBtn more';r.id='vivRow';r.style.cssText='display:flex;align-items:center;gap:10px';
    r.innerHTML='<span style="flex:none">Vivid colours</span><input id="vivSl" type="range" min="0" max="150" step="5" style="flex:1;min-width:0;accent-color:#e8893a"><b id="vivVal" style="flex:none;min-width:38px;text-align:right;font-weight:600"></b>';
    const h=document.getElementById('picHead')||document.createElement('div');if(!h.id){h.id='picHead';h.style.cssText='grid-column:1/-1;font-weight:700;opacity:.8;padding:6px 4px 0;letter-spacing:.04em';h.textContent='Picture';a.parentNode.insertBefore(h,a.nextSibling);}h.parentNode.insertBefore(r,h.nextSibling);const sl=r.querySelector('#vivSl'),vl=r.querySelector('#vivVal');sl.value=Math.round(V.k*100);
    const shw=()=>{vl.textContent=sl.value==0?'Off':sl.value+'%';};shw();['click','pointerdown','touchstart'].forEach(e=>r.addEventListener(e,ev=>ev.stopPropagation()));
    sl.addEventListener('input',()=>{V.k=sl.value/100;try{localStorage.setItem('qc-vivid-k',String(V.k));}catch(e){}shw();try{applyTime();}catch(e){}});})(0);
  return V;})();
window.__VIVID=VIVID;
