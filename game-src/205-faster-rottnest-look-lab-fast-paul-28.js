// ---------- Faster Rottnest (Look Lab ?fast, Paul 28 Nov 2026: 'ทำเลย') ----------
// Paul (24 Nov 2026): the camp map is smooth but Rottnest is slow and jerky. Measured: Rottnest draws the whole scene twice a
// frame (~2,560 draw calls) while the camp draws it once (~510). The Water Sea Engine's first pass renders everything
// (trees, buildings, people, and the shadow map again) only to see the ground under the water. This lab keeps the look:
// 1. the water's first pass draws only what can be under water: the engine ground (im_terr), the seabed (sea4bed) and the
//    fish (im_wl), and it reuses this frame's shadow map instead of drawing it a second time;
// 2. small things (tufts, flowers, bins, cups, signs...) stop casting shadows; buildings, trees and characters keep theirs.
// Same for every Water Sea instance (Rottnest, Fremantle, South Perth). Off for players: ?fast turns it on, ?nofast forces it off.
var FAST_LIVE=true;/* live (Paul, 29 Nov 2026: 'ทำทั้งสองอย่าง'); ?nofast = without */
const FAST={on:(FAST_LIVE||/[?&#]fast\b/.test(location.search+location.hash))&&!/[?&#]nofast\b/.test(location.search+location.hash),L:26,tagged:0,noShadow:0};
window.__FAST=FAST;
if(FAST.on)(()=>{
  const L=FAST.L,WET=/^(im_terr|im_wl|sea4bed2?|terrainEngine)/;
  /* 1. the water's first pass: only layer L */
  (function hook(){if(typeof WaterSea==='undefined'||!WaterSea.create){setTimeout(hook,200);return;}
    const _c=WaterSea.create;WaterSea.create=function(o){const s=_c.apply(this,arguments);const p=s.pre;
      s.pre=function(t){const cam=(o&&o.camera)||camera,m=cam.layers.mask,au=renderer.shadowMap.autoUpdate;cam.layers.set(L);renderer.shadowMap.autoUpdate=false;
        try{return p.apply(this,arguments);}finally{cam.layers.mask=m;renderer.shadowMap.autoUpdate=au;}};return s;};})();
  /* lights pass the same layer test as meshes (three r128), so every light joins layer L too or the first pass is unlit */
  function tagWet(){let n=0;scene.traverse(o=>{if(o.isLight&&!o.__fastWet){o.__fastWet=1;o.layers.enable(L);return;}if(o.__fastWet||!o.name||!WET.test(o.name))return;o.traverse(c=>{if(!c.__fastWet){c.__fastWet=1;c.layers.enable(L);n++;}});});FAST.tagged+=n;}
  /* 2. small things cast no shadow (characters, trees and buildings keep theirs) */
  const sp=new THREE.Sphere(),V=new THREE.Vector3();
  function trimShadows(){let n=0;scene.traverse(o=>{if(!o.isMesh||!o.castShadow||o.__fastSh)return;o.__fastSh=1;
      for(let p=o;p;p=p.parent){if(p.__toon||p.__c3h||p.__m3||(p.userData&&p.userData.frames))return;}
      const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;o.getWorldScale(V);
      let r=g.boundingSphere.radius*Math.max(Math.abs(V.x),Math.abs(V.y),Math.abs(V.z));
      if(o.isInstancedMesh){/* foliage: the base shape is one plant; tufts, flowers and small bushes are under ~0.6 */if(r<.6){o.castShadow=false;n++;}return;}
      if(r<.45){o.castShadow=false;n++;}});FAST.noShadow+=n;}
  (function loop(){try{tagWet();trimShadows();}catch(e){console.warn('fast',e);}setTimeout(loop,2000);})();
  console.log('FAST lab on: water first pass on layer '+L+', small shadows off');
})();
// ---------- Rottnest speed (Paul, 5 Dec 2026: 'map rottnest ช้ามาก ... อยากให้ไว ไม่ lag เหมือน map campsite') ----------
// Measured on the live island: ~29,000 objects in the scene, ~20,000 of them hidden (old island scenery, other towns, trip
// maps). three.js still walks every hidden one each frame to update its matrices. The camp has none of that.
// 1. Big hidden groups (40+ objects) are skipped by the per-frame matrix update; they update again the frame they show.
//    Small hidden things (tap boxes, single props) still update, so taps and positions keep working.
// 2. The sea is drawn after the land, so the GPU skips sea pixels the land already covers (same look).
// 3. Graphics Low: the island ground drops its fine grass strokes and speckles (Terrain Engine quality 0).
// 4. Hidden groups of other maps leave the scene until they are shown again (see below).
// Off with ?nospeed.
var SPEED_LIVE=true;
const SPEED={on:SPEED_LIVE&&!/[?&#]nospeed\b/.test(location.search+location.hash),skipped:0};window.__SPEED=SPEED;
if(SPEED.on)(()=>{
  const P=THREE.Object3D.prototype,_u=P.updateMatrixWorld;
  P.updateMatrixWorld=function(force){
    if(!this.visible&&this.parent&&this.children.length){
      if(this.__nd===undefined||this.__ndT!==this.children.length){let n=0;this.traverse(()=>{n++;});this.__nd=n;this.__ndT=this.children.length;}
      if(this.__nd>=40){SPEED.skipped++;return;}}
    return _u.call(this,force);};
  /* 4. Only this map's things stay in the scene (Paul, 5 Dec 2026: 'ให้ map rottnest คำนวนเฉพาะของบน map'). A hidden top-level group of
     40+ objects (another town, the airport, trip maps, the old CBD...) leaves the scene; the moment any code shows it again
     (visible = true, e.g. when Kip travels there) it goes straight back where it was. */
  const PARK=SPEED.parked=new Set();
  function park(o){const par=o.parent;if(!par)return;o.__spPar=par;par.remove(o);PARK.add(o);let v=false;
    Object.defineProperty(o,'visible',{configurable:true,enumerable:true,get(){return v;},set(x){v=!!x;if(v)unpark(o,par);}});}
  function unpark(o,par){if(!PARK.has(o))return;PARK.delete(o);delete o.visible;o.visible=true;if(!o.parent)par.add(o);}
  /* put every parked group back as it was (still hidden), e.g. before a top-down snapshot of the world; parked again 2 s later */
  SPEED.restoreAll=()=>{PARK.forEach(o=>{const par=o.__spPar;PARK.delete(o);delete o.visible;o.visible=false;if(!o.parent&&par)par.add(o);});};
  if(typeof zoneSnap==='function'){const _zs=zoneSnap;zoneSnap=function(){try{SPEED.restoreAll();}catch(e){}return _zs.apply(this,arguments);};}
  function tidy(){if(typeof running!=='undefined'&&!running)return;scene.children.slice().forEach(o=>{if(o.visible||o.isLight||o.isCamera||!o.children.length)return;
    let n=0;o.traverse(()=>{n++;});if(n>=40)park(o);});}
  (function ploop(){try{tidy();}catch(e){console.warn('speed park',e);}setTimeout(ploop,2000);})();
  (function loop(){try{
    const B=window.__BMLOOK;if(B&&B.sea&&B.sea.mesh)B.sea.mesh.renderOrder=999;
    if(typeof SEA4!=='undefined'&&SEA4.sea&&SEA4.sea.mesh)SEA4.sea.mesh.renderOrder=999;
    const T=typeof IBMAP!=='undefined'&&IBMAP.I&&IBMAP.I.E&&IBMAP.I.E.terr;
    if(T&&T.uniforms&&T.uniforms.uQ){const l=String((window.GFX&&GFX.level)||'');if(!(window.__LITE&&__LITE.on&&(__LITE.force||l!=='high')))T.uniforms.uQ.value=l==='low'?0:2;}
  }catch(e){}setTimeout(loop,1500);})();
})();
