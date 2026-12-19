/* Anime Character Engine (Paul Perth Library, lib/engines/characters/anime.js) · Paul, 23 Nov 2026
   "ตัวละครในเกม npc ต่าง ๆ ออกแบบให้สมจริงกว่านี้ แนว 3D cartoon" + his reference pictures of an anime-style 3D RPG: taller figures
   (head about a fifth of the height), two-part arms and legs that bend at the knee and elbow, layered clothes with trim, belts, pouches
   and boots, big anime eyes with two highlights, a crisp two-tone cel shade with warm shadows, a soft rim light and a thin ink outline.
   Paul chose: the cast stays animals (quokka, pelican, koala, gull, owl, osprey, possum, sea turtle), drawn in that style.
   ANIME_CHARS.create(spec, {gammaOut}) -> {root, update(dt, speed), spec}. speed 0 idle, 1 walk, 2 run. Units: metres, feet at y=0, facing +z.
   Fictional designs only. */
(function(){'use strict';
let GAMMA=false;const L2=c=>GAMMA?c:c.convertSRGBToLinear(),ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const grad=(()=>{const t=new THREE.DataTexture(new Uint8Array([150,150,150,255,255,255,255,255]),2,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;})();
const RIM={value:.32};
/* cel shade: two tones, the shadow tone pulled warm (anime skin and cloth shadows are warm, not grey), plus a soft rim light */
function cel(col,o){o=o||{};const m=new THREE.MeshToonMaterial({color:L2(new THREE.Color(col)),gradientMap:grad,map:o.map||null,transparent:!!o.transparent,alphaTest:o.alphaTest||0,side:o.side||THREE.FrontSide});
  m.onBeforeCompile=s=>{s.uniforms.uRim=RIM;s.fragmentShader='uniform float uRim;\n'+s.fragmentShader.replace('#include <dithering_fragment>',
    '{vec3 vd=normalize(vViewPosition);float r=pow(1.0-abs(dot(normalize(vNormal),vd)),2.6);gl_FragColor.rgb+=r*uRim*vec3(1.0,.96,.88);float lum=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(1.05,.95,1.02),.25*(1.0-smoothstep(.15,.55,lum)));}\n#include <dithering_fragment>');};
  m.customProgramCacheKey=()=>'animecel';return m;}
const INK=new THREE.ShaderMaterial({uniforms:{uW:{value:.011},uC:{value:new THREE.Color(0x2a1a14)}},side:THREE.BackSide,
  vertexShader:'uniform float uW;void main(){vec3 p=position+normal*uW;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}'});if(window.OLU)OLU.reg(INK,false);
function cnv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=ENC();t.anisotropy=4;t.__c=c;return t;}
/* parts: every mesh also gets an ink hull (skipped for tiny bits) */
function part(parent,geo,mat,x,y,z,o){o=o||{};const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(o.s)m.scale.set(...o.s);if(o.r)m.rotation.set(...o.r);m.castShadow=true;m.receiveShadow=true;parent.add(m);
  if(!o.noInk){const k=new THREE.Mesh(geo,INK);k.raycast=()=>{};m.add(k);}return m;}
const SPH=(r,a,b)=>new THREE.SphereGeometry(r,a||20,b||14),CYL=(r1,r2,h,n)=>new THREE.CylinderGeometry(r1,r2,h,n||14,1);
function lathe(pts,n){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n||22);}
/* a limb: upper and lower segment, round joints; returns the two pivots */
function limb(parent,x,y,z,l1,l2,r1,r2,m1,m2,foot){const a=new THREE.Group();a.position.set(x,y,z);parent.add(a);
  part(a,CYL(r1,r1*.9,l1),m1,0,-l1/2,0);part(a,SPH(r1*1.02,14,10),m1,0,0,0);const b=new THREE.Group();b.position.set(0,-l1,0);a.add(b);
  part(b,SPH(r1*.92,14,10),m2,0,0,0);part(b,CYL(r1*.9,r2,l2),m2,0,-l2/2,0);if(foot)foot(b,-l2);return{a,b};}
/* ---------- textures ---------- */
function shirtTex(base,pat,trim){return cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle=trim;g.fillStyle=trim;
  if(pat==='knot'){g.lineWidth=3;for(let i=0;i<8;i++){const cx=w*(i+.5)/8,cy=h*.6;g.save();g.translate(cx,cy);g.scale(.5,.5);g.translate(-cx,-cy);g.beginPath();g.moveTo(cx-18,cy);g.quadraticCurveTo(cx,cy-26,cx+18,cy);g.quadraticCurveTo(cx,cy+26,cx-18,cy);g.stroke();g.beginPath();g.moveTo(cx,cy-18);g.quadraticCurveTo(cx+26,cy,cx,cy+18);g.quadraticCurveTo(cx-26,cy,cx,cy-18);g.stroke();g.restore();}g.fillRect(0,h*.84,w,6);g.fillRect(0,h*.1,w,4);}
  else if(pat==='stripes'){for(let y=0;y<h;y+=28)g.fillRect(0,y,w,11);}
  else if(pat==='floral'){for(let i=0;i<46;i++){const x=(i*53)%w,y=(i*97)%h;for(let p=0;p<5;p++){g.beginPath();g.arc(x+Math.cos(p*1.26)*7,y+Math.sin(p*1.26)*7,5,0,7);g.fill();}g.fillStyle='#f6e27a';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.fillStyle=trim;}}
  else if(pat==='coat'){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(w*.49,0,w*.02,h);g.fillStyle='#e8c35a';for(let y=40;y<h;y+=40){g.beginPath();g.arc(w*.45,y,5,0,7);g.fill();g.beginPath();g.arc(w*.55,y,5,0,7);g.fill();}g.fillRect(0,h*.92,w,6);}
  else if(pat==='ranger'){g.fillRect(w*.49,0,w*.02,h);g.fillRect(w*.3,h*.2,w*.12,h*.12);g.fillRect(w*.58,h*.2,w*.12,h*.12);g.fillStyle='#e8c35a';g.beginPath();g.arc(w*.36,h*.3,8,0,7);g.fill();}
  else if(pat==='check'){g.globalAlpha=.5;for(let x=0;x<w;x+=40)g.fillRect(x,0,16,h);for(let y=0;y<h;y+=40)g.fillRect(0,y,w,16);g.globalAlpha=.3;g.fillStyle='#000';for(let x=0;x<w;x+=40)g.fillRect(x+6,0,3,h);g.globalAlpha=1;}
  else if(pat==='hibiscus'){for(let i=0;i<14;i++){const x=(i*71+30)%w,y=(i*113+40)%h;g.fillStyle=trim;for(let p=0;p<5;p++){g.beginPath();g.ellipse(x+Math.cos(p*1.26)*13,y+Math.sin(p*1.26)*13,12,8,p*1.26,0,7);g.fill();}g.fillStyle='#f6d23a';g.beginPath();g.arc(x,y,5,0,7);g.fill();}}
  else if(pat==='knit'){g.globalAlpha=.25;g.fillStyle='#000';for(let y=0;y<h;y+=8)for(let x=(y/8%2)*6;x<w;x+=12)g.fillRect(x,y,6,4);}
  const n=g.getImageData(0,0,w,h);for(let i=0;i<n.data.length;i+=4){const v=(Math.random()-.5)*10;n.data[i]+=v;n.data[i+1]+=v;n.data[i+2]+=v;}g.putImageData(n,0,0);});}
/* the face: big anime eyes (iris gradient, pupil, two highlights, a heavy upper lash line), brows, blush and a small mouth, drawn on a
   transparent patch that sits just over the front of the head */
function faceTex(f){return cnv(512,384,(g,w,h)=>{const ex=f.eyeX||.3,ey=f.eyeY||.5,ew=(f.eyeW||.1)*w,eh=(f.eyeH||.17)*h;
  if(f.mask){g.fillStyle=f.mask;g.beginPath();g.ellipse(w*.5,h*ey,w*.46,eh*.55,0,0,7);g.fill();}
  [-1,1].forEach(s=>{const cx=w*(.5+s*(.5-ex)),cy=h*ey;
    if(f.blush){g.fillStyle='rgba(255,120,130,.35)';g.beginPath();g.ellipse(cx+s*ew*.25,cy+eh*.75,ew*.7,eh*.22,0,0,7);g.fill();}
    if(f.smile){/* smiling eyes (Paul, 23 Nov 2026, Kip): closed happy arcs ^ ^ with a little lash at the outer end */g.strokeStyle='#1a0f0c';g.lineCap='round';g.lineWidth=eh*.24;g.beginPath();g.ellipse(cx,cy+eh*.45,ew*.92,eh*.8,0,Math.PI*1.12,Math.PI*1.88);g.stroke();g.lineWidth=eh*.13;g.beginPath();g.moveTo(cx+s*ew*.86,cy+eh*.02);g.lineTo(cx+s*ew*1.2,cy-eh*.18);g.stroke();}
    else{    g.fillStyle='#fffdf8';g.beginPath();g.ellipse(cx,cy,ew,eh,0,0,7);g.fill();
    const ig=g.createLinearGradient(0,cy-eh,0,cy+eh);ig.addColorStop(0,'#1a1010');ig.addColorStop(.45,f.iris||'#6a4a2a');ig.addColorStop(1,f.iris2||'#c89a5a');
    g.fillStyle=ig;g.beginPath();g.ellipse(cx+s*ew*.08,cy+eh*.08,ew*.78,eh*.86,0,0,7);g.fill();
    g.fillStyle='#120a08';g.beginPath();g.ellipse(cx+s*ew*.08,cy+eh*.12,ew*.36,eh*.44,0,0,7);g.fill();
    g.fillStyle='#ffffff';g.beginPath();g.ellipse(cx-ew*.28+s*ew*.08,cy-eh*.38,ew*.26,eh*.2,0,0,7);g.fill();g.beginPath();g.arc(cx+ew*.3+s*ew*.08,cy+eh*.4,ew*.12,0,7);g.fill();
    g.strokeStyle='#1a0f0c';g.lineCap='round';g.lineWidth=eh*.22;g.beginPath();g.ellipse(cx,cy+eh*.1,ew*1.08,eh*1.06,0,Math.PI*1.08,Math.PI*1.92);g.stroke();
    g.lineWidth=eh*.12;g.beginPath();g.moveTo(cx+s*ew*.95,cy-eh*.45);g.lineTo(cx+s*ew*1.3,cy-eh*.7);g.stroke();/* lash flick */
    g.lineWidth=eh*.06;g.beginPath();g.ellipse(cx,cy,ew*.9,eh*.98,0,Math.PI*.25,Math.PI*.75);g.stroke();}
    if(f.brow!==false){g.strokeStyle=f.browC||'#3a2418';g.lineWidth=eh*.16;g.beginPath();g.moveTo(cx-s*ew*.7,cy-eh*1.45+(f.browTilt||0)*s*eh);g.quadraticCurveTo(cx,cy-eh*1.75,cx+s*ew*.9,cy-eh*1.4-(f.browTilt||0)*s*eh);g.stroke();}
    if(f.glasses){g.strokeStyle=f.glasses;g.lineWidth=7;g.beginPath();g.ellipse(cx,cy,ew*1.45,eh*1.3,0,0,7);g.stroke();}});
  if(f.glasses){g.strokeStyle=f.glasses;g.lineWidth=6;g.beginPath();g.moveTo(w*.5-w*(.5-ex)+ew*1.45,h*ey);g.quadraticCurveTo(w*.5,h*ey-eh*.6,w*.5+w*(.5-ex)-ew*1.45,h*ey);g.stroke();}
  if(f.mouth){g.strokeStyle='#4a2418';g.lineWidth=5;g.lineCap='round';g.beginPath();const my=h*(f.mouthY||.86);g.moveTo(w*.46,my);g.quadraticCurveTo(w*.5,my+12,w*.54,my);g.stroke();}});}
