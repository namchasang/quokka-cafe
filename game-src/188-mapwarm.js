// ---------- Smoother map travel (Paul, 12 Dec 2026: map module review, items 1 + 2) ----------
// Measured 12 Dec 2026 (profile of the first arrival in Fremantle): ~650 ms went on the town's minimap picture (a top-down
// render of the whole world + readPixels, made the first time each session), ~320 ms on new shaders, the rest on the first
// frame's uploads; Lancelin and the Pinnacles (not open in phase 1) were built at game start for the old home-screen slides.
// 1. Lazy trip maps: Lancelin and the Pinnacles build the first time Kip goes there (tripEnsure), like Brick Town and the camp,
//    never on the home screen. When they do, the pixel pass catches up on their new meshes (H4.need).
// 2. Town minimap pictures are kept on the device (localStorage, per game version), so the top-down render runs once per
//    deploy instead of on every first arrival in a session.
// 3. Teleport veil: when Kip jumps far in one frame (train, ferry, gate, van...), the screen is held dark for the next frames so the
//    heavy first frame of a map happens behind black and then fades in smoothly instead of snapping in after a freeze.
// (Tried and dropped: uploading Fremantle's textures in the background on the island. It sent ~1,000 textures, many never
//  drawn, raised GPU memory by ~70% and did not shorten the arrival.) Off with ?nowarm.
var MAPWARM_LIVE=true;
const MAPWARM={on:MAPWARM_LIVE&&!/[?&#]nowarm\b/.test(location.search+location.hash),veils:0,snapHit:0,snapMiss:0};window.__MAPWARM=MAPWARM;
if(MAPWARM.on)(()=>{
  /* 1. lazy trip maps */
  const LAZY=new Set(['lan','pin']);
  const _te=tripEnsure;tripEnsure=function(k){const T=TRIPS[k];if(LAZY.has(k)&&T&&!T.built&&!running)return;/* home screen: not any more */
    const was=T&&T.built;const r=_te.apply(this,arguments);
    if(T&&!was&&T.built&&LAZY.has(k))try{if(pxbScene.done&&typeof H4!=='undefined'&&H4)H4.need=true;}catch(e){}return r;};
  /* 2. minimap pictures kept on the device */
  const VER=String(document.lastModified||'').replace(/\D/g,'').slice(0,14)||'0';
  const key=(z,big,W,H)=>'qc-zsnap-'+z+(big?'B':'m')+'-'+W+'x'+H;
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.startsWith('qc-zsnap-')){const v=localStorage.getItem(k)||'';if(!v.startsWith(VER+'|'))localStorage.removeItem(k);}}}catch(e){}
  const _zb=zoneBase;zoneBase=function(z,big){const k=z+(big?'B':'m');if(zoneCache[k]||z==='island')return _zb.apply(this,arguments);
    const W=big?1400:mmW,H=big?557:mmH,K=key(z,big,W,H);let v=null;try{v=localStorage.getItem(K);}catch(e){}
    if(v&&v.startsWith(VER+'|')){const c=document.createElement('canvas');c.width=W;c.height=H;const im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0);};im.src=v.slice(VER.length+1);
      zoneCache[k]=c;MAPWARM.snapHit++;return c;}
    const c=_zb.apply(this,arguments);MAPWARM.snapMiss++;
    try{if(c&&c.toDataURL){const d=c.toDataURL('image/webp',.8);if(d.length<900000)localStorage.setItem(K,VER+'|'+d);}}catch(e){}return c;};
  /* 3. teleport veil */
  let lx=null,lz=null,hold=0;
  function veilStep(){const fd=post&&post.uniforms&&post.uniforms.fade;if(!fd)return;
    if(lx!==null&&running){const d=Math.hypot(player.x-lx,player.z-lz);if(d>30){hold=3;MAPWARM.veils++;}}
    lx=player.x;lz=player.z;if(hold>0){hold--;fd.value=Math.max(fd.value,.97);}}
  const _zt=zoneTick;zoneTick=function(dt,t){const r=_zt.apply(this,arguments);try{veilStep();}catch(e){}return r;};
})();
