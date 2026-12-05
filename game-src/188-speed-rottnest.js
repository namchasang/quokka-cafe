// ---------- Rottnest speed (Paul, 5 Dec 2026: 'map rottnest ช้ามาก ... อยากให้ไว ไม่ lag เหมือน map campsite') ----------
// Measured on the live island: ~29,000 objects in the scene, ~20,000 of them hidden (old island scenery, other towns, trip
// maps). three.js still walks every hidden one each frame to update its matrices. The camp has none of that.
// 1. Big hidden groups (40+ objects) are skipped by the per-frame matrix update; they update again the frame they show.
//    Small hidden things (tap boxes, single props) still update, so taps and positions keep working.
// 2. The sea is drawn after the land, so the GPU skips sea pixels the land already covers (same look).
// 3. Graphics Low: the island ground drops its fine grass strokes and speckles (Terrain Engine quality 0).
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
  (function loop(){try{
    const B=window.__BMLOOK;if(B&&B.sea&&B.sea.mesh)B.sea.mesh.renderOrder=999;
    if(typeof SEA4!=='undefined'&&SEA4.sea&&SEA4.sea.mesh)SEA4.sea.mesh.renderOrder=999;
    const T=typeof IBMAP!=='undefined'&&IBMAP.I&&IBMAP.I.E&&IBMAP.I.E.terr;
    if(T&&T.uniforms&&T.uniforms.uQ){const l=String((window.GFX&&GFX.level)||'');T.uniforms.uQ.value=l==='low'?0:2;}
  }catch(e){}setTimeout(loop,1500);})();
})();