/* ---------- heads ---------- */
function head(H,sp,R,M,face){const fur=M(sp.fur),fur2=M(sp.fur2||sp.fur);
  part(H,SPH(R,26,18),fur,0,0,0,{s:sp.headS||[1,.96,.96]});
  /* face patch: a slice of a slightly bigger sphere, in front */
  const fg=new THREE.SphereGeometry(R*1.018,32,20,Math.PI/2-1.15,2.3,Math.PI/2-.95,1.75);const fm=cel('#ffffff',{map:face,transparent:true,alphaTest:.5});
  const fp=new THREE.Mesh(fg,fm);fp.scale.set(...(sp.headS||[1,.96,.96]));fp.renderOrder=2;H.add(fp);
  const sk=sp.species;
  if(sk==='quokka'){/* Paul: 'looks more like a bear': a quokka has a short pointed snout, round puffy cheeks, a dark button nose, the famous
       smile, and small rounded ears set high; grey-brown fur, not teddy-bear orange */
    const mz=M(sp.muzzle||sp.fur2||sp.fur);part(H,SPH(R*.34,18,12),mz,0,-R*.36,R*.8,{s:[.9,.7,1.3]});
    [-1,1].forEach(s=>part(H,SPH(R*.36,16,12),mz,s*R*.42,-R*.3,R*.52,{s:[.85,.72,.7]}));/* cheeks */
    part(H,SPH(R*.1,12,10),M('#1e1410'),0,-R*.22,R*1.22,{s:[1.35,.8,.9]});/* nose */
    part(H,new THREE.TorusGeometry(R*.13,R*.022,6,14,Math.PI),M('#2a1a14'),0,-R*.4,R*1.15,{r:[.25,0,Math.PI],noInk:true});/* the smile */
    [-1,1].forEach(s=>{part(H,SPH(R*.24,16,12),fur,s*R*.7,R*.68,-R*.12,{s:[.8,1,.42],r:[0,s*.35,s*-.7]});
      part(H,SPH(R*.15,14,10),M('#b98478'),s*R*.71,R*.68,-R*.04,{s:[.8,1,.22],r:[0,s*.35,s*-.7],noInk:true});});/* small round ears set out to the sides, not on top like a bear */
    if(sp.spikes){const hm=M(sp.spikes);for(let i=0;i<7;i++){const a=(i/6-.5)*1.6;part(H,new THREE.ConeGeometry(R*.16,R*.5,7),hm,Math.sin(a)*R*.4,R*.88,R*.05+Math.cos(a)*R*.1,{r:[-.5,0,-a*.6]});}}}
  else if(sk==='possum'||sk==='koala'){
    part(H,SPH(R*.42,18,12),fur2,0,-R*.42,R*.78,{s:[1.15,.8,.9]});/* muzzle */
    part(H,SPH(R*(sk==='koala'?.2:.1),14,10),M(sk==='possum'?'#e89aa2':'#231612'),0,-R*.3,R*1.08,{s:sk==='koala'?[1,1.35,.8]:[1.3,.9,1]});
    const eR=sk==='koala'?R*.48:sk==='possum'?R*.36:R*.3,eY=sk==='koala'?R*.55:R*.78,eX=sk==='koala'?R*.85:R*.62;
    [-1,1].forEach(s=>{part(H,SPH(eR,16,12),fur,s*eX,eY,-R*.05,{s:sk==='possum'?[.8,1.25,.45]:[1,1,.5],r:[0,0,s*-.35]});
      part(H,SPH(eR*.62,14,10),M(sk==='koala'?'#f2ece4':'#e8a3a0'),s*eX,eY,R*.08-eR*.1,{s:sk==='possum'?[.8,1.25,.25]:[1,1,.3],r:[0,0,s*-.35],noInk:true});});
    if(sp.spikes){const hm=M(sp.spikes);for(let i=0;i<11;i++){const a=(i/10-.5)*2.6,back=i%2;part(H,new THREE.ConeGeometry(R*.24,R*.85,7),hm,Math.sin(a)*R*.6,R*.78-Math.abs(a)*R*.12,(back?-R*.35:R*.05)+Math.cos(a)*R*.15,{r:[(back?-1.0:-.35)+Math.random()*.2,0,-a*.6]});}
    part(H,new THREE.SphereGeometry(R*1.0,22,14,Math.PI,Math.PI,0,1.3),hm,0,R*.08,-R*.02,{s:[1.03,1,1.03]});/* hair cap */}}
  else if(sk==='beaver'){/* Timber Town carpenters (Paul, 13 Dec 2026: 'บีเวอร์ช่างไม้'): a broad blunt muzzle, two big orange front teeth,
       a dark round nose, small round ears low on the sides (the flat paddle tail comes from sp.tail) */
    const mz=M(sp.muzzle||sp.fur2||sp.fur);part(H,SPH(R*.46,18,12),mz,0,-R*.38,R*.72,{s:[1.15,.78,1]});
    part(H,SPH(R*.13,12,10),M('#1e1410'),0,-R*.18,R*1.14,{s:[1.4,.85,.9]});
    [-1,1].forEach(s=>part(H,new THREE.BoxGeometry(R*.15,R*.24,R*.07),M('#f2a43a'),s*R*.08,-R*.68,R*1.04,{noInk:true}));
    [-1,1].forEach(s=>{part(H,SPH(R*.18,14,10),fur,s*R*.78,R*.48,-R*.1,{s:[.8,1,.5]});part(H,SPH(R*.1,12,8),M('#5a3a2a'),s*R*.79,R*.48,-R*.03,{s:[.8,1,.25],noInk:true});});}
  else if(sk==='bear'){/* Timber Town folk (Paul, 13 Dec 2026: 'หมี'): a round head, a pale short muzzle, a big dark nose, round ears on top */
    part(H,SPH(R*.42,18,12),M(sp.muzzle||sp.fur2||sp.fur),0,-R*.38,R*.74,{s:[1.1,.82,1]});part(H,SPH(R*.15,12,10),M('#1e1410'),0,-R*.2,R*1.1,{s:[1.3,.9,.9]});
    part(H,new THREE.TorusGeometry(R*.12,R*.02,6,14,Math.PI),M('#2a1a14'),0,-R*.48,R*1.08,{r:[.25,0,Math.PI],noInk:true});
    [-1,1].forEach(s=>{part(H,SPH(R*.27,16,12),fur,s*R*.62,R*.82,-R*.05,{s:[1,1,.5]});part(H,SPH(R*.16,12,10),M(sp.fur2||'#c8a078'),s*R*.62,R*.82,R*.05,{s:[1,1,.25],noInk:true});});}
  if(sk==='pelican'){const bk=M('#f0a43a');const b=new THREE.Group();b.position.set(0,-R*.18,R*.62);b.rotation.x=.18;H.add(b);
    part(b,new THREE.BoxGeometry(R*.42,R*.16,R*2.2),bk,0,0,R*1.0,{s:[1,1,1]});part(b,SPH(R*.36,16,10),M('#f2b87a'),0,-R*.3,R*1.0,{s:[1,.9,2.6]});part(b,SPH(R*.1,10,8),M('#e2562f'),0,R*.02,R*2.1,{s:[1.4,.8,1]});}
  if(sk==='gull'){part(H,new THREE.ConeGeometry(R*.22,R*1.1,12),M('#f2c230'),0,-R*.2,R*1.3,{r:[Math.PI/2,0,0]});part(H,SPH(R*.07,8,6),M('#d8342a'),0,-R*.3,R*1.55,{noInk:true});}
  if(sk==='owl'){part(H,SPH(R*.88,22,14),fur2,0,-R*.05,R*.25,{s:[1.1,.95,.5],noInk:true});part(H,new THREE.ConeGeometry(R*.14,R*.36,10),M('#d8a84a'),0,-R*.22,R*1.05,{r:[Math.PI/2+.5,0,0]});
    [-1,1].forEach(s=>part(H,new THREE.ConeGeometry(R*.18,R*.5,8),fur,s*R*.62,R*.9,-R*.05,{r:[0,0,-s*.5]}));}
  if(sk==='osprey'){part(H,new THREE.ConeGeometry(R*.18,R*.7,12),M('#2a2420'),0,-R*.2,R*1.12,{r:[Math.PI/2+.35,0,0]});for(let i=0;i<5;i++)part(H,new THREE.ConeGeometry(R*.16,R*.6,8),fur2,(i-2)*R*.16,R*.1,-R*.95,{r:[-1.9,0,(i-2)*.2]});}
  if(sk==='turtle'){part(H,SPH(R*.34,16,12),fur2,0,-R*.42,R*.72,{s:[1.15,.7,.9]});}
  /* hats */
  const hat=sp.hat;if(hat){const hm=M(hat.c),hb=M(hat.b||hat.c);
    if(hat.k==='captain'){part(H,CYL(R*.92,R*.85,R*.42,20),hm,0,R*.78,-R*.02,{r:[-.12,0,0]});part(H,CYL(R*1.0,R*1.0,R*.12,20),M('#ffffff'),0,R*1.02,-R*.05,{r:[-.12,0,0]});part(H,CYL(R*.6,R*.6,R*.05,16,),hb,0,R*.6,R*.62,{s:[1,1,.7],r:[.35,0,0]});part(H,SPH(R*.12,10,8),M('#e8c35a'),0,R*.8,R*.86,{noInk:true});}
    if(hat.k==='ranger'){part(H,CYL(R*1.75,R*1.75,R*.07,24),hm,0,R*.72,0,{r:[-.1,0,0]});part(H,CYL(R*.78,R*.9,R*.55,20),hm,0,R*.98,-R*.05,{r:[-.1,0,0]});part(H,CYL(R*.92,R*.92,R*.12,20),hb,0,R*.8,-R*.04,{r:[-.1,0,0]});}
    if(hat.k==='beanie'){part(H,SPH(R*1.05,20,12),hm,0,R*.32,-R*.05,{s:[1,.75,1]});part(H,CYL(R*1.06,R*1.06,R*.22,20),hb,0,R*.22,-R*.05);part(H,SPH(R*.22,10,8),hb,0,R*1.08,-R*.08);}
    if(hat.k==='sun'){part(H,CYL(R*1.5,R*1.6,R*.06,24),hm,0,R*.7,0,{r:[-.18,0,0]});part(H,SPH(R*.85,20,12),hm,0,R*.75,-R*.05,{s:[1,.6,1]});part(H,CYL(R*.88,R*.88,R*.14,20),hb,0,R*.8,-R*.05,{r:[-.18,0,0]});}
    /* Style Studio hats (Paul, 12 Dec 2026) */
    if(hat.k==='straw'){part(H,CYL(R*1.55,R*1.62,R*.06,26),hm,0,R*.72,0,{r:[-.16,0,0]});part(H,SPH(R*.84,20,12),hm,0,R*.76,-R*.05,{s:[1,.62,1]});part(H,CYL(R*.86,R*.86,R*.16,20),hb,0,R*.82,-R*.05,{r:[-.16,0,0]});
      if(hat.f){const fl=M(hat.f);for(let p=0;p<5;p++){const a2=p*1.257;part(H,SPH(R*.12,10,8),fl,R*.62+Math.cos(a2)*R*.13,R*.98+Math.sin(a2)*R*.13,R*.42,{s:[1,1,.4],noInk:true});}part(H,SPH(R*.08,8,6),M('#f6d23a'),R*.62,R*.98,R*.47,{noInk:true});}}
    if(hat.k==='cap'){part(H,SPH(R*1.0,22,12,0,Math.PI*2,0,1.3),hm,0,R*.36,-R*.04,{s:[1.02,1,1.02]});part(H,CYL(R*.7,R*.7,R*.05,20),hb,0,R*.68,R*.7,{s:[1,1,.75],r:[.18,0,0]});part(H,SPH(R*.1,8,6),hb,0,R*1.18,-R*.04,{noInk:true});}
    if(hat.k==='bucket'){part(H,CYL(R*.9,R*1.0,R*.5,22),hm,0,R*.86,-R*.04,{r:[-.12,0,0]});part(H,CYL(R*1.0,R*1.38,R*.2,24,),hm,0,R*.58,-R*.02,{r:[-.12,0,0]});part(H,CYL(R*.98,R*.98,R*.1,22),hb,0,R*.68,-R*.03,{r:[-.12,0,0]});}
    if(hat.k==='helmet'){part(H,SPH(R*1.08,22,12,0,Math.PI*2,0,1.5),hm,0,R*.22,-R*.05,{s:[1,1.02,1.08]});for(let i=-1;i<=1;i++)part(H,new THREE.BoxGeometry(R*.14,R*.08,R*1.6),hb,i*R*.38,R*1.2-Math.abs(i)*R*.12,-R*.05,{noInk:true});}
    if(hat.k==='bandana'){part(H,SPH(R*1.04,22,12,),hm,0,R*.18,-R*.06,{s:[1,.72,1]});part(H,new THREE.ConeGeometry(R*.25,R*.6,6),hm,0,R*.15,-R*1.08,{r:[-1.2,0,0]});}}
  return fp;}
