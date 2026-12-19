/* ===== Cozy cinematic look (Paul, 14 Dec 2026: 'ลองกับฉากจริงในเกม' + 'ขอดูทุก map หลักที่เปิดตอนนี้') =====
   Look Lab: ?cozy (remembered on the device as qc-cozy until ?nocozy). COZY_LIVE=false. window.__COZY
   Eight switches on the real game, every map, in a small panel (the clapper button on the left edge):
   sunset (the day cycle is drawn at 17:36 with a low sun, the save's clock is untouched), soft (more sky fill, warm bounce),
   grade (warm colour grade + vignette), shadow (soft/hard shadow map), ao (screen-space ambient occlusion from depth),
   fog (warm depth haze; off = the game's fog pushed away), dof (depth of field round Kip), cam (low slow drifting camera).
   The game draws straight to the screen (no post pass) on the toon look; with a switch on, this part draws the frame into
   its own target with a depth texture and adds one or two full-screen passes. With every switch off the game draws as before. */
var COZY_LIVE=false;/* Paul, 17 Dec 2026: "ปิดระบบ cinematic ก่อน" - off for everyone; ?cozy brings it back */
const COZY=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nocozy\b/.test(q))localStorage.removeItem('qc-cozy');else if(/[?&#]cozy\b/.test(q))localStorage.setItem('qc-cozy','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-cozy')==='1';}catch(e){}
  const no=/[?&#]nocozy\b/.test(q);return{on:(COZY_LIVE||lab)&&!no,lab:lab&&!no};})();
window.__COZY=COZY;
if(COZY.on&&typeof renderer!=='undefined'&&TOONR&&!TOONR_POST)(function(){
  const DEF={sunset:true,glow:true,soft:true,grade:true,shadow:true,ao:true,fog:true,dof:true,cam:true};
  const S0=Object.assign({},DEF);try{Object.assign(S0,JSON.parse(localStorage.getItem('qc-cozy-s2')||'{}'));}catch(e){}
  COZY.S=S0;COZY.hold=false;COZY.HOUR=17.2;COZY.GLOWH=19.7;
  /* live (Paul, 14 Dec 2026): Cinematic mode by map. Full set in Timber Town and Serpentine (and their side maps), golden light + long shadows only in Brick Town
     (no post pass), Rottnest (Paul, 15 Dec 2026: the full set there too) and nothing elsewhere. ?cozy = the lab panel on every map. Settings has the on/off switch (qc-cine), six part switches (qc-cine-s) and the blur slider (qc-dof). */
  const FULL={sunset:1,glow:1,soft:1,grade:1,shadow:1,ao:1,fog:1,dof:1,cam:1},GOLD={sunset:1,soft:1,shadow:1},NONE={shadow:1};
  COZY.MAPS={island:FULL,timber:FULL,tlow:FULL,tgorge:FULL,fern:FULL,fernpub:FULL,srp:FULL,sjar:FULL,srps:FULL,sdam:FULL,sscarp:FULL,brk:GOLD,bsalt:GOLD,bdig:GOLD,bflow:GOLD};
  COZY.dofK=1;try{const q=parseFloat(localStorage.getItem('qc-dof'));if(q>=0&&q<=1.6)COZY.dofK=q;}catch(e){}
  COZY.cine=true;try{COZY.cine=localStorage.getItem('qc-cine')!=='0';}catch(e){}
  /* Paul, 15 Dec 2026: 'แยกสวิตช': each part of the look has its own switch in Settings (saved qc-cine-s); the Background blur slider is the dof one */
  COZY.sub={light:1,glow:1,grade:1,ao:1,haze:1,cam:1};try{Object.assign(COZY.sub,JSON.parse(localStorage.getItem('qc-cine-s')||'{}'));}catch(e){}
  const SUBK={sunset:'light',soft:'light',glow:'glow',grade:'grade',ao:'ao',fog:'haze',cam:'cam'};
  /* Paul, 15 Dec 2026: 'ที่ rottnest map ให้ปิด golden light, low camera, warm colour นอกนั้นเปิดไว้ และตั้ง blur 20% ... default เฉพาะ map นี้': per-map defaults (COZY.DEFS by zone);
     what a player picks in Settings is kept per map (qc-cine-m) and beats the default; other maps use the old global values */
  COZY.DEFS={island:{light:0,grade:0,cam:0,dof:.2}};COZY.mem={};try{COZY.mem=JSON.parse(localStorage.getItem('qc-cine-m')||'{}')||{};}catch(e){}
  const zn=()=>{let z=null;try{z=zoneOf(player.x);}catch(e){}return z;};COZY.zn=zn;
  // Use the same transition times as the sun. Keep the player's evening
  // preferences and blur slider independent of daytime colour choices.
  const fern=z=>z==='fern'||z==='fernpub';
  const day={light:0,glow:0,grade:0,ao:1,haze:1,cam:1};
  const period=z=>fern(z)&&S.time>=396&&S.time<COZY.HOUR*60?z+'-day':z;
  const subOf=k=>{const z=zn(),key=period(z),M=COZY.mem[key],D=key===z?COZY.DEFS[z]:day;if(M&&M[k]!=null)return M[k];if(D&&D[k]!=null)return D[k];return COZY.sub[k];};COZY.subOf=subOf;
  const dofNow=()=>{const z=zn(),M=COZY.mem[z],D=COZY.DEFS[z];if(M&&M.dof!=null)return M.dof;if(D&&D.dof!=null)return D.dof;return COZY.dofK;};COZY.dofNow=dofNow;
  const memSet=(k,v)=>{const z=k==='dof'?zn():period(zn());if(!z)return;(COZY.mem[z]=COZY.mem[z]||{})[k]=v;try{localStorage.setItem('qc-cine-m',JSON.stringify(COZY.mem));}catch(e){}};
  const prof=()=>{if(COZY.lab&&!fern(zn()))return S0;if(!COZY.cine)return NONE;if(COZY.lab)return S0;let z=null;try{z=zoneOf(player.x);}catch(e){}return COZY.MAPS[z]||NONE;};COZY.prof=prof;
  const on=k=>{if(COZY.hold)return false;const p=prof();
    const linked=COZY.lab&&fern(zn())&&SUBK[k];
    if(linked){if(!COZY.cine||!subOf(SUBK[k]))return false;}
    else if(!p[k]||(!COZY.lab&&SUBK[k]&&subOf(SUBK[k])===0))return false;if(k==='ao'&&!COZY.lab){try{if(window.GFX&&GFX.level==='low')return false;}catch(e){}}return true;};COZY.is=on;
  /* golden hour holds through the day (6:36-17:12 game time), then the real evening and night take over: k = how much of the golden look is on */
  const gk=()=>{const h=S.time/60,H=COZY.HOUR;return h<6.6||h>=18.6?0:h<7.6?h-6.6:h<H?1:1-(h-H)/(18.6-H);};COZY.gk=gk;const _v=new THREE.Vector3();
  /* ---------- light: the day cycle drawn at sunset, softer fill ---------- */
  {const _at=applyTime;applyTime=function(){
    const h=S.time/60,k=gk(),g=on('sunset')&&k>0,sf=on('soft')&&k>0;
    if(!g&&!sf)return _at.apply(this,arguments);
    const t0=S.time;if(g&&h<COZY.HOUR)S.time=COZY.HOUR*60;try{_at.apply(this,arguments);}finally{S.time=t0;}
    try{if(g){/* a low sun from the side: long shadows */sun.position.lerp(_v.set(player.x-11,6,player.z+7.5),k);sun.target.position.set(player.x,0,player.z);sun.color.lerp(_c.setRGB(1,.72,.46),.6*k);sun.intensity*=1+.12*k;hemi.intensity*=1+.65*k;hemi.color.lerp(_c.setRGB(1,.8,.74),.45*k);}
      if(sf){hemi.intensity*=1+.3*k;sun.intensity*=1-.07*k;hemi.groundColor.lerp(_c.set(g?0xb98a78:0xb8a888),.5*k);}}catch(e){}};}
  const _c=new THREE.Color();
  /* lamps, windows and fairy lights switch on as if it were evening (only the night value, not the clock) */
  {const _nt=nightTick;nightTick=function(){const h=S.time/60;if(!(on('glow')&&(fern(zn())||prof().sunset))||h<6.6||h>=COZY.GLOWH||h<17.5)return _nt.apply(this,arguments);const t0=S.time;S.time=(h<7.6?18.6+(COZY.GLOWH-18.6)*(h-6.6):COZY.GLOWH)*60;try{return _nt.apply(this,arguments);}finally{S.time=t0;}};}
  /* ---------- shadows: soft (the game's own) or hard ---------- */
  let shSoft=true;
  function shadowType(soft){if(soft===shSoft)return;shSoft=soft;renderer.shadowMap.type=soft?THREE.PCFSoftShadowMap:THREE.BasicShadowMap;
    try{if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}catch(e){}
    scene.traverse(o=>{const m=o.material;if(!m)return;if(Array.isArray(m))m.forEach(x=>x.needsUpdate=true);else m.needsUpdate=true;});renderer.shadowMap.needsUpdate=true;}
  /* ---------- post passes ---------- */
  const dT=new THREE.DepthTexture(2,2);dT.type=THREE.UnsignedIntType;
  const rtA=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthTexture:dT});
  try{rtA.texture.encoding=renderer.outputEncoding;}catch(e){}
  const rtB=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false});
  const rtH=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false}),rtQ=rtH.clone(),rtQ2=rtH.clone();
  const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qScene=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);quad.frustumCulled=false;qScene.add(quad);
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const aoMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,extensions:{derivatives:true},
    uniforms:{tDiffuse:{value:rtA.texture},tDepth:{value:dT},nf:{value:new THREE.Vector2(.1,200)},thf:{value:1},aspect:{value:1},R:{value:.55},K:{value:2.3}},vertexShader:VS,
    fragmentShader:['precision highp float;uniform sampler2D tDiffuse,tDepth;uniform vec2 nf;uniform float thf,aspect,R,K;varying vec2 vUv;',
    'vec3 vp(vec2 uv){float d=texture2D(tDepth,uv).x;float z=(nf.x*nf.y)/((nf.y-nf.x)*d-nf.y);return vec3((uv*2.-1.)*vec2(thf*aspect,thf)*-z,z);}',
    'void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float d0=texture2D(tDepth,vUv).x;if(d0>.99995){gl_FragColor=vec4(c,1.);return;}',
    'vec3 p=vp(vUv);vec3 n=normalize(cross(dFdx(p),dFdy(p)));float ns=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float occ=0.;',
    'for(int i=0;i<12;i++){float fi=float(i);float r=R*sqrt((fi+.5)/12.);float a=ns+fi*2.399963;vec2 o=vec2(cos(a)/aspect,sin(a))*r/(-p.z*thf*2.);',
    'vec3 v=vp(vUv+o)-p;float d2=dot(v,v)+1e-4;occ+=max(dot(n,v)/sqrt(d2)-.14,0.)*max(1.-d2/(R*R*2.5),0.);}',
    'float ao=clamp(1.-occ/12.*K,0.,1.);ao=mix(1.,ao,smoothstep(90.,40.,-p.z));gl_FragColor=vec4(c*mix(vec3(.5,.44,.56),vec3(1.),ao),1.);}'].join('\n')});
  const fin=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{tDiffuse:{value:rtA.texture},tDepth:{value:dT},res:{value:new THREE.Vector2(2,2)},nf:{value:new THREE.Vector2(.1,200)},focus:{value:20},dofOn:{value:0},gradeOn:{value:0},hazeOn:{value:0},tBloom:{value:null},bloom:{value:0},tilt:{value:0},
      maxBlur:{value:6},warm:{value:0},tint:{value:new THREE.Vector3(1,1,1)},haze:{value:new THREE.Vector3(1,.8,.6)},hz:{value:new THREE.Vector3(18,.016,.5)}},vertexShader:VS,
    fragmentShader:['precision highp float;uniform sampler2D tDiffuse,tDepth;uniform vec2 res,nf;uniform sampler2D tBloom;uniform float focus,dofOn,gradeOn,hazeOn,maxBlur,warm,bloom,tilt;uniform vec3 tint,haze,hz;varying vec2 vUv;',
    'float lz(vec2 uv){float d=texture2D(tDepth,uv).x;return (nf.x*nf.y)/(nf.y-(nf.y-nf.x)*d);}',
    'void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float z=lz(vUv);',
    'if(dofOn>.5){float coc=clamp((abs(z-focus)-focus*.2)/(focus*1.1),0.,1.)*maxBlur;coc=max(coc,smoothstep(.2,.5,abs(vUv.y-.5))*maxBlur*tilt);if(coc>.4){vec3 acc=c;for(int i=0;i<18;i++){float fi=float(i);float r=sqrt((fi+.5)/18.)*coc;float a=fi*2.399963;acc+=texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*r/res).rgb;}c=acc/19.;}}',
    'if(hazeOn>.5){float h=(1.-exp(-max(z-hz.x,0.)*hz.y))*hz.z;c=mix(c,haze,h);}',
    'if(bloom>0.){vec3 b=texture2D(tBloom,vUv).rgb*bloom;c=1.-(1.-c)*(1.-min(b,1.));}',
    'if(gradeOn>.5){vec3 l=pow(max(c,0.),vec3(2.2));l*=1.06;l*=mix(vec3(1.),tint,warm*.2);l*=mix(vec3(1.03,1.,.96),vec3(1.07,1.,.9),warm);',
    'float lum=dot(l,vec3(.2126,.7152,.0722));l=mix(vec3(lum),l,1.14);l+=vec3(.012,.006,.022)*(1.-smoothstep(0.,.3,lum));',
    'l=mix(l,l*l*(3.-2.*l),.12);c=pow(clamp(l,0.,1.),vec3(1./2.2));c*=mix(.84,1.,smoothstep(.98,.34,length(vUv-.5)));}',
    'gl_FragColor=vec4(c,1.);}'].join('\n')});
  const brMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:null},thr:{value:.82}},vertexShader:VS,
    fragmentShader:'precision highp float;uniform sampler2D tDiffuse;uniform float thr;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=max(c.r,max(c.g,c.b));float k=smoothstep(thr,1.,l);float warm=clamp((c.r-c.b)*2.2,0.,1.);gl_FragColor=vec4(c*k*(.35+.65*warm),1.);}'});
  const blMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,
    fragmentShader:'precision highp float;uniform sampler2D tDiffuse;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*.227;c+=(texture2D(tDiffuse,vUv+d*1.385).rgb+texture2D(tDiffuse,vUv-d*1.385).rgb)*.316;c+=(texture2D(tDiffuse,vUv+d*3.231).rgb+texture2D(tDiffuse,vUv-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'});
  COZY.ao=aoMat;COZY.fin=fin;
  const sz=new THREE.Vector2(),kp=new THREE.Vector3(),fogKeep={n:null,f:null,over:false},HZ=new THREE.Color();
  const R0=renderer.render;let tC=0,camBase=null,camLast=performance.now();
  function camTick(){const now=performance.now(),dt=Math.min(.1,(now-camLast)/1000);camLast=now;const c=on('cam')&&running;/* panels (mailbox, bag...) no longer end the camera mode: it used to reset on open and pull in again on close (Paul, 15 Dec 2026: 'คุยกับ mailbox เสร็จแล้วกล้องซูมเข้ามา') */
    if(c){if(!camBase)camBase={yaw:yawT,zm:zm,dir:CAM_DIR.clone(),t:0};camBase.t+=dt;const r=(COZY.TILT||36)*Math.PI/180;CAM_DIR.set(0,Math.sin(r),Math.cos(r));
      if(camBase.t<1.6&&!overlay)zm+=(Math.min(camBase.zm,COZY.ZM||.72)-zm)*(1-Math.exp(-dt*2.5));/* only the first moments: afterwards the player's own zoom stays (Paul, 15 Dec 2026: 'ทำไมซูมออกไม่ได้') */}
    else if(camBase){CAM_DIR.copy(camBase.dir);zm=camBase.zm;camBase=null;}}
  function fogTick(){const f=scene.fog;if(!f||f.near===undefined)return;const off=!on('fog')&&!COZY.hold;
    if(off){if(!fogKeep.over||f.far<5000){fogKeep.n=f.near;fogKeep.f=f.far;}f.near=9000;f.far=9900;fogKeep.over=true;}
    else if(fogKeep.over){if(f.far>5000&&fogKeep.f!=null){f.near=fogKeep.n;f.far=fogKeep.f;}fogKeep.over=false;}}
  renderer.render=function(s,c){
    if(s!==scene||c!==camera||this.getRenderTarget()!==null)return R0.call(this,s,c);
    try{camTick();if(COZY.lab){fogTick();shadowType(COZY.hold?true:!!S0.shadow);}}catch(e){}
    const ao=on('ao'),dof=on('dof')&&dofNow()>.02,gr=on('grade'),hz=on('fog'),bl=on('glow');
    if(!(ao||dof||gr||hz||bl)||overlay==='title'||overlay==='slots')return R0.call(this,s,c);
    this.getDrawingBufferSize(sz);if(rtA.width!==sz.x||rtA.height!==sz.y){rtA.setSize(sz.x,sz.y);rtB.setSize(sz.x,sz.y);rtH.setSize(sz.x>>1,sz.y>>1);rtQ.setSize(sz.x>>2,sz.y>>2);rtQ2.setSize(sz.x>>2,sz.y>>2);}
    this.setRenderTarget(rtA);R0.call(this,s,c);
    let src=rtA.texture;const thf=Math.tan(c.fov*Math.PI/360);
    if(ao){const u=aoMat.uniforms;u.nf.value.set(c.near,c.far);u.thf.value=thf;u.aspect.value=c.aspect;quad.material=aoMat;this.setRenderTarget(rtB);R0.call(this,qScene,qCam);src=rtB.texture;}
    if(bl){brMat.uniforms.tDiffuse.value=src;quad.material=brMat;this.setRenderTarget(rtH);R0.call(this,qScene,qCam);
      quad.material=blMat;const bu=blMat.uniforms;for(let i=0;i<2;i++){const k=(i+1)*1.4;bu.tDiffuse.value=i?rtQ2.texture:rtH.texture;bu.d.value.set(k/rtQ.width,0);this.setRenderTarget(rtQ);R0.call(this,qScene,qCam);bu.tDiffuse.value=rtQ.texture;bu.d.value.set(0,k/rtQ.height);this.setRenderTarget(rtQ2);R0.call(this,qScene,qCam);}}
    const u=fin.uniforms;u.tDiffuse.value=src;u.tBloom.value=rtQ2.texture;u.bloom.value=bl?(COZY.bloomK||.5):0;u.tilt.value=COZY.tilt==null?.9:COZY.tilt;u.res.value.copy(sz);u.nf.value.set(c.near,c.far);
    kp.set(MIR?-camTarget.x:camTarget.x,camTarget.y,camTarget.z);u.focus.value=c.position.distanceTo(kp);
    u.dofOn.value=dof?1:0;u.gradeOn.value=gr?1:0;u.hazeOn.value=hz?1:0;u.maxBlur.value=(COZY.blur||4.2)*dofNow()*sz.y/720;
    const wk=on('sunset')?gk():0,ss=wk>.5;u.warm.value=.3+.7*wk;try{u.tint.value.copy(post.uniforms.tint.value);}catch(e){}
    try{HZ.copy(scene.fog.color);if(ss)HZ.lerp(_c.setRGB(1,.74,.52),.55);u.haze.value.set(HZ.r,HZ.g,HZ.b);u.hz.value.set(u.focus.value*1.15,COZY.hazeD||.02,ss?.5:.36);}catch(e){}
    quad.material=fin;this.setRenderTarget(null);R0.call(this,qScene,qCam);};
  /* ---------- Settings: Cinematic mode switch (next to Graphics / Camera tilt) ---------- */
  {const st2=document.createElement('style');st2.textContent='#cineBtn,#cineSub .cineS{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;text-align:left!important}#cineSub .cineS{padding:8px 10px!important;font-size:13px!important}#cineBtn i,#cineSub .cineS i{flex:none!important;position:static!important;display:inline-flex!important;align-items:center;justify-content:center;min-width:46px;height:24px;padding:0 8px;box-sizing:border-box;border-radius:12px!important;font:800 12px/1 system-ui,sans-serif;letter-spacing:.5px;font-style:normal;background:#c9c2b6!important;color:#6b6358!important;box-shadow:inset 0 0 0 2px #a89f90;transition:background .15s}#cineBtn i::after,#cineSub .cineS i::after{content:\'OFF\'!important;position:static!important;width:auto!important;height:auto!important;background:none!important;box-shadow:none!important;border-radius:0!important}#cineBtn.on i,#cineSub .cineS.on i{background:#3fae5a!important;color:#fff!important;box-shadow:inset 0 0 0 2px #2c8a44}#cineBtn.on i::after,#cineSub .cineS.on i::after{content:\'ON\'!important;left:auto!important}#cineSub .cineS.on{background:#eaf7ec!important}#cineSub .cineS:not(.on){background:#f1ece2!important}';document.head.appendChild(st2);
    const paintC=b=>{b.classList.toggle('on',!!COZY.cine);b.setAttribute('aria-pressed',COZY.cine?'true':'false');};
    COZY.setCine=function(v){COZY.cine=!!v;try{localStorage.setItem('qc-cine',v?'1':'0');}catch(e){}const b=document.getElementById('cineBtn');if(b)paintC(b);if(COZY.paintSub)COZY.paintSub();};
    (function addBtn(n){const u=document.getElementById('tiltBtn')||(n>8?document.getElementById('unstuckBtn'):null);if(!u)return setTimeout(()=>addBtn((n||0)+1),500);
      const b=document.createElement('button');b.className='panel hudBtn more';b.id='cineBtn';b.type='button';b.setAttribute('role','switch');b.innerHTML='<span>Cinematic mode</span><i></i>';
      b.onclick=e=>{e.stopPropagation();COZY.setCine(!COZY.cine);try{toast(COZY.cine?'🎬 Cinematic mode on':'🎬 Cinematic mode off',1.6);}catch(e){}};u.parentNode.insertBefore(b,u.nextSibling);paintC(b);
      /* Paul, 15 Dec 2026: 'DOF สามารถตั้งค่าแบบ slider ได้ไม๊': blur strength 0-160% (0 = no depth of field), saved qc-dof */
      const r=document.createElement('div');r.className='panel hudBtn more';r.id='dofRow';r.style.cssText='display:flex;align-items:center;gap:10px';
      r.innerHTML='<span style="flex:none">Background blur</span><input id="dofSl" type="range" min="0" max="160" step="5" style="flex:1;min-width:0;accent-color:#e8893a"><b id="dofVal" style="flex:none;min-width:38px;text-align:right;font-weight:600"></b>';
      const SW=[['light','Golden light'],['glow','Lamp glow'],['grade','Warm colours'],['ao','Soft shadows'],['haze','Haze'],['cam','Low camera']];
      const g=document.createElement('div');g.id='cineSub';g.style.cssText='display:grid;grid-column:1/-1;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px';
      g.innerHTML=SW.map(x=>'<button type="button" class="panel hudBtn more cineS" data-k="'+x[0]+'" role="switch"><span>'+x[1]+'</span><i></i></button>').join('');
      const paintS=()=>{g.querySelectorAll('.cineS').forEach(q=>{const v=subOf(q.dataset.k)!==0;q.classList.toggle('on',v);q.setAttribute('aria-pressed',v?'true':'false');});g.style.opacity=COZY.cine?1:.45;COZY.paintLab?.();};
      ['click','pointerdown','touchstart'].forEach(n=>g.addEventListener(n,e=>e.stopPropagation()));
      g.addEventListener('click',e=>{const q=e.target.closest('.cineS');if(!q)return;const k=q.dataset.k;memSet(k,subOf(k)===0?1:0);paintS();});
      COZY.paintSub=paintS;paintS();
      b.parentNode.insertBefore(g,b.nextSibling);      b.parentNode.insertBefore(r,g.nextSibling);const sl=r.querySelector('#dofSl'),vl=r.querySelector('#dofVal');sl.value=Math.round(dofNow()*100);
      const shw=()=>{vl.textContent=sl.value==0?'Off':sl.value+'%';};shw();
      ['click','pointerdown','touchstart'].forEach(n=>r.addEventListener(n,e=>e.stopPropagation()));
      sl.addEventListener('input',()=>{memSet('dof',sl.value/100);shw();});
      /* Paul, 15 Dec 2026: 'แถบเลื่อน Outline': ink outline strength 0-100% (100 = the old width and colour; default 60), saved qc-outline */
      if(window.OLU){const o=document.createElement('div');o.className='panel hudBtn more';o.id='olRow';o.style.cssText='display:flex;align-items:center;gap:10px';
        o.innerHTML='<span style="flex:none">Outline</span><input id="olSl" type="range" min="0" max="100" step="5" style="flex:1;min-width:0;accent-color:#e8893a"><b id="olVal" style="flex:none;min-width:38px;text-align:right;font-weight:600"></b>';
        r.parentNode.insertBefore(o,r.nextSibling);const os=o.querySelector('#olSl'),ov=o.querySelector('#olVal');os.value=Math.round(OLU.uK.value*100);
        const sh2=()=>{ov.textContent=os.value==0?'Off':os.value+'%';};sh2();['click','pointerdown','touchstart'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
        os.addEventListener('input',()=>{OLU.set(os.value/100);sh2();});}
      /* the switches and the slider follow the map Kip is in */
      let lz=null;setInterval(()=>{const z=period(zn());if(z===lz)return;lz=z;paintS();sl.value=Math.round(dofNow()*100);shw();},700);})(0);}
  if(COZY.lab){
  /* ---------- the panel ---------- */
  const st=document.createElement('style');
  st.textContent='#cozyBtn{position:fixed;z-index:70;left:calc(env(safe-area-inset-left,0px) + 8px);top:42%;width:44px;height:44px;border-radius:50%;border:3px solid #a8703f;background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3);box-shadow:0 3px 0 #6e4220,0 4px 10px rgba(0,0,0,.25);font-size:20px;padding:0;cursor:pointer;touch-action:manipulation}'+
    '#cozyP{position:fixed;z-index:70;left:calc(env(safe-area-inset-left,0px) + 8px);top:calc(42% + 50px);width:208px;max-height:52vh;overflow:auto;background:#fdf6e7;border:3px solid #a8703f;border-radius:14px;padding:8px;box-shadow:0 6px 18px rgba(0,0,0,.3);font:500 13px/1.25 Kanit,system-ui,sans-serif;color:#4a3020}'+
    '#cozyP[hidden]{display:none}#cozyP b{display:block;font-size:13px;margin:0 2px 6px}#cozyP .r{display:flex;gap:6px;margin-bottom:6px}'+
    '#cozyP button{font:inherit;color:inherit;border:2px solid #d9c39a;background:#fffaf0;border-radius:9px;padding:6px 8px;min-height:34px;cursor:pointer;touch-action:manipulation}'+
    '#cozyP .r button{flex:1;padding:6px 2px;border-color:#a8703f}#cozyP .t{display:block;width:100%;text-align:left;margin-bottom:5px}'+
    '#cozyP .t[aria-pressed="true"]{background:#e8893a;border-color:#e8893a;color:#fff}#cozyP .h{background:#7a4e2d;color:#fdf6e7;user-select:none;-webkit-user-select:none;touch-action:none}'+
    'body.studio #cozyBtn,body.studio #cozyP{display:none}';
  document.head.appendChild(st);
  const btn=document.createElement('button');btn.id='cozyBtn';btn.type='button';btn.textContent='🎬';btn.title='Cozy look lab';if(!/[?&#]cozy\b/.test(location.search+location.hash))btn.style.setProperty('display','none','important');/* Paul 19 Dec 2026: 'เอาปุ่มนี้ออก' — the clapper button shows only when the address has ?cozy */document.body.appendChild(btn);
  const P=document.createElement('div');P.id='cozyP';P.hidden=true;document.body.appendChild(P);
  const NAMES=[['sunset','แสงเย็นสีทอง'],['glow','ไฟโคม+หน้าต่างเรืองแสง'],['soft','แสงธรรมชาตินุ่ม'],['grade','โทนสีอุ่น'],['shadow','เงานุ่ม'],['ao','เงาตามซอกมุม (AO)'],['fog','หมอกบรรยากาศ'],['dof','เบลอขอบบน-ล่าง'],['cam','กล้องต่ำ ใกล้ตัว']];
  P.innerHTML='<b>Cozy Look Lab</b><div class="r"><button data-a="1">เปิดหมด</button><button data-a="0">ปิดหมด</button></div><button class="t h" data-h="1">กดค้าง = แบบเดิม</button>'+NAMES.map(n=>'<button class="t" data-k="'+n[0]+'">'+n[1]+'</button>').join('');
  const labValue=k=>fern(zn())&&SUBK[k]?!!subOf(SUBK[k]):S0[k];
  COZY.paintLab=()=>P.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',labValue(b.dataset.k)?'true':'false'));
  function paint(){COZY.paintLab();try{localStorage.setItem('qc-cozy-s2',JSON.stringify(S0));}catch(e){}}
  COZY.set=function(o){Object.assign(S0,o);paint();};
  [btn,P].forEach(el=>['pointerdown','pointerup','touchstart','mousedown','click','wheel'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation())));
  btn.addEventListener('click',()=>{P.hidden=!P.hidden;});
  P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){const k=b.dataset.k;if(fern(zn())&&SUBK[k]){memSet(SUBK[k],labValue(k)?0:1);COZY.paintSub();}else{S0[k]=!S0[k];paint();}}else if(b.dataset.a){const v=b.dataset.a==='1';NAMES.forEach(([k])=>{if(fern(zn())&&SUBK[k])memSet(SUBK[k],+v);else S0[k]=v;});COZY.paintSub();paint();}});
  const hb=P.querySelector('[data-h]');hb.addEventListener('pointerdown',e=>{e.preventDefault();COZY.hold=true;});['pointerup','pointercancel','pointerleave'].forEach(n=>hb.addEventListener(n,()=>{COZY.hold=false;}));hb.addEventListener('contextmenu',e=>e.preventDefault());
  paint();
  }
})();
