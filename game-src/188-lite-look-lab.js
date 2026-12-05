// ---------- Lighter Rottnest on phones (Look Lab ?lite, Paul 5 Dec 2026: 'ทำทั้งคู่เลย') ----------
// What still makes Rottnest heavier than the camp is the GPU: the island ground is drawn twice a frame (once for the sea to see
// the sand under the water, once on screen) with a detailed shader, then the sea's shader covers the screen. On Graphics Medium
// and Low (phones start on Medium) this lab:
//  1. draws the ground's copy for the sea without fine detail (only the sand under the water shows from it);
//  2. drops the ground's fine detail on screen: blade strokes, speckles, footprints, worn paths, wet and shade grass, clover, litter
//     and shells (dry grass patches, sand ripples and the tideline stay);
//  3. renders Medium at 1x screen pixels instead of 1.25x.
// High keeps the full look. Preview: ?lite (also applies on High so it can be seen on a computer). Live: LITE_LIVE.
var LITE_LIVE=false;
const LITE={on:(LITE_LIVE||/[?&#]lite\b/.test(location.search+location.hash))&&!/[?&#]nolite\b/.test(location.search+location.hash),
  force:/[?&#]lite\b/.test(location.search+location.hash),OFF:['footprints','pathwear','wetgrass','laneworn','litter','shadegrass','clover','shells']};
window.__LITE=LITE;
if(LITE.on)(()=>{
  const lv=()=>String((window.GFX&&GFX.level)||'');const lite=()=>LITE.force||lv()!=='high';
  let state=null,hooked=null;
  function terr(){return typeof IBMAP!=='undefined'&&IBMAP.I&&IBMAP.I.E&&IBMAP.I.E.terr;}
  function apply(){const T=terr();if(!T)return;const on=lite(),k=on+'|'+lv();
    if(k!==state){const was=state;state=k;if(!was||was.split('|')[0]!==String(on))LITE.OFF.forEach(n=>{try{T.setLayer(n,!on);}catch(e){}});
      try{if(window.GFX&&lv()==='medium'){const d=window.devicePixelRatio||1;renderer.setPixelRatio(on?1:Math.min(d,1.25));try{resize();}catch(e){}}}catch(e){}}
    if(on&&T.uniforms.uQ)T.uniforms.uQ.value=0;
    /* the sea's own copy of the ground: no fine detail at any level while lite (it only shows the sand under the water) */
    const B=window.__BMLOOK;if(B&&B.sea&&hooked!==B.sea){hooked=B.sea;const s=B.sea,p=s.pre;
      s.pre=function(){const T2=terr();if(!T2||!lite())return p.apply(this,arguments);const U=T2.uniforms,q=U.uQ.value,a=U.uLA.value.clone(),b=U.uLB.value.clone(),c=U.uLC.value.clone();
        U.uQ.value=0;U.uLA.value.set(0,0,0,0);U.uLB.value.set(0,0,0,0);U.uLC.value.set(0,0,0,0);
        try{return p.apply(this,arguments);}finally{U.uQ.value=q;U.uLA.value.copy(a);U.uLB.value.copy(b);U.uLC.value.copy(c);}};}}
  (function loop(){try{apply();}catch(e){console.warn('lite',e);}setTimeout(loop,700);})();
  console.log('LITE lab on');
})();
