/* ===== Map look 2 (Paul, 21 Dec 2026: 'แผนที่ปรับแค่ พื้นทรายกับหญ้ามีลายละเอียดขึ้น, เงาต้นไม้นุ่มขึ้น, สีโทนอุ่นขึ้น') =====
   Look Lab: ?maplook (remembered qc-maplook until ?nomaplook). MAPLOOK_LIVE=false. window.__MAPLOOK
   1. ground detail: every Terrain Engine ground (Rottnest and the engine maps) gets its close-up detail stronger (setDetail k, MAPLOOK.DK)
      and kept further from the camera (MAPLOOK.DF units, was 95): grass blades, soil grit and sand speckle read clearly.
   2. soft shadows: the sun's shadow map is drawn as VSM with a blur (MAPLOOK.SR radius, MAPLOOK.SB samples), so tree and roof
      shadows get soft edges instead of the hard pixel edge.
   3. warm tone: warmer sun and sky light after every applyTime (MAPLOOK.SUN/SKY/GND, strength MAPLOOK.W); the post shader's warmK (part 010) too, for maps drawn through the post pass.
   Switches for comparing: __MAPLOOK.set({detail,warm}) live; shadows only by reload (?mlhard = hard shadows). Nothing changes without the lab. */
var MAPLOOK_LIVE=false;
const MAPLOOK=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nomaplook\b/.test(q))localStorage.removeItem('qc-maplook');else if(/[?&#]maplook\b/.test(q))localStorage.setItem('qc-maplook','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-maplook')==='1';}catch(e){}
  const M={on:MAPLOOK_LIVE||lab,DK:2,DF:140,SR:18,SB:16,PR:3,W:1,sw:{detail:true,shadow:true,warm:true},T:[]};
  if(!M.on)return M;
  /* every Terrain Engine ground made from now on */
  try{const TE=window.TerrainEngine;if(TE&&TE.create&&!TE.__ml){const c0=TE.create;TE.create=function(){const t=c0.apply(this,arguments);try{M.T.push(t);M.ground(t);}catch(e){}return t;};TE.__ml=1;}}catch(e){}
  M.ground=t=>{if(!t||!t.setDetail)return;if(M.sw.detail){t.setDetail(M.DK,M.DF);t.setLayer('detail',true);}else{t.setDetail(1,95);}};
  /* soft shadows: set before the first frame so every material compiles once with VSM (switching later means recompiling every
     material, and some engine materials lost their look when that was tried). A switch needs a reload: ?mlhard = the old shadows. */
  M.sw.shadow=!/[?&#]mlhard\b/.test(q);
  M.SM=(q.match(/[?&#]mlsm=(\w+)/)||[])[1]||'vsm';
  if(M.sw.shadow)try{if(M.SM==='vsm'){renderer.shadowMap.type=THREE.VSMShadowMap;sun.shadow.radius=M.SR;if('blurSamples' in sun.shadow)sun.shadow.blurSamples=M.SB;}
    else{renderer.shadowMap.type=THREE.PCFShadowMap;sun.shadow.radius=M.PR;}}catch(e){console.warn('maplook shadow',e);}
  M.shadow=()=>{};
  /* the toon look draws straight to the screen (no post pass), so the warmth goes into the lights after applyTime */
  M.SUN=[1.05,.99,.86];M.SKY=[1.03,1,.92];M.GND=[1.07,1,.88];
  /* hemi colours are not set by applyTime, so keep their own base and write base x warmth (never multiply what we wrote last time) */
  const HB={},hw=(col,k,f,w)=>{const last=HB[k+'w'];if(!HB[k]||!last||!col.equals(last))HB[k]=col.clone();col.setRGB(HB[k].r*(1+(f[0]-1)*w),HB[k].g*(1+(f[1]-1)*w),HB[k].b*(1+(f[2]-1)*w));HB[k+'w']=col.clone();};
  try{if(typeof applyTime==='function'&&!applyTime.__ml){const a0=applyTime;applyTime=function(){const r=a0.apply(this,arguments);try{if(M.sw.warm){const w=M.W;
    sun.color.setRGB(sun.color.r*(1+(M.SUN[0]-1)*w),sun.color.g*(1+(M.SUN[1]-1)*w),sun.color.b*(1+(M.SUN[2]-1)*w));
    hw(hemi.color,'c',M.SKY,w);hw(hemi.groundColor,'g',M.GND,w);}else{hw(hemi.color,'c',M.SKY,0);hw(hemi.groundColor,'g',M.GND,0);}}catch(e){}return r;};applyTime.__ml=1;}}catch(e){console.warn('maplook warm',e);}
  M.warm=()=>{try{post.uniforms.warmK.value=M.sw.warm?M.W:0;}catch(e){}};
  M.set=o=>{Object.assign(M.sw,o||{});M.T.forEach(M.ground);M.shadow();M.warm();};
  /* Rottnest's ground may exist before this part's hook ran */
  (function loop(){try{const T=IBMAP&&IBMAP.I&&IBMAP.I.E&&IBMAP.I.E.terr;if(T&&!M.T.includes(T)){M.T.push(T);M.ground(T);}}catch(e){}
    try{M.warm();}catch(e){}setTimeout(loop,1500);})();
  console.log('MAPLOOK lab on');
  return M;})();
window.__MAPLOOK=MAPLOOK;
