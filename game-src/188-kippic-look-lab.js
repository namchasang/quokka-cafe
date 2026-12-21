/* ===== Kip as a still picture in the Battle Journal, Look Lab (Paul, 21 Dec 2026: 'เปลี่ยน kip 3d เป็นภาพนิ่งหน่อย ขอดู looklab') =====
   ?kippic (remembered qc-kippic, ?nokippic clears). The Job Gear page shows Kip's job painting (art/jobs/kip-job-*.webp)
   in place of the 3D model; read by scene.js preview() through globalThis.__KIPPIC. */
var KIPPIC_LIVE=false;
(function(){
  let lab=false;try{const q=location.search;if(/[?&]nokippic\b/.test(q))localStorage.removeItem('qc-kippic');else if(/[?&]kippic\b/.test(q))localStorage.setItem('qc-kippic','1');lab=localStorage.getItem('qc-kippic')==='1';}catch(e){}
  const F=['guardian','ranger','tidemage','brewmaster'];
  window.__KIPPIC={get on(){return KIPPIC_LIVE||lab;},src(j){return 'art/jobs/kip-job-'+(F[j]||'brewmaster')+'.webp';}};
})();
