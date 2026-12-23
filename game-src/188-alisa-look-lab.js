/* ===== Alisa in place of Kip (Paul, 23 Dec 2026: 'ใช้อลิสารุ่นเกม') =====
   Look Lab ?alisa (best with ?heroview): the game version of Alisa, the star mage (artifact 'อลิสา รุ่นเกม'; files in lib/engines/characters/alisa, loaded only with the flag),
   stands where Kip's model stands, on foot and in fights. Kip's own model keeps running underneath (hidden), so walking, hits, saves and rewards are untouched.
   ALISA.follow(C,dt,speed) is called after Kip's model has been posed (parts 188-anime-cast and brewmaster/scene.js); ALISA.cast(n) when an attack starts.
   Her cloth and skin shaders were drawn for a page with sRGB output and its own lamp: patch() re-reads the game's sun and sky light and writes sRGB itself. */
const ALISA_LIVE=false;
const ALISA=(()=>{
  const q=location.search+location.hash,A={on:ALISA_LIVE||/[?&#]alisa\b/.test(q),show:true,C:null,host:null,S:1.0,times:[[.26,.32,.54],[.34,.34,.60],[.46,.46,.80],[.36,.36,.84],[.12,.12,.33]]};
  if(!A.on)return A;
  const D='lib/engines/characters/alisa/',N=['bolt','whirl','shell','spring','pearl'],U={uAD:{value:1}},v=new THREE.Vector3(),done=new WeakSet();
  /* one tone scale for both homes: her shaders expect .3 of sky and 1 of sun */
  const K='float k=dot(outgoingLight,vec3(1.))/max(.001,dot(diffuseColor.rgb,vec3(1.)));',K2=K+`{float kA=dot(ambientLightColor,vec3(1./3.)),kD=0.;
    #if NUM_HEMI_LIGHTS > 0
    kA+=dot(mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5*dot(normal,hemisphereLights[0].direction)+.5),vec3(1./3.));
    #endif
    #if NUM_DIR_LIGHTS > 0
    kD=dot(directionalLights[0].color,vec3(1./3.));
    #endif
    k=.3+clamp((k-kA)/max(.05,kD),0.,1.);}`;
  function patch(m){if(!m||done.has(m)||!m.isMeshToonMaterial)return;done.add(m);const f=m.onBeforeCompile,c=m.customProgramCacheKey();
    m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.uAD=U.uAD;if(!s.fragmentShader.includes(K))console.warn('alisa: light line not found',c);
      s.fragmentShader='uniform float uAD;\n'+s.fragmentShader.replace(K,K2).replace('#include <encodings_fragment>','gl_FragColor.rgb=pow(max(gl_FragColor.rgb*uAD,vec3(0.)),vec3(1./2.2));');};
    m.customProgramCacheKey=()=>c+'-game';m.needsUpdate=true;}
  const load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=D+u+'.js?a1';s.onload=ok;s.onerror=()=>no(Error('alisa '+u));document.head.appendChild(s);});
  (async()=>{try{await load('materials');await load('companion');await Promise.all(['body_star','hair_long','hat_witch'].map(k=>load('alisa-'+k)));
    const C=COMPANION.create({who:'alisa',light:true,lite:true});C.stand(null);for(let i=0;i<20;i++)C.update(.03,0);
    C.root.name='alisa';C.root.traverse(o=>{o.__pxSkip=o.__islKeep=o.__engSkip=1;o.__al=1;if(o.isMesh)patch(o.material);});A.C=C;}catch(e){console.error('alisa',e);}})();
  A.follow=(H,dt,sp)=>{const C=A.C,G=H&&H.kipG;if(!C||!G||!H.root.visible&&A.host!==H)return;
    if(!A.show){G.visible=true;C.root.visible=false;return;}G.visible=false;C.root.visible=true;
    if(A.host!==H){if(A.host&&A.host.kipG)A.host.kipG.visible=true;H.root.add(C.root);A.host=H;A.lp=null;}
    H.root.getWorldPosition(v);const s=A.S/Math.max(.01,H.root.scale.y);C.root.scale.setScalar(s);C.root.position.set(0,0,0);
    /* real ground speed sets the stride; the feet use her own pace, not the jump between two frames */
    if(A.lp&&dt>0){const d=Math.hypot(v.x-A.lp.x,v.z-A.lp.z)/dt;if(d<30)A.v=(A.v||0)+(d-(A.v||0))*(1-Math.exp(-dt*9));}(A.lp=A.lp||new THREE.Vector3()).copy(v);
    const g=sp>.05?Math.max(1,Math.min(2,(A.v||0)/2)):0,fast=g>1.5&&!C.casting()?Math.max(1,Math.min(1.6,(A.v||0)/(2.9*A.S))):1;
    if(A.ft>0&&(A.ft-=dt)<=0)C.face(null);
    U.uAD.value=1-.55*Math.max(0,Math.min(1,typeof NIGHT!=='undefined'?NIGHT:0));C.spin(0);C.update(Math.min(.05,dt)*fast,g);};
  let side=0;A.cast=n=>{const C=A.C;if(!C||!A.show)return;const k=N[n],c=C.casts[k];if(n===4)side^=1;C.cast(k,n===4&&side===1,c.rel/A.times[n][0]);};
  A.hurt=()=>{if(A.C&&A.show){A.C.face('shock');A.ft=.55;}};
  A.ready=()=>!!(A.C&&A.show&&A.host);
  /* lab switch */
  const b=document.createElement('button');b.id='alisaBtn';b.type='button';b.style.cssText='position:fixed;left:calc(12px + env(safe-area-inset-left,0px));top:214px;z-index:40;min-height:40px;padding:6px 12px;border-radius:11px;border:2px solid #b9a6ec;background:rgba(44,36,84,.86);color:#f3ecff;font:700 13px/1.25 system-ui;display:none';
  const paint=()=>{b.textContent=A.C?(A.show?'อลิสา ⇄ Kip':'Kip ⇄ อลิสา'):'กำลังโหลดอลิสา';b.style.display=running&&!overlay&&!document.body.classList.contains('studio')?'block':'none';};b.onclick=()=>{A.show=!A.show;paint();};document.body.appendChild(b);setInterval(paint,700);
  console.log('ALISA lab on');return A;})();
window.__ALISA=ALISA;
