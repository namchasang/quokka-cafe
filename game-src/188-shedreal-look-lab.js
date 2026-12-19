// ---------- Real materials on the shed (Look Lab ?shedreal) ----------
// Paul, 20 Dec 2026: 'ปรับปรุงคุณภาพบ้าน the shed ให้มีรายละเอียดสมจริง ใช้สีและ detail ถูกต้องตามประเภทวัสดุ มีการอบเงา'.
// Garden Engine shed option `real:true` (lib/engines/garden/garden.js): every part carries a material tag (timber, corrugated tin, stone plinth,
// clay tile, painted wood, concrete step, metal gutters); a Lambert material maps a painted tile of that material in object space
// (grain, rust and dust, stone courses, tile rows, mottled concrete) and every vertex gets baked ambient occlusion from a 12 cm voxel grid of the
// parts (contact shadow at the foot, under the porch roof, in corners). The look colours from QSHED.look() still tint everything. No toon bands, no ink.
// This part wraps GARDEN_ENGINE.create so every engine made afterwards (Kip's Home by the cafe, the Quokka Shed at the farm, Fern Falls) builds
// its shed with `real` while SHEDREAL_LIVE or ?shedreal is on. `?noshedreal` clears the remembered device flag. window.__SHEDREAL
const SHEDREAL_LIVE=false;
(function(){
  try{const q=location.search;if(/[?&]noshedreal\b/.test(q))localStorage.removeItem('qc-shedreal');else if(/[?&]shedreal\b/.test(q))localStorage.setItem('qc-shedreal','1');}catch(e){}
  const SR=window.__SHEDREAL={built:0,on:()=>{if(/[?&]noshedreal\b/.test(location.search))return false;let d=false;try{d=localStorage.getItem('qc-shedreal')==='1'}catch(e){}return SHEDREAL_LIVE||d;}};
  if(typeof GARDEN_ENGINE==='undefined'||!GARDEN_ENGINE.create)return;
  const _create=GARDEN_ENGINE.create;
  GARDEN_ENGINE.create=function(o){const E=_create.apply(this,arguments),_prop=E.prop;
    E.prop=function(kind,op){if(kind==='shed'&&SR.on()&&!(op&&op.real===false)){op=Object.assign({},op,{real:true});SR.built++;}return _prop.call(this,kind,op);};
    return E;};
})();
