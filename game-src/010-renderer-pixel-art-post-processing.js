/* Rottnest 3D toon look is live (Paul, 13 Nov 2026); ?notoon shows the old look for comparison */
var TOON_ON=!/[?&#]notoon\b/.test(location.search+location.hash);
// ---------- renderer + pixel-art post-processing ----------
const stage=$('#stage');
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
const TOONR=TOON_ON;// ?toon: render like the Tree Lab (Paul, Nov 2026): sharper screen, no pixel post grade
const DPR=Math.min(window.devicePixelRatio||1,/[?&#]px4\b/.test(location.search+location.hash)||TOONR?2:1.5);// Look Lab ?px4: sharper screen
renderer.setPixelRatio(DPR);
// ?toon (Paul, Nov 2026: 'take the filter off, I want the Tree Lab colours'): straight to the screen like the lab, sRGB output with ACES tone mapping, no post pass (?toon&post keeps the old filter to compare)
const TOONR_POST=/[?&#]post\b/.test(location.search+location.hash);if(TOONR&&!TOONR_POST){renderer.toneMapping=THREE.NoToneMapping;}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const FOG=new THREE.Color('#78bfd0');
scene.background=FOG.clone();scene.fog=new THREE.Fog(FOG,20,46);
const camera=new THREE.PerspectiveCamera(30,1,.1,200);
const CAM_DIR=new THREE.Vector3(0,.6,.8).normalize();
let camDist=14,yaw=0,yawT=0,zm=1;
const camOff=new THREE.Vector3();
const rt=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
const CINE_ON=false;// Look Lab: Cinematic camera, Rottnest first
var CW_LIVE=true;var WEL4_LIVE=true;const WEL4_ON=WEL4_LIVE||/[?&#]wel4\b/.test(location.search+location.hash);// Look Lab: Wellington St in front of Perth Station, four lanes and a median (Paul, Nov 2026)
const CW_ON=WEL4_ON&&CW_LIVE,CW_RD=CW_ON?-1.4:0,CW_DN=CW_ON?-3.6:0;// CBD footpaths: the road moves 1.4 m north, the north side 3.6 m more
var PXB_LIVE=true;const PXB_ON=PXB_LIVE||/[?&#]pxb\b/.test(location.search+location.hash);// Look Lab: pixel buildings (3d shapes, pixel skins), Rottnest first
if(CINE_ON||PXB_ON){rt.depthTexture=new THREE.DepthTexture(2,2);rt.depthTexture.type=THREE.UnsignedIntType;}
const post=new THREE.ShaderMaterial({
  uniforms:Object.assign({tDiffuse:{value:rt.texture},res:{value:new THREE.Vector2(2,2)},tint:{value:new THREE.Vector3(1,1,1)},focus:{value:.45},px:{value:DPR},fade:{value:0},bloomK:{value:1},blurK:{value:1},toon:{value:TOONR?1:0},paint:{value:0},satK:{value:1},conK:{value:1},warmK:{value:0}},PXB_ON?{tDepth:{value:null},outl:{value:0},nf:{value:new THREE.Vector2(.1,200)}}:{}),
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:[
  (PXB_ON?'uniform sampler2D tDepth;uniform float outl;uniform vec2 nf;float pxZ(vec2 u){float d=texture2D(tDepth,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}':'')+'uniform sampler2D tDiffuse;uniform vec2 res;uniform vec3 tint;uniform float focus;uniform float px;uniform float fade;uniform float bloomK;uniform float blurK;uniform float toon;uniform float paint;uniform float satK;uniform float warmK;uniform float conK;varying vec2 vUv;',
  'vec3 box4(vec2 uv,float o){vec2 t=o/res;return(texture2D(tDiffuse,uv+vec2(t.x,t.y)).rgb+texture2D(tDiffuse,uv+vec2(-t.x,t.y)).rgb+texture2D(tDiffuse,uv+vec2(t.x,-t.y)).rgb+texture2D(tDiffuse,uv-t).rgb)*.25;}',
  'vec3 disc(vec2 uv,float r){vec3 a=vec3(0.);for(int i=0;i<14;i++){float fi=float(i);float ang=fi*2.39996;float rr=sqrt((fi+.5)/14.)*r;a+=texture2D(tDiffuse,uv+vec2(cos(ang),sin(ang))*rr/res).rgb;}return a/14.;}',
  'void main(){vec3 base=texture2D(tDiffuse,vUv).rgb;'+(PXB_ON?'if(outl>.5&&toon<.5){vec2 o=1./res;float z=pxZ(vUv);float e=max(max(pxZ(vUv+vec2(o.x,0.)),pxZ(vUv-vec2(o.x,0.))),max(pxZ(vUv+vec2(0.,o.y)),pxZ(vUv-vec2(0.,o.y))))-z;base=mix(base,base*vec3(.34,.3,.4),smoothstep(.05+z*.05,.1+z*.1,e)*.85);}':'')+'vec3 bl0=box4(vUv,1.5);base=base+(base-bl0)*.3*(1.-toon);float d=abs(vUv.y-focus);float b=smoothstep(.2,.68,d)*blurK;vec3 col=base;',
  'b*=1.-toon;if(b>.01){col=mix(base,disc(vUv,b*6.*px),b);}',
  'vec3 wide=disc(vUv,15.*px);col+=max(wide-vec3(.62),0.)*1.05*bloomK;',
  'col*=tint;'+(true?'{float L0=dot(col,vec3(.299,.587,.114));col*=mix(vec3(1.),mix(vec3(.96,.99,1.03),vec3(1.04,1.01,.95),smoothstep(.25,.7,L0)),1.-toon);}':'')+'float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.1-.14*toon);col=(col-.5)*1.08+.5;col=mix(col*vec3(.92,.97,1.08),col,smoothstep(.15,.6,l));',
  '{float sl=dot(col,vec3(.299,.587,.114));col=mix(vec3(sl),col,satK);col=(col-.5)*conK+.5;}'+'if(warmK>.001){float wl=dot(col,vec3(.299,.587,.114));vec3 wc=col*mix(vec3(1.02,1.,.96),vec3(1.07,1.02,.9),smoothstep(.2,.9,wl))+vec3(.025,.012,-.006)*(1.-wl);col=mix(col,wc,warmK);}'+/* warm tone (Look Lab ?maplook, Paul 21 Dec 2026) */'if(paint>.001){float pl=dot(col,vec3(.299,.587,.114));vec3 pg=col*.92+vec3(.04,.035,.05)*(1.-pl);pg=mix(vec3(pl),pg,1.15);pg*=mix(vec3(.97,.99,1.05),vec3(1.05,1.01,.95),smoothstep(.3,.85,pl));col=mix(col,pg,paint);}'+/* storybook grade (Look Lab ?farmpaint): lifted shadows, richer colour, warm highlights */
  'vec2 q=vUv-.5;col*=1.-dot(q,q)*(.9-.5*toon)*(1.-.65*paint);col=mix(col,vec3(.05,.06,.12),fade);gl_FragColor=vec4(col,1.);}'].join('\n'),
  depthTest:false,depthWrite:false});
const postScene=new THREE.Scene();const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));

/* phones/tablets turned upright (Paul, 20 Dec 2026, iPhone 12 Pro Max: 'เผลอเอียงเครื่อง ... เกมออกโหลดใหม่เลย'): the game is landscape only, so an upright
   screen never resizes the renderer or its render targets (re-allocating every buffer twice on a rotate is the memory spike iOS kills the tab for);
   the 'Turn your phone sideways' card covers it and the main loop rests (part 069). `?portrait` = old behaviour. */
function uprightLock(w,h){try{if(/[?&]portrait\b/.test(location.search)||window.__UPRIGHT)return false;/* __UPRIGHT: the hero view lab plays upright too */const t=matchMedia('(pointer:coarse)').matches;return t&&Math.min(screen.width||w,screen.height||h)<1100&&h>w;}catch(e){return false;}}
function resize(){
  const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;
  if(uprightLock(w,h)&&resize.done)return;resize.done=1;
  renderer.setSize(w,h,false);
  rt.setSize(Math.max(2,Math.floor(w*DPR)),Math.max(2,Math.floor(h*DPR)));
  post.uniforms.res.value.set(w*DPR,h*DPR);
  const a=w/h;camera.aspect=a;camera.fov=a<1?40:30;camDist=a<1?Math.min(34,14*1.05/a):14;
  camera.updateProjectionMatrix();scene.fog.near=camDist+5;scene.fog.far=camDist+30;
}
new ResizeObserver(resize).observe(stage);resize();


/* Outline control (Paul, 15 Dec 2026: 'เส้นขอบดำๆ ... ชัดและไม่กลืนเข้ากับ map'): one strength for every ink outline of the 3D cast.
   OLU.uK = width factor (1 = the old width; default .6 = 40% thinner), the line fades with camera distance (full under 25 units, 20% past 75),
   and colour goes from the old dark brown (slider 100%) to a warm green-brown at .6 and below. Slider in Settings (part 188-cozy), saved qc-outline. */
window.OLU=(function(){const U={uK:{value:.6},list:[],soft:0x5C5232};
  try{const v=parseFloat(localStorage.getItem('qc-outline'));if(isFinite(v))U.uK.value=Math.max(0,Math.min(1,v));}catch(e){}
  const FADE='(uOK*mix(1.,.2,smoothstep(25.,75.,length((modelViewMatrix*vec4(position,1.)).xyz))))';
  U.vs=src=>{let n=src;n=n.replace(/(transformed\s*\+=\s*normalize\(normal\)\s*\*)\s*([\d.]+)/,'$1('+'$2*'+FADE+')');n=n.replace(/(transformed\s*\+=\s*normal\s*\*\s*)([\d.]+)(?=;)/,'$1($2*'+FADE+')');n=n.replace(/(transformed\s*\+=\s*normal\s*\*\s*)uOut/,'$1uOut*'+FADE);n=n.replace(/normal\*uW/,'normal*uW*'+FADE);return n===src?src:'uniform float uOK;\n'+n;};
  U.paint=()=>{const k=U.uK.value,s=Math.max(0,Math.min(1,(1-k)/.4));U.list.forEach(r=>{r.c.copy(r.old).lerp(r.soft,s);});};
  U.set=k=>{U.uK.value=Math.max(0,Math.min(1,k));U.paint();try{localStorage.setItem('qc-outline',String(U.uK.value));}catch(e){}};
  /* register an ink material: m = MeshBasicMaterial (colour .color) or the anime ShaderMaterial (uC); lin = colour was converted to linear by hand */
  U.reg=(m,lin)=>{if(!m||m.__olu)return m;m.__olu=1;const col=m.isShaderMaterial?m.uniforms.uC.value:m.color;const soft=new THREE.Color(U.soft);if(lin)soft.convertSRGBToLinear();U.list.push({c:col,old:col.clone(),soft});
    if(m.isShaderMaterial){m.uniforms.uOK=U.uK;m.vertexShader=U.vs(m.vertexShader);m.needsUpdate=true;}
    else{const o=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=function(s,r){if(o)o.call(this,s,r);s.uniforms.uOK=U.uK;s.vertexShader=U.vs(s.vertexShader);};m.customProgramCacheKey=function(){return (key?key.call(this):'')+'ol';};m.needsUpdate=true;}
    U.paint();return m;};
  return U;})();