/* ---------- a whole character ---------- */
function create(sp,o){o=o||{};if(sp&&sp.look==='kip2'&&!o.human)return createKip2(sp,o);if(sp&&sp.look==='kip3'&&!o.human)return createKip3(sp,o);if(!o.human)return createAnimal(sp,o);GAMMA=!!o.gammaOut;const cache={};const M=(c,map)=>{const k=c+(map?map.uuid:'');return cache[k]||(cache[k]=cel(c,{map}));};
  const Ht=sp.h||1.6,R=Ht*(sp.headR||.105),legL=Ht*(sp.leg||.44),torsoL=Ht*.29,hipY=legL+Ht*.03,root=new THREE.Group(),body=new THREE.Group();root.add(body);body.position.y=hipY;
  const fur=M(sp.fur),cl=sp.cloth||{},shirtM=M('#ffffff',shirtTex(cl.shirt||'#3b6bc8',cl.pat||'plain',cl.trim||'#ffffff')),pantM=M(cl.pants||'#2a2a34'),bootM=M(cl.boots||'#6a3a22'),skinM=sp.bare?fur:shirtM;
  /* hips and torso: lathe profiles, the shirt over the body */
  const sh=Ht*.115*(sp.wide||1);
  part(body,lathe([[0,-.03],[sh*.9,-.02],[sh*.98,torsoL*.06],[sh*.86,torsoL*.32],[sh*.82,torsoL*.45],[sh*.95,torsoL*.66],[sh*1.0,torsoL*.8],[sh*.92,torsoL*.9],[sh*.72,torsoL*.97],[sh*.42,torsoL*1.01],[0,torsoL*1.03]],26),skinM,0,0,0,{s:[1,1,.74]});
  [-1,1].forEach(s2=>part(body,SPH(Ht*.05,16,12),skinM,s2*sh*.86,torsoL*.86,0,{s:[1,.9,.95]}));/* rounded shoulders */
  if(cl.hem!==false&&!sp.bare)part(body,lathe([[sh*1.0,-Ht*.07],[sh*1.08,-Ht*.045],[sh*1.04,Ht*.01],[sh*.98,Ht*.04]],26),cl.pat==='coat'||cl.pat==='ranger'?shirtM:M(cl.hemC||cl.trim||'#f2efe6'),0,0,0,{s:[1,1,.76]});
  if(cl.belt)[part(body,CYL(sh*1.02,sh*1.02,Ht*.03,22),M(cl.belt),0,Ht*.05,0,{s:[1,1,.8]}),cl.pouch&&part(body,new THREE.BoxGeometry(Ht*.07,Ht*.06,Ht*.04),M(cl.pouch),sh*.45,Ht*.03,sh*.75)];
  if(cl.apron){part(body,new THREE.CylinderGeometry(sh*1.06,sh*1.18,torsoL*.9,20,1,true,-1.1,2.2),M(cl.apron),0,torsoL*.3,0,{s:[1,1,.82]});}
  if(cl.hood)part(body,new THREE.TorusGeometry(sh*.62,Ht*.035,10,20),M(cl.hood),0,torsoL*.98,-sh*.12,{r:[Math.PI/2-.35,0,0]});
  if(cl.scarf){part(body,new THREE.TorusGeometry(sh*.55,Ht*.032,10,20),M(cl.scarf),0,torsoL*.98,0,{r:[Math.PI/2,0,0]});part(body,new THREE.BoxGeometry(Ht*.05,Ht*.16,Ht*.02),M(cl.scarf),sh*.25,torsoL*.78,sh*.72,{r:[0,0,.15]});}
  if(sp.shell){part(body,SPH(sh*1.35,22,14),M(sp.shell),0,torsoL*.5,-sh*.55,{s:[1,1.15,.62]});part(body,SPH(sh*1.2,18,12),M(sp.shellRim||'#c8b070'),0,torsoL*.5,-sh*.45,{s:[1.08,1.22,.5],noInk:true});}
  if(sp.tail){const t=sp.tail;part(body,SPH(Ht*t.r,14,10),M(t.c||sp.fur),0,Ht*.02,-sh*.95,{s:t.s||[.7,.7,1.6],r:[t.rx||-.6,0,0]});}
  if(sp.wings)[-1,1].forEach(s=>part(body,SPH(sh*.75,14,10),M(sp.wings),s*sh*.6,torsoL*.45,-sh*.65,{s:[.35,1.1,.7],r:[.3,0,s*.15]}));
  /* neck and head */
  part(body,CYL(Ht*.035,Ht*.04,Ht*.06),fur,0,torsoL*1.02,0);const H=new THREE.Group();H.position.set(0,torsoL*1.02+R*.95,R*.05);body.add(H);
  const face=faceTex(sp.face||{});const fp=head(H,sp,R,M,face);
  /* legs (two parts, knee bends) with boots; arms (two parts, elbow bends) with sleeves and paws */
  const legs=[-1,1].map(s=>limb(root,s*sh*.48,hipY,0,legL*.5,legL*.46,Ht*.044,Ht*.033,cl.shorts?fur:pantM,cl.shorts||cl.longBoots?fur:pantM,(b,y)=>{
    if(cl.shorts)part(b.parent,CYL(Ht*.058,Ht*.055,legL*.28),pantM,0,-legL*.12,0);
    part(b,CYL(Ht*.044,Ht*.046,legL*(cl.longBoots?.36:.14)),bootM,0,y+legL*(cl.longBoots?.17:.06),0);
    part(b,SPH(Ht*.05,14,10),bootM,0,y-Ht*.005,Ht*.03,{s:[.95,.62,1.65]});if(cl.bootTrim)part(b,CYL(Ht*.048,Ht*.048,Ht*.015),M(cl.bootTrim),0,y+legL*(cl.longBoots?.34:.12),0);}));
  const sleeveL=cl.long?1:.45,armL1=Ht*.16,armL2=Ht*.15;
  const arms=[-1,1].map(s=>{const A=limb(body,s*(sh*.9+Ht*.02),torsoL*.84,0,armL1,armL2,Ht*.03,Ht*.025,sleeveL>=.9||sp.bare?(sp.bare?fur:shirtM):fur,sleeveL>=.9?shirtM:(sp.wingArms?M(sp.wingArms):fur),(b,y)=>{
      part(b,SPH(Ht*.032,14,10),M(sp.paw||sp.fur2||sp.fur),0,y-Ht*.022,Ht*.004,{s:[.85,1.2,.9]});if(cl.cuff)part(b,CYL(Ht*.033,Ht*.033,Ht*.03),M(cl.cuff),0,y+Ht*.035,0);});
    if(!sp.bare&&sleeveL<.9)part(A.a,CYL(Ht*.044,Ht*.048,armL1*.55),shirtM,0,-armL1*.22,0);A.a.rotation.z=s*.07;return A;});
  /* blinking: the face patch flips to a closed-eye texture for a moment */
  const closed=faceTex(Object.assign({},sp.face||{},{closed:true}));(()=>{const g=closed.__c.getContext('2d');g.clearRect(0,0,512,384);const f=sp.face||{},ex=f.eyeX||.3,ey=f.eyeY||.5,ew=(f.eyeW||.1)*512,eh=(f.eyeH||.17)*384;
    if(f.mask){g.fillStyle=f.mask;g.beginPath();g.ellipse(256,384*ey,512*.46,eh*.55,0,0,7);g.fill();}
    [-1,1].forEach(s=>{const cx=512*(.5+s*(.5-ex)),cy=384*ey;g.strokeStyle='#1a0f0c';g.lineWidth=eh*.2;g.lineCap='round';g.beginPath();g.ellipse(cx,cy+eh*.2,ew*1.0,eh*.45,0,Math.PI*.1,Math.PI*.9);g.stroke();
      if(f.brow!==false){g.strokeStyle=f.browC||'#3a2418';g.lineWidth=eh*.16;g.beginPath();g.moveTo(cx-s*ew*.7,cy-eh*1.35);g.quadraticCurveTo(cx,cy-eh*1.6,cx+s*ew*.9,cy-eh*1.3);g.stroke();}
      if(f.glasses){g.strokeStyle=f.glasses;g.lineWidth=7;g.beginPath();g.ellipse(cx,cy,ew*1.45,eh*1.3,0,0,7);g.stroke();}});
    if(f.mouth){g.strokeStyle='#4a2418';g.lineWidth=5;const my=384*(f.mouthY||.86);g.beginPath();g.moveTo(512*.46,my);g.quadraticCurveTo(256,my+12,512*.54,my);g.stroke();}closed.needsUpdate=true;})();
  if(sp.prop==='cane'){const c=new THREE.Group();arms[1].b.add(c);part(c,CYL(Ht*.012,Ht*.012,Ht*.55),M('#6a4428'),0,-armL2-Ht*.22,Ht*.02);}
  if(sp.prop==='camera')part(body,new THREE.BoxGeometry(Ht*.08,Ht*.055,Ht*.04),M('#2a2a2e'),0,torsoL*.55,sh*.82);
  if(sp.prop==='lantern'){const c=new THREE.Group();arms[0].b.add(c);part(c,CYL(Ht*.035,Ht*.035,Ht*.07,8),M('#f6d27a'),0,-armL2-Ht*.09,0);part(c,CYL(Ht*.04,Ht*.04,Ht*.015,8),M('#3a2a20'),0,-armL2-Ht*.05,0);}
  if(sp.prop==='cup'){const c=new THREE.Group();arms[1].b.add(c);part(c,CYL(Ht*.025,Ht*.02,Ht*.045,10),M('#f6f2e8'),0,-armL2-Ht*.05,Ht*.03);}
  let t=Math.random()*9,blinkT=2+Math.random()*3,ph=0,amp=0;const fpM=fp.material;
  function update(dt,speed){t+=dt;const target=Math.min(2,speed||0);amp+=(target-amp)*Math.min(1,dt*6);ph+=dt*(5+amp*2.4)*(amp>.05?1:0);
    const a=Math.min(1,amp),run=Math.max(0,amp-1),sw=Math.sin(ph)*(.55*a+.25*run);
    legs.forEach((L,i)=>{const s=i?-1:1,q=sw*s;L.a.rotation.x=q;L.b.rotation.x=Math.max(0,-Math.sin(ph*1+(i?Math.PI:0)))*(.7*a+.5*run)+.05;});
    arms.forEach((A,i)=>{const s=i?1:-1;A.a.rotation.x=sw*s*.9;A.b.rotation.x=-(.25+.5*run+.15*a);});
    body.position.y=hipY+Math.abs(Math.cos(ph))*Ht*(.012*a+.025*run)+Math.sin(t*2)*Ht*.003*(1-a);body.rotation.x=.06*a+.16*run;body.rotation.y=Math.sin(ph)*.08*a;
    H.rotation.x=-.06*a-.12*run+Math.sin(t*1.3)*.02;H.rotation.y=Math.sin(t*.7)*.12*(1-a);
    blinkT-=dt;if(blinkT<0&&!(sp.face&&sp.face.smile)){fpM.map=closed;if(blinkT<-.12){fpM.map=face;blinkT=2+Math.random()*4;}}}
  return{root,update,spec:sp,head:H,body};}

/* ---------- animal bodies (Paul, 23 Nov 2026: "ให้ body เป็นสัตว์"): the body is the animal's own, furry or feathered, with only a few
   clothes and accessories (scarf, vest, apron, satchel, hat). Quokka, koala and possum stand on big hind feet with a round belly and short
   arms; birds have a round feathered body, wings for arms, thin legs and three-toed feet, a tail fan; the turtle is mostly shell. */
