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
// ---------- Rottnest ground as one 3D surface (Look Lab: ?ground3d until GROUND3D_LIVE is true) ----------
// Paul (13 Nov 2026): the beaches came out with pixel-step edges because the island's grass and sand are flat painted sheets
// (one big one and many small ones for bays and lawns). Here the island ground becomes one 3D surface, the same mesh as the real
// sea's seabed: grass inland, a smooth white beach sloping into the water, the seabed below. The look of the old sheets (paths,
// bike lanes, lawns, lakes) is photographed once from above into one texture and laid on the new surface inland, so nothing moves.
// The beach and everything near the water use the smooth shoreline, so the coast has no steps. Other maps are untouched.
const GROUND3D_LIVE=true;/* Paul approved, 13 Nov 2026 ('เสร็จแล้วขึ้นเกมส์ได้') */
const GROUND3D={on:(GROUND3D_LIVE||/[?&#]ground3d\b/.test(location.search+location.hash))&&TOON_ON,done:false,hidden:[]};
(function(){if(!GROUND3D.on)return;
  function sheets(){/* the flat painted ground pieces of the island: the big ground and the small bay/lawn sheets */
    const out=[],B=new THREE.Box3(),inv=new THREE.Matrix4().copy(scene.matrixWorld).invert();scene.updateMatrixWorld(true);
    scene.traverse(o=>{if(!o.isMesh||o.__g3||!o.geometry||!o.material||Array.isArray(o.material)||!o.material.map||(o.name||'').startsWith('sea')||o.name==='paths3d')return;
      if(!(o.material.isMeshLambertMaterial||o.material.isMeshStandardMaterial||o.material.isMeshPhongMaterial))return;
      B.setFromObject(o).applyMatrix4(inv);const w=B.max.x-B.min.x,d=B.max.z-B.min.z;if(w<4||d<4||B.max.y-B.min.y>.03||B.min.y<-.02||B.max.y>.07)return;
      if(B.max.x<TB.x1||B.min.x>TB.x2||B.max.z<TB.z1||B.min.z>TB.z2)return;out.push(o);});return out;}
  function bake(list){/* photograph the sheets from straight above, lit by plain white light only, into a texture in world space */
    const W0=TB.x1,W1=TB.x2,Z0=TB.z1,Z1=TB.z2,PX=8,TW=Math.min(4096,Math.round((W1-W0)*PX)),TH=Math.min(4096,Math.round((Z1-Z0)*PX));
    const rt=new THREE.WebGLRenderTarget(TW,TH,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    const sx=scene.scale.x,xa=sx<0?-W1:W0,xb=sx<0?-W0:W1;/* world x of the island's two ends (the island is drawn mirrored) */
    const cam=new THREE.OrthographicCamera(xa,xb,-Z0,-Z1,.1,200);cam.up.set(0,0,-1);cam.position.set(0,100,0);cam.lookAt(0,0,0);cam.layers.set(7);cam.updateProjectionMatrix();
    const lights=[];scene.traverse(o=>{if(o.isLight&&o.visible){lights.push(o);o.visible=false;}});const amb=new THREE.AmbientLight(0xffffff,1);scene.add(amb);
    const vis=list.map(o=>o.visible);list.forEach(o=>{o.visible=true;});/* far ground chunks are switched off by the streaming cull: switch them on for the photo */
    const fog=scene.fog;scene.fog=null;list.forEach(o=>o.layers.enable(7));/* unlit copies of each sheet's own picture (the island's toon light setup would bake dark) */const sw=list.map(o=>{const m=o.material,b=new THREE.MeshBasicMaterial({map:m.map,color:m.color,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0,side:m.side,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});o.material=b;return[o,m,b];});const was=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();
    renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(was);renderer.setClearColor(cc,ca);
    sw.forEach(([o,m,b])=>{o.material=m;b.dispose();});list.forEach((o,i)=>{o.visible=vis[i];});list.forEach(o=>o.layers.disable(7));scene.remove(amb);lights.forEach(o=>{o.visible=true;});scene.fog=fog;
    /* a quick check that the photo came out (a few sample pixels are not all black) */let lit=0;try{const px=new Uint8Array(4);for(let k=1;k<10;k++){renderer.readRenderTargetPixels(rt,Math.round(TW*k/10),Math.round(TH*.5),1,1,px);if(px[3]>128&&px[0]+px[1]+px[2]>30)lit++;}}catch(e){lit=9;}
    if(!lit){rt.dispose();return null;}
    return{tex:rt.texture,box:new THREE.Vector4(xa,Z1,xb-xa,Z1-Z0)};/* uv: u=(x-xa)/w, v=(Z1-z)/(Z1-Z0) */}
  function apply(){const S4=SEA4;if(!S4||!S4.bed||!S4.tS||GROUND3D.done)return false;GROUND3D.done=true;const t0=performance.now();
    const list=sheets();const B=bake(list);if(!B){GROUND3D.done=false;GROUND3D.tries=(GROUND3D.tries||0)+1;console.warn('ground3d: bake came out dark, trying again');return false;}
    // which parts of the seabed mesh are inland ground (old look) and which are beach or sea (smooth new look)
    const mark=(mesh,on)=>{const g=mesh.geometry,P=g.attributes.position,a=new Float32Array(P.count),sd=new Float32Array(P.count);mesh.updateMatrixWorld(true);const v=new THREE.Vector3(),inv=new THREE.Matrix4().copy(scene.matrixWorld).invert();
      if(on)for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv);const t=S4.tS(v.x,v.z),bw=Math.max(.8,1.05+.7*vnoise(v.x*.3+11,v.z*.3));sd[i]=t<-.6?-1:Math.max(0,Math.min(1,t/(bw+.25)));/* 0 at the water, 1 at the back of the beach */a[i]=S4.beachMask(v.x,v.z)?0:Math.max(0,Math.min(1,(t-bw-.25)/1.4));/* fades from the smooth beach into the old look over about a unit and a half */
        if(t>0&&!S4.beachMask(v.x,v.z)&&P.getY(i)<0)P.setY(i,-.005);}/* inland ground sits right under where the old sheets were */
      g.setAttribute('landW',new THREE.BufferAttribute(a,1));g.setAttribute('sandT',new THREE.BufferAttribute(sd,1));P.needsUpdate=true;};
    mark(S4.bed,true);if(S4.bed2)mark(S4.bed2,false);
    const m=S4.bed.material,prev=m.onBeforeCompile,pk=m.customProgramCacheKey;const U={tG3:{value:B.tex},uG3:{value:B.box},uL2:{value:/[?&#]lawn2\b/.test(location.search+location.hash)?1:0}};
    m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);Object.assign(s.uniforms,U);
      s.vertexShader='attribute float landW;attribute float sandT;varying float vLW;varying float vST;varying vec2 vG3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLW=landW;vST=sandT;vG3=(modelMatrix*vec4(transformed,1.)).xz;');
      s.fragmentShader='uniform sampler2D tG3;uniform vec4 uG3;uniform float uL2;varying float vLW;varying float vST;varying vec2 vG3;\nfloat gh3(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gvn3(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh3(i),gh3(i+vec2(1.,0.)),f.x),mix(gh3(i+vec2(0.,1.)),gh3(i+1.),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(uL2>.5&&vST>-.5&&vLW<.999){/* Look Lab ?lawn2: the old beach recipe: damp sand at the water, pale dry sand, golden at the back, speckles, ripples */
  float u=clamp(vST,0.,1.);vec3 s0=vec3(0.6800,0.6661,0.5860),s1=vec3(0.8122,0.7969,0.7227),s2=vec3(0.9240,0.9075,0.8434),s3=vec3(0.9075,0.8832,0.7969),s4=vec3(0.8122,0.7818,0.6661);
  vec3 sc=u<.14?mix(s0,s1,u/.14):u<.3?mix(s1,s2,(u-.14)/.16):u<.85?mix(s2,s3,(u-.3)/.55):mix(s3,s4,(u-.85)/.15);
  float sp=gvn3(vG3*9.);sc*=(.97+.06*sp)*vec3(.93,.89,.80);if(gh3(floor(vG3*24.))>.985)sc*=1.06;else if(gh3(floor(vG3*24.)+3.)<.012)sc*=.86;
  if(u<.5)sc*=1.-.035*max(0.,sin(u*30.+gvn3(vG3*.8)*3.));diffuseColor.rgb=mix(sc,diffuseColor.rgb,smoothstep(.9,1.,vLW));}
if(vLW>.001){vec2 uv=vec2((vG3.x-uG3.x)/uG3.z,(uG3.y-vG3.y)/uG3.w);vec4 g3=texture2D(tG3,uv);float k=vLW*(1.-step(.5,g3.a)*step(max(g3.r,g3.g)+.05,g3.b));/* old water pixels in the sheets stay smooth sand */
  /* Paul (13 Nov): the painted paths and bike lanes go (3D ones come later): anything that is not grass or a salt lake becomes grass */
  vec3 c3=g3.rgb;float grassy=step(c3.r+.02,c3.g)*step(c3.b+.02,c3.g);float lake=step(c3.g+.06,c3.r)*step(c3.g,c3.b+.04);
  if(g3.a<.5||lake<.5){/* one even lawn everywhere inland; only the salt lakes keep their picture */float n=.5+.25*(sin(vG3.x*1.7+sin(vG3.y*1.3))+sin(vG3.y*2.1+sin(vG3.x*.9)));float n2=.5+.25*(sin(vG3.x*.31+vG3.y*.17)+sin(vG3.y*.43-vG3.x*.21));
    if(uL2>.5){/* Look Lab ?lawn2 (Paul, 13 Nov: the pixel lawn looked more real): the old ground's own recipe in world space: five lawn greens
       picked by two layers of soft noise, a little speckle, then short grass strokes and light patches like the painted look */
      vec2 q=vG3;float a1=gvn3(q*.17),a2=gvn3(q*.65+vec2(7.,3.)),sp=gvn3(q*6.)-.5;float t=a1*.62+a2*.38+sp*.2;
      vec3 G0=vec3(0.0546,0.1701,0.0385),G1=vec3(0.0892,0.2508,0.0494),G2=vec3(0.1139,0.2888,0.0582),G3=vec3(0.1450,0.3345,0.0677),G4=vec3(0.2349,0.4098,0.1011);
      vec3 g=t<.32?G0:t<.46?mix(G0,G1,smoothstep(.30,.34,t)):t<.6?mix(G1,G2,smoothstep(.44,.48,t)):t<.72?mix(G2,G3,smoothstep(.58,.62,t)):mix(G3,G4,smoothstep(.70,.74,t));
      float st=gvn3(vec2(q.x*7.,q.y*2.2))*.55+gvn3(vec2(q.x*2.4,q.y*8.))*.25+gvn3(q*21.)*.2;g*=.8+.4*st;g*=.93+.14*gvn3(q*.3);c3=g;}
    else c3=mix(vec3(.15,.32,.08),vec3(.19,.38,.10),n*.35+n2*.65);}
  diffuseColor.rgb=mix(diffuseColor.rgb,c3,k);}`);};
    m.customProgramCacheKey=()=>'g3d'+(pk?pk.call(m):'');m.needsUpdate=true;
    // the old sheets go away on Rottnest only
    GROUND3D.hidden=list;list.forEach(o=>{o.__g3=1;o.layers.set(31);});
    GROUND3D.ms=Math.round(performance.now()-t0);console.log('GROUND3D sheets '+list.length+' bake '+B.tex.image.width+'x'+B.tex.image.height+' '+GROUND3D.ms+' ms');return true;}
  // bake once the painted look has finished its passes (about 20 s after load) and the sea is up
  (function wait(){if(typeof SEA4!=='undefined'&&SEA4.bed&&SEA4.tS&&performance.now()>22000&&scene.scale.x<0){let ok=false;try{ok=apply();}catch(e){console.error('ground3d',e);return;}if(ok||(GROUND3D.tries||0)>8)return;}setTimeout(wait,1500);})();
  // show the old sheets again away from Rottnest, hide them back on the island
  (function loop(){try{if(GROUND3D.done){if((GROUND3D.sc=(GROUND3D.sc||0)+1)%4===0){/* ground pieces the streaming system builds later */sheets().forEach(o=>{if(!o.__g3){o.__g3=1;GROUND3D.hidden.push(o);}});}const on=scene.scale.x<0&&zoneOf(camTarget.x)==='island';GROUND3D.hidden.forEach(o=>{o.layers.set(on?31:0);});/* layer 31: the main camera never draws it, whatever other systems do with .visible */}}catch(e){}setTimeout(loop,300);})();
})();
