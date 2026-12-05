// ---------- Lighter Rottnest on phones (Look Lab ?lite, Paul 5 Dec 2026: 'ทำทั้งคู่เลย') ----------
// What still makes Rottnest heavier than the camp is the GPU: the island ground is drawn twice a frame (once for the sea to see
// the sand under the water, once on screen) with a detailed shader, then the sea's shader covers the screen. On Graphics Medium
// and Low (phones start on Medium) this lab:
//  1. draws the ground's copy for the sea without fine detail (only the sand under the water shows from it);
//  2. drops the ground's fine detail on screen: blade strokes, speckles, footprints, worn paths, wet and shade grass, clover, litter
//     and shells (dry grass patches, sand ripples and the tideline stay);
//  3. renders Medium at 1x screen pixels instead of 1.25x, and drops to as low as 0.7x while frames run slow (over 22 ms),
//     going back up when they are quick again (so the light camp stays sharp);
//  4. the sea's first pass (the scene under the water) runs at half the screen size.
// High keeps the full look. Preview: ?lite (also applies on High so it can be seen on a computer). Live: LITE_LIVE.
var LITE_LIVE=true;/* live: Paul, 5 Dec 2026 "Link 1 ลื่น" (Graphics Medium/Low only; High keeps the full look; ?nolite = off) */
const LITE={on:(LITE_LIVE||/[?&#]lite\b/.test(location.search+location.hash))&&!/[?&#]nolite\b/.test(location.search+location.hash),
  force:/[?&#]lite\b/.test(location.search+location.hash),OFF:['footprints','pathwear','wetgrass','laneworn','litter','shadegrass','clover','shells']};
window.__LITE=LITE;
if(LITE.on)(()=>{
  const lv=()=>String((window.GFX&&GFX.level)||'');const lite=()=>LITE.force||lv()!=='high';
  let state=null,hooked=null;
  function terr(){try{return IBMAP.I&&IBMAP.I.E&&IBMAP.I.E.terr;}catch(e){return null;}}/* IBMAP is a later const: typeof alone throws before it exists */
  function apply(){const T=terr();if(!T)return;const on=lite(),k=on+'|'+lv();
    if(k!==state){const was=state;state=k;if(!was||was.split('|')[0]!==String(on))LITE.OFF.forEach(n=>{try{T.setLayer(n,!on);}catch(e){}});
      PR.max=on?(lv()==='low'?.85:1):0;if(on)setPR(PR.max);else if(lv()==='medium')setPR(Math.min(window.devicePixelRatio||1,1.25));}
    const B0=window.__BMLOOK;if(B0&&B0.sea&&B0.sea.setPreScale)B0.sea.setPreScale(on?.5:1);
    if(on&&T.uniforms.uQ)T.uniforms.uQ.value=0;
    /* the sea's own copy of the ground: no fine detail at any level while lite (it only shows the sand under the water) */
    const B=window.__BMLOOK;if(B&&B.sea&&hooked!==B.sea){hooked=B.sea;const s=B.sea,p=s.pre;
      s.pre=function(){const T2=terr();if(!T2||!lite())return p.apply(this,arguments);const U=T2.uniforms,q=U.uQ.value,a=U.uLA.value.clone(),b=U.uLB.value.clone(),c=U.uLC.value.clone();
        U.uQ.value=0;U.uLA.value.set(0,0,0,0);U.uLB.value.set(0,0,0,0);U.uLC.value.set(0,0,0,0);
        try{return p.apply(this,arguments);}finally{U.uQ.value=q;U.uLA.value.copy(a);U.uLB.value.copy(b);U.uLC.value.copy(c);}};}}
  /* adaptive screen pixels while lite: 0.7x .. PR.max, by the average frame time over ~2 s */
  const PR={max:0,cur:0,n:0,sum:0,last:0};LITE.pr=PR;
  function setPR(k){k=Math.round(k*100)/100;if(k===PR.cur)return;PR.cur=k;try{renderer.setPixelRatio(k);resize();}catch(e){}}
  (function tick(now){requestAnimationFrame(tick);if(!PR.max||document.hidden){PR.last=0;return;}if(PR.last){const d=now-PR.last;if(d<200){PR.sum+=d;PR.n++;}}PR.last=now;
    if(PR.n>=90){const a=PR.sum/PR.n;PR.n=0;PR.sum=0;PR.avg=a;if(a>22&&PR.cur>.7)setPR(Math.max(.7,PR.cur-.1));else if(a<15&&PR.cur<PR.max)setPR(Math.min(PR.max,PR.cur+.1));}})(0);
  (function loop(){try{apply();}catch(e){console.warn('lite',e);}setTimeout(loop,700);})();
  console.log('LITE lab on');
})();