const KIND={quokka:'mammal',koala:'mammal',possum:'mammal',beaver:'mammal',bear:'mammal',pelican:'bird',gull:'bird',owl:'bird',osprey:'bird',turtle:'turtle'};
function createAnimal(sp,o){GAMMA=!!o.gammaOut;const cache={};const M=(c,map)=>{const k=c+(map?map.uuid:'');return cache[k]||(cache[k]=cel(c,{map}));};
  const kind=KIND[sp.species]||'mammal',Ht=sp.ah||sp.h*.8,A=sp.acc||{};
  const R=Ht*(kind==='bird'?.15:kind==='turtle'?.15:.16)*(sp.aHead||1),hipY=Ht*(kind==='bird'?.24:kind==='turtle'?.15:.2),T=Ht*(kind==='turtle'?.42:.38),bw=Ht*(kind==='turtle'?.24:.17)*(sp.wide||1);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.position.y=hipY;
  const fur=M(sp.fur),fur2=M(sp.fur2||sp.fur);
  /* torso: a pear for mammals, an egg for birds; the light belly or chest in front */
  const prof=kind==='bird'?[[0,-.02],[bw*.6,0],[bw*.95,T*.22],[bw,T*.45],[bw*.88,T*.7],[bw*.6,T*.9],[bw*.3,T*.99],[0,T]]
    :[[0,-.02],[bw*.75,0],[bw,T*.2],[bw*.98,T*.42],[bw*.85,T*.66],[bw*.62,T*.86],[bw*.35,T*.97],[0,T]];
  part(body,lathe(prof,26),fur,0,0,0,{s:[1,1,kind==='bird'?1.05:.88]});
  part(body,SPH(bw*.78,22,14),fur2,0,T*.42,bw*.42,{s:[.82,1.15*T/bw*.48,.62],noInk:true});/* belly / chest */
  if(kind!=='turtle')[-1,1].forEach(s=>part(body,SPH(bw*.5,16,12),fur,s*bw*.62,T*.12,bw*.05,{s:[.85,1,1.15]}));/* haunches */
  /* tail */
  if(kind==='mammal'&&sp.tail){const t=sp.tail;const tg=new THREE.Group();tg.position.set(0,T*.1,-bw*.8);body.add(tg);part(tg,SPH(Ht*t.r*1.4,14,10),M(t.c||sp.fur),0,0,-Ht*t.r*1.2,{s:t.s||[.7,.7,1.6],r:[t.rx||-.6,0,0]});body.userData.tail=tg;}
  if(kind==='bird'){const tg=new THREE.Group();tg.position.set(0,T*.18,-bw*.85);body.add(tg);for(let i=0;i<5;i++)part(tg,SPH(bw*.28,10,8),M(sp.tailC||sp.wingArms||sp.fur),(i-2)*bw*.14,0,-bw*.25,{s:[.35,.12,1.3],r:[-.35,(i-2)*.25,0]});body.userData.tail=tg;}
  if(kind==='turtle'){part(body,SPH(bw*1.12,24,16),M(sp.shell),0,T*.5,-bw*.42,{s:[1,1.02,.7]});part(body,SPH(bw*1.05,20,12),M(sp.shellRim||'#c8b070'),0,T*.5,-bw*.36,{s:[1.06,1.08,.66],noInk:true});
    const sh=M('#5a3e26');for(let i=0;i<5;i++){const a=(i/4-.5)*1.6;part(body,SPH(bw*.28,12,8),sh,Math.sin(a)*bw*.7,T*.5+Math.cos(i*1.7)*bw*.25,-bw*.42-Math.cos(a)*bw*.76,{s:[1,1,.25],r:[0,a,0],noInk:true});}}
  /* head on a short neck */
  const H=new THREE.Group();H.position.set(0,T*.96+R*.72,kind==='turtle'?bw*.35:R*.08);body.add(H);if(kind==='turtle')part(body,CYL(R*.38,R*.48,R*.8),fur,0,T*.92,bw*.3,{r:[.5,0,0]});
  const face=faceTex(sp.face||{});const fp=head(H,sp,R,M,face);
  /* legs: mammals have thick hind legs and long flat feet; birds thin legs and three toes; the turtle short stumps */
  const legC=kind==='bird'?M(sp.legC||'#e8a03a'):fur;
  const legs=[-1,1].map(s=>{if(kind==='bird')return limb(root,s*bw*.42,hipY,0,hipY*.5,hipY*.5,Ht*.018,Ht*.016,legC,legC,(b,y)=>{for(let k=-1;k<=1;k++)part(b,new THREE.ConeGeometry(Ht*.016,Ht*.09,6),legC,k*Ht*.025,y+Ht*.008,Ht*.035,{r:[Math.PI/2,0,-k*.45]});part(b,new THREE.ConeGeometry(Ht*.012,Ht*.05,6),legC,0,y+Ht*.01,-Ht*.03,{r:[-Math.PI/2,0,0]});});
    if(kind==='turtle')return limb(root,s*bw*.6,hipY,bw*.15,hipY*.5,hipY*.45,Ht*.06,Ht*.055,fur,fur,(b,y)=>part(b,SPH(Ht*.065,14,10),fur,0,y,Ht*.02,{s:[1,.5,1.4]}));
    return limb(root,s*bw*.55,hipY,0,hipY*.52,hipY*.42,Ht*.065,Ht*.04,fur,fur,(b,y)=>{part(b,SPH(Ht*.05,14,10),M(sp.paw||sp.fur2||sp.fur),0,y+Ht*.01,Ht*.06,{s:[.8,.45,sp.species==='quokka'?2.3:1.7]});
      if(A.boots)part(b,SPH(Ht*.054,14,10),M(A.boots),0,y+Ht*.012,Ht*.06,{s:[.85,.5,2.0]});});});
  /* arms: short furry arms with paws, or wings, or flippers */
  const arms=[-1,1].map(s=>{if(kind==='bird'){const w=new THREE.Group();w.position.set(s*bw*.88,T*.78,0);body.add(w);const wc=M(sp.wingArms||sp.fur);
      part(w,SPH(bw*.55,16,12),wc,0,-bw*.5,0,{s:[.32,1,.62],r:[0,0,s*.12]});for(let i=0;i<4;i++)part(w,SPH(bw*.22,10,8),M(sp.tipC||sp.wingArms||sp.fur),s*bw*.02,-bw*.95-i*bw*.06,-bw*.12+i*bw*.12,{s:[.3,1.2,.45],noInk:i>0});
      return{a:w,b:new THREE.Group(),wing:true};}
    if(kind==='turtle'){const w=new THREE.Group();w.position.set(s*bw*.95,T*.7,bw*.25);body.add(w);part(w,SPH(Ht*.06,14,10),fur,s*Ht*.03,-Ht*.07,0,{s:[.7,1.6,.9],r:[0,0,s*.3]});return{a:w,b:new THREE.Group(),wing:true};}
    const L=limb(body,s*bw*.82,T*.72,bw*.15,Ht*.085,Ht*.08,Ht*.034,Ht*.028,fur,fur,(b,y)=>part(b,SPH(Ht*.034,12,10),M(sp.paw||sp.fur2||sp.fur),0,y-Ht*.015,Ht*.008,{s:[.9,1.1,.9]}));
    L.a.rotation.z=s*.25;if(A.cuff)part(L.b,CYL(Ht*.032,Ht*.032,Ht*.025),M(A.cuff),0,-Ht*.06,0);return L;});
  /* accessories (Paul, 23 Nov 2026: no clothes on the animal bodies, no vests, shirts or aprons; only scarves, hats, belts, bags) */
  if(A.scarf){const c=M(A.scarf,A.scarfPat?shirtTex(A.scarf,A.scarfPat,A.scarfTrim||'#ffffff'):null);part(body,new THREE.TorusGeometry(bw*.52,Ht*.035,10,22),c,0,T*.93,bw*.04,{r:[Math.PI/2-.15,0,0]});
    part(body,new THREE.ConeGeometry(Ht*.06,Ht*.13,4),c,0,T*.84,bw*.5,{r:[Math.PI+.25,Math.PI/4,0]});}
  if(false&&A.vest){const vm=M(A.vest,A.vestPat?shirtTex(A.vest,A.vestPat,A.vestTrim||'#e8c35a'):null);part(body,new THREE.CylinderGeometry(bw*.9,bw*1.02,T*.55,22,1,true,.55,Math.PI*2-1.1),vm,0,T*.58,0,{s:[1.02,1,kind==='bird'?1.08:.92]});
    if(A.vestTrim)part(body,new THREE.TorusGeometry(bw*.96,Ht*.012,6,22,Math.PI*2-1.1),M(A.vestTrim),0,T*.31,0,{r:[Math.PI/2,0,.55+Math.PI/2],s:[1,kind==='bird'?1.1:.94,1]});}
  if(false&&A.apron){part(body,new THREE.CylinderGeometry(bw*1.0,bw*1.12,T*.62,22,1,true,-1.0,2.0),M(A.apron),0,T*.34,0,{s:[1,1,kind==='bird'?1.1:.92]});part(body,new THREE.TorusGeometry(bw*.92,Ht*.01,6,22),M(A.apron),0,T*.62,0,{r:[Math.PI/2,0,0],s:[1,.92,1]});}
  if(A.belt){part(body,new THREE.TorusGeometry(bw*.95,Ht*.018,8,24),M(A.belt),0,T*.22,0,{r:[Math.PI/2,0,0],s:[1,kind==='bird'?1.05:.9,1]});if(A.pouch)part(body,new THREE.BoxGeometry(Ht*.08,Ht*.07,Ht*.04),M(A.pouch),bw*.55,T*.17,bw*.62,{r:[0,.5,0]});}
  if(A.satchel){const sg=new THREE.Group();sg.position.y=T*.5;sg.rotation.z=.7;body.add(sg);part(sg,new THREE.TorusGeometry(1,.07,6,30),M(A.strap||'#6a3a22'),0,0,0,{r:[Math.PI/2,0,0],s:[bw*1.02,bw*(kind==='bird'?1.05:.92),bw*.25]});const bag=part(body,new THREE.BoxGeometry(Ht*.11,Ht*.09,Ht*.05),M(A.satchel),bw*.85,T*.16,bw*.25,{r:[0,1.2,0]});part(bag,new THREE.BoxGeometry(Ht*.112,Ht*.04,Ht*.052),M(A.strap||'#6a3a22'),0,Ht*.03,0,{noInk:true});}
  /* barista look (Paul, 7 Dec 2026, Kip like his photo: white shirt, green apron): a white shirt with short sleeves and a collar under a green
     bib apron with a neck strap, waist ties and a front pocket. Only for a spec that asks for it (acc.barista); the other animals stay unclothed. */
  if(A.barista&&kind!=='bird'&&kind!=='turtle'){const B=A.barista,wm=M(B.shirt||'#f6f4ee'),am=M(B.apron||'#2f6e46'),dk=M(B.tie||'#245a38');
    part(body,new THREE.CylinderGeometry(bw*.9,bw*1.0,T*.34,22,1,true),wm,0,T*.76,0,{s:[1.04,1,kind==='bird'?1.08:.95]});
    [-1,1].forEach(s=>{part(body,new THREE.ConeGeometry(Ht*.045,Ht*.06,3),wm,s*bw*.22,T*.9,bw*.62,{r:[Math.PI/2+.5,0,s*.5],s:[1,1,.45]});});
    part(body,new THREE.TorusGeometry(bw*.5,Ht*.018,8,20),wm,0,T*.93,bw*.03,{r:[Math.PI/2-.15,0,0]});
    arms.forEach(L=>{if(L.wing)return;part(L.a,CYL(Ht*.044,Ht*.04,Ht*.055,12),wm,0,-Ht*.02,0);});
    part(body,new THREE.CylinderGeometry(bw*1.02,bw*1.16,T*.5,22,1,true,-1.05,2.1),am,0,T*.3,0,{s:[1,1,.95]});
    part(body,new THREE.CylinderGeometry(bw*.94,bw*1.0,T*.34,18,1,true,-.62,1.24),am,0,T*.68,0,{s:[1.02,1,.97]});
    part(body,new THREE.TorusGeometry(bw*.98,Ht*.012,6,24),dk,0,T*.52,0,{r:[Math.PI/2,0,0],s:[1,.95,1]});
    part(body,new THREE.TorusGeometry(bw*.42,Ht*.01,6,16,Math.PI),am,0,T*.86,bw*.2,{r:[0,0,0],s:[1,1.2,1]});
    part(body,new THREE.BoxGeometry(bw*.62,T*.13,Ht*.012),dk,0,T*.3,bw*1.1,{noInk:true});}
  if(false&&A.shirt){part(body,new THREE.CylinderGeometry(bw*.94,bw*1.04,T*.6,22,1,true,.35,Math.PI*2-.7),M('#ffffff',shirtTex(A.shirt,A.pat||'plain',A.trim||'#ffffff')),0,T*.6,0,{s:[1.03,1,.92]});}
  /* hi-vis work vest (Paul, 12 Dec 2026: everyone in Brick Town wears one): a zipped fluoro vest with two silver reflective bands and
     shoulder straps. Always built, shown only when acc.hivis is set (true or {c,band}); the game shows or hides it with C.hivis.visible. */
  const hv=new THREE.Group();body.add(hv);hv.visible=!!A.hivis;
  if(kind!=='turtle'){const HV=(A.hivis&&A.hivis!==true)?A.hivis:{},vm=M(HV.c||'#f59a1c'),bm=M(HV.band||'#eef2f4'),zs=kind==='bird'?1.08:.93,rr=y=>bw*(1.06-.14*(y-.31)/.5);
    part(hv,new THREE.CylinderGeometry(rr(.81),rr(.31),T*.5,24,1,true),vm,0,T*.56,0,{s:[1.03,1,zs]});
    [.41,.57].forEach(y=>part(hv,new THREE.TorusGeometry(rr(y)*1.04,Ht*.014,6,26),bm,0,T*y,0,{r:[Math.PI/2,0,0],s:[1,zs*1.0,1.25],noInk:true}));
    [-1,1].forEach(s=>part(hv,new THREE.BoxGeometry(bw*.22,T*.2,bw*1.6),vm,s*bw*.42,T*.83,0,{s:[1,1,zs*.95]}));}
  /* Style Studio wardrobe (Paul, 12 Dec 2026: 'character customisation'): clothes the player picks for Kip. Only a spec that asks for them
     gets them. acc.top {k:'tee'|'tank'|'shirt'|'hoodie'|'jacket'|'sweater', c, pat, trim, c2 (inner tee of open shirts/jackets)};
     acc.bottom {k:'shorts'|'pants', c, trim}; acc.boots (shoe colour) + acc.sole; acc.shades (sunglasses colour). Hats are sp.hat. */
  const TOP=A.top,BOT=A.bottom;
  if(TOP&&kind==='mammal'){const tm=M('#ffffff',shirtTex(TOP.c,TOP.pat||'plain',TOP.trim||'#ffffff')),pr=prof.filter(q=>q[1]>=T*.15&&q[1]<=T*.9);
    const shell=(k,ph0,ph1)=>part(body,new THREE.LatheGeometry([[bw*1.03,T*.14]].concat(pr.map(q=>[q[0]*k,q[1]])).concat([[bw*.56*k,T*.93]]).map(q=>new THREE.Vector2(q[0],q[1])),24,ph0,ph1),tm,0,0,0,{s:[1,1,1.02]});
    const open=TOP.k==='shirt'||TOP.k==='jacket';
    if(open){const im=M(TOP.c2||'#f6f4ee');part(body,new THREE.LatheGeometry([[bw*1.0,T*.15]].concat(pr.map(q=>[q[0]*1.05,q[1]])).concat([[bw*.54,T*.92]]).map(q=>new THREE.Vector2(q[0],q[1])),24),im,0,0,0,{s:[1,1,1.01]});
      const o=shell(1.1,.32,Math.PI*2-.64);o.material=tm;o.material.side=THREE.DoubleSide;
      [-1,1].forEach(s=>part(body,new THREE.ConeGeometry(Ht*.05,Ht*.07,3),tm,s*bw*.26,T*.9,bw*.6,{r:[Math.PI/2+.5,0,s*.55],s:[1,1,.45]}));}
    else shell(1.08);
    if(TOP.k==='hoodie'){part(body,new THREE.TorusGeometry(bw*.5,Ht*.04,10,20),tm,0,T*.9,-bw*.18,{r:[Math.PI/2-.5,0,0]});part(body,new THREE.BoxGeometry(bw*.9,T*.16,Ht*.02),M(TOP.trim||TOP.c),0,T*.32,bw*1.0,{noInk:true});}
    if(TOP.k==='sweater'||TOP.k==='hoodie')part(body,new THREE.TorusGeometry(bw*1.02,Ht*.018,6,24),M(TOP.trim||TOP.c),0,T*.16,0,{r:[Math.PI/2,0,0],s:[1,.95,1]});
    const sl=TOP.k==='tank'?0:(TOP.k==='hoodie'||TOP.k==='jacket'||TOP.k==='sweater')?2:1;
    arms.forEach(L=>{if(L.wing||!sl)return;part(L.a,CYL(Ht*.045,Ht*.041,Ht*(sl>1?.09:.06),12),tm,0,-Ht*(sl>1?.04:.025),0);if(sl>1){part(L.b,CYL(Ht*.04,Ht*.036,Ht*.07,12),tm,0,-Ht*.03,0);part(L.b,CYL(Ht*.037,Ht*.037,Ht*.014,12),M(TOP.trim||TOP.c),0,-Ht*.066,0,{noInk:true});}});}
  if(BOT&&kind==='mammal'){const bm=M(BOT.c);part(body,lathe([[bw*.7,-T*.07],[bw*.98,-T*.01],[bw*1.1,T*.1],[bw*1.1,T*.2],[bw*1.05,T*.25]],24),bm,0,0,0,{s:[1,1,.95]});
    if(BOT.trim)part(body,new THREE.TorusGeometry(bw*1.06,Ht*.014,6,24),M(BOT.trim),0,T*.22,0,{r:[Math.PI/2,0,0],s:[1,.92,1],noInk:true});
    legs.forEach(L=>{part(L.a,CYL(Ht*.08,Ht*.085,hipY*.46,14),bm,0,-hipY*.17,0);if(BOT.k==='pants')part(L.b,CYL(Ht*.06,Ht*.066,hipY*.36,14),bm,0,-hipY*.16,0);});}
  if(A.sole&&kind==='mammal')legs.forEach(L=>{const y=-hipY*.42;part(L.b,SPH(Ht*.056,14,10),M(A.sole),0,y+Ht*.0,Ht*.06,{s:[.86,.3,2.05],noInk:true});});
  if(A.shades){const sm=M(A.shades),g=new THREE.Group();g.position.set(0,R*.12,R*.96);H.add(g);[-1,1].forEach(s=>part(g,SPH(R*.24,16,10),sm,s*R*.3,0,0,{s:[1.15,.85,.3]}));
    part(g,new THREE.BoxGeometry(R*.24,R*.05,R*.05),sm,0,R*.06,R*.02,{noInk:true});[-1,1].forEach(s=>part(g,new THREE.BoxGeometry(R*.05,R*.05,R*.7),sm,s*R*.58,R*.04,-R*.32,{r:[0,s*.25,0],noInk:true}));}
  /* (kept out of the shared material cache key so other specs are unchanged) */
  if(sp.prop==='cane'){const c=new THREE.Group();arms[1].a.add(c);part(c,CYL(Ht*.014,Ht*.014,Ht*.55),M('#6a4428'),Ht*.03,-Ht*.3,Ht*.05);}
  if(sp.prop==='camera')part(body,new THREE.BoxGeometry(Ht*.1,Ht*.07,Ht*.05),M('#2a2a2e'),0,T*.62,bw*.86);
  if(sp.prop==='lantern'){const c=new THREE.Group();arms[0].a.add(c);part(c,CYL(Ht*.04,Ht*.04,Ht*.08,8),M('#f6d27a'),0,-bw*1.1,Ht*.04);}
  if(sp.prop==='cup'){const c=new THREE.Group();arms[1].b.add(c);part(c,CYL(Ht*.03,Ht*.024,Ht*.055,10),M('#f6f2e8'),0,-Ht*.1,Ht*.03);}
  /* blink texture */
  const closed=faceTex(sp.face||{});(()=>{const g=closed.__c.getContext('2d');g.clearRect(0,0,512,384);const f=sp.face||{},ex=f.eyeX||.3,ey=f.eyeY||.5,ew=(f.eyeW||.1)*512,eh=(f.eyeH||.17)*384;
    if(f.mask){g.fillStyle=f.mask;g.beginPath();g.ellipse(256,384*ey,512*.46,eh*.55,0,0,7);g.fill();}
    [-1,1].forEach(s=>{const cx=512*(.5+s*(.5-ex)),cy=384*ey;g.strokeStyle='#1a0f0c';g.lineWidth=eh*.2;g.lineCap='round';g.beginPath();g.ellipse(cx,cy+eh*.2,ew,eh*.45,0,Math.PI*.1,Math.PI*.9);g.stroke();
      if(f.brow!==false){g.strokeStyle=f.browC||'#3a2418';g.lineWidth=eh*.16;g.beginPath();g.moveTo(cx-s*ew*.7,cy-eh*1.35);g.quadraticCurveTo(cx,cy-eh*1.6,cx+s*ew*.9,cy-eh*1.3);g.stroke();}
      if(f.glasses){g.strokeStyle=f.glasses;g.lineWidth=7;g.beginPath();g.ellipse(cx,cy,ew*1.45,eh*1.3,0,0,7);g.stroke();}});
    if(f.mouth){g.strokeStyle='#4a2418';g.lineWidth=5;const my=384*(f.mouthY||.86);g.beginPath();g.moveTo(512*.46,my);g.quadraticCurveTo(256,my+12,512*.54,my);g.stroke();}closed.needsUpdate=true;})();
  let t=Math.random()*9,blinkT=2+Math.random()*3,ph=0,amp=0;const fpM=fp.material,hop=sp.species==='quokka';
  function update(dt,speed){t+=dt;const target=Math.min(2,speed||0);amp+=(target-amp)*Math.min(1,dt*6);ph+=dt*(6+amp*2.6)*(amp>.05?1:0);
    const a=Math.min(1,amp),run=Math.max(0,amp-1),sw=Math.sin(ph)*(.6*a+.3*run);
    legs.forEach((L,i)=>{const s=i?-1:1;L.a.rotation.x=sw*s-.05;L.b.rotation.x=Math.max(0,-Math.sin(ph+(i?Math.PI:0)))*(.8*a+.5*run)+.15;});
    arms.forEach((A2,i)=>{const s=i?1:-1;if(A2.wing){A2.a.rotation.x=sw*s*.5;A2.a.rotation.z=(i?-1:1)*(.08+Math.max(0,Math.sin(ph*2))*.25*run);}else{A2.a.rotation.x=sw*s*.8-.1;A2.b.rotation.x=-(.4+.4*run);}});
    const bounce=hop?Math.abs(Math.sin(ph))*Ht*(.03*a+.05*run):Math.abs(Math.cos(ph))*Ht*(.012*a+.02*run);
    body.position.y=hipY+bounce+Math.sin(t*2)*Ht*.004*(1-a);body.rotation.x=(hop?.12:0)+.05*a+.18*run;body.rotation.z=Math.sin(ph)*(kind==='bird'?.08:.04)*a;
    if(body.userData.tail)body.userData.tail.rotation.y=Math.sin(t*(3+4*a))*.25;
    H.rotation.x=-.05*a-.1*run+Math.sin(t*1.3)*.02;H.rotation.y=Math.sin(t*.7)*.15*(1-a);H.rotation.z=Math.sin(t*.9)*.05*(1-a);
    blinkT-=dt;if(blinkT<0&&!(sp.face&&sp.face.smile)){fpM.map=closed;if(blinkT<-.12){fpM.map=face;blinkT=2+Math.random()*4;}}
    /* sitting (root.userData.sit): thighs forward, shins down, hips at half height (seats on the train, benches) */
    if(root.userData.sit){legs.forEach(L=>{L.a.rotation.x=-1.45;L.b.rotation.x=1.45;});body.position.y=hipY*.52;body.rotation.x=0;body.rotation.z=0;}}
  return{root,update,spec:sp,head:H,body,hivis:hv,hipY};}
/* ---------- Kip 2 (Paul, 14 Dec 2026: 'ขึ้นเกมได้: Kip ตัวใหม่ (ทรงควอกก้า ลุคภาพวาดมือ)'; Kip 3D Look Lab, artifact Fhdki2cRDjjpnrWVFmDoN) ----------
   A spec with look:'kip2' (only CAST.kip) gets this hand-sculpted quokka instead of the generic animal: head wide at the cheeks tapering to a short
   snout with a dark stripe on the bridge, cream chin, the quokka smile under the nose, small eyes set wide, small round ears on the sides, a pear body
   with haunches, long hind feet, short arms held at the chest with dark paws, a long tapered tail resting on the ground, and the brick-red scarf with
   every outfit. Soft 3-step shading, brown ink outline #5A3D2B. Same contract as the other characters ({root, update(dt,speed), spec, head, body,
   hivis, hipY}; feet at y 0, facing +z, sp.ah tall) plus setExp('normal'|'happy'|'curious'|'shy') and wear({apron:colour|null, hat:null|'hard'|
   'captain'|'sun'|'bush'|'beanie'|'cap', acc:null|'shades'|'flowers', scarf:colour}). Every rigid piece is merged into a few meshes (about 30 draws). */
const K2C={fur:'#AD8259',shade:'#8A6440',cream:'#EAD3B0',ear:'#D9998A',ink:'#3A2A24',apron:'#F3EBDD',blush:'#E79C8C',scarf:'#C8553D',line:0x5A3D2B};
const K2M={};
function k2mats(pl){const k=(GAMMA?'g':'l')+(pl?'p':'');if(K2M[k])return K2M[k];const gm=new THREE.DataTexture(new Uint8Array(pl?[176,176,176,255,224,224,224,255,255,255,255,255]:[150,150,150,255,208,208,208,255,255,255,255,255]),3,1,THREE.RGBAFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
  const line=new THREE.MeshBasicMaterial({color:K2C.line,side:THREE.BackSide});if(!GAMMA)line.color.convertSRGBToLinear();line.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.011;');};line.customProgramCacheKey=()=>'kip2-ink';if(window.OLU)OLU.reg(line,!GAMMA);
  const lineV=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});lineV.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.0095;');if(window.OLU){sh.uniforms.uOK=OLU.uK;sh.vertexShader=OLU.vs(sh.vertexShader);}};lineV.customProgramCacheKey=()=>'kip3-ink';
  return K2M[k]={gm,line:pl?lineV:line,lineS:line,toon:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,shadowSide:THREE.BackSide,emissive:GAMMA?0x1a120c:0x030201}),cloth:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,side:THREE.DoubleSide,emissive:GAMMA?0x1a120c:0x030201}),flat:new THREE.MeshBasicMaterial({vertexColors:true})};}
/* the game adds sun and sky light with no tone mapping (a sunlit face gets ~1.6x its colour): lit colours are stored darker there */
const KFUR=['#A4764C','#D2A46C'],KCRM=['#E2C79F','#F3E2C2'];
const k2col=(c,lit)=>{const k=new THREE.Color(c);if(GAMMA){if(lit)k.multiplyScalar(.62);}else k.convertSRGBToLinear();return k;};
function createKip2(sp,o){GAMMA=!!o.gammaOut;const MT=k2mats(),PI=Math.PI,C=K2C,S=(sp.ah||1.25)/.9;
  const root=new THREE.Group(),kip=new THREE.Group();kip.scale.setScalar(S);root.add(kip);
  const sph=r=>new THREE.SphereGeometry(r==null?1:r,24,16);
  const cap=(r,len)=>{const p=[];for(let i=0;i<=8;i++){const a=-PI/2+i/8*PI/2;p.push(new THREE.Vector2(Math.cos(a)*r,-len/2+Math.sin(a)*r));}for(let i=0;i<=8;i++){const a=i/8*PI/2;p.push(new THREE.Vector2(Math.cos(a)*r,len/2+Math.sin(a)*r));}return new THREE.LatheGeometry(p,14);};
  /* P(geometry, colour, group, pos, scale, rot, {flat, cloth, noLine}) queues a part; bake(group) merges the queue into at most 4 meshes */
  function P(g,col,G,p,s,r,op){op=op||{};if(s)g.scale(s[0],s[1],s[2]);(G.userData.q||(G.userData.q=[])).push({g,col,p:p||[0,0,0],r:r||[0,0,0],k:op.flat?'flat':op.cloth?'cloth':'toon',line:!op.flat&&!op.noLine});return G;}
  const m4=new THREE.Matrix4(),e3=new THREE.Euler(),q4=new THREE.Quaternion(),v3=new THREE.Vector3(),n3=new THREE.Vector3(),nm=new THREE.Matrix3(),one=new THREE.Vector3(1,1,1);
  function bake(G){const Q=G.userData.q;if(!Q)return G;delete G.userData.q;const B={};
    Q.forEach(it=>{const g=it.g.index?it.g.toNonIndexed():it.g,Pa=g.attributes.position,Na=g.attributes.normal;m4.compose(v3.set(it.p[0],it.p[1],it.p[2]),q4.setFromEuler(e3.set(it.r[0],it.r[1],it.r[2])),one);nm.getNormalMatrix(m4);
      const put=(k,c)=>{const b=B[k]||(B[k]={p:[],n:[],c:[]});for(let i=0;i<Pa.count;i++){v3.fromBufferAttribute(Pa,i).applyMatrix4(m4);b.p.push(v3.x,v3.y,v3.z);n3.fromBufferAttribute(Na,i).applyMatrix3(nm).normalize();b.n.push(n3.x,n3.y,n3.z);if(c)b.c.push(c.r,c.g,c.b);}};
      put(it.k,k2col(it.col,it.k!=='flat'));if(it.line)put('line',null);});
    Object.keys(B).forEach(k=>{const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));if(k!=='line')g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      const m=new THREE.Mesh(g,MT[k]);m.userData.k2=k;if(k==='line'||k==='flat')m.userData.noShadow=1;/* the ink shell and the face marks cast no shadow (a shell would shade the fur under it in stripes) */G.add(m);});return G;}
  const grp=(parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);parent.add(g);return g;};
  const one1=(geo,mat,parent,p,r)=>{const m=new THREE.Mesh(geo,mat);if(mat.isMeshBasicMaterial)m.userData.noShadow=1;m.position.set(p[0],p[1],p[2]);if(r)m.rotation.set(r[0],r[1],r[2]);parent.add(m);return m;};
  const ln=g=>{const m=new THREE.Mesh(g,MT.line);m.userData.noShadow=1;return m;};
  const flatM=(c,op)=>new THREE.MeshBasicMaterial({color:k2col(c,false),transparent:op!=null,opacity:op==null?1:op,depthWrite:op==null});
  const clothM=c=>new THREE.MeshToonMaterial({color:k2col(c,true),gradientMap:MT.gm,side:THREE.DoubleSide});
  /* tail: one tapered tube that starts inside the rump, resting on the ground */
  const tc=new THREE.CatmullRomCurve3([[0,.2,-.1],[0,.13,-.2],[0,.05,-.3],[.02,.028,-.44],[.06,.03,-.56]].map(v=>new THREE.Vector3(v[0],v[1],v[2])));
  const tg=new THREE.TubeGeometry(tc,24,.062,10,false);{const A=tg.attributes.position,v=new THREE.Vector3();for(let i=0;i<=24;i++){const c=tc.getPointAt(i/24),k=1-.8*(i/24);for(let j=0;j<=10;j++){const n=i*11+j;v.fromBufferAttribute(A,n).sub(c).multiplyScalar(k).add(c);A.setXYZ(n,v.x,v.y,v.z);}}tg.computeVertexNormals();}
  const base=grp(kip);P(tg,C.fur,base);P(sph(.0125),C.fur,base,[.06,.03,-.56]);bake(base);
  const feet=[-1,1].map(sd=>bake(P(sph(),C.shade,grp(kip,.105*sd,.034,.085),null,[.06,.034,.145])));
  const body=grp(kip);
  P(sph(),C.fur,body,[0,.29,0],[.19,.235,.185]);[-1,1].forEach(sd=>P(sph(),C.fur,body,[.115*sd,.165,-.03],[.11,.135,.15]));
  P(sph(),C.cream,body,[0,.265,.04],[.14,.18,.155],null,{noLine:true});bake(body);
  /* the scarf: Kip's signature, with every outfit (own material so its colour can change) */
  const scarfM=new THREE.MeshToonMaterial({color:k2col((sp.acc&&sp.acc.scarf2)||C.scarf,true),gradientMap:MT.gm,shadowSide:THREE.BackSide,emissive:GAMMA?0x1a120c:0x030201});
  {const g1=new THREE.TorusGeometry(.13,.04,12,28);g1.scale(1,1,.78);const a=one1(g1,scarfM,body,[0,.49,.005],[PI/2,0,0]);a.add(ln(g1));
   const g2=sph();g2.scale(.034,.032,.03);const b=one1(g2,scarfM,body,[.085,.465,.105]);b.add(ln(g2));
   const g3=new THREE.ConeGeometry(.03,.1,10);g3.scale(1,1,.4);const c=one1(g3,scarfM,body,[.1,.41,.125],[.25,0,PI]);c.add(ln(g3));}
  const arms=[-1,1].map(sd=>{const g=grp(body,.15*sd,.4,.05);P(cap(.034,.08),C.fur,g,[0,-.065,0]);P(sph(.034),C.shade,g,[0,-.135,0]);return bake(g);});
  const shell=(a0,a1,gap)=>new THREE.SphereGeometry(1,30,18,PI/2+(gap||0),PI*2-(gap||0)*2,a0,a1-a0);
  /* plain barista apron (cream by default; WARD aprons recolour it) */
  const apronM=clothM(C.apron),apG=new THREE.SphereGeometry(1,28,18,PI/2-.95,1.9,1.0,1.75);apG.scale(.202,.245,.2);const apron=one1(apG,apronM,body,[0,.29,.004]);
  /* hi-vis vest: built hidden, the game shows it in Brick Town (C.hivis.visible) */
  const hv=grp(body);P(shell(.72,2.05,.16),'#F28C28',hv,[0,.29,0],[.206,.25,.202],null,{cloth:true});
  [.345,.235].forEach((y,i)=>P(new THREE.TorusGeometry([.205,.207][i],.013,6,32),'#EDEFEA',hv,[0,y,0],[1,1,.98],[PI/2,0,0],{noLine:true}));bake(hv);hv.visible=!!(sp.acc&&sp.acc.hivis);
  /* head */
  const head=grp(kip,0,.5,0);
  P(sph(),C.fur,head,[0,.18,0],[.215,.185,.2]);[-1,1].forEach(sd=>P(sph(),C.fur,head,[.115*sd,.115,.045],[.115,.105,.135]));
  P(sph(),C.fur,head,[0,.125,.155],[.088,.072,.11]);P(sph(),C.shade,head,[0,.165,.17],[.05,.034,.09],[.35,0,0],{noLine:true});
  P(sph(),C.cream,head,[0,.092,.15],[.092,.052,.1],null,{noLine:true});P(sph(),C.ink,head,[0,.142,.262],[.036,.026,.022],null,{noLine:true});bake(head);
  const tuft=bake(P(new THREE.ConeGeometry(.026,.06,8),C.fur,grp(head,0,.375,.01),null,null,[.2,0,.1]));
  const ears=[-1,1].map(sd=>{const e=grp(head,.165*sd,.3,-.02);e.rotation.y=-.35*sd;P(sph(),C.fur,e,[.02*sd,.04,0],[.056,.056,.03]);P(sph(),C.ear,e,[.02*sd,.038,.02],[.033,.033,.012],null,{noLine:true});return bake(e);});
  /* face: small dark eyes set wide, the quokka smile under the snout */
  const inkM=flatM(C.ink),eyeG=sph();eyeG.scale(.023,.029,.014);
  const eyes=[-1,1].map(sd=>one1(eyeG,inkM,head,[.102*sd,.205,.168],[-.12,.5*sd,0]));
  const shine=grp(head);[-1,1].forEach(sd=>P(sph(),'#FFFDF6',shine,[.106*sd-.004,.215,.18],[.007,.007,.004],null,{flat:true}));bake(shine);
  const arcs=grp(head);[-1,1].forEach(sd=>P(new THREE.TorusGeometry(.022,.006,8,16,PI),C.ink,arcs,[.102*sd,.197,.172],null,[-.12,.5*sd,0],{flat:true}));bake(arcs);arcs.visible=false;
  const blushM=flatM(C.blush,.65),blush=[-1,1].map(sd=>{const g=sph();g.scale(.036,.02,.008);return one1(g,blushM,head,[.178*sd,.13,.158],[0,.8*sd,0]);});
  const smile=grp(head);[-1,1].forEach(sd=>P(new THREE.TorusGeometry(.03,.005,8,16,PI*.85),C.ink,smile,[.03*sd,.112,.259],null,[.35,.5*sd,PI+(sd>0?0:.47)],{flat:true}));bake(smile);
  const moG=sph();moG.scale(.03,.026,.01);const mouthO=one1(moG,flatM('#B5504A'),head,[0,.084,.25],[.45,0,0]);mouthO.visible=false;
  /* hats and face accessories: built the first time they are worn */
  const dome=()=>new THREE.SphereGeometry(1,28,12,0,PI*2,0,PI/2);const HATS={},ACCS={};let hatK=null,accK=null,bare=false;
  const HAT={hard(g){P(dome(),'#F4C430',g,[0,.255,0],[.2,.15,.195]);P(new THREE.CylinderGeometry(.215,.215,.014,28),'#F4C430',g,[0,.262,.03],[1,1,1.08]);P(new THREE.BoxGeometry(.03,.02,.3),'#E0A800',g,[0,.4,0],null,null,{noLine:true});},
    beanie(g){P(dome(),'#C8553D',g,[0,.25,-.005],[.2,.15,.19]);P(new THREE.TorusGeometry(.192,.022,10,28),'#F3EBDD',g,[0,.255,-.005],[1,1,.95],[PI/2,0,0]);P(sph(.04),'#F3EBDD',g,[0,.415,-.005]);},
    sun(g,c,b){const h=grp(g,0,.325,0);h.rotation.set(-.12,0,.06);P(new THREE.CylinderGeometry(.27,.27,.012,32),c||'#E3C27A',h);P(new THREE.CylinderGeometry(.12,.135,.1,24),c||'#E3C27A',h,[0,.05,0]);P(new THREE.CylinderGeometry(.137,.139,.03,24),b||C.scarf,h,[0,.022,0],null,null,{noLine:true});bake(h);},
    bush(g){HAT.sun(g,'#9A7B4F','#5A3D2B');},
    cap(g){P(dome(),'#2F8F8A',g,[0,.255,0],[.2,.14,.195]);P(sph(),'#F3EBDD',g,[0,.262,.2],[.12,.01,.1]);P(sph(.02),'#F3EBDD',g,[0,.396,0],null,null,{noLine:true});},
    captain(g){P(dome(),'#F4F4EE',g,[0,.262,0],[.205,.12,.2]);P(new THREE.TorusGeometry(.196,.02,8,28),'#1D3A6E',g,[0,.262,0],[1,1,.97],[PI/2,0,0],{noLine:true});P(sph(),'#1D3A6E',g,[0,.258,.21],[.125,.01,.085]);P(sph(.024),'#E8A33A',g,[0,.315,.172],[1,1,.5],null,{noLine:true});}};
  const ACC={shades(g){[-1,1].forEach(sd=>P(sph(),'#2A2A30',g,[.102*sd,.205,.176],[.042,.036,.012],[-.12,.5*sd,0],{noLine:true}));P(new THREE.CylinderGeometry(.006,.006,.12,6),'#2A2A30',g,[0,.212,.2],null,[0,0,PI/2],{noLine:true});},
    flowers(g){for(let i=0;i<9;i++){const a=i/9*PI*2;P(sph(.03),['#E79AB0','#FFFDF6','#F2C230'][i%3],g,[Math.cos(a)*.17,.325+Math.sin(a)*.012,Math.sin(a)*.155-.005],[1,.7,1]);}}};
  function wear(w){w=w||{};
    if('hat' in w&&w.hat!==hatK){if(hatK&&HATS[hatK])HATS[hatK].visible=false;hatK=HAT[w.hat]?w.hat:null;if(hatK){if(!HATS[hatK]){const g=grp(head);HAT[hatK](g);bake(g);g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;if(x.isMesh){x.castShadow=!x.userData.noShadow;x.receiveShadow=!x.userData.noShadow;}});HATS[hatK]=g;}HATS[hatK].visible=true;}}
    if('acc' in w&&w.acc!==accK){if(accK&&ACCS[accK])ACCS[accK].visible=false;accK=ACC[w.acc]?w.acc:null;if(accK){if(!ACCS[accK]){const g=grp(head);ACC[accK](g);bake(g);g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;});ACCS[accK]=g;}ACCS[accK].visible=true;}}
    if('apron' in w){apron.visible=!!w.apron;if(w.apron)apronM.color.copy(k2col(w.apron===true?C.apron:w.apron,true));}
    if(w.scarf)scarfM.color.copy(k2col(w.scarf,true));
    /* bare: an outfit set brings its own hat (part 188-kipsets), so the head tuft hides without an engine hat */
    if('bare' in w)bare=!!w.bare;tuft.visible=!hatK&&!bare;}
  let exp='normal';
  function setExp(e){if(e!=='happy'&&e!=='curious'&&e!=='shy')e='normal';if(e===exp)return;exp=e;const happy=e==='happy';
    eyes.forEach((m,i)=>{m.visible=!happy;m.position.x=.102*(i?1:-1)+(e==='shy'?-.012:0);m.scale.x=m.scale.z=(i===0&&e==='curious')?1.18:1;});shine.visible=!happy;arcs.visible=happy;
    smile.visible=e==='normal';mouthO.visible=e!=='normal';mouthO.scale.set(happy?1.2:e==='curious'?.45:.8,happy?1:e==='curious'?.6:.22,1);
    blush.forEach(m=>m.scale.setScalar(e==='shy'?1.35:1));blushM.opacity=e==='shy'?.9:.65;}
  if(sp.hat&&sp.hat.k)wear({hat:sp.hat.k==='helmet'?'hard':sp.hat.k==='straw'?'sun':sp.hat.k});
  let t=Math.random()*9,ph=0,amp=0;
  function update(dt,speed){t+=dt;const target=Math.min(2,speed||0);amp+=(target-amp)*Math.min(1,dt*6);const sit=!!root.userData.sit,a=sit?0:Math.min(1,amp),run=sit?0:Math.max(0,amp-1);
    if(amp>.05)ph+=dt*(8+run*2.5);else ph=0;const sw=Math.sin(ph)*a;
    kip.position.y=Math.abs(Math.sin(ph))*(.08+.04*run)*a*S;kip.rotation.x=.07*a+.1*run;
    body.scale.y=1+Math.sin(t*2.2)*.012;feet[0].rotation.x=sit?-.9:sw*.5;feet[1].rotation.x=sit?-.9:-sw*.5;
    head.rotation.x=Math.sin(t*1.3)*.03+(exp==='shy'?.14:0);head.rotation.z=(exp==='curious'?.2:0)+Math.sin(t*.9)*.025;head.rotation.y=Math.sin(t*.7)*.1*(1-a);head.position.y=.5+Math.sin(t*2.2)*.004;
    ears.forEach((e,i)=>{e.rotation.z=(i?-1:1)*((exp==='shy'?.55:0)+Math.pow(Math.max(0,Math.sin(t*1.7+i*2)),8)*.3);});
    const blink=exp!=='happy'&&(t%3.6)>3.48?.12:1;shine.visible=exp!=='happy'&&blink===1;eyes.forEach((m,i)=>{m.scale.y=blink*((i===0&&exp==='curious')?1.18:1);});
    const wave=exp==='happy'&&a<.2;arms[0].rotation.set(wave?0:-.75-sw*.4,0,wave?-2.3+Math.sin(t*8)*.3:.2);arms[1].rotation.set(-.95+sw*.4,0,-.2);}
  root.traverse(x=>{if(x.isMesh)x.castShadow=!x.userData.noShadow;});
  update(0,0);
  return{root,update,spec:sp,head,body,hivis:hv,hipY:.115*S,setExp,wear,kip2:true,apron,arms,feet,tuft,kipG:kip};}
/* ---------- Kip 3 (Paul, 19 Dec 2026: "เกลา Kip 2 ให้สวยขึ้น" from his reference art): Kip 2 with a fuller head, soft fur gradients, fluff on the outline,
   outline colours taken from the fur, softer 3-step shading, bigger eyes with brows and an open smile, an open-arms pose (root.userData.open) and a
   barista kit (wear({barista:true})). Same contract and proportions as createKip2 (spec look:'kip3'); only the Look Lab uses it until Paul approves. ---------- */
function createKip3(sp,o){GAMMA=!!o.gammaOut;const MT=k2mats(true),PI=Math.PI,C=K2C,S=(sp.ah||1.25)/.9;
  const root=new THREE.Group(),kip=new THREE.Group();kip.scale.setScalar(S);root.add(kip);
  const sph=r=>new THREE.SphereGeometry(r==null?1:r,24,16);
  const cap=(r,len)=>{const p=[];for(let i=0;i<=8;i++){const a=-PI/2+i/8*PI/2;p.push(new THREE.Vector2(Math.cos(a)*r,-len/2+Math.sin(a)*r));}for(let i=0;i<=8;i++){const a=i/8*PI/2;p.push(new THREE.Vector2(Math.cos(a)*r,len/2+Math.sin(a)*r));}return new THREE.LatheGeometry(p,14);};
  /* P(geometry, colour, group, pos, scale, rot, {flat, cloth, noLine}) queues a part; bake(group) merges the queue into at most 4 meshes */
  function P(g,col,G,p,s,r,op){op=op||{};if(s)g.scale(s[0],s[1],s[2]);(G.userData.q||(G.userData.q=[])).push({g,col,p:p||[0,0,0],r:r||[0,0,0],k:op.flat?'flat':op.cloth?'cloth':'toon',line:!op.flat&&!op.noLine,gr:op.gr||(col===C.fur&&!op.flat?KFUR:col===C.cream&&!op.flat?KCRM:null)});return G;}
  const m4=new THREE.Matrix4(),e3=new THREE.Euler(),q4=new THREE.Quaternion(),v3=new THREE.Vector3(),n3=new THREE.Vector3(),nm=new THREE.Matrix3(),one=new THREE.Vector3(1,1,1);
  const lineOf=c=>new THREE.Color(c).multiplyScalar(.52).lerp(new THREE.Color(C.line),.45),tcol=new THREE.Color();
  function bake(G){const Q=G.userData.q;if(!Q)return G;delete G.userData.q;const B={};
    Q.forEach(it=>{const g=it.g.index?it.g.toNonIndexed():it.g,Pa=g.attributes.position,Na=g.attributes.normal;m4.compose(v3.set(it.p[0],it.p[1],it.p[2]),q4.setFromEuler(e3.set(it.r[0],it.r[1],it.r[2])),one);nm.getNormalMatrix(m4);
      const lit=it.k!=='flat',c0=k2col(it.gr?it.gr[0]:it.col,lit),c1=it.gr?k2col(it.gr[1],lit):null,lc=k2col(lineOf(it.col),false);
      const put=(k,mode)=>{const b=B[k]||(B[k]={p:[],n:[],c:[]});for(let i=0;i<Pa.count;i++){v3.fromBufferAttribute(Pa,i).applyMatrix4(m4);b.p.push(v3.x,v3.y,v3.z);n3.fromBufferAttribute(Na,i).applyMatrix3(nm).normalize();b.n.push(n3.x,n3.y,n3.z);
        if(mode===1)b.c.push(c0.r,c0.g,c0.b);else if(mode===2){const t=Math.max(0,Math.min(1,(n3.y+.5)/1.4));tcol.copy(c0).lerp(c1,t);b.c.push(tcol.r,tcol.g,tcol.b);}else b.c.push(lc.r,lc.g,lc.b);}};
      put(it.k,it.gr?2:1);if(it.line)put('line',3);});
    Object.keys(B).forEach(k=>{const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      const m=new THREE.Mesh(g,MT[k]);m.userData.k2=k;if(k==='line'||k==='flat')m.userData.noShadow=1;G.add(m);});return G;}
  const KY=new THREE.Vector3(0,1,0);
  /* fluff: a little cone of fur on an ellipsoid (centre c, radii r) at azimuth az (0 = +z) and elevation el; no ink on it, so the silhouette goes soft */
  function fl(G,c,r,az,el,len,w,tilt){const ca=Math.cos(el),d=new THREE.Vector3(Math.sin(az)*ca,Math.sin(el),Math.cos(az)*ca),nn=new THREE.Vector3(d.x/r[0],d.y/r[1],d.z/r[2]).normalize();
    const pos=[c[0]+d.x*r[0]-nn.x*.012,c[1]+d.y*r[1]-nn.y*.012,c[2]+d.z*r[2]-nn.z*.012],dir=nn.clone();if(tilt)dir.y+=tilt;dir.normalize();
    const g=new THREE.ConeGeometry(w,len,5,1);g.translate(0,len/2,0);const eu=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(KY,dir));P(g,C.fur,G,pos,null,[eu.x,eu.y,eu.z],{noLine:true});}
  const grp=(parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);parent.add(g);return g;};
  const one1=(geo,mat,parent,p,r)=>{const m=new THREE.Mesh(geo,mat);if(mat.isMeshBasicMaterial)m.userData.noShadow=1;m.position.set(p[0],p[1],p[2]);if(r)m.rotation.set(r[0],r[1],r[2]);parent.add(m);return m;};
  const ln=g=>{const m=new THREE.Mesh(g,MT.lineS);m.userData.noShadow=1;return m;};
  const flatM=(c,op)=>new THREE.MeshBasicMaterial({color:k2col(c,false),transparent:op!=null,opacity:op==null?1:op,depthWrite:op==null});
  const clothM=c=>new THREE.MeshToonMaterial({color:k2col(c,true),gradientMap:MT.gm,side:THREE.DoubleSide});
  /* tail: one tapered tube that starts inside the rump, resting on the ground */
  const tc=new THREE.CatmullRomCurve3([[0,.2,-.1],[0,.13,-.2],[0,.05,-.3],[.02,.028,-.44],[.06,.03,-.56]].map(v=>new THREE.Vector3(v[0],v[1],v[2])));
  const tg=new THREE.TubeGeometry(tc,24,.062,10,false);{const A=tg.attributes.position,v=new THREE.Vector3();for(let i=0;i<=24;i++){const c=tc.getPointAt(i/24),k=1-.8*(i/24);for(let j=0;j<=10;j++){const n=i*11+j;v.fromBufferAttribute(A,n).sub(c).multiplyScalar(k).add(c);A.setXYZ(n,v.x,v.y,v.z);}}tg.computeVertexNormals();}
  const base=grp(kip);P(tg,C.fur,base);P(sph(.0125),C.fur,base,[.06,.03,-.56]);bake(base);
  const feet=[-1,1].map(sd=>bake(P(sph(),C.shade,grp(kip,.105*sd,.034,.085),null,[.06,.034,.145])));
  const body=grp(kip);
  P(sph(),C.fur,body,[0,.29,0],[.19,.235,.185]);[-1,1].forEach(sd=>P(sph(),C.fur,body,[.115*sd,.165,-.03],[.11,.135,.15]));
  P(sph(),C.cream,body,[0,.265,.04],[.14,.18,.155],null,{noLine:true});
  [-1,1].forEach(sd=>{[[1.5,.15],[1.35,.45],[1.7,-.15],[2.7,.25],[2.3,.05]].forEach(q=>fl(body,[0,.29,0],[.19,.235,.185],q[0]*sd,q[1],.03,.03,.05));
    [[1.6,-.05],[1.9,-.3],[2.4,-.15],[2.9,-.35],[1.3,-.45]].forEach(q=>fl(body,[.115*sd,.165,-.03],[.11,.135,.15],q[0]*sd,q[1],.028,.03,.04));});
  bake(body);
  /* the scarf: Kip's signature, with every outfit (own material so its colour can change) */
  const scarfM=new THREE.MeshToonMaterial({color:k2col((sp.acc&&sp.acc.scarf2)||C.scarf,true),gradientMap:MT.gm,shadowSide:THREE.BackSide,emissive:GAMMA?0x1a120c:0x030201});
  {const g1=new THREE.TorusGeometry(.13,.04,12,28);g1.scale(1,1,.78);const a=one1(g1,scarfM,body,[0,.49,.005],[PI/2,0,0]);a.add(ln(g1));
   const g2=sph();g2.scale(.034,.032,.03);const b=one1(g2,scarfM,body,[.085,.465,.105]);b.add(ln(g2));
   const g3=new THREE.ConeGeometry(.03,.1,10);g3.scale(1,1,.4);const c=one1(g3,scarfM,body,[.1,.41,.125],[.25,0,PI]);c.add(ln(g3));}
  const arms=[-1,1].map(sd=>{const g=grp(body,.15*sd,.4,.05);P(cap(.034,.08),C.fur,g,[0,-.065,0]);P(sph(.034),C.shade,g,[0,-.135,0]);return bake(g);});
  const shell=(a0,a1,gap)=>new THREE.SphereGeometry(1,30,18,PI/2+(gap||0),PI*2-(gap||0)*2,a0,a1-a0);
  /* plain barista apron (cream by default; WARD aprons recolour it) */
  const apronM=clothM(C.apron),apG=new THREE.SphereGeometry(1,28,18,PI/2-.95,1.9,1.0,1.75);apG.scale(.202,.245,.2);const apron=one1(apG,apronM,body,[0,.29,.004]);
  /* hi-vis vest: built hidden, the game shows it in Brick Town (C.hivis.visible) */
  const hv=grp(body);P(shell(.72,2.05,.16),'#F28C28',hv,[0,.29,0],[.206,.25,.202],null,{cloth:true});
  [.345,.235].forEach((y,i)=>P(new THREE.TorusGeometry([.205,.207][i],.013,6,32),'#EDEFEA',hv,[0,y,0],[1,1,.98],[PI/2,0,0],{noLine:true}));bake(hv);hv.visible=!!(sp.acc&&sp.acc.hivis);
  /* head: fuller cheeks, shorter broad snout, a domed crown, fluff round the outline */
  const head=grp(kip,0,.5,0);
  P(sph(),C.fur,head,[0,.185,0],[.222,.195,.205]);[-1,1].forEach(sd=>P(sph(),C.fur,head,[.108*sd,.1,.07],[.1,.092,.115]));
  P(sph(),C.fur,head,[0,.122,.158],[.082,.068,.098]);P(sph(),C.shade,head,[0,.166,.168],[.046,.032,.085],[.35,0,0],{noLine:true});
  P(sph(),C.cream,head,[0,.088,.152],[.088,.05,.098],null,{noLine:true});P(sph(),C.ink,head,[0,.138,.245],[.03,.022,.02],null,{noLine:true});P(sph(),'#8E6E5E',head,[-.008,.146,.258],[.008,.005,.004],null,{flat:true});
  [-1,1].forEach(sd=>{[[1.15,.05],[1.45,.28],[1.35,-.22],[1.0,-.4],[1.6,0],[.7,-.55]].forEach(q=>fl(head,[.108*sd,.1,.07],[.1,.092,.115],q[0]*sd,q[1],.026,.03,.05));});
  [[.45,1.1],[-.5,1.05],[0,1.2],[1.1,.85],[-1.1,.85],[2.2,.9],[-2.2,.95],[3.14,.8],[1.7,.55],[-1.7,.55]].forEach(q=>fl(head,[0,.185,0],[.222,.195,.205],q[0],q[1],.028,.028,.05));
  bake(head);
  const tuft=bake(P(new THREE.ConeGeometry(.026,.06,8),C.fur,grp(head,0,.378,.01),null,null,[.2,0,.1]));
  const ears=[-1,1].map(sd=>{const e=grp(head,.17*sd,.31,-.02);e.rotation.y=-.3*sd;P(sph(),C.fur,e,[.02*sd,.045,0],[.068,.068,.034]);P(sph(),C.ear,e,[.02*sd,.042,.022],[.043,.043,.014],null,{noLine:true});return bake(e);});
  /* face: eyes a touch bigger with two highlights, brows for the happy and curious looks, the quokka smile, an open smile with teeth */
  const inkM=flatM(C.ink),eyeG=sph();eyeG.scale(.026,.033,.015);
  const eyes=[-1,1].map(sd=>one1(eyeG,inkM,head,[.104*sd,.208,.168],[-.12,.5*sd,0]));
  const shine=grp(head);[-1,1].forEach(sd=>{P(sph(),'#FFFDF6',shine,[.108*sd-.004,.219,.183],[.0078,.0078,.004],null,{flat:true});P(sph(),'#FFFDF6',shine,[.098*sd+.004,.197,.181],[.0038,.0038,.003],null,{flat:true});});bake(shine);
  const arcs=grp(head);[-1,1].forEach(sd=>P(new THREE.TorusGeometry(.024,.0068,8,16,PI),C.ink,arcs,[.104*sd,.2,.172],null,[-.12,.5*sd,0],{flat:true}));bake(arcs);arcs.visible=false;
  const brows=grp(head);[-1,1].forEach(sd=>P(new THREE.TorusGeometry(.027,.0052,6,14,PI*.62),'#4A3022',brows,[.108*sd,.228,.17],null,[-.1,.5*sd,PI*.19+(sd>0?0:PI*-.0)+(sd>0?0:0)],{flat:true}));bake(brows);brows.visible=false;
  const blushM=flatM(C.blush,.7),blush=[-1,1].map(sd=>{const g=sph();g.scale(.04,.022,.008);return one1(g,blushM,head,[.165*sd,.118,.19],[0,.8*sd,0]);});
  const smile=grp(head);[-1,1].forEach(sd=>P(new THREE.TorusGeometry(.03,.005,8,16,PI*.85),C.ink,smile,[.03*sd,.108,.25],null,[.35,.5*sd,PI+(sd>0?0:.47)],{flat:true}));bake(smile);
  const moG=sph();moG.scale(.034,.03,.01);const mouthO=one1(moG,flatM('#8E3A38'),head,[0,.097,.247],[.45,0,0]);mouthO.visible=false;
  const bits=grp(head);[-1,1].forEach(sd=>P(new THREE.BoxGeometry(.011,.015,.004),'#FFF7E8',bits,[.0072*sd,.112,.2525],null,[.45,0,0],{flat:true}));P(sph(),'#E98A88',bits,[0,.084,.248],[.016,.009,.004],[.45,0,0],{flat:true});bake(bits);bits.visible=false;
  /* hats and face accessories: built the first time they are worn */
  const dome=()=>new THREE.SphereGeometry(1,28,12,0,PI*2,0,PI/2);const HATS={},ACCS={};let hatK=null,accK=null,bare=false;
  const HAT={hard(g){P(dome(),'#F4C430',g,[0,.255,0],[.2,.15,.195]);P(new THREE.CylinderGeometry(.215,.215,.014,28),'#F4C430',g,[0,.262,.03],[1,1,1.08]);P(new THREE.BoxGeometry(.03,.02,.3),'#E0A800',g,[0,.4,0],null,null,{noLine:true});},
    beanie(g){P(dome(),'#C8553D',g,[0,.25,-.005],[.2,.15,.19]);P(new THREE.TorusGeometry(.192,.022,10,28),'#F3EBDD',g,[0,.255,-.005],[1,1,.95],[PI/2,0,0]);P(sph(.04),'#F3EBDD',g,[0,.415,-.005]);},
    sun(g,c,b){const h=grp(g,0,.325,0);h.rotation.set(-.12,0,.06);P(new THREE.CylinderGeometry(.27,.27,.012,32),c||'#E3C27A',h);P(new THREE.CylinderGeometry(.12,.135,.1,24),c||'#E3C27A',h,[0,.05,0]);P(new THREE.CylinderGeometry(.137,.139,.03,24),b||C.scarf,h,[0,.022,0],null,null,{noLine:true});bake(h);},
    bush(g){HAT.sun(g,'#9A7B4F','#5A3D2B');},
    cap(g){P(dome(),'#2F8F8A',g,[0,.255,0],[.2,.14,.195]);P(sph(),'#F3EBDD',g,[0,.262,.2],[.12,.01,.1]);P(sph(.02),'#F3EBDD',g,[0,.396,0],null,null,{noLine:true});},
    captain(g){P(dome(),'#F4F4EE',g,[0,.262,0],[.205,.12,.2]);P(new THREE.TorusGeometry(.196,.02,8,28),'#1D3A6E',g,[0,.262,0],[1,1,.97],[PI/2,0,0],{noLine:true});P(sph(),'#1D3A6E',g,[0,.258,.21],[.125,.01,.085]);P(sph(.024),'#E8A33A',g,[0,.315,.172],[1,1,.5],null,{noLine:true});}};
  const ACC={shades(g){[-1,1].forEach(sd=>P(sph(),'#2A2A30',g,[.102*sd,.205,.176],[.042,.036,.012],[-.12,.5*sd,0],{noLine:true}));P(new THREE.CylinderGeometry(.006,.006,.12,6),'#2A2A30',g,[0,.212,.2],null,[0,0,PI/2],{noLine:true});},
    flowers(g){for(let i=0;i<9;i++){const a=i/9*PI*2;P(sph(.03),['#E79AB0','#FFFDF6','#F2C230'][i%3],g,[Math.cos(a)*.17,.325+Math.sin(a)*.012,Math.sin(a)*.155-.005],[1,.7,1]);}}};
  /* barista kit (reference art, 19 Dec 2026): blood-red apron with gold stitching and a cup badge, leather straps with gold buckles, belt,
     coffee-bean pouch, folded towel, cream striped sleeves; built the first time it is worn */
  const GOLD='#E2B23C',LEATHER='#7A4A27',CREAM2='#F3EBDD';let bar=null,sleeves=null;
  function buildBar(){bar=grp(body);
    [-1,1].forEach(sd=>{const pts=[[.095,.415,.148],[.108,.452,.118],[.12,.488,.07],[.125,.5,-.02]].map(q=>new THREE.Vector3(q[0]*sd,q[1],q[2]));P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,.011,6,false),LEATHER,bar,null,null,null,{cloth:true,noLine:true});
      P(new THREE.BoxGeometry(.034,.03,.012),GOLD,bar,[.098*sd,.426,.154],null,[.1,0,0],{noLine:true});P(new THREE.BoxGeometry(.018,.016,.014),LEATHER,bar,[.098*sd,.426,.157],null,[.1,0,0],{noLine:true});});
    const belt=new THREE.TorusGeometry(.19,.013,6,32);belt.scale(1,.97,1);P(belt,LEATHER,bar,[0,.225,0],[.99,1,.96],[PI/2,0,0],{cloth:true,noLine:true});
    P(new THREE.BoxGeometry(.056,.04,.014),GOLD,bar,[0,.225,.188],null,[-.05,0,0],{noLine:true});P(new THREE.BoxGeometry(.03,.022,.016),LEATHER,bar,[0,.225,.19],null,[-.05,0,0],{noLine:true});
    /* gold cup badge */
    P(new THREE.CylinderGeometry(.021,.016,.03,12),GOLD,bar,[0,.352,.2],null,[.28,0,0],{noLine:true});P(new THREE.TorusGeometry(.011,.004,6,10,PI*1.2),GOLD,bar,[.024,.352,.205],null,[0,.28,-PI*.6],{noLine:true});
    [-.008,.006].forEach(x=>P(new THREE.SphereGeometry(.006,6,6),'#F7E6A6',bar,[x,.378,.206],null,null,{flat:true}));
    /* gold chain stitching along the apron's lower edge */
    for(let k=0;k<14;k++){const th=-.85+k/13*1.7,R=.195;P(new THREE.SphereGeometry(.0065,5,4),GOLD,bar,[Math.sin(th)*R*.78,.092+Math.pow(Math.abs(th),2)*.02,Math.cos(th)*R*.78+.03],null,null,{flat:true});}
    [-1,1].forEach(sd=>{for(let k=0;k<6;k++)P(new THREE.SphereGeometry(.0055,5,4),GOLD,bar,[.1*sd+(sd*(k%2?.006:0)),.15+k*.04,.188-k*.004],null,null,{flat:true});});
    /* coffee-bean pouch on the left hip (viewer's left), rope neck and two gold beads */
    P(sph(),'#D9BE86',bar,[-.125,.15,.16],[.058,.064,.05],null,{cloth:true});P(sph(),'#D9BE86',bar,[-.125,.205,.16],[.03,.02,.028],null,{cloth:true,noLine:true});
    P(new THREE.TorusGeometry(.027,.005,6,12),'#C8A15A',bar,[-.125,.196,.16],null,[PI/2,0,0],{noLine:true});
    P(sph(),'#6B4425',bar,[-.125,.15,.207],[.026,.036,.006],[0,0,.55],{flat:true});P(new THREE.BoxGeometry(.003,.05,.003),'#D9BE86',bar,[-.125,.15,.212],null,[0,0,.55],{flat:true});
    [-.148,-.102].forEach(x=>P(sph(.007),GOLD,bar,[x,.11,.168],null,null,{noLine:true}));
    /* folded towel on the right hip (viewer's right) with two red stripes */
    P(new THREE.BoxGeometry(.06,.105,.014),CREAM2,bar,[.138,.155,.168],null,[0,0,-.08],{cloth:true});[.14,.12].forEach(y=>P(new THREE.BoxGeometry(.06,.008,.015),'#C0524A',bar,[.138,y*.98+.002,.1755],null,[0,0,-.08],{flat:true}));
    bake(bar);bar.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;if(x.isMesh){x.castShadow=!x.userData.noShadow;x.receiveShadow=!x.userData.noShadow;}});
    sleeves=arms.map((A2,i)=>{const g=grp(A2);P(new THREE.CylinderGeometry(.043,.046,.07,14),CREAM2,g,[0,-.04,0],null,null,{cloth:true,noLine:true});[-.028,-.005].forEach(y=>P(new THREE.TorusGeometry(.0445,.0045,5,16),'#D9695E',g,[0,y-.04,0],null,[PI/2,0,0],{flat:true}));bake(g);return g;});}
  function wear(w){w=w||{};
    if('barista' in w){if(w.barista&&!bar)buildBar();if(bar){bar.visible=!!w.barista;sleeves.forEach(g=>g.visible=!!w.barista);}if(w.barista){apron.visible=true;apronM.color.copy(k2col('#7A1E2E',true));}}
    if('hat' in w&&w.hat!==hatK){if(hatK&&HATS[hatK])HATS[hatK].visible=false;hatK=HAT[w.hat]?w.hat:null;if(hatK){if(!HATS[hatK]){const g=grp(head);HAT[hatK](g);bake(g);g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;if(x.isMesh){x.castShadow=!x.userData.noShadow;x.receiveShadow=!x.userData.noShadow;}});HATS[hatK]=g;}HATS[hatK].visible=true;}}
    if('acc' in w&&w.acc!==accK){if(accK&&ACCS[accK])ACCS[accK].visible=false;accK=ACC[w.acc]?w.acc:null;if(accK){if(!ACCS[accK]){const g=grp(head);ACC[accK](g);bake(g);g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;});ACCS[accK]=g;}ACCS[accK].visible=true;}}
    if('apron' in w){apron.visible=!!w.apron;if(w.apron)apronM.color.copy(k2col(w.apron===true?C.apron:w.apron,true));}
    if(w.scarf)scarfM.color.copy(k2col(w.scarf,true));
    /* bare: an outfit set brings its own hat (part 188-kipsets), so the head tuft hides without an engine hat */
    if('bare' in w)bare=!!w.bare;tuft.visible=!hatK&&!bare;}
  let exp='normal';
  function setExp(e){if(e!=='happy'&&e!=='curious'&&e!=='shy')e='normal';if(e===exp)return;exp=e;const happy=e==='happy';
    eyes.forEach((m,i)=>{m.visible=!happy;m.position.x=.104*(i?1:-1)+(e==='shy'?-.012:0);m.scale.x=m.scale.z=(i===0&&e==='curious')?1.18:1;});shine.visible=!happy;arcs.visible=happy;brows.visible=happy||e==='curious';
    smile.visible=e==='normal';mouthO.visible=e!=='normal';bits.visible=happy;mouthO.scale.set(happy?1.25:e==='curious'?.45:.8,happy?1.05:e==='curious'?.6:.22,1);
    blush.forEach(m=>m.scale.setScalar(e==='shy'?1.35:1));blushM.opacity=e==='shy'?.9:.7;}
  if(sp.hat&&sp.hat.k)wear({hat:sp.hat.k==='helmet'?'hard':sp.hat.k==='straw'?'sun':sp.hat.k});
  let t=Math.random()*9,ph=0,amp=0;
  function update(dt,speed){t+=dt;const target=Math.min(2,speed||0);amp+=(target-amp)*Math.min(1,dt*6);const sit=!!root.userData.sit,a=sit?0:Math.min(1,amp),run=sit?0:Math.max(0,amp-1);
    if(amp>.05)ph+=dt*(8+run*2.5);else ph=0;const sw=Math.sin(ph)*a;
    kip.position.y=Math.abs(Math.sin(ph))*(.08+.04*run)*a*S;kip.rotation.x=.07*a+.1*run;
    body.scale.y=1+Math.sin(t*2.2)*.012;feet[0].rotation.x=sit?-.9:sw*.5;feet[1].rotation.x=sit?-.9:-sw*.5;
    head.rotation.x=Math.sin(t*1.3)*.03+(exp==='shy'?.14:0);head.rotation.z=(exp==='curious'?.2:0)+Math.sin(t*.9)*.025;head.rotation.y=Math.sin(t*.7)*.1*(1-a);head.position.y=.5+Math.sin(t*2.2)*.004;
    ears.forEach((e,i)=>{e.rotation.z=(i?-1:1)*((exp==='shy'?.55:0)+Math.pow(Math.max(0,Math.sin(t*1.7+i*2)),8)*.3);});
    const blink=exp!=='happy'&&(t%3.6)>3.48?.12:1;shine.visible=exp!=='happy'&&blink===1;eyes.forEach((m,i)=>{m.scale.y=blink*((i===0&&exp==='curious')?1.18:1);});
    if(root.userData.open&&a<.2){arms[0].rotation.set(-.35,0,-1.25+Math.sin(t*1.6)*.04);arms[1].rotation.set(-.35,0,1.25-Math.sin(t*1.6)*.04);head.rotation.x-=.16;}
    else{const wave=exp==='happy'&&a<.2;arms[0].rotation.set(wave?0:-.75-sw*.4,0,wave?-2.3+Math.sin(t*8)*.3:.2);arms[1].rotation.set(-.95+sw*.4,0,-.2);}}
  root.traverse(x=>{if(x.isMesh)x.castShadow=!x.userData.noShadow;});
  update(0,0);
  return{root,update,spec:sp,head,body,hivis:hv,hipY:.115*S,setExp,wear,kip2:true,kip3:true,apron,arms,feet,tuft,kipG:kip};}
/* the cast (fictional, from the story bible): Kip and his family are quokkas, Captain Gus a pelican, Bob a koala, Mina a gull,
   Old Hoot an owl, Skye an osprey, Remy a possum, Nonna Shell a sea turtle */
const CAST={
 kip:{look:'kip2',acc:{scarf:'#2f5fc0',scarfPat:'knot',scarfTrim:'#f4f0e6',satchel:'#b8562e',strap:'#6a3a22',cuff:'#9a4a2a'},ah:1.25,name:'Kip',role:'ควอกก้า · เจ้าของคาเฟ่',species:'quokka',h:1.55,fur:'#8a7058',fur2:'#bba084',muzzle:'#a88c70',paw:'#4a382c',spikes:'#8a6240',tail:{r:.03,s:[.42,.42,3.2],rx:-1.0},
   face:{iris:'#4a2e1a',iris2:'#c88a3a',blush:true,mouth:true,eyeY:.48,smile:true},cloth:{shirt:'#2f5fc0',pat:'knot',trim:'#f4f0e6',pants:'#2a2a34',boots:'#8a4a26',bootTrim:'#c87a3a',belt:'#6a3a22',pouch:'#b8562e',hood:'#f2efe6',cuff:'#9a4a2a',shorts:false,long:false}},
 mum:{acc:{scarf:'#f2e6c8'},ah:1.15,name:'Mum',role:'แม่ของ Kip',species:'quokka',h:1.45,fur:'#927862',fur2:'#c4aa8c',muzzle:'#ae9276',paw:'#4a382c',tail:{r:.028,s:[.42,.42,3.2],rx:-1.0},face:{iris:'#3a2a1a',iris2:'#a87a4a',blush:true,mouth:true,eyeH:.16},
   cloth:{shirt:'#e8a0a8',pat:'floral',trim:'#ffffff',pants:'#5a6a8a',boots:'#6a4a3a',apron:'#7aa06a',scarf:'#f2e6c8'}},
 dad:{acc:{vest:'#6a8a5a',vestTrim:'#4a6a3a',belt:'#2a1a10',pouch:'#8a6a3a'},ah:1.3,name:'Dad',role:'พ่อของ Kip · ช่างไม้',species:'quokka',h:1.6,fur:'#7a6450',fur2:'#ae9478',muzzle:'#9a8068',paw:'#3e3026',tail:{r:.031,s:[.42,.42,3.2],rx:-1.0},wide:1.12,face:{iris:'#2a1a10',iris2:'#8a5a2a',mouth:true,browTilt:.15,eyeH:.14},
   cloth:{shirt:'#6a8a5a',pat:'stripes',trim:'#5a7a4a',pants:'#4a3a2a',boots:'#3a2a1e',belt:'#2a1a10',pouch:'#8a6a3a',long:true,cuff:'#5a7a4a'}},
 gus:{acc:{vest:'#1e2e5a',vestPat:'coat',vestTrim:'#e8c35a',scarf:'#f4f2ec'},ah:1.5,tailC:'#e2ded4',legC:'#e8a03a',name:'Captain Gus',role:'นกกระทุง · กัปตันเรือข้ามฟาก',species:'pelican',h:1.8,headR:.095,fur:'#f4f2ec',fur2:'#e6e2d8',wide:1.15,paw:'#f0a43a',
   face:{iris:'#3a3a3a',iris2:'#9aa0a8',eyeX:.2,eyeY:.42,eyeW:.08,eyeH:.13,browC:'#8a8a8a'},hat:{k:'captain',c:'#1e2e5a',b:'#14204a'},cloth:{shirt:'#1e2e5a',pat:'coat',trim:'#e8c35a',pants:'#1e2e5a',boots:'#1a1a1e',long:true,cuff:'#e8c35a',longBoots:true}},
 bob:{acc:{shirt:'#2a9a8a',pat:'floral',trim:'#f4e2a0'},ah:1.2,name:'Bob',role:'โคอาล่า · นักท่องเที่ยว',species:'koala',h:1.5,headR:.12,fur:'#9a9ca2',fur2:'#c8cad0',wide:1.15,face:{iris:'#2a2a2a',iris2:'#6a5a4a',eyeY:.45,eyeW:.085,eyeH:.14,mouth:false,brow:true,browC:'#6a6a6a'},
   hat:{k:'sun',c:'#e8d8a8',b:'#a8402a'},cloth:{shirt:'#2a9a8a',pat:'floral',trim:'#f4e2a0',pants:'#d8c8a0',boots:'#6a4a32',shorts:true}},
 mina:{acc:{scarf:'#d84a3a'},ah:1.0,tipC:'#3a3a3e',legC:'#e8b03a',name:'Mina',role:'นกนางนวล',species:'gull',h:1.45,fur:'#fafafa',fur2:'#ffffff',wingArms:'#a8b0b8',wings:'#a8b0b8',paw:'#2a2a2a',
   face:{iris:'#d8b02a',iris2:'#f2e27a',eyeX:.24,eyeY:.42,eyeH:.15,browTilt:-.25,browC:'#5a5a5a'},cloth:{shirt:'#d84a3a',pat:'plain',trim:'#f2e6c8',pants:'#3a4a6a',boots:'#d8a83a',scarf:'#f2c230',shorts:true}},
 hoot:{acc:{vest:'#7a8a5a',vestPat:'knit',vestTrim:'#5a6a3a',scarf:'#a8402a'},ah:1.1,wingArms:'#7a5a3a',legC:'#c8a040',name:'Old Hoot',role:'นกฮูก · ผู้ดูแลประภาคาร',species:'owl',h:1.5,headR:.125,fur:'#8a6a4a',fur2:'#d8c2a0',wide:1.2,
   face:{iris:'#e8a82a',iris2:'#f6d86a',eyeX:.27,eyeY:.47,eyeW:.12,eyeH:.2,glasses:'#5a3a1a',browC:'#5a3a22'},prop:'lantern',cloth:{shirt:'#7a8a5a',pat:'knit',trim:'#5a6a3a',pants:'#5a4a3a',boots:'#3a2a20',long:true,cuff:'#5a6a3a',scarf:'#a8402a'}},
 skye:{acc:{vest:'#a89a6a',vestPat:'ranger',vestTrim:'#6a5a3a',belt:'#3a2a1a',pouch:'#5a4a2a'},ah:1.35,legC:'#d8d8d0',tailC:'#5a4030',name:'Skye',role:'นกออสเปรย์ · เรนเจอร์',species:'osprey',h:1.7,fur:'#f4f2ee',fur2:'#5a4030',wingArms:'#5a4030',
   face:{iris:'#e8c23a',iris2:'#f8e88a',eyeX:.25,eyeY:.42,eyeH:.14,mask:'rgba(70,48,34,.95)',browTilt:-.3,browC:'#2a1a10'},hat:{k:'ranger',c:'#8a7a52',b:'#4a3a24'},
   cloth:{shirt:'#a89a6a',pat:'ranger',trim:'#6a5a3a',pants:'#5a5a3a',boots:'#4a3020',belt:'#3a2a1a',pouch:'#5a4a2a',long:true,longBoots:true}},
 remy:{acc:{scarf:'#c84a3a'},ah:1.25,name:'Remy',role:'พอสซั่ม · รถกาแฟ',species:'possum',h:1.6,fur:'#7a7a80',fur2:'#d8d6d8',tail:{r:.05,c:'#2a2a2e',s:[.55,.55,3],rx:-1.0},
   face:{iris:'#2a1a12',iris2:'#7a4a2a',blush:false,mouth:true,eyeY:.47,browTilt:-.1},hat:{k:'beanie',c:'#2a2a30',b:'#c84a3a'},prop:'cup',
   cloth:{shirt:'#2a2a30',pat:'plain',trim:'#c84a3a',pants:'#3a4a6a',boots:'#e8e4dc',apron:'#8a5a3a',hood:'#c84a3a'}},
 nonna:{acc:{scarf:'#c86a8a'},ah:1.05,name:'Nonna Shell',role:'เต่าทะเล · ร้านชา',species:'turtle',h:1.35,headR:.11,fur:'#7aa070',fur2:'#c8d8a8',shell:'#7a5a3a',shellRim:'#c8a870',wide:1.15,prop:'cane',
   face:{iris:'#3a2a1a',iris2:'#8a6a3a',glasses:'#c8a83a',mouth:true,eyeH:.13,browC:'#e8e8e0'},hat:{k:'bandana',c:'#a83a5a'},
   cloth:{shirt:'#c86a8a',pat:'floral',trim:'#f6e8d0',pants:'#6a4a5a',boots:'#4a3a2a',long:true,scarf:'#f2e6c8'}}};
window.ANIME_CHARS={create,CAST,rim:RIM,ink:INK};})();
